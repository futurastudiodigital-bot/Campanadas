import { Heart } from 'lucide-react';

interface VoucherCardProps {
  title: string;
  recipientName: string;
  senderName: string;
  redeemed?: boolean;
  compact?: boolean;
  onRedeem?: () => void;
}

const BARCODE_WIDTHS = [2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 1, 3, 1, 2, 1, 2, 1, 3, 2, 1, 1, 2, 1, 3];

export function VoucherCard({
  title,
  recipientName,
  senderName,
  redeemed = false,
  compact = false,
  onRedeem,
}: VoucherCardProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl parchment-surface ${
        compact ? 'p-4' : 'p-6 sm:p-7'
      }`}
    >
      {/* Subtle ticket notches */}
      <div
        className="absolute -left-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#0E0E22]"
        aria-hidden="true"
      />
      <div
        className="absolute -right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#0E0E22]"
        aria-hidden="true"
      />

      {/* Redeemed tilted wax/ink stamp */}
      {redeemed && (
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none z-20"
          aria-live="polite"
        >
          <div className="animate-stamp-slam px-5 py-2 border-[3px] border-[#C93B5E] text-[#C93B5E] bg-[#FBF6E8]/85 rounded-lg tracking-[0.22em] font-semibold text-base sm:text-xl flex items-center gap-2 shadow-lg">
            <span>CANJEADO</span>
            <Heart className="w-4 h-4 fill-[#C93B5E]" />
          </div>
        </div>
      )}

      <div className={redeemed ? 'opacity-70 transition-opacity' : ''}>
        <div className="flex items-center justify-between text-[11px] tracking-[0.2em] text-[#7D6538] font-semibold mb-3">
          <span>VALE · 2027</span>
          <span>EDICIÓN ÚNICA</span>
        </div>

        <p
          className={`font-serif-editorial italic text-[#1E1811] text-center leading-snug ${
            compact ? 'text-xl my-3' : 'text-2xl sm:text-3xl my-5'
          }`}
        >
          {title || 'Una cena inolvidable donde tú elijas'}
        </p>

        <div className="border-t border-dashed border-[#A68A55]/45 pt-3.5 mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-[11px]">
          <div>
            <span className="block tracking-[0.16em] text-[#8B7344]">PARA</span>
            <span className="font-semibold text-[#1E1811] text-sm">
              {recipientName || 'Destinatario'}
            </span>
          </div>
          <div className="text-right">
            <span className="block tracking-[0.16em] text-[#8B7344]">DE</span>
            <span className="font-semibold text-[#1E1811] text-sm">
              {senderName || 'Remitente'}
            </span>
          </div>
          <div>
            <span className="block tracking-[0.16em] text-[#8B7344]">VÁLIDO</span>
            <span className="font-medium text-[#3B2E1E]">Todo 2027</span>
          </div>
          <div className="text-right">
            <span className="block tracking-[0.16em] text-[#8B7344]">CADUCA</span>
            <span className="font-medium text-[#3B2E1E]">Nunca</span>
          </div>
        </div>

        {/* Visual barcode */}
        <div className="mt-4 pt-3 border-t border-[#A68A55]/25 flex flex-col items-center">
          <div className="flex items-stretch justify-center gap-[2px] h-7 sm:h-9 w-full max-w-[220px]" aria-hidden="true">
            {BARCODE_WIDTHS.map((w, i) => (
              <span
                key={i}
                className="bg-[#231B12] inline-block"
                style={{ width: `${w}px`, opacity: i % 3 === 0 ? 0.92 : 0.72 }}
              />
            ))}
          </div>
          <span className="mt-1 text-[9px] tracking-[0.28em] text-[#7A6642] tabular-nums">
            002027 · 1212 · FLOR
          </span>
        </div>

        {onRedeem && !redeemed && (
          <button
            type="button"
            onClick={onRedeem}
            className="mt-5 w-full py-3 rounded-xl bg-[#18122B] text-[#F5D98E] text-sm font-medium tracking-wide hover:bg-[#231B3E] active:scale-[0.98] transition-all cursor-pointer shadow-md"
          >
            Canjear ahora
          </button>
        )}
      </div>
    </div>
  );
}
