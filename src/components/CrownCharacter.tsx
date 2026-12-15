import React from 'react';
import { AvatarConfig, CharacterPose } from '../types/game';

export const DEFAULT_AVATAR_CONFIG: AvatarConfig = {
  bodyShape: 'oval',
  bodyColor: '#00B4FF',
  topStyle: 'crown',
  topColor: '#0077E6',
  eyeStyle: 'classic',
  sunglasses: false,
  showMic: true,
  accessory: 'none',
};

export const BLOPPYASBERRY_AVATAR_CONFIG: AvatarConfig = {
  bodyShape: 'blobby',
  bodyColor: '#EC4899',
  topStyle: 'berryleaf',
  topColor: '#10B981',
  eyeStyle: 'cute',
  sunglasses: false,
  showMic: true,
  accessory: 'blush',
};

export const SEED_AVATAR_CONFIG: AvatarConfig = {
  bodyShape: 'round',
  bodyColor: '#F8CE6A',
  topStyle: 'none',
  topColor: '#22C55E',
  eyeStyle: 'happy',
  mouthStyle: 'dot',
  sunglasses: false,
  showMic: true,
  accessory: 'none',
};

export const TOMBERRY_AVATAR_CONFIG: AvatarConfig = {
  bodyShape: 'blobby',
  bodyColor: '#EF4444',
  topStyle: 'berryleaf',
  topColor: '#16A34A',
  eyeStyle: 'classic',
  mouthStyle: 'classic',
  sunglasses: false,
  showMic: true,
  accessory: 'blush',
};

export const TOMBERRY_BLUE_AVATAR_CONFIG: AvatarConfig = {
  bodyShape: 'round',
  bodyColor: '#2563EB',
  topStyle: 'berryleaf',
  topColor: '#16A34A',
  eyeStyle: 'classic',
  mouthStyle: 'classic',
  sunglasses: false,
  showMic: true,
  accessory: 'blush',
};

export const TOMBERRY_BLUE_HAIR_AVATAR_CONFIG: AvatarConfig = {
  bodyShape: 'round',
  bodyColor: '#2563EB',
  topStyle: 'spiky',
  topColor: '#2563EB',
  eyeStyle: 'classic',
  mouthStyle: 'classic',
  sunglasses: false,
  showMic: true,
  accessory: 'blush',
};

export const NOOB_ROBLOX_AVATAR_CONFIG: AvatarConfig = {
  bodyShape: 'noob',
  bodyColor: '#F5CD30',
  topStyle: 'none',
  topColor: '#0D69AC',
  eyeStyle: 'roblox',
  mouthStyle: 'classic',
  sunglasses: false,
  showMic: true,
  accessory: 'none',
};

export const VERITY_AVATAR_CONFIG: AvatarConfig = {
  bodyShape: 'shield',
  bodyColor: '#10B981',
  topStyle: 'bob',
  topColor: '#8B5CF6',
  eyeStyle: 'starry',
  mouthStyle: 'classic',
  sunglasses: false,
  showMic: true,
  accessory: 'blush',
};

interface CrownCharacterProps {
  pose: CharacterPose;
  beatPulse?: boolean;
  size?: number;
  className?: string;
  showMic?: boolean;
  avatar?: AvatarConfig;
  svgRef?: React.RefObject<SVGSVGElement | null>;
}

function adjustHex(hex: string, amount: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const num = parseInt(clean, 16);
  const r = Math.min(255, Math.max(0, ((num >> 16) & 0xff) + amount));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + amount));
  const b = Math.min(255, Math.max(0, (num & 0xff) + amount));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export const CrownCharacter: React.FC<CrownCharacterProps> = ({
  pose,
  beatPulse = false,
  size = 240,
  className = '',
  showMic,
  avatar = DEFAULT_AVATAR_CONFIG,
  svgRef,
}) => {
  const gradId = React.useId().replace(/:/g, '');
  const bodyLight = adjustHex(avatar.bodyColor, 42);
  const bodyDark = adjustHex(avatar.bodyColor, -28);
  const topLight = adjustHex(avatar.topColor, 26);
  const topDark = adjustHex(avatar.topColor, -30);
  const effectiveShowMic = showMic !== undefined ? showMic : avatar.showMic;

  const getBodyTransform = (): string => {
    switch (pose) {
      case 'left':
        return 'translate(-12px, 3px) rotate(-7deg)';
      case 'right':
        return 'translate(12px, 3px) rotate(7deg)';
      case 'down':
        return 'translate(0px, 14px) scale(1.07, 0.9)';
      case 'up':
        return 'translate(0px, -14px) scale(0.94, 1.07)';
      case 'miss':
        return 'translate(-4px, 6px) rotate(-5deg)';
      case 'victory':
        return 'translate(0px, -10px) scale(1.04)';
      case 'idle':
      default:
        return beatPulse
          ? 'translate(0px, 5px) scale(1.03, 0.96)'
          : 'translate(0px, 0px) scale(1, 1)';
    }
  };

  const eyeOffset =
    pose === 'left'
      ? { x: -7, y: 0 }
      : pose === 'right'
        ? { x: 7, y: 0 }
        : pose === 'up'
          ? { x: 0, y: -6 }
          : pose === 'down'
            ? { x: 0, y: 6 }
            : { x: 0, y: 0 };

  return (
    <svg
      ref={svgRef}
      width={size}
      height={size}
      viewBox="0 0 240 260"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`select-none overflow-visible ${className}`}
      aria-label={`Character avatar in ${pose} pose`}
    >
      <defs>
        <linearGradient id={`crownTop-${gradId}`} x1="120" y1="18" x2="120" y2="95" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={topLight} />
          <stop offset="100%" stopColor={topDark} />
        </linearGradient>
        <radialGradient id={`faceBody-${gradId}`} cx="42%" cy="32%" r="65%">
          <stop offset="0%" stopColor={bodyLight} />
          <stop offset="55%" stopColor={avatar.bodyColor} />
          <stop offset="100%" stopColor={bodyDark} />
        </radialGradient>
        <linearGradient id={`noobShirt-${gradId}`} x1="120" y1="160" x2="120" y2="206" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2088DF" />
          <stop offset="100%" stopColor="#0D69AC" />
        </linearGradient>
        <linearGradient id={`noobPants-${gradId}`} x1="120" y1="198" x2="120" y2="236" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A4BD47" />
          <stop offset="100%" stopColor="#869D33" />
        </linearGradient>
      </defs>

      {/* Ground shadow (stationary) */}
      <ellipse
        cx="120"
        cy="238"
        rx={pose === 'up' ? 38 : pose === 'down' ? 54 : 46}
        ry="9"
        fill="rgba(0, 0, 0, 0.28)"
        style={{ transition: 'all 120ms cubic-bezier(0.16, 1, 0.3, 1)' }}
      />

      {/* Animated whole-character group */}
      <g
        style={{
          transform: getBodyTransform(),
          transformOrigin: '120px 215px',
          transition: 'transform 110ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {avatar.bodyShape === 'noob' ? (
          <>
            {/* Roblox Noob Green Blocky Legs */}
            <g stroke="#101828" strokeWidth="4" strokeLinejoin="round">
              {pose === 'down' ? (
                <>
                  <rect x="83" y="198" width="31" height="27" rx="5" fill={`url(#noobPants-${gradId})`} />
                  <rect x="126" y="198" width="31" height="27" rx="5" fill={`url(#noobPants-${gradId})`} />
                </>
              ) : pose === 'up' ? (
                <>
                  <rect x="87" y="200" width="29" height="33" rx="5" fill={`url(#noobPants-${gradId})`} />
                  <rect x="124" y="200" width="29" height="33" rx="5" fill={`url(#noobPants-${gradId})`} />
                </>
              ) : pose === 'left' ? (
                <>
                  <rect x="81" y="199" width="30" height="33" rx="5" transform="rotate(-6 96 205)" fill={`url(#noobPants-${gradId})`} />
                  <rect x="124" y="199" width="30" height="33" rx="5" fill={`url(#noobPants-${gradId})`} />
                </>
              ) : pose === 'right' ? (
                <>
                  <rect x="86" y="199" width="30" height="33" rx="5" fill={`url(#noobPants-${gradId})`} />
                  <rect x="129" y="199" width="30" height="33" rx="5" transform="rotate(6 144 205)" fill={`url(#noobPants-${gradId})`} />
                </>
              ) : (
                <>
                  <rect x="85" y="199" width="31" height="34" rx="5" fill={`url(#noobPants-${gradId})`} />
                  <rect x="124" y="199" width="31" height="34" rx="5" fill={`url(#noobPants-${gradId})`} />
                </>
              )}
            </g>

            {/* Roblox Noob Left Blocky Arm */}
            <g stroke="#101828" strokeWidth="4" strokeLinejoin="round">
              {pose === 'left' ? (
                <rect x="44" y="142" width="24" height="40" rx="6" transform="rotate(-48 64 168)" fill={avatar.bodyColor} />
              ) : pose === 'up' || pose === 'victory' ? (
                <rect x="55" y="128" width="23" height="40" rx="6" transform="rotate(-18 68 164)" fill={avatar.bodyColor} />
              ) : (
                <rect x="57" y="162" width="23" height="39" rx="6" transform="rotate(6 68 166)" fill={avatar.bodyColor} />
              )}
            </g>

            {/* Roblox Noob Right Blocky Arm */}
            <g stroke="#101828" strokeWidth="4" strokeLinejoin="round">
              {pose === 'right' ? (
                <rect x="172" y="142" width="24" height="40" rx="6" transform="rotate(48 176 168)" fill={avatar.bodyColor} />
              ) : pose === 'up' || pose === 'victory' ? (
                <rect x="162" y="128" width="23" height="40" rx="6" transform="rotate(18 172 164)" fill={avatar.bodyColor} />
              ) : (
                <rect x="160" y="162" width="23" height="39" rx="6" transform="rotate(-6 172 166)" fill={avatar.bodyColor} />
              )}
            </g>

            {/* Roblox Noob Blue Torso */}
            <rect
              x="81"
              y="162"
              width="78"
              height="42"
              rx="6"
              fill={`url(#noobShirt-${gradId})`}
              stroke="#101828"
              strokeWidth="4.2"
              strokeLinejoin="round"
            />
            <line
              x1="91"
              y1="170"
              x2="149"
              y2="170"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            {/* Stick Legs */}
            <g stroke="#1C2233" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
              {pose === 'down' ? (
                <>
                  <path d="M96 184 L82 214 L68 212" />
                  <path d="M144 184 L158 214 L172 212" />
                </>
              ) : pose === 'up' ? (
                <>
                  <path d="M98 186 L92 224 L76 226" />
                  <path d="M142 186 L148 224 L164 226" />
                </>
              ) : (
                <>
                  <path d="M98 184 L86 230 L68 226" />
                  <path d="M142 184 L154 230 L138 234" />
                </>
              )}
            </g>

            {/* Left Stick Arm */}
            <g stroke="#1C2233" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round">
              {pose === 'left' ? (
                <>
                  <path d="M74 166 L44 148 L36 132" />
                  <circle cx="35" cy="129" r="5.5" fill="#1C2233" />
                </>
              ) : pose === 'up' ? (
                <>
                  <path d="M74 162 L52 128 L56 106" />
                  <circle cx="56" cy="103" r="5.5" fill="#1C2233" />
                </>
              ) : (
                <>
                  <path d="M82 172 L66 190 L57 174" />
                  <circle cx="56" cy="171" r="5" fill="#1C2233" />
                </>
              )}
            </g>

            {/* Right Stick Arm (+ optional Mic) */}
            <g stroke="#1C2233" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round">
              {pose === 'right' ? (
                <>
                  <path d="M166 166 L196 146 L204 128" />
                  <circle cx="205" cy="125" r="5.5" fill="#1C2233" />
                </>
              ) : pose === 'up' ? (
                <>
                  <path d="M166 162 L188 128 L184 106" />
                  <circle cx="184" cy="103" r="5.5" fill="#1C2233" />
                </>
              ) : (
                <>
                  <path d="M158 172 L174 190 L183 174" />
                  <circle cx="184" cy="171" r="5" fill="#1C2233" />
                </>
              )}
            </g>
          </>
        )}

        {/* Handheld Microphone attached to right hand when singing */}
        {effectiveShowMic &&
          (pose === 'right' || pose === 'left' || pose === 'up' || pose === 'down' || pose === 'victory') && (
            <g
              transform={
                avatar.bodyShape === 'noob'
                  ? pose === 'right'
                    ? 'translate(202, 134) rotate(22)'
                    : pose === 'up' || pose === 'victory'
                      ? 'translate(186, 122) rotate(-10)'
                      : 'translate(182, 192) rotate(-18)'
                  : pose === 'right'
                    ? 'translate(205, 118) rotate(18)'
                    : pose === 'up'
                      ? 'translate(184, 96) rotate(-12)'
                      : 'translate(185, 162) rotate(-18)'
              }
            >
              <rect x="-3" y="-6" width="6" height="18" rx="2" fill="#334155" stroke="#0F172A" strokeWidth="2" />
              <circle cx="0" cy="-10" r="7.5" fill="#94A3B8" stroke="#0F172A" strokeWidth="2.2" />
              <path d="M-5 -10 H5" stroke="#475569" strokeWidth="1.5" />
            </g>
          )}

        {/* Top Headwear / Hair */}
        {avatar.topStyle === 'crown' && (
          <g>
            <path
              d="M71 96 L65 34 Q65 26 73 32 L98 54 L117 24 Q121 18 125 24 L143 54 L168 32 Q175 26 175 34 L169 96 Z"
              fill={`url(#crownTop-${gradId})`}
              stroke="#101828"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            <path
              d="M76 54 L96 63 L119 36 L142 63 L163 54"
              stroke="rgba(255, 255, 255, 0.35)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </g>
        )}

        {avatar.topStyle === 'berryleaf' && (
          <g>
            {/* Curved berry stem */}
            <path
              d="M120 66 Q118 42 132 28"
              stroke="#101828"
              strokeWidth="6"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M120 66 Q118 42 132 28"
              stroke={topDark}
              strokeWidth="2.8"
              strokeLinecap="round"
              fill="none"
            />
            {/* Three lush berry leaves */}
            <path
              d="M120 74 C98 76 74 68 68 48 C86 44 106 52 120 68 Z"
              fill={`url(#crownTop-${gradId})`}
              stroke="#101828"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <path
              d="M120 74 C142 76 166 68 172 48 C154 44 134 52 120 68 Z"
              fill={`url(#crownTop-${gradId})`}
              stroke="#101828"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <path
              d="M120 74 C108 58 108 42 120 32 C132 42 132 58 120 74 Z"
              fill={topLight}
              stroke="#101828"
              strokeWidth="4"
              strokeLinejoin="round"
            />
          </g>
        )}

        {avatar.topStyle === 'spiky' && (
          <path
            d="M70 92 L58 46 L86 58 L98 20 L120 48 L142 18 L154 58 L182 46 L170 92 Z"
            fill={`url(#crownTop-${gradId})`}
            stroke="#101828"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
        )}

        {avatar.topStyle === 'curly' && (
          <g fill={`url(#crownTop-${gradId})`} stroke="#101828" strokeWidth="4.5" strokeLinejoin="round">
            <circle cx="80" cy="68" r="22" />
            <circle cx="104" cy="48" r="24" />
            <circle cx="136" cy="48" r="24" />
            <circle cx="160" cy="68" r="22" />
            <circle cx="120" cy="58" r="26" stroke="none" />
          </g>
        )}

        {avatar.topStyle === 'bob' && (
          <path
            d="M62 128 C60 66 84 44 120 44 C156 44 180 66 178 128 L166 130 C166 86 150 74 120 74 C90 74 74 86 74 130 Z"
            fill={`url(#crownTop-${gradId})`}
            stroke="#101828"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
        )}

        {avatar.topStyle === 'mohawk' && (
          <path
            d="M104 72 L98 22 L114 34 L120 12 L126 34 L142 22 L136 72 Z"
            fill={`url(#crownTop-${gradId})`}
            stroke="#101828"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
        )}

        {avatar.topStyle === 'beanie' && (
          <g>
            <circle cx="120" cy="30" r="11" fill={topLight} stroke="#101828" strokeWidth="4" />
            <path
              d="M72 88 C72 44 168 44 168 88 Z"
              fill={`url(#crownTop-${gradId})`}
              stroke="#101828"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            <rect
              x="67"
              y="72"
              width="106"
              height="18"
              rx="8"
              fill={topLight}
              stroke="#101828"
              strokeWidth="4"
            />
          </g>
        )}

        {avatar.topStyle === 'cap' && (
          <g>
            <circle cx="120" cy="44" r="5.5" fill={topLight} stroke="#101828" strokeWidth="3" />
            <path
              d="M70 88 C72 46 168 46 170 88 Z"
              fill={`url(#crownTop-${gradId})`}
              stroke="#101828"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            <path
              d="M126 74 L188 76 C194 77 194 87 184 88 L120 88 Z"
              fill={topDark}
              stroke="#101828"
              strokeWidth="4"
              strokeLinejoin="round"
            />
          </g>
        )}

        {/* Main Body Shape */}
        {avatar.bodyShape === 'oval' && (
          <>
            <ellipse
              cx="120"
              cy="126"
              rx="54"
              ry="62"
              fill={`url(#faceBody-${gradId})`}
              stroke="#101828"
              strokeWidth="4.5"
            />
            <ellipse
              cx="118"
              cy="128"
              rx="42"
              ry="49"
              fill="none"
              stroke="rgba(255, 255, 255, 0.18)"
              strokeWidth="3"
            />
          </>
        )}

        {avatar.bodyShape === 'round' && (
          <g>
            <circle
              cx="120"
              cy="128"
              r="58"
              fill={`url(#faceBody-${gradId})`}
              stroke="#101828"
              strokeWidth="4.5"
            />
            <ellipse
              cx="94"
              cy="98"
              rx="16"
              ry="10"
              transform="rotate(-32 94 98)"
              fill="rgba(255, 255, 255, 0.34)"
            />
          </g>
        )}

        {avatar.bodyShape === 'cube' && (
          <rect
            x="64"
            y="72"
            width="112"
            height="112"
            rx="26"
            fill={`url(#faceBody-${gradId})`}
            stroke="#101828"
            strokeWidth="4.5"
          />
        )}

        {avatar.bodyShape === 'shield' && (
          <path
            d="M66 84 Q120 64 174 84 L168 150 Q158 184 120 190 Q82 184 72 150 Z"
            fill={`url(#faceBody-${gradId})`}
            stroke="#101828"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
        )}

        {avatar.bodyShape === 'blobby' && (
          <g>
            {/* Squishy blobby berry silhouette */}
            <path
              d="M72 94 C78 68 102 64 120 68 C138 64 162 68 168 94 C180 116 184 152 164 174 C146 190 94 190 76 174 C56 152 60 116 72 94 Z"
              fill={`url(#faceBody-${gradId})`}
              stroke="#101828"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            {/* Glossy berry shine + subtle berry pips */}
            <ellipse
              cx="88"
              cy="92"
              rx="10"
              ry="6"
              transform="rotate(-24 88 92)"
              fill="rgba(255, 255, 255, 0.38)"
            />
            <circle cx="77" cy="144" r="2.2" fill="rgba(255, 255, 255, 0.45)" />
            <circle cx="161" cy="142" r="2.2" fill="rgba(255, 255, 255, 0.45)" />
            <circle cx="84" cy="164" r="2" fill="rgba(255, 255, 255, 0.35)" />
            <circle cx="155" cy="164" r="2" fill="rgba(255, 255, 255, 0.35)" />
          </g>
        )}

        {avatar.bodyShape === 'seed' && (
          <g>
            {/* Teardrop botanical seed body */}
            <path
              d="M120 60 C150 86 176 118 172 152 C168 180 144 190 120 190 C96 190 72 180 68 152 C64 118 90 86 120 60 Z"
              fill={`url(#faceBody-${gradId})`}
              stroke="#101828"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            <path
              d="M94 98 C84 116 80 134 83 152"
              stroke="rgba(255, 255, 255, 0.3)"
              strokeWidth="3.5"
              strokeLinecap="round"
              fill="none"
            />
            <ellipse
              cx="120"
              cy="177"
              rx="18"
              ry="5"
              fill="rgba(0, 0, 0, 0.14)"
            />
          </g>
        )}

        {avatar.bodyShape === 'noob' && (
          <g>
            {/* Classic Roblox top stud when bareheaded */}
            {avatar.topStyle === 'none' && (
              <rect
                x="106"
                y="62"
                width="28"
                height="13"
                rx="4"
                fill={bodyLight}
                stroke="#101828"
                strokeWidth="4"
              />
            )}
            {/* Blocky Roblox Head */}
            <rect
              x="70"
              y="72"
              width="100"
              height="96"
              rx="18"
              fill={`url(#faceBody-${gradId})`}
              stroke="#101828"
              strokeWidth="4.5"
            />
            <rect
              x="80"
              y="81"
              width="24"
              height="9"
              rx="4.5"
              fill="rgba(255, 255, 255, 0.35)"
            />
          </g>
        )}

        {/* Headphones rendered over body */}
        {avatar.topStyle === 'headphones' && (
          <g>
            <path
              d="M64 120 C64 52 176 52 176 120"
              stroke="#1E293B"
              strokeWidth="9"
              strokeLinecap="round"
              fill="none"
            />
            <rect x="52" y="102" width="18" height="38" rx="8" fill={avatar.topColor} stroke="#101828" strokeWidth="3.5" />
            <rect x="170" y="102" width="18" height="38" rx="8" fill={avatar.topColor} stroke="#101828" strokeWidth="3.5" />
          </g>
        )}

        {/* Optional Gold Chain Accessory */}
        {avatar.accessory === 'chain' && (
          <g>
            <path
              d="M90 176 Q120 202 150 176"
              stroke="#FBBF24"
              strokeWidth="5.5"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M90 176 Q120 202 150 176"
              stroke="#78350F"
              strokeWidth="1.5"
              strokeDasharray="4 4"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx="120" cy="193" r="8" fill="#F59E0B" stroke="#101828" strokeWidth="2.5" />
            <circle cx="120" cy="193" r="3" fill="#FEF3C7" />
          </g>
        )}

        {/* Facial Features */}
        <g transform={`translate(${eyeOffset.x}, ${eyeOffset.y})`}>
          {pose === 'miss' ? (
            <>
              <g stroke="#080B26" strokeWidth="5.5" strokeLinecap="round">
                <path d="M84 102 L106 124 M106 102 L84 124" />
                <path d="M134 102 L156 124 M156 102 L134 124" />
              </g>
              <path
                d="M96 156 Q108 148 120 156 Q132 164 144 155"
                stroke="#080B26"
                strokeWidth="4"
                strokeLinecap="round"
                fill="none"
              />
            </>
          ) : (
            <>
              {/* Eyes based on eyeStyle */}
              {avatar.eyeStyle === 'classic' && (
                <>
                  <ellipse
                    cx="97"
                    cy="112"
                    rx={pose === 'up' ? 14 : 13.5}
                    ry={pose === 'down' ? 19 : pose === 'up' ? 25 : 23}
                    transform="rotate(14 97 112)"
                    fill="#070A24"
                  />
                  <ellipse
                    cx="143"
                    cy="112"
                    rx={pose === 'up' ? 14 : 13.5}
                    ry={pose === 'down' ? 19 : pose === 'up' ? 25 : 23}
                    transform="rotate(-14 143 112)"
                    fill="#070A24"
                  />
                  {pose !== 'idle' && (
                    <>
                      <circle cx="93" cy="101" r="3.2" fill="#FFFFFF" opacity="0.6" />
                      <circle cx="139" cy="101" r="3.2" fill="#FFFFFF" opacity="0.6" />
                    </>
                  )}
                </>
              )}

              {avatar.eyeStyle === 'cool' && (
                <>
                  <ellipse cx="97" cy="116" rx="13" ry="11" fill="#070A24" />
                  <ellipse cx="143" cy="116" rx="13" ry="11" fill="#070A24" />
                  <path d="M82 106 L112 110" stroke="#070A24" strokeWidth="4.5" strokeLinecap="round" />
                  <path d="M158 106 L128 110" stroke="#070A24" strokeWidth="4.5" strokeLinecap="round" />
                </>
              )}

              {avatar.eyeStyle === 'hyped' && (
                <>
                  <circle cx="97" cy="112" r="15" fill="#070A24" />
                  <circle cx="143" cy="112" r="15" fill="#070A24" />
                  <circle cx="93" cy="106" r="4.5" fill="#FFFFFF" />
                  <circle cx="139" cy="106" r="4.5" fill="#FFFFFF" />
                  <circle cx="102" cy="117" r="2.2" fill="#FFFFFF" />
                  <circle cx="148" cy="117" r="2.2" fill="#FFFFFF" />
                </>
              )}

              {avatar.eyeStyle === 'cute' && (
                <>
                  <ellipse cx="96" cy="115" rx="10" ry="14" fill="#070A24" />
                  <ellipse cx="144" cy="115" rx="10" ry="14" fill="#070A24" />
                  <circle cx="93" cy="109" r="3.8" fill="#FFFFFF" />
                  <circle cx="141" cy="109" r="3.8" fill="#FFFFFF" />
                  <ellipse cx="80" cy="132" rx="7" ry="4" fill="rgba(244,63,94,0.35)" />
                  <ellipse cx="160" cy="132" rx="7" ry="4" fill="rgba(244,63,94,0.35)" />
                </>
              )}

              {avatar.eyeStyle === 'starry' && (
                <>
                  <path
                    d="M97 98 L101 108 L112 109 L103 116 L106 127 L97 120 L88 127 L91 116 L82 109 L93 108 Z"
                    fill="#070A24"
                  />
                  <path
                    d="M143 98 L147 108 L158 109 L149 116 L152 127 L143 120 L134 127 L137 116 L128 109 L139 108 Z"
                    fill="#070A24"
                  />
                  <circle cx="97" cy="112" r="3.2" fill="#FDE047" />
                  <circle cx="143" cy="112" r="3.2" fill="#FDE047" />
                </>
              )}

              {avatar.eyeStyle === 'happy' && (
                <g stroke="#452908" strokeWidth="6.8" strokeLinecap="round" fill="none">
                  <path d="M81 128 A 14 13 0 0 1 109 128" />
                  <path d="M131 128 A 14 13 0 0 1 159 128" />
                </g>
              )}

              {avatar.eyeStyle === 'roblox' && (
                <>
                  <ellipse cx="101" cy="116" rx="6.2" ry="11.5" fill="#0F172A" />
                  <ellipse cx="139" cy="116" rx="6.2" ry="11.5" fill="#0F172A" />
                  <circle cx="99.5" cy="111.5" r="1.8" fill="#FFFFFF" opacity="0.7" />
                  <circle cx="137.5" cy="111.5" r="1.8" fill="#FFFFFF" opacity="0.7" />
                </>
              )}

              {/* Cheek Blush / Band-Aid Accessories */}
              {avatar.accessory === 'blush' && avatar.eyeStyle !== 'cute' && (
                <>
                  <ellipse cx="79" cy="133" rx="8" ry="4.5" fill="rgba(244,63,94,0.42)" />
                  <ellipse cx="161" cy="133" rx="8" ry="4.5" fill="rgba(244,63,94,0.42)" />
                </>
              )}
              {avatar.accessory === 'bandaid' && (
                <g transform="translate(152, 128) rotate(-18)">
                  <rect x="-12" y="-5" width="24" height="10" rx="3" fill="#FDE68A" stroke="#101828" strokeWidth="2" />
                  <line x1="-3" y1="-4" x2="-3" y2="4" stroke="#D97706" strokeWidth="1.2" />
                  <line x1="3" y1="-4" x2="3" y2="4" stroke="#D97706" strokeWidth="1.2" />
                </g>
              )}

              {/* Optional Sunglasses */}
              {avatar.sunglasses && (
                <g>
                  <rect x="74" y="100" width="40" height="24" rx="6" fill="#0F172A" stroke="#F8FAFC" strokeWidth="2.5" />
                  <rect x="126" y="100" width="40" height="24" rx="6" fill="#0F172A" stroke="#F8FAFC" strokeWidth="2.5" />
                  <line x1="114" y1="108" x2="126" y2="108" stroke="#F8FAFC" strokeWidth="3" />
                  <line x1="80" y1="106" x2="90" y2="118" stroke="rgba(255,255,255,0.35)" strokeWidth="2.5" strokeLinecap="round" />
                  <line x1="132" y1="106" x2="142" y2="118" stroke="rgba(255,255,255,0.35)" strokeWidth="2.5" strokeLinecap="round" />
                </g>
              )}

              {/* Mouth shapes */}
              {pose === 'idle' && (
                avatar.mouthStyle === 'dot' ? (
                  <circle cx="120" cy="153" r="4.8" fill="#452908" />
                ) : avatar.bodyShape === 'noob' ? (
                  <path
                    d="M104 140 Q120 163 136 140"
                    stroke="#0F172A"
                    strokeWidth="4.8"
                    strokeLinecap="round"
                    fill="none"
                  />
                ) : (
                  <path
                    d="M96 151 Q120 167 144 150"
                    stroke="#070A24"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                    fill="none"
                  />
                )
              )}
              {pose === 'victory' && (
                <path
                  d="M95 147 Q120 174 145 147 Z"
                  fill="#070A24"
                  stroke="#070A24"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
              )}
              {pose === 'left' && (
                <ellipse cx="116" cy="154" rx="9.5" ry="11" fill="#070A24" />
              )}
              {pose === 'right' && (
                <path
                  d="M104 148 Q122 146 138 150 Q135 165 119 165 Q104 164 104 148 Z"
                  fill="#070A24"
                />
              )}
              {pose === 'up' && (
                <ellipse cx="120" cy="152" rx="13" ry="14.5" fill="#070A24" />
              )}
              {pose === 'down' && (
                <rect x="104" y="147" width="32" height="11" rx="5.5" fill="#070A24" />
              )}
            </>
          )}
        </g>

        {/* Miss sweat drop */}
        {pose === 'miss' && (
          <path
            d="M164 82 C164 82 173 94 173 100 C173 105 169 109 164 109 C159 109 155 105 155 100 C155 94 164 82 164 82 Z"
            fill="#BAE6FD"
            stroke="#0284C7"
            strokeWidth="2"
          />
        )}
      </g>
    </svg>
  );
};
