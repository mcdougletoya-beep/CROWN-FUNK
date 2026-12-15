import React, { useState } from 'react';
import { CrownCharacter } from './CrownCharacter';
import { AvatarConfig, CharacterPose, Lane } from '../types/game';
import { triggerCharacterVocal, triggerMissSound } from '../audio/funkSynth';
import { Volume2 } from 'lucide-react';

interface PoseStudioProps {
  audioCtxRef: React.MutableRefObject<AudioContext | null>;
  avatar?: AvatarConfig;
}

const POSES: Array<{ id: CharacterPose; label: string; keyHint: string; lane?: Lane; midi?: number }> = [
  { id: 'idle', label: 'Idle', keyHint: 'Bounce' },
  { id: 'left', label: 'Sing Left', keyHint: 'A / ←', lane: 0, midi: 67 },
  { id: 'down', label: 'Sing Down', keyHint: 'S / ↓', lane: 1, midi: 64 },
  { id: 'up', label: 'Sing Up', keyHint: 'W / ↑', lane: 2, midi: 74 },
  { id: 'right', label: 'Sing Right', keyHint: 'D / →', lane: 3, midi: 71 },
  { id: 'miss', label: 'Miss', keyHint: 'Error' },
  { id: 'victory', label: 'Victory', keyHint: 'Win', lane: 2, midi: 79 },
];

export const PoseStudio: React.FC<PoseStudioProps> = ({ audioCtxRef, avatar }) => {
  const [activePose, setActivePose] = useState<CharacterPose>('idle');
  const [beatPulse, setBeatPulse] = useState(false);
  const [showMic, setShowMic] = useState(true);

  const ensureAudio = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioContext();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  };

  const handleSelectPose = (item: (typeof POSES)[number]) => {
    setActivePose(item.id);
    setBeatPulse(true);
    setTimeout(() => setBeatPulse(false), 140);

    const ctx = ensureAudio();
    if (item.id === 'miss') {
      triggerMissSound(ctx, ctx.destination, ctx.currentTime);
    } else if (item.lane !== undefined && item.midi !== undefined) {
      triggerCharacterVocal(ctx, ctx.destination, ctx.currentTime, item.midi, 0.24, 'player', item.lane);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Stage Preview */}
        <div className="lg:col-span-7 bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-2xl p-8 flex flex-col items-center justify-between min-h-[420px] shadow-sm dark:shadow-none">
          <div className="w-full flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Blue Crown Template Rig</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                Interactive animation check for every rhythm pose
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowMic((v) => !v)}
              className="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/15 bg-slate-100 dark:bg-[#0B1020] hover:bg-slate-200 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              {showMic ? 'Hide Mic' : 'Show Mic'}
            </button>
          </div>

          <div className="my-6 flex items-center justify-center relative">
            <div className="absolute w-56 h-56 rounded-full bg-sky-500/15 dark:bg-sky-500/10 blur-2xl pointer-events-none" />
            <CrownCharacter
              pose={activePose}
              beatPulse={beatPulse}
              size={270}
              showMic={showMic}
              avatar={avatar}
            />
          </div>

          <div className="w-full flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-white/10 pt-4">
            <span>Active Pose: {POSES.find((p) => p.id === activePose)?.label}</span>
            <span>3-Point Royal Crown · Stick Limbs</span>
          </div>
        </div>

        {/* Pose Trigger Controls */}
        <div className="lg:col-span-5 bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/10 rounded-2xl p-6 flex flex-col justify-between shadow-sm dark:shadow-none">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Test Character Poses</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-5">
              Click any pose button to preview the character animation and hear its vocal synth pitch.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
              {POSES.map((item) => {
                const isActive = activePose === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectPose(item)}
                    className={`flex items-center justify-between px-4 py-3 rounded-xl border text-left transition-colors ${
                      isActive
                        ? 'bg-sky-50 dark:bg-sky-500/15 border-sky-500 dark:border-sky-400 text-slate-900 dark:text-white'
                        : 'bg-slate-50 dark:bg-[#0B1020] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/25 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Volume2 className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                      <span className="font-medium text-sm">{item.label}</span>
                    </div>
                    <span className="text-xs font-mono text-slate-500 dark:text-slate-400">{item.keyHint}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setBeatPulse(true);
              setTimeout(() => setBeatPulse(false), 160);
            }}
            className="mt-6 w-full py-2.5 px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap"
          >
            Trigger Beat Bounce
          </button>
        </div>
      </div>
    </div>
  );
};
