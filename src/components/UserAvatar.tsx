import React, { useId, useState } from 'react';
import type { AvatarConfig } from '../types/studySphere';

interface UserAvatarProps {
  name: string;
  avatarDataUrl?: string;
  avatarConfig?: AvatarConfig;
  hue?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  isOnline?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<UserAvatarProps['size']>, string> = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-base',
  xl: 'w-24 h-24 text-xl',
};

const HUE_CLASSES: Record<string, string> = {
  indigo: 'bg-indigo-600 text-white',
  sky: 'bg-sky-600 text-white',
  emerald: 'bg-emerald-600 text-white',
  amber: 'bg-amber-600 text-white',
  violet: 'bg-violet-600 text-white',
  rose: 'bg-rose-600 text-white',
};

const BG_GRADIENTS: Record<AvatarConfig['background'], [string, string]> = {
  indigo_grid: ['#4f46e5', '#0284c7'],
  aurora_sky: ['#10b981', '#0891b2'],
  nebula_glow: ['#7c3aed', '#e11d48'],
  golden_stadium: ['#f59e0b', '#ea580c'],
  cyber_matrix: ['#06b6d4', '#1d4ed8'],
  sunset_campus: ['#f43f5e', '#f59e0b'],
};

const FRAME_RINGS: Record<AvatarConfig['frame'], string> = {
  standard: 'ring-2 ring-slate-200 dark:ring-slate-700',
  silver_spark: 'ring-2 ring-slate-300 shadow-sm shadow-slate-400/40',
  emerald_orbit: 'ring-[3px] ring-emerald-400 shadow-md shadow-emerald-500/30',
  gold_champion: 'ring-[3px] ring-amber-400 shadow-md shadow-amber-500/40',
  cosmic_prism: 'ring-[3px] ring-fuchsia-400 shadow-lg shadow-indigo-500/40',
};

export const DigitalAvatarSvg: React.FC<{ config: AvatarConfig; className?: string; label?: string }> = ({
  config,
  className = 'w-10 h-10',
  label = 'Student avatar',
}) => {
  const uid = useId().replace(/:/g, '');
  const [bgA, bgB] = BG_GRADIENTS[config.background] || BG_GRADIENTS.indigo_grid;
  const hair = config.hairColor || '#1e293b';
  const skin = config.skinTone || '#f1c27d';
  const outfit = config.outfitColor || '#4f46e5';

  return (
    <svg
      viewBox="0 0 100 100"
      aria-label={label}
      className={`${className} rounded-full overflow-hidden shrink-0 select-none ${FRAME_RINGS[config.frame] || FRAME_RINGS.standard}`}
    >
      <defs>
        <linearGradient id={`bg_${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={bgA} />
          <stop offset="100%" stopColor={bgB} />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill={`url(#bg_${uid})`} />

      {/* Subtle stars/circuit lines */}
      <circle cx="18" cy="22" r="1.4" fill="#ffffff" opacity="0.55" />
      <circle cx="82" cy="18" r="1.8" fill="#ffffff" opacity="0.6" />
      <circle cx="85" cy="52" r="1.2" fill="#ffffff" opacity="0.45" />

      {/* Back Hair Layer for longer hairstyles */}
      {config.hairstyle === 'ponytail' && (
        <path d="M62 28 C78 32, 82 54, 70 64 C66 54, 65 44, 60 36 Z" fill={hair} />
      )}
      {config.hairstyle === 'bob' && (
        <path d="M24 44 C24 22, 76 22, 76 44 L76 62 C68 60, 66 56, 66 48 L34 48 C34 56, 32 60, 24 62 Z" fill={hair} />
      )}
      {config.hairstyle === 'braids' && (
        <>
          <rect x="24" y="42" width="7" height="30" rx="3.5" fill={hair} />
          <rect x="69" y="42" width="7" height="30" rx="3.5" fill={hair} />
        </>
      )}

      {/* Shoulders & Outfit */}
      <path d="M18 100 C18 73, 34 67, 50 67 C66 67, 82 73, 82 100 Z" fill={outfit} />
      {config.outfit === 'blazer' && (
        <>
          <path d="M40 68 L50 88 L60 68 Z" fill="#ffffff" opacity="0.92" />
          <path d="M48 73 L52 73 L51 89 L49 89 Z" fill="#f59e0b" />
        </>
      )}
      {config.outfit === 'hoodie' && (
        <path d="M35 72 Q50 82 65 72" stroke="#ffffff" strokeWidth="2.5" fill="none" opacity="0.7" />
      )}
      {config.outfit === 'lab_coat' && (
        <>
          <path d="M22 100 C22 75, 36 69, 50 69 C64 69, 78 75, 78 100 Z" fill="#f8fafc" />
          <path d="M41 69 L50 88 L59 69 Z" fill={outfit} />
          <rect x="57" y="80" width="9" height="10" rx="1.5" fill="#e2e8f0" />
        </>
      )}
      {config.outfit === 'cricket_jersey' && (
        <>
          <path d="M40 68 Q50 76 60 68" stroke="#fbbf24" strokeWidth="3" fill="none" />
          <path d="M30 82 L70 82" stroke="#ffffff" strokeWidth="2.5" opacity="0.55" />
        </>
      )}
      {config.outfit === 'astronaut' && (
        <>
          <path d="M20 100 C20 74, 34 68, 50 68 C66 68, 80 74, 80 100 Z" fill="#f1f5f9" />
          <ellipse cx="50" cy="70" rx="17" ry="5" fill="#94a3b8" />
          <rect x="42" y="79" width="16" height="11" rx="2" fill={outfit} />
        </>
      )}
      {config.outfit === 'cyber_jacket' && (
        <>
          <path d="M32 71 L43 96" stroke="#22d3ee" strokeWidth="2.5" />
          <path d="M68 71 L57 96" stroke="#22d3ee" strokeWidth="2.5" />
        </>
      )}
      {config.outfit === 'royal_cape' && (
        <>
          <path d="M16 100 L26 70 L50 74 L74 70 L84 100 Z" fill="#b91c1c" />
          <path d="M33 71 Q50 81 67 71" stroke="#fbbf24" strokeWidth="3.5" fill="none" />
        </>
      )}

      {/* Neck */}
      <rect x="44" y="57" width="12" height="14" rx="5" fill={skin} />

      {/* Face */}
      <circle cx="50" cy="44" r="20" fill={skin} />

      {/* Eyes & Smile */}
      <circle cx="42.5" cy="43" r="2.3" fill="#0f172a" />
      <circle cx="57.5" cy="43" r="2.3" fill="#0f172a" />
      <circle cx="43.2" cy="42.2" r="0.7" fill="#ffffff" />
      <circle cx="58.2" cy="42.2" r="0.7" fill="#ffffff" />
      <path d="M43.5 52 Q50 57 56.5 52" stroke="#7c2d12" strokeWidth="2" strokeLinecap="round" fill="none" />

      {/* Hairstyles */}
      {config.hairstyle === 'classic' && (
        <path d="M29 41 C29 22, 71 22, 71 41 C65 32, 37 30, 29 41 Z" fill={hair} />
      )}
      {config.hairstyle === 'spiky' && (
        <path d="M29 41 L32 23 L41 28 L49 16 L58 27 L67 21 L71 41 C63 33, 37 33, 29 41 Z" fill={hair} />
      )}
      {config.hairstyle === 'bob' && (
        <path d="M28 40 C30 22, 70 22, 72 40 C64 31, 36 31, 28 40 Z" fill={hair} />
      )}
      {config.hairstyle === 'ponytail' && (
        <path d="M29 40 C31 23, 69 23, 71 40 C62 32, 38 32, 29 40 Z" fill={hair} />
      )}
      {config.hairstyle === 'curls' && (
        <path
          d="M27 42 C24 30, 32 21, 41 23 C45 17, 55 17, 59 23 C68 21, 76 30, 73 42 C65 34, 35 34, 27 42 Z"
          fill={hair}
        />
      )}
      {config.hairstyle === 'braids' && (
        <path d="M29 40 C30 23, 70 23, 71 40 C64 33, 55 31, 50 35 C45 31, 36 33, 29 40 Z" fill={hair} />
      )}
      {config.hairstyle === 'cyber_crest' && (
        <path d="M31 39 L37 25 L50 14 L63 25 L69 39 C60 32, 40 32, 31 39 Z" fill={hair} />
      )}
      {config.hairstyle === 'scholar_crown' && (
        <>
          <path d="M29 40 C30 23, 70 23, 71 40 C62 32, 38 32, 29 40 Z" fill={hair} />
          <path d="M35 26 L40 16 L50 22 L60 16 L65 26 Z" fill="#fbbf24" stroke="#b45309" strokeWidth="1" />
        </>
      )}

      {/* Accessories */}
      {config.accessory === 'glasses' && (
        <g stroke="#0f172a" strokeWidth="2" fill="rgba(255,255,255,0.2)">
          <rect x="36" y="38" width="12" height="9" rx="2.5" />
          <rect x="52" y="38" width="12" height="9" rx="2.5" />
          <line x1="48" y1="42" x2="52" y2="42" />
        </g>
      )}
      {config.accessory === 'headphones' && (
        <g>
          <path d="M27 43 C27 20, 73 20, 73 43" stroke="#1e293b" strokeWidth="3.5" fill="none" />
          <rect x="24" y="38" width="6" height="13" rx="3" fill="#38bdf8" />
          <rect x="70" y="38" width="6" height="13" rx="3" fill="#38bdf8" />
        </g>
      )}
      {config.accessory === 'visor' && (
        <rect x="35" y="37" width="30" height="9" rx="4" fill="#22d3ee" opacity="0.72" stroke="#0e7490" strokeWidth="1.5" />
      )}
      {config.accessory === 'star_pin' && (
        <polygon points="62,76 64,80 68,80 65,83 66,87 62,85 58,87 59,83 56,80 60,80" fill="#fbbf24" />
      )}
      {config.accessory === 'diploma_scroll' && (
        <g>
          <circle cx="62" cy="80" r="5" fill="#fbbf24" stroke="#92400e" strokeWidth="1" />
          <path d="M60 84 L58 92 L62 89 L66 92 L64 84 Z" fill="#ef4444" />
        </g>
      )}
      {config.accessory === 'halo_ring' && (
        <ellipse cx="50" cy="14" rx="16" ry="3.5" fill="none" stroke="#fde047" strokeWidth="2.4" />
      )}
    </svg>
  );
};

export const UserAvatar: React.FC<UserAvatarProps> = ({
  name,
  avatarDataUrl,
  avatarConfig,
  hue = 'indigo',
  size = 'sm',
  isOnline,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const initials = (name || 'S')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'S';

  const sizeClass = SIZE_CLASSES[size];
  const hueClass = HUE_CLASSES[hue] || HUE_CLASSES.indigo;

  const avatarNode =
    avatarDataUrl && !imgFailed && avatarDataUrl.startsWith('data:image/') ? (
      <img
        src={avatarDataUrl}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${sizeClass} rounded-full object-cover border border-slate-300/70 dark:border-slate-700 shrink-0`}
      />
    ) : avatarConfig ? (
      <DigitalAvatarSvg config={avatarConfig} className={sizeClass} label={name} />
    ) : (
      <div
        aria-label={name}
        className={`${sizeClass} ${hueClass} rounded-full flex items-center justify-center font-bold shrink-0 select-none`}
      >
        {initials}
      </div>
    );

  if (typeof isOnline !== 'boolean') {
    return avatarNode;
  }

  return (
    <span className="relative inline-flex shrink-0">
      {avatarNode}
      <span
        title={isOnline ? 'Available now' : 'Offline'}
        className={`absolute -bottom-0.5 -right-0.5 rounded-full ring-2 ring-white dark:ring-slate-900 ${
          size === 'xs' ? 'w-2 h-2' : 'w-2.5 h-2.5'
        } ${isOnline ? 'bg-emerald-500' : 'bg-slate-400 dark:bg-slate-600'}`}
      />
    </span>
  );
};
