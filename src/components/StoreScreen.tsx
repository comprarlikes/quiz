import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Coins,
  Lightbulb,
  Play,
  RefreshCw,
  Scissors,
  ShoppingBag,
  Snowflake,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { LanguageCode } from '../i18n/translations';
import { APP_STRINGS } from '../i18n/appStrings';
import { soundEngine } from '../audio/soundEngine';
import {
  MIN_STORE_ITEM_COST,
  STORE_ITEMS,
  getUserLifelines,
  purchaseLifeline,
  type LifelineId,
  type UserProfile,
} from '../storage/userStore';
import { syncLifelinesAndStatsToCloud } from '../services/firestoreSyncService';
import { AvatarBadge } from './AvatarBadge';
import { BottomNavBar } from './BottomNavBar';

interface StoreScreenProps {
  user: UserProfile;
  uiLang: LanguageCode;
  claimableMissionsCount?: number;
  onBackHome: () => void;
  onOpenMissions?: () => void;
  onOpenRanking?: () => void;
  onLaunchQuiz: () => void;
  onUserUpdated: (updated: UserProfile) => void;
}

const LIFELINE_ICONS: Record<LifelineId, LucideIcon> = {
  fifty_fifty: Scissors,
  extra_time: Snowflake,
  double_points: Zap,
  skip_question: RefreshCw,
  smart_hint: Lightbulb,
};

const LIFELINE_ICON_STYLES: Record<LifelineId, string> = {
  fifty_fifty: 'border-sky-400/30 bg-sky-500/15 text-sky-300',
  extra_time: 'border-cyan-400/30 bg-cyan-500/15 text-cyan-300',
  double_points: 'border-amber-400/30 bg-amber-500/15 text-amber-300',
  skip_question: 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300',
  smart_hint: 'border-violet-400/30 bg-violet-500/15 text-violet-300',
};

type FeedbackState =
  | { type: 'success'; message: string }
  | { type: 'error'; title: string; message: string }
  | null;

export function StoreScreen({
  user,
  uiLang,
  claimableMissionsCount = 0,
  onBackHome,
  onOpenMissions,
  onOpenRanking,
  onLaunchQuiz,
  onUserUpdated,
}: StoreScreenProps) {
  const s = APP_STRINGS[uiLang].store;
  const inventory = getUserLifelines(user);
  const totalOwned = Object.values(inventory).reduce((acc, n) => acc + n, 0);

  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const [recentBoughtId, setRecentBoughtId] = useState<LifelineId | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const scheduleClearFeedback = () => {
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setFeedback(null);
      setRecentBoughtId(null);
    }, 3600);
  };

  const handleBuy = (lifelineId: LifelineId, cost: number) => {
    soundEngine.unlock();
    const itemStrings = s.items[lifelineId];
    const result = purchaseLifeline(user.id, lifelineId);

    if (result.error === 'insufficient_points') {
      soundEngine.playStoreError();
      const missing = Math.max(1, cost - user.stats.totalPoints);
      setRecentBoughtId(null);
      setFeedback({
        type: 'error',
        title: s.insufficientTitle,
        message: s.insufficientBody(missing, itemStrings.name),
      });
      scheduleClearFeedback();
      return;
    }

    if (result.user) {
      soundEngine.playStoreBuy();
      void syncLifelinesAndStatsToCloud(result.user);
      onUserUpdated(result.user);
      setRecentBoughtId(lifelineId);
      setFeedback({
        type: 'success',
        message: s.boughtSuccess(itemStrings.name),
      });
      scheduleClearFeedback();
    }
  };

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#0b0f17] text-slate-100">
      {/* Top Bar */}
      <header className="shrink-0 border-b border-white/10 bg-[#0e1420] px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className="flex min-h-[44px] items-center gap-2 rounded-xl border border-white/12 bg-slate-900 px-3.5 text-xs sm:text-sm font-semibold text-slate-200 transition-colors hover:bg-slate-800 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            <span>{s.backHome}</span>
          </button>

          <button
            type="button"
            onClick={onLaunchQuiz}
            className="flex min-h-[44px] items-center gap-2 rounded-xl bg-amber-500 px-4 sm:px-5 text-xs sm:text-sm font-bold text-slate-950 transition-transform active:scale-[0.98] hover:bg-amber-400 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="h-4 w-4 shrink-0 fill-current" />
            <span>{s.launchQuiz}</span>
          </button>
        </div>
      </header>

      {/* Scrollable Store Content */}
      <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-5xl space-y-6">
          {/* Balance & Overview Header Card */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="rounded-2xl border border-white/12 bg-[#0e1420] p-5 sm:p-6"
          >
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-500/15 text-amber-400">
                  <ShoppingBag className="h-6 w-6" />
                </div>
                <div>
                  <h1 className="font-display text-xl sm:text-2xl font-bold text-white text-balance">
                    {s.title}
                  </h1>
                  <p className="mt-1 max-w-xl text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {s.subtitle}
                  </p>
                </div>
              </div>

              {/* Player Wallet & Owned Summary */}
              <div className="flex flex-wrap items-center gap-4 rounded-xl border border-white/10 bg-slate-900/90 px-4 py-3 shrink-0">
                <AvatarBadge
                  name={user.displayName}
                  avatarId={user.avatarId}
                  photoUrl={user.photoUrl}
                  size="sm"
                />
                <div>
                  <div className="text-xs text-slate-400">{s.balanceLabel}</div>
                  <div className="font-mono-tabular flex items-center gap-1.5 text-lg sm:text-xl font-bold text-amber-400">
                    <Coins className="h-4 w-4 shrink-0" />
                    <span>
                      {user.stats.totalPoints.toLocaleString()} {s.costUnit}
                    </span>
                  </div>
                </div>
                <div className="h-8 w-px bg-white/10" aria-hidden="true" />
                <div>
                  <div className="text-xs text-slate-400">{s.totalOwnedLabel}</div>
                  <div className="font-mono-tabular text-lg sm:text-xl font-bold text-white">
                    {totalOwned}
                  </div>
                </div>
              </div>
            </div>

            <p className="mt-4 border-t border-white/8 pt-3.5 text-xs text-slate-400">
              {s.tipBanner}
            </p>
          </motion.section>

          {/* Purchase Validation / Confirmation Feedback Banner */}
          <AnimatePresence mode="wait">
            {feedback && (
              <motion.div
                key={feedback.type + feedback.message}
                role={feedback.type === 'error' ? 'alert' : 'status'}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className={`flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-sm ${
                  feedback.type === 'error'
                    ? 'border-red-400/35 bg-red-500/12 text-red-100'
                    : 'border-emerald-400/35 bg-emerald-500/12 text-emerald-100'
                }`}
              >
                {feedback.type === 'error' ? (
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
                ) : (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                )}
                <div className="min-w-0">
                  {feedback.type === 'error' && (
                    <div className="font-display font-bold text-red-200">
                      {feedback.title}
                    </div>
                  )}
                  <div className="text-xs sm:text-sm leading-relaxed">
                    {feedback.message}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Store Catalog Grid (5 Lifelines) */}
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {STORE_ITEMS.map((item, idx) => {
              const Icon = LIFELINE_ICONS[item.id];
              const iconStyle = LIFELINE_ICON_STYLES[item.id];
              const copy = s.items[item.id];
              const owned = inventory[item.id];
              const balance = user.stats.totalPoints;
              const missing = Math.max(0, item.cost - balance);
              const progressPct = Math.min(100, Math.round((balance / item.cost) * 100));
              const canAfford = balance >= item.cost;
              const justBought = recentBoughtId === item.id;

              return (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18, delay: idx * 0.03 }}
                  className={`flex flex-col justify-between rounded-2xl border p-5 transition-colors ${
                    justBought
                      ? 'border-emerald-400/55 bg-[#101c26]'
                      : 'border-white/12 bg-[#0e1420] hover:border-white/22'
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
                        <div className="text-base font-bold text-amber-400">
                          {item.cost.toLocaleString()} {s.costUnit}
                        </div>
                        <div className="text-xs text-slate-400">
                          {s.ownedCount(owned)}
                        </div>
                      </div>
                    </div>

                    <h2 className="font-display mt-3.5 text-lg font-bold text-white">
                      {copy.name}
                    </h2>
                    <p className="mt-1.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {copy.description}
                    </p>

                    {/* Goal Progress Bar ("Te faltan X pts" / Ready) */}
                    <div className="mt-4">
                      <div className="flex items-center justify-between gap-2 text-xs font-mono-tabular">
                        <span
                          className={
                            canAfford
                              ? 'font-semibold text-emerald-400'
                              : 'font-medium text-amber-300'
                          }
                        >
                          {canAfford ? s.readyToBuy : s.missingPoints(missing)}
                        </span>
                        <span className="text-slate-400">{progressPct}%</span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-800/95">
                        <div
                          className={`h-full transition-all duration-300 ${
                            canAfford ? 'bg-emerald-400' : 'bg-amber-400'
                          }`}
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleBuy(item.id, item.cost)}
                    aria-disabled={!canAfford}
                    className={`mt-5 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold transition-all active:scale-[0.98] whitespace-nowrap cursor-pointer ${
                      canAfford
                        ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                        : 'border border-white/12 bg-slate-900/90 text-slate-400 hover:border-red-400/40 hover:text-red-200'
                    }`}
                  >
                    <Coins className="h-4 w-4 shrink-0" />
                    <span>
                      {canAfford
                        ? `${s.buyCta} · ${item.cost.toLocaleString()} ${s.costUnit}`
                        : `${s.notEnoughCta} (${item.cost.toLocaleString()} ${s.costUnit})`}
                    </span>
                  </button>
                </motion.article>
              );
            })}
          </section>
        </div>
      </main>

      <BottomNavBar
        uiLang={uiLang}
        activeTab="store"
        claimableMissionsCount={claimableMissionsCount}
        canAffordStoreItem={user.stats.totalPoints >= MIN_STORE_ITEM_COST}
        onSelectTab={(tab) => {
          if (tab === 'home') {
            onBackHome();
          } else if (tab === 'missions') {
            (onOpenMissions ?? onBackHome)();
          } else if (tab === 'ranking') {
            (onOpenRanking ?? onBackHome)();
          }
        }}
      />
    </div>
  );
}
