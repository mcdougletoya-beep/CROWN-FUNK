import {
  BassPatternId,
  CustomGrooveConfig,
  DrumPatternId,
  GeneratedBassGroove,
  GuitarPatternId,
  KeysPatternId,
  Lane,
  MusicComposition,
} from '../types/game';
import { scheduleBassGrooveStep } from './bassGrooveGenerator';

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Reusable 0.5s white-noise buffer per context
const noiseBufferCache = new WeakMap<BaseAudioContext, AudioBuffer>();

function getNoiseBuffer(ctx: BaseAudioContext): AudioBuffer {
  const existing = noiseBufferCache.get(ctx);
  if (existing) return existing;
  const length = Math.floor(ctx.sampleRate * 0.5);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBufferCache.set(ctx, buffer);
  return buffer;
}

// --- Core Drum Voices ---
export function triggerKick(
  ctx: BaseAudioContext,
  dest: AudioNode,
  time: number,
  gainAmount = 0.85
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(145, time);
  osc.frequency.exponentialRampToValueAtTime(46, time + 0.085);
  osc.frequency.exponentialRampToValueAtTime(36, time + 0.22);

  gain.gain.setValueAtTime(0.001, time);
  gain.gain.linearRampToValueAtTime(gainAmount, time + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.26);

  osc.connect(gain);
  gain.connect(dest);
  osc.start(time);
  osc.stop(time + 0.28);
}

export function triggerSnare(
  ctx: BaseAudioContext,
  dest: AudioNode,
  time: number,
  gainAmount = 0.55
) {
  // Noise snap
  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);
  const hp = ctx.createBiquadFilter();
  hp.type = 'bandpass';
  hp.frequency.setValueAtTime(2200, time);
  hp.Q.setValueAtTime(0.9, time);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.001, time);
  noiseGain.gain.linearRampToValueAtTime(gainAmount, time + 0.004);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.16);

  noise.connect(hp);
  hp.connect(noiseGain);
  noiseGain.connect(dest);
  noise.start(time);
  noise.stop(time + 0.18);

  // Drum body
  const osc = ctx.createOscillator();
  const bodyGain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(195, time);
  osc.frequency.exponentialRampToValueAtTime(110, time + 0.09);

  bodyGain.gain.setValueAtTime(gainAmount * 0.65, time);
  bodyGain.gain.exponentialRampToValueAtTime(0.001, time + 0.11);

  osc.connect(bodyGain);
  bodyGain.connect(dest);
  osc.start(time);
  osc.stop(time + 0.12);
}

export function triggerHiHat(
  ctx: BaseAudioContext,
  dest: AudioNode,
  time: number,
  open = false,
  gainAmount = 0.22
) {
  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(7200, time);

  const gain = ctx.createGain();
  const dur = open ? 0.22 : 0.045;
  gain.gain.setValueAtTime(0.001, time);
  gain.gain.linearRampToValueAtTime(gainAmount, time + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

  noise.connect(hp);
  hp.connect(gain);
  gain.connect(dest);
  noise.start(time);
  noise.stop(time + dur + 0.02);
}

// --- Funk Bassline Voice ---
export function triggerFunkBass(
  ctx: BaseAudioContext,
  dest: AudioNode,
  time: number,
  midi: number,
  dur: number,
  style: 'slap' | 'sub' | 'synth',
  gainAmount = 0.45
) {
  const freq = midiToFreq(midi);
  const osc = ctx.createOscillator();
  const sub = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = style === 'sub' ? 'triangle' : 'sawtooth';
  osc.frequency.setValueAtTime(freq, time);
  sub.type = 'sine';
  sub.frequency.setValueAtTime(freq, time);

  filter.type = 'lowpass';
  filter.Q.setValueAtTime(style === 'slap' ? 5.5 : style === 'synth' ? 7 : 2.5, time);
  const peakCutoff = style === 'slap' ? 1900 : style === 'synth' ? 1400 : 620;
  filter.frequency.setValueAtTime(peakCutoff, time);
  filter.frequency.exponentialRampToValueAtTime(210, time + Math.min(dur, 0.22));

  gain.gain.setValueAtTime(0.001, time);
  gain.gain.linearRampToValueAtTime(gainAmount, time + 0.008);
  gain.gain.setValueAtTime(gainAmount * 0.78, time + Math.max(0.02, dur - 0.04));
  gain.gain.exponentialRampToValueAtTime(0.001, time + dur + 0.03);

  osc.connect(filter);
  sub.connect(filter);
  filter.connect(gain);
  gain.connect(dest);

  osc.start(time);
  sub.start(time);
  osc.stop(time + dur + 0.04);
  sub.stop(time + dur + 0.04);
}

// --- Distorted Phonk 808 Sub Bass ---
const distortionCurveCache = new WeakMap<BaseAudioContext, Float32Array<ArrayBuffer>>();

function getDistortionCurve(ctx: BaseAudioContext): Float32Array<ArrayBuffer> {
  const existing = distortionCurveCache.get(ctx);
  if (existing) return existing;
  const n = 512;
  const curve = new Float32Array(new ArrayBuffer(n * 4));
  const k = 14;
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = ((3 + k) * x * 20 * (Math.PI / 180)) / (Math.PI + k * Math.abs(x));
  }
  distortionCurveCache.set(ctx, curve);
  return curve;
}

export function triggerDistorted808(
  ctx: BaseAudioContext,
  dest: AudioNode,
  time: number,
  midi: number,
  dur: number,
  glideToMidi: number | null,
  gainAmount = 0.65
) {
  const freq = midiToFreq(midi);
  const osc = ctx.createOscillator();
  const shaper = ctx.createWaveShaper();
  const lp = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq * 1.9, time);
  osc.frequency.exponentialRampToValueAtTime(freq, time + 0.04);
  if (glideToMidi !== null) {
    osc.frequency.exponentialRampToValueAtTime(
      midiToFreq(glideToMidi),
      time + Math.min(dur, 0.22)
    );
  }

  shaper.curve = getDistortionCurve(ctx);
  shaper.oversample = '2x';

  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(680, time);
  lp.frequency.exponentialRampToValueAtTime(220, time + Math.max(0.15, dur));

  gain.gain.setValueAtTime(0.001, time);
  gain.gain.linearRampToValueAtTime(gainAmount, time + 0.007);
  gain.gain.setValueAtTime(gainAmount * 0.85, time + Math.max(0.03, dur * 0.72));
  gain.gain.exponentialRampToValueAtTime(0.001, time + dur + 0.06);

  osc.connect(shaper);
  shaper.connect(lp);
  lp.connect(gain);
  gain.connect(dest);

  osc.start(time);
  osc.stop(time + dur + 0.07);
}

// --- Classic TR-808 Pitched Cowbell (Signature Phonk Lead) ---
export function trigger808Cowbell(
  ctx: BaseAudioContext,
  dest: AudioNode,
  time: number,
  midi: number,
  dur: number,
  gainAmount = 0.34
) {
  const baseFreq = midiToFreq(midi);
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const bp = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc1.type = 'square';
  osc2.type = 'square';
  // Classic 808 cowbell metallic ratio (~1.483)
  osc1.frequency.setValueAtTime(baseFreq, time);
  osc2.frequency.setValueAtTime(baseFreq * 1.483, time);

  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(baseFreq * 1.28, time);
  bp.Q.setValueAtTime(3.2, time);

  const actualDur = Math.max(0.12, Math.min(dur, 0.34));
  gain.gain.setValueAtTime(0.001, time);
  gain.gain.linearRampToValueAtTime(gainAmount, time + 0.004);
  gain.gain.exponentialRampToValueAtTime(gainAmount * 0.25, time + 0.055);
  gain.gain.exponentialRampToValueAtTime(0.001, time + actualDur);

  osc1.connect(bp);
  osc2.connect(bp);
  bp.connect(gain);
  gain.connect(dest);

  osc1.start(time);
  osc2.start(time);
  osc1.stop(time + actualDur + 0.02);
  osc2.stop(time + actualDur + 0.02);
}

// --- Wah-Wah Funk Guitar Voice ---
export function triggerWahGuitar(
  ctx: BaseAudioContext,
  dest: AudioNode,
  time: number,
  chordMidis: number[],
  dur: number,
  muted: boolean,
  wahSweep: 'up' | 'down' | 'bounce',
  gainAmount = 0.24
) {
  const wahFilter = ctx.createBiquadFilter();
  wahFilter.type = 'bandpass';
  wahFilter.Q.setValueAtTime(muted ? 3.2 : 4.8, time);

  if (wahSweep === 'up') {
    wahFilter.frequency.setValueAtTime(420, time);
    wahFilter.frequency.exponentialRampToValueAtTime(2200, time + Math.min(dur, 0.16));
  } else if (wahSweep === 'down') {
    wahFilter.frequency.setValueAtTime(2400, time);
    wahFilter.frequency.exponentialRampToValueAtTime(460, time + Math.min(dur, 0.18));
  } else {
    wahFilter.frequency.setValueAtTime(520, time);
    wahFilter.frequency.exponentialRampToValueAtTime(2100, time + dur * 0.45);
    wahFilter.frequency.exponentialRampToValueAtTime(550, time + dur);
  }

  const masterGain = ctx.createGain();
  const actualDur = muted ? 0.055 : dur;
  masterGain.gain.setValueAtTime(0.001, time);
  masterGain.gain.linearRampToValueAtTime(
    muted ? gainAmount * 0.65 : gainAmount,
    time + 0.005
  );
  masterGain.gain.exponentialRampToValueAtTime(0.001, time + actualDur + 0.02);

  wahFilter.connect(masterGain);
  masterGain.connect(dest);

  const perVoice = 1 / Math.max(1, chordMidis.length);
  chordMidis.forEach((m) => {
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(midiToFreq(m), time);
    const vGain = ctx.createGain();
    vGain.gain.setValueAtTime(perVoice, time);
    osc.connect(vGain);
    vGain.connect(wahFilter);
    osc.start(time);
    osc.stop(time + actualDur + 0.03);
  });
}

// --- Brass & Keys Voice ---
export function triggerKeysOrBrass(
  ctx: BaseAudioContext,
  dest: AudioNode,
  time: number,
  midis: number[],
  dur: number,
  timbre: 'clav' | 'horns' | 'rhodes' | 'lead' | 'bells' | 'phonkpad',
  gainAmount = 0.24
) {
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';

  if (timbre === 'clav') {
    filter.frequency.setValueAtTime(3400, time);
    filter.frequency.exponentialRampToValueAtTime(850, time + Math.min(dur, 0.14));
    filter.Q.setValueAtTime(3.2, time);
  } else if (timbre === 'horns') {
    filter.frequency.setValueAtTime(850, time);
    filter.frequency.linearRampToValueAtTime(2800, time + 0.045);
    filter.frequency.exponentialRampToValueAtTime(1400, time + dur);
    filter.Q.setValueAtTime(1.5, time);
  } else if (timbre === 'rhodes') {
    filter.frequency.setValueAtTime(1800, time);
    filter.frequency.exponentialRampToValueAtTime(650, time + dur);
    filter.Q.setValueAtTime(0.8, time);
  } else if (timbre === 'bells') {
    filter.frequency.setValueAtTime(4200, time);
    filter.frequency.exponentialRampToValueAtTime(1100, time + dur);
    filter.Q.setValueAtTime(2.5, time);
  } else if (timbre === 'phonkpad') {
    filter.frequency.setValueAtTime(950, time);
    filter.frequency.linearRampToValueAtTime(1500, time + dur * 0.5);
    filter.frequency.exponentialRampToValueAtTime(520, time + dur);
    filter.Q.setValueAtTime(1.8, time);
  } else {
    filter.frequency.setValueAtTime(2600, time);
    filter.Q.setValueAtTime(4.0, time);
  }

  const outGain = ctx.createGain();
  const attack = timbre === 'horns' ? 0.025 : timbre === 'phonkpad' ? 0.06 : 0.007;
  outGain.gain.setValueAtTime(0.001, time);
  outGain.gain.linearRampToValueAtTime(gainAmount, time + attack);
  outGain.gain.setValueAtTime(gainAmount * 0.78, time + Math.max(0.02, dur - 0.03));
  outGain.gain.exponentialRampToValueAtTime(0.001, time + dur + 0.05);

  filter.connect(outGain);
  outGain.connect(dest);

  const perVoice = 1 / Math.max(1, midis.length);
  midis.forEach((m) => {
    const osc = ctx.createOscillator();
    osc.type =
      timbre === 'clav'
        ? 'square'
        : timbre === 'rhodes' || timbre === 'bells'
          ? 'triangle'
          : timbre === 'horns' || timbre === 'phonkpad'
            ? 'sawtooth'
            : 'square';
    osc.frequency.setValueAtTime(midiToFreq(m), time);
    const vg = ctx.createGain();
    vg.gain.setValueAtTime(perVoice, time);
    osc.connect(vg);
    vg.connect(filter);
    osc.start(time);
    osc.stop(time + dur + 0.06);
  });
}

// --- Rhythm Battle Vocal Synth (Player & Opponent) ---
export function triggerCharacterVocal(
  ctx: BaseAudioContext,
  dest: AudioNode,
  time: number,
  midi: number,
  dur: number,
  side: 'player' | 'opponent',
  lane: Lane
) {
  const freq = midiToFreq(midi);
  const osc = ctx.createOscillator();
  const mod = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  // Player (Blue Crown) has bright chiptune/square-saw vocal; Opponent has warm brass/synth reed
  osc.type = side === 'player' ? 'triangle' : 'sawtooth';
  mod.type = side === 'player' ? 'square' : 'triangle';
  osc.frequency.setValueAtTime(freq, time);
  mod.frequency.setValueAtTime(freq * (side === 'player' ? 2 : 1.005), time);

  // Subtle vowel formant per directional lane
  const formants = [920, 680, 1550, 1180];
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(formants[lane], time);
  filter.Q.setValueAtTime(side === 'player' ? 2.4 : 3.2, time);

  const actualDur = Math.max(0.11, dur);
  gain.gain.setValueAtTime(0.001, time);
  gain.gain.linearRampToValueAtTime(side === 'player' ? 0.24 : 0.2, time + 0.014);
  gain.gain.setValueAtTime(side === 'player' ? 0.19 : 0.16, time + Math.max(0.02, actualDur - 0.04));
  gain.gain.exponentialRampToValueAtTime(0.001, time + actualDur + 0.04);

  const modGain = ctx.createGain();
  modGain.gain.setValueAtTime(0.32, time);

  osc.connect(filter);
  mod.connect(modGain);
  modGain.connect(filter);
  filter.connect(gain);
  gain.connect(dest);

  osc.start(time);
  mod.start(time);
  osc.stop(time + actualDur + 0.05);
  mod.stop(time + actualDur + 0.05);
}

export function triggerMissSound(ctx: AudioContext, dest: AudioNode, time: number) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(140, time);
  osc.frequency.linearRampToValueAtTime(88, time + 0.14);
  gain.gain.setValueAtTime(0.16, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.16);
  osc.connect(gain);
  gain.connect(dest);
  osc.start(time);
  osc.stop(time + 0.17);
}

export function triggerCountdownBeep(
  ctx: AudioContext,
  dest: AudioNode,
  time: number,
  isGo: boolean
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(isGo ? 880 : 523.25, time);
  gain.gain.setValueAtTime(0.001, time);
  gain.gain.linearRampToValueAtTime(0.22, time + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, time + (isGo ? 0.28 : 0.15));
  osc.connect(gain);
  gain.connect(dest);
  osc.start(time);
  osc.stop(time + (isGo ? 0.3 : 0.17));
}

// ============================================================================
// Multi-Stem Pattern Scheduler (16 steps per bar, reusable for Live & Offline WAV)
// ============================================================================

const DRUM_PATTERNS: Record<
  DrumPatternId,
  { kick: number[]; snare: number[]; hat: number[]; openHat: number[]; hatRoll?: number[] }
> = {
  none: { kick: [], snare: [], hat: [], openHat: [] },
  pocket: {
    kick: [0, 3, 6, 10, 14],
    snare: [4, 12],
    hat: [0, 2, 4, 6, 8, 10, 12, 14],
    openHat: [7, 15],
  },
  disco: {
    kick: [0, 4, 8, 12],
    snare: [4, 12],
    hat: [0, 2, 4, 6, 8, 10, 12, 14],
    openHat: [2, 6, 10, 14],
  },
  breakbeat: {
    kick: [0, 2, 10, 11],
    snare: [4, 7, 9, 12, 15],
    hat: [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 13, 14],
    openHat: [7, 15],
  },
  halftime: {
    kick: [0, 3, 11],
    snare: [8],
    hat: [0, 2, 4, 6, 8, 10, 12, 14, 15],
    openHat: [6, 14],
  },
  phonk: {
    kick: [0, 3, 6, 10, 14],
    snare: [8],
    hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    openHat: [6, 14],
    hatRoll: [7, 15],
  },
  drift: {
    kick: [0, 3, 8, 11],
    snare: [4, 12],
    hat: [0, 1, 2, 4, 5, 6, 8, 9, 10, 12, 13, 14],
    openHat: [3, 11],
    hatRoll: [7, 15],
  },
};

// Semitone offsets from track rootMidi - 12 (bass register)
const BASS_PATTERNS: Record<
  BassPatternId,
  Array<{
    step: number;
    offset: number;
    durSteps: number;
    style: 'slap' | 'sub' | 'synth' | '808';
    glideOffset?: number;
  }>
> = {
  none: [],
  slap: [
    { step: 0, offset: 0, durSteps: 1.5, style: 'slap' },
    { step: 2, offset: 12, durSteps: 1, style: 'slap' },
    { step: 3, offset: 0, durSteps: 1.5, style: 'slap' },
    { step: 6, offset: 10, durSteps: 1.5, style: 'slap' },
    { step: 8, offset: 12, durSteps: 1, style: 'slap' },
    { step: 10, offset: 3, durSteps: 1.5, style: 'slap' },
    { step: 12, offset: 5, durSteps: 1.5, style: 'slap' },
    { step: 14, offset: 7, durSteps: 1.5, style: 'slap' },
  ],
  rubber: [
    { step: 0, offset: 0, durSteps: 2.5, style: 'sub' },
    { step: 3, offset: 0, durSteps: 1.2, style: 'sub' },
    { step: 6, offset: 3, durSteps: 1.8, style: 'sub' },
    { step: 10, offset: 5, durSteps: 2, style: 'sub' },
    { step: 13, offset: 7, durSteps: 1.5, style: 'sub' },
    { step: 15, offset: 10, durSteps: 1, style: 'sub' },
  ],
  bootsy: [
    { step: 0, offset: 0, durSteps: 2, style: 'slap' },
    { step: 4, offset: 12, durSteps: 1, style: 'slap' },
    { step: 7, offset: 10, durSteps: 1.5, style: 'slap' },
    { step: 10, offset: 7, durSteps: 1.5, style: 'slap' },
    { step: 12, offset: 5, durSteps: 1.5, style: 'slap' },
    { step: 14, offset: 3, durSteps: 1.5, style: 'slap' },
  ],
  moog: [
    { step: 0, offset: 0, durSteps: 1.5, style: 'synth' },
    { step: 2, offset: 0, durSteps: 1, style: 'synth' },
    { step: 4, offset: 7, durSteps: 1.5, style: 'synth' },
    { step: 6, offset: 10, durSteps: 1.5, style: 'synth' },
    { step: 8, offset: 12, durSteps: 1.5, style: 'synth' },
    { step: 10, offset: 10, durSteps: 1.2, style: 'synth' },
    { step: 12, offset: 7, durSteps: 1.5, style: 'synth' },
    { step: 14, offset: 5, durSteps: 1.5, style: 'synth' },
  ],
  sub808: [
    { step: 0, offset: 0, durSteps: 3, style: '808' },
    { step: 3, offset: 0, durSteps: 2.5, style: '808' },
    { step: 6, offset: 1, durSteps: 2.5, style: '808' },
    { step: 10, offset: 0, durSteps: 3.2, style: '808' },
    { step: 14, offset: 5, durSteps: 1.8, style: '808' },
  ],
  glide808: [
    { step: 0, offset: 0, durSteps: 3, style: '808' },
    { step: 4, offset: 12, durSteps: 2.5, style: '808', glideOffset: 0 },
    { step: 8, offset: 3, durSteps: 2.5, style: '808' },
    { step: 11, offset: 7, durSteps: 2.5, style: '808', glideOffset: 1 },
    { step: 14, offset: 0, durSteps: 2, style: '808' },
  ],
  generated: [],
};

// Minor-7 / 9 funk chord voicings & Phonk cowbell riffs relative to rootMidi + 12
const GUITAR_PATTERNS: Record<
  GuitarPatternId,
  Array<{
    step: number;
    muted: boolean;
    sweep: 'up' | 'down' | 'bounce';
    durSteps: number;
    chord: number[];
    cowbellMidi?: number;
  }>
> = {
  none: [],
  chicka: [
    { step: 0, muted: true, sweep: 'up', durSteps: 0.7, chord: [12, 15, 19, 22] },
    { step: 1, muted: true, sweep: 'down', durSteps: 0.7, chord: [12, 15, 19, 22] },
    { step: 2, muted: false, sweep: 'up', durSteps: 1.5, chord: [12, 15, 19, 22, 26] },
    { step: 4, muted: true, sweep: 'down', durSteps: 0.7, chord: [12, 15, 19, 22] },
    { step: 6, muted: false, sweep: 'bounce', durSteps: 1.8, chord: [10, 14, 17, 22] },
    { step: 8, muted: true, sweep: 'up', durSteps: 0.7, chord: [12, 15, 19, 22] },
    { step: 10, muted: false, sweep: 'up', durSteps: 1.6, chord: [12, 15, 19, 22] },
    { step: 12, muted: true, sweep: 'down', durSteps: 0.7, chord: [12, 15, 19, 22] },
    { step: 14, muted: false, sweep: 'down', durSteps: 1.5, chord: [15, 19, 22, 26] },
  ],
  chop: [
    { step: 2, muted: false, sweep: 'up', durSteps: 1.3, chord: [12, 15, 19, 22] },
    { step: 6, muted: false, sweep: 'down', durSteps: 1.3, chord: [12, 15, 19, 22] },
    { step: 10, muted: false, sweep: 'up', durSteps: 1.3, chord: [10, 14, 17, 21] },
    { step: 14, muted: false, sweep: 'bounce', durSteps: 1.6, chord: [12, 15, 19, 22] },
  ],
  skank: [
    { step: 2, muted: false, sweep: 'up', durSteps: 1.1, chord: [15, 19, 22] },
    { step: 3, muted: true, sweep: 'down', durSteps: 0.6, chord: [15, 19, 22] },
    { step: 6, muted: false, sweep: 'up', durSteps: 1.1, chord: [15, 19, 22] },
    { step: 10, muted: false, sweep: 'down', durSteps: 1.1, chord: [17, 20, 24] },
    { step: 14, muted: false, sweep: 'bounce', durSteps: 1.3, chord: [15, 19, 22] },
  ],
  lick: [
    { step: 0, muted: false, sweep: 'up', durSteps: 1.5, chord: [12, 19] },
    { step: 3, muted: false, sweep: 'down', durSteps: 1.4, chord: [15, 22] },
    { step: 7, muted: false, sweep: 'up', durSteps: 1.8, chord: [17, 24] },
    { step: 10, muted: true, sweep: 'down', durSteps: 0.7, chord: [15, 22] },
    { step: 12, muted: false, sweep: 'bounce', durSteps: 2.2, chord: [19, 26] },
  ],
  cowbell: [
    { step: 0, muted: false, sweep: 'up', durSteps: 1.4, chord: [], cowbellMidi: 12 },
    { step: 3, muted: false, sweep: 'up', durSteps: 1.2, chord: [], cowbellMidi: 15 },
    { step: 6, muted: false, sweep: 'up', durSteps: 1.4, chord: [], cowbellMidi: 19 },
    { step: 8, muted: false, sweep: 'up', durSteps: 1.2, chord: [], cowbellMidi: 20 },
    { step: 10, muted: false, sweep: 'up', durSteps: 1.2, chord: [], cowbellMidi: 19 },
    { step: 12, muted: false, sweep: 'up', durSteps: 1.2, chord: [], cowbellMidi: 15 },
    { step: 14, muted: false, sweep: 'up', durSteps: 1.2, chord: [], cowbellMidi: 13 },
  ],
  darkriff: [
    { step: 0, muted: false, sweep: 'up', durSteps: 1.1, chord: [], cowbellMidi: 12 },
    { step: 2, muted: false, sweep: 'up', durSteps: 1.1, chord: [], cowbellMidi: 12 },
    { step: 4, muted: false, sweep: 'up', durSteps: 1.1, chord: [], cowbellMidi: 19 },
    { step: 6, muted: false, sweep: 'up', durSteps: 1.1, chord: [], cowbellMidi: 18 },
    { step: 9, muted: false, sweep: 'up', durSteps: 1.1, chord: [], cowbellMidi: 15 },
    { step: 11, muted: false, sweep: 'up', durSteps: 1.1, chord: [], cowbellMidi: 13 },
    { step: 14, muted: false, sweep: 'up', durSteps: 1.2, chord: [], cowbellMidi: 15 },
  ],
};

const KEYS_PATTERNS: Record<
  KeysPatternId,
  Array<{
    step: number;
    durSteps: number;
    timbre: 'clav' | 'horns' | 'rhodes' | 'lead' | 'bells' | 'phonkpad';
    notes: number[];
  }>
> = {
  none: [],
  clav: [
    { step: 0, durSteps: 1, timbre: 'clav', notes: [12] },
    { step: 2, durSteps: 1, timbre: 'clav', notes: [15] },
    { step: 4, durSteps: 1, timbre: 'clav', notes: [17] },
    { step: 5, durSteps: 1, timbre: 'clav', notes: [19] },
    { step: 7, durSteps: 1.5, timbre: 'clav', notes: [22] },
    { step: 10, durSteps: 1, timbre: 'clav', notes: [19] },
    { step: 12, durSteps: 1.2, timbre: 'clav', notes: [17] },
    { step: 14, durSteps: 1.5, timbre: 'clav', notes: [15, 19] },
  ],
  horns: [
    { step: 0, durSteps: 1.8, timbre: 'horns', notes: [12, 15, 19, 22] },
    { step: 6, durSteps: 1.3, timbre: 'horns', notes: [14, 17, 21, 24] },
    { step: 7, durSteps: 2.2, timbre: 'horns', notes: [15, 19, 22, 26] },
    { step: 14, durSteps: 1.4, timbre: 'horns', notes: [17, 20, 24] },
  ],
  rhodes: [
    { step: 0, durSteps: 5.5, timbre: 'rhodes', notes: [12, 15, 19, 22] },
    { step: 6, durSteps: 4.5, timbre: 'rhodes', notes: [10, 14, 17, 22] },
    { step: 11, durSteps: 4.5, timbre: 'rhodes', notes: [15, 19, 22, 26] },
  ],
  lead: [
    { step: 0, durSteps: 1.5, timbre: 'lead', notes: [24] },
    { step: 3, durSteps: 1.5, timbre: 'lead', notes: [27] },
    { step: 6, durSteps: 1.5, timbre: 'lead', notes: [29] },
    { step: 8, durSteps: 1.2, timbre: 'lead', notes: [31] },
    { step: 10, durSteps: 2, timbre: 'lead', notes: [34] },
    { step: 13, durSteps: 2, timbre: 'lead', notes: [31] },
  ],
  bells: [
    { step: 0, durSteps: 2.5, timbre: 'bells', notes: [24, 31] },
    { step: 6, durSteps: 2.2, timbre: 'bells', notes: [25, 32] },
    { step: 10, durSteps: 2.5, timbre: 'bells', notes: [27, 34] },
    { step: 14, durSteps: 1.8, timbre: 'bells', notes: [24, 29] },
  ],
  phonkpad: [
    { step: 0, durSteps: 7.5, timbre: 'phonkpad', notes: [12, 15, 19] },
    { step: 8, durSteps: 7.5, timbre: 'phonkpad', notes: [13, 17, 20] },
  ],
};

export function stepTimeWithSwing(
  barStartTime: number,
  step: number,
  stepDur: number,
  swing: number
): number {
  const isOffSixteenth = step % 2 === 1;
  const swingOffset = isOffSixteenth ? stepDur * swing : 0;
  return barStartTime + step * stepDur + swingOffset;
}

export function scheduleGrooveStep(
  ctx: BaseAudioContext,
  dest: AudioNode,
  groove: CustomGrooveConfig,
  step: number,
  stepTime: number
) {
  const stepDur = 60 / groove.bpm / 4;
  const anySolo =
    groove.drums.solo ||
    groove.bass.solo ||
    groove.guitar.solo ||
    groove.keys.solo;

  const isAudible = (ch: { muted: boolean; solo: boolean }) =>
    !ch.muted && (!anySolo || ch.solo);

  // 1. Drums
  if (isAudible(groove.drums) && groove.drums.pattern !== 'none') {
    const dp = DRUM_PATTERNS[groove.drums.pattern];
    const v = groove.drums.volume;
    if (dp.kick.includes(step)) triggerKick(ctx, dest, stepTime, 0.85 * v);
    if (dp.snare.includes(step)) triggerSnare(ctx, dest, stepTime, 0.58 * v);
    if (dp.openHat.includes(step)) {
      triggerHiHat(ctx, dest, stepTime, true, 0.25 * v);
    } else if (dp.hat.includes(step)) {
      triggerHiHat(ctx, dest, stepTime, false, (step % 2 === 0 ? 0.22 : 0.13) * v);
    }
    if (dp.hatRoll?.includes(step)) {
      triggerHiHat(ctx, dest, stepTime + stepDur * 0.33, false, 0.16 * v);
      triggerHiHat(ctx, dest, stepTime + stepDur * 0.66, false, 0.19 * v);
    }
  }

  // 2. Bassline (Funk Slap/Synth, Distorted Phonk 808, or Custom Generated Slap/Pop)
  if (isAudible(groove.bass) && groove.bass.pattern !== 'none') {
    const v = groove.bass.volume;
    if (groove.bass.pattern === 'generated' && groove.generatedBass) {
      scheduleBassGrooveStep(ctx, dest, groove.generatedBass, step, stepTime, 0.62 * v);
    } else {
      const bp = BASS_PATTERNS[groove.bass.pattern];
      for (const ev of bp) {
        if (ev.step === step) {
          if (ev.style === '808') {
            triggerDistorted808(
              ctx,
              dest,
              stepTime,
              groove.rootMidi - 12 + ev.offset,
              ev.durSteps * stepDur,
              ev.glideOffset !== undefined ? groove.rootMidi - 12 + ev.glideOffset : null,
              0.66 * v
            );
          } else {
            triggerFunkBass(
              ctx,
              dest,
              stepTime,
              groove.rootMidi - 12 + ev.offset,
              ev.durSteps * stepDur,
              ev.style,
              0.5 * v
            );
          }
        }
      }
    }
  }

  // 3. Wah-Wah Guitar or Phonk 808 Cowbell Lead
  if (isAudible(groove.guitar) && groove.guitar.pattern !== 'none') {
    const gp = GUITAR_PATTERNS[groove.guitar.pattern];
    const v = groove.guitar.volume;
    for (const ev of gp) {
      if (ev.step === step) {
        if (ev.cowbellMidi !== undefined) {
          trigger808Cowbell(
            ctx,
            dest,
            stepTime,
            groove.rootMidi + ev.cowbellMidi,
            ev.durSteps * stepDur,
            0.35 * v
          );
        } else {
          triggerWahGuitar(
            ctx,
            dest,
            stepTime,
            ev.chord.map((c) => groove.rootMidi + c),
            ev.durSteps * stepDur,
            ev.muted,
            ev.sweep,
            0.26 * v
          );
        }
      }
    }
  }

  // 4. Brass & Keys
  if (isAudible(groove.keys) && groove.keys.pattern !== 'none') {
    const kp = KEYS_PATTERNS[groove.keys.pattern];
    const v = groove.keys.volume;
    for (const ev of kp) {
      if (ev.step === step) {
        triggerKeysOrBrass(
          ctx,
          dest,
          stepTime,
          ev.notes.map((n) => groove.rootMidi + n),
          ev.durSteps * stepDur,
          ev.timbre,
          0.25 * v
        );
      }
    }
  }
}

// ============================================================================
// Offline WAV Export for Custom Funk Grooves
// ============================================================================

function encodeWavFromAudioBuffer(buffer: AudioBuffer): Blob {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const numFrames = buffer.length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataSize = numFrames * blockAlign;
  const arrayBuffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(arrayBuffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // Linear PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true); // 16-bit
  writeString(36, 'data');
  view.setUint32(40, dataSize, true);

  const channels: Float32Array[] = [];
  for (let c = 0; c < numChannels; c++) {
    channels.push(buffer.getChannelData(c));
  }

  let offset = 44;
  for (let i = 0; i < numFrames; i++) {
    for (let c = 0; c < numChannels; c++) {
      const sample = Math.max(-1, Math.min(1, channels[c][i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }

  return new Blob([arrayBuffer], { type: 'audio/wav' });
}

export async function renderGrooveToWav(
  groove: CustomGrooveConfig,
  bars = 4
): Promise<Blob> {
  const sampleRate = 44100;
  const stepDur = 60 / groove.bpm / 4;
  const barDur = stepDur * 16;
  const totalDur = barDur * bars + 0.35; // slight tail
  const totalFrames = Math.ceil(totalDur * sampleRate);

  const offline = new OfflineAudioContext(2, totalFrames, sampleRate);
  const compressor = offline.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-12, 0);
  compressor.ratio.setValueAtTime(4, 0);
  compressor.connect(offline.destination);

  for (let bar = 0; bar < bars; bar++) {
    const barStart = bar * barDur;
    for (let step = 0; step < 16; step++) {
      const t = stepTimeWithSwing(barStart, step, stepDur, groove.swing);
      scheduleGrooveStep(offline, compressor, groove, step, t);
    }
  }

  const rendered = await offline.startRendering();
  return encodeWavFromAudioBuffer(rendered);
}

export async function renderBassGrooveToWav(
  bassGroove: GeneratedBassGroove,
  includePocketDrums = true,
  bars = 4
): Promise<Blob> {
  const sampleRate = 44100;
  const stepDur = 60 / bassGroove.params.bpm / 4;
  const barDur = stepDur * 16;
  const totalDur = barDur * bars + 0.35;
  const totalFrames = Math.ceil(totalDur * sampleRate);

  const offline = new OfflineAudioContext(2, totalFrames, sampleRate);
  const compressor = offline.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-12, 0);
  compressor.ratio.setValueAtTime(4, 0);
  compressor.connect(offline.destination);

  const pocket = DRUM_PATTERNS.pocket;
  for (let bar = 0; bar < bars; bar++) {
    const barStart = bar * barDur;
    for (let step = 0; step < 16; step++) {
      const t = stepTimeWithSwing(barStart, step, stepDur, bassGroove.params.swing);
      scheduleBassGrooveStep(offline, compressor, bassGroove, step, t, 0.65);
      if (includePocketDrums) {
        if (pocket.kick.includes(step)) triggerKick(offline, compressor, t, 0.72);
        if (pocket.snare.includes(step)) triggerSnare(offline, compressor, t, 0.48);
        if (pocket.openHat.includes(step)) {
          triggerHiHat(offline, compressor, t, true, 0.18);
        } else if (pocket.hat.includes(step)) {
          triggerHiHat(offline, compressor, t, false, step % 2 === 0 ? 0.16 : 0.1);
        }
      }
    }
  }

  const rendered = await offline.startRendering();
  return encodeWavFromAudioBuffer(rendered);
}

// ============================================================================
// User-Composed Music Scheduler & Offline WAV Export
// ============================================================================

export function getCompositionScale(kit: 'funk' | 'phonk'): number[] {
  return kit === 'phonk' ? [0, 1, 4, 5, 7, 12] : [0, 3, 5, 7, 10, 12];
}

export function scheduleCompositionStep(
  ctx: BaseAudioContext,
  dest: AudioNode,
  comp: MusicComposition,
  barIndex: number,
  step: number,
  stepTime: number,
  includeLead = true
) {
  const bar = comp.bars[barIndex % comp.bars.length];
  if (!bar) return;

  const stepDur = 60 / comp.bpm / 4;
  const scale = getCompositionScale(comp.kit);

  if (bar.kick[step]) triggerKick(ctx, dest, stepTime, comp.kit === 'phonk' ? 0.92 : 0.85);
  if (bar.snare[step]) triggerSnare(ctx, dest, stepTime, 0.58);
  if (bar.openHat[step]) {
    triggerHiHat(ctx, dest, stepTime, true, 0.24);
  } else if (bar.hat[step]) {
    triggerHiHat(ctx, dest, stepTime, false, step % 2 === 0 ? 0.2 : 0.12);
  }

  const bassDeg = bar.bass[step];
  if (bassDeg !== null && bassDeg !== undefined) {
    const midi = comp.rootMidi - 12 + (scale[bassDeg] ?? 0);
    if (comp.kit === 'phonk') {
      triggerDistorted808(ctx, dest, stepTime, midi, stepDur * 2.4, null, 0.62);
    } else {
      triggerFunkBass(ctx, dest, stepTime, midi, stepDur * 1.8, 'slap', 0.48);
    }
  }

  const melDeg = bar.melody[step];
  if (includeLead && melDeg !== null && melDeg !== undefined) {
    const midi = comp.rootMidi + 12 + (scale[melDeg] ?? 0);
    if (comp.leadTimbre === 'cowbell') {
      trigger808Cowbell(ctx, dest, stepTime, midi, stepDur * 1.6, 0.34);
    } else if (comp.leadTimbre === 'wah') {
      triggerWahGuitar(ctx, dest, stepTime, [midi, midi + 7], stepDur * 1.5, false, 'up', 0.24);
    } else if (comp.leadTimbre === 'clav') {
      triggerKeysOrBrass(ctx, dest, stepTime, [midi], stepDur * 1.4, 'clav', 0.24);
    } else {
      triggerKeysOrBrass(ctx, dest, stepTime, [midi], stepDur * 1.6, 'lead', 0.22);
    }
  }
}

export async function renderCompositionToWav(
  comp: MusicComposition,
  repeats = 2
): Promise<Blob> {
  const sampleRate = 44100;
  const stepDur = 60 / comp.bpm / 4;
  const barDur = stepDur * 16;
  const totalBars = comp.bars.length * repeats;
  const totalDur = barDur * totalBars + 0.4;
  const totalFrames = Math.ceil(totalDur * sampleRate);

  const offline = new OfflineAudioContext(2, totalFrames, sampleRate);
  const compressor = offline.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-12, 0);
  compressor.ratio.setValueAtTime(4, 0);
  compressor.connect(offline.destination);

  for (let b = 0; b < totalBars; b++) {
    const barStart = b * barDur;
    for (let step = 0; step < 16; step++) {
      scheduleCompositionStep(offline, compressor, comp, b, step, barStart + step * stepDur, true);
    }
  }

  const rendered = await offline.startRendering();
  return encodeWavFromAudioBuffer(rendered);
}
