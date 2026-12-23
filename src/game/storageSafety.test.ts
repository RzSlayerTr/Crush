import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHUNK_RELOAD_COOLDOWN_MS,
  CHUNK_RELOAD_STORAGE_KEY,
  canTriggerChunkReload,
  isChunkLoadError,
  recordChunkReloadAttempt,
  shouldAutoReloadOnChunkError,
  type MinimalSessionStorage,
} from './chunkRecovery';
import {
  clearProgress,
  createDefaultProgress,
  loadProgress,
  migrateProgress,
  saveProgress,
} from './storage';

const STORAGE_KEY = 'tile_and_style_progress_v1';
const CORRUPT_BACKUP_KEY = 'tile_and_style_progress_corrupt_backup';
const LEGACY_KEY = 'casamatch_progress_v1';

function createMockWindowStorage(initial: Record<string, string> = {}) {
  const store = new Map<string, string>(Object.entries(initial));
  const setCalls: Array<{ key: string; value: string }> = [];
  const removeCalls: string[] = [];

  (globalThis as unknown as { window?: unknown }).window = {
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        setCalls.push({ key, value });
        store.set(key, value);
      },
      removeItem: (key: string) => {
        removeCalls.push(key);
        store.delete(key);
      },
    },
  };

  return {
    store,
    setCalls,
    removeCalls,
    cleanup: () => {
      clearProgress();
      delete (globalThis as unknown as { window?: unknown }).window;
    },
  };
}

function createMockSessionStorage(initial: Record<string, string> = {}): MinimalSessionStorage & {
  store: Map<string, string>;
} {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    store,
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
  };
}

test('future schema save (version 9+) preserves compatible progress and is NEVER wiped or downgraded on load/save', () => {
  const completed54 = Array.from({ length: 54 }, (_, i) => i + 1);
  const stars54: Record<number, number> = {};
  const scores54: Record<number, number> = {};
  for (const id of completed54) {
    stars54[id] = 3;
    scores54[id] = 2500 + id * 10;
  }

  const futureRaw = JSON.stringify({
    version: 9,
    language: 'en',
    preferredMode: 'normal',
    currentHouseIndex: 2,
    currentRoomId: 'h3_salon',
    normal: {
      currentLevel: 55,
      maxUnlockedLevel: 56,
      completedLevels: completed54,
      bestScores: scores54,
      stars: stars54,
    },
    timeAttack: {
      currentLevel: 12,
      maxUnlockedLevel: 12,
      completedLevels: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
      bestScores: { 11: 3100 },
      stars: { 11: 2 },
    },
    score: 145000,
    highScore: 145000,
    blueprintTokens: 840,
    musicVolume: 35,
    sfxVolume: 70,
    discoveredFurnitureIds: ['h1_liv_rug', 'h1_liv_sofa'],
    placedStyles: { h1_liv_rug: 2 },
    futureFeature: { enabled: true, tier: 4, pets: ['cat'] },
  });

  const env = createMockWindowStorage({ [STORAGE_KEY]: futureRaw });
  try {
    const loaded = loadProgress();

    // Compatible progress is preserved (never reset to Level 1)
    assert.equal(loaded.language, 'en');
    assert.equal(loaded.normal.currentLevel, 55);
    assert.equal(loaded.normal.maxUnlockedLevel, 56);
    assert.equal(loaded.normal.completedLevels.length, 54);
    assert.equal(loaded.timeAttack.currentLevel, 12);
    assert.equal(loaded.blueprintTokens, 840);
    assert.equal(loaded.musicVolume, 35);
    assert.equal(loaded.sfxVolume, 70);

    // Disk was NOT overwritten on load
    assert.equal(env.setCalls.length, 0);
    assert.equal(env.store.get(STORAGE_KEY), futureRaw);

    // Subsequent saveProgress from older v8 client refuses to overwrite v9 data on disk
    saveProgress({ ...loaded, score: 999999, blueprintTokens: 12 });
    assert.equal(env.setCalls.length, 0);
    const diskAfterSave = JSON.parse(env.store.get(STORAGE_KEY) ?? '{}');
    assert.equal(diskAfterSave.version, 9);
    assert.deepEqual(diskAfterSave.futureFeature, { enabled: true, tier: 4, pets: ['cat'] });
    assert.equal(diskAfterSave.normal.currentLevel, 55);
  } finally {
    env.cleanup();
  }
});

test('clearProgress removes future schema & corrupt backup cleanly and allows fresh saves', () => {
  const futureRaw = JSON.stringify({ version: 9, normal: { currentLevel: 30 } });
  const env = createMockWindowStorage({
    [STORAGE_KEY]: futureRaw,
    [CORRUPT_BACKUP_KEY]: '{broken',
  });
  try {
    const fresh = clearProgress('en');
    assert.equal(env.store.has(STORAGE_KEY), false);
    assert.equal(env.store.has(CORRUPT_BACKUP_KEY), false);
    assert.equal(fresh.language, 'en');
    assert.equal(fresh.normal.currentLevel, 1);

    saveProgress(fresh);
    assert.equal(env.setCalls.length, 1);
    const saved = JSON.parse(env.store.get(STORAGE_KEY) ?? '{}');
    assert.equal(saved.version, 8);
    assert.equal(saved.language, 'en');
  } finally {
    env.cleanup();
  }
});

test('corrupt JSON in STORAGE_KEY is backed up without throwing and returns safe defaults', () => {
  const brokenRaw = '{"version":8,"score":invalid_json';
  const env = createMockWindowStorage({ [STORAGE_KEY]: brokenRaw });
  try {
    const loaded = loadProgress();
    assert.equal(loaded.normal.currentLevel, 1);
    assert.equal(loaded.version, 8);
    assert.equal(env.store.get(CORRUPT_BACKUP_KEY), brokenRaw);
    // Original STORAGE_KEY was not blindly wiped before user chooses to save
    assert.equal(env.store.get(STORAGE_KEY), brokenRaw);
  } finally {
    env.cleanup();
  }
});

test('legacy v1/CasaMatch migration and same-version v8 load skip redundant writes cleanly', () => {
  const legacyRaw = JSON.stringify({
    version: 2,
    language: 'en',
    currentLevelIndex: 3,
    highestLevelUnlocked: 4,
    completedLevelIds: [1, 2, 3],
    levelStars: { 1: 3, 2: 2, 3: 3 },
    levelBestScores: { 1: 1200, 2: 1400, 3: 1600 },
    timeAttackClears: [1, 2],
    timeAttackBestScores: { 1: 900, 2: 1100 },
    discoveredFurnitureIds: ['cozy_rug', 'cozy_sofa'],
    placedStyles: { cozy_rug: 1 },
  });

  const env = createMockWindowStorage({ [LEGACY_KEY]: legacyRaw });
  try {
    const migrated = loadProgress();
    assert.equal(migrated.version, 8);
    assert.equal(migrated.normal.currentLevel, 4);
    assert.equal(migrated.normal.maxUnlockedLevel, 5);
    assert.deepEqual(migrated.normal.completedLevels, [1, 2, 3]);
    assert.deepEqual(migrated.timeAttack.completedLevels, [1, 2]);
    assert.equal(migrated.timeAttack.maxUnlockedLevel, 3);
    assert.ok(migrated.discoveredFurnitureIds.includes('h1_liv_rug'));
    assert.equal(migrated.placedStyles.h1_liv_rug, 1);
    assert.equal(env.setCalls.length, 1);

    // Reloading an already-v8 save does NOT write to localStorage redundantly
    env.setCalls.length = 0;
    const reloaded = loadProgress();
    assert.equal(reloaded.normal.currentLevel, 4);
    assert.equal(env.setCalls.length, 0);

    // Saving identical object skips redundant write via lastSavedJson check
    saveProgress(reloaded);
    assert.equal(env.setCalls.length, 0);

    // Mutating triggers single write
    saveProgress({ ...reloaded, score: 500 });
    assert.equal(env.setCalls.length, 1);
  } finally {
    env.cleanup();
  }
});

test('migrateProgress still rejects unknown garbage shapes safely', () => {
  const migrated = migrateProgress({ foo: 'bar', nested: [1, 2, 3] });
  assert.deepEqual(migrated, createDefaultProgress());
});

test('isChunkLoadError identifies browser module/CSS chunk failures and ignores ordinary errors', () => {
  assert.equal(isChunkLoadError(new Error('Failed to fetch dynamically imported module: https://x/assets/RoomScene-abc.js')), true);
  assert.equal(isChunkLoadError(new Error('Importing a module script failed.')), true);
  assert.equal(isChunkLoadError(new Error('error loading dynamically imported module: /assets/x.js')), true);
  assert.equal(isChunkLoadError(new Error('Unable to preload CSS for /assets/style.css')), true);
  assert.equal(isChunkLoadError(Object.assign(new Error('Loading chunk 4 failed'), { name: 'ChunkLoadError' })), true);

  assert.equal(isChunkLoadError(new TypeError("Cannot read properties of undefined (reading 'id')")), false);
  assert.equal(isChunkLoadError(new ReferenceError('foo is not defined')), false);
  assert.equal(isChunkLoadError(null), false);
  assert.equal(isChunkLoadError(''), false);
});

test('shouldAutoReloadOnChunkError never interrupts active gameplay and prevents reload loops', () => {
  const chunkErr = new Error('Failed to fetch dynamically imported module: /assets/LevelMapModal-old.js');
  const normalErr = new Error('Cannot read properties of null');
  const session = createMockSessionStorage();

  // Active gameplay MUST NEVER auto-reload, even on genuine chunk error
  assert.equal(
    shouldAutoReloadOnChunkError({
      isGameplayActive: true,
      error: chunkErr,
      storage: session,
      nowMs: 100_000,
    }),
    false
  );

  // Non-chunk error MUST NOT auto-reload
  assert.equal(
    shouldAutoReloadOnChunkError({
      isGameplayActive: false,
      error: normalErr,
      storage: session,
      nowMs: 100_000,
    }),
    false
  );

  // Unavailable/throwing sessionStorage MUST fail closed (prevent unguarded infinite reload loops)
  assert.equal(canTriggerChunkReload(null, 100_000), false);
  assert.equal(
    canTriggerChunkReload(
      {
        getItem: () => {
          throw new Error('SecurityError');
        },
      },
      100_000
    ),
    false
  );

  // Outside gameplay with valid chunk error & available storage -> allowed once
  assert.equal(
    shouldAutoReloadOnChunkError({
      isGameplayActive: false,
      error: chunkErr,
      storage: session,
      nowMs: 100_000,
    }),
    true
  );

  // Record reload attempt -> blocked throughout cooldown window
  recordChunkReloadAttempt(session, 100_000);
  assert.equal(session.store.get(CHUNK_RELOAD_STORAGE_KEY), '100000');

  assert.equal(
    shouldAutoReloadOnChunkError({
      isGameplayActive: false,
      error: chunkErr,
      storage: session,
      nowMs: 100_000 + CHUNK_RELOAD_COOLDOWN_MS - 1,
    }),
    false
  );

  // Allowed again after cooldown expires
  assert.equal(
    shouldAutoReloadOnChunkError({
      isGameplayActive: false,
      error: chunkErr,
      storage: session,
      nowMs: 100_000 + CHUNK_RELOAD_COOLDOWN_MS,
    }),
    true
  );
});
