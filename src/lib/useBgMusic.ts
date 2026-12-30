import { useCallback, useEffect, useState } from 'react';
import type { BgMusicId } from '../types';
import { bgMusic, normalizeBgMusicId } from './backgroundMusic';

export function useBgMusic(initialTrack?: BgMusicId) {
  const [selectedTrack, setSelectedTrack] = useState<'christmas' | 'none'>(() =>
    initialTrack ? normalizeBgMusicId(initialTrack) : bgMusic.getTrack(),
  );
  const [isPlaying, setIsPlaying] = useState<boolean>(() => bgMusic.isPlaying());
  const [volume, setVolumeState] = useState<number>(() => bgMusic.getVolume());

  // Stay synced across every MusicControl instance in the app
  useEffect(() => {
    const sync = () => {
      setSelectedTrack(bgMusic.getTrack());
      setIsPlaying(bgMusic.isPlaying());
      setVolumeState(bgMusic.getVolume());
    };
    return bgMusic.subscribe(sync);
  }, []);

  // Apply gift preference only when user has not explicitly muted/paused
  useEffect(() => {
    if (!initialTrack || bgMusic.isUserPaused()) return;
    const normalized = normalizeBgMusicId(initialTrack);
    if (normalized === 'none' && bgMusic.getTrack() !== 'none') {
      bgMusic.selectTrack('none', false);
      setSelectedTrack('none');
    } else if (normalized === 'christmas' && bgMusic.getTrack() === 'none') {
      bgMusic.selectTrack('christmas', false);
      setSelectedTrack('christmas');
    }
  }, [initialTrack]);

  const selectTrack = useCallback((id: BgMusicId, autoPlay = true) => {
    const normalized = normalizeBgMusicId(id);
    setSelectedTrack(normalized);
    bgMusic.selectTrack(normalized, autoPlay);
    setIsPlaying(bgMusic.isPlaying());
  }, []);

  const startTrack = useCallback((id?: BgMusicId) => {
    const normalized = normalizeBgMusicId(id ?? bgMusic.getTrack());
    setSelectedTrack(normalized);
    bgMusic.start(normalized, true);
    setIsPlaying(bgMusic.isPlaying());
  }, []);

  const togglePlay = useCallback(() => {
    const nextPlaying = bgMusic.toggle();
    setIsPlaying(nextPlaying);
    if (nextPlaying) {
      setSelectedTrack('christmas');
    }
  }, []);

  const setVolume = useCallback((v: number) => {
    setVolumeState(v);
    bgMusic.setVolume(v);
  }, []);

  return {
    selectedTrack,
    isPlaying,
    volume,
    selectTrack,
    startTrack,
    togglePlay,
    setVolume,
  };
}
