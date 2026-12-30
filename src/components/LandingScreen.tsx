import { ArrowRight, Play, RotateCcw, Sparkles } from 'lucide-react';
import { GrapeRing } from './GrapeAvatar';
import { AmbientSky } from './AmbientSky';
import { FireworksCanvas } from './FireworksCanvas';
import { MusicControl } from './MusicControl';
import { useBgMusic } from '../lib/useBgMusic';
import type { SavedDraft } from '../lib/storage';

interface LandingScreenProps {
  draft: SavedDraft | null;
  onStartNew: () => void;
  onResumeDraft: () => void;
  onViewExample: () => void;
}

export function LandingScreen({
  draft,
  onStartNew,
  onResumeDraft,
  onViewExample,
}: LandingScreenProps) {
  const music = useBgMusic(
    draft?.gift.bgMusicId ?? 'musicbox',
    draft?.gift.bgMusicSpotifyUrl,
    draft?.gift.bgMusicSpotifyTrackId
  );

  return (
    <div className="relative min-h-dvh flex flex-col items-center justify-between px-6 py-8 sm:py-10 overflow-hidden">
      <AmbientSky hue="midnight" intensity="bright" />
      <FireworksCanvas active intensity="gentle" />

      {/* Subtle header brand + Music selector */}
      <header className="relative z-20 w-full max-w-md flex items-center justify-between gap-2 animate-stagger-pop">
        <p className="text-[11px] tracking-[0.26em] text-[#E8C56D] font-medium uppercase">
          Año Nuevo · 2027
        </p>
        <MusicControl
          variant="header"
          showSfxToggle={false}
          selectedTrack={music.selectedTrack}
          isPlaying={music.isPlaying}
          volume={music.volume}
          spotifyUrl={music.spotifyUrl}
          spotifyTrackId={music.spotifyTrackId}
          onSelectTrack={(id) => music.selectTrack(id, true)}
          onSpotifyUrlChange={(url) => music.setSpotifyLink(url)}
          onTogglePlay={music.togglePlay}
          onChangeVolume={music.setVolume}
        />
      </header>

      {/* Main centered editorial vertical composition */}
      <main className="relative z-10 w-full max-w-md flex flex-col items-center text-center my-auto py-6">
        <div className="animate-card-enter-welcome mb-6">
          <div className="animate-float-slow">
            <GrapeRing size={264}>
              <span className="text-[10px] tracking-[0.24em] text-[#F5D98E]/80 uppercase mb-1">
                00:00
              </span>
              <h1 className="font-serif-editorial text-[2.35rem] leading-[1.02] text-[#F7F0DE] tracking-tight text-balance">
                12 campanadas
              </h1>
              <span className="font-handwriting text-2xl text-[#E8C56D] -mt-0.5">
                by flor
              </span>
            </GrapeRing>
          </div>
        </div>

        <p
          className="font-serif-editorial italic text-xl sm:text-2xl text-[#F7F0DE]/92 max-w-[32ch] leading-snug mb-3 animate-stagger-pop"
          style={{ animationDelay: '220ms' }}
        >
          Regala deseos y una hermosa experiencia interactiva
        </p>

        <p
          className="text-xs sm:text-sm text-[#F7F0DE]/60 max-w-[34ch] leading-relaxed mb-8 animate-stagger-pop"
          style={{ animationDelay: '360ms' }}
        >
          Escribe 12 cartas guiadas en una conversación, compártelas con un solo enlace y guarda una cápsula del tiempo en PDF.
        </p>

        {/* Draft resume card if exists */}
        {draft && (
          <div
            className="w-full mb-6 rounded-2xl bg-[#16142C]/90 border border-[#E8C56D]/30 p-4 text-left animate-card-enter-unfold animate-border-glow"
            style={{ animationDelay: '440ms' }}
          >
            <p className="text-xs text-[#E8C56D] tracking-wide mb-1">
              Tienes unas cartas a medias
            </p>
            <p className="text-sm text-[#F7F0DE]/85 mb-3">
              {draft.gift.recipientName
                ? `Para ${draft.gift.recipientName}${draft.gift.senderName ? ` · de ${draft.gift.senderName}` : ''}`
                : 'Borrador guardado en este dispositivo'}
            </p>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onResumeDraft}
                className="flex-1 py-2.5 px-3 rounded-xl btn-champagne text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Seguir con estas</span>
              </button>
              <button
                type="button"
                onClick={onStartNew}
                className="py-2.5 px-3 rounded-xl border border-white/15 text-xs text-[#F7F0DE]/75 hover:text-[#F7F0DE] hover:bg-white/5 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Empezar unas nuevas</span>
              </button>
            </div>
          </div>
        )}

        {/* Primary Actions */}
        <div
          className="w-full flex flex-col gap-3 animate-card-enter-bloom"
          style={{ animationDelay: '520ms' }}
        >
          <button
            type="button"
            onClick={draft ? onResumeDraft : onStartNew}
            className="w-full h-13 px-6 rounded-2xl btn-champagne text-sm sm:text-base font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>{draft ? 'Continuar creando' : 'Crear las 12 campanadas'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onViewExample}
            className="w-full h-12 px-6 rounded-2xl bg-white/5 hover:bg-white/10 border border-[#E8C56D]/25 text-sm font-medium text-[#F5D98E] flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Ver ejemplo completo</span>
          </button>
        </div>

        <p
          className="mt-5 text-[11px] text-[#F7F0DE]/45 tracking-wide animate-fade-up"
          style={{ animationDelay: '680ms' }}
        >
          100% gratis · Sin registro · Privado dentro del enlace
        </p>
      </main>

      {/* Discreet footer */}
      <footer className="relative z-10 text-center text-[11px] text-[#F7F0DE]/45 leading-relaxed">
        <span className="font-serif-editorial text-sm text-[#F7F0DE]/65">
          12 campanadas by flor
        </span>
        <span className="mx-2" aria-hidden="true">
          ·
        </span>
        <span>Regala deseos y una hermosa experiencia interactiva</span>
      </footer>
    </div>
  );
}
