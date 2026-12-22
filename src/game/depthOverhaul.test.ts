import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BOSS_SIGNATURES,
  applyBossPulse,
  getBossSignature,
  getMovesUntilNextBossPulse,
  resolveEffectivePulseKind,
} from './bossMechanics';
import { LEVELS } from './catalog';
import { getDailyChallengeDef } from './challenges';
import {
  applyFrostDamage,
  applyIvyDamage,
  buildBlockedSet,
  buildHoleSet,
  createInitialGrid,
  createInitialIvy,
  createInitialStones,
} from './matchEngine';
import { ACHIEVEMENTS, evaluateNewlyUnlockedAchievements } from './progression';
import { createDefaultProgress, migrateProgress, recordLifetimeDelta, unlockAchievements } from './storage';
import {
  FLOOR_FINISHES,
  WALL_FINISHES,
  isFloorFinishUnlocked,
  isWallFinishUnlocked,
} from './surfaces';

test('Boss & Mini-Boss signatures cover all 8 milestone stages with distinct shapes and objectives', () => {
  const milestoneIds = [12, 25, 37, 50, 62, 75, 87, 100];
  const shapes = new Set<string>();
  const objSignatures = new Set<string>();

  for (const id of milestoneIds) {
    const lvl = LEVELS.find((l) => l.id === id);
    assert.ok(lvl, `Level ${id} must exist`);
    assert.ok(lvl.isBoss || lvl.isMiniBoss, `Level ${id} must be flagged boss or mini-boss`);
    const sig = getBossSignature(lvl);
    assert.ok(sig, `Level ${id} must define a BossSignatureDef`);
    assert.ok(BOSS_SIGNATURES[id], `BOSS_SIGNATURES[${id}] must exist`);
    shapes.add(lvl.shape);
    const objSig = (lvl.objectives ?? [])
      .map((o) => `${o.kind}:${o.color ?? ''}`)
      .sort()
      .join('|');
    objSignatures.add(objSig);
  }

  assert.equal(shapes.size, 8, 'All 8 Boss/Mini-Boss levels must use distinct board shapes');
  assert.equal(objSignatures.size, 8, 'All 8 Boss/Mini-Boss levels must use distinct objective mixes');

  assert.equal(getMovesUntilNextBossPulse(BOSS_SIGNATURES[25], 0), 4);
  assert.equal(getMovesUntilNextBossPulse(BOSS_SIGNATURES[25], 3), 1);
  assert.equal(getMovesUntilNextBossPulse(BOSS_SIGNATURES[25], 4), 0);

  assert.equal(resolveEffectivePulseKind('frost_ivy', 0), 'frost');
  assert.equal(resolveEffectivePulseKind('frost_ivy', 1), 'ivy');
  assert.equal(resolveEffectivePulseKind('rotating', 0), 'frost');
  assert.equal(resolveEffectivePulseKind('rotating', 1), 'ivy');
  assert.equal(resolveEffectivePulseKind('rotating', 2), 'double_chain');
});

test('applyBossPulse respects fairness caps and never overwrites holes, stones, crates, collectibles, or specials', () => {
  const lvl = LEVELS[99]; // Level 100
  const sig = BOSS_SIGNATURES[100];
  const grid = createInitialGrid(lvl, () => 0.42);
  const blocked = buildBlockedSet(buildHoleSet(lvl), createInitialStones(lvl));
  const frost = Array.from({ length: lvl.rows }, () => Array(lvl.cols).fill(0));
  const ivy = Array.from({ length: lvl.rows }, () => Array(lvl.cols).fill(0));

  // Mark one open cell as a collectible and another as a special tile
  let collectibleKey = '';
  let specialKey = '';
  for (let r = 0; r < lvl.rows; r++) {
    for (let c = 0; c < lvl.cols; c++) {
      if (blocked.has(`${r},${c}`) || !grid[r][c]) continue;
      if (!collectibleKey) {
        grid[r][c] = { ...grid[r][c]!, isCollectible: true };
        collectibleKey = `${r},${c}`;
      } else if (!specialKey) {
        grid[r][c] = { ...grid[r][c]!, special: 'bomb' };
        specialKey = `${r},${c}`;
        break;
      }
    }
    if (specialKey) break;
  }

  for (let pulse = 0; pulse < 3; pulse++) {
    const res = applyBossPulse(sig, pulse, grid, frost, ivy, blocked, [], () => 0);
    if (res.coord) {
      const k = `${res.coord.row},${res.coord.col}`;
      assert.ok(!blocked.has(k), 'Must never pulse onto hole or stone');
      assert.notEqual(k, collectibleKey, 'Must never pulse onto collectible');
      assert.notEqual(k, specialKey, 'Must never pulse onto special tile');
    }
  }

  // Cap check: when frost covers >= 35% of playable cells, frost pulse must safely skip
  let filled = 0;
  for (let r = 0; r < lvl.rows; r++) {
    for (let c = 0; c < lvl.cols; c++) {
      if (!blocked.has(`${r},${c}`) && filled < 40) {
        frost[r][c] = 1;
        filled++;
      }
    }
  }
  const capped = applyBossPulse(BOSS_SIGNATURES[25], 0, grid, frost, ivy, blocked, [], () => 0);
  assert.equal(capped.appliedKind, null);
  assert.equal(capped.coord, null);
});

test('2-HP flowering ivy and bonusDamageKeys special-blast piercing work on both frost and ivy', () => {
  const lvl = LEVELS.find((l) => (l.ivySpecs ?? []).some((s) => s.hp === 2));
  assert.ok(lvl, 'Campaign must include 2-HP rose-briar ivy levels');
  const ivyGrid = createInitialIvy(lvl);
  const spec2 = (lvl.ivySpecs ?? []).find((s) => s.hp === 2)!;
  assert.equal(ivyGrid[spec2.row][spec2.col], 2);

  const key = `${spec2.row},${spec2.col}`;
  // Normal match deals 1 damage (2 -> 1)
  const trim1 = applyIvyDamage(ivyGrid, new Set([key]));
  assert.equal(trim1.nextIvy[spec2.row][spec2.col], 1);
  assert.equal(trim1.damagedCoords.length, 1);
  assert.equal(trim1.clearedCoords.length, 0);

  // Direct special blast (bonusDamageKeys) pierces 2 HP immediately (2 -> 0)
  const pierceIvy = applyIvyDamage(ivyGrid, new Set([key]), new Set([key]));
  assert.equal(pierceIvy.nextIvy[spec2.row][spec2.col], 0);
  assert.equal(pierceIvy.clearedCoords.length, 1);

  // Frost direct special blast also pierces 2 HP immediately (2 -> 0)
  const frostGrid = [
    [2, 1],
    [0, 0],
  ];
  const normalFrost = applyFrostDamage(frostGrid, new Set(['0,0']));
  assert.equal(normalFrost.nextFrost[0][0], 1);
  const pierceFrost = applyFrostDamage(frostGrid, new Set(['0,0']), new Set(['0,0']));
  assert.equal(pierceFrost.nextFrost[0][0], 0);
  assert.equal(pierceFrost.clearedCoords.length, 1);
});

test('Campaign variety overhaul activates all 9 objective kinds, chain_break archetype, and enriched conveyors', () => {
  const objKinds = new Set<string>();
  let chainBreakCount = 0;
  let pureScoreConveyors = 0;

  for (const lvl of LEVELS) {
    if (lvl.archetype === 'chain_break') chainBreakCount++;
    const objs = lvl.objectives ?? [];
    for (const o of objs) objKinds.add(o.kind);
    if (lvl.archetype === 'conveyor_flow' && objs.every((o) => o.kind === 'score' || o.kind === 'crates')) {
      pureScoreConveyors++;
    }
  }

  for (const requiredKind of ['score', 'crates', 'frost', 'ivy', 'stones', 'chains', 'deliver', 'special', 'color']) {
    assert.ok(objKinds.has(requiredKind), `Expected objective kind '${requiredKind}' in campaign`);
  }
  assert.ok(chainBreakCount >= 4, `Expected chain_break archetype levels, found ${chainBreakCount}`);
  assert.equal(pureScoreConveyors, 0, 'Conveyor levels must carry secondary tactical objectives');

  // Daily challenge generator can now surface ivy_control and chain_break without throwing
  const seenDaily = new Set<string>();
  for (let d = 1; d <= 30; d++) {
    const day = String(d).padStart(2, '0');
    const daily = getDailyChallengeDef(`2026-12-${day}`);
    if (daily.level.archetype) seenDaily.add(daily.level.archetype);
    assert.ok(daily.level.rows >= 7 && daily.level.cols >= 7);
  }
  assert.ok(seenDaily.size >= 4, 'Daily challenge pool must rotate diverse archetypes');
});

test('Booster-rewarded achievements preserve token total = 12 and unlock surfaces properly', () => {
  assert.equal(ACHIEVEMENTS.length, 17);
  const tokenTotal = ACHIEVEMENTS.reduce((s, a) => s + a.rewardTokens, 0);
  assert.equal(tokenTotal, 12);

  let prog = createDefaultProgress();
  prog = recordLifetimeDelta(prog, { specialCombos: 10 });
  const evalRes = evaluateNewlyUnlockedAchievements(prog);
  const specialAch = evalRes.newlyUnlocked.find((a) => a.id === 'ach_special_synergy');
  assert.ok(specialAch, 'ach_special_synergy should unlock at 10 special combos');
  assert.equal(evalRes.totalTokens, 0);
  assert.equal(evalRes.boostersEarned.paintbrush, 1);

  const brushesBefore = prog.boosters.paintbrush;
  prog = unlockAchievements(prog, ['ach_special_synergy'], evalRes.totalTokens, evalRes.boostersEarned);
  assert.equal(prog.boosters.paintbrush, brushesBefore + 1);

  // Designer surface finishes unlock at milestones
  assert.equal(WALL_FINISHES.length, 6);
  assert.equal(FLOOR_FINISHES.length, 6);
  const olive = WALL_FINISHES[5];
  const herringbone = FLOOR_FINISHES[5];
  assert.equal(isWallFinishUnlocked(olive, { totalStars: 14, completedHousesCount: 0 }), false);
  assert.equal(isWallFinishUnlocked(olive, { totalStars: 15, completedHousesCount: 0 }), true);
  assert.equal(isFloorFinishUnlocked(herringbone, { totalStars: 30, completedHousesCount: 0 }), false);
  assert.equal(isFloorFinishUnlocked(herringbone, { totalStars: 30, completedHousesCount: 1 }), true);

  // v6 -> v7 save migration preserves all prior fields and defaults specialCombos = 0
  const v6Save = {
    version: 6,
    language: 'tr',
    blueprintTokens: 11,
    roomSurfaces: { h1_living: { wallStyle: 2, floorStyle: 1 } },
    normal: { currentLevel: 20, maxUnlockedLevel: 20, completedLevels: [1], stars: { 1: 3 }, bestScores: { 1: 1200 } },
    lifetimeStats: {
      matchesMade: 80,
      bombsTriggered: 5,
      rainbowsTriggered: 2,
      frostCleared: 14,
      ivyCleared: 7,
      deliveriesCompleted: 3,
      stonesCleared: 8,
      chainsBroken: 9,
      cratesOpened: 6,
    },
  };
  const migrated = migrateProgress(v6Save);
  assert.equal(migrated.version, 8);
  assert.equal(migrated.blueprintTokens, 11);
  assert.equal(migrated.lifetimeStats.ivyCleared, 7);
  assert.equal(migrated.lifetimeStats.specialCombos, 0);
  assert.deepEqual(migrated.roomSurfaces.h1_living, { wallStyle: 2, floorStyle: 1 });
});
