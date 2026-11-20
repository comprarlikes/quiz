import { useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Image as ImageIcon,
  Layers,
  Mail,
  Sparkles,
} from 'lucide-react';
import { LANGUAGES, type LanguageCode } from '../i18n/translations';
import { APP_STRINGS } from '../i18n/appStrings';
import {
  COUNTRIES,
  getCountryByCode,
  getDefaultCountryForLanguage,
} from '../data/countries';
import {
  completeUserOnboarding,
  type AvatarId,
  type UserProfile,
} from '../storage/userStore';
import { syncProfileAndOnboardingToCloud } from '../services/firestoreSyncService';
import { AVATAR_IDS, AvatarBadge } from './AvatarBadge';

interface OnboardingScreenProps {
  user: UserProfile;
  uiLang: LanguageCode;
  onChangeUiLang: (lang: LanguageCode) => void;
  onCompleted: (updated: UserProfile) => void;
}

export function OnboardingScreen({
  user,
  uiLang,
  onChangeUiLang,
  onCompleted,
}: OnboardingScreenProps) {
  const s = APP_STRINGS[uiLang].onboarding;

  const [displayName, setDisplayName] = useState(user.displayName);
  const [avatarId, setAvatarId] = useState<AvatarId>(user.avatarId);
  const [useGooglePhoto, setUseGooglePhoto] = useState<boolean>(
    Boolean(user.photoUrl ?? user.googlePhotoUrl)
  );
  const [preferredLanguage, setPreferredLanguage] = useState<LanguageCode>(
    user.preferredLanguage ?? uiLang
  );
  const [countryCode, setCountryCode] = useState<string>(
    user.countryCode ?? getDefaultCountryForLanguage(user.preferredLanguage ?? uiLang)
  );
  const [countryTouched, setCountryTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const hasGooglePhoto = Boolean(user.googlePhotoUrl);
  const effectivePhotoUrl =
    useGooglePhoto && hasGooglePhoto ? user.googlePhotoUrl : null;
  const activeCountry = getCountryByCode(countryCode);

  const handleSelectLanguage = (code: LanguageCode) => {
    setPreferredLanguage(code);
    onChangeUiLang(code);
    if (!countryTouched) {
      setCountryCode(getDefaultCountryForLanguage(code));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setErrorMsg(null);
    if (displayName.trim().length < 2) {
      setErrorMsg(s.errDisplayName);
      return;
    }

    const completed = completeUserOnboarding(user.id, {
      displayName: displayName.trim(),
      avatarId,
      photoUrl: effectivePhotoUrl,
      preferredLanguage,
      countryCode,
    });
    if (completed) {
      setSaving(true);
      try {
        await syncProfileAndOnboardingToCloud(completed);
      } finally {
        setSaving(false);
      }
      onCompleted(completed);
    }
  };

  return (
    <div className="relative flex h-full w-full flex-col overflow-y-auto bg-[#0b0f17] text-slate-100">
      <div
        className="pointer-events-none fixed inset-x-0 top-0 h-80 opacity-45"
        style={{
          background:
            'radial-gradient(ellipse 65% 55% at 50% 0%, rgba(56, 189, 248, 0.16), rgba(245, 158, 11, 0.1) 50%, transparent 75%)',
        }}
        aria-hidden="true"
      />

      <main className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-4 py-6 sm:py-10">
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className="rounded-3xl border border-white/12 bg-[#0e1420] p-5 sm:p-7 shadow-2xl"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/35 bg-sky-500/12 px-2.5 py-1 text-xs font-bold text-sky-200">
              <Sparkles className="h-3.5 w-3.5 text-sky-300" />
              <span>{s.badge}</span>
            </span>
          </div>

          <h1 className="font-display mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-white">
            {s.title}
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
            {s.subtitle}
          </p>

          {/* Live Player Card Preview */}
          <div className="mt-5 flex items-center gap-4 rounded-2xl border border-white/10 bg-slate-900/90 p-4">
            <AvatarBadge
              name={displayName || user.displayName}
              avatarId={avatarId}
              photoUrl={effectivePhotoUrl}
              size="xl"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span aria-hidden="true" className="text-lg">
                  {activeCountry.flag}
                </span>
                <span className="truncate font-display text-lg font-bold text-white">
                  {displayName.trim() || user.displayName}
                </span>
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                <Mail className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                <span className="truncate">{user.email}</span>
              </div>
              <div className="mt-2 font-mono-tabular text-[11px] font-semibold text-amber-300">
                {activeCountry.names[preferredLanguage]} · {preferredLanguage.toUpperCase()}
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-5">
            {/* Nickname */}
            <div>
              <label className="block text-xs font-semibold text-slate-300">
                {s.displayNameLabel}
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={32}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder={s.displayNamePlaceholder}
                className="mt-1.5 w-full min-h-[46px] rounded-xl border border-white/14 bg-slate-900 px-3.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
              />
            </div>

            {/* Avatar Photo or Stylized 3D Avatar Gallery */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-300">
                  {s.avatarSectionLabel}
                </span>
                {hasGooglePhoto && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setUseGooglePhoto(true)}
                      className={`flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                        useGooglePhoto
                          ? 'border-sky-400 bg-sky-500/20 text-sky-100'
                          : 'border-white/10 bg-slate-900 text-slate-300 hover:text-white'
                      }`}
                    >
                      <ImageIcon className="h-3.5 w-3.5" />
                      <span>{s.useGooglePhoto}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setUseGooglePhoto(false)}
                      className={`flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                        !useGooglePhoto
                          ? 'border-amber-400 bg-amber-500/20 text-amber-100'
                          : 'border-white/10 bg-slate-900 text-slate-300 hover:text-white'
                      }`}
                    >
                      <Layers className="h-3.5 w-3.5" />
                      <span>{s.choose3DAvatar}</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="mt-2.5 grid grid-cols-4 gap-2.5">
                {AVATAR_IDS.map((id) => {
                  const selected = !useGooglePhoto && avatarId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setAvatarId(id);
                        setUseGooglePhoto(false);
                      }}
                      className={`relative flex min-h-[56px] items-center justify-center rounded-xl border transition-all cursor-pointer ${
                        selected
                          ? 'border-amber-400 bg-amber-500/15'
                          : 'border-white/10 bg-slate-900/85 hover:border-white/25'
                      }`}
                    >
                      <AvatarBadge
                        name={displayName || user.displayName}
                        avatarId={id}
                        size="sm"
                      />
                      {selected && (
                        <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-amber-400 text-slate-950">
                          <Check className="h-3 w-3" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Preferred Language */}
            <div>
              <span className="block text-xs font-semibold text-slate-300">
                {s.languageLabel}
              </span>
              <div className="mt-2 grid grid-cols-2 sm:grid-cols-5 gap-2">
                {LANGUAGES.map((lang) => {
                  const active = preferredLanguage === lang.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => handleSelectLanguage(lang.code)}
                      className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-2 text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'border-amber-400 bg-amber-500/20 text-white'
                          : 'border-white/10 bg-slate-900 text-slate-300 hover:text-white'
                      }`}
                    >
                      <span aria-hidden="true">{lang.flag}</span>
                      <span className="truncate">{lang.nativeName}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Country / Flag Picker */}
            <div>
              <span className="block text-xs font-semibold text-slate-300">
                {s.countryLabel}
              </span>
              <div className="mt-2 grid max-h-44 grid-cols-2 sm:grid-cols-3 gap-2 overflow-y-auto rounded-2xl border border-white/10 bg-slate-950/60 p-2">
                {COUNTRIES.map((country) => {
                  const active = countryCode === country.code;
                  return (
                    <button
                      key={country.code}
                      type="button"
                      onClick={() => {
                        setCountryCode(country.code);
                        setCountryTouched(true);
                      }}
                      className={`flex min-h-[42px] items-center gap-2 rounded-xl border px-2.5 text-left text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-amber-400 bg-amber-500/18 text-white font-semibold'
                          : 'border-white/8 bg-slate-900/90 text-slate-300 hover:border-white/25 hover:text-white'
                      }`}
                    >
                      <span aria-hidden="true" className="text-base shrink-0">
                        {country.flag}
                      </span>
                      <span className="truncate">
                        {country.names[preferredLanguage]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Starting State Summary */}
            <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-4 py-3 text-xs">
              <div className="font-bold text-emerald-300">
                {s.initialSummaryTitle}
              </div>
              <div className="mt-0.5 text-emerald-100/90">
                {s.initialSummaryItems}
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-400/40 bg-red-500/15 p-3 text-xs text-red-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-amber-400 to-amber-500 px-5 text-sm sm:text-base font-extrabold text-slate-950 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_10px_24px_-8px_rgba(245,158,11,0.55)] transition-transform active:scale-[0.98] hover:from-amber-300 hover:to-amber-400 disabled:opacity-70 cursor-pointer"
            >
              <span>{s.saveAndEnterCta}</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>
          </form>
        </motion.section>
      </main>
    </div>
  );
}
