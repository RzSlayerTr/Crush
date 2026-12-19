import { useEffect, useRef, useState } from 'react';
import { Star } from 'lucide-react';
import { calculateStars } from '../game/matchEngine';

interface VerticalStarMeterProps {
  score: number;
  thresholds: [number, number, number];
  onStarEarned?: (starIndex: number) => void;
}

/**
 * Tactile warm-brass vertical Star Progress Meter alongside the board.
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

  return (
    <div
      data-testid="star-meter"
      aria-label={`Star progress: ${earned} of 3 stars`}
      className="relative flex flex-col items-center justify-between w-[28px] h-[290px] py-2 select-none shrink-0"
    >
      {/* Recessed wooden/brass tube track */}
      <div
        className="relative w-3.5 h-full rounded-full overflow-hidden border-[2px] border-[#594638] bg-[#3E3127]"
        style={{
          boxShadow: 'inset 0 2px 5px rgba(24,18,12,0.6), 0 2px 0 rgba(255,252,245,0.7)',
        }}
      >
        <div
          className="absolute bottom-0 left-0 right-0 rounded-full transition-all duration-300 ease-out"
          style={{
            height: `${pct}%`,
            background: 'linear-gradient(180deg, #FBE4A0 0%, #E0A83E 45%, #B8791B 100%)',
            boxShadow: '0 0 10px rgba(224, 168, 62, 0.72)',
          }}
        />
        <span className="absolute inset-y-1 left-[2px] w-[2px] rounded-full bg-white/32 pointer-events-none" />
      </div>

      {/* Star threshold medallions */}
      {thresholds.map((tVal, idx) => {
        const bottomPct = Math.min(96, Math.max(10, (tVal / maxScore) * 100));
        const active = score >= tVal;
        const flashing = flashStar === idx;
        return (
          <div
            key={`star-${idx}`}
            style={{ bottom: `${bottomPct}%` }}
            className="absolute left-1/2 -translate-x-1/2 translate-y-1/2 z-10"
            title={`${tVal} pts`}
          >
            <div
              className={`w-6 h-6 rounded-full border-[2px] flex items-center justify-center transition-all ${
                active
                  ? 'bg-[#E5AA3C] border-[#6E4912] text-white shadow-[0_2px_0_#593A0C,0_0_10px_rgba(229,170,60,0.65)]'
                  : 'bg-[#EDE3D4] border-[#7D6A58] text-[#9E8B78] shadow-[0_2px_0_#594638]'
              } ${flashing ? 'anim-star-flash' : ''}`}
            >
              <Star className={`w-3.5 h-3.5 ${active ? 'fill-white' : 'fill-[#BFA992]/45'}`} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
