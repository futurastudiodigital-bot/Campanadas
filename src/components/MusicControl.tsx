import { useState } from 'react';
import { Check, Music, Pause, Play, Volume2, VolumeX, X } from 'lucide-react';
import type { BgMusicId } from '../types';
import { BG_MUSIC_TRACKS, bgMusic } from '../lib/backgroundMusic';
import { extractSpotifyTrackId } from '../lib/storage';
import { sound } from '../lib/audio';

interface MusicControlProps {
  selectedTrack: BgMusicId;
  isPlaying: boolean;
  volume: number;
  sfxMuted?: boolean;
  spotifyUrl?: string;
  spotifyTrackId?: string;
  onSelectTrack: (id: BgMusicId) => void;
  onSpotifyUrlChange?: (url: string) => void;
  onTogglePlay: () => void;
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
  spotifyUrl = '',
  spotifyTrackId = '',
  onSelectTrack,
  onSpotifyUrlChange,
  onTogglePlay,
  onChangeVolume,
  onToggleSfx,
  variant = 'floating',
  showSfxToggle = true,
  positionClass = 'fixed bottom-5 right-5 z-40',
}: MusicControlProps) {
  const [open, setOpen] = useState(false);
  const [draftUrl, setDraftUrl] = useState(spotifyUrl);

  const currentTrackMeta =
    BG_MUSIC_TRACKS.find((t) => t.id === selectedTrack) ?? BG_MUSIC_TRACKS[0];

  const isSpotifyActive = selectedTrack === 'spotify';
  const showActiveEq = isPlaying || (isSpotifyActive && Boolean(spotifyTrackId));
  const draftTrackId = extractSpotifyTrackId(draftUrl);

  const handleToggleOpen = () => {
    sound.playGrapeTap();
    if (!open) setDraftUrl(spotifyUrl);
    setOpen((prev) => !prev);
  };

  const handleApplySpotify = () => {
    const trimmed = draftUrl.trim();
    if (!trimmed) return;
    onSpotifyUrlChange?.(trimmed);
    onSelectTrack('spotify');
    sound.playGrapeTap();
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
            className={`z-40 w-[288px] rounded-3xl bg-[#131026]/96 backdrop-blur-xl border border-[#E8C56D]/35 p-4 shadow-[0_24px_60px_rgba(0,0,0,0.68)] animate-card-enter-bloom ${
              variant === 'floating'
                ? 'absolute bottom-14 right-0 origin-bottom-right'
                : 'absolute top-11 right-0 origin-top-right'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Music className="w-4 h-4 text-[#F5D98E]" />
                <span className="text-xs font-semibold tracking-wide text-[#F7F0DE]">
                  Música de fondo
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

            {/* Play / Pause & Volume (for built-in tracks) */}
            {!isSpotifyActive && (
              <div className="flex items-center gap-2.5 mb-3 pb-3 border-b border-white/10">
                <button
                  type="button"
                  onClick={onTogglePlay}
                  disabled={selectedTrack === 'none'}
                  className="w-9 h-9 rounded-full btn-champagne flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-40"
                  aria-label={isPlaying ? 'Pausar música' : 'Reproducir música'}
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4 fill-[#161108]" />
                  ) : (
                    <Play className="w-4 h-4 fill-[#161108] ml-0.5" />
                  )}
                </button>

                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-medium text-[#F5D98E] truncate">
                    {currentTrackMeta.name}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <Volume2 className="w-3 h-3 text-[#F7F0DE]/55 shrink-0" />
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
                </div>
              </div>
            )}

            {/* Track list */}
            <div className="space-y-1.5 max-h-56 overflow-y-auto no-scrollbar">
              {BG_MUSIC_TRACKS.map((track) => {
                const active = selectedTrack === track.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => onSelectTrack(track.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-2xl border flex items-center justify-between gap-2.5 transition-all cursor-pointer active:scale-[0.98] ${
                      active
                        ? track.id === 'spotify'
                          ? 'bg-[#1ED760]/16 border-[#1ED760]/60 text-[#F7F0DE]'
                          : 'bg-[#E8C56D]/16 border-[#E8C56D]/60 text-[#F7F0DE]'
                        : 'bg-white/[0.03] border-white/8 text-[#F7F0DE]/78 hover:bg-white/[0.08] hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{
                          backgroundColor: track.accentHex,
                          boxShadow:
                            active && showActiveEq ? `0 0 10px ${track.accentHex}` : 'none',
                        }}
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">{track.name}</p>
                        <p className="text-[10px] text-[#F7F0DE]/55 truncate">
                          {track.subtitle}
                        </p>
                      </div>
                    </div>
                    {active && (
                      <Check
                        className={`w-3.5 h-3.5 shrink-0 ${
                          track.id === 'spotify' ? 'text-[#1ED760]' : 'text-[#F5D98E]'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Inline Spotify URL picker when Spotify option is selected */}
            {isSpotifyActive && (
              <div className="mt-3 pt-3 border-t border-white/10 space-y-2 animate-fade-up">
                <label className="block text-[10px] tracking-[0.16em] text-[#1ED760] uppercase font-semibold">
                  Pega el enlace de Spotify
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="url"
                    value={draftUrl}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDraftUrl(val);
                      if (extractSpotifyTrackId(val)) {
                        onSpotifyUrlChange?.(val);
                      }
                    }}
                    placeholder="https://open.spotify.com/track/..."
                    className="flex-1 min-w-0 rounded-xl bg-[#090B18] border border-[#1ED760]/35 px-2.5 py-2 text-[11px] text-[#F7F0DE] placeholder:text-[#F7F0DE]/35 focus:border-[#1ED760] outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleApplySpotify}
                    disabled={!draftTrackId}
                    className="px-2.5 py-2 rounded-xl bg-[#1ED760] disabled:opacity-35 text-[#08150D] text-[11px] font-bold cursor-pointer shrink-0"
                  >
                    OK
                  </button>
                </div>
                {spotifyTrackId && (
                  <button
                    type="button"
                    onClick={() => {
                      bgMusic.setSpotifyPanelOpen(true);
                      setOpen(false);
                    }}
                    className="w-full py-2 rounded-xl bg-[#1ED760]/18 hover:bg-[#1ED760]/28 border border-[#1ED760]/50 text-[#1ED760] text-[11px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Play className="w-3 h-3 fill-[#1ED760]" />
                    <span>Abrir reproductor de Spotify</span>
                  </button>
                )}
                <p className="text-[10px] text-[#F7F0DE]/55 leading-snug">
                  {spotifyTrackId
                    ? 'Ábrelo para darle play y luego ocúltalo: seguirá sonando sin tapar la pantalla.'
                    : 'Abre tu canción en Spotify → Compartir → Copiar enlace.'}
                </p>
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
                  <span>Efectos mágicos (campanadas, sello)</span>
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
          aria-label="Elegir música de fondo"
          className={`relative w-12 h-12 rounded-full bg-[#16142C]/92 backdrop-blur-md border flex items-center justify-center shadow-xl hover:bg-[#231D40] active:scale-95 transition-all cursor-pointer ${
            isSpotifyActive
              ? 'border-[#1ED760]/75 text-[#1ED760] animate-latent-pulse'
              : isPlaying
              ? 'border-[#E8C56D]/70 text-[#F5D98E] animate-latent-pulse'
              : 'border-[#E8C56D]/35 text-[#F5D98E]'
          }`}
        >
          {showActiveEq ? (
            <div className="flex items-end gap-[2.5px] h-4" aria-hidden="true">
              {[0, 1, 2].map((b) => (
                <span
                  key={b}
                  className={`w-[3px] rounded-full origin-bottom ${
                    isSpotifyActive ? 'bg-[#1ED760]' : 'bg-[#F5D98E]'
                  }`}
                  style={{
                    height: '100%',
                    animation: `eqBar ${0.55 + b * 0.16}s ease-in-out ${b * 0.1}s infinite`,
                  }}
                />
              ))}
            </div>
          ) : (
            <Music className="w-4 h-4 opacity-80" />
          )}
        </button>
      ) : (
        <button
          type="button"
          onClick={handleToggleOpen}
          aria-label="Elegir música de fondo"
          className={`px-3 py-1.5 rounded-full backdrop-blur-md border text-xs flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 whitespace-nowrap ${
            isSpotifyActive
              ? 'bg-[#1ED760]/18 border-[#1ED760]/60 text-[#1ED760]'
              : isPlaying
              ? 'bg-[#E8C56D]/18 border-[#E8C56D]/60 text-[#F5D98E]'
              : 'bg-white/6 border-white/15 text-[#F7F0DE]/82 hover:bg-white/12'
          }`}
        >
          {showActiveEq ? (
            <div className="flex items-end gap-[2px] h-3" aria-hidden="true">
              {[0, 1, 2].map((b) => (
                <span
                  key={b}
                  className={`w-[2px] rounded-full origin-bottom ${
                    isSpotifyActive ? 'bg-[#1ED760]' : 'bg-[#F5D98E]'
                  }`}
                  style={{
                    height: '100%',
                    animation: `eqBar ${0.5 + b * 0.14}s ease-in-out ${b * 0.09}s infinite`,
                  }}
                />
              ))}
            </div>
          ) : (
            <Music className="w-3.5 h-3.5" />
          )}
          <span className="hidden sm:inline">
            {showActiveEq ? currentTrackMeta.name : 'Música'}
          </span>
        </button>
      )}
    </div>
  );
}
