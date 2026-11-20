import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  Coins,
  Flame,
  Gift,
  Play,
  ShieldCheck,
  ShoppingBag,
  Target,
  Timer,
  Trophy,
  type LucideIcon,
} from 'lucide-react';
import { TRANSLATIONS, type LanguageCode } from '../i18n/translations';
import { APP_STRINGS } from '../i18n/appStrings';
import {
  getDailyMissionsSummary,
  type DailyMissionsState,
  type MissionKind,
} from '../storage/dailyMissions';

interface DailyMissionsPanelProps {
  uiLang: LanguageCode;
  missionsState: DailyMissionsState;
  onClaimMission: (missionId: string) => { reward?: number } | null;
  onPlayQuiz: () => void;
  onOpenStore: () => void;
}

const MISSION_ICONS: Record<MissionKind, LucideIcon> = {
  topic_correct: Target,
  complete_games: Trophy,
  streak: Flame,
  fast_answer: Timer,
  no_lifelines_win: ShieldCheck,
};

const MISSION_ICON_STYLES: Record<MissionKind, string> = {
  topic_correct: 'border-sky-400/30 bg-sky-500/15 text-sky-300',
  complete_games: 'border-amber-400/30 bg-amber-500/15 text-amber-300',
  streak: 'border-orange-400/30 bg-orange-500/15 text-orange-300',
  fast_answer: 'border-cyan-400/30 bg-cyan-500/15 text-cyan-300',
  no_lifelines_win: 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300',
};

export function DailyMissionsPanel({
  uiLang,
  missionsState,
  onClaimMission,
  onPlayQuiz,
  onOpenStore,
}: DailyMissionsPanelProps) {
  const m = APP_STRINGS[uiLang].missions;
  const storeUnit = APP_STRINGS[uiLang].store.costUnit;
  const topics = TRANSLATIONS[uiLang].topics;
  const summary = getDailyMissionsSummary(missionsState);

  const [claimedRewardBanner, setClaimedRewardBanner] = useState<number | null>(null);

  const handleClaim = (missionId: string) => {
    const res = onClaimMission(missionId);
    if (res?.reward) {
      setClaimedRewardBanner(res.reward);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      aria-labelledby="daily-missions-heading"
      className="space-y-5"
    >
      {/* Daily Missions Overview Card */}
      <div className="rounded-2xl border border-white/12 bg-[#0e1420] p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-500/15 text-amber-400">
              <Gift className="h-6 w-6" />
            </div>
            <div>
              <h2
                id="daily-missions-heading"
                className="font-display text-xl sm:text-2xl font-bold text-white text-balance"
              >
                {m.title}
              </h2>
              <p className="mt-1 max-w-2xl text-xs sm:text-sm text-slate-300 leading-relaxed">
                {m.subtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-white/10 bg-slate-900/90 px-4 py-3 shrink-0">
            <div>
              <div className="text-xs text-slate-400">{m.progressLabel}</div>
              <div className="font-mono-tabular text-lg font-bold text-white">
                {m.completedSummary(summary.completedCount, summary.totalCount)}
              </div>
            </div>
            <div className="h-8 w-px bg-white/10" aria-hidden="true" />
            <div className="text-xs font-medium text-amber-300">
              {m.readyCountLabel(summary.claimableCount)}
            </div>
          </div>
        </div>

        <p className="mt-4 border-t border-white/8 pt-3.5 text-xs text-slate-400">
          {m.resetHint(missionsState.dateKey)}
        </p>
      </div>

      {/* Claimed Toast Banner */}
      <AnimatePresence>
        {claimedRewardBanner !== null && (
          <motion.div
            key={`claimed-${claimedRewardBanner}`}
            role="status"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="flex items-center gap-2.5 rounded-2xl border border-emerald-400/35 bg-emerald-500/12 px-4 py-3 text-xs sm:text-sm font-medium text-emerald-100"
          >
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
            <span>{m.claimedToast(claimedRewardBanner)}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3 Active Daily Mission Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {missionsState.missions.map((mission, idx) => {
          const Icon = MISSION_ICONS[mission.kind];
          const iconStyle = MISSION_ICON_STYLES[mission.kind];
          const topicLabel = mission.topicId ? topics[mission.topicId] : topics.general;
          const copy = m.describeMission(mission, topicLabel);
          const ratio =
            mission.target > 0
              ? Math.min(100, Math.round((mission.progress / mission.target) * 100))
              : 0;
          const isCompleted = mission.progress >= mission.target;
          const isClaimable = isCompleted && !mission.claimed;

          return (
            <motion.article
              key={mission.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, delay: idx * 0.04 }}
              className={`flex flex-col justify-between rounded-2xl border p-5 transition-colors ${
                mission.claimed
                  ? 'border-emerald-400/30 bg-[#0d1822]'
                  : isClaimable
                    ? 'border-amber-400/55 bg-[#121c2c]'
                    : 'border-white/12 bg-[#0e1420]'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${iconStyle}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>

                  <div className="text-right font-mono-tabular">
                    <div className="text-xs text-slate-400">{m.rewardPrefix}</div>
                    <div className="flex items-center justify-end gap-1 text-base font-bold text-amber-400">
                      <Coins className="h-4 w-4 shrink-0" />
                      <span>
                        +{mission.reward.toLocaleString()} {storeUnit}
                      </span>
                    </div>
                  </div>
                </div>

                <h3 className="font-display mt-3.5 text-lg font-bold text-white">
                  {copy.title}
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {copy.description}
                </p>

                {/* Real-time Progress Bar */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs font-mono-tabular">
                    <span className="text-slate-400">{m.progressLabel}</span>
                    <span
                      className={`font-bold ${
                        isCompleted ? 'text-emerald-400' : 'text-slate-200'
                      }`}
                    >
                      {mission.progress}/{mission.target}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-800/95">
                    <div
                      className={`h-full transition-all duration-300 ${
                        mission.claimed
                          ? 'bg-emerald-500'
                          : isClaimable
                            ? 'bg-amber-400'
                            : 'bg-sky-400'
                      }`}
                      style={{ width: `${ratio}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Action / State Button */}
              {isClaimable ? (
                <button
                  type="button"
                  onClick={() => handleClaim(mission.id)}
                  className="mt-5 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 text-sm font-bold text-slate-950 transition-transform active:scale-[0.98] hover:bg-amber-400 whitespace-nowrap cursor-pointer"
                >
                  <Gift className="h-4 w-4 shrink-0" />
                  <span>{m.claimCta(mission.reward)}</span>
                </button>
              ) : mission.claimed ? (
                <div className="mt-5 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/12 px-4 text-sm font-semibold text-emerald-300 whitespace-nowrap">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{m.claimedBadge}</span>
                </div>
              ) : (
                <div className="mt-5 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-slate-900/80 px-4 text-xs sm:text-sm font-medium text-slate-300 whitespace-nowrap">
                  <span>{m.inProgressBadge}</span>
                </div>
              )}
            </motion.article>
          );
        })}
      </div>

      {/* Quick Actions to Play or Open Store */}
      <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
        <button
          type="button"
          onClick={onOpenStore}
          className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/12 bg-slate-900 px-4 text-xs sm:text-sm font-semibold text-slate-200 transition-colors hover:bg-slate-800 hover:text-white whitespace-nowrap cursor-pointer"
        >
          <ShoppingBag className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{m.openStoreCta}</span>
        </button>

        <button
          type="button"
          onClick={onPlayQuiz}
          className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 text-xs sm:text-sm font-bold text-slate-950 transition-transform active:scale-[0.98] hover:bg-amber-400 whitespace-nowrap cursor-pointer"
        >
          <Play className="h-4 w-4 shrink-0 fill-current" />
          <span>{m.playQuizCta}</span>
        </button>
      </div>
    </motion.section>
  );
}
