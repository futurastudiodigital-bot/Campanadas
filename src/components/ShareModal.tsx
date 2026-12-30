import { useState, useMemo, useEffect } from 'react';
import { AlertTriangle, Check, Copy, Loader2, MessageCircle, X, Eye } from 'lucide-react';
import type { GiftData } from '../types';
import { buildSafeShareUrl, buildShareUrl, buildWhatsAppUrl } from '../lib/storage';

interface ShareModalProps {
  gift: GiftData;
  onClose: () => void;
  onPreview: () => void;
}

export function ShareModal({ gift, onClose, onPreview }: ShareModalProps) {
  const [copied, setCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState<string>(() => buildShareUrl(gift));
  const [warning, setWarning] = useState<string | null>(null);
  const [preparing, setPreparing] = useState(true);

  useEffect(() => {
    let active = true;
    setPreparing(true);
    buildSafeShareUrl(gift)
      .then((result) => {
        if (!active) return;
        setShareUrl(result.url);
        setWarning(result.warning);
      })
      .catch((err) => {
        console.error('[12 campanadas] Error preparando el enlace seguro:', err);
        if (!active) return;
        setShareUrl(buildShareUrl(gift));
        setWarning(null);
      })
      .finally(() => {
        if (active) setPreparing(false);
      });
    return () => {
      active = false;
    };
  }, [gift]);

  const whatsappUrl = useMemo(() => buildWhatsAppUrl(gift, shareUrl), [gift, shareUrl]);

  const handleCopy = async () => {
    if (preparing) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#060711]/80 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Compartir las 12 campanadas"
    >
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-[#141328] border border-[#E8C56D]/25 p-6 shadow-2xl animate-fade-up">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <p className="text-[11px] tracking-[0.2em] text-[#E8C56D] uppercase">
              Regalo listo · 100% gratis
            </p>
            <h3 className="font-serif-editorial text-3xl text-[#F7F0DE] mt-1">
              Envíaselas a {gift.recipientName}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#F7F0DE]/70 hover:text-[#F7F0DE] hover:bg-white/5 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-[#F7F0DE]/75 leading-relaxed mb-4">
          Todo el contenido viaja comprimido dentro del enlace: no necesita cuenta, ni servidor, ni descargar ninguna app.
        </p>

        {preparing && (
          <div className="flex items-center gap-2 text-xs text-[#F5D98E]/85 bg-[#E8C56D]/10 border border-[#E8C56D]/25 rounded-xl px-3.5 py-2.5 mb-4">
            <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
            <span>Optimizando el enlace para que abra perfecto…</span>
          </div>
        )}

        {!preparing && warning && (
          <div
            role="status"
            className="flex items-start gap-2.5 text-xs text-[#FDE68A] bg-amber-500/12 border border-amber-400/30 rounded-xl px-3.5 py-3 mb-4 leading-relaxed"
          >
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
            <span>{warning}</span>
          </div>
        )}

        {/* Share URL display */}
        <div className="flex items-center gap-2 bg-[#0B0D1D] border border-white/10 rounded-xl p-2 pl-3 mb-4">
          <input
            type="text"
            readOnly
            value={shareUrl}
            onFocus={(e) => e.currentTarget.select()}
            className="flex-1 bg-transparent text-xs text-[#F7F0DE]/80 outline-none truncate"
          />
          <button
            type="button"
            onClick={handleCopy}
            disabled={preparing}
            className="px-3.5 py-2 rounded-lg bg-[#E8C56D]/15 text-[#F5D98E] hover:bg-[#E8C56D]/25 disabled:opacity-50 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>¡Copiado!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copiar</span>
              </>
            )}
          </button>
        </div>

        <div className="flex flex-col gap-2.5">
          <a
            href={preparing ? undefined : whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-disabled={preparing}
            onClick={(e) => {
              if (preparing) e.preventDefault();
            }}
            className={`w-full py-3.5 px-5 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-[#082414] font-semibold text-sm flex items-center justify-center gap-2 transition-colors ${
              preparing ? 'opacity-60 pointer-events-none' : 'cursor-pointer'
            }`}
          >
            <MessageCircle className="w-4 h-4" />
            <span>Enviar por WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={handleCopy}
            disabled={preparing}
            className="w-full py-3.5 px-5 rounded-xl btn-champagne disabled:opacity-60 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Enlace copiado al portapapeles' : 'Copiar enlace mágico'}</span>
          </button>

          <button
            type="button"
            onClick={onPreview}
            className="w-full py-3 px-5 rounded-xl border border-white/12 text-[#F7F0DE]/85 hover:bg-white/5 text-sm font-medium flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <Eye className="w-4 h-4" />
            <span>Ver cómo le queda</span>
          </button>
        </div>
      </div>
    </div>
  );
}
