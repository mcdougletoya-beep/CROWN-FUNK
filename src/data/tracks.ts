import {
  CustomGrooveConfig,
  Difficulty,
  Lane,
  MusicComposition,
  NoteData,
  TrackDefinition,
} from '../types/game';
import { getCompositionScale } from '../audio/funkSynth';

export const BUILTIN_TRACKS: TrackDefinition[] = [
  {
    id: 'crown-bounce',
    title: 'Crown Bounce',
    subtitle: 'Crisp pocket groove with call-and-response hooks',
    genre: 'funk',
    bpm: 112,
    durationSec: 52,
    rootMidi: 55, // G3
    scale: [0, 3, 5, 7, 10, 12],
    opponentId: 'metronome',
    opponentName: 'Tick-Tock Cube',
    accentColor: '#38BDF8',
  },
  {
    id: 'cyan-groove',
    title: 'Cyan Groove',
    subtitle: 'Syncopated slap bass and wah-wah guitar chops',
    genre: 'funk',
    bpm: 128,
    durationSec: 58,
    rootMidi: 57, // A3
    scale: [0, 3, 5, 7, 10, 12],
    opponentId: 'vinyl',
    opponentName: 'Violet Vinyl',
    accentColor: '#A855F7',
  },
  {
    id: 'royal-overdrive',
    title: 'Royal Overdrive',
    subtitle: 'High-tempo brass stabs and double-time funk fills',
    genre: 'funk',
    bpm: 146,
    durationSec: 60,
    rootMidi: 52, // E3
    scale: [0, 3, 5, 6, 7, 10, 12],
    opponentId: 'speaker',
    opponentName: 'Gold Sub-Woofer',
    accentColor: '#F59E0B',
  },
  {
    id: 'drift-cowbell',
    title: 'Drift Cowbell',
    subtitle: 'Memphis 808 cowbell hooks, distorted subs, and trap hat rolls',
    genre: 'phonk',
    bpm: 134,
    durationSec: 54,
    rootMidi: 53, // F3 Phrygian
    scale: [0, 1, 4, 5, 7, 8, 12],
    opponentId: 'phonk',
    opponentName: 'Crimson Cassette',
    accentColor: '#EF4444',
  },
  {
    id: 'midnight-808',
    title: 'Midnight 808',
    subtitle: 'High-speed drift phonk with gliding 808 bass and dark bells',
    genre: 'phonk',
    bpm: 154,
    durationSec: 58,
    rootMidi: 52, // E3 Phrygian
    scale: [0, 1, 3, 5, 7, 8, 12],
    opponentId: 'phonk',
    opponentName: 'Crimson Cassette',
    accentColor: '#DC2626',
  },
];

export const DEFAULT_CUSTOM_GROOVE: CustomGrooveConfig = {
  id: 'groove-default',
  name: 'Blue Crown Pocket',
  bpm: 118,
  swing: 0.16,
  rootMidi: 55, // G minor funk
  drums: { pattern: 'pocket', volume: 0.9, muted: false, solo: false },
  bass: { pattern: 'slap', volume: 0.85, muted: false, solo: false },
  guitar: { pattern: 'chicka', volume: 0.8, muted: false, solo: false },
  keys: { pattern: 'clav', volume: 0.7, muted: false, solo: false },
  createdAt: Date.now(),
};

export function trackToGrooveConfig(track: TrackDefinition): CustomGrooveConfig {
  if (track.id === 'crown-bounce') {
    return {
      id: track.id,
      name: track.title,
      bpm: track.bpm,
      swing: 0.14,
      rootMidi: track.rootMidi,
      drums: { pattern: 'pocket', volume: 0.85, muted: false, solo: false },
      bass: { pattern: 'rubber', volume: 0.8, muted: false, solo: false },
      guitar: { pattern: 'chop', volume: 0.65, muted: false, solo: false },
      keys: { pattern: 'rhodes', volume: 0.55, muted: false, solo: false },
      createdAt: 0,
    };
  }
  if (track.id === 'cyan-groove') {
    return {
      id: track.id,
      name: track.title,
      bpm: track.bpm,
      swing: 0.18,
      rootMidi: track.rootMidi,
      drums: { pattern: 'disco', volume: 0.88, muted: false, solo: false },
      bass: { pattern: 'slap', volume: 0.86, muted: false, solo: false },
      guitar: { pattern: 'chicka', volume: 0.78, muted: false, solo: false },
      keys: { pattern: 'clav', volume: 0.62, muted: false, solo: false },
      createdAt: 0,
    };
  }
  if (track.id === 'drift-cowbell') {
    return {
      id: track.id,
      name: track.title,
      bpm: track.bpm,
      swing: 0.04,
      rootMidi: track.rootMidi,
      drums: { pattern: 'phonk', volume: 0.92, muted: false, solo: false },
      bass: { pattern: 'sub808', volume: 0.9, muted: false, solo: false },
      guitar: { pattern: 'cowbell', volume: 0.85, muted: false, solo: false },
      keys: { pattern: 'phonkpad', volume: 0.58, muted: false, solo: false },
      createdAt: 0,
    };
  }
  if (track.id === 'midnight-808') {
    return {
      id: track.id,
      name: track.title,
      bpm: track.bpm,
      swing: 0.02,
      rootMidi: track.rootMidi,
      drums: { pattern: 'drift', volume: 0.95, muted: false, solo: false },
      bass: { pattern: 'glide808', volume: 0.92, muted: false, solo: false },
      guitar: { pattern: 'darkriff', volume: 0.88, muted: false, solo: false },
      keys: { pattern: 'bells', volume: 0.68, muted: false, solo: false },
      createdAt: 0,
    };
  }
  return {
    id: track.id,
    name: track.title,
    bpm: track.bpm,
    swing: 0.08,
    rootMidi: track.rootMidi,
    drums: { pattern: 'breakbeat', volume: 0.9, muted: false, solo: false },
    bass: { pattern: 'moog', volume: 0.88, muted: false, solo: false },
    guitar: { pattern: 'lick', volume: 0.75, muted: false, solo: false },
    keys: { pattern: 'horns', volume: 0.78, muted: false, solo: false },
    createdAt: 0,
  };
}

// Deterministic pseudo-random generator so each track/difficulty chart is consistent
function createRng(seedStr: string) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    return (h >>> 0) / 4294967296;
  };
}

interface PhraseNote {
  stepOffset: number; // 0..31 within a 2-bar phrase
  lane: Lane;
  pitchIndex: number;
  holdSteps: number;
}

/**
 * Generates an authentic Call & Response rhythm chart:
 * - Every 4 bars = 2 bars Opponent Call + 2 bars Player Echo/Answer (with variations)
 * - Final climax bars feature exciting rapid alternating 1-bar duels!
 */
export function generateTrackChart(
  track: TrackDefinition,
  difficulty: Difficulty
): NoteData[] {
  const rng = createRng(`${track.id}:${difficulty}`);
  const beatDur = 60 / track.bpm;
  const stepDur = beatDur / 4; // 16th note
  const barDur = beatDur * 4;
  const totalBars = Math.max(8, Math.floor((track.durationSec - 2) / barDur));

  const notes: NoteData[] = [];
  let noteId = 0;

  // Step quantization by difficulty
  const stepStride = difficulty === 'Easy' ? 4 : difficulty === 'Normal' ? 2 : 2;
  const density = difficulty === 'Easy' ? 0.52 : difficulty === 'Normal' ? 0.68 : 0.84;

  const buildPhrase = (barsCount: number, isClimax: boolean): PhraseNote[] => {
    const totalSteps = barsCount * 16;
    const phrase: PhraseNote[] = [];
    let lastLane: Lane = Math.floor(rng() * 4) as Lane;

    for (let s = 0; s < totalSteps; s += stepStride) {
      // Strong beat bias
      const onQuarter = s % 4 === 0;
      const prob = onQuarter ? Math.min(0.95, density + 0.2) : density * (isClimax ? 0.88 : 0.65);

      if (rng() < prob) {
        // Choose musical lane step-wise or jump
        const shift = rng() < 0.7 ? (rng() < 0.5 ? 1 : -1) : rng() < 0.5 ? 2 : 0;
        lastLane = (((lastLane + shift) % 4 + 4) % 4) as Lane;
        const pitchIndex = (lastLane + Math.floor(rng() * 3)) % track.scale.length;

        let holdSteps = 0;
        if (onQuarter && rng() < (difficulty === 'Hard' ? 0.22 : 0.16) && s + 4 < totalSteps) {
          holdSteps = 3;
        }

        phrase.push({
          stepOffset: s,
          lane: lastLane,
          pitchIndex,
          holdSteps,
        });

        if (holdSteps > 0) {
          s += 2; // prevent overlap during hold
        }
      }
    }

    // Guarantee at least 3 notes in a phrase
    if (phrase.length < 3) {
      phrase.push(
        { stepOffset: 0, lane: 0, pitchIndex: 0, holdSteps: 0 },
        { stepOffset: 4, lane: 2, pitchIndex: 2, holdSteps: 0 },
        { stepOffset: 8, lane: 3, pitchIndex: 3, holdSteps: 0 }
      );
    }

    return phrase;
  };

  let bar = 1; // Bar 0 is count-in / intro beat
  while (bar + 3 < totalBars) {
    const isClimax = bar >= totalBars - 6;

    if (!isClimax) {
      // 2 bars opponent call -> 2 bars player response
      const phrase = buildPhrase(2, false);
      const oppStart = bar * barDur;
      const plyStart = (bar + 2) * barDur;

      for (const pn of phrase) {
        const pitchOffset = track.scale[pn.pitchIndex % track.scale.length];
        const dur = pn.holdSteps * stepDur;
        notes.push({
          id: `n-${noteId++}`,
          time: oppStart + pn.stepOffset * stepDur,
          lane: pn.lane,
          duration: dur,
          side: 'opponent',
          pitchOffset,
        });
        notes.push({
          id: `n-${noteId++}`,
          time: plyStart + pn.stepOffset * stepDur,
          lane: pn.lane,
          duration: dur,
          side: 'player',
          pitchOffset,
        });
      }
      bar += 4;
    } else {
      // 1 bar rapid trading!
      const phrase = buildPhrase(1, true);
      const oppStart = bar * barDur;
      const plyStart = (bar + 1) * barDur;
      for (const pn of phrase) {
        const pitchOffset = track.scale[pn.pitchIndex % track.scale.length];
        const dur = pn.holdSteps * stepDur;
        notes.push({
          id: `n-${noteId++}`,
          time: oppStart + pn.stepOffset * stepDur,
          lane: pn.lane,
          duration: dur,
          side: 'opponent',
          pitchOffset,
        });
        notes.push({
          id: `n-${noteId++}`,
          time: plyStart + pn.stepOffset * stepDur,
          lane: pn.lane,
          duration: dur,
          side: 'player',
          pitchOffset,
        });
      }
      bar += 2;
    }
  }

  return notes.sort((a, b) => a.time - b.time);
}

const DEGREE_TO_LANE: Lane[] = [1, 0, 2, 3, 2, 3];

export function generateCompositionChart(
  comp: MusicComposition,
  difficulty: Difficulty,
  durationSec = 48
): NoteData[] {
  const scale = getCompositionScale(comp.kit);
  const beatDur = 60 / comp.bpm;
  const stepDur = beatDur / 4;
  const barDur = beatDur * 4;
  const totalBars = Math.max(8, Math.floor((durationSec - 1.5) / barDur));
  const minGapSteps = difficulty === 'Easy' ? 4 : difficulty === 'Normal' ? 2 : 1;

  const extractPhrase = (barStartIdx: number, barsCount: number): PhraseNote[] => {
    const phrase: PhraseNote[] = [];
    let lastAcceptedStep = -10;

    for (let bOff = 0; bOff < barsCount; bOff++) {
      const bar = comp.bars[(barStartIdx + bOff) % comp.bars.length];
      if (!bar) continue;

      for (let s = 0; s < 16; s++) {
        const stepOffset = bOff * 16 + s;
        if (stepOffset - lastAcceptedStep < minGapSteps) continue;

        const melDeg = bar.melody[s];
        const bassDeg = bar.bass[s];
        let chosenDeg: number | null = null;

        if (melDeg !== null && melDeg !== undefined) {
          chosenDeg = melDeg;
        } else if (bassDeg !== null && bassDeg !== undefined && s % 4 === 0) {
          chosenDeg = bassDeg;
        }

        if (chosenDeg !== null) {
          const degIdx = Math.max(0, Math.min(scale.length - 1, chosenDeg));
          phrase.push({
            stepOffset,
            lane: DEGREE_TO_LANE[degIdx] ?? ((degIdx % 4) as Lane),
            pitchIndex: degIdx,
            holdSteps: 0,
          });
          lastAcceptedStep = stepOffset;
        }
      }
    }

    // Fallback if user has sparse melody/bass in this section: follow kick/snare groove
    if (phrase.length < 3) {
      lastAcceptedStep = -10;
      for (let bOff = 0; bOff < barsCount; bOff++) {
        const bar = comp.bars[(barStartIdx + bOff) % comp.bars.length];
        if (!bar) continue;
        for (let s = 0; s < 16; s++) {
          const stepOffset = bOff * 16 + s;
          if (stepOffset - lastAcceptedStep < minGapSteps) continue;
          if (bar.kick[s] || bar.snare[s]) {
            const lane: Lane = bar.snare[s] ? 2 : s % 8 === 0 ? 1 : 3;
            phrase.push({
              stepOffset,
              lane,
              pitchIndex: bar.snare[s] ? 2 : 0,
              holdSteps: 0,
            });
            lastAcceptedStep = stepOffset;
          }
        }
      }
    }

    if (phrase.length < 2) {
      phrase.push(
        { stepOffset: 0, lane: 1, pitchIndex: 0, holdSteps: 0 },
        { stepOffset: 8, lane: 2, pitchIndex: 2, holdSteps: 0 }
      );
    }

    return phrase;
  };

  const notes: NoteData[] = [];
  let noteId = 0;
  let bar = 1; // Bar 0 is count-in pocket

  while (bar + 3 < totalBars) {
    const isClimax = bar >= totalBars - 6;
    if (!isClimax) {
      const phrase = extractPhrase(bar, 2);
      const oppStart = bar * barDur;
      const plyStart = (bar + 2) * barDur;
      for (const pn of phrase) {
        const pitchOffset = scale[pn.pitchIndex % scale.length] ?? 0;
        const dur = pn.holdSteps * stepDur;
        notes.push({
          id: `cm-${noteId++}`,
          time: oppStart + pn.stepOffset * stepDur,
          lane: pn.lane,
          duration: dur,
          side: 'opponent',
          pitchOffset,
        });
        notes.push({
          id: `cm-${noteId++}`,
          time: plyStart + pn.stepOffset * stepDur,
          lane: pn.lane,
          duration: dur,
          side: 'player',
          pitchOffset,
        });
      }
      bar += 4;
    } else {
      const phrase = extractPhrase(bar, 1);
      const oppStart = bar * barDur;
      const plyStart = (bar + 1) * barDur;
      for (const pn of phrase) {
        const pitchOffset = scale[pn.pitchIndex % scale.length] ?? 0;
        const dur = pn.holdSteps * stepDur;
        notes.push({
          id: `cm-${noteId++}`,
          time: oppStart + pn.stepOffset * stepDur,
          lane: pn.lane,
          duration: dur,
          side: 'opponent',
          pitchOffset,
        });
        notes.push({
          id: `cm-${noteId++}`,
          time: plyStart + pn.stepOffset * stepDur,
          lane: pn.lane,
          duration: dur,
          side: 'player',
          pitchOffset,
        });
      }
      bar += 2;
    }
  }

  return notes.sort((a, b) => a.time - b.time);
}
