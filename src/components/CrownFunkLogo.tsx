import React from 'react';

interface CrownFunkLogoProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
}

export const CrownFunkLogo: React.FC<CrownFunkLogoProps> = ({
  size = 34,
  showWordmark = true,
  className = '',
}) => {
  const gradId = React.useId().replace(/:/g, '');

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id={`cf-bg-${gradId}`} x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>
          <linearGradient id={`cf-crown-${gradId}`} x1="14" y1="14" x2="50" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="55%" stopColor="#0095FF" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
          <linearGradient id={`cf-wave-${gradId}`} x1="14" y1="46" x2="50" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#F43F5E" />
          </linearGradient>
        </defs>

        {/* Rounded crest frame */}
        <rect
          x="3"
          y="3"
          width="58"
          height="58"
          rx="16"
          fill={`url(#cf-bg-${gradId})`}
          stroke="#38BDF8"
          strokeOpacity="0.4"
          strokeWidth="2"
        />

        {/* Subtle radial glow */}
        <circle cx="32" cy="30" r="18" fill="#00B4FF" fillOpacity="0.14" />

        {/* Iconic 3-Point Blue Crown */}
        <path
          d="M14 40 L11 19 Q11 16 14 18 L24 27 L31 14 Q32 12 33 14 L40 27 L50 18 Q53 16 53 19 L50 40 Z"
          fill={`url(#cf-crown-${gradId})`}
          stroke="#090D16"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />

        {/* Inner crown highlight */}
        <path
          d="M17 24 L24 30 L32 19 L40 30 L47 24"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />

        {/* 4-lane rhythm equalizer bars */}
        <rect x="15" y="45" width="6" height="8" rx="2.5" fill="#C026D3" />
        <rect x="24" y="43" width="6" height="10" rx="2.5" fill="#00B4FF" />
        <rect x="34" y="44" width="6" height="9" rx="2.5" fill="#10B981" />
        <rect x="43" y="45" width="6" height="8" rx="2.5" fill={`url(#cf-wave-${gradId})`} />
      </svg>

      {showWordmark && (
        <span className="font-display text-xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-none">
          Crown <span className="text-sky-600 dark:text-sky-400">Funk</span>
        </span>
      )}
    </span>
  );
};
