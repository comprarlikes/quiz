import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { getCountryByCode, getDefaultCountryForLanguage } from '../data/countries';
import type { CoreTopicId, LanguageCode } from '../i18n/translations';
import type { DailyMission, DailyMissionsState } from '../storage/dailyMissions';
import {
  EMPTY_LIFELINE_INVENTORY,
  type AvatarId,
  type LeaderboardEntry,
  type LifelineInventory,
  type UserProfile,
  type UserStats,
} from '../storage/userStore';
import { OperationType, auth, db, handleFirestoreError } from './firebaseClient';
import { sanitizeAvatarPhotoUrl, type ExternalGoogleUser } from './googleAuthService';

const VALID_AVATARS: AvatarId[] = [
  'amber',
  'cobalt',
  'emerald',
  'crimson',
  'violet',
  'slate',
  'teal',
  'gold',
];

const VALID_LANGUAGES: LanguageCode[] = ['es', 'en', 'fr', 'de', 'pt'];

const VALID_TOPICS: (CoreTopicId | 'random')[] = [
  'general',
  'history',
  'sports',
  'cinema',
  'music',
  'animals',
  'food',
  'gaming',
  'religion',
  'random',
];

const VALID_CORE_TOPICS: CoreTopicId[] = [
  'general',
  'history',
  'sports',
  'cinema',
  'music',
  'animals',
  'food',
  'gaming',
  'religion',
];

function clampInt(value: unknown, min: number, max: number): number {
  const n = typeof value === 'number' && Number.isFinite(value) ? Math.floor(value) : min;
  return Math.max(min, Math.min(max, n));
}

function sanitizeDisplayName(name: string, fallback = 'Jugador'): string {
  const clean = name.trim().slice(0, 40);
  if (clean.length >= 2) return clean;
  return (clean + ' ' + fallback).trim().slice(0, 40);
}

function sanitizeUsername(name: string): string {
  const clean = name.trim().slice(0, 64);
  return clean.length >= 1 ? clean : 'player';
}

function sanitizeAvatarId(avatarId: unknown): AvatarId {
  return typeof avatarId === 'string' && VALID_AVATARS.includes(avatarId as AvatarId)
    ? (avatarId as AvatarId)
    : 'cobalt';
}

function sanitizeLanguage(lang: unknown): LanguageCode {
  return typeof lang === 'string' && VALID_LANGUAGES.includes(lang as LanguageCode)
    ? (lang as LanguageCode)
    : 'es';
}

function sanitizeCountryCode(code: unknown, lang: LanguageCode): string {
  if (typeof code === 'string') {
    const upper = code.trim().toUpperCase();
    if (/^[A-Z]{2}$/.test(upper)) {
      return getCountryByCode(upper).code;
    }
  }
  return getDefaultCountryForLanguage(lang);
}

function sanitizeStats(stats: Partial<UserStats> | undefined): UserStats {
  const questionsAnswered = clampInt(stats?.questionsAnswered, 0, 10000000);
  const correctAnswers = Math.min(
    questionsAnswered,
    clampInt(stats?.correctAnswers, 0, 10000000)
  );
  const topicPlays: Partial<Record<CoreTopicId | 'random', number>> = {};
  if (stats?.topicPlays && typeof stats.topicPlays === 'object') {
    for (const key of VALID_TOPICS) {
      const val = stats.topicPlays[key];
      if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
        topicPlays[key] = clampInt(val, 0, 1000000);
      }
    }
  }
  return {
    totalPoints: clampInt(stats?.totalPoints, 0, 100000000),
    gamesPlayed: clampInt(stats?.gamesPlayed, 0, 1000000),
    correctAnswers,
    questionsAnswered,
    bestStreak: clampInt(stats?.bestStreak, 0, 10000),
    topicPlays,
  };
}

function sanitizeLifelines(lifelines: Partial<LifelineInventory> | undefined): LifelineInventory {
  return {
    fifty_fifty: clampInt(lifelines?.fifty_fifty, 0, 9999),
    extra_time: clampInt(lifelines?.extra_time, 0, 9999),
    double_points: clampInt(lifelines?.double_points, 0, 9999),
    skip_question: clampInt(lifelines?.skip_question, 0, 9999),
    smart_hint: clampInt(lifelines?.smart_hint, 0, 9999),
  };
}

function sanitizeRecentQuestionIds(ids: unknown): string[] {
  if (!Array.isArray(ids)) return [];
  return ids
    .filter((id): id is string => typeof id === 'string' && id.trim().length > 0)
    .map((id) => id.trim().slice(0, 64))
    .slice(-120);
}

function sanitizeMissionEntry(m: DailyMission): Record<string, unknown> {
  const target = clampInt(m.target, 1, 100);
  const progress = clampInt(m.progress, 0, target);
  const entry: Record<string, unknown> = {
    id: String(m.id).slice(0, 80) || 'mission',
    templateId: String(m.templateId).slice(0, 64) || 'tpl',
    kind: m.kind,
    target,
    progress,
    reward: clampInt(m.reward, 100, 10000),
    claimed: Boolean(m.claimed),
  };
  if (m.topicId && VALID_CORE_TOPICS.includes(m.topicId)) {
    entry.topicId = m.topicId;
  }
  if (typeof m.maxSeconds === 'number' && Number.isFinite(m.maxSeconds)) {
    entry.maxSeconds = clampInt(m.maxSeconds, 1, 60);
  }
  return entry;
}

export function isCloudUserActive(userId: string | undefined | null): boolean {
  return Boolean(
    userId &&
      auth.currentUser &&
      auth.currentUser.uid === userId &&
      auth.currentUser.emailVerified
  );
}

function buildSanitizedLeaderboardPayload(user: UserProfile) {
  const lang = sanitizeLanguage(user.preferredLanguage);
  const stats = sanitizeStats(user.stats);
  return {
    uid: user.id,
    displayName: sanitizeDisplayName(user.displayName),
    avatarId: sanitizeAvatarId(user.avatarId),
    photoUrl: sanitizeAvatarPhotoUrl(user.photoUrl),
    countryCode: sanitizeCountryCode(user.countryCode, lang),
    totalPoints: stats.totalPoints,
    gamesPlayed: stats.gamesPlayed,
    correctAnswers: stats.correctAnswers,
    isPublic: true,
    updatedAt: serverTimestamp(),
  };
}

const inFlightUserLoads = new Map<string, Promise<{ user: UserProfile; isNewUser: boolean }>>();

export function syncLoadOrCreateCloudGoogleUser(
  externalUser: ExternalGoogleUser,
  preferredLanguage: LanguageCode
): Promise<{ user: UserProfile; isNewUser: boolean }> {
  const existingPromise = inFlightUserLoads.get(externalUser.uid);
  if (existingPromise) {
    return existingPromise;
  }

  const run = runLoadOrCreateCloudGoogleUser(externalUser, preferredLanguage).finally(() => {
    inFlightUserLoads.delete(externalUser.uid);
  });
  inFlightUserLoads.set(externalUser.uid, run);
  return run;
}

async function runLoadOrCreateCloudGoogleUser(
  externalUser: ExternalGoogleUser,
  preferredLanguage: LanguageCode
): Promise<{ user: UserProfile; isNewUser: boolean }> {
  const uid = externalUser.uid;
  const userPath = `users/${uid}`;
  const leaderboardPath = `leaderboard/${uid}`;
  const userRef = doc(db, 'users', uid);
  const lbRef = doc(db, 'leaderboard', uid);

  let snap;
  try {
    snap = await getDoc(userRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, userPath);
  }

  const cleanGooglePhoto = sanitizeAvatarPhotoUrl(externalUser.photoUrl);

  if (snap.exists()) {
    const raw = snap.data() as Record<string, unknown>;
    const lang = sanitizeLanguage(raw.preferredLanguage ?? preferredLanguage);
    const stats = sanitizeStats(raw.stats as Partial<UserStats> | undefined);
    const lifelines = sanitizeLifelines(raw.lifelines as Partial<LifelineInventory> | undefined);
    const createdIso =
      raw.createdAt &&
      typeof (raw.createdAt as { toDate?: () => Date }).toDate === 'function'
        ? (raw.createdAt as { toDate: () => Date }).toDate().toISOString()
        : new Date().toISOString();

    const loaded: UserProfile = {
      id: uid,
      username: sanitizeUsername(String(raw.username ?? externalUser.email.split('@')[0] ?? 'player')),
      displayName: sanitizeDisplayName(String(raw.displayName ?? externalUser.displayName)),
      email: String(raw.email ?? externalUser.email).trim().toLowerCase().slice(0, 160),
      provider: 'google',
      avatarId: sanitizeAvatarId(raw.avatarId),
      photoUrl: sanitizeAvatarPhotoUrl(raw.photoUrl as string | null | undefined),
      googlePhotoUrl:
        cleanGooglePhoto ?? sanitizeAvatarPhotoUrl(raw.googlePhotoUrl as string | null | undefined),
      countryCode: sanitizeCountryCode(raw.countryCode, lang),
      preferredLanguage: lang,
      profileCompleted: Boolean(raw.profileCompleted),
      createdAt: createdIso,
      stats,
      recentQuestionIds: sanitizeRecentQuestionIds(raw.recentQuestionIds),
      lifelines,
    };

    // Ensure public leaderboard entry exists
    try {
      const lbSnap = await getDoc(lbRef);
      if (!lbSnap.exists()) {
        await setDoc(lbRef, buildSanitizedLeaderboardPayload(loaded));
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, leaderboardPath);
    }

    return { user: loaded, isNewUser: false };
  }

  // First-time Google Sign-In: create user doc first, then public leaderboard doc
  const lang = sanitizeLanguage(preferredLanguage);
  const countryCode = getDefaultCountryForLanguage(lang);
  const fallbackAvatars: AvatarId[] = ['cobalt', 'emerald', 'amber', 'violet', 'teal'];
  const avatarIdx =
    Math.abs(
      externalUser.email.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0)
    ) % fallbackAvatars.length;

  const newUser: UserProfile = {
    id: uid,
    username: sanitizeUsername(externalUser.email.split('@')[0] || externalUser.displayName),
    displayName: sanitizeDisplayName(externalUser.displayName),
    email: externalUser.email.trim().toLowerCase().slice(0, 160),
    provider: 'google',
    avatarId: fallbackAvatars[avatarIdx],
    photoUrl: cleanGooglePhoto,
    googlePhotoUrl: cleanGooglePhoto,
    countryCode,
    preferredLanguage: lang,
    profileCompleted: false,
    createdAt: new Date().toISOString(),
    stats: {
      totalPoints: 0,
      gamesPlayed: 0,
      correctAnswers: 0,
      questionsAnswered: 0,
      bestStreak: 0,
      topicPlays: {},
    },
    recentQuestionIds: [],
    lifelines: { ...EMPTY_LIFELINE_INVENTORY },
  };

  try {
    await setDoc(userRef, {
      uid,
      username: newUser.username,
      displayName: newUser.displayName,
      email: newUser.email,
      provider: 'google',
      avatarId: newUser.avatarId,
      photoUrl: newUser.photoUrl ?? null,
      googlePhotoUrl: newUser.googlePhotoUrl ?? null,
      countryCode: newUser.countryCode,
      preferredLanguage: newUser.preferredLanguage,
      profileCompleted: false,
      stats: sanitizeStats(newUser.stats),
      lifelines: sanitizeLifelines(newUser.lifelines),
      recentQuestionIds: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, userPath);
  }

  try {
    await setDoc(lbRef, buildSanitizedLeaderboardPayload(newUser));
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, leaderboardPath);
  }

  return { user: newUser, isNewUser: true };
}

export async function syncProfileAndOnboardingToCloud(user: UserProfile): Promise<void> {
  if (!isCloudUserActive(user.id)) return;
  const uid = user.id;
  const lang = sanitizeLanguage(user.preferredLanguage);
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', uid), {
      displayName: sanitizeDisplayName(user.displayName),
      avatarId: sanitizeAvatarId(user.avatarId),
      photoUrl: sanitizeAvatarPhotoUrl(user.photoUrl),
      googlePhotoUrl: sanitizeAvatarPhotoUrl(user.googlePhotoUrl),
      preferredLanguage: lang,
      countryCode: sanitizeCountryCode(user.countryCode, lang),
      profileCompleted: user.profileCompleted !== false,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'leaderboard', uid), buildSanitizedLeaderboardPayload(user), {
      merge: true,
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function syncStatsToCloud(
  user: UserProfile,
  includeLanguage = false
): Promise<void> {
  if (!isCloudUserActive(user.id)) return;
  const uid = user.id;
  const stats = sanitizeStats(user.stats);
  try {
    const batch = writeBatch(db);
    const userPatch: Record<string, unknown> = {
      stats,
      updatedAt: serverTimestamp(),
    };
    if (includeLanguage) {
      userPatch.preferredLanguage = sanitizeLanguage(user.preferredLanguage);
    }
    batch.update(doc(db, 'users', uid), userPatch);
    batch.update(doc(db, 'leaderboard', uid), {
      totalPoints: stats.totalPoints,
      gamesPlayed: stats.gamesPlayed,
      correctAnswers: stats.correctAnswers,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function syncLifelinesAndStatsToCloud(user: UserProfile): Promise<void> {
  if (!isCloudUserActive(user.id)) return;
  const uid = user.id;
  const stats = sanitizeStats(user.stats);
  const lifelines = sanitizeLifelines(user.lifelines);
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', uid), {
      stats,
      lifelines,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'leaderboard', uid), {
      totalPoints: stats.totalPoints,
      gamesPlayed: stats.gamesPlayed,
      correctAnswers: stats.correctAnswers,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function syncRecentQuestionsToCloud(
  uid: string,
  recentIds: string[]
): Promise<void> {
  if (!isCloudUserActive(uid)) return;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', uid), {
      recentQuestionIds: sanitizeRecentQuestionIds(recentIds),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function syncGetOrInitDailyMissions(
  uid: string,
  localState: DailyMissionsState
): Promise<DailyMissionsState> {
  if (!isCloudUserActive(uid)) return localState;
  const dateKey = localState.dateKey;
  if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(dateKey)) return localState;

  const path = `users/${uid}/dailyMissions/${dateKey}`;
  const missionRef = doc(db, 'users', uid, 'dailyMissions', dateKey);

  try {
    const snap = await getDoc(missionRef);
    if (snap.exists()) {
      const data = snap.data() as { dateKey?: string; missions?: DailyMission[] };
      if (
        data.dateKey === dateKey &&
        Array.isArray(data.missions) &&
        data.missions.length === 3
      ) {
        return {
          dateKey,
          missions: data.missions,
        };
      }
    }

    await setDoc(missionRef, {
      uid,
      dateKey,
      missions: localState.missions.slice(0, 3).map(sanitizeMissionEntry),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return localState;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function syncSaveDailyMissions(
  uid: string,
  state: DailyMissionsState
): Promise<void> {
  if (!isCloudUserActive(uid)) return;
  if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(state.dateKey)) return;
  const path = `users/${uid}/dailyMissions/${state.dateKey}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', uid, 'dailyMissions', state.dateKey), {
      missions: state.missions.slice(0, 3).map(sanitizeMissionEntry),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function syncClaimDailyMissionToCloud(
  uid: string,
  nextMissionsState: DailyMissionsState,
  updatedUser: UserProfile
): Promise<void> {
  if (!isCloudUserActive(uid)) return;
  if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(nextMissionsState.dateKey)) return;
  const path = `users/${uid}/dailyMissions/${nextMissionsState.dateKey}`;
  const stats = sanitizeStats(updatedUser.stats);
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', uid, 'dailyMissions', nextMissionsState.dateKey), {
      missions: nextMissionsState.missions.slice(0, 3).map(sanitizeMissionEntry),
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'users', uid), {
      stats,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'leaderboard', uid), {
      totalPoints: stats.totalPoints,
      gamesPlayed: stats.gamesPlayed,
      correctAnswers: stats.correctAnswers,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export function subscribeToCloudLeaderboard(
  currentUserId: string | null,
  onEntries: (entries: Omit<LeaderboardEntry, 'rank'>[]) => void
): Unsubscribe {
  if (!auth.currentUser) {
    onEntries([]);
    return () => {};
  }

  const q = query(
    collection(db, 'leaderboard'),
    where('isPublic', '==', true),
    limit(50)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const list: Omit<LeaderboardEntry, 'rank'>[] = snapshot.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          displayName: String(data.displayName ?? 'Player'),
          avatarId: sanitizeAvatarId(data.avatarId),
          photoUrl: sanitizeAvatarPhotoUrl(data.photoUrl as string | null | undefined),
          countryCode: typeof data.countryCode === 'string' ? data.countryCode : 'ES',
          totalPoints: clampInt(data.totalPoints, 0, 100000000),
          gamesPlayed: clampInt(data.gamesPlayed, 0, 1000000),
          correctAnswers: clampInt(data.correctAnswers, 0, 10000000),
          isCurrentUser: d.id === currentUserId,
        };
      });
      onEntries(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'leaderboard');
    }
  );
}

export async function syncDeleteCloudAccount(uid: string): Promise<void> {
  if (!isCloudUserActive(uid)) return;
  try {
    const missionsSnap = await getDocs(
      query(collection(db, 'users', uid, 'dailyMissions'), where('uid', '==', uid))
    );
    const batch = writeBatch(db);
    for (const missionDoc of missionsSnap.docs) {
      batch.delete(missionDoc.ref);
    }
    batch.delete(doc(db, 'leaderboard', uid));
    batch.delete(doc(db, 'users', uid));
    await batch.commit();
  } catch (err) {
    // Fallback delete of user doc if subcollection empty/already gone
    try {
      await deleteDoc(doc(db, 'users', uid));
    } catch {
      handleFirestoreError(err, OperationType.DELETE, `users/${uid}`);
    }
  }
}
