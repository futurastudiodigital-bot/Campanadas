// Procedural Web Audio API background music engine (zero external audio files)
import type { BgMusicId } from '../types';

export interface BgMusicTrack {
  id: BgMusicId;
  name: string;
  subtitle: string;
  accentHex: string;
}

export const BG_MUSIC_TRACKS: BgMusicTrack[] = [
  {
    id: 'musicbox',
    name: 'Caja de música',
    subtitle: 'Celesta dulce y nostálgica',
    accentHex: '#F5D98E',
  },
  {
    id: 'piano',
    name: 'Piano de medianoche',
    subtitle: 'Acordes cálidos y románticos',
    accentHex: '#C69BFF',
  },
  {
    id: 'stars',
    name: 'Noche estrellada',
    subtitle: 'Pad etéreo y campanas suaves',
    accentHex: '#7BC4E8',
  },
  {
    id: 'jazz',
    name: 'Brindis suave',
    subtitle: 'Acordes lounge de Año Nuevo',
    accentHex: '#F0AE65',
  },
  {
    id: 'bells',
    name: 'Campanadas de cristal',
    subtitle: 'Destellos mágicos y festivos',
    accentHex: '#A7D94B',
  },
  {
    id: 'spotify',
    name: 'Canción de Spotify',
    subtitle: 'Tu tema favorito de fondo',
    accentHex: '#1ED760',
  },
  {
    id: 'none',
    name: 'Sin música',
    subtitle: 'Solo efectos de sonido',
    accentHex: '#9BA5B6',
  },
];

// Frequency helper (MIDI note -> Hz)
function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

class BackgroundMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timer: number | null = null;
  private stepIdx = 0;
  private currentTrack: BgMusicId = 'musicbox';
  private spotifyUrl = '';
  private spotifyTrackId = '';
  private spotifyPanelOpen = false;
  private playing = false;
  private hasUserPaused = false;
  private volume = 0.42; // 0..1
  private listeners = new Set<() => void>();

  public isSpotifyPanelOpen(): boolean {
    return this.spotifyPanelOpen;
  }

  public setSpotifyPanelOpen(open: boolean): void {
    this.spotifyPanelOpen = open;
    this.notify();
  }

  public toggleSpotifyPanel(): boolean {
    this.spotifyPanelOpen = !this.spotifyPanelOpen;
    this.notify();
    return this.spotifyPanelOpen;
  }

  public getSpotifyUrl(): string {
    return this.spotifyUrl;
  }

  public getSpotifyTrackId(): string {
    return this.spotifyTrackId;
  }

  public setSpotifyTrack(url: string, trackId: string): void {
    this.spotifyUrl = url;
    this.spotifyTrackId = trackId;
    this.notify();
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    this.listeners.forEach((fn) => fn());
  }

  public isUserPaused(): boolean {
    return this.hasUserPaused;
  }

  public getTrack(): BgMusicId {
    return this.currentTrack;
  }

  public isPlaying(): boolean {
    return this.playing && this.currentTrack !== 'none' && this.currentTrack !== 'spotify';
  }

  public getVolume(): number {
    return this.volume;
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.playing ? this.volume * 0.24 : 0.0001, now, 0.08);
    }
    this.notify();
  }

  private ensureContext(): AudioContext | null {
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();

        // Warm gentle master bus with subtle low-pass smoothing
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 3400;
        filter.Q.value = 0.5;

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.0001;

        filter.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);
        (this.masterGain as GainNode & { _inputNode?: AudioNode })._inputNode = filter;
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private getBus(): AudioNode | null {
    if (!this.masterGain) return null;
    return (this.masterGain as GainNode & { _inputNode?: AudioNode })._inputNode ?? this.masterGain;
  }

  private playNote(
    midi: number,
    duration: number,
    gainVal: number,
    type: OscillatorType = 'sine',
    attack = 0.02,
    delay = 0,
    detune = 0
  ): void {
    const ctx = this.ctx;
    const bus = this.getBus();
    if (!ctx || !bus) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(midiToHz(midi), now);
    if (detune) osc.detune.setValueAtTime(detune, now);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gainVal, now + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(duration, attack + 0.05));

    osc.connect(g);
    g.connect(bus);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  private playEchoNote(midi: number, duration: number, gainVal: number, type: OscillatorType = 'sine'): void {
    this.playNote(midi, duration, gainVal, type, 0.014, 0);
    // Subtle dreamy shimmer repeat
    this.playNote(midi, duration * 0.85, gainVal * 0.34, 'sine', 0.02, 0.28, 4);
    this.playNote(midi, duration * 0.65, gainVal * 0.14, 'sine', 0.02, 0.56, -4);
  }

  private playChord(notes: number[], duration: number, gainPerNote: number, type: OscillatorType = 'sine', attack = 0.25): void {
    notes.forEach((n, i) => {
      this.playNote(n, duration, gainPerNote, type, attack, i * 0.055, (i % 2 === 0 ? 1 : -1) * 3);
    });
  }

  private scheduleTick(): void {
    if (!this.playing || this.currentTrack === 'none') return;
    const s = this.stepIdx++;

    if (this.currentTrack === 'musicbox') {
      // D major nostalgic music box arpeggio
      const pattern = [
        74, 78, 81, 86, 81, 78, 76, 81,
        71, 74, 78, 83, 78, 74, 73, 78,
        74, 79, 83, 86, 83, 79, 76, 79,
        73, 76, 81, 85, 81, 76, 78, 81,
      ];
      const bass = [50, 47, 43, 45];
      if (s % 8 === 0) {
        this.playNote(bass[Math.floor(s / 8) % bass.length], 2.8, 0.26, 'sine', 0.08);
      }
      const note = pattern[s % pattern.length];
      this.playEchoNote(note, 1.45, 0.22, 'triangle');
      // Soft octave sparkle every 4th beat
      if (s % 4 === 3) {
        this.playNote(note + 12, 0.9, 0.06, 'sine', 0.015, 0.04);
      }
      return;
    }

    if (this.currentTrack === 'piano') {
      // Romantic Fmaj7 -> Dm7 -> Bbmaj7 -> C9 chords
      const chords = [
        [53, 60, 64, 67, 69],
        [50, 57, 60, 64, 69],
        [46, 53, 58, 62, 65],
        [48, 55, 60, 62, 67],
      ];
      const topMelody = [72, 74, 72, 69, 72, 76, 74, 72, 69, 65, 67, 69, 72, 67, 65, 64];
      const chordIdx = Math.floor(s / 4) % chords.length;
      if (s % 4 === 0) {
        this.playChord(chords[chordIdx], 3.1, 0.14, 'triangle', 0.12);
      }
      // Sparse tender right-hand notes
      if (s % 2 === 1 || s % 4 === 2) {
        const m = topMelody[s % topMelody.length];
        this.playEchoNote(m, 1.9, 0.18, 'sine');
      }
      return;
    }

    if (this.currentTrack === 'stars') {
      // Ethereal ambient nocturnal pad (Am9 -> Fmaj7 -> Cmaj9 -> G6)
      const pads = [
        [45, 52, 59, 60, 64],
        [41, 48, 55, 57, 60],
        [48, 55, 59, 62, 64],
        [43, 50, 55, 59, 62],
      ];
      const chimes = [76, 79, 81, 84, 79, 76, 74, 79];
      if (s % 6 === 0) {
        const pad = pads[Math.floor(s / 6) % pads.length];
        this.playChord(pad, 5.4, 0.11, 'sine', 1.1);
      }
      if (s % 3 === 1) {
        const c = chimes[Math.floor(s / 3) % chimes.length];
        this.playEchoNote(c, 3.2, 0.15, 'sine');
      }
      return;
    }

    if (this.currentTrack === 'jazz') {
      // Cozy lounge New Year chords (Cmaj7 -> Am7 -> Dm7 -> G13)
      const chords = [
        [48, 55, 59, 64, 67],
        [45, 52, 55, 60, 64],
        [50, 57, 60, 65, 69],
        [43, 50, 53, 59, 64],
      ];
      const idx = Math.floor(s / 4) % chords.length;
      const chord = chords[idx];
      if (s % 4 === 0) {
        this.playChord(chord, 2.2, 0.13, 'triangle', 0.08);
      } else if (s % 4 === 2) {
        // Gentle syncopated upper voicing
        this.playChord(chord.slice(2), 1.4, 0.1, 'sine', 0.05);
      } else if (s % 4 === 3) {
        // Soft walking bass pickup
        this.playNote(chord[0] + 5, 0.7, 0.18, 'sine', 0.03);
      }
      if (s % 2 === 0) {
        const sparkle = chord[chord.length - 1] + (s % 8 === 0 ? 12 : 0);
        this.playNote(sparkle, 0.9, 0.09, 'sine', 0.02, 0.12);
      }
      return;
    }

    if (this.currentTrack === 'bells') {
      // Sparkling crystal chimes (G major pentatonic festive bells)
      const melody = [
        79, 83, 86, 91, 86, 83, 81, 86,
        79, 81, 83, 88, 86, 83, 81, 79,
      ];
      const drones = [55, 52, 48, 50];
      if (s % 4 === 0) {
        const d = drones[Math.floor(s / 4) % drones.length];
        this.playNote(d, 3.0, 0.2, 'sine', 0.18);
        this.playNote(d + 7, 2.8, 0.1, 'sine', 0.22);
      }
      const m = melody[s % melody.length];
      // Bell-like harmonic partial pair
      this.playEchoNote(m, 2.2, 0.18, 'sine');
      this.playNote(m + 19, 0.7, 0.04, 'sine', 0.008);
    }
  }

  private getIntervalMs(track: BgMusicId): number {
    switch (track) {
      case 'musicbox':
        return 420;
      case 'piano':
        return 680;
      case 'stars':
        return 760;
      case 'jazz':
        return 540;
      case 'bells':
        return 580;
      default:
        return 600;
    }
  }

  public start(track?: BgMusicId, fromUser = true): void {
    const nextTrack = track ?? this.currentTrack;
    if (nextTrack === 'none' || nextTrack === 'spotify') {
      this.currentTrack = nextTrack;
      if (nextTrack === 'none') this.hasUserPaused = true;
      this.stop(nextTrack === 'none');
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const changedTrack = nextTrack !== this.currentTrack;
    this.currentTrack = nextTrack;
    if (fromUser) this.hasUserPaused = false;

    if (this.playing && !changedTrack) {
      this.notify();
      return;
    }

    this.clearTimer();
    this.playing = true;
    if (changedTrack) this.stepIdx = 0;

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(this.volume * 0.24, now, 0.25);

    this.scheduleTick();
    this.timer = window.setInterval(() => this.scheduleTick(), this.getIntervalMs(nextTrack));
    this.notify();
  }

  /** Starts the chosen melody automatically on user interaction unless explicitly paused */
  public autoStartIfAllowed(track?: BgMusicId): void {
    if (this.hasUserPaused) return;
    const target = track ?? this.currentTrack;
    if (!target || target === 'none' || target === 'spotify') return;
    if (this.playing && this.currentTrack === target) return;
    this.start(target, false);
  }

  public selectTrack(track: BgMusicId, autoPlay = true): void {
    this.currentTrack = track;
    if (track === 'none') {
      this.hasUserPaused = true;
      this.spotifyPanelOpen = false;
      this.stop(true);
      return;
    }
    if (track === 'spotify') {
      this.hasUserPaused = false;
      if (autoPlay && this.spotifyTrackId) {
        this.spotifyPanelOpen = true;
      }
      this.stop(false);
      return;
    }
    this.hasUserPaused = false;
    this.spotifyPanelOpen = false;
    if (autoPlay) {
      this.clearTimer();
      this.playing = false;
      this.start(track, true);
    } else {
      this.notify();
    }
  }

  public stop(explicitPause = true): void {
    this.playing = false;
    if (explicitPause) this.hasUserPaused = true;
    this.clearTimer();
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.18);
    }
    this.notify();
  }

  public toggle(defaultTrack: BgMusicId = 'musicbox'): boolean {
    if (this.isPlaying()) {
      this.stop(true);
      return false;
    }
    this.hasUserPaused = false;
    const toPlay = this.currentTrack === 'none' ? defaultTrack : this.currentTrack;
    this.start(toPlay === 'none' ? 'musicbox' : toPlay, true);
    return true;
  }

  private clearTimer(): void {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }
}

export const bgMusic = new BackgroundMusicEngine();
