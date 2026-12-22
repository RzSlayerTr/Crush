import assert from 'node:assert/strict';
import test from 'node:test';
import { getBossSignature } from './bossMechanics';
import { LEVELS } from './catalog';
import {
  buildBlockedSet,
  buildHoleSet,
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
  getSpecialSwapBlast,
  shiftConveyorRows,
} from './matchEngine';
import {
  MECHANIC_GUIDE,
  getFirstEncounterMechanic,
  validateTutorialAgainstBoard,
} from './mechanics';
import { IntroMechanic } from './types';

function seededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function buildTutorialContext(levelId: number, rng: () => number) {
  const level = LEVELS.find((l) => l.id === levelId);
  assert.ok(level, `Level ${levelId} must exist in LEVELS`);
  const crates = createInitialCrates(level, new Set(), false);
  const stones = createInitialStones(level);
  const frostGrid = createInitialFrost(level);
  const ivyGrid = createInitialIvy(level);
  const grid = createInitialGrid(level, rng);
  const bossSignature = getBossSignature(level);
  return { level, crates, stones, frostGrid, ivyGrid, grid, bossSignature };
}

test('Every mechanic in MECHANIC_GUIDE has a matching campaign intro level whose introMechanic agrees', () => {
  const seenLevels = new Set<number>();
  for (const entry of MECHANIC_GUIDE) {
    const level = LEVELS.find((l) => l.id === entry.introLevel);
    assert.ok(level, `Missing intro level ${entry.introLevel} for mechanic '${entry.id}'`);
    assert.equal(
      level.introMechanic,
      entry.id,
      `Level ${level.id} introMechanic (${level.introMechanic}) does not match MECHANIC_GUIDE entry '${entry.id}'`
    );
    assert.equal(
      getFirstEncounterMechanic(level),
      entry.id,
      `getFirstEncounterMechanic mismatch on Lv ${level.id}`
    );
    assert.equal(
      seenLevels.has(entry.introLevel),
      false,
      `Duplicate introLevel ${entry.introLevel} in MECHANIC_GUIDE`
    );
    seenLevels.add(entry.introLevel);
  }
});

test('Level 4 bomb intro has no premature chains and Level 27 has no premature conveyor intro', () => {
  const lv4 = LEVELS.find((l) => l.id === 4)!;
  assert.equal(lv4.introMechanic, 'bomb');
  assert.equal(lv4.chains?.length ?? 0, 0, 'Lv 4 must not introduce chains before Lv 5');

  const lv5 = LEVELS.find((l) => l.id === 5)!;
  assert.equal(lv5.introMechanic, 'chains');
  assert.ok((lv5.chains?.length ?? 0) >= 2, 'Lv 5 must define chained tiles');
  assert.ok(
    lv5.objectives?.some((o) => o.kind === 'chains'),
    'Lv 5 should include chains objective'
  );

  const lv27 = LEVELS.find((l) => l.id === 27)!;
  assert.equal(lv27.introMechanic, undefined);
  assert.equal(lv27.conveyors?.length ?? 0, 0);

  const lv29 = LEVELS.find((l) => l.id === 29)!;
  assert.equal(lv29.introMechanic, 'conveyor');
  assert.ok((lv29.conveyors?.length ?? 0) >= 1, 'Lv 29 must define at least one conveyor belt');
});

test('All 12 intro levels pass validateTutorialAgainstBoard across 25 seeded initializations each (300 live boards)', () => {
  for (const entry of MECHANIC_GUIDE) {
    for (let run = 0; run < 25; run++) {
      const rng = seededRng(entry.introLevel * 1009 + run * 97 + 13);
      const ctx = buildTutorialContext(entry.introLevel, rng);

      assert.equal(
        findMatches(ctx.grid).length,
        0,
        `Lv ${entry.introLevel} (${entry.id}) seed ${run} spawned with initial auto-matches`
      );

      const res = validateTutorialAgainstBoard(entry.id, ctx);
      assert.equal(
        res.valid,
        true,
        `Lv ${entry.introLevel} (${entry.id}) seed ${run} failed validation: ${res.reason ?? 'unknown'}`
      );
      assert.ok(
        res.suggestedMove,
        `Lv ${entry.introLevel} (${entry.id}) seed ${run} must provide a suggestedMove`
      );
      if (entry.id === 'boss_pulse') {
        assert.equal(res.focusTarget, 'boss_banner');
      } else {
        assert.ok(
          res.targetCells.length > 0,
          `Lv ${entry.introLevel} (${entry.id}) seed ${run} must provide non-empty targetCells`
        );
      }
    }
  }
});

test('Performing the suggestedMove on each intro board actually executes the taught mechanic', () => {
  for (const entry of MECHANIC_GUIDE) {
    const ctx = buildTutorialContext(entry.introLevel, seededRng(entry.introLevel * 7919 + 5));
    const res = validateTutorialAgainstBoard(entry.id, ctx);
    assert.equal(res.valid, true);
    const [a, b] = res.suggestedMove!;

    const holeSet = buildHoleSet(ctx.level);
    const blockedSet = buildBlockedSet(holeSet, ctx.stones);
    const copy = cloneGrid(ctx.grid);
    const tmp = copy[a.row][a.col];
    copy[a.row][a.col] = copy[b.row][b.col];
    copy[b.row][b.col] = tmp;

    if (entry.id === 'special_combo') {
      const blast = getSpecialSwapBlast(copy, a, b, 'en');
      assert.ok(blast, 'Lv 8 special_combo suggestedMove must trigger getSpecialSwapBlast');
      assert.ok(blast.clearedKeys.size >= 8, 'Special combo blast must clear multiple tiles');
      continue;
    }

    if (entry.id === 'rainbow') {
      const blast = getSpecialSwapBlast(copy, a, b, 'en');
      assert.ok(blast, 'Lv 10 rainbow suggestedMove must trigger getSpecialSwapBlast');
      assert.ok(blast.clearedKeys.size >= 4, 'Rainbow blast must clear all matching color tiles');
      continue;
    }

    const groups = findMatches(copy, [b, a]);
    assert.ok(
      groups.length > 0,
      `Suggested move on Lv ${entry.introLevel} (${entry.id}) must produce a match`
    );

    const seedKeys = new Set<string>();
    for (const g of groups) {
      for (const c of g.cells) seedKeys.add(cellKey(c.row, c.col));
    }
    const expanded = expandSpecialClears(copy, seedKeys);

    if (entry.id === 'crates') {
      const hits = findImpactedCrateIds(ctx.crates, expanded.clearedKeys);
      assert.ok(hits.length > 0, 'Lv 1 suggestedMove must damage a crate');
    } else if (entry.id === 'lines') {
      assert.ok(
        groups.some((g) => g.spawnSpecial === 'line_h' || g.spawnSpecial === 'line_v'),
        'Lv 2 suggestedMove must spawn a Line Sweeper'
      );
    } else if (entry.id === 'bomb') {
      assert.ok(
        groups.some((g) => g.spawnSpecial === 'bomb'),
        'Lv 4 suggestedMove must spawn a 3x3 Decor Bomb'
      );
    } else if (entry.id === 'chains') {
      const hitChain = Array.from(expanded.clearedKeys).some((k) => {
        const [r, c] = k.split(',').map(Number);
        return (ctx.grid[r]?.[c]?.chainHp ?? 0) > 0;
      });
      assert.equal(hitChain, true, 'Lv 5 suggestedMove must match/break a chained tile');
    } else if (entry.id === 'stones') {
      const hits = findImpactedStoneIds(ctx.stones, expanded.clearedKeys);
      assert.ok(hits.length > 0, 'Lv 6 suggestedMove must damage a stone block');
    } else if (entry.id === 'frost') {
      const hitFrost = Array.from(expanded.clearedKeys).some((k) => {
        const [r, c] = k.split(',').map(Number);
        return (ctx.frostGrid[r]?.[c] ?? 0) > 0;
      });
      assert.equal(hitFrost, true, 'Lv 15 suggestedMove must hit a frosted cell');
    } else if (entry.id === 'ivy') {
      const hitIvy = Array.from(expanded.clearedKeys).some((k) => {
        const [r, c] = k.split(',').map(Number);
        return (ctx.ivyGrid[r]?.[c] ?? 0) > 0;
      });
      assert.equal(hitIvy, true, 'Lv 18 suggestedMove must trim an ivy cell');
    } else if (entry.id === 'delivery') {
      const colCells: Array<{ row: number; col: number }> = [];
      for (let r = 0; r < ctx.grid.length; r++) {
        for (let c = 0; c < ctx.grid[0].length; c++) {
          if (ctx.grid[r][c]?.isCollectible) colCells.push({ row: r, col: c });
        }
      }
      assert.ok(colCells.length > 0);
      const clearedBelow = colCells.some((item) =>
        Array.from(expanded.clearedKeys).some((k) => {
          const [kr, kc] = k.split(',').map(Number);
          return kc === item.col && kr > item.row;
        })
      );
      assert.equal(clearedBelow, true, 'Lv 20 suggestedMove must clear a tile below a collectible');
    } else if (entry.id === 'conveyor') {
      const convRows = new Set((ctx.level.conveyors ?? []).map((c) => c.row));
      const touchesConv =
        convRows.has(a.row) ||
        convRows.has(b.row) ||
        Array.from(expanded.clearedKeys).some((k) => convRows.has(Number(k.split(',')[0])));
      assert.equal(touchesConv, true, 'Lv 29 suggestedMove must involve the conveyor belt row');
      const shifted = shiftConveyorRows(copy, ctx.level.conveyors ?? [], blockedSet);
      assert.equal(shifted.moved, true, 'Conveyor shift must move tiles along belt');
    }
  }
});

test('validateTutorialAgainstBoard rejects mismatched levels or boards missing the mechanic', () => {
  // Conveyor tutorial must NOT validate on Level 27 (no conveyors)
  const lv27Ctx = buildTutorialContext(27, seededRng(2701));
  const convOn27 = validateTutorialAgainstBoard('conveyor', lv27Ctx);
  assert.equal(convOn27.valid, false);

  // Chains tutorial must NOT validate if all chains are removed from grid
  const lv5Ctx = buildTutorialContext(5, seededRng(501));
  const noChainGrid = cloneGrid(lv5Ctx.grid);
  for (let r = 0; r < noChainGrid.length; r++) {
    for (let c = 0; c < noChainGrid[0].length; c++) {
      if (noChainGrid[r][c]) noChainGrid[r][c]!.chainHp = 0;
    }
  }
  const chainMissing = validateTutorialAgainstBoard('chains', {
    ...lv5Ctx,
    grid: noChainGrid,
  });
  assert.equal(chainMissing.valid, false);

  // Special combo tutorial must NOT validate on a plain Level 1 board without adjacent specials
  const lv1Ctx = buildTutorialContext(1, seededRng(101));
  const comboOn1 = validateTutorialAgainstBoard('special_combo', lv1Ctx);
  assert.equal(comboOn1.valid, false);

  // Boss pulse tutorial must NOT validate on a non-boss level
  const bossOn1 = validateTutorialAgainstBoard('boss_pulse', lv1Ctx);
  assert.equal(bossOn1.valid, false);

  // Crates tutorial must NOT validate when all crates are opened
  const cratesCleared = validateTutorialAgainstBoard('crates', {
    ...lv1Ctx,
    crates: lv1Ctx.crates.map((c) => ({ ...c, opened: true, hp: 0 })),
  });
  assert.equal(cratesCleared.valid, false);

  // Delivery tutorial must NOT validate when no collectibles exist on board
  const lv20Ctx = buildTutorialContext(20, seededRng(2001));
  const noDeliveryGrid = cloneGrid(lv20Ctx.grid);
  for (let r = 0; r < noDeliveryGrid.length; r++) {
    for (let c = 0; c < noDeliveryGrid[0].length; c++) {
      if (noDeliveryGrid[r][c]?.isCollectible) noDeliveryGrid[r][c]!.isCollectible = false;
    }
  }
  const delMissing = validateTutorialAgainstBoard('delivery', {
    ...lv20Ctx,
    grid: noDeliveryGrid,
  });
  assert.equal(delMissing.valid, false);

  // Guarantee strict type coverage for all 12 IntroMechanic IDs
  const allIds: IntroMechanic[] = MECHANIC_GUIDE.map((m) => m.id);
  assert.equal(allIds.length, 12);
});
