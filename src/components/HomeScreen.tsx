import { useMemo, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronRight,
  Coins,
  Flame,
  Gift,
  Play,
  Plus,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { TRANSLATIONS, type LanguageCode } from '../i18n/translations';
import { APP_STRINGS } from '../i18n/appStrings';
import {
  MIN_STORE_ITEM_COST,
  getLeaderboard,
  getPlayerLevelInfo,
  type LeaderboardEntry,
  type UserProfile,
} from '../storage/userStore';
import {
  getDailyMissionsSummary,
  type DailyMission,
  type DailyMissionsState,
} from '../storage/dailyMissions';
import {
  HOME_MODE_CONFIGS,
  HomeModesStage3D,
  type GameModeId,
} from '../scene/HomeModesStage3D';
import { getCountryByCode } from '../data/countries';
import { AvatarBadge } from './AvatarBadge';
import { DailyMissionsPanel } from './DailyMissionsPanel';
import { BottomNavBar } from './BottomNavBar';

export type HomeTab = 'modes' | 'missions';

interface HomeScreenProps {
  user: UserProfile;
  uiLang: LanguageCode;
  activeTab: HomeTab;
  onChangeTab: (tab: HomeTab) => void;
  dailyMissionsState: DailyMissionsState;
  cloudLeaderboard?: Omit<LeaderboardEntry, 'rank'>[];
  onClaimMission: (missionId: string) => { reward?: number } | null;
  onOpenProfile: () => void;
  onOpenRanking: () => void;
  onOpenStore: () => void;
  onStartMode: (modeId: GameModeId) => void;
}

const MODE_CARD_THEMES: Record<
  GameModeId,
  {
    cardSurface: string;
    glowSpot: string;
    badgeClass: string;
    buttonClass: string;
  }
> = {
  classic: {
    cardSurface:
      'border-amber-400/28 bg-gradient-to-b from-[#1a2238] via-[#101829] to-[#0b101d] hover:border-amber-400/65 shadow-[0_14px_34px_-14px_rgba(245,158,11,0.32)]',
    glowSpot: 'bg-[radial-gradient(circle_at_50%_55%,rgba(245,158,11,0.16),transparent_68%)]',
    badgeClass:
      'border-amber-400/40 bg-amber-500/18 text-amber-200',
    buttonClass:
      'bg-gradient-to-b from-amber-400 to-amber-500 text-slate-950 hover:from-amber-300 hover:to-amber-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_8px_20px_-6px_rgba(245,158,11,0.55)]',
  },
  blitz: {
    cardSurface:
      'border-sky-400/28 bg-gradient-to-b from-[#14233b] via-[#0f192b] to-[#0b101d] hover:border-sky-400/65 shadow-[0_14px_34px_-14px_rgba(56,189,248,0.28)]',
    glowSpot: 'bg-[radial-gradient(circle_at_50%_55%,rgba(56,189,248,0.16),transparent_68%)]',
    badgeClass:
      'border-sky-400/40 bg-sky-500/18 text-sky-200',
    buttonClass:
      'bg-gradient-to-b from-sky-400 to-sky-500 text-slate-950 hover:from-sky-300 hover:to-sky-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_8px_20px_-6px_rgba(56,189,248,0.5)]',
  },
  showcase: {
    cardSurface:
      'border-violet-400/28 bg-gradient-to-b from-[#1e1b38] via-[#13152a] to-[#0b101d] hover:border-violet-400/65 shadow-[0_14px_34px_-14px_rgba(167,139,250,0.28)]',
    glowSpot: 'bg-[radial-gradient(circle_at_50%_55%,rgba(167,139,250,0.16),transparent_68%)]',
    badgeClass:
      'border-violet-400/40 bg-violet-500/18 text-violet-200',
    buttonClass:
      'bg-gradient-to-b from-violet-400 to-violet-500 text-slate-950 hover:from-violet-300 hover:to-violet-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_8px_20px_-6px_rgba(167,139,250,0.5)]',
  },
  mixed: {
    cardSurface:
      'border-emerald-400/28 bg-gradient-to-b from-[#12272c] via-[#0e1b24] to-[#0b101d] hover:border-emerald-400/65 shadow-[0_14px_34px_-14px_rgba(52,211,153,0.28)]',
    glowSpot: 'bg-[radial-gradient(circle_at_50%_55%,rgba(52,211,153,0.16),transparent_68%)]',
    badgeClass:
      'border-emerald-400/40 bg-emerald-500/18 text-emerald-200',
    buttonClass:
      'bg-gradient-to-b from-emerald-400 to-emerald-500 text-slate-950 hover:from-emerald-300 hover:to-emerald-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_8px_20px_-6px_rgba(52,211,153,0.5)]',
  },
};

function pickFeaturedMission(missions: DailyMission[]): {
  mission: DailyMission | null;
  status: 'claimable' | 'closest' | 'all_done';
} {
  const claimable = missions.find((m) => m.progress >= m.target && !m.claimed);
  if (claimable) {
    return { mission: claimable, status: 'claimable' };
  }

  const incomplete = missions
    .filter((m) => m.progress < m.target)
    .sort((a, b) => {
      const ratioDiff = b.progress / b.target - a.progress / a.target;
      if (Math.abs(ratioDiff) > 0.001) return ratioDiff;
      return b.progress - a.progress;
    });

  if (incomplete.length > 0) {
    return { mission: incomplete[0], status: 'closest' };
  }

  return { mission: missions[0] ?? null, status: 'all_done' };
}

export function HomeScreen({
  user,
  uiLang,
  activeTab,
  onChangeTab,
  dailyMissionsState,
  cloudLeaderboard = [],
  onClaimMission,
  onOpenProfile,
  onOpenRanking,
  onOpenStore,
  onStartMode,
}: HomeScreenProps) {
  const s = APP_STRINGS[uiLang].home;
  const missionsStrings = APP_STRINGS[uiLang].missions;
  const topics = TRANSLATIONS[uiLang].topics;

  const missionsSummary = getDailyMissionsSummary(dailyMissionsState);
  const levelInfo = useMemo(() => getPlayerLevelInfo(user), [user]);
  const rankPosition = useMemo(() => {
    const match = getLeaderboard(user.id, cloudLeaderboard).find((entry) => entry.isCurrentUser);
    return match?.rank ?? 1;
  }, [user.id, user.stats.totalPoints, user.stats.correctAnswers, cloudLeaderboard]);

  const canAffordStoreItem = user.stats.totalPoints >= MIN_STORE_ITEM_COST;
  const featuredMission = useMemo(
    () => pickFeaturedMission(dailyMissionsState.missions),
    [dailyMissionsState.missions]
  );

  const missionProgressPct =
    missionsSummary.totalCount > 0
      ? Math.round((missionsSummary.completedCount / missionsSummary.totalCount) * 100)
      : 0;

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const slotRefs = useRef<Record<GameModeId, HTMLDivElement | null>>({
    classic: null,
    blitz: null,
    showcase: null,
    mixed: null,
  });

  const featuredCopy = featuredMission.mission
    ? missionsStrings.describeMission(
        featuredMission.mission,
        featuredMission.mission.topicId
          ? topics[featuredMission.mission.topicId]
          : topics.general
      )
    : null;

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#090d16] text-slate-100">
      {/* Compact Competitive Mobile Game Top HUD */}
      <header className="relative z-20 shrink-0 border-b border-white/10 bg-gradient-to-b from-[#131b2e] to-[#0d1321] px-3 py-2.5 sm:px-6 sm:py-3 shadow-lg">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2.5">
          {/* Left: Clickable Player Profile Card (Avatar, Name, Level + EXP Bar) */}
          <button
            type="button"
            onClick={onOpenProfile}
            className="group flex min-h-[48px] min-w-0 items-center gap-2.5 rounded-2xl border border-white/12 bg-slate-900/85 px-2.5 py-1.5 text-left transition-all hover:border-sky-400/50 hover:bg-slate-800/95 active:scale-[0.98] cursor-pointer"
          >
            <AvatarBadge
              name={user.displayName}
              avatarId={user.avatarId}
              photoUrl={user.photoUrl}
              size="sm"
            />
            <div className="min-w-0 pr-1">
              <div className="flex items-center gap-1.5">
                {user.countryCode && (
                  <span aria-hidden="true" className="text-xs shrink-0">
                    {getCountryByCode(user.countryCode).flag}
                  </span>
                )}
                <span className="max-w-[104px] sm:max-w-[165px] truncate font-display text-xs sm:text-sm font-bold text-white">
                  {user.displayName}
                </span>
                <span className="font-mono-tabular text-[11px] font-bold text-sky-300 shrink-0">
                  {s.levelLabel(levelInfo.level)}
                </span>
              </div>
              <div className="mt-1 flex items-center gap-2">
                <div className="h-1.5 w-20 sm:w-28 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-sky-400 to-amber-400 transition-all duration-300"
                    style={{ width: `${levelInfo.progressPct}%` }}
                  />
                </div>
                <span className="hidden sm:inline font-mono-tabular text-[10px] text-slate-400">
                  {levelInfo.currentXp}/{levelInfo.nextLevelXp} XP
                </span>
              </div>
            </div>
          </button>

          {/* Right: Glossy Points Pill (+ Direct Store Button) & Rank/Streak Pill */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <div className="flex min-h-[44px] items-center gap-1.5 rounded-full border border-amber-400/35 bg-gradient-to-b from-[#1e263b] to-[#121827] pl-3 pr-1.5 py-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
              <button
                type="button"
                onClick={onOpenStore}
                className="flex items-center gap-1.5 cursor-pointer"
              >
                <Coins className="h-4 w-4 shrink-0 text-amber-400" />
                <span className="font-mono-tabular text-xs sm:text-sm font-bold text-amber-300 whitespace-nowrap">
                  {user.stats.totalPoints.toLocaleString()}
                </span>
                <span className="hidden min-[420px]:inline text-[11px] font-semibold text-amber-200/80">
                  {s.pointsLabel}
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenStore}
                aria-label={s.addStoreAria}
                title={s.addStoreAria}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-amber-400 to-amber-500 text-slate-950 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] transition-transform hover:scale-105 active:scale-95 cursor-pointer"
              >
                <Plus className="h-4 w-4 stroke-[2.75]" />
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenRanking}
              className="flex min-h-[44px] items-center gap-1.5 rounded-full border border-sky-400/30 bg-gradient-to-b from-[#19243a] to-[#101829] px-3 py-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] transition-all hover:border-sky-400/60 active:scale-[0.98] cursor-pointer whitespace-nowrap shrink-0"
            >
              <Trophy className="h-3.5 w-3.5 shrink-0 text-amber-400" />
              <span className="font-mono-tabular text-xs sm:text-sm font-bold text-white">
                #{rankPosition}
              </span>
              <span className="hidden md:inline text-slate-500" aria-hidden="true">
                ·
              </span>
              <span className="hidden md:inline-flex items-center gap-1 font-mono-tabular text-xs font-semibold text-orange-300">
                <Flame className="h-3.5 w-3.5 shrink-0 text-orange-400" />
                {s.streakShort(user.stats.bestStreak)}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Scrollable Arena Showcase or Full Daily Missions View */}
      <div
        ref={scrollContainerRef}
        className="relative flex-1 overflow-y-auto px-3 py-4 sm:px-6 sm:py-6"
      >
        <HomeModesStage3D
          slotRefs={slotRefs}
          scrollContainerRef={scrollContainerRef}
        />

        <main className="relative z-0 mx-auto max-w-5xl pb-2">
          <AnimatePresence mode="wait">
            {activeTab === 'missions' ? (
              <motion.div
                key="home-view-missions"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
              >
                <DailyMissionsPanel
                  uiLang={uiLang}
                  missionsState={dailyMissionsState}
                  onClaimMission={onClaimMission}
                  onPlayQuiz={() => onStartMode('classic')}
                  onOpenStore={onOpenStore}
                />
              </motion.div>
            ) : (
              <motion.div
                key="home-view-modes"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="space-y-5"
              >
                {/* Featured Compact Daily Missions Retention Banner */}
                <button
                  type="button"
                  onClick={() => onChangeTab('missions')}
                  className={`group relative w-full overflow-hidden rounded-2xl border p-4 text-left transition-all active:scale-[0.99] cursor-pointer ${
                    missionsSummary.claimableCount > 0
                      ? 'border-amber-400/60 bg-gradient-to-r from-[#241b14] via-[#1b1a28] to-[#11192b] shadow-[0_12px_30px_-12px_rgba(245,158,11,0.45)]'
                      : 'border-white/14 bg-gradient-to-r from-[#131d32] via-[#11192a] to-[#0e1524] hover:border-amber-400/45 shadow-lg'
                  }`}
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-start gap-3">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                          missionsSummary.claimableCount > 0
                            ? 'border-amber-400/50 bg-amber-500/20 text-amber-300'
                            : 'border-sky-400/35 bg-sky-500/15 text-sky-300'
                        }`}
                      >
                        <Gift className="h-5 w-5" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-sm sm:text-base font-bold text-white">
                            {missionsStrings.title}
                          </span>
                          <span className="font-mono-tabular rounded-md bg-white/8 px-2 py-0.5 text-xs font-bold text-amber-300">
                            {missionsSummary.completedCount}/{missionsSummary.totalCount}
                          </span>
                          {missionsSummary.claimableCount > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/20 px-2 py-0.5 text-[11px] font-bold text-emerald-300">
                              <Sparkles className="h-3 w-3" />
                              {s.missionsBannerReady}
                            </span>
                          )}
                        </div>

                        {featuredMission.mission && featuredCopy && (
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-300">
                            <span className="font-semibold text-slate-400">
                              {featuredMission.status === 'all_done'
                                ? s.missionsBannerAllDone
                                : `${s.missionsBannerClosest}:`}
                            </span>
                            {featuredMission.status !== 'all_done' && (
                              <>
                                <span className="truncate font-medium text-white">
                                  {featuredCopy.title}
                                </span>
                                <span className="font-mono-tabular font-bold text-sky-300">
                                  ({featuredMission.mission.progress}/{featuredMission.mission.target})
                                </span>
                                <span className="font-mono-tabular font-semibold text-amber-400">
                                  +{featuredMission.mission.reward.toLocaleString()} {s.pointsLabel}
                                </span>
                              </>
                            )}
                          </div>
                        )}

                        {/* Animated Daily Progress Bar */}
                        <div className="mt-2.5 h-2 w-full max-w-md overflow-hidden rounded-full bg-slate-800/95">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${missionProgressPct}%` }}
                            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                            className={`h-full rounded-full ${
                              missionsSummary.claimableCount > 0
                                ? 'bg-gradient-to-r from-amber-400 to-emerald-400'
                                : 'bg-gradient-to-r from-sky-400 to-amber-400'
                            }`}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-1.5 text-xs sm:text-sm font-bold text-amber-300 shrink-0 group-hover:translate-x-0.5 transition-transform">
                      <span>{s.missionsBannerOpenCta}</span>
                      <ChevronRight className="h-4 w-4 shrink-0" />
                    </div>
                  </div>
                </button>

                {/* Central 2x2 Competitive 3D Arena Grid */}
                <section aria-labelledby="home-modes-heading">
                  <div className="flex items-baseline justify-between gap-3">
                    <h1
                      id="home-modes-heading"
                      className="font-display text-lg sm:text-2xl font-bold tracking-tight text-white text-balance"
                    >
                      {s.modesSectionTitle}
                    </h1>
                    <span className="hidden sm:inline text-xs text-slate-400">
                      {s.headline}
                    </span>
                  </div>

                  <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-5">
                    {HOME_MODE_CONFIGS.map((cfg, idx) => {
                      const modeStrings = s.modes[cfg.id];
                      const theme = MODE_CARD_THEMES[cfg.id];
                      return (
                        <motion.article
                          key={cfg.id}
                          initial={{ opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.2, delay: idx * 0.04 }}
                          whileHover={{ y: -2 }}
                          className={`group flex flex-col overflow-hidden rounded-3xl border transition-all ${theme.cardSurface}`}
                        >
                          {/* Top Card Strip: Prominent Mode Tag + Meta */}
                          <div className="flex items-center justify-between gap-2 border-b border-white/8 px-4 py-2.5">
                            <span
                              className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-extrabold tracking-wide uppercase whitespace-nowrap ${theme.badgeClass}`}
                            >
                              {modeStrings.badge}
                            </span>
                            <span className="font-mono-tabular text-xs font-medium text-slate-300 truncate">
                              {modeStrings.meta}
                            </span>
                          </div>

                          {/* Persistent Backgroundless 3D Stage (Locked Static Camera + Active Model Animation) */}
                          <div className={`relative h-44 sm:h-48 w-full ${theme.glowSpot}`}>
                            <div
                              ref={(el) => {
                                slotRefs.current[cfg.id] = el;
                              }}
                              className="h-full w-full"
                            />
                          </div>

                          {/* Card Copy & Glossy Play Action */}
                          <div className="flex flex-1 flex-col justify-between gap-4 border-t border-white/8 bg-[#0b101b]/75 p-4 sm:p-5">
                            <div>
                              <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                                {modeStrings.title}
                              </h2>
                              <p className="mt-1 text-xs sm:text-sm text-slate-300 leading-relaxed">
                                {modeStrings.desc}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => onStartMode(cfg.id)}
                              className={`flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl px-5 text-sm font-extrabold tracking-wide transition-all active:scale-[0.98] whitespace-nowrap cursor-pointer ${theme.buttonClass}`}
                            >
                              <Play className="h-4 w-4 shrink-0 fill-current" />
                              <span>{s.playModeCta}</span>
                            </button>
                          </div>
                        </motion.article>
                      );
                    })}
                  </div>
                </section>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* Fixed Mobile-First Bottom Navigation Bar */}
      <BottomNavBar
        uiLang={uiLang}
        activeTab={activeTab === 'missions' ? 'missions' : 'home'}
        claimableMissionsCount={missionsSummary.claimableCount}
        canAffordStoreItem={canAffordStoreItem}
        onSelectTab={(tab) => {
          if (tab === 'home') {
            onChangeTab('modes');
          } else if (tab === 'missions') {
            onChangeTab('missions');
          } else if (tab === 'store') {
            onOpenStore();
          } else if (tab === 'ranking') {
            onOpenRanking();
          }
        }}
      />
    </div>
  );
}
