import { useEffect, useRef, useState } from 'react';
import { Flame, KeyRound, Lock, RotateCcw, Sparkles, Check, Heart } from 'lucide-react';
import type { ConstellationData, ConstellationStar, LockColor, LockConfig, LockShape } from '../types';
import { formatExactSpanishDate } from '../lib/storage';
import { ASSETS } from '../lib/assets';
import { sound } from '../lib/audio';
import { PadlockSvg } from './PadlockSvg';
import { InteractiveTiltCard } from './InteractiveTiltCard';

// =========================================================
// BONUS 1: Constellation Catcher (0/5 -> 5/5)
// =========================================================
interface ConstellationBonusProps {
  recipientName: string;
  senderName: string;
  existing: ConstellationData | null;
  onComplete: (data: ConstellationData) => void;
  onContinue: () => void;
}

const DEFAULT_TARGETS: ConstellationStar[] = [
  { x: 22, y: 26 },
  { x: 74, y: 22 },
  { x: 52, y: 48 },
  { x: 26, y: 72 },
  { x: 78, y: 69 },
];

export function ConstellationBonus({
  recipientName,
  senderName,
  existing,
  onComplete,
  onContinue,
}: ConstellationBonusProps) {
  const [caught, setCaught] = useState<ConstellationStar[]>(existing?.stars ?? []);
  const [result, setResult] = useState<ConstellationData | null>(existing);
  const [activeTarget, setActiveTarget] = useState<ConstellationStar>(() => DEFAULT_TARGETS[0]);

  const handleCatch = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (result) return;
    const nextIdx = caught.length;
    sound.playStarCatch(nextIdx);
    const nextStars = [...caught, activeTarget];
    setCaught(nextStars);

    if (nextStars.length >= 5) {
      const now = new Date();
      const { formattedDate, formattedTime } = formatExactSpanishDate(now);
      const data: ConstellationData = {
        stars: nextStars,
        capturedAtIso: now.toISOString(),
        formattedDate,
        formattedTime,
      };
      setResult(data);
      onComplete(data);
      sound.playConfettiFanfare();
    } else {
      const base = DEFAULT_TARGETS[nextStars.length];
      // Add slight natural randomness so every couple's constellation is truly unique
      const jitterX = (Math.random() - 0.5) * 14;
      const jitterY = (Math.random() - 0.5) * 12;
      setActiveTarget({
        x: Math.min(86, Math.max(14, base.x + jitterX)),
        y: Math.min(82, Math.max(16, base.y + jitterY)),
      });
    }
  };

  return (
    <div className="w-full max-w-md mx-auto flex flex-col items-center text-center">
      <p className="text-[11px] tracking-[0.22em] text-[#E8C56D] uppercase mb-1.5">
        Bonus celestial
      </p>
      <h2 className="font-serif-editorial text-3xl text-[#F7F0DE] mb-1">
        Constelación propia
      </h2>
      <p className="text-sm text-[#F7F0DE]/72 mb-4">
        {result
          ? 'Unida para siempre. También la guardaremos en tu cápsula PDF.'
          : 'Atrapa 5 estrellas fugaces para darle forma'}
      </p>

      <div className="relative w-full aspect-[4/3] rounded-3xl overflow-hidden bg-gradient-to-b from-[#070914] via-[#10122A] to-[#1A1533] border border-[#E8C56D]/25 shadow-2xl">
        {/* Background dim dust stars */}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
          {Array.from({ length: 24 }, (_, i) => (
            <circle
              key={i}
              cx={((i * 37 + 11) % 92) + 4}
              cy={((i * 53 + 17) % 88) + 6}
              r={i % 4 === 0 ? 0.55 : 0.35}
              fill="#F7F0DE"
              opacity={0.35}
            />
          ))}

          {/* Connected golden lines */}
          {caught.length > 1 &&
            caught.slice(1).map((pt, i) => (
              <line
                key={i}
                x1={caught[i].x}
                y1={caught[i].y}
                x2={pt.x}
                y2={pt.y}
                stroke="#F5D98E"
                strokeWidth="0.65"
                strokeOpacity="0.85"
              />
            ))}
          {result && caught.length >= 5 && (
            <line
              x1={caught[4].x}
              y1={caught[4].y}
              x2={caught[1].x}
              y2={caught[1].y}
              stroke="#E8C56D"
              strokeWidth="0.45"
              strokeDasharray="1.5 1.5"
              strokeOpacity="0.55"
            />
          )}

          {/* Caught stars */}
          {caught.map((st, idx) => (
            <g key={idx}>
              <circle cx={st.x} cy={st.y} r="3.4" fill="#F5D98E" opacity="0.22" />
              <circle cx={st.x} cy={st.y} r="1.45" fill="#FFF7DE" />
            </g>
          ))}
        </svg>

        {/* Active interactive shooting star button */}
        {!result && (
          <button
            type="button"
            onClick={handleCatch}
            aria-label="Atrapar estrella"
            className="absolute -translate-x-1/2 -translate-y-1/2 w-16 h-16 flex items-center justify-center cursor-pointer transition-all duration-300 group focus-visible:outline-none"
            style={{
              left: `${activeTarget.x}%`,
              top: `${activeTarget.y}%`,
            }}
          >
            <span className="absolute w-11 h-11 rounded-full bg-[#F5D98E]/20 animate-ping" />
            <span className="relative w-8 h-8 rounded-full bg-gradient-to-br from-[#FFF9E6] via-[#F5D98E] to-[#E8C56D] flex items-center justify-center shadow-[0_0_24px_rgba(245,217,142,0.95)] group-hover:scale-110 transition-transform">
              <Sparkles className="w-4 h-4 text-[#191206]" />
            </span>
          </button>
        )}

        {/* Counter overlay */}
        <div className="absolute top-3 right-3.5 text-xs font-semibold text-[#F5D98E] tabular-nums">
          {caught.length}/5
        </div>

        {/* Constellation names & timestamp after complete */}
        {result && (
          <div className="absolute inset-x-0 bottom-3 px-4 text-center animate-fade-up">
            <p className="font-handwriting text-2xl text-[#F5D98E] leading-none">
              {recipientName} &amp; {senderName}
            </p>
            <p className="text-[11px] text-[#F7F0DE]/70 mt-1">
              {result.formattedDate} · {result.formattedTime}
            </p>
          </div>
        )}
      </div>

      {result && (
        <button
          type="button"
          onClick={onContinue}
          className="mt-6 w-full py-3.5 px-6 rounded-2xl btn-champagne font-semibold text-sm cursor-pointer animate-fade-up"
        >
          Próxima campana →
        </button>
      )}
    </div>
  );
}

// =========================================================
// UVA 9 (PART 2): Design Padlock -> Place on Bridge -> Flying Key!
// =========================================================
interface BridgePadlockBonusProps {
  lock: LockConfig;
  dropped: boolean;
  labelKicker?: string;
  onSaveLock?: (custom: LockConfig) => void;
  onDrop: () => void;
  onBurst?: () => void;
  onContinue: () => void;
  continueLabel?: string;
}

export function BridgePadlockBonus({
  lock,
  dropped,
  labelKicker = 'Uva 9 · Nuestro candado en el puente',
  onSaveLock,
  onDrop,
  onBurst,
  onContinue,
  continueLabel = 'Próxima campana →',
}: BridgePadlockBonusProps) {
  const [phase, setPhase] = useState<'design' | 'bridge' | 'flying' | 'done'>(
    dropped ? 'done' : 'design'
  );
  const [lockName, setLockName] = useState(lock.message || 'Nuestro deseo 2027');
  const [initials, setInitials] = useState(lock.initials || 'S ♥ F');
  const [shape, setShape] = useState<LockShape>(lock.shape || 'heart');
  const [color, setColor] = useState<LockColor>(lock.color || 'gold');
  const [showRipple, setShowRipple] = useState(false);

  const activeConfig: LockConfig = {
    initials: initials.trim() || lock.initials || 'A ♥ B',
    shape,
    color,
    message: lockName.trim() || 'Siempre juntos',
  };

  const handlePlaceOnBridge = () => {
    sound.playStamp();
    onSaveLock?.(activeConfig);
    setPhase('bridge');
  };

  const handleFlyKey = () => {
    if (phase !== 'bridge') return;
    setPhase('flying');
    sound.playKeyDrop();
    setTimeout(() => {
      setShowRipple(true);
      onBurst?.();
    }, 1350);
    setTimeout(() => {
      setPhase('done');
      onDrop();
    }, 1820);
  };

  return (
    <div className="w-full max-w-md mx-auto flex flex-col items-center text-center">
      <p className="text-[11px] tracking-[0.22em] text-[#E8C56D] uppercase mb-1">
        {labelKicker}
      </p>
      <h2 className="font-serif-editorial italic text-3xl sm:text-4xl text-[#F7F0DE] mb-1">
        {phase === 'design'
          ? 'Diseña tu candado'
          : phase === 'done'
          ? 'Sellado sobre el puente'
          : 'Un candado sobre el río'}
      </h2>
      <p className="text-xs sm:text-sm text-[#F7F0DE]/72 mb-4">
        {phase === 'design'
          ? 'Elige su forma, color y ponle un nombre antes de colgarlo'
          : phase === 'bridge'
          ? '¡Ya está en el puente! Ahora haz volar la llave por el aire'
          : phase === 'flying'
          ? '¡Allá va la llave volando hacia el río...!'
          : 'La llave voló y descansa en el agua. Nadie podrá abrir lo nuestro.'}
      </p>

      {/* PHASE 1: Interactive Padlock Designer */}
      {phase === 'design' && (
        <div className="w-full space-y-4 animate-card-enter-unfold">
          <InteractiveTiltCard className="w-full">
            <div className="rounded-3xl bg-[#14122C]/92 border border-[#E8C56D]/35 p-5 animate-border-glow space-y-4">
              {/* Live floating padlock preview */}
              <div className="flex flex-col items-center justify-center py-2">
                <div className="animate-card-float drop-shadow-[0_14px_28px_rgba(232,197,109,0.3)]">
                  <PadlockSvg
                    initials={activeConfig.initials}
                    shape={activeConfig.shape}
                    color={activeConfig.color}
                    size={112}
                  />
                </div>
                <p className="font-serif-editorial italic text-xl text-[#F5D98E] mt-2">
                  «{activeConfig.message}»
                </p>
              </div>

              <div className="space-y-3 text-left">
                <div>
                  <label className="block text-[11px] tracking-wide text-[#F7F0DE]/70 mb-1">
                    Nombre del candado
                  </label>
                  <input
                    type="text"
                    maxLength={32}
                    value={lockName}
                    onChange={(e) => setLockName(e.target.value)}
                    placeholder="Ej: Promesa eterna, Siempre juntos..."
                    className="w-full rounded-xl bg-[#090C1C] border border-white/15 px-3.5 py-2.5 text-sm text-[#F7F0DE] placeholder:text-[#F7F0DE]/35 focus:border-[#E8C56D] outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] tracking-wide text-[#F7F0DE]/70 mb-1">
                      Iniciales
                    </label>
                    <input
                      type="text"
                      maxLength={9}
                      value={initials}
                      onChange={(e) => setInitials(e.target.value)}
                      placeholder="S ♥ F"
                      className="w-full rounded-xl bg-[#090C1C] border border-white/15 px-3 py-2 text-sm text-[#F7F0DE] focus:border-[#E8C56D] outline-none"
                    />
                  </div>

                  <div>
                    <span className="block text-[11px] tracking-wide text-[#F7F0DE]/70 mb-1">
                      Forma
                    </span>
                    <div className="flex gap-1.5">
                      {(['heart', 'square'] as LockShape[]).map((sh) => (
                        <button
                          key={sh}
                          type="button"
                          onClick={() => {
                            sound.playGrapeTap();
                            setShape(sh);
                          }}
                          className={`flex-1 py-2 rounded-xl text-xs cursor-pointer transition-all ${
                            shape === sh
                              ? 'bg-[#E8C56D] text-[#161108] font-semibold scale-[1.03]'
                              : 'bg-white/6 text-[#F7F0DE]/75 hover:bg-white/12'
                          }`}
                        >
                          {sh === 'heart' ? 'Corazón' : 'Cuadrado'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <span className="block text-[11px] tracking-wide text-[#F7F0DE]/70 mb-1.5">
                    Metal / Color
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {([
                      { id: 'gold', label: 'Dorado', bg: 'linear-gradient(135deg,#F7DF9B,#B88B2E)', text: '#241905' },
                      { id: 'silver', label: 'Plata', bg: 'linear-gradient(135deg,#F0F3F8,#9BA5B6)', text: '#1D2430' },
                      { id: 'red', label: 'Carmesí', bg: 'linear-gradient(135deg,#DF5A70,#8F1E33)', text: '#FFF4E6' },
                    ] as { id: LockColor; label: string; bg: string; text: string }[]).map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          sound.playGrapeTap();
                          setColor(c.id);
                        }}
                        className={`py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                          color === c.id ? 'ring-2 ring-[#F7F0DE] scale-[1.04]' : 'opacity-72 hover:opacity-100'
                        }`}
                        style={{ background: c.bg, color: c.text }}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </InteractiveTiltCard>

          <button
            type="button"
            onClick={handlePlaceOnBridge}
            className="w-full py-3.5 px-6 rounded-2xl btn-champagne font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            <span>Colocar candado en el puente →</span>
          </button>
        </div>
      )}

      {/* PHASE 2-4: Nocturnal Bridge + Snap Lock + Flying Key through the Air */}
      {phase !== 'design' && (
        <div className="w-full space-y-4 animate-card-enter-bloom">
          <div className="relative w-full aspect-[4/3] rounded-3xl overflow-hidden border border-[#E8C56D]/35 shadow-2xl bg-[#0D1022]">
            <img
              src={ASSETS.nocturnalBridge}
              alt="Puente nocturno iluminado sobre el río"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover opacity-82"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#090B18]/45 via-[#090B18]/20 to-[#090B18]/82" />

            {/* Subtle starry arc trajectory guide when waiting to launch key */}
            {phase === 'bridge' && (
              <svg
                viewBox="0 0 360 270"
                className="pointer-events-none absolute inset-0 w-full h-full opacity-55"
                aria-hidden="true"
              >
                <path
                  d="M 180 212 Q 250 55 292 248"
                  fill="none"
                  stroke="#F5D98E"
                  strokeWidth="1.5"
                  strokeDasharray="5 6"
                />
              </svg>
            )}

            {/* Hanging neighboring tiny silhouettes + newly placed snapping padlock */}
            <div className="absolute top-[16%] inset-x-0 flex items-end justify-center gap-8 sm:gap-10 px-4 pointer-events-none">
              <div className="opacity-45 translate-y-1">
                <PadlockSvg initials="M·L" shape="square" color="silver" size={38} />
              </div>
              <div className="relative z-10 animate-lock-snap">
                <PadlockSvg
                  initials={activeConfig.initials}
                  shape={activeConfig.shape}
                  color={activeConfig.color}
                  size={108}
                />
              </div>
              <div className="opacity-45 translate-y-2">
                <PadlockSvg initials="C·J" shape="heart" color="red" size={36} />
              </div>
            </div>

            {/* Engraved padlock name plaque neatly over bottom gradient */}
            <div className="absolute inset-x-0 bottom-3 text-center px-4 pointer-events-none animate-fade-up">
              <p className="font-serif-editorial italic text-lg sm:text-xl text-[#F7F0DE] leading-snug drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
                «{activeConfig.message}»
              </p>
              {phase === 'done' && (
                <span className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#A7D94B] drop-shadow">
                  <Check className="w-3.5 h-3.5" />
                  <span>Sellado sobre el puente</span>
                </span>
              )}
            </div>

            {/* Flying golden key soaring high across the night air */}
            {phase === 'flying' && (
              <div
                className="pointer-events-none absolute left-1/2 bottom-10 -translate-x-1/2 z-30 animate-key-fly-air"
                aria-hidden="true"
              >
                <div className="relative flex items-center justify-center">
                  <span className="absolute w-12 h-12 rounded-full bg-[#F5D98E]/40 blur-md" />
                  <KeyRound className="w-9 h-9 text-[#FFE48E] drop-shadow-[0_0_16px_rgba(255,222,122,0.95)]" />
                </div>
              </div>
            )}

            {/* Water ripple rings where the flying key lands */}
            {showRipple && (
              <>
                <span
                  className="absolute right-[18%] bottom-6 w-16 h-6 rounded-full border border-[#F5D98E]/85 animate-ripple-water pointer-events-none"
                />
                <span
                  className="absolute right-[18%] bottom-6 w-12 h-5 rounded-full border border-[#A86BF0]/75 animate-ripple-water pointer-events-none"
                  style={{ animationDelay: '0.25s' }}
                />
              </>
            )}
          </div>

          {/* Unclipped full-width action button cleanly outside the image container */}
          {phase === 'bridge' && (
            <div className="flex flex-col items-center gap-2.5">
              <button
                type="button"
                onClick={handleFlyKey}
                className="w-full py-3.5 px-6 rounded-2xl btn-champagne font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <KeyRound className="w-4 h-4" />
                <span>Hacer volar la llave al aire</span>
              </button>
              <button
                type="button"
                onClick={() => setPhase('design')}
                className="text-xs text-[#F7F0DE]/65 hover:text-[#F5D98E] underline underline-offset-4 cursor-pointer"
              >
                Cambiar diseño o nombre del candado
              </button>
            </div>
          )}

          {phase === 'flying' && (
            <p className="text-xs text-[#F5D98E] animate-pulse">
              La llave está volando hacia el río...
            </p>
          )}

          {phase === 'done' && (
            <button
              type="button"
              onClick={onContinue}
              className="w-full py-3.5 px-6 rounded-2xl btn-champagne font-semibold text-sm cursor-pointer animate-fade-up"
            >
              {continueLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// =========================================================
// UVA 9: Burn Paper Ritual with Animated Rising Little Flame
// =========================================================
interface BurnPaperRitualProps {
  text: string;
  burned: boolean;
  onBurn: () => void;
  onContinue: () => void;
  continueLabel?: string;
}

function LittleFlame({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const scaleClass = size === 'sm' ? 'scale-75' : size === 'lg' ? 'scale-125' : 'scale-100';
  return (
    <div className={`relative w-11 h-16 flex items-end justify-center pointer-events-none ${scaleClass}`}>
      {/* Outer warm orange glow halo */}
      <div
        className="absolute bottom-0 w-16 h-16 rounded-full blur-lg opacity-80 animate-flame-flicker"
        style={{ background: 'radial-gradient(circle, rgba(255,140,36,0.9) 0%, transparent 72%)' }}
      />
      {/* Outer flame tongue */}
      <div
        className="absolute bottom-0 w-9 h-14 animate-flame-flicker"
        style={{
          background: 'radial-gradient(ellipse at 50% 78%, #FF7714 0%, #E83C0C 62%, rgba(232,60,12,0) 100%)',
          borderRadius: '50% 50% 42% 42% / 72% 72% 28% 28%',
          transformOrigin: '50% 90%',
        }}
      />
      {/* Mid bright amber flame */}
      <div
        className="absolute bottom-1 w-6 h-10 animate-flame-flicker-fast"
        style={{
          background: 'radial-gradient(ellipse at 50% 78%, #FFD24C 0%, #FF8E1C 68%, rgba(255,142,28,0) 100%)',
          borderRadius: '50% 50% 42% 42% / 75% 75% 25% 25%',
          transformOrigin: '50% 92%',
        }}
      />
      {/* Inner incandescent white-gold core */}
      <div
        className="absolute bottom-1.5 w-3 h-5 animate-flame-flicker"
        style={{
          background: 'radial-gradient(ellipse at 50% 75%, #FFFDF2 0%, #FFE47A 75%, transparent 100%)',
          borderRadius: '50% 50% 45% 45% / 70% 70% 30% 30%',
        }}
      />
    </div>
  );
}

export function BurnPaperRitual({
  text,
  burned,
  onBurn,
  onContinue,
  continueLabel = 'Diseñar nuestro candado →',
}: BurnPaperRitualProps) {
  const [burning, setBurning] = useState(false);
  const [burnPct, setBurnPct] = useState(0); // 0 -> 100% consumed from bottom to top
  const [dragOffset, setDragOffset] = useState(0);
  const startYRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const triggerBurn = () => {
    if (burned || burning) return;
    setBurning(true);
    setBurnPct(0);
    sound.playPaperBurn();

    const start = performance.now();
    const duration = 2600;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, (elapsed / duration) * 100);
      setBurnPct(pct);
      if (pct < 100) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          onBurn();
          setBurning(false);
        }, 280);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (burned || burning) return;
    startYRef.current = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (startYRef.current === null || burned || burning) return;
    const dy = e.clientY - startYRef.current;
    if (dy < 0) {
      setDragOffset(Math.max(dy, -110));
      if (dy < -55) {
        startYRef.current = null;
        setDragOffset(0);
        triggerBurn();
      }
    }
  };

  const handlePointerUp = () => {
    startYRef.current = null;
    setDragOffset(0);
  };

  // Remaining unburned height percentage from the top
  const remainPct = Math.max(0, 100 - burnPct);

  return (
    <div className="w-full max-w-md mx-auto flex flex-col items-center text-center">
      <p className="text-[11px] tracking-[0.22em] text-[#F0AE65] uppercase mb-3">
        Uva 9 · Lo que dejamos atrás
      </p>

      {!burned ? (
        <>
          <div className="relative w-full pt-2 pb-10">
            {/* Unburned parchment card masked by rising burn clip-path */}
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onClick={() => !burning && triggerBurn()}
              style={{
                touchAction: 'none',
                transform: `translateY(${dragOffset}px)`,
                clipPath: burning ? `inset(0% 0% ${burnPct}% 0% round 16px)` : 'inset(0% 0% 0% 0% round 16px)',
                transition: dragOffset === 0 ? 'transform 250ms ease' : 'none',
              }}
              className={`relative w-full rounded-2xl parchment-surface p-7 sm:p-8 cursor-pointer select-none overflow-hidden shadow-2xl ${
                burning ? '' : 'animate-border-glow'
              }`}
            >
              <p className="text-[11px] tracking-[0.22em] text-[#8B5E34] font-semibold mb-4">
                LO QUE SE QUEDA EN 2026
              </p>
              <p className="font-serif-editorial italic text-2xl sm:text-[1.75rem] text-[#2A1D14] leading-relaxed">
                {text}
              </p>

              <div className="mt-6 flex items-center justify-center gap-1.5 text-xs text-[#9C5D2A]">
                <Flame className="w-4 h-4 animate-flame-flicker" />
                <span>{burning ? 'Ardiendo con brasas doradas...' : 'Desliza hacia arriba o toca para quemarlo'}</span>
              </div>

              {/* Heat tint spreading just above the burn line */}
              {burning && (
                <div
                  className="pointer-events-none absolute inset-x-0 h-20"
                  style={{
                    bottom: `${burnPct - 2}%`,
                    background:
                      'linear-gradient(to top, rgba(35,16,6,0.92) 0%, rgba(196,72,12,0.72) 22%, rgba(255,172,56,0.35) 55%, transparent 100%)',
                  }}
                />
              )}
            </div>

            {/* Active traveling fire front + licking little flames + glowing ember rim */}
            {burning && burnPct > 0 && burnPct < 99 && (
              <div
                className="pointer-events-none absolute inset-x-0 flex items-end justify-around px-3 z-20"
                style={{
                  top: `calc(${remainPct}% - 34px)`,
                }}
              >
                {/* Glowing incandescent charred line */}
                <div
                  className="absolute inset-x-1 bottom-2 h-3 rounded-full blur-[3px]"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(255,112,24,0.6), #FFD56B, #FF5A14, #FFCA52, rgba(255,112,24,0.6))',
                  }}
                />
                <LittleFlame size="sm" />
                <LittleFlame size="lg" />
                <LittleFlame size="md" />
                <LittleFlame size="lg" />
                <LittleFlame size="sm" />
              </div>
            )}

            {/* Rising smoke wisps & bright sparks flying off the fire front */}
            {burning && (
              <div
                className="pointer-events-none absolute inset-x-0 z-30"
                style={{ top: `calc(${remainPct}% - 44px)` }}
                aria-hidden="true"
              >
                {Array.from({ length: 16 }, (_, i) => (
                  <span
                    key={`spark-${i}`}
                    className="absolute rounded-full"
                    style={{
                      left: `${8 + ((i * 6) % 84)}%`,
                      width: i % 3 === 0 ? '6px' : '3.5px',
                      height: i % 3 === 0 ? '6px' : '3.5px',
                      backgroundColor: i % 2 === 0 ? '#FFE074' : '#FF7B24',
                      boxShadow: '0 0 10px rgba(255, 160, 48, 0.95)',
                      ['--dx' as string]: `${((i % 7) - 3) * 16}px`,
                      animation: `emberRise ${0.75 + (i % 4) * 0.18}s ease-out infinite`,
                      animationDelay: `${(i % 5) * 0.11}s`,
                    }}
                  />
                ))}
                {[18, 45, 74].map((leftPct, i) => (
                  <span
                    key={`smoke-${i}`}
                    className="absolute w-14 h-14 rounded-full bg-[#3B2A22]/35 blur-xl animate-smoke-rise"
                    style={{
                      left: `${leftPct}%`,
                      animationDelay: `${i * 0.28}s`,
                    }}
                  />
                ))}
              </div>
            )}

            {/* Waiting gentle pilot flame at bottom center before igniting */}
            {!burning && (
              <div className="absolute left-1/2 -translate-x-1/2 bottom-0 z-20 flex flex-col items-center">
                <button
                  type="button"
                  onClick={triggerBurn}
                  aria-label="Acercar la llama para quemar el papel"
                  className="cursor-pointer hover:scale-110 active:scale-95 transition-transform focus-visible:outline-none"
                >
                  <LittleFlame size="md" />
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={triggerBurn}
            disabled={burning}
            className="mt-2 w-full py-3.5 px-6 rounded-2xl btn-latent-fire text-[#1C0E04] font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Flame className="w-4 h-4 animate-flame-flicker" />
            <span>{burning ? 'El fuego lo está quemando...' : 'Encender la llama y soltar 2026'}</span>
          </button>
        </>
      ) : (
        <div className="w-full space-y-5 animate-card-enter-bloom">
          <InteractiveTiltCard className="w-full">
            <div className="w-full py-10 px-6 rounded-3xl bg-[#16142C]/82 border border-[#E8C56D]/35 animate-card-float animate-border-glow space-y-4 shadow-2xl">
              <div className="text-5xl animate-float-slow">🕊️</div>
              <h3 className="font-serif-editorial italic text-3xl text-[#F7F0DE] leading-snug">
                Hecho. Eso se queda en 2026.
              </h3>
              <p className="text-sm text-[#F7F0DE]/75">
                Ya solo quedan cenizas doradas. Ahora diseñen su candado para el puente.
              </p>
            </div>
          </InteractiveTiltCard>
          <button
            type="button"
            onClick={onContinue}
            className="w-full py-3.5 px-6 rounded-2xl btn-champagne font-semibold text-sm cursor-pointer"
          >
            {continueLabel}
          </button>
        </div>
      )}
    </div>
  );
}

// =========================================================
// UVA 11: Parchment Promise with Tactile Signature Canvas
// =========================================================
interface SignaturePromiseCardProps {
  promiseText: string;
  senderName: string;
  existingSignature: string | null;
  onSeal: (dataUrl: string) => void;
  onContinue: () => void;
}

export function SignaturePromiseCard({
  promiseText,
  senderName,
  existingSignature,
  onSeal,
  onContinue,
}: SignaturePromiseCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const [hasStroke, setHasStroke] = useState(Boolean(existingSignature));
  const [sealed, setSealed] = useState(Boolean(existingSignature));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.strokeStyle = '#2A1D14';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (existingSignature) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      img.src = existingSignature;
    }
  }, [existingSignature]);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handleDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (sealed) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    drawingRef.current = true;
    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || sealed) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    setHasStroke(true);
  };

  const handleUp = () => {
    drawingRef.current = false;
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasStroke(false);
    setSealed(false);
  };

  const handleSeal = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasStroke) return;
    sound.playStamp();
    const dataUrl = canvas.toDataURL('image/png');
    setSealed(true);
    onSeal(dataUrl);
  };

  return (
    <div className="w-full max-w-md mx-auto flex flex-col items-center">
      <p className="text-[11px] tracking-[0.22em] text-[#E8C56D] uppercase mb-2">
        Uva 11 · Una promesa
      </p>

      <div className="relative w-full rounded-2xl parchment-surface p-6 sm:p-7 animate-border-glow transition-shadow duration-500">
        <p className="text-[11px] tracking-[0.22em] text-[#7D6538] font-semibold text-center mb-3">
          PROMESA · 2027
        </p>
        <p className="font-serif-editorial italic text-2xl text-[#1F1710] text-center leading-relaxed mb-4">
          «{promiseText}»
        </p>
        <p className="font-handwriting text-xl text-[#7D6538] text-right mb-4">
          – {senderName}
        </p>

        {/* Tactile signature pad */}
        <div className="relative border-t border-b border-dashed border-[#A68A55]/50 py-2">
          <canvas
            ref={canvasRef}
            width={480}
            height={140}
            onPointerDown={handleDown}
            onPointerMove={handleMove}
            onPointerUp={handleUp}
            onPointerCancel={handleUp}
            style={{ touchAction: 'none' }}
            className={`w-full h-28 rounded-lg ${sealed ? 'pointer-events-none' : 'cursor-crosshair bg-white/35'}`}
          />
          {!hasStroke && (
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-[#8C7753]/75">
              Firma aquí con tu dedo para sellar el pacto
            </span>
          )}

          {/* Wax seal drop when sealed */}
          {sealed && (
            <div
              className="absolute right-3 bottom-2 w-16 h-16 rounded-full flex items-center justify-center animate-stamp-slam shadow-xl"
              style={{
                background: 'radial-gradient(circle at 35% 30%, #E05368 0%, #A91E35 68%, #6D1120 100%)',
                border: '2px solid rgba(255, 214, 219, 0.45)',
              }}
            >
              <Heart className="w-7 h-7 text-[#F5D98E] fill-[#F5D98E]" />
            </div>
          )}
        </div>

        <div className="mt-4 flex items-center gap-2.5">
          {!sealed ? (
            <>
              <button
                type="button"
                onClick={handleClear}
                className="px-3.5 py-2.5 rounded-xl border border-[#8B6F3E]/35 text-[#6E562F] text-xs font-medium flex items-center gap-1.5 cursor-pointer hover:bg-black/5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Rehacer</span>
              </button>
              <button
                type="button"
                disabled={!hasStroke}
                onClick={handleSeal}
                className="flex-1 py-2.5 px-4 rounded-xl bg-[#7A182B] hover:bg-[#911D34] disabled:opacity-40 text-[#FBF0D9] text-sm font-semibold cursor-pointer transition-colors"
              >
                Sellar la promesa
              </button>
            </>
          ) : (
            <div className="w-full flex items-center justify-center gap-1.5 text-sm font-semibold text-[#7A182B]">
              <Check className="w-4 h-4" />
              <span>Promesa sellada ✓</span>
            </div>
          )}
        </div>
      </div>

      {sealed && (
        <button
          type="button"
          onClick={onContinue}
          className="mt-6 w-full py-3.5 px-6 rounded-2xl btn-champagne font-semibold text-sm cursor-pointer animate-fade-up"
        >
          Próxima campana →
        </button>
      )}
    </div>
  );
}

// =========================================================
// FINAL TOAST: Two interactive bubbling champagne flutes
// =========================================================
interface ChampagneToastSceneProps {
  recipientName: string;
  senderName: string;
  toastText: string;
  clinked: boolean;
  onClink: () => void;
  onFinish: () => void;
}

export function ChampagneToastScene({
  recipientName,
  senderName,
  toastText,
  clinked,
  onClink,
  onFinish,
}: ChampagneToastSceneProps) {
  const [pull, setPull] = useState(clinked ? 1 : 0); // 0 = apart, 1 = clinked
  const [flash, setFlash] = useState(false);
  const draggingRef = useRef(false);
  const startXRef = useRef<number>(0);

  const triggerClink = () => {
    if (clinked) return;
    setPull(1);
    setFlash(true);
    sound.playGlassClink();
    onClink();
    setTimeout(() => setFlash(false), 750);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (clinked) return;
    draggingRef.current = true;
    startXRef.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingRef.current || clinked) return;
    const dx = Math.abs(e.clientX - startXRef.current);
    const nextPull = Math.min(1, dx / 95);
    setPull(nextPull);
    if (nextPull >= 0.82) {
      draggingRef.current = false;
      triggerClink();
    }
  };

  const handlePointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (pull > 0.55) {
      triggerClink();
    } else {
      setPull(0);
    }
  };

  const renderFlute = (side: 'left' | 'right', name: string) => {
    const isLeft = side === 'left';
    const shift = isLeft ? pull * 42 : -pull * 42;
    const rot = isLeft ? pull * 16 : -pull * 16;

    return (
      <div
        className="flex flex-col items-center select-none"
        style={{
          transform: `translateX(${shift}px) rotate(${rot}deg)`,
          transition: draggingRef.current ? 'none' : 'transform 520ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <div className="relative w-24 h-44 flex flex-col items-center justify-end">
          <svg viewBox="0 0 80 160" className="w-20 h-40 drop-shadow-[0_0_20px_rgba(232,197,109,0.28)]">
            <defs>
              <linearGradient id={`champ-${side}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FBEAB8" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#C99732" stopOpacity="0.88" />
              </linearGradient>
            </defs>
            {/* Glass bowl */}
            <path
              d="M22 14 H58 L54 74 C53 86, 47 93, 40 93 C33 93, 27 86, 26 74 Z"
              fill="rgba(255,255,255,0.08)"
              stroke="rgba(247,240,222,0.72)"
              strokeWidth="2"
            />
            {/* Golden champagne liquid */}
            <path
              d="M25.2 38 H54.8 L52.6 74 C51.8 84, 46.2 90, 40 90 C33.8 90, 28.2 84, 27.4 74 Z"
              fill={`url(#champ-${side})`}
            />
            {/* Rising bubbles */}
            <circle cx="34" cy="68" r="1.5" fill="#FFF9E6">
              <animate attributeName="cy" values="84;40" dur="2.1s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.9;0" dur="2.1s" repeatCount="indefinite" />
            </circle>
            <circle cx="43" cy="76" r="1.2" fill="#FFF9E6">
              <animate attributeName="cy" values="86;42" dur="1.7s" begin="0.5s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.9;0" dur="1.7s" begin="0.5s" repeatCount="indefinite" />
            </circle>
            <circle cx="48" cy="62" r="1.3" fill="#FFF9E6">
              <animate attributeName="cy" values="82;41" dur="2.4s" begin="1s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.9;0" dur="2.4s" begin="1s" repeatCount="indefinite" />
            </circle>
            {/* Glass rim reflection */}
            <line x1="29" y1="22" x2="31" y2="72" stroke="white" strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />
            {/* Stem & base */}
            <line x1="40" y1="93" x2="40" y2="146" stroke="rgba(247,240,222,0.72)" strokeWidth="2.4" />
            <ellipse cx="40" cy="148" rx="18" ry="4" fill="rgba(247,240,222,0.22)" stroke="rgba(247,240,222,0.72)" strokeWidth="1.8" />
          </svg>
        </div>
        <span className="font-handwriting text-2xl text-[#F5D98E] mt-2">
          {name}
        </span>
      </div>
    );
  };

  return (
    <div className="w-full max-w-md mx-auto flex flex-col items-center text-center">
      <p className="text-[11px] tracking-[0.26em] text-[#E8C56D] uppercase mb-2">
        Medianoche · 00:00
      </p>
      <h2 className="font-serif-editorial italic text-5xl text-[#F7F0DE] mb-3">
        un brindis.
      </h2>
      <p className="text-sm text-[#F7F0DE]/70 mb-8">
        {clinked
          ? '¡Chin, chin! Que sea un año inolvidable.'
          : 'Arrastra tu copa hasta la suya (o tócalas) 🥂'}
      </p>

      {/* Interactive clinking arena */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onClick={() => !clinked && triggerClink()}
        style={{ touchAction: 'none' }}
        className="relative w-full py-6 flex items-center justify-center gap-12 cursor-pointer"
      >
        {/* Warm golden bokeh glow flash on clink */}
        {flash && (
          <div
            className="absolute inset-0 rounded-full pointer-events-none"
            style={{
              background: 'radial-gradient(circle, rgba(255,232,163,0.78) 0%, transparent 65%)',
              animation: 'fadeUp 0.7s ease-out reverse forwards',
            }}
          />
        )}

        {clinked && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2 text-[#F5D98E] animate-fade-up">
            <Sparkles className="w-7 h-7" />
          </div>
        )}

        {renderFlute('left', senderName)}
        {renderFlute('right', recipientName)}
      </div>

      {clinked && (
        <div className="mt-8 w-full space-y-6 animate-fade-up">
          <div className="rounded-2xl bg-[#16142C]/80 border border-[#E8C56D]/30 px-5 py-4">
            <p className="text-[11px] tracking-[0.2em] text-[#E8C56D] uppercase mb-1">
              {senderName} brinda
            </p>
            <p className="font-serif-editorial italic text-2xl text-[#F7F0DE] leading-snug">
              «{toastText || 'Por un 2027 lleno de amor y luz'}»
            </p>
          </div>
          <button
            type="button"
            onClick={onFinish}
            className="w-full py-4 px-6 rounded-2xl btn-champagne text-base font-semibold cursor-pointer"
          >
            🥂 ¡Feliz 2027!
          </button>
        </div>
      )}
    </div>
  );
}
