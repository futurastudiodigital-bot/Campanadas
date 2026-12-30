import { useMemo, useRef, useState } from 'react';
import {
  Check,
  Download,
  ExternalLink,
  Flame,
  Heart,
  Home,
  Loader2,
  Mail,
  Pencil,
  Plane,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { ConstellationData, GiftData, ReceiverMemory } from '../types';
import { UVAS_META } from '../lib/steps';
import { sound } from '../lib/audio';
import { bgMusic, normalizeBgMusicId } from '../lib/backgroundMusic';
import { useBgMusic } from '../lib/useBgMusic';
import { downloadTimeCapsulePdf } from '../lib/pdfGenerator';
import { AmbientSky } from './AmbientSky';
import { FireworksCanvas } from './FireworksCanvas';
import { GrapeRing } from './GrapeAvatar';
import { MusicControl } from './MusicControl';
import { VoucherCard } from './VoucherCard';
import { InteractiveTiltCard } from './InteractiveTiltCard';
import {
  FinaleCascadeText,
  LiveTypingMessage,
  OracleProphecyReveal,
  RadiantInkLines,
  ShimmerWords,
} from './KineticText';
import { ScratchRevealPolaroid } from './ScratchRevealPolaroid';
import {
  BridgePadlockBonus,
  BurnPaperRitual,
  ChampagneToastScene,
  ConstellationBonus,
  SignaturePromiseCard,
} from './ReceiverInteractiveWidgets';
import { CapsulePdfTemplates } from './CapsulePdfTemplates';
import { PreviewEditModal, type PreviewSectionId } from './PreviewEditModal';
import { FinalPhotoMemoryScene } from './FinalPhotoMemoryScene';

type Stage =
  | { type: 'welcome' }
  | { type: 'chime'; num: number }
  | { type: 'uva'; num: number }
  | { type: 'bonus-constellation' }
  | { type: 'bonus-padlock' }
  | { type: 'bonus-photo' }
  | { type: 'toast' }
  | { type: 'closing' };

interface ReceiverExperienceProps {
  gift: GiftData;
  isPreview?: boolean;
  isSample?: boolean;
  onHome: () => void;
  onOpenShare?: () => void;
  onCreateOwn: () => void;
  onUpdateGift?: (updated: GiftData) => void;
  onEditInCreator?: (stepIndex: number) => void;
}

const INITIAL_MEMORY: ReceiverMemory = {
  lanternWish: '',
  constellation: null,
  signatureDataUrl: null,
  voucherRedeemed: false,
  secretLoved: false,
  resolutionsChecked: [false, false, false],
  paperBurned: false,
  lockKeyDropped: false,
  toastClinked: false,
  flightLaunched: false,
  selectedOracleIndex: null,
};

export function ReceiverExperience({
  gift,
  isPreview = false,
  isSample = false,
  onHome,
  onOpenShare,
  onCreateOwn,
  onUpdateGift,
  onEditInCreator,
}: ReceiverExperienceProps) {
  const [stage, setStage] = useState<Stage>({ type: 'welcome' });
  const [exitStyle, setExitStyle] = useState<'none' | 'left' | 'up' | 'zoom'>('none');
  const exitingRef = useRef(false);
  const [muted, setMuted] = useState(sound.isMuted());
  const music = useBgMusic(gift.bgMusicId ?? 'christmas');
  const [memory, setMemory] = useState<ReceiverMemory>(INITIAL_MEMORY);
  const [lanternDraft, setLanternDraft] = useState('');
  const [lanternLit, setLanternLit] = useState(false);
  const [heartBurst, setHeartBurst] = useState(false);
  const [uva3TypingState, setUva3TypingState] = useState<'typing-indicator' | 'streaming' | 'done'>('typing-indicator');
  const [uva5Revealed, setUva5Revealed] = useState(false);
  const [uva9Phase, setUva9Phase] = useState<'burn' | 'lock'>('burn');
  const [vinylPlaying, setVinylPlaying] = useState(true);
  const [fireworkBurst, setFireworkBurst] = useState(0);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfDone, setPdfDone] = useState(false);
  const [pdfError, setPdfError] = useState('');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editToast, setEditToast] = useState<string | null>(null);

  const canEdit = Boolean(isPreview && onUpdateGift);

  const getCurrentEditSection = (): PreviewSectionId => {
    if (stage.type === 'welcome') return 'names';
    if (stage.type === 'chime' || stage.type === 'uva') {
      if (stage.type === 'uva' && stage.num === 9 && uva9Phase === 'lock') {
        return 'lock';
      }
      return `uva-${stage.num}` as PreviewSectionId;
    }
    if (stage.type === 'bonus-padlock') return 'lock';
    if (stage.type === 'toast') return 'toast';
    if (stage.type === 'bonus-constellation') return 'uva-7';
    return 'uva-12';
  };

  const handleSaveFromPreview = (updated: GiftData, targetSection: PreviewSectionId) => {
    onUpdateGift?.(updated);

    if (updated.bgMusicId && updated.bgMusicId !== gift.bgMusicId) {
      bgMusic.selectTrack(normalizeBgMusicId(updated.bgMusicId), true);
    }

    const currentSection = getCurrentEditSection();
    if (targetSection !== currentSection && targetSection !== 'music') {
      if (targetSection === 'names') {
        transitionToStage({ type: 'welcome' }, 'zoom');
      } else if (targetSection === 'lock') {
        setUva9Phase('lock');
        transitionToStage({ type: 'uva', num: 9 }, 'up');
      } else if (targetSection === 'toast') {
        transitionToStage({ type: 'toast' }, 'zoom');
      } else if (targetSection.startsWith('uva-')) {
        const n = Number(targetSection.replace('uva-', ''));
        if (n >= 1 && n <= 12) {
          if (n === 9) setUva9Phase('burn');
          transitionToStage({ type: 'uva', num: n }, 'left');
        }
      }
    }

    setEditModalOpen(false);
    setEditToast('Cambios guardados en la muestra ✓');
    window.setTimeout(() => setEditToast(null), 2400);
  };

  const triggerBurst = () => setFireworkBurst((b) => b + 1);

  const transitionToStage = (next: Stage, style: 'left' | 'up' | 'zoom' = 'left') => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    setExitStyle(style);
    window.setTimeout(() => {
      setStage(next);
      setExitStyle('none');
      exitingRef.current = false;
    }, 330);
  };

  const stageKey =
    stage.type === 'chime'
      ? `chime-${stage.num}`
      : stage.type === 'uva'
      ? `uva-${stage.num}${stage.num === 9 ? `-${uva9Phase}` : ''}`
      : stage.type;

  const getEnterClass = (): string => {
    if (stage.type === 'welcome') return 'animate-card-enter-welcome';
    if (stage.type === 'chime') return 'animate-card-enter-bloom';
    if (stage.type === 'bonus-photo' || stage.type === 'toast' || stage.type === 'closing') return 'animate-card-enter-finale';
    if (stage.type === 'bonus-constellation' || stage.type === 'bonus-padlock') {
      return 'animate-card-enter-unfold';
    }
    if (stage.type === 'uva') {
      if (stage.num === 12) return 'animate-card-enter-finale';
      const cycle = [
        'animate-card-enter-unfold',
        'animate-card-enter-swirl',
        'animate-card-enter-slide-r',
        'animate-card-enter-bloom',
      ];
      return cycle[(stage.num - 1) % cycle.length];
    }
    return 'animate-card-enter-bloom';
  };

  const stageMotionClass =
    exitStyle === 'left'
      ? 'animate-card-exit-left'
      : exitStyle === 'up'
      ? 'animate-card-exit-up'
      : exitStyle === 'zoom'
      ? 'animate-card-exit-zoom'
      : getEnterClass();

  const activeNum =
    stage.type === 'chime' || stage.type === 'uva'
      ? stage.num
      : stage.type === 'bonus-constellation'
      ? 7
      : stage.type === 'bonus-padlock'
      ? 10
      : stage.type === 'bonus-photo' || stage.type === 'toast' || stage.type === 'closing'
      ? 12
      : 0;

  const currentHue = useMemo(() => {
    if (stage.type === 'welcome') return 'midnight';
    if (stage.type === 'bonus-photo' || stage.type === 'toast' || stage.type === 'closing') return 'gold';
    if (stage.type === 'bonus-constellation' || stage.type === 'bonus-padlock') return 'indigo';
    return UVAS_META[Math.max(0, Math.min(11, activeNum - 1))]?.accentHue ?? 'violet';
  }, [stage.type, activeNum]);

  const confettiPieces = useMemo(() => {
    return Array.from({ length: 34 }, (_, i) => ({
      id: i,
      left: `${((i * 29 + 7) % 98) + 1}%`,
      delay: `${((i * 0.23) % 3.2).toFixed(2)}s`,
      dur: `${(3.6 + (i % 5) * 0.7).toFixed(2)}s`,
      color: i % 3 === 0 ? '#F5D98E' : i % 3 === 1 ? '#A86BF0' : '#E8C56D',
      size: i % 4 === 0 ? 10 : 7,
      round: i % 5 === 0,
    }));
  }, []);

  const handleToggleSound = () => {
    const nextMuted = sound.toggleMute();
    setMuted(nextMuted);
  };

  const goToChime = (num: number, style: 'left' | 'up' | 'zoom' = 'left') => {
    if (num > 12) {
      transitionToStage({ type: 'toast' }, 'zoom');
    } else {
      transitionToStage({ type: 'chime', num }, style);
    }
  };

  const handleNextAfterUva = (num: number) => {
    sound.playGrapeTap();
    if (num === 7) {
      transitionToStage({ type: 'bonus-constellation' }, 'up');
    } else if (num === 12) {
      transitionToStage({ type: 'bonus-photo' }, 'zoom');
    } else {
      goToChime(num + 1, num % 2 === 0 ? 'up' : 'left');
    }
  };

  const handleDownloadPdf = async () => {
    setPdfError('');
    setPdfLoading(true);
    try {
      await downloadTimeCapsulePdf(gift);
      setPdfDone(true);
      sound.playConfettiFanfare();
    } catch (err) {
      setPdfError(err instanceof Error ? err.message : 'No pudimos generar el PDF. Inténtalo de nuevo.');
    } finally {
      setPdfLoading(false);
    }
  };

  const handleReplay = () => {
    sound.playWaxSealBreak();
    setLanternLit(false);
    setUva5Revealed(false);
    setUva9Phase('burn');
    setUva3TypingState('typing-indicator');
    transitionToStage({ type: 'welcome' }, 'zoom');
  };

  const handleLightLantern = () => {
    const wish = lanternDraft.trim() || 'Que este 2027 nos encuentre felices y tranquilos.';
    setMemory((prev) => ({ ...prev, lanternWish: wish }));
    setLanternLit(true);
    triggerBurst();
    sound.playLanternLight();
  };

  const allResChecked = memory.resolutionsChecked.every(Boolean);

  const fireworksActive =
    stage.type === 'welcome' ||
    stage.type === 'closing' ||
    stage.type === 'bonus-photo' ||
    stage.type === 'toast' ||
    (stage.type === 'uva' && stage.num === 12);
  const fireworksIntensity =
    (stage.type === 'uva' && stage.num === 12) || stage.type === 'closing' || (stage.type === 'toast' && memory.toastClinked)
      ? 'grand'
      : 'gentle';

  return (
    <div className="relative min-h-dvh flex flex-col overflow-hidden">
      <AmbientSky hue={currentHue} intensity="bright" />
      <FireworksCanvas
        active={fireworksActive}
        intensity={fireworksIntensity}
        burstTrigger={fireworkBurst}
      />

      {/* Confetti rain for Uva 12 and Closing */}
      {(stage.type === 'uva' && stage.num === 12) || stage.type === 'closing' ? (
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-10" aria-hidden="true">
          {confettiPieces.map((c) => (
            <span
              key={c.id}
              className="absolute top-0"
              style={{
                left: c.left,
                width: `${c.size}px`,
                height: c.round ? `${c.size}px` : `${c.size * 1.6}px`,
                borderRadius: c.round ? '9999px' : '2px',
                backgroundColor: c.color,
                opacity: 0.9,
                animation: `confettiFall ${c.dur} linear ${c.delay} infinite`,
              }}
            />
          ))}
        </div>
      ) : null}

      {/* Discreet top bar */}
      <header className="relative z-30 w-full max-w-xl mx-auto px-3 sm:px-4 pt-3.5 pb-2 flex items-center justify-between gap-2 min-w-0">
        <div className="flex items-center gap-1.5 shrink-0">
          {isPreview && (
            <button
              type="button"
              onClick={onHome}
              className="px-2.5 py-1.5 rounded-lg bg-white/8 hover:bg-white/14 text-xs text-[#F7F0DE]/85 flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Inicio</span>
            </button>
          )}
        </div>

        {/* 12-dot discreet progress (clickable in preview to jump to any campanada) */}
        {stage.type !== 'welcome' && (
          <div className="flex items-center gap-0.5 sm:gap-1 min-w-0" aria-label={`Campanada ${activeNum} de 12`}>
            {Array.from({ length: 12 }, (_, i) => {
              const n = i + 1;
              const isPast = n < activeNum || stage.type === 'closing';
              const isCurrent = n === activeNum && stage.type !== 'closing';
              const dotHex = n % 2 === 1 ? '#A86BF0' : '#A7D94B';
              const dot = (
                <span
                  className="block rounded-full transition-all duration-300 shrink-0"
                  style={{
                    width: isCurrent ? '8px' : '5px',
                    height: isCurrent ? '8px' : '5px',
                    backgroundColor: isPast || isCurrent ? dotHex : 'rgba(247,240,222,0.2)',
                    boxShadow: isCurrent ? `0 0 10px ${dotHex}` : 'none',
                  }}
                />
              );
              return canEdit ? (
                <button
                  key={n}
                  type="button"
                  onClick={() => {
                    sound.playGrapeTap();
                    if (n === 9) setUva9Phase('burn');
                    transitionToStage({ type: 'uva', num: n }, n > activeNum ? 'left' : 'up');
                  }}
                  title={`Ir a la campanada ${n}`}
                  aria-label={`Ir a la campanada ${n}`}
                  className="p-1 flex items-center justify-center rounded-full hover:bg-white/10 cursor-pointer shrink-0"
                >
                  {dot}
                </button>
              ) : (
                <span key={n} className="p-0.5 flex items-center justify-center shrink-0">
                  {dot}
                </span>
              );
            })}
          </div>
        )}

        <div className="flex items-center gap-1.5 shrink-0">
          {isPreview && onOpenShare && (
            <button
              type="button"
              onClick={onOpenShare}
              className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#E8C56D]/20 hover:bg-[#E8C56D]/30 border border-[#E8C56D]/45 text-xs font-medium text-[#F5D98E] cursor-pointer whitespace-nowrap"
            >
              <span className="hidden sm:inline">Envíaselas a {gift.recipientName} →</span>
              <span className="sm:hidden">Enviar →</span>
            </button>
          )}
        </div>
      </header>

      {/* Floating background music selector & SFX control */}
      <MusicControl
        variant="floating"
        selectedTrack={music.selectedTrack}
        isPlaying={music.isPlaying}
        volume={music.volume}
        sfxMuted={muted}
        onSelectTrack={(id) => music.selectTrack(id, true)}
        onChangeVolume={music.setVolume}
        onToggleSfx={handleToggleSound}
      />

      {/* Floating "Editar" pill button (preview mode only, bottom-left opposite MusicControl) */}
      {canEdit && (
        <button
          type="button"
          onClick={() => {
            sound.playGrapeTap();
            setEditModalOpen(true);
          }}
          className="fixed bottom-5 left-4 z-40 h-11 px-4 rounded-full bg-[#16142C]/90 hover:bg-[#1E1A3B] border border-[#E8C56D]/40 backdrop-blur-md text-[#F5D98E] text-xs font-medium flex items-center gap-1.5 shadow-[0_12px_30px_rgba(0,0,0,0.5)] cursor-pointer transition-colors"
          aria-label="Editar esta sección"
        >
          <Pencil className="w-3.5 h-3.5" />
          <span>Editar</span>
        </button>
      )}

      {/* Quick confirmation toast after saving an edit from preview */}
      {editToast && (
        <div
          role="status"
          className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[#191532]/95 border border-[#A7D94B]/50 text-[#DCFCE7] text-xs font-medium shadow-xl whitespace-nowrap animate-fade-up"
        >
          {editToast}
        </div>
      )}

      {/* Main stage viewport */}
      <main
        className={`relative z-20 flex-1 w-full max-w-xl mx-auto px-5 py-6 flex flex-col items-center justify-center perspective-1200 ${
          canEdit ? 'pb-24' : 'pb-20'
        }`}
      >
        <div key={stageKey} className={`w-full flex flex-col items-center ${stageMotionClass}`}>
        {/* ==================== WELCOME SCREEN ==================== */}
        {stage.type === 'welcome' && (
          <div className="flex flex-col items-center text-center">
            <div className="animate-float-slow">
              <GrapeRing size={300}>
                <p className="text-[10px] tracking-[0.26em] text-[#E8C56D] font-medium uppercase mb-1.5">
                  Feliz Año Nuevo
                </p>
                <h1 className="font-handwriting text-6xl sm:text-[4.2rem] text-[#F5D98E] leading-[0.95] drop-shadow-[0_4px_24px_rgba(232,197,109,0.35)]">
                  {gift.recipientName}
                </h1>
                <p className="text-[10px] tracking-[0.26em] text-[#F7F0DE]/78 uppercase mt-2">
                  12 cartas para ti
                </p>
              </GrapeRing>
            </div>

            <p className="font-serif-editorial italic text-xl text-[#F7F0DE]/85 max-w-[30ch] mt-5 mb-8 leading-snug">
              {gift.senderName} ha escondido una carta en cada uva.
            </p>

            {/* Golden wax seal with red heart */}
            <button
              type="button"
              onClick={() => {
                sound.playWaxSealBreak();
                bgMusic.autoStartIfAllowed(gift.bgMusicId ?? 'christmas');
                triggerBurst();
                goToChime(1, 'zoom');
              }}
              aria-label="Tocar el sello para empezar"
              className="group flex flex-col items-center gap-3 cursor-pointer focus-visible:outline-none"
            >
              <div
                className="relative w-24 h-24 rounded-full flex items-center justify-center animate-seal-heartbeat group-hover:scale-105 group-active:scale-95 transition-transform"
                style={{
                  background:
                    'radial-gradient(circle at 35% 30%, #FCE8A6 0%, #E8C56D 52%, #B5882A 100%)',
                  border: '2px solid rgba(255, 250, 230, 0.72)',
                }}
              >
                <div className="w-18 h-18 rounded-full border border-[#8A6518]/45 flex items-center justify-center">
                  <Heart className="w-9 h-9 text-[#B81E3A] fill-[#B81E3A] drop-shadow-sm group-hover:scale-110 transition-transform" />
                </div>
              </div>
              <span className="text-xs tracking-[0.18em] text-[#F5D98E]/95 uppercase animate-pulse">
                Toca el sello para empezar
              </span>
            </button>
          </div>
        )}

        {/* ==================== CHIME TRANSITION (1..12) ==================== */}
        {stage.type === 'chime' && (
          <div className="flex flex-col items-center text-center">
            <div className="animate-float-slow">
              <GrapeRing
                size={296}
                activeUva={stage.num}
                interactive
                onSelectActive={() => {
                  sound.playGrapeTap();
                  if (stage.num === 12) sound.playConfettiFanfare();
                  transitionToStage({ type: 'uva', num: stage.num }, 'zoom');
                }}
              >
                <span className="text-[11px] tracking-[0.3em] text-[#E8C56D] uppercase mb-1">
                  Campanada
                </span>
                <span className="font-serif-editorial text-[5.4rem] leading-none text-[#F7F0DE] tabular-nums">
                  {stage.num}
                </span>
                <span className="text-[11px] tracking-[0.16em] text-[#F7F0DE]/65 mt-2">
                  {UVAS_META[stage.num - 1].shortLabel}
                </span>
              </GrapeRing>
            </div>

            <button
              type="button"
              onClick={() => {
                sound.playGrapeTap();
                if (stage.num === 12) {
                  sound.playConfettiFanfare();
                  triggerBurst();
                }
                transitionToStage({ type: 'uva', num: stage.num }, 'zoom');
              }}
              className="mt-7 px-6 py-2.5 rounded-full bg-[#A86BF0]/18 hover:bg-[#A86BF0]/30 border border-[#E8C56D]/40 text-sm text-[#F5D98E] cursor-pointer transition-colors btn-latent-violet"
            >
              Toca la uva que brilla ✨
            </button>
          </div>
        )}

        {/* ==================== UVA 1: UN DESEO PARA TI ==================== */}
        {stage.type === 'uva' && stage.num === 1 && (
          <div className="w-full max-w-md flex flex-col items-center text-center space-y-6">
            <p className="text-[11px] tracking-[0.26em] text-[#D8B8FF] font-semibold uppercase animate-stagger-pop">
              Tu deseo para 2027
            </p>
            <InteractiveTiltCard className="w-full">
              <button
                type="button"
                onClick={() => {
                  sound.playStarCatch(1);
                  triggerBurst();
                }}
                className="w-full rounded-3xl bg-gradient-to-b from-[#1E163D]/92 to-[#120E26]/92 border border-[#D8B8FF]/30 p-7 sm:p-8 animate-border-glow animate-card-float cursor-pointer"
              >
                <ShimmerWords
                  key={`u1-${gift.uva1Wish.slice(0, 12)}`}
                  text={`«${gift.uva1Wish}»`}
                  className="font-serif-editorial italic text-[1.9rem] sm:text-[2.2rem] leading-[1.3] text-[#F5D98E]"
                />
                <div className="w-24 h-px mx-auto my-5 bg-gradient-to-r from-transparent via-[#F5D98E]/75 to-transparent" />
                <p className="text-[11px] tracking-[0.2em] text-[#F7F0DE]/65 animate-fade-up" style={{ animationDelay: '700ms' }}>
                  Pedido a las 00:00 · toca la carta para pedirlo ✨
                </p>
                <p className="font-handwriting text-3xl text-[#F7F0DE] mt-3 animate-fade-up" style={{ animationDelay: '950ms' }}>
                  – {gift.senderName}
                </p>
              </button>
            </InteractiveTiltCard>
            <button
              type="button"
              onClick={() => handleNextAfterUva(1)}
              className="mt-2 w-full py-3.5 px-6 rounded-2xl btn-champagne font-semibold text-sm cursor-pointer animate-fade-up"
              style={{ animationDelay: '1150ms' }}
            >
              Próxima campana →
            </button>
          </div>
        )}

        {/* ==================== UVA 2: 3 PROPÓSITOS 2027 ==================== */}
        {stage.type === 'uva' && stage.num === 2 && (
          <div className="w-full max-w-md flex flex-col items-center space-y-5">
            <div className="text-center">
              <p className="text-[11px] tracking-[0.24em] text-[#A7D94B] font-semibold uppercase mb-1.5">
                Uva 2 · Propósitos 2027
              </p>
              <h2 className="font-serif-editorial italic text-4xl text-[#F7F0DE]">
                Este año vamos a...
              </h2>
              <p className="text-xs text-[#F7F0DE]/65 mt-2">
                Toca cada corazón para decirle que sí ❤️
              </p>
            </div>

            <div className="w-full space-y-3">
              {gift.uva2Resolutions.map((item, idx) => {
                const checked = memory.resolutionsChecked[idx];
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      sound.playHeartPop();
                      if (!checked) triggerBurst();
                      setMemory((prev) => {
                        const next = [...prev.resolutionsChecked] as [boolean, boolean, boolean];
                        next[idx] = !next[idx];
                        return { ...prev, resolutionsChecked: next };
                      });
                    }}
                    style={{ animationDelay: `${idx * 160}ms` }}
                    className={`w-full text-left p-4 rounded-2xl border flex items-center justify-between gap-4 transition-all duration-300 cursor-pointer animate-stagger-pop active:scale-[0.97] ${
                      checked
                        ? 'bg-[#A7D94B]/18 border-[#A7D94B]/65 text-[#F7F0DE] shadow-[0_0_24px_rgba(167,217,75,0.28)] scale-[1.01]'
                        : 'bg-[#16142C]/88 border-white/14 text-[#F7F0DE]/85 hover:border-[#E8C56D]/50 hover:-translate-y-0.5'
                    }`}
                  >
                    <span className="font-serif-editorial text-xl leading-snug">{item}</span>
                    <Heart
                      className={`w-6 h-6 shrink-0 transition-all duration-300 ${
                        checked
                          ? 'text-[#E85272] fill-[#E85272] scale-125 drop-shadow-[0_0_10px_rgba(232,82,114,0.8)]'
                          : 'text-[#F7F0DE]/50 animate-pulse'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={!allResChecked}
              onClick={() => handleNextAfterUva(2)}
              className="w-full py-3.5 px-6 rounded-2xl btn-champagne font-semibold text-sm cursor-pointer"
            >
              {allResChecked ? 'Próxima campana →' : 'Marca los 3 corazones para seguir'}
            </button>
          </div>
        )}

        {/* ==================== UVA 3: CHAT PRIVADO 00:00 ==================== */}
        {stage.type === 'uva' && stage.num === 3 && (
          <div className="w-full max-w-md flex flex-col items-center space-y-5">
            <p className="text-[11px] tracking-[0.24em] text-[#9BB0FF] font-semibold uppercase">
              Uva 3 · Lo que nunca te dije
            </p>

            {/* Private chat window mockup with REAL-TIME live typing */}
            <InteractiveTiltCard className="w-full" maxTilt={5}>
            <div className="w-full rounded-3xl overflow-hidden bg-[#0E1324] border border-white/14 shadow-2xl animate-border-glow animate-card-float">
              <div className="flex items-center gap-3 px-4 py-3 bg-[#171E36] border-b border-white/8">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#A86BF0] to-[#5D3399] flex items-center justify-center font-semibold text-sm text-[#F7F0DE] animate-latent-pulse">
                  {gift.senderName.charAt(0).toUpperCase()}
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-[#F7F0DE] leading-tight">
                    {gift.senderName}
                  </p>
                  <p className="text-[11px] text-[#7ED96E]">
                    {uva3TypingState === 'done' ? 'en línea' : 'escribiendo...'}
                  </p>
                </div>
              </div>

              <div className="p-5 min-h-[225px] flex flex-col justify-between bg-[radial-gradient(circle_at_top,rgba(123,147,245,0.09),transparent_65%)]">
                <div className="text-center mb-4">
                  <span className="text-[10px] tracking-[0.22em] text-[#F7F0DE]/45 uppercase">
                    HOY · 00:00
                  </span>
                </div>

                <div className="relative flex justify-end">
                  <button
                    type="button"
                    disabled={uva3TypingState !== 'done'}
                    onClick={() => {
                      sound.playHeartPop();
                      triggerBurst();
                      setMemory((prev) => ({ ...prev, secretLoved: true }));
                      setHeartBurst(true);
                      setTimeout(() => setHeartBurst(false), 900);
                    }}
                    className={`relative max-w-[90%] text-left rounded-2xl rounded-br-sm bg-[#2563EB] px-4 py-3.5 text-white shadow-lg transition-all ${
                      uva3TypingState === 'done'
                        ? 'hover:bg-[#2C6EF2] cursor-pointer active:scale-[0.98]'
                        : 'cursor-default'
                    }`}
                  >
                    <p className="text-sm sm:text-[15px] leading-relaxed min-h-[1.5em]">
                      <LiveTypingMessage
                        key={`u3-${gift.uva3SecretMessage.slice(0, 12)}`}
                        text={gift.uva3SecretMessage}
                        onTypingStateChange={setUva3TypingState}
                      />
                    </p>
                    {uva3TypingState === 'done' && (
                      <div className="mt-1.5 flex items-center justify-end gap-1 text-[10px] text-white/75 animate-fade-up">
                        <span>00:00</span>
                        <span className="text-[#93E6FF] font-semibold">✓✓</span>
                      </div>
                    )}

                    {memory.secretLoved && (
                      <span className="absolute -bottom-3 -left-2 w-7 h-7 rounded-full bg-[#1C1736] border border-white/15 flex items-center justify-center shadow-md animate-stamp-slam">
                        <Heart className="w-3.5 h-3.5 text-[#F05A7E] fill-[#F05A7E]" />
                      </span>
                    )}
                    {heartBurst && (
                      <span className="absolute -top-6 right-4 animate-heart-burst pointer-events-none">
                        <Heart className="w-8 h-8 text-[#FF6B8E] fill-[#FF6B8E]" />
                      </span>
                    )}
                  </button>
                </div>

                <p className="text-center text-[11px] text-[#F7F0DE]/60 mt-6">
                  {uva3TypingState !== 'done'
                    ? 'Recibiendo un mensaje en vivo...'
                    : memory.secretLoved
                    ? 'Le encantó recibir tu corazón ❤️'
                    : 'Toca el mensaje para darle un ❤️'}
                </p>
              </div>
            </div>
            </InteractiveTiltCard>

            {memory.secretLoved && (
              <button
                type="button"
                onClick={() => handleNextAfterUva(3)}
                className="w-full py-3.5 px-6 rounded-2xl btn-champagne font-semibold text-sm cursor-pointer animate-fade-up"
              >
                Próxima campana →
              </button>
            )}
          </div>
        )}

        {/* ==================== UVA 4: VALE DE REGALO ==================== */}
        {stage.type === 'uva' && stage.num === 4 && (
          <div className="w-full max-w-md flex flex-col items-center space-y-5">
            <p className="text-[11px] tracking-[0.24em] text-[#E8C56D] font-semibold uppercase">
              Uva 4 · Tu regalo canjeable
            </p>
            <InteractiveTiltCard className="w-full">
              <div className="animate-card-float">
                <VoucherCard
                  title={gift.uva4Voucher}
                  recipientName={gift.recipientName}
                  senderName={gift.senderName}
                  redeemed={memory.voucherRedeemed}
                  onRedeem={() => {
                    sound.playStamp();
                    triggerBurst();
                    setMemory((prev) => ({ ...prev, voucherRedeemed: true }));
                  }}
                />
              </div>
            </InteractiveTiltCard>
            {memory.voucherRedeemed && (
              <button
                type="button"
                onClick={() => handleNextAfterUva(4)}
                className="w-full py-3.5 px-6 rounded-2xl btn-champagne font-semibold text-sm cursor-pointer animate-fade-up"
              >
                Próxima campana →
              </button>
            )}
          </div>
        )}

        {/* ==================== UVA 5: POLAROID 2026 (FROTAR PARA REVELAR) ==================== */}
        {stage.type === 'uva' && stage.num === 5 && (
          <div className="w-full max-w-md flex flex-col items-center space-y-6">
            <p className="text-[11px] tracking-[0.24em] text-[#F0AE65] font-semibold uppercase">
              Uva 5 · Nuestro momento de 2026
            </p>

            <ScratchRevealPolaroid
              key={`u5-${gift.photoDataUrl ? 'img' : 'txt'}`}
              photoDataUrl={gift.photoDataUrl}
              caption={gift.uva5MomentCaption}
              recipientName={gift.recipientName}
              senderName={gift.senderName}
              onRevealed={() => {
                setUva5Revealed(true);
                triggerBurst();
              }}
            />

            {uva5Revealed && (
              <button
                type="button"
                onClick={() => handleNextAfterUva(5)}
                className="w-full py-3.5 px-6 rounded-2xl btn-champagne font-semibold text-sm cursor-pointer animate-fade-up"
              >
                Próxima campana →
              </button>
            )}
          </div>
        )}

        {/* ==================== UVA 6: ADMIRACIÓN + FAROLILLO ==================== */}
        {stage.type === 'uva' && stage.num === 6 && (
          <div className="w-full max-w-md flex flex-col items-center text-center space-y-6">
            <p className="text-[11px] tracking-[0.24em] text-[#EC8FA9] font-semibold uppercase">
              Uva 6 · Lo que más admiro de ti
            </p>

            <RadiantInkLines
              key={`u6-${gift.uva6Admire.slice(0, 12)}`}
              text={`«${gift.uva6Admire}»`}
              className="font-serif-editorial italic text-[1.85rem] sm:text-3xl text-[#F7F0DE] leading-[1.35]"
            />

            {/* Interactive sky lantern ritual */}
            <div className="relative w-full rounded-3xl bg-[#141229]/85 border border-[#E8C56D]/25 p-5 overflow-hidden">
              {lanternLit && (
                <div className="fixed inset-x-0 bottom-20 flex justify-center pointer-events-none z-50">
                  <div className="animate-lantern-rise flex flex-col items-center">
                    <div
                      className="w-16 h-20 rounded-t-full rounded-b-2xl flex items-center justify-center shadow-[0_0_55px_rgba(255,190,85,0.9)]"
                      style={{
                        background:
                          'radial-gradient(circle at 50% 65%, #FFF8D6 0%, #F5B951 55%, #C96A29 100%)',
                      }}
                    >
                      <Flame className="w-6 h-6 text-[#FFFDF2]" />
                    </div>
                    <span className="mt-2 font-handwriting text-xl text-[#F5D98E] max-w-[160px] truncate">
                      {memory.lanternWish}
                    </span>
                  </div>
                </div>
              )}

              {!lanternLit ? (
                <div className="space-y-3">
                  <p className="text-xs text-[#F5D98E] tracking-wide">
                    Ahora enciende tu propio farolillo para el 2027
                  </p>
                  <input
                    type="text"
                    value={lanternDraft}
                    onChange={(e) => setLanternDraft(e.target.value)}
                    placeholder="Escribe el tuyo..."
                    className="w-full rounded-xl bg-[#0B0D1D] border border-white/15 px-4 py-3 text-sm text-[#F7F0DE] placeholder:text-[#F7F0DE]/35 focus:border-[#E8C56D] outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleLightLantern}
                    className="w-full py-3 rounded-xl btn-latent-fire text-[#1C1104] text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Flame className="w-4 h-4 animate-flame-flicker" />
                    <span>Encender el farolillo</span>
                  </button>
                </div>
              ) : (
                <div className="py-4 space-y-2 animate-fade-up">
                  <Sparkles className="w-6 h-6 text-[#F5D98E] mx-auto" />
                  <p className="font-serif-editorial italic text-xl text-[#F5D98E]">
                    Tu farolillo ya vuela hacia el cielo ✨
                  </p>
                  <p className="text-xs text-[#F7F0DE]/65">
                    Guardamos «{memory.lanternWish}» en tu cápsula del tiempo.
                  </p>
                </div>
              )}
            </div>

            {lanternLit && (
              <button
                type="button"
                onClick={() => handleNextAfterUva(6)}
                className="w-full py-3.5 px-6 rounded-2xl btn-champagne font-semibold text-sm cursor-pointer animate-fade-up"
              >
                Próxima campana →
              </button>
            )}
          </div>
        )}

        {/* ==================== UVA 7: TARJETA DE EMBARQUE ==================== */}
        {stage.type === 'uva' && stage.num === 7 && (
          <div className="w-full max-w-md flex flex-col items-center space-y-5">
            <p className="text-[11px] tracking-[0.24em] text-[#7BC4E8] font-semibold uppercase">
              Uva 7 · Un sitio al que llevarte
            </p>

            {/* Boarding pass card with 3D tilt */}
            <InteractiveTiltCard className="w-full">
            <div className="w-full rounded-3xl overflow-hidden parchment-surface text-[#1C1720] shadow-2xl animate-card-float">
              <div className="bg-[#141A33] text-[#F5D98E] px-6 py-4 flex items-center justify-between">
                <span className="text-[10px] tracking-[0.26em] font-semibold uppercase">
                  Próximo destino · 2027
                </span>
                <Plane className="w-4 h-4" />
              </div>

              <div className="p-6">
                <div className="flex items-center justify-between gap-2 mb-5">
                  <div className="text-left">
                    <p className="text-[10px] tracking-[0.2em] text-[#806F54]">ORIGEN</p>
                    <p className="font-serif-editorial text-2xl font-semibold text-[#181C2E]">
                      Aquí
                    </p>
                  </div>

                  {/* Dotted flight arc */}
                  <div className="flex-1 relative h-12 mx-2 flex items-center justify-center">
                    <svg viewBox="0 0 120 40" className="w-full h-10 overflow-visible">
                      <path
                        d="M 4 32 Q 60 -6 116 32"
                        fill="none"
                        stroke="#B8933A"
                        strokeWidth="1.6"
                        strokeDasharray="4 4"
                      />
                      <circle cx="4" cy="32" r="3.5" fill="#181C2E" />
                      <circle cx="116" cy="32" r="3.5" fill="#B8933A" />
                      <g
                        style={{
                          transform: memory.flightLaunched
                            ? 'translate(106px, 22px) rotate(28deg)'
                            : 'translate(4px, 22px) rotate(-25deg)',
                          transition: 'transform 1.15s cubic-bezier(0.22, 1, 0.36, 1)',
                        }}
                      >
                        <path d="M-6 0 L6 0 L2 -3 M6 0 L2 3" stroke="#181C2E" strokeWidth="2.2" fill="none" strokeLinecap="round" />
                      </g>
                    </svg>
                  </div>

                  <div className="text-right">
                    <p className="text-[10px] tracking-[0.2em] text-[#806F54]">DESTINO</p>
                    <p className="font-serif-editorial text-2xl font-semibold text-[#181C2E]">
                      {gift.uva7Destination.place}
                    </p>
                  </div>
                </div>

                {gift.uva7Destination.note && (
                  <p className="font-serif-editorial italic text-xl text-[#2F261A] text-center mb-5 leading-snug">
                    «{gift.uva7Destination.note}»
                  </p>
                )}

                <div className="border-t border-dashed border-[#A68A55]/45 pt-4 grid grid-cols-3 gap-2 text-center text-[11px]">
                  <div>
                    <span className="block tracking-[0.16em] text-[#806F54]">CON</span>
                    <span className="font-semibold text-[#181C2E]">{gift.senderName}</span>
                  </div>
                  <div>
                    <span className="block tracking-[0.16em] text-[#806F54]">ASIENTO</span>
                    <span className="font-semibold text-[#181C2E]">A tu lado</span>
                  </div>
                  <div>
                    <span className="block tracking-[0.16em] text-[#806F54]">BILLETE</span>
                    <span className="font-semibold text-[#B81E3A]">Solo ida ♥</span>
                  </div>
                </div>

                {!memory.flightLaunched ? (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playTakeoff();
                      setMemory((prev) => ({ ...prev, flightLaunched: true }));
                    }}
                    className="mt-5 w-full py-3 rounded-xl bg-[#141A33] hover:bg-[#1F274A] text-[#F5D98E] text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <Plane className="w-4 h-4" />
                    <span>✈️ Despegar</span>
                  </button>
                ) : (
                  <p className="mt-5 text-center text-xs font-semibold text-[#2E6B38] flex items-center justify-center gap-1.5">
                    <Check className="w-4 h-4" />
                    <span>¡Despegue listo rumbo a {gift.uva7Destination.place}!</span>
                  </p>
                )}
              </div>
            </div>
            </InteractiveTiltCard>

            {memory.flightLaunched && (
              <button
                type="button"
                onClick={() => handleNextAfterUva(7)}
                className="w-full py-3.5 px-6 rounded-2xl btn-champagne font-semibold text-sm cursor-pointer animate-fade-up"
              >
                Próxima campana →
              </button>
            )}
          </div>
        )}

        {/* ==================== BONUS 1: CONSTELLATION ==================== */}
        {stage.type === 'bonus-constellation' && (
          <ConstellationBonus
            recipientName={gift.recipientName}
            senderName={gift.senderName}
            existing={memory.constellation}
            onComplete={(data: ConstellationData) => {
              triggerBurst();
              setMemory((prev) => ({ ...prev, constellation: data }));
            }}
            onContinue={() => goToChime(8)}
          />
        )}

        {/* ==================== UVA 8: VINILO + SPOTIFY ==================== */}
        {stage.type === 'uva' && stage.num === 8 && (
          <div className="w-full max-w-md flex flex-col items-center text-center space-y-5">
            <p className="text-[11px] tracking-[0.24em] text-[#7ED96E] font-semibold uppercase">
              Uva 8 · Nuestra canción
            </p>

            {/* Interactive spinning vinyl disc + floating musical notes */}
            <div className="relative w-56 h-56 flex items-center justify-center">
              {/* Floating animated musical notes */}
              {vinylPlaying && (
                <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                  {[
                    { sym: '♪', left: '16%', nx: '-18px', delay: '0s' },
                    { sym: '♫', left: '78%', nx: '22px', delay: '0.8s' },
                    { sym: '♪', left: '34%', nx: '-12px', delay: '1.6s' },
                    { sym: '♬', left: '66%', nx: '16px', delay: '2.2s' },
                  ].map((note, i) => (
                    <span
                      key={i}
                      className="absolute bottom-14 text-lg text-[#F5D98E] animate-note-float"
                      style={{
                        left: note.left,
                        ['--nx' as string]: note.nx,
                        animationDelay: note.delay,
                      }}
                    >
                      {note.sym}
                    </span>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  sound.playGrapeTap();
                  setVinylPlaying((p) => !p);
                }}
                aria-label={vinylPlaying ? 'Pausar vinilo' : 'Reanudar vinilo'}
                className="relative w-48 h-48 rounded-full shadow-[0_18px_45px_rgba(0,0,0,0.65)] flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                style={{
                  background:
                    'repeating-radial-gradient(circle, #0D0E14 0px, #0D0E14 3px, #1B1D29 4px, #0D0E14 6px)',
                  border: '2px solid rgba(245,217,142,0.22)',
                  animation: 'vinylSpin 12s linear infinite',
                  animationPlayState: vinylPlaying ? 'running' : 'paused',
                }}
              >
                <div className="w-20 h-20 rounded-full overflow-hidden ring-2 ring-[#E8C56D]/60 bg-gradient-to-br from-[#A86BF0] to-[#3B1E6E] flex items-center justify-center">
                  {gift.photoDataUrl ? (
                    <img
                      src={gift.photoDataUrl}
                      alt="Portada del vinilo"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="font-handwriting text-xl text-[#F5D98E]">♪</span>
                  )}
                </div>
                <span className="absolute w-3.5 h-3.5 rounded-full bg-[#090B18] border border-white/25" />
              </button>
            </div>

            <div>
              <h2 className="font-serif-editorial text-3xl text-[#F7F0DE] animate-stagger-pop">
                {gift.uva8Song.title || 'Nuestra canción'}
              </h2>
              <p className="text-sm text-[#F7F0DE]/65 mt-0.5">
                {gift.uva8Song.artist || 'Banda sonora de 2027'} · {vinylPlaying ? 'toca el vinilo para pausar' : 'toca para girar'}
              </p>
              {/* Animated green equalizer bars */}
              <div className="mt-3 flex items-end justify-center gap-1 h-5" aria-hidden="true">
                {[0, 1, 2, 3, 4, 5, 6].map((b) => (
                  <span
                    key={b}
                    className="w-1 rounded-full bg-[#7ED96E] origin-bottom transition-transform"
                    style={{
                      height: '100%',
                      animation: vinylPlaying ? `eqBar ${0.55 + (b % 4) * 0.18}s ease-in-out ${b * 0.08}s infinite` : 'none',
                      transform: vinylPlaying ? undefined : 'scaleY(0.25)',
                    }}
                  />
                ))}
              </div>
            </div>

            {gift.uva8Song.trackId && (
              <div className="w-full space-y-2.5">
                <div className="rounded-2xl overflow-hidden border border-[#7ED96E]/30 bg-[#121212]">
                  <iframe
                    title={`Spotify: ${gift.uva8Song.title}`}
                    src={`https://open.spotify.com/embed/track/${gift.uva8Song.trackId}?utm_source=generator&theme=0`}
                    width="100%"
                    height="152"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                    className="border-0"
                  />
                </div>
                <a
                  href={`https://open.spotify.com/track/${gift.uva8Song.trackId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-[#7ED96E] hover:underline"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Abrir en Spotify</span>
                </a>
              </div>
            )}

            <button
              type="button"
              onClick={() => handleNextAfterUva(8)}
              className="w-full py-3.5 px-6 rounded-2xl btn-champagne font-semibold text-sm cursor-pointer"
            >
              Próxima campana →
            </button>
          </div>
        )}

        {/* ==================== UVA 9: QUEMAR 2026 + DISEÑAR CANDADO Y LLAVE VOLANDO ==================== */}
        {stage.type === 'uva' && stage.num === 9 && (
          uva9Phase === 'burn' ? (
            <BurnPaperRitual
              text={gift.uva9LetGo}
              burned={memory.paperBurned}
              onBurn={() => {
                triggerBurst();
                setMemory((prev) => ({ ...prev, paperBurned: true }));
              }}
              onContinue={() => {
                sound.playGrapeTap();
                if (exitingRef.current) return;
                exitingRef.current = true;
                setExitStyle('up');
                window.setTimeout(() => {
                  setUva9Phase('lock');
                  setExitStyle('none');
                  exitingRef.current = false;
                }, 330);
              }}
              continueLabel="Diseñar nuestro candado →"
            />
          ) : (
            <BridgePadlockBonus
              lock={memory.customLock ?? gift.lock}
              dropped={memory.lockKeyDropped}
              labelKicker="Uva 9 · Ahora sella el candado"
              onSaveLock={(custom) => setMemory((prev) => ({ ...prev, customLock: custom }))}
              onBurst={triggerBurst}
              onDrop={() => setMemory((prev) => ({ ...prev, lockKeyDropped: true }))}
              onContinue={() => handleNextAfterUva(9)}
              continueLabel="Próxima campana →"
            />
          )
        )}

        {/* ==================== UVA 10: 3 CARTAS DEL ORÁCULO ==================== */}
        {stage.type === 'uva' && stage.num === 10 && (
          <div className="w-full max-w-md flex flex-col items-center text-center space-y-6">
            <div>
              <p className="text-[11px] tracking-[0.24em] text-[#C69BFF] font-semibold uppercase mb-1.5">
                Uva 10 · El oráculo
              </p>
              <h2 className="font-serif-editorial italic text-4xl text-[#F7F0DE]">
                Elige una carta 🔮
              </h2>
              <p className="text-xs text-[#F7F0DE]/65 mt-1.5">
                Tu intuición elegirá el mensaje que el 2027 guarda para ti
              </p>
            </div>

            {memory.selectedOracleIndex === null ? (
              <div className="w-full grid grid-cols-3 gap-3 py-6 perspective-1200">
                {[0, 1, 2].map((idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      sound.playCardFlip();
                      triggerBurst();
                      setMemory((prev) => ({ ...prev, selectedOracleIndex: idx }));
                    }}
                    style={{
                      ['--base-rot' as string]: idx === 0 ? '-6deg' : idx === 2 ? '6deg' : '0deg',
                      animationDelay: `${idx * 0.45}s`,
                    }}
                    className="aspect-[2/3] rounded-2xl bg-gradient-to-b from-[#2A1D4D] to-[#140F29] border border-[#E8C56D]/60 shadow-xl flex flex-col items-center justify-center p-2 cursor-pointer hover:scale-105 transition-transform animate-oracle-sway animate-border-glow"
                  >
                    <Sparkles className="w-6 h-6 text-[#F5D98E] mb-2 animate-pulse" />
                    <span className="text-[10px] tracking-[0.2em] text-[#F5D98E]/90">
                      TU 2027
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <InteractiveTiltCard className="w-full">
                <div className="w-full rounded-3xl parchment-surface p-7 sm:p-8 text-center animate-oracle-flip shadow-2xl animate-border-glow">
                  <p className="text-[11px] tracking-[0.26em] text-[#7D6538] font-semibold mb-4">
                    EL ORÁCULO DICE
                  </p>
                  <OracleProphecyReveal
                    key={`u10-${memory.selectedOracleIndex}`}
                    text={`«${gift.uva10Prediction}»`}
                    className="font-serif-editorial italic text-2xl sm:text-3xl text-[#211810] leading-relaxed"
                  />
                  <p className="mt-5 text-[11px] tracking-[0.2em] text-[#8B7344] animate-fade-up" style={{ animationDelay: '950ms' }}>
                    ✦ CARTA {['I', 'II', 'III'][memory.selectedOracleIndex]} · 2027 ✦
                  </p>
                </div>
              </InteractiveTiltCard>
            )}

            {memory.selectedOracleIndex !== null && (
              <button
                type="button"
                onClick={() => handleNextAfterUva(10)}
                className="w-full py-3.5 px-6 rounded-2xl btn-champagne font-semibold text-sm cursor-pointer animate-fade-up"
              >
                Próxima campana →
              </button>
            )}
          </div>
        )}

        {/* ==================== BONUS 2: CANDADO EN EL PUENTE (fallback) ==================== */}
        {stage.type === 'bonus-padlock' && (
          <BridgePadlockBonus
            lock={memory.customLock ?? gift.lock}
            dropped={memory.lockKeyDropped}
            onSaveLock={(custom) => setMemory((prev) => ({ ...prev, customLock: custom }))}
            onBurst={triggerBurst}
            onDrop={() => setMemory((prev) => ({ ...prev, lockKeyDropped: true }))}
            onContinue={() => goToChime(11)}
          />
        )}

        {/* ==================== UVA 11: PROMESA CON FIRMA ==================== */}
        {stage.type === 'uva' && stage.num === 11 && (
          <SignaturePromiseCard
            promiseText={gift.uva11Promise}
            senderName={gift.senderName}
            existingSignature={memory.signatureDataUrl}
            onSeal={(sig) => setMemory((prev) => ({ ...prev, signatureDataUrl: sig }))}
            onContinue={() => handleNextAfterUva(11)}
          />
        )}

        {/* ==================== UVA 12: DESEO MÁS GRANDE + FOTO EXTRA ==================== */}
        {stage.type === 'uva' && stage.num === 12 && (
          <div className="w-full max-w-md flex flex-col items-center text-center space-y-5">
            <p className="text-[11px] tracking-[0.28em] text-[#F5D98E] font-semibold uppercase animate-pulse">
              Campanada 12 · Mi deseo más grande
            </p>
            <FinaleCascadeText
              key={`u12-${gift.uva12GrandWish.slice(0, 12)}`}
              text={`«${gift.uva12GrandWish}»`}
              className="font-serif-editorial italic text-[1.9rem] sm:text-[2.25rem] leading-[1.3] text-[#F7F0DE]"
            />
            <p
              className="font-handwriting text-4xl text-[#E8C56D] animate-fade-up"
              style={{ animationDelay: '1150ms' }}
            >
              Con todo mi cariño, {gift.senderName}
            </p>

            {/* Show extra photo attached by the creator inside the chat */}
            {gift.uva12PhotoDataUrl && (
              <div
                className="w-full animate-card-enter-bloom"
                style={{ animationDelay: '1300ms' }}
              >
                <InteractiveTiltCard className="w-full max-w-[260px] mx-auto">
                  <div className="relative rounded-2xl bg-[#FBF6E8] p-3 pb-4 shadow-[0_22px_50px_rgba(0,0,0,0.55)] border border-[#E8C56D]/55 animate-card-float">
                    <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#121024]">
                      <img
                        src={gift.uva12PhotoDataUrl}
                        alt="Recuerdo final de la campanada 12"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <p className="font-handwriting text-2xl text-[#332718] mt-2 leading-none">
                      00:00 · Nuestro 2027 ✨
                    </p>
                  </div>
                </InteractiveTiltCard>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                triggerBurst();
                handleNextAfterUva(12);
              }}
              className="mt-2 w-full py-4 px-6 rounded-2xl btn-champagne text-base font-semibold cursor-pointer animate-fade-up"
              style={{ animationDelay: '1500ms' }}
            >
              🥂 ¡Feliz Año Nuevo!
            </button>
          </div>
        )}

        {/* ==================== BONUS PHOTO BEFORE TOAST ==================== */}
        {stage.type === 'bonus-photo' && (
          <FinalPhotoMemoryScene
            recipientName={gift.recipientName}
            senderName={gift.senderName}
            photoDataUrl={memory.toastPhotoDataUrl}
            caption={memory.toastPhotoCaption ?? ''}
            onChangePhoto={(dataUrl) =>
              setMemory((prev) => ({ ...prev, toastPhotoDataUrl: dataUrl }))
            }
            onChangeCaption={(caption) =>
              setMemory((prev) => ({ ...prev, toastPhotoCaption: caption }))
            }
            onBurst={triggerBurst}
            onContinue={() => transitionToStage({ type: 'toast' }, 'zoom')}
          />
        )}

        {/* ==================== FINAL TOAST ==================== */}
        {stage.type === 'toast' && (
          <ChampagneToastScene
            recipientName={gift.recipientName}
            senderName={gift.senderName}
            toastText={gift.toastText}
            clinked={memory.toastClinked}
            onClink={() => {
              triggerBurst();
              setMemory((prev) => ({ ...prev, toastClinked: true }));
            }}
            onFinish={() => {
              sound.playConfettiFanfare();
              triggerBurst();
              transitionToStage({ type: 'closing' }, 'zoom');
            }}
          />
        )}

        {/* ==================== CLOSING CELEBRATION + PDF ==================== */}
        {stage.type === 'closing' && (
          <div className="w-full max-w-md flex flex-col items-center text-center space-y-6">
            <p className="text-[11px] tracking-[0.28em] text-[#E8C56D] uppercase">
              12 de 12 campanadas cumplidas
            </p>
            <h2 className="font-serif-editorial italic text-5xl text-[#F7F0DE] leading-tight">
              ¡Feliz 2027, {gift.recipientName}!
            </h2>
            <p className="text-sm sm:text-base text-[#F7F0DE]/78 max-w-[34ch] leading-relaxed">
              Guarda esta noche para siempre en una <strong className="text-[#F5D98E]">Cápsula del Tiempo en PDF</strong> de 6 páginas, lista para leer (o imprimir) el 31 de diciembre de 2027.
            </p>

            <div className="w-full flex flex-col gap-3">
              <button
                type="button"
                disabled={pdfLoading}
                onClick={handleDownloadPdf}
                className="w-full py-4 px-6 rounded-2xl btn-champagne text-sm sm:text-base font-semibold flex items-center justify-center gap-2 cursor-pointer"
              >
                {pdfLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Creando tu cápsula de 6 páginas...</span>
                  </>
                ) : pdfDone ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>¡Cápsula descargada! Descargar otra vez</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>Descargar Cápsula del Tiempo (PDF)</span>
                  </>
                )}
              </button>

              {pdfError && <p className="text-xs text-rose-300">{pdfError}</p>}

              {isPreview && onOpenShare && (
                <button
                  type="button"
                  onClick={onOpenShare}
                  className="w-full py-3.5 px-6 rounded-2xl bg-[#A86BF0]/25 hover:bg-[#A86BF0]/35 border border-[#A86BF0]/45 text-sm font-medium text-[#F7F0DE] flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <Mail className="w-4 h-4" />
                  <span>Envíaselas a {gift.recipientName}</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleReplay}
                className="w-full py-3 px-6 rounded-2xl bg-white/6 hover:bg-white/12 border border-white/12 text-sm text-[#F7F0DE]/85 flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Volver a ver las 12 campanadas</span>
              </button>

              <button
                type="button"
                onClick={onCreateOwn}
                className="w-full py-3 px-6 text-xs text-[#F5D98E]/80 hover:text-[#F5D98E] underline underline-offset-4 cursor-pointer"
              >
                Crear mis propias 12 campanadas
              </button>
            </div>

            <div className="pt-4 border-t border-white/10 w-full">
              <p className="font-serif-editorial text-lg text-[#F7F0DE]/80">
                12 campanadas by flor
              </p>
              <p className="text-[11px] text-[#F7F0DE]/45 mt-0.5">
                Regala deseos y una hermosa experiencia interactiva
              </p>
            </div>
          </div>
        )}
        </div>
      </main>

      {/* Hidden high-res PDF pages ready for capture */}
      <CapsulePdfTemplates gift={gift} memory={memory} />

      {/* Section editor modal (preview mode only) */}
      {canEdit && editModalOpen && (
        <PreviewEditModal
          gift={gift}
          initialSection={getCurrentEditSection()}
          isSample={isSample}
          onClose={() => setEditModalOpen(false)}
          onSave={handleSaveFromPreview}
          onOpenCreatorChat={
            onEditInCreator
              ? (stepIndex) => {
                  setEditModalOpen(false);
                  onEditInCreator(stepIndex);
                }
              : undefined
          }
        />
      )}
    </div>
  );
}
