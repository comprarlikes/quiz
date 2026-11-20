import { useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Loader2,
  LogIn,
  ShieldCheck,
  Sparkles,
  UserPlus,
  X,
} from 'lucide-react';
import { LANGUAGES, type LanguageCode } from '../i18n/translations';
import { APP_STRINGS } from '../i18n/appStrings';
import { isRealFirebaseAuthConfigured } from '../config/authConfig';
import { syncLoadOrCreateCloudGoogleUser } from '../services/firestoreSyncService';
import { signInWithFirebaseGoogle } from '../services/googleAuthService';
import {
  GOOGLE_PRESET_PROFILES,
  generateRandomGoogleProfile,
  loginOrCreateGoogleAccount,
  loginUser,
  registerUser,
  saveCloudUserToLocalCache,
  type AvatarId,
  type GooglePresetProfile,
  type UserProfile,
} from '../storage/userStore';
import { AVATAR_IDS, AvatarBadge } from './AvatarBadge';

interface AuthScreenProps {
  uiLang: LanguageCode;
  onChangeUiLang: (lang: LanguageCode) => void;
  onAuthenticated: (user: UserProfile) => void;
}

export function AuthScreen({
  uiLang,
  onChangeUiLang,
  onAuthenticated,
}: AuthScreenProps) {
  const s = APP_STRINGS[uiLang].auth;
  const realGoogleConfigured = isRealFirebaseAuthConfigured();

  const [mode, setMode] = useState<'register' | 'login'>('register');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [emailOrUsername, setEmailOrUsername] = useState('');
  const [password, setPassword] = useState('');
  const [avatarId, setAvatarId] = useState<AvatarId>('amber');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [customGoogleName, setCustomGoogleName] = useState('');
  const [customGoogleEmail, setCustomGoogleEmail] = useState('');
  const [customGoogleError, setCustomGoogleError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (mode === 'register') {
      const res = registerUser({
        username,
        email,
        password,
        avatarId,
        preferredLanguage: uiLang,
      });
      if (res.error === 'validation') {
        setErrorMsg(s.errValidation);
        return;
      }
      if (res.error === 'exists') {
        setErrorMsg(s.errExists);
        return;
      }
      if (res.user) {
        onAuthenticated(res.user);
      }
    } else {
      const res = loginUser({ emailOrUsername, password });
      if (res.error === 'validation' || res.error === 'credentials') {
        setErrorMsg(s.errCredentials);
        return;
      }
      if (res.user) {
        onAuthenticated(res.user);
      }
    }
  };

  const handleGoogleButtonClick = async () => {
    setErrorMsg(null);
    if (!realGoogleConfigured) {
      setCustomGoogleError(null);
      setShowGoogleModal(true);
      return;
    }

    setGoogleLoading(true);
    try {
      const outcome = await signInWithFirebaseGoogle();

      if (outcome.status === 'success') {
        const { user } = await syncLoadOrCreateCloudGoogleUser(outcome.user, uiLang);
        saveCloudUserToLocalCache(user);
        setGoogleLoading(false);
        onAuthenticated(user);
        return;
      }

      setGoogleLoading(false);
      if (outcome.status === 'preview_fallback') {
        setCustomGoogleError(null);
        setShowGoogleModal(true);
        return;
      }

      if (outcome.status === 'error') {
        setErrorMsg(s.googleFirebaseErr);
      }
    } catch {
      setGoogleLoading(false);
      setErrorMsg(s.googleFirebaseErr);
    }
  };

  const handlePickGoogle = (profile: GooglePresetProfile) => {
    const { user } = loginOrCreateGoogleAccount(
      {
        uid: profile.id,
        displayName: profile.displayName,
        email: profile.email,
        avatarId: profile.avatarId,
        photoUrl: profile.photoUrl ?? null,
      },
      uiLang
    );
    setShowGoogleModal(false);
    onAuthenticated(user);
  };

  const handleCustomGoogleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setCustomGoogleError(null);
    const cleanName = customGoogleName.trim();
    const cleanEmail = customGoogleEmail.trim().toLowerCase();
    if (cleanName.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setCustomGoogleError(s.googleCustomErr);
      return;
    }

    const { user } = loginOrCreateGoogleAccount(
      {
        displayName: cleanName,
        email: cleanEmail,
      },
      uiLang
    );
    setShowGoogleModal(false);
    onAuthenticated(user);
  };

  const handleGenerateGoogle = () => {
    const profile = generateRandomGoogleProfile();
    const { user } = loginOrCreateGoogleAccount(
      {
        uid: profile.id,
        displayName: profile.displayName,
        email: profile.email,
        avatarId: profile.avatarId,
      },
      uiLang
    );
    setShowGoogleModal(false);
    onAuthenticated(user);
  };

  return (
    <div className="relative flex h-full w-full flex-col overflow-y-auto bg-[#0b0f17] text-slate-100">
      {/* Subtle Architectural Studio Lighting Accent */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 h-80 opacity-40"
        style={{
          background:
            'radial-gradient(ellipse 65% 55% at 50% 0%, rgba(245, 158, 11, 0.18), transparent 70%)',
        }}
        aria-hidden="true"
      />

      {/* Top Language Selector Bar */}
      <header className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 pt-4 sm:px-6 sm:pt-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-500/15 text-amber-400 font-display font-bold">
            P3
          </div>
          <span className="font-display text-base sm:text-lg font-bold tracking-tight text-white">
            Prisma Quiz 3D
          </span>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#111827] p-1">
          {LANGUAGES.map((l) => {
            const active = l.code === uiLang;
            return (
              <button
                key={l.code}
                type="button"
                onClick={() => onChangeUiLang(l.code)}
                className={`min-h-[34px] rounded-lg px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <span aria-hidden="true" className="mr-1">
                  {l.flag}
                </span>
                {l.shortLabel}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Centered Auth Card */}
      <main className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-8">
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className="rounded-2xl border border-white/12 bg-[#0e1420] p-5 sm:p-7 shadow-2xl"
        >
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Prisma Quiz 3D
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
            {s.subtitle}
          </p>

          {/* Primary Google Sign-In CTA */}
          <button
            type="button"
            disabled={googleLoading}
            onClick={handleGoogleButtonClick}
            className="mt-5 flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl border border-white/18 bg-white px-4 py-3 text-sm font-bold text-slate-900 shadow-lg transition-transform active:scale-[0.98] hover:bg-slate-100 disabled:opacity-70 cursor-pointer"
          >
            {googleLoading ? (
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-slate-700" />
            ) : (
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5c-.3 1.5-1.1 2.7-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.2 0 6-1.1 8-3l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1C3.3 21.3 7.3 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.3 14.2c-.2-.7-.4-1.5-.4-2.2s.2-1.5.4-2.2V6.7H1.3C.5 8.3 0 10.1 0 12s.5 3.7 1.3 5.3l4-3.1z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.8c1.8 0 3.4.6 4.6 1.8l3.5-3.5C18 1.2 15.2 0 12 0 7.3 0 3.3 2.7 1.3 6.7l4 3.1c.9-2.9 3.6-5 6.7-5z"
                />
              </svg>
            )}
            <span>{googleLoading ? s.googleFirebaseLoading : s.googleCta}</span>
          </button>

          {/* Divider */}
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-xs text-slate-400">{s.orDivider}</span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-slate-900/90 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMsg(null);
              }}
              className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                mode === 'register'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <UserPlus className="h-4 w-4 shrink-0" />
              <span>{s.tabRegister}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg(null);
              }}
              className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <LogIn className="h-4 w-4 shrink-0" />
              <span>{s.tabLogin}</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            {mode === 'register' ? (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    {s.usernameLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={s.usernamePlaceholder}
                    className="mt-1.5 w-full min-h-[44px] rounded-xl border border-white/12 bg-slate-900/90 px-3.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    {s.emailLabel}
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={s.emailPlaceholder}
                    className="mt-1.5 w-full min-h-[44px] rounded-xl border border-white/12 bg-slate-900/90 px-3.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </>
            ) : (
              <div>
                <label className="block text-xs font-medium text-slate-300">
                  {s.emailOrUserLabel}
                </label>
                <input
                  type="text"
                  required
                  value={emailOrUsername}
                  onChange={(e) => setEmailOrUsername(e.target.value)}
                  placeholder={s.emailOrUserPlaceholder}
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-white/12 bg-slate-900/90 px-3.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-300">
                {s.passwordLabel}
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={s.passwordPlaceholder}
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-white/12 bg-slate-900/90 px-3.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
              />
            </div>

            {mode === 'register' && (
              <div>
                <span className="block text-xs font-medium text-slate-300">
                  {s.avatarLabel}
                </span>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {AVATAR_IDS.map((id) => {
                    const selected = avatarId === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setAvatarId(id)}
                        className={`relative flex min-h-[52px] items-center justify-center rounded-xl border transition-all cursor-pointer ${
                          selected
                            ? 'border-amber-400 bg-amber-500/15'
                            : 'border-white/10 bg-slate-900/80 hover:border-white/25'
                        }`}
                      >
                        <AvatarBadge name={username || 'PQ'} avatarId={id} size="sm" />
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
            )}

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
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-bold text-slate-950 transition-transform active:scale-[0.98] hover:bg-amber-400 cursor-pointer"
            >
              <span>{mode === 'register' ? s.createAccountCta : s.loginCta}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </motion.section>
      </main>

      {/* Realistic Google Account Picker & Custom Google Entry Modal (Fallback / Preview Mode) */}
      {showGoogleModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="google-modal-title"
        >
          <div className="my-auto w-full max-w-md rounded-2xl border border-white/15 bg-[#0e1420] p-5 sm:p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-md border border-sky-400/30 bg-sky-500/12 px-2 py-0.5 text-[11px] font-semibold text-sky-200">
                  <ShieldCheck className="h-3.5 w-3.5 text-sky-300" />
                  <span>
                    {realGoogleConfigured
                      ? s.googleModeFirebaseBadge
                      : s.googleModePreviewBadge}
                  </span>
                </div>
                <h2
                  id="google-modal-title"
                  className="font-display mt-2 text-lg font-bold text-white"
                >
                  {s.googleModalTitle}
                </h2>
                <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                  {s.googleModalHint}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGoogleModal(false)}
                aria-label={s.cancel}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-slate-900 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {s.googlePresetSectionLabel}
              </div>
              <div className="mt-2 space-y-2">
                {GOOGLE_PRESET_PROFILES.map((gp) => (
                  <button
                    key={gp.id}
                    type="button"
                    onClick={() => handlePickGoogle(gp)}
                    className="flex min-h-[54px] w-full items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-900/90 px-3.5 py-2 text-left transition-colors hover:border-amber-400/60 hover:bg-slate-800 cursor-pointer"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <AvatarBadge name={gp.displayName} avatarId={gp.avatarId} size="sm" />
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-white">
                          {gp.displayName}
                        </div>
                        <div className="truncate text-xs text-slate-400">{gp.email}</div>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Google Name & Email Form */}
            <form
              onSubmit={handleCustomGoogleSubmit}
              className="mt-4 rounded-xl border border-white/10 bg-slate-900/75 p-3.5 space-y-2.5"
            >
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {s.googleCustomSectionLabel}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300">
                  {s.googleCustomNameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={customGoogleName}
                  onChange={(e) => setCustomGoogleName(e.target.value)}
                  placeholder={s.googleCustomNamePlaceholder}
                  className="mt-1 w-full min-h-[42px] rounded-xl border border-white/12 bg-slate-950 px-3 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300">
                  {s.googleCustomEmailLabel}
                </label>
                <input
                  type="email"
                  required
                  value={customGoogleEmail}
                  onChange={(e) => setCustomGoogleEmail(e.target.value)}
                  placeholder={s.googleCustomEmailPlaceholder}
                  className="mt-1 w-full min-h-[42px] rounded-xl border border-white/12 bg-slate-950 px-3 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                />
              </div>
              {customGoogleError && (
                <div className="text-xs text-red-300" role="alert">
                  {customGoogleError}
                </div>
              )}
              <button
                type="submit"
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 text-xs sm:text-sm font-bold text-slate-950 transition-colors hover:bg-sky-400 cursor-pointer"
              >
                <span>{s.googleCustomSubmit}</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>
            </form>

            <button
              type="button"
              onClick={handleGenerateGoogle}
              className="mt-3 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-950 transition-colors hover:bg-amber-400 cursor-pointer"
            >
              <Sparkles className="h-4 w-4 shrink-0" />
              <span>{s.googleGenerateInstant}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
