import { MusicBarPattern, MusicComposition, MusicKitStyle, MusicLeadTimbre } from '../types/game';

export interface DiscoverTrackItem {
  id: string;
  artist: string;
  vibe: string;
  description: string;
  accentColor: string;
  composition: MusicComposition;
}

function buildBar(
  kicks: number[],
  snares: number[],
  hats: number[],
  openHats: number[],
  bassSteps: Record<number, number>,
  melodySteps: Record<number, number>
): MusicBarPattern {
  const kick = Array(16).fill(false);
  const snare = Array(16).fill(false);
  const hat = Array(16).fill(false);
  const openHat = Array(16).fill(false);
  const bass: (number | null)[] = Array(16).fill(null);
  const melody: (number | null)[] = Array(16).fill(null);

  kicks.forEach((s) => (kick[s] = true));
  snares.forEach((s) => (snare[s] = true));
  hats.forEach((s) => (hat[s] = true));
  openHats.forEach((s) => (openHat[s] = true));
  Object.entries(bassSteps).forEach(([k, v]) => (bass[Number(k)] = v));
  Object.entries(melodySteps).forEach(([k, v]) => (melody[Number(k)] = v));

  return { kick, snare, hat, openHat, bass, melody };
}

function makeComp(
  id: string,
  title: string,
  bpm: number,
  rootMidi: number,
  kit: MusicKitStyle,
  leadTimbre: MusicLeadTimbre,
  bars: MusicBarPattern[]
): MusicComposition {
  return {
    id,
    title,
    bpm,
    rootMidi,
    kit,
    leadTimbre,
    bars,
    createdAt: 1700000000000,
  };
}

export const DISCOVER_CATALOG: DiscoverTrackItem[] = [
  {
    id: 'disc-neon-clav',
    artist: 'Blue Crown Crew',
    vibe: 'Slap & Clavinet',
    description: 'Bouncy 16th-note clavinet stabs locked into an elastic G-minor slap pocket.',
    accentColor: '#38BDF8',
    composition: makeComp('disc-neon-clav', 'Neon Clavinet', 118, 55, 'funk', 'clav', [
      buildBar(
        [0, 3, 6, 10, 14],
        [4, 12],
        [0, 2, 4, 6, 8, 10, 12, 14],
        [15],
        { 0: 0, 2: 5, 3: 0, 6: 4, 10: 2, 12: 3, 14: 4 },
        { 0: 0, 2: 2, 3: 3, 6: 5, 8: 4, 10: 3, 12: 2, 14: 1 }
      ),
      buildBar(
        [0, 3, 6, 10],
        [4, 12, 15],
        [0, 2, 4, 6, 8, 10, 12, 14],
        [7],
        { 0: 0, 3: 0, 6: 1, 8: 2, 10: 3, 12: 4, 14: 5 },
        { 0: 1, 3: 3, 6: 4, 9: 5, 11: 4, 13: 2, 15: 1 }
      ),
      buildBar(
        [0, 3, 6, 10, 14],
        [4, 12],
        [0, 2, 4, 6, 8, 10, 12, 14],
        [15],
        { 0: 0, 2: 5, 3: 0, 6: 4, 10: 2, 12: 3, 14: 4 },
        { 0: 3, 2: 4, 4: 5, 7: 3, 10: 2, 12: 1, 14: 0 }
      ),
      buildBar(
        [0, 2, 6, 10, 14],
        [4, 12, 14],
        [0, 2, 4, 6, 8, 10, 12],
        [13, 15],
        { 0: 0, 4: 2, 6: 3, 8: 4, 10: 5, 12: 3, 14: 1 },
        { 0: 5, 2: 4, 4: 3, 6: 2, 8: 3, 10: 4, 12: 5 }
      ),
    ]),
  },
  {
    id: 'disc-tokyo-drift',
    artist: 'Cassette Ghosts',
    vibe: 'Drift Phonk',
    description: 'High-octane 146 BPM Memphis cowbell anthem with overdriven Phrygian 808s.',
    accentColor: '#EF4444',
    composition: makeComp('disc-tokyo-drift', 'Tokyo Drift 808', 146, 52, 'phonk', 'cowbell', [
      buildBar(
        [0, 3, 6, 10, 14],
        [8],
        [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
        [6, 14],
        { 0: 0, 3: 0, 6: 1, 10: 0, 14: 3 },
        { 0: 0, 3: 2, 6: 4, 8: 5, 10: 4, 12: 2, 14: 1 }
      ),
      buildBar(
        [0, 3, 8, 11],
        [8, 14],
        [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
        [7],
        { 0: 0, 3: 1, 8: 0, 11: 4, 14: 1 },
        { 0: 4, 2: 3, 4: 2, 6: 1, 9: 0, 12: 2, 14: 4 }
      ),
      buildBar(
        [0, 3, 6, 10, 14],
        [8],
        [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
        [6, 14],
        { 0: 0, 3: 0, 6: 1, 10: 0, 14: 3 },
        { 0: 5, 3: 4, 6: 2, 8: 1, 10: 2, 12: 4, 14: 5 }
      ),
      buildBar(
        [0, 2, 6, 10, 12],
        [8, 12, 14, 15],
        [0, 1, 2, 4, 5, 6, 8, 9, 10, 12, 13, 14],
        [15],
        { 0: 0, 4: 0, 6: 1, 10: 3, 13: 1 },
        { 0: 0, 2: 1, 4: 2, 6: 4, 8: 5, 10: 4, 12: 2, 14: 1 }
      ),
    ]),
  },
  {
    id: 'disc-velvet-wah',
    artist: 'The Pocket Society',
    vibe: 'Wah-Wah Disco',
    description: 'Four-on-the-floor disco pocket layered with bright wah-wah chords and horn rises.',
    accentColor: '#EC4899',
    composition: makeComp('disc-velvet-wah', 'Velvet Wah-Wah', 124, 57, 'funk', 'wah', [
      buildBar(
        [0, 4, 8, 12],
        [4, 12],
        [0, 2, 4, 6, 8, 10, 12, 14],
        [2, 6, 10, 14],
        { 0: 0, 2: 5, 4: 0, 7: 3, 8: 4, 10: 5, 12: 3, 14: 2 },
        { 2: 0, 6: 3, 10: 4, 11: 5, 14: 3 }
      ),
      buildBar(
        [0, 4, 8, 12],
        [4, 12],
        [0, 2, 4, 6, 8, 10, 12, 14],
        [2, 6, 10, 14],
        { 0: 0, 3: 1, 4: 2, 8: 3, 11: 4, 12: 5, 14: 3 },
        { 2: 2, 6: 4, 9: 5, 10: 4, 14: 2 }
      ),
      buildBar(
        [0, 4, 8, 12],
        [4, 12],
        [0, 2, 4, 6, 8, 10, 12, 14],
        [2, 6, 10, 14],
        { 0: 0, 2: 5, 4: 0, 7: 3, 8: 4, 10: 5, 12: 3, 14: 2 },
        { 0: 0, 2: 1, 4: 2, 6: 3, 10: 4, 12: 5, 14: 4 }
      ),
      buildBar(
        [0, 4, 8, 10, 12],
        [4, 12, 14],
        [0, 2, 4, 6, 8, 10, 12],
        [15],
        { 0: 0, 4: 2, 8: 4, 10: 5, 12: 3, 14: 1 },
        { 0: 5, 3: 4, 6: 3, 8: 2, 10: 1, 12: 0, 14: 2 }
      ),
    ]),
  },
  {
    id: 'disc-memphis-trunk',
    artist: 'Southside Sub',
    vibe: 'Half-Time Phonk',
    description: 'Heavy 116 BPM trunk-rattling 808 bounce with eerie dark cowbell phrasing.',
    accentColor: '#DC2626',
    composition: makeComp('disc-memphis-trunk', 'Memphis Trunk', 116, 53, 'phonk', 'cowbell', [
      buildBar(
        [0, 6, 10],
        [8],
        [0, 2, 4, 6, 8, 10, 12, 14, 15],
        [14],
        { 0: 0, 6: 0, 10: 1, 14: 2 },
        { 0: 0, 4: 1, 6: 2, 10: 4, 12: 2, 14: 1 }
      ),
      buildBar(
        [0, 3, 6, 11],
        [8],
        [0, 1, 2, 4, 6, 8, 10, 11, 12, 14],
        [15],
        { 0: 0, 3: 0, 6: 3, 11: 1, 14: 0 },
        { 0: 2, 3: 4, 6: 5, 9: 4, 12: 1, 15: 0 }
      ),
      buildBar(
        [0, 6, 10],
        [8],
        [0, 2, 4, 6, 8, 10, 12, 14, 15],
        [14],
        { 0: 0, 6: 0, 10: 1, 14: 2 },
        { 0: 4, 4: 2, 8: 1, 10: 0, 14: 1 }
      ),
      buildBar(
        [0, 3, 6, 10, 14],
        [8, 14],
        [0, 2, 4, 6, 7, 8, 10, 12, 14, 15],
        [15],
        { 0: 0, 3: 1, 6: 4, 10: 2, 14: 0 },
        { 0: 5, 2: 4, 5: 2, 8: 1, 11: 0, 14: 2 }
      ),
    ]),
  },
  {
    id: 'disc-astro-lead',
    artist: 'Crown Arcade',
    vibe: 'Electro-Funk',
    description: 'High-energy 132 BPM arcade funk lead synth over punchy breakbeat drums.',
    accentColor: '#A855F7',
    composition: makeComp('disc-astro-lead', 'Astro Lead Bounce', 132, 60, 'funk', 'synth', [
      buildBar(
        [0, 2, 10, 11],
        [4, 9, 12],
        [0, 2, 4, 6, 8, 10, 12, 14],
        [7, 15],
        { 0: 0, 2: 0, 6: 3, 8: 4, 10: 5, 14: 3 },
        { 0: 0, 2: 2, 4: 3, 6: 5, 8: 4, 10: 5, 12: 3, 14: 2 }
      ),
      buildBar(
        [0, 3, 10],
        [4, 12, 15],
        [0, 2, 4, 6, 8, 10, 12, 14],
        [15],
        { 0: 0, 4: 2, 8: 3, 10: 4, 12: 2, 14: 1 },
        { 0: 1, 2: 3, 4: 4, 6: 5, 10: 4, 12: 2, 14: 0 }
      ),
      buildBar(
        [0, 2, 10, 11],
        [4, 9, 12],
        [0, 2, 4, 6, 8, 10, 12, 14],
        [7, 15],
        { 0: 0, 2: 0, 6: 3, 8: 4, 10: 5, 14: 3 },
        { 0: 3, 3: 4, 6: 5, 8: 3, 10: 2, 12: 1, 14: 0 }
      ),
      buildBar(
        [0, 3, 6, 10, 14],
        [4, 7, 12, 15],
        [0, 2, 4, 6, 8, 10, 12],
        [15],
        { 0: 0, 4: 1, 8: 2, 12: 4, 14: 5 },
        { 0: 0, 2: 1, 4: 2, 6: 3, 8: 4, 10: 5, 12: 4, 14: 5 }
      ),
    ]),
  },
  {
    id: 'disc-chrome-highway',
    artist: 'Midnight Redline',
    vibe: 'Phonk Synth',
    description: 'Razor-sharp 152 BPM highway runner with dark synth melodies and crisp snare hits.',
    accentColor: '#F43F5E',
    composition: makeComp('disc-chrome-highway', 'Chrome Highway', 152, 52, 'phonk', 'synth', [
      buildBar(
        [0, 3, 8, 11],
        [4, 12],
        [0, 1, 2, 4, 5, 6, 8, 9, 10, 12, 13, 14],
        [3, 11],
        { 0: 0, 4: 5, 8: 1, 11: 3, 14: 0 },
        { 0: 0, 2: 1, 4: 4, 6: 2, 8: 5, 10: 4, 12: 2, 14: 1 }
      ),
      buildBar(
        [0, 3, 8, 11],
        [4, 12, 15],
        [0, 1, 2, 4, 5, 6, 8, 9, 10, 12, 13, 14],
        [7, 15],
        { 0: 0, 4: 2, 8: 1, 12: 3, 14: 1 },
        { 0: 4, 2: 5, 4: 4, 6: 2, 8: 1, 10: 0, 12: 1, 14: 2 }
      ),
      buildBar(
        [0, 3, 8, 11],
        [4, 12],
        [0, 1, 2, 4, 5, 6, 8, 9, 10, 12, 13, 14],
        [3, 11],
        { 0: 0, 4: 5, 8: 1, 11: 3, 14: 0 },
        { 0: 2, 2: 4, 4: 5, 6: 4, 8: 2, 10: 1, 12: 0, 14: 1 }
      ),
      buildBar(
        [0, 2, 6, 10, 14],
        [4, 12, 14, 15],
        [0, 2, 4, 6, 8, 10, 12, 14],
        [15],
        { 0: 0, 3: 0, 6: 1, 10: 4, 14: 1 },
        { 0: 5, 2: 4, 4: 2, 6: 1, 8: 0, 10: 1, 12: 2, 14: 4 }
      ),
    ]),
  },
];
