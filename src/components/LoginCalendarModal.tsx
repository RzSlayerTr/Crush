import { Calendar, Check, Crown, Gift, Hammer, Paintbrush, Shuffle, Plus, X } from 'lucide-react';
import { formatStr, getT } from '../game/i18n';
import {
  LOGIN_CALENDAR_REWARDS,
  canClaimLoginToday,
  getActiveCalendarDay,
} from '../game/loginCalendar';
import { BoosterInventory, Language, LoginCalendarState } from '../game/types';

interface LoginCalendarModalProps {
  lang: Language;
  calendar: LoginCalendarState;
  todayKey: string;
  yesterdayKey: string;
  onClaim: () => void;
  onClose: () => void;
}

export function LoginCalendarModal({
  lang,
  calendar,
  todayKey,
  yesterdayKey,
  onClaim,
  onClose,
}: LoginCalendarModalProps) {
  const t = getT(lang);
  const canClaim = canClaimLoginToday(calendar, todayKey);
  const activeDay = getActiveCalendarDay(calendar, todayKey, yesterdayKey);

  const boosterLabel = (key: keyof BoosterInventory): string => {
    if (key === 'hammer') return `+1 ${t.hammer}`;
    if (key === 'paintbrush') return `+1 ${t.paintbrush}`;
    if (key === 'shuffle') return `+1 ${t.shuffle}`;
    return t.extraMoves;
  };

  const renderBoosterIcon = (key: keyof BoosterInventory) => {
    const cls = 'w-4 h-4';
    if (key === 'hammer') return <Hammer className={`${cls} text-[#B56E18]`} />;
    if (key === 'paintbrush') return <Paintbrush className={`${cls} text-[#7E3CB5]`} />;
    if (key === 'shuffle') return <Shuffle className={`${cls} text-[#2D6EC9]`} />;
    return <Plus className={`${cls} text-[#2F7D4C]`} />;
  };

  const daysOneToSix = LOGIN_CALENDAR_REWARDS.slice(0, 6);
  const grandDay = LOGIN_CALENDAR_REWARDS[6];

  const isDayClaimed = (day: number): boolean => {
    if (canClaim) {
      return day < activeDay;
    }
    return day <= activeDay;
  };

  return (
    <div
      data-testid="login-calendar-backdrop"
      className="absolute inset-0 z-50 flex items-center justify-center bg-[#2E2219]/64 safe-modal-pad overflow-y-auto anim-backdrop-in"
      onClick={onClose}
    >
      <div
        role="dialog"
        data-testid="login-calendar-modal"
        aria-label={t.loginCalendarTitle}
        className="w-full max-w-[372px] max-h-full overflow-y-auto rounded-[28px] bg-[#FFFDF8] p-5 casa-panel anim-modal-pop"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-b from-[#FFE69A] to-[#DC962B] border-[2px] border-[#7E4C10] text-[#5B3206] flex items-center justify-center shrink-0 shadow-[0_3px_0_#663B08]">
              <Calendar className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg font-extrabold text-[#3A2F26] leading-tight">
                {t.loginCalendarTitle}
              </h2>
              <p className="text-[11px] font-semibold text-[#75614F]">
                {t.loginCalendarSubtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            data-testid="login-calendar-close"
            aria-label={t.cancel}
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#EFE6D8] hover:bg-[#E2D4C0] text-[#4C3C2F] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Streak Summary Pill */}
        <div className="mb-3 px-3 py-1.5 rounded-xl bg-[#F5EFE4] border border-[#D8C7B1] flex items-center justify-between text-[11px] font-extrabold text-[#5B4532]">
          <span className="inline-flex items-center gap-1.5">
            <Gift className="w-3.5 h-3.5 text-[#C26D3D]" />
            {formatStr(t.loginStreakSummary, {
              n: canClaim ? Math.max(0, activeDay - 1) : activeDay,
            })}
          </span>
          <span className="tabular-nums text-[#3D7A55]">
            {calendar.totalDaysClaimed} {lang === 'tr' ? 'gün' : 'days'}
          </span>
        </div>

        {/* Days 1–6 Grid */}
        <div className="grid grid-cols-3 gap-2 mb-2.5">
          {daysOneToSix.map((reward) => {
            const claimed = isDayClaimed(reward.day);
            const isToday = reward.day === activeDay && canClaim;
            return (
              <div
                key={reward.day}
                data-testid={`login-day-${reward.day}`}
                className={`relative rounded-2xl p-2.5 border-[2px] flex flex-col items-center text-center transition-all ${
                  claimed
                    ? 'bg-[#EBF4EE] border-[#7FAF8F] opacity-90'
                    : isToday
                      ? 'bg-gradient-to-b from-[#FFF8E3] to-[#F9E3A6] border-[#C98828] shadow-[0_3px_0_#9B6415]'
                      : 'bg-[#F5EFE4] border-[#DCD0BE]'
                }`}
              >
                {claimed && (
                  <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#3D7A55] text-white flex items-center justify-center border border-white shadow-xs">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                )}
                <span className="text-[10px] font-display font-black uppercase tracking-wide text-[#6E563F] mb-1">
                  {formatStr(t.loginDayLabel, { n: reward.day })}
                </span>
                <div className="flex items-center justify-center gap-1 min-h-[26px]">
                  {reward.tokens > 0 && (
                    <>
                      <span className="font-display text-sm font-black text-[#8A5410] tabular-nums">
                        +{reward.tokens}
                      </span>
                      <span className="text-[10px] font-extrabold text-[#7E664E]">✦</span>
                    </>
                  )}
                  {reward.tokens > 0 && reward.booster && (
                    <span className="text-[10px] font-bold text-[#9C8265]">·</span>
                  )}
                  {reward.booster && renderBoosterIcon(reward.booster)}
                </div>
                <span className="mt-1 text-[9.5px] font-bold text-[#5C4939] leading-tight">
                  {reward.booster ? boosterLabel(reward.booster) : t.tokens}
                </span>
              </div>
            );
          })}
        </div>

        {/* Day 7 Grand Gift Card */}
        {grandDay && (() => {
          const claimed = isDayClaimed(7);
          const isToday = activeDay === 7 && canClaim;
          return (
            <div
              data-testid="login-day-7"
              className={`relative rounded-2xl px-3.5 py-3 border-[2px] flex items-center justify-between gap-2 mb-4 ${
                claimed
                  ? 'bg-[#EBF4EE] border-[#7FAF8F]'
                  : isToday
                    ? 'bg-gradient-to-r from-[#FFF2C4] via-[#FFE18B] to-[#F7C752] border-[#9B6415] shadow-[0_3px_0_#7D4F0C]'
                    : 'bg-gradient-to-r from-[#FAF2E3] to-[#F2E2C4] border-[#CFAF7E]'
              }`}
            >
              {claimed && (
                <span className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-[#3D7A55] text-white flex items-center justify-center border-2 border-white shadow-xs">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </span>
              )}
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#FFDE7A] to-[#DC8F24] border-[2px] border-[#7E4C10] text-[#5B3206] flex items-center justify-center shrink-0">
                  <Crown className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-display text-xs font-black text-[#4B2B14]">
                      {formatStr(t.loginDayLabel, { n: 7 })}
                    </span>
                    <span className="px-1.5 py-0.5 rounded-md bg-[#7E4C10] text-[#FFFDF8] text-[9px] font-black uppercase tracking-wide">
                      {t.loginGrandLabel}
                    </span>
                  </div>
                  <div className="text-[11px] font-bold text-[#6E4916] tabular-nums">
                    +{grandDay.tokens} {t.tokens}
                    {grandDay.booster ? ` · ${boosterLabel(grandDay.booster)}` : ''}
                  </div>
                </div>
              </div>
              <Gift className="w-5 h-5 text-[#9B6415] shrink-0" />
            </div>
          );
        })()}

        {/* Claim CTA */}
        <button
          type="button"
          data-testid="login-claim-btn"
          disabled={!canClaim}
          onClick={onClaim}
          className={`w-full h-12 px-4 rounded-[18px] font-display text-sm font-extrabold flex items-center justify-center gap-2 transition-all ${
            canClaim
              ? 'casa-btn-sage text-[#FFFDF8] cursor-pointer'
              : 'bg-[#E3D8C8] border-[2px] border-[#C5B39D] text-[#756250] cursor-not-allowed'
          }`}
        >
          {canClaim ? (
            <>
              <Gift className="w-4 h-4" />
              {t.loginClaimBtn} ({formatStr(t.loginDayLabel, { n: activeDay })})
            </>
          ) : (
            <>
              <Check className="w-4 h-4" />
              {t.loginClaimedToday}
            </>
          )}
        </button>

        {!canClaim && (
          <p className="text-center text-[11px] font-semibold text-[#7A6756] mt-2">
            {t.loginTomorrowHint}
          </p>
        )}
      </div>
    </div>
  );
}
