import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  BellOff,
  BookOpen,
  CheckCircle2,
  Clock,
  Film,
  Gamepad2,
  Globe,
  Home,
  Landmark,
  Layers,
  Lightbulb,
  Music,
  PawPrint,
  Play,
  Radio,
  RefreshCw,
  RotateCcw,
  Scissors,
  ShoppingBag,
  Shuffle,
  Snowflake,
  Sparkles,
  Trophy,
  Utensils,
  Volume2,
  VolumeX,
  XCircle,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import {
  ALL_TOPIC_CHOICES,
  buildSmartHint,
  getQuestionsForSession,
  getReplacementQuestion,
  type SessionQuestion,
} from './data/questions';
import {
  LANGUAGES,
  TRANSLATIONS,
  type LanguageCode,
  type TopicSelection,
} from './i18n/translations';
import { APP_STRINGS } from './i18n/appStrings';
import { soundEngine } from './audio/soundEngine';
import { speechEngine } from './audio/speechEngine';
import type { ModelType } from './scene/proceduralModels';
import { QuizStage3D, type QuizPhase } from './scene/QuizStage3D';
import type { GameModeId } from './scene/HomeModesStage3D';
import {
  consumeLifeline,
  deleteUserAccount,
  finalizeQuizRound,
  getCurrentUser,
  getLeaderboard,
  getRecentQuestionIds,
  getUserLifelines,
  loginOrCreateGoogleAccount,
  logoutUser,
  needsProfileOnboarding,
  recordQuestionAnswer,
  recordSeenQuestion,
  saveCloudUserToLocalCache,
  type LeaderboardEntry,
  type LifelineId,
  type UserProfile,
} from './storage/userStore';
import {
  claimDailyMissionReward,
  clearDailyMissionsForUser,
  getDailyMissionsForUser,
  getDailyMissionsSummary,
  recordMissionQuestionProgress,
  recordMissionRoundCompleted,
  saveDailyMissionsStateToLocal,
  type DailyMissionsState,
} from './storage/dailyMissions';
import {
  deleteExternalAuthUser,
  signOutExternalAuth,
  subscribeToFirebaseAuth,
} from './services/googleAuthService';
import {
  subscribeToCloudLeaderboard,
  syncClaimDailyMissionToCloud,
  syncDeleteCloudAccount,
  syncGetOrInitDailyMissions,
  syncLifelinesAndStatsToCloud,
  syncLoadOrCreateCloudGoogleUser,
  syncRecentQuestionsToCloud,
  syncSaveDailyMissions,
  syncStatsToCloud,
} from './services/firestoreSyncService';
import { AuthScreen } from './components/AuthScreen';
import { OnboardingScreen } from './components/OnboardingScreen';
import { HomeScreen, type HomeTab } from './components/HomeScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { RankingScreen } from './components/RankingScreen';
import { StoreScreen } from './components/StoreScreen';

const LETTERS = ['A', 'B', 'C', 'D'];
const BEST_SCORE_KEY = 'prisma_quiz_3d_best_score';

type AppScreen = 'auth' | 'onboarding' | 'home' | 'profile' | 'ranking' | 'store' | 'quiz';

const TOPIC_ICONS: Record<TopicSelection, LucideIcon> = {
  general: Globe,
  history: Landmark,
  sports: Trophy,
  cinema: Film,
  music: Music,
  animals: PawPrint,
  food: Utensils,
  gaming: Gamepad2,
  religion: BookOpen,
  random: Shuffle,
};

const TOPIC_PREVIEW_MODELS: Record<TopicSelection, ModelType> = {
  general: 'skyscraper',
  history: 'lander',
  sports: 'trophy',
  cinema: 'cinema',
  music: 'music',
  animals: 'animal',
  food: 'food',
  gaming: 'gamepad',
  religion: 'religion',
  random: 'saturn',
};

interface AnswerRecord {
  questionId: string;
  selectedIndex: number | null;
  correctIndex: number;
  isCorrect: boolean;
  timedOut: boolean;
  pointsEarned: number;
}

type WelcomeStep = 'language' | 'topic';

export default function App() {
  // User session & top-level screen routing
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => getCurrentUser());
  const [screen, setScreen] = useState<AppScreen>(() => {
    const u = getCurrentUser();
    if (!u) return 'auth';
    return needsProfileOnboarding(u) ? 'onboarding' : 'home';
  });
  const [uiLang, setUiLang] = useState<LanguageCode>(
    () => getCurrentUser()?.preferredLanguage ?? 'es'
  );
  const [preferredDemoMode, setPreferredDemoMode] = useState<boolean>(false);

  // Step 1 & Step 2 pre-game state
  const [selectedLang, setSelectedLang] = useState<LanguageCode | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<TopicSelection | null>(null);
  const [welcomeStep, setWelcomeStep] = useState<WelcomeStep>('language');

  const activeLang: LanguageCode = selectedLang ?? uiLang;
  const t = TRANSLATIONS[activeLang];
  const appT = APP_STRINGS[activeLang];

  // Active session state
  const [phase, setPhase] = useState<QuizPhase>('welcome');
  const [sessionQuestions, setSessionQuestions] = useState<SessionQuestion[]>(() =>
    getQuestionsForSession('es', 'general')
  );
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);

  const [timerDuration, setTimerDuration] = useState<number>(10);
  const [timeRemaining, setTimeRemaining] = useState<number>(10);

  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(true);
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(true);
  const [demoMode, setDemoMode] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(0);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(BEST_SCORE_KEY);
      return saved ? Number(saved) || 0 : 0;
    } catch {
      return 0;
    }
  });
  const [history, setHistory] = useState<AnswerRecord[]>([]);
  const [demoAdvanceCountdown, setDemoAdvanceCountdown] = useState<number | null>(null);
  const [eliminatedIndices, setEliminatedIndices] = useState<number[]>([]);
  const [usedLifelines, setUsedLifelines] = useState<Partial<Record<LifelineId, boolean>>>({});
  const [doublePointsActive, setDoublePointsActive] = useState<boolean>(false);
  const [activeHint, setActiveHint] = useState<string | null>(null);
  const [isTimeFrozen, setIsTimeFrozen] = useState<boolean>(false);
  const [timeBoostNotice, setTimeBoostNotice] = useState<boolean>(false);
  const [questionSwappedNotice, setQuestionSwappedNotice] = useState<boolean>(false);
  const [timeBoostCap, setTimeBoostCap] = useState<number>(10);
  const [swapCounter, setSwapCounter] = useState<number>(0);
  const [autoDiscardTriggered, setAutoDiscardTriggered] = useState<boolean>(false);
  const [storeReturnScreen, setStoreReturnScreen] = useState<'home' | 'quiz'>('home');
  const [homeTab, setHomeTab] = useState<HomeTab>('modes');
  const [dailyMissionsState, setDailyMissionsState] = useState<DailyMissionsState>(() => {
    const initialUser = getCurrentUser();
    return initialUser
      ? getDailyMissionsForUser(initialUser.id)
      : { dateKey: '', missions: [] };
  });
  const [cloudLeaderboard, setCloudLeaderboard] = useState<Omit<LeaderboardEntry, 'rank'>[]>([]);

  // Defensive question resolution so index is always valid
  const safeQuestionIndex =
    sessionQuestions.length > 0
      ? Math.min(Math.max(0, questionIndex), sessionQuestions.length - 1)
      : 0;
  const currentQuestion: SessionQuestion =
    sessionQuestions[safeQuestionIndex] ?? getQuestionsForSession(activeLang, 'general')[0];

  // Preview model in welcome screen matches hovered/selected topic
  const stageModelType: ModelType =
    phase === 'welcome' && selectedTopic
      ? TOPIC_PREVIEW_MODELS[selectedTopic]
      : currentQuestion.modelType;

  // Keep refs synced for timer & async closures
  const currentUserRef = useRef(currentUser);
  currentUserRef.current = currentUser;
  const screenRef = useRef(screen);
  screenRef.current = screen;
  const uiLangRef = useRef(uiLang);
  uiLangRef.current = uiLang;
  const dailyMissionsStateRef = useRef(dailyMissionsState);
  dailyMissionsStateRef.current = dailyMissionsState;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const langRef = useRef(activeLang);
  langRef.current = activeLang;
  const selectedTopicRef = useRef(selectedTopic);
  selectedTopicRef.current = selectedTopic;
  const voiceEnabledRef = useRef(voiceEnabled);
  voiceEnabledRef.current = voiceEnabled;
  const sessionRef = useRef(sessionQuestions);
  sessionRef.current = sessionQuestions;
  const questionRef = useRef(currentQuestion);
  questionRef.current = currentQuestion;
  const questionIndexRef = useRef(safeQuestionIndex);
  questionIndexRef.current = safeQuestionIndex;
  const streakRef = useRef(streak);
  streakRef.current = streak;
  const bestStreakRef = useRef(bestStreak);
  bestStreakRef.current = bestStreak;
  const scoreRef = useRef(score);
  scoreRef.current = score;
  const historyRef = useRef(history);
  historyRef.current = history;
  const eliminatedIndicesRef = useRef(eliminatedIndices);
  eliminatedIndicesRef.current = eliminatedIndices;
  const doublePointsRef = useRef(doublePointsActive);
  doublePointsRef.current = doublePointsActive;
  const usedLifelinesRef = useRef(usedLifelines);
  usedLifelinesRef.current = usedLifelines;
  const swappedIdsRef = useRef<string[]>([]);
  const remainingMsRef = useRef<number>(10000);
  const frozenUntilMsRef = useRef<number>(0);
  const questionElapsedMsRef = useRef<number>(0);
  const answerElapsedSecRef = useRef<number>(0);
  const usedAnyLifelineInRoundRef = useRef<boolean>(false);
  const demoModeRef = useRef<boolean>(demoMode);
  demoModeRef.current = demoMode;
  const recordedRoundRef = useRef<boolean>(false);
  const selectionLockedRef = useRef<boolean>(false);
  const suspenseTimeoutRef = useRef<number | null>(null);

  const clearSuspenseTimer = useCallback(() => {
    if (suspenseTimeoutRef.current !== null) {
      window.clearTimeout(suspenseTimeoutRef.current);
      suspenseTimeoutRef.current = null;
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = screen === 'quiz' ? activeLang : uiLang;
  }, [screen, activeLang, uiLang]);

  useEffect(() => {
    speechEngine.onSpeakingChange(setIsSpeaking);
    return () => {
      clearSuspenseTimer();
      speechEngine.onSpeakingChange(null);
      speechEngine.stop();
    };
  }, [clearSuspenseTimer]);

  useEffect(() => {
    speechEngine.setEnabled(voiceEnabled);
  }, [voiceEnabled]);

  useEffect(() => {
    soundEngine.setMuted(!sfxEnabled);
  }, [sfxEnabled]);

  const updateBestScore = useCallback((nextScore: number) => {
    setBestScore((prev) => {
      const updated = Math.max(prev, nextScore);
      try {
        localStorage.setItem(BEST_SCORE_KEY, String(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  }, []);

  const speakQuestionItem = useCallback(
    (q: SessionQuestion | undefined, idx: number, lang: LanguageCode) => {
      if (!voiceEnabledRef.current || !q) return;
      const strings = TRANSLATIONS[lang];
      const topicLabel = strings.topics[q.topicId] ?? strings.topics.general;
      const text = `${strings.spokenQuestionPrefix(idx + 1, topicLabel)} ${q.question}`;
      void speechEngine.speakText(text, lang);
    },
    []
  );

  const handleRepeatVoice = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playClick();
    if (!voiceEnabledRef.current) {
      setVoiceEnabled(true);
      speechEngine.setEnabled(true);
    }
    const lang = langRef.current;
    const q = questionRef.current;
    if (!q) return;
    const strings = TRANSLATIONS[lang];

    if (phaseRef.current === 'reveal') {
      const correctAns = q.options[q.correctIndex] ?? '';
      const lastRecord = historyRef.current[historyRef.current.length - 1];
      let msg = '';
      if (lastRecord?.timedOut) {
        msg = strings.spokenRevealTimeout(correctAns, q.explanation);
      } else if (lastRecord?.isCorrect) {
        msg = strings.spokenRevealCorrect(correctAns, q.explanation);
      } else {
        msg = strings.spokenRevealWrong(correctAns, q.explanation);
      }
      void speechEngine.speakText(msg, lang);
    } else {
      speakQuestionItem(q, questionIndexRef.current, lang);
    }
  }, [speakQuestionItem]);

  const toggleVoice = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playClick();
    setVoiceEnabled((prev) => {
      const next = !prev;
      speechEngine.setEnabled(next);
      return next;
    });
  }, []);

  const toggleSfx = useCallback(() => {
    soundEngine.unlock();
    setSfxEnabled((prev) => {
      const next = !prev;
      soundEngine.setMuted(!next);
      if (next) {
        soundEngine.playClick();
      }
      return next;
    });
  }, []);

  const resolveQuestion = useCallback(
    (
      chosenIdx: number | null,
      wasTimeout: boolean,
      remainingAtAnswer: number,
      fromSuspense = false
    ) => {
      if (fromSuspense) {
        if (phaseRef.current !== 'suspense') return;
      } else {
        if (phaseRef.current !== 'question') return;
      }

      selectionLockedRef.current = true;

      const lang = langRef.current;
      const strings = TRANSLATIONS[lang];
      const q = questionRef.current;
      if (!q) return;

      const safeCorrectIdx =
        q.correctIndex >= 0 && q.correctIndex < q.options.length ? q.correctIndex : 0;
      const isCorrect = !wasTimeout && chosenIdx === safeCorrectIdx;

      setSelectedIndex(chosenIdx);
      setTimedOut(wasTimeout);
      setPhase('reveal');

      if (wasTimeout) {
        soundEngine.playTimeout();
      } else if (isCorrect) {
        soundEngine.playCorrect();
      } else {
        soundEngine.playWrong();
      }

      let pointsEarned = 0;
      let nextBestStreak = bestStreakRef.current;
      if (isCorrect) {
        const speedBonus = Math.round(remainingAtAnswer * 12);
        const streakBonus = streakRef.current * 25;
        const basePoints = 100 + speedBonus + streakBonus;
        pointsEarned = doublePointsRef.current ? basePoints * 2 : basePoints;
        const nextStreak = streakRef.current + 1;
        nextBestStreak = Math.max(bestStreakRef.current, nextStreak);
        setScore((prev) => {
          const next = prev + pointsEarned;
          updateBestScore(next);
          return next;
        });
        setStreak(nextStreak);
        setBestStreak(nextBestStreak);
      } else {
        setStreak(0);
      }

      // Immediately credit user profile, global ranking, and daily missions on reveal
      if (currentUserRef.current) {
        const updated = recordQuestionAnswer(
          currentUserRef.current.id,
          pointsEarned,
          isCorrect,
          nextBestStreak
        );
        if (updated) {
          setCurrentUser(updated);
          void syncStatsToCloud(updated).catch(() => {});
        }
        if (!demoModeRef.current && isCorrect) {
          const prevMissions = dailyMissionsStateRef.current;
          const updatedMissions = recordMissionQuestionProgress(
            currentUserRef.current.id,
            {
              topicId: q.topicId,
              isCorrect: true,
              currentStreak: streakRef.current + 1,
              elapsedSec: answerElapsedSecRef.current,
            }
          );
          setDailyMissionsState(updatedMissions);
          const progressed = updatedMissions.missions.some(
            (m, i) => m.progress !== prevMissions.missions[i]?.progress
          );
          if (progressed) {
            void syncSaveDailyMissions(currentUserRef.current.id, updatedMissions).catch(() => {});
          }
        }
      }

      setHistory((prev) => [
        ...prev,
        {
          questionId: q.id,
          selectedIndex: chosenIdx,
          correctIndex: safeCorrectIdx,
          isCorrect,
          timedOut: wasTimeout,
          pointsEarned,
        },
      ]);

      const correctOptionText = q.options[safeCorrectIdx] ?? '';
      if (voiceEnabledRef.current) {
        const spokenText = wasTimeout
          ? strings.spokenRevealTimeout(correctOptionText, q.explanation)
          : isCorrect
            ? strings.spokenRevealCorrect(correctOptionText, q.explanation)
            : strings.spokenRevealWrong(correctOptionText, q.explanation);
        void speechEngine.speakText(spokenText, lang);
      }
    },
    [updateBestScore]
  );

  const triggerSelectionWithSuspense = useCallback(
    (idx: number, remainingAtAnswer: number) => {
      if (phaseRef.current !== 'question' || selectionLockedRef.current) return;
      const q = questionRef.current;
      if (!q || idx < 0 || idx >= q.options.length) return;
      if (eliminatedIndicesRef.current.includes(idx)) return;

      selectionLockedRef.current = true;
      answerElapsedSecRef.current = questionElapsedMsRef.current / 1000;
      clearSuspenseTimer();
      speechEngine.stop();
      soundEngine.unlock();
      soundEngine.playClick();
      soundEngine.playSuspenseLock();

      setSelectedIndex(idx);
      setTimedOut(false);
      setTimeRemaining(remainingAtAnswer);
      setPhase('suspense');

      suspenseTimeoutRef.current = window.setTimeout(() => {
        suspenseTimeoutRef.current = null;
        resolveQuestion(idx, false, remainingAtAnswer, true);
      }, 1100);
    },
    [clearSuspenseTimer, resolveQuestion]
  );

  const handleSelectOption = useCallback(
    (idx: number) => {
      triggerSelectionWithSuspense(idx, timeRemaining);
    },
    [triggerSelectionWithSuspense, timeRemaining]
  );

  const resetQuestionHelpers = useCallback((durationSec: number) => {
    setEliminatedIndices([]);
    setUsedLifelines({});
    setDoublePointsActive(false);
    setActiveHint(null);
    setIsTimeFrozen(false);
    setTimeBoostNotice(false);
    setQuestionSwappedNotice(false);
    setTimeBoostCap(durationSec);
    setAutoDiscardTriggered(false);
    frozenUntilMsRef.current = 0;
    remainingMsRef.current = durationSec * 1000;
  }, []);

  const handleUseLifeline = useCallback(
    (lifelineId: LifelineId) => {
      if (phaseRef.current !== 'question' || selectionLockedRef.current) return;
      if (usedLifelinesRef.current[lifelineId]) return;

      const user = currentUserRef.current;
      const q = questionRef.current;
      if (!user || !q) return;

      const inventory = getUserLifelines(user);
      if (inventory[lifelineId] <= 0) return;

      soundEngine.unlock();

      if (lifelineId === 'fifty_fifty') {
        const alreadyOut = eliminatedIndicesRef.current;
        const maxEliminate = Math.min(2, Math.max(0, q.options.length - 2 - alreadyOut.length));
        if (maxEliminate <= 0) return;

        const wrongCandidates = q.options
          .map((_, i) => i)
          .filter((i) => i !== q.correctIndex && !alreadyOut.includes(i));
        if (wrongCandidates.length === 0) return;

        const updatedUser = consumeLifeline(user.id, 'fifty_fifty');
        if (!updatedUser) return;
        usedAnyLifelineInRoundRef.current = true;
        setCurrentUser(updatedUser);
        void syncLifelinesAndStatsToCloud(updatedUser).catch(() => {});

        const shuffled = [...wrongCandidates].sort(() => Math.random() - 0.5);
        const toEliminate = shuffled.slice(0, maxEliminate);
        soundEngine.playLifeline5050();
        setEliminatedIndices([...alreadyOut, ...toEliminate]);
        setUsedLifelines((prev) => ({ ...prev, fifty_fifty: true }));
        return;
      }

      if (lifelineId === 'extra_time') {
        const updatedUser = consumeLifeline(user.id, 'extra_time');
        if (!updatedUser) return;
        usedAnyLifelineInRoundRef.current = true;
        setCurrentUser(updatedUser);
        void syncLifelinesAndStatsToCloud(updatedUser).catch(() => {});

        remainingMsRef.current += 15000;
        frozenUntilMsRef.current = performance.now() + 4000;
        const nextSec = remainingMsRef.current / 1000;
        setTimeRemaining(nextSec);
        setTimeBoostCap((prev) => Math.max(prev, nextSec));
        setIsTimeFrozen(true);
        setTimeBoostNotice(true);
        setUsedLifelines((prev) => ({ ...prev, extra_time: true }));
        soundEngine.playLifelineTime();
        return;
      }

      if (lifelineId === 'double_points') {
        const updatedUser = consumeLifeline(user.id, 'double_points');
        if (!updatedUser) return;
        usedAnyLifelineInRoundRef.current = true;
        setCurrentUser(updatedUser);
        void syncLifelinesAndStatsToCloud(updatedUser).catch(() => {});

        doublePointsRef.current = true;
        setDoublePointsActive(true);
        setUsedLifelines((prev) => ({ ...prev, double_points: true }));
        soundEngine.playLifelineDouble();
        return;
      }

      if (lifelineId === 'smart_hint') {
        const updatedUser = consumeLifeline(user.id, 'smart_hint');
        if (!updatedUser) return;
        usedAnyLifelineInRoundRef.current = true;
        setCurrentUser(updatedUser);
        void syncLifelinesAndStatsToCloud(updatedUser).catch(() => {});

        const hintText = buildSmartHint(q, langRef.current);
        setActiveHint(hintText);
        setUsedLifelines((prev) => ({ ...prev, smart_hint: true }));
        soundEngine.playLifelineHint();
        return;
      }

      if (lifelineId === 'skip_question') {
        const currentIds = sessionRef.current.map((item) => item.id);
        const excludeIds = [...currentIds, ...swappedIdsRef.current];
        const recentIds = getRecentQuestionIds(user.id);
        const replacement = getReplacementQuestion(
          langRef.current,
          selectedTopicRef.current ?? q.topicId,
          excludeIds,
          recentIds
        );
        if (!replacement) return;

        const updatedUser = consumeLifeline(user.id, 'skip_question');
        if (!updatedUser) return;
        usedAnyLifelineInRoundRef.current = true;
        setCurrentUser(updatedUser);
        void syncLifelinesAndStatsToCloud(updatedUser).catch(() => {});

        swappedIdsRef.current = [...swappedIdsRef.current, q.id];
        const targetIdx = questionIndexRef.current;
        const nextSession = sessionRef.current.map((item, idx) =>
          idx === targetIdx ? replacement : item
        );

        speechEngine.stop();
        soundEngine.playLifelineSkip();
        setSessionQuestions(nextSession);
        setSelectedIndex(null);
        setTimedOut(false);
        resetQuestionHelpers(timerDuration);
        setQuestionSwappedNotice(true);
        setTimeRemaining(timerDuration);
        setSwapCounter((prev) => prev + 1);
        recordSeenQuestion(user.id, replacement.id);
        void syncRecentQuestionsToCloud(user.id, getRecentQuestionIds(user.id)).catch(() => {});
        speakQuestionItem(replacement, targetIdx, langRef.current);
      }
    },
    [resetQuestionHelpers, speakQuestionItem, timerDuration]
  );

  const goToNextQuestion = useCallback(() => {
    clearSuspenseTimer();
    selectionLockedRef.current = false;
    soundEngine.unlock();
    soundEngine.playTransition();
    speechEngine.stop();
    setDemoAdvanceCountdown(null);

    const lang = langRef.current;
    const strings = TRANSLATIONS[lang];
    const total = sessionRef.current.length;
    const nextIdx = questionIndexRef.current + 1;

    if (nextIdx >= total) {
      const totalCorrect = historyRef.current.filter((h) => h.isCorrect).length;
      if (!recordedRoundRef.current && currentUserRef.current) {
        recordedRoundRef.current = true;
        const updated = finalizeQuizRound(
          currentUserRef.current.id,
          selectedTopicRef.current ?? 'general',
          lang
        );
        if (updated) {
          setCurrentUser(updated);
          setUiLang(updated.preferredLanguage);
          void syncStatsToCloud(updated, true).catch(() => {});
        }
        if (!demoModeRef.current) {
          const prevMissions = dailyMissionsStateRef.current;
          const updatedMissions = recordMissionRoundCompleted(
            currentUserRef.current.id,
            {
              correctCount: totalCorrect,
              totalQuestions: total,
              usedAnyLifeline: usedAnyLifelineInRoundRef.current,
            }
          );
          setDailyMissionsState(updatedMissions);
          const progressed = updatedMissions.missions.some(
            (m, i) => m.progress !== prevMissions.missions[i]?.progress
          );
          if (progressed) {
            void syncSaveDailyMissions(currentUserRef.current.id, updatedMissions).catch(() => {});
          }
        }
      }

      setPhase('summary');
      if (voiceEnabledRef.current) {
        void speechEngine.speakText(
          strings.spokenSummary(scoreRef.current, totalCorrect, total),
          lang
        );
      }
      return;
    }

    const nextQ = sessionRef.current[nextIdx];
    setQuestionIndex(nextIdx);
    setSelectedIndex(null);
    setTimedOut(false);
    resetQuestionHelpers(timerDuration);
    setTimeRemaining(timerDuration);
    setPhase('question');
    speakQuestionItem(nextQ, nextIdx, lang);
  }, [clearSuspenseTimer, resetQuestionHelpers, speakQuestionItem, timerDuration]);

  const startQuiz = useCallback(
    (isDemo: boolean, overrideTopic?: TopicSelection) => {
      if (!selectedLang) return;
      const topicToPlay = overrideTopic ?? selectedTopic;
      if (!topicToPlay) return;

      const recentIds = getRecentQuestionIds(currentUserRef.current?.id);
      const builtQuestions = getQuestionsForSession(selectedLang, topicToPlay, {
        recentIds,
      });
      if (!builtQuestions.length) return;

      clearSuspenseTimer();
      selectionLockedRef.current = false;
      soundEngine.unlock();
      soundEngine.playTransition();
      speechEngine.stop();

      recordedRoundRef.current = false;
      usedAnyLifelineInRoundRef.current = false;
      swappedIdsRef.current = [];
      setSessionQuestions(builtQuestions);
      setDemoMode(isDemo);
      setQuestionIndex(0);
      setSelectedIndex(null);
      setTimedOut(false);
      resetQuestionHelpers(timerDuration);
      setScore(0);
      setStreak(0);
      setBestStreak(0);
      setHistory([]);
      setDemoAdvanceCountdown(null);
      setTimeRemaining(timerDuration);
      setPhase('question');

      speakQuestionItem(builtQuestions[0], 0, selectedLang);
    },
    [
      clearSuspenseTimer,
      resetQuestionHelpers,
      selectedLang,
      selectedTopic,
      speakQuestionItem,
      timerDuration,
    ]
  );

  const goToTopicSelector = useCallback(() => {
    clearSuspenseTimer();
    selectionLockedRef.current = false;
    speechEngine.stop();
    soundEngine.playClick();
    setDemoAdvanceCountdown(null);
    setEliminatedIndices([]);
    setAutoDiscardTriggered(false);
    setWelcomeStep('topic');
    setPhase('welcome');
  }, [clearSuspenseTimer]);

  const goToLanguageSelector = useCallback(() => {
    clearSuspenseTimer();
    selectionLockedRef.current = false;
    speechEngine.stop();
    soundEngine.playClick();
    setDemoAdvanceCountdown(null);
    setEliminatedIndices([]);
    setAutoDiscardTriggered(false);
    setWelcomeStep('language');
    setPhase('welcome');
  }, [clearSuspenseTimer]);

  const navigateScreen = useCallback(
    (nextScreen: AppScreen) => {
      clearSuspenseTimer();
      selectionLockedRef.current = false;
      speechEngine.stop();
      soundEngine.playClick();
      setDemoAdvanceCountdown(null);
      if (nextScreen === 'home' && currentUserRef.current) {
        setDailyMissionsState(getDailyMissionsForUser(currentUserRef.current.id));
      }
      setScreen(nextScreen);
    },
    [clearSuspenseTimer]
  );

  const launchQuizFromMode = useCallback(
    (modeId: GameModeId) => {
      clearSuspenseTimer();
      selectionLockedRef.current = false;
      soundEngine.unlock();
      soundEngine.playTransition();
      speechEngine.stop();
      setDemoAdvanceCountdown(null);
      recordedRoundRef.current = false;

      setSelectedLang(null);
      setEliminatedIndices([]);
      setAutoDiscardTriggered(false);
      setWelcomeStep('language');
      setPhase('welcome');

      if (modeId === 'blitz') {
        setTimerDuration(5);
        setSelectedTopic(null);
        setPreferredDemoMode(false);
      } else if (modeId === 'showcase') {
        setTimerDuration(10);
        setSelectedTopic(null);
        setPreferredDemoMode(true);
      } else if (modeId === 'mixed') {
        setTimerDuration(10);
        setSelectedTopic('random');
        setPreferredDemoMode(false);
      } else {
        setTimerDuration(10);
        setSelectedTopic(null);
        setPreferredDemoMode(false);
      }

      setScreen('quiz');
    },
    [clearSuspenseTimer]
  );

  const syncUserDailyMissions = useCallback((userId: string) => {
    const localMissions = getDailyMissionsForUser(userId);
    setDailyMissionsState(localMissions);
    void syncGetOrInitDailyMissions(userId, localMissions)
      .then((cloudMissions) => {
        if (currentUserRef.current?.id === userId) {
          saveDailyMissionsStateToLocal(userId, cloudMissions);
          setDailyMissionsState(cloudMissions);
        }
      })
      .catch(() => {});
  }, []);

  const handleAuthenticated = useCallback(
    (user: UserProfile) => {
      setCurrentUser(user);
      setUiLang(user.preferredLanguage);
      if (needsProfileOnboarding(user)) {
        setScreen('onboarding');
        return;
      }
      syncUserDailyMissions(user.id);
      setHomeTab('modes');
      setScreen('home');
    },
    [syncUserDailyMissions]
  );

  const handleOnboardingCompleted = useCallback(
    (updatedUser: UserProfile) => {
      setCurrentUser(updatedUser);
      setUiLang(updatedUser.preferredLanguage);
      syncUserDailyMissions(updatedUser.id);
      setHomeTab('modes');
      setScreen('home');
    },
    [syncUserDailyMissions]
  );

  // Maintain Firebase Google session state across reloads and sync cloud profile/missions
  useEffect(() => {
    let active = true;
    const unsubscribe = subscribeToFirebaseAuth((externalUser) => {
      if (!active || !externalUser) return;
      void syncLoadOrCreateCloudGoogleUser(externalUser, uiLangRef.current)
        .then(({ user }) => {
          if (!active) return;
          saveCloudUserToLocalCache(user);
          const shouldNavigate =
            screenRef.current === 'auth' ||
            !currentUserRef.current ||
            currentUserRef.current.id !== user.id;
          setCurrentUser(user);
          setUiLang(user.preferredLanguage);
          if (needsProfileOnboarding(user)) {
            if (shouldNavigate) {
              setScreen('onboarding');
            }
            return;
          }
          syncUserDailyMissions(user.id);
          if (shouldNavigate) {
            setHomeTab('modes');
            setScreen('home');
          }
        })
        .catch(() => {
          if (!active) return;
          const { user } = loginOrCreateGoogleAccount(
            {
              uid: externalUser.uid,
              displayName: externalUser.displayName,
              email: externalUser.email,
              photoUrl: externalUser.photoUrl,
            },
            uiLangRef.current
          );
          if (screenRef.current === 'auth' || !currentUserRef.current) {
            handleAuthenticated(user);
          }
        });
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [handleAuthenticated, syncUserDailyMissions]);

  // Live Cloud Firestore leaderboard subscription when signed in with Firebase Google Auth
  const cloudUid = currentUser?.provider === 'google' ? currentUser.id : null;
  useEffect(() => {
    if (!cloudUid) {
      setCloudLeaderboard([]);
      return;
    }
    const unsubscribe = subscribeToCloudLeaderboard(cloudUid, (entries) => {
      setCloudLeaderboard(entries);
    });
    return () => {
      unsubscribe();
    };
  }, [cloudUid]);

  const handleClaimMission = useCallback((missionId: string) => {
    const user = currentUserRef.current;
    if (!user) return null;
    soundEngine.unlock();
    const res = claimDailyMissionReward(user.id, missionId);
    setDailyMissionsState(res.state);
    if (res.user && res.claimedMission) {
      soundEngine.playMissionClaim();
      setCurrentUser(res.user);
      void syncClaimDailyMissionToCloud(user.id, res.state, res.user).catch(() => {});
      return { reward: res.claimedMission.reward };
    }
    return null;
  }, []);

  const handleSignOut = useCallback(() => {
    clearSuspenseTimer();
    selectionLockedRef.current = false;
    speechEngine.stop();
    logoutUser();
    void signOutExternalAuth();
    setCurrentUser(null);
    setCloudLeaderboard([]);
    setDailyMissionsState({ dateKey: '', missions: [] });
    setScreen('auth');
  }, [clearSuspenseTimer]);

  const handleDeleteAccount = useCallback(async () => {
    const user = currentUserRef.current;
    clearSuspenseTimer();
    selectionLockedRef.current = false;
    speechEngine.stop();
    if (user) {
      if (user.provider === 'google') {
        try {
          await syncDeleteCloudAccount(user.id);
        } catch {
          // Proceed with local & Firebase Auth cleanup
        }
      }
      clearDailyMissionsForUser(user.id);
      deleteUserAccount(user.id);
    } else {
      logoutUser();
    }
    await deleteExternalAuthUser();
    setCurrentUser(null);
    setCloudLeaderboard([]);
    setDailyMissionsState({ dateKey: '', missions: [] });
    setScreen('auth');
  }, [clearSuspenseTimer]);

  // Countdown timer + Freeze support + Web Audio tick-tock + Milestone Tension Discard
  useEffect(() => {
    if (phase !== 'question') return;

    remainingMsRef.current = timerDuration * 1000;
    frozenUntilMsRef.current = 0;
    questionElapsedMsRef.current = 0;
    let lastTickMs = performance.now();
    let lastWholeSecond = timerDuration;
    let tensionDiscardDone = false;

    const interval = window.setInterval(() => {
      const now = performance.now();
      const deltaMs = Math.max(0, now - lastTickMs);
      lastTickMs = now;
      questionElapsedMsRef.current += deltaMs;

      const frozen = now < frozenUntilMsRef.current;
      setIsTimeFrozen(frozen);

      if (!frozen) {
        remainingMsRef.current = Math.max(0, remainingMsRef.current - deltaMs);
      }

      const leftMs = remainingMsRef.current;
      const leftSecFloat = leftMs / 1000;
      const wholeSec = Math.ceil(leftSecFloat);

      setTimeRemaining(leftSecFloat);

      if (!frozen && wholeSec !== lastWholeSecond && wholeSec > 0) {
        if (wholeSec < lastWholeSecond) {
          const isUrgent = wholeSec <= 3;
          soundEngine.playTick(isUrgent, wholeSec % 2 === 0);
        }
        lastWholeSecond = wholeSec;
      }

      // Automatic visual discard of 1 wrong option on milestone tension questions if no lifeline used yet
      const isHighStakesQ =
        questionIndexRef.current === 4 ||
        questionIndexRef.current === 9 ||
        questionIndexRef.current === sessionRef.current.length - 1;
      if (
        isHighStakesQ &&
        timerDuration >= 10 &&
        !tensionDiscardDone &&
        leftSecFloat <= timerDuration * 0.55 &&
        eliminatedIndicesRef.current.length === 0 &&
        !selectionLockedRef.current
      ) {
        tensionDiscardDone = true;
        const q = questionRef.current;
        if (q && q.options.length > 2) {
          const wrongOpts = q.options
            .map((_, i) => i)
            .filter((i) => i !== q.correctIndex);
          if (wrongOpts.length > 0) {
            const pick = wrongOpts[Math.floor(Math.random() * wrongOpts.length)];
            soundEngine.playLifeline5050();
            setEliminatedIndices([pick]);
            setAutoDiscardTriggered(true);
          }
        }
      }

      if (leftMs <= 0) {
        window.clearInterval(interval);
        resolveQuestion(null, true, 0, false);
      }
    }, 50);

    return () => {
      window.clearInterval(interval);
    };
  }, [phase, safeQuestionIndex, swapCounter, timerDuration, resolveQuestion]);

  // Demo Mode automation (with full suspense lock-in beat)
  useEffect(() => {
    if (!demoMode) return;

    if (phase === 'question') {
      const shouldTimeoutDemo = safeQuestionIndex === 2;
      if (shouldTimeoutDemo) return;

      const delayMs = Math.max(2400, timerDuration * 560);
      const timer = window.setTimeout(() => {
        if (phaseRef.current !== 'question' || selectionLockedRef.current) return;
        const q = questionRef.current;
        if (!q) return;
        const optsCount = Math.max(1, q.options.length);
        const pickCorrect = safeQuestionIndex % 3 !== 1;
        let chosen = pickCorrect ? q.correctIndex : (q.correctIndex + 1) % optsCount;
        if (eliminatedIndicesRef.current.includes(chosen)) {
          chosen = q.correctIndex;
        }
        triggerSelectionWithSuspense(chosen, timerDuration * 0.44);
      }, delayMs);

      return () => window.clearTimeout(timer);
    }

    if (phase === 'reveal') {
      let remaining = 4;
      setDemoAdvanceCountdown(remaining);
      const tickId = window.setInterval(() => {
        remaining -= 1;
        setDemoAdvanceCountdown(remaining);
        if (remaining <= 0) {
          window.clearInterval(tickId);
          goToNextQuestion();
        }
      }, 1000);

      return () => window.clearInterval(tickId);
    }
  }, [
    demoMode,
    phase,
    safeQuestionIndex,
    timerDuration,
    triggerSelectionWithSuspense,
    goToNextQuestion,
  ]);

  // Persist each shown question ID to recent history to prioritize unseen questions on future rounds
  useEffect(() => {
    if (screen !== 'quiz' || phase !== 'question' || !currentQuestion?.id) return;
    const uid = currentUserRef.current?.id;
    recordSeenQuestion(uid, currentQuestion.id);
    if (uid) {
      void syncRecentQuestionsToCloud(uid, getRecentQuestionIds(uid)).catch(() => {});
    }
  }, [screen, phase, currentQuestion?.id, safeQuestionIndex]);

  const correctCount = useMemo(
    () => history.filter((item) => item.isCorrect).length,
    [history]
  );
  const wrongCount = useMemo(
    () => history.filter((item) => !item.isCorrect).length,
    [history]
  );
  const summaryRankEntry = useMemo(() => {
    if (phase !== 'summary' || !currentUser) return undefined;
    return getLeaderboard(currentUser.id, cloudLeaderboard).find((entry) => entry.isCurrentUser);
  }, [phase, currentUser, cloudLeaderboard]);

  const userLifelines = useMemo(() => getUserLifelines(currentUser), [currentUser]);
  const claimableMissionsCount = useMemo(
    () => getDailyMissionsSummary(dailyMissionsState).claimableCount,
    [dailyMissionsState]
  );

  const timerRatio =
    timeBoostCap > 0 ? Math.max(0, Math.min(1, timeRemaining / timeBoostCap)) : 0;
  const displaySeconds = Math.ceil(timeRemaining);
  const isUrgent =
    phase === 'question' && !isTimeFrozen && displaySeconds <= 3 && displaySeconds > 0;
  const basePotentialPoints = 100 + Math.round(timeRemaining * 12) + streak * 25;
  const potentialQuestionPoints = doublePointsActive
    ? basePotentialPoints * 2
    : basePotentialPoints;

  const activeTopicLabel = selectedTopic
    ? t.topics[selectedTopic]
    : t.topics[currentQuestion.topicId];

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0b0f17] text-slate-100 select-none">
      <AnimatePresence mode="wait">
        {screen === 'auth' || !currentUser ? (
          <motion.div
            key="screen-auth"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="h-full w-full"
          >
            <AuthScreen
              uiLang={uiLang}
              onChangeUiLang={setUiLang}
              onAuthenticated={handleAuthenticated}
            />
          </motion.div>
        ) : screen === 'onboarding' || needsProfileOnboarding(currentUser) ? (
          <motion.div
            key="screen-onboarding"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="h-full w-full"
          >
            <OnboardingScreen
              user={currentUser}
              uiLang={uiLang}
              onChangeUiLang={setUiLang}
              onCompleted={handleOnboardingCompleted}
            />
          </motion.div>
        ) : screen === 'home' ? (
          <motion.div
            key="screen-home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="h-full w-full"
          >
            <HomeScreen
              user={currentUser}
              uiLang={uiLang}
              activeTab={homeTab}
              onChangeTab={setHomeTab}
              dailyMissionsState={dailyMissionsState}
              cloudLeaderboard={cloudLeaderboard}
              onClaimMission={handleClaimMission}
              onOpenProfile={() => navigateScreen('profile')}
              onOpenRanking={() => navigateScreen('ranking')}
              onOpenStore={() => {
                setStoreReturnScreen('home');
                navigateScreen('store');
              }}
              onStartMode={launchQuizFromMode}
            />
          </motion.div>
        ) : screen === 'store' ? (
          <motion.div
            key="screen-store"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="h-full w-full"
          >
            <StoreScreen
              user={currentUser}
              uiLang={activeLang}
              claimableMissionsCount={claimableMissionsCount}
              onBackHome={() => {
                if (storeReturnScreen === 'home') {
                  setHomeTab('modes');
                }
                navigateScreen(storeReturnScreen);
              }}
              onOpenMissions={() => {
                setHomeTab('missions');
                navigateScreen('home');
              }}
              onOpenRanking={() => navigateScreen('ranking')}
              onLaunchQuiz={() => {
                if (storeReturnScreen === 'quiz') {
                  navigateScreen('quiz');
                } else {
                  launchQuizFromMode('classic');
                }
              }}
              onUserUpdated={(updated) => setCurrentUser(updated)}
            />
          </motion.div>
        ) : screen === 'profile' ? (
          <motion.div
            key="screen-profile"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="h-full w-full"
          >
            <ProfileScreen
              user={currentUser}
              uiLang={uiLang}
              onBackHome={() => navigateScreen('home')}
              onUserUpdated={(updated) => {
                setCurrentUser(updated);
                setUiLang(updated.preferredLanguage);
              }}
              onSignOut={handleSignOut}
              onDeleteAccount={handleDeleteAccount}
            />
          </motion.div>
        ) : screen === 'ranking' ? (
          <motion.div
            key="screen-ranking"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="h-full w-full"
          >
            <RankingScreen
              user={currentUser}
              uiLang={uiLang}
              claimableMissionsCount={claimableMissionsCount}
              cloudLeaderboard={cloudLeaderboard}
              onBackHome={() => {
                setHomeTab('modes');
                navigateScreen('home');
              }}
              onOpenMissions={() => {
                setHomeTab('missions');
                navigateScreen('home');
              }}
              onOpenStore={() => {
                setStoreReturnScreen('home');
                navigateScreen('store');
              }}
              onLaunchQuiz={() => launchQuizFromMode('classic')}
            />
          </motion.div>
        ) : (
          <motion.div
            key="screen-quiz"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="relative h-full w-full overflow-hidden"
          >
            {/* 3D Interactive Architectural Stage */}
            <QuizStage3D
              phase={phase}
              modelType={stageModelType}
              options={currentQuestion.options}
              correctIndex={currentQuestion.correctIndex}
              selectedIndex={selectedIndex}
              eliminatedIndices={eliminatedIndices}
              timeRemaining={timeRemaining}
              totalTime={timerDuration}
              questionKey={`${currentQuestion.id}-${safeQuestionIndex}-${stageModelType}`}
              webglLostTitle={t.webglLostTitle}
              webglLostBody={t.webglLostBody}
              onSelectPodium={handleSelectOption}
            />

            {/* Game-Show Top HUD & Prominent Scoreboard */}
            <header className="pointer-events-none absolute top-0 left-0 right-0 z-20 px-3 pt-3 sm:px-6 sm:pt-4">
              <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2">
                <div className="pointer-events-auto flex min-w-0 items-center gap-2.5 rounded-2xl border border-white/12 bg-[#0e1420]/94 px-3 py-2 shadow-xl">
                  <button
                    type="button"
                    onClick={() => navigateScreen('home')}
                    aria-label={appT.profile.backHome}
                    title={appT.profile.backHome}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-slate-900 text-slate-300 transition-colors hover:bg-slate-800 hover:text-white cursor-pointer"
                  >
                    <Home className="h-4 w-4" />
                  </button>

                  <span className="font-display text-sm sm:text-base font-bold tracking-tight text-white whitespace-nowrap shrink-0">
                    {t.appName}
                  </span>

                  {phase !== 'welcome' && (
                    <div className="hidden md:flex items-center gap-2 text-xs text-slate-300 truncate">
                      <span className="text-slate-600" aria-hidden="true">·</span>
                      <span className="font-mono-tabular whitespace-nowrap">
                        {phase === 'summary'
                          ? t.finalSummaryTitle
                          : t.questionProgress(safeQuestionIndex + 1, sessionQuestions.length)}
                      </span>
                      {phase !== 'summary' && (
                        <>
                          <span className="text-slate-600" aria-hidden="true">·</span>
                          <span className="text-amber-300 font-medium whitespace-nowrap">
                            {t.topics[currentQuestion.topicId]}
                          </span>
                        </>
                      )}
                    </div>
                  )}
                </div>

                {/* Highlighted TV Scoreboard: Current Question Value + Live Accumulated Score */}
                {phase !== 'welcome' && (
                  <div className="pointer-events-auto order-3 sm:order-2 flex w-full sm:w-auto items-center justify-between sm:justify-center gap-4 rounded-2xl border border-amber-400/35 bg-gradient-to-r from-[#131d33]/96 via-[#16223c]/96 to-[#131d33]/96 px-4 py-2 shadow-xl">
                    {phase !== 'summary' && (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-300 whitespace-nowrap">
                          {t.questionValueLabel}
                        </span>
                        <span className="font-mono-tabular text-sm sm:text-base font-bold text-sky-300 whitespace-nowrap">
                          +{potentialQuestionPoints} {t.pointsShort}
                        </span>
                        {doublePointsActive && (
                          <span className="text-xs font-bold text-amber-300 whitespace-nowrap">
                            · {t.doublePointsActiveBadge}
                          </span>
                        )}
                      </div>
                    )}

                    {phase !== 'summary' && (
                      <div className="h-4 w-px bg-white/15" aria-hidden="true" />
                    )}

                    <div className="flex items-center gap-2">
                      <Trophy className="h-4 w-4 shrink-0 text-amber-400" />
                      <span className="text-xs text-slate-300 whitespace-nowrap">
                        {t.accumulatedLabel}
                      </span>
                      <span className="font-mono-tabular text-sm sm:text-base font-bold text-amber-400 whitespace-nowrap">
                        {currentUser.stats.totalPoints} {t.pointsShort}
                      </span>
                      {score > 0 && (
                        <span className="font-mono-tabular text-xs font-semibold text-emerald-400 whitespace-nowrap">
                          (+{score})
                        </span>
                      )}
                    </div>

                    {streak > 1 && (
                      <>
                        <div className="hidden sm:block h-4 w-px bg-white/15" aria-hidden="true" />
                        <span className="hidden sm:inline font-mono-tabular text-xs font-bold text-emerald-400 whitespace-nowrap">
                          {t.streakLabel(streak)}
                        </span>
                      </>
                    )}
                  </div>
                )}

                {/* Audio & Voice Controls + Exit */}
                <div className="pointer-events-auto order-2 sm:order-3 flex items-center gap-1.5 sm:gap-2 shrink-0">
                  {(phase === 'question' || phase === 'suspense' || phase === 'reveal') && (
                    <button
                      type="button"
                      onClick={handleRepeatVoice}
                      aria-label={t.repeatVoice}
                      title={t.repeatVoice}
                      className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isSpeaking
                          ? 'border-amber-400/60 bg-amber-500/20 text-amber-200'
                          : 'border-white/10 bg-[#0e1420]/90 text-slate-200 hover:bg-slate-800'
                      }`}
                    >
                      <RotateCcw className="h-4 w-4 shrink-0" />
                      <span className="hidden md:inline">{t.repeatVoice}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={toggleVoice}
                    aria-label={voiceEnabled ? t.voiceOnAria : t.voiceOffAria}
                    title={voiceEnabled ? t.voiceOnAria : t.voiceOffAria}
                    className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#0e1420]/90 px-2.5 sm:px-3 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {voiceEnabled ? (
                      <Volume2 className="h-4 w-4 text-amber-400 shrink-0" />
                    ) : (
                      <VolumeX className="h-4 w-4 text-slate-400 shrink-0" />
                    )}
                    <span className="hidden sm:inline">{t.voiceLabel}</span>
                  </button>

                  <button
                    type="button"
                    onClick={toggleSfx}
                    aria-label={sfxEnabled ? t.sfxOnAria : t.sfxOffAria}
                    title={sfxEnabled ? t.sfxOnAria : t.sfxOffAria}
                    className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#0e1420]/90 px-2.5 sm:px-3 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {sfxEnabled ? (
                      <Bell className="h-4 w-4 text-sky-400 shrink-0" />
                    ) : (
                      <BellOff className="h-4 w-4 text-slate-400 shrink-0" />
                    )}
                    <span className="hidden sm:inline">{t.sfxLabel}</span>
                  </button>

                  {phase !== 'welcome' && (
                    <button
                      type="button"
                      onClick={goToTopicSelector}
                      className="flex min-h-[44px] items-center justify-center rounded-xl border border-white/10 bg-[#0e1420]/90 px-3 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {t.exitButton}
                    </button>
                  )}
                </div>
              </div>
            </header>

      {/* Bottom Interactive Dock / Two-Step Pre-Game Flow */}
      <main className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col justify-end px-3 pb-3 sm:px-6 sm:pb-5">
        <AnimatePresence mode="wait">
          {/* STEP 1: MANDATORY LANGUAGE SELECTION */}
          {phase === 'welcome' && welcomeStep === 'language' && (
            <motion.section
              key="step-language"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.2 }}
              className="pointer-events-auto mx-auto w-full max-w-2xl rounded-2xl border border-white/12 bg-[#0e1420]/94 p-4 sm:p-6 shadow-2xl"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                <span>{t.stepLanguageTag}</span>
                {bestScore > 0 && (
                  <span className="font-mono-tabular font-semibold text-amber-400">
                    {t.recordLabel}: {bestScore} {t.pointsShort}
                  </span>
                )}
              </div>

              <h1 className="font-display mt-2 text-xl sm:text-3xl font-bold tracking-tight text-white text-balance">
                {t.chooseLanguageTitle}
              </h1>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                {t.chooseLanguageHint}
              </p>

              <div className="mt-4 grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-5 gap-2.5">
                {LANGUAGES.map((lang) => {
                  const isSelected = selectedLang === lang.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => {
                        soundEngine.unlock();
                        soundEngine.playClick();
                        setSelectedLang(lang.code);
                        setWelcomeStep('topic');
                      }}
                      className={`flex min-h-[54px] items-center justify-center gap-2.5 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-all active:scale-[0.98] cursor-pointer ${
                        isSelected
                          ? 'border-amber-400 bg-amber-500/20 text-white'
                          : 'border-white/12 bg-slate-900/90 text-slate-200 hover:border-amber-400/60 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <span aria-hidden="true" className="text-lg leading-none">
                        {lang.flag}
                      </span>
                      <span className="truncate">{lang.nativeName}</span>
                    </button>
                  );
                })}
              </div>
            </motion.section>
          )}

          {/* STEP 2: TOPIC SELECTION BEFORE STARTING */}
          {phase === 'welcome' && welcomeStep === 'topic' && (
            <motion.section
              key="step-topic"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.2 }}
              className="pointer-events-auto mx-auto w-full max-w-3xl rounded-2xl border border-white/12 bg-[#0e1420]/94 p-4 sm:p-5 shadow-2xl"
            >
              {/* Top row: Step label + Back to language button */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span>{t.stepTopicTag}</span>
                  <span className="text-slate-600" aria-hidden="true">·</span>
                  <span className="text-slate-300 font-medium">
                    {LANGUAGES.find((l) => l.code === activeLang)?.flag}{' '}
                    {LANGUAGES.find((l) => l.code === activeLang)?.nativeName}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setStoreReturnScreen('quiz');
                      navigateScreen('store');
                    }}
                    className="flex min-h-[38px] items-center gap-1.5 rounded-lg border border-emerald-400/30 bg-emerald-500/12 px-3 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/22 whitespace-nowrap cursor-pointer"
                  >
                    <ShoppingBag className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    <span>{t.openStoreQuick}</span>
                    <span className="font-mono-tabular text-amber-300">
                      · {currentUser.stats.totalPoints} {t.pointsShort}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={goToLanguageSelector}
                    className="flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/10 bg-slate-900/90 px-3 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white whitespace-nowrap cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>{t.backToLanguage}</span>
                  </button>
                </div>
              </div>

              <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
                <h1 className="font-display text-lg sm:text-2xl font-bold tracking-tight text-white text-balance">
                  {t.chooseTopicTitle}
                </h1>
                {!selectedTopic && (
                  <span className="text-xs text-amber-300">
                    {t.selectTopicRequired}
                  </span>
                )}
              </div>

              {/* 10 Topics Grid (9 thematic + Random Mix) */}
              <div className="mt-3 grid grid-cols-2 min-[520px]:grid-cols-3 sm:grid-cols-5 gap-2 max-h-[34dvh] overflow-y-auto pr-0.5">
                {ALL_TOPIC_CHOICES.map((topicId) => {
                  const Icon = TOPIC_ICONS[topicId];
                  const isSelected = selectedTopic === topicId;
                  return (
                    <button
                      key={topicId}
                      type="button"
                      onClick={() => {
                        soundEngine.unlock();
                        soundEngine.playClick();
                        setSelectedTopic(topicId);
                      }}
                      className={`flex min-h-[48px] items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-xs sm:text-sm font-medium transition-all active:scale-[0.98] cursor-pointer ${
                        isSelected
                          ? 'border-amber-400 bg-amber-500/20 text-white shadow-sm'
                          : 'border-white/10 bg-slate-900/85 text-slate-300 hover:border-white/25 hover:text-white'
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isSelected ? 'text-amber-400' : 'text-slate-400'
                        }`}
                      />
                      <span className="truncate">{t.topics[topicId]}</span>
                    </button>
                  );
                })}
              </div>

              {/* Timer Duration + Start Actions */}
              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3.5">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
                  <Clock className="h-4 w-4 text-amber-400" />
                  <span>{t.timePerQuestion}</span>
                </div>
                <div className="flex items-center gap-1.5 rounded-xl bg-slate-900/90 p-1 border border-white/10">
                  {[5, 10, 15].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => {
                        soundEngine.unlock();
                        soundEngine.playClick();
                        setTimerDuration(sec);
                      }}
                      className={`min-h-[36px] rounded-lg px-3 text-xs font-mono-tabular font-semibold transition-colors cursor-pointer ${
                        timerDuration === sec
                          ? 'bg-amber-500 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={!selectedLang || !selectedTopic}
                  onClick={() => startQuiz(false)}
                  className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition-transform active:scale-[0.98] disabled:cursor-not-allowed cursor-pointer ${
                    preferredDemoMode
                      ? 'border border-white/15 bg-slate-800/85 text-white hover:bg-slate-700 disabled:opacity-45'
                      : 'bg-amber-500 text-slate-950 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500'
                  }`}
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>{t.startButton}</span>
                </button>
                <button
                  type="button"
                  disabled={!selectedLang || !selectedTopic}
                  onClick={() => startQuiz(true)}
                  className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm transition-colors disabled:cursor-not-allowed cursor-pointer ${
                    preferredDemoMode
                      ? 'bg-amber-500 font-bold text-slate-950 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500'
                      : 'border border-white/15 bg-slate-800/85 font-semibold text-white hover:bg-slate-700 disabled:opacity-45'
                  }`}
                >
                  <Radio
                    className={`h-4 w-4 ${preferredDemoMode ? 'text-slate-950' : 'text-sky-400'}`}
                  />
                  <span>{t.demoButton}</span>
                </button>
              </div>
            </motion.section>
          )}

          {/* ACTIVE QUESTION, SUSPENSE & REVEAL TV BROADCAST CARD */}
          {(phase === 'question' || phase === 'suspense' || phase === 'reveal') && (
            <motion.section
              key={`q-${currentQuestion.id}-${safeQuestionIndex}`}
              initial={{ opacity: 0, y: 18, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.22 }}
              className="pointer-events-auto mx-auto w-full max-w-3xl overflow-hidden rounded-3xl border border-amber-400/25 bg-gradient-to-b from-[#131d33]/96 to-[#0b101e]/96 p-4 sm:p-6 shadow-2xl"
            >
              {/* Broadcast Card Header: Progress + Status Notices + Countdown */}
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300 min-w-0">
                  <span className="font-mono-tabular font-bold text-amber-400 whitespace-nowrap">
                    {t.questionProgress(safeQuestionIndex + 1, sessionQuestions.length)}
                  </span>
                  <span className="text-slate-600" aria-hidden="true">·</span>
                  <span className="truncate font-medium text-slate-200">
                    {t.topics[currentQuestion.topicId]}
                  </span>
                  {demoMode && (
                    <>
                      <span className="text-slate-600" aria-hidden="true">·</span>
                      <span className="text-sky-400 font-medium">{t.demoTag}</span>
                    </>
                  )}
                  {autoDiscardTriggered && phase === 'question' && (
                    <>
                      <span className="hidden sm:inline text-slate-600" aria-hidden="true">·</span>
                      <span className="hidden sm:inline text-amber-300 font-medium">
                        {t.autoDiscardNotice}
                      </span>
                    </>
                  )}
                  {questionSwappedNotice && phase === 'question' && (
                    <>
                      <span className="text-slate-600" aria-hidden="true">·</span>
                      <span className="text-emerald-300 font-medium">
                        {t.questionSwappedNotice}
                      </span>
                    </>
                  )}
                  {timeBoostNotice && phase === 'question' && (
                    <>
                      <span className="text-slate-600" aria-hidden="true">·</span>
                      <span className="text-cyan-300 font-medium">
                        {t.extraTimeAppliedNotice}
                      </span>
                    </>
                  )}
                </div>

                {/* Numeric Countdown / Frozen / Status */}
                <div
                  className={`flex items-center gap-1.5 font-mono-tabular text-sm font-bold whitespace-nowrap ${
                    phase === 'suspense'
                      ? 'text-orange-400'
                      : phase === 'reveal'
                        ? 'text-slate-400'
                        : isTimeFrozen
                          ? 'text-cyan-300'
                          : isUrgent
                            ? 'text-red-400'
                            : 'text-amber-400'
                  }`}
                >
                  {isTimeFrozen && phase === 'question' ? (
                    <Snowflake className="h-4 w-4 shrink-0" />
                  ) : (
                    <Clock className="h-4 w-4 shrink-0" />
                  )}
                  <span>
                    {phase === 'suspense'
                      ? t.suspenseLockedLabel
                      : phase === 'reveal'
                        ? timedOut
                          ? t.timeUpLabel
                          : t.answeredLabel
                        : isTimeFrozen
                          ? `${t.timeFrozenLabel} · ${displaySeconds} ${t.timeLeftUnit}`
                          : `${displaySeconds} ${t.timeLeftUnit}`}
                  </span>
                </div>
              </div>

              {/* Visual Countdown Progress Bar */}
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-800/90">
                <div
                  className={`h-full transition-colors duration-150 ${
                    phase === 'suspense'
                      ? 'bg-gradient-to-r from-amber-500 to-orange-500'
                      : phase === 'reveal'
                        ? selectedIndex === currentQuestion.correctIndex
                          ? 'bg-emerald-500'
                          : 'bg-slate-600'
                        : isTimeFrozen
                          ? 'bg-cyan-400'
                          : isUrgent
                            ? 'bg-red-500'
                            : timerRatio < 0.5
                              ? 'bg-amber-400'
                              : 'bg-sky-400'
                  }`}
                  style={{
                    width: `${
                      phase === 'reveal'
                        ? timedOut
                          ? 0
                          : timerRatio * 100
                        : timerRatio * 100
                    }%`,
                  }}
                />
              </div>

              {/* Central Question Headline */}
              <h2 className="font-display mt-3.5 text-lg sm:text-xl md:text-2xl font-bold leading-snug text-white text-balance">
                {currentQuestion.question}
              </h2>

              {/* In-Game Lifelines Bar (Inventory-backed across all 15 questions) */}
              {!demoMode && (
                <div className="mt-3 flex flex-wrap items-center gap-1.5 sm:gap-2">
                  {(
                    [
                      { id: 'fifty_fifty', icon: Scissors, accent: 'border-sky-400/35 bg-sky-500/12 text-sky-200 hover:bg-sky-500/22' },
                      { id: 'extra_time', icon: Snowflake, accent: 'border-cyan-400/35 bg-cyan-500/12 text-cyan-200 hover:bg-cyan-500/22' },
                      { id: 'double_points', icon: Zap, accent: 'border-amber-400/35 bg-amber-500/12 text-amber-200 hover:bg-amber-500/22' },
                      { id: 'skip_question', icon: RefreshCw, accent: 'border-emerald-400/35 bg-emerald-500/12 text-emerald-200 hover:bg-emerald-500/22' },
                      { id: 'smart_hint', icon: Lightbulb, accent: 'border-violet-400/35 bg-violet-500/12 text-violet-200 hover:bg-violet-500/22' },
                    ] as const
                  ).map(({ id, icon: Icon, accent }) => {
                    const count = userLifelines[id];
                    const alreadyUsed = Boolean(usedLifelines[id]);
                    const fiftyBlocked =
                      id === 'fifty_fifty' &&
                      currentQuestion.options.length - eliminatedIndices.length <= 2;
                    const disabled =
                      phase !== 'question' || count <= 0 || alreadyUsed || fiftyBlocked;
                    const itemMeta = appT.store.items[id];

                    return (
                      <button
                        key={id}
                        type="button"
                        disabled={disabled}
                        onClick={() => handleUseLifeline(id)}
                        title={
                          count <= 0
                            ? `${itemMeta.name} · ${t.emptyLifelineNotice}`
                            : itemMeta.description
                        }
                        className={`flex min-h-[40px] flex-1 min-w-[92px] items-center justify-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                          alreadyUsed
                            ? 'border-amber-400/45 bg-amber-500/18 text-amber-200 cursor-default'
                            : disabled
                              ? 'border-white/8 bg-slate-900/60 text-slate-500 cursor-not-allowed'
                              : `${accent} cursor-pointer active:scale-[0.98]`
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{itemMeta.shortLabel}</span>
                        <span className="font-mono-tabular font-bold opacity-90">
                          ({count})
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Smart Hint Reveal Box (without spoiling the solution) */}
              {activeHint && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className="mt-3 flex items-start gap-2.5 rounded-xl border border-violet-400/30 bg-violet-500/12 px-3.5 py-2.5 text-xs sm:text-sm text-violet-100"
                >
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-violet-300" />
                  <div className="min-w-0 leading-relaxed">
                    <span className="font-semibold text-violet-200">
                      {t.hintBannerTitle}:{' '}
                    </span>
                    <span>{activeHint}</span>
                  </div>
                </motion.div>
              )}

              {/* Staggered Answer Options (A, B, C, D) */}
              <div className="mt-4 grid grid-cols-1 min-[420px]:grid-cols-2 gap-2.5 sm:gap-3">
                {currentQuestion.options.map((opt, idx) => {
                  const isSuspense = phase === 'suspense';
                  const isReveal = phase === 'reveal';
                  const isCorrectOpt = idx === currentQuestion.correctIndex;
                  const isSelectedOpt = idx === selectedIndex;
                  const isEliminated = eliminatedIndices.includes(idx);
                  const isDisabled = isSuspense || isReveal || isEliminated;

                  let cardStyle =
                    'border-white/14 bg-slate-900/90 text-slate-100 hover:border-amber-400/70 hover:bg-slate-800 active:scale-[0.985]';
                  let letterStyle = 'bg-slate-800 text-amber-400 border-white/12';

                  if (isSuspense) {
                    if (isSelectedOpt) {
                      cardStyle =
                        'border-orange-400 bg-gradient-to-r from-amber-500/30 to-orange-500/25 text-white ring-2 ring-orange-400/45 shadow-lg shadow-orange-950/50';
                      letterStyle = 'bg-orange-500 text-slate-950 border-orange-300';
                    } else {
                      cardStyle = 'border-white/6 bg-slate-900/45 text-slate-400';
                      letterStyle = 'bg-slate-800/60 text-slate-500 border-white/6';
                    }
                  } else if (isReveal) {
                    if (isCorrectOpt) {
                      cardStyle =
                        'border-emerald-400 bg-emerald-500/25 text-white ring-2 ring-emerald-400/40 shadow-lg shadow-emerald-950/60';
                      letterStyle = 'bg-emerald-500 text-slate-950 border-emerald-300';
                    } else if (isSelectedOpt) {
                      cardStyle =
                        'border-red-400 bg-red-500/25 text-white ring-1 ring-red-400/40';
                      letterStyle = 'bg-red-500 text-white border-red-400';
                    } else {
                      cardStyle = 'border-white/5 bg-slate-900/40 text-slate-400';
                      letterStyle = 'bg-slate-800/50 text-slate-500 border-white/5';
                    }
                  } else if (isEliminated) {
                    cardStyle = 'border-white/5 bg-slate-950/60 text-slate-500';
                    letterStyle = 'bg-slate-900 text-slate-600 border-white/5';
                  }

                  const targetOpacity = isEliminated
                    ? 0.3
                    : isSuspense && !isSelectedOpt
                      ? 0.42
                      : isReveal && !isCorrectOpt && !isSelectedOpt
                        ? 0.42
                        : 1;

                  const targetScale = isEliminated
                    ? 0.97
                    : isSuspense && isSelectedOpt
                      ? 1.02
                      : isReveal && isCorrectOpt
                        ? [1, 1.03, 1]
                        : 1;

                  return (
                    <motion.button
                      key={`${currentQuestion.id}-${safeQuestionIndex}-opt-${idx}`}
                      type="button"
                      disabled={isDisabled}
                      onClick={() => handleSelectOption(idx)}
                      initial={{ opacity: 0, y: 14, scale: 0.96 }}
                      animate={{
                        opacity: targetOpacity,
                        y: 0,
                        scale: targetScale,
                      }}
                      transition={{
                        duration: phase === 'question' && !isEliminated ? 0.24 : 0.26,
                        delay:
                          phase === 'question' &&
                          !isEliminated &&
                          eliminatedIndices.length === 0
                            ? idx * 0.085
                            : 0,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className={`group flex min-h-[54px] w-full items-center justify-between gap-2.5 rounded-2xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer disabled:cursor-default ${cardStyle}`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border font-mono-tabular text-xs font-extrabold ${letterStyle}`}
                        >
                          {LETTERS[idx]}
                        </span>
                        <span
                          className={`text-sm sm:text-base font-medium leading-tight ${
                            isEliminated ? 'line-through' : ''
                          }`}
                        >
                          {opt}
                        </span>
                      </div>

                      {isEliminated && phase === 'question' && (
                        <span className="shrink-0 text-xs font-medium text-slate-500">
                          {t.discardedOptionLabel}
                        </span>
                      )}

                      {isSuspense && isSelectedOpt && (
                        <span className="flex items-center gap-1 shrink-0 text-xs font-semibold text-orange-200">
                          <Clock className="h-4 w-4" />
                        </span>
                      )}

                      {isReveal && isCorrectOpt && (
                        <span className="flex items-center gap-1 shrink-0 text-xs font-semibold text-emerald-300">
                          <CheckCircle2 className="h-4 w-4" />
                          <span className="hidden sm:inline">{t.correctBadge}</span>
                        </span>
                      )}
                      {isReveal && !isCorrectOpt && isSelectedOpt && (
                        <span className="flex items-center gap-1 shrink-0 text-xs font-semibold text-red-300">
                          <XCircle className="h-4 w-4" />
                          <span className="hidden sm:inline">{t.wrongBadge}</span>
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </div>

              {/* Resolution & Smooth Advance Bar */}
              {phase === 'reveal' && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22 }}
                  className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-white/10 pt-3.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-sm font-bold">
                      {selectedIndex === currentQuestion.correctIndex ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                          <span className="text-emerald-300">
                            {t.correctFeedback(
                              history[history.length - 1]?.pointsEarned ?? 100
                            )}
                          </span>
                        </>
                      ) : timedOut ? (
                        <>
                          <Clock className="h-4 w-4 shrink-0 text-amber-400" />
                          <span className="text-amber-300">
                            {t.timeoutFeedback(
                              currentQuestion.options[currentQuestion.correctIndex] ?? ''
                            )}
                          </span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4 shrink-0 text-red-400" />
                          <span className="text-red-300">
                            {t.wrongFeedback(
                              currentQuestion.options[currentQuestion.correctIndex] ?? ''
                            )}
                          </span>
                        </>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                      {currentQuestion.explanation}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={goToNextQuestion}
                    className="flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition-transform active:scale-[0.98] hover:bg-amber-400 whitespace-nowrap cursor-pointer"
                  >
                    <span>
                      {safeQuestionIndex + 1 >= sessionQuestions.length
                        ? t.seeResults
                        : demoMode && demoAdvanceCountdown !== null
                          ? t.nextCountdown(demoAdvanceCountdown)
                          : t.nextQuestion}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </motion.div>
              )}
            </motion.section>
          )}

          {/* FINAL SUMMARY SCREEN */}
          {phase === 'summary' && (
            <motion.section
              key="summary"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.22 }}
              className="pointer-events-auto mx-auto w-full max-w-2xl rounded-2xl border border-white/12 bg-[#0e1420]/94 p-5 sm:p-6 shadow-2xl"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400 border border-amber-400/30">
                  <Trophy className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                    {t.finalSummaryTitle}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {t.summarySubtitle(
                      activeTopicLabel,
                      correctCount,
                      sessionQuestions.length,
                      bestScore
                    )}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="rounded-xl border border-white/10 bg-slate-900/80 p-3 text-center">
                  <div className="text-xs text-slate-400">{t.scoreCardLabel}</div>
                  <div className="font-mono-tabular mt-1 text-xl font-bold text-amber-400">
                    {score}
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-slate-900/80 p-3 text-center">
                  <div className="text-xs text-slate-400">{t.accuracyCardLabel}</div>
                  <div className="font-mono-tabular mt-1 text-xl font-bold text-emerald-400">
                    {correctCount}/{sessionQuestions.length}
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-slate-900/80 p-3 text-center">
                  <div className="text-xs text-slate-400">{t.wrongCardLabel}</div>
                  <div className="font-mono-tabular mt-1 text-xl font-bold text-red-400">
                    {wrongCount}
                  </div>
                </div>
                <div className="rounded-xl border border-white/10 bg-slate-900/80 p-3 text-center">
                  <div className="text-xs text-slate-400">{t.bestStreakCardLabel}</div>
                  <div className="font-mono-tabular mt-1 text-xl font-bold text-sky-400">
                    {bestStreak}
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                <span className="font-medium">
                  {t.profileRankingUpdated(
                    summaryRankEntry?.rank ?? 1,
                    currentUser.stats.totalPoints
                  )}
                </span>
              </div>

              {/* 3 Post-Game Options + Quick Navigation to Ranking & Home */}
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => startQuiz(false)}
                  className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-3 text-sm font-bold text-slate-950 transition-transform active:scale-[0.98] hover:bg-amber-400 whitespace-nowrap cursor-pointer"
                >
                  <Sparkles className="h-4 w-4 shrink-0" />
                  <span>{t.replaySameTopic}</span>
                </button>
                <button
                  type="button"
                  onClick={goToTopicSelector}
                  className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-slate-800/85 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-700 whitespace-nowrap cursor-pointer"
                >
                  <Layers className="h-4 w-4 shrink-0 text-sky-400" />
                  <span>{t.chooseAnotherTopic}</span>
                </button>
                <button
                  type="button"
                  onClick={goToLanguageSelector}
                  className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-slate-800/85 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-700 whitespace-nowrap cursor-pointer"
                >
                  <Globe className="h-4 w-4 shrink-0 text-amber-400" />
                  <span>{t.changeLanguage}</span>
                </button>
              </div>

              <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => navigateScreen('ranking')}
                  className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-amber-400/25 bg-amber-500/10 px-4 py-2.5 text-xs sm:text-sm font-semibold text-amber-200 transition-colors hover:bg-amber-500/20 cursor-pointer"
                >
                  <Trophy className="h-4 w-4 shrink-0 text-amber-400" />
                  <span>{appT.home.navRanking}</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigateScreen('home')}
                  className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/12 bg-slate-900 px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-200 transition-colors hover:bg-slate-800 hover:text-white cursor-pointer"
                >
                  <Home className="h-4 w-4 shrink-0" />
                  <span>{appT.profile.backHome}</span>
                </button>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
