// Continuous lookahead Web Audio API festive Christmas music-box engine
// Simplified to two rock-solid options: Música navideña ('christmas') and Silenciar ('none').
import type { BgMusicId } from '../types';

export interface BgMusicTrack {
  id: 'christmas' | 'none';
  name: string;
  subtitle: string;
  accentHex: string;
}

export const BG_MUSIC_TRACKS: BgMusicTrack[] = [
  {
    id: 'christmas',
    name: 'Música navideña',
    subtitle: 'Melodía cálida y festiva en loop continuo',
    accentHex: '#F5D98E',
  },
  {
    id: 'none',
    name: 'Silenciar',
    subtitle: 'Solo efectos de sonido',
    accentHex: '#9BA5B6',
  },
];

export function normalizeBgMusicId(id?: BgMusicId | null): 'christmas' | 'none' {
  return id === 'none' ? 'none' : 'christmas';
}

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Warm festive "We Wish You a Merry Christmas" music-box arrangement in G major
// Each entry: [melodyMidi (or 0 for rest), beatLength, chordBassMidi?, chordNotes[]?]
interface ScoreEvent {
  melody: number;
  beats: number;
  harmony?: number;
  chord?: number[];
  bell?: boolean;
}

const CHRISTMAS_SCORE: ScoreEvent[] = [
  // Pick-up "We"
  { melody: 67, beats: 1, harmony: 55, chord: [59, 62] },
  // "wish you a mer-ry" (bar 1)
  { melody: 72, beats: 1, harmony: 48, chord: [55, 60, 64], bell: true },
  { melody: 72, beats: 0.5 },
  { melody: 74, beats: 0.5 },
  { melody: 72, beats: 0.5 },
  { melody: 71, beats: 0.5 },
  // "Christ-mas, we" (bar 2)
  { melody: 69, beats: 1, harmony: 45, chord: [57, 60, 64], bell: true },
  { melody: 69, beats: 1 },
  { melody: 69, beats: 1 },
  // "wish you a mer-ry" (bar 3)
  { melody: 74, beats: 1, harmony: 50, chord: [57, 62, 66], bell: true },
  { melody: 74, beats: 0.5 },
  { melody: 76, beats: 0.5 },
  { melody: 74, beats: 0.5 },
  { melody: 72, beats: 0.5 },
  // "Christ-mas, we" (bar 4)
  { melody: 71, beats: 1, harmony: 47, chord: [55, 59, 62], bell: true },
  { melody: 67, beats: 1 },
  { melody: 67, beats: 1 },
  // "wish you a mer-ry" (bar 5)
  { melody: 76, beats: 1, harmony: 52, chord: [55, 59, 64], bell: true },
  { melody: 76, beats: 0.5 },
  { melody: 77, beats: 0.5 },
  { melody: 76, beats: 0.5 },
  { melody: 74, beats: 0.5 },
  // "Christ-mas and a" (bar 6)
  { melody: 72, beats: 1, harmony: 45, chord: [57, 60, 64], bell: true },
  { melody: 69, beats: 1 },
  { melody: 67, beats: 0.5 },
  { melody: 67, beats: 0.5 },
  // "Hap-py New Year!" (bar 7-8)
  { melody: 69, beats: 1, harmony: 50, chord: [57, 62, 66], bell: true },
  { melody: 74, beats: 1 },
  { melody: 71, beats: 1 },
  { melody: 72, beats: 2, harmony: 48, chord: [55, 60, 64], bell: true },
  { melody: 67, beats: 1 },

  // Gentle music-box bridge ("Good tidings we bring...")
  { melody: 72, beats: 1, harmony: 48, chord: [55, 60, 64], bell: true },
  { melody: 72, beats: 1 },
  { melody: 72, beats: 1 },
  { melody: 71, beats: 2, harmony: 55, chord: [59, 62, 67], bell: true },
  { melody: 71, beats: 1 },
  { melody: 72, beats: 1, harmony: 50, chord: [57, 62, 66], bell: true },
  { melody: 71, beats: 1 },
  { melody: 69, beats: 1 },
  { melody: 67, beats: 2, harmony: 55, chord: [59, 62, 67], bell: true },
  { melody: 74, beats: 1 },

  // Return phrase resolving softly
  { melody: 76, beats: 1, harmony: 48, chord: [55, 60, 64], bell: true },
  { melody: 74, beats: 0.5 },
  { melody: 72, beats: 0.5 },
  { melody: 79, beats: 1 },
  { melody: 67, beats: 1, harmony: 55, chord: [59, 62, 67], bell: true },
  { melody: 67, beats: 0.5 },
  { melody: 67, beats: 0.5 },
  { melody: 69, beats: 1, harmony: 50, chord: [57, 62, 66], bell: true },
  { melody: 74, beats: 1 },
  { melody: 71, beats: 1 },
  { melody: 72, beats: 2.5, harmony: 48, chord: [55, 60, 64], bell: true },
  { melody: 0, beats: 0.5 },
];

const BEAT_SEC = 0.46; // Warm, relaxed festive tempo (~130 BPM 3/4 feel)
const LOOKAHEAD_SEC = 1.4; // Schedule notes well ahead so timers never cause gaps
const SCHEDULER_INTERVAL_MS = 240;

class BackgroundMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private inputBus: AudioNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private timer: number | null = null;
  private nextNoteTime = 0;
  private eventIdx = 0;
  private currentTrack: 'christmas' | 'none' = 'christmas';
  private playing = false;
  private hasUserPaused = false;
  private volume = 0.45; // 0..1
  private listeners = new Set<() => void>();
  private lifecycleBound = false;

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

  public getTrack(): 'christmas' | 'none' {
    return this.currentTrack;
  }

  public isPlaying(): boolean {
    return this.playing && this.currentTrack !== 'none';
  }

  public getVolume(): number {
    return this.volume;
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(
        this.playing ? this.volume * 0.34 : 0.0001,
        now,
        0.08,
      );
    }
    this.notify();
  }

  private bindLifecycleResume(): void {
    if (this.lifecycleBound || typeof window === 'undefined') return;
    this.lifecycleBound = true;

    const resumeIfNeeded = () => {
      if (!this.playing || this.currentTrack === 'none' || !this.ctx) return;
      if (this.ctx.state === 'suspended' || (this.ctx.state as string) === 'interrupted') {
        this.ctx.resume().catch(() => {});
      }
      // Keep schedule synced smoothly if browser paused timers in background
      if (this.nextNoteTime < this.ctx.currentTime - 0.1) {
        this.nextNoteTime = this.ctx.currentTime + 0.08;
      }
      this.scheduleAhead();
    };

    document.addEventListener('visibilitychange', resumeIfNeeded);
    window.addEventListener('focus', resumeIfNeeded);
    window.addEventListener('pointerdown', resumeIfNeeded, { passive: true });
    window.addEventListener('touchstart', resumeIfNeeded, { passive: true });
  }

  private ensureContext(): AudioContext | null {
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();

        const lowpass = this.ctx.createBiquadFilter();
        lowpass.type = 'lowpass';
        lowpass.frequency.value = 3900;
        lowpass.Q.value = 0.45;

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.0001;

        lowpass.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);
        this.inputBus = lowpass;

        // Precompute a tiny soft noise buffer for gentle sleigh-bell shimmer
        const sampleRate = this.ctx.sampleRate;
        const length = Math.floor(sampleRate * 0.14);
        const buf = this.ctx.createBuffer(1, length, sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < length; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleRate * 0.04));
        }
        this.noiseBuffer = buf;

        this.bindLifecycleResume();
      }
      if (this.ctx.state === 'suspended' || (this.ctx.state as string) === 'interrupted') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private scheduleNote(
    midi: number,
    startTime: number,
    durationSec: number,
    gainVal: number,
    type: OscillatorType,
    attackSec: number,
    detuneCents = 0,
  ): void {
    const ctx = this.ctx;
    const bus = this.inputBus;
    if (!ctx || !bus) return;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(midiToHz(midi), startTime);
    if (detuneCents) osc.detune.setValueAtTime(detuneCents, startTime);

    const end = startTime + Math.max(durationSec, attackSec + 0.08);
    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(gainVal, startTime + attackSec);
    g.gain.exponentialRampToValueAtTime(0.0001, end);

    osc.connect(g);
    g.connect(bus);
    osc.start(startTime);
    osc.stop(end + 0.04);
  }

  private scheduleSleighBell(startTime: number): void {
    const ctx = this.ctx;
    const bus = this.inputBus;
    if (!ctx || !bus || !this.noiseBuffer) return;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(6400, startTime);
    hp.Q.setValueAtTime(2.6, startTime);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.032, startTime);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.14);

    src.connect(hp);
    hp.connect(g);
    g.connect(bus);
    src.start(startTime);
    src.stop(startTime + 0.16);
  }

  private scheduleEvent(ev: ScoreEvent, time: number): void {
    const dur = ev.beats * BEAT_SEC;

    // Warm bass foundation
    if (ev.harmony) {
      this.scheduleNote(ev.harmony, time, dur * 3.1, 0.24, 'sine', 0.08);
    }

    // Cozy soft celesta pad chord
    if (ev.chord) {
      ev.chord.forEach((n, idx) => {
        this.scheduleNote(
          n,
          time + idx * 0.025,
          dur * 2.8,
          0.11,
          'triangle',
          0.06,
          idx % 2 === 0 ? -2 : 2,
        );
      });
    }

    // Delicate sleigh-bell sparkle on bar downbeats
    if (ev.bell) {
      this.scheduleSleighBell(time);
    }

    // Sweet music-box melody + subtle octave harmonic shimmer + gentle echo
    if (ev.melody > 0) {
      this.scheduleNote(ev.melody, time, Math.max(dur * 1.45, 0.85), 0.28, 'triangle', 0.012);
      this.scheduleNote(ev.melody + 12, time, Math.max(dur * 0.9, 0.55), 0.075, 'sine', 0.015, 3);
      // Soft dreamy tail repeat
      this.scheduleNote(
        ev.melody,
        time + 0.26,
        Math.max(dur * 1.0, 0.6),
        0.065,
        'sine',
        0.02,
        -4,
      );
    }
  }

  private scheduleAhead(): void {
    if (!this.playing || this.currentTrack === 'none' || !this.ctx) return;

    const now = this.ctx.currentTime;
    // Recover gracefully if tab was backgrounded or paused by the OS
    if (this.nextNoteTime < now - 0.15) {
      this.nextNoteTime = now + 0.06;
    }

    while (this.nextNoteTime < now + LOOKAHEAD_SEC) {
      const ev = CHRISTMAS_SCORE[this.eventIdx % CHRISTMAS_SCORE.length];
      this.scheduleEvent(ev, this.nextNoteTime);
      this.nextNoteTime += ev.beats * BEAT_SEC;
      this.eventIdx = (this.eventIdx + 1) % CHRISTMAS_SCORE.length;
    }
  }

  public start(track?: BgMusicId, fromUser = true): void {
    const nextTrack = normalizeBgMusicId(track ?? this.currentTrack);
    if (nextTrack === 'none') {
      this.currentTrack = 'none';
      this.hasUserPaused = true;
      this.stop(true);
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    this.currentTrack = 'christmas';
    if (fromUser) this.hasUserPaused = false;

    if (this.playing) {
      if (ctx.state === 'suspended' || (ctx.state as string) === 'interrupted') {
        ctx.resume().catch(() => {});
      }
      this.scheduleAhead();
      this.notify();
      return;
    }

    this.clearTimer();
    this.playing = true;
    this.nextNoteTime = ctx.currentTime + 0.06;

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(this.volume * 0.34, now, 0.22);

    this.scheduleAhead();
    this.timer = window.setInterval(() => this.scheduleAhead(), SCHEDULER_INTERVAL_MS);
    this.notify();
  }

  public autoStartIfAllowed(track?: BgMusicId): void {
    if (this.hasUserPaused) return;
    const target = normalizeBgMusicId(track ?? this.currentTrack);
    if (target === 'none') return;
    if (this.playing) {
      this.scheduleAhead();
      return;
    }
    this.start('christmas', false);
  }

  public selectTrack(track: BgMusicId, autoPlay = true): void {
    const next = normalizeBgMusicId(track);
    this.currentTrack = next;
    if (next === 'none') {
      this.hasUserPaused = true;
      this.stop(true);
      return;
    }
    this.hasUserPaused = false;
    if (autoPlay) {
      this.start('christmas', true);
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
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.16);
    }
    this.notify();
  }

  public toggle(): boolean {
    if (this.isPlaying()) {
      this.stop(true);
      return false;
    }
    this.hasUserPaused = false;
    this.start('christmas', true);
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
