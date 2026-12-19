import { PersistedProgress } from './types';

const STORAGE_KEY = 'casamatch_progress_v1';
const TOTAL_LEVELS = 100;
const TOTAL_HOUSES = 4;

// Map legacy v1/v2 slot IDs to v3/v4 multi-room slot IDs to preserve player furniture!
const LEGACY_SLOT_MAP: Record<string, string> = {
  cozy_rug: 'h1_liv_rug',
  cozy_sofa: 'h1_liv_sofa',
  cozy_table: 'h1_liv_table',
  cozy_lamp: 'h1_liv_lamp',
  studio_bed: 'h1_bed_bed',
  studio_shelf: 'h1_bed_shelf',
  studio_desk: 'h2_stu_desk',
  studio_lamp: 'h2_lng_lamp',
  studio_plant: 'h2_stu_plant',
  grand_rug: 'h3_sal_rug',
  grand_sofa: 'h3_sal_sofa',
  grand_art: 'h3_sui_art',
  grand_table: 'h3_sal_table',
  grand_pendant: 'h3_sal_pendant',
  grand_armchair: 'h3_sun_chair',
  grand_tree: 'h3_sun_tree',
};

export function createDefaultProgress(): PersistedProgress {
  return {
    version: 4,
    language: 'tr',
    currentHouseIndex: 0,
    currentRoomId: 'h1_living',
    currentLevelIndex: 0,
    highestLevelUnlocked: 0,
    score: 0,
    highScore: 0,
    discoveredFurnitureIds: [],
    placedStyles: {},
    completedHouseIds: [],
    completedLevelIds: [],
    levelStars: {},
    levelBestScores: {},
    blueprintTokens: 0,
    boosters: {
      hammer: 3,
      extraMoves: 2,
      shuffle: 3,
    },
    muted: false,
  };
}

/**
 * Safely migrates v1/v2/v3 saves into v4 schema without wiping furniture,
 * stars, boosters, or best scores.
 */
export function migrateProgress(raw: unknown): PersistedProgress {
  const defaults = createDefaultProgress();
  if (!raw || typeof raw !== 'object') return defaults;
  const parsed = raw as Partial<PersistedProgress> & {
    version?: number;
  };

  if (
    parsed.version !== 1 &&
    parsed.version !== 2 &&
    parsed.version !== 3 &&
    parsed.version !== 4
  ) {
    return defaults;
  }

  const language = parsed.language === 'en' ? 'en' : 'tr';
  const remapSlotId = (id: string): string => LEGACY_SLOT_MAP[id] ?? id;

  const discoveredSet = new Set<string>();
  if (Array.isArray(parsed.discoveredFurnitureIds)) {
    for (const id of parsed.discoveredFurnitureIds) {
      if (typeof id === 'string') discoveredSet.add(remapSlotId(id));
    }
  }

  const placedStyles: Record<string, number> = {};
  if (parsed.placedStyles && typeof parsed.placedStyles === 'object') {
    for (const [k, v] of Object.entries(parsed.placedStyles)) {
      if (typeof v === 'number' && v >= 0 && v <= 2) {
        placedStyles[remapSlotId(k)] = Math.round(v);
      }
    }
  }

  const completedLevelIds = Array.isArray(parsed.completedLevelIds)
    ? parsed.completedLevelIds.filter(
        (x): x is number => typeof x === 'number' && x >= 1 && x <= TOTAL_LEVELS
      )
    : [];

  const levelStars: Record<number, number> = {};
  if (parsed.levelStars && typeof parsed.levelStars === 'object') {
    for (const [k, v] of Object.entries(parsed.levelStars)) {
      const id = Number(k);
      if (!Number.isNaN(id) && id >= 1 && id <= TOTAL_LEVELS && typeof v === 'number') {
        levelStars[id] = Math.max(0, Math.min(3, Math.round(v)));
      }
    }
  }
  for (const lvlId of completedLevelIds) {
    if (!levelStars[lvlId]) levelStars[lvlId] = 1;
  }

  const levelBestScores: Record<number, number> = {};
  if (parsed.levelBestScores && typeof parsed.levelBestScores === 'object') {
    for (const [k, v] of Object.entries(parsed.levelBestScores)) {
      const id = Number(k);
      if (!Number.isNaN(id) && id >= 1 && id <= TOTAL_LEVELS && typeof v === 'number' && v >= 0) {
        levelBestScores[id] = Math.round(v);
      }
    }
  }

  const boosters = {
    hammer:
      typeof parsed.boosters?.hammer === 'number'
        ? Math.max(0, Math.round(parsed.boosters.hammer))
        : defaults.boosters.hammer,
    extraMoves:
      typeof parsed.boosters?.extraMoves === 'number'
        ? Math.max(0, Math.round(parsed.boosters.extraMoves))
        : defaults.boosters.extraMoves,
    shuffle:
      typeof parsed.boosters?.shuffle === 'number'
        ? Math.max(0, Math.round(parsed.boosters.shuffle))
        : defaults.boosters.shuffle,
  };

  return {
    version: 4,
    language,
    currentHouseIndex:
      typeof parsed.currentHouseIndex === 'number'
        ? Math.max(0, Math.min(TOTAL_HOUSES - 1, Math.round(parsed.currentHouseIndex)))
        : 0,
    currentRoomId: typeof parsed.currentRoomId === 'string' ? parsed.currentRoomId : 'h1_living',
    currentLevelIndex:
      typeof parsed.currentLevelIndex === 'number'
        ? Math.max(0, Math.min(TOTAL_LEVELS - 1, Math.round(parsed.currentLevelIndex)))
        : 0,
    highestLevelUnlocked:
      typeof parsed.highestLevelUnlocked === 'number'
        ? Math.max(0, Math.min(TOTAL_LEVELS - 1, Math.round(parsed.highestLevelUnlocked)))
        : 0,
    score: typeof parsed.score === 'number' ? Math.max(0, Math.round(parsed.score)) : 0,
    highScore: typeof parsed.highScore === 'number' ? Math.max(0, Math.round(parsed.highScore)) : 0,
    discoveredFurnitureIds: Array.from(discoveredSet),
    placedStyles,
    completedHouseIds: Array.isArray(parsed.completedHouseIds)
      ? parsed.completedHouseIds.filter((x): x is string => typeof x === 'string')
      : [],
    completedLevelIds,
    levelStars,
    levelBestScores,
    blueprintTokens:
      typeof parsed.blueprintTokens === 'number'
        ? Math.max(0, Math.round(parsed.blueprintTokens))
        : 0,
    boosters,
    muted: Boolean(parsed.muted),
  };
}

export function loadProgress(): PersistedProgress {
  if (typeof window === 'undefined') return createDefaultProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    return migrateProgress(JSON.parse(raw));
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(progress: PersistedProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...progress, version: 4 }));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearProgress(preserveLanguage?: 'tr' | 'en'): PersistedProgress {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
  const fresh = createDefaultProgress();
  if (preserveLanguage) fresh.language = preserveLanguage;
  return fresh;
}
