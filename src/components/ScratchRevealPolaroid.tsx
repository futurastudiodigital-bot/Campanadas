import { useEffect, useRef, useState } from 'react';
import { Camera, Sparkles } from 'lucide-react';
import { sound } from '../lib/audio';

interface ScratchRevealPolaroidProps {
  photoDataUrl?: string;
  caption: string;
  recipientName: string;
  senderName: string;
  onRevealed: () => void;
}

export function ScratchRevealPolaroid({
  photoDataUrl,
  caption,
  recipientName,
  senderName,
  onRevealed,
}: ScratchRevealPolaroidProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scratchingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const [progress, setProgress] = useState(0);
  const [revealed, setRevealed] = useState(false);

  // Paint the dreamy blurred/frosted veil over the canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    const paintFrostOverlay = () => {
      // Soft luminous foggy frosting
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, 'rgba(32, 24, 58, 0.72)');
      grad.addColorStop(0.5, 'rgba(48, 36, 78, 0.65)');
      grad.addColorStop(1, 'rgba(24, 18, 44, 0.78)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle golden stardust speckles on the fog
      for (let i = 0; i < 48; i++) {
        const sx = ((i * 73 + 19) % w);
        const sy = ((i * 97 + 31) % h);
        const r = i % 5 === 0 ? 2.4 : 1.3;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fillStyle = i % 3 === 0 ? 'rgba(245, 217, 142, 0.65)' : 'rgba(255, 248, 232, 0.42)';
        ctx.fill();
      }
    };

    if (photoDataUrl) {
      const img = new Image();
      if (/^https?:\/\//i.test(photoDataUrl) && !photoDataUrl.startsWith(window.location.origin)) {
        img.crossOrigin = 'anonymous';
      }
      img.onload = () => {
        ctx.clearRect(0, 0, w, h);
        // Draw heavily blurred version of the actual photo as the top scratch layer
        ctx.save();
        ctx.filter = 'blur(22px) brightness(0.78) saturate(1.15)';
        // Cover fit math
        const imgRatio = img.width / img.height;
        const boxRatio = w / h;
        let dw = w;
        let dh = h;
        let dx = 0;
        let dy = 0;
        if (imgRatio > boxRatio) {
          dh = h;
          dw = h * imgRatio;
          dx = -(dw - w) / 2;
        } else {
          dw = w;
          dh = w / imgRatio;
          dy = -(dh - h) / 2;
        }
        ctx.drawImage(img, dx - 20, dy - 20, dw + 40, dh + 40);
        ctx.restore();
        paintFrostOverlay();
      };
      img.onerror = () => {
        paintFrostOverlay();
      };
      img.src = photoDataUrl;
    } else {
      paintFrostOverlay();
    }
  }, [photoDataUrl]);

  const measureClearedPercent = () => {
    const canvas = canvasRef.current;
    if (!canvas) return 0;
    const ctx = canvas.getContext('2d');
    if (!ctx) return 0;
    try {
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let transparent = 0;
      // Sample every 16th pixel for instant responsiveness
      const step = 16 * 4;
      let total = 0;
      for (let i = 3; i < data.length; i += step) {
        total++;
        if (data[i] < 40) transparent++;
      }
      return total === 0 ? 0 : Math.round((transparent / total) * 100);
    } catch {
      return Math.min(100, progress + 12);
    }
  };

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const eraseAt = (x: number, y: number) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    const prev = lastPointRef.current;
    if (prev) {
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(x, y);
      ctx.lineWidth = 68;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
    const rad = ctx.createRadialGradient(x, y, 8, x, y, 38);
    rad.addColorStop(0, 'rgba(0,0,0,1)');
    rad.addColorStop(0.75, 'rgba(0,0,0,0.9)');
    rad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rad;
    ctx.beginPath();
    ctx.arc(x, y, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    lastPointRef.current = { x, y };
  };

  const finishReveal = () => {
    if (revealed) return;
    setRevealed(true);
    setProgress(100);
    sound.playStarCatch(4);
    onRevealed();
  };

  const handleDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (revealed) return;
    scratchingRef.current = true;
    lastPointRef.current = null;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getCanvasPoint(e);
    eraseAt(pt.x, pt.y);
  };

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!scratchingRef.current || revealed) return;
    const pt = getCanvasPoint(e);
    eraseAt(pt.x, pt.y);
    const pct = measureClearedPercent();
    setProgress(pct);
    if (pct >= 46) {
      scratchingRef.current = false;
      finishReveal();
    }
  };

  const handleUp = () => {
    scratchingRef.current = false;
    lastPointRef.current = null;
    if (!revealed) {
      const pct = measureClearedPercent();
      setProgress(pct);
      if (pct >= 46) finishReveal();
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      {photoDataUrl ? (
        <div
          className={`w-full max-w-[340px] bg-[#FAF6EC] text-[#261E16] p-4 pb-6 rounded-sm shadow-[0_26px_60px_rgba(0,0,0,0.58)] transition-all duration-700 ${
            revealed ? 'rotate-0 scale-[1.02]' : '-rotate-2'
          }`}
        >
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#151225] select-none">
            {/* Crystal clear underlying photo */}
            <img
              src={photoDataUrl}
              alt="Nuestro momento favorito de 2026"
              referrerPolicy="no-referrer"
              draggable={false}
              className={`w-full h-full object-cover transition-transform duration-1000 ${
                revealed ? 'scale-100' : 'scale-105'
              }`}
            />

            {/* Scratchable blurred/frosted top veil */}
            <canvas
              ref={canvasRef}
              width={400}
              height={300}
              onPointerDown={handleDown}
              onPointerMove={handleMove}
              onPointerUp={handleUp}
              onPointerCancel={handleUp}
              style={{ touchAction: 'none' }}
              className={`absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing transition-opacity duration-700 ${
                revealed ? 'opacity-0 pointer-events-none' : 'opacity-100'
              }`}
            />

            {/* Initial floating instruction overlay before scratching */}
            {!revealed && progress < 8 && (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-4">
                <span className="w-12 h-12 rounded-full bg-[#16142C]/65 backdrop-blur-sm border border-[#F5D98E]/50 flex items-center justify-center text-[#F5D98E] mb-2.5 animate-latent-pulse">
                  <Sparkles className="w-5 h-5" />
                </span>
                <p className="text-xs font-medium text-[#FFF8E4] tracking-wide drop-shadow">
                  Frota la foto con tu dedo
                </p>
                <p className="text-[11px] text-[#F5D98E]/85 mt-0.5 drop-shadow">
                  para revelar nuestro recuerdo ✨
                </p>
              </div>
            )}

            {/* Golden sparkle shimmer on completion */}
            {revealed && (
              <div
                className="pointer-events-none absolute inset-0 animate-photo-flash"
                style={{
                  background:
                    'linear-gradient(125deg, transparent 20%, rgba(255,246,214,0.65) 50%, transparent 80%)',
                }}
              />
            )}
          </div>

          <p
            className={`font-handwriting text-2xl text-center leading-snug mt-4 px-1 transition-all duration-700 ${
              revealed ? 'opacity-100 translate-y-0' : 'opacity-45 blur-[2px] translate-y-1'
            }`}
          >
            {caption}
          </p>
          <p className="text-[10px] tracking-[0.2em] text-[#7D6C54] text-center mt-2">
            2026 · {recipientName.toUpperCase()} &amp; {senderName.toUpperCase()}
          </p>
        </div>
      ) : (
        /* If no photo was uploaded, still give the tactile frosted-reveal card experience! */
        <div className="relative w-full rounded-3xl overflow-hidden bg-[#16142C]/92 border border-[#F0AE65]/35 p-8 text-center shadow-2xl select-none">
          <div className="w-12 h-12 rounded-full bg-[#F0AE65]/15 text-[#F0AE65] flex items-center justify-center mx-auto mb-4">
            <Camera className="w-6 h-6" />
          </div>
          <p className="font-serif-editorial italic text-2xl sm:text-3xl text-[#F7F0DE] leading-relaxed">
            «{caption}»
          </p>
          <p className="text-xs tracking-[0.2em] text-[#F0AE65]/75 mt-5 uppercase">
            Recuerdo guardado · 2026
          </p>

          <canvas
            ref={canvasRef}
            width={420}
            height={260}
            onPointerDown={handleDown}
            onPointerMove={handleMove}
            onPointerUp={handleUp}
            onPointerCancel={handleUp}
            style={{ touchAction: 'none' }}
            className={`absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing transition-opacity duration-700 ${
              revealed ? 'opacity-0 pointer-events-none' : 'opacity-100'
            }`}
          />

          {!revealed && progress < 8 && (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6">
              <Sparkles className="w-6 h-6 text-[#F5D98E] mb-2 animate-latent-pulse" />
              <p className="text-sm font-medium text-[#FFF8E4]">
                Frota para revelar el recuerdo de 2026
              </p>
            </div>
          )}
        </div>
      )}

      {/* Subtle progress cue + quick reveal accessibility button */}
      {!revealed && (
        <div className="mt-4 flex flex-col items-center gap-2">
          <div className="flex items-center gap-2 text-xs text-[#F5D98E]/80 tabular-nums">
            <span>{progress > 0 ? `Revelando recuerdo... ${Math.min(100, progress * 2)}%` : 'Desliza tu dedo sobre la imagen'}</span>
          </div>
          {progress >= 10 && (
            <button
              type="button"
              onClick={finishReveal}
              className="text-[11px] text-[#F7F0DE]/60 hover:text-[#F5D98E] underline underline-offset-4 cursor-pointer"
            >
              Terminar de revelar
            </button>
          )}
        </div>
      )}
    </div>
  );
}
