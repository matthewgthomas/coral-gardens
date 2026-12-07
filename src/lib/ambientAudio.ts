/**
 * Optional ambient lagoon soundscape (SPEC Section 5.6).
 * Strictly OFF by default. Generates only subtle synthesized lagoon water
 * and gentle wind swell—never simulated chants, speech, or ritual audio.
 */
class AmbientSoundscapeController {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private lfoOsc: OscillatorNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private active = false;

  public isPlaying(): boolean {
    return this.active;
  }

  public async toggle(): Promise<boolean> {
    if (this.active) {
      this.stop();
      return false;
    }
    await this.start();
    return this.active;
  }

  public async start(): Promise<void> {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    // Create 4 seconds of soft brown/pink lagoon wash buffer
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * 4;
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      // Smooth loop crossfade at boundaries
      const edgeFade =
        i < 4000 ? i / 4000 : i > length - 4000 ? (length - i) / 4000 : 1;
      data[i] = lastOut * 2.2 * edgeFade;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;
    filter.Q.value = 0.7;

    // Gentle tidal swell LFO (approx. one slow wave every 9 seconds)
    const lfo = this.ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.11;

    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 140;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const master = this.ctx.createGain();
    master.gain.setValueAtTime(0.0001, this.ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.028, this.ctx.currentTime + 1.2);

    noise.connect(filter);
    filter.connect(master);
    master.connect(this.ctx.destination);

    noise.start();
    lfo.start();

    this.noiseSource = noise;
    this.lfoOsc = lfo;
    this.masterGain = master;
    this.active = true;
  }

  public stop(): void {
    if (!this.ctx || !this.active) {
      this.active = false;
      return;
    }

    try {
      if (this.masterGain) {
        this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.15);
      }
      const source = this.noiseSource;
      const lfo = this.lfoOsc;
      setTimeout(() => {
        try {
          source?.stop();
          source?.disconnect();
          lfo?.stop();
          lfo?.disconnect();
        } catch {
          // Ignore already stopped audio nodes
        }
      }, 220);
    } catch {
      // Ignore cleanup errors
    }

    this.noiseSource = null;
    this.lfoOsc = null;
    this.masterGain = null;
    this.active = false;
  }
}

export const ambientAudio = new AmbientSoundscapeController();
