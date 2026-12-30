import { useState } from 'react';
import { Check, Music, Volume2, VolumeX, X } from 'lucide-react';
import type { BgMusicId } from '../types';
import { BG_MUSIC_TRACKS, normalizeBgMusicId } from '../lib/backgroundMusic';
import { sound } from '../lib/audio';

interface MusicControlProps {
  selectedTrack: BgMusicId;
  isPlaying: boolean;
  volume: number;
  sfxMuted?: boolean;
  onSelectTrack: (id: 'christmas' | 'none') => void;
  onTogglePlay?: () => void;
  onChangeVolume: (v: number) => void;
  onToggleSfx?: () => void;
  /** 'floating' shows circular bottom-right drawer button; 'header' shows compact pill button */
  variant?: 'floating' | 'header';
  showSfxToggle?: boolean;
  positionClass?: string;
}

export function MusicControl({
  selectedTrack,
  isPlaying,
  volume,
  sfxMuted = false,
  onSelectTrack,
  onChangeVolume,
  onToggleSfx,
  variant = 'floating',
  showSfxToggle = true,
  positionClass = 'fixed bottom-5 right-5 z-40',
}: MusicControlProps) {
  const [open, setOpen] = useState(false);

  const normalized = normalizeBgMusicId(selectedTrack);
  const isMutedTrack = normalized === 'none';

  const handleToggleOpen = () => {
    sound.playGrapeTap();
    setOpen((prev) => !prev);
  };

  return (
    <div className={variant === 'floating' ? positionClass : 'relative z-40'}>
      {/* Popover panel */}
      {open && (
        <>
          <div
            className="fixed inset-0 z-30"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div
            className={`z-40 w-[264px] rounded-3xl bg-[#131026]/96 backdrop-blur-xl border border-[#E8C56D]/35 p-4 shadow-[0_24px_60px_rgba(0,0,0,0.68)] animate-card-enter-bloom ${
              variant === 'floating'
                ? 'absolute bottom-14 right-0 origin-bottom-right'
                : 'absolute top-11 right-0 origin-top-right'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Music className="w-4 h-4 text-[#F5D98E]" />
                <span className="text-xs font-semibold tracking-wide text-[#F7F0DE]">
                  Música
                </span>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Cerrar selector de música"
                className="w-7 h-7 rounded-full hover:bg-white/10 text-[#F7F0DE]/65 flex items-center justify-center cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Only 2 options: Música navideña / Silenciar */}
            <div className="space-y-2">
              {BG_MUSIC_TRACKS.map((track) => {
                const active = normalized === track.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => {
                      sound.playGrapeTap();
                      onSelectTrack(track.id);
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-2xl border flex items-center justify-between gap-2.5 transition-all cursor-pointer active:scale-[0.98] ${
                      active
                        ? 'bg-[#E8C56D]/16 border-[#E8C56D]/60 text-[#F7F0DE]'
                        : 'bg-white/[0.03] border-white/10 text-[#F7F0DE]/78 hover:bg-white/[0.08]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{
                          backgroundColor: track.accentHex,
                          boxShadow:
                            active && track.id === 'christmas' && isPlaying
                              ? `0 0 10px ${track.accentHex}`
                              : 'none',
                        }}
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">{track.name}</p>
                        <p className="text-[10px] text-[#F7F0DE]/55 truncate">
                          {track.subtitle}
                        </p>
                      </div>
                    </div>
                    {active && <Check className="w-3.5 h-3.5 shrink-0 text-[#F5D98E]" />}
                  </button>
                );
              })}
            </div>

            {/* Volume slider when Christmas music is active */}
            {!isMutedTrack && (
              <div className="flex items-center gap-2.5 mt-3 pt-3 border-t border-white/10">
                <Volume2 className="w-3.5 h-3.5 text-[#F5D98E]/80 shrink-0" />
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={volume}
                  onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
                  aria-label="Volumen de la música"
                  className="w-full h-1.5 rounded-full accent-[#E8C56D] cursor-pointer bg-white/15"
                />
              </div>
            )}

            {/* Optional SFX toggle */}
            {showSfxToggle && onToggleSfx && (
              <button
                type="button"
                onClick={onToggleSfx}
                className="mt-3 pt-2.5 border-t border-white/10 w-full flex items-center justify-between text-[11px] text-[#F7F0DE]/75 hover:text-[#F7F0DE] cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  {sfxMuted ? (
                    <VolumeX className="w-3.5 h-3.5 opacity-60" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5 text-[#A7D94B]" />
                  )}
                  <span>Efectos mágicos</span>
                </span>
                <span
                  className={`font-semibold ${sfxMuted ? 'text-[#F7F0DE]/45' : 'text-[#A7D94B]'}`}
                >
                  {sfxMuted ? 'Off' : 'On'}
                </span>
              </button>
            )}
          </div>
        </>
      )}

      {/* Trigger button */}
      {variant === 'floating' ? (
        <button
          type="button"
          onClick={handleToggleOpen}
          aria-label="Controlar música"
          className={`relative w-12 h-12 rounded-full bg-[#16142C]/92 backdrop-blur-md border flex items-center justify-center shadow-xl hover:bg-[#231D40] active:scale-95 transition-all cursor-pointer ${
            !isMutedTrack && isPlaying
              ? 'border-[#E8C56D]/70 text-[#F5D98E] animate-latent-pulse'
              : 'border-[#E8C56D]/35 text-[#F5D98E]/80'
          }`}
        >
          {!isMutedTrack && isPlaying ? (
            <div className="flex items-end gap-[2.5px] h-4" aria-hidden="true">
              {[0, 1, 2].map((b) => (
                <span
                  key={b}
                  className="w-[3px] rounded-full origin-bottom bg-[#F5D98E]"
                  style={{
                    height: '100%',
                    animation: `eqBar ${0.55 + b * 0.16}s ease-in-out ${b * 0.1}s infinite`,
                  }}
                />
              ))}
            </div>
          ) : isMutedTrack ? (
            <VolumeX className="w-4 h-4 opacity-70" />
          ) : (
            <Music className="w-4 h-4 opacity-85" />
          )}
        </button>
      ) : (
        <button
          type="button"
          onClick={handleToggleOpen}
          aria-label="Controlar música"
          className={`px-3 py-1.5 rounded-full backdrop-blur-md border text-xs flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 whitespace-nowrap ${
            !isMutedTrack && isPlaying
              ? 'bg-[#E8C56D]/18 border-[#E8C56D]/60 text-[#F5D98E]'
              : 'bg-white/6 border-white/15 text-[#F7F0DE]/82 hover:bg-white/12'
          }`}
        >
          {!isMutedTrack && isPlaying ? (
            <div className="flex items-end gap-[2px] h-3" aria-hidden="true">
              {[0, 1, 2].map((b) => (
                <span
                  key={b}
                  className="w-[2px] rounded-full origin-bottom bg-[#F5D98E]"
                  style={{
                    height: '100%',
                    animation: `eqBar ${0.5 + b * 0.14}s ease-in-out ${b * 0.09}s infinite`,
                  }}
                />
              ))}
            </div>
          ) : isMutedTrack ? (
            <VolumeX className="w-3.5 h-3.5" />
          ) : (
            <Music className="w-3.5 h-3.5" />
          )}
          <span className="hidden sm:inline">
            {isMutedTrack ? 'Silencio' : 'Navideña'}
          </span>
        </button>
      )}
    </div>
  );
}
