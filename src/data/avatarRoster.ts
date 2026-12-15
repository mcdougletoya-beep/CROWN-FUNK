import {
  AvatarAccessory,
  AvatarBodyShape,
  AvatarConfig,
  AvatarEyeStyle,
  AvatarMouthStyle,
  AvatarTopStyle,
} from '../types/game';
import {
  BLOPPYASBERRY_AVATAR_CONFIG,
  DEFAULT_AVATAR_CONFIG,
  NOOB_ROBLOX_AVATAR_CONFIG,
  SEED_AVATAR_CONFIG,
  TOMBERRY_AVATAR_CONFIG,
  TOMBERRY_BLUE_AVATAR_CONFIG,
  TOMBERRY_BLUE_HAIR_AVATAR_CONFIG,
} from '../components/CrownCharacter';

export interface RosterAvatarEntry {
  id: string;
  number: number;
  code: string;
  name: string;
  config: AvatarConfig;
}

const SHAPES: AvatarBodyShape[] = ['oval', 'blobby', 'seed', 'round', 'cube', 'shield', 'noob'];
const TOP_STYLES: AvatarTopStyle[] = [
  'crown',
  'berryleaf',
  'spiky',
  'curly',
  'bob',
  'mohawk',
  'headphones',
  'beanie',
  'cap',
  'none',
];
const EYES: AvatarEyeStyle[] = ['classic', 'happy', 'cool', 'hyped', 'cute', 'starry', 'roblox'];
const MOUTHS: AvatarMouthStyle[] = ['classic', 'dot'];
const ACCESSORIES: AvatarAccessory[] = ['none', 'blush', 'chain', 'bandaid'];

const BODY_PALETTE = [
  { hex: '#00B4FF', word: 'Cyan' },
  { hex: '#2563EB', word: 'Tomberry' },
  { hex: '#0EA5E9', word: 'Sky' },
  { hex: '#F8CE6A', word: 'Butter' },
  { hex: '#F5CD30', word: 'Noob' },
  { hex: '#EC4899', word: 'Berry' },
  { hex: '#EF4444', word: 'Crimson' },
  { hex: '#10B981', word: 'Emerald' },
  { hex: '#A855F7', word: 'Violet' },
  { hex: '#F97316', word: 'Solar' },
  { hex: '#14B8A6', word: 'Mint' },
  { hex: '#F59E0B', word: 'Amber' },
  { hex: '#6366F1', word: 'Indigo' },
  { hex: '#F43F5E', word: 'Rose' },
  { hex: '#84CC16', word: 'Lime' },
  { hex: '#06B6D4', word: 'Aqua' },
];

const TOP_PALETTE = [
  '#0088FF',
  '#2563EB',
  '#0077E6',
  '#38BDF8',
  '#10B981',
  '#16A34A',
  '#F59E0B',
  '#F43F5E',
  '#8B5CF6',
  '#EC4899',
  '#1E293B',
  '#F97316',
  '#14B8A6',
  '#EF4444',
];

const STYLE_NOUNS: Record<AvatarTopStyle, string> = {
  crown: 'Crown',
  berryleaf: 'Berry',
  spiky: 'Spikes',
  curly: 'Puff',
  bob: 'Bob',
  mohawk: 'Mohawk',
  headphones: 'DJ',
  beanie: 'Beanie',
  cap: 'Cap',
  none: 'Core',
};

const SHAPE_TAGS: Record<AvatarBodyShape, string> = {
  oval: 'Groover',
  blobby: 'Blobby',
  seed: 'Seed',
  round: 'Orb',
  cube: 'Cube',
  shield: 'Knight',
  noob: 'Blox',
};

const FEATURED_STARTERS: Array<{ name: string; config: AvatarConfig }> = [
  { name: 'Blue Crown', config: DEFAULT_AVATAR_CONFIG },
  { name: 'Bloppyasberry', config: BLOPPYASBERRY_AVATAR_CONFIG },
  { name: 'Tomberry', config: TOMBERRY_AVATAR_CONFIG },
  { name: 'Tomberry Blue', config: TOMBERRY_BLUE_AVATAR_CONFIG },
  { name: 'Tomberry Blue Hair', config: TOMBERRY_BLUE_HAIR_AVATAR_CONFIG },
  { name: 'Noob Roblox', config: NOOB_ROBLOX_AVATAR_CONFIG },
  { name: 'Butter Seed', config: SEED_AVATAR_CONFIG },
];

function hashStep(n: number): number {
  let x = (n + 0x9e3779b9) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
  return (x ^ (x >>> 16)) >>> 0;
}

export function buildAvatarRoster(count = 2000): RosterAvatarEntry[] {
  const list: RosterAvatarEntry[] = [];

  for (let i = 0; i < count; i++) {
    const num = i + 1;
    const code = `#${String(num).padStart(4, '0')}`;

    if (i < FEATURED_STARTERS.length) {
      const starter = FEATURED_STARTERS[i];
      list.push({
        id: `roster-${num}`,
        number: num,
        code,
        name: starter.name,
        config: { ...starter.config },
      });
      continue;
    }

    const h1 = hashStep(num * 17 + 3);
    const h2 = hashStep(num * 31 + 11);
    const h3 = hashStep(num * 53 + 29);

    const bodyShape = SHAPES[(i + (h1 % SHAPES.length)) % SHAPES.length];
    const bodyPick = BODY_PALETTE[(Math.floor(i / SHAPES.length) + (h1 >> 4)) % BODY_PALETTE.length];
    const topStyle = TOP_STYLES[(Math.floor(i / 3) + (h2 % TOP_STYLES.length)) % TOP_STYLES.length];
    const topColor = TOP_PALETTE[(h2 >> 5) % TOP_PALETTE.length];
    const eyeStyle = EYES[(h2 >> 11) % EYES.length];
    const mouthStyle = MOUTHS[(h3 >> 2) % MOUTHS.length];
    const accessory = ACCESSORIES[(h3 >> 6) % ACCESSORIES.length];
    const sunglasses = (h3 & 7) === 0;
    const showMic = (h3 & 15) !== 1;

    const name = `${bodyPick.word} ${STYLE_NOUNS[topStyle]} ${SHAPE_TAGS[bodyShape]}`;

    list.push({
      id: `roster-${num}`,
      number: num,
      code,
      name,
      config: {
        bodyShape,
        bodyColor: bodyPick.hex,
        topStyle,
        topColor,
        eyeStyle,
        mouthStyle,
        sunglasses,
        showMic,
        accessory,
      },
    });
  }

  return list;
}

export const AVATAR_ROSTER_2000: RosterAvatarEntry[] = buildAvatarRoster(2000);
export const AVATAR_ROSTER_1000: RosterAvatarEntry[] = AVATAR_ROSTER_2000.slice(0, 1000);
