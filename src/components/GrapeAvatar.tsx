import { useState } from 'react';
import { ASSETS } from '../lib/assets';

interface GrapeAvatarProps {
  size?: number;
  className?: string;
}

export function GrapeAvatar({ size = 44, className = '' }: GrapeAvatarProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative rounded-full overflow-hidden shrink-0 ring-1 ring-[#E8C56D]/45 bg-[#15122A] shadow-md ${className}`}
      style={{ width: size, height: size }}
    >
      {!failed ? (
        <img
          src={ASSETS.grapeMascot}
          alt="Uvita morada de 12 campanadas by flor"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover scale-110"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#A86BF0] to-[#4A2575]">
          <svg viewBox="0 0 40 40" className="w-7 h-7" fill="none">
            <path d="M20 8 C23 4, 28 4, 30 7 C27 10, 23 11, 20 8Z" fill="#A7D94B" />
            <circle cx="20" cy="22" r="11" fill="#A86BF0" stroke="#F5D98E" strokeWidth="1.2" />
            <circle cx="16" cy="20" r="1.7" fill="#F7F0DE" />
            <path d="M22.5 20.5 Q24.5 18.5 26.5 20.5" stroke="#F7F0DE" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M16.5 25 Q20 28 23.5 25" stroke="#F7F0DE" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </div>
      )}
    </div>
  );
}

interface GrapeRingProps {
  size?: number;
  activeUva?: number; // 1..12 glowing interactive grape
  completedCount?: number; // 0..12
  interactive?: boolean;
  onSelectActive?: () => void;
  children?: React.ReactNode;
}

export function GrapeRing({
  size = 290,
  activeUva,
  completedCount = 0,
  interactive = false,
  onSelectActive,
  children,
}: GrapeRingProps) {
  const radius = size * 0.42;
  const center = size / 2;

  return (
    <div
      className="relative flex items-center justify-center select-none"
      style={{ width: size, height: size }}
    >
      {/* Delicate hairline clock ring */}
      <div
        className="absolute rounded-full border border-[#E8C56D]/20 pointer-events-none"
        style={{ width: radius * 2, height: radius * 2 }}
      />
      <div
        className="absolute rounded-full border border-[#A86BF0]/12 pointer-events-none"
        style={{ width: radius * 2 - 22, height: radius * 2 - 22 }}
      />

      {/* 12 grapes positioned like clock numerals */}
      {Array.from({ length: 12 }, (_, idx) => {
        const num = idx + 1;
        // 12 o'clock at -90deg -> grape 1 at 1 o'clock (-60deg), grape 12 at 12 o'clock (-90deg)
        const angleDeg = -90 + num * 30;
        const angleRad = (angleDeg * Math.PI) / 180;
        const x = center + Math.cos(angleRad) * radius;
        const y = center + Math.sin(angleRad) * radius;
        const isViolet = num % 2 === 1;
        const isActive = activeUva === num;
        const isPast = activeUva ? num < activeUva : num <= completedCount;
        const baseColor = isViolet ? '#A86BF0' : '#A7D94B';
        const dotSize = isActive ? 34 : 20;

        if (isActive && interactive) {
          return (
            <button
              key={num}
              type="button"
              onClick={onSelectActive}
              aria-label={`Tocar uva número ${num}`}
              className="absolute z-20 flex items-center justify-center rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5D98E]"
              style={{
                left: x,
                top: y,
                width: 56,
                height: 56,
                transform: 'translate(-50%, -50%)',
              }}
            >
              <span
                className="flex items-center justify-center rounded-full animate-grape-pulse transition-transform"
                style={{
                  width: dotSize,
                  height: dotSize,
                  background: isViolet
                    ? 'radial-gradient(circle at 35% 30%, #E0C4FF 0%, #A86BF0 55%, #5A2B94 100%)'
                    : 'radial-gradient(circle at 35% 30%, #E2FAAB 0%, #A7D94B 55%, #5C8319 100%)',
                  ['--grape-glow' as string]: isViolet
                    ? 'rgba(168, 107, 240, 0.85)'
                    : 'rgba(167, 217, 75, 0.85)',
                  border: '1.5px solid rgba(255, 248, 224, 0.9)',
                }}
              >
                <span className="text-[11px] font-semibold text-[#140E21] tabular-nums">
                  {num}
                </span>
              </span>
            </button>
          );
        }

        return (
          <div
            key={num}
            className="absolute rounded-full transition-all duration-500 flex items-center justify-center pointer-events-none"
            style={{
              left: x,
              top: y,
              width: isActive ? 30 : 19,
              height: isActive ? 30 : 19,
              transform: 'translate(-50%, -50%)',
              background:
                isPast || !activeUva
                  ? isViolet
                    ? 'radial-gradient(circle at 35% 30%, #DFC3FF 0%, #A86BF0 58%, #54288A 100%)'
                    : 'radial-gradient(circle at 35% 30%, #E1FBA8 0%, #A7D94B 58%, #577D16 100%)'
                  : 'rgba(247, 240, 222, 0.14)',
              border:
                isPast || !activeUva
                  ? `1px solid rgba(255, 255, 255, 0.4)`
                  : `1px solid rgba(247, 240, 222, 0.2)`,
              boxShadow:
                isPast || !activeUva
                  ? `0 0 ${activeUva ? 10 : 14}px ${baseColor}66`
                  : 'none',
              opacity: activeUva && !isPast && !isActive ? 0.45 : 1,
            }}
          >
            {isPast && activeUva && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#F7F0DE]/85" />
            )}
          </div>
        );
      })}

      {/* Center content slot */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center px-6">
        {children}
      </div>
    </div>
  );
}
