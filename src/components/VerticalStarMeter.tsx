import { memo, useEffect, useRef, useState } from 'react';
import { calculateStars } from '../game/matchEngine';
import { MOTION_DURATIONS, MOTION_EASE, computeStarScaleX } from '../game/motion';

interface VerticalStarMeterProps {
  score: number;
  thresholds: [number, number, number];
  onStarEarned?: (starIndex: number) => void;
}

/**
 * Horizontal 1-2-3 Star Progress Meter in warm cream-and-gold aesthetic,
 * matching image_4644a3.jpg with crisp threshold stars and animated honey-gold fill.
 */
export const VerticalStarMeter = memo(function VerticalStarMeter({ score, thresholds, onStarEarned }: VerticalStarMeterProps) {
  const maxScore = Math.max(1, thresholds[2]);
  const fillScaleX = computeStarScaleX(score, thresholds);
  const earned = calculateStars(score, thresholds);
  const prevEarnedRef = useRef(0);
  const [flashStar, setFlashStar] = useState<number | null>(null);

  useEffect(() => {
    if (earned > prevEarnedRef.current) {
      const idx = earned - 1;
      prevEarnedRef.current = earned;
      onStarEarned?.(idx);
      const startTimer = window.setTimeout(() => setFlashStar(idx), 0);
      const endTimer = window.setTimeout(() => setFlashStar(null), MOTION_DURATIONS.starFlashMs);
      return () => {
        window.clearTimeout(startTimer);
        window.clearTimeout(endTimer);
      };
    }
    if (score === 0) {
      prevEarnedRef.current = 0;
    }
  }, [earned, score, onStarEarned]);

  const starStops = [
    {
      num: 1,
      pct: Math.min(44, Math.max(28, (thresholds[0] / maxScore) * 100)),
      active: score >= thresholds[0],
    },
    {
      num: 2,
      pct: Math.min(72, Math.max(56, (thresholds[1] / maxScore) * 100)),
      active: score >= thresholds[1],
    },
    { num: 3, pct: 95, active: score >= thresholds[2] },
  ];

  return (
    <div
      data-testid="star-meter"
      aria-label={`Star progress: ${earned} of 3 stars`}
      className="relative w-full select-none px-1.5 pt-3.5 pb-0.5"
    >
      {/* 3 Threshold Stars positioned along the bar */}
      <div className="relative w-full h-0">
        {starStops.map((st, idx) => {
          const flashing = flashStar === idx;
          return (
            <div
              key={st.num}
              style={{ left: `${st.pct}%` }}
              className={`absolute -top-[16px] -translate-x-1/2 w-[19px] h-[19px] flex items-center justify-center ${
                flashing ? 'anim-star-flash' : ''
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                className="w-full h-full overflow-visible drop-shadow-[0_1.5px_1.5px_rgba(78,46,12,0.28)]"
                aria-hidden="true"
              >
                <path
                  d="M12 2.2 L14.9 8.2 L21.5 9.1 L16.7 13.8 L17.9 20.4 L12 17.2 L6.1 20.4 L7.3 13.8 L2.5 9.1 L9.1 8.2 Z"
                  fill={st.active ? '#FFC940' : '#F4E6D0'}
                  stroke={st.active ? '#7A480B' : '#8D6A46'}
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                {st.active ? (
                  <path d="M12 4.5 L14.1 8.6 L11.5 11 L9.1 9.1 Z" fill="#FFF7CC" opacity="0.82" />
                ) : (
                  <path d="M12 5 L13.4 8.2 L11.4 9.8 L10 8.5 Z" fill="#FFFDF8" opacity="0.65" />
                )}
              </svg>
            </div>
          );
        })}
      </div>

      {/* Horizontal Oak-Rimmed Cream Capsule Track */}
      <div className="relative h-[12px] w-full rounded-full bg-[#DFCBB0] border-[1.5px] border-[#9E7852] shadow-[inset_0_2px_3px_rgba(88,58,28,0.24)] overflow-hidden">
        <div
          className="h-full w-full rounded-full"
          style={{
            transform: `scaleX(${fillScaleX})`,
            transformOrigin: 'left center',
            transition: `transform ${MOTION_DURATIONS.starFillMs}ms ${MOTION_EASE.springSoft}`,
            willChange: 'transform',
            background: 'linear-gradient(180deg, #FFE47A 0%, #F5B932 52%, #D98218 100%)',
            boxShadow: 'inset 0 1.5px 0 rgba(255,253,235,0.85)',
          }}
        />
        {/* Subtle segment tick dividers */}
        {starStops.slice(0, 2).map((st) => (
          <span
            key={`tick-${st.num}`}
            aria-hidden="true"
            style={{ left: `${st.pct}%` }}
            className="pointer-events-none absolute top-0 bottom-0 w-[1.5px] bg-[#9E7852]/70"
          />
        ))}
      </div>
    </div>
  );
});
