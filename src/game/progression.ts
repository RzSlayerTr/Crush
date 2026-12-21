import { BoosterKey } from './economy';
import { PersistedProgress } from './types';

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
  target: number;
  getCurrent: (p: PersistedProgress) => number;
}

export const STAR_MILESTONES: StarMilestoneDef[] = [
  {
    id: 'stars_12',
    starsRequired: 12,
    title: { tr: 'İlk Çizim Sandığı', en: 'Starter Blueprint Chest' },
    rewardTokens: 3,
    rewardBooster: 'shuffle',
  },
  {
    id: 'stars_30',
    starsRequired: 30,
    title: { tr: 'Kulübe Ustalık Sandığı', en: 'Cottage Mastery Chest' },
    rewardTokens: 4,
    rewardBooster: 'hammer',
  },
  {
    id: 'stars_60',
    starsRequired: 60,
    title: { tr: 'Loft Tasarım Sandığı', en: 'Loft Design Chest' },
    rewardTokens: 5,
    rewardBooster: 'extraMoves',
  },
  {
    id: 'stars_100',
    starsRequired: 100,
    title: { tr: 'Yüz Yıldız Kasası', en: 'Century Star Vault' },
    rewardTokens: 6,
    rewardBooster: 'paintbrush',
  },
  {
    id: 'stars_150',
    starsRequired: 150,
    title: { tr: 'Villa Baş Mimar Sandığı', en: 'Villa Architect Chest' },
    rewardTokens: 8,
    rewardBooster: 'hammer',
  },
  {
    id: 'stars_220',
    starsRequired: 220,
    title: { tr: 'Çatı Katı Altın Sandığı', en: 'Penthouse Golden Chest' },
    rewardTokens: 10,
    rewardBooster: 'paintbrush',
  },
  {
    id: 'stars_280',
    starsRequired: 280,
    title: { tr: 'Büyük Usta Tacı', en: 'Grand Master Crown' },
    rewardTokens: 15,
    rewardBooster: 'paintbrush',
  },
];

export function countTotalCampaignStars(progress: PersistedProgress): number {
  const normalStars = Object.values(progress.normal.stars).reduce((s, n) => s + n, 0);
  const taStars = Object.values(progress.timeAttack.stars).reduce((s, n) => s + n, 0);
  return normalStars + taStars;
}

export function countThreeStarLevels(progress: PersistedProgress): number {
  return Object.values(progress.normal.stars).filter((s) => s >= 3).length;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'ach_first_home',
    title: { tr: 'İlk Kulübe Mimarı', en: 'First Home Architect' },
    description: { tr: '12 mobilya parçasını yerleştir', en: 'Place 12 furniture pieces' },
    rewardTokens: 3,
    target: 12,
    getCurrent: (p) => Object.keys(p.placedStyles).length,
  },
  {
    id: 'ach_boss_hunter',
    title: { tr: 'Bölüm Patronu Avcısı', en: 'Boss Stage Conqueror' },
    description: { tr: '25. ve 50. bölüm finallerini geç', en: 'Clear Boss Levels 25 & 50' },
    rewardTokens: 5,
    target: 2,
    getCurrent: (p) =>
      (p.normal.completedLevels.includes(25) ? 1 : 0) +
      (p.normal.completedLevels.includes(50) ? 1 : 0),
  },
  {
    id: 'ach_bomb_architect',
    title: { tr: 'Bomba Mimarı', en: 'Bomb Architect' },
    description: { tr: '15 adet 3×3 Dekor Bombası patlat', en: 'Detonate 15 3×3 Decor Bombs' },
    rewardTokens: 3,
    target: 15,
    getCurrent: (p) => p.lifetimeStats.bombsTriggered,
  },
  {
    id: 'ach_ice_sculptor',
    title: { tr: 'Seramik Buz Çözücü', en: 'Glaze Ice Carver' },
    description: { tr: '40 seramik buz karesi temizle', en: 'Melt 40 Glazed Ice tiles' },
    rewardTokens: 3,
    target: 40,
    getCurrent: (p) => p.lifetimeStats.frostCleared,
  },
  {
    id: 'ach_courier',
    title: { tr: 'Plan Kuryesi', en: 'Blueprint Courier' },
    description: { tr: '12 Plan Rulosunu teslim et', en: 'Deliver 12 Blueprint Scrolls' },
    rewardTokens: 3,
    target: 12,
    getCurrent: (p) => p.lifetimeStats.deliveriesCompleted,
  },
  {
    id: 'ach_three_star_pro',
    title: { tr: 'Kusursuz Tasarımcı', en: 'Perfectionist Stylist' },
    description: { tr: '15 bölümde 3 yıldız kazan', en: 'Earn 3 stars on 15 levels' },
    rewardTokens: 5,
    target: 15,
    getCurrent: (p) => countThreeStarLevels(p),
  },
  {
    id: 'ach_daily_streak',
    title: { tr: 'Günlük Rutin', en: 'Daily Ritual' },
    description: { tr: '3 gün üst üste Günlük Bulmaca çöz', en: 'Reach a 3-day Daily Puzzle streak' },
    rewardTokens: 4,
    target: 3,
    getCurrent: (p) => p.dailyChallenge.bestStreak,
  },
  {
    id: 'ach_endless_flow',
    title: { tr: 'Sonsuz Denge', en: 'Endless Flow' },
    description: { tr: 'Sonsuz modda 10.000 puana ulaş', en: 'Reach 10,000 pts in Endless Mode' },
    rewardTokens: 4,
    target: 10000,
    getCurrent: (p) => p.endlessBestScore,
  },
];

export function evaluateNewlyUnlockedAchievements(progress: PersistedProgress): {
  newlyUnlocked: AchievementDef[];
  totalTokens: number;
} {
  const newlyUnlocked: AchievementDef[] = [];
  let totalTokens = 0;
  for (const ach of ACHIEVEMENTS) {
    if (progress.unlockedAchievementIds.includes(ach.id)) continue;
    if (ach.getCurrent(progress) >= ach.target) {
      newlyUnlocked.push(ach);
      totalTokens += ach.rewardTokens;
    }
  }
  return { newlyUnlocked, totalTokens };
}

export function getClaimableMilestones(progress: PersistedProgress): StarMilestoneDef[] {
  const stars = countTotalCampaignStars(progress);
  return STAR_MILESTONES.filter(
    (m) => stars >= m.starsRequired && !progress.claimedMilestoneIds.includes(m.id)
  );
}
