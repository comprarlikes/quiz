import type { CoreTopicId, LanguageCode } from '../i18n/translations';
import { getDefaultCountryForLanguage } from '../data/countries';
import { sanitizeAvatarPhotoUrl } from '../services/googleAuthService';

export type AvatarId =
  | 'amber'
  | 'cobalt'
  | 'emerald'
  | 'crimson'
  | 'violet'
  | 'slate'
  | 'teal'
  | 'gold';

export interface UserStats {
  totalPoints: number;
  gamesPlayed: number;
  correctAnswers: number;
  questionsAnswered: number;
  bestStreak: number;
  topicPlays: Partial<Record<CoreTopicId | 'random', number>>;
}

export type LifelineId =
  | 'fifty_fifty'
  | 'extra_time'
  | 'double_points'
  | 'skip_question'
  | 'smart_hint';

export type LifelineInventory = Record<LifelineId, number>;

export interface StoreItemDef {
  id: LifelineId;
  cost: number;
}

export const STORE_ITEMS: StoreItemDef[] = [
  { id: 'smart_hint', cost: 4000 },
  { id: 'skip_question', cost: 5500 },
  { id: 'extra_time', cost: 7500 },
  { id: 'fifty_fifty', cost: 10000 },
  { id: 'double_points', cost: 12000 },
];

export const MIN_STORE_ITEM_COST = Math.min(...STORE_ITEMS.map((item) => item.cost));

export function getPlayerLevelInfo(user: UserProfile | null | undefined) {
  const stats = user?.stats;
  const lifetimeXp =
    (stats?.correctAnswers ?? 0) * 90 +
    (stats?.gamesPlayed ?? 0) * 280 +
    (stats?.bestStreak ?? 0) * 50;
  const xpPerLevel = 600;
  const level = Math.floor(lifetimeXp / xpPerLevel) + 1;
  const currentXp = lifetimeXp % xpPerLevel;
  const progressPct = Math.min(100, Math.max(4, Math.round((currentXp / xpPerLevel) * 100)));
  return {
    level,
    currentXp,
    nextLevelXp: xpPerLevel,
    progressPct,
    lifetimeXp,
  };
}

export const EMPTY_LIFELINE_INVENTORY: LifelineInventory = {
  fifty_fifty: 0,
  extra_time: 0,
  double_points: 0,
  skip_question: 0,
  smart_hint: 0,
};

export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  email: string;
  passwordHash?: string;
  provider: 'local' | 'google';
  avatarId: AvatarId;
  photoUrl?: string | null;
  googlePhotoUrl?: string | null;
  countryCode?: string;
  preferredLanguage: LanguageCode;
  profileCompleted?: boolean;
  createdAt: string;
  stats: UserStats;
  recentQuestionIds?: string[];
  lifelines?: LifelineInventory;
}

export interface LeaderboardEntry {
  id: string;
  displayName: string;
  avatarId: AvatarId;
  photoUrl?: string | null;
  countryCode?: string;
  totalPoints: number;
  gamesPlayed: number;
  correctAnswers: number;
  isCurrentUser: boolean;
  rank: number;
}

export interface GooglePresetProfile {
  id: string;
  displayName: string;
  email: string;
  avatarId: AvatarId;
  photoUrl?: string | null;
}

export interface GoogleAccountInput {
  uid?: string;
  displayName: string;
  email: string;
  photoUrl?: string | null;
  avatarId?: AvatarId;
}

export interface OnboardingPayload {
  displayName: string;
  avatarId: AvatarId;
  photoUrl?: string | null;
  preferredLanguage: LanguageCode;
  countryCode: string;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
  avatarId: AvatarId;
  preferredLanguage?: LanguageCode;
}

export interface LoginPayload {
  emailOrUsername: string;
  password: string;
}

export interface QuizCompletionPayload {
  pointsEarned: number;
  correctCount: number;
  totalQuestions: number;
  bestStreakInGame: number;
  topicPlayed: CoreTopicId | 'random';
  languageUsed: LanguageCode;
}

const STORAGE_KEYS = {
  USERS: 'prisma_quiz_users_v1',
  SESSION_USER_ID: 'prisma_quiz_session_user_v1',
  RECENT_QUESTIONS_FALLBACK: 'prisma_quiz_recent_questions_v1',
} as const;

const MAX_RECENT_QUESTIONS = 120;

const SEEDED_RIVALS: Omit<LeaderboardEntry, 'rank' | 'isCurrentUser'>[] = [
  {
    id: 'rival-1',
    displayName: 'Elena Vance',
    avatarId: 'gold',
    countryCode: 'US',
    totalPoints: 2480,
    gamesPlayed: 6,
    correctAnswers: 21,
  },
  {
    id: 'rival-2',
    displayName: 'Mateo Ríos',
    avatarId: 'cobalt',
    countryCode: 'ES',
    totalPoints: 1940,
    gamesPlayed: 5,
    correctAnswers: 17,
  },
  {
    id: 'rival-3',
    displayName: 'Liam O’Connor',
    avatarId: 'emerald',
    countryCode: 'GB',
    totalPoints: 1520,
    gamesPlayed: 4,
    correctAnswers: 13,
  },
  {
    id: 'rival-4',
    displayName: 'Sofía Chen',
    avatarId: 'violet',
    countryCode: 'MX',
    totalPoints: 1160,
    gamesPlayed: 3,
    correctAnswers: 10,
  },
  {
    id: 'rival-5',
    displayName: 'Lucas Weber',
    avatarId: 'teal',
    countryCode: 'DE',
    totalPoints: 740,
    gamesPlayed: 2,
    correctAnswers: 6,
  },
  {
    id: 'rival-6',
    displayName: 'Chloé Laurent',
    avatarId: 'crimson',
    countryCode: 'FR',
    totalPoints: 390,
    gamesPlayed: 1,
    correctAnswers: 3,
  },
];

export const GOOGLE_PRESET_PROFILES: GooglePresetProfile[] = [
  {
    id: 'google-alex',
    displayName: 'Alex Rivera',
    email: 'alex.rivera@gmail.com',
    avatarId: 'cobalt',
  },
  {
    id: 'google-clara',
    displayName: 'Clara Mendoza',
    email: 'clara.mendoza@gmail.com',
    avatarId: 'emerald',
  },
  {
    id: 'google-marco',
    displayName: 'Marco Bellini',
    email: 'marco.bellini@gmail.com',
    avatarId: 'amber',
  },
];

function readUsersMap(): Record<string, UserProfile> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USERS);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, UserProfile>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeUsersMap(users: Record<string, UserProfile>) {
  try {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  } catch {
    // Ignore storage quota issues
  }
}

function setSessionUserId(userId: string | null) {
  try {
    if (userId) {
      localStorage.setItem(STORAGE_KEYS.SESSION_USER_ID, userId);
    } else {
      localStorage.removeItem(STORAGE_KEYS.SESSION_USER_ID);
    }
  } catch {
    // Ignore storage errors
  }
}

function createEmptyStats(): UserStats {
  return {
    totalPoints: 0,
    gamesPlayed: 0,
    correctAnswers: 0,
    questionsAnswered: 0,
    bestStreak: 0,
    topicPlays: {},
  };
}

export function needsProfileOnboarding(user: UserProfile | null | undefined): boolean {
  return Boolean(user && user.profileCompleted === false);
}

export function getUserLifelines(user: UserProfile | null | undefined): LifelineInventory {
  const saved = user?.lifelines;
  return {
    fifty_fifty:
      typeof saved?.fifty_fifty === 'number'
        ? Math.max(0, Math.floor(saved.fifty_fifty))
        : EMPTY_LIFELINE_INVENTORY.fifty_fifty,
    extra_time:
      typeof saved?.extra_time === 'number'
        ? Math.max(0, Math.floor(saved.extra_time))
        : EMPTY_LIFELINE_INVENTORY.extra_time,
    double_points:
      typeof saved?.double_points === 'number'
        ? Math.max(0, Math.floor(saved.double_points))
        : EMPTY_LIFELINE_INVENTORY.double_points,
    skip_question:
      typeof saved?.skip_question === 'number'
        ? Math.max(0, Math.floor(saved.skip_question))
        : EMPTY_LIFELINE_INVENTORY.skip_question,
    smart_hint:
      typeof saved?.smart_hint === 'number'
        ? Math.max(0, Math.floor(saved.smart_hint))
        : EMPTY_LIFELINE_INVENTORY.smart_hint,
  };
}

export function purchaseLifeline(
  userId: string,
  lifelineId: LifelineId
): { user?: UserProfile; error?: 'insufficient_points' | 'not_found' } {
  const item = STORE_ITEMS.find((entry) => entry.id === lifelineId);
  if (!item) return { error: 'not_found' };

  const users = readUsersMap();
  const existing = users[userId];
  if (!existing) return { error: 'not_found' };

  const prevStats = existing.stats ?? createEmptyStats();
  if (prevStats.totalPoints < item.cost) {
    return { error: 'insufficient_points' };
  }

  const currentInventory = getUserLifelines(existing);
  const updated: UserProfile = {
    ...existing,
    stats: {
      ...prevStats,
      totalPoints: prevStats.totalPoints - item.cost,
    },
    lifelines: {
      ...currentInventory,
      [lifelineId]: currentInventory[lifelineId] + 1,
    },
  };

  users[userId] = updated;
  writeUsersMap(users);
  return { user: updated };
}

export function consumeLifeline(
  userId: string,
  lifelineId: LifelineId
): UserProfile | null {
  const users = readUsersMap();
  const existing = users[userId];
  if (!existing) return null;

  const currentInventory = getUserLifelines(existing);
  if (currentInventory[lifelineId] <= 0) {
    return null;
  }

  const updated: UserProfile = {
    ...existing,
    lifelines: {
      ...currentInventory,
      [lifelineId]: currentInventory[lifelineId] - 1,
    },
  };

  users[userId] = updated;
  writeUsersMap(users);
  return updated;
}

export function awardBonusPoints(
  userId: string,
  points: number
): UserProfile | null {
  if (!Number.isFinite(points) || points <= 0) return null;

  const users = readUsersMap();
  const existing = users[userId];
  if (!existing) return null;

  const prevStats = existing.stats ?? createEmptyStats();
  const updated: UserProfile = {
    ...existing,
    stats: {
      ...prevStats,
      totalPoints: prevStats.totalPoints + Math.floor(points),
    },
  };

  users[userId] = updated;
  writeUsersMap(users);
  return updated;
}

function readFallbackRecentIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.RECENT_QUESTIONS_FALLBACK);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : [];
  } catch {
    return [];
  }
}

function writeFallbackRecentIds(ids: string[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.RECENT_QUESTIONS_FALLBACK, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors
  }
}

function appendBoundedQuestionId(list: string[], questionId: string): string[] {
  const filtered = list.filter((id) => id !== questionId);
  filtered.push(questionId);
  if (filtered.length > MAX_RECENT_QUESTIONS) {
    return filtered.slice(filtered.length - MAX_RECENT_QUESTIONS);
  }
  return filtered;
}

export function getRecentQuestionIds(userId?: string | null): string[] {
  if (userId) {
    const users = readUsersMap();
    const userRecent = users[userId]?.recentQuestionIds;
    if (Array.isArray(userRecent)) {
      return userRecent;
    }
  }
  return readFallbackRecentIds();
}

export function recordSeenQuestion(
  userId: string | null | undefined,
  questionId: string
): void {
  if (!questionId) return;

  const fallbackUpdated = appendBoundedQuestionId(readFallbackRecentIds(), questionId);
  writeFallbackRecentIds(fallbackUpdated);

  if (!userId) return;
  const users = readUsersMap();
  const existing = users[userId];
  if (!existing) return;

  users[userId] = {
    ...existing,
    recentQuestionIds: appendBoundedQuestionId(
      existing.recentQuestionIds ?? [],
      questionId
    ),
  };
  writeUsersMap(users);
}

export function getCurrentUser(): UserProfile | null {
  try {
    const sessionId = localStorage.getItem(STORAGE_KEYS.SESSION_USER_ID);
    if (!sessionId) return null;
    const users = readUsersMap();
    return users[sessionId] ?? null;
  } catch {
    return null;
  }
}

export function saveCloudUserToLocalCache(user: UserProfile): UserProfile {
  const users = readUsersMap();
  users[user.id] = user;
  writeUsersMap(users);
  setSessionUserId(user.id);
  return user;
}

export function registerUser(payload: RegisterPayload): {
  user?: UserProfile;
  error?: string;
} {
  const username = payload.username.trim();
  const email = payload.email.trim().toLowerCase();
  const password = payload.password;

  if (username.length < 2 || !email.includes('@') || password.length < 4) {
    return { error: 'validation' };
  }

  const users = readUsersMap();
  const existing = Object.values(users).find(
    (u) => u.email.toLowerCase() === email || u.username.toLowerCase() === username.toLowerCase()
  );
  if (existing) {
    return { error: 'exists' };
  }

  const preferredLanguage = payload.preferredLanguage ?? 'es';
  const id = `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const user: UserProfile = {
    id,
    username,
    displayName: username,
    email,
    passwordHash: btoa(password),
    provider: 'local',
    avatarId: payload.avatarId,
    photoUrl: null,
    googlePhotoUrl: null,
    countryCode: getDefaultCountryForLanguage(preferredLanguage),
    preferredLanguage,
    profileCompleted: false,
    createdAt: new Date().toISOString(),
    stats: createEmptyStats(),
    recentQuestionIds: [],
    lifelines: { ...EMPTY_LIFELINE_INVENTORY },
  };

  users[id] = user;
  writeUsersMap(users);
  setSessionUserId(id);
  return { user };
}

export function loginUser(payload: LoginPayload): {
  user?: UserProfile;
  error?: string;
} {
  const identifier = payload.emailOrUsername.trim().toLowerCase();
  const password = payload.password;
  if (!identifier || !password) {
    return { error: 'validation' };
  }

  const users = readUsersMap();
  const match = Object.values(users).find(
    (u) =>
      u.provider === 'local' &&
      (u.email.toLowerCase() === identifier || u.username.toLowerCase() === identifier)
  );

  if (!match || match.passwordHash !== btoa(password)) {
    return { error: 'credentials' };
  }

  setSessionUserId(match.id);
  return { user: match };
}

export function loginOrCreateGoogleAccount(
  input: GoogleAccountInput,
  preferredLanguage: LanguageCode = 'es'
): { user: UserProfile; isNewUser: boolean } {
  const normalizedEmail = input.email.trim().toLowerCase();
  const cleanName = input.displayName.trim() || normalizedEmail.split('@')[0] || 'Player';
  const cleanPhoto = sanitizeAvatarPhotoUrl(input.photoUrl);
  const targetId = input.uid
    ? input.uid
    : `google-${normalizedEmail.replace(/[^a-z0-9]/g, '-')}`;

  const users = readUsersMap();
  const existing =
    users[targetId] ??
    Object.values(users).find(
      (u) => u.provider === 'google' && u.email.toLowerCase() === normalizedEmail
    );

  if (existing) {
    const updatedExisting: UserProfile = {
      ...existing,
      googlePhotoUrl: cleanPhoto ?? existing.googlePhotoUrl ?? null,
      countryCode:
        existing.countryCode ?? getDefaultCountryForLanguage(existing.preferredLanguage),
    };
    users[existing.id] = updatedExisting;
    writeUsersMap(users);
    setSessionUserId(existing.id);
    return { user: updatedExisting, isNewUser: false };
  }

  const fallbackAvatars: AvatarId[] = ['cobalt', 'emerald', 'amber', 'violet', 'teal'];
  const pickedAvatar =
    input.avatarId ??
    fallbackAvatars[
      Math.abs(
        normalizedEmail.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0)
      ) % fallbackAvatars.length
    ];

  const created: UserProfile = {
    id: targetId,
    username: normalizedEmail.split('@')[0] || cleanName,
    displayName: cleanName,
    email: normalizedEmail,
    provider: 'google',
    avatarId: pickedAvatar,
    photoUrl: cleanPhoto,
    googlePhotoUrl: cleanPhoto,
    countryCode: getDefaultCountryForLanguage(preferredLanguage),
    preferredLanguage,
    profileCompleted: false,
    createdAt: new Date().toISOString(),
    stats: createEmptyStats(),
    recentQuestionIds: [],
    lifelines: { ...EMPTY_LIFELINE_INVENTORY },
  };

  users[created.id] = created;
  writeUsersMap(users);
  setSessionUserId(created.id);
  return { user: created, isNewUser: true };
}

export function completeUserOnboarding(
  userId: string,
  payload: OnboardingPayload
): UserProfile | null {
  const users = readUsersMap();
  const existing = users[userId];
  if (!existing) return null;

  const trimmedName = payload.displayName.trim();
  const cleanPhoto =
    payload.photoUrl === null
      ? null
      : sanitizeAvatarPhotoUrl(payload.photoUrl ?? existing.photoUrl);

  const updated: UserProfile = {
    ...existing,
    displayName: trimmedName.length >= 2 ? trimmedName : existing.displayName,
    avatarId: payload.avatarId ?? existing.avatarId,
    photoUrl: cleanPhoto,
    preferredLanguage: payload.preferredLanguage,
    countryCode:
      payload.countryCode ||
      existing.countryCode ||
      getDefaultCountryForLanguage(payload.preferredLanguage),
    profileCompleted: true,
    stats: existing.stats ?? createEmptyStats(),
    recentQuestionIds: existing.recentQuestionIds ?? [],
    lifelines: existing.lifelines ?? { ...EMPTY_LIFELINE_INVENTORY },
  };

  users[userId] = updated;
  writeUsersMap(users);
  setSessionUserId(userId);
  return updated;
}

export function generateRandomGoogleProfile(): GooglePresetProfile {
  const names = [
    ['Daniel Vega', 'daniel.vega'],
    ['Adrián Soler', 'adrian.soler'],
    ['Lucía Navarro', 'lucia.navarro'],
    ['Noah Martín', 'noah.martin'],
    ['Hugo Campos', 'hugo.campos'],
  ];
  const avatars: AvatarId[] = ['amber', 'cobalt', 'emerald', 'teal', 'violet', 'gold'];
  const picked = names[Math.floor(Math.random() * names.length)];
  const suffix = Math.floor(10 + Math.random() * 89);
  const avatarId = avatars[Math.floor(Math.random() * avatars.length)];
  return {
    id: `google-gen-${Date.now()}`,
    displayName: picked[0],
    email: `${picked[1]}${suffix}@gmail.com`,
    avatarId,
  };
}

export function updateUserProfile(
  userId: string,
  updates: Partial<
    Pick<
      UserProfile,
      'displayName' | 'avatarId' | 'photoUrl' | 'preferredLanguage' | 'countryCode'
    >
  >
): UserProfile | null {
  const users = readUsersMap();
  const existing = users[userId];
  if (!existing) return null;

  const nextPhotoUrl =
    updates.photoUrl === undefined
      ? existing.photoUrl
      : updates.photoUrl === null
        ? null
        : sanitizeAvatarPhotoUrl(updates.photoUrl);

  const updated: UserProfile = {
    ...existing,
    displayName:
      typeof updates.displayName === 'string' && updates.displayName.trim()
        ? updates.displayName.trim()
        : existing.displayName,
    avatarId: updates.avatarId ?? existing.avatarId,
    photoUrl: nextPhotoUrl,
    preferredLanguage: updates.preferredLanguage ?? existing.preferredLanguage,
    countryCode: updates.countryCode ?? existing.countryCode,
  };

  users[userId] = updated;
  writeUsersMap(users);
  return updated;
}

export function recordQuestionAnswer(
  userId: string,
  pointsEarned: number,
  isCorrect: boolean,
  bestStreakInGame: number
): UserProfile | null {
  const users = readUsersMap();
  const existing = users[userId];
  if (!existing) return null;

  const prevStats = existing.stats ?? createEmptyStats();
  const updated: UserProfile = {
    ...existing,
    stats: {
      ...prevStats,
      totalPoints: prevStats.totalPoints + Math.max(0, pointsEarned),
      correctAnswers: prevStats.correctAnswers + (isCorrect ? 1 : 0),
      questionsAnswered: prevStats.questionsAnswered + 1,
      bestStreak: Math.max(prevStats.bestStreak, bestStreakInGame),
    },
  };

  users[userId] = updated;
  writeUsersMap(users);
  return updated;
}

export function finalizeQuizRound(
  userId: string,
  topicPlayed: CoreTopicId | 'random',
  languageUsed: LanguageCode
): UserProfile | null {
  const users = readUsersMap();
  const existing = users[userId];
  if (!existing) return null;

  const prevStats = existing.stats ?? createEmptyStats();
  const prevPlays = prevStats.topicPlays?.[topicPlayed] ?? 0;

  const updated: UserProfile = {
    ...existing,
    preferredLanguage: languageUsed,
    stats: {
      ...prevStats,
      gamesPlayed: prevStats.gamesPlayed + 1,
      topicPlays: {
        ...prevStats.topicPlays,
        [topicPlayed]: prevPlays + 1,
      },
    },
  };

  users[userId] = updated;
  writeUsersMap(users);
  return updated;
}

export function recordQuizCompletion(
  userId: string,
  result: QuizCompletionPayload
): UserProfile | null {
  const users = readUsersMap();
  const existing = users[userId];
  if (!existing) return null;

  const prevStats = existing.stats ?? createEmptyStats();
  const prevPlays = prevStats.topicPlays?.[result.topicPlayed] ?? 0;

  const updated: UserProfile = {
    ...existing,
    preferredLanguage: result.languageUsed,
    stats: {
      totalPoints: prevStats.totalPoints + Math.max(0, result.pointsEarned),
      gamesPlayed: prevStats.gamesPlayed + 1,
      correctAnswers: prevStats.correctAnswers + Math.max(0, result.correctCount),
      questionsAnswered: prevStats.questionsAnswered + Math.max(0, result.totalQuestions),
      bestStreak: Math.max(prevStats.bestStreak, result.bestStreakInGame),
      topicPlays: {
        ...prevStats.topicPlays,
        [result.topicPlayed]: prevPlays + 1,
      },
    },
  };

  users[userId] = updated;
  writeUsersMap(users);
  return updated;
}

export function getLeaderboard(
  currentUserId: string | null,
  cloudEntries: Omit<LeaderboardEntry, 'rank'>[] = []
): LeaderboardEntry[] {
  const users = Object.values(readUsersMap());
  const byId = new Map<string, Omit<LeaderboardEntry, 'rank'>>();

  for (const rival of SEEDED_RIVALS) {
    byId.set(rival.id, {
      ...rival,
      isCurrentUser: false,
    });
  }

  for (const u of users) {
    byId.set(u.id, {
      id: u.id,
      displayName: u.displayName,
      avatarId: u.avatarId,
      photoUrl: u.photoUrl ?? null,
      countryCode: u.countryCode ?? getDefaultCountryForLanguage(u.preferredLanguage),
      totalPoints: u.stats?.totalPoints ?? 0,
      gamesPlayed: u.stats?.gamesPlayed ?? 0,
      correctAnswers: u.stats?.correctAnswers ?? 0,
      isCurrentUser: u.id === currentUserId,
    });
  }

  for (const cloudEntry of cloudEntries) {
    byId.set(cloudEntry.id, {
      ...cloudEntry,
      isCurrentUser: cloudEntry.id === currentUserId,
    });
  }

  const pool = Array.from(byId.values());
  pool.sort((a, b) => {
    if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
    if (b.correctAnswers !== a.correctAnswers) return b.correctAnswers - a.correctAnswers;
    return a.displayName.localeCompare(b.displayName);
  });

  return pool.map((entry, idx) => ({
    ...entry,
    rank: idx + 1,
  }));
}

export function logoutUser() {
  setSessionUserId(null);
}

export function deleteUserAccount(userId: string): void {
  if (!userId) return;
  const users = readUsersMap();
  if (userId in users) {
    delete users[userId];
    writeUsersMap(users);
  }
  try {
    const activeId = localStorage.getItem(STORAGE_KEYS.SESSION_USER_ID);
    if (activeId === userId) {
      localStorage.removeItem(STORAGE_KEYS.SESSION_USER_ID);
      localStorage.removeItem(STORAGE_KEYS.RECENT_QUESTIONS_FALLBACK);
    }
  } catch {
    // Ignore storage errors
  }
}
