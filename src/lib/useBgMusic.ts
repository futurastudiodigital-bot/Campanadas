import { useCallback, useEffect, useState } from 'react';
import type { BgMusicId } from '../types';
import { bgMusic } from './backgroundMusic';
import { extractSpotifyTrackId } from './storage';

export function useBgMusic(
  initialTrack?: BgMusicId,
  initialSpotifyUrl?: string,
  initialSpotifyTrackId?: string
) {
  const [selectedTrack, setSelectedTrack] = useState<BgMusicId>(() =>
    initialTrack ?? bgMusic.getTrack() ?? 'musicbox'
  );
  const [isPlaying, setIsPlaying] = useState<boolean>(() => bgMusic.isPlaying());
  const [volume, setVolumeState] = useState<number>(() => bgMusic.getVolume());
  const [spotifyUrl, setSpotifyUrlState] = useState<string>(
    () => initialSpotifyUrl ?? bgMusic.getSpotifyUrl()
  );
  const [spotifyTrackId, setSpotifyTrackIdState] = useState<string>(
    () => initialSpotifyTrackId ?? bgMusic.getSpotifyTrackId()
  );

  // Stay synced across every MusicControl instance in the app
  useEffect(() => {
    const sync = () => {
      setSelectedTrack(bgMusic.getTrack());
      setIsPlaying(bgMusic.isPlaying());
      setVolumeState(bgMusic.getVolume());
      setSpotifyUrlState(bgMusic.getSpotifyUrl());
      setSpotifyTrackIdState(bgMusic.getSpotifyTrackId());
    };
    return bgMusic.subscribe(sync);
  }, []);

  // When a gift provides a Spotify track, load it cleanly into the global player
  useEffect(() => {
    if (initialSpotifyTrackId && initialSpotifyTrackId !== bgMusic.getSpotifyTrackId()) {
      bgMusic.setSpotifyTrack(initialSpotifyUrl ?? '', initialSpotifyTrackId);
    }
  }, [initialSpotifyUrl, initialSpotifyTrackId]);

  // When a specific gift provides a track ID, sync smoothly if it isn't playing a different user pick
  useEffect(() => {
    if (initialTrack && initialTrack !== bgMusic.getTrack() && !bgMusic.isUserPaused()) {
      if (initialTrack === 'spotify' || initialTrack === 'none') {
        bgMusic.selectTrack(initialTrack, false);
      } else if (bgMusic.isPlaying()) {
        bgMusic.selectTrack(initialTrack, true);
      } else {
        bgMusic.selectTrack(initialTrack, false);
      }
      setSelectedTrack(initialTrack);
    }
  }, [initialTrack]);

  const selectTrack = useCallback((id: BgMusicId, autoPlay = true) => {
    setSelectedTrack(id);
    bgMusic.selectTrack(id, autoPlay);
    setIsPlaying(bgMusic.isPlaying());
  }, []);

  const setSpotifyLink = useCallback((url: string) => {
    const trackId = extractSpotifyTrackId(url);
    bgMusic.setSpotifyTrack(url, trackId);
    setSpotifyUrlState(url);
    setSpotifyTrackIdState(trackId);
    if (trackId) {
      bgMusic.selectTrack('spotify', false);
      setSelectedTrack('spotify');
    }
    return trackId;
  }, []);

  const startTrack = useCallback(
    (id?: BgMusicId) => {
      const target = id ?? selectedTrack;
      if (target === 'none' || target === 'spotify') {
        bgMusic.selectTrack(target, false);
        setIsPlaying(false);
        return;
      }
      setSelectedTrack(target);
      bgMusic.start(target, true);
      setIsPlaying(bgMusic.isPlaying());
    },
    [selectedTrack]
  );

  const togglePlay = useCallback(() => {
    const nextPlaying = bgMusic.toggle(selectedTrack === 'none' ? 'musicbox' : selectedTrack);
    setIsPlaying(nextPlaying);
    if (nextPlaying && selectedTrack === 'none') {
      setSelectedTrack('musicbox');
    }
  }, [selectedTrack]);

  const setVolume = useCallback((v: number) => {
    setVolumeState(v);
    bgMusic.setVolume(v);
  }, []);

  return {
    selectedTrack,
    isPlaying,
    volume,
    spotifyUrl,
    spotifyTrackId,
    selectTrack,
    setSpotifyLink,
    startTrack,
    togglePlay,
    setVolume,
  };
}
