import assert from 'node:assert/strict';
import test from 'node:test';
import { LEVELS } from './catalog';
import {
  canClaimLoginToday,
  claimDailyLoginReward,
  createDefaultLoginCalendar,
  getActiveCalendarDay,
  LOGIN_CALENDAR_REWARDS,
} from './loginCalendar';
import {
  applyIvyDamage,
  areObjectivesComplete,
  checkLevelOutcome,
  countIvyCells,
  createEmptyObjectiveProgress,
  createInitialIvy,
  spreadIvy,
} from './matchEngine';
import {
  createDefaultProgress,
  migrateProgress,
  recordModeLevelWin,
  updateRoomSurface,
} from './storage';
import {
  BONUS_LEVELS,
  WEEKLY_GRAND_REWARD_TOKENS,
  getDailyChallengeDef,
  getWeeklyChallengeStages,
} from './challenges';
import { ACHIEVEMENTS, STAR_MILESTONES } from './progression';
import { FLOOR_FINISHES, resolveRoomSurfaces, WALL_FINISHES } from './surfaces';
import { Tile } from './types';

function makeTile(row: number, col: number, isCollectible = false): Tile {
  return {
    id: row * 100 + col + 1,
    color: 'emerald',
    special: 'none',
    isCollectible,
  };
}

test('resolveRoomSurfaces defaults to original room colors and applies valid overrides', () => {
  const room = {
    wallColorA: '#AAA111',
    wallColorB: '#BBB222',
    floorColorA: '#CCC333',
    floorColorB: '#DDD444',
    archType: 'living' as const,
  };

  const original = resolveRoomSurfaces(room);
  assert.equal(original.wallColorA, '#AAA111');
  assert.equal(original.wallColorB, '#BBB222');
  assert.equal(original.floorColorA, '#CCC333');
  assert.equal(original.floorColorB, '#DDD444');
  assert.equal(original.floorLineColor, 'rgba(72,48,28,0.14)');

  const salonOriginal = resolveRoomSurfaces({ ...room, archType: 'salon' });
  assert.equal(salonOriginal.floorLineColor, 'rgba(255,252,245,0.42)');

  const custom = resolveRoomSurfaces(room, { wallStyle: 2, floorStyle: 2 });
  assert.equal(custom.wallColorA, WALL_FINISHES[2].wallColorA);
  assert.equal(custom.wallColorB, WALL_FINISHES[2].wallColorB);
  assert.equal(custom.floorColorA, FLOOR_FINISHES[2].floorColorA);
  assert.equal(custom.floorColorB, FLOOR_FINISHES[2].floorColorB);
  assert.equal(custom.floorLineColor, FLOOR_FINISHES[2].lineColor);

  const clamped = updateRoomSurface(createDefaultProgress(), 'h1_living', {
    wallStyle: 99,
    floorStyle: -5,
  });
  assert.deepEqual(clamped.roomSurfaces.h1_living, {
    wallStyle: WALL_FINISHES.length - 1,
    floorStyle: 0,
  });
});

test('loginCalendar enforces Day 1-7 progression, same-day guard, missed-day reset, and Day 7 wrap', () => {
  let progress = createDefaultProgress();
  progress.discoveredFurnitureIds = ['h1_liv_rug'];
  progress.normal.currentLevel = 5;

  // Day 1 claim
  assert.equal(canClaimLoginToday(progress.loginCalendar, '2026-12-01'), true);
  assert.equal(getActiveCalendarDay(progress.loginCalendar, '2026-12-01', '2026-11-30'), 1);

  const r1 = claimDailyLoginReward(progress, '2026-12-01', '2026-11-30');
  assert.equal(r1.claimed, true);
  assert.equal(r1.dayNumber, 1);
  assert.equal(r1.progress.blueprintTokens, LOGIN_CALENDAR_REWARDS[0].tokens);
  assert.equal(r1.progress.loginCalendar.streakDay, 1);
  assert.equal(r1.progress.loginCalendar.totalDaysClaimed, 1);
  // Mode & furniture isolation untouched
  assert.deepEqual(r1.progress.discoveredFurnitureIds, ['h1_liv_rug']);
  assert.equal(r1.progress.normal.currentLevel, 5);
  assert.equal(r1.progress.timeAttack.currentLevel, 1);

  // Duplicate claim on same day is blocked
  const dup = claimDailyLoginReward(r1.progress, '2026-12-01', '2026-11-30');
  assert.equal(dup.claimed, false);
  assert.equal(dup.progress.blueprintTokens, r1.progress.blueprintTokens);
  assert.equal(dup.progress.loginCalendar.totalDaysClaimed, 1);

  // Advance Days 2 through 7 consecutively
  progress = r1.progress;
  for (let d = 2; d <= 7; d++) {
    const today = `2026-12-0${d}`;
    const yesterday = `2026-12-0${d - 1}`;
    const prevTokens = progress.blueprintTokens;
    const expected = LOGIN_CALENDAR_REWARDS[d - 1];
    const prevBoosterCount = expected.booster ? progress.boosters[expected.booster] : 0;

    const res = claimDailyLoginReward(progress, today, yesterday);
    assert.equal(res.claimed, true);
    assert.equal(res.dayNumber, d);
    assert.equal(res.progress.blueprintTokens, prevTokens + expected.tokens);
    if (expected.booster) {
      assert.equal(
        res.progress.boosters[expected.booster],
        prevBoosterCount + (expected.boosterCount ?? 1)
      );
    }
    progress = res.progress;
  }
  assert.equal(progress.loginCalendar.streakDay, 7);
  assert.equal(progress.loginCalendar.totalDaysClaimed, 7);

  // Consecutive day after Day 7 wraps smoothly to Day 1
  const wrap = claimDailyLoginReward(progress, '2026-12-08', '2026-12-07');
  assert.equal(wrap.claimed, true);
  assert.equal(wrap.dayNumber, 1);
  assert.equal(wrap.progress.loginCalendar.streakDay, 1);
  assert.equal(wrap.progress.loginCalendar.totalDaysClaimed, 8);

  // Missed a day resets streak back to Day 1
  const midStreak = claimDailyLoginReward(
    {
      ...createDefaultProgress(),
      loginCalendar: { lastClaimDate: '2026-12-01', streakDay: 4, totalDaysClaimed: 4 },
    },
    '2026-12-05',
    '2026-12-04'
  );
  assert.equal(midStreak.claimed, true);
  assert.equal(midStreak.dayNumber, 1);
  assert.equal(midStreak.progress.loginCalendar.streakDay, 1);
  assert.equal(midStreak.progress.loginCalendar.totalDaysClaimed, 5);
});

test('Ivy obstacle initializes without holes, clears on damage, spreads safely within 45% cap', () => {
  const ivyGrid = createInitialIvy({
    rows: 4,
    cols: 4,
    holes: [{ row: 0, col: 0 }],
    ivy: [
      { row: 0, col: 0 }, // hole: must be ignored
      { row: 1, col: 1 },
      { row: 1, col: 2 },
    ],
  });
  assert.equal(ivyGrid[0][0], 0);
  assert.equal(countIvyCells(ivyGrid), 2);

  // Damage clears only matching ivy cell
  const damaged = applyIvyDamage(ivyGrid, new Set(['1,1', '3,3']));
  assert.equal(damaged.clearedCoords.length, 1);
  assert.deepEqual(damaged.clearedCoords[0], { row: 1, col: 1 });
  assert.equal(countIvyCells(damaged.nextIvy), 1);

  // Spreading chooses 1 orthogonally adjacent open cell, skips holes/blocked/crates/collectibles
  const blocked = new Set(['0,0', '0,2', '2,2']); // block top and bottom of (1,2)
  const crates = [
    { id: 'c1', furnitureId: 'h1_liv_rug', row: 1, col: 3, hp: 1, maxHp: 1, opened: false },
  ];
  const grid: (Tile | null)[][] = Array.from({ length: 4 }, (_, r) =>
    Array.from({ length: 4 }, (_, c) => makeTile(r, c, false))
  );
  const spread = spreadIvy(damaged.nextIvy, blocked, crates, grid, () => 0);
  assert.deepEqual(spread.spreadCoord, { row: 1, col: 1 });
  assert.equal(countIvyCells(spread.nextIvy), 2);

  // If the only remaining open neighbor holds a collectible, spread returns null
  grid[1][1] = makeTile(1, 1, true);
  const blockedByCollectible = spreadIvy(damaged.nextIvy, blocked, crates, grid, () => 0);
  assert.equal(blockedByCollectible.spreadCoord, null);

  // 45% cap: on a 4x4 grid (16 playable cells), floor(16 * 0.45) = 7 max ivy
  const fullBoard = Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => 0));
  let placed = 0;
  for (let r = 0; r < 4 && placed < 7; r++) {
    for (let c = 0; c < 4 && placed < 7; c++) {
      fullBoard[r][c] = 1;
      placed++;
    }
  }
  const capped = spreadIvy(fullBoard, new Set(), [], grid, () => 0);
  assert.equal(capped.spreadCoord, null);
  assert.equal(countIvyCells(capped.nextIvy), 7);
});

test('Ivy objective requires ivyRemaining === 0 even after reaching 1-star score', () => {
  const objectives = [{ kind: 'ivy' as const, target: 3 }];
  const objProgress = { ...createEmptyObjectiveProgress(), ivyCleared: 3 };
  const thresholds: [number, number, number] = [100, 200, 300];

  // Even if ivyCleared == 3, if ivy regrew (ivyRemaining == 1), objective is NOT complete
  assert.equal(areObjectivesComplete(objectives, objProgress, thresholds, 250, 1), false);
  assert.equal(checkLevelOutcome(0, [], thresholds, 250, { objectives, progress: objProgress, ivyRemaining: 1 }), 'lost');
  assert.equal(checkLevelOutcome(5, [], thresholds, 500, { objectives, progress: objProgress, ivyRemaining: 1 }), 'playing');

  // Once ivyRemaining === 0 and 1★ score met, player wins
  assert.equal(areObjectivesComplete(objectives, objProgress, thresholds, 150, 0), true);
  assert.equal(checkLevelOutcome(0, [], thresholds, 150, { objectives, progress: objProgress, ivyRemaining: 0 }), 'won');
});

test('Level 18 introduces Ivy obstacle with matching objective', () => {
  const level18 = LEVELS.find((l) => l.id === 18);
  assert.ok(level18, 'Level 18 must exist');
  assert.equal(level18.introMechanic, 'ivy');
  assert.equal(level18.archetype, 'ivy_control');
  assert.ok(level18.ivy && level18.ivy.length >= 3, 'Level 18 should have at least 3 ivy cells');
  assert.ok(
    level18.objectives?.some((o) => o.kind === 'ivy' && o.target === level18.ivy?.length),
    'Level 18 should have ivy objective matching initial count'
  );
});

test('storage migrates v5 save cleanly to v6 with default surfaces, login calendar, and ivyCleared', () => {
  const v5Save = {
    version: 5,
    language: 'tr',
    preferredMode: 'normal',
    currentHouseIndex: 1,
    currentRoomId: 'h2_studio',
    normal: {
      currentLevel: 12,
      maxUnlockedLevel: 12,
      completedLevels: [1, 2, 3],
      bestScores: { 1: 1200 },
      stars: { 1: 3 },
    },
    timeAttack: {
      currentLevel: 2,
      maxUnlockedLevel: 2,
      completedLevels: [1],
      bestScores: { 1: 900 },
      stars: { 1: 2 },
    },
    blueprintTokens: 7,
    lifetimeStats: {
      matchesMade: 44,
      bombsTriggered: 3,
      rainbowsTriggered: 1,
      frostCleared: 10,
      deliveriesCompleted: 2,
      stonesCleared: 5,
      chainsBroken: 6,
      cratesOpened: 4,
    },
  };

  const migrated = migrateProgress(v5Save);
  assert.equal(migrated.version, 8);
  assert.deepEqual(migrated.roomSurfaces, {});
  assert.deepEqual(migrated.loginCalendar, createDefaultLoginCalendar());
  assert.equal(migrated.lifetimeStats.ivyCleared, 0);
  assert.equal(migrated.lifetimeStats.specialCombos, 0);
  assert.equal(migrated.lifetimeStats.matchesMade, 44);
  assert.equal(migrated.blueprintTokens, 7);
  assert.equal(migrated.normal.currentLevel, 12);
  assert.equal(migrated.timeAttack.currentLevel, 2);
});

test('rebalanced economy totals stay disciplined and progression records never duplicate levels', () => {
  const loginTotal = LOGIN_CALENDAR_REWARDS.reduce((s, r) => s + r.tokens, 0);
  const dailyFirst = getDailyChallengeDef('2026-12-21').rewardTokens;
  const weeklyStagesTotal = getWeeklyChallengeStages('2026-W52').reduce((s, st) => s + st.rewardTokens, 0);
  const bonusTotal = BONUS_LEVELS.reduce((s, b) => s + b.rewardTokens, 0);
  const milestoneTotal = STAR_MILESTONES.reduce((s, m) => s + m.rewardTokens, 0);
  const achievementTotal = ACHIEVEMENTS.reduce((s, a) => s + a.rewardTokens, 0);

  assert.equal(loginTotal, 7);
  assert.equal(dailyFirst, 1);
  assert.equal(weeklyStagesTotal, 6);
  assert.equal(WEEKLY_GRAND_REWARD_TOKENS, 3);
  assert.equal(bonusTotal, 17);
  assert.equal(milestoneTotal, 45);
  assert.equal(achievementTotal, 12);

  // Level completion advances maxUnlockedLevel & currentLevel, deduplicates completedLevels, persists cleanly
  let prog = createDefaultProgress();
  prog = recordModeLevelWin(prog, 'normal', {
    levelId: 1,
    finalLevelScore: 2200,
    bonusPoints: 600,
    earnedStars: 2,
    discoveredFurnitureIds: ['h1_liv_rug'],
  });
  assert.equal(prog.normal.maxUnlockedLevel, 2);
  assert.equal(prog.normal.currentLevel, 2);
  assert.deepEqual(prog.normal.completedLevels, [1]);
  assert.equal(prog.normal.stars[1], 2);

  // Re-winning level 1 with lower score/stars must not duplicate completion or regress stars/unlock
  const beforeReplayBoosters = prog.boosters.hammer;
  prog = recordModeLevelWin(prog, 'normal', {
    levelId: 1,
    finalLevelScore: 1500,
    bonusPoints: 100,
    earnedStars: 1,
    discoveredFurnitureIds: ['h1_liv_rug'],
  });
  assert.equal(prog.normal.maxUnlockedLevel, 2);
  assert.deepEqual(prog.normal.completedLevels, [1]);
  assert.equal(prog.normal.stars[1], 2);
  assert.equal(prog.normal.bestScores[1], 2200);
  assert.deepEqual(prog.discoveredFurnitureIds, ['h1_liv_rug']);
  assert.equal(prog.boosters.hammer, beforeReplayBoosters);

  const roundtripped = migrateProgress(JSON.parse(JSON.stringify(prog)));
  assert.equal(roundtripped.normal.maxUnlockedLevel, 2);
  assert.deepEqual(roundtripped.normal.completedLevels, [1]);
  assert.equal(roundtripped.normal.stars[1], 2);
});
