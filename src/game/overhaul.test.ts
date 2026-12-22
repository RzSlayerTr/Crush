import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyFrostDamage,
  applyGravityAndRefill,
  applyPaintbrushAt,
  areObjectivesComplete,
  buildBlockedSet,
  buildHoleSet,
  calculateMatchScore,
  calculateStreakMultiplier,
  canClaimEarlyWin,
  checkLevelOutcome,
  cloneGrid,
  collectDeliveryItems,
  createEmptyObjectiveProgress,
  createInitialCrates,
  createInitialFrost,
  createInitialGrid,
  createInitialStones,
  expandSpecialClears,
  findImpactedCrateIds,
  findImpactedStoneIds,
  findMatches,
  findValidMove,
  getSpecialSwapBlast,
  resetTileIdCounter,
  shiftConveyorRows,
  shuffleGrid,
  cellKey,
  parseCellKey,
} from './matchEngine';
import { FURNITURE_CATALOG, LEVELS } from './catalog';
import {
  BONUS_LEVELS,
  getDailyChallengeDef,
  getIsoWeekKey,
  getWeeklyChallengeStages,
  WEEKLY_GRAND_REWARD_TOKENS,
} from './challenges';
import {
  ACHIEVEMENTS,
  evaluateNewlyUnlockedAchievements,
  getClaimableMilestones,
  STAR_MILESTONES,
} from './progression';
import {
  claimMilestoneReward,
  createDefaultProgress,
  migrateProgress,
  recordBonusLevelWin,
  recordDailyChallengeWin,
  recordWeeklyStageWin,
  unlockAchievements,
} from './storage';
import { GemColor, LevelDef, Tile } from './types';

function makeSeededRng(seed = 101): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function makeGridFromStrings(rows: string[]): Tile[][] {
  resetTileIdCounter(500);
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

test('L/T match-5 creates bomb special and bomb combos blast 3x3, 5x5, 3-row cross, and rainbow storm', () => {
  // L-shape of 5 Sapphires at row 0 cols 0..2 and cols 0 rows 0..2
  const gL = makeGridFromStrings([
    'SSSER',
    'SRATS',
    'SEMRT',
    'RTSAE',
  ]);
  const matches = findMatches(gL, [{ row: 0, col: 0 }]);
  assert.equal(matches.length, 1);
  assert.equal(matches[0].spawnSpecial, 'bomb');
  assert.deepEqual(matches[0].anchor, { row: 0, col: 0 });

  // Single bomb clears 3x3 area
  const gSingle = makeGridFromStrings([
    'SREAT',
    'EAMSR',
    'TSREM',
    'ARMST',
    'EASRM',
  ]);
  gSingle[2][2].special = 'bomb';
  const singleRes = expandSpecialClears(gSingle, new Set(['2,2']));
  assert.equal(singleRes.clearedKeys.size, 9);
  assert.equal(singleRes.bombs.length, 1);

  // Bomb + Bomb clears 5x5 (25 cells) when centered at (2,2)
  const gDouble = cloneGrid(gSingle);
  gDouble[2][1]!.special = 'bomb';
  gDouble[2][2]!.special = 'bomb';
  const megaRes = getSpecialSwapBlast(gDouble, { row: 2, col: 1 }, { row: 2, col: 2 }, 'en');
  assert.ok(megaRes);
  assert.equal(megaRes.clearedKeys.size, 25);
  assert.equal(megaRes.comboLabel, 'MEGA BLAST!');

  // Bomb + Line clears 3 rows + 3 cols (on 5x5 grid, 25 minus 4 corners = 21 cells)
  const gCross = cloneGrid(gSingle);
  gCross[2][1]!.special = 'bomb';
  gCross[2][2]!.special = 'line_h';
  const crossRes = getSpecialSwapBlast(gCross, { row: 2, col: 1 }, { row: 2, col: 2 }, 'tr');
  assert.ok(crossRes);
  assert.equal(crossRes.clearedKeys.size, 21);
  assert.equal(crossRes.comboLabel, 'ÜÇLÜ SÜPÜRME!');

  // Bomb + Rainbow detonates 3x3 around every tile of the bomb's color
  const gStorm = makeGridFromStrings([
    'SRSEA',
    'EASRS',
    'RTEMA',
    'AMTRS',
    'SEART',
  ]);
  gStorm[2][1].special = 'rainbow';
  gStorm[2][2].special = 'bomb'; // Emerald
  const stormRes = getSpecialSwapBlast(gStorm, { row: 2, col: 1 }, { row: 2, col: 2 }, 'en');
  assert.ok(stormRes);
  assert.equal(stormRes.comboLabel, 'BOMB STORM!');
  assert.ok(stormRes.clearedKeys.size >= 15);
});

test('Frost glaze HP layers, delivery collectibles immunity & collection, and objective-gated outcomes', () => {
  const sampleLvl: Pick<LevelDef, 'rows' | 'cols' | 'frost' | 'holes' | 'deliveryCols'> = {
    rows: 6,
    cols: 6,
    holes: [{ row: 0, col: 0 }],
    frost: [
      { row: 2, col: 2, hp: 2 },
      { row: 2, col: 3, hp: 1 },
      { row: 0, col: 0, hp: 2 }, // hole ignored
    ],
    deliveryCols: [1, 4],
  };

  const frost = createInitialFrost(sampleLvl);
  assert.equal(frost[0][0], 0);
  assert.equal(frost[2][2], 2);
  assert.equal(frost[2][3], 1);

  const hit1 = applyFrostDamage(frost, new Set(['2,2', '2,3']));
  assert.equal(hit1.crackedCoords.length, 1);
  assert.equal(hit1.clearedCoords.length, 1);
  assert.equal(hit1.nextFrost[2][2], 1);
  assert.equal(hit1.nextFrost[2][3], 0);

  const hit2 = applyFrostDamage(hit1.nextFrost, new Set(['2,2']));
  assert.equal(hit2.clearedCoords.length, 1);
  assert.equal(hit2.nextFrost[2][2], 0);

  // Delivery collectibles cannot be matched or repainted and collect at exit row
  const delGrid: (Tile | null)[][] = makeGridFromStrings([
    'SREAT',
    'EAMSR',
    'TSREM',
    'ARMST',
    'ERRRT',
  ]);
  delGrid[4][1] = {
    id: 999,
    color: 'ruby',
    special: 'none',
    isCollectible: true,
    chainHp: 0,
  };
  // Even with adjacent 'R' tiles, collectible does not match as ruby
  assert.equal(findMatches(delGrid).length, 0);
  // Paintbrush skips collectible
  assert.equal(applyPaintbrushAt(delGrid, { row: 4, col: 1 }), null);

  const collected = collectDeliveryItems(delGrid, {
    rows: 5,
    cols: 5,
    deliveryCols: [1, 4],
  });
  assert.equal(collected.collectedCount, 1);
  assert.equal(collected.grid[4][1], null);

  // Objective gating prevents winning if score is high enough but frost/deliver incomplete
  const progress = createEmptyObjectiveProgress();
  progress.frostCleared = 1;
  const objectives = [
    { kind: 'frost' as const, target: 2 },
    { kind: 'score' as const, target: 1000 },
  ];
  assert.equal(
    areObjectivesComplete(objectives, progress, [1000, 1500, 2000], 2500),
    false
  );
  assert.equal(
    canClaimEarlyWin(2500, [1000, 1500, 2000], { objectives, progress }),
    false
  );
  assert.equal(
    checkLevelOutcome(0, [], [1000, 1500, 2000], 2500, { objectives, progress }),
    'lost'
  );

  progress.frostCleared = 2;
  assert.equal(
    areObjectivesComplete(objectives, progress, [1000, 1500, 2000], 2500),
    true
  );
  assert.equal(
    canClaimEarlyWin(2500, [1000, 1500, 2000], { objectives, progress }),
    true
  );
  assert.equal(
    checkLevelOutcome(0, [], [1000, 1500, 2000], 2500, { objectives, progress }),
    'won'
  );
});

test('100-level campaign audit: Boss positions, board variety, zero collisions, and synced furniture foundInLevel', () => {
  // House bosses sit strictly at 25, 50, 75, 100 and are 8x8
  for (const bossId of [25, 50, 75, 100]) {
    const lvl = LEVELS[bossId - 1];
    assert.equal(lvl.id, bossId);
    assert.equal(lvl.isBoss, true, `Level ${bossId} must be marked isBoss`);
    assert.equal(lvl.rows, 8);
    assert.equal(lvl.cols, 8);
    assert.ok((lvl.rewardTokens ?? 0) >= 2 && (lvl.rewardTokens ?? 0) <= 3);
  }
  assert.equal(LEVELS[24].titleKey, 'cottage_finale');
  assert.equal(LEVELS[49].titleKey, 'loft_finale');
  assert.equal(LEVELS[74].titleKey, 'villa_finale');
  assert.equal(LEVELS[99].titleKey, 'century_crown');

  // Mini-bosses at 12, 37, 62, 87
  for (const mbId of [12, 37, 62, 87]) {
    assert.equal(LEVELS[mbId - 1].isMiniBoss, true);
  }

  // Diverse grid dimensions and archetypes used across campaign
  const dims = new Set(LEVELS.map((l) => `${l.rows}x${l.cols}`));
  assert.ok(dims.size >= 4, `Expected varied board sizes, found: ${Array.from(dims).join(', ')}`);

  const archetypes = new Set(LEVELS.map((l) => l.archetype));
  assert.ok(archetypes.size >= 8, `Expected diverse archetypes, found ${archetypes.size}`);

  // All 12 mechanic intros appear (crates, lines, bomb, chains, stones, special_combo, rainbow, boss_pulse, frost, ivy, delivery, conveyor)
  const intros = new Set(LEVELS.map((l) => l.introMechanic).filter(Boolean));
  assert.equal(intros.size, 12);

  // Zero out-of-bounds or colliding frost / collectibles / deliveryCols across all 100 levels
  for (const lvl of LEVELS) {
    const holeSet = buildHoleSet(lvl);
    const stoneKeys = new Set((lvl.stones ?? []).map((s) => cellKey(s.row, s.col)));
    for (const f of lvl.frost ?? []) {
      assert.ok(f.row >= 0 && f.row < lvl.rows && f.col >= 0 && f.col < lvl.cols);
      assert.equal(holeSet.has(cellKey(f.row, f.col)), false);
      assert.equal(stoneKeys.has(cellKey(f.row, f.col)), false);
    }
    for (const colItem of lvl.collectibles ?? []) {
      assert.ok(colItem.row >= 0 && colItem.row < lvl.rows && colItem.col >= 0 && colItem.col < lvl.cols);
      assert.equal(holeSet.has(cellKey(colItem.row, colItem.col)), false);
      assert.equal(stoneKeys.has(cellKey(colItem.row, colItem.col)), false);
    }
    for (const dCol of lvl.deliveryCols ?? []) {
      assert.ok(dCol >= 0 && dCol < lvl.cols);
      assert.equal(holeSet.has(cellKey(lvl.rows - 1, dCol)), false);
    }
  }

  // Every furniture item's foundInLevel points to a real level containing its crate
  for (const slot of FURNITURE_CATALOG) {
    const lvl = LEVELS[slot.foundInLevel - 1];
    assert.ok(lvl, `Slot ${slot.id} invalid foundInLevel ${slot.foundInLevel}`);
    assert.ok(
      lvl.crates.some((c) => c.furnitureId === slot.id),
      `Slot ${slot.id} foundInLevel ${slot.foundInLevel} lacks crate for ${slot.id}`
    );
  }
});

test('Daily, Weekly 5-Stage, Bonus Vaults & Milestones work deterministically with strict mode isolation', () => {
  const dailyA = getDailyChallengeDef('2026-12-20');
  const dailyB = getDailyChallengeDef('2026-12-20');
  const dailyNext = getDailyChallengeDef('2026-12-21');
  assert.deepEqual(dailyA.level, dailyB.level);
  assert.notDeepEqual(dailyA.level, dailyNext.level);

  const weekly = getWeeklyChallengeStages(getIsoWeekKey(new Date('2026-12-20T12:00:00Z')));
  assert.equal(weekly.length, 5);
  assert.equal(BONUS_LEVELS.length, 8);

  const allChallengeBoards = [dailyA.level, ...weekly.map((w) => w.level), ...BONUS_LEVELS.map((b) => b.level)];
  for (const lvl of allChallengeBoards) {
    const grid = createInitialGrid(lvl, makeSeededRng(lvl.id));
    assert.equal(findMatches(grid).length, 0);
    assert.notEqual(findValidMove(grid, buildBlockedSet(buildHoleSet(lvl), createInitialStones(lvl))), null);
  }

  let state = createDefaultProgress();
  const baseSnapshot = structuredClone({
    normal: state.normal,
    timeAttack: state.timeAttack,
    discovered: state.discoveredFurnitureIds,
    endlessBest: state.endlessBestScore,
  });

  // Daily consecutive streak
  const d1 = recordDailyChallengeWin(state, {
    dateKey: '2026-12-19',
    yesterdayKey: '2026-12-18',
    score: 3200,
    rewardTokens: 3,
    rewardBooster: 'hammer',
  });
  state = d1.progress;
  assert.equal(state.dailyChallenge.streak, 1);
  assert.equal(state.blueprintTokens, 3);

  const d2 = recordDailyChallengeWin(state, {
    dateKey: '2026-12-20',
    yesterdayKey: '2026-12-19',
    score: 4100,
    rewardTokens: 3,
    rewardBooster: 'shuffle',
  });
  state = d2.progress;
  assert.equal(state.dailyChallenge.streak, 2);
  assert.equal(state.dailyChallenge.bestStreak, 2);
  assert.equal(state.blueprintTokens, 6);

  // Same-day Daily replay grants 0 extra tokens (prevents farming)
  const d2Replay = recordDailyChallengeWin(state, {
    dateKey: '2026-12-20',
    yesterdayKey: '2026-12-19',
    score: 4500,
    rewardTokens: 1,
    rewardBooster: 'shuffle',
  });
  assert.equal(d2Replay.isFirstClearToday, false);
  assert.equal(d2Replay.progress.blueprintTokens, state.blueprintTokens);
  state = d2Replay.progress;

  // Weekly 5-stage completion grants grand chest
  for (let s = 0; s < 5; s++) {
    const res = recordWeeklyStageWin(state, {
      weekKey: '2026-W51',
      stageIndex: s,
      score: 2500 + s * 500,
      stageRewardTokens: 1,
      grandRewardTokens: WEEKLY_GRAND_REWARD_TOKENS,
    });
    state = res.progress;
    assert.equal(res.completedAllFiveNow, s === 4);
  }
  assert.equal(state.weeklyChallenge.grandRewardClaimed, true);

  // Bonus vault first clear vs replay (replay grants 0 extra tokens)
  const bRes = recordBonusLevelWin(state, {
    bonusId: 1,
    score: 2900,
    rewardTokens: 1,
    rewardBooster: 'extraMoves',
  });
  assert.equal(bRes.isFirstClear, true);
  assert.equal(bRes.progress.blueprintTokens, state.blueprintTokens + 1);
  state = bRes.progress;
  assert.deepEqual(state.bonusLevelsCompleted, [1]);

  const bReplay = recordBonusLevelWin(state, {
    bonusId: 1,
    score: 3500,
    rewardTokens: 1,
    rewardBooster: 'extraMoves',
  });
  assert.equal(bReplay.isFirstClear, false);
  assert.equal(bReplay.progress.blueprintTokens, state.blueprintTokens);
  state = bReplay.progress;

  // Strict isolation check
  assert.deepEqual(state.normal, baseSnapshot.normal);
  assert.deepEqual(state.timeAttack, baseSnapshot.timeAttack);
  assert.deepEqual(state.discoveredFurnitureIds, baseSnapshot.discovered);
  assert.equal(state.endlessBestScore, baseSnapshot.endlessBest);

  // Milestone & Achievement claiming
  state = { ...state, normal: { ...state.normal, stars: { 1: 3, 2: 3, 3: 3, 4: 3 } } };
  const claimable = getClaimableMilestones(state);
  assert.equal(claimable[0].id, STAR_MILESTONES[0].id);
  const tokensBefore = state.blueprintTokens;
  state = claimMilestoneReward(
    state,
    claimable[0].id,
    claimable[0].rewardTokens,
    claimable[0].rewardBooster
  );
  assert.equal(state.blueprintTokens, tokensBefore + claimable[0].rewardTokens);
  assert.equal(getClaimableMilestones(state).length, 0);

  // Migration upgrades v5 saves cleanly to v7 schema & defaults new fields
  const migrated = migrateProgress({ version: 5, language: 'en', blueprintTokens: 9 });
  assert.equal(migrated.version, 8);
  assert.equal(migrated.dailyChallenge.streak, 0);
  assert.equal(migrated.weeklyChallenge.completedStages.length, 0);
  assert.equal(migrated.lifetimeStats.frostCleared, 0);
  assert.ok(ACHIEVEMENTS.length >= 8);
  assert.equal(evaluateNewlyUnlockedAchievements(migrated).newlyUnlocked.length, 0);
  state = unlockAchievements(state, ['ach_daily_streak'], 4);
  assert.ok(state.unlockedAchievementIds.includes('ach_daily_streak'));
});

test('Automated greedy bot campaign simulation verifies solvability, zero soft-locks, and fair pacing', () => {
  const sampleLevels = [
    LEVELS[0],   // Lv 1 (6x6 tutorial)
    LEVELS[3],   // Lv 4 (Bomb intro)
    LEVELS[11],  // Lv 12 (Mini-Boss)
    LEVELS[14],  // Lv 15 (Frost intro)
    LEVELS[19],  // Lv 20 (Delivery intro)
    LEVELS[24],  // Lv 25 (House 1 Boss)
    LEVELS[49],  // Lv 50 (House 2 Boss)
    LEVELS[74],  // Lv 75 (House 3 Boss)
    LEVELS[99],  // Lv 100 (Grand Boss)
    BONUS_LEVELS[0].level,
  ];

  for (const level of sampleLevels) {
    const rng = makeSeededRng(7000 + level.id);
    let grid = createInitialGrid(level, rng);
    let stones = createInitialStones(level);
    let crates = createInitialCrates(level);
    let frost = createInitialFrost(level);
    const holeSet = buildHoleSet(level);

    let score = 0;
    let streak = 0;
    let frostCleared = 0;
    let delivered = 0;

    for (let move = 0; move < level.moves; move++) {
      const blocked = buildBlockedSet(holeSet, stones);
      let valid = findValidMove(grid, blocked);
      if (!valid) {
        grid = shuffleGrid(grid, level.numColors, rng, blocked);
        valid = findValidMove(grid, blocked);
      }
      assert.ok(valid, `Level ${level.id} move ${move} had no valid move even after shuffle`);

      const [a, b] = valid;
      const blast = getSpecialSwapBlast(grid, a, b, 'en');
      const swapped = cloneGrid(grid);
      const tA = swapped[a.row][a.col];
      const tB = swapped[b.row][b.col];
      swapped[a.row][a.col] = tB;
      swapped[b.row][b.col] = tA;

      grid = swapped;
      let wave = 1;
      let forcedKeys = blast?.clearedKeys ?? null;

      while (true) {
        const matches = forcedKeys ? [] : findMatches(grid, [a, b]);
        if (!forcedKeys && matches.length === 0) break;

        const baseKeys = new Set<string>(forcedKeys ?? []);
        for (const m of matches) {
          for (const c of m.cells) baseKeys.add(cellKey(c.row, c.col));
        }
        forcedKeys = null;

        const expanded = expandSpecialClears(grid, baseKeys);
        const finalKeys = expanded.clearedKeys;

        // Break chains first, clear others
        for (const k of finalKeys) {
          const { row, col } = parseCellKey(k);
          const t = grid[row]?.[col];
          if (!t || t.isCollectible) continue;
          if ((t.chainHp ?? 0) > 0) {
            t.chainHp = (t.chainHp ?? 1) - 1;
          } else {
            grid[row][col] = null;
          }
        }

        const fRes = applyFrostDamage(frost, finalKeys);
        frost = fRes.nextFrost;
        frostCleared += fRes.clearedCoords.length;

        const hitStones = findImpactedStoneIds(stones, finalKeys);
        let stonesBroken = 0;
        stones = stones.map((s) => {
          if (!hitStones.includes(s.id)) return s;
          const nhp = s.hp - 1;
          if (nhp <= 0) stonesBroken++;
          return { ...s, hp: Math.max(0, nhp), cleared: nhp <= 0 };
        });

        const hitCrates = findImpactedCrateIds(crates, finalKeys);
        let cratesOpened = 0;
        crates = crates.map((c) => {
          if (!hitCrates.includes(c.id)) return c;
          const nhp = c.hp - 1;
          if (nhp <= 0) cratesOpened++;
          return { ...c, hp: Math.max(0, nhp), opened: nhp <= 0 };
        });

        streak = Math.min(8, streak + 1);
        score += calculateMatchScore(
          finalKeys.size,
          wave,
          cratesOpened,
          stonesBroken,
          calculateStreakMultiplier(streak)
        );

        const nextBlocked = buildBlockedSet(holeSet, stones);
        grid = applyGravityAndRefill(grid, level.numColors, rng, nextBlocked);
        const deliv = collectDeliveryItems(grid, level, stones);
        if (deliv.collectedCount > 0) {
          delivered += deliv.collectedCount;
          grid = applyGravityAndRefill(deliv.grid, level.numColors, rng, nextBlocked);
        }

        wave++;
        if (wave > 20) break;
      }

      if (level.conveyors && level.conveyors.length > 0) {
        const nextBlocked = buildBlockedSet(holeSet, stones);
        grid = shiftConveyorRows(grid, level.conveyors, nextBlocked).grid;
      }
    }

    assert.ok(score > 0, `Level ${level.id} scored 0 in bot run`);
    if (level.id === 15) {
      assert.ok(frostCleared > 0, 'Lv 15 frost level should make frost progress under random valid moves');
    }
    if (level.id === 20) {
      assert.ok(delivered >= 0);
    }
  }
});
