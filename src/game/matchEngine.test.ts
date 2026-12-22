import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyGravityAndRefill,
  applyPaintbrushAt,
  buildBlockedSet,
  buildHoleSet,
  calculateMatchScore,
  calculateStars,
  calculateStreakMultiplier,
  canClaimEarlyWin,
  canSwapCells,
  checkEndlessOutcome,
  checkLevelOutcome,
  checkTimeAttackOutcome,
  createEndlessBoardDef,
  createInitialCrates,
  createInitialGrid,
  createInitialStones,
  expandSpecialClears,
  findImpactedCrateIds,
  findImpactedStoneIds,
  findMatches,
  findValidMove,
  getElementForColor,
  getElementalBoosterTitle,
  getEndlessTier,
  getSpecialSwapBlast,
  getTimeAttackDuration,
  getTimeBonusSeconds,
  isAdjacent,
  resetTileIdCounter,
  resolveElementalFusion,
  shiftConveyorRows,
  shuffleGrid,
} from './matchEngine';
import {
  ALL_GEM_COLORS,
  FURNITURE_CATALOG,
  HOUSES,
  LEVELS,
  ROOMS,
  isHouseComplete,
  isHouseUnlocked,
} from './catalog';
import { auditRoomFurniture, computeSlotPlacement, isoFloorPoint } from './isoLayout';
import {
  createDefaultProgress,
  getModeProgress,
  loadProgress,
  migrateProgress,
  recordEndlessRunStart,
  recordModeLevelLaunch,
  recordModeLevelWin,
  updateEndlessRecord,
} from './storage';
import { BOOSTER_CONFIG, INITIAL_BOOSTERS, isBoosterUnlocked } from './economy';
import { getT } from './i18n';
import { CrateState, GemColor, Tile } from './types';

function makeSeededRng(seed = 42): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function makeGridFromStrings(rows: string[]): Tile[][] {
  resetTileIdCounter(100);
  const map: Record<string, GemColor> = {
    S: 'sapphire',
    R: 'ruby',
    E: 'emerald',
    A: 'amber',
    M: 'amethyst',
    T: 'teal',
  };
  let id = 1;
  return rows.map((str) =>
    str.split('').map((ch) => ({
      id: id++,
      color: map[ch] ?? 'sapphire',
      special: 'none' as const,
      chainHp: 0,
    }))
  );
}

test('catalog integrity: 4 houses, 12 rooms, 100 levels, 39 furniture slots, and valid anchors', () => {
  assert.equal(HOUSES.length, 4);
  assert.equal(ROOMS.length, 12);
  assert.equal(LEVELS.length, 200);
  assert.equal(FURNITURE_CATALOG.length, 39);

  const slotIds = new Set(FURNITURE_CATALOG.map((f) => f.id));
  assert.equal(slotIds.size, FURNITURE_CATALOG.length);

  for (const house of HOUSES) {
    assert.equal(house.roomIds.length, 3);
    assert.ok(house.thumbnail.length > 0, `House ${house.id} missing thumbnail`);
  }
  for (const room of ROOMS) {
    const roomSlots = room.slotIds.map((sid) => {
      const slot = FURNITURE_CATALOG.find((f) => f.id === sid);
      assert.ok(slot, `Missing slot ${sid} in catalog`);
      return slot;
    });
    const auditIssues = auditRoomFurniture(room, roomSlots);
    assert.deepEqual(auditIssues, [], `Room ${room.id} failed spatial audit`);
  }
  for (const slot of FURNITURE_CATALOG) {
    assert.equal(slot.styles.length, 3, `Slot ${slot.id} must have 3 style variants`);
    assert.ok(
      slot.anchorU >= 0 && slot.anchorU <= 1 && slot.anchorV >= 0 && slot.anchorV <= 1,
      `Slot ${slot.id} has out-of-bounds anchor (${slot.anchorU}, ${slot.anchorV})`
    );
    const placement = computeSlotPlacement(slot);
    assert.ok(
      placement.xPct > 0 &&
        placement.xPct < 100 &&
        placement.yPct > 0 &&
        placement.yPct < 100 &&
        placement.scale > 0 &&
        placement.zIndex >= 8,
      `Slot ${slot.id} maps out of bounds (${placement.xPct}, ${placement.yPct})`
    );
  }
  const corner = isoFloorPoint(0.5, 0.5);
  assert.ok(corner.x > 100 && corner.x < 300 && corner.y > 160 && corner.y < 325);

  // Every single one of the 64 levels must have collision-free geometry, monotonic stars, and playable start
  for (const lvl of LEVELS) {
    assert.ok(
      lvl.starThresholds[0] < lvl.starThresholds[1] &&
        lvl.starThresholds[1] < lvl.starThresholds[2],
      `Level ${lvl.id} starThresholds not strictly ascending`
    );
    const holeSet = buildHoleSet(lvl);
    const stoneKeys = new Set((lvl.stones ?? []).map((s) => `${s.row},${s.col}`));
    for (const s of lvl.stones ?? []) {
      assert.equal(
        holeSet.has(`${s.row},${s.col}`),
        false,
        `Level ${lvl.id} stone on hole ${s.row},${s.col}`
      );
    }
    for (const ch of lvl.chains ?? []) {
      assert.equal(
        holeSet.has(`${ch.row},${ch.col}`),
        false,
        `Level ${lvl.id} chain on hole ${ch.row},${ch.col}`
      );
      assert.equal(
        stoneKeys.has(`${ch.row},${ch.col}`),
        false,
        `Level ${lvl.id} chain on stone ${ch.row},${ch.col}`
      );
    }
    for (const crate of lvl.crates) {
      assert.ok(
        slotIds.has(crate.furnitureId),
        `Level ${lvl.id} references unknown slot ${crate.furnitureId}`
      );
      assert.equal(
        holeSet.has(`${crate.row},${crate.col}`),
        false,
        `Level ${lvl.id} crate on hole ${crate.row},${crate.col}`
      );
      assert.equal(
        stoneKeys.has(`${crate.row},${crate.col}`),
        false,
        `Level ${lvl.id} crate on stone ${crate.row},${crate.col}`
      );
    }
    const grid = createInitialGrid(lvl, makeSeededRng(1000 + lvl.id));
    assert.equal(findMatches(grid).length, 0, `Level ${lvl.id} generated initial matches`);
    assert.notEqual(findValidMove(grid), null, `Level ${lvl.id} generated zero valid moves`);
  }

  // Verify all 16 distinct board shapes are actively used across the 100-level campaign
  const usedShapes = new Set(LEVELS.map((l) => l.shape));
  assert.equal(usedShapes.size, 16);
});

test('createInitialGrid generates a 7x7 board with zero instant matches and at least one valid move', () => {
  const rng = makeSeededRng(12345);
  const grid = createInitialGrid({ rows: 7, cols: 7, numColors: 5 }, rng);
  assert.equal(grid.length, 7);
  assert.equal(grid[0].length, 7);
  assert.equal(findMatches(grid).length, 0);
  assert.notEqual(findValidMove(grid), null);
});

test('createInitialGrid respects holes, stones, and chains across shaped boards', () => {
  const level = LEVELS[11]; // Level 12 courtyard with holes, stones, chains
  const grid = createInitialGrid(level, makeSeededRng(77));
  const holeSet = buildHoleSet(level);
  const stones = createInitialStones(level);
  const blocked = buildBlockedSet(holeSet, stones);

  for (const h of level.holes ?? []) {
    assert.equal(grid[h.row][h.col], null);
  }
  for (const s of level.stones ?? []) {
    assert.equal(grid[s.row][s.col], null);
  }
  for (const ch of level.chains ?? []) {
    assert.equal(grid[ch.row][ch.col]?.chainHp, 1);
    assert.equal(canSwapCells(grid, blocked, ch, { row: ch.row, col: ch.col + 1 }), false);
  }
});

test('shiftConveyorRows rotates playable tiles left/right while keeping holes and chains fixed', () => {
  const grid: (Tile | null)[][] = makeGridFromStrings(['SREAM', 'EASRT', 'MSRTA']);
  grid[0][2] = null; // hole in row 0
  grid[1][1]!.chainHp = 1; // chained tile in row 1

  const { grid: shifted, moved } = shiftConveyorRows(
    grid,
    [
      { row: 0, direction: 'right' },
      { row: 1, direction: 'left' },
    ],
    new Set(['0,2'])
  );

  assert.equal(moved, true);
  // Row 0 playable: [0,1,3,4] => S,R,A,M rotated right => M,S,R,A
  assert.equal(shifted[0][0]?.color, 'amethyst');
  assert.equal(shifted[0][1]?.color, 'sapphire');
  assert.equal(shifted[0][2], null);
  assert.equal(shifted[0][3]?.color, 'ruby');
  assert.equal(shifted[0][4]?.color, 'amber');

  // Row 1 col 1 stays chained; movable cols [0,2,3,4] => E,S,R,T rotated left => S,R,T,E
  assert.equal(shifted[1][1]?.chainHp, 1);
  assert.equal(shifted[1][0]?.color, 'sapphire');
  assert.equal(shifted[1][2]?.color, 'ruby');
  assert.equal(shifted[1][3]?.color, 'teal');
  assert.equal(shifted[1][4]?.color, 'emerald');
});

test('findMatches detects match-3, match-4 line blaster, and match-5 rainbow bomb', () => {
  const g3 = makeGridFromStrings(['SSSE', 'RERA', 'ERAE']);
  const m3 = findMatches(g3);
  assert.equal(m3.length, 1);
  assert.equal(m3[0].cells.length, 3);
  assert.equal(m3[0].spawnSpecial, 'none');

  const g4 = makeGridFromStrings(['RRRRE', 'SEASE', 'ASERA']);
  const m4 = findMatches(g4, [{ row: 0, col: 2 }]);
  assert.equal(m4.length, 1);
  assert.equal(m4[0].spawnSpecial, 'line_h');
  assert.deepEqual(m4[0].anchor, { row: 0, col: 2 });

  const g5 = makeGridFromStrings(['AAAAA', 'SRSER', 'RESRS']);
  const m5 = findMatches(g5, [{ row: 0, col: 4 }]);
  assert.equal(m5.length, 1);
  assert.equal(m5[0].spawnSpecial, 'rainbow');
  assert.deepEqual(m5[0].anchor, { row: 0, col: 4 });
});

test('expandSpecialClears and getSpecialSwapBlast work accurately', () => {
  const grid = makeGridFromStrings(['SRSEA', 'EASRS', 'RSERA']);
  grid[1][2].special = 'line_h';
  const result = expandSpecialClears(grid, new Set(['1,2']));
  assert.equal(result.clearedKeys.size, 5);
  assert.equal(result.beams[0].type, 'row');

  const g2 = makeGridFromStrings(['SRS', 'EAS', 'ASR']);
  g2[0][1].special = 'rainbow';
  const burst = getSpecialSwapBlast(g2, { row: 0, col: 1 }, { row: 0, col: 0 });
  assert.ok(burst !== null);
  assert.equal(burst.clearedKeys.size, 5);
});

test('findImpactedCrateIds, findImpactedStoneIds, gravity, and shuffle work cleanly', () => {
  const crates: CrateState[] = [
    { id: 'c1', furnitureId: 'h1_liv_rug', row: 2, col: 2, hp: 1, maxHp: 1, opened: false },
    { id: 'c2', furnitureId: 'h1_liv_sofa', row: 4, col: 4, hp: 1, maxHp: 1, opened: false },
  ];
  assert.deepEqual(findImpactedCrateIds(crates, new Set(['2,3', '5,5'])), ['c1']);
  assert.deepEqual(
    findImpactedStoneIds(
      [{ id: 's1', row: 2, col: 2, hp: 1, maxHp: 1, cleared: false }],
      new Set(['1,2'])
    ),
    ['s1']
  );

  const grid: (Tile | null)[][] = makeGridFromStrings(['SRE', 'ASE', 'RME']);
  grid[1][0] = null;
  grid[2][0] = null;
  const next = applyGravityAndRefill(grid, 5, makeSeededRng(7), new Set(['1,0']));
  assert.equal(next[1][0], null);
  assert.equal(next[2][0]?.color, 'sapphire');
  assert.ok(ALL_GEM_COLORS.includes(next[0][0]!.color));

  const dead = makeGridFromStrings(['SREAM', 'AMSER', 'ERAMS', 'MSERA', 'RAMSE']);
  const shuffled = shuffleGrid(dead, 5, makeSeededRng(99));
  assert.equal(findMatches(shuffled).length, 0);
  assert.notEqual(findValidMove(shuffled), null);
});

test('streak multiplier, score-first 3-star win condition, and early win claim work accurately', () => {
  assert.equal(isAdjacent({ row: 1, col: 1 }, { row: 1, col: 2 }), true);
  assert.equal(isAdjacent({ row: 1, col: 1 }, { row: 2, col: 2 }), false);

  assert.equal(calculateStreakMultiplier(0), 1);
  assert.equal(calculateStreakMultiplier(1), 1);
  assert.equal(calculateStreakMultiplier(2), 1.5);
  assert.equal(calculateStreakMultiplier(3), 2);
  assert.equal(calculateStreakMultiplier(10), 3);

  assert.equal(calculateMatchScore(3, 1, 0, 0, 1), 195);
  assert.equal(calculateMatchScore(3, 1, 0, 0, 2), 390);

  const thresholds: [number, number, number] = [1000, 2000, 3000];
  assert.equal(calculateStars(500, thresholds), 0);
  assert.equal(calculateStars(1200, thresholds), 1);
  assert.equal(calculateStars(2500, thresholds), 2);
  assert.equal(calculateStars(3500, thresholds), 3);

  assert.equal(canClaimEarlyWin(999, thresholds), false);
  assert.equal(canClaimEarlyWin(1000, thresholds), true);

  const crates = createInitialCrates(LEVELS[0], new Set(['h1_liv_rug']));
  assert.equal(crates[0].isReplayToken, true);

  // Even if all crates are opened, score < 1-star target keeps game playing or lost on 0 moves
  crates.forEach((c) => {
    c.opened = true;
  });
  assert.equal(checkLevelOutcome(5, crates, thresholds, 600), 'playing');
  assert.equal(checkLevelOutcome(0, crates, thresholds, 600), 'lost');
  // Reaching 1-star target wins on 0 moves
  assert.equal(checkLevelOutcome(0, crates, thresholds, 1200), 'won');
  // Reaching 3-star target + all crates wins instantly
  assert.equal(checkLevelOutcome(5, crates, thresholds, 3100), 'won');
});

test('house progression requires all rooms in previous house to be furnished across all 4 houses', () => {
  const placed: Record<string, number> = {};
  assert.equal(isHouseUnlocked(0, placed), true);
  assert.equal(isHouseUnlocked(1, placed), false);
  assert.equal(isHouseUnlocked(2, placed), false);
  assert.equal(isHouseUnlocked(3, placed), false);

  // Furnish only House 1 living room — House 2 must remain locked
  for (const sid of ROOMS[0].slotIds) placed[sid] = 0;
  assert.equal(isHouseComplete('starter_home', placed), false);
  assert.equal(isHouseUnlocked(1, placed), false);

  // Furnish remaining rooms in House 1
  for (const sid of ROOMS[1].slotIds) placed[sid] = 1;
  for (const sid of ROOMS[2].slotIds) placed[sid] = 2;
  assert.equal(isHouseComplete('starter_home', placed), true);
  assert.equal(isHouseUnlocked(1, placed), true);
  assert.equal(isHouseUnlocked(2, placed), false);

  // Furnish House 2
  for (let i = 3; i < 6; i++) {
    for (const sid of ROOMS[i].slotIds) placed[sid] = 0;
  }
  assert.equal(isHouseComplete('compact_loft', placed), true);
  assert.equal(isHouseUnlocked(2, placed), true);
  assert.equal(isHouseUnlocked(3, placed), false);

  // Furnish House 3
  for (let i = 6; i < 9; i++) {
    for (const sid of ROOMS[i].slotIds) placed[sid] = 1;
  }
  assert.equal(isHouseComplete('grand_villa', placed), true);
  assert.equal(isHouseUnlocked(3, placed), true);
});

test('migrateProgress safely remaps legacy v1/v2/v3/v4 saves into v5 mode-isolated schema', () => {
  const v2 = {
    version: 2,
    currentLevelIndex: 4,
    highestLevelUnlocked: 5,
    score: 2400,
    highScore: 3100,
    discoveredFurnitureIds: ['cozy_rug', 'cozy_sofa', 'studio_desk'],
    placedStyles: { cozy_rug: 1, cozy_sofa: 2, studio_desk: 0 },
    completedLevelIds: [1, 2],
    levelStars: { 1: 3, 2: 2 },
    levelBestScores: { 1: 1800, 2: 1500 },
    blueprintTokens: 2,
    boosters: { hammer: 4, extraMoves: 1, shuffle: 2 },
    muted: true,
  };
  const v5FromV2 = migrateProgress(v2);
  assert.equal(v5FromV2.version, 8);
  assert.equal(v5FromV2.language, 'tr');
  assert.deepEqual(v5FromV2.placedStyles, {
    h1_liv_rug: 1,
    h1_liv_sofa: 2,
    h2_stu_desk: 0,
  });
  assert.deepEqual(v5FromV2.discoveredFurnitureIds, ['h1_liv_rug', 'h1_liv_sofa', 'h2_stu_desk']);
  assert.equal(v5FromV2.normal.currentLevel, 5);
  assert.equal(v5FromV2.normal.maxUnlockedLevel, 6);
  assert.equal(v5FromV2.normal.stars[1], 3);
  assert.deepEqual(v5FromV2.timeAttack, {
    currentLevel: 1,
    maxUnlockedLevel: 1,
    completedLevels: [],
    bestScores: {},
    stars: {},
  });
  assert.equal(v5FromV2.blueprintTokens, 2);
  assert.equal(v5FromV2.boosters.hammer, 4);
  assert.equal(v5FromV2.muted, true);

  const v3 = {
    version: 3,
    language: 'en',
    currentLevelIndex: 99,
    highestLevelUnlocked: 120,
    currentHouseIndex: 9,
    discoveredFurnitureIds: ['h1_liv_rug', 'h2_stu_desk'],
    placedStyles: { h1_liv_rug: 2 },
    completedLevelIds: [1, 10, 36],
    levelStars: { 36: 3 },
    levelBestScores: { 36: 9000 },
    blueprintTokens: 5,
    boosters: { hammer: 2, extraMoves: 2, shuffle: 2 },
    muted: false,
  };
  const v5FromV3 = migrateProgress(v3);
  assert.equal(v5FromV3.version, 8);
  assert.equal(v5FromV3.language, 'en');
  assert.equal(v5FromV3.normal.currentLevel, 100);
  assert.equal(v5FromV3.normal.maxUnlockedLevel, 121);
  assert.equal(v5FromV3.currentHouseIndex, 3);
  assert.equal(v5FromV3.placedStyles.h1_liv_rug, 2);
  assert.equal(v5FromV3.normal.stars[36], 3);
  assert.equal(v5FromV3.timeAttack.currentLevel, 1);
  assert.equal(v5FromV3.timeAttack.maxUnlockedLevel, 1);
  assert.equal(v5FromV3.blueprintTokens, 5);

  // Verify loadProgress automatically migrates legacy casamatch_progress_v1 storage into tile_and_style_progress_v1
  const store = new Map<string, string>([
    [
      'casamatch_progress_v1',
      JSON.stringify({
        version: 4,
        language: 'en',
        currentLevelIndex: 14,
        highestLevelUnlocked: 18,
        discoveredFurnitureIds: ['h1_liv_rug'],
        placedStyles: { h1_liv_rug: 2 },
        blueprintTokens: 3,
      }),
    ],
  ]);
  (globalThis as unknown as { window?: unknown }).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, val: string) => {
        store.set(k, val);
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
    },
  };
  try {
    const loaded = loadProgress();
    assert.equal(loaded.language, 'en');
    assert.equal(loaded.normal.currentLevel, 15);
    assert.equal(loaded.normal.maxUnlockedLevel, 19);
    assert.equal(loaded.timeAttack.currentLevel, 1);
    assert.equal(loaded.timeAttack.maxUnlockedLevel, 1);
    assert.equal(loaded.placedStyles.h1_liv_rug, 2);
    assert.equal(loaded.boosters.paintbrush, INITIAL_BOOSTERS.paintbrush);
    assert.equal(loaded.musicEnabled, true);
    assert.equal(loaded.preferredMode, 'normal');
    assert.ok(store.has('tile_and_style_progress_v1'));
  } finally {
    delete (globalThis as unknown as { window?: unknown }).window;
  }
});

test('Normal and Time Attack modes maintain strictly isolated level, unlock, star, and best-score progression', () => {
  let state = createDefaultProgress();
  assert.equal(getModeProgress(state, 'normal').currentLevel, 1);
  assert.equal(getModeProgress(state, 'time_attack').currentLevel, 1);

  // Advance Normal mode through Levels 1 and 2
  state = recordModeLevelLaunch(state, 'normal', 1);
  state = recordModeLevelWin(state, 'normal', {
    levelId: 1,
    finalLevelScore: 2200,
    bonusPoints: 480,
    earnedStars: 3,
    discoveredFurnitureIds: ['h1_liv_rug'],
  });
  state = recordModeLevelLaunch(state, 'normal', 2);
  state = recordModeLevelWin(state, 'normal', {
    levelId: 2,
    finalLevelScore: 2600,
    bonusPoints: 360,
    earnedStars: 2,
    discoveredFurnitureIds: ['h1_liv_sofa'],
  });

  // Normal should now be at Level 3 with 5 stars; Time Attack MUST still be untouched at Level 1
  assert.equal(state.normal.currentLevel, 3);
  assert.equal(state.normal.maxUnlockedLevel, 3);
  assert.deepEqual(state.normal.completedLevels, [1, 2]);
  assert.deepEqual(state.normal.stars, { 1: 3, 2: 2 });
  assert.deepEqual(state.normal.bestScores, { 1: 2200, 2: 2600 });

  assert.equal(state.timeAttack.currentLevel, 1);
  assert.equal(state.timeAttack.maxUnlockedLevel, 1);
  assert.deepEqual(state.timeAttack.completedLevels, []);
  assert.deepEqual(state.timeAttack.stars, {});
  assert.deepEqual(state.timeAttack.bestScores, {});

  // Now clear Level 1 in Time Attack mode; Normal progression MUST remain untouched
  state = recordModeLevelLaunch(state, 'time_attack', 1);
  state = recordModeLevelWin(state, 'time_attack', {
    levelId: 1,
    finalLevelScore: 1750,
    bonusPoints: 600,
    earnedStars: 2,
    discoveredFurnitureIds: [],
  });

  assert.equal(state.timeAttack.currentLevel, 2);
  assert.equal(state.timeAttack.maxUnlockedLevel, 2);
  assert.deepEqual(state.timeAttack.completedLevels, [1]);
  assert.deepEqual(state.timeAttack.stars, { 1: 2 });
  assert.deepEqual(state.timeAttack.bestScores, { 1: 1750 });

  assert.equal(state.normal.currentLevel, 3);
  assert.equal(state.normal.maxUnlockedLevel, 3);
  assert.deepEqual(state.normal.completedLevels, [1, 2]);
  assert.deepEqual(state.normal.stars, { 1: 3, 2: 2 });
  assert.deepEqual(state.normal.bestScores, { 1: 2200, 2: 2600 });
});

test('Time Attack mode duration, time bonuses, outcome, and Paintbrush booster work deterministically', () => {
  const durShort = getTimeAttackDuration({ moves: 14 });
  const durLong = getTimeAttackDuration({ moves: 30 });
  assert.ok(durShort >= 60 && durShort <= 90);
  assert.ok(durLong >= 60 && durLong <= 90 && durLong >= durShort);

  assert.equal(getTimeBonusSeconds(3, 0, 1), 0);
  assert.equal(getTimeBonusSeconds(4, 0, 1), 2);
  assert.equal(getTimeBonusSeconds(3, 1, 1), 2);
  assert.equal(getTimeBonusSeconds(3, 0, 2), 2);
  assert.equal(getTimeBonusSeconds(7, 0, 1), 3);
  assert.equal(getTimeBonusSeconds(3, 0, 3), 3);

  const thresholds: [number, number, number] = [1000, 2000, 3000];
  assert.equal(checkTimeAttackOutcome(12, [], thresholds, 500), 'playing');
  assert.equal(checkTimeAttackOutcome(0, [], thresholds, 500), 'lost');
  assert.equal(checkTimeAttackOutcome(0, [], thresholds, 1200), 'won');
  assert.equal(checkTimeAttackOutcome(25, [], thresholds, 3100), 'won');

  const grid = makeGridFromStrings(['SRA', 'EAM', 'TSE']);
  const painted = applyPaintbrushAt(grid, { row: 1, col: 1 });
  assert.ok(painted !== null);
  assert.equal(painted.targetColor, 'amber');
  assert.equal(painted.paintedKeys.size, 5);
  assert.ok(findMatches(painted.grid).length > 0);
});

test('Decor combo system maps all 5 groups, triggers pair bonuses, and unleashes Room Bonus chest', () => {
  assert.equal(getElementForColor('ruby'), 'fire');
  assert.equal(getElementForColor('sapphire'), 'water');
  assert.equal(getElementForColor('emerald'), 'earth');
  assert.equal(getElementForColor('teal'), 'air');
  assert.equal(getElementForColor('amber'), 'ether');

  assert.equal(getElementalBoosterTitle('ruby', 'line_h', 'tr'), 'DEKOR KOMBO!');
  assert.equal(getElementalBoosterTitle('sapphire', 'line_v', 'tr'), 'TASARIM PATLAMASI!');
  assert.equal(getElementalBoosterTitle('emerald', 'line_h', 'tr'), 'UYUMLU SERİ!');
  assert.equal(getElementalBoosterTitle('teal', 'line_v', 'tr'), 'STİL DALGASI!');

  // 4-match Armchair touching Cushion produces Decor Combo (+650 BONUS!)
  const grid = makeGridFromStrings(['RRRR', 'SSET', 'EATR', 'TSRE']);
  const matched = new Set(['0,0', '0,1', '0,2', '0,3']);
  const pairRes = resolveElementalFusion(grid, matched, ['ruby'], [], 1);
  assert.ok(pairRes.fusion !== null);
  assert.equal(pairRes.fusion.kind, 'steam');
  assert.equal(pairRes.fusion.bonusPoints, 650);
  assert.equal(pairRes.fusion.isNexusChest, false);
  assert.ok(pairRes.nextCharged.includes('fire'));

  // Charging the 4th primal element (Air) completes Fire+Water+Earth+Air => Nexus Chest (+1,200)!
  const nexusRes = resolveElementalFusion(
    grid,
    new Set(['3,0', '3,1', '3,2']),
    ['teal'],
    ['fire', 'water', 'earth'],
    1
  );
  assert.ok(nexusRes.fusion !== null);
  assert.equal(nexusRes.fusion.kind, 'nexus');
  assert.equal(nexusRes.fusion.isNexusChest, true);
  assert.equal(nexusRes.fusion.bonusPoints, 1200);
  assert.deepEqual(nexusRes.nextCharged, []);
});

test('audit: Time Attack never unlocks furniture in storage or spawns non-replay furniture crates', () => {
  const base = createDefaultProgress();
  const afterTA = recordModeLevelWin(base, 'time_attack', {
    levelId: 1,
    finalLevelScore: 2500,
    bonusPoints: 300,
    earnedStars: 3,
    discoveredFurnitureIds: ['h1_liv_rug', 'h1_liv_sofa'],
  });
  assert.deepEqual(afterTA.discoveredFurnitureIds, []);
  assert.deepEqual(afterTA.timeAttack.completedLevels, [1]);
  assert.deepEqual(afterTA.normal.completedLevels, []);

  const taCrates = createInitialCrates(LEVELS[0], new Set(), true);
  assert.ok(taCrates.length > 0);
  assert.ok(taCrates.every((c) => c.isReplayToken === true));
});

test('audit: shuffleGrid deterministic fallback guarantees zero matches and a valid move on constrained boards', () => {
  // Board with holes, stones, chains, and specials leaving tight corridors
  const constrained: (Tile | null)[][] = makeGridFromStrings([
    'SREAM',
    'EMTSA',
    'RAESM',
    'TSMRA',
    'AMETS',
  ]);
  constrained[0][0] = null;
  constrained[2][2] = null;
  constrained[4][4] = null;
  constrained[1][1]!.chainHp = 1;
  constrained[3][3]!.special = 'line_h';

  const blocked = new Set(['0,0', '2,2', '4,4']);
  const shuffled = shuffleGrid(constrained, 5, () => 0.123, blocked);
  assert.equal(findMatches(shuffled).length, 0);
  assert.notEqual(findValidMove(shuffled), null);
  assert.equal(shuffled[0][0], null);
  assert.equal(shuffled[2][2], null);
  assert.equal(shuffled[4][4], null);
  assert.equal(shuffled[1][1]?.chainHp, 1);
  assert.equal(shuffled[3][3]?.special, 'line_h');
});

test('audit: rebalanced economy config, starting counts, and unlock gating', () => {
  assert.equal(BOOSTER_CONFIG.shuffle.cost, 3);
  assert.equal(BOOSTER_CONFIG.hammer.cost, 4);
  assert.equal(BOOSTER_CONFIG.extraMoves.cost, 5);
  assert.equal(BOOSTER_CONFIG.paintbrush.cost, 6);

  assert.deepEqual(INITIAL_BOOSTERS, {
    shuffle: 2,
    hammer: 1,
    extraMoves: 1,
    paintbrush: 1,
  });

  assert.equal(isBoosterUnlocked('shuffle', 1), true);
  assert.equal(isBoosterUnlocked('hammer', 1), false);
  assert.equal(isBoosterUnlocked('hammer', 4), true);
  assert.equal(isBoosterUnlocked('extraMoves', 5), false);
  assert.equal(isBoosterUnlocked('extraMoves', 6), true);
  assert.equal(isBoosterUnlocked('paintbrush', 9), false);
  assert.equal(isBoosterUnlocked('paintbrush', 10), true);
});

test('audit: smooth 100-level pacing without chapter boundary drops or extreme targets', () => {
  // No brutal drops at chapter boundaries (25->26, 50->51, 75->76)
  for (const boundary of [24, 49, 74]) {
    const prev = LEVELS[boundary];
    const next = LEVELS[boundary + 1];
    assert.ok(
      next.starThresholds[0] >= prev.starThresholds[0],
      `Level ${next.id} 1-star (${next.starThresholds[0]}) dropped below Level ${prev.id} (${prev.starThresholds[0]})`
    );
  }
  // Lv 100 should be challenging yet fair (not 45,600 in 25 moves)
  const lv100 = LEVELS[99];
  assert.ok(lv100.starThresholds[0] <= 11000, `Lv 100 1★ too high: ${lv100.starThresholds[0]}`);
  assert.ok(lv100.starThresholds[2] <= 22000, `Lv 100 3★ too high: ${lv100.starThresholds[2]}`);
  assert.ok(lv100.moves >= 22 && lv100.moves <= 30, `Lv 100 moves out of fair range: ${lv100.moves}`);

  // All 100 levels maintain fair ascending thresholds and positive move budgets
  for (let i = 0; i < LEVELS.length; i++) {
    const lvl = LEVELS[i];
    assert.ok(lvl.moves >= 12 && lvl.moves <= 32, `Lv ${lvl.id} unfair moves: ${lvl.moves}`);
    assert.ok(lvl.starThresholds[0] < lvl.starThresholds[1]);
    assert.ok(lvl.starThresholds[1] < lvl.starThresholds[2]);
    if (i >= 4) {
      assert.ok(
        lvl.starThresholds[0] >= LEVELS[i - 1].starThresholds[0] * 0.78,
        `Lv ${lvl.id} 1★ dipped too sharply below Lv ${LEVELS[i - 1].id}`
      );
    }
  }
});

test('audit: TR/EN audio labels, special swap localization, and musicEnabled migration', () => {
  const tr = getT('tr');
  const en = getT('en');
  assert.equal(tr.soundOn, 'Açık');
  assert.equal(tr.soundOff, 'Kapalı');
  assert.equal(en.soundOn, 'ON');
  assert.equal(en.soundOff, 'OFF');
  assert.equal(tr.music, 'Müzik');
  assert.equal(en.music, 'Music');

  const g = makeGridFromStrings(['SRS', 'EAS', 'ASR']);
  g[0][1].special = 'rainbow';
  const blastTr = getSpecialSwapBlast(g, { row: 0, col: 1 }, { row: 0, col: 0 }, 'tr');
  const blastEn = getSpecialSwapBlast(g, { row: 0, col: 1 }, { row: 0, col: 0 }, 'en');
  assert.equal(blastTr?.comboLabel, tr.specialDecorBurst);
  assert.equal(blastEn?.comboLabel, en.specialDecorBurst);

  const migratedDefault = migrateProgress({ version: 4, language: 'tr' });
  assert.equal(migratedDefault.musicEnabled, true);
  const migratedOff = migrateProgress({ version: 5, musicEnabled: false });
  assert.equal(migratedOff.musicEnabled, false);
});

test('endless mode: obstacle-free board, non-ending outcome, calm tier bar, and valid shuffle guarantee', () => {
  const def = createEndlessBoardDef();
  assert.equal(def.rows, 7);
  assert.equal(def.cols, 7);
  assert.equal(def.crates.length, 0);
  assert.equal(def.stones?.length ?? 0, 0);
  assert.equal(def.chains?.length ?? 0, 0);
  assert.equal(def.holes?.length ?? 0, 0);
  assert.equal(def.conveyors?.length ?? 0, 0);
  assert.equal(def.moves, 0);
  assert.equal(checkEndlessOutcome(), 'playing');

  const grid = createInitialGrid(def, makeSeededRng(2026));
  assert.equal(findMatches(grid).length, 0);
  assert.notEqual(findValidMove(grid), null);
  const shuffled = shuffleGrid(grid, def.numColors, makeSeededRng(7));
  assert.equal(findMatches(shuffled).length, 0);
  assert.notEqual(findValidMove(shuffled), null);

  assert.equal(getEndlessTier(0).labelKey, 'endlessTier1');
  assert.equal(getEndlessTier(2500).labelKey, 'endlessTier2');
  assert.equal(getEndlessTier(7500).labelKey, 'endlessTier3');
  assert.equal(getEndlessTier(15000).labelKey, 'endlessTier4');
  assert.equal(getEndlessTier(60000).labelKey, 'endlessTier5');
  assert.ok(getEndlessTier(1250).progressPct === 50);
});

test('endless mode: strict isolation and persistent high-score/combo/run migration', () => {
  let state = createDefaultProgress();
  // Seed Normal and Time Attack progress
  state = recordModeLevelWin(state, 'normal', {
    levelId: 1,
    finalLevelScore: 1800,
    bonusPoints: 300,
    earnedStars: 3,
    discoveredFurnitureIds: ['h1_liv_rug'],
  });
  state = recordModeLevelWin(state, 'time_attack', {
    levelId: 1,
    finalLevelScore: 1500,
    bonusPoints: 200,
    earnedStars: 2,
    discoveredFurnitureIds: ['h1_liv_sofa'],
  });
  const snapshotBefore = structuredClone(state);

  // Run Endless lifecycle helpers + verify recordModeLevelLaunch/Win are strict no-ops in 'endless'
  state = recordEndlessRunStart(state);
  state = updateEndlessRecord(state, 4200, 5);
  state = recordModeLevelLaunch(state, 'endless', 10);
  state = recordModeLevelWin(state, 'endless', {
    levelId: 10,
    finalLevelScore: 99999,
    bonusPoints: 5000,
    earnedStars: 3,
    discoveredFurnitureIds: ['h1_liv_table', 'h1_liv_lamp'],
  });

  // Endless fields updated
  assert.equal(state.endlessRunCount, 1);
  assert.equal(state.endlessBestScore, 4200);
  assert.equal(state.endlessBestCombo, 5);

  // Lower score must never overwrite higher Endless record
  state = updateEndlessRecord(state, 1200, 2);
  assert.equal(state.endlessBestScore, 4200);
  assert.equal(state.endlessBestCombo, 5);

  // Normal, Time Attack, furniture, tokens, and campaign scores MUST be untouched
  assert.deepEqual(state.normal, snapshotBefore.normal);
  assert.deepEqual(state.timeAttack, snapshotBefore.timeAttack);
  assert.deepEqual(state.discoveredFurnitureIds, snapshotBefore.discoveredFurnitureIds);
  assert.equal(state.score, snapshotBefore.score);
  assert.equal(state.highScore, snapshotBefore.highScore);
  assert.equal(state.blueprintTokens, snapshotBefore.blueprintTokens);
  assert.deepEqual(state.boosters, snapshotBefore.boosters);

  // Backward-compatible migration defaults missing Endless fields to 0 and preserves valid saved ones
  const migratedOld = migrateProgress({ version: 5, language: 'tr' });
  assert.equal(migratedOld.endlessBestScore, 0);
  assert.equal(migratedOld.endlessRunCount, 0);
  assert.equal(migratedOld.endlessBestCombo, 0);

  const migratedSaved = migrateProgress({
    version: 5,
    preferredMode: 'endless',
    endlessBestScore: 8450,
    endlessRunCount: 4,
    endlessBestCombo: 7,
  });
  assert.equal(migratedSaved.preferredMode, 'endless');
  assert.equal(migratedSaved.endlessBestScore, 8450);
  assert.equal(migratedSaved.endlessRunCount, 4);
  assert.equal(migratedSaved.endlessBestCombo, 7);

  // TR/EN Endless localization check
  assert.equal(getT('tr').endlessMode, 'Sonsuz');
  assert.equal(getT('en').endlessMode, 'Endless');
  assert.equal(getT('tr').endlessNewRecord, 'Yeni Rekor!');
  assert.equal(getT('en').endlessNewRecord, 'New Record!');
});


