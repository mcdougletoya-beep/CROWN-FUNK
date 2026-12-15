import React, { useEffect, useRef, useState } from 'react';
import {
  AvatarConfig,
  BassArticulation,
  BassGeneratorParams,
  BassGrooveStyleId,
  BassScaleId,
  BassStepEvent,
  GeneratedBassGroove,
  MusicComposition,
} from '../types/game';
import {
  BASS_KEY_OPTIONS,
  BASS_SCALES,
  BASS_STYLE_PRESETS,
  bassGrooveToMusicComposition,
  generateFunkBassGroove,
  getStepMidi,
  midiToNoteName,
  scheduleBassGrooveStep,
  triggerArticulatedBass,
} from '../audio/bassGrooveGenerator';
import {
  renderBassGrooveToWav,
  stepTimeWithSwing,
  triggerHiHat,
  triggerKick,
  triggerSnare,
} from '../audio/funkSynth';
import { CrownCharacter } from './CrownCharacter';
import {
  Disc3,
  Download,
  Music2,
  Play,
  Shuffle,
  Sliders,
  Square,
  Volume2,
} from 'lucide-react';

interface BassGrooveGeneratorProps {
  audioCtxRef: React.MutableRefObject<AudioContext | null>;
  avatar?: AvatarConfig;
  currentGroove: GeneratedBassGroove;
  onChangeGroove: (next: GeneratedBassGroove) => void;
  onSendToMixer: (groove: GeneratedBassGroove) => void;
  onSendToMusicMaker: (groove: GeneratedBassGroove) => void;
  onBattleWithBass: (comp: MusicComposition) => void;
}

const ARTICULATIONS: Array<{
  id: BassArticulation;
  short: string;
  label: string;
  activeClass: string;
}> = [
  {
    id: 'slap',
    short: 'SLAP',
    label: 'Thumb Slap',
    activeClass:
      'bg-sky-500 text-slate-950 border-sky-500 dark:border-sky-400 font-bold',
  },
  {
    id: 'pop',
    short: 'POP',
    label: 'Octave Pop',
    activeClass:
      'bg-amber-400 text-slate-950 border-amber-500 dark:border-amber-300 font-bold',
  },
  {
    id: 'finger',
    short: 'FNGR',
    label: 'Fingerstyle',
    activeClass:
      'bg-emerald-500 text-slate-950 border-emerald-500 dark:border-emerald-400 font-bold',
  },
  {
    id: 'ghost',
    short: 'GHST',
    label: 'Ghost Note',
    activeClass:
      'bg-slate-600 text-white border-slate-600 dark:bg-slate-500 dark:border-slate-400 font-bold',
  },
  {
    id: 'slide',
    short: 'SLDE',
    label: 'Pitch Slide',
    activeClass:
      'bg-violet-500 text-white border-violet-500 dark:border-violet-400 font-bold',
  },
];

const STEP_LABELS = [
  '1', 'e', '&', 'a',
  '2', 'e', '&', 'a',
  '3', 'e', '&', 'a',
  '4', 'e', '&', 'a',
];

export const BassGrooveGenerator: React.FC<BassGrooveGeneratorProps> = ({
  audioCtxRef,
  avatar,
  currentGroove,
  onChangeGroove,
  onSendToMixer,
  onSendToMusicMaker,
  onBattleWithBass,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const [includePocketDrums, setIncludePocketDrums] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [statusNote, setStatusNote] = useState('');

  const grooveRef = useRef(currentGroove);
  grooveRef.current = currentGroove;
  const includeDrumsRef = useRef(includePocketDrums);
  includeDrumsRef.current = includePocketDrums;

  const isPlayingRef = useRef(false);
  const schedulerRef = useRef<number | null>(null);
  const nextBarStartRef = useRef(0);
  const nextStepIdxRef = useRef(0);
  const stepQueueRef = useRef<Array<{ step: number; time: number }>>([]);
  const rafRef = useRef<number | null>(null);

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
    setTimeout(() => {
      setStatusNote((prev) => (prev === msg ? '' : prev));
    }, 3000);
  };

  const stopPlayback = () => {
    isPlayingRef.current = false;
    setIsPlaying(false);
    setCurrentStep(-1);
    if (schedulerRef.current !== null) {
      clearInterval(schedulerRef.current);
      schedulerRef.current = null;
    }
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    stepQueueRef.current = [];
  };

  const startPlayback = () => {
    const ctx = ensureAudio();
    stopPlayback();

    isPlayingRef.current = true;
    setIsPlaying(true);

    nextBarStartRef.current = ctx.currentTime + 0.05;
    nextStepIdxRef.current = 0;

    const scheduleLoop = () => {
      if (!isPlayingRef.current) return;
      const g = grooveRef.current;
      const stepDur = 60 / g.params.bpm / 4;
      const barDur = stepDur * 16;

      while (true) {
        const step = nextStepIdxRef.current;
        const t = stepTimeWithSwing(
          nextBarStartRef.current,
          step,
          stepDur,
          g.params.swing
        );
        if (t > ctx.currentTime + 0.14) break;

        scheduleBassGrooveStep(ctx, ctx.destination, g, step, t, 0.68);

        if (includeDrumsRef.current) {
          if ([0, 3, 6, 10, 14].includes(step)) {
            triggerKick(ctx, ctx.destination, t, 0.72);
          }
          if (step === 4 || step === 12) {
            triggerSnare(ctx, ctx.destination, t, 0.48);
          }
          if (step === 7 || step === 15) {
            triggerHiHat(ctx, ctx.destination, t, true, 0.17);
          } else if (step % 2 === 0) {
            triggerHiHat(ctx, ctx.destination, t, false, 0.15);
          }
        }

        stepQueueRef.current.push({ step, time: t });
        nextStepIdxRef.current += 1;
        if (nextStepIdxRef.current >= 16) {
          nextStepIdxRef.current = 0;
          nextBarStartRef.current += barDur;
        }
      }
    };

    schedulerRef.current = window.setInterval(scheduleLoop, 25);
    scheduleLoop();

    const updatePlayhead = () => {
      if (!isPlayingRef.current) return;
      const now = ctx.currentTime;
      while (stepQueueRef.current.length > 0 && stepQueueRef.current[0].time <= now) {
        const item = stepQueueRef.current.shift()!;
        setCurrentStep(item.step);
      }
      rafRef.current = requestAnimationFrame(updatePlayhead);
    };
    rafRef.current = requestAnimationFrame(updatePlayhead);
  };

  useEffect(() => {
    return () => {
      stopPlayback();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const auditionStep = (ev: BassStepEvent) => {
    const ctx = ensureAudio();
    const midi = getStepMidi(
      currentGroove.params.rootMidi,
      currentGroove.params.scale,
      ev
    );
    const stepDur = 60 / currentGroove.params.bpm / 4;
    triggerArticulatedBass(
      ctx,
      ctx.destination,
      ctx.currentTime + 0.01,
      midi,
      ev.durSteps * stepDur,
      ev.articulation,
      {
        accent: ev.accent,
        slapPunch: currentGroove.params.slapPunch,
        popSnap: currentGroove.params.popSnap,
        gainAmount: 0.72,
      }
    );
  };

  const auditionQuickPad = (
    articulation: BassArticulation,
    octaveOffset: 0 | 1 = 0,
    scaleDegree = 0
  ) => {
    const ctx = ensureAudio();
    const midi = getStepMidi(currentGroove.params.rootMidi, currentGroove.params.scale, {
      scaleDegree,
      octaveOffset,
    });
    triggerArticulatedBass(ctx, ctx.destination, ctx.currentTime + 0.01, midi, 0.24, articulation, {
      accent: articulation === 'ghost' ? 0.65 : 0.96,
      slapPunch: currentGroove.params.slapPunch,
      popSnap: currentGroove.params.popSnap,
      gainAmount: 0.75,
    });
  };

  const regenerateWithParams = (
    patch: Partial<BassGeneratorParams>,
    bumpSeed = false
  ) => {
    const nextParams: BassGeneratorParams = {
      ...currentGroove.params,
      ...patch,
      seed: bumpSeed
        ? currentGroove.params.seed + 1
        : patch.seed ?? currentGroove.params.seed,
    };
    const next = generateFunkBassGroove(nextParams);
    onChangeGroove(next);
  };

  const updateTransportParams = (patch: Partial<BassGeneratorParams>) => {
    onChangeGroove({
      ...currentGroove,
      params: { ...currentGroove.params, ...patch },
    });
  };

  const updateStep = (stepIdx: number, patch: Partial<BassStepEvent>) => {
    const nextSteps = currentGroove.steps.map((s) =>
      s.step === stepIdx ? { ...s, ...patch } : s
    );
    const updated = { ...currentGroove, steps: nextSteps };
    onChangeGroove(updated);
    const target = nextSteps[stepIdx];
    if (target && target.active) {
      auditionStep(target);
    }
  };

  const cycleStepNote = (stepIdx: number) => {
    const s = currentGroove.steps[stepIdx];
    if (!s) return;
    const scaleLen = BASS_SCALES[currentGroove.params.scale].intervals.length;
    if (!s.active) {
      updateStep(stepIdx, { active: true, scaleDegree: 0 });
      return;
    }
    const nextDeg = (s.scaleDegree + 1) % scaleLen;
    updateStep(stepIdx, { scaleDegree: nextDeg });
  };

  const handleApplyStylePreset = (styleId: BassGrooveStyleId) => {
    const preset = BASS_STYLE_PRESETS[styleId];
    const nextParams: BassGeneratorParams = {
      ...preset.defaults,
      rootMidi: currentGroove.params.rootMidi,
      seed: currentGroove.params.seed + 1,
    };
    onChangeGroove(generateFunkBassGroove(nextParams));
    flash(`Generated ${preset.label} bassline`);
  };

  const handleExportWav = async () => {
    setIsExporting(true);
    try {
      const blob = await renderBassGrooveToWav(currentGroove, includePocketDrums, 4);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const slug =
        currentGroove.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '') || 'funk-bass-groove';
      a.href = url;
      a.download = `${slug}-${currentGroove.params.bpm}bpm.wav`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      flash(
        `Exported 4-bar WAV (${includePocketDrums ? 'Bass + Pocket Drums' : 'Solo Bass'})`
      );
    } catch {
      flash('Failed to export WAV');
    } finally {
      setIsExporting(false);
    }
  };

  const { params, steps } = currentGroove;
  const activeScale = BASS_SCALES[params.scale];
  const activeNotesCount = steps.filter((s) => s.active).length;
  const slapCount = steps.filter((s) => s.active && s.articulation === 'slap').length;
  const popCount = steps.filter((s) => s.active && s.articulation === 'pop').length;
  const ghostCount = steps.filter((s) => s.active && s.articulation === 'ghost').length;

  const beatPulse = isPlaying && currentStep >= 0 && currentStep % 4 === 0;
  const activePose = !isPlaying
    ? 'idle'
    : currentStep >= 0 && steps[currentStep]?.active
      ? steps[currentStep].articulation === 'pop'
        ? 'up'
        : steps[currentStep].articulation === 'slap'
          ? 'down'
          : currentStep % 8 === 2
            ? 'left'
            : 'right'
      : 'idle';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Top Header & Transport Card */}
      <div className="bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-2xl p-5 sm:p-6 shadow-sm dark:shadow-none">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center justify-center w-20 h-20 rounded-xl bg-slate-100 dark:bg-[#0B1020] border border-slate-200 dark:border-white/10 shrink-0 overflow-hidden">
              <CrownCharacter
                pose={activePose}
                beatPulse={beatPulse}
                size={84}
                showMic={false}
                avatar={avatar}
              />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                Syncopated Funk Bass Groove Generator
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Generate tight pocket basslines with thumb slap, octave pop, muted ghost thwacks, and pitch slides.
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                <span>{activeNotesCount}/16 Active Steps</span>
                <span aria-hidden="true">·</span>
                <span>{slapCount} Slap</span>
                <span aria-hidden="true">·</span>
                <span>{popCount} Pop</span>
                <span aria-hidden="true">·</span>
                <span>{ghostCount} Ghost</span>
                <span aria-hidden="true">·</span>
                <span>{params.bpm} BPM</span>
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
              {isPlaying ? (
                <Square className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current" />
              )}
              {isPlaying ? 'Stop Loop' : 'Play Bass Groove'}
            </button>

            <button
              type="button"
              onClick={() => {
                regenerateWithParams({}, true);
                flash('Generated fresh syncopated funk bassline');
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
            >
              <Shuffle className="w-4 h-4" />
              Generate Groove
            </button>

            <button
              type="button"
              onClick={() => setIncludePocketDrums((d) => !d)}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                includePocketDrums
                  ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-500 dark:border-emerald-400 text-emerald-700 dark:text-emerald-200'
                  : 'bg-slate-100 dark:bg-[#0B1020] border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-300'
              }`}
            >
              Pocket Drums: {includePocketDrums ? 'On' : 'Solo Bass'}
            </button>
          </div>
        </div>

        {/* Audition Articulation Test Pads */}
        <div className="mt-5 pt-4 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
              <Volume2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              Audition Articulation:
            </span>
            <button
              type="button"
              onClick={() => auditionQuickPad('slap', 0, 0)}
              className="px-3 py-1.5 rounded-lg bg-sky-50 dark:bg-sky-500/15 hover:bg-sky-100 dark:hover:bg-sky-500/25 border border-sky-500/40 text-xs font-semibold text-sky-800 dark:text-sky-200 transition-colors whitespace-nowrap"
            >
              Thumb Slap (Root)
            </button>
            <button
              type="button"
              onClick={() => auditionQuickPad('pop', 1, 0)}
              className="px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-500/15 hover:bg-amber-100 dark:hover:bg-amber-500/25 border border-amber-500/40 text-xs font-semibold text-amber-800 dark:text-amber-200 transition-colors whitespace-nowrap"
            >
              String Pop (+Oct)
            </button>
            <button
              type="button"
              onClick={() => auditionQuickPad('ghost', 0, 0)}
              className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-white/15 text-xs font-semibold text-slate-700 dark:text-slate-300 transition-colors whitespace-nowrap"
            >
              Ghost Thwack
            </button>
            <button
              type="button"
              onClick={() => auditionQuickPad('finger', 0, Math.min(3, activeScale.intervals.length - 1))}
              className="px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 hover:bg-emerald-100 dark:hover:bg-emerald-500/25 border border-emerald-500/40 text-xs font-semibold text-emerald-800 dark:text-emerald-200 transition-colors whitespace-nowrap"
            >
              Finger Pluck
            </button>
            <button
              type="button"
              onClick={() => auditionQuickPad('slide', 0, Math.min(2, activeScale.intervals.length - 1))}
              className="px-3 py-1.5 rounded-lg bg-violet-50 dark:bg-violet-500/15 hover:bg-violet-100 dark:hover:bg-violet-500/25 border border-violet-500/40 text-xs font-semibold text-violet-800 dark:text-violet-200 transition-colors whitespace-nowrap"
            >
              Pitch Slide
            </button>
          </div>
          {statusNote && (
            <span className="text-xs font-semibold text-sky-700 dark:text-sky-300">
              {statusNote}
            </span>
          )}
        </div>
      </div>

      {/* Main Two-Column Generator Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 8 Columns: Style Presets + Interactive 16-Step Syncopation & Articulation Grid */}
        <div className="lg:col-span-8 space-y-5">
          {/* Style Templates */}
          <div className="bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-xl p-5 shadow-sm dark:shadow-none">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Pocket Style Presets
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {BASS_STYLE_PRESETS[params.style].description}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(BASS_STYLE_PRESETS) as BassGrooveStyleId[]).map((styleId) => {
                const active = params.style === styleId;
                return (
                  <button
                    key={styleId}
                    type="button"
                    onClick={() => handleApplyStylePreset(styleId)}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-sky-500 text-slate-950 border-sky-500 dark:border-sky-400'
                        : 'bg-slate-100 dark:bg-[#0B1020] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/25'
                    }`}
                  >
                    {BASS_STYLE_PRESETS[styleId].label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 16-Step Interactive Syncopation & Articulation Editor */}
          <div className="bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-xl p-5 shadow-sm dark:shadow-none">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  16-Step Syncopation &amp; Articulation Grid
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Toggle steps, cycle note pitch, switch +Octave, or assign Slap, Pop, Finger, Ghost, and Slide per 16th note.
                </p>
              </div>
              <input
                type="text"
                value={currentGroove.name}
                maxLength={32}
                onChange={(e) =>
                  onChangeGroove({ ...currentGroove, name: e.target.value })
                }
                aria-label="Bass groove name"
                className="w-52 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#0B1020] border border-slate-200 dark:border-white/15 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-sky-500"
              />
            </div>

            <div className="overflow-x-auto pb-2">
              <div className="min-w-[680px] grid grid-cols-8 sm:grid-cols-16 gap-1.5">
                {steps.map((ev, idx) => {
                  const isDownbeat = idx % 4 === 0;
                  const isPlayhead = currentStep === idx;
                  const midi = getStepMidi(params.rootMidi, params.scale, ev);
                  const noteName =
                    ev.articulation === 'ghost' ? 'MUTE' : midiToNoteName(midi);

                  return (
                    <div
                      key={idx}
                      className={`rounded-xl border p-1.5 flex flex-col items-center gap-1.5 transition-colors ${
                        isPlayhead
                          ? 'bg-sky-50 dark:bg-sky-500/20 border-sky-500 dark:border-sky-400'
                          : isDownbeat
                            ? 'bg-slate-100/80 dark:bg-[#0E162B] border-slate-300 dark:border-white/15'
                            : 'bg-slate-50 dark:bg-[#0B1020] border-slate-200 dark:border-white/10'
                      }`}
                    >
                      {/* Beat Label & Step On/Off */}
                      <button
                        type="button"
                        onClick={() => updateStep(idx, { active: !ev.active })}
                        title={`Toggle step ${idx + 1}`}
                        className={`w-full py-1 rounded-md text-[11px] font-mono tabular-nums font-bold transition-colors ${
                          ev.active
                            ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950'
                            : 'bg-slate-200/70 dark:bg-white/5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {STEP_LABELS[idx]}
                      </button>

                      {/* Pitch / Scale Degree Cycle */}
                      <button
                        type="button"
                        disabled={!ev.active}
                        onClick={() => cycleStepNote(idx)}
                        title="Click to cycle pitch in scale"
                        className={`w-full py-1 rounded text-[11px] font-mono tabular-nums font-semibold transition-colors ${
                          ev.active
                            ? 'bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white hover:border-sky-400'
                            : 'text-slate-400 dark:text-slate-600 opacity-40 cursor-not-allowed'
                        }`}
                      >
                        {ev.active ? noteName : '—'}
                      </button>

                      {/* Octave Jump Toggle */}
                      <button
                        type="button"
                        disabled={!ev.active || ev.articulation === 'ghost'}
                        onClick={() =>
                          updateStep(idx, {
                            octaveOffset: ev.octaveOffset === 1 ? 0 : 1,
                          })
                        }
                        className={`w-full py-0.5 rounded text-[10px] font-mono font-semibold border transition-colors ${
                          !ev.active || ev.articulation === 'ghost'
                            ? 'opacity-35 border-transparent text-slate-400 cursor-not-allowed'
                            : ev.octaveOffset === 1
                              ? 'bg-amber-400/25 border-amber-500 text-amber-800 dark:text-amber-200'
                              : 'bg-transparent border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {ev.octaveOffset === 1 ? '+OCT' : 'BASE'}
                      </button>

                      {/* Articulation Selector */}
                      <div className="w-full space-y-1 pt-0.5">
                        {ARTICULATIONS.map((art) => {
                          const isArt = ev.active && ev.articulation === art.id;
                          return (
                            <button
                              key={art.id}
                              type="button"
                              onClick={() =>
                                updateStep(idx, {
                                  active: true,
                                  articulation: art.id,
                                  octaveOffset:
                                    art.id === 'pop' && ev.articulation !== 'pop'
                                      ? 1
                                      : art.id === 'slap' && ev.octaveOffset === 1
                                        ? 0
                                        : ev.octaveOffset,
                                })
                              }
                              title={art.label}
                              className={`w-full py-0.5 rounded text-[9px] font-mono tracking-tight border transition-colors ${
                                isArt
                                  ? art.activeClass
                                  : 'bg-transparent border-slate-200/80 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:border-slate-400 dark:hover:border-white/25'
                              }`}
                            >
                              {art.short}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Integration & Export Bar */}
          <div className="bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-xl p-5 flex flex-wrap items-center justify-between gap-3 shadow-sm dark:shadow-none">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onSendToMixer(currentGroove);
                  flash('Loaded generated bassline into Groove Mixer');
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap"
              >
                <Sliders className="w-4 h-4" />
                Send to Groove Mixer
              </button>

              <button
                type="button"
                onClick={() => onSendToMusicMaker(currentGroove)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-white/15 text-sm font-semibold text-slate-800 dark:text-slate-200 transition-colors whitespace-nowrap"
              >
                <Music2 className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                Open in Music Maker
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={isExporting}
                onClick={handleExportWav}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-semibold text-sm transition-colors whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                {isExporting ? 'Rendering...' : 'Export 4-Bar WAV'}
              </button>
            </div>
          </div>
        </div>

        {/* Right 4 Columns: Syncopation, Articulation Ratios & Tone Controls */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-xl p-5 space-y-4 shadow-sm dark:shadow-none">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Groove &amp; Articulation Engine
            </h2>

            {/* Root Key */}
            <div>
              <span className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                Root Key
              </span>
              <div className="grid grid-cols-5 gap-1.5">
                {BASS_KEY_OPTIONS.map((k) => (
                  <button
                    key={k.rootMidi}
                    type="button"
                    onClick={() => updateTransportParams({ rootMidi: k.rootMidi })}
                    className={`py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      params.rootMidi === k.rootMidi
                        ? 'bg-sky-500 text-slate-950 border-sky-500'
                        : 'bg-slate-50 dark:bg-[#0B1020] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {k.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Funk Scale */}
            <div>
              <span className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                Scale Mode
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(BASS_SCALES) as BassScaleId[]).map((scaleId) => (
                  <button
                    key={scaleId}
                    type="button"
                    onClick={() => regenerateWithParams({ scale: scaleId })}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      params.scale === scaleId
                        ? 'bg-sky-50 dark:bg-sky-500/20 border-sky-500 dark:border-sky-400 text-sky-800 dark:text-sky-200 font-semibold'
                        : 'bg-slate-50 dark:bg-[#0B1020] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {BASS_SCALES[scaleId].label}
                  </button>
                ))}
              </div>
            </div>

            {/* Syncopation Density */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  Syncopation Density
                </span>
                <span className="font-mono tabular-nums text-slate-900 dark:text-white font-semibold">
                  {Math.round(params.syncopation * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                value={Math.round(params.syncopation * 100)}
                onChange={(e) =>
                  regenerateWithParams({ syncopation: Number(e.target.value) / 100 })
                }
                className="w-full accent-sky-500 cursor-pointer"
              />
            </div>

            {/* Slap Ratio */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  Thumb Slap Probability
                </span>
                <span className="font-mono tabular-nums text-sky-600 dark:text-sky-300 font-semibold">
                  {Math.round(params.slapRatio * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(params.slapRatio * 100)}
                onChange={(e) =>
                  regenerateWithParams({ slapRatio: Number(e.target.value) / 100 })
                }
                className="w-full accent-sky-500 cursor-pointer"
              />
            </div>

            {/* Pop Ratio */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  Octave Pop Probability
                </span>
                <span className="font-mono tabular-nums text-amber-600 dark:text-amber-300 font-semibold">
                  {Math.round(params.popRatio * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(params.popRatio * 100)}
                onChange={(e) =>
                  regenerateWithParams({ popRatio: Number(e.target.value) / 100 })
                }
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>

            {/* Ghost Notes */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  Ghost Thwack Density
                </span>
                <span className="font-mono tabular-nums text-slate-900 dark:text-white font-semibold">
                  {Math.round(params.ghostDensity * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(params.ghostDensity * 100)}
                onChange={(e) =>
                  regenerateWithParams({ ghostDensity: Number(e.target.value) / 100 })
                }
                className="w-full accent-slate-500 cursor-pointer"
              />
            </div>

            {/* Octave Jump */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  Octave Leap Range
                </span>
                <span className="font-mono tabular-nums text-slate-900 dark:text-white font-semibold">
                  {Math.round(params.octaveJump * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(params.octaveJump * 100)}
                onChange={(e) =>
                  regenerateWithParams({ octaveJump: Number(e.target.value) / 100 })
                }
                className="w-full accent-sky-500 cursor-pointer"
              />
            </div>

            {/* Tone Shaping + Tempo & Swing */}
            <div className="pt-3 border-t border-slate-200 dark:border-white/10 space-y-3">
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-slate-500 dark:text-slate-400">Slap Thumb Punch</span>
                  <span className="font-mono tabular-nums text-slate-900 dark:text-white font-semibold">
                    {Math.round(params.slapPunch * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(params.slapPunch * 100)}
                  onChange={(e) =>
                    updateTransportParams({ slapPunch: Number(e.target.value) / 100 })
                  }
                  className="w-full accent-sky-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-slate-500 dark:text-slate-400">Pop String Snap</span>
                  <span className="font-mono tabular-nums text-slate-900 dark:text-white font-semibold">
                    {Math.round(params.popSnap * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(params.popSnap * 100)}
                  onChange={(e) =>
                    updateTransportParams({ popSnap: Number(e.target.value) / 100 })
                  }
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-slate-500 dark:text-slate-400">Tempo</span>
                    <span className="font-mono tabular-nums text-slate-900 dark:text-white font-semibold">
                      {params.bpm} BPM
                    </span>
                  </div>
                  <input
                    type="range"
                    min={88}
                    max={152}
                    value={params.bpm}
                    onChange={(e) =>
                      updateTransportParams({ bpm: Number(e.target.value) })
                    }
                    className="w-full accent-sky-500 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-slate-500 dark:text-slate-400">Swing</span>
                    <span className="font-mono tabular-nums text-slate-900 dark:text-white font-semibold">
                      {Math.round(params.swing * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={32}
                    value={Math.round(params.swing * 100)}
                    onChange={(e) =>
                      updateTransportParams({ swing: Number(e.target.value) / 100 })
                    }
                    className="w-full accent-sky-500 cursor-pointer"
                  />
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                stopPlayback();
                onBattleWithBass(bassGrooveToMusicComposition(currentGroove));
              }}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-sky-500/40 dark:border-sky-400/40 bg-sky-50 dark:bg-sky-500/15 hover:bg-sky-100 dark:hover:bg-sky-500/25 text-sm font-semibold text-sky-700 dark:text-sky-300 transition-colors whitespace-nowrap"
            >
              <Disc3 className="w-4 h-4" />
              Battle With Bass Groove
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
