import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ENDLESS_BADGES,
  ENDLESS_HARD_MAX_IVY,
  ENDLESS_HARD_MAX_OBSTACLES,
  ENDLESS_HARD_MAX_STONES,
  advanceEndlessChallenge,
  applyEndlessObstacleWave,
  calculateEndlessBonusPoints,
  countEndlessObstacles,
  generateEndlessChallenge,
  getEarnedEndlessBadges,
  getEndlessPhaseConfig,
  getEndlessPhaseInfo,
  getEndlessPhaseStartScore,
  resetEndlessChallengeIdSeq,
  resetEndlessObstacleIdSeq,
  sanitizeEndlessStats,
  type EndlessBoardSnapshot,
} from './endlessMode';
import {
  calculateMatchScore,
  createEndlessBoardDef,
  createInitialGrid,
  findValidMove,
  getEndlessTier,
  shuffleGrid,
} from './matchEngine';
import {
  createDefaultProgress,
  migrateProgress,
  updateEndlessStats,
} from './storage';
import type { Tile } from './types';

function makeRng(seed = 1234567): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function makeCleanEndlessSnapshot(): EndlessBoardSnapshot {
  const def = createEndlessBoardDef();
  const grid = createInitialGrid(def);
  return {
    grid,
    crates: [],
    stones: [],
    frostGrid: Array.from({ length: def.rows }, () => Array(def.cols).fill(0)),
    ivyGrid: Array.from({ length: def.rows }, () => Array(def.cols).fill(0)),
    conveyors: [],
  };
}

function makeTile(id: number, color: Tile['color'], special: Tile['special'] = 'none'): Tile {
  return { id, color, special };
}

test('Endless phase thresholds align with getEndlessTier and scale infinitely beyond Phase 5', () => {
  assert.equal(getEndlessPhaseInfo(0).phase, 1);
  assert.equal(getEndlessPhaseInfo(1250).progressPct, getEndlessTier(1250).progressPct);
  assert.equal(getEndlessPhaseInfo(1250).progressPct, 50);
  assert.equal(getEndlessPhaseInfo(2500).phase, 2);
  assert.equal(getEndlessPhaseInfo(7500).phase, 3);
  assert.equal(getEndlessPhaseInfo(15000).phase, 4);
  assert.equal(getEndlessPhaseInfo(30000).phase, 5);
  assert.equal(getEndlessPhaseInfo(50000).phase, 6);

  // Infinite scaling past Phase 5 with strictly increasing thresholds
  const p5 = getEndlessPhaseConfig(5);
  const p6 = getEndlessPhaseConfig(6);
  const p7 = getEndlessPhaseConfig(7);
  const p8 = getEndlessPhaseConfig(8);
  const p10 = getEndlessPhaseConfig(10);

  assert.equal(p6.minScore, 50000);
  assert.equal(p7.minScore, 75000); // +25,000
  assert.equal(p8.minScore, 105000); // +30,000
  assert.ok(p10.minScore > p8.minScore);
  assert.ok(getEndlessPhaseStartScore(12) > getEndlessPhaseStartScore(11));

  // Hard fairness caps hold forever
  assert.equal(p5.numColors, 6);
  assert.equal(p10.numColors, 6);
  assert.ok(p10.maxActiveObstacles <= ENDLESS_HARD_MAX_OBSTACLES);
  assert.ok(p10.caps.stone <= ENDLESS_HARD_MAX_STONES);
  assert.ok(p10.caps.ivy <= ENDLESS_HARD_MAX_IVY);
  assert.ok(p10.waveEveryTurns >= 3);
  assert.ok(p10.scoreBonusMultiplier <= 2.0 && p10.scoreBonusMultiplier >= p5.scoreBonusMultiplier);

  // Non-finite or negative scores clamp safely
  assert.equal(getEndlessPhaseInfo(-500).phase, 1);
  assert.equal(getEndlessPhaseInfo(Number.NaN).phase, 1);
});

test('Phase 1 spawns zero obstacles; Phases 2-5 unlock mechanics progressively under fairness caps', () => {
  resetEndlessObstacleIdSeq(1);
  const rng = makeRng(42);
  let snap = makeCleanEndlessSnapshot();

  // Phase 1 warm-up stays completely clean
  const p1Res = applyEndlessObstacleWave({
    snapshot: snap,
    phaseConfig: getEndlessPhaseConfig(1),
    rng,
  });
  assert.equal(p1Res.spawned.length, 0);
  assert.equal(p1Res.conveyorsChanged, false);
  assert.equal(countEndlessObstacles(p1Res.snapshot).total, 0);

  // Phase 2 only introduces frost and crate
  const p2Cfg = getEndlessPhaseConfig(2);
  const p2Res = applyEndlessObstacleWave({
    snapshot: snap,
    phaseConfig: p2Cfg,
    forcedTypes: p2Cfg.newlyIntroducedObstacles,
    rng,
  });
  const p2Counts = countEndlessObstacles(p2Res.snapshot);
  assert.ok(p2Counts.frost > 0);
  assert.ok(p2Counts.crate > 0);
  assert.equal(p2Counts.chain, 0);
  assert.equal(p2Counts.stone, 0);
  assert.equal(p2Counts.ivy, 0);
  assert.equal(p2Res.snapshot.conveyors.length, 0);
  // Original snapshot untouched (immutable)
  assert.equal(countEndlessObstacles(snap).total, 0);

  // Phase 3 introduces chain, stone, and 1 conveyor
  snap = p2Res.snapshot;
  const p3Cfg = getEndlessPhaseConfig(3);
  const p3Res = applyEndlessObstacleWave({
    snapshot: snap,
    phaseConfig: p3Cfg,
    forcedTypes: p3Cfg.newlyIntroducedObstacles,
    rng,
  });
  const p3Counts = countEndlessObstacles(p3Res.snapshot);
  assert.ok(p3Counts.chain >= 1);
  assert.ok(p3Counts.stone >= 1);
  assert.equal(p3Counts.ivy, 0);
  assert.equal(p3Res.conveyorsChanged, true);
  assert.equal(p3Res.snapshot.conveyors.length, 1);

  // Phase 4 introduces ivy
  snap = p3Res.snapshot;
  const p4Cfg = getEndlessPhaseConfig(4);
  const p4Res = applyEndlessObstacleWave({
    snapshot: snap,
    phaseConfig: p4Cfg,
    forcedTypes: p4Cfg.newlyIntroducedObstacles,
    rng,
  });
  assert.ok(countEndlessObstacles(p4Res.snapshot).ivy >= 1);

  // Many waves in Phase 8 must never exceed hard fairness caps
  snap = p4Res.snapshot;
  const p8Cfg = getEndlessPhaseConfig(8);
  for (let i = 0; i < 25; i++) {
    const res = applyEndlessObstacleWave({
      snapshot: snap,
      phaseConfig: p8Cfg,
      rng,
    });
    snap = res.snapshot;
    const c = countEndlessObstacles(snap);
    assert.ok(c.total <= ENDLESS_HARD_MAX_OBSTACLES, `total ${c.total} exceeded hard cap`);
    assert.ok(c.stone <= ENDLESS_HARD_MAX_STONES, `stones ${c.stone} exceeded hard cap`);
    assert.ok(c.ivy <= ENDLESS_HARD_MAX_IVY, `ivy ${c.ivy} exceeded hard cap`);
    assert.ok(c.crate <= p8Cfg.caps.crate);
    assert.ok(c.frost <= p8Cfg.caps.frost);
    assert.ok(c.chain <= p8Cfg.caps.chain);
    assert.ok(snap.conveyors.length <= 2);

    // No stone in top row, corners, or orthogonally adjacent to another stone
    const liveStones = snap.stones.filter((s) => !s.cleared);
    for (let a = 0; a < liveStones.length; a++) {
      const s = liveStones[a];
      assert.ok(s.row > 0, 'stone must not spawn in top row');
      const isCorner = (s.row === 0 || s.row === 6) && (s.col === 0 || s.col === 6);
      assert.equal(isCorner, false, 'stone must not spawn in corner');
      for (let b = a + 1; b < liveStones.length; b++) {
        const dist = Math.abs(s.row - liveStones[b].row) + Math.abs(s.col - liveStones[b].col);
        assert.ok(dist > 1, 'stones must not be orthogonally adjacent');
      }
    }
  }

  // Board remains solvable or cleanly recoverable by shuffleGrid
  const blocked = new Set(snap.stones.filter((s) => !s.cleared).map((s) => `${s.row},${s.col}`));
  const playable =
    findValidMove(snap.grid, blocked) ??
    findValidMove(shuffleGrid(snap.grid, p8Cfg.numColors, rng, blocked), blocked);
  assert.ok(playable !== null);
});

test('applyEndlessObstacleWave skips specials/holes/collectibles and rolls back soft-locking chain/stone', () => {
  // Build a tiny 3x3 board with exactly ONE valid move: swap (1,0) <-> (1,1) to align 3 rubies in col 1
  const grid: (Tile | null)[][] = [
    [makeTile(1, 'sapphire'), makeTile(2, 'ruby'), makeTile(3, 'emerald')],
    [makeTile(4, 'ruby'), makeTile(5, 'amber'), makeTile(6, 'amethyst')],
    [makeTile(7, 'emerald'), makeTile(8, 'ruby'), makeTile(9, 'sapphire')],
  ];
  assert.ok(findValidMove(grid) !== null);

  const snapshot: EndlessBoardSnapshot = {
    grid,
    crates: [],
    stones: [],
    frostGrid: [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ],
    ivyGrid: [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ],
    conveyors: [],
  };

  // Mark corner tile as special and top-right as collectible to verify protection
  grid[0][0] = makeTile(1, 'sapphire', 'bomb');
  grid[0][2] = { id: 3, color: 'emerald', special: 'none', isCollectible: true };
  grid[2][2] = null; // hole

  const cfg = {
    ...getEndlessPhaseConfig(3),
    waveSpawnCount: 1,
  };

  const chainRes = applyEndlessObstacleWave({
    snapshot,
    phaseConfig: cfg,
    forcedTypes: ['chain'],
    rng: makeRng(99),
  });
  // Whatever happened, the board MUST still have a valid move and specials/collectibles/holes untouched
  assert.ok(findValidMove(chainRes.snapshot.grid) !== null);
  assert.equal(chainRes.snapshot.grid[0][0]?.special, 'bomb');
  assert.equal(chainRes.snapshot.grid[0][2]?.isCollectible, true);
  assert.equal(chainRes.snapshot.grid[2][2], null);

  const stoneRes = applyEndlessObstacleWave({
    snapshot,
    phaseConfig: cfg,
    forcedTypes: ['stone'],
    rng: makeRng(77),
  });
  const blocked = new Set(stoneRes.snapshot.stones.filter((s) => !s.cleared).map((s) => `${s.row},${s.col}`));
  assert.ok(findValidMove(stoneRes.snapshot.grid, blocked) !== null);
});

test('generateEndlessChallenge matches available obstacles and rotates away from excludeKind', () => {
  resetEndlessChallengeIdSeq(1);
  const rng = makeRng(2025);
  const p1 = getEndlessPhaseConfig(1);
  const emptyCounts = countEndlessObstacles(makeCleanEndlessSnapshot());

  for (let i = 0; i < 40; i++) {
    const ch = generateEndlessChallenge({ phaseConfig: p1, obstacles: emptyCounts, rng });
    assert.notEqual(ch.kind, 'clear_obstacles');
    assert.notEqual(ch.kind, 'clear_obstacle_mix');
    assert.notEqual(ch.kind, 'special_combo');
    assert.ok(ch.target > 0 && ch.bonusPoints > 0);
  }

  // With Phase 4 obstacle variety, mix and obstacle challenges become eligible and excludeKind works
  const p4 = getEndlessPhaseConfig(4);
  const richCounts = { frost: 2, crate: 1, chain: 1, stone: 1, ivy: 1, total: 6, distinctTypes: 5 };
  const seen = new Set<string>();
  for (let i = 0; i < 80; i++) {
    const ch = generateEndlessChallenge({
      phaseConfig: p4,
      obstacles: richCounts,
      excludeKind: 'clear_tiles',
      rng,
    });
    assert.notEqual(ch.kind, 'clear_tiles');
    seen.add(ch.kind);
  }
  assert.ok(seen.has('clear_obstacles'));
  assert.ok(seen.has('clear_obstacle_mix'));
});

test('advanceEndlessChallenge tracks all 7 challenge kinds accurately and rewards only once', () => {
  const base = {
    id: 1,
    progress: 0,
    bonusPoints: 500,
    phaseAtStart: 3,
    obstacleTypesHit: [] as ('frost' | 'crate' | 'chain' | 'stone' | 'ivy')[],
    completed: false,
  };

  // clear_tiles
  const t1 = advanceEndlessChallenge({ ...base, kind: 'clear_tiles', target: 10 }, { tilesCleared: 12 });
  assert.equal(t1.justCompleted, true);
  assert.equal(t1.rewardBonus, 500);
  assert.equal(t1.next?.progress, 10);
  // Repeating after completion grants zero extra bonus
  const t2 = advanceEndlessChallenge(t1.next, { tilesCleared: 5 });
  assert.equal(t2.justCompleted, false);
  assert.equal(t2.rewardBonus, 0);

  // create_specials
  const sp = advanceEndlessChallenge({ ...base, kind: 'create_specials', target: 2 }, { specialsCreated: 1 });
  assert.equal(sp.next?.progress, 1);
  assert.equal(sp.justCompleted, false);

  // trigger_combo (falls back to maxComboDepth >= 2)
  const cb = advanceEndlessChallenge({ ...base, kind: 'trigger_combo', target: 2 }, { maxComboDepth: 3 });
  assert.equal(cb.next?.progress, 1);

  // special_combo
  const sc = advanceEndlessChallenge({ ...base, kind: 'special_combo', target: 1 }, { specialCombos: 1 });
  assert.equal(sc.justCompleted, true);
  assert.equal(sc.rewardBonus, 500);

  // score_burst
  const sb = advanceEndlessChallenge({ ...base, kind: 'score_burst', target: 1000 }, { scoreEarned: 600 });
  assert.equal(sb.next?.progress, 600);

  // clear_obstacles sums all obstacle types
  const ob = advanceEndlessChallenge(
    { ...base, kind: 'clear_obstacles', target: 4 },
    { frostCleared: 1, cratesOpened: 1, chainsBroken: 1, ivyCleared: 1 }
  );
  assert.equal(ob.justCompleted, true);

  // clear_obstacle_mix counts distinct types only
  const mixStart = { ...base, kind: 'clear_obstacle_mix' as const, target: 2 };
  const mix1 = advanceEndlessChallenge(mixStart, { frostCleared: 3 });
  assert.equal(mix1.next?.progress, 1);
  assert.deepEqual(mix1.next?.obstacleTypesHit, ['frost']);
  const mix2 = advanceEndlessChallenge(mix1.next, { frostCleared: 2 });
  assert.equal(mix2.next?.progress, 1); // same type does NOT advance
  const mix3 = advanceEndlessChallenge(mix2.next, { chainsBroken: 1 });
  assert.equal(mix3.justCompleted, true);
  assert.equal(mix3.rewardBonus, 500);
  assert.deepEqual(mix3.next?.obstacleTypesHit, ['frost', 'chain']);
  // Input wasn't mutated
  assert.deepEqual(mixStart.obstacleTypesHit, []);
});

test('calculateEndlessBonusPoints scales by phase without altering Normal/Time Attack scoring', () => {
  const p1 = getEndlessPhaseConfig(1);
  const p5 = getEndlessPhaseConfig(5);
  assert.equal(calculateEndlessBonusPoints({ phaseConfig: p1 }), 0);

  const b1 = calculateEndlessBonusPoints({
    phaseConfig: p1,
    specialsCreated: 1,
    specialCombos: 1,
    frostCleared: 1,
  });
  const b5 = calculateEndlessBonusPoints({
    phaseConfig: p5,
    specialsCreated: 1,
    specialCombos: 1,
    frostCleared: 1,
  });
  assert.equal(b1, 390); // 90 + 180 + 120
  assert.equal(b5, Math.round(390 * p5.scoreBonusMultiplier));
  assert.ok(b5 > b1);

  // Normal match score calculation remains completely deterministic & untouched (3 * 65 = 195)
  assert.equal(calculateMatchScore(3, 1, 0), 195);
});

test('endlessStats persistence, legacy save migration, and cosmetic badges stay safe & backward-compatible', () => {
  assert.equal(createDefaultProgress().version, 8);

  // Legacy save missing endlessStats migrates cleanly without touching normal/timeAttack/furniture
  const legacyV8 = {
    version: 8,
    endlessBestScore: 18000,
    endlessRunCount: 4,
    endlessBestCombo: 6,
    discoveredFurnitureIds: ['sofa_1', 'lamp_1'],
    blueprintTokens: 9,
    normal: {
      currentLevel: 5,
      maxUnlockedLevel: 5,
      completedLevels: [1, 2, 3, 4],
      bestScores: { 1: 3000 },
      levelStars: { 1: 3 },
      claimedMilestones: [],
      unlockedAchievements: [],
    },
  };
  const migrated = migrateProgress(legacyV8);
  assert.equal(migrated.endlessBestScore, 18000);
  assert.equal(migrated.endlessBestCombo, 6);
  assert.deepEqual(migrated.discoveredFurnitureIds, ['sofa_1', 'lamp_1']);
  assert.equal(migrated.blueprintTokens, 9);
  assert.equal(migrated.normal.currentLevel, 5);
  assert.deepEqual(migrated.endlessStats, {
    highestPhase: 1,
    totalObstaclesCleared: 0,
    totalChallengesCompleted: 0,
    totalSpecialsCreated: 0,
    totalSpecialCombos: 0,
    longestRunMoves: 0,
  });

  // Corrupt values sanitize safely
  const sanitized = sanitizeEndlessStats({
    highestPhase: -5,
    totalObstaclesCleared: 'oops',
    totalChallengesCompleted: 3.6,
    totalSpecialsCreated: Number.NaN,
    totalSpecialCombos: -2,
    longestRunMoves: 25,
  });
  assert.deepEqual(sanitized, {
    highestPhase: 1,
    totalObstaclesCleared: 0,
    totalChallengesCompleted: 4,
    totalSpecialsCreated: 0,
    totalSpecialCombos: 0,
    longestRunMoves: 25,
  });

  // updateEndlessStats returns same ref on no-op and monotonically raises records
  const base = createDefaultProgress();
  assert.equal(updateEndlessStats(base, {}), base);
  const updated = updateEndlessStats(base, {
    phase: 4,
    obstaclesClearedDelta: 7,
    challengesCompletedDelta: 2,
    specialsCreatedDelta: 3,
    specialCombosDelta: 1,
    runMoves: 30,
  });
  assert.equal(updated.endlessStats.highestPhase, 4);
  assert.equal(updated.endlessStats.totalObstaclesCleared, 7);
  assert.equal(updated.endlessStats.totalChallengesCompleted, 2);
  assert.equal(updated.endlessStats.totalSpecialsCreated, 3);
  assert.equal(updated.endlessStats.totalSpecialCombos, 1);
  assert.equal(updated.endlessStats.longestRunMoves, 30);

  // Lower phase/runMoves never regress highestPhase or longestRunMoves
  const updated2 = updateEndlessStats(updated, { phase: 2, runMoves: 10, obstaclesClearedDelta: 3 });
  assert.equal(updated2.endlessStats.highestPhase, 4);
  assert.equal(updated2.endlessStats.longestRunMoves, 30);
  assert.equal(updated2.endlessStats.totalObstaclesCleared, 10);

  // Cosmetic badges evaluate strictly without modifying tokens or furniture
  assert.equal(ENDLESS_BADGES.length, 6);
  const earnedIds = getEarnedEndlessBadges(migrated).map((b) => b.id);
  assert.ok(earnedIds.includes('endless_phase_3')); // via legacy best score 18000
  assert.ok(earnedIds.includes('endless_combo_6')); // via legacy best combo 6
  assert.equal(earnedIds.includes('endless_phase_5'), false);
});
