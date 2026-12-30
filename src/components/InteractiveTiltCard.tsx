import { useRef, useState } from 'react';

interface InteractiveTiltCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  sheen?: boolean;
}

export function InteractiveTiltCard({
  children,
  className = '',
  maxTilt = 7,
  sheen = true,
}: InteractiveTiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const updateFromClient = (clientX: number, clientY: number) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (clientX - rect.left) / rect.width;
    const py = (clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * maxTilt * 2;
    const rx = -(py - 0.5) * maxTilt * 2;
    setTilt({ rx, ry, gx: px * 100, gy: py * 100, active: true });
  };

  const handleLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  return (
    <div
      ref={ref}
      onPointerMove={(e) => updateFromClient(e.clientX, e.clientY)}
      onPointerLeave={handleLeave}
      onPointerUp={handleLeave}
      className={`relative perspective-1200 ${className}`}
    >
      <div
        className="relative w-full transition-transform duration-200 ease-out will-change-transform"
        style={{
          transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        {children}
        {sheen && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
            style={{
              opacity: tilt.active ? 0.38 : 0,
              background: `radial-gradient(240px circle at ${tilt.gx}% ${tilt.gy}%, rgba(255, 248, 220, 0.8), transparent 65%)`,
            }}
          />
        )}
      </div>
    </div>
  );
}
