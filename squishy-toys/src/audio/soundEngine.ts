export class SoundEngine {
  enabled: boolean;
  private ctx: AudioContext | null = null;
  private gain: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private lastRub = 0;

  constructor(enabled: boolean) {
    this.enabled = enabled;
  }

  unlock(): boolean {
    if (!this.enabled) return false;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return false;

        const ctx = new AudioCtx({ latencyHint: 'interactive' });
        this.ctx = ctx;

        const gain = ctx.createGain();
        gain.gain.value = 0.61;
        gain.connect(ctx.destination);
        this.gain = gain;

        const noiseBuffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.55), ctx.sampleRate);
        const channel = noiseBuffer.getChannelData(0);
        for (let i = 0; i < channel.length; i++) {
          channel[i] = (Math.random() - 0.5) * 2;
        }
        this.noise = noiseBuffer;
      }

      if (this.ctx.state !== 'running') {
        void this.ctx.resume().catch(() => {});
      }
      return true;
    } catch {
      return false;
    }
  }

  toggle(): void {
    this.enabled = !this.enabled;
    if (this.ctx && this.gain) {
      this.gain.gain.setTargetAtTime(this.enabled ? 0.61 : 0, this.ctx.currentTime, 0.006);
    }
    if (this.enabled) {
      this.tap();
    }
  }

  private tone(
    startFreq: number,
    endFreq: number,
    duration: number,
    volume: number,
    delay = 0,
    softAttack = false,
  ): void {
    if (!this.ctx || !this.gain) return;
    const ctx = this.ctx;
    const startTime = ctx.currentTime + delay;

    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration * 0.62);

    env.gain.setValueAtTime(1e-4, startTime);
    env.gain.linearRampToValueAtTime(volume, startTime + (softAttack ? 0.024 : 0.004));
    env.gain.exponentialRampToValueAtTime(1e-4, startTime + duration);

    osc.connect(env).connect(this.gain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.003);
  }

  private skin(startFreq: number, endFreq: number, duration: number, volume: number): void {
    if (!this.ctx || !this.gain || !this.noise) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();

    source.buffer = this.noise;
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(startFreq, now);
    filter.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    filter.Q.value = 1.28;

    env.gain.setValueAtTime(1e-4, now);
    env.gain.linearRampToValueAtTime(volume, now + 0.016);
    env.gain.exponentialRampToValueAtTime(1e-4, now + duration);

    source.connect(filter).connect(env).connect(this.gain);
    source.start(now, Math.random() * 0.17, duration);
  }

  press(pitch: number): void {
    if (!this.unlock()) return;
    const base = pitch * (0.94 + Math.random() * 0.14);
    this.skin(1150, 270, 0.241, 0.165);
    this.tone(base * 0.73, base * 0.286, 0.205, 0.246, 0, true);
    this.tone(base * 1.14, base * 0.53, 0.158, 0.086, 0.029, true);
    this.tone(base * 0.487, base * 0.27, 0.232, 0.093, 0.027, true);
  }

  rub(tension: number): void {
    if (!this.enabled || !this.ctx || this.ctx.currentTime - this.lastRub < 0.097) return;
    this.lastRub = this.ctx.currentTime;
    this.skin(260 + tension * 491, 568 + tension * 784, 0.147, 0.047);
  }

  release(pitch: number, tension: number, mode: number): void {
    if (!this.enabled || !this.ctx) return;
    const base = pitch * (0.93 + Math.random() * 0.14) * (1 + 0.29 * tension);
    const duration = [0.38, 0.246, 0.172][mode] ?? 0.246;
    this.tone(base * 0.63, base * 1.32, duration, 0.134, 0, true);
    this.tone(base * 1.24, base * 1.87, duration * 0.58, 0.039, 0.018, true);
    this.skin(632, 1510, 0.164, 0.086);
    if (mode === 2) {
      this.tone(base * 1.31, base * 0.96, 0.125, 0.036, 0.096);
    }
  }

  tap(): void {
    if (!this.unlock()) return;
    this.tone(504, 762, 0.127, 0.127);
    this.tone(754, 883, 0.16, 0.084, 0.063);
  }
}
