import { useEffect, useState } from 'react';
import { Music, X } from 'lucide-react';
import { bgMusic } from '../lib/backgroundMusic';
import type { BgMusicId } from '../types';

/**
 * Persistent root-level Spotify player.
 * Stays mounted in the DOM across ALL views so audio keeps playing continuously,
 * while remaining completely HIDDEN off-screen when closed so it NEVER covers any button.
 */
export function SpotifyPersistentPlayer() {
  const [trackMode, setTrackMode] = useState<BgMusicId>(() => bgMusic.getTrack());
  const [trackId, setTrackId] = useState<string>(() => bgMusic.getSpotifyTrackId());
  const [open, setOpen] = useState<boolean>(() => bgMusic.isSpotifyPanelOpen());

  useEffect(() => {
    const sync = () => {
      setTrackMode(bgMusic.getTrack());
      setTrackId(bgMusic.getSpotifyTrackId());
      setOpen(bgMusic.isSpotifyPanelOpen());
    };
    return bgMusic.subscribe(sync);
  }, []);

  if (trackMode !== 'spotify' || !trackId) {
    return null;
  }

  return (
    <>
      {/* Subtle tap-to-dismiss backdrop only while open */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-[#070814]/55 backdrop-blur-[2px]"
          onClick={() => bgMusic.setSpotifyPanelOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Keeps full-size iframe mounted continuously so browsers never pause playback */}
      <div
        aria-hidden={!open}
        className="fixed bottom-20 left-4 right-4 sm:left-auto sm:right-5 sm:w-[336px] transition-all duration-300"
        style={{
          zIndex: open ? 50 : -1,
          opacity: open ? 1 : 0,
          pointerEvents: open ? 'auto' : 'none',
          transform: open ? 'translateY(0) scale(1)' : 'translateY(140%) scale(0.95)',
        }}
      >
        <div className="rounded-2xl overflow-hidden bg-[#121212]/96 backdrop-blur-xl border border-[#1ED760]/50 shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
          <div className="px-3.5 py-2.5 flex items-center justify-between gap-2 border-b border-white/10">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-[#1ED760]">
              <Music className="w-3.5 h-3.5 shrink-0" />
              <span>Reproductor de Spotify</span>
            </span>
            <button
              type="button"
              onClick={() => bgMusic.setSpotifyPanelOpen(false)}
              className="px-2.5 py-1 rounded-full bg-white/8 hover:bg-white/16 text-[11px] text-[#F7F0DE] flex items-center gap-1 cursor-pointer"
              aria-label="Ocultar reproductor de Spotify"
            >
              <span>Ocultar</span>
              <X className="w-3 h-3" />
            </button>
          </div>

          <iframe
            key={trackId}
            title="Música de fondo de Spotify"
            src={`https://open.spotify.com/embed/track/${trackId}?utm_source=generator&theme=0`}
            width="100%"
            height="80"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="eager"
            className="border-0 block"
          />

          <p className="px-3.5 py-2 text-[10px] text-[#F7F0DE]/65 text-center leading-snug bg-[#0C0C0E]">
            Dale play y pulsa <strong>Ocultar</strong>: la música sigue sonando sin tapar la pantalla.
          </p>
        </div>
      </div>
    </>
  );
}
