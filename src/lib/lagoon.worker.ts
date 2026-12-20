// Generate the landscape once, off the UI thread, only after the listener opts in.
// At 24 kHz the eight stereo buffers occupy about 23 MB altogether.
const rate = 24_000;
const turn = 2 * Math.PI;
const random = Math.random;

function stereo(seconds: number) {
  const length = Math.round(rate * seconds);
  return [new Float32Array(length), new Float32Array(length)] as const;
}

type Stereo = ReturnType<typeof stereo>;

function normalise(channels: Stereo, rms: number) {
  let power = 0;
  for (const samples of channels) {
    for (let i = 0; i < samples.length; i++) power += samples[i] ** 2;
  }
  const scale = rms / Math.sqrt(power / (channels[0].length * 2));
  for (const samples of channels) {
    for (let i = 0; i < samples.length; i++) samples[i] *= scale;
  }
  return channels;
}

// Filter independent noise on each side. Blend the extra half-second with the
// beginning at equal power, so the wrap continues at full level without a click.
function texture(seconds: number, low: number, high: number) {
  const channels = stereo(seconds);
  const overlap = rate / 2;
  const fast = 1 - Math.exp(-turn * high / rate);
  const slow = 1 - Math.exp(-turn * low / rate);
  for (const samples of channels) {
    let first = 0, second = 0, bass = 0;
    for (let i = -2000; i < samples.length + overlap; i++) {
      first += fast * (random() * 2 - 1 - first);
      second += fast * (first - second);
      bass += slow * (second - bass);
      if (i < 0) continue;
      if (i < samples.length) {
        samples[i] = second - bass;
      } else {
        const j = i - samples.length;
        const angle = j * Math.PI / (2 * overlap);
        samples[j] = samples[j] * Math.sin(angle) + (second - bass) * Math.cos(angle);
      }
    }
  }
  // Keep the low wash closer to the centre than the finer details.
  const [left, right] = channels;
  const centre = high < 500 ? 0.31 : 0.12;
  for (let i = 0; i < left.length; i++) {
    const original = left[i];
    left[i] += centre * right[i];
    right[i] += centre * original;
  }
  return channels;
}

// Each wave has a soft rush followed by a scatter of short, rising bubble
// resonances. Wrap individual tails around the buffer.
function shallows(seconds: number, pitch: number) {
  const channels = stereo(seconds);
  const [left, right] = channels;
  const n = left.length;
  for (let t = random() * 1.5; t < seconds; t += 0.9 + random() * 3.4) {
    const strength = 0.35 + random() * 0.7;
    const side = 0.15 + random() * 0.7;
    const onset = Math.floor(t * rate);
    const length = rate * (0.45 + random() * 1.5);
    let fast = 0, slow = 0;
    for (let j = 0; j < length; j++) {
      const u = j / length;
      const envelope = Math.min(1, u * 9) * (1 - u) ** 2;
      fast += 0.35 * (random() * 2 - 1 - fast);
      slow += 0.085 * (fast - slow);
      const sample = 0.11 * (fast - slow) * envelope * strength;
      left[(onset + j) % n] += sample * (1 - side);
      right[(onset + j + 5) % n] += sample * side;
    }
    for (let k = 0; k < 360 * strength; k++) {
      const start = onset + Math.floor((random() ** 2 + 0.16 * random()) * length * 0.87);
      const frequency = pitch * (185 + 1600 * random() ** 2.15);
      const decay = rate * (0.003 + random() * 0.008) * Math.sqrt(700 / frequency);
      const amplitude = (0.012 + 0.115 * random() ** 3) * strength;
      const pan = side + 0.26 * (random() - 0.5);
      let phase = 0;
      for (let j = 0; j < 6 * decay; j++) {
        const u = j / decay;
        phase += turn * frequency / rate * (1 + 0.045 * u);
        const sample = amplitude * Math.sin(phase) * Math.exp(-u) * Math.min(1, u * 6);
        left[(start + j) % n] += sample * (1 - pan);
        right[(start + j + 3) % n] += sample * pan;
      }
    }
  }
  return channels;
}

// Soft rain on foliage, with individual taps above a diffuse background.
function rain() {
  const channels = texture(16.81, 1050, 3800);
  for (const samples of channels) {
    for (let i = 0; i < samples.length; i += 1 + Math.floor(random() * 700)) {
      const frequency = 700 + random() * 2900;
      const amplitude = random() ** 3 * 0.8;
      for (let j = 0; j < 480; j++) {
        samples[(i + j) % samples.length] += amplitude * Math.sin(turn * frequency * j / rate)
          * Math.min(1, j / 12) * Math.exp(-j / 75);
      }
    }
  }
  return channels;
}

export type Layer = 'deep' | 'surf' | 'near' | 'far' | 'canopy' | 'leaves' | 'wind' | 'rain';
export interface LagoonMessage {
  name: Layer;
  channels: Stereo;
  rate: number;
  depth: number;
  periods: number[];
}

// Send each layer as it finishes so the wash starts before the more expensive
// bubbles and rain. Each layer has its own swell periods, in seconds.
function send(name: Layer, audio: Stereo, rms: number, depth: number, periods: number[]) {
  const channels = normalise(audio, rms);
  const message: LagoonMessage = { name, channels, rate, depth, periods };
  self.postMessage(message, { transfer: channels.map(samples => samples.buffer) });
}

send('deep', texture(10.73, 68, 265), 0.066, 0.38, [8.2, 13.7, 33.1]);
send('wind', texture(13.67, 125, 420), 0.052, 0.47, [7.7, 16.7, 28.2]);
send('surf', texture(13.07, 290, 1180), 0.020, 0.69, [6.6, 9.5, 23.3]);
send('canopy', texture(14.37, 380, 1720), 0.026, 0.78, [6.7, 12.3, 21.9]);
send('leaves', texture(11.51, 2100, 4150), 0.012, 0.93, [1.46, 2.27, 4.8, 9.44]);
send('near', shallows(23.47, 1), 0.021, 0.40, [12.1, 16.9]);
send('far', shallows(19.19, 0.76), 0.014, 0.45, [8.8, 17.3]);
send('rain', rain(), 0.019, 0.46, [10.7, 26.3]);
self.close();
