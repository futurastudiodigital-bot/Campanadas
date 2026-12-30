import type { LockColor, LockShape } from '../types';

interface PadlockSvgProps {
  initials: string;
  shape: LockShape;
  color: LockColor;
  size?: number;
  className?: string;
}

const PALETTES: Record<LockColor, { bodyTop: string; bodyBot: string; stroke: string; text: string; shackle: string }> = {
  gold: {
    bodyTop: '#F7DF9B',
    bodyBot: '#B88B2E',
    stroke: '#7A5915',
    text: '#2B1F09',
    shackle: '#E8C56D',
  },
  silver: {
    bodyTop: '#F0F3F8',
    bodyBot: '#9BA5B6',
    stroke: '#566173',
    text: '#1D2430',
    shackle: '#D4DBE6',
  },
  red: {
    bodyTop: '#DF5A70',
    bodyBot: '#8F1E33',
    stroke: '#59101E',
    text: '#FFF4E6',
    shackle: '#E8C56D',
  },
};

export function PadlockSvg({ initials, shape, color, size = 120, className = '' }: PadlockSvgProps) {
  const p = PALETTES[color];
  const gradId = `lock-grad-${color}-${shape}`;
  const cleanInitials = (initials || 'A ♥ B').slice(0, 9);

  return (
    <svg
      viewBox="0 0 120 138"
      width={size}
      height={(size * 138) / 120}
      className={className}
      aria-label={`Candado grabado con ${cleanInitials}`}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={p.bodyTop} />
          <stop offset="100%" stopColor={p.bodyBot} />
        </linearGradient>
      </defs>

      {/* Shackle */}
      <path
        d="M36 58 V36 C36 19, 84 19, 84 36 V58"
        fill="none"
        stroke={p.shackle}
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d="M36 58 V36 C36 22, 84 22, 84 36 V58"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.35"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Body */}
      {shape === 'heart' ? (
        <path
          d="M60 124 C60 124, 15 94, 15 62 C15 44, 30 35, 44 38 C52 40, 57 45, 60 51 C63 45, 68 40, 76 38 C90 35, 105 44, 105 62 C105 94, 60 124, 60 124 Z"
          fill={`url(#${gradId})`}
          stroke={p.stroke}
          strokeWidth="2.2"
        />
      ) : (
        <rect
          x="20"
          y="50"
          width="80"
          height="72"
          rx="16"
          fill={`url(#${gradId})`}
          stroke={p.stroke}
          strokeWidth="2.2"
        />
      )}

      {/* Subtle top specular highlight */}
      {shape === 'square' ? (
        <rect x="28" y="56" width="64" height="6" rx="3" fill="#FFFFFF" opacity="0.28" />
      ) : (
        <ellipse cx="38" cy="54" rx="11" ry="5" fill="#FFFFFF" opacity="0.26" transform="rotate(-18 38 54)" />
      )}

      {/* Engraved initials */}
      <text
        x="60"
        y={shape === 'heart' ? 79 : 88}
        textAnchor="middle"
        fill={p.text}
        fontFamily="Cormorant Garamond, Georgia, serif"
        fontWeight="700"
        fontSize={cleanInitials.length > 5 ? 17 : 21}
        letterSpacing="1"
      >
        {cleanInitials}
      </text>

      {/* Tiny keyhole below initials */}
      <circle cx="60" cy={shape === 'heart' ? 95 : 104} r="3.4" fill={p.stroke} opacity="0.72" />
      <path
        d={`M58.3 ${shape === 'heart' ? 95 : 104} L57.2 ${shape === 'heart' ? 105 : 112} L62.8 ${shape === 'heart' ? 105 : 112} L61.7 ${shape === 'heart' ? 95 : 104} Z`}
        fill={p.stroke}
        opacity="0.72"
      />
    </svg>
  );
}
