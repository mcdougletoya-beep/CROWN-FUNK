import React, { useEffect, useRef } from 'react';
import { Lane, NoteData } from '../types/game';

interface HitFlash {
  lane: Lane;
  side: 'player' | 'opponent';
  createdAt: number;
  color: string;
}

interface NoteHighwayProps {
  notesRef: React.MutableRefObject<NoteData[]>;
  songTimeRef: React.MutableRefObject<number>;
  pressedLanesRef: React.MutableRefObject<Record<Lane, boolean>>;
  oppPressedLanesRef: React.MutableRefObject<Record<Lane, boolean>>;
  hitFlashesRef: React.MutableRefObject<HitFlash[]>;
  downscroll: boolean;
  scrollSpeed: number; // pixels per second
  isPlaying: boolean;
  isDark: boolean;
  onLanePress: (lane: Lane) => void;
  onLaneRelease: (lane: Lane) => void;
}

export const LANE_COLORS: Record<Lane, string> = {
  0: '#F43F5E', // Left - Rose
  1: '#00B8FF', // Down - Cyan
  2: '#10B981', // Up - Emerald
  3: '#F59E0B', // Right - Amber
};

const LANE_LABELS: Record<Lane, string> = {
  0: 'A / ←',
  1: 'S / ↓',
  2: 'W / ↑',
  3: 'D / →',
};

function drawArrowShape(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  lane: Lane,
  radius: number,
  fill: string,
  stroke: string,
  lineWidth = 2.5,
  alpha = 1
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);
  // Rotate arrow glyph based on lane: 0=left(PI), 1=down(PI/2), 2=up(-PI/2), 3=right(0)
  const angles: Record<Lane, number> = {
    0: Math.PI,
    1: Math.PI / 2,
    2: -Math.PI / 2,
    3: 0,
  };
  ctx.rotate(angles[lane]);

  // Classic chunky rhythm arrow pointing right (+X)
  const r = radius;
  ctx.beginPath();
  ctx.moveTo(r * 0.95, 0);
  ctx.lineTo(r * 0.05, -r * 0.85);
  ctx.lineTo(r * 0.05, -r * 0.38);
  ctx.lineTo(-r * 0.85, -r * 0.38);
  ctx.lineTo(-r * 0.85, r * 0.38);
  ctx.lineTo(r * 0.05, r * 0.38);
  ctx.lineTo(r * 0.05, r * 0.85);
  ctx.closePath();

  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = lineWidth;
  ctx.strokeStyle = stroke;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Inner bright core
  ctx.beginPath();
  ctx.moveTo(r * 0.58, 0);
  ctx.lineTo(r * 0.16, -r * 0.42);
  ctx.lineTo(r * 0.16, -r * 0.16);
  ctx.lineTo(-r * 0.58, -r * 0.16);
  ctx.lineTo(-r * 0.58, r * 0.16);
  ctx.lineTo(r * 0.16, r * 0.16);
  ctx.lineTo(r * 0.16, r * 0.42);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fill();

  ctx.restore();
}

export const NoteHighway: React.FC<NoteHighwayProps> = ({
  notesRef,
  songTimeRef,
  pressedLanesRef,
  oppPressedLanesRef,
  hitFlashesRef,
  downscroll,
  scrollSpeed,
  isPlaying,
  isDark,
  onLanePress,
  onLaneRelease,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;

    const render = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.floor(rect.width * dpr);
      const targetH = Math.floor(rect.height * dpr);

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const w = rect.width;
      const h = rect.height;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const nowSong = songTimeRef.current;
      const nowPerf = performance.now();

      // Layout: left 4 lanes (opponent), center gap, right 4 lanes (player)
      const isCompact = w < 640;
      const gap = isCompact ? 18 : 48;
      const sideWidth = (w - gap - 24) / 2;
      const laneW = sideWidth / 4;
      const oppLeft = 12;
      const plyLeft = 12 + sideWidth + gap;
      const receptorY = downscroll ? h - 54 : 54;
      const dir = downscroll ? -1 : 1; // positive means notes approach from bottom in upscroll, top in downscroll
      const arrowRadius = Math.min(20, Math.max(12, laneW * 0.34));

      // Subtle lane backing rails
      const drawSideRails = (startX: number, label: string, isPlayerSide: boolean) => {
        ctx.fillStyle = isDark
          ? isPlayerSide
            ? 'rgba(15, 23, 42, 0.72)'
            : 'rgba(15, 23, 42, 0.48)'
          : isPlayerSide
            ? 'rgba(241, 245, 249, 0.92)'
            : 'rgba(226, 232, 240, 0.72)';
        ctx.strokeStyle = isDark
          ? isPlayerSide
            ? 'rgba(56, 189, 248, 0.22)'
            : 'rgba(148, 163, 184, 0.14)'
          : isPlayerSide
            ? 'rgba(14, 165, 233, 0.35)'
            : 'rgba(100, 116, 139, 0.25)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(startX - 4, 8, sideWidth + 8, h - 16, 12);
        ctx.fill();
        ctx.stroke();

        // Vertical lane dividers
        ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(15, 23, 42, 0.08)';
        for (let l = 1; l < 4; l++) {
          const lx = startX + l * laneW;
          ctx.beginPath();
          ctx.moveTo(lx, 14);
          ctx.lineTo(lx, h - 14);
          ctx.stroke();
        }

        // Side header label
        ctx.fillStyle = isDark
          ? isPlayerSide
            ? 'rgba(56, 189, 248, 0.55)'
            : 'rgba(148, 163, 184, 0.45)'
          : isPlayerSide
            ? 'rgba(2, 132, 199, 0.85)'
            : 'rgba(71, 85, 105, 0.75)';
        ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(label, startX + sideWidth / 2, downscroll ? 24 : h - 16);
      };

      drawSideRails(oppLeft, 'OPPONENT', false);
      drawSideRails(plyLeft, 'YOU (BLUE CROWN)', true);

      // Draw receptors for both sides
      for (let l = 0; l < 4; l++) {
        const lane = l as Lane;
        const oppX = oppLeft + lane * laneW + laneW / 2;
        const plyX = plyLeft + lane * laneW + laneW / 2;

        const oppPressed = oppPressedLanesRef.current[lane];
        const plyPressed = pressedLanesRef.current[lane];

        drawArrowShape(
          ctx,
          oppX,
          receptorY,
          lane,
          oppPressed ? arrowRadius * 0.92 : arrowRadius,
          oppPressed
            ? LANE_COLORS[lane]
            : isDark
              ? 'rgba(15, 23, 42, 0.6)'
              : 'rgba(255, 255, 255, 0.75)',
          oppPressed
            ? '#FFFFFF'
            : isDark
              ? 'rgba(148, 163, 184, 0.45)'
              : 'rgba(100, 116, 139, 0.55)',
          2.2,
          oppPressed ? 0.9 : 0.7
        );

        drawArrowShape(
          ctx,
          plyX,
          receptorY,
          lane,
          plyPressed ? arrowRadius * 0.92 : arrowRadius,
          plyPressed
            ? LANE_COLORS[lane]
            : isDark
              ? 'rgba(15, 23, 42, 0.75)'
              : 'rgba(255, 255, 255, 0.9)',
          plyPressed
            ? isDark
              ? '#FFFFFF'
              : '#0F172A'
            : isDark
              ? 'rgba(226, 232, 240, 0.6)'
              : 'rgba(51, 65, 85, 0.65)',
          2.5,
          1
        );
      }

      // Draw scrolling notes & holds
      const notes = notesRef.current;
      for (let i = 0; i < notes.length; i++) {
        const note = notes[i];
        if (note.hit && !note.holding) continue;

        const dt = note.time - nowSong;
        const y = receptorY + dt * scrollSpeed * dir;
        const tailY = receptorY + (dt + note.duration) * scrollSpeed * dir;

        // Cull off-screen notes
        if (downscroll) {
          if (tailY < -40 && y < -40) continue;
          if (y > h + 60 && tailY > h + 60) continue;
        } else {
          if (tailY > h + 40 && y > h + 40) continue;
          if (y < -60 && tailY < -60) continue;
        }

        const baseLeft = note.side === 'player' ? plyLeft : oppLeft;
        const cx = baseLeft + note.lane * laneW + laneW / 2;
        const color = LANE_COLORS[note.lane];
        const alpha = note.missed ? 0.25 : note.side === 'opponent' ? 0.88 : 1;

        // Sustain hold trail
        if (note.duration > 0.04) {
          const startY = note.holding ? receptorY : y;
          const barW = arrowRadius * 0.62;
          const topY = Math.min(startY, tailY);
          const barH = Math.abs(tailY - startY);
          if (barH > 2) {
            ctx.save();
            ctx.globalAlpha = alpha * 0.55;
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.roundRect(cx - barW / 2, topY, barW, barH, barW / 2);
            ctx.fill();
            ctx.restore();
          }
        }

        if (!note.holding) {
          drawArrowShape(
            ctx,
            cx,
            y,
            note.lane,
            arrowRadius,
            color,
            '#0F172A',
            2.5,
            alpha
          );
        }
      }

      // Hit burst rings
      const activeFlashes: HitFlash[] = [];
      for (const f of hitFlashesRef.current) {
        const age = nowPerf - f.createdAt;
        if (age > 240) continue;
        activeFlashes.push(f);
        const progress = age / 240;
        const baseLeft = f.side === 'player' ? plyLeft : oppLeft;
        const cx = baseLeft + f.lane * laneW + laneW / 2;

        ctx.save();
        ctx.globalAlpha = (1 - progress) * 0.75;
        ctx.strokeStyle = f.color;
        ctx.lineWidth = 3 * (1 - progress);
        ctx.beginPath();
        ctx.arc(cx, receptorY, arrowRadius * (0.9 + progress * 0.8), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      hitFlashesRef.current = activeFlashes;

      if (isPlaying) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [
    downscroll,
    hitFlashesRef,
    isDark,
    isPlaying,
    notesRef,
    oppPressedLanesRef,
    pressedLanesRef,
    scrollSpeed,
    songTimeRef,
  ]);

  return (
    <div className="relative flex flex-col w-full">
      <canvas
        ref={canvasRef}
        className="w-full h-[300px] sm:h-[340px] rounded-xl block"
      />
      {/* Touch / Mouse Lane Controls for Player Side */}
      <div className="grid grid-cols-2 gap-6 sm:gap-12 px-3 mt-2">
        <div className="flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
          Opponent Turn Indicators
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {([0, 1, 2, 3] as Lane[]).map((lane) => (
            <button
              key={lane}
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                onLanePress(lane);
              }}
              onPointerUp={() => onLaneRelease(lane)}
              onPointerLeave={() => onLaneRelease(lane)}
              onPointerCancel={() => onLaneRelease(lane)}
              style={{ borderColor: `${LANE_COLORS[lane]}77` }}
              className="py-2 px-1 rounded-lg bg-slate-100 dark:bg-[#131B2E] hover:bg-slate-200 dark:hover:bg-[#1B2640] active:scale-95 border text-[11px] font-mono text-slate-800 dark:text-slate-200 transition-transform select-none touch-none whitespace-nowrap"
            >
              {LANE_LABELS[lane]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
