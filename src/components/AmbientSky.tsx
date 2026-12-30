import { useMemo } from 'react';

interface AmbientSkyProps {
  hue?: 'midnight' | 'violet' | 'green' | 'amber' | 'gold' | 'rose' | 'indigo';
  intensity?: 'soft' | 'bright';
}

const HUE_GRADIENTS: Record<NonNullable<AmbientSkyProps['hue']>, string> = {
  midnight:
    'radial-gradient(65% 55% at 50% 25%, rgba(168, 107, 240, 0.16), transparent 70%), radial-gradient(50% 45% at 85% 75%, rgba(232, 197, 109, 0.11), transparent 70%), radial-gradient(45% 40% at 15% 85%, rgba(167, 217, 75, 0.08), transparent 70%)',
  violet:
    'radial-gradient(70% 60% at 50% 30%, rgba(168, 107, 240, 0.28), transparent 70%), radial-gradient(50% 45% at 80% 80%, rgba(232, 197, 109, 0.14), transparent 70%)',
  green:
    'radial-gradient(65% 55% at 50% 35%, rgba(167, 217, 75, 0.18), transparent 70%), radial-gradient(55% 45% at 20% 75%, rgba(168, 107, 240, 0.14), transparent 70%)',
  amber:
    'radial-gradient(70% 55% at 50% 35%, rgba(240, 150, 72, 0.22), transparent 70%), radial-gradient(45% 45% at 80% 75%, rgba(232, 197, 109, 0.15), transparent 70%)',
  gold:
    'radial-gradient(70% 60% at 50% 30%, rgba(232, 197, 109, 0.24), transparent 70%), radial-gradient(50% 45% at 20% 80%, rgba(168, 107, 240, 0.14), transparent 70%)',
  rose:
    'radial-gradient(70% 55% at 50% 30%, rgba(236, 143, 169, 0.2), transparent 70%), radial-gradient(50% 45% at 80% 80%, rgba(232, 197, 109, 0.14), transparent 70%)',
  indigo:
    'radial-gradient(70% 55% at 50% 25%, rgba(110, 142, 245, 0.22), transparent 70%), radial-gradient(50% 45% at 75% 80%, rgba(168, 107, 240, 0.15), transparent 70%)',
};

export function AmbientSky({ hue = 'midnight', intensity = 'soft' }: AmbientSkyProps) {
  const stars = useMemo(() => {
    // Deterministic starfield so renders never jump
    const count = 42;
    return Array.from({ length: count }, (_, i) => {
      const seed = (i * 9301 + 49297) % 233280;
      const r1 = seed / 233280;
      const r2 = ((i * 1791 + 12347) % 233280) / 233280;
      const r3 = ((i * 4211 + 87653) % 233280) / 233280;
      return {
        id: i,
        left: `${(r1 * 100).toFixed(2)}%`,
        top: `${(r2 * 100).toFixed(2)}%`,
        size: r3 > 0.78 ? 2.6 : r3 > 0.4 ? 1.8 : 1.2,
        dur: `${(3.2 + r3 * 4.5).toFixed(2)}s`,
        delay: `${(r2 * 4.2).toFixed(2)}s`,
        gold: i % 5 === 0,
      };
    });
  }, []);

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
      aria-hidden="true"
    >
      {/* Deep midnight plum base */}
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(165deg, #090B18 0%, #0E0E22 48%, #18122B 100%)',
        }}
      />

      {/* Dynamic radial aura matching active chime */}
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          background: HUE_GRADIENTS[hue],
          opacity: intensity === 'bright' ? 1 : 0.85,
        }}
      />

      {/* Soft starfield */}
      {stars.map((s) => (
        <span
          key={s.id}
          className="absolute rounded-full animate-twinkle"
          style={{
            left: s.left,
            top: s.top,
            width: `${s.size}px`,
            height: `${s.size}px`,
            backgroundColor: s.gold ? '#F5D98E' : '#F7F0DE',
            boxShadow: s.gold ? '0 0 8px rgba(245, 217, 142, 0.75)' : '0 0 4px rgba(247, 240, 222, 0.45)',
            ['--twinkle-dur' as string]: s.dur,
            ['--twinkle-delay' as string]: s.delay,
          }}
        />
      ))}

      {/* Gentle drifting luminous bokeh motes */}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <span
          key={`orb-${i}`}
          className="absolute rounded-full animate-bokeh-drift pointer-events-none"
          style={{
            left: `${10 + i * 13}%`,
            bottom: `${(i % 3) * 18 - 6}%`,
            width: `${34 + (i % 3) * 26}px`,
            height: `${34 + (i % 3) * 26}px`,
            background:
              i % 3 === 0
                ? 'radial-gradient(circle, rgba(245,217,142,0.16) 0%, transparent 70%)'
                : i % 3 === 1
                ? 'radial-gradient(circle, rgba(168,107,240,0.16) 0%, transparent 70%)'
                : 'radial-gradient(circle, rgba(167,217,75,0.11) 0%, transparent 70%)',
            animationDuration: `${11 + i * 2.1}s`,
            animationDelay: `${i * 0.9}s`,
          }}
        />
      ))}
    </div>
  );
}
