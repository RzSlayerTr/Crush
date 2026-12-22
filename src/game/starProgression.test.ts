import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, MAP_CHAPTERS } from './catalog';
import { calculateStars } from './matchEngine';
import {
  MAX_MODE_STARS,
  countChapterEarnedStars,
  countModeEarnedStars,
  countTotalCampaignStars,
  getLevelEarnedStars,
} from './progression';
import {
  createDefaultProgress,
  loadProgress,
  migrateProgress,
  recordModeLevelLaunch,
  recordModeLevelWin,
  saveProgress,
} from './storage';

function installMockWindowStorage(initialRaw: Record<string, string> = {}) {
  const store = new Map<string, string>(Object.entries(initialRaw));
  const prevWindow = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
      setItem: (k: string, v: string) => {
        store.set(k, String(v));
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
    },
  };
  return {
    store,
    restore: () => {
      if (prevWindow === undefined) {
        delete (globalThis as { window?: unknown }).window;
      } else {
        (globalThis as { window?: unknown }).window = prevWindow;
      }
    },
  };
}

test('levels 1–19 (57 stars) plus 20–24 3-star wins reach 72/600, unlock 25, and survive reload', () => {
  const mock = installMockWindowStorage();
  try {
    let prog = createDefaultProgress();
    for (let id = 1; id <= 19; id++) {
      const lvl = LEVELS[id - 1];
      prog = recordModeLevelLaunch(prog, 'normal', id);
      prog = recordModeLevelWin(prog, 'normal', {
        levelId: id,
        finalLevelScore: lvl.starThresholds[2] + 500,
        bonusPoints: 360,
        earnedStars: 3,
        discoveredFurnitureIds: [],
      });
    }
    assert.equal(countModeEarnedStars(prog.normal.stars), 57);
    assert.equal(prog.normal.maxUnlockedLevel, 20);

    for (let id = 20; id <= 24; id++) {
      const lvl = LEVELS[id - 1];
      prog = recordModeLevelLaunch(prog, 'normal', id);
      prog = recordModeLevelWin(prog, 'normal', {
        levelId: id,
        finalLevelScore: lvl.starThresholds[2] + 750,
        bonusPoints: 480,
        earnedStars: 3,
        discoveredFurnitureIds: [],
      });
    }
    prog = recordModeLevelLaunch(prog, 'normal', 25);

    saveProgress(prog);
    const reloaded = loadProgress();

    assert.equal(reloaded.normal.maxUnlockedLevel, 25);
    assert.equal(reloaded.normal.currentLevel, 25);
    assert.equal(countModeEarnedStars(reloaded.normal.stars), 72);
    assert.equal(MAX_MODE_STARS, 600);

    for (let id = 19; id <= 24; id++) {
      assert.equal(getLevelEarnedStars(reloaded.normal.stars, id), 3);
      assert.ok(reloaded.normal.completedLevels.includes(id));
    }
    assert.equal(getLevelEarnedStars(reloaded.normal.stars, 25), 0);
    assert.ok(!reloaded.normal.completedLevels.includes(25));
  } finally {
    mock.restore();
  }
});

test('replaying keeps higher star rating, upgrades lower to higher, and avoids duplicate rewards', () => {
  let prog = createDefaultProgress();
  const lvl1 = LEVELS[0];

  // First win with 1 star
  prog = recordModeLevelWin(prog, 'normal', {
    levelId: 1,
    finalLevelScore: lvl1.starThresholds[0],
    bonusPoints: 120,
    earnedStars: 1,
    discoveredFurnitureIds: [],
  });
  const hammersAfter1Star = prog.boosters.hammer;
  assert.equal(getLevelEarnedStars(prog.normal.stars, 1), 1);

  // Replay with 3 stars upgrades and grants first-time 3-star hammer bonus
  prog = recordModeLevelWin(prog, 'normal', {
    levelId: 1,
    finalLevelScore: lvl1.starThresholds[2] + 400,
    bonusPoints: 480,
    earnedStars: 3,
    discoveredFurnitureIds: [],
  });
  assert.equal(getLevelEarnedStars(prog.normal.stars, 1), 3);
  assert.equal(prog.boosters.hammer, hammersAfter1Star + 1);
  assert.equal(prog.normal.completedLevels.filter((x) => x === 1).length, 1);

  // Replay again with 2 stars keeps 3 stars and does not duplicate hammer or completedLevels
  prog = recordModeLevelWin(prog, 'normal', {
    levelId: 1,
    finalLevelScore: lvl1.starThresholds[1],
    bonusPoints: 120,
    earnedStars: 2,
    discoveredFurnitureIds: [],
  });
  assert.equal(getLevelEarnedStars(prog.normal.stars, 1), 3);
  assert.equal(prog.boosters.hammer, hammersAfter1Star + 1);
  assert.equal(prog.normal.completedLevels.filter((x) => x === 1).length, 1);
});

test('star selectors ignore malformed/out-of-range keys, clamp 0..3 per level, and match sum of all 8 chapters', () => {
  const dirtyStars = {
    0: 3,
    1: 3,
    2: 99, // clamped to 3
    3: -2, // ignored as 0
    1.5: 3, // non-integer key ignored
    201: 3, // OOB key ignored
    25: 2,
    105: 3,
    200: 3,
  } as Record<number, number>;

  assert.equal(getLevelEarnedStars(dirtyStars, 1), 3);
  assert.equal(getLevelEarnedStars(dirtyStars, 2), 3);
  assert.equal(getLevelEarnedStars(dirtyStars, 3), 0);
  assert.equal(getLevelEarnedStars(dirtyStars, 1.5), 0);
  assert.equal(getLevelEarnedStars(dirtyStars, 201), 0);
  assert.equal(getLevelEarnedStars(dirtyStars, 24), 0);

  const chapterSum = MAP_CHAPTERS.reduce(
    (sum, ch) => sum + countChapterEarnedStars(dirtyStars, ch.levelRange[0], ch.levelRange[1]),
    0
  );
  const modeTotal = countModeEarnedStars(dirtyStars);
  assert.equal(modeTotal, 3 + 3 + 2 + 3 + 3);
  assert.equal(chapterSum, modeTotal);
});

test('normal and timeAttack star maps and unlocks remain strictly isolated across 1–200', () => {
  let prog = createDefaultProgress();
  prog = recordModeLevelWin(prog, 'normal', {
    levelId: 20,
    finalLevelScore: LEVELS[19].starThresholds[2] + 500,
    bonusPoints: 360,
    earnedStars: 3,
    discoveredFurnitureIds: ['h1_liv_sofa'],
  });
  prog = recordModeLevelWin(prog, 'time_attack', {
    levelId: 150,
    finalLevelScore: LEVELS[149].starThresholds[1] + 50,
    bonusPoints: 240,
    earnedStars: 2,
    discoveredFurnitureIds: [],
  });

  assert.equal(countModeEarnedStars(prog.normal.stars), 3);
  assert.equal(countModeEarnedStars(prog.timeAttack.stars), 2);
  assert.equal(getLevelEarnedStars(prog.normal.stars, 150), 0);
  assert.equal(getLevelEarnedStars(prog.timeAttack.stars, 20), 0);
  assert.equal(countTotalCampaignStars(prog), 5);
});

test('migration recovers genuine bestScores/completedLevels for 20–24 but NEVER fabricates stars from maxUnlockedLevel=25 alone', () => {
  // Case A: Save has maxUnlockedLevel=25 & currentLevel=25, Lv 1–19 3★ (57/600), and NO records for Lv 20–24
  const stars1to19: Record<number, number> = {};
  const scores1to19: Record<number, number> = {};
  const completed1to19: number[] = [];
  for (let id = 1; id <= 19; id++) {
    stars1to19[id] = 3;
    scores1to19[id] = LEVELS[id - 1].starThresholds[2] + 100;
    completed1to19.push(id);
  }

  const unrecordedSave = {
    version: 8,
    blueprintTokens: 9,
    placedStyles: { h1_liv_rug: 1 },
    normal: {
      currentLevel: 25,
      maxUnlockedLevel: 25,
      completedLevels: completed1to19,
      stars: stars1to19,
      bestScores: scores1to19,
    },
  };
  const migratedUnrecorded = migrateProgress(unrecordedSave);
  assert.equal(migratedUnrecorded.normal.maxUnlockedLevel, 25);
  assert.equal(migratedUnrecorded.normal.currentLevel, 25);
  assert.equal(countModeEarnedStars(migratedUnrecorded.normal.stars), 57);
  for (let id = 20; id <= 24; id++) {
    assert.equal(getLevelEarnedStars(migratedUnrecorded.normal.stars, id), 0);
    assert.ok(!migratedUnrecorded.normal.completedLevels.includes(id));
  }
  assert.equal(migratedUnrecorded.blueprintTokens, 9);
  assert.equal(migratedUnrecorded.placedStyles.h1_liv_rug, 1);

  // Case B: Save has bestScores for 20–24 (proving genuine wins) but stars/completedLevels were missing or partial
  const scoresWith20to24: Record<number, number> = { ...scores1to19 };
  for (let id = 20; id <= 24; id++) {
    scoresWith20to24[id] = LEVELS[id - 1].starThresholds[2] + 200;
    assert.equal(calculateStars(scoresWith20to24[id], LEVELS[id - 1].starThresholds), 3);
  }
  const recoverableSave = {
    // Missing version field as well to ensure safe upgrade without wiping
    normal: {
      currentLevel: 25,
      maxUnlockedLevel: 25,
      completedLevels: completed1to19,
      stars: { ...stars1to19, '20': '3' },
      bestScores: scoresWith20to24,
    },
  };
  const migratedRecovered = migrateProgress(recoverableSave);
  assert.equal(countModeEarnedStars(migratedRecovered.normal.stars), 72);
  for (let id = 20; id <= 24; id++) {
    assert.equal(getLevelEarnedStars(migratedRecovered.normal.stars, id), 3);
    assert.ok(migratedRecovered.normal.completedLevels.includes(id));
  }
});

test('non-finite inputs in recordModeLevelWin/Launch never corrupt stars, and Level 200 completion yields 600/600 max', () => {
  let prog = createDefaultProgress();
  prog = recordModeLevelLaunch(prog, 'normal', Number.NaN);
  assert.equal(prog.normal.currentLevel, 1);

  prog = recordModeLevelWin(prog, 'normal', {
    levelId: 20,
    finalLevelScore: Number.NaN,
    bonusPoints: Number.POSITIVE_INFINITY,
    earnedStars: Number.NaN,
    discoveredFurnitureIds: [],
  });
  assert.equal(getLevelEarnedStars(prog.normal.stars, 20), 1);
  assert.ok(Number.isFinite(prog.score));
  assert.ok(Number.isFinite(prog.normal.bestScores[20]));

  // All 200 levels at 3★ -> exactly 600/600 and bounded at Level 200
  let full = createDefaultProgress();
  for (let id = 1; id <= LEVELS.length; id++) {
    full = recordModeLevelWin(full, 'normal', {
      levelId: id,
      finalLevelScore: LEVELS[id - 1].starThresholds[2] + 100,
      bonusPoints: 120,
      earnedStars: 3,
      discoveredFurnitureIds: [],
    });
  }
  assert.equal(countModeEarnedStars(full.normal.stars), 600);
  assert.equal(full.normal.maxUnlockedLevel, 200);
  assert.equal(full.normal.currentLevel, 200);
  assert.equal(countChapterEarnedStars(full.normal.stars, 176, 200), 75);
});
