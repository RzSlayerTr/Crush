import { memo, useEffect, useRef, useState, type ComponentType, type Ref } from 'react';
import { MOTION_DURATIONS, MOTION_EASE } from '../game/motion';

export interface BottomNavItem {
  id: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  iconColorClass: string;
  fillIconWhenActive?: boolean;
  active?: boolean;
  ariaCurrent?: 'page';
  badge?: number;
  badgeVariant?: 'terracotta' | 'honey';
  badgeTestId?: string;
  testId?: string;
  buttonRef?: Ref<HTMLButtonElement>;
  onClick: () => void;
}

interface BottomNavBarProps {
  ariaLabel: string;
  items: BottomNavItem[];
}

function NavBadge({
  count,
  variant,
  testId,
}: {
  count: number;
  variant?: 'terracotta' | 'honey';
  testId?: string;
}) {
  const prevRef = useRef(count);
  const [popping, setPopping] = useState(false);

  useEffect(() => {
    if (count !== prevRef.current) {
      prevRef.current = count;
      const startId = window.setTimeout(() => setPopping(true), 0);
      const endId = window.setTimeout(() => setPopping(false), MOTION_DURATIONS.badgePopMs);
      return () => {
        window.clearTimeout(startId);
        window.clearTimeout(endId);
      };
    }
  }, [count]);

  const badgeClasses =
    variant === 'terracotta' ? 'ts-badge-terracotta' : 'ts-badge-honey';
  const displayCount = count > 99 ? '99+' : String(count);

  return (
    <span
      data-testid={testId}
      aria-label={String(count)}
      title={String(count)}
      className={`absolute -top-[9px] left-[calc(50%+10px)] min-w-[15px] h-[14px] px-[3.5px] rounded-full border-[1.5px] border-[#FFFDF8] text-[7.5px] font-display font-black leading-none tracking-[-0.02em] flex items-center justify-center tabular-nums pointer-events-none whitespace-nowrap ${badgeClasses} ${
        popping ? 'anim-badge-pop' : ''
      }`}
    >
      {displayCount}
    </span>
  );
}

/**
 * Unified Scandinavian/botanical bottom navigation dock matching TitleScreen's warm-cream
 * surface, espresso/oak border (#5c3d24), gliding sage active indicator, and safe-area padding.
 */
export const BottomNavBar = memo(function BottomNavBar({ ariaLabel, items }: BottomNavBarProps) {
  const activeIndex = items.findIndex((item) => Boolean(item.active));
  const cellWidthPct = items.length > 0 ? 100 / items.length : 20;

  return (
    <nav
      aria-label={ariaLabel}
      className="relative z-20 shrink-0 pt-2 safe-bottom-pad ts-dock"
    >
      <div className="relative grid grid-cols-5 items-center max-w-[440px] mx-auto">
        {/* Gliding warm-sage botanical active capsule (GPU translate3d, zero rounding drift) */}
        {activeIndex >= 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 left-0 px-[4px] z-0 flex items-center"
            style={{
              width: `${cellWidthPct}%`,
              transform: `translate3d(${activeIndex * 100}%, 0, 0)`,
              transition: `transform ${MOTION_DURATIONS.tabGlideMs}ms ${MOTION_EASE.tabGlide}`,
              willChange: 'transform',
            }}
          >
            <div className="w-full h-[clamp(48px,6.4dvh,54px)] rounded-[15px] ts-dock-indicator" />
          </div>
        )}

        {items.map((item, idx) => {
          const Icon = item.icon;
          const isActive = Boolean(item.active);
          const isCenter = idx === 2;
          const hasBadge = typeof item.badge === 'number' && item.badge > 0;

          return (
            <div key={item.id} className="relative px-[4px] min-w-0 z-10 overflow-visible">
              <button
                ref={item.buttonRef}
                type="button"
                data-testid={item.testId}
                aria-current={item.ariaCurrent}
                onClick={item.onClick}
                className={`relative w-full h-[clamp(48px,6.4dvh,54px)] min-w-0 px-1 rounded-[15px] flex flex-col items-center justify-center gap-[3px] cursor-pointer transition-transform duration-150 active:translate-y-[1.5px] active:scale-[0.95] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#37784e] ${
                  isActive
                    ? 'bg-transparent text-[#FFFDF8]'
                    : 'bg-transparent hover:bg-[#EBDAC1]/55 text-[#52351F]'
                }`}
              >
                <span className="relative inline-flex items-center justify-center">
                  <Icon
                    className={`${isCenter ? 'w-[20px] h-[20px]' : 'w-[18.5px] h-[18.5px]'} shrink-0 stroke-[2.2] transition-colors duration-150 ${
                      isActive
                        ? item.fillIconWhenActive
                          ? 'fill-[#FFFDF8] text-[#FFFDF8]'
                          : 'text-[#FFFDF8]'
                        : item.iconColorClass
                    }`}
                  />
                  {hasBadge && (
                    <NavBadge
                      count={item.badge!}
                      variant={item.badgeVariant}
                      testId={item.badgeTestId}
                    />
                  )}
                </span>
                <span
                  className={`w-full text-center ${
                    isCenter ? 'text-[10.5px]' : 'text-[10px]'
                  } font-display leading-none tracking-[-0.015em] truncate transition-colors duration-150 ${
                    isActive ? 'font-black text-[#FFFDF8]' : 'font-bold text-[#4B2F1A]'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </nav>
  );
});
