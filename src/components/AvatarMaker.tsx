import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AvatarAccessory,
  AvatarBodyShape,
  AvatarConfig,
  AvatarEyeStyle,
  AvatarMouthStyle,
  AvatarTopStyle,
  CharacterPose,
  SavedAvatar,
} from '../types/game';
import {
  BLOPPYASBERRY_AVATAR_CONFIG,
  CrownCharacter,
  DEFAULT_AVATAR_CONFIG,
  SEED_AVATAR_CONFIG,
  TOMBERRY_AVATAR_CONFIG,
  TOMBERRY_BLUE_AVATAR_CONFIG,
  TOMBERRY_BLUE_HAIR_AVATAR_CONFIG,
  NOOB_ROBLOX_AVATAR_CONFIG,
  VERITY_AVATAR_CONFIG,
} from './CrownCharacter';
import { AVATAR_ROSTER_2000 } from '../data/avatarRoster';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Grid3x3,
  Play,
  Plus,
  RotateCcw,
  Save,
  Search,
  Shuffle,
  Trash2,
  UserCheck,
} from 'lucide-react';

interface AvatarMakerProps {
  avatar: AvatarConfig;
  youAvatar?: AvatarConfig;
  playerName?: string;
  openVaultNonce?: number;
  savedAvatars: SavedAvatar[];
  onChange: (next: AvatarConfig) => void;
  onSetAsYou?: (next: AvatarConfig) => void;
  onSaveAvatar: (entry: SavedAvatar) => void;
  onDeleteAvatar: (id: string) => void;
  onBattleWithAvatar: () => void;
}

const BODY_SHAPES: Array<{ id: AvatarBodyShape; label: string }> = [
  { id: 'oval', label: 'Classic Oval' },
  { id: 'blobby', label: 'Blobby Berry' },
  { id: 'seed', label: 'Seed' },
  { id: 'round', label: 'Round' },
  { id: 'cube', label: 'Rounded Cube' },
  { id: 'shield', label: 'Badge Shield' },
  { id: 'noob', label: 'Roblox Noob' },
];

export const TOP_STYLES: Array<{ id: AvatarTopStyle; label: string }> = [
  { id: 'crown', label: '3-Point Crown' },
  { id: 'berryleaf', label: 'Berry Leaf' },
  { id: 'spiky', label: 'Spiky Hair' },
  { id: 'curly', label: 'Curly Puff' },
  { id: 'bob', label: 'Sleek Bob' },
  { id: 'mohawk', label: 'Punk Mohawk' },
  { id: 'headphones', label: 'DJ Headphones' },
  { id: 'beanie', label: 'Beanie' },
  { id: 'cap', label: 'Street Cap' },
  { id: 'none', label: 'None' },
];

const EYE_STYLES: Array<{ id: AvatarEyeStyle; label: string }> = [
  { id: 'classic', label: 'Classic Tilted' },
  { id: 'roblox', label: 'Roblox Classic' },
  { id: 'happy', label: 'Happy Arches' },
  { id: 'cool', label: 'Cool' },
  { id: 'hyped', label: 'Hyped' },
  { id: 'cute', label: 'Cute' },
  { id: 'starry', label: 'Starry' },
];

const MOUTH_STYLES: Array<{ id: AvatarMouthStyle; label: string }> = [
  { id: 'classic', label: 'Classic Smile' },
  { id: 'dot', label: 'Seed Dot' },
];

const ACCESSORIES: Array<{ id: AvatarAccessory; label: string }> = [
  { id: 'none', label: 'None' },
  { id: 'blush', label: 'Cheek Blush' },
  { id: 'chain', label: 'Gold Chain' },
  { id: 'bandaid', label: 'Band-Aid' },
];

const BODY_COLORS = [
  { hex: '#00B4FF', label: 'Cyan Blue' },
  { hex: '#F5CD30', label: 'Noob Yellow' },
  { hex: '#2563EB', label: 'Tomberry Blue' },
  { hex: '#F8CE6A', label: 'Butter Gold' },
  { hex: '#EC4899', label: 'Berry Pink' },
  { hex: '#A855F7', label: 'Violet' },
  { hex: '#EF4444', label: 'Crimson' },
  { hex: '#10B981', label: 'Emerald' },
];

const BLUE_HAIR_STYLES: AvatarTopStyle[] = ['spiky', 'curly', 'bob', 'mohawk'];

const TOP_COLORS = [
  { hex: '#0088FF', label: 'Electric Blue' },
  { hex: '#2563EB', label: 'Tomberry Blue' },
  { hex: '#0077E6', label: 'Royal Blue' },
  { hex: '#10B981', label: 'Emerald Leaf' },
  { hex: '#F59E0B', label: 'Gold' },
  { hex: '#F43F5E', label: 'Rose' },
  { hex: '#1E293B', label: 'Midnight' },
  { hex: '#8B5CF6', label: 'Indigo' },
];

const PREVIEW_POSES: Array<{ id: CharacterPose; label: string }> = [
  { id: 'idle', label: 'Idle' },
  { id: 'left', label: 'Left' },
  { id: 'down', label: 'Down' },
  { id: 'up', label: 'Up' },
  { id: 'right', label: 'Right' },
  { id: 'victory', label: 'Victory' },
];

export const AvatarMaker: React.FC<AvatarMakerProps> = ({
  avatar,
  youAvatar,
  playerName,
  openVaultNonce = 0,
  savedAvatars,
  onChange,
  onSetAsYou,
  onSaveAvatar,
  onDeleteAvatar,
  onBattleWithAvatar,
}) => {
  const [avatarName, setAvatarName] = useState('My Custom Crown');
  const [seedInput, setSeedInput] = useState('crown-funk-01');
  const [previewPose, setPreviewPose] = useState<CharacterPose>('idle');
  const [statusMsg, setStatusMsg] = useState('');
  const [vaultSearch, setVaultSearch] = useState('');
  const [vaultShape, setVaultShape] = useState<'all' | AvatarBodyShape>('all');
  const [vaultTop, setVaultTop] = useState<'all' | AvatarTopStyle>('all');
  const [vaultPage, setVaultPage] = useState(1);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const vaultRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (openVaultNonce > 0 && vaultRef.current) {
      vaultRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [openVaultNonce]);

  const PAGE_SIZE = 24;

  const filteredRoster = useMemo(() => {
    const q = vaultSearch.trim().toLowerCase();
    return AVATAR_ROSTER_2000.filter((entry) => {
      if (vaultShape !== 'all' && entry.config.bodyShape !== vaultShape) return false;
      if (vaultTop !== 'all' && entry.config.topStyle !== vaultTop) return false;
      if (!q) return true;
      return (
        entry.name.toLowerCase().includes(q) ||
        entry.code.toLowerCase().includes(q) ||
        String(entry.number) === q.replace(/^#/, '') ||
        entry.config.bodyShape.includes(q) ||
        entry.config.topStyle.includes(q)
      );
    });
  }, [vaultSearch, vaultShape, vaultTop]);

  const totalVaultPages = Math.max(1, Math.ceil(filteredRoster.length / PAGE_SIZE));
  const safeVaultPage = Math.min(vaultPage, totalVaultPages);
  const pagedRoster = useMemo(() => {
    const start = (safeVaultPage - 1) * PAGE_SIZE;
    return filteredRoster.slice(start, start + PAGE_SIZE);
  }, [filteredRoster, safeVaultPage]);

  const handlePickRandomFrom1000 = () => {
    const pick = AVATAR_ROSTER_2000[Math.floor(Math.random() * AVATAR_ROSTER_2000.length)];
    onChange({ ...pick.config });
    setAvatarName(`${pick.name} ${pick.code}`);
    setVaultSearch('');
    setVaultShape('all');
    setVaultTop('all');
    setVaultPage(Math.ceil(pick.number / PAGE_SIZE));
    flash(`Equipped ${pick.code} ${pick.name}`);
  };

  const flash = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg((prev) => (prev === msg ? '' : prev)), 2800);
  };

  const applySeed = (rawSeed: string) => {
    const clean = rawSeed.trim() || 'crown-funk';
    let h = 2166136261;
    for (let i = 0; i < clean.length; i++) {
      h ^= clean.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const nextRand = () => {
      h ^= h << 13;
      h ^= h >>> 17;
      h ^= h << 5;
      return (h >>> 0) / 4294967296;
    };
    const pick = <T,>(arr: T[]) => arr[Math.floor(nextRand() * arr.length)];
    onChange({
      bodyShape: pick(BODY_SHAPES).id,
      bodyColor: pick(BODY_COLORS).hex,
      topStyle: pick(TOP_STYLES).id,
      topColor: pick(TOP_COLORS).hex,
      eyeStyle: pick(EYE_STYLES).id,
      mouthStyle: nextRand() < 0.25 ? 'dot' : 'classic',
      sunglasses: nextRand() < 0.22,
      showMic: nextRand() < 0.85,
      accessory: pick(ACCESSORIES).id,
    });
    setAvatarName(clean.slice(0, 24));
    flash(`Generated avatar from seed "${clean}"`);
  };

  const handleRandomize = () => {
    const nextSeed = `seed-${Math.random().toString(36).slice(2, 7)}`;
    setSeedInput(nextSeed);
    applySeed(nextSeed);
  };

  const handleCreateNew = () => {
    const num = savedAvatars.length + 1;
    setAvatarName(`Stage Avatar ${num}`);
    handleRandomize();
  };

  const handleSaveToCollection = () => {
    const cleanName = avatarName.trim() || `Avatar ${savedAvatars.length + 1}`;
    const existing = savedAvatars.find(
      (a) => a.name.toLowerCase() === cleanName.toLowerCase()
    );
    const entry: SavedAvatar = {
      id: existing ? existing.id : `av-${Date.now()}`,
      name: cleanName,
      config: { ...avatar },
      createdAt: Date.now(),
    };
    onSaveAvatar(entry);
    flash(`Saved "${cleanName}" to your avatars`);
  };

  const handleReset = () => {
    onChange(DEFAULT_AVATAR_CONFIG);
    setAvatarName('Blue Crown');
    setPreviewPose('idle');
    flash('Restored classic Blue Crown avatar');
  };

  const handleExportSvg = () => {
    const svgEl = svgRef.current;
    if (!svgEl) return;
    const serializer = new XMLSerializer();
    const raw = serializer.serializeToString(svgEl);
    const blob = new Blob([raw], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(avatarName.trim() || 'crown-funk-avatar').toLowerCase().replace(/\s+/g, '-')}-${previewPose}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    flash('Downloaded SVG avatar');
  };

  const handleExportPng = () => {
    const svgEl = svgRef.current;
    if (!svgEl) return;
    const serializer = new XMLSerializer();
    const raw = serializer.serializeToString(svgEl);
    const svgBlob = new Blob([raw], { type: 'image/svg+xml;charset=utf-8' });
    const svgUrl = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 554;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((pngBlob) => {
          if (!pngBlob) return;
          const pngUrl = URL.createObjectURL(pngBlob);
          const a = document.createElement('a');
          a.href = pngUrl;
          a.download = `${(avatarName.trim() || 'crown-funk-avatar').toLowerCase().replace(/\s+/g, '-')}-${previewPose}.png`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          URL.revokeObjectURL(pngUrl);
          flash('Downloaded PNG avatar');
        }, 'image/png');
      }
      URL.revokeObjectURL(svgUrl);
    };
    img.src = svgUrl;
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Live Avatar Canvas Preview */}
        <div className="lg:col-span-5 bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-sm dark:shadow-none">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Create an Avatar</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Build custom characters, save them to your roster, and battle with them live.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => vaultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-50 dark:bg-sky-500/15 hover:bg-sky-100 dark:hover:bg-sky-500/25 border border-sky-500/35 text-xs font-semibold text-sky-700 dark:text-sky-200 transition-colors whitespace-nowrap"
              >
                <Grid3x3 className="w-3.5 h-3.5" />
                2,000 Vault
              </button>
              <button
                type="button"
                onClick={handleCreateNew}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-white/15 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                New
              </button>
              <button
                type="button"
                onClick={handleRandomize}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-white/15 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap"
              >
                <Shuffle className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                Random
              </button>
            </div>
          </div>

          <div className="my-5 py-4 flex items-center justify-center relative">
            <div
              className="absolute w-56 h-56 rounded-full blur-2xl pointer-events-none opacity-25"
              style={{ backgroundColor: avatar.bodyColor }}
            />
            <CrownCharacter
              pose={previewPose}
              size={250}
              avatar={avatar}
              svgRef={svgRef}
            />
          </div>

          <div className="space-y-4">
            {/* Avatar Name, Save & Set as You */}
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={avatarName}
                onChange={(e) => setAvatarName(e.target.value)}
                maxLength={32}
                placeholder="Name your avatar..."
                aria-label="Avatar name"
                className="flex-1 min-w-[140px] bg-slate-50 dark:bg-[#0B1020] border border-slate-200 dark:border-white/15 rounded-xl px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-sky-500 dark:focus:border-sky-400"
              />
              {onSetAsYou && (
                <button
                  type="button"
                  onClick={() => {
                    onSetAsYou({ ...avatar });
                    flash(`Updated "You" avatar${playerName ? ` (${playerName})` : ''}`);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  Set as You
                </button>
              )}
              <button
                type="button"
                onClick={handleSaveToCollection}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <Save className="w-3.5 h-3.5" />
                Save Avatar
              </button>
            </div>

            {/* Pose Preview Switch */}
            <div>
              <span className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                Preview Pose
              </span>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                {PREVIEW_POSES.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPreviewPose(p.id)}
                    className={`py-1.5 px-2 rounded-lg text-xs font-medium border transition-colors ${
                      previewPose === p.id
                        ? 'bg-sky-500 text-slate-950 border-sky-500 font-semibold'
                        : 'bg-slate-100 dark:bg-[#0B1020] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/25'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Export & Stage CTA */}
            <div className="pt-3 border-t border-slate-200 dark:border-white/10 space-y-2.5">
              <button
                type="button"
                onClick={onBattleWithAvatar}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                Use Avatar in Battle
              </button>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={handleExportPng}
                  className="inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-white/15 text-xs font-medium text-slate-800 dark:text-slate-200 transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  PNG
                </button>
                <button
                  type="button"
                  onClick={handleExportSvg}
                  className="inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-white/15 text-xs font-medium text-slate-800 dark:text-slate-200 transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                  SVG
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-white/15 text-xs font-medium text-slate-800 dark:text-slate-200 transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                  Reset
                </button>
              </div>
              {statusMsg && (
                <p className="text-xs font-medium text-sky-700 dark:text-sky-300">{statusMsg}</p>
              )}
            </div>
          </div>
        </div>

        {/* Customization Controls */}
        <div className="lg:col-span-7 bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-2xl p-6 sm:p-8 space-y-5 shadow-sm dark:shadow-none">
          {/* Quick Character Presets + Seed Generator */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Character Presets &amp; Seed Generator</h2>
              {youAvatar && (
                <button
                  type="button"
                  onClick={() => {
                    onChange({ ...youAvatar });
                    setAvatarName(playerName || 'You');
                    flash(`Loaded your personal "You" avatar`);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-sky-50 dark:bg-sky-500/15 hover:bg-sky-100 dark:hover:bg-sky-500/25 border border-sky-500/40 text-xs font-semibold text-sky-700 dark:text-sky-200 transition-colors whitespace-nowrap"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-black/20 shrink-0"
                    style={{ backgroundColor: youAvatar.bodyColor }}
                  />
                  You{playerName ? ` (${playerName})` : ''}
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  onChange(DEFAULT_AVATAR_CONFIG);
                  setAvatarName('Classic Blue Crown');
                  flash('Loaded Classic Blue Crown');
                }}
                className={`flex items-center justify-between py-2.5 px-2.5 rounded-xl border text-xs font-semibold transition-colors ${
                  avatar.bodyShape === 'oval' && avatar.bodyColor === '#00B4FF' && avatar.topStyle === 'crown'
                    ? 'bg-sky-50 dark:bg-sky-500/15 border-sky-500 dark:border-sky-400 text-slate-900 dark:text-white'
                    : 'bg-slate-50 dark:bg-[#0B1020] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/25'
                }`}
              >
                <span className="flex items-center gap-1.5 truncate">
                  <span className="w-3.5 h-3.5 rounded-full bg-[#00B4FF] border border-black/20 shrink-0" />
                  <span className="truncate">Blue Crown</span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onChange(BLOPPYASBERRY_AVATAR_CONFIG);
                  setAvatarName('Bloppyasberry');
                  flash('Loaded Bloppyasberry Avatar');
                }}
                className={`flex items-center justify-between py-2.5 px-2.5 rounded-xl border text-xs font-semibold transition-colors ${
                  avatar.bodyShape === 'blobby' &&
                  avatar.topStyle === 'berryleaf' &&
                  avatar.bodyColor === '#EC4899'
                    ? 'bg-pink-50 dark:bg-pink-500/15 border-pink-500 dark:border-pink-400 text-slate-900 dark:text-white'
                    : 'bg-slate-50 dark:bg-[#0B1020] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/25'
                }`}
              >
                <span className="flex items-center gap-1.5 truncate">
                  <span className="w-3.5 h-3.5 rounded-full bg-[#EC4899] border border-black/20 shrink-0" />
                  <span className="truncate">Bloppyasberry</span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onChange(TOMBERRY_AVATAR_CONFIG);
                  setAvatarName('Tomberry');
                  flash('Loaded Tomberry Avatar');
                }}
                className={`flex items-center justify-between py-2.5 px-2.5 rounded-xl border text-xs font-semibold transition-colors ${
                  avatar.bodyShape === 'blobby' &&
                  avatar.topStyle === 'berryleaf' &&
                  avatar.bodyColor === '#EF4444'
                    ? 'bg-rose-50 dark:bg-rose-500/15 border-rose-500 dark:border-rose-400 text-slate-900 dark:text-white'
                    : 'bg-slate-50 dark:bg-[#0B1020] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/25'
                }`}
              >
                <span className="flex items-center gap-1.5 truncate">
                  <span className="w-3.5 h-3.5 rounded-full bg-[#EF4444] border border-black/20 shrink-0" />
                  <span className="truncate">Tomberry</span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onChange(TOMBERRY_BLUE_AVATAR_CONFIG);
                  setAvatarName('Tomberry Blue Circle');
                  flash('Loaded Tomberry Blue Circle Avatar');
                }}
                className={`flex items-center justify-between py-2.5 px-2.5 rounded-xl border text-xs font-semibold transition-colors ${
                  avatar.bodyShape === 'round' &&
                  avatar.topStyle === 'berryleaf' &&
                  avatar.bodyColor === '#2563EB'
                    ? 'bg-blue-50 dark:bg-blue-500/15 border-blue-500 dark:border-blue-400 text-slate-900 dark:text-white'
                    : 'bg-slate-50 dark:bg-[#0B1020] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/25'
                }`}
              >
                <span className="flex items-center gap-1.5 truncate">
                  <span className="w-3.5 h-3.5 rounded-full bg-[#2563EB] border border-black/20 shrink-0" />
                  <span className="truncate">Tomberry Blue</span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onChange(TOMBERRY_BLUE_HAIR_AVATAR_CONFIG);
                  setAvatarName('Tomberry Blue Hair');
                  flash('Loaded Tomberry Blue Hair Avatar');
                }}
                className={`flex items-center justify-between py-2.5 px-2.5 rounded-xl border text-xs font-semibold transition-colors ${
                  avatar.bodyShape === 'round' &&
                  avatar.bodyColor === '#2563EB' &&
                  BLUE_HAIR_STYLES.includes(avatar.topStyle) &&
                  avatar.topColor.toLowerCase() === '#2563eb'
                    ? 'bg-blue-50 dark:bg-blue-500/15 border-blue-500 dark:border-blue-400 text-slate-900 dark:text-white'
                    : 'bg-slate-50 dark:bg-[#0B1020] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/25'
                }`}
              >
                <span className="flex items-center gap-1.5 truncate">
                  <span className="w-3.5 h-3.5 rounded-full bg-gradient-to-br from-[#0088FF] to-[#2563EB] border border-black/20 shrink-0" />
                  <span className="truncate">Tomberry Blue Hair</span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onChange(NOOB_ROBLOX_AVATAR_CONFIG);
                  setAvatarName('Noob Roblox');
                  flash('Loaded Noob Roblox Avatar');
                }}
                className={`flex items-center justify-between py-2.5 px-2.5 rounded-xl border text-xs font-semibold transition-colors ${
                  avatar.bodyShape === 'noob'
                    ? 'bg-yellow-50 dark:bg-yellow-500/15 border-yellow-500 dark:border-yellow-400 text-slate-900 dark:text-white'
                    : 'bg-slate-50 dark:bg-[#0B1020] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/25'
                }`}
              >
                <span className="flex items-center gap-1.5 truncate">
                  <span className="w-3.5 h-3.5 rounded-sm bg-gradient-to-b from-[#F5CD30] via-[#0D69AC] to-[#A4BD47] border border-black/25 shrink-0" />
                  <span className="truncate">Noob Roblox</span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onChange(SEED_AVATAR_CONFIG);
                  setAvatarName('Seed Avatar');
                  flash('Loaded Seed Avatar');
                }}
                className={`flex items-center justify-between py-2.5 px-2.5 rounded-xl border text-xs font-semibold transition-colors ${
                  avatar.bodyShape === 'round' &&
                  avatar.eyeStyle === 'happy' &&
                  avatar.mouthStyle === 'dot'
                    ? 'bg-amber-50 dark:bg-amber-500/15 border-amber-500 dark:border-amber-400 text-slate-900 dark:text-white'
                    : 'bg-slate-50 dark:bg-[#0B1020] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/25'
                }`}
              >
                <span className="flex items-center gap-1.5 truncate">
                  <img
                    src="/assets/aistudio/01a21815-27c5-7e26-8158-cb68b737e109_bf9fdd40.png"
                    alt="Seed Avatar"
                    referrerPolicy="no-referrer"
                    className="w-5 h-5 rounded-full object-contain shrink-0"
                  />
                  <span className="truncate">Seed Avatar</span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onChange(VERITY_AVATAR_CONFIG);
                  setAvatarName('Verity Avatar');
                  flash('Loaded Verity Avatar');
                }}
                className={`flex items-center justify-between py-2.5 px-2.5 rounded-xl border text-xs font-semibold transition-colors ${
                  avatar.bodyShape === 'shield' &&
                  avatar.bodyColor === '#10B981' &&
                  avatar.topStyle === 'bob' &&
                  avatar.eyeStyle === 'starry'
                    ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-500 dark:border-emerald-400 text-slate-900 dark:text-white'
                    : 'bg-slate-50 dark:bg-[#0B1020] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/25'
                }`}
              >
                <span className="flex items-center gap-1.5 truncate">
                  <span className="w-3.5 h-3.5 rounded-full bg-gradient-to-br from-[#10B981] to-[#8B5CF6] border border-black/20 shrink-0" />
                  <span className="truncate">Verity Avatar</span>
                </span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={seedInput}
                onChange={(e) => setSeedInput(e.target.value)}
                placeholder="Enter avatar seed word or code..."
                aria-label="Avatar seed"
                className="flex-1 min-w-[160px] bg-slate-50 dark:bg-[#0B1020] border border-slate-200 dark:border-white/15 rounded-xl px-3 py-2 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-sky-500 dark:focus:border-sky-400"
              />
              <button
                type="button"
                onClick={() => applySeed(seedInput)}
                className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-white/15 text-xs font-semibold text-sky-700 dark:text-sky-300 transition-colors whitespace-nowrap"
              >
                Generate from Seed
              </button>
            </div>
          </div>

          {/* Body Shape */}
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-2.5">Body Shape</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {BODY_SHAPES.map((shape) => (
                <button
                  key={shape.id}
                  type="button"
                  onClick={() => onChange({ ...avatar, bodyShape: shape.id })}
                  className={`py-2.5 px-2.5 rounded-xl text-xs font-medium border transition-colors ${
                    avatar.bodyShape === shape.id
                      ? 'bg-sky-500 text-slate-950 border-sky-500 font-semibold'
                      : 'bg-slate-50 dark:bg-[#0B1020] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/25'
                  }`}
                >
                  {shape.label}
                </button>
              ))}
            </div>
          </div>

          {/* Body Color + Custom Picker */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Body Color</h2>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
                <span>Custom</span>
                <input
                  type="color"
                  value={avatar.bodyColor}
                  onChange={(e) => onChange({ ...avatar, bodyColor: e.target.value })}
                  aria-label="Custom body color"
                  className="w-7 h-7 rounded border border-slate-300 dark:border-white/20 bg-transparent cursor-pointer"
                />
              </label>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {BODY_COLORS.map((c) => {
                const active = avatar.bodyColor.toLowerCase() === c.hex.toLowerCase();
                return (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => onChange({ ...avatar, bodyColor: c.hex })}
                    className={`flex items-center gap-2 py-2 px-2.5 rounded-xl border text-xs font-medium transition-colors ${
                      active
                        ? 'bg-sky-50 dark:bg-sky-500/15 border-sky-500 dark:border-sky-400 text-slate-900 dark:text-white'
                        : 'bg-slate-50 dark:bg-[#0B1020] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/25'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full border border-black/20 shrink-0"
                      style={{ backgroundColor: c.hex }}
                    />
                    <span className="truncate">{c.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hair, Crown & Headwear */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Hair, Crown &amp; Headwear</h2>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const isBlue =
                      avatar.topColor.toLowerCase() === '#0088ff' ||
                      avatar.topColor.toLowerCase() === '#0077e6';
                    const idx = BLUE_HAIR_STYLES.indexOf(avatar.topStyle);
                    const nextStyle =
                      isBlue && idx !== -1
                        ? BLUE_HAIR_STYLES[(idx + 1) % BLUE_HAIR_STYLES.length]
                        : 'spiky';
                    onChange({ ...avatar, topStyle: nextStyle, topColor: '#0088FF' });
                    const label = TOP_STYLES.find((t) => t.id === nextStyle)?.label ?? 'Spiky Hair';
                    flash(`Blue Hair: ${label}`);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
                    BLUE_HAIR_STYLES.includes(avatar.topStyle) &&
                    avatar.topColor.toLowerCase() === '#0088ff'
                      ? 'bg-sky-50 dark:bg-sky-500/20 border-sky-500 dark:border-sky-400 text-sky-700 dark:text-sky-200'
                      : 'bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0088FF] shrink-0" />
                  Blue Hair
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const isTomberryBlue = avatar.topColor.toLowerCase() === '#2563eb';
                    const idx = BLUE_HAIR_STYLES.indexOf(avatar.topStyle);
                    const nextStyle =
                      isTomberryBlue && idx !== -1
                        ? BLUE_HAIR_STYLES[(idx + 1) % BLUE_HAIR_STYLES.length]
                        : BLUE_HAIR_STYLES.includes(avatar.topStyle)
                        ? avatar.topStyle
                        : 'spiky';
                    onChange({ ...avatar, topStyle: nextStyle, topColor: '#2563EB' });
                    const label = TOP_STYLES.find((t) => t.id === nextStyle)?.label ?? 'Spiky Hair';
                    flash(`Tomberry Blue Hair: ${label}`);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
                    BLUE_HAIR_STYLES.includes(avatar.topStyle) &&
                    avatar.topColor.toLowerCase() === '#2563eb'
                      ? 'bg-blue-50 dark:bg-blue-500/20 border-blue-500 dark:border-blue-400 text-blue-700 dark:text-blue-200'
                      : 'bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB] shrink-0" />
                  Tomberry Blue Color
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const idx = TOP_STYLES.findIndex((t) => t.id === avatar.topStyle);
                    const next = TOP_STYLES[(idx + 1) % TOP_STYLES.length];
                    onChange({ ...avatar, topStyle: next.id });
                    flash(`Hair: ${next.label}`);
                  }}
                  className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-white/15 text-xs font-semibold text-sky-700 dark:text-sky-300 transition-colors whitespace-nowrap"
                >
                  Next Hair
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {TOP_STYLES.map((style) => (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => onChange({ ...avatar, topStyle: style.id })}
                  className={`py-2 px-2.5 rounded-xl text-xs font-medium border transition-colors ${
                    avatar.topStyle === style.id
                      ? 'bg-sky-500 text-slate-950 border-sky-500 font-semibold'
                      : 'bg-slate-50 dark:bg-[#0B1020] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/25'
                  }`}
                >
                  {style.label}
                </button>
              ))}
            </div>
          </div>

          {/* Headwear Color + Custom Picker */}
          {avatar.topStyle !== 'none' && (
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">Hair / Headwear Color</h2>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
                  <span>Custom</span>
                  <input
                    type="color"
                    value={avatar.topColor}
                    onChange={(e) => onChange({ ...avatar, topColor: e.target.value })}
                    aria-label="Custom headwear color"
                    className="w-7 h-7 rounded border border-slate-300 dark:border-white/20 bg-transparent cursor-pointer"
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {TOP_COLORS.map((c) => {
                  const active = avatar.topColor.toLowerCase() === c.hex.toLowerCase();
                  return (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => onChange({ ...avatar, topColor: c.hex })}
                      className={`flex items-center gap-2 py-2 px-2.5 rounded-xl border text-xs font-medium transition-colors ${
                        active
                          ? 'bg-sky-50 dark:bg-sky-500/15 border-sky-500 dark:border-sky-400 text-slate-900 dark:text-white'
                          : 'bg-slate-50 dark:bg-[#0B1020] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/25'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-black/20 shrink-0"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span className="truncate">{c.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Eye & Mouth Styles */}
          <div className="space-y-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-2.5">Eyes &amp; Expression</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {EYE_STYLES.map((eye) => (
                  <button
                    key={eye.id}
                    type="button"
                    onClick={() => onChange({ ...avatar, eyeStyle: eye.id })}
                    className={`py-2 px-2 rounded-xl text-xs font-medium border transition-colors ${
                      avatar.eyeStyle === eye.id
                        ? 'bg-sky-500 text-slate-950 border-sky-500 font-semibold'
                        : 'bg-slate-50 dark:bg-[#0B1020] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/25'
                    }`}
                  >
                    {eye.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-2">Mouth Style</h2>
              <div className="grid grid-cols-2 gap-2">
                {MOUTH_STYLES.map((m) => {
                  const active = (avatar.mouthStyle ?? 'classic') === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onChange({ ...avatar, mouthStyle: m.id })}
                      className={`py-2 px-3 rounded-xl text-xs font-medium border transition-colors ${
                        active
                          ? 'bg-sky-500 text-slate-950 border-sky-500 font-semibold'
                          : 'bg-slate-50 dark:bg-[#0B1020] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/25'
                      }`}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Face & Neck Accessories + Stage Gear */}
          <div className="pt-2 border-t border-slate-200 dark:border-white/10 space-y-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-2">Accessories</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {ACCESSORIES.map((acc) => {
                  const active = (avatar.accessory ?? 'none') === acc.id;
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => onChange({ ...avatar, accessory: acc.id })}
                      className={`py-2 px-3 rounded-xl text-xs font-medium border transition-colors ${
                        active
                          ? 'bg-sky-500 text-slate-950 border-sky-500 font-semibold'
                          : 'bg-slate-50 dark:bg-[#0B1020] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/25'
                      }`}
                    >
                      {acc.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onChange({ ...avatar, sunglasses: !avatar.sunglasses })}
                className={`py-2.5 px-4 rounded-xl border text-xs font-semibold transition-colors ${
                  avatar.sunglasses
                    ? 'bg-sky-50 dark:bg-sky-500/20 border-sky-500 dark:border-sky-400 text-sky-800 dark:text-sky-200'
                    : 'bg-slate-50 dark:bg-[#0B1020] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300'
                }`}
              >
                Sunglasses: {avatar.sunglasses ? 'On' : 'Off'}
              </button>
              <button
                type="button"
                onClick={() => onChange({ ...avatar, showMic: !avatar.showMic })}
                className={`py-2.5 px-4 rounded-xl border text-xs font-semibold transition-colors ${
                  avatar.showMic
                    ? 'bg-sky-50 dark:bg-sky-500/20 border-sky-500 dark:border-sky-400 text-sky-800 dark:text-sky-200'
                    : 'bg-slate-50 dark:bg-[#0B1020] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300'
                }`}
              >
                Stage Microphone: {avatar.showMic ? 'On' : 'Off'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Saved Avatars Gallery */}
      <div className="bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-2xl p-6 shadow-sm dark:shadow-none">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Saved Avatars</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Name your creation and click Save Avatar to build your own playable roster.
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {savedAvatars.length} Saved
          </span>
        </div>

        {savedAvatars.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No custom avatars saved yet. Pick a shape, colors, and hair above, then click Save Avatar.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {savedAvatars.map((entry) => (
              <div
                key={entry.id}
                className="bg-slate-50 dark:bg-[#0B1020] border border-slate-200 dark:border-white/10 rounded-xl p-3.5 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="shrink-0 bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-lg p-1">
                    <CrownCharacter pose="idle" size={52} avatar={entry.config} />
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                      {entry.name}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate capitalize">
                      {entry.config.bodyShape} · {entry.config.topStyle}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      onChange(entry.config);
                      setAvatarName(entry.name);
                      flash(`Equipped "${entry.name}"`);
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-semibold transition-colors"
                  >
                    Use
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteAvatar(entry.id)}
                    aria-label={`Delete ${entry.name}`}
                    className="p-1.5 rounded-lg bg-white dark:bg-[#131B2E] hover:bg-rose-500/15 border border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:text-rose-500 dark:hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2,000 Avatar Vault */}
      <div
        ref={vaultRef}
        id="avatar-vault-1000"
        className="bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-2xl p-6 shadow-sm dark:shadow-none space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">2,000 Avatar Vault</h2>
              <span className="font-mono tabular-nums text-xs font-semibold text-sky-600 dark:text-sky-400">
                {filteredRoster.length.toLocaleString()} / 2,000
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Browse 2,000 playable characters. Click any avatar to equip it live, customize it above, or battle immediately.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePickRandomFrom1000}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <Shuffle className="w-3.5 h-3.5" />
              Random from 2,000
            </button>
            <div className="flex items-center gap-1">
              {[1, 500, 1000, 1500, 2000].map((targetNum) => {
                const targetPage = Math.ceil(targetNum / PAGE_SIZE);
                return (
                  <button
                    key={targetNum}
                    type="button"
                    onClick={() => {
                      setVaultSearch('');
                      setVaultShape('all');
                      setVaultTop('all');
                      setVaultPage(targetPage);
                    }}
                    className={`px-2 py-1.5 rounded-lg border text-[11px] font-mono font-semibold transition-colors ${
                      safeVaultPage === targetPage && !vaultSearch && vaultShape === 'all' && vaultTop === 'all'
                        ? 'bg-sky-50 dark:bg-sky-500/20 border-sky-500 text-sky-700 dark:text-sky-200'
                        : 'bg-slate-50 dark:bg-[#0B1020] border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                    }`}
                  >
                    #{targetNum}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <div className="sm:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={vaultSearch}
              onChange={(e) => {
                setVaultSearch(e.target.value);
                setVaultPage(1);
              }}
              placeholder="Search #0001–#2000, name, shape, or hair..."
              aria-label="Search 2000 avatars"
              className="w-full bg-slate-50 dark:bg-[#0B1020] border border-slate-200 dark:border-white/15 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-sky-500 dark:focus:border-sky-400"
            />
          </div>
          <div className="sm:col-span-3">
            <select
              value={vaultShape}
              onChange={(e) => {
                setVaultShape(e.target.value as 'all' | AvatarBodyShape);
                setVaultPage(1);
              }}
              aria-label="Filter by body shape"
              className="w-full bg-slate-50 dark:bg-[#0B1020] border border-slate-200 dark:border-white/15 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-sky-500"
            >
              <option value="all">All Body Shapes</option>
              {BODY_SHAPES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-3">
            <select
              value={vaultTop}
              onChange={(e) => {
                setVaultTop(e.target.value as 'all' | AvatarTopStyle);
                setVaultPage(1);
              }}
              aria-label="Filter by hair or headwear"
              className="w-full bg-slate-50 dark:bg-[#0B1020] border border-slate-200 dark:border-white/15 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-sky-500"
            >
              <option value="all">All Hair &amp; Tops</option>
              {TOP_STYLES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 24-Avatar Page Grid */}
        {pagedRoster.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No avatars matched that search or filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setVaultSearch('');
                setVaultShape('all');
                setVaultTop('all');
                setVaultPage(1);
              }}
              className="px-3.5 py-1.5 rounded-lg bg-slate-100 dark:bg-[#0B1020] border border-slate-200 dark:border-white/15 text-xs font-semibold text-sky-600 dark:text-sky-400"
            >
              Reset Vault Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            {pagedRoster.map((entry) => {
              const isEquipped =
                avatar.bodyShape === entry.config.bodyShape &&
                avatar.bodyColor.toLowerCase() === entry.config.bodyColor.toLowerCase() &&
                avatar.topStyle === entry.config.topStyle &&
                avatar.topColor.toLowerCase() === entry.config.topColor.toLowerCase() &&
                avatar.eyeStyle === entry.config.eyeStyle &&
                (avatar.mouthStyle ?? 'classic') === (entry.config.mouthStyle ?? 'classic') &&
                avatar.sunglasses === entry.config.sunglasses &&
                (avatar.accessory ?? 'none') === (entry.config.accessory ?? 'none');
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => {
                    onChange({ ...entry.config });
                    setAvatarName(`${entry.name} ${entry.code}`);
                    flash(`Equipped ${entry.code} ${entry.name}`);
                  }}
                  className={`group text-left rounded-xl p-2.5 border transition-colors flex flex-col items-center gap-1.5 ${
                    isEquipped
                      ? 'bg-sky-50 dark:bg-sky-500/15 border-sky-500 dark:border-sky-400'
                      : 'bg-slate-50 dark:bg-[#0B1020] border-slate-200 dark:border-white/10 hover:border-sky-400 dark:hover:border-sky-400/60'
                  }`}
                >
                  <div className="w-full flex items-center justify-between text-[10px] font-mono text-slate-500 dark:text-slate-400">
                    <span>{entry.code}</span>
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-black/15"
                      style={{ backgroundColor: entry.config.bodyColor }}
                    />
                  </div>
                  <div className="py-0.5">
                    <CrownCharacter
                      pose="idle"
                      size={62}
                      showMic={entry.config.showMic}
                      avatar={entry.config}
                    />
                  </div>
                  <div className="w-full text-center">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                      {entry.name}
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 capitalize truncate">
                      {entry.config.bodyShape} · {entry.config.topStyle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Pagination Controls */}
        <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            Showing{' '}
            {filteredRoster.length === 0
              ? '0'
              : `${(safeVaultPage - 1) * PAGE_SIZE + 1}–${Math.min(
                  safeVaultPage * PAGE_SIZE,
                  filteredRoster.length
                )}`}{' '}
            of {filteredRoster.length.toLocaleString()}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safeVaultPage <= 1}
              onClick={() => setVaultPage(1)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#0B1020] text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40"
            >
              First
            </button>
            <button
              type="button"
              disabled={safeVaultPage <= 1}
              onClick={() => setVaultPage((p) => Math.max(1, p - 1))}
              aria-label="Previous avatar page"
              className="p-1.5 rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#0B1020] text-slate-700 dark:text-slate-200 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2.5 text-xs font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-200">
              Page {safeVaultPage} / {totalVaultPages}
            </span>
            <button
              type="button"
              disabled={safeVaultPage >= totalVaultPages}
              onClick={() => setVaultPage((p) => Math.min(totalVaultPages, p + 1))}
              aria-label="Next avatar page"
              className="p-1.5 rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#0B1020] text-slate-700 dark:text-slate-200 disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={safeVaultPage >= totalVaultPages}
              onClick={() => setVaultPage(totalVaultPages)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#0B1020] text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40"
            >
              Last
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
