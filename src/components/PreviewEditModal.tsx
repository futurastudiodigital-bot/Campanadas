import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Loader2,
  MessageSquare,
  Music,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { BgMusicId, GiftData, LockColor, LockShape } from '../types';
import { UVAS_META, TOAST_CHIPS, generateSuggestion } from '../lib/steps';
import { compressImageFile, extractSpotifyTrackId, getInitialsPair } from '../lib/storage';
import { BG_MUSIC_TRACKS, normalizeBgMusicId } from '../lib/backgroundMusic';
import { sound } from '../lib/audio';
import { PadlockSvg } from './PadlockSvg';

export type PreviewSectionId =
  | 'names'
  | 'uva-1'
  | 'uva-2'
  | 'uva-3'
  | 'uva-4'
  | 'uva-5'
  | 'uva-6'
  | 'uva-7'
  | 'uva-8'
  | 'uva-9'
  | 'uva-10'
  | 'uva-11'
  | 'uva-12'
  | 'lock'
  | 'toast'
  | 'music';

interface SectionTab {
  id: PreviewSectionId;
  label: string;
}

const SECTION_TABS: SectionTab[] = [
  { id: 'names', label: 'Nombres' },
  ...Array.from({ length: 12 }, (_, i) => ({
    id: `uva-${i + 1}` as PreviewSectionId,
    label: `Uva ${i + 1}`,
  })),
  { id: 'lock', label: 'Candado' },
  { id: 'toast', label: 'Brindis' },
  { id: 'music', label: 'Música' },
];

export function sectionToCreatorStep(section: PreviewSectionId): number {
  if (section === 'names' || section === 'music') return 0;
  if (section === 'lock') return 15;
  if (section === 'toast') return 16;
  const num = Number(section.replace('uva-', ''));
  return Number.isFinite(num) && num >= 1 && num <= 12 ? num + 2 : 0;
}

function getUvaNum(section: PreviewSectionId): number | null {
  if (!section.startsWith('uva-')) return null;
  const n = Number(section.replace('uva-', ''));
  return Number.isFinite(n) && n >= 1 && n <= 12 ? n : null;
}

function getSectionHeading(section: PreviewSectionId): { kicker: string; title: string } {
  if (section === 'names') {
    return { kicker: 'Portada y firmas', title: 'Nombres y foto' };
  }
  if (section === 'lock') {
    return { kicker: 'Bonus · Puente', title: 'Candado del amor' };
  }
  if (section === 'toast') {
    return { kicker: 'Cierre de medianoche', title: 'Frase del brindis' };
  }
  if (section === 'music') {
    return { kicker: 'Atmósfera', title: 'Música de fondo' };
  }
  const n = getUvaNum(section) ?? 1;
  const meta = UVAS_META[n - 1];
  return {
    kicker: `Campanada ${n} de 12`,
    title: meta?.title ?? `Uva ${n}`,
  };
}

interface PreviewEditModalProps {
  gift: GiftData;
  initialSection: PreviewSectionId;
  isSample?: boolean;
  onClose: () => void;
  onSave: (updated: GiftData, targetSection: PreviewSectionId) => void;
  onOpenCreatorChat?: (stepIndex: number) => void;
}

export function PreviewEditModal({
  gift,
  initialSection,
  isSample = false,
  onClose,
  onSave,
  onOpenCreatorChat,
}: PreviewEditModalProps) {
  const [section, setSection] = useState<PreviewSectionId>(initialSection);
  const [draft, setDraft] = useState<GiftData>(() => ({
    ...gift,
    uva2Resolutions: [...gift.uva2Resolutions] as [string, string, string],
    uva7Destination: { ...gift.uva7Destination },
    uva8Song: { ...gift.uva8Song },
    lock: { ...gift.lock },
  }));
  const [aiLoading, setAiLoading] = useState(false);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [photoError, setPhotoError] = useState('');

  const mainPhotoInputRef = useRef<HTMLInputElement>(null);
  const uva12PhotoInputRef = useRef<HTMLInputElement>(null);
  const activeTabRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    activeTabRef.current?.scrollIntoView({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest',
    });
  }, [section]);

  const activeUvaNum = getUvaNum(section);
  const activeUvaMeta = activeUvaNum ? UVAS_META[activeUvaNum - 1] : null;
  const heading = getSectionHeading(section);

  const getSingleUvaText = (num: number): string => {
    switch (num) {
      case 1:
        return draft.uva1Wish;
      case 3:
        return draft.uva3SecretMessage;
      case 4:
        return draft.uva4Voucher;
      case 5:
        return draft.uva5MomentCaption;
      case 6:
        return draft.uva6Admire;
      case 9:
        return draft.uva9LetGo;
      case 10:
        return draft.uva10Prediction;
      case 11:
        return draft.uva11Promise;
      case 12:
        return draft.uva12GrandWish;
      default:
        return '';
    }
  };

  const setSingleUvaText = (num: number, value: string) => {
    setDraft((prev) => {
      switch (num) {
        case 1:
          return { ...prev, uva1Wish: value };
        case 3:
          return { ...prev, uva3SecretMessage: value };
        case 4:
          return { ...prev, uva4Voucher: value };
        case 5:
          return { ...prev, uva5MomentCaption: value };
        case 6:
          return { ...prev, uva6Admire: value };
        case 9:
          return { ...prev, uva9LetGo: value };
        case 10:
          return { ...prev, uva10Prediction: value };
        case 11:
          return { ...prev, uva11Promise: value };
        case 12:
          return { ...prev, uva12GrandWish: value };
        default:
          return prev;
      }
    });
  };

  const handlePhotoUpload = async (
    file: File | undefined,
    target: 'main' | 'uva12',
  ) => {
    if (!file) return;
    setPhotoError('');
    setPhotoLoading(true);
    try {
      const compressed =
        target === 'main'
          ? await compressImageFile(file, 600, 0.65)
          : await compressImageFile(file, 480, 0.58);
      setDraft((prev) =>
        target === 'main'
          ? { ...prev, photoDataUrl: compressed }
          : { ...prev, uva12PhotoDataUrl: compressed },
      );
      sound.playGrapeTap();
    } catch (err) {
      setPhotoError(
        err instanceof Error ? err.message : 'No pudimos cargar esa foto.',
      );
    } finally {
      setPhotoLoading(false);
    }
  };

  const handleAiAssist = async () => {
    if (!activeUvaNum || !activeUvaMeta) return;
    setAiLoading(true);
    try {
      const promptText = activeUvaMeta.defaultPrompt
        .replaceAll('{destinatario}', draft.recipientName || 'tu persona especial')
        .replaceAll('{remitente}', draft.senderName || 'ti');

      const currentDraft =
        activeUvaNum === 2
          ? draft.uva2Resolutions.filter(Boolean).join(' / ')
          : activeUvaNum === 7
          ? draft.uva7Destination.note
          : getSingleUvaText(activeUvaNum);

      const res = await generateSuggestion({
        uvaNumber: activeUvaNum,
        title: activeUvaMeta.title,
        question: promptText,
        recipientName: draft.recipientName,
        senderName: draft.senderName,
        currentDraft,
        extraContext:
          activeUvaNum === 7 ? `Destino: ${draft.uva7Destination.place}` : undefined,
      });

      if (activeUvaNum === 2) {
        const lines = res.text
          .split('\n')
          .map((l) => l.replace(/^[-•*\d.)\s]+/, '').trim())
          .filter(Boolean);
        setDraft((prev) => ({
          ...prev,
          uva2Resolutions: [
            lines[0] || res.text,
            lines[1] || prev.uva2Resolutions[1] || 'Hacer un viaje sorpresa',
            lines[2] || prev.uva2Resolutions[2] || 'Brindar por todo lo bueno',
          ],
        }));
      } else if (activeUvaNum === 7) {
        setDraft((prev) => ({
          ...prev,
          uva7Destination: {
            place: prev.uva7Destination.place || 'Bariloche',
            note: res.text,
          },
        }));
      } else {
        setSingleUvaText(activeUvaNum, res.text);
      }
      sound.playGrapeTap();
    } finally {
      setAiLoading(false);
    }
  };

  const handleSave = () => {
    const cleanedSongUrl = draft.uva8Song.url.trim();
    const updated: GiftData = {
      ...draft,
      bgMusicId: normalizeBgMusicId(draft.bgMusicId),
      recipientName: draft.recipientName.trim() || gift.recipientName,
      senderName: draft.senderName.trim() || gift.senderName,
      uva8Song: {
        ...draft.uva8Song,
        url: cleanedSongUrl,
        trackId: extractSpotifyTrackId(cleanedSongUrl) || draft.uva8Song.trackId,
      },
      lock: {
        ...draft.lock,
        initials:
          draft.lock.initials.trim() ||
          getInitialsPair(draft.recipientName, draft.senderName),
      },
    };
    sound.playGrapeTap();
    onSave(updated, section);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#060711]/82 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Editar sección desde la muestra"
    >
      <input
        ref={mainPhotoInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          void handlePhotoUpload(e.target.files?.[0], 'main');
          e.currentTarget.value = '';
        }}
      />
      <input
        ref={uva12PhotoInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          void handlePhotoUpload(e.target.files?.[0], 'uva12');
          e.currentTarget.value = '';
        }}
      />

      <div className="w-full max-w-lg max-h-[90dvh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[#141229] border border-[#E8C56D]/30 shadow-[0_24px_70px_rgba(0,0,0,0.7)] animate-fade-up overflow-hidden">
        {/* Header */}
        <div className="px-5 pt-4 pb-3 border-b border-white/10 shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] tracking-[0.22em] text-[#E8C56D] uppercase">
                {heading.kicker}
              </p>
              <h3 className="font-serif-editorial text-2xl sm:text-3xl text-[#F7F0DE] leading-tight mt-0.5 truncate">
                {heading.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar editor"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#F7F0DE]/70 hover:text-[#F7F0DE] hover:bg-white/10 shrink-0 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {isSample && (
            <p className="text-[11px] text-[#F5D98E]/80 bg-[#E8C56D]/10 border border-[#E8C56D]/20 rounded-xl px-3 py-1.5 mt-2.5 leading-snug">
              Estás editando esta muestra: guarda para verlo al instante y luego compártelo si te gusta.
            </p>
          )}

          {/* Horizontal scrollable section switcher */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-3 pb-1 -mx-1 px-1">
            {SECTION_TABS.map((tab) => {
              const active = tab.id === section;
              return (
                <button
                  key={tab.id}
                  ref={active ? activeTabRef : undefined}
                  type="button"
                  onClick={() => {
                    sound.playGrapeTap();
                    setPhotoError('');
                    setSection(tab.id);
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#E8C56D]/25 border-[#E8C56D]/60 text-[#F5D98E]'
                      : 'bg-white/5 border-white/10 text-[#F7F0DE]/70 hover:text-[#F7F0DE] hover:bg-white/10'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {section === 'names' && (
            <div className="space-y-3.5">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#F7F0DE]/60 mb-1.5">
                  Para (destinatario)
                </label>
                <input
                  type="text"
                  value={draft.recipientName}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, recipientName: e.target.value }))
                  }
                  placeholder="Nombre de tu persona especial"
                  className="w-full rounded-xl bg-[#0B0D1D] border border-white/15 focus:border-[#E8C56D]/55 px-3.5 py-2.5 text-sm text-[#F7F0DE] outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#F7F0DE]/60 mb-1.5">
                  De (tu nombre / firma)
                </label>
                <input
                  type="text"
                  value={draft.senderName}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, senderName: e.target.value }))
                  }
                  placeholder="Tu nombre"
                  className="w-full rounded-xl bg-[#0B0D1D] border border-white/15 focus:border-[#E8C56D]/55 px-3.5 py-2.5 text-sm text-[#F7F0DE] outline-none"
                />
              </div>

              <div className="pt-1 space-y-2.5">
                <label className="block text-[11px] uppercase tracking-wider text-[#F7F0DE]/60">
                  Foto juntos (opcional · aparece en la uva 5)
                </label>
                {draft.photoDataUrl && (
                  <img
                    src={draft.photoDataUrl}
                    alt="Foto principal"
                    className="w-full h-44 object-cover rounded-xl border border-white/15"
                  />
                )}
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={photoLoading}
                    onClick={() => mainPhotoInputRef.current?.click()}
                    className="flex-1 py-2.5 rounded-xl bg-white/8 hover:bg-white/14 border border-white/15 text-xs font-medium text-[#F7F0DE] flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {photoLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Camera className="w-4 h-4 text-[#E8C56D]" />
                    )}
                    <span>{draft.photoDataUrl ? 'Cambiar foto' : 'Subir foto'}</span>
                  </button>
                  {draft.photoDataUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({ ...prev, photoDataUrl: undefined }))
                      }
                      className="px-3.5 py-2.5 rounded-xl border border-rose-400/40 text-rose-300 text-xs flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Quitar</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeUvaNum === 2 && (
            <div className="space-y-3">
              <p className="text-xs text-[#F7F0DE]/65">
                Edita los 3 propósitos para el 2027:
              </p>
              {[0, 1, 2].map((idx) => (
                <input
                  key={idx}
                  type="text"
                  value={draft.uva2Resolutions[idx]}
                  onChange={(e) => {
                    const next = [...draft.uva2Resolutions] as [string, string, string];
                    next[idx] = e.target.value;
                    setDraft((prev) => ({ ...prev, uva2Resolutions: next }));
                  }}
                  placeholder={`Propósito ${idx + 1}`}
                  className="w-full rounded-xl bg-[#0B0D1D] border border-white/15 focus:border-[#E8C56D]/55 px-3.5 py-2.5 text-sm text-[#F7F0DE] outline-none"
                />
              ))}
              <button
                type="button"
                onClick={handleAiAssist}
                disabled={aiLoading}
                className="inline-flex items-center gap-1.5 text-xs text-[#F5D98E] hover:text-[#FFF0BC] bg-[#E8C56D]/12 hover:bg-[#E8C56D]/20 border border-[#E8C56D]/30 rounded-full px-3 py-1.5 cursor-pointer disabled:opacity-50"
              >
                {aiLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>Ayudame a escribirlos</span>
              </button>
            </div>
          )}

          {activeUvaNum === 7 && (
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#F7F0DE]/60 mb-1.5">
                  Destino soñado
                </label>
                <input
                  type="text"
                  value={draft.uva7Destination.place}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      uva7Destination: {
                        ...prev.uva7Destination,
                        place: e.target.value,
                      },
                    }))
                  }
                  placeholder="Ej. Bariloche, Roma, Tokio…"
                  className="w-full rounded-xl bg-[#0B0D1D] border border-white/15 focus:border-[#E8C56D]/55 px-3.5 py-2.5 text-sm text-[#F7F0DE] outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#F7F0DE]/60 mb-1.5">
                  Frase corta del viaje
                </label>
                <textarea
                  rows={3}
                  value={draft.uva7Destination.note}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      uva7Destination: {
                        ...prev.uva7Destination,
                        note: e.target.value,
                      },
                    }))
                  }
                  placeholder="¿Qué imaginas haciendo ahí?"
                  className="w-full rounded-xl bg-[#0B0D1D] border border-white/15 focus:border-[#E8C56D]/55 px-3.5 py-2.5 text-sm text-[#F7F0DE] outline-none resize-none"
                />
              </div>
              <button
                type="button"
                onClick={handleAiAssist}
                disabled={aiLoading}
                className="inline-flex items-center gap-1.5 text-xs text-[#F5D98E] hover:text-[#FFF0BC] bg-[#E8C56D]/12 hover:bg-[#E8C56D]/20 border border-[#E8C56D]/30 rounded-full px-3 py-1.5 cursor-pointer disabled:opacity-50"
              >
                {aiLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>Ayudame a escribirla</span>
              </button>
            </div>
          )}

          {activeUvaNum === 8 && (
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#F7F0DE]/60 mb-1.5">
                  Título de la canción
                </label>
                <input
                  type="text"
                  value={draft.uva8Song.title}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      uva8Song: { ...prev.uva8Song, title: e.target.value },
                    }))
                  }
                  placeholder="Título"
                  className="w-full rounded-xl bg-[#0B0D1D] border border-white/15 focus:border-[#E8C56D]/55 px-3.5 py-2.5 text-sm text-[#F7F0DE] outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#F7F0DE]/60 mb-1.5">
                  Artista
                </label>
                <input
                  type="text"
                  value={draft.uva8Song.artist}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      uva8Song: { ...prev.uva8Song, artist: e.target.value },
                    }))
                  }
                  placeholder="Artista"
                  className="w-full rounded-xl bg-[#0B0D1D] border border-white/15 focus:border-[#E8C56D]/55 px-3.5 py-2.5 text-sm text-[#F7F0DE] outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#F7F0DE]/60 mb-1.5">
                  Enlace de Spotify (opcional)
                </label>
                <input
                  type="text"
                  value={draft.uva8Song.url}
                  onChange={(e) => {
                    const url = e.target.value;
                    const trackId = extractSpotifyTrackId(url);
                    setDraft((prev) => ({
                      ...prev,
                      uva8Song: {
                        ...prev.uva8Song,
                        url,
                        trackId: trackId || '',
                      },
                    }));
                  }}
                  placeholder="https://open.spotify.com/track/..."
                  className="w-full rounded-xl bg-[#0B0D1D] border border-white/15 focus:border-[#E8C56D]/55 px-3.5 py-2.5 text-xs text-[#F7F0DE] outline-none"
                />
              </div>
            </div>
          )}

          {activeUvaNum !== null &&
            activeUvaNum !== 2 &&
            activeUvaNum !== 7 &&
            activeUvaNum !== 8 && (
              <div className="space-y-3">
                <textarea
                  rows={4}
                  value={getSingleUvaText(activeUvaNum)}
                  onChange={(e) => setSingleUvaText(activeUvaNum, e.target.value)}
                  placeholder={activeUvaMeta?.placeholder}
                  className="w-full rounded-xl bg-[#0B0D1D] border border-white/15 focus:border-[#E8C56D]/55 px-3.5 py-2.5 text-sm text-[#F7F0DE] outline-none resize-none leading-relaxed"
                />

                <button
                  type="button"
                  onClick={handleAiAssist}
                  disabled={aiLoading}
                  className="inline-flex items-center gap-1.5 text-xs text-[#F5D98E] hover:text-[#FFF0BC] bg-[#E8C56D]/12 hover:bg-[#E8C56D]/20 border border-[#E8C56D]/30 rounded-full px-3 py-1.5 cursor-pointer disabled:opacity-50"
                >
                  {aiLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span>Ayudame a escribirla</span>
                </button>

                {activeUvaNum === 5 && (
                  <div className="pt-2 border-t border-white/10 space-y-2.5">
                    <label className="block text-[11px] uppercase tracking-wider text-[#F7F0DE]/60">
                      Foto para raspar en la uva 5
                    </label>
                    {draft.photoDataUrl && (
                      <img
                        src={draft.photoDataUrl}
                        alt="Foto uva 5"
                        className="w-full h-40 object-cover rounded-xl border border-white/15"
                      />
                    )}
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={photoLoading}
                        onClick={() => mainPhotoInputRef.current?.click()}
                        className="flex-1 py-2.5 rounded-xl bg-white/8 hover:bg-white/14 border border-white/15 text-xs font-medium text-[#F7F0DE] flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <Camera className="w-3.5 h-3.5 text-[#E8C56D]" />
                        <span>{draft.photoDataUrl ? 'Cambiar foto' : 'Subir foto'}</span>
                      </button>
                      {draft.photoDataUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({ ...prev, photoDataUrl: undefined }))
                          }
                          className="px-3.5 py-2.5 rounded-xl border border-rose-400/40 text-rose-300 text-xs flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Quitar</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {activeUvaNum === 12 && (
                  <div className="pt-2 border-t border-white/10 space-y-2.5">
                    <label className="block text-[11px] uppercase tracking-wider text-[#F7F0DE]/60">
                      Foto extra de la campanada 12 (opcional)
                    </label>
                    {draft.uva12PhotoDataUrl && (
                      <img
                        src={draft.uva12PhotoDataUrl}
                        alt="Foto campanada 12"
                        className="w-full h-40 object-cover rounded-xl border border-white/15"
                      />
                    )}
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={photoLoading}
                        onClick={() => uva12PhotoInputRef.current?.click()}
                        className="flex-1 py-2.5 rounded-xl bg-white/8 hover:bg-white/14 border border-white/15 text-xs font-medium text-[#F7F0DE] flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <Camera className="w-3.5 h-3.5 text-[#E8C56D]" />
                        <span>
                          {draft.uva12PhotoDataUrl
                            ? 'Cambiar foto extra'
                            : 'Adjuntar foto extra'}
                        </span>
                      </button>
                      {draft.uva12PhotoDataUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              uva12PhotoDataUrl: undefined,
                            }))
                          }
                          className="px-3.5 py-2.5 rounded-xl border border-rose-400/40 text-rose-300 text-xs flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Quitar</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

          {section === 'lock' && (
            <div className="space-y-3.5">
              <div className="flex justify-center py-1">
                <PadlockSvg
                  initials={draft.lock.initials}
                  shape={draft.lock.shape}
                  color={draft.lock.color}
                  size={88}
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#F7F0DE]/60 mb-1.5">
                  Iniciales o nombre grabado
                </label>
                <input
                  type="text"
                  maxLength={9}
                  value={draft.lock.initials}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      lock: { ...prev.lock, initials: e.target.value },
                    }))
                  }
                  className="w-full rounded-xl bg-[#0B0D1D] border border-white/15 focus:border-[#E8C56D]/55 px-3.5 py-2.5 text-sm text-[#F7F0DE] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#F7F0DE]/60 mb-1.5">
                    Forma
                  </label>
                  <div className="flex gap-1.5">
                    {(['heart', 'square'] as LockShape[]).map((sh) => (
                      <button
                        key={sh}
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            lock: { ...prev.lock, shape: sh },
                          }))
                        }
                        className={`flex-1 py-2 rounded-xl text-xs border cursor-pointer transition-colors ${
                          draft.lock.shape === sh
                            ? 'bg-[#E8C56D]/25 border-[#E8C56D]/60 text-[#F5D98E]'
                            : 'bg-white/5 border-white/10 text-[#F7F0DE]/70'
                        }`}
                      >
                        {sh === 'heart' ? 'Corazón' : 'Clásico'}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#F7F0DE]/60 mb-1.5">
                    Color
                  </label>
                  <div className="flex gap-1.5">
                    {(
                      [
                        { id: 'gold', label: 'Oro' },
                        { id: 'silver', label: 'Plata' },
                        { id: 'red', label: 'Rubí' },
                      ] as { id: LockColor; label: string }[]
                    ).map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            lock: { ...prev.lock, color: c.id },
                          }))
                        }
                        className={`flex-1 py-2 rounded-xl text-xs border cursor-pointer transition-colors ${
                          draft.lock.color === c.id
                            ? 'bg-[#E8C56D]/25 border-[#E8C56D]/60 text-[#F5D98E]'
                            : 'bg-white/5 border-white/10 text-[#F7F0DE]/70'
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#F7F0DE]/60 mb-1.5">
                  Frase del candado
                </label>
                <input
                  type="text"
                  maxLength={40}
                  value={draft.lock.message}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      lock: { ...prev.lock, message: e.target.value },
                    }))
                  }
                  className="w-full rounded-xl bg-[#0B0D1D] border border-white/15 focus:border-[#E8C56D]/55 px-3.5 py-2.5 text-sm text-[#F7F0DE] outline-none"
                />
              </div>
            </div>
          )}

          {section === 'toast' && (
            <div className="space-y-3">
              <textarea
                rows={3}
                value={draft.toastText}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, toastText: e.target.value }))
                }
                placeholder="Escribe la frase para brindar…"
                className="w-full rounded-xl bg-[#0B0D1D] border border-white/15 focus:border-[#E8C56D]/55 px-3.5 py-2.5 text-sm text-[#F7F0DE] outline-none resize-none"
              />
              <div className="flex flex-wrap gap-1.5">
                {TOAST_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({ ...prev, toastText: chip }))
                    }
                    className="px-3 py-1.5 rounded-full text-xs bg-white/6 hover:bg-white/12 border border-white/12 text-[#F7F0DE]/80 cursor-pointer"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          )}

          {section === 'music' && (
            <div className="space-y-2.5">
              {BG_MUSIC_TRACKS.map((track) => {
                const selected = normalizeBgMusicId(draft.bgMusicId) === track.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => {
                      sound.playGrapeTap();
                      setDraft((prev) => ({ ...prev, bgMusicId: track.id as BgMusicId }));
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                      selected
                        ? 'bg-[#E8C56D]/18 border-[#E8C56D]/55 text-[#F5D98E]'
                        : 'bg-white/5 border-white/10 text-[#F7F0DE]/80 hover:bg-white/10'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold flex items-center gap-1.5">
                        <Music className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{track.name}</span>
                      </p>
                      <p className="text-[11px] opacity-65 truncate mt-0.5">
                        {track.subtitle}
                      </p>
                    </div>
                    {selected && <Check className="w-4 h-4 shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}

          {photoError && (
            <p className="text-xs text-rose-300 bg-rose-500/12 border border-rose-400/30 rounded-xl px-3 py-2">
              {photoError}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-white/10 bg-[#100E22] space-y-2 shrink-0">
          <button
            type="button"
            onClick={handleSave}
            className="w-full py-3 px-5 rounded-xl btn-champagne text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>
              {section === initialSection
                ? 'Guardar cambios'
                : `Guardar y ver ${heading.title}`}
            </span>
          </button>

          {onOpenCreatorChat && (
            <button
              type="button"
              onClick={() => onOpenCreatorChat(sectionToCreatorStep(section))}
              className="w-full py-2.5 px-4 rounded-xl text-xs text-[#F7F0DE]/70 hover:text-[#F7F0DE] hover:bg-white/6 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Abrir esta sección en el chat guiado</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
