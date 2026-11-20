import type { CoreTopicId } from '../i18n/translations';
import { awardBonusPoints, type UserProfile } from './userStore';

export type MissionKind =
  | 'topic_correct'
  | 'complete_games'
  | 'streak'
  | 'fast_answer'
  | 'no_lifelines_win';

export interface DailyMission {
  id: string;
  templateId: string;
  kind: MissionKind;
  topicId?: CoreTopicId;
  maxSeconds?: number;
  target: number;
  progress: number;
  reward: number;
  claimed: boolean;
}

export interface DailyMissionsState {
  dateKey: string;
  missions: DailyMission[];
}

interface MissionTemplate {
  templateId: string;
  kind: MissionKind;
  topicId?: CoreTopicId;
  maxSeconds?: number;
  target: number;
  reward: number;
}

const DAILY_MISSIONS_STORAGE_KEY = 'prisma_quiz_daily_missions_v1';
const DAILY_MISSION_COUNT = 3;

const MISSION_POOL: MissionTemplate[] = [
  // Topic mastery missions
  { templateId: 'topic-sports-5', kind: 'topic_correct', topicId: 'sports', target: 5, reward: 650 },
  { templateId: 'topic-cinema-5', kind: 'topic_correct', topicId: 'cinema', target: 5, reward: 650 },
  { templateId: 'topic-history-5', kind: 'topic_correct', topicId: 'history', target: 5, reward: 650 },
  { templateId: 'topic-gaming-5', kind: 'topic_correct', topicId: 'gaming', target: 5, reward: 650 },
  { templateId: 'topic-general-6', kind: 'topic_correct', topicId: 'general', target: 6, reward: 700 },
  { templateId: 'topic-animals-5', kind: 'topic_correct', topicId: 'animals', target: 5, reward: 600 },
  { templateId: 'topic-music-5', kind: 'topic_correct', topicId: 'music', target: 5, reward: 600 },
  { templateId: 'topic-food-5', kind: 'topic_correct', topicId: 'food', target: 5, reward: 600 },
  { templateId: 'topic-religion-4', kind: 'topic_correct', topicId: 'religion', target: 4, reward: 550 },

  // Complete full 15-question rounds
  { templateId: 'games-2', kind: 'complete_games', target: 2, reward: 750 },
  { templateId: 'games-3', kind: 'complete_games', target: 3, reward: 950 },

  // Consecutive answer streaks
  { templateId: 'streak-4', kind: 'streak', target: 4, reward: 600 },
  { templateId: 'streak-6', kind: 'streak', target: 6, reward: 850 },

  // Fast-reflex answers
  { templateId: 'fast-3-4s', kind: 'fast_answer', maxSeconds: 4, target: 3, reward: 700 },
  { templateId: 'fast-5-5s', kind: 'fast_answer', maxSeconds: 5, target: 5, reward: 850 },

  // Pure skill round without lifelines
  { templateId: 'no-lifelines-win', kind: 'no_lifelines_win', target: 1, reward: 1000 },
];

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function shuffleTemplates(items: MissionTemplate[]): MissionTemplate[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function generateDailyMissions(dateKey: string): DailyMissionsState {
  const shuffled = shuffleTemplates(MISSION_POOL);
  const picked: MissionTemplate[] = [];
  const usedKinds = new Set<MissionKind>();
  const usedTemplates = new Set<string>();

  // Pick 3 distinct mission archetypes (variety guaranteed, zero repeats)
  for (const tpl of shuffled) {
    if (picked.length >= DAILY_MISSION_COUNT) break;
    if (usedKinds.has(tpl.kind) || usedTemplates.has(tpl.templateId)) continue;
    usedKinds.add(tpl.kind);
    usedTemplates.add(tpl.templateId);
    picked.push(tpl);
  }

  // Fallback safeguard if pool ever shrinks
  if (picked.length < DAILY_MISSION_COUNT) {
    for (const tpl of shuffled) {
      if (picked.length >= DAILY_MISSION_COUNT) break;
      if (usedTemplates.has(tpl.templateId)) continue;
      usedTemplates.add(tpl.templateId);
      picked.push(tpl);
    }
  }

  return {
    dateKey,
    missions: picked.map((tpl, idx) => ({
      id: `${dateKey}-${tpl.templateId}-${idx}`,
      templateId: tpl.templateId,
      kind: tpl.kind,
      topicId: tpl.topicId,
      maxSeconds: tpl.maxSeconds,
      target: tpl.target,
      progress: 0,
      reward: tpl.reward,
      claimed: false,
    })),
  };
}

function readDailyMissionsMap(): Record<string, DailyMissionsState> {
  try {
    const raw = localStorage.getItem(DAILY_MISSIONS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, DailyMissionsState>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeDailyMissionsMap(map: Record<string, DailyMissionsState>) {
  try {
    localStorage.setItem(DAILY_MISSIONS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

function isValidStateForDate(
  state: DailyMissionsState | undefined,
  todayKey: string
): state is DailyMissionsState {
  return Boolean(
    state &&
      state.dateKey === todayKey &&
      Array.isArray(state.missions) &&
      state.missions.length === DAILY_MISSION_COUNT
  );
}

export function getDailyMissionsForUser(
  userId: string,
  now = new Date()
): DailyMissionsState {
  const todayKey = getLocalDateKey(now);
  const map = readDailyMissionsMap();
  const existing = map[userId];

  if (isValidStateForDate(existing, todayKey)) {
    return existing;
  }

  const fresh = generateDailyMissions(todayKey);
  map[userId] = fresh;
  writeDailyMissionsMap(map);
  return fresh;
}

export function clearDailyMissionsForUser(userId: string): void {
  if (!userId) return;
  const map = readDailyMissionsMap();
  if (userId in map) {
    delete map[userId];
    writeDailyMissionsMap(map);
  }
}

export function saveDailyMissionsStateToLocal(
  userId: string,
  state: DailyMissionsState
): void {
  if (!userId || !state?.dateKey) return;
  const map = readDailyMissionsMap();
  map[userId] = state;
  writeDailyMissionsMap(map);
}

export function recordMissionQuestionProgress(
  userId: string,
  payload: {
    topicId: CoreTopicId;
    isCorrect: boolean;
    currentStreak: number;
    elapsedSec: number;
  },
  now = new Date()
): DailyMissionsState {
  const state = getDailyMissionsForUser(userId, now);
  if (!payload.isCorrect) return state;

  let changed = false;
  const nextMissions = state.missions.map((mission) => {
    if (mission.progress >= mission.target) return mission;

    if (mission.kind === 'topic_correct' && mission.topicId === payload.topicId) {
      changed = true;
      return {
        ...mission,
        progress: Math.min(mission.target, mission.progress + 1),
      };
    }

    if (mission.kind === 'streak') {
      const nextProgress = Math.min(
        mission.target,
        Math.max(mission.progress, payload.currentStreak)
      );
      if (nextProgress !== mission.progress) {
        changed = true;
        return { ...mission, progress: nextProgress };
      }
    }

    if (
      mission.kind === 'fast_answer' &&
      typeof mission.maxSeconds === 'number' &&
      payload.elapsedSec <= mission.maxSeconds
    ) {
      changed = true;
      return {
        ...mission,
        progress: Math.min(mission.target, mission.progress + 1),
      };
    }

    return mission;
  });

  if (!changed) return state;

  const updated: DailyMissionsState = {
    ...state,
    missions: nextMissions,
  };
  const map = readDailyMissionsMap();
  map[userId] = updated;
  writeDailyMissionsMap(map);
  return updated;
}

export function recordMissionRoundCompleted(
  userId: string,
  payload: {
    correctCount: number;
    totalQuestions: number;
    usedAnyLifeline: boolean;
  },
  now = new Date()
): DailyMissionsState {
  const state = getDailyMissionsForUser(userId, now);
  const passThreshold = Math.ceil(Math.max(1, payload.totalQuestions) / 2);
  const wonWithoutLifelines =
    !payload.usedAnyLifeline && payload.correctCount >= passThreshold;

  let changed = false;
  const nextMissions = state.missions.map((mission) => {
    if (mission.progress >= mission.target) return mission;

    if (mission.kind === 'complete_games') {
      changed = true;
      return {
        ...mission,
        progress: Math.min(mission.target, mission.progress + 1),
      };
    }

    if (mission.kind === 'no_lifelines_win' && wonWithoutLifelines) {
      changed = true;
      return {
        ...mission,
        progress: mission.target,
      };
    }

    return mission;
  });

  if (!changed) return state;

  const updated: DailyMissionsState = {
    ...state,
    missions: nextMissions,
  };
  const map = readDailyMissionsMap();
  map[userId] = updated;
  writeDailyMissionsMap(map);
  return updated;
}

export function claimDailyMissionReward(
  userId: string,
  missionId: string,
  now = new Date()
): {
  user?: UserProfile;
  state: DailyMissionsState;
  claimedMission?: DailyMission;
  error?: 'not_found' | 'incomplete' | 'already_claimed';
} {
  const state = getDailyMissionsForUser(userId, now);
  const targetMission = state.missions.find((m) => m.id === missionId);

  if (!targetMission) {
    return { state, error: 'not_found' };
  }
  if (targetMission.claimed) {
    return { state, error: 'already_claimed' };
  }
  if (targetMission.progress < targetMission.target) {
    return { state, error: 'incomplete' };
  }

  const updatedUser = awardBonusPoints(userId, targetMission.reward);
  if (!updatedUser) {
    return { state, error: 'not_found' };
  }

  const updatedMission: DailyMission = {
    ...targetMission,
    claimed: true,
  };
  const nextState: DailyMissionsState = {
    ...state,
    missions: state.missions.map((m) => (m.id === missionId ? updatedMission : m)),
  };

  const map = readDailyMissionsMap();
  map[userId] = nextState;
  writeDailyMissionsMap(map);

  return {
    user: updatedUser,
    state: nextState,
    claimedMission: updatedMission,
  };
}

export function getDailyMissionsSummary(state: DailyMissionsState) {
  const totalCount = state.missions.length;
  const completedCount = state.missions.filter((m) => m.progress >= m.target).length;
  const claimedCount = state.missions.filter((m) => m.claimed).length;
  const claimableCount = state.missions.filter(
    (m) => m.progress >= m.target && !m.claimed
  ).length;
  return {
    totalCount,
    completedCount,
    claimedCount,
    claimableCount,
  };
}
