// Soft procedural Web Audio API sound effects (zero external files required)

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(val: boolean): void {
    this.muted = val;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (!this.muted) {
      this.playGrapeTap();
    }
    return this.muted;
  }

  private getCtx(): AudioContext | null {
    if (this.muted) return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0,
    freqEnd?: number
  ) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd) {
      osc.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playGrapeTap(): void {
    this.playTone(587.33, 0.45, 'sine', 0.07);
    this.playTone(880, 0.55, 'triangle', 0.04, 0.03);
  }

  public playWaxSealBreak(): void {
    // Warm nocturnal chime chord
    this.playTone(392.0, 1.1, 'sine', 0.07, 0);
    this.playTone(493.88, 1.2, 'sine', 0.055, 0.07);
    this.playTone(587.33, 1.35, 'sine', 0.05, 0.14);
    this.playTone(783.99, 1.5, 'triangle', 0.04, 0.21);
  }

  public playHeartPop(): void {
    this.playTone(330, 0.14, 'sine', 0.07, 0, 560);
    this.playTone(660, 0.28, 'triangle', 0.035, 0.04);
  }

  public playStarCatch(index = 0): void {
    const pentatonic = [523.25, 587.33, 659.25, 783.99, 1046.5];
    const base = pentatonic[index % pentatonic.length];
    this.playTone(base, 0.65, 'sine', 0.07);
    this.playTone(base * 1.5, 0.75, 'triangle', 0.035, 0.04);
  }

  public playStamp(): void {
    this.playTone(135, 0.18, 'triangle', 0.14, 0, 55);
    this.playTone(220, 0.22, 'sine', 0.05, 0.01, 90);
  }

  public playLanternLight(): void {
    this.playTone(329.63, 0.9, 'sine', 0.05, 0);
    this.playTone(440.0, 1.1, 'sine', 0.05, 0.12);
    this.playTone(659.25, 1.4, 'triangle', 0.04, 0.24);
  }

  public playTakeoff(): void {
    this.playTone(260, 1.1, 'sine', 0.04, 0, 620);
    this.playTone(523.25, 0.9, 'triangle', 0.03, 0.35, 783.99);
  }

  public playPaperBurn(): void {
    const ctx = this.getCtx();
    if (!ctx) return;
    const duration = 1.6;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      const crackle = Math.random() > 0.992 ? (Math.random() * 2 - 1) * 1.6 : 0;
      data[i] = ((Math.random() * 2 - 1) * 0.25 + crackle) * env;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(650, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(1600, ctx.currentTime + duration);
    filter.Q.value = 0.9;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.09, ctx.currentTime + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();
  }

  public playCardFlip(): void {
    this.playTone(420, 0.16, 'triangle', 0.045, 0, 260);
    this.playTone(580, 0.22, 'sine', 0.03, 0.05);
  }

  public playKeyDrop(): void {
    this.playTone(1318.5, 0.3, 'sine', 0.045, 0);
    this.playTone(1760, 0.35, 'triangle', 0.03, 0.05);
    // Soft river splash plink after falling
    this.playTone(480, 0.22, 'sine', 0.06, 0.85, 220);
    this.playTone(320, 0.35, 'sine', 0.04, 0.92, 160);
  }

  public playGlassClink(): void {
    // Realistic champagne crystal clink using inharmonic partials
    this.playTone(2349, 1.4, 'sine', 0.075, 0);
    this.playTone(3580, 1.1, 'sine', 0.045, 0.004);
    this.playTone(4790, 0.85, 'sine', 0.025, 0.008);
    // Warm celebratory chord right behind
    this.playTone(523.25, 1.6, 'sine', 0.045, 0.12);
    this.playTone(659.25, 1.6, 'sine', 0.04, 0.18);
    this.playTone(783.99, 1.8, 'triangle', 0.035, 0.24);
  }

  public playConfettiFanfare(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.9, i % 2 === 0 ? 'sine' : 'triangle', 0.048, i * 0.09);
    });
  }
}

export const sound = new SoundEngine();
