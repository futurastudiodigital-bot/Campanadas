import { useRef, useState } from 'react';
import { Camera, Loader2, RefreshCw, Sparkles, Trash2 } from 'lucide-react';
import { compressImageFile } from '../lib/storage';
import { sound } from '../lib/audio';
import { InteractiveTiltCard } from './InteractiveTiltCard';

interface FinalPhotoMemorySceneProps {
  recipientName: string;
  senderName: string;
  photoDataUrl?: string;
  caption?: string;
  onChangePhoto: (dataUrl: string | undefined) => void;
  onChangeCaption: (caption: string) => void;
  onBurst: () => void;
  onContinue: () => void;
}

const BOKEH_ORBS = [
  { left: '8%', top: '12%', size: 68, color: 'rgba(245, 217, 142, 0.22)', dur: '6.2s', delay: '0s', bx: '14px', by: '-18px' },
  { left: '78%', top: '18%', size: 54, color: 'rgba(168, 107, 240, 0.24)', dur: '5.4s', delay: '0.8s', bx: '-12px', by: '-14px' },
  { left: '16%', top: '76%', size: 46, color: 'rgba(167, 217, 75, 0.16)', dur: '6.8s', delay: '1.3s', bx: '10px', by: '12px' },
  { left: '82%', top: '70%', size: 72, color: 'rgba(232, 197, 109, 0.19)', dur: '7.2s', delay: '0.4s', bx: '-16px', by: '10px' },
  { left: '50%', top: '8%', size: 36, color: 'rgba(255, 242, 200, 0.2)', dur: '4.9s', delay: '1.8s', bx: '8px', by: '-12px' },
];

const BURST_SPARKLES = Array.from({ length: 14 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2;
  const dist = 95 + (i % 3) * 32;
  return {
    id: i,
    sx: `${Math.round(Math.cos(angle) * dist)}px`,
    sy: `${Math.round(Math.sin(angle) * dist)}px`,
    size: i % 3 === 0 ? 11 : 7,
    color: i % 2 === 0 ? '#F5D98E' : i % 3 === 0 ? '#C69BFF' : '#FFFFFF',
    delay: `${(i % 4) * 55}ms`,
  };
});

export function FinalPhotoMemoryScene({
  recipientName,
  senderName,
  photoDataUrl,
  caption = '',
  onChangePhoto,
  onChangeCaption,
  onBurst,
  onContinue,
}: FinalPhotoMemorySceneProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [revealKey, setRevealKey] = useState(0);
  const [showSparkleBurst, setShowSparkleBurst] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError('');
    setLoading(true);
    try {
      const compressed = await compressImageFile(file, 900, 0.78);
      onChangePhoto(compressed);
      setRevealKey((k) => k + 1);
      setShowSparkleBurst(true);
      onBurst();
      sound.playLanternLight();
      window.setTimeout(() => setShowSparkleBurst(false), 1300);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No pudimos cargar esa foto.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative w-full max-w-md flex flex-col items-center text-center space-y-5">
      {/* Ambient floating golden & violet bokeh orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
        {BOKEH_ORBS.map((orb, idx) => (
          <span
            key={idx}
            className="absolute rounded-full blur-2xl animate-bokeh-drift"
            style={
              {
                left: orb.left,
                top: orb.top,
                width: `${orb.size}px`,
                height: `${orb.size}px`,
                backgroundColor: orb.color,
                '--bdur': orb.dur,
                '--bdelay': orb.delay,
                '--bx': orb.bx,
                '--by': orb.by,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          void handleFile(e.target.files?.[0]);
          e.currentTarget.value = '';
        }}
      />

      {/* Editorial heading */}
      <div className="relative z-10 space-y-1.5">
        <p className="text-[11px] tracking-[0.26em] text-[#F5D98E] font-semibold uppercase flex items-center justify-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Antes del brindis</span>
        </p>
        <h2 className="font-serif-editorial italic text-[2rem] sm:text-[2.25rem] leading-tight text-[#F7F0DE]">
          Una última foto juntos
        </h2>
        <p className="text-xs sm:text-sm text-[#F7F0DE]/70 max-w-xs mx-auto leading-relaxed">
          {photoDataUrl
            ? `Un recuerdo mágico de ${recipientName} y ${senderName} para guardar antes de chocar las copas.`
            : 'Sube una foto más de esta noche para revelarla con magia antes del brindis (opcional).'}
        </p>
      </div>

      {/* Central Polaroid stage */}
      <div className="relative z-10 w-full flex flex-col items-center">
        {/* Soft rotating golden halo behind the Polaroid */}
        <div
          aria-hidden="true"
          className="absolute -inset-6 rounded-full opacity-45 blur-2xl pointer-events-none animate-halo-spin"
          style={{
            background:
              'conic-gradient(from 0deg, rgba(245,217,142,0.38), rgba(168,107,240,0.28), rgba(245,217,142,0.08), rgba(167,217,75,0.22), rgba(245,217,142,0.38))',
          }}
        />

        {/* Outward sparkle burst right after uploading */}
        {showSparkleBurst && (
          <div className="pointer-events-none absolute inset-0 z-30" aria-hidden="true">
            {BURST_SPARKLES.map((sp) => (
              <span
                key={`${revealKey}-${sp.id}`}
                className="absolute left-1/2 top-1/2 rounded-full animate-sparkle-burst"
                style={
                  {
                    width: `${sp.size}px`,
                    height: `${sp.size}px`,
                    backgroundColor: sp.color,
                    boxShadow: `0 0 12px ${sp.color}`,
                    animationDelay: sp.delay,
                    '--sx': sp.sx,
                    '--sy': sp.sy,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        )}

        {photoDataUrl ? (
          <InteractiveTiltCard className="relative z-10 w-full max-w-[290px]">
            <div
              key={`polaroid-${revealKey}`}
              className="rounded-2xl bg-[#FBF6E8] p-3.5 pb-4 shadow-[0_26px_64px_rgba(0,0,0,0.62)] border border-[#E8C56D]/60 animate-card-enter-bloom"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#121024]">
                <img
                  src={photoDataUrl}
                  alt="Última foto antes del brindis"
                  className="w-full h-full object-cover animate-polaroid-develop"
                />
                {/* Shimmering diagonal light sweep */}
                <span
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none animate-photo-sweep"
                  style={{
                    background:
                      'linear-gradient(110deg, transparent 25%, rgba(255,248,220,0.58) 50%, transparent 75%)',
                  }}
                />
              </div>

              <input
                type="text"
                maxLength={44}
                value={caption}
                onChange={(e) => onChangeCaption(e.target.value)}
                placeholder="Nuestro instante antes de brindar ✨"
                aria-label="Pie de foto"
                className="w-full mt-3 bg-transparent text-center font-handwriting text-2xl text-[#332718] placeholder:text-[#332718]/45 outline-none"
              />
            </div>
          </InteractiveTiltCard>
        ) : (
          <button
            type="button"
            disabled={loading}
            onClick={() => fileRef.current?.click()}
            className="relative z-10 w-full max-w-[290px] rounded-2xl bg-[#181430]/82 hover:bg-[#211B40]/90 border-2 border-dashed border-[#E8C56D]/50 hover:border-[#F5D98E]/80 p-7 flex flex-col items-center justify-center gap-3 shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-md transition-all active:scale-[0.98] cursor-pointer group"
          >
            <div className="w-16 h-16 rounded-full bg-[#E8C56D]/16 border border-[#E8C56D]/45 flex items-center justify-center text-[#F5D98E] group-hover:scale-105 transition-transform animate-latent-pulse">
              {loading ? (
                <Loader2 className="w-7 h-7 animate-spin" />
              ) : (
                <Camera className="w-7 h-7" />
              )}
            </div>
            <div className="space-y-1">
              <p className="font-serif-editorial text-2xl text-[#F7F0DE]">
                {loading ? 'Revelando magia…' : 'Subir una foto más'}
              </p>
              <p className="text-[11px] text-[#F7F0DE]/60">
                Aparecerá animada y se guardará en tu cápsula PDF
              </p>
            </div>
          </button>
        )}

        {error && (
          <p className="relative z-10 mt-3 text-xs text-rose-300 bg-rose-500/15 border border-rose-400/35 rounded-xl px-3 py-2">
            {error}
          </p>
        )}

        {photoDataUrl && (
          <div className="relative z-10 flex items-center gap-2 mt-3.5">
            <button
              type="button"
              disabled={loading}
              onClick={() => fileRef.current?.click()}
              className="px-3.5 py-2 rounded-full bg-white/8 hover:bg-white/14 border border-white/15 text-xs text-[#F7F0DE]/85 flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#E8C56D]" />
              <span>Cambiar foto</span>
            </button>
            <button
              type="button"
              onClick={() => onChangePhoto(undefined)}
              className="px-3.5 py-2 rounded-full bg-white/6 hover:bg-rose-500/15 border border-white/12 hover:border-rose-400/40 text-xs text-[#F7F0DE]/70 hover:text-rose-200 flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Quitar</span>
            </button>
          </div>
        )}
      </div>

      {/* Continue CTA straight into champagne toast */}
      <div className="relative z-10 w-full pt-2 space-y-2">
        <button
          type="button"
          onClick={() => {
            sound.playGrapeTap();
            onBurst();
            onContinue();
          }}
          className="w-full py-4 px-6 rounded-2xl btn-champagne text-base font-semibold cursor-pointer"
        >
          {photoDataUrl ? '🥂 Ir al brindis →' : 'Seguir al brindis 🥂'}
        </button>
      </div>
    </div>
  );
}
