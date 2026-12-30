import { useEffect, useRef } from 'react';

interface FireworksCanvasProps {
  active: boolean;
  intensity?: 'gentle' | 'grand' | 'burst';
  burstTrigger?: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  size: number;
  color: string;
  trail: Array<{ x: number; y: number }>;
}

interface Rocket {
  x: number;
  y: number;
  vy: number;
  targetY: number;
  color: string;
  exploded: boolean;
}

const PALETTE = [
  '#F5D98E', // champagne light
  '#E8C56D', // champagne gold
  '#C997FF', // soft lilac
  '#A86BF0', // grape violet
  '#BDF067', // grape green
  '#FFA8C5', // warm rose
  '#FFF6DC', // warm white
];

export function FireworksCanvas({
  active,
  intensity = 'gentle',
  burstTrigger = 0,
}: FireworksCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rocketsRef = useRef<Rocket[]>([]);

  const spawnBurst = (cx: number, cy: number, count: number, colorOverride?: string) => {
    const baseColor = colorOverride ?? PALETTE[Math.floor(Math.random() * PALETTE.length)];
    const secondary = PALETTE[Math.floor(Math.random() * PALETTE.length)];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
      const speed = (1.6 + Math.random() * 4.2) * (intensity === 'grand' ? 1.15 : 0.92);
      particlesRef.current.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: 0.011 + Math.random() * 0.012,
        size: 1.5 + Math.random() * 2.3,
        color: i % 3 === 0 ? secondary : baseColor,
        trail: [],
      });
    }
    // Central bright flash spark cluster
    for (let i = 0; i < 10; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 0.4 + Math.random() * 1.4;
      particlesRef.current.push({
        x: cx,
        y: cy,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        alpha: 1,
        decay: 0.025 + Math.random() * 0.02,
        size: 2.2,
        color: '#FFFDF5',
        trail: [],
      });
    }
  };

  // Manual celebratory burst whenever burstTrigger increments
  useEffect(() => {
    if (burstTrigger <= 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = canvas.width;
    const h = canvas.height;
    spawnBurst(w * (0.25 + Math.random() * 0.5), h * (0.22 + Math.random() * 0.28), 38);
    setTimeout(() => {
      spawnBurst(w * (0.2 + Math.random() * 0.6), h * (0.18 + Math.random() * 0.3), 30);
    }, 240);
  }, [burstTrigger]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    let lastLaunch = 0;

    const launchRocket = () => {
      const x = canvas.width * (0.14 + Math.random() * 0.72);
      const targetY = canvas.height * (0.14 + Math.random() * 0.34);
      rocketsRef.current.push({
        x,
        y: canvas.height + 10,
        vy: -(7.8 + Math.random() * 2.8),
        targetY,
        color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
        exploded: false,
      });
    };

    if (active && intensity === 'grand') {
      // Immediate celebratory volley
      spawnBurst(canvas.width * 0.28, canvas.height * 0.28, 36, '#F5D98E');
      setTimeout(() => spawnBurst(canvas.width * 0.72, canvas.height * 0.24, 36, '#C997FF'), 320);
      setTimeout(() => spawnBurst(canvas.width * 0.5, canvas.height * 0.2, 42, '#BDF067'), 680);
    }

    const render = (time: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const interval = intensity === 'grand' ? 760 : intensity === 'burst' ? 1400 : 1850;
      if (active && time - lastLaunch > interval) {
        lastLaunch = time;
        launchRocket();
        if (intensity === 'grand' && Math.random() > 0.45) {
          setTimeout(launchRocket, 180);
        }
      }

      // Update & draw rockets
      for (let i = rocketsRef.current.length - 1; i >= 0; i--) {
        const r = rocketsRef.current[i];
        r.y += r.vy;
        r.vy *= 0.985;

        ctx.save();
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.3, 0, Math.PI * 2);
        ctx.fillStyle = '#FFF5D6';
        ctx.shadowColor = r.color;
        ctx.shadowBlur = 12;
        ctx.fill();

        // Tail streak
        ctx.beginPath();
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x, r.y + 18);
        ctx.strokeStyle = `${r.color}88`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();

        if (r.y <= r.targetY || r.vy > -1.2) {
          spawnBurst(r.x, r.y, intensity === 'grand' ? 42 : 28, r.color);
          rocketsRef.current.splice(i, 1);
        }
      }

      // Update & draw particles
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 5) p.trail.shift();

        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.048; // soft gravity
        p.vx *= 0.982;
        p.alpha -= p.decay;

        if (p.alpha <= 0.01) {
          particlesRef.current.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;

        if (p.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(p.trail[0].x, p.trail[0].y);
          for (let t = 1; t < p.trail.length; t++) {
            ctx.lineTo(p.trail[t].x, p.trail[t].y);
          }
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.size * 0.7;
          ctx.lineCap = 'round';
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [active, intensity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-10 w-full h-full"
    />
  );
}
