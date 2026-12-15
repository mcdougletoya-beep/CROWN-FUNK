import {
  BassArticulation,
  BassGeneratorParams,
  BassGrooveStyleId,
  BassScaleId,
  BassStepEvent,
  GeneratedBassGroove,
  MusicBarPattern,
  MusicComposition,
} from '../types/game';

export const BASS_SCALES: Record<
  BassScaleId,
  { label: string; intervals: number[]; degreeNames: string[] }
> = {
  minorPentatonic: {
    label: 'Minor Pentatonic',
    intervals: [0, 3, 5, 7, 10],
    degreeNames: ['1', 'b3', '4', '5', 'b7'],
  },
  dorian: {
    label: 'Funk Dorian',
    intervals: [0, 2, 3, 5, 7, 9, 10],
    degreeNames: ['1', '2', 'b3', '4', '5', '6', 'b7'],
  },
  mixolydian: {
    label: 'Mixolydian 7',
    intervals: [0, 2, 4, 5, 7, 9, 10],
    degreeNames: ['1', '2', '3', '4', '5', '6', 'b7'],
  },
  blues: {
    label: 'Funk Blues',
    intervals: [0, 3, 5, 6, 7, 10],
    degreeNames: ['1', 'b3', '4', 'b5', '5', 'b7'],
  },
  phrygian: {
    label: 'Dark Phrygian',
    intervals: [0, 1, 3, 5, 7, 8, 10],
    degreeNames: ['1', 'b2', 'b3', '4', '5', 'b6', 'b7'],
  },
};

export const BASS_STYLE_PRESETS: Record<
  BassGrooveStyleId,
  {
    label: string;
    description: string;
    defaults: Omit<BassGeneratorParams, 'rootMidi' | 'seed'>;
  }
> = {
  slapPocket: {
    label: 'Slap & Pop Pocket',
    description: 'Punchy thumb slaps on the one paired with snappy octave pops and dead-note ghosts.',
    defaults: {
      style: 'slapPocket',
      scale: 'minorPentatonic',
      bpm: 114,
      swing: 0.16,
      syncopation: 0.72,
      slapRatio: 0.58,
      popRatio: 0.34,
      ghostDensity: 0.45,
      octaveJump: 0.52,
      slapPunch: 0.78,
      popSnap: 0.82,
    },
  },
  bootsyBounce: {
    label: 'Bootsy Space Bounce',
    description: 'Deep syncopated pocket on beat one with rubbery slides and playful octave pops.',
    defaults: {
      style: 'bootsyBounce',
      scale: 'mixolydian',
      bpm: 108,
      swing: 0.22,
      syncopation: 0.78,
      slapRatio: 0.42,
      popRatio: 0.32,
      ghostDensity: 0.35,
      octaveJump: 0.46,
      slapPunch: 0.7,
      popSnap: 0.76,
    },
  },
  grahamThump: {
    label: 'Graham Thumb Machine',
    description: 'Relentless 16th-note thumb-and-pluck syncopation packed with ghost thwacks.',
    defaults: {
      style: 'grahamThump',
      scale: 'blues',
      bpm: 118,
      swing: 0.12,
      syncopation: 0.86,
      slapRatio: 0.65,
      popRatio: 0.42,
      ghostDensity: 0.62,
      octaveJump: 0.65,
      slapPunch: 0.88,
      popSnap: 0.9,
    },
  },
  discoOctave: {
    label: 'Disco Octave Drive',
    description: 'Crisp offbeat octave pops driving a four-on-the-floor funk pulse.',
    defaults: {
      style: 'discoOctave',
      scale: 'dorian',
      bpm: 124,
      swing: 0.08,
      syncopation: 0.58,
      slapRatio: 0.35,
      popRatio: 0.48,
      ghostDensity: 0.22,
      octaveJump: 0.78,
      slapPunch: 0.68,
      popSnap: 0.85,
    },
  },
  synthFunk: {
    label: 'Electro Synth Pocket',
    description: 'Tight fingered & slapped bassline with Phrygian chromatic tension and slides.',
    defaults: {
      style: 'synthFunk',
      scale: 'phrygian',
      bpm: 126,
      swing: 0.14,
      syncopation: 0.8,
      slapRatio: 0.48,
      popRatio: 0.28,
      ghostDensity: 0.3,
      octaveJump: 0.42,
      slapPunch: 0.8,
      popSnap: 0.72,
    },
  },
};

export const BASS_KEY_OPTIONS: Array<{ rootMidi: number; label: string }> = [
  { rootMidi: 52, label: 'E' },
  { rootMidi: 53, label: 'F' },
  { rootMidi: 55, label: 'G' },
  { rootMidi: 57, label: 'A' },
  { rootMidi: 60, label: 'C' },
];

const NOTE_NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

export function midiToFreqHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function midiToNoteName(midi: number): string {
  const name = NOTE_NAMES[((midi % 12) + 12) % 12];
  const octave = Math.floor(midi / 12) - 1;
  return `${name}${octave}`;
}

export function getStepMidi(
  rootMidi: number,
  scaleId: BassScaleId,
  event: Pick<BassStepEvent, 'scaleDegree' | 'octaveOffset'>
): number {
  const scale = BASS_SCALES[scaleId].intervals;
  const deg = ((event.scaleDegree % scale.length) + scale.length) % scale.length;
  // Bass register sits an octave below track rootMidi (e.g. G2 = 43, E2 = 40)
  return rootMidi - 12 + scale[deg] + event.octaveOffset * 12;
}

function createMulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const bassNoiseCache = new WeakMap<BaseAudioContext, AudioBuffer>();

function getBassNoiseBuffer(ctx: BaseAudioContext): AudioBuffer {
  const cached = bassNoiseCache.get(ctx);
  if (cached) return cached;
  const length = Math.floor(ctx.sampleRate * 0.25);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  bassNoiseCache.set(ctx, buffer);
  return buffer;
}

/**
 * Real-time Web Audio Funk Bass Synthesizer with Slap, Pop, Ghost, Finger & Slide articulations.
 */
export function triggerArticulatedBass(
  ctx: BaseAudioContext,
  dest: AudioNode,
  time: number,
  midi: number,
  dur: number,
  articulation: BassArticulation,
  options: {
    accent?: number;
    slapPunch?: number;
    popSnap?: number;
    gainAmount?: number;
  } = {}
) {
  const accent = Math.max(0.3, Math.min(1.15, options.accent ?? 0.85));
  const slapPunch = Math.max(0, Math.min(1, options.slapPunch ?? 0.78));
  const popSnap = Math.max(0, Math.min(1, options.popSnap ?? 0.82));
  const baseGain = (options.gainAmount ?? 0.56) * accent;
  const freq = midiToFreqHz(midi);

  if (articulation === 'ghost') {
    // Muted percussive dead-note "thwack"
    const noise = ctx.createBufferSource();
    noise.buffer = getBassNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(780 + slapPunch * 450, time);
    bp.Q.setValueAtTime(2.6, time);

    const thud = ctx.createOscillator();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(Math.max(55, freq * 1.35), time);
    thud.frequency.exponentialRampToValueAtTime(Math.max(40, freq * 0.7), time + 0.032);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, time);
    g.gain.linearRampToValueAtTime(baseGain * 0.55, time + 0.003);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.048);

    noise.connect(bp);
    bp.connect(g);
    thud.connect(g);
    g.connect(dest);

    noise.start(time);
    thud.start(time);
    noise.stop(time + 0.055);
    thud.stop(time + 0.055);
    return;
  }

  if (articulation === 'pop') {
    // String-pop pluck: crisp high-mid harmonic transient + bright resonant bite + fast staccato decay
    const popDur = Math.max(0.065, Math.min(dur, 0.2));

    const bodyOsc = ctx.createOscillator();
    const harmonicOsc = ctx.createOscillator();
    bodyOsc.type = 'sawtooth';
    harmonicOsc.type = 'square';
    bodyOsc.frequency.setValueAtTime(freq * 1.04, time);
    bodyOsc.frequency.exponentialRampToValueAtTime(freq, time + 0.015);
    harmonicOsc.frequency.setValueAtTime(freq * 2, time);

    const harmMix = ctx.createGain();
    harmMix.gain.setValueAtTime(0.28 + popSnap * 0.25, time);
    harmMix.gain.exponentialRampToValueAtTime(0.04, time + 0.06);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    const peakHz = 2200 + popSnap * 2400;
    filter.frequency.setValueAtTime(peakHz, time);
    filter.frequency.exponentialRampToValueAtTime(520, time + popDur);
    filter.Q.setValueAtTime(2.4 + popSnap * 2.4, time);

    // Parallel low punch so popped octaves still sit inside the mix
    const lowFill = ctx.createBiquadFilter();
    lowFill.type = 'lowpass';
    lowFill.frequency.setValueAtTime(1100, time);
    lowFill.Q.setValueAtTime(1.5, time);

    const outGain = ctx.createGain();
    outGain.gain.setValueAtTime(0.001, time);
    outGain.gain.linearRampToValueAtTime(baseGain * 0.92, time + 0.003);
    outGain.gain.exponentialRampToValueAtTime(baseGain * 0.26, time + 0.045);
    outGain.gain.exponentialRampToValueAtTime(0.001, time + popDur + 0.02);

    bodyOsc.connect(filter);
    harmonicOsc.connect(harmMix);
    harmMix.connect(filter);
    bodyOsc.connect(lowFill);
    filter.connect(outGain);
    lowFill.connect(outGain);
    outGain.connect(dest);

    // Crisp finger-release string snap noise burst
    const snapNoise = ctx.createBufferSource();
    snapNoise.buffer = getBassNoiseBuffer(ctx);
    const snapHp = ctx.createBiquadFilter();
    snapHp.type = 'bandpass';
    snapHp.frequency.setValueAtTime(2900 + popSnap * 1800, time);
    snapHp.Q.setValueAtTime(1.8, time);
    const snapGain = ctx.createGain();
    snapGain.gain.setValueAtTime(0.001, time);
    snapGain.gain.linearRampToValueAtTime(baseGain * (0.28 + popSnap * 0.24), time + 0.002);
    snapGain.gain.exponentialRampToValueAtTime(0.001, time + 0.022);

    snapNoise.connect(snapHp);
    snapHp.connect(snapGain);
    snapGain.connect(dest);

    bodyOsc.start(time);
    harmonicOsc.start(time);
    snapNoise.start(time);
    bodyOsc.stop(time + popDur + 0.03);
    harmonicOsc.stop(time + popDur + 0.03);
    snapNoise.stop(time + 0.03);
    return;
  }

  if (articulation === 'slap') {
    // Thumb-slap strike: chesty sub fundamental + sawtooth growl + resonant filter whip + thumb attack click
    const actualDur = Math.max(0.09, dur);
    const saw = ctx.createOscillator();
    const sub = ctx.createOscillator();
    saw.type = 'sawtooth';
    sub.type = 'sine';

    // Subtle thumb pitch bounce on attack
    saw.frequency.setValueAtTime(freq * (1.35 + slapPunch * 0.45), time);
    saw.frequency.exponentialRampToValueAtTime(freq, time + 0.016);
    sub.frequency.setValueAtTime(freq * 1.4, time);
    sub.frequency.exponentialRampToValueAtTime(freq, time + 0.014);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.setValueAtTime(4.2 + slapPunch * 3.4, time);
    const peakCutoff = 1200 + slapPunch * 1950;
    filter.frequency.setValueAtTime(peakCutoff, time);
    filter.frequency.exponentialRampToValueAtTime(210, time + Math.min(actualDur, 0.19));

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(baseGain * 1.05, time + 0.004);
    gain.gain.setValueAtTime(baseGain * 0.72, time + Math.max(0.025, actualDur * 0.6));
    gain.gain.exponentialRampToValueAtTime(0.001, time + actualDur + 0.03);

    saw.connect(filter);
    sub.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    // Thumb fretboard percussive click
    const click = ctx.createBufferSource();
    click.buffer = getBassNoiseBuffer(ctx);
    const clickBp = ctx.createBiquadFilter();
    clickBp.type = 'bandpass';
    clickBp.frequency.setValueAtTime(1450 + slapPunch * 750, time);
    clickBp.Q.setValueAtTime(1.6, time);
    const clickGain = ctx.createGain();
    clickGain.gain.setValueAtTime(0.001, time);
    clickGain.gain.linearRampToValueAtTime(baseGain * (0.22 + slapPunch * 0.2), time + 0.002);
    clickGain.gain.exponentialRampToValueAtTime(0.001, time + 0.018);

    click.connect(clickBp);
    clickBp.connect(clickGain);
    clickGain.connect(dest);

    saw.start(time);
    sub.start(time);
    click.start(time);
    saw.stop(time + actualDur + 0.04);
    sub.stop(time + actualDur + 0.04);
    click.stop(time + 0.025);
    return;
  }

  // 'finger' or 'slide'
  const actualDur = Math.max(0.1, dur);
  const osc = ctx.createOscillator();
  const sub = ctx.createOscillator();
  osc.type = articulation === 'slide' ? 'sawtooth' : 'triangle';
  sub.type = 'sine';

  if (articulation === 'slide') {
    const startFreq = freq * Math.pow(2, -2 / 12);
    const glideTime = Math.min(actualDur * 0.45, 0.085);
    osc.frequency.setValueAtTime(startFreq, time);
    osc.frequency.exponentialRampToValueAtTime(freq, time + glideTime);
    sub.frequency.setValueAtTime(startFreq, time);
    sub.frequency.exponentialRampToValueAtTime(freq, time + glideTime);
  } else {
    osc.frequency.setValueAtTime(freq, time);
    sub.frequency.setValueAtTime(freq, time);
  }

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.Q.setValueAtTime(articulation === 'slide' ? 3.8 : 2.1, time);
  filter.frequency.setValueAtTime(articulation === 'slide' ? 1280 : 880, time);
  filter.frequency.exponentialRampToValueAtTime(215, time + Math.min(actualDur, 0.24));

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, time);
  gain.gain.linearRampToValueAtTime(baseGain * 0.9, time + 0.009);
  gain.gain.setValueAtTime(baseGain * 0.72, time + Math.max(0.025, actualDur - 0.04));
  gain.gain.exponentialRampToValueAtTime(0.001, time + actualDur + 0.035);

  osc.connect(filter);
  sub.connect(filter);
  filter.connect(gain);
  gain.connect(dest);

  osc.start(time);
  sub.start(time);
  osc.stop(time + actualDur + 0.045);
  sub.stop(time + actualDur + 0.045);
}

/**
 * Generates a syncopated 16-step funk bassline with slap, pop, ghost, finger, and slide articulations.
 */
export function generateFunkBassGroove(
  params: BassGeneratorParams,
  customName?: string
): GeneratedBassGroove {
  const rng = createMulberry32(params.seed + 1337);
  const scale = BASS_SCALES[params.scale].intervals;
  const maxDeg = scale.length - 1;

  // Step rhythmic gravity weights based on style + syncopation level
  // Steps 0..15 represent 1 e & a 2 e & a 3 e & a 4 e & a
  const sync = params.syncopation;
  const baseWeights = [
    1.0, // 0: beat 1 ("On The One")
    0.14 + sync * 0.16, // 1: 1e
    0.28 + sync * 0.48, // 2: 1& (classic funk anticipation)
    0.34 + sync * 0.52, // 3: 1a (classic slap-pop turnaround)
    params.style === 'discoOctave' ? 0.85 : 0.42 - sync * 0.14, // 4: beat 2
    0.16 + sync * 0.24, // 5: 2e
    0.45 + sync * 0.44, // 6: 2&
    0.3 + sync * 0.5, // 7: 2a
    params.style === 'discoOctave' ? 0.82 : 0.56 - sync * 0.18, // 8: beat 3
    0.18 + sync * 0.24, // 9: 3e
    0.54 + sync * 0.4, // 10: 3&
    0.26 + sync * 0.44, // 11: 3a
    params.style === 'discoOctave' ? 0.78 : 0.48 - sync * 0.12, // 12: beat 4
    0.16 + sync * 0.24, // 13: 4e
    0.48 + sync * 0.42, // 14: 4&
    0.28 + sync * 0.44, // 15: 4a
  ];

  const steps: BassStepEvent[] = [];
  let prevHitStep = -4;

  // Pick a tasteful harmonic path across the 4 beats
  const beatTargets = [
    0, // beat 1 root
    rng() < 0.55 ? 0 : Math.min(maxDeg, 2), // beat 2 root or 4th
    rng() < 0.5 ? Math.min(maxDeg, maxDeg) : Math.min(maxDeg, Math.max(1, maxDeg - 1)), // beat 3 b7 or 5
    rng() < 0.6 ? Math.min(maxDeg, 2) : Math.min(maxDeg, 1), // beat 4 turnaround
  ];

  for (let step = 0; step < 16; step++) {
    const beatIdx = Math.floor(step / 4);
    const subIdx = step % 4; // 0=beat, 1=e, 2=&, 3=a
    const isOffSixteenth = subIdx === 1 || subIdx === 3;
    const isAnd = subIdx === 2;

    let active = step === 0;
    if (step > 0) {
      const prob = Math.max(0.06, Math.min(0.95, baseWeights[step]));
      active = rng() < prob;
    }

    // Encourage disco octave alternation on offbeats
    if (params.style === 'discoOctave' && subIdx === 2) {
      active = rng() < 0.88;
    }

    if (!active) {
      steps.push({
        step,
        active: false,
        scaleDegree: 0,
        octaveOffset: 0,
        articulation: 'finger',
        accent: 0.75,
        durSteps: 1.2,
      });
      continue;
    }

    // Choose articulation
    let articulation: BassArticulation = 'finger';
    let octaveOffset: -1 | 0 | 1 = 0;
    let scaleDegree = beatTargets[beatIdx] ?? 0;

    if (step === 0) {
      scaleDegree = 0;
      octaveOffset = 0;
      articulation = rng() < params.slapRatio + 0.25 ? 'slap' : 'finger';
    } else if (
      isOffSixteenth &&
      params.ghostDensity > 0 &&
      step !== 15 &&
      rng() < params.ghostDensity * 0.65
    ) {
      articulation = 'ghost';
      scaleDegree = 0;
      octaveOffset = 0;
    } else {
      const popBoost = isAnd || subIdx === 3 ? 0.22 : -0.1;
      const effectivePop = Math.max(0, Math.min(0.92, params.popRatio + popBoost));
      const effectiveSlap = Math.max(0, Math.min(0.92, params.slapRatio));
      const roll = rng();

      if (roll < effectivePop && (step - prevHitStep <= 3 || isAnd || subIdx === 3)) {
        articulation = 'pop';
        // Pops naturally jump an octave or target upper chord tones (5th / b7th)
        if (rng() < params.octaveJump + 0.25) {
          octaveOffset = 1;
          scaleDegree = rng() < 0.55 ? 0 : Math.min(maxDeg, Math.max(1, maxDeg - 1));
        } else {
          scaleDegree = Math.min(maxDeg, Math.floor(rng() * 2) + Math.max(1, maxDeg - 1));
        }
      } else if (roll < effectivePop + effectiveSlap) {
        articulation = 'slap';
        octaveOffset = 0;
        scaleDegree =
          subIdx === 0
            ? beatTargets[beatIdx]
            : rng() < 0.6
              ? 0
              : Math.floor(rng() * scale.length);
      } else if (subIdx === 2 && step >= 10 && rng() < 0.35) {
        articulation = 'slide';
        scaleDegree = Math.min(maxDeg, Math.max(1, maxDeg - 1));
      } else {
        articulation = 'finger';
        scaleDegree =
          subIdx === 0 ? beatTargets[beatIdx] : Math.floor(rng() * scale.length);
        if (rng() < params.octaveJump * 0.35) octaveOffset = 1;
      }
    }

    // Ensure disco octave locks step 0,4,8,12 low and 2,6,10,14 high pop
    if (params.style === 'discoOctave') {
      if (subIdx === 0) {
        octaveOffset = 0;
        if (articulation === 'pop') articulation = 'slap';
      } else if (subIdx === 2) {
        octaveOffset = 1;
        scaleDegree = 0;
        if (rng() < params.popRatio + 0.3) articulation = 'pop';
      }
    }

    const durSteps =
      articulation === 'ghost'
        ? 0.5
        : articulation === 'pop'
          ? 0.85 + rng() * 0.35
          : articulation === 'slap'
            ? 1.1 + rng() * 0.5
            : 1.4 + rng() * 0.8;

    const accent =
      step === 0
        ? 1.0
        : articulation === 'ghost'
          ? 0.48
          : articulation === 'pop'
            ? 0.88 + rng() * 0.12
            : 0.72 + rng() * 0.24;

    steps.push({
      step,
      active: true,
      scaleDegree,
      octaveOffset,
      articulation,
      accent: Number(accent.toFixed(2)),
      durSteps: Number(durSteps.toFixed(2)),
    });

    prevHitStep = step;
  }

  // Guarantee at least one slap and one pop when their ratios are >= 0.2
  const activeNonOne = steps.filter((s) => s.active && s.step > 0);
  if (params.popRatio >= 0.2 && !steps.some((s) => s.active && s.articulation === 'pop')) {
    const candidate =
      steps[6]?.active
        ? steps[6]
        : steps[10]?.active
          ? steps[10]
          : activeNonOne[0] ?? steps[2];
    candidate.active = true;
    candidate.articulation = 'pop';
    candidate.octaveOffset = 1;
    candidate.scaleDegree = 0;
    candidate.durSteps = 0.95;
    candidate.accent = 0.92;
  }

  const presetLabel = BASS_STYLE_PRESETS[params.style].label;
  const keyLabel =
    BASS_KEY_OPTIONS.find((k) => k.rootMidi === params.rootMidi)?.label ?? 'G';

  return {
    id: `bass-groove-${params.seed}-${Date.now()}`,
    name: customName || `${keyLabel} ${presetLabel} #${(params.seed % 99) + 1}`,
    params: { ...params },
    steps,
    createdAt: Date.now(),
  };
}

export function scheduleBassGrooveStep(
  ctx: BaseAudioContext,
  dest: AudioNode,
  groove: GeneratedBassGroove,
  step: number,
  stepTime: number,
  gainAmount = 0.6
) {
  const ev = groove.steps[step];
  if (!ev || !ev.active) return;

  const stepDur = 60 / groove.params.bpm / 4;
  const midi = getStepMidi(groove.params.rootMidi, groove.params.scale, ev);

  triggerArticulatedBass(ctx, dest, stepTime, midi, ev.durSteps * stepDur, ev.articulation, {
    accent: ev.accent,
    slapPunch: groove.params.slapPunch,
    popSnap: groove.params.popSnap,
    gainAmount,
  });
}

/**
 * Converts a generated 16-step funk bassline into a playable 4-bar MusicComposition
 * with complementary pocket drums and clav/wah lead accents for Music Maker & Stage Battles.
 */
export function bassGrooveToMusicComposition(groove: GeneratedBassGroove): MusicComposition {
  const isPhonk = groove.params.scale === 'phrygian';
  const scale = BASS_SCALES[groove.params.scale].intervals;

  const makeBar = (variation: number): MusicBarPattern => {
    const kick = Array(16).fill(false);
    const snare = Array(16).fill(false);
    const hat = Array(16).fill(false);
    const openHat = Array(16).fill(false);
    const bass: (number | null)[] = Array(16).fill(null);
    const melody: (number | null)[] = Array(16).fill(null);

    kick[0] = true;
    snare[4] = true;
    snare[12] = true;
    [0, 2, 4, 6, 8, 10, 12, 14].forEach((s) => (hat[s] = true));
    openHat[15] = true;

    for (const ev of groove.steps) {
      if (!ev.active) continue;
      if (ev.articulation === 'ghost') continue;

      const mappedDeg = Math.min(5, Math.max(0, ev.scaleDegree % scale.length));
      bass[ev.step] = mappedDeg;

      if (ev.articulation === 'slap' && ev.step % 4 !== 0 && ev.step !== 4 && ev.step !== 12) {
        kick[ev.step] = true;
      }

      if (ev.articulation === 'pop' && (variation === 1 || variation === 3 || ev.step >= 8)) {
        melody[ev.step] = ev.octaveOffset > 0 ? 5 : mappedDeg;
      }
    }

    if (variation === 3) {
      snare[14] = true;
      snare[15] = true;
    }

    return { kick, snare, hat, openHat, bass, melody };
  };

  return {
    id: `bass-song-${Date.now()}`,
    title: groove.name,
    bpm: groove.params.bpm,
    rootMidi: groove.params.rootMidi,
    kit: isPhonk ? 'phonk' : 'funk',
    leadTimbre: 'clav',
    bars: [makeBar(0), makeBar(1), makeBar(2), makeBar(3)],
    createdAt: Date.now(),
  };
}
