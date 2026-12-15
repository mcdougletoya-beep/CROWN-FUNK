import React, { useEffect, useRef, useState } from 'react';
import {
  AvatarConfig,
  MusicBarPattern,
  MusicComposition,
  MusicKitStyle,
  MusicLeadTimbre,
} from '../types/game';
import {
  getCompositionScale,
  renderCompositionToWav,
  scheduleCompositionStep,
  trigger808Cowbell,
  triggerDistorted808,
  triggerFunkBass,
  triggerHiHat,
  triggerKeysOrBrass,
  triggerKick,
  triggerSnare,
  triggerWahGuitar,
} from '../audio/funkSynth';
import { CrownCharacter } from './CrownCharacter';
import {
  Compass,
  Copy,
  Disc3,
  Download,
  Play,
  Plus,
  Square,
  Trash2,
} from 'lucide-react';

interface MusicMakerProps {
  audioCtxRef: React.MutableRefObject<AudioContext | null>;
  avatar?: AvatarConfig;
  savedSongs: MusicComposition[];
  initialSong?: MusicComposition | null;
  onClearInitialSong?: () => void;
  onOpenDiscover?: () => void;
  onSaveSong: (song: MusicComposition) => void;
  onDeleteSong: (id: string) => void;
  onBattleWithSong: (song: MusicComposition) => void;
}

function emptyBar(): MusicBarPattern {
  return {
    kick: Array(16).fill(false),
    snare: Array(16).fill(false),
    hat: Array(16).fill(false),
    openHat: Array(16).fill(false),
    bass: Array(16).fill(null),
    melody: Array(16).fill(null),
  };
}

function makeFunkStarter(): MusicComposition {
  const b1 = emptyBar();
  [0, 3, 6, 10, 14].forEach((s) => (b1.kick[s] = true));
  [4, 12].forEach((s) => (b1.snare[s] = true));
  [0, 2, 4, 6, 8, 10, 12, 14].forEach((s) => (b1.hat[s] = true));
  b1.openHat[15] = true;
  b1.bass[0] = 0;
  b1.bass[2] = 5;
  b1.bass[3] = 0;
  b1.bass[6] = 4;
  b1.bass[10] = 1;
  b1.bass[12] = 2;
  b1.bass[14] = 3;
  b1.melody[0] = 0;
  b1.melody[3] = 1;
  b1.melody[6] = 3;
  b1.melody[10] = 4;
  b1.melody[12] = 3;
  b1.melody[14] = 1;

  const b2: MusicBarPattern = {
    ...b1,
    kick: [...b1.kick],
    snare: [...b1.snare],
    hat: [...b1.hat],
    openHat: [...b1.openHat],
    bass: [...b1.bass],
    melody: [0, null, 1, null, 2, null, 3, null, 5, null, 4, null, 3, null, 5, null],
  };

  const b3: MusicBarPattern = {
    ...b1,
    kick: [...b1.kick],
    snare: [...b1.snare],
    hat: [...b1.hat],
    openHat: [...b1.openHat],
    bass: [...b1.bass],
    melody: [...b1.melody],
  };

  const b4: MusicBarPattern = {
    ...b2,
    kick: [...b2.kick],
    snare: [false, false, false, false, true, false, false, false, false, false, false, false, true, false, true, true],
    hat: [...b2.hat],
    openHat: [...b2.openHat],
    bass: [0, null, 0, null, 1, null, 2, null, 3, null, 4, null, 5, null, 3, null],
    melody: [5, null, 4, null, 3, 4, 5, null, 3, null, 1, null, 0, null, null, null],
  };

  return {
    id: `song-${Date.now()}`,
    title: 'Cyan Crown Jam',
    bpm: 120,
    rootMidi: 55,
    kit: 'funk',
    leadTimbre: 'clav',
    bars: [b1, b2, b3, b4],
    createdAt: Date.now(),
  };
}

function makePhonkStarter(): MusicComposition {
  const b1 = emptyBar();
  [0, 3, 6, 10, 14].forEach((s) => (b1.kick[s] = true));
  b1.snare[8] = true;
  Array.from({ length: 16 }).forEach((_, s) => (b1.hat[s] = true));
  b1.openHat[6] = true;
  b1.bass[0] = 0;
  b1.bass[3] = 0;
  b1.bass[6] = 1;
  b1.bass[10] = 0;
  b1.bass[14] = 3;
  b1.melody[0] = 0;
  b1.melody[3] = 2;
  b1.melody[6] = 4;
  b1.melody[8] = 5;
  b1.melody[10] = 4;
  b1.melody[12] = 2;
  b1.melody[14] = 1;

  const b2: MusicBarPattern = {
    ...b1,
    kick: [...b1.kick],
    snare: [...b1.snare],
    hat: [...b1.hat],
    openHat: [...b1.openHat],
    bass: [...b1.bass],
    melody: [0, null, 0, null, 4, null, 3, null, null, 2, null, 1, null, null, 2, null],
  };

  const b3: MusicBarPattern = {
    ...b1,
    kick: [...b1.kick],
    snare: [...b1.snare],
    hat: [...b1.hat],
    openHat: [...b1.openHat],
    bass: [...b1.bass],
    melody: [...b1.melody],
  };

  const b4: MusicBarPattern = {
    ...b2,
    kick: [true, false, false, true, false, false, true, false, true, false, false, true, false, false, true, false],
    snare: [false, false, false, false, false, false, false, false, true, false, false, false, true, false, true, false],
    hat: [...b2.hat],
    openHat: [...b2.openHat],
    bass: [0, null, null, 0, null, null, 1, null, 0, null, null, 4, null, null, 1, null],
    melody: [5, null, 4, null, 2, null, 1, null, 0, null, 1, null, 2, null, 4, null],
  };

  return {
    id: `song-${Date.now()}`,
    title: 'Drift Cowbell Beat',
    bpm: 138,
    rootMidi: 53,
    kit: 'phonk',
    leadTimbre: 'cowbell',
    bars: [b1, b2, b3, b4],
    createdAt: Date.now(),
  };
}

const KEY_OPTIONS = [
  { midi: 52, label: 'E Minor' },
  { midi: 53, label: 'F Minor' },
  { midi: 55, label: 'G Minor' },
  { midi: 57, label: 'A Minor' },
  { midi: 60, label: 'C Minor' },
];

const LEAD_OPTIONS: Array<{ id: MusicLeadTimbre; label: string }> = [
  { id: 'clav', label: 'Clavinet' },
  { id: 'wah', label: 'Wah Guitar' },
  { id: 'cowbell', label: '808 Cowbell' },
  { id: 'synth', label: 'Lead Synth' },
];

export const MusicMaker: React.FC<MusicMakerProps> = ({
  audioCtxRef,
  avatar,
  savedSongs,
  initialSong,
  onClearInitialSong,
  onOpenDiscover,
  onSaveSong,
  onDeleteSong,
  onBattleWithSong,
}) => {
  const [comp, setComp] = useState<MusicComposition>(() => initialSong ?? makeFunkStarter());
  const [activeBarIdx, setActiveBarIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playPosition, setPlayPosition] = useState<{ bar: number; step: number }>({
    bar: -1,
    step: -1,
  });
  const [isExporting, setIsExporting] = useState(false);
  const [statusNote, setStatusNote] = useState('');

  useEffect(() => {
    if (initialSong) {
      setComp(initialSong);
      setActiveBarIdx(0);
      setStatusNote(`Loaded "${initialSong.title}" for remixing`);
      onClearInitialSong?.();
    }
  }, [initialSong, onClearInitialSong]);

  const compRef = useRef(comp);
  compRef.current = comp;
  const isPlayingRef = useRef(false);
  const schedulerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const nextStepTimeRef = useRef(0);
  const cursorStepRef = useRef(0); // 0..63 across 4 bars
  const queueRef = useRef<Array<{ bar: number; step: number; time: number }>>([]);

  const ensureAudio = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioContext();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  };

  const flash = (msg: string) => {
    setStatusNote(msg);
    setTimeout(() => setStatusNote((prev) => (prev === msg ? '' : prev)), 3000);
  };

  const stopSong = () => {
    isPlayingRef.current = false;
    setIsPlaying(false);
    setPlayPosition({ bar: -1, step: -1 });
    if (schedulerRef.current !== null) {
      clearInterval(schedulerRef.current);
      schedulerRef.current = null;
    }
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    queueRef.current = [];
  };

  const startSong = () => {
    const ctx = ensureAudio();
    stopSong();

    isPlayingRef.current = true;
    setIsPlaying(true);
    nextStepTimeRef.current = ctx.currentTime + 0.05;
    cursorStepRef.current = 0;

    const scheduleTick = () => {
      if (!isPlayingRef.current) return;
      const c = compRef.current;
      const stepDur = 60 / c.bpm / 4;

      while (nextStepTimeRef.current <= ctx.currentTime + 0.14) {
        const totalStep = cursorStepRef.current;
        const barIdx = Math.floor(totalStep / 16) % c.bars.length;
        const stepIdx = totalStep % 16;

        scheduleCompositionStep(
          ctx,
          ctx.destination,
          c,
          barIdx,
          stepIdx,
          nextStepTimeRef.current,
          true
        );
        queueRef.current.push({ bar: barIdx, step: stepIdx, time: nextStepTimeRef.current });

        nextStepTimeRef.current += stepDur;
        cursorStepRef.current = (cursorStepRef.current + 1) % (c.bars.length * 16);
      }
    };

    schedulerRef.current = window.setInterval(scheduleTick, 25);
    scheduleTick();

    const updateVisual = () => {
      if (!isPlayingRef.current) return;
      const now = ctx.currentTime;
      while (queueRef.current.length > 0 && queueRef.current[0].time <= now) {
        const item = queueRef.current.shift()!;
        setPlayPosition({ bar: item.bar, step: item.step });
      }
      rafRef.current = requestAnimationFrame(updateVisual);
    };
    rafRef.current = requestAnimationFrame(updateVisual);
  };

  useEffect(() => {
    return () => {
      stopSong();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const auditionDrum = (row: 'kick' | 'snare' | 'hat' | 'openHat') => {
    const ctx = ensureAudio();
    const t = ctx.currentTime;
    if (row === 'kick') triggerKick(ctx, ctx.destination, t, 0.85);
    else if (row === 'snare') triggerSnare(ctx, ctx.destination, t, 0.58);
    else if (row === 'openHat') triggerHiHat(ctx, ctx.destination, t, true, 0.24);
    else triggerHiHat(ctx, ctx.destination, t, false, 0.2);
  };

  const auditionBass = (degree: number) => {
    const ctx = ensureAudio();
    const scale = getCompositionScale(comp.kit);
    const midi = comp.rootMidi - 12 + (scale[degree] ?? 0);
    if (comp.kit === 'phonk') {
      triggerDistorted808(ctx, ctx.destination, ctx.currentTime, midi, 0.28, null, 0.58);
    } else {
      triggerFunkBass(ctx, ctx.destination, ctx.currentTime, midi, 0.24, 'slap', 0.45);
    }
  };

  const auditionMelody = (degree: number) => {
    const ctx = ensureAudio();
    const scale = getCompositionScale(comp.kit);
    const midi = comp.rootMidi + 12 + (scale[degree] ?? 0);
    if (comp.leadTimbre === 'cowbell') {
      trigger808Cowbell(ctx, ctx.destination, ctx.currentTime, midi, 0.24, 0.34);
    } else if (comp.leadTimbre === 'wah') {
      triggerWahGuitar(ctx, ctx.destination, ctx.currentTime, [midi, midi + 7], 0.24, false, 'up', 0.24);
    } else if (comp.leadTimbre === 'clav') {
      triggerKeysOrBrass(ctx, ctx.destination, ctx.currentTime, [midi], 0.22, 'clav', 0.24);
    } else {
      triggerKeysOrBrass(ctx, ctx.destination, ctx.currentTime, [midi], 0.26, 'lead', 0.24);
    }
  };

  const updateCurrentBar = (updater: (bar: MusicBarPattern) => MusicBarPattern) => {
    setComp((prev) => ({
      ...prev,
      bars: prev.bars.map((b, idx) => (idx === activeBarIdx ? updater(b) : b)),
    }));
  };

  const toggleDrumStep = (row: 'kick' | 'snare' | 'hat' | 'openHat', step: number) => {
    const currentlyOn = comp.bars[activeBarIdx][row][step];
    if (!currentlyOn) auditionDrum(row);
    updateCurrentBar((bar) => ({
      ...bar,
      [row]: bar[row].map((v, i) => (i === step ? !v : v)),
    }));
  };

  const toggleBassCell = (degree: number, step: number) => {
    const current = comp.bars[activeBarIdx].bass[step];
    const next = current === degree ? null : degree;
    if (next !== null) auditionBass(next);
    updateCurrentBar((bar) => ({
      ...bar,
      bass: bar.bass.map((v, i) => (i === step ? next : v)),
    }));
  };

  const toggleMelodyCell = (degree: number, step: number) => {
    const current = comp.bars[activeBarIdx].melody[step];
    const next = current === degree ? null : degree;
    if (next !== null) auditionMelody(next);
    updateCurrentBar((bar) => ({
      ...bar,
      melody: bar.melody.map((v, i) => (i === step ? next : v)),
    }));
  };

  const handleCopyBarToNext = () => {
    const nextIdx = (activeBarIdx + 1) % comp.bars.length;
    const src = comp.bars[activeBarIdx];
    const cloned: MusicBarPattern = {
      kick: [...src.kick],
      snare: [...src.snare],
      hat: [...src.hat],
      openHat: [...src.openHat],
      bass: [...src.bass],
      melody: [...src.melody],
    };
    setComp((prev) => ({
      ...prev,
      bars: prev.bars.map((b, i) => (i === nextIdx ? cloned : b)),
    }));
    setActiveBarIdx(nextIdx);
    flash(`Copied Bar ${activeBarIdx + 1} to Bar ${nextIdx + 1}`);
  };

  const handleClearBar = () => {
    updateCurrentBar(() => emptyBar());
    flash(`Cleared Bar ${activeBarIdx + 1}`);
  };

  const handleSave = () => {
    const saved: MusicComposition = {
      ...comp,
      id: `song-${Date.now()}`,
      title: comp.title.trim() || 'Untitled Track',
      createdAt: Date.now(),
    };
    onSaveSong(saved);
    flash(`Saved "${saved.title}"`);
  };

  const handleBattle = () => {
    stopSong();
    const saved: MusicComposition = {
      ...comp,
      id: `song-${Date.now()}`,
      title: comp.title.trim() || 'Untitled Track',
      createdAt: Date.now(),
    };
    onSaveSong(saved);
    onBattleWithSong(saved);
  };

  const handleExportWav = async () => {
    setIsExporting(true);
    try {
      const blob = await renderCompositionToWav(comp, 2);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const slug =
        comp.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '') || 'custom-music';
      a.href = url;
      a.download = `${slug}-${comp.bpm}bpm.wav`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      flash(`Exported 8-bar WAV (${comp.bpm} BPM)`);
    } catch {
      flash('Could not render WAV audio');
    } finally {
      setIsExporting(false);
    }
  };

  const currentBar = comp.bars[activeBarIdx] ?? emptyBar();
  const scaleDegreeLabels =
    comp.kit === 'phonk'
      ? ['Root', 'b2', '3rd', '4th', '5th', 'Oct']
      : ['Root', 'm3', '4th', '5th', 'b7', 'Oct'];
  const bassDegrees = [3, 2, 1, 0]; // top to bottom: 5th, 4th, m3/b2, Root
  const melodyDegrees = [5, 4, 3, 2, 1, 0]; // top to bottom: Oct .. Root

  const isBeatPulse = isPlaying && playPosition.step >= 0 && playPosition.step % 4 === 0;
  const activeStepOnViewedBar =
    isPlaying && playPosition.bar === activeBarIdx ? playPosition.step : -1;

  const dancerPose = !isPlaying
    ? 'idle'
    : currentBar.melody[playPosition.step] !== null
      ? ((['left', 'down', 'up', 'right'] as const)[playPosition.step % 4])
      : 'idle';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Header & Transport */}
      <div className="bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-2xl p-5 sm:p-6 mb-6 shadow-sm dark:shadow-none">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center justify-center w-20 h-20 rounded-xl bg-slate-100 dark:bg-[#0B1020] border border-slate-200 dark:border-white/10 shrink-0 overflow-hidden">
              <CrownCharacter
                pose={dancerPose}
                beatPulse={isBeatPulse}
                size={84}
                showMic={false}
                avatar={avatar}
              />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                Music Maker Studio
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Compose a 4-bar song step by step with drums, basslines, and melody notes, export to WAV, or battle to your own track.
              </p>
              <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">Starters:</span>
                <button
                  type="button"
                  onClick={() => {
                    setComp(makeFunkStarter());
                    setActiveBarIdx(0);
                    flash('Loaded Funk Starter');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-white/10 text-xs font-medium text-sky-700 dark:text-sky-300 transition-colors"
                >
                  Funk Starter
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setComp(makePhonkStarter());
                    setActiveBarIdx(0);
                    flash('Loaded Phonk Starter');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-white/10 text-xs font-medium text-rose-700 dark:text-rose-300 transition-colors"
                >
                  Phonk Starter
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setComp((prev) => ({
                      ...prev,
                      bars: [emptyBar(), emptyBar(), emptyBar(), emptyBar()],
                    }));
                    flash('Cleared all 4 bars');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-700 dark:text-slate-300 transition-colors"
                >
                  Blank Canvas
                </button>
                {onOpenDiscover && (
                  <button
                    type="button"
                    onClick={onOpenDiscover}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-50 dark:bg-sky-500/15 hover:bg-sky-100 dark:hover:bg-sky-500/25 border border-sky-500/30 text-xs font-medium text-sky-700 dark:text-sky-300 transition-colors"
                  >
                    <Compass className="w-3 h-3" />
                    Discover Music
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={isPlaying ? stopSong : startSong}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-colors whitespace-nowrap shrink-0 ${
                isPlaying
                  ? 'bg-rose-500 hover:bg-rose-400 text-white'
                  : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
              }`}
            >
              {isPlaying ? <Square className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
              {isPlaying ? 'Stop Song' : 'Play Song'}
            </button>

            <button
              type="button"
              disabled={isExporting}
              onClick={handleExportWav}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 text-sm font-semibold text-slate-800 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              {isExporting ? 'Rendering...' : 'Export WAV'}
            </button>

            <button
              type="button"
              onClick={handleBattle}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-sky-500/40 dark:border-sky-400/40 bg-sky-50 dark:bg-sky-500/15 hover:bg-sky-100 dark:hover:bg-sky-500/25 text-sm font-semibold text-sky-700 dark:text-sky-300 transition-colors whitespace-nowrap shrink-0"
            >
              <Disc3 className="w-4 h-4" />
              Play in Battle
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: Sequencer (Left 9 Cols) + Song Settings & Saved (Right 3 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-9 space-y-5">
          {/* Bar Selector & Actions */}
          <div className="bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm dark:shadow-none">
            <div className="flex items-center gap-1.5">
              {[0, 1, 2, 3].map((bIdx) => {
                const isEditing = activeBarIdx === bIdx;
                const isNowPlayingBar = isPlaying && playPosition.bar === bIdx;
                return (
                  <button
                    key={bIdx}
                    type="button"
                    onClick={() => setActiveBarIdx(bIdx)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                      isEditing
                        ? 'bg-sky-500 text-slate-950 border-sky-500'
                        : isNowPlayingBar
                          ? 'bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                          : 'bg-slate-100 dark:bg-[#0B1020] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    Bar {bIdx + 1}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              {isPlaying && (
                <span className="text-xs font-mono tabular-nums text-sky-600 dark:text-sky-400 mr-2">
                  Bar {playPosition.bar + 1} · Step {playPosition.step + 1}
                </span>
              )}
              <button
                type="button"
                onClick={handleCopyBarToNext}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-white/15 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy to Next Bar
              </button>
              <button
                type="button"
                onClick={handleClearBar}
                className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-white/15 text-xs font-medium text-slate-700 dark:text-slate-300 transition-colors whitespace-nowrap"
              >
                Clear Bar
              </button>
            </div>
          </div>

          {/* 1. Melody Piano Roll */}
          <div className="bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-xl p-4 sm:p-5 shadow-sm dark:shadow-none overflow-x-auto">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Lead Melody Grid ({LEAD_OPTIONS.find((l) => l.id === comp.leadTimbre)?.label})
                </h2>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Click cells to place or remove melody notes in Bar {activeBarIdx + 1}
                </span>
              </div>
            </div>

            <div className="min-w-[540px] space-y-1">
              {melodyDegrees.map((deg) => (
                <div key={deg} className="grid grid-cols-[52px_repeat(16,minmax(0,1fr))] gap-1 items-center">
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 pr-2 text-right">
                    {scaleDegreeLabels[deg]}
                  </span>
                  {Array.from({ length: 16 }).map((_, step) => {
                    const active = currentBar.melody[step] === deg;
                    const isPlayhead = activeStepOnViewedBar === step;
                    const beatShade = Math.floor(step / 4) % 2 === 1;
                    return (
                      <button
                        key={step}
                        type="button"
                        onClick={() => toggleMelodyCell(deg, step)}
                        aria-label={`Melody ${scaleDegreeLabels[deg]} step ${step + 1}`}
                        className={`h-6 rounded transition-colors border ${
                          active
                            ? 'bg-amber-500 border-amber-400'
                            : isPlayhead
                              ? 'bg-sky-500/30 border-sky-400'
                              : beatShade
                                ? 'bg-slate-100 dark:bg-[#0B1020] border-slate-200 dark:border-white/10 hover:border-amber-400/60'
                                : 'bg-slate-50 dark:bg-[#0F172A] border-slate-200 dark:border-white/10 hover:border-amber-400/60'
                        }`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* 2. Bassline Grid */}
          <div className="bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-xl p-4 sm:p-5 shadow-sm dark:shadow-none overflow-x-auto">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Bassline Grid ({comp.kit === 'phonk' ? 'Distorted 808' : 'Funk Slap Bass'})
              </h2>
            </div>

            <div className="min-w-[540px] space-y-1">
              {bassDegrees.map((deg) => (
                <div key={deg} className="grid grid-cols-[52px_repeat(16,minmax(0,1fr))] gap-1 items-center">
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 pr-2 text-right">
                    {scaleDegreeLabels[deg]}
                  </span>
                  {Array.from({ length: 16 }).map((_, step) => {
                    const active = currentBar.bass[step] === deg;
                    const isPlayhead = activeStepOnViewedBar === step;
                    const beatShade = Math.floor(step / 4) % 2 === 1;
                    return (
                      <button
                        key={step}
                        type="button"
                        onClick={() => toggleBassCell(deg, step)}
                        aria-label={`Bass ${scaleDegreeLabels[deg]} step ${step + 1}`}
                        className={`h-6 rounded transition-colors border ${
                          active
                            ? 'bg-sky-500 border-sky-400'
                            : isPlayhead
                              ? 'bg-sky-500/30 border-sky-400'
                              : beatShade
                                ? 'bg-slate-100 dark:bg-[#0B1020] border-slate-200 dark:border-white/10 hover:border-sky-400/60'
                                : 'bg-slate-50 dark:bg-[#0F172A] border-slate-200 dark:border-white/10 hover:border-sky-400/60'
                        }`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* 3. Drum Sequencer Grid */}
          <div className="bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-xl p-4 sm:p-5 shadow-sm dark:shadow-none overflow-x-auto">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Drum Pattern</h2>
            </div>

            <div className="min-w-[540px] space-y-1.5">
              {(
                [
                  { id: 'kick', label: 'Kick', color: 'bg-rose-500 border-rose-400' },
                  { id: 'snare', label: 'Snare', color: 'bg-emerald-500 border-emerald-400' },
                  { id: 'hat', label: 'Hi-Hat', color: 'bg-indigo-500 border-indigo-400' },
                  { id: 'openHat', label: 'Open Hat', color: 'bg-purple-500 border-purple-400' },
                ] as const
              ).map((row) => (
                <div key={row.id} className="grid grid-cols-[64px_repeat(16,minmax(0,1fr))] gap-1 items-center">
                  <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300 pr-2 text-right">
                    {row.label}
                  </span>
                  {Array.from({ length: 16 }).map((_, step) => {
                    const on = currentBar[row.id][step];
                    const isPlayhead = activeStepOnViewedBar === step;
                    const beatShade = Math.floor(step / 4) % 2 === 1;
                    return (
                      <button
                        key={step}
                        type="button"
                        onClick={() => toggleDrumStep(row.id, step)}
                        aria-label={`${row.label} step ${step + 1}`}
                        className={`h-7 rounded transition-colors border ${
                          on
                            ? row.color
                            : isPlayhead
                              ? 'bg-sky-500/30 border-sky-400'
                              : beatShade
                                ? 'bg-slate-100 dark:bg-[#0B1020] border-slate-200 dark:border-white/10'
                                : 'bg-slate-50 dark:bg-[#0F172A] border-slate-200 dark:border-white/10'
                        }`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* 4. Live Jam Pads */}
          <div className="bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-xl p-4 sm:p-5 shadow-sm dark:shadow-none">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Live Jam Pads</h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Tap pads to audition lead notes over your beat
              </span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {scaleDegreeLabels.map((label, idx) => (
                <button
                  key={label}
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    auditionMelody(idx);
                  }}
                  className="py-3 px-3 rounded-xl bg-slate-100 dark:bg-[#0B1020] hover:bg-sky-50 dark:hover:bg-sky-500/15 active:scale-95 border border-slate-200 dark:border-white/15 hover:border-sky-500 dark:hover:border-sky-400 text-xs font-bold text-slate-800 dark:text-slate-100 transition-all select-none"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right 3 Cols: Song Settings & Saved Songs */}
        <div className="lg:col-span-3 space-y-5">
          <div className="bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-xl p-5 space-y-4 shadow-sm dark:shadow-none">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Song Settings</h3>

            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                Song Title
              </label>
              <input
                type="text"
                value={comp.title}
                maxLength={32}
                onChange={(e) => setComp((prev) => ({ ...prev, title: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1020] border border-slate-300 dark:border-white/15 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-sky-500"
                placeholder="My Custom Track"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-slate-500 dark:text-slate-400">Tempo</span>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                  {comp.bpm} BPM
                </span>
              </div>
              <input
                type="range"
                min={90}
                max={160}
                value={comp.bpm}
                onChange={(e) => setComp((prev) => ({ ...prev, bpm: Number(e.target.value) }))}
                className="w-full accent-sky-500 cursor-pointer"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                Sound Kit
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {(['funk', 'phonk'] as MusicKitStyle[]).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setComp((prev) => ({ ...prev, kit: k }))}
                    className={`py-1.5 px-2.5 rounded-lg text-xs font-semibold border transition-colors ${
                      comp.kit === k
                        ? 'bg-sky-500 text-slate-950 border-sky-500'
                        : 'bg-slate-50 dark:bg-[#0B1020] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {k === 'funk' ? 'Funk Kit' : 'Phonk 808'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                Lead Instrument
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {LEAD_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setComp((prev) => ({ ...prev, leadTimbre: opt.id }))}
                    className={`py-1.5 px-2 rounded-lg text-xs font-medium border transition-colors ${
                      comp.leadTimbre === opt.id
                        ? 'bg-sky-500 text-slate-950 border-sky-500 font-semibold'
                        : 'bg-slate-50 dark:bg-[#0B1020] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                Key
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {KEY_OPTIONS.map((k) => (
                  <button
                    key={k.midi}
                    type="button"
                    onClick={() => setComp((prev) => ({ ...prev, rootMidi: k.midi }))}
                    className={`py-1.5 px-2 rounded-lg text-xs font-medium border transition-colors ${
                      comp.rootMidi === k.midi
                        ? 'bg-sky-50 dark:bg-sky-500/20 border-sky-500 dark:border-sky-400 text-sky-800 dark:text-sky-200'
                        : 'bg-slate-50 dark:bg-[#0B1020] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {k.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-white/10 space-y-2">
              <button
                type="button"
                onClick={handleSave}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors"
              >
                <Plus className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                Save Song to Stage
              </button>
              {statusNote && (
                <p className="text-xs font-medium text-sky-700 dark:text-sky-300">{statusNote}</p>
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-xl p-5 shadow-sm dark:shadow-none">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
              Saved Songs ({savedSongs.length})
            </h3>
            {savedSongs.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Save your composed tracks here to reload or battle to them anytime.
              </p>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {savedSongs.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-slate-50 dark:bg-[#0B1020] border border-slate-200 dark:border-white/10"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setComp(s);
                        setActiveBarIdx(0);
                        flash(`Loaded "${s.title}"`);
                      }}
                      className="text-left min-w-0 flex-1"
                    >
                      <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                        {s.title}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                        {s.bpm} BPM · {s.kit === 'phonk' ? 'Phonk' : 'Funk'}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSong(s.id)}
                      aria-label={`Delete ${s.title}`}
                      className="p-1.5 rounded-md text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-colors shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
