import React, { useId } from 'react';

export type ViggiMood = 'idle' | 'sprint' | 'remind' | 'competitive' | 'guiding';

interface ViggiMascotProps {
  mood?: ViggiMood;
  size?: number;
  talking?: boolean;
  className?: string;
}

/**
 * Viggi the One-Eyed Alien — Cyber-Scout Futuristic Edition:
 * Unmistakably Viggi (emerald alien silhouette, glowing antenna, sensory fins, iconic single blinking eye)
 * upgraded with a sleek obsidian-titanium exo-collar, cyan optical HUD iris reticle, orbital rings, and live talking animation.
 */
export const ViggiMascot: React.FC<ViggiMascotProps> = ({
  mood = 'idle',
  size = 52,
  talking = false,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const isSprint = mood === 'sprint';
  const isAlert = mood === 'remind';
  const isCompete = mood === 'competitive';

  const auraColor = isCompete
    ? '#F59E0B'
    : isAlert
      ? '#38BDF8'
      : isSprint
        ? '#10B981'
        : '#34D399';

  const irisGlow = isCompete
    ? '#FBBF24'
    : isSprint
      ? '#38BDF8'
      : '#22D3EE';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${isSprint ? 'ss-viggi-sprint' : 'ss-viggi-hover'} ${className}`}
      role="img"
      aria-label="Viggi the futuristic one-eyed alien mentor"
    >
      <defs>
        <radialGradient id={`vg_aura_${uid}`} cx="50%" cy="48%" r="50%">
          <stop offset="0%" stopColor={auraColor} stopOpacity="0.34" />
          <stop offset="68%" stopColor="#0EA5E9" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#050814" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`vg_skin_${uid}`} x1="30" y1="18" x2="66" y2="74" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="55%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
        <linearGradient id={`vg_suit_${uid}`} x1="28" y1="60" x2="68" y2="86" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="50%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#091026" />
        </linearGradient>
      </defs>

      {/* Ambient Holographic Field */}
      <circle cx="48" cy="48" r="44" fill={`url(#vg_aura_${uid})`} />

      {/* Sleek Orbital Telemetry Halo */}
      <ellipse
        cx="48"
        cy="47"
        rx="38"
        ry="14"
        transform={isSprint ? 'rotate(-24 48 47)' : 'rotate(-16 48 47)'}
        stroke={irisGlow}
        strokeWidth="1.25"
        strokeOpacity="0.6"
        strokeDasharray="6 4"
      />
      <circle cx="82" cy="36" r="2.2" fill="#FBBF24" />

      {/* Alien Antenna + Luminous Beacon Orb */}
      <path d="M48 22 L48 11" stroke="#38BDF8" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="48" cy="9.5" r="4" fill={irisGlow} />
      <circle cx="48" cy="9.5" r="6.5" stroke={auraColor} strokeOpacity="0.55" strokeWidth="1.2" />

      {/* Alien Side Sensory Fins */}
      <path
        d="M27 42 C20 39, 17 44, 21 49 C23 51, 26 50, 28 48 Z"
        fill="#059669"
        stroke="#38BDF8"
        strokeOpacity="0.5"
        strokeWidth="1"
      />
      <path
        d="M69 42 C76 39, 79 44, 75 49 C73 51, 70 50, 68 48 Z"
        fill="#059669"
        stroke="#38BDF8"
        strokeOpacity="0.5"
        strokeWidth="1"
      />
      {talking && (
        <g className="ss-viggi-voice-wave" aria-hidden="true">
          <path d="M 15 37 Q 10 44 15 51" stroke={irisGlow} strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M 81 37 Q 86 44 81 51" stroke={irisGlow} strokeWidth="2" strokeLinecap="round" fill="none" />
        </g>
      )}

      {/* Classic Alien Head Silhouette */}
      <ellipse
        cx="48"
        cy="43"
        rx="21.5"
        ry="20.5"
        fill={`url(#vg_skin_${uid})`}
        stroke="#6EE7B7"
        strokeWidth="1.35"
      />

      {/* Subtle Brow & Cheeks Telemetry Highlights */}
      <path
        d="M36 27 Q48 23.5 60 27"
        stroke="#A7F3D0"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />

      {/* Iconic Giant Single Cosmic Eye + Futuristic AR Iris Reticle */}
      <g className="ss-viggi-eyelid">
        <circle cx="48" cy="40.5" r="12.2" fill="#F8FAFC" stroke="#064E3B" strokeWidth="1.6" />
        {/* Optical HUD Reticle Ring */}
        <circle
          cx="48"
          cy="40.5"
          r="9.4"
          stroke={irisGlow}
          strokeWidth="1.2"
          strokeDasharray="3 2.5"
          strokeOpacity="0.85"
        />
        {/* Iris & Pupil */}
        <circle cx="48.5" cy="40.5" r="6.4" fill="#0F172A" />
        <circle cx="48.5" cy="40.5" r="4.5" stroke="#38BDF8" strokeWidth="1.3" strokeOpacity="0.7" />
        {/* Crisp Specular Eye Catchlight */}
        <circle cx="51" cy="38" r="2.2" fill="#FFFFFF" />
        <circle cx="46" cy="43" r="1" fill="#38BDF8" />
      </g>

      {/* Confident Alien Expression / Animated Talking Mouth */}
      {talking ? (
        <g className="ss-viggi-talk-mouth">
          <ellipse cx="48" cy="56" rx="6" ry="3.8" fill="#022C22" stroke="#A7F3D0" strokeWidth="1.2" />
          <ellipse cx="48" cy="57.2" rx="3.2" ry="1.4" fill="#34D399" />
        </g>
      ) : (
        <path
          d={isCompete ? 'M41 55 Q48 59.5 55 55' : 'M42 54.5 Q48 58.5 54 54.5'}
          stroke="#022C22"
          strokeWidth="2.1"
          strokeLinecap="round"
          fill="none"
        />
      )}

      {/* Futuristic Obsidian-Titanium Exo-Suit Torso & Collar */}
      <path
        d="M27 78 C27 65, 35 61, 48 61 C61 61, 69 65, 69 78 L65 86 L31 86 Z"
        fill={`url(#vg_suit_${uid})`}
        stroke={irisGlow}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Glowing Collar Arc */}
      <path
        d="M34 64 Q48 69 62 64"
        stroke="#38BDF8"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Chest Hologram Core Emblem */}
      <polygon points="48,68 53,74 48,80 43,74" fill="#0B173B" stroke="#FBBF24" strokeWidth="1.25" />
      <circle cx="48" cy="74" r="2" fill={irisGlow} />

      {/* Left & Right Sleek Exo-Arms */}
      <path
        d="M28 69 C21 71, 18 76, 22 80"
        stroke="#34D399"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path
        d="M68 69 C75 71, 78 76, 74 80"
        stroke="#34D399"
        strokeWidth="4.2"
        strokeLinecap="round"
      />

      {/* Thruster Hover Base Glow */}
      <ellipse cx="48" cy="88.5" rx="14" ry="2.5" fill={irisGlow} fillOpacity="0.45" />
    </svg>
  );
};
