import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Eye,
  Home,
  Loader2,
  Mail,
  Music,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { BgMusicId, GiftData, LockColor, LockShape } from '../types';
import { UVAS_META, TOAST_CHIPS, generateSuggestion } from '../lib/steps';
import {
  compressImageFile,
  extractSpotifyTrackId,
  getInitialsPair,
  saveDraft,
} from '../lib/storage';
import { sound } from '../lib/audio';
import { BG_MUSIC_TRACKS } from '../lib/backgroundMusic';
import { useBgMusic } from '../lib/useBgMusic';
import { AmbientSky } from './AmbientSky';
import { GrapeAvatar } from './GrapeAvatar';
import { VoucherCard } from './VoucherCard';
import { PadlockSvg } from './PadlockSvg';
import { MusicControl } from './MusicControl';

// Conversation flow step indices:
// 0 = recipient name
// 1 = sender name
// 2 = photo upload (optional)
// 3..14 = uva 1..12 (index - 2 = uva number)
// 15 = padlock customizer
// 16 = toast (optional)
// 17 = complete!
const TOTAL_STEPS = 17;

interface CreatorChatProps {
  initialGift: GiftData;
  initialStep: number;
  onHome: () => void;
  onGiftChange: (gift: GiftData) => void;
  onPreview: (gift: GiftData) => void;
  onOpenShare: (gift: GiftData) => void;
}

export function CreatorChat({
  initialGift,
  initialStep,
  onHome,
  onGiftChange,
  onPreview,
  onOpenShare,
}: CreatorChatProps) {
  const [gift, setGift] = useState<GiftData>(initialGift);
  const [step, setStep] = useState<number>(Math.min(Math.max(initialStep, 0), TOTAL_STEPS));
  const [altPromptMap, setAltPromptMap] = useState<Record<number, boolean>>({});
  const [inputValue, setInputValue] = useState('');
  const [extraNote, setExtraNote] = useState(''); // Uva 7 short note or Uva 8 artist
  const [resInputs, setResInputs] = useState<[string, string, string]>([
    initialGift.uva2Resolutions[0] || '',
    initialGift.uva2Resolutions[1] || '',
    initialGift.uva2Resolutions[2] || '',
  ]);
  const [songTitle, setSongTitle] = useState(initialGift.uva8Song.title || '');
  const [songArtist, setSongArtist] = useState(initialGift.uva8Song.artist || '');
  const [aiLoading, setAiLoading] = useState(false);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [editingStep, setEditingStep] = useState<number | null>(null);
  const [toastNotice, setToastNotice] = useState<string | null>(null);

  // Padlock local editor
  const [lockInitials, setLockInitials] = useState(
    initialGift.lock.initials || getInitialsPair(initialGift.recipientName, initialGift.senderName)
  );
  const [lockShape, setLockShape] = useState<LockShape>(initialGift.lock.shape || 'heart');
  const [lockColor, setLockColor] = useState<LockColor>(initialGift.lock.color || 'gold');
  const [lockMessage, setLockMessage] = useState(initialGift.lock.message || 'Siempre juntos');

  const scrollEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uva12FileInputRef = useRef<HTMLInputElement>(null);

  const music = useBgMusic(
    initialGift.bgMusicId ?? 'musicbox',
    initialGift.bgMusicSpotifyUrl,
    initialGift.bgMusicSpotifyTrackId
  );
  const handleSelectMusic = (id: BgMusicId) => {
    music.selectTrack(id, true);
    setGift((prev) => ({ ...prev, bgMusicId: id }));
    sound.playGrapeTap();
  };
  const handleSpotifyMusicUrl = (url: string) => {
    const trackId = music.setSpotifyLink(url);
    setGift((prev) => ({
      ...prev,
      bgMusicId: trackId ? 'spotify' : prev.bgMusicId,
      bgMusicSpotifyUrl: url,
      bgMusicSpotifyTrackId: trackId || undefined,
    }));
  };

  const completedUvas = Math.max(0, Math.min(12, step - 3));
  const activeUvaNum = step >= 3 && step <= 14 ? step - 2 : undefined;
  const activeUvaMeta = activeUvaNum ? UVAS_META[activeUvaNum - 1] : undefined;

  useEffect(() => {
    saveDraft(gift, step);
    onGiftChange(gift);
  }, [gift, step, onGiftChange]);

  useEffect(() => {
    setTimeout(() => {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, 80);
  }, [step]);

  useEffect(() => {
    if (step === 15 && !lockInitials) {
      setLockInitials(getInitialsPair(gift.recipientName, gift.senderName));
    }
  }, [step, gift.recipientName, gift.senderName, lockInitials]);

  const showTempNotice = (msg: string) => {
    setToastNotice(msg);
    setTimeout(() => setToastNotice(null), 2600);
  };

  const replaceNames = (template: string) =>
    template
      .replaceAll('{destinatario}', gift.recipientName || 'tu persona especial')
      .replaceAll('{remitente}', gift.senderName || 'ti');

  const getUvaSummary = (num: number): string => {
    switch (num) {
      case 1:
        return gift.uva1Wish;
      case 2:
        return gift.uva2Resolutions.filter(Boolean).join(' · ');
      case 3:
        return gift.uva3SecretMessage;
      case 4:
        return gift.uva4Voucher;
      case 5:
        return gift.uva5MomentCaption;
      case 6:
        return gift.uva6Admire;
      case 7:
        return gift.uva7Destination.place
          ? `${gift.uva7Destination.place}${gift.uva7Destination.note ? ` — ${gift.uva7Destination.note}` : ''}`
          : '';
      case 8:
        return [gift.uva8Song.title, gift.uva8Song.artist].filter(Boolean).join(' · ') || gift.uva8Song.url;
      case 9:
        return gift.uva9LetGo;
      case 10:
        return gift.uva10Prediction;
      case 11:
        return gift.uva11Promise;
      case 12:
        return gift.uva12GrandWish;
      default:
        return '';
    }
  };

  const handlePhotoUpload = async (file: File | undefined) => {
    if (!file) return;
    setPhotoError('');
    setPhotoLoading(true);
    try {
      const compressed = await compressImageFile(file, 600, 0.65);
      setGift((prev) => ({ ...prev, photoDataUrl: compressed }));
      sound.playGrapeTap();
      showTempNotice('Foto optimizada para el enlace ✓');
      if (step === 2) {
        setStep(3);
      }
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'No pudimos cargar esa foto.');
    } finally {
      setPhotoLoading(false);
    }
  };

  const handleUva12PhotoUpload = async (file: File | undefined) => {
    if (!file) return;
    setPhotoError('');
    setPhotoLoading(true);
    try {
      const compressed = await compressImageFile(file, 480, 0.58);
      setGift((prev) => ({ ...prev, uva12PhotoDataUrl: compressed }));
      sound.playGrapeTap();
      showTempNotice('Foto de la campanada 12 lista ✓');
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'No pudimos cargar esa foto.');
    } finally {
      setPhotoLoading(false);
    }
  };

  const handleAiAssist = async (targetUvaNum?: number) => {
    const uvaNum = targetUvaNum ?? activeUvaNum;
    if (!uvaNum) return;
    const meta = UVAS_META[uvaNum - 1];
    const promptText = replaceNames(altPromptMap[uvaNum] && meta.altPrompt ? meta.altPrompt : meta.defaultPrompt);
    setAiLoading(true);
    try {
      const current =
        uvaNum === 2
          ? resInputs.filter(Boolean).join(' / ')
          : uvaNum === 7
          ? extraNote
          : inputValue;
      const res = await generateSuggestion({
        uvaNumber: uvaNum,
        title: meta.title,
        question: promptText,
        recipientName: gift.recipientName,
        senderName: gift.senderName,
        currentDraft: current,
        extraContext: uvaNum === 7 ? `Destino: ${inputValue}` : undefined,
      });

      if (uvaNum === 2) {
        const lines = res.text
          .split('\n')
          .map((l) => l.replace(/^[-•*\d.)\s]+/, '').trim())
          .filter(Boolean);
        setResInputs([lines[0] || res.text, lines[1] || 'Hacer un viaje sorpresa', lines[2] || 'Brindar por todo lo bueno']);
      } else if (uvaNum === 7) {
        if (!inputValue.trim()) setInputValue('Bariloche');
        setExtraNote(res.text);
      } else {
        setInputValue(res.text);
      }
      sound.playGrapeTap();
      showTempNotice(
        res.source === 'gemini'
          ? 'Texto escrito con IA ✨'
          : 'Sugerencia lista para personalizar ✨'
      );
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmitStep = (skipOptional = false) => {
    sound.playGrapeTap();

    if (step === 0) {
      const val = inputValue.trim();
      if (!val) return;
      setGift((prev) => ({
        ...prev,
        recipientName: val,
        lock: { ...prev.lock, initials: getInitialsPair(val, prev.senderName) },
      }));
      setInputValue('');
      setStep(1);
      return;
    }

    if (step === 1) {
      const val = inputValue.trim();
      if (!val) return;
      const pair = getInitialsPair(gift.recipientName, val);
      setGift((prev) => ({
        ...prev,
        senderName: val,
        lock: { ...prev.lock, initials: pair },
      }));
      setLockInitials(pair);
      setInputValue('');
      setStep(2);
      return;
    }

    if (step === 2) {
      setStep(3);
      return;
    }

    if (step === 3) {
      const val = inputValue.trim();
      if (!val) return;
      setGift((prev) => ({ ...prev, uva1Wish: val }));
      setInputValue('');
      setStep(4);
      return;
    }

    if (step === 4) {
      const r1 = resInputs[0].trim();
      const r2 = resInputs[1].trim();
      const r3 = resInputs[2].trim();
      if (!r1) return;
      setGift((prev) => ({
        ...prev,
        uva2Resolutions: [
          r1,
          r2 || 'Probar un lugar nuevo juntos',
          r3 || 'Celebrar cada pequeña alegría',
        ],
      }));
      setStep(5);
      return;
    }

    if (step === 5) {
      const val = inputValue.trim();
      if (!val) return;
      setGift((prev) => ({ ...prev, uva3SecretMessage: val }));
      setInputValue('');
      setStep(6);
      return;
    }

    if (step === 6) {
      const val = inputValue.trim();
      if (!val) return;
      setGift((prev) => ({ ...prev, uva4Voucher: val }));
      setInputValue('');
      setStep(7);
      return;
    }

    if (step === 7) {
      const val = inputValue.trim();
      if (!val) return;
      setGift((prev) => ({ ...prev, uva5MomentCaption: val }));
      setInputValue('');
      setStep(8);
      return;
    }

    if (step === 8) {
      const val = inputValue.trim();
      if (!val) return;
      setGift((prev) => ({ ...prev, uva6Admire: val }));
      setInputValue('');
      setStep(9);
      return;
    }

    if (step === 9) {
      const place = inputValue.trim();
      if (!place) return;
      setGift((prev) => ({
        ...prev,
        uva7Destination: {
          place,
          note: extraNote.trim() || 'Para disfrutar sin prisas y con el corazón lleno.',
        },
      }));
      setInputValue('');
      setExtraNote('');
      setStep(10);
      return;
    }

    if (step === 10) {
      const raw = inputValue.trim();
      const trackId = extractSpotifyTrackId(raw);
      const url = raw.includes('spotify.com') || raw.startsWith('spotify:') ? raw : '';
      const title = songTitle.trim() || (!url && raw ? raw : 'Nuestra canción');
      const artist = songArtist.trim() || (trackId ? 'En Spotify' : 'Nuestra banda sonora');
      setGift((prev) => ({
        ...prev,
        uva8Song: { url, trackId, title, artist },
      }));
      setInputValue('');
      setSongTitle('');
      setSongArtist('');
      setStep(11);
      return;
    }

    if (step === 11) {
      const val = inputValue.trim();
      if (!val) return;
      setGift((prev) => ({ ...prev, uva9LetGo: val }));
      setInputValue('');
      setStep(12);
      return;
    }

    if (step === 12) {
      const val = inputValue.trim();
      if (!val) return;
      setGift((prev) => ({ ...prev, uva10Prediction: val }));
      setInputValue('');
      setStep(13);
      return;
    }

    if (step === 13) {
      const val = inputValue.trim();
      if (!val) return;
      setGift((prev) => ({ ...prev, uva11Promise: val }));
      setInputValue('');
      setStep(14);
      return;
    }

    if (step === 14) {
      const val = inputValue.trim();
      if (!val) return;
      setGift((prev) => ({ ...prev, uva12GrandWish: val }));
      setInputValue('');
      setStep(15);
      return;
    }

    if (step === 15) {
      setGift((prev) => ({
        ...prev,
        lock: {
          initials: lockInitials.trim() || getInitialsPair(prev.recipientName, prev.senderName),
          shape: lockShape,
          color: lockColor,
          message: lockMessage.trim() || 'Por muchos años más',
        },
      }));
      setInputValue('');
      setStep(16);
      return;
    }

    if (step === 16) {
      setGift((prev) => ({
        ...prev,
        toastText: skipOptional ? '' : inputValue.trim() || 'Por un 2027 lleno de amor',
        createdAt: new Date().toISOString(),
      }));
      sound.playConfettiFanfare();
      setInputValue('');
      setStep(17);
    }
  };

  const liveSpotifyId = step === 10 ? extractSpotifyTrackId(inputValue) : '';

  const openEditModal = (s: number) => {
    setEditingStep(s);
    if (s === 0) setInputValue(gift.recipientName);
    else if (s === 1) setInputValue(gift.senderName);
    else if (s === 3) setInputValue(gift.uva1Wish);
    else if (s === 4) setResInputs([...gift.uva2Resolutions]);
    else if (s === 5) setInputValue(gift.uva3SecretMessage);
    else if (s === 6) setInputValue(gift.uva4Voucher);
    else if (s === 7) setInputValue(gift.uva5MomentCaption);
    else if (s === 8) setInputValue(gift.uva6Admire);
    else if (s === 9) {
      setInputValue(gift.uva7Destination.place);
      setExtraNote(gift.uva7Destination.note);
    } else if (s === 10) {
      setInputValue(gift.uva8Song.url);
      setSongTitle(gift.uva8Song.title);
      setSongArtist(gift.uva8Song.artist);
    } else if (s === 11) setInputValue(gift.uva9LetGo);
    else if (s === 12) setInputValue(gift.uva10Prediction);
    else if (s === 13) setInputValue(gift.uva11Promise);
    else if (s === 14) setInputValue(gift.uva12GrandWish);
    else if (s === 15) {
      setLockInitials(gift.lock.initials);
      setLockShape(gift.lock.shape);
      setLockColor(gift.lock.color);
      setLockMessage(gift.lock.message);
    } else if (s === 16) setInputValue(gift.toastText);
  };

  const saveEditModal = () => {
    if (editingStep === null) return;
    const s = editingStep;
    setGift((prev) => {
      const next = { ...prev };
      if (s === 0) next.recipientName = inputValue.trim() || prev.recipientName;
      else if (s === 1) next.senderName = inputValue.trim() || prev.senderName;
      else if (s === 3) next.uva1Wish = inputValue.trim();
      else if (s === 4) next.uva2Resolutions = [resInputs[0], resInputs[1], resInputs[2]];
      else if (s === 5) next.uva3SecretMessage = inputValue.trim();
      else if (s === 6) next.uva4Voucher = inputValue.trim();
      else if (s === 7) next.uva5MomentCaption = inputValue.trim();
      else if (s === 8) next.uva6Admire = inputValue.trim();
      else if (s === 9) next.uva7Destination = { place: inputValue.trim(), note: extraNote.trim() };
      else if (s === 10) {
        const trackId = extractSpotifyTrackId(inputValue);
        next.uva8Song = {
          url: inputValue.trim(),
          trackId,
          title: songTitle.trim() || 'Nuestra canción',
          artist: songArtist.trim() || 'Nuestra banda sonora',
        };
      } else if (s === 11) next.uva9LetGo = inputValue.trim();
      else if (s === 12) next.uva10Prediction = inputValue.trim();
      else if (s === 13) next.uva11Promise = inputValue.trim();
      else if (s === 14) next.uva12GrandWish = inputValue.trim();
      else if (s === 15) {
        next.lock = {
          initials: lockInitials.trim() || prev.lock.initials,
          shape: lockShape,
          color: lockColor,
          message: lockMessage.trim(),
        };
      } else if (s === 16) next.toastText = inputValue.trim();
      return next;
    });
    sound.playGrapeTap();
    setEditingStep(null);
    setInputValue('');
    setExtraNote('');
    showTempNotice('Cambios guardados ✓');
  };

  const renderSavedCard = (cardStep: number, label: string, text: string, extra?: React.ReactNode) => (
    <div key={`saved-${cardStep}`} className="flex justify-end animate-chat-in-right">
      <button
        type="button"
        onClick={() => openEditModal(cardStep)}
        className="w-full max-w-[88%] text-left rounded-2xl rounded-tr-sm bg-[#221D3D]/90 border border-[#A7D94B]/30 hover:border-[#A7D94B]/65 p-3.5 transition-all hover:-translate-y-0.5 cursor-pointer group"
      >
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[11px] font-medium tracking-wide text-[#F5D98E]/85">
            {label}
          </span>
          <span className="text-[10px] font-medium text-[#A7D94B] flex items-center gap-1 shrink-0">
            <Check className="w-3 h-3" />
            <span>guardada · toca para retocar</span>
          </span>
        </div>
        <p className="text-sm text-[#F7F0DE]/92 leading-relaxed whitespace-pre-line">
          {text}
        </p>
        {extra}
      </button>
    </div>
  );

  const assistantBubble = (text: string, kicker?: string) => (
    <div className="flex items-end gap-2.5 animate-chat-in-left">
      <GrapeAvatar size={32} className="mb-1" />
      <div className="max-w-[84%] rounded-2xl rounded-bl-sm bg-[#16142C]/92 border border-white/10 px-4 py-3 text-sm text-[#F7F0DE]/92 leading-relaxed shadow-md">
        {kicker && (
          <p className="text-[10px] tracking-[0.2em] text-[#E8C56D] font-semibold uppercase mb-1">
            {kicker}
          </p>
        )}
        <p>{text}</p>
      </div>
    </div>
  );

  return (
    <div className="relative min-h-dvh flex flex-col">
      <AmbientSky hue={activeUvaMeta?.accentHue ?? 'midnight'} />

      {/* Fixed compact creator header */}
      <header className="sticky top-0 z-30 bg-[#0B0D1D]/88 backdrop-blur-md border-b border-white/10">
        <div className="max-w-xl mx-auto px-4 pt-2.5 pb-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <GrapeAvatar size={38} />
              <div className="min-w-0">
                <h1 className="text-sm font-semibold text-[#F7F0DE] truncate leading-tight">
                  12 campanadas by flor
                </h1>
                <p className="text-[11px] text-[#A7D94B] leading-tight">
                  • en línea
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <MusicControl
                variant="header"
                showSfxToggle={false}
                selectedTrack={gift.bgMusicId ?? music.selectedTrack}
                isPlaying={music.isPlaying}
                volume={music.volume}
                spotifyUrl={gift.bgMusicSpotifyUrl ?? music.spotifyUrl}
                spotifyTrackId={gift.bgMusicSpotifyTrackId ?? music.spotifyTrackId}
                onSelectTrack={handleSelectMusic}
                onSpotifyUrlChange={handleSpotifyMusicUrl}
                onTogglePlay={music.togglePlay}
                onChangeVolume={music.setVolume}
              />
              <button
                type="button"
                onClick={onHome}
                className="px-2.5 py-1.5 rounded-lg text-xs text-[#F7F0DE]/75 hover:text-[#F7F0DE] hover:bg-white/5 flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap shrink-0"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Inicio</span>
              </button>
            </div>
          </div>

          {/* 12-grape progress bar */}
          <div className="mt-2.5 flex items-center gap-2.5">
            <div className="flex-1 flex items-center justify-between gap-1" aria-label={`Progreso ${completedUvas} de 12`}>
              {Array.from({ length: 12 }, (_, idx) => {
                const n = idx + 1;
                const done = n <= completedUvas;
                const current = n === activeUvaNum;
                const isViolet = n % 2 === 1;
                const dotColor = isViolet ? '#A86BF0' : '#A7D94B';
                return (
                  <span
                    key={n}
                    className="h-2.5 flex-1 rounded-full transition-all duration-300"
                    style={{
                      backgroundColor: done
                        ? dotColor
                        : current
                        ? `${dotColor}66`
                        : 'rgba(247, 240, 222, 0.12)',
                      boxShadow: done ? `0 0 8px ${dotColor}99` : current ? `0 0 6px ${dotColor}66` : 'none',
                    }}
                  />
                );
              })}
            </div>
            <span className="text-[11px] font-semibold text-[#F5D98E] tabular-nums shrink-0">
              {completedUvas}/12
            </span>
          </div>
        </div>
      </header>

      {/* Scrollable chat thread */}
      <main className="relative z-10 flex-1 w-full max-w-xl mx-auto px-4 pt-5 pb-8 flex flex-col gap-4">
        {/* Step 0: Recipient */}
        {assistantBubble(
          '¡Hola! Qué ilusión armar este regalo contigo. Vamos a preparar 12 cartas para recibir el 2027. Para empezar: ¿cómo se llama la persona especial?',
          'Bienvenida'
        )}
        {step > 0 && renderSavedCard(0, 'Persona especial', gift.recipientName)}

        {/* Step 1: Sender */}
        {step >= 1 &&
          assistantBubble(
            `¡Me encanta ese nombre! ${gift.recipientName} va a sonreír mucho al abrirlo. Ahora dime: ¿cómo te llamas tú? Con tu nombre firmaremos las cartas.`
          )}
        {step > 1 && renderSavedCard(1, 'Tu nombre', gift.senderName)}

        {/* Step 2: Optional photo */}
        {step >= 2 &&
          assistantBubble(
            `Un placer, ${gift.senderName}. ¿Te gustaría sumar una foto juntos para mostrarla como una Polaroid en la campanada 5? Si prefieres seguir sin foto, no pasa nada.`
          )}
        {step > 2 &&
          renderSavedCard(
            2,
            'Foto Polaroid',
            gift.photoDataUrl ? 'Foto guardada y optimizada para el enlace.' : 'Sin foto (se mostrará una tarjeta editorial).',
            gift.photoDataUrl ? (
              <img
                src={gift.photoDataUrl}
                alt="Vista previa de foto juntos"
                className="mt-2.5 w-28 h-28 object-cover rounded-lg border border-white/15"
              />
            ) : undefined
          )}

        {/* Steps 3..14: Uvas 1..12 */}
        {UVAS_META.map((meta) => {
          const s = meta.num + 2;
          if (step < s) return null;
          const isAlt = altPromptMap[meta.num];
          const promptText = replaceNames(isAlt && meta.altPrompt ? meta.altPrompt : meta.defaultPrompt);
          return (
            <div key={meta.num} className="flex flex-col gap-3">
              {assistantBubble(promptText, `UVA ${meta.num} DE 12 · ${meta.title}`)}
              {step > s &&
                renderSavedCard(
                  s,
                  `Uva ${meta.num} · ${meta.title}`,
                  getUvaSummary(meta.num) || 'Guardada',
                  meta.num === 4 ? (
                    <div className="mt-3">
                      <VoucherCard
                        title={gift.uva4Voucher}
                        recipientName={gift.recipientName}
                        senderName={gift.senderName}
                        compact
                      />
                    </div>
                  ) : meta.num === 8 && gift.uva8Song.trackId ? (
                    <div className="mt-2.5 text-[11px] text-[#7ED96E] flex items-center gap-1.5">
                      <Music className="w-3.5 h-3.5" />
                      <span>Spotify conectado correctamente</span>
                    </div>
                  ) : meta.num === 12 && gift.uva12PhotoDataUrl ? (
                    <img
                      src={gift.uva12PhotoDataUrl}
                      alt="Foto extra de la campanada 12"
                      className="mt-2.5 w-28 h-24 object-cover rounded-lg border border-[#E8C56D]/35"
                    />
                  ) : undefined
                )}
            </div>
          );
        })}

        {/* Step 15: Padlock */}
        {step >= 15 &&
          assistantBubble(
            `¡Ya tenemos las 12 uvas! Antes del brindis, personalicemos el candado que ${gift.recipientName} dejará colgado en el puente nocturno.`,
            'BONUS · CANDADO DEL PUENTE'
          )}
        {step > 15 &&
          renderSavedCard(
            15,
            'Candado del puente',
            `${gift.lock.initials} · ${gift.lock.message}`,
            <div className="mt-2 flex items-center gap-2">
              <PadlockSvg
                initials={gift.lock.initials}
                shape={gift.lock.shape}
                color={gift.lock.color}
                size={46}
              />
            </div>
          )}

        {/* Step 16: Toast + Background Music picker */}
        {step >= 16 &&
          assistantBubble(
            `Último toque: elige la música de fondo que sonará mientras ${gift.recipientName} abre las cartas y escribe con qué brindan al final.`,
            'MÚSICA Y BRINDIS FINAL'
          )}
        {step === 16 && (
          <div className="rounded-2xl bg-[#16142C]/92 border border-[#E8C56D]/30 p-4 animate-card-enter-unfold space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] tracking-[0.18em] text-[#E8C56D] font-semibold uppercase flex items-center gap-1.5">
                <Music className="w-3.5 h-3.5" />
                <span>Música de fondo (toca para escuchar)</span>
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {BG_MUSIC_TRACKS.map((track) => {
                const active = (gift.bgMusicId ?? 'musicbox') === track.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => handleSelectMusic(track.id)}
                    className={`text-left px-3 py-2.5 rounded-xl border transition-all cursor-pointer active:scale-[0.97] ${
                      active
                        ? 'bg-[#E8C56D]/18 border-[#E8C56D]/65 text-[#F7F0DE] shadow-[0_0_16px_rgba(232,197,109,0.2)]'
                        : 'bg-white/[0.03] border-white/10 text-[#F7F0DE]/78 hover:bg-white/[0.08]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: track.accentHex }}
                      />
                      <span className="text-xs font-semibold truncate">{track.name}</span>
                    </div>
                    <p className="text-[10px] text-[#F7F0DE]/55 mt-0.5 truncate pl-4">
                      {track.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>

            {(gift.bgMusicId ?? 'musicbox') === 'spotify' && (
              <div className="pt-2.5 border-t border-white/10 space-y-2 animate-fade-up">
                <label className="block text-[10px] tracking-[0.16em] text-[#1ED760] font-semibold uppercase">
                  Enlace de Spotify para la música de fondo
                </label>
                <input
                  type="url"
                  value={gift.bgMusicSpotifyUrl ?? ''}
                  onChange={(e) => handleSpotifyMusicUrl(e.target.value)}
                  placeholder="https://open.spotify.com/track/..."
                  className="w-full rounded-xl bg-[#090C1C] border border-[#1ED760]/40 px-3 py-2 text-xs text-[#F7F0DE] placeholder:text-[#F7F0DE]/35 focus:border-[#1ED760] outline-none"
                />
                {gift.uva8Song.trackId && gift.uva8Song.trackId !== gift.bgMusicSpotifyTrackId && (
                  <button
                    type="button"
                    onClick={() =>
                      handleSpotifyMusicUrl(
                        gift.uva8Song.url || `https://open.spotify.com/track/${gift.uva8Song.trackId}`
                      )
                    }
                    className="text-[11px] text-[#1ED760] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Music className="w-3 h-3" />
                    <span>Usar la canción que elegiste en la Uva 8</span>
                  </button>
                )}
                <p className="text-[10px] text-[#F7F0DE]/60">
                  {gift.bgMusicSpotifyTrackId
                    ? '✓ Reproductor de Spotify listo abajo para acompañar todo el recorrido.'
                    : 'Abre tu canción en Spotify → Compartir → Copiar enlace.'}
                </p>
              </div>
            )}
          </div>
        )}
        {step > 16 &&
          renderSavedCard(
            16,
            'Brindis y música',
            `${gift.toastText ? `«${gift.toastText}»` : 'Brindis silencioso.'}\n♪ Música: ${
              gift.bgMusicId === 'spotify'
                ? 'Canción de Spotify'
                : BG_MUSIC_TRACKS.find((t) => t.id === (gift.bgMusicId ?? 'musicbox'))?.name ?? 'Caja de música'
            }`
          )}

        {/* Step 17: Ready Card! */}
        {step === 17 && (
          <div className="mt-2 rounded-3xl bg-gradient-to-b from-[#1E183A] to-[#131026] border border-[#E8C56D]/45 p-6 text-center shadow-2xl animate-card-enter-finale animate-border-glow">
            <div className="flex justify-center mb-3 animate-float-slow">
              <GrapeAvatar size={62} />
            </div>
            <p className="text-[11px] tracking-[0.22em] text-[#A7D94B] font-semibold uppercase mb-1">
              12/12 completadas
            </p>
            <h2 className="font-serif-editorial text-3xl text-[#F7F0DE] mb-2">
              ¡Las 12 uvas están listas!
            </h2>
            <p className="text-sm text-[#F7F0DE]/75 max-w-[30ch] mx-auto mb-6">
              Solo falta enviárselas a <strong className="text-[#F5D98E]">{gift.recipientName}</strong> o mirar cómo se siente abrirlas.
            </p>
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => onOpenShare(gift)}
                className="w-full py-3.5 px-5 rounded-2xl btn-champagne font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Mail className="w-4 h-4" />
                <span>💌 Envíaselas a {gift.recipientName}</span>
              </button>
              <button
                type="button"
                onClick={() => onPreview(gift)}
                className="w-full py-3.5 px-5 rounded-2xl bg-white/8 hover:bg-white/14 border border-white/15 text-sm font-medium text-[#F7F0DE] flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Eye className="w-4 h-4" />
                <span>👀 Ver cómo le queda</span>
              </button>
            </div>
          </div>
        )}

        {/* Live inline Voucher preview while editing Uva 4 */}
        {step === 6 && (
          <div className="animate-fade-up">
            <p className="text-[11px] text-[#E8C56D] tracking-wide mb-2">Vista previa en vivo</p>
            <VoucherCard
              title={inputValue || 'Una cena donde tú elijas todo'}
              recipientName={gift.recipientName}
              senderName={gift.senderName}
              compact
            />
          </div>
        )}

        {/* Live Spotify embed preview while editing Uva 8 */}
        {step === 10 && liveSpotifyId && (
          <div className="rounded-2xl overflow-hidden border border-[#7ED96E]/35 bg-[#121212] animate-fade-up">
            <iframe
              title="Vista previa de Spotify"
              src={`https://open.spotify.com/embed/track/${liveSpotifyId}?utm_source=generator&theme=0`}
              width="100%"
              height="152"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
              className="border-0"
            />
          </div>
        )}

        {/* Live Padlock customizer card on step 15 */}
        {step === 15 && (
          <div className="rounded-2xl bg-[#16142C]/95 border border-[#E8C56D]/30 p-5 animate-fade-up">
            <div className="flex flex-col sm:flex-row items-center gap-5">
              <div className="shrink-0 flex flex-col items-center">
                <PadlockSvg
                  initials={lockInitials || getInitialsPair(gift.recipientName, gift.senderName)}
                  shape={lockShape}
                  color={lockColor}
                  size={104}
                />
              </div>
              <div className="w-full space-y-3">
                <div>
                  <label className="block text-[11px] text-[#F7F0DE]/65 mb-1">Iniciales</label>
                  <input
                    type="text"
                    maxLength={9}
                    value={lockInitials}
                    onChange={(e) => setLockInitials(e.target.value)}
                    placeholder="S ♥ F"
                    className="w-full rounded-xl bg-[#0B0D1D] border border-white/15 px-3 py-2 text-sm text-[#F7F0DE] focus:border-[#E8C56D] outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="block text-[11px] text-[#F7F0DE]/65 mb-1">Forma</span>
                    <div className="flex gap-1.5">
                      {(['heart', 'square'] as LockShape[]).map((sh) => (
                        <button
                          key={sh}
                          type="button"
                          onClick={() => setLockShape(sh)}
                          className={`flex-1 py-2 rounded-lg text-xs cursor-pointer transition-colors ${
                            lockShape === sh
                              ? 'bg-[#E8C56D] text-[#161108] font-semibold'
                              : 'bg-white/5 text-[#F7F0DE]/75 hover:bg-white/10'
                          }`}
                        >
                          {sh === 'heart' ? 'Corazón' : 'Cuadrado'}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="block text-[11px] text-[#F7F0DE]/65 mb-1">Color</span>
                    <div className="flex gap-1.5">
                      {([
                        { id: 'gold', label: 'Oro', bg: '#E8C56D' },
                        { id: 'silver', label: 'Plata', bg: '#CBD3E0' },
                        { id: 'red', label: 'Rojo', bg: '#C93B5E' },
                      ] as { id: LockColor; label: string; bg: string }[]).map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setLockColor(c.id)}
                          aria-label={c.label}
                          title={c.label}
                          className={`flex-1 h-8 rounded-lg flex items-center justify-center cursor-pointer transition-transform ${
                            lockColor === c.id ? 'ring-2 ring-[#F7F0DE] scale-105' : 'opacity-70 hover:opacity-100'
                          }`}
                          style={{ backgroundColor: c.bg }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] text-[#F7F0DE]/65 mb-1">Mensaje corto grabado</label>
                  <input
                    type="text"
                    maxLength={40}
                    value={lockMessage}
                    onChange={(e) => setLockMessage(e.target.value)}
                    placeholder="Por muchos años más"
                    className="w-full rounded-xl bg-[#0B0D1D] border border-white/15 px-3 py-2 text-sm text-[#F7F0DE] focus:border-[#E8C56D] outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleSubmitStep()}
                  className="w-full py-2.5 rounded-xl btn-champagne text-sm font-semibold cursor-pointer"
                >
                  Guardar candado →
                </button>
              </div>
            </div>
          </div>
        )}

        <div ref={scrollEndRef} className="h-4" />
      </main>

      {/* Subtle inline toast notification */}
      {toastNotice && (
        <div className="fixed bottom-40 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-full bg-[#1C1736] border border-[#E8C56D]/40 text-xs text-[#F5D98E] shadow-xl animate-fade-up whitespace-nowrap">
          {toastNotice}
        </div>
      )}

      {/* Hidden file input for photo uploads */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          handlePhotoUpload(e.target.files?.[0]);
          e.currentTarget.value = '';
        }}
      />
      <input
        ref={uva12FileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          handleUva12PhotoUpload(e.target.files?.[0]);
          e.currentTarget.value = '';
        }}
      />

      {/* Sticky composer dock */}
      {step < 17 && step !== 15 && (
        <div className="sticky bottom-0 z-30 bg-[#0B0D1D]/92 backdrop-blur-md border-t border-white/10">
          <div className="max-w-xl mx-auto px-4 pt-2.5 pb-4 space-y-2.5">
            {/* Helper bar for uvas (AI Assist + Alt Question) */}
            {activeUvaMeta && (
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleAiAssist()}
                  disabled={aiLoading}
                  className="px-3 py-1.5 rounded-full bg-[#A86BF0]/20 hover:bg-[#A86BF0]/32 border border-[#A86BF0]/45 text-xs text-[#E7D4FF] font-medium flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-60 whitespace-nowrap"
                >
                  {aiLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5 text-[#F5D98E]" />
                  )}
                  <span>Ayudame a escribirla</span>
                </button>

                {activeUvaMeta.altPrompt && (
                  <button
                    type="button"
                    onClick={() =>
                      setAltPromptMap((prev) => ({
                        ...prev,
                        [activeUvaMeta.num]: !prev[activeUvaMeta.num],
                      }))
                    }
                    className="px-2.5 py-1.5 text-[11px] text-[#F7F0DE]/65 hover:text-[#F5D98E] flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Cambiar esta pregunta</span>
                  </button>
                )}
              </div>
            )}

            {/* Horizontal scrollable starter chips */}
            {activeUvaMeta && activeUvaMeta.chips.length > 0 && activeUvaMeta.num !== 2 && (
              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
                {activeUvaMeta.chips.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setInputValue(chip)}
                    className="px-3 py-1.5 rounded-full bg-white/6 hover:bg-white/12 border border-white/10 text-[12px] text-[#F7F0DE]/82 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            )}

            {/* Toast chips on step 16 */}
            {step === 16 && (
              <div className="flex flex-col gap-2">
                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
                  {TOAST_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setInputValue(chip)}
                      className="px-3 py-1.5 rounded-full bg-white/6 hover:bg-white/12 border border-white/10 text-[12px] text-[#F7F0DE]/82 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => handleSubmitStep(true)}
                  className="self-start text-xs text-[#F7F0DE]/60 hover:text-[#F5D98E] cursor-pointer"
                >
                  Prefiero no poner brindis →
                </button>
              </div>
            )}

            {/* Step 2 photo picker controls */}
            {step === 2 ? (
              <div className="space-y-2">
                {photoError && <p className="text-xs text-rose-400">{photoError}</p>}
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    disabled={photoLoading}
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 py-3 px-4 rounded-xl btn-champagne text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {photoLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
                    <span>Subir foto juntos</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSubmitStep(true)}
                    className="py-3 px-4 rounded-xl bg-white/6 hover:bg-white/12 border border-white/12 text-sm text-[#F7F0DE]/85 cursor-pointer whitespace-nowrap"
                  >
                    Ahora no
                  </button>
                </div>
              </div>
            ) : step === 4 ? (
              /* Uva 2: 3 resolutions inputs */
              <div className="space-y-2">
                {[0, 1, 2].map((idx) => (
                  <input
                    key={idx}
                    type="text"
                    value={resInputs[idx]}
                    onChange={(e) => {
                      const next: [string, string, string] = [...resInputs] as [string, string, string];
                      next[idx] = e.target.value;
                      setResInputs(next);
                    }}
                    placeholder={`Propósito ${idx + 1} (ej. ${UVAS_META[1].chips[idx] || 'Viajar juntos'})`}
                    className="w-full rounded-xl bg-[#16142C] border border-white/15 px-3.5 py-2.5 text-sm text-[#F7F0DE] placeholder:text-[#F7F0DE]/35 focus:border-[#E8C56D] outline-none"
                  />
                ))}
                <button
                  type="button"
                  disabled={!resInputs[0].trim()}
                  onClick={() => handleSubmitStep()}
                  className="w-full py-2.5 rounded-xl btn-champagne text-sm font-semibold cursor-pointer"
                >
                  Guardar los 3 propósitos →
                </button>
              </div>
            ) : step === 9 ? (
              /* Uva 7: Destination + phrase */
              <div className="space-y-2">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Destino o plan (ej. Bariloche, Un concierto...)"
                  className="w-full rounded-xl bg-[#16142C] border border-white/15 px-3.5 py-2.5 text-sm text-[#F7F0DE] placeholder:text-[#F7F0DE]/35 focus:border-[#E8C56D] outline-none"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={extraNote}
                    onChange={(e) => setExtraNote(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSubmitStep()}
                    placeholder="Frase corta (opcional)"
                    className="flex-1 rounded-xl bg-[#16142C] border border-white/15 px-3.5 py-2.5 text-sm text-[#F7F0DE] placeholder:text-[#F7F0DE]/35 focus:border-[#E8C56D] outline-none"
                  />
                  <button
                    type="button"
                    disabled={!inputValue.trim()}
                    onClick={() => handleSubmitStep()}
                    aria-label="Enviar destino"
                    className="w-12 rounded-xl btn-champagne flex items-center justify-center cursor-pointer shrink-0"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : step === 10 ? (
              /* Uva 8: Spotify URL + title/artist */
              <div className="space-y-2">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Enlace de Spotify (open.spotify.com/track/...)"
                  className="w-full rounded-xl bg-[#16142C] border border-white/15 px-3.5 py-2 text-xs text-[#F7F0DE] placeholder:text-[#F7F0DE]/35 focus:border-[#7ED96E] outline-none"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={songTitle}
                    onChange={(e) => setSongTitle(e.target.value)}
                    placeholder="Título de la canción"
                    className="flex-1 rounded-xl bg-[#16142C] border border-white/15 px-3 py-2.5 text-sm text-[#F7F0DE] placeholder:text-[#F7F0DE]/35 focus:border-[#E8C56D] outline-none min-w-0"
                  />
                  <input
                    type="text"
                    value={songArtist}
                    onChange={(e) => setSongArtist(e.target.value)}
                    placeholder="Artista"
                    className="flex-1 rounded-xl bg-[#16142C] border border-white/15 px-3 py-2.5 text-sm text-[#F7F0DE] placeholder:text-[#F7F0DE]/35 focus:border-[#E8C56D] outline-none min-w-0"
                  />
                  <button
                    type="button"
                    disabled={!inputValue.trim() && !songTitle.trim()}
                    onClick={() => handleSubmitStep()}
                    aria-label="Guardar canción"
                    className="w-12 rounded-xl btn-champagne flex items-center justify-center cursor-pointer shrink-0"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              /* Standard composer row with optional photo button */
              <div className="space-y-2">
                {step === 14 && gift.uva12PhotoDataUrl && (
                  <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-[#16142C]/90 border border-[#E8C56D]/30 animate-fade-up">
                    <img
                      src={gift.uva12PhotoDataUrl}
                      alt="Vista previa foto campanada 12"
                      className="w-11 h-11 rounded-lg object-cover border border-white/15 shrink-0"
                    />
                    <span className="text-[11px] text-[#F5D98E] flex-1 truncate">
                      Foto extra lista para la campanada 12
                    </span>
                    <button
                      type="button"
                      onClick={() => setGift((prev) => ({ ...prev, uva12PhotoDataUrl: undefined }))}
                      className="text-rose-300 hover:text-rose-200 p-1 cursor-pointer"
                      aria-label="Quitar foto extra"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
                {photoError && step === 14 && (
                  <p className="text-xs text-rose-400">{photoError}</p>
                )}
                <div className="flex items-end gap-2">
                  {(step === 7 || step === 14) && (
                    <button
                      type="button"
                      disabled={photoLoading}
                      onClick={() =>
                        step === 14
                          ? uva12FileInputRef.current?.click()
                          : fileInputRef.current?.click()
                      }
                      title={step === 14 ? 'Adjuntar foto para la campanada 12' : 'Agregar o cambiar foto'}
                      aria-label="Subir foto"
                      className="h-11 px-3 rounded-xl bg-white/8 hover:bg-white/15 border border-white/12 text-xs text-[#F7F0DE]/85 flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-50"
                    >
                      {photoLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin text-[#E8C56D]" />
                      ) : (
                        <Camera className="w-4 h-4 text-[#E8C56D]" />
                      )}
                      <span>Foto</span>
                    </button>
                  )}
                <textarea
                  rows={step === 0 || step === 1 ? 1 : 2}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmitStep();
                    }
                  }}
                  placeholder={
                    step === 0
                      ? 'Ej: Sofía, Mateo, Vale...'
                      : step === 1
                      ? 'Ej: Flor, Nico, Martina...'
                      : step === 16
                      ? 'Por un 2027 lleno de...'
                      : activeUvaMeta?.placeholder || 'Escribe tu mensaje...'
                  }
                  className="flex-1 rounded-2xl bg-[#16142C] border border-white/15 px-4 py-2.5 text-sm text-[#F7F0DE] placeholder:text-[#F7F0DE]/35 focus:border-[#E8C56D] outline-none resize-none leading-snug"
                />
                <button
                  type="button"
                  disabled={!inputValue.trim() && step !== 16}
                  onClick={() => handleSubmitStep()}
                  aria-label="Enviar respuesta"
                  className="h-11 w-11 rounded-2xl btn-champagne flex items-center justify-center cursor-pointer shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Edit modal for tapping any saved mini-card */}
      {editingStep !== null && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#060711]/80 backdrop-blur-sm p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-[#16142C] border border-[#E8C56D]/30 p-5 space-y-4 animate-fade-up">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-editorial text-2xl text-[#F7F0DE]">
                Retocar esta tarjeta
              </h3>
              <button
                type="button"
                onClick={() => {
                  setEditingStep(null);
                  setInputValue('');
                }}
                aria-label="Cerrar"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#F7F0DE]/70 hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {editingStep === 2 ? (
              <div className="space-y-3">
                {gift.photoDataUrl && (
                  <img
                    src={gift.photoDataUrl}
                    alt="Foto actual"
                    className="w-full h-48 object-cover rounded-xl border border-white/15"
                  />
                )}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 py-2.5 rounded-xl btn-champagne text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Camera className="w-4 h-4" />
                    <span>{gift.photoDataUrl ? 'Cambiar foto' : 'Subir foto'}</span>
                  </button>
                  {gift.photoDataUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setGift((prev) => ({ ...prev, photoDataUrl: undefined }));
                        setEditingStep(null);
                      }}
                      className="px-4 py-2.5 rounded-xl border border-rose-400/40 text-rose-300 text-sm flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Quitar</span>
                    </button>
                  )}
                </div>
              </div>
            ) : editingStep === 4 ? (
              <div className="space-y-2.5">
                {[0, 1, 2].map((idx) => (
                  <input
                    key={idx}
                    type="text"
                    value={resInputs[idx]}
                    onChange={(e) => {
                      const next: [string, string, string] = [...resInputs] as [string, string, string];
                      next[idx] = e.target.value;
                      setResInputs(next);
                    }}
                    className="w-full rounded-xl bg-[#0B0D1D] border border-white/15 px-3 py-2.5 text-sm text-[#F7F0DE] outline-none"
                  />
                ))}
                <button
                  type="button"
                  onClick={saveEditModal}
                  className="w-full py-3 rounded-xl btn-champagne text-sm font-semibold cursor-pointer"
                >
                  Guardar cambios
                </button>
              </div>
            ) : editingStep === 9 ? (
              <div className="space-y-2.5">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Destino"
                  className="w-full rounded-xl bg-[#0B0D1D] border border-white/15 px-3 py-2.5 text-sm text-[#F7F0DE] outline-none"
                />
                <textarea
                  rows={2}
                  value={extraNote}
                  onChange={(e) => setExtraNote(e.target.value)}
                  placeholder="Frase corta"
                  className="w-full rounded-xl bg-[#0B0D1D] border border-white/15 px-3 py-2.5 text-sm text-[#F7F0DE] outline-none resize-none"
                />
                <button
                  type="button"
                  onClick={saveEditModal}
                  className="w-full py-3 rounded-xl btn-champagne text-sm font-semibold cursor-pointer"
                >
                  Guardar cambios
                </button>
              </div>
            ) : editingStep === 10 ? (
              <div className="space-y-2.5">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="URL de Spotify"
                  className="w-full rounded-xl bg-[#0B0D1D] border border-white/15 px-3 py-2 text-xs text-[#F7F0DE] outline-none"
                />
                <input
                  type="text"
                  value={songTitle}
                  onChange={(e) => setSongTitle(e.target.value)}
                  placeholder="Título"
                  className="w-full rounded-xl bg-[#0B0D1D] border border-white/15 px-3 py-2.5 text-sm text-[#F7F0DE] outline-none"
                />
                <input
                  type="text"
                  value={songArtist}
                  onChange={(e) => setSongArtist(e.target.value)}
                  placeholder="Artista"
                  className="w-full rounded-xl bg-[#0B0D1D] border border-white/15 px-3 py-2.5 text-sm text-[#F7F0DE] outline-none"
                />
                <button
                  type="button"
                  onClick={saveEditModal}
                  className="w-full py-3 rounded-xl btn-champagne text-sm font-semibold cursor-pointer"
                >
                  Guardar cambios
                </button>
              </div>
            ) : editingStep === 15 ? (
              <div className="space-y-3">
                <div className="flex justify-center">
                  <PadlockSvg initials={lockInitials} shape={lockShape} color={lockColor} size={86} />
                </div>
                <input
                  type="text"
                  maxLength={9}
                  value={lockInitials}
                  onChange={(e) => setLockInitials(e.target.value)}
                  className="w-full rounded-xl bg-[#0B0D1D] border border-white/15 px-3 py-2 text-sm text-[#F7F0DE] outline-none"
                />
                <input
                  type="text"
                  maxLength={40}
                  value={lockMessage}
                  onChange={(e) => setLockMessage(e.target.value)}
                  className="w-full rounded-xl bg-[#0B0D1D] border border-white/15 px-3 py-2 text-sm text-[#F7F0DE] outline-none"
                />
                <button
                  type="button"
                  onClick={saveEditModal}
                  className="w-full py-3 rounded-xl btn-champagne text-sm font-semibold cursor-pointer"
                >
                  Guardar cambios
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <textarea
                  rows={4}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  className="w-full rounded-xl bg-[#0B0D1D] border border-white/15 px-3.5 py-2.5 text-sm text-[#F7F0DE] outline-none resize-none"
                />
                {editingStep === 14 && (
                  <div className="space-y-2.5 pt-1">
                    {gift.uva12PhotoDataUrl && (
                      <img
                        src={gift.uva12PhotoDataUrl}
                        alt="Foto campanada 12"
                        className="w-full h-40 object-cover rounded-xl border border-white/15"
                      />
                    )}
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => uva12FileInputRef.current?.click()}
                        className="flex-1 py-2 rounded-xl bg-white/8 hover:bg-white/14 border border-white/15 text-xs text-[#F7F0DE] flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Camera className="w-3.5 h-3.5 text-[#E8C56D]" />
                        <span>{gift.uva12PhotoDataUrl ? 'Cambiar foto extra' : 'Adjuntar foto extra'}</span>
                      </button>
                      {gift.uva12PhotoDataUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setGift((prev) => ({ ...prev, uva12PhotoDataUrl: undefined }))
                          }
                          className="px-3 py-2 rounded-xl border border-rose-400/40 text-rose-300 text-xs flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Quitar</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
                <button
                  type="button"
                  onClick={saveEditModal}
                  className="w-full py-3 rounded-xl btn-champagne text-sm font-semibold cursor-pointer"
                >
                  Guardar cambios
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
