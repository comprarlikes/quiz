import { useEffect, useState } from 'react';
import { sanitizeAvatarPhotoUrl } from '../services/googleAuthService';
import type { AvatarId } from '../storage/userStore';

export const AVATAR_STYLES: Record<
  AvatarId,
  {
    surface: string;
    ring: string;
    text: string;
    label: string;
    facetLight: string;
    facetDark: string;
  }
> = {
  amber: {
    surface: 'bg-gradient-to-br from-amber-400 via-amber-500 to-orange-700',
    ring: 'border-amber-300/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_6px_14px_-6px_rgba(245,158,11,0.6)]',
    text: 'text-slate-950',
    label: 'Ámbar 3D',
    facetLight: 'rgba(255,255,255,0.34)',
    facetDark: 'rgba(120,53,15,0.32)',
  },
  cobalt: {
    surface: 'bg-gradient-to-br from-sky-300 via-blue-500 to-indigo-800',
    ring: 'border-sky-300/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_6px_14px_-6px_rgba(56,189,248,0.6)]',
    text: 'text-white',
    label: 'Cobalto 3D',
    facetLight: 'rgba(255,255,255,0.3)',
    facetDark: 'rgba(15,23,42,0.35)',
  },
  emerald: {
    surface: 'bg-gradient-to-br from-emerald-300 via-emerald-500 to-teal-800',
    ring: 'border-emerald-300/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_6px_14px_-6px_rgba(16,185,129,0.6)]',
    text: 'text-slate-950',
    label: 'Esmeralda 3D',
    facetLight: 'rgba(255,255,255,0.32)',
    facetDark: 'rgba(6,78,59,0.35)',
  },
  crimson: {
    surface: 'bg-gradient-to-br from-rose-400 via-rose-600 to-red-900',
    ring: 'border-rose-300/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_6px_14px_-6px_rgba(244,63,94,0.6)]',
    text: 'text-white',
    label: 'Rubí 3D',
    facetLight: 'rgba(255,255,255,0.28)',
    facetDark: 'rgba(76,5,25,0.38)',
  },
  violet: {
    surface: 'bg-gradient-to-br from-violet-300 via-violet-500 to-purple-900',
    ring: 'border-violet-300/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.42),0_6px_14px_-6px_rgba(139,92,246,0.6)]',
    text: 'text-white',
    label: 'Amatista 3D',
    facetLight: 'rgba(255,255,255,0.3)',
    facetDark: 'rgba(46,16,101,0.38)',
  },
  teal: {
    surface: 'bg-gradient-to-br from-cyan-300 via-teal-500 to-cyan-900',
    ring: 'border-cyan-300/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_6px_14px_-6px_rgba(20,184,166,0.6)]',
    text: 'text-slate-950',
    label: 'Zafiro 3D',
    facetLight: 'rgba(255,255,255,0.34)',
    facetDark: 'rgba(19,78,74,0.35)',
  },
  gold: {
    surface: 'bg-gradient-to-br from-yellow-200 via-amber-400 to-yellow-700',
    ring: 'border-yellow-200/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_6px_14px_-6px_rgba(250,204,21,0.65)]',
    text: 'text-slate-950',
    label: 'Oro 3D',
    facetLight: 'rgba(255,255,255,0.4)',
    facetDark: 'rgba(113,63,18,0.32)',
  },
  slate: {
    surface: 'bg-gradient-to-br from-slate-300 via-slate-500 to-slate-800',
    ring: 'border-slate-300/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_6px_14px_-6px_rgba(148,163,184,0.45)]',
    text: 'text-white',
    label: 'Titanio 3D',
    facetLight: 'rgba(255,255,255,0.3)',
    facetDark: 'rgba(15,23,42,0.4)',
  },
};

export const AVATAR_IDS: AvatarId[] = [
  'amber',
  'cobalt',
  'emerald',
  'crimson',
  'violet',
  'teal',
  'gold',
  'slate',
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'PQ';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

interface AvatarBadgeProps {
  name: string;
  avatarId: AvatarId;
  photoUrl?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export function AvatarBadge({
  name,
  avatarId,
  photoUrl,
  size = 'md',
}: AvatarBadgeProps) {
  const style = AVATAR_STYLES[avatarId] ?? AVATAR_STYLES.amber;
  const safePhoto = sanitizeAvatarPhotoUrl(photoUrl);
  const [photoFailed, setPhotoFailed] = useState(false);

  useEffect(() => {
    setPhotoFailed(false);
  }, [safePhoto]);

  const sizeClass =
    size === 'sm'
      ? 'h-9 w-9 text-xs rounded-xl'
      : size === 'xl'
        ? 'h-20 w-20 text-2xl rounded-2xl'
        : size === 'lg'
          ? 'h-16 w-16 text-xl rounded-2xl'
          : 'h-11 w-11 text-sm rounded-xl';

  if (safePhoto && !photoFailed) {
    return (
      <div
        className={`relative shrink-0 overflow-hidden border bg-slate-900 ${sizeClass} ${style.ring}`}
      >
        <img
          src={safePhoto}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setPhotoFailed(true)}
          className="h-full w-full object-cover"
        />
        <div
          className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/25"
          aria-hidden="true"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden border font-display font-extrabold tracking-tight ${sizeClass} ${style.surface} ${style.ring} ${style.text}`}
      aria-hidden="true"
    >
      {/* Stylized 3D Geometric Prism Facets */}
      <svg
        viewBox="0 0 64 64"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <polygon points="32,2 60,18 32,32" fill={style.facetLight} />
        <polygon points="32,2 4,18 32,32" fill="rgba(255,255,255,0.16)" />
        <polygon points="4,46 32,32 32,62" fill={style.facetDark} />
        <polygon points="60,46 32,32 32,62" fill="rgba(0,0,0,0.22)" />
        <path
          d="M6 12 Q32 4 58 12"
          fill="none"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <span className="relative z-10 drop-shadow-[0_1px_1px_rgba(0,0,0,0.28)]">
        {getInitials(name)}
      </span>
    </div>
  );
}
