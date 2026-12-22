import { LEVELS } from './catalog';
import { BoosterKey } from './economy';
import { PersistedProgress } from './types';

export const MAX_STARS_PER_LEVEL = 3;
export const MAX_MODE_STARS = LEVELS.length * MAX_STARS_PER_LEVEL;

export interface StarMilestoneDef {
  id: string;
  starsRequired: number;
  title: { tr: string; en: string };
  rewardTokens: number;
  rewardBooster?: BoosterKey;
}

export interface AchievementDef {
  id: string;
  title: { tr: string; en: string };
  description: { tr: string; en: string };
  rewardTokens: number;
  rewardBooster?: BoosterKey;
  target: number;
  getCurrent: (p: PersistedProgress) => number;
}

export const STAR_MILESTONES: StarMilestoneDef[] = [
  {
    id: 'stars_12',
    starsRequired: 12,
    title: { tr: 'İlk Çizim Sandığı', en: 'Starter Blueprint Chest' },
    rewardTokens: 2,
    rewardBooster: 'shuffle',
  },
  {
    id: 'stars_30',
    starsRequired: 30,
    title: { tr: 'Kulübe Ustalık Sandığı', en: 'Cottage Mastery Chest' },
    rewardTokens: 2,
    rewardBooster: 'hammer',
  },
  {
    id: 'stars_60',
    starsRequired: 60,
    title: { tr: 'Loft Tasarım Sandığı', en: 'Loft Design Chest' },
    rewardTokens: 3,
    rewardBooster: 'extraMoves',
  },
  {
    id: 'stars_100',
    starsRequired: 100,
    title: { tr: 'Yüz Yıldız Kasası', en: 'Century Star Vault' },
    rewardTokens: 3,
    rewardBooster: 'paintbrush',
  },
  {
    id: 'stars_150',
    starsRequired: 150,
    title: { tr: 'Villa Baş Mimar Sandığı', en: 'Villa Architect Chest' },
    rewardTokens: 4,
    rewardBooster: 'hammer',
  },
  {
    id: 'stars_220',
    starsRequired: 220,
    title: { tr: 'Çatı Katı Altın Sandığı', en: 'Penthouse Golden Chest' },
    rewardTokens: 5,
    rewardBooster: 'paintbrush',
  },
  {
    id: 'stars_280',
    starsRequired: 280,
    title: { tr: 'Büyük Usta Tacı', en: 'Grand Master Crown' },
    rewardTokens: 7,
    rewardBooster: 'paintbrush',
  },
  {
    id: 'stars_360',
    starsRequired: 360,
    title: { tr: 'Kuzey Turu Sandığı', en: 'Nordic Tour Chest' },
    rewardTokens: 5,
    rewardBooster: 'hammer',
  },
  {
    id: 'stars_450',
    starsRequired: 450,
    title: { tr: 'Atölye Başyapıt Kasası', en: 'Atelier Masterpiece Vault' },
    rewardTokens: 6,
    rewardBooster: 'extraMoves',
  },
  {
    id: 'stars_540',
    starsRequired: 540,
    title: { tr: 'Efsanevi Mimar Tacı', en: 'Legendary Architect Crown' },
    rewardTokens: 8,
    rewardBooster: 'paintbrush',
  },
];

export function getLevelEarnedStars(
  levelStars: Record<number, number> | undefined | null,
  levelId: number
): number {
  if (!levelStars || !Number.isInteger(levelId) || levelId < 1 || levelId > LEVELS.length) {
    return 0;
  }
  const raw = levelStars[levelId];
  if (typeof raw !== 'number' || !Number.isFinite(raw) || raw <= 0) {
    return 0;
  }
  return Math.max(0, Math.min(MAX_STARS_PER_LEVEL, Math.round(raw)));
}

export function countModeEarnedStars(
  levelStars: Record<number, number> | undefined | null
): number {
  if (!levelStars) return 0;
  let total = 0;
  for (let i = 0; i < LEVELS.length; i++) {
    total += getLevelEarnedStars(levelStars, LEVELS[i].id);
  }
  return Math.max(0, Math.min(MAX_MODE_STARS, total));
}

export function countChapterEarnedStars(
  levelStars: Record<number, number> | undefined | null,
  startLevelId: number,
  endLevelId: number
): number {
  if (!levelStars) return 0;
  let total = 0;
  for (let i = 0; i < LEVELS.length; i++) {
    const id = LEVELS[i].id;
    if (id >= startLevelId && id <= endLevelId) {
      total += getLevelEarnedStars(levelStars, id);
    }
  }
  return total;
}

export function countTotalCampaignStars(progress: PersistedProgress): number {
  return (
    countModeEarnedStars(progress.normal.stars) +
    countModeEarnedStars(progress.timeAttack.stars)
  );
}

export function countThreeStarLevels(progress: PersistedProgress): number {
  let count = 0;
  for (let i = 0; i < LEVELS.length; i++) {
    if (getLevelEarnedStars(progress.normal.stars, LEVELS[i].id) >= 3) {
      count++;
    }
  }
  return count;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'ach_first_home',
    title: { tr: 'İlk Kulübe Mimarı', en: 'First Home Architect' },
    description: { tr: '12 mobilya parçasını yerleştir', en: 'Place 12 furniture pieces' },
    rewardTokens: 1,
    target: 12,
    getCurrent: (p) => Object.keys(p.placedStyles).length,
  },
  {
    id: 'ach_boss_hunter',
    title: { tr: 'Bölüm Patronu Avcısı', en: 'Boss Stage Conqueror' },
    description: { tr: '25. ve 50. bölüm finallerini geç', en: 'Clear Boss Levels 25 & 50' },
    rewardTokens: 2,
    target: 2,
    getCurrent: (p) =>
      (p.normal.completedLevels.includes(25) ? 1 : 0) +
      (p.normal.completedLevels.includes(50) ? 1 : 0),
  },
  {
    id: 'ach_bomb_architect',
    title: { tr: 'Bomba Mimarı', en: 'Bomb Architect' },
    description: { tr: '15 adet 3×3 Dekor Bombası patlat', en: 'Detonate 15 3×3 Decor Bombs' },
    rewardTokens: 1,
    target: 15,
    getCurrent: (p) => p.lifetimeStats.bombsTriggered,
  },
  {
    id: 'ach_ice_sculptor',
    title: { tr: 'Seramik Buz Çözücü', en: 'Glaze Ice Carver' },
    description: { tr: '40 seramik buz karesi temizle', en: 'Melt 40 Glazed Ice tiles' },
    rewardTokens: 1,
    target: 40,
    getCurrent: (p) => p.lifetimeStats.frostCleared,
  },
  {
    id: 'ach_courier',
    title: { tr: 'Plan Kuryesi', en: 'Blueprint Courier' },
    description: { tr: '12 Plan Rulosunu teslim et', en: 'Deliver 12 Blueprint Scrolls' },
    rewardTokens: 1,
    target: 12,
    getCurrent: (p) => p.lifetimeStats.deliveriesCompleted,
  },
  {
    id: 'ach_three_star_pro',
    title: { tr: 'Kusursuz Tasarımcı', en: 'Perfectionist Stylist' },
    description: { tr: '15 bölümde 3 yıldız kazan', en: 'Earn 3 stars on 15 levels' },
    rewardTokens: 2,
    target: 15,
    getCurrent: (p) => countThreeStarLevels(p),
  },
  {
    id: 'ach_daily_streak',
    title: { tr: 'Günlük Rutin', en: 'Daily Ritual' },
    description: { tr: '3 gün üst üste Günlük Bulmaca çöz', en: 'Reach a 3-day Daily Puzzle streak' },
    rewardTokens: 2,
    target: 3,
    getCurrent: (p) => p.dailyChallenge.bestStreak,
  },
  {
    id: 'ach_endless_flow',
    title: { tr: 'Sonsuz Denge', en: 'Endless Flow' },
    description: { tr: 'Sonsuz modda 10.000 puana ulaş', en: 'Reach 10,000 pts in Endless Mode' },
    rewardTokens: 2,
    target: 10000,
    getCurrent: (p) => p.endlessBestScore,
  },
  // Booster-rewarded mastery achievements (preserve token economy total = 12)
  {
    id: 'ach_ivy_keeper',
    title: { tr: 'Bahçe Budayıcısı', en: 'Ivy Pruner' },
    description: { tr: '25 sarmaşık karesini temizle', en: 'Clear 25 spreading ivy vines' },
    rewardTokens: 0,
    rewardBooster: 'hammer',
    target: 25,
    getCurrent: (p) => p.lifetimeStats.ivyCleared,
  },
  {
    id: 'ach_chain_breaker',
    title: { tr: 'Zincir Ustası', en: 'Strap Breaker' },
    description: { tr: '20 zincir kilidini çöz', en: 'Break 20 brass strap locks' },
    rewardTokens: 0,
    rewardBooster: 'shuffle',
    target: 20,
    getCurrent: (p) => p.lifetimeStats.chainsBroken,
  },
  {
    id: 'ach_special_synergy',
    title: { tr: 'Özel Sinerji', en: 'Special Synergy' },
    description: { tr: '10 kez iki özel taşı birleştir', en: 'Combine two special tiles 10 times' },
    rewardTokens: 0,
    rewardBooster: 'paintbrush',
    target: 10,
    getCurrent: (p) => p.lifetimeStats.specialCombos,
  },
  {
    id: 'ach_interior_stylist',
    title: { tr: 'İç Mekân Stilisti', en: 'Interior Stylist' },
    description: { tr: '3 odada duvar veya zemin stili değiştir', en: 'Customize surfaces in 3 rooms' },
    rewardTokens: 0,
    rewardBooster: 'paintbrush',
    target: 3,
    getCurrent: (p) =>
      Object.values(p.roomSurfaces).filter((s) => s.wallStyle > 0 || s.floorStyle > 0).length,
  },
  {
    id: 'ach_vault_explorer',
    title: { tr: 'Kasa Kâşifi', en: 'Vault Explorer' },
    description: { tr: '3 Bonus Kasa bölümü tamamla', en: 'Clear 3 Bonus Vault levels' },
    rewardTokens: 0,
    rewardBooster: 'extraMoves',
    target: 3,
    getCurrent: (p) => p.bonusLevelsCompleted.length,
  },
  {
    id: 'ach_grand_crown',
    title: { tr: 'Yüzüncü Bölüm Tacı', en: 'Century Crown' },
    description: { tr: '75. ve 100. bölüm finallerini tamamla', en: 'Clear Boss Levels 75 & 100' },
    rewardTokens: 0,
    rewardBooster: 'paintbrush',
    target: 2,
    getCurrent: (p) =>
      (p.normal.completedLevels.includes(75) ? 1 : 0) +
      (p.normal.completedLevels.includes(100) ? 1 : 0),
  },
  {
    id: 'ach_tour_125_150',
    title: { tr: 'Ustalık Turu Kâşifi', en: 'Master Tour Explorer' },
    description: { tr: '125. ve 150. bölüm finallerini geç', en: 'Clear Boss Levels 125 & 150' },
    rewardTokens: 0,
    rewardBooster: 'hammer',
    target: 2,
    getCurrent: (p) =>
      (p.normal.completedLevels.includes(125) ? 1 : 0) +
      (p.normal.completedLevels.includes(150) ? 1 : 0),
  },
  {
    id: 'ach_tour_175_200',
    title: { tr: 'İki Yüzüncü Efsane', en: 'Bicentennial Legend' },
    description: { tr: '175. ve 200. bölüm finallerini tamamla', en: 'Clear Boss Levels 175 & 200' },
    rewardTokens: 0,
    rewardBooster: 'paintbrush',
    target: 2,
    getCurrent: (p) =>
      (p.normal.completedLevels.includes(175) ? 1 : 0) +
      (p.normal.completedLevels.includes(200) ? 1 : 0),
  },
  {
    id: 'ach_star_collector_400',
    title: { tr: 'Yıldız Koleksiyoneri', en: 'Star Collector' },
    description: { tr: 'Toplam 400 kampanya yıldızına ulaş', en: 'Earn 400 total campaign stars' },
    rewardTokens: 0,
    rewardBooster: 'extraMoves',
    target: 400,
    getCurrent: (p) => countTotalCampaignStars(p),
  },
];

export function evaluateNewlyUnlockedAchievements(progress: PersistedProgress): {
  newlyUnlocked: AchievementDef[];
  totalTokens: number;
  boostersEarned: Partial<Record<BoosterKey, number>>;
} {
  const newlyUnlocked: AchievementDef[] = [];
  let totalTokens = 0;
  const boostersEarned: Partial<Record<BoosterKey, number>> = {};
  for (const ach of ACHIEVEMENTS) {
    if (progress.unlockedAchievementIds.includes(ach.id)) continue;
    if (ach.getCurrent(progress) >= ach.target) {
      newlyUnlocked.push(ach);
      totalTokens += ach.rewardTokens;
      if (ach.rewardBooster) {
        boostersEarned[ach.rewardBooster] = (boostersEarned[ach.rewardBooster] ?? 0) + 1;
      }
    }
  }
  return { newlyUnlocked, totalTokens, boostersEarned };
}

export function getClaimableMilestones(progress: PersistedProgress): StarMilestoneDef[] {
  const stars = countTotalCampaignStars(progress);
  return STAR_MILESTONES.filter(
    (m) => stars >= m.starsRequired && !progress.claimedMilestoneIds.includes(m.id)
  );
}
