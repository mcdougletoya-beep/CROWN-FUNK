import React from 'react';
import { CharacterPose, OpponentId } from '../types/game';

interface OpponentCharacterProps {
  opponentId: OpponentId;
  pose: CharacterPose;
  beatPulse?: boolean;
  size?: number;
}

export const OpponentCharacter: React.FC<OpponentCharacterProps> = ({
  opponentId,
  pose,
  beatPulse = false,
  size = 230,
}) => {
  const getTransform = () => {
    switch (pose) {
      case 'left':
        return 'translate(-11px, 3px) rotate(-6deg)';
      case 'right':
        return 'translate(11px, 3px) rotate(6deg)';
      case 'down':
        return 'translate(0px, 12px) scale(1.06, 0.91)';
      case 'up':
        return 'translate(0px, -12px) scale(0.95, 1.06)';
      default:
        return beatPulse
          ? 'translate(0px, 5px) scale(1.03, 0.96)'
          : 'translate(0px, 0px) scale(1, 1)';
    }
  };

  const palette =
    opponentId === 'metronome'
      ? { body: '#F43F5E', shade: '#BE123C', accent: '#FDA4AF', eye: '#0F172A' }
      : opponentId === 'vinyl'
        ? { body: '#9333EA', shade: '#6B21A8', accent: '#D8B4FE', eye: '#090D16' }
        : opponentId === 'speaker'
          ? { body: '#F59E0B', shade: '#B45309', accent: '#FDE68A', eye: '#0F172A' }
          : opponentId === 'phonk'
            ? { body: '#DC2626', shade: '#7F1D1D', accent: '#FCA5A5', eye: '#090D16' }
            : { body: '#10B981', shade: '#047857', accent: '#A7F3D0', eye: '#0F172A' };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 240 260"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="select-none overflow-visible"
      aria-label={`Opponent ${opponentId} in ${pose} pose`}
    >
      {/* Ground shadow */}
      <ellipse
        cx="120"
        cy="238"
        rx={pose === 'up' ? 38 : pose === 'down' ? 54 : 46}
        ry="9"
        fill="rgba(0, 0, 0, 0.35)"
      />

      <g
        style={{
          transform: getTransform(),
          transformOrigin: '120px 215px',
          transition: 'transform 110ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Stick legs */}
        <g stroke="#1C2233" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M98 184 L86 230 L104 234" />
          <path d="M142 184 L154 230 L172 226" />
        </g>

        {/* Stick arms */}
        <g stroke="#1C2233" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round">
          <path d={pose === 'left' ? 'M66 150 L40 132 L34 114' : 'M74 166 L54 182 L48 164'} />
          <circle cx={pose === 'left' ? 33 : 47} cy={pose === 'left' ? 111 : 161} r="5" fill="#1C2233" />
          <path d={pose === 'right' ? 'M174 150 L200 132 L206 114' : 'M166 166 L186 182 L192 164'} />
          <circle cx={pose === 'right' ? 207 : 193} cy={pose === 'right' ? 111 : 161} r="5" fill="#1C2233" />
        </g>

        {/* Distinct Silhouette per Opponent */}
        {opponentId === 'metronome' && (
          <g>
            {/* Metronome needle */}
            <line
              x1="120"
              y1="120"
              x2={pose === 'left' ? 88 : pose === 'right' ? 152 : 120}
              y2="34"
              stroke="#E2E8F0"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <circle
              cx={pose === 'left' ? 96 : pose === 'right' ? 144 : 120}
              cy="52"
              r="7"
              fill="#FBBF24"
              stroke="#101828"
              strokeWidth="3"
            />
            <rect
              x="66"
              y="72"
              width="108"
              height="116"
              rx="18"
              fill={palette.body}
              stroke="#101828"
              strokeWidth="4.5"
            />
            <rect x="78" y="84" width="84" height="20" rx="6" fill={palette.shade} />
          </g>
        )}

        {opponentId === 'vinyl' && (
          <g>
            {/* Vinyl Disc */}
            <circle cx="120" cy="126" r="62" fill="#1E1B4B" stroke="#101828" strokeWidth="4.5" />
            <circle cx="120" cy="126" r="46" fill="none" stroke="rgba(216,180,254,0.28)" strokeWidth="2" />
            <circle cx="120" cy="126" r="32" fill={palette.body} stroke="#101828" strokeWidth="3.5" />
          </g>
        )}

        {opponentId === 'phonk' && (
          <g>
            {/* Memphis Phonk Cassette Tape */}
            <rect
              x="54"
              y="72"
              width="132"
              height="112"
              rx="14"
              fill="#1E293B"
              stroke="#090D16"
              strokeWidth="4.5"
            />
            <rect
              x="66"
              y="84"
              width="108"
              height="68"
              rx="8"
              fill={palette.body}
              stroke="#090D16"
              strokeWidth="3"
            />
            {/* Tape reels behind eyes */}
            <circle cx="88" cy="116" r="14" fill="#0F172A" opacity="0.35" />
            <circle cx="152" cy="116" r="14" fill="#0F172A" opacity="0.35" />
            {/* Bottom trapezoid cassette bridge */}
            <path
              d="M78 184 L86 164 L154 164 L162 184 Z"
              fill={palette.shade}
              stroke="#090D16"
              strokeWidth="3"
            />
          </g>
        )}

        {(opponentId === 'speaker' || opponentId === 'custom') && (
          <g>
            {/* Boombox / Speaker Cabinet */}
            <rect
              x="62"
              y="66"
              width="116"
              height="124"
              rx="22"
              fill={palette.body}
              stroke="#101828"
              strokeWidth="4.5"
            />
            <circle
              cx="120"
              cy="128"
              r={beatPulse ? 44 : 40}
              fill={palette.shade}
              stroke="#101828"
              strokeWidth="3.5"
            />
            <circle cx="120" cy="128" r="18" fill={palette.accent} opacity="0.35" />
          </g>
        )}

        {/* Opponent Expressive Eyes & Mouth */}
        <g>
          <ellipse cx="101" cy="116" rx="9" ry="13" fill={palette.eye} />
          <ellipse cx="139" cy="116" rx="9" ry="13" fill={palette.eye} />
          <circle cx="98" cy="111" r="2.8" fill="#FFFFFF" opacity="0.85" />
          <circle cx="136" cy="111" r="2.8" fill="#FFFFFF" opacity="0.85" />

          {pose === 'idle' ? (
            <path
              d="M103 148 Q120 158 137 148"
              stroke={palette.eye}
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />
          ) : pose === 'up' ? (
            <ellipse cx="120" cy="150" rx="11" ry="13" fill={palette.eye} />
          ) : (
            <path
              d="M104 146 Q120 163 136 146 Z"
              fill={palette.eye}
              stroke={palette.eye}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          )}
        </g>
      </g>
    </svg>
  );
};
