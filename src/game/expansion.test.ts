import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, MAP_CHAPTERS } from './catalog';
import { BOSS_SIGNATURES } from './bossMechanics';
import { MECHANIC_GUIDE, getFirstEncounterMechanic } from './mechanics';
import {
  applyFrostDamage,
  applyGravityAndRefill,
  applyIvyDamage,
  calculateMatchScore,
  cellKey,
  cloneGrid,
  createInitialCrates,
  createInitialFrost,
  createInitialGrid,
  createInitialIvy,
  createInitialStones,
  expandSpecialClears,
  findImpactedCrateIds,
  findImpactedStoneIds,
  findMatches,
  shiftConveyorRows,
} from './matchEngine';
import { createDefaultProgress, markTutorialCompleted, migrateProgress } from './storage';
import { CellCoord, LevelDef, Tile } from './types';

function makeSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function swapTiles(grid: (Tile | null)[][], a: CellCoord, b: CellCoord): (Tile | null)[][] {
  const next = cloneGrid(grid);
  const tmp = next[a.row][a.col];
  next[a.row][a.col] = next[b.row][b.col];
  next[b.row][b.col] = tmp;
  return next;
}

test('campaign has 200 valid levels across 8 MAP_CHAPTERS with zero OOB or collisions', () => {
  assert.equal(LEVELS.length, 200, 'Expected exactly 200 campaign levels');
  assert.equal(MAP_CHAPTERS.length, 8, 'Expected 8 map chapters covering 1–200');
  assert.equal(MAP_CHAPTERS[0].levelRange[0], 1);
  assert.equal(MAP_CHAPTERS[7].levelRange[1], 200);

  for (let i = 0; i < LEVELS.length; i++) {
    const lvl = LEVELS[i];
    assert.equal(lvl.id, i + 1, `Level index ${i} should have id ${i + 1}`);
    assert.ok(lvl.rows >= 6 && lvl.rows <= 8, `Lv ${lvl.id} rows out of range`);
    assert.ok(lvl.cols >= 6 && lvl.cols <= 8, `Lv ${lvl.id} cols out of range`);
    assert.ok(lvl.moves >= 12 && lvl.moves <= 30, `Lv ${lvl.id} moves=${lvl.moves} out of range`);
    assert.ok(
      lvl.starThresholds[0] < lvl.starThresholds[1] && lvl.starThresholds[1] < lvl.starThresholds[2],
      `Lv ${lvl.id} star thresholds must strictly increase`
    );

    const holes = new Set((lvl.holes ?? []).map((h) => cellKey(h.row, h.col)));
    const stones = new Set((lvl.stones ?? []).map((s) => cellKey(s.row, s.col)));
    const crates = new Set(lvl.crates.map((c) => cellKey(c.row, c.col)));

    for (const s of lvl.stones ?? []) {
      const k = cellKey(s.row, s.col);
      assert.ok(s.row >= 0 && s.row < lvl.rows && s.col >= 0 && s.col < lvl.cols);
      assert.ok(!holes.has(k), `Lv ${lvl.id} stone collides with hole at ${k}`);
    }
    for (const cr of lvl.crates) {
      const k = cellKey(cr.row, cr.col);
      assert.ok(cr.row >= 0 && cr.row < lvl.rows && cr.col >= 0 && cr.col < lvl.cols);
      assert.ok(!holes.has(k), `Lv ${lvl.id} crate collides with hole at ${k}`);
      assert.ok(!stones.has(k), `Lv ${lvl.id} crate collides with stone at ${k}`);
    }
    for (const f of lvl.frost ?? []) {
      const k = cellKey(f.row, f.col);
      assert.ok(!holes.has(k) && !stones.has(k) && !crates.has(k), `Lv ${lvl.id} frost collision at ${k}`);
    }
    for (const col of lvl.collectibles ?? []) {
      const k = cellKey(col.row, col.col);
      assert.ok(!holes.has(k) && !stones.has(k) && !crates.has(k), `Lv ${lvl.id} collectible collision at ${k}`);
    }
    for (const dc of lvl.deliveryCols ?? []) {
      assert.ok(!holes.has(cellKey(lvl.rows - 1, dc)), `Lv ${lvl.id} delivery chute blocked at col ${dc}`);
    }
  }
});

test('all 16 boss and mini-boss milestones (12..200) have signatures and distinct board flags', () => {
  const miniBosses = [12, 37, 62, 87, 112, 137, 162, 187];
  const bosses = [25, 50, 75, 100, 125, 150, 175, 200];
  for (const id of miniBosses) {
    assert.equal(LEVELS[id - 1].isMiniBoss, true, `Lv ${id} must be isMiniBoss`);
    assert.ok(BOSS_SIGNATURES[id], `BOSS_SIGNATURES[${id}] missing`);
  }
  for (const id of bosses) {
    assert.equal(LEVELS[id - 1].isBoss, true, `Lv ${id} must be isBoss`);
    assert.equal(LEVELS[id - 1].rows, 8, `Boss Lv ${id} should be 8x8`);
    assert.equal(LEVELS[id - 1].cols, 8, `Boss Lv ${id} should be 8x8`);
    assert.ok(BOSS_SIGNATURES[id], `BOSS_SIGNATURES[${id}] missing`);
  }
});

test('early levels 1–30 have tighter, engaging move budgets (no trivial 19-move floor)', () => {
  assert.equal(LEVELS[0].moves, 12, 'Level 1 should be snappy 12 moves');
  assert.ok(LEVELS[1].moves <= 15, 'Level 2 should be <= 15 moves');
  assert.ok(LEVELS[2].moves <= 16, 'Level 3 should be <= 16 moves');
  const earlyAvg = LEVELS.slice(0, 30).reduce((s, l) => s + l.moves, 0) / 30;
  assert.ok(earlyAvg < 18.5, `Early levels 1–30 average moves should be < 18.5, got ${earlyAvg.toFixed(2)}`);
});

test('all 12 mechanic tutorials map cleanly and persist across v7->v8 save migration', () => {
  assert.equal(MECHANIC_GUIDE.length, 12);
  const expectedIntroLevels = [1, 2, 4, 5, 6, 8, 10, 12, 15, 18, 20, 29];
  const seenIds = new Set<string>();
  for (const lvlId of expectedIntroLevels) {
    const mech = getFirstEncounterMechanic(LEVELS[lvlId - 1]);
    assert.ok(mech, `Expected intro mechanic on Level ${lvlId}`);
    assert.ok(!seenIds.has(mech!), `Duplicate intro mechanic ${mech} on Level ${lvlId}`);
    seenIds.add(mech!);
  }

  const legacyV7 = {
    ...createDefaultProgress(),
    version: 7,
    normal: {
      currentLevel: 100,
      maxUnlockedLevel: 100,
      completedLevels: [1, 2, 25, 50, 75, 100],
      bestScores: { 100: 14500 },
      stars: { 1: 3, 100: 2 },
    },
    blueprintTokens: 17,
  };
  delete (legacyV7 as { completedTutorials?: string[] }).completedTutorials;

  const migrated = migrateProgress(legacyV7);
  assert.equal(migrated.version, 8);
  assert.equal(migrated.normal.maxUnlockedLevel, 101);
  assert.deepEqual(migrated.normal.completedLevels, [1, 2, 25, 50, 75, 100]);
  assert.equal(migrated.blueprintTokens, 17);
  assert.deepEqual(migrated.completedTutorials, []);

  const updated = markTutorialCompleted(migrated, 'stones');
  assert.deepEqual(updated.completedTutorials, ['stones']);
  const deduped = markTutorialCompleted(updated, 'stones');
  assert.deepEqual(deduped.completedTutorials, ['stones']);

  const reloaded = migrateProgress(JSON.parse(JSON.stringify(deduped)));
  assert.deepEqual(reloaded.completedTutorials, ['stones']);

  const lv200Save = {
    ...reloaded,
    normal: {
      currentLevel: 200,
      maxUnlockedLevel: 200,
      completedLevels: [200],
      bestScores: {},
      stars: { 200: 3 },
    },
  };
  const lv200Reloaded = migrateProgress(lv200Save);
  assert.equal(lv200Reloaded.version, 8);
  assert.equal(lv200Reloaded.normal.currentLevel, 200);
  assert.equal(lv200Reloaded.normal.maxUnlockedLevel, 200);
  assert.deepEqual(lv200Reloaded.normal.completedLevels, [200]);
});

function simulateGreedyRun(level: LevelDef, seed: number): { score: number; hitStar1: boolean } {
  const rng = makeSeededRng(seed);
  const blockedBase = new Set((level.holes ?? []).map((h) => cellKey(h.row, h.col)));
  let stones = createInitialStones(level);
  let crates = createInitialCrates(level);
  let frost = createInitialFrost(level);
  let ivy = createInitialIvy(level);
  let grid = createInitialGrid(level, rng);

  const rebuildBlocked = () => {
    const set = new Set(blockedBase);
    for (const st of stones) if (!st.cleared) set.add(cellKey(st.row, st.col));
    for (const cr of crates) if (!cr.opened) set.add(cellKey(cr.row, cr.col));
    return set;
  };

  let score = 0;
  let movesLeft = level.moves;

  while (movesLeft > 0) {
    const bSet = rebuildBlocked();
    let bestSwap: { a: CellCoord; b: CellCoord; weight: number } | null = null;
    for (let r = 0; r < level.rows; r++) {
      for (let c = 0; c < level.cols; c++) {
        const a = { row: r, col: c };
        const t1 = grid[r][c];
        if (!t1 || (t1.chainHp ?? 0) > 0 || bSet.has(cellKey(r, c))) continue;
        for (const [dr, dc] of [[0, 1], [1, 0]]) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= level.rows || nc >= level.cols) continue;
          const t2 = grid[nr][nc];
          if (!t2 || (t2.chainHp ?? 0) > 0 || bSet.has(cellKey(nr, nc))) continue;
          const testGrid = swapTiles(grid, a, { row: nr, col: nc });
          const groups = findMatches(testGrid);
          if (groups.length === 0) continue;
          let w = groups.reduce((s, g) => s + g.cells.length, 0);
          for (const g of groups) {
            for (const cell of g.cells) {
              if ((frost[cell.row]?.[cell.col] ?? 0) > 0) w += 2;
              if ((ivy[cell.row]?.[cell.col] ?? 0) > 0) w += 2;
            }
          }
          if (!bestSwap || w > bestSwap.weight) {
            bestSwap = { a, b: { row: nr, col: nc }, weight: w };
          }
        }
      }
    }

    if (!bestSwap) break;
    movesLeft--;
    grid = swapTiles(grid, bestSwap.a, bestSwap.b);

    let wave = 0;
    while (wave < 10) {
      const groups = findMatches(grid);
      if (groups.length === 0) break;
      wave++;
      const seedKeys = new Set<string>();
      for (const g of groups) for (const pt of g.cells) seedKeys.add(cellKey(pt.row, pt.col));
      const exp = expandSpecialClears(grid, seedKeys);
      score += calculateMatchScore(
        exp.clearedKeys.size,
        wave,
        exp.beams.length + exp.bombs.length > 0 ? 1 : 0
      );

      const impactedCrates = new Set(findImpactedCrateIds(crates, exp.clearedKeys));
      if (impactedCrates.size > 0) {
        crates = crates.map((cr) => {
          if (!impactedCrates.has(cr.id) || cr.opened) return cr;
          const hp = cr.hp - 1;
          return { ...cr, hp, opened: hp <= 0 };
        });
      }
      const impactedStones = new Set(findImpactedStoneIds(stones, exp.clearedKeys));
      if (impactedStones.size > 0) {
        stones = stones.map((st) => {
          if (!impactedStones.has(st.id) || st.cleared) return st;
          const hp = st.hp - 1;
          return { ...st, hp, cleared: hp <= 0 };
        });
      }
      frost = applyFrostDamage(frost, exp.clearedKeys).nextFrost;
      ivy = applyIvyDamage(ivy, exp.clearedKeys).nextIvy;

      const updated = cloneGrid(grid);
      for (const k of exp.clearedKeys) {
        const [rr, cc] = k.split(',').map(Number);
        const cell = updated[rr]?.[cc];
        if (!cell) continue;
        if ((cell.chainHp ?? 0) > 1) {
          updated[rr][cc] = { ...cell, chainHp: cell.chainHp! - 1 };
        } else {
          updated[rr][cc] = null;
        }
      }
      grid = applyGravityAndRefill(updated, level.numColors, rng, rebuildBlocked());
    }

    if (level.conveyors && level.conveyors.length > 0) {
      grid = shiftConveyorRows(grid, level.conveyors, rebuildBlocked()).grid;
    }
  }

  return { score, hitStar1: score >= level.starThresholds[0] };
}

test('automated greedy simulation checks score reachability across Lv 1–200 sample', () => {
  const sampleIds = [1, 2, 5, 6, 10, 12, 15, 20, 25, 30, 50, 75, 100, 125, 150, 175, 200];
  let totalWins = 0;
  let totalRuns = 0;
  for (const id of sampleIds) {
    const lvl = LEVELS[id - 1];
    let wins = 0;
    let sumScore = 0;
    const runs = 5;
    for (let r = 0; r < runs; r++) {
      const res = simulateGreedyRun(lvl, id * 100 + r * 31);
      sumScore += res.score;
      if (res.hitStar1) wins++;
    }
    totalWins += wins;
    totalRuns += runs;
    assert.ok(sumScore / runs >= lvl.starThresholds[0] * 0.5, `Lv ${id} avg score ${(sumScore / runs).toFixed(0)} far below target ${lvl.starThresholds[0]}`);
  }
  const passRate = totalWins / totalRuns;
  assert.ok(passRate >= 0.55, `Sampled greedy bot pass rate ${(passRate * 100).toFixed(1)}% below 55%`);
});
