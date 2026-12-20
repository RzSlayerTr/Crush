import { BoosterInventory } from './types';

export type BoosterKey = keyof BoosterInventory;

export interface BoosterShopConfig {
  key: BoosterKey;
  /** Token cost in the studio shop (rebalanced so boosters feel earned, not trivial) */
  cost: number;
  /** Minimum reached level (max across modes) required to unlock buying in Shop */
  unlockLevel: number;
  /** Starting inventory granted to brand-new profiles */
  startingCount: number;
}

/**
 * Centralized booster economy config.
 * Single source of truth used by ShopModal, App purchase validation, and default saves.
 *
 * Old vs. New rebalance summary:
 * - shuffle:    cost 1 -> 3 tokens | start 3 -> 2 | unlock Lv 1
 * - hammer:     cost 1 -> 4 tokens | start 3 -> 1 | unlock Lv 4
 * - extraMoves: cost 1 -> 5 tokens | start 2 -> 1 | unlock Lv 6
 * - paintbrush: cost 2 -> 6 tokens | start 2 -> 1 | unlock Lv 10
 */
export const BOOSTER_CONFIG: Record<BoosterKey, BoosterShopConfig> = {
  shuffle: {
    key: 'shuffle',
    cost: 3,
    unlockLevel: 1,
    startingCount: 2,
  },
  hammer: {
    key: 'hammer',
    cost: 4,
    unlockLevel: 4,
    startingCount: 1,
  },
  extraMoves: {
    key: 'extraMoves',
    cost: 5,
    unlockLevel: 6,
    startingCount: 1,
  },
  paintbrush: {
    key: 'paintbrush',
    cost: 6,
    unlockLevel: 10,
    startingCount: 1,
  },
};

export const BOOSTER_SHOP_ORDER: BoosterKey[] = ['hammer', 'paintbrush', 'shuffle', 'extraMoves'];

export const INITIAL_BOOSTERS: BoosterInventory = {
  hammer: BOOSTER_CONFIG.hammer.startingCount,
  paintbrush: BOOSTER_CONFIG.paintbrush.startingCount,
  extraMoves: BOOSTER_CONFIG.extraMoves.startingCount,
  shuffle: BOOSTER_CONFIG.shuffle.startingCount,
};

export function isBoosterUnlocked(key: BoosterKey, highestReachedLevel: number): boolean {
  return highestReachedLevel >= BOOSTER_CONFIG[key].unlockLevel;
}

export function getBoosterCost(key: BoosterKey): number {
  return BOOSTER_CONFIG[key].cost;
}
