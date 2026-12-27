import React from 'react';
import { motion } from 'framer-motion';
import { BodyMeasurements, Gender } from '../types/smartOutfit';

interface AnimatedBodySilhouetteProps {
  gender: Gender;
  measurements: BodyMeasurements;
  activeField?: string | null;
}

export const AnimatedBodySilhouette: React.FC<AnimatedBodySilhouetteProps> = ({
  gender,
  measurements,
  activeField,
}) => {
  const bmi =
    measurements.height_cm > 0
      ? measurements.weight_kg / Math.pow(measurements.height_cm / 100, 2)
      : 21;

  const waistVal = measurements.waist_cm || 76;
  const hipVal = measurements.hip_cm || 94;
  const bustVal = measurements.bust_cm || 92;

  const waistScale = Math.min(1.22, Math.max(0.84, waistVal / 76));
  const hipScale = Math.min(1.2, Math.max(0.86, hipVal / 94));
  const bustScale = Math.min(1.2, Math.max(0.86, bustVal / 92));

  const shoulderW = gender === 'male' ? 35 * bustScale : 29 * bustScale;
  const waistW = (gender === 'male' ? 24 : 20) * waistScale;
  const hipW = (gender === 'male' ? 27 : 32) * hipScale;

  const bodyPath = `
    M 100 44
    C ${100 + shoulderW * 0.4} 44, ${100 + shoulderW} 50, ${100 + shoulderW} 64
    L ${100 + shoulderW + 10} 122
    L ${100 + shoulderW + 1} 125
    L ${100 + shoulderW - 6} 82
    L ${100 + waistW} 114
    C ${100 + hipW} 128, ${100 + hipW} 145, ${100 + hipW * 0.85} 158
    L ${100 + 18} 236
    L ${100 + 7} 236
    L 100 162
    L ${100 - 7} 236
    L ${100 - 18} 236
    L ${100 - hipW * 0.85} 158
    C ${100 - hipW} 145, ${100 - hipW} 128, ${100 - waistW} 114
    L ${100 - shoulderW + 6} 82
    L ${100 - shoulderW - 1} 125
    L ${100 - shoulderW - 10} 122
    L ${100 - shoulderW} 64
    C ${100 - shoulderW} 50, ${100 - shoulderW * 0.4} 44, 100 44 Z
  `;

  const highlight = (field: string) =>
    activeField === field ? '#B84572' : 'rgba(212, 93, 138, 0.42)';

  return (
    <div className="relative flex flex-col items-center justify-center rounded-3xl bg-[#fce8f0]/75 border border-[#f3d5e1] p-5 overflow-hidden">
      {/* Subtle architectural grid background */}
      <div
        className="absolute inset-0 opacity-40 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, #f0c9d8 1px, transparent 1px), linear-gradient(to bottom, #f0c9d8 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />

      <div className="relative z-10 w-full flex items-center justify-between text-xs text-[#7a5b68] mb-2">
        <span className="font-mono-num uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/85 border border-[#f3d5e1]">
          {gender === 'male' ? 'Dáng Nam' : 'Dáng Nữ'} · Studio Fit
        </span>
        <span className="font-mono-num font-semibold text-[#c94f80] px-2.5 py-1 rounded-full bg-white/85 border border-[#f3d5e1]">
          BMI {bmi.toFixed(1)}
        </span>
      </div>

      <svg viewBox="0 0 200 255" className="relative z-10 w-52 h-64">
        {/* Height vertical ruler */}
        <line x1="22" y1="20" x2="22" y2="236" stroke={highlight('height_cm')} strokeWidth="1.5" strokeDasharray="4 3" />
        <line x1="17" y1="20" x2="27" y2="20" stroke={highlight('height_cm')} strokeWidth="1.5" />
        <line x1="17" y1="236" x2="27" y2="236" stroke={highlight('height_cm')} strokeWidth="1.5" />
        <text x="12" y="132" fill="#9e3b63" fontSize="9" fontFamily="JetBrains Mono" transform="rotate(-90 12 132)" textAnchor="middle">
          {measurements.height_cm} cm
        </text>

        {/* Head */}
        <motion.circle
          cx="100"
          cy="26"
          r="13"
          fill="#D45D8A"
          fillOpacity="0.18"
          stroke="#C94F80"
          strokeWidth="1.6"
          animate={{ y: [0, -1.5, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Animated morphing silhouette */}
        <path
          d={bodyPath}
          fill="#D45D8A"
          fillOpacity="0.15"
          stroke="#C94F80"
          strokeWidth="1.7"
          strokeLinejoin="round"
          style={{ transition: 'd 0.35s ease' }}
        />

        {/* Bust measurement laser line */}
        <g>
          <line
            x1={100 - shoulderW + 2}
            y1="76"
            x2={100 + shoulderW - 2}
            y2="76"
            stroke={highlight('bust_cm')}
            strokeWidth={activeField === 'bust_cm' ? 2.5 : 1.4}
            strokeDasharray="3 2"
          />
          <rect x="148" y="67" width="44" height="17" rx="8" fill="white" stroke={highlight('bust_cm')} />
          <text x="170" y="78" textAnchor="middle" fontSize="8.5" fontFamily="JetBrains Mono" fill="#2e1a22">
            V1 {measurements.bust_cm}
          </text>
        </g>

        {/* Waist measurement laser line */}
        <g>
          <line
            x1={100 - waistW}
            y1="114"
            x2={100 + waistW}
            y2="114"
            stroke={highlight('waist_cm')}
            strokeWidth={activeField === 'waist_cm' ? 2.5 : 1.4}
            strokeDasharray="3 2"
          />
          <rect x="148" y="105" width="44" height="17" rx="8" fill="white" stroke={highlight('waist_cm')} />
          <text x="170" y="116" textAnchor="middle" fontSize="8.5" fontFamily="JetBrains Mono" fill="#2e1a22">
            V2 {measurements.waist_cm}
          </text>
        </g>

        {/* Hip measurement laser line */}
        <g>
          <line
            x1={100 - hipW}
            y1="142"
            x2={100 + hipW}
            y2="142"
            stroke={highlight('hip_cm')}
            strokeWidth={activeField === 'hip_cm' ? 2.5 : 1.4}
            strokeDasharray="3 2"
          />
          <rect x="148" y="133" width="44" height="17" rx="8" fill="white" stroke={highlight('hip_cm')} />
          <text x="170" y="144" textAnchor="middle" fontSize="8.5" fontFamily="JetBrains Mono" fill="#2e1a22">
            V3 {measurements.hip_cm}
          </text>
        </g>

        {/* Optional calf / bicep indicator */}
        {measurements.calf_cm && (
          <g>
            <line
              x1="82"
              y1="205"
              x2="118"
              y2="205"
              stroke={highlight('calf_cm')}
              strokeWidth={activeField === 'calf_cm' ? 2.4 : 1.2}
              strokeDasharray="2 2"
            />
            <rect
              x="136"
              y="196"
              width="56"
              height="17"
              rx="8"
              fill="white"
              stroke={highlight('calf_cm')}
            />
            <text
              x="164"
              y="207.5"
              textAnchor="middle"
              fontSize="8"
              fontFamily="JetBrains Mono"
              fill="#2e1a22"
            >
              Chân {measurements.calf_cm}cm
            </text>
          </g>
        )}
      </svg>

      <p className="relative z-10 text-xs text-center text-[#7a5b68] mt-1">
        Form gợi ý:{' '}
        <strong className="text-[#c94f80]">
          {bmi < 19 ? 'Relaxed / Layering tôn dáng' : bmi < 24.5 ? 'Regular / Smart Tailored' : 'Straight / Boxy thoáng dáng'}
        </strong>
      </p>
    </div>
  );
};
