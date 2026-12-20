import type { ComponentType, Ref } from 'react';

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

/**
 * Unified Scandinavian/botanical bottom navigation dock matching TitleScreen's warm-cream
 * beveled cards, espresso/oak borders, soft contact shadows, and safe-area padding.
 */
export function BottomNavBar({ ariaLabel, items }: BottomNavBarProps) {
  return (
    <nav
      aria-label={ariaLabel}
      className="relative z-20 shrink-0 px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] bg-gradient-to-b from-[#FCF7EE] to-[#F1E4D0] border-t-[1.5px] border-[#B4906E]/75 shadow-[0_-4px_14px_rgba(62,40,20,0.09),inset_0_1px_0_rgba(255,255,255,0.88)]"
    >
      <div className="grid grid-cols-5 gap-1.5 items-stretch">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = Boolean(item.active);
          const hasBadge = typeof item.badge === 'number' && item.badge > 0;
          const badgeClasses =
            item.badgeVariant === 'terracotta'
              ? 'bg-gradient-to-b from-[#E1735F] to-[#C24E3B] text-[#FFFDF9] shadow-[0_1px_2px_rgba(92,32,22,0.34)]'
              : 'bg-gradient-to-b from-[#E8B85C] to-[#C7892E] text-[#3F260A] shadow-[0_1px_2px_rgba(88,54,14,0.28)]';

          return (
            <button
              key={item.id}
              ref={item.buttonRef}
              type="button"
              data-testid={item.testId}
              aria-current={item.ariaCurrent}
              onClick={item.onClick}
              className={`relative h-[52px] min-w-0 px-1 rounded-[14px] flex flex-col items-center justify-center gap-1 cursor-pointer transition-all active:translate-y-[1px] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#3F7A54] ${
                isActive
                  ? 'bg-gradient-to-b from-[#F1F8F3] to-[#D6EADB] border-[1.5px] border-[#3F7A54] text-[#234E33] shadow-[0_2px_0_#2F5F40,0_3px_8px_rgba(45,92,62,0.16),inset_0_1px_0_rgba(255,255,255,0.92)]'
                  : 'bg-gradient-to-b from-[#FFFDF8] to-[#F2E4CE] hover:from-[#FFFFFF] hover:to-[#EDE0C9] border border-[#8E6949]/60 text-[#4F341F] shadow-[0_2px_0_rgba(107,65,34,0.24),0_3px_6px_rgba(52,32,14,0.08),inset_0_1px_0_rgba(255,255,255,0.92)]'
              }`}
            >
              <Icon
                className={`w-[18px] h-[18px] shrink-0 stroke-[2.2] ${
                  isActive
                    ? item.fillIconWhenActive
                      ? 'fill-[#2E6B43] text-[#2E6B43]'
                      : 'text-[#2E6B43]'
                    : item.iconColorClass
                }`}
              />
              <span
                className={`w-full text-center text-[10px] font-display leading-none tracking-[-0.015em] truncate ${
                  isActive ? 'font-extrabold text-[#234E33]' : 'font-bold text-[#4F341F]'
                }`}
              >
                {item.label}
              </span>
              {hasBadge && (
                <span
                  data-testid={item.badgeTestId}
                  className={`absolute top-1 right-1 min-w-[16px] h-[16px] px-1 rounded-full border border-[#FFFDF9] text-[9px] font-extrabold leading-none flex items-center justify-center tabular-nums pointer-events-none ${badgeClasses}`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
