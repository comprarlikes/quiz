import { useMemo, useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Flame,
  Gamepad2,
  Image as ImageIcon,
  Layers,
  LogOut,
  Save,
  Target,
  Trash2,
  Trophy,
} from 'lucide-react';
import {
  LANGUAGES,
  TRANSLATIONS,
  type CoreTopicId,
  type LanguageCode,
} from '../i18n/translations';
import { APP_STRINGS } from '../i18n/appStrings';
import {
  COUNTRIES,
  getCountryByCode,
  getDefaultCountryForLanguage,
} from '../data/countries';
import {
  getPlayerLevelInfo,
  updateUserProfile,
  type AvatarId,
  type UserProfile,
} from '../storage/userStore';
import { syncProfileAndOnboardingToCloud } from '../services/firestoreSyncService';
import { AVATAR_IDS, AvatarBadge } from './AvatarBadge';

interface ProfileScreenProps {
  user: UserProfile;
  uiLang: LanguageCode;
  onBackHome: () => void;
  onUserUpdated: (updated: UserProfile) => void;
  onSignOut: () => void;
  onDeleteAccount: () => void;
}

export function ProfileScreen({
  user,
  uiLang,
  onBackHome,
  onUserUpdated,
  onSignOut,
  onDeleteAccount,
}: ProfileScreenProps) {
  const s = APP_STRINGS[uiLang].profile;
  const homeStrings = APP_STRINGS[uiLang].home;
  const topicLabels = TRANSLATIONS[uiLang].topics;

  const [displayName, setDisplayName] = useState(user.displayName);
  const [avatarId, setAvatarId] = useState<AvatarId>(user.avatarId);
  const [useGooglePhoto, setUseGooglePhoto] = useState<boolean>(
    Boolean(user.photoUrl)
  );
  const [preferredLanguage, setPreferredLanguage] = useState<LanguageCode>(
    user.preferredLanguage
  );
  const [countryCode, setCountryCode] = useState<string>(
    user.countryCode ?? getDefaultCountryForLanguage(user.preferredLanguage)
  );
  const [savedNotice, setSavedNotice] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const hasGooglePhoto = Boolean(user.googlePhotoUrl);
  const effectivePhotoUrl =
    useGooglePhoto && hasGooglePhoto ? user.googlePhotoUrl : null;
  const activeCountry = getCountryByCode(countryCode);
  const levelInfo = useMemo(() => getPlayerLevelInfo(user), [user]);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const updated = updateUserProfile(user.id, {
      displayName,
      avatarId,
      photoUrl: effectivePhotoUrl,
      preferredLanguage,
      countryCode,
    });
    if (updated) {
      void syncProfileAndOnboardingToCloud(updated);
      onUserUpdated(updated);
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2400);
    }
  };

  const accuracyPct = useMemo(() => {
    if (!user.stats.questionsAnswered) return 0;
    return Math.round((user.stats.correctAnswers / user.stats.questionsAnswered) * 100);
  }, [user.stats.correctAnswers, user.stats.questionsAnswered]);

  const sortedTopics = useMemo(() => {
    const entries = Object.entries(user.stats.topicPlays ?? {}) as [
      CoreTopicId | 'random',
      number,
    ][];
    return entries
      .filter(([, count]) => typeof count === 'number' && count > 0)
      .sort((a, b) => b[1] - a[1]);
  }, [user.stats.topicPlays]);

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
            onClick={onSignOut}
            className="flex min-h-[44px] items-center gap-2 rounded-xl border border-red-400/25 bg-red-500/10 px-3.5 text-xs sm:text-sm font-semibold text-red-200 transition-colors hover:bg-red-500/20 cursor-pointer"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>{s.signOut}</span>
          </button>
        </div>
      </header>

      {/* Scrollable Content */}
      <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-4xl space-y-6">
          {/* Identity Banner */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="flex flex-wrap items-center gap-4 rounded-2xl border border-white/12 bg-[#0e1420] p-5 sm:p-6"
          >
            <AvatarBadge
              name={displayName || user.displayName}
              avatarId={avatarId}
              photoUrl={effectivePhotoUrl}
              size="lg"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span aria-hidden="true" className="text-xl">
                  {activeCountry.flag}
                </span>
                <h1 className="font-display text-xl sm:text-2xl font-bold text-white">
                  {s.title}
                </h1>
                <span className="font-mono-tabular rounded-md border border-sky-400/35 bg-sky-500/12 px-2 py-0.5 text-xs font-bold text-sky-300">
                  {homeStrings.levelLabel(levelInfo.level)}
                </span>
              </div>
              <p className="mt-1 text-xs sm:text-sm text-slate-300">{s.subtitle}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span className="truncate">{user.email}</span>
                <span aria-hidden="true">·</span>
                <span>{activeCountry.names[uiLang]}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular font-semibold text-amber-400">
                  {user.stats.totalPoints.toLocaleString()} pts
                </span>
              </div>
            </div>
          </motion.section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Edit Profile Form */}
            <motion.section
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: 0.05 }}
              className="lg:col-span-6 rounded-2xl border border-white/12 bg-[#0e1420] p-5 sm:p-6"
            >
              <h2 className="font-display text-lg font-bold text-white">
                {s.editSectionTitle}
              </h2>

              <form onSubmit={handleSave} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    {s.displayNameLabel}
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={32}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="mt-1.5 w-full min-h-[44px] rounded-xl border border-white/12 bg-slate-900 px-3.5 text-sm text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-300">
                      {s.avatarStyleLabel}
                    </span>
                    {hasGooglePhoto && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setUseGooglePhoto(true)}
                          className={`flex min-h-[32px] items-center gap-1 rounded-lg border px-2 text-xs font-semibold transition-colors cursor-pointer ${
                            useGooglePhoto
                              ? 'border-sky-400 bg-sky-500/20 text-sky-100'
                              : 'border-white/10 bg-slate-900 text-slate-300 hover:text-white'
                          }`}
                        >
                          <ImageIcon className="h-3.5 w-3.5" />
                          <span>{s.useGooglePhotoLabel}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setUseGooglePhoto(false)}
                          className={`flex min-h-[32px] items-center gap-1 rounded-lg border px-2 text-xs font-semibold transition-colors cursor-pointer ${
                            !useGooglePhoto
                              ? 'border-amber-400 bg-amber-500/20 text-amber-100'
                              : 'border-white/10 bg-slate-900 text-slate-300 hover:text-white'
                          }`}
                        >
                          <Layers className="h-3.5 w-3.5" />
                          <span>{s.choose3DAvatarLabel}</span>
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="mt-2 grid grid-cols-4 gap-2">
                    {AVATAR_IDS.map((id) => {
                      const active = !useGooglePhoto && avatarId === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => {
                            setAvatarId(id);
                            setUseGooglePhoto(false);
                          }}
                          className={`relative flex min-h-[52px] items-center justify-center rounded-xl border transition-all cursor-pointer ${
                            active
                              ? 'border-amber-400 bg-amber-500/15'
                              : 'border-white/10 bg-slate-900 hover:border-white/25'
                          }`}
                        >
                          <AvatarBadge
                            name={displayName || user.displayName}
                            avatarId={id}
                            size="sm"
                          />
                          {active && (
                            <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-amber-400 text-slate-950">
                              <Check className="h-3 w-3" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    {s.preferredLangLabel}
                  </label>
                  <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {LANGUAGES.map((lang) => {
                      const active = preferredLanguage === lang.code;
                      return (
                        <button
                          key={lang.code}
                          type="button"
                          onClick={() => setPreferredLanguage(lang.code)}
                          className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'border-amber-400 bg-amber-500/20 text-white'
                              : 'border-white/10 bg-slate-900 text-slate-300 hover:text-white'
                          }`}
                        >
                          <span aria-hidden="true">{lang.flag}</span>
                          <span>{lang.nativeName}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-medium text-slate-300">
                    {s.countryLabel}
                  </span>
                  <div className="mt-2 grid max-h-36 grid-cols-2 sm:grid-cols-3 gap-1.5 overflow-y-auto rounded-xl border border-white/10 bg-slate-950/60 p-2">
                    {COUNTRIES.map((country) => {
                      const active = countryCode === country.code;
                      return (
                        <button
                          key={country.code}
                          type="button"
                          onClick={() => setCountryCode(country.code)}
                          className={`flex min-h-[38px] items-center gap-1.5 rounded-lg border px-2 text-left text-xs transition-colors cursor-pointer ${
                            active
                              ? 'border-amber-400 bg-amber-500/20 text-white font-semibold'
                              : 'border-white/8 bg-slate-900 text-slate-300 hover:border-white/25 hover:text-white'
                          }`}
                        >
                          <span aria-hidden="true" className="shrink-0">
                            {country.flag}
                          </span>
                          <span className="truncate">{country.names[uiLang]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="submit"
                    className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 text-sm font-bold text-slate-950 transition-colors hover:bg-amber-400 cursor-pointer"
                  >
                    <Save className="h-4 w-4 shrink-0" />
                    <span>{s.saveButton}</span>
                  </button>

                  {savedNotice && (
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                      <Check className="h-4 w-4" />
                      <span>{s.savedConfirmation}</span>
                    </span>
                  )}
                </div>
              </form>
            </motion.section>

            {/* Statistics, Favorite Topics & Account Deletion */}
            <motion.section
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: 0.1 }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="rounded-2xl border border-white/12 bg-[#0e1420] p-5 sm:p-6">
                <h2 className="font-display text-lg font-bold text-white">
                  {s.statsSectionTitle}
                </h2>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-white/10 bg-slate-900/90 p-3.5">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <Trophy className="h-4 w-4 text-amber-400" />
                      <span>{s.totalPoints}</span>
                    </div>
                    <div className="font-mono-tabular mt-1.5 text-2xl font-bold text-amber-400">
                      {user.stats.totalPoints.toLocaleString()}
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-slate-900/90 p-3.5">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <Gamepad2 className="h-4 w-4 text-sky-400" />
                      <span>{s.gamesPlayed}</span>
                    </div>
                    <div className="font-mono-tabular mt-1.5 text-2xl font-bold text-white">
                      {user.stats.gamesPlayed}
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-slate-900/90 p-3.5">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <Target className="h-4 w-4 text-emerald-400" />
                      <span>{s.correctAnswers}</span>
                    </div>
                    <div className="font-mono-tabular mt-1.5 text-2xl font-bold text-emerald-400">
                      {user.stats.correctAnswers}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-400">
                      {s.accuracyRate}: {accuracyPct}%
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-slate-900/90 p-3.5">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <Flame className="h-4 w-4 text-orange-400" />
                      <span>{s.bestStreak}</span>
                    </div>
                    <div className="font-mono-tabular mt-1.5 text-2xl font-bold text-white">
                      {user.stats.bestStreak}
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-white/12 bg-[#0e1420] p-5 sm:p-6">
                <h2 className="font-display text-lg font-bold text-white">
                  {s.favoriteTopics}
                </h2>
                {sortedTopics.length === 0 ? (
                  <p className="mt-2.5 text-xs sm:text-sm text-slate-400">
                    {s.noTopicsYet}
                  </p>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {sortedTopics.slice(0, 5).map(([topicId, count]) => (
                      <li
                        key={topicId}
                        className="flex items-center justify-between rounded-xl border border-white/8 bg-slate-900/80 px-3.5 py-2.5 text-sm"
                      >
                        <span className="font-medium text-white">
                          {topicLabels[topicId] ?? topicId}
                        </span>
                        <span className="font-mono-tabular text-xs font-semibold text-amber-400">
                          {s.playsCount(count)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Google Play Compliant Account Management & Permanent Deletion */}
              <div className="rounded-2xl border border-red-400/25 bg-[#151118] p-5 sm:p-6">
                <h2 className="font-display text-base font-bold text-red-200">
                  {s.dangerZoneTitle}
                </h2>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {s.dangerZoneDesc}
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/14 bg-slate-900 px-4 text-xs sm:text-sm font-semibold text-slate-200 transition-colors hover:bg-slate-800 hover:text-white cursor-pointer"
                  >
                    <LogOut className="h-4 w-4 shrink-0" />
                    <span>{s.signOut}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowDeleteModal(true)}
                    className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-red-400/35 bg-red-500/15 px-4 text-xs sm:text-sm font-bold text-red-200 transition-colors hover:bg-red-500/25 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4 shrink-0" />
                    <span>{s.deleteAccountCta}</span>
                  </button>
                </div>
              </div>
            </motion.section>
          </div>
        </div>
      </main>

      {/* In-App Confirmation Modal for Permanent Account Deletion */}
      {showDeleteModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-account-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-red-400/30 bg-[#0e1420] p-5 sm:p-6 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-red-400/30 bg-red-500/15 text-red-400">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h2
                  id="delete-account-title"
                  className="font-display text-lg font-bold text-white"
                >
                  {s.deleteModalTitle}
                </h2>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {s.deleteModalBody}
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="flex min-h-[44px] items-center justify-center rounded-xl border border-white/12 bg-slate-900 px-4 text-xs sm:text-sm font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer"
              >
                {s.deleteCancelCta}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowDeleteModal(false);
                  onDeleteAccount();
                }}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-red-500 px-4 text-xs sm:text-sm font-bold text-white hover:bg-red-400 cursor-pointer"
              >
                <Trash2 className="h-4 w-4 shrink-0" />
                <span>{s.deleteConfirmCta}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
