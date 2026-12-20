import type { PerspectiveId } from '../types/atlas';
import type { Layer, LagoonMessage } from './lagoon.worker';

type View = PerspectiveId | 'arrival';
type Mix = Record<Layer, number>;
type Scene = { position: number; level: number; breeze?: number; rain?: number };

// Position follows the illustrated landscape, from reef (0) to village (100).
// These are interpretive mixes, not recordings or historical weather data.
const seasons: Record<string, Scene> = {
  'phase-kayaku':             { position: 38, level: 0.80, breeze: 0.70 },
  'phase-takaywa-gabugabu':  { position: 32, level: 0.95, breeze: 1.30 },
  'phase-yowota-koumwala':   { position: 42, level: 0.70, breeze: 0.55 },
  'phase-sopu-kali':         { position: 40, level: 0.90, rain: 0.62 },
  'phase-kavatam-pwakova':   { position: 48, level: 0.92, rain: 0.86 },
  'phase-kamkokola-growth':  { position: 51, level: 0.96, rain: 1.20 },
  'phase-isunapulo':         { position: 46, level: 0.88, rain: 0.35 },
  'phase-kousisuwa':         { position: 36, level: 0.92, breeze: 1.24 },
  'phase-urigubu-bwayma':    { position: 73, level: 0.86, breeze: 1.12 },
  'phase-vilamalia-milamala': { position: 65, level: 0.62, breeze: 0.48 },
};

const chapters: Record<string, Scene> = {
  'seed-yam':          { position: 74, level: 0.75 },
  'garden-plot':       { position: 33, level: 0.92 },
  cultivation:         { position: 50, level: 1, breeze: 1.12 },
  harvest:             { position: 42, level: 0.90 },
  'gift-transfer':     { position: 66, level: 0.85 },
  'yam-house':         { position: 85, level: 0.65, breeze: 0.55 },
  'consumption-feast': { position: 78, level: 0.86 },
};

function sceneFor(view: View, position: number, season: string, chapter: string): Scene {
  switch (view) {
    case 'arrival': return { position: 19, level: 0.55 };
    case 'garden': {
      // Keep the reef clear. Echo the year's weather more softly inland.
      const weather = seasons[season];
      const exposure = Math.min(1, position / 55);
      return {
        position, level: 1,
        rain: (weather?.rain ?? 0) * exposure * 0.55,
        breeze: 1 + ((weather?.breeze ?? 1) - 1) * exposure * 0.65,
      };
    }
    case 'year': return seasons[season] ?? { position: 45, level: 0.9 };
    case 'journey': return chapters[chapter] ?? chapters['seed-yam'];
    case 'relations': return { position: 24, level: 0.83 };
    case 'words': return { position: 39, level: 0.63, breeze: 0.62 };
    case 'notebook': return { position: 30, level: 0.39, breeze: 0.42 };
  }
}

function mixFor({ position, level, breeze = 1, rain = 0 }: Scene): Mix {
  const inland = Math.max(0, Math.min(1, (position - 8) / 70));
  const shore = Math.exp(-Math.max(0, position - 12) / 17);
  const trees = Math.min(1, 0.05 + inland * 1.6) * (1 - 0.34 * inland ** 3);
  return {
    deep: level * (1 - 0.73 * inland),
    surf: level * (0.08 + 0.92 * shore),
    near: level * shore ** 1.7,
    far: level * Math.sqrt(shore),
    canopy: level * trees,
    leaves: level * trees * breeze,
    wind: level * inland * breeze,
    rain: level * rain,
  };
}

// A single graph runs across all views. Its independent swells keep moving
// underneath the slower changes in mix, even during rapid navigation.
function buildLandscape(ctx: AudioContext) {
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);

  function modulate(node: GainNode, depth: number, periods: number[]) {
    for (const period of periods) {
      const wave = ctx.createOscillator();
      wave.frequency.value = 1 / period;
      const amount = ctx.createGain();
      amount.gain.value = depth / periods.length;
      wave.connect(amount).connect(node.gain);
      wave.start();
    }
  }

  // Longer lulls fall at different points in the wave and wind cycles.
  const tide = ctx.createGain();
  tide.connect(master);
  modulate(tide, 0.42, [51, 79]);

  const gains = new Map<Layer, AudioParam>();
  function addLayer({ name, channels, rate, depth, periods }: LagoonMessage, current: Mix) {
    const buffer = ctx.createBuffer(2, channels[0].length, rate);
    channels.forEach((samples, index) => buffer.getChannelData(index).set(samples));
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const swell = ctx.createGain();
    modulate(swell, depth, periods);
    const output = ctx.createGain();
    output.gain.value = 0;
    output.gain.setTargetAtTime(current[name], ctx.currentTime, 0.45);
    gains.set(name, output.gain);
    source.connect(swell).connect(output).connect(tide);
    source.start();
  }

  return {
    addLayer,
    fade(enabled: boolean) {
      master.gain.setTargetAtTime(enabled ? 0.095 : 0, ctx.currentTime, enabled ? 0.45 : 0.045);
    },
    transition(mix: Mix, seconds: number) {
      const now = ctx.currentTime;
      for (const [name, gain] of gains) {
        gain.setTargetAtTime(mix[name], now, seconds);
      }
    },
  };
}

class AmbientSoundscapeController {
  private ctx?: AudioContext;
  private landscape?: ReturnType<typeof buildLandscape>;
  private worker?: Worker;
  private suspendTimer?: number;
  private active = false;
  private listeners = new Set<() => void>();
  private view: View = 'arrival';
  private season = '';
  private chapter = '';
  private position = 18;

  isPlaying = () => this.active;

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  private mix() {
    return mixFor(sceneFor(this.view, this.position, this.season, this.chapter));
  }

  setView(view: View, season: string, chapter: string) {
    this.view = view;
    this.season = season;
    this.chapter = chapter;
    // Reach 95% of the new mix in roughly four seconds.
    if (this.active) this.landscape?.transition(this.mix(), 1.35);
  }

  setGardenPosition(position: number) {
    const next = Math.round(position);
    if (next === this.position) return;
    this.position = next;
    if (this.active && this.view === 'garden') this.landscape?.transition(this.mix(), 0.65);
  }

  private prepare(ctx: AudioContext) {
    const landscape = buildLandscape(ctx);
    this.landscape = landscape;
    const worker = new Worker(new URL('./lagoon.worker.ts', import.meta.url), { type: 'module' });
    this.worker = worker;
    worker.onerror = () => this.unavailable(ctx);
    worker.onmessage = ({ data }: MessageEvent<LagoonMessage>) => {
      if (this.ctx !== ctx) return;
      try {
        landscape.addLayer(data, this.mix());
      } catch {
        this.unavailable(ctx);
      }
    };
  }

  private unavailable(ctx?: AudioContext) {
    if (this.ctx !== ctx) return;
    this.worker?.terminate();
    this.worker = undefined;
    this.landscape = undefined;
    this.ctx = undefined;
    void ctx?.close().catch(() => {});
    this.active = false;
    this.listeners.forEach(listener => listener());
  }

  toggle = () => {
    window.clearTimeout(this.suspendTimer);
    this.active = !this.active;
    try {
      if (this.active) {
        if (!this.ctx) {
          const AudioCtx = window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          this.ctx = new AudioCtx();
          this.prepare(this.ctx);
        } else {
          // Navigation while muted should be reflected before the fade-in.
          this.landscape?.transition(this.mix(), 0.04);
        }
        const ctx = this.ctx;
        void ctx.resume().catch(() => this.unavailable(ctx));
      } else {
        // Let the gain decay before freezing the graph. A quick unmute cancels
        // the suspension and continues from the current level and wave phase.
        this.suspendTimer = window.setTimeout(() => {
          if (!this.active) void this.ctx?.suspend().catch(() => {});
        }, 400);
      }
      this.landscape?.fade(this.active);
      this.listeners.forEach(listener => listener());
    } catch {
      this.unavailable(this.ctx);
    }
  };
}

export const ambientAudio = new AmbientSoundscapeController();
