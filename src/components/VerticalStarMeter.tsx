import { useEffect, useRef, useState } from 'react';
import { calculateStars } from '../game/matchEngine';

interface VerticalStarMeterProps {
  score: number;
  thresholds: [number, number, number];
  onStarEarned?: (starIndex: number) => void;
}

/**
 * Curved vertical 1-2-3 Star Meter embedded in the left side of the peach HUD card,
 * matching attachment_4a160a_copy.jpg with liquid progress fill and numbered star medallions.
 */
export function VerticalStarMeter({ score, thresholds, onStarEarned }: VerticalStarMeterProps) {
  const maxScore = thresholds[2];
  const pct = Math.min(100, Math.max(0, (score / maxScore) * 100));
  const earned = calculateStars(score, thresholds);
  const prevEarnedRef = useRef(0);
  const [flashStar, setFlashStar] = useState<number | null>(null);

  useEffect(() => {
    if (earned > prevEarnedRef.current) {
      const idx = earned - 1;
      prevEarnedRef.current = earned;
      onStarEarned?.(idx);
      const startTimer = window.setTimeout(() => setFlashStar(idx), 0);
      const endTimer = window.setTimeout(() => setFlashStar(null), 580);
      return () => {
        window.clearTimeout(startTimer);
        window.clearTimeout(endTimer);
      };
    }
    if (score === 0) {
      prevEarnedRef.current = 0;
    }
  }, [earned, score, onStarEarned]);

  // Curved S/arc tube geometry inside 54x94 box
  const fillHeight = (pct / 100) * 80;
  const fillY = 87 - fillHeight;

  const starPositions = [
    { num: 1, x: 32, y: 74, active: score >= thresholds[0] },
    { num: 2, x: 35, y: 47, active: score >= thresholds[1] },
    { num: 3, x: 32, y: 18, active: score >= thresholds[2] },
  ];

  return (
    <div
      data-testid="star-meter"
      aria-label={`Star progress: ${earned} of 3 stars`}
      className="relative w-[54px] h-[94px] rounded-[16px] bg-[#FFF4E3] border-[2px] border-[#D88D73] shadow-[inset_0_2px_4px_rgba(140,68,45,0.14)] shrink-0 select-none overflow-visible"
    >
      <svg viewBox="0 0 54 94" className="w-full h-full overflow-visible" aria-hidden="true">
        <defs>
          <clipPath id="curvedTubeClip">
            <path d="M19 7 C11 28 11 66 19 87 L29 87 C22 66 22 28 29 7 Z" />
          </clipPath>
          <linearGradient id="curvedFillGrad" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#3B9AE8" />
            <stop offset="50%" stopColor="#F5B335" />
            <stop offset="100%" stopColor="#E65D45" />
          </linearGradient>
        </defs>

        {/* Tube outer recess */}
        <path
          d="M19 7 C11 28 11 66 19 87 L29 87 C22 66 22 28 29 7 Z"
          fill="#634034"
          stroke="#4A2D23"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />

        {/* Rising liquid fill clipped to curved tube */}
        <g clipPath="url(#curvedTubeClip)">
          <rect
            x="6"
            y={fillY}
            width="36"
            height={fillHeight + 4}
            fill="url(#curvedFillGrad)"
            className="transition-all duration-300 ease-out"
          />
          {/* Specular glass reflection streak */}
          <path
            d="M20 11 C14 30 14 64 20 83"
            fill="none"
            stroke="rgba(255,255,255,0.48)"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>

        {/* 1, 2, 3 Star Medallions */}
        {starPositions.map((st, idx) => {
          const flashing = flashStar === idx;
          return (
            <g
              key={st.num}
              transform={`translate(${st.x}, ${st.y})`}
              className={flashing ? 'anim-star-flash' : ''}
            >
              <path
                d="M0 -10.5 L3 -3.5 L10.5 -2.6 L5 2.6 L6.4 10 L0 6.3 L-6.4 10 L-5 2.6 L-10.5 -2.6 L-3 -3.5 Z"
                fill={st.active ? '#FFD34D' : '#D5DCE2'}
                stroke={st.active ? '#8F570B' : '#6F7B87'}
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <text
                x="0"
                y="3.6"
                textAnchor="middle"
                fontFamily="Outfit, system-ui, sans-serif"
                fontWeight="900"
                fontSize="8.8"
                fill={st.active ? '#663B05' : '#4E5863'}
              >
                {st.num}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
