import { BoosterKey } from './economy';
import { LoginCalendarState, PersistedProgress } from './types';

export interface LoginRewardDef {
  day: number; // 1..7
  tokens: number;
  booster?: BoosterKey;
  boosterCount?: number;
  isGrand?: boolean;
}

export const LOGIN_CALENDAR_REWARDS: LoginRewardDef[] = [
  { day: 1, tokens: 2 },
  { day: 2, tokens: 1, booster: 'shuffle', boosterCount: 1 },
  { day: 3, tokens: 3 },
  { day: 4, tokens: 1, booster: 'hammer', boosterCount: 1 },
  { day: 5, tokens: 4 },
  { day: 6, tokens: 2, booster: 'extraMoves', boosterCount: 1 },
  { day: 7, tokens: 6, booster: 'paintbrush', boosterCount: 1, isGrand: true },
];

export function createDefaultLoginCalendar(): LoginCalendarState {
  return {
    lastClaimDate: null,
    streakDay: 0,
    totalDaysClaimed: 0,
  };
}

export function canClaimLoginToday(state: LoginCalendarState, todayKey: string): boolean {
  return state.lastClaimDate !== todayKey;
}

/**
 * Returns 1-based day number (1..7) that will be claimed today if unclaimed,
 * or the current streakDay if already claimed today.
 */
export function getActiveCalendarDay(
  state: LoginCalendarState,
  todayKey: string,
  yesterdayKey: string
): number {
  if (state.lastClaimDate === todayKey) {
    return Math.max(1, Math.min(7, state.streakDay || 1));
  }
  if (state.lastClaimDate === yesterdayKey) {
    // Continuing streak; after day 7 wrap smoothly to day 1
    return state.streakDay >= 7 ? 1 : Math.max(1, state.streakDay + 1);
  }
  // Missed a day or brand-new profile
  return 1;
}

export function claimDailyLoginReward(
  progress: PersistedProgress,
  todayKey: string,
  yesterdayKey: string
): { progress: PersistedProgress; claimed: boolean; reward: LoginRewardDef; dayNumber: number } {
  const prev = progress.loginCalendar ?? createDefaultLoginCalendar();
  if (!canClaimLoginToday(prev, todayKey)) {
    const dayNumber = getActiveCalendarDay(prev, todayKey, yesterdayKey);
    return {
      progress,
      claimed: false,
      reward: LOGIN_CALENDAR_REWARDS[dayNumber - 1] ?? LOGIN_CALENDAR_REWARDS[0],
      dayNumber,
    };
  }

  const nextDay = getActiveCalendarDay(prev, todayKey, yesterdayKey);
  const reward = LOGIN_CALENDAR_REWARDS[nextDay - 1] ?? LOGIN_CALENDAR_REWARDS[0];
  const nextBoosters = { ...progress.boosters };
  if (reward.booster) {
    nextBoosters[reward.booster] =
      (nextBoosters[reward.booster] ?? 0) + (reward.boosterCount ?? 1);
  }

  return {
    claimed: true,
    reward,
    dayNumber: nextDay,
    progress: {
      ...progress,
      blueprintTokens: progress.blueprintTokens + reward.tokens,
      boosters: nextBoosters,
      loginCalendar: {
        lastClaimDate: todayKey,
        streakDay: nextDay,
        totalDaysClaimed: prev.totalDaysClaimed + 1,
      },
    },
  };
}
