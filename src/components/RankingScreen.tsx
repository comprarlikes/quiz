import { useMemo } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Crown, Medal, Play, Trophy } from 'lucide-react';
import type { LanguageCode } from '../i18n/translations';
import { APP_STRINGS } from '../i18n/appStrings';
import {
  MIN_STORE_ITEM_COST,
  getLeaderboard,
  type LeaderboardEntry,
  type UserProfile,
} from '../storage/userStore';
import { getCountryByCode } from '../data/countries';
import { AvatarBadge } from './AvatarBadge';
import { BottomNavBar } from './BottomNavBar';

interface RankingScreenProps {
  user: UserProfile;
  uiLang: LanguageCode;
  claimableMissionsCount?: number;
  cloudLeaderboard?: Omit<LeaderboardEntry, 'rank'>[];
  onBackHome: () => void;
  onOpenMissions?: () => void;
  onOpenStore?: () => void;
  onLaunchQuiz: () => void;
}

export function RankingScreen({
  user,
  uiLang,
  claimableMissionsCount = 0,
  cloudLeaderboard = [],
  onBackHome,
  onOpenMissions,
  onOpenStore,
  onLaunchQuiz,
}: RankingScreenProps) {
  const s = APP_STRINGS[uiLang].ranking;

  const entries = useMemo(
    () => getLeaderboard(user.id, cloudLeaderboard),
    [
      user.id,
      user.displayName,
      user.avatarId,
      user.photoUrl,
      user.countryCode,
      user.stats.totalPoints,
      cloudLeaderboard,
    ]
  );
  const currentEntry = entries.find((e) => e.isCurrentUser);

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#0b0f17] text-slate-100">
      {/* Top Bar */}
      <header className="shrink-0 border-b border-white/10 bg-[#0e1420] px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className="flex min-h-[44px] items-center gap-2 rounded-xl border border-white/12 bg-slate-900 px-3.5 text-xs sm:text-sm font-semibold text-slate-200 transition-colors hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            <span>{s.backHome}</span>
          </button>

          <button
            type="button"
            onClick={onLaunchQuiz}
            className="flex min-h-[44px] items-center gap-2 rounded-xl bg-amber-500 px-4 text-xs sm:text-sm font-bold text-slate-950 transition-colors hover:bg-amber-400 cursor-pointer"
          >
            <Play className="h-4 w-4 shrink-0 fill-current" />
            <span>{s.launchQuiz}</span>
          </button>
        </div>
      </header>

      {/* Scrollable Ranking List */}
      <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-4xl space-y-5">
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/12 bg-[#0e1420] p-5 sm:p-6"
          >
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-white">
                {s.title}
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-300">{s.subtitle}</p>
            </div>

            {currentEntry && (
              <div className="flex items-center gap-2.5 rounded-xl border border-amber-400/35 bg-amber-500/10 px-4 py-2.5">
                <Trophy className="h-4 w-4 shrink-0 text-amber-400" />
                <span className="font-mono-tabular text-xs sm:text-sm font-semibold text-amber-200">
                  {s.yourPosition(currentEntry.rank, currentEntry.totalPoints)}
                </span>
              </div>
            )}
          </motion.section>

          <section className="overflow-hidden rounded-2xl border border-white/12 bg-[#0e1420]">
            {/* Table Column Header */}
            <div className="grid grid-cols-12 items-center gap-2 border-b border-white/10 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-400 sm:px-6">
              <div className="col-span-2 sm:col-span-1">{s.colRank}</div>
              <div className="col-span-6 sm:col-span-5">{s.colPlayer}</div>
              <div className="hidden sm:block sm:col-span-2 text-right">{s.colGames}</div>
              <div className="hidden sm:block sm:col-span-2 text-right">{s.colCorrect}</div>
              <div className="col-span-4 sm:col-span-2 text-right">{s.colPoints}</div>
            </div>

            <div className="divide-y divide-white/8">
              {entries.map((entry) => {
                const isTop1 = entry.rank === 1;
                const isTop3 = entry.rank <= 3;

                return (
                  <div
                    key={entry.id}
                    className={`grid grid-cols-12 items-center gap-2 px-4 py-3.5 sm:px-6 transition-colors ${
                      entry.isCurrentUser
                        ? 'bg-amber-500/12'
                        : 'hover:bg-slate-900/60'
                    }`}
                  >
                    <div className="col-span-2 sm:col-span-1 flex items-center gap-1.5 font-mono-tabular text-sm font-bold">
                      {isTop1 ? (
                        <Crown className="h-4 w-4 shrink-0 text-amber-400" />
                      ) : isTop3 ? (
                        <Medal className="h-4 w-4 shrink-0 text-sky-300" />
                      ) : null}
                      <span
                        className={
                          entry.isCurrentUser
                            ? 'text-amber-300'
                            : isTop1
                              ? 'text-amber-400'
                              : 'text-slate-300'
                        }
                      >
                        #{entry.rank}
                      </span>
                    </div>

                    <div className="col-span-6 sm:col-span-5 flex min-w-0 items-center gap-3">
                      <AvatarBadge
                        name={entry.displayName}
                        avatarId={entry.avatarId}
                        photoUrl={entry.photoUrl}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span aria-hidden="true" className="text-sm shrink-0">
                            {getCountryByCode(entry.countryCode).flag}
                          </span>
                          <span className="truncate text-sm font-semibold text-white">
                            {entry.displayName}
                          </span>
                          {entry.isCurrentUser && (
                            <span className="text-xs font-bold text-amber-400 shrink-0">
                              ({s.youBadge})
                            </span>
                          )}
                        </div>
                        <div className="sm:hidden text-xs text-slate-400 font-mono-tabular">
                          {entry.gamesPlayed} {s.colGames.toLowerCase()} · {entry.correctAnswers}{' '}
                          {s.colCorrect.toLowerCase()}
                        </div>
                      </div>
                    </div>

                    <div className="hidden sm:block sm:col-span-2 text-right font-mono-tabular text-sm text-slate-300">
                      {entry.gamesPlayed}
                    </div>

                    <div className="hidden sm:block sm:col-span-2 text-right font-mono-tabular text-sm text-emerald-400">
                      {entry.correctAnswers}
                    </div>

                    <div className="col-span-4 sm:col-span-2 text-right font-mono-tabular text-sm sm:text-base font-bold text-amber-400">
                      {entry.totalPoints}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </main>

      <BottomNavBar
        uiLang={uiLang}
        activeTab="ranking"
        claimableMissionsCount={claimableMissionsCount}
        canAffordStoreItem={user.stats.totalPoints >= MIN_STORE_ITEM_COST}
        onSelectTab={(tab) => {
          if (tab === 'home') {
            onBackHome();
          } else if (tab === 'missions') {
            (onOpenMissions ?? onBackHome)();
          } else if (tab === 'store') {
            (onOpenStore ?? onBackHome)();
          }
        }}
      />
    </div>
  );
}
