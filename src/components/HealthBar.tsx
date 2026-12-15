import React from 'react';
import { OpponentId } from '../types/game';

interface HealthBarProps {
  health: number; // 0..100 (50 is tied, 100 is player dominating, 0 is game over)
  opponentName: string;
  opponentId: OpponentId;
  playerName?: string;
  playerColor?: string;
}

export const HealthBar: React.FC<HealthBarProps> = ({
  health,
  opponentName,
  opponentId,
  playerName,
  playerColor = '#00B8FF',
}) => {
  const clamped = Math.max(0, Math.min(100, health));
  const oppColor =
    opponentId === 'metronome'
      ? '#F43F5E'
      : opponentId === 'vinyl'
        ? '#9333EA'
        : opponentId === 'speaker'
          ? '#F59E0B'
          : opponentId === 'phonk'
            ? '#DC2626'
            : '#10B981';

  const statusLabel =
    clamped >= 70
      ? 'Dominating'
      : clamped >= 40
        ? 'Even Duel'
        : clamped >= 20
          ? 'In Danger'
          : 'Critical';

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="flex items-center justify-between text-xs text-slate-700 dark:text-slate-300 mb-1.5 px-1">
        <span className="font-medium text-slate-700 dark:text-slate-300 truncate max-w-[160px]">
          {opponentName}
        </span>
        <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
          HP {Math.round(clamped)}% · {statusLabel}
        </span>
        <span className="font-semibold text-sky-600 dark:text-sky-400 truncate max-w-[160px]">
          {playerName ? `${playerName} (You)` : 'You'}
        </span>
      </div>

      <div className="relative h-4 w-full rounded-lg bg-slate-200 dark:bg-[#131B2E] border border-slate-300 dark:border-white/15 overflow-hidden">
        {/* Opponent bar (left portion) */}
        <div
          className="absolute inset-y-0 left-0 transition-all duration-150"
          style={{
            width: `${100 - clamped}%`,
            backgroundColor: oppColor,
          }}
        />
        {/* Player bar (right portion) */}
        <div
          className="absolute inset-y-0 right-0 transition-all duration-150"
          style={{
            width: `${clamped}%`,
            backgroundColor: playerColor,
          }}
        />
        {/* Center seam divider */}
        <div
          className="absolute top-0 bottom-0 w-1 bg-white shadow-sm transition-all duration-150"
          style={{ left: `calc(${100 - clamped}% - 2px)` }}
        />
      </div>
    </div>
  );
};
