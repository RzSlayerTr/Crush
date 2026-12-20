import { useEffect, useRef, useState, type ComponentType, type Ref } from 'react';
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
    variant === 'terracotta'
      ? 'bg-gradient-to-b from-[#E1735F] to-[#C24E3B] text-[#FFFDF9] shadow-[0_1px_2px_rgba(92,32,22,0.34)]'
      : 'bg-gradient-to-b from-[#E8B85C] to-[#C7892E] text-[#3F260A] shadow-[0_1px_2px_rgba(88,54,14,0.28)]';

  return (
    <span
      data-testid={testId}
      className={`absolute top-1 right-1 min-w-[16px] h-[16px] px-1 rounded-full border border-[#FFFDF9] text-[9px] font-extrabold leading-none flex items-center justify-center tabular-nums pointer-events-none ${badgeClasses} ${
        popping ? 'anim-badge-pop' : ''
      }`}
    >
      {count}
    </span>
  );
}

/**
 * Unified Scandinavian/botanical bottom navigation dock matching TitleScreen's warm-cream
 * beveled cards, espresso/oak borders, gliding GPU active indicator, and safe-area padding.
 */
export function BottomNavBar({ ariaLabel, items }: BottomNavBarProps) {
  const activeIndex = items.findIndex((item) => Boolean(item.active));
  const cellWidthPct = items.length > 0 ? 100 / items.length : 20;

  return (
    <nav
      aria-label={ariaLabel}
      className="relative z-20 shrink-0 pt-2 safe-bottom-pad bg-gradient-to-b from-[#FCF7EE] to-[#F1E4D0] border-t-[1.5px] border-[#B4906E]/75 shadow-[0_-4px_14px_rgba(62,40,20,0.09),inset_0_1px_0_rgba(255,255,255,0.88)]"
    >
      <div className="relative grid grid-cols-5 items-stretch">
        {/* Gliding active-tab sage indicator pill (zero-gap grid math => zero rounding drift) */}
        {activeIndex >= 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 left-0 px-[3px] z-0"
            style={{
              width: `${cellWidthPct}%`,
              transform: `translate3d(${activeIndex * 100}%, 0, 0)`,
              transition: `transform ${MOTION_DURATIONS.tabGlideMs}ms ${MOTION_EASE.tabGlide}`,
              willChange: 'transform',
            }}
          >
            <div className="w-full h-[clamp(48px,6.3dvh,54px)] rounded-[14px] bg-gradient-to-b from-[#F1F8F3] to-[#D6EADB] border-[1.5px] border-[#3F7A54] shadow-[0_2px_0_#2F5F40,0_3px_8px_rgba(45,92,62,0.16),inset_0_1px_0_rgba(255,255,255,0.92)]" />
          </div>
        )}

        {items.map((item) => {
          const Icon = item.icon;
          const isActive = Boolean(item.active);
          const hasBadge = typeof item.badge === 'number' && item.badge > 0;

          return (
            <div key={item.id} className="relative px-[3px] min-w-0 z-10 overflow-visible">
              <button
                ref={item.buttonRef}
                type="button"
                data-testid={item.testId}
                aria-current={item.ariaCurrent}
                onClick={item.onClick}
                className={`relative w-full h-[clamp(48px,6.3dvh,54px)] min-w-0 px-1 rounded-[14px] flex flex-col items-center justify-center gap-0.5 sm:gap-1 cursor-pointer transition-transform duration-150 active:translate-y-[1.5px] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#3F7A54] ${
                  isActive
                    ? 'bg-transparent border border-transparent text-[#234E33]'
                    : 'bg-gradient-to-b from-[#FFFDF8] to-[#F2E4CE] hover:from-[#FFFFFF] hover:to-[#EDE0C9] border border-[#8E6949]/60 text-[#4F341F] shadow-[0_2px_0_rgba(107,65,34,0.24),0_3px_6px_rgba(52,32,14,0.08),inset_0_1px_0_rgba(255,255,255,0.92)]'
                }`}
              >
                <Icon
                  className={`w-[18px] h-[18px] shrink-0 stroke-[2.2] transition-colors duration-150 ${
                    isActive
                      ? item.fillIconWhenActive
                        ? 'fill-[#2E6B43] text-[#2E6B43]'
                        : 'text-[#2E6B43]'
                      : item.iconColorClass
                  }`}
                />
                <span
                  className={`w-full text-center text-[10px] font-display leading-none tracking-[-0.015em] truncate transition-colors duration-150 ${
                    isActive ? 'font-extrabold text-[#234E33]' : 'font-bold text-[#4F341F]'
                  }`}
                >
                  {item.label}
                </span>
                {hasBadge && (
                  <NavBadge
                    count={item.badge!}
                    variant={item.badgeVariant}
                    testId={item.badgeTestId}
                  />
                )}
              </button>
            </div>
          );
        })}
      </div>
    </nav>
  );
}
