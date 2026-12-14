import React, { useId } from 'react';

interface StudySphereLogoProps {
  size?: number;
  className?: string;
  showWordmark?: boolean;
  showMotto?: boolean;
  tone?: 'auto' | 'light';
}

/**
 * Study Sphere Brand Mark:
 * Luminous open academic book integrated with futuristic devices — floating holographic tablet,
 * AR optical smart visor, smart stylus, and orbital gyroscope rings. Motto: "Aim Full, Get Full".
 */
export const StudySphereLogoMark: React.FC<{ size?: number; className?: string }> = ({
  size = 40,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Study Sphere — Book and Futuristic Devices Logo"
    >
      <defs>
        <linearGradient id={`bg_${uid}`} x1="8" y1="6" x2="88" y2="90" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#091028" />
          <stop offset="52%" stopColor="#0B173B" />
          <stop offset="100%" stopColor="#050814" />
        </linearGradient>
        <linearGradient id={`cyan_${uid}`} x1="18" y1="22" x2="78" y2="74" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="55%" stopColor="#818CF8" />
          <stop offset="100%" stopColor="#22D3EE" />
        </linearGradient>
        <linearGradient id={`gold_${uid}`} x1="24" y1="54" x2="74" y2="78" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="50%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <radialGradient id={`glow_${uid}`} cx="50%" cy="48%" r="48%">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.34" />
          <stop offset="65%" stopColor="#6366F1" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#050814" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Precision Obsidian Sapphire Frame */}
      <rect x="4" y="4" width="88" height="88" rx="22" fill={`url(#bg_${uid})`} />
      <rect
        x="4.75"
        y="4.75"
        width="86.5"
        height="86.5"
        rx="21.25"
        stroke={`url(#cyan_${uid})`}
        strokeOpacity="0.45"
        strokeWidth="1.5"
      />
      <circle cx="48" cy="46" r="40" fill={`url(#glow_${uid})`} />

      {/* Outer Futuristic Orbital Gyroscope Rings */}
      <ellipse
        cx="48"
        cy="42"
        rx="34"
        ry="12.5"
        transform="rotate(-18 48 42)"
        stroke={`url(#cyan_${uid})`}
        strokeWidth="1.4"
        strokeOpacity="0.72"
      />
      <ellipse
        cx="48"
        cy="42"
        rx="30"
        ry="10.5"
        transform="rotate(20 48 42)"
        stroke={`url(#gold_${uid})`}
        strokeWidth="1.1"
        strokeDasharray="4 3"
        strokeOpacity="0.65"
      />

      {/* Futuristic Device 1 (Top-Left): Translucent Holo-Tablet */}
      <g transform="translate(15 20) rotate(-10)">
        <rect
          x="0"
          y="0"
          width="17"
          height="23"
          rx="3"
          fill="#0B1E42"
          fillOpacity="0.88"
          stroke="#38BDF8"
          strokeWidth="1.35"
        />
        <line x1="3.5" y1="5.5" x2="13.5" y2="5.5" stroke="#7DD3FC" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="3.5" y1="9.5" x2="11" y2="9.5" stroke="#818CF8" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="8.5" cy="16" r="3.2" stroke="#FBBF24" strokeWidth="1.15" />
      </g>

      {/* Futuristic Device 2 (Top-Right): Sleek AR Smart Optics Visor */}
      <g transform="translate(61 21) rotate(9)">
        <rect
          x="0"
          y="2"
          width="21"
          height="10.5"
          rx="5"
          fill="#0A193A"
          fillOpacity="0.92"
          stroke="#22D3EE"
          strokeWidth="1.35"
        />
        <circle cx="6.2" cy="7.2" r="2.4" stroke="#38BDF8" strokeWidth="1.15" />
        <circle cx="14.8" cy="7.2" r="2.4" stroke="#FBBF24" strokeWidth="1.15" />
        <line x1="8.8" y1="7.2" x2="12.2" y2="7.2" stroke="#7DD3FC" strokeWidth="1" />
      </g>

      {/* Futuristic Device 3 (Top-Center): Glowing Precision Stylus + Projection Beam */}
      <g transform="translate(48 16) rotate(32)">
        <rect x="-1.6" y="-2" width="3.2" height="19" rx="1.6" fill="#E0F2FE" />
        <path d="M-1.6 17 L0 21 L1.6 17 Z" fill="#FBBF24" />
        <circle cx="0" cy="1" r="1.2" fill="#38BDF8" />
      </g>

      {/* Holographic Data Rays Rising from the Open Book */}
      <path
        d="M35 55 L48 33 L61 55"
        stroke={`url(#cyan_${uid})`}
        strokeWidth="1.2"
        strokeDasharray="2.5 2.5"
        strokeOpacity="0.7"
      />
      <circle cx="48" cy="36" r="3" fill="#38BDF8" />
      <circle cx="48" cy="36" r="5.5" stroke="#FBBF24" strokeOpacity="0.75" strokeWidth="1" />

      {/* Center Foundation: Luminous Open Academic Book */}
      {/* Hardcover Base Wings */}
      <path
        d="M17 59 C25 56, 39 57, 48 63 C57 57, 71 56, 79 59 L79 75 C69 72, 57 73, 48 79 C39 73, 27 72, 17 75 Z"
        fill="#0A132E"
        stroke={`url(#gold_${uid})`}
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      {/* Illuminated Left & Right Book Pages */}
      <path
        d="M21 56 C29 53.5, 40 54.5, 48 60 L48 74.5 C39.5 69.5, 29 69, 21 71.5 Z"
        fill="#11224D"
        stroke="#38BDF8"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path
        d="M75 56 C67 53.5, 56 54.5, 48 60 L48 74.5 C56.5 69.5, 67 69, 75 71.5 Z"
        fill="#11224D"
        stroke="#38BDF8"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      {/* Glowing Spine & Page Line Details */}
      <line x1="48" y1="60" x2="48" y2="79" stroke="#FBBF24" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M26 60.5 Q34 59 42 62.5" stroke="#7DD3FC" strokeWidth="1.15" strokeLinecap="round" strokeOpacity="0.85" />
      <path d="M26 65 Q34 63.5 42 67" stroke="#A5B4FC" strokeWidth="1.15" strokeLinecap="round" strokeOpacity="0.7" />
      <path d="M70 60.5 Q62 59 54 62.5" stroke="#FDE68A" strokeWidth="1.15" strokeLinecap="round" strokeOpacity="0.85" />
      <path d="M70 65 Q62 63.5 54 67" stroke="#7DD3FC" strokeWidth="1.15" strokeLinecap="round" strokeOpacity="0.7" />
    </svg>
  );
};

export const STUDY_SPHERE_MOTTO = 'Aim Full, Get Full';

export const StudySphereLogo: React.FC<StudySphereLogoProps> = ({
  size = 40,
  className = '',
  showWordmark = true,
  showMotto = true,
  tone = 'auto',
}) => {
  const titleCls =
    tone === 'light'
      ? 'text-white'
      : 'text-slate-900 dark:text-white';
  const mottoCls =
    tone === 'light'
      ? 'text-amber-300'
      : 'text-amber-600 dark:text-amber-300';

  return (
    <div className={`inline-flex items-center gap-3 min-w-0 ${className}`}>
      <StudySphereLogoMark size={size} className="shrink-0 drop-shadow-[0_6px_18px_rgba(56,189,248,0.28)]" />
      {showWordmark && (
        <div className="min-w-0">
          <div className={`font-display text-lg font-bold tracking-tight leading-tight truncate ${titleCls}`}>
            Study Sphere
          </div>
          {showMotto && (
            <div className={`text-[11px] font-semibold tracking-wider uppercase truncate ${mottoCls}`}>
              {STUDY_SPHERE_MOTTO}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
