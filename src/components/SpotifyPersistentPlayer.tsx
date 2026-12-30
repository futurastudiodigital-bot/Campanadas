import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Music } from 'lucide-react';
import { bgMusic } from '../lib/backgroundMusic';
import type { BgMusicId } from '../types';

/**
 * Persistent root-level Spotify mini-player.
 * Stays mounted across ALL views (landing, creator, receiver, preview, closing)
 * so pressing Play keeps the chosen Spotify track playing uninterrupted.
 * Uses slide/collapse styling instead of unmounting so browsers don't kill playback.
 */
export function SpotifyPersistentPlayer() {
  const [trackMode, setTrackMode] = useState<BgMusicId>(() => bgMusic.getTrack());
  const [trackId, setTrackId] = useState<string>(() => bgMusic.getSpotifyTrackId());
  const [minimized, setMinimized] = useState(false);

  useEffect(() => {
    const sync = () => {
      setTrackMode(bgMusic.getTrack());
      setTrackId(bgMusic.getSpotifyTrackId());
    };
    return bgMusic.subscribe(sync);
  }, []);

  if (trackMode !== 'spotify' || !trackId) {
    return null;
  }

  return (
    <div
      className="fixed bottom-4 left-4 right-20 max-w-sm z-40 transition-transform duration-300"
      style={{
        transform: minimized ? 'translateY(calc(100% - 36px))' : 'translateY(0)',
      }}
    >
      <div className="rounded-2xl overflow-hidden bg-[#121212]/95 backdrop-blur-md border border-[#1ED760]/45 shadow-[0_14px_38px_rgba(0,0,0,0.65)]">
        {/* Compact handle bar */}
        <button
          type="button"
          onClick={() => setMinimized((m) => !m)}
          className="w-full h-9 px-3 flex items-center justify-between gap-2 text-[11px] text-[#1ED760] hover:bg-white/5 cursor-pointer"
          aria-label={minimized ? 'Mostrar reproductor de Spotify' : 'Minimizar reproductor de Spotify'}
        >
          <span className="flex items-center gap-1.5 font-semibold truncate">
            <Music className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
              {minimized ? 'Spotify en reproducción · abrir' : 'Spotify · dale play y sigue el viaje'}
            </span>
          </span>
          {minimized ? (
            <ChevronUp className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 shrink-0" />
          )}
        </button>

        {/* Keep iframe mounted continuously so audio never stops when minimized */}
        <div
          className="transition-opacity duration-200"
          style={{
            opacity: minimized ? 0 : 1,
            pointerEvents: minimized ? 'none' : 'auto',
          }}
        >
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
        </div>
      </div>
    </div>
  );
}
