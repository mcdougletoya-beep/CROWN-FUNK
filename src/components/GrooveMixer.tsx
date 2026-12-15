import React, { useEffect, useRef, useState } from 'react';
import {
  AvatarConfig,
  BassPatternId,
  CustomGrooveConfig,
  DrumPatternId,
  GeneratedBassGroove,
  GuitarPatternId,
  KeysPatternId,
} from '../types/game';
import {
  renderGrooveToWav,
  scheduleGrooveStep,
  stepTimeWithSwing,
} from '../audio/funkSynth';
import { CrownCharacter } from './CrownCharacter';
import {
  Download,
  Play,
  Square,
  Shuffle,
  Disc3,
  Plus,
  Trash2,
} from 'lucide-react';

interface GrooveMixerProps {
  audioCtxRef: React.MutableRefObject<AudioContext | null>;
  savedGrooves: CustomGrooveConfig[];
  avatar?: AvatarConfig;
  generatedBass?: GeneratedBassGroove;
  sendBassNonce?: number;
  onOpenBassGenerator?: () => void;
  onSaveGroove: (groove: CustomGrooveConfig) => void;
  onDeleteGroove: (id: string) => void;
  onBattleWithGroove: (groove: CustomGrooveConfig) => void;
}

const DRUM_OPTIONS: Array<{ id: DrumPatternId; label: string }> = [
  { id: 'pocket', label: 'Tight Pocket' },
  { id: 'disco', label: 'Disco 4/4' },
  { id: 'breakbeat', label: 'Breakbeat' },
  { id: 'halftime', label: 'Half-Time' },
  { id: 'phonk', label: 'Phonk Trap' },
  { id: 'drift', label: 'Drift Roll' },
  { id: 'none', label: 'Off' },
];

const BASS_OPTIONS: Array<{ id: BassPatternId; label: string }> = [
  { id: 'slap', label: 'Slap Octave' },
  { id: 'rubber', label: 'Rubber Sub' },
  { id: 'bootsy', label: 'Bootsy Walk' },
  { id: 'moog', label: 'Synth Moog' },
  { id: 'sub808', label: 'Distorted 808' },
  { id: 'glide808', label: '808 Glide' },
  { id: 'generated', label: 'Generated Slap/Pop' },
  { id: 'none', label: 'Off' },
];

const GUITAR_OPTIONS: Array<{ id: GuitarPatternId; label: string }> = [
  { id: 'chicka', label: '16th Chicka-Wah' },
  { id: 'chop', label: 'Chord Chop' },
  { id: 'skank', label: 'Smooth Skank' },
  { id: 'lick', label: 'Funk Lick' },
  { id: 'cowbell', label: '808 Cowbell' },
  { id: 'darkriff', label: 'Dark Phonk Riff' },
  { id: 'none', label: 'Off' },
];

const KEYS_OPTIONS: Array<{ id: KeysPatternId; label: string }> = [
  { id: 'clav', label: 'Clavinet Riff' },
  { id: 'horns', label: 'Horn Stabs' },
  { id: 'rhodes', label: 'Electric Rhodes' },
  { id: 'lead', label: 'Lead Synth' },
  { id: 'bells', label: 'Memphis Bells' },
  { id: 'phonkpad', label: 'Dark Phonk Pad' },
  { id: 'none', label: 'Off' },
];

const KEY_SIGNATURES: Array<{ midi: number; label: string }> = [
  { midi: 52, label: 'E Minor' },
  { midi: 55, label: 'G Minor' },
  { midi: 57, label: 'A Minor' },
  { midi: 60, label: 'C Minor' },
];

export const GrooveMixer: React.FC<GrooveMixerProps> = ({
  audioCtxRef,
  savedGrooves,
  avatar,
  generatedBass,
  sendBassNonce = 0,
  onOpenBassGenerator,
  onSaveGroove,
  onDeleteGroove,
  onBattleWithGroove,
}) => {
  const [groove, setGroove] = useState<CustomGrooveConfig>({
    id: `groove-${Date.now()}`,
    name: 'Cyan Pocket Mix',
    bpm: 118,
    swing: 0.16,
    rootMidi: 55,
    drums: { pattern: 'pocket', volume: 0.9, muted: false, solo: false },
    bass: { pattern: 'slap', volume: 0.85, muted: false, solo: false },
    guitar: { pattern: 'chicka', volume: 0.8, muted: false, solo: false },
    keys: { pattern: 'clav', volume: 0.72, muted: false, solo: false },
    generatedBass,
    createdAt: Date.now(),
  });

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState<number>(-1);
  const [exportBars, setExportBars] = useState<4 | 8>(4);
  const [isExporting, setIsExporting] = useState(false);
  const [statusNote, setStatusNote] = useState<string>('');

  const grooveRef = useRef(groove);
  grooveRef.current = groove;

  const isPlayingRef = useRef(false);
  const schedulerTimerRef = useRef<number | null>(null);
  const nextBarStartRef = useRef<number>(0);
  const nextStepIdxRef = useRef<number>(0);
  const stepQueueRef = useRef<Array<{ step: number; time: number }>>([]);
  const uiRafRef = useRef<number | null>(null);

  const ensureAudio = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioContext();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  };

  const stopPlayback = () => {
    isPlayingRef.current = false;
    setIsPlaying(false);
    setCurrentStep(-1);
    if (schedulerTimerRef.current !== null) {
      clearInterval(schedulerTimerRef.current);
      schedulerTimerRef.current = null;
    }
    if (uiRafRef.current !== null) {
      cancelAnimationFrame(uiRafRef.current);
      uiRafRef.current = null;
    }
    stepQueueRef.current = [];
  };

  const startPlayback = () => {
    const ctx = ensureAudio();
    stopPlayback();

    isPlayingRef.current = true;
    setIsPlaying(true);

    const startTime = ctx.currentTime + 0.05;
    nextBarStartRef.current = startTime;
    nextStepIdxRef.current = 0;

    const lookaheadSec = 0.14;

    const scheduleLoop = () => {
      if (!isPlayingRef.current) return;
      const g = grooveRef.current;
      const stepDur = 60 / g.bpm / 4;
      const barDur = stepDur * 16;

      while (true) {
        const step = nextStepIdxRef.current;
        const t = stepTimeWithSwing(nextBarStartRef.current, step, stepDur, g.swing);
        if (t > ctx.currentTime + lookaheadSec) break;

        scheduleGrooveStep(ctx, ctx.destination, g, step, t);
        stepQueueRef.current.push({ step, time: t });

        nextStepIdxRef.current += 1;
        if (nextStepIdxRef.current >= 16) {
          nextStepIdxRef.current = 0;
          nextBarStartRef.current += barDur;
        }
      }
    };

    schedulerTimerRef.current = window.setInterval(scheduleLoop, 25);
    scheduleLoop();

    const updatePlayhead = () => {
      if (!isPlayingRef.current) return;
      const now = ctx.currentTime;
      while (stepQueueRef.current.length > 0 && stepQueueRef.current[0].time <= now) {
        const item = stepQueueRef.current.shift()!;
        setCurrentStep(item.step);
      }
      uiRafRef.current = requestAnimationFrame(updatePlayhead);
    };
    uiRafRef.current = requestAnimationFrame(updatePlayhead);
  };

  useEffect(() => {
    if (!generatedBass) return;
    setGroove((prev) => ({
      ...prev,
      generatedBass,
    }));
  }, [generatedBass]);

  useEffect(() => {
    if (sendBassNonce > 0 && generatedBass) {
      setGroove((prev) => ({
        ...prev,
        bpm: generatedBass.params.bpm,
        swing: generatedBass.params.swing,
        rootMidi: generatedBass.params.rootMidi,
        bass: { ...prev.bass, pattern: 'generated', muted: false },
        generatedBass,
      }));
      flashStatus(`Loaded "${generatedBass.name}" into Bassline stem`);
    }
  }, [sendBassNonce, generatedBass]);

  useEffect(() => {
    return () => {
      stopPlayback();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const flashStatus = (msg: string) => {
    setStatusNote(msg);
    setTimeout(() => {
      setStatusNote((prev) => (prev === msg ? '' : prev));
    }, 3200);
  };

  const handleExportWav = async () => {
    setIsExporting(true);
    try {
      const blob = await renderGrooveToWav(groove, exportBars);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const slug =
        groove.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '') || 'custom-funk-groove';
      a.href = url;
      a.download = `${slug}-${groove.bpm}bpm.wav`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      flashStatus(`Exported ${exportBars}-bar WAV (${groove.bpm} BPM)`);
    } catch {
      flashStatus('WAV export failed. Try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(groove, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const slug =
      groove.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') || 'custom-funk-groove';
    a.href = url;
    a.download = `${slug}-stem-mix.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    flashStatus('Exported stem preset JSON');
  };

  const handleRandomize = () => {
    const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * (arr.length - 1))];
    setGroove((prev) => ({
      ...prev,
      bpm: 104 + Math.floor(Math.random() * 38),
      swing: Number((Math.random() * 0.25).toFixed(2)),
      rootMidi: pick(KEY_SIGNATURES).midi,
      drums: { ...prev.drums, pattern: pick(DRUM_OPTIONS).id, muted: false },
      bass: { ...prev.bass, pattern: pick(BASS_OPTIONS).id, muted: false },
      guitar: { ...prev.guitar, pattern: pick(GUITAR_OPTIONS).id, muted: false },
      keys: { ...prev.keys, pattern: pick(KEYS_OPTIONS).id, muted: false },
    }));
    flashStatus('Randomized funk stem combination');
  };

  const handleSavePreset = () => {
    const cleanName = groove.name.trim() || 'Custom Funk Groove';
    const saved: CustomGrooveConfig = {
      ...groove,
      id: `groove-${Date.now()}`,
      name: cleanName,
      createdAt: Date.now(),
    };
    onSaveGroove(saved);
    flashStatus(`Saved "${cleanName}" to Stage Tracks`);
  };

  const handleSaveAndBattle = () => {
    stopPlayback();
    const cleanName = groove.name.trim() || 'Custom Funk Groove';
    const saved: CustomGrooveConfig = {
      ...groove,
      id: `groove-${Date.now()}`,
      name: cleanName,
      createdAt: Date.now(),
    };
    onSaveGroove(saved);
    onBattleWithGroove(saved);
  };

  const beatPulse = isPlaying && currentStep >= 0 && currentStep % 4 === 0;
  const activePose = !isPlaying
    ? 'idle'
    : currentStep % 16 === 4
      ? 'left'
      : currentStep % 16 === 8
        ? 'up'
        : currentStep % 16 === 12
          ? 'right'
          : 'idle';

  const renderStemRow = <T extends string>(
    title: string,
    accentHex: string,
    channel: { pattern: T; volume: number; muted: boolean; solo: boolean },
    options: Array<{ id: T; label: string }>,
    onChange: (patch: Partial<{ pattern: T; volume: number; muted: boolean; solo: boolean }>) => void,
    extraAction?: React.ReactNode
  ) => (
    <div className="bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-xl p-4 sm:p-5 shadow-sm dark:shadow-none">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3.5">
        <div className="flex items-center gap-3">
          <span
            className="w-2.5 h-7 rounded-sm shrink-0"
            style={{ backgroundColor: accentHex }}
            aria-hidden="true"
          />
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white leading-tight">{title}</h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {channel.muted
                ? 'Muted'
                : channel.solo
                  ? 'Solo active'
                  : options.find((o) => o.id === channel.pattern)?.label}
            </span>
          </div>
        </div>

        {/* Volume + Mute/Solo */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">Vol</label>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(channel.volume * 100)}
              onChange={(e) => onChange({ volume: Number(e.target.value) / 100 })}
              className="w-24 accent-sky-500 cursor-pointer"
              aria-label={`${title} volume`}
            />
            <span className="text-xs font-mono tabular-nums text-slate-700 dark:text-slate-300 w-9 text-right">
              {Math.round(channel.volume * 100)}%
            </span>
          </div>

          <button
            type="button"
            onClick={() => onChange({ muted: !channel.muted })}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
              channel.muted
                ? 'bg-rose-500/15 dark:bg-rose-500/20 border-rose-500 dark:border-rose-400 text-rose-700 dark:text-rose-200'
                : 'bg-slate-100 dark:bg-[#0B1020] border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Mute
          </button>

          <button
            type="button"
            onClick={() => onChange({ solo: !channel.solo })}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
              channel.solo
                ? 'bg-amber-500/20 border-amber-500 dark:border-amber-400 text-amber-800 dark:text-amber-200'
                : 'bg-slate-100 dark:bg-[#0B1020] border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Solo
          </button>
        </div>
      </div>

      {/* Pattern Selector Buttons */}
      <div className="flex flex-wrap items-center gap-1.5">
        {options.map((opt) => {
          const active = channel.pattern === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChange({ pattern: opt.id })}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-sky-500 text-slate-950 border-sky-500 dark:border-sky-400 font-semibold'
                  : 'bg-slate-100 dark:bg-[#0B1020] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/25 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
        {extraAction}
      </div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Top Studio Header & Transport Bar */}
      <div className="bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-2xl p-5 sm:p-6 mb-6 shadow-sm dark:shadow-none">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center justify-center w-20 h-20 rounded-xl bg-slate-100 dark:bg-[#0B1020] border border-slate-200 dark:border-white/10 shrink-0 overflow-hidden">
              <CrownCharacter pose={activePose} beatPulse={beatPulse} size={84} showMic={false} avatar={avatar} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Funk &amp; Phonk Stem Mixer</h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Blend drum beats, slap or 808 basslines, wah-wah guitars or cowbells, and synth keys, then export a WAV loop or battle on stage.
              </p>
              <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">Quick Load:</span>
                <button
                  type="button"
                  onClick={() => {
                    setGroove((prev) => ({
                      ...prev,
                      name: 'Cyan Pocket Mix',
                      bpm: 118,
                      swing: 0.16,
                      rootMidi: 55,
                      drums: { ...prev.drums, pattern: 'pocket', muted: false },
                      bass: { ...prev.bass, pattern: 'slap', muted: false },
                      guitar: { ...prev.guitar, pattern: 'chicka', muted: false },
                      keys: { ...prev.keys, pattern: 'clav', muted: false },
                    }));
                    flashStatus('Loaded Funk Pocket preset');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-white/10 text-xs font-medium text-sky-700 dark:text-sky-300 transition-colors"
                >
                  Funk Pocket
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setGroove((prev) => ({
                      ...prev,
                      name: 'Drift Cowbell Mix',
                      bpm: 136,
                      swing: 0.04,
                      rootMidi: 53,
                      drums: { ...prev.drums, pattern: 'phonk', muted: false },
                      bass: { ...prev.bass, pattern: 'sub808', muted: false },
                      guitar: { ...prev.guitar, pattern: 'cowbell', muted: false },
                      keys: { ...prev.keys, pattern: 'phonkpad', muted: false },
                    }));
                    flashStatus('Loaded Drift Phonk preset');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-white/10 text-xs font-medium text-rose-700 dark:text-rose-300 transition-colors"
                >
                  Drift Phonk
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setGroove((prev) => ({
                      ...prev,
                      name: 'Midnight 808 Mix',
                      bpm: 152,
                      swing: 0.02,
                      rootMidi: 52,
                      drums: { ...prev.drums, pattern: 'drift', muted: false },
                      bass: { ...prev.bass, pattern: 'glide808', muted: false },
                      guitar: { ...prev.guitar, pattern: 'darkriff', muted: false },
                      keys: { ...prev.keys, pattern: 'bells', muted: false },
                    }));
                    flashStatus('Loaded Memphis 808 preset');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-white/10 text-xs font-medium text-amber-700 dark:text-amber-300 transition-colors"
                >
                  Memphis 808
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={isPlaying ? stopPlayback : startPlayback}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-colors whitespace-nowrap shrink-0 ${
                isPlaying
                  ? 'bg-rose-500 hover:bg-rose-400 text-white'
                  : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
              }`}
            >
              {isPlaying ? <Square className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
              {isPlaying ? 'Stop Loop' : 'Play Groove'}
            </button>

            <button
              type="button"
              onClick={handleRandomize}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 text-sm font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              <Shuffle className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              Randomize
            </button>

            <button
              type="button"
              onClick={handleSaveAndBattle}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-sky-500/40 dark:border-sky-400/40 bg-sky-50 dark:bg-sky-500/15 hover:bg-sky-100 dark:hover:bg-sky-500/25 text-sm font-semibold text-sky-700 dark:text-sky-300 transition-colors whitespace-nowrap shrink-0"
            >
              <Disc3 className="w-4 h-4" />
              Battle With Groove
            </button>
          </div>
        </div>

        {/* 16-Step Beat Playhead Bar */}
        <div className="mt-5 pt-5 border-t border-slate-200 dark:border-white/10">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
            <span>16-Step Sequencer Grid</span>
            <span className="font-mono tabular-nums">
              {groove.bpm} BPM · Swing {Math.round(groove.swing * 100)}%
            </span>
          </div>
          <div className="grid grid-cols-16 gap-1">
            {Array.from({ length: 16 }).map((_, idx) => {
              const isDownbeat = idx % 4 === 0;
              const active = currentStep === idx;
              return (
                <div
                  key={idx}
                  className={`h-3 rounded transition-colors ${
                    active
                      ? 'bg-sky-500 dark:bg-sky-400'
                      : isDownbeat
                        ? 'bg-slate-300 dark:bg-white/20'
                        : 'bg-slate-200 dark:bg-white/10'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Two-Column Studio Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 8 Columns: 4 Stem Mixer Strips */}
        <div className="lg:col-span-8 space-y-4">
          {renderStemRow('Drum Beat', '#F43F5E', groove.drums, DRUM_OPTIONS, (patch) =>
            setGroove((prev) => ({ ...prev, drums: { ...prev.drums, ...patch } }))
          )}
          {renderStemRow(
            'Bassline / 808 Sub',
            '#00B8FF',
            groove.bass,
            BASS_OPTIONS,
            (patch) =>
              setGroove((prev) => ({
                ...prev,
                bass: { ...prev.bass, ...patch },
                generatedBass:
                  patch.pattern === 'generated' && generatedBass
                    ? generatedBass
                    : prev.generatedBass,
              })),
            onOpenBassGenerator ? (
              <button
                type="button"
                onClick={onOpenBassGenerator}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-amber-500/40 bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-500/25 transition-colors whitespace-nowrap shrink-0"
              >
                Bass Generator
              </button>
            ) : undefined
          )}
          {renderStemRow('Wah Guitar / Cowbell Lead', '#F59E0B', groove.guitar, GUITAR_OPTIONS, (patch) =>
            setGroove((prev) => ({ ...prev, guitar: { ...prev.guitar, ...patch } }))
          )}
          {renderStemRow('Brass, Bells & Keys', '#10B981', groove.keys, KEYS_OPTIONS, (patch) =>
            setGroove((prev) => ({ ...prev, keys: { ...prev.keys, ...patch } }))
          )}
        </div>

        {/* Right 4 Columns: Groove Parameters, Export, and Saved Mixes */}
        <div className="lg:col-span-4 space-y-5">
          {/* Master Tempo, Key, Swing */}
          <div className="bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-xl p-5 space-y-4 shadow-sm dark:shadow-none">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Groove Settings &amp; Export</h3>

            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                Groove Title
              </label>
              <input
                type="text"
                value={groove.name}
                maxLength={32}
                onChange={(e) => setGroove((prev) => ({ ...prev, name: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0B1020] border border-slate-300 dark:border-white/15 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-sky-500 dark:focus:border-sky-400"
                placeholder="My Funk Groove"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-slate-500 dark:text-slate-400">Tempo</span>
                <span className="font-mono tabular-nums text-slate-900 dark:text-white font-semibold">
                  {groove.bpm} BPM
                </span>
              </div>
              <input
                type="range"
                min={90}
                max={160}
                value={groove.bpm}
                onChange={(e) =>
                  setGroove((prev) => ({ ...prev, bpm: Number(e.target.value) }))
                }
                className="w-full accent-sky-500 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-slate-500 dark:text-slate-400">Pocket Swing</span>
                <span className="font-mono tabular-nums text-slate-900 dark:text-white font-semibold">
                  {Math.round(groove.swing * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={35}
                value={Math.round(groove.swing * 100)}
                onChange={(e) =>
                  setGroove((prev) => ({ ...prev, swing: Number(e.target.value) / 100 }))
                }
                className="w-full accent-sky-500 cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                Musical Key
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {KEY_SIGNATURES.map((ks) => (
                  <button
                    key={ks.midi}
                    type="button"
                    onClick={() => setGroove((prev) => ({ ...prev, rootMidi: ks.midi }))}
                    className={`py-1.5 px-2.5 rounded-lg text-xs font-medium border transition-colors ${
                      groove.rootMidi === ks.midi
                        ? 'bg-sky-50 dark:bg-sky-500/20 border-sky-500 dark:border-sky-400 text-sky-800 dark:text-sky-200'
                        : 'bg-slate-50 dark:bg-[#0B1020] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/25'
                    }`}
                  >
                    {ks.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Export Controls */}
            <div className="pt-3 border-t border-slate-200 dark:border-white/10 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 dark:text-slate-400">Export Length</span>
                <div className="flex items-center gap-1 bg-slate-100 dark:bg-[#0B1020] p-1 rounded-lg border border-slate-200 dark:border-white/10">
                  {([4, 8] as const).map((bars) => (
                    <button
                      key={bars}
                      type="button"
                      onClick={() => setExportBars(bars)}
                      className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                        exportBars === bars
                          ? 'bg-sky-500 text-slate-950 font-semibold'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {bars} Bars
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                disabled={isExporting}
                onClick={handleExportWav}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-60 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                {isExporting ? 'Rendering Audio...' : `Export ${exportBars}-Bar WAV`}
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleSavePreset}
                  className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-white/15 text-xs font-medium text-slate-800 dark:text-slate-200 transition-colors whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  Save to Stage
                </button>
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-white/15 text-xs font-medium text-slate-800 dark:text-slate-200 transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                  Export JSON
                </button>
              </div>

              {statusNote && (
                <p className="text-xs text-sky-700 dark:text-sky-300 font-medium pt-1">{statusNote}</p>
              )}
            </div>
          </div>

          {/* Saved Custom Grooves */}
          <div className="bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-xl p-5 shadow-sm dark:shadow-none">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
              Saved Custom Grooves ({savedGrooves.length})
            </h3>
            {savedGrooves.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Save a stem mix to load it later or play it in Rhythm Battle.
              </p>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {savedGrooves.map((sg) => (
                  <div
                    key={sg.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-slate-50 dark:bg-[#0B1020] border border-slate-200 dark:border-white/10"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setGroove(sg);
                        flashStatus(`Loaded "${sg.name}"`);
                      }}
                      className="text-left min-w-0 flex-1"
                    >
                      <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                        {sg.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                        {sg.bpm} BPM · {sg.drums.pattern}/{sg.bass.pattern}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteGroove(sg.id)}
                      aria-label={`Delete ${sg.name}`}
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
