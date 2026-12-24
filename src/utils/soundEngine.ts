// Gothic-Romantic B-minor piano ballad synthesizer (evoking the tender mood of HIM)
// plus support for custom uploaded/linked audio files.

class RomanticSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private loopTimer: number | null = null;
  private customAudio: HTMLAudioElement | null = null;
  private currentUrl: string | null = null;
  private stepIndex = 0;
  private muted = false;
  private playing = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.22;
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public playDodgeBlip(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.exponentialRampToValueAtTime(700, now + 0.07);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.06, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  private playPianoTone(freq: number, duration: number, volume = 0.14, delay = 0): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime + delay;

    const fundamental = this.ctx.createOscillator();
    const harmonic = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();
    const harmonicGain = this.ctx.createGain();

    fundamental.type = 'sine';
    fundamental.frequency.setValueAtTime(freq, now);

    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(freq * 2, now);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(volume, now + 0.03);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    harmonicGain.gain.setValueAtTime(0.0001, now);
    harmonicGain.gain.linearRampToValueAtTime(volume * 0.22, now + 0.02);
    harmonicGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.6);

    fundamental.connect(noteGain);
    harmonic.connect(harmonicGain);
    harmonicGain.connect(noteGain);
    noteGain.connect(this.masterGain);

    fundamental.start(now);
    harmonic.start(now);
    fundamental.stop(now + duration + 0.06);
    harmonic.stop(now + duration + 0.06);
  }

  public startTrack(customAudioUrl?: string): void {
    const normalizedUrl = customAudioUrl?.trim() || '';

    if (
      normalizedUrl &&
      this.playing &&
      this.customAudio &&
      this.currentUrl === normalizedUrl
    ) {
      if (this.customAudio.paused && !this.muted) {
        void this.customAudio.play().catch(() => {
          // Ignore if browser blocks replay
        });
      }
      return;
    }

    this.stop();
    this.playing = true;

    if (normalizedUrl) {
      const audio = new Audio(normalizedUrl);
      audio.preload = 'auto';
      audio.loop = true;
      audio.volume = this.muted ? 0 : 0.65;
      this.customAudio = audio;
      this.currentUrl = normalizedUrl;
      void audio.play().catch((err: unknown) => {
        const name = err instanceof Error ? err.name : '';
        if (name === 'AbortError' || name === 'NotAllowedError') {
          return;
        }
        // If custom URL fails to load/decode, fall back cleanly to built-in ballad synth
        this.customAudio = null;
        this.currentUrl = null;
        this.startGothicBalladSynth();
      });
      return;
    }

    this.startGothicBalladSynth();
  }

  private startGothicBalladSynth(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.stepIndex = 0;

    // Tender B-minor gothic-romantic piano arpeggio: Bm -> G -> Em -> A (HIM mood)
    const bars: number[][] = [
      [123.47, 185.0, 246.94, 293.66, 369.99, 293.66], // Bm
      [98.0, 196.0, 246.94, 293.66, 392.0, 293.66], // G
      [82.41, 164.81, 246.94, 329.63, 392.0, 329.63], // Em
      [110.0, 220.0, 277.18, 329.63, 440.0, 329.63], // A
    ];

    const flatNotes = bars.flat();

    // Opening deep resonant chord
    this.playPianoTone(123.47, 2.5, 0.14, 0.0);
    this.playPianoTone(246.94, 2.5, 0.11, 0.05);
    this.playPianoTone(293.66, 2.5, 0.1, 0.1);
    this.playPianoTone(369.99, 2.8, 0.12, 0.15);

    this.loopTimer = window.setInterval(() => {
      if (!this.playing || this.muted) return;
      const freq = flatNotes[this.stepIndex % flatNotes.length];
      const isBass = this.stepIndex % 6 === 0;
      this.playPianoTone(freq, isBass ? 2.4 : 1.5, isBass ? 0.14 : 0.095);
      this.stepIndex += 1;
    }, 440);
  }

  public stop(): void {
    this.playing = false;
    if (this.loopTimer !== null) {
      clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    if (this.customAudio) {
      this.customAudio.pause();
      this.customAudio.src = '';
      this.customAudio = null;
    }
    this.currentUrl = null;
  }

  public toggleMute(customAudioUrl?: string): boolean {
    this.muted = !this.muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.22, this.ctx.currentTime, 0.08);
    }
    if (this.customAudio) {
      this.customAudio.volume = this.muted ? 0 : 0.65;
    }
    if (!this.muted && !this.playing) {
      this.startTrack(customAudioUrl);
    }
    return this.muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }
}

export const soundEngine = new RomanticSoundEngine();
