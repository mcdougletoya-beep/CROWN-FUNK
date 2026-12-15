export type GameState =
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'PAUSED'
  | 'ROUND_SUMMARY'
  | 'GAME_OVER';

export type AppView = 'battle' | 'discover' | 'music' | 'mixer' | 'bass' | 'avatar' | 'poses' | 'profile';

export interface PlayerProfile {
  displayName: string;
  tagline: string;
  favoriteGenre: 'funk' | 'phonk';
}

export type AvatarBodyShape = 'oval' | 'round' | 'cube' | 'shield' | 'blobby' | 'seed' | 'noob';
export type AvatarTopStyle =
  | 'crown'
  | 'berryleaf'
  | 'spiky'
  | 'curly'
  | 'bob'
  | 'mohawk'
  | 'headphones'
  | 'beanie'
  | 'cap'
  | 'none';
export type AvatarEyeStyle = 'classic' | 'cool' | 'hyped' | 'cute' | 'starry' | 'happy' | 'roblox';
export type AvatarMouthStyle = 'classic' | 'dot';
export type AvatarAccessory = 'none' | 'blush' | 'chain' | 'bandaid';

export interface AvatarConfig {
  bodyShape: AvatarBodyShape;
  bodyColor: string;
  topStyle: AvatarTopStyle;
  topColor: string;
  eyeStyle: AvatarEyeStyle;
  mouthStyle?: AvatarMouthStyle;
  sunglasses: boolean;
  showMic: boolean;
  accessory?: AvatarAccessory;
}

export interface SavedAvatar {
  id: string;
  name: string;
  config: AvatarConfig;
  createdAt: number;
}

export type Lane = 0 | 1 | 2 | 3; // 0: Left, 1: Down, 2: Up, 3: Right

export type CharacterPose =
  | 'idle'
  | 'left'
  | 'down'
  | 'up'
  | 'right'
  | 'miss'
  | 'victory';

export type Difficulty = 'Easy' | 'Normal' | 'Hard';

export type JudgmentKind = 'Sick!' | 'Good' | 'Bad' | 'Miss';

export type OpponentId = 'metronome' | 'vinyl' | 'speaker' | 'phonk' | 'custom';

export type TrackGenre = 'funk' | 'phonk';

export interface NoteData {
  id: string;
  time: number; // seconds from song start
  lane: Lane;
  duration: number; // 0 for tap note, >0 for hold note
  side: 'opponent' | 'player';
  pitchOffset: number; // semitones relative to track root
  hit?: boolean;
  missed?: boolean;
  holding?: boolean;
}

export interface TrackDefinition {
  id: string;
  title: string;
  subtitle: string;
  genre: TrackGenre;
  bpm: number;
  durationSec: number;
  rootMidi: number;
  scale: number[];
  opponentId: OpponentId;
  opponentName: string;
  accentColor: string;
  customGrooveId?: string;
  customMusicId?: string;
}

export interface TrackRecord {
  bestScore: number;
  bestAccuracy: number;
  maxCombo: number;
  rank: string;
}

export type DrumPatternId =
  | 'none'
  | 'pocket'
  | 'disco'
  | 'breakbeat'
  | 'halftime'
  | 'phonk'
  | 'drift';

export type BassPatternId =
  | 'none'
  | 'slap'
  | 'rubber'
  | 'bootsy'
  | 'moog'
  | 'sub808'
  | 'glide808'
  | 'generated';

export type GuitarPatternId =
  | 'none'
  | 'chicka'
  | 'chop'
  | 'skank'
  | 'lick'
  | 'cowbell'
  | 'darkriff';

export type KeysPatternId =
  | 'none'
  | 'clav'
  | 'horns'
  | 'rhodes'
  | 'lead'
  | 'bells'
  | 'phonkpad';

export type StemCategory = 'drums' | 'bass' | 'guitar' | 'keys';

export interface StemChannelState {
  pattern: string;
  volume: number; // 0..1
  muted: boolean;
  solo: boolean;
}

export interface CustomGrooveConfig {
  id: string;
  name: string;
  bpm: number;
  swing: number; // 0..0.4
  rootMidi: number;
  drums: StemChannelState & { pattern: DrumPatternId };
  bass: StemChannelState & { pattern: BassPatternId };
  guitar: StemChannelState & { pattern: GuitarPatternId };
  keys: StemChannelState & { pattern: KeysPatternId };
  generatedBass?: GeneratedBassGroove;
  createdAt: number;
}

export type BassArticulation = 'slap' | 'pop' | 'finger' | 'ghost' | 'slide';

export type BassScaleId =
  | 'minorPentatonic'
  | 'dorian'
  | 'mixolydian'
  | 'blues'
  | 'phrygian';

export type BassGrooveStyleId =
  | 'slapPocket'
  | 'bootsyBounce'
  | 'discoOctave'
  | 'grahamThump'
  | 'synthFunk';

export interface BassStepEvent {
  step: number; // 0..15
  active: boolean;
  scaleDegree: number;
  octaveOffset: -1 | 0 | 1;
  articulation: BassArticulation;
  accent: number; // 0.35..1.0
  durSteps: number; // 0.5..3.5
}

export interface BassGeneratorParams {
  style: BassGrooveStyleId;
  scale: BassScaleId;
  rootMidi: number;
  bpm: number;
  swing: number;
  syncopation: number;
  slapRatio: number;
  popRatio: number;
  ghostDensity: number;
  octaveJump: number;
  slapPunch: number;
  popSnap: number;
  seed: number;
}

export interface GeneratedBassGroove {
  id: string;
  name: string;
  params: BassGeneratorParams;
  steps: BassStepEvent[];
  createdAt: number;
}

export type MusicKitStyle = 'funk' | 'phonk';
export type MusicLeadTimbre = 'clav' | 'wah' | 'cowbell' | 'synth';

export interface MusicBarPattern {
  kick: boolean[]; // 16 steps
  snare: boolean[]; // 16 steps
  hat: boolean[]; // 16 steps
  openHat: boolean[]; // 16 steps
  bass: (number | null)[]; // 16 steps, scale degree index 0..5 or null
  melody: (number | null)[]; // 16 steps, scale degree index 0..5 or null
}

export interface MusicComposition {
  id: string;
  title: string;
  bpm: number;
  rootMidi: number;
  kit: MusicKitStyle;
  leadTimbre: MusicLeadTimbre;
  bars: MusicBarPattern[]; // 4 bars
  createdAt: number;
}
