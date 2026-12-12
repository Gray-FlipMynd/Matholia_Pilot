export type SfxKind = 'hoe' | 'seed' | 'water' | 'harvest' | 'pet' | 'point' | 'win' | 'mail';

let audioCtx: AudioContext | null = null;
let soundEnabled = true;
let musicTimer: number | null = null;
let musicStep = 0;

function ensureCtx(): AudioContext | null {
  try {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!audioCtx) audioCtx = new Ctor();
    if (audioCtx.state === 'suspended') void audioCtx.resume();
    return audioCtx;
  } catch {
    return null;
  }
}

export function setSoundEnabled(on: boolean): void {
  soundEnabled = on;
  if (!on) stopGardenMusic();
}

export function playSfx(type: SfxKind): void {
  if (!soundEnabled) return;
  const ctx = ensureCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const tone = (freq: number, dur: number, wave: OscillatorType, vol: number, delay = 0) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = wave;
      o.frequency.setValueAtTime(freq, now + delay);
      g.gain.setValueAtTime(0.0001, now + delay);
      g.gain.exponentialRampToValueAtTime(vol, now + delay + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(now + delay);
      o.stop(now + delay + dur + 0.02);
    };
    if (type === 'hoe') { tone(190, 0.08, 'triangle', 0.11); tone(140, 0.09, 'triangle', 0.09, 0.05); }
    else if (type === 'seed') { tone(440, 0.07, 'sine', 0.09); tone(587, 0.09, 'sine', 0.09, 0.06); }
    else if (type === 'water') { tone(520, 0.07, 'sine', 0.07); tone(660, 0.07, 'sine', 0.07, 0.05); tone(780, 0.09, 'sine', 0.06, 0.1); }
    else if (type === 'harvest') { tone(523, 0.09, 'triangle', 0.11); tone(659, 0.09, 'triangle', 0.11, 0.07); tone(784, 0.16, 'triangle', 0.12, 0.14); }
    else if (type === 'pet') { tone(660, 0.08, 'sine', 0.08); tone(880, 0.14, 'sine', 0.09, 0.08); }
    else if (type === 'point') { tone(523, 0.09, 'sine', 0.09); tone(659, 0.12, 'sine', 0.1, 0.07); }
    else if (type === 'mail') { tone(587, 0.09, 'sine', 0.08); tone(880, 0.16, 'sine', 0.09, 0.08); }
    else if (type === 'win') { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.14, 'triangle', 0.1, i * 0.07)); }
  } catch {
    // Ignore autoplay errors
  }
}

// Gentle Stardew-inspired pentatonic music-box melody (optional & toggleable)
const COZY_NOTES = [
  523.25, 659.25, 783.99, 659.25,
  587.33, 659.25, 440.00, 0,
  392.00, 523.25, 659.25, 587.33,
  523.25, 0, 440.00, 392.00
];

export function startGardenMusic(): void {
  if (!soundEnabled || musicTimer !== null) return;
  const playTick = () => {
    if (!soundEnabled) { stopGardenMusic(); return; }
    const freq = COZY_NOTES[musicStep % COZY_NOTES.length];
    musicStep++;
    if (!freq) return;
    const ctx = ensureCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.028, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(now);
      o.stop(now + 0.68);
    } catch {
      // Ignore autoplay errors
    }
  };
  playTick();
  musicTimer = window.setInterval(playTick, 720);
}

export function stopGardenMusic(): void {
  if (musicTimer !== null) {
    window.clearInterval(musicTimer);
    musicTimer = null;
  }
}
