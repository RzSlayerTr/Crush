import {
  cellKey,
  cloneGrid,
  countIvyCells,
  findValidMove,
} from './matchEngine';
import type {
  CellCoord,
  ConveyorDef,
  CrateState,
  EndlessStats,
  PersistedProgress,
  StoneState,
  Tile,
} from './types';

export type EndlessObstacleType =
  | 'frost'
  | 'crate'
  | 'chain'
  | 'stone'
  | 'ivy'
  | 'conveyor';

export type EndlessChallengeKind =
  | 'clear_tiles'
  | 'create_specials'
  | 'trigger_combo'
  | 'special_combo'
  | 'score_burst'
  | 'clear_obstacles'
  | 'clear_obstacle_mix';

export type EndlessPhaseLabelKey =
  | 'endlessTier1'
  | 'endlessTier2'
  | 'endlessTier3'
  | 'endlessTier4'
  | 'endlessTier5';

export interface EndlessPhaseConfig {
  phase: number;
  labelKey: EndlessPhaseLabelKey;
  minScore: number;
  nextScore: number;
  progressPct: number;
  numColors: number;
  unlockedObstacles: EndlessObstacleType[];
  newlyIntroducedObstacles: EndlessObstacleType[];
  /** Weighted spawn table for dynamic wave generator (excludes conveyors, handled separately) */
  obstacleWeights: Partial<Record<Exclude<EndlessObstacleType, 'conveyor'>, number>>;
  /** Turns between periodic dynamic obstacle waves (0 = none in warm-up) */
  waveEveryTurns: number;
  /** Number of obstacles spawned per wave */
  waveSpawnCount: number;
  /** Total active obstacle cells allowed on the 7x7 board */
  maxActiveObstacles: number;
  /** Per-type fairness caps */
  caps: {
    frost: number;
    crate: number;
    chain: number;
    stone: number;
    ivy: number;
    conveyor: number;
  };
  /** Probability of spawning a 2-HP obstacle instead of 1-HP */
  heavyHpChance: number;
  /** Gentle score bonus multiplier applied strictly inside Endless Mode */
  scoreBonusMultiplier: number;
  /** Recommended conveyor row count for this phase */
  targetConveyors: number;
}

export interface EndlessBasePhaseDef {
  phase: number;
  labelKey: EndlessPhaseLabelKey;
  threshold: number;
  numColors: number;
  unlockedObstacles: EndlessObstacleType[];
  newlyIntroducedObstacles: EndlessObstacleType[];
  obstacleWeights: Partial<Record<Exclude<EndlessObstacleType, 'conveyor'>, number>>;
  waveEveryTurns: number;
  waveSpawnCount: number;
  maxActiveObstacles: number;
  caps: EndlessPhaseConfig['caps'];
  heavyHpChance: number;
  scoreBonusMultiplier: number;
  targetConveyors: number;
}

/**
 * Central, configurable progression table for Endless Mode 3.0.
 * Aligned with getEndlessTier() thresholds: 0, 2500, 7500, 15000, 30000, 50000.
 * Beyond Phase 5, thresholds and difficulty parameters scale indefinitely with hard fairness caps.
 */
export const ENDLESS_BASE_PHASES: readonly EndlessBasePhaseDef[] = [
  {
    phase: 1,
    labelKey: 'endlessTier1',
    threshold: 0,
    numColors: 5,
    unlockedObstacles: [],
    newlyIntroducedObstacles: [],
    obstacleWeights: {},
    waveEveryTurns: 0,
    waveSpawnCount: 0,
    maxActiveObstacles: 0,
    caps: { frost: 0, crate: 0, chain: 0, stone: 0, ivy: 0, conveyor: 0 },
    heavyHpChance: 0,
    scoreBonusMultiplier: 1.0,
    targetConveyors: 0,
  },
  {
    phase: 2,
    labelKey: 'endlessTier2',
    threshold: 2500,
    numColors: 5,
    unlockedObstacles: ['frost', 'crate'],
    newlyIntroducedObstacles: ['frost', 'crate'],
    obstacleWeights: { frost: 65, crate: 35 },
    waveEveryTurns: 6,
    waveSpawnCount: 2,
    maxActiveObstacles: 5,
    caps: { frost: 4, crate: 2, chain: 0, stone: 0, ivy: 0, conveyor: 0 },
    heavyHpChance: 0,
    scoreBonusMultiplier: 1.05,
    targetConveyors: 0,
  },
  {
    phase: 3,
    labelKey: 'endlessTier3',
    threshold: 7500,
    numColors: 5,
    unlockedObstacles: ['frost', 'crate', 'chain', 'stone', 'conveyor'],
    newlyIntroducedObstacles: ['chain', 'stone', 'conveyor'],
    obstacleWeights: { frost: 35, crate: 25, chain: 25, stone: 15 },
    waveEveryTurns: 5,
    waveSpawnCount: 2,
    maxActiveObstacles: 8,
    caps: { frost: 5, crate: 2, chain: 3, stone: 2, ivy: 0, conveyor: 1 },
    heavyHpChance: 0.2,
    scoreBonusMultiplier: 1.15,
    targetConveyors: 1,
  },
  {
    phase: 4,
    labelKey: 'endlessTier4',
    threshold: 15000,
    numColors: 5,
    unlockedObstacles: ['frost', 'crate', 'chain', 'stone', 'ivy', 'conveyor'],
    newlyIntroducedObstacles: ['ivy'],
    obstacleWeights: { frost: 24, crate: 20, chain: 20, stone: 16, ivy: 20 },
    waveEveryTurns: 5,
    waveSpawnCount: 3,
    maxActiveObstacles: 10,
    caps: { frost: 6, crate: 3, chain: 4, stone: 3, ivy: 3, conveyor: 1 },
    heavyHpChance: 0.35,
    scoreBonusMultiplier: 1.25,
    targetConveyors: 1,
  },
  {
    phase: 5,
    labelKey: 'endlessTier5',
    threshold: 30000,
    numColors: 6,
    unlockedObstacles: ['frost', 'crate', 'chain', 'stone', 'ivy', 'conveyor'],
    newlyIntroducedObstacles: [],
    obstacleWeights: { frost: 22, crate: 18, chain: 22, stone: 18, ivy: 20 },
    waveEveryTurns: 4,
    waveSpawnCount: 3,
    maxActiveObstacles: 12,
    caps: { frost: 7, crate: 3, chain: 4, stone: 3, ivy: 4, conveyor: 2 },
    heavyHpChance: 0.5,
    scoreBonusMultiplier: 1.35,
    targetConveyors: 2,
  },
];

export const ENDLESS_PHASE_5_TOP_THRESHOLD = 50000;
export const ENDLESS_EXTRA_BASE_STEP = 25000;
export const ENDLESS_EXTRA_STEP_INCREMENT = 5000;
export const ENDLESS_HARD_MAX_OBSTACLES = 12; // ~24% of 7x7 board (49 cells)
export const ENDLESS_HARD_MAX_IVY = 5;
export const ENDLESS_HARD_MAX_STONES = 4;

/** Threshold score at which a given 1-indexed Endless phase starts. */
export function getEndlessPhaseStartScore(phase: number): number {
  const safePhase = Math.max(1, Math.floor(phase));
  if (safePhase <= ENDLESS_BASE_PHASES.length) {
    return ENDLESS_BASE_PHASES[safePhase - 1].threshold;
  }
  if (safePhase === 6) {
    return ENDLESS_PHASE_5_TOP_THRESHOLD;
  }
  // Phase 6 starts at 50,000; each subsequent phase gap grows by +5,000
  // Gap(6->7) = 25,000; Gap(7->8) = 30,000; Gap(8->9) = 35,000; ...
  const extraSteps = safePhase - 6;
  const sumGaps =
    extraSteps * ENDLESS_EXTRA_BASE_STEP +
    ((extraSteps * (extraSteps - 1)) / 2) * ENDLESS_EXTRA_STEP_INCREMENT;
  return ENDLESS_PHASE_5_TOP_THRESHOLD + sumGaps;
}

/** Resolves full scalable gameplay config for any phase (1..∞). */
export function getEndlessPhaseConfig(phase: number): EndlessPhaseConfig {
  const safePhase = Math.max(1, Math.floor(phase));
  const minScore = getEndlessPhaseStartScore(safePhase);
  const nextScore = getEndlessPhaseStartScore(safePhase + 1);

  if (safePhase <= ENDLESS_BASE_PHASES.length) {
    const base = ENDLESS_BASE_PHASES[safePhase - 1];
    return {
      phase: safePhase,
      labelKey: base.labelKey,
      minScore,
      nextScore,
      progressPct: 0,
      numColors: base.numColors,
      unlockedObstacles: [...base.unlockedObstacles],
      newlyIntroducedObstacles: [...base.newlyIntroducedObstacles],
      obstacleWeights: { ...base.obstacleWeights },
      waveEveryTurns: base.waveEveryTurns,
      waveSpawnCount: base.waveSpawnCount,
      maxActiveObstacles: base.maxActiveObstacles,
      caps: { ...base.caps },
      heavyHpChance: base.heavyHpChance,
      scoreBonusMultiplier: base.scoreBonusMultiplier,
      targetConveyors: base.targetConveyors,
    };
  }

  // Infinite scaling beyond Phase 5 — asymptotically harder while strictly solvable & fair
  const extra = safePhase - ENDLESS_BASE_PHASES.length;
  return {
    phase: safePhase,
    labelKey: 'endlessTier5',
    minScore,
    nextScore,
    progressPct: 0,
    numColors: 6,
    unlockedObstacles: ['frost', 'crate', 'chain', 'stone', 'ivy', 'conveyor'],
    newlyIntroducedObstacles: [],
    obstacleWeights: {
      frost: 20,
      crate: 18,
      chain: Math.min(28, 22 + extra),
      stone: Math.min(24, 18 + Math.floor(extra / 2)),
      ivy: Math.min(26, 20 + Math.floor(extra / 2)),
    },
    waveEveryTurns: Math.max(3, 4 - Math.floor(extra / 3)),
    waveSpawnCount: extra >= 2 ? 4 : 3,
    maxActiveObstacles: ENDLESS_HARD_MAX_OBSTACLES,
    caps: {
      frost: 7,
      crate: 3,
      chain: 5,
      stone: ENDLESS_HARD_MAX_STONES,
      ivy: ENDLESS_HARD_MAX_IVY,
      conveyor: 2,
    },
    heavyHpChance: Math.min(0.85, 0.5 + extra * 0.08),
    scoreBonusMultiplier: Number(Math.min(2.0, 1.35 + extra * 0.05).toFixed(2)),
    targetConveyors: 2,
  };
}

/** Computes current Endless Phase and progress bar percentage from live score. */
export function getEndlessPhaseInfo(score: number): EndlessPhaseConfig {
  const safeScore = Number.isFinite(score) ? Math.max(0, score) : 0;
  let phase = 1;
  while (safeScore >= getEndlessPhaseStartScore(phase + 1)) {
    phase++;
    if (phase > 500) break; // safety guard against absurd synthetic inputs
  }
  const cfg = getEndlessPhaseConfig(phase);
  const span = Math.max(1, cfg.nextScore - cfg.minScore);
  cfg.progressPct = Math.min(100, Math.max(0, Math.round(((safeScore - cfg.minScore) / span) * 100)));
  return cfg;
}

export interface EndlessBoardSnapshot {
  grid: (Tile | null)[][];
  crates: CrateState[];
  stones: StoneState[];
  frostGrid: number[][];
  ivyGrid: number[][];
  conveyors: ConveyorDef[];
}

export interface EndlessObstacleCounts {
  frost: number;
  crate: number;
  chain: number;
  stone: number;
  ivy: number;
  total: number;
  distinctTypes: number;
}

export function countEndlessObstacles(snapshot: EndlessBoardSnapshot): EndlessObstacleCounts {
  let frost = 0;
  for (const row of snapshot.frostGrid) {
    for (const v of row) {
      if (v > 0) frost++;
    }
  }
  let ivy = 0;
  for (const row of snapshot.ivyGrid) {
    for (const v of row) {
      if (v > 0) ivy++;
    }
  }
  const crate = snapshot.crates.filter((c) => !c.opened).length;
  const stone = snapshot.stones.filter((s) => !s.cleared).length;
  let chain = 0;
  for (const row of snapshot.grid) {
    for (const tile of row) {
      if (tile && (tile.chainHp ?? 0) > 0) chain++;
    }
  }
  const distinctTypes = [frost, crate, chain, stone, ivy].filter((n) => n > 0).length;
  return {
    frost,
    crate,
    chain,
    stone,
    ivy,
    total: frost + crate + chain + stone + ivy,
    distinctTypes,
  };
}

let endlessObstacleIdSeq = 1;
export function resetEndlessObstacleIdSeq(start = 1): void {
  endlessObstacleIdSeq = start;
}

function getPreferredConveyors(targetCount: number, phase: number): ConveyorDef[] {
  if (targetCount <= 0) return [];
  const firstRow = phase % 2 === 1 ? 2 : 4;
  if (targetCount === 1) {
    return [{ row: firstRow, direction: phase % 2 === 1 ? 'right' : 'left' }];
  }
  return [
    { row: 2, direction: 'right' },
    { row: 4, direction: 'left' },
  ];
}

function hasAdjacentStone(stones: StoneState[], row: number, col: number): boolean {
  for (const s of stones) {
    if (s.cleared) continue;
    const dist = Math.abs(s.row - row) + Math.abs(s.col - col);
    if (dist <= 1) return true;
  }
  return false;
}

function isCornerCoord(row: number, col: number, rows: number, cols: number): boolean {
  return (row === 0 || row === rows - 1) && (col === 0 || col === cols - 1);
}

function pickWeightedObstacle(
  candidates: Array<{ type: Exclude<EndlessObstacleType, 'conveyor'>; weight: number }>,
  rng: () => number
): Exclude<EndlessObstacleType, 'conveyor'> | null {
  const totalWeight = candidates.reduce((acc, c) => acc + c.weight, 0);
  if (totalWeight <= 0) return null;
  let roll = rng() * totalWeight;
  for (const item of candidates) {
    roll -= item.weight;
    if (roll <= 0) return item.type;
  }
  return candidates[candidates.length - 1].type;
}

/**
 * Dynamically spawns a fair, solvable wave of obstacles on the Endless Mode board.
 * Preserves existing tiles/specials and rolls back blocking placements if they leave 0 valid moves.
 */
export function applyEndlessObstacleWave(params: {
  snapshot: EndlessBoardSnapshot;
  phaseConfig: EndlessPhaseConfig;
  forcedTypes?: EndlessObstacleType[];
  rng?: () => number;
}): {
  snapshot: EndlessBoardSnapshot;
  spawned: Array<{ type: EndlessObstacleType; coord?: CellCoord; hp?: number }>;
  conveyorsChanged: boolean;
} {
  const rng = params.rng ?? Math.random;
  const { phaseConfig } = params;
  const rows = params.snapshot.grid.length;
  const cols = params.snapshot.grid[0]?.length ?? 0;

  if (phaseConfig.phase <= 1 || rows === 0 || cols === 0) {
    return { snapshot: params.snapshot, spawned: [], conveyorsChanged: false };
  }

  let nextGrid = params.snapshot.grid;
  let nextCrates = params.snapshot.crates.filter((c) => !c.opened);
  let nextStones = params.snapshot.stones.filter((s) => !s.cleared);
  let nextFrost = params.snapshot.frostGrid;
  let nextIvy = params.snapshot.ivyGrid;
  let nextConveyors = params.snapshot.conveyors;
  let conveyorsChanged = false;

  let gridCloned = false;
  let frostCloned = false;
  let ivyCloned = false;
  let cratesCloned = false;
  let stonesCloned = false;

  const ensureGrid = () => {
    if (!gridCloned) {
      nextGrid = cloneGrid(nextGrid);
      gridCloned = true;
    }
    return nextGrid;
  };
  const ensureFrost = () => {
    if (!frostCloned) {
      nextFrost = nextFrost.map((r) => [...r]);
      frostCloned = true;
    }
    return nextFrost;
  };
  const ensureIvy = () => {
    if (!ivyCloned) {
      nextIvy = nextIvy.map((r) => [...r]);
      ivyCloned = true;
    }
    return nextIvy;
  };
  const ensureCrates = () => {
    if (!cratesCloned) {
      nextCrates = nextCrates.map((c) => ({ ...c }));
      cratesCloned = true;
    }
    return nextCrates;
  };
  const ensureStones = () => {
    if (!stonesCloned) {
      nextStones = nextStones.map((s) => ({ ...s }));
      stonesCloned = true;
    }
    return nextStones;
  };

  const spawned: Array<{ type: EndlessObstacleType; coord?: CellCoord; hp?: number }> = [];

  // Activate conveyors cleanly on phase transitions without interrupting tiles
  if (phaseConfig.targetConveyors > nextConveyors.length) {
    nextConveyors = getPreferredConveyors(phaseConfig.targetConveyors, phaseConfig.phase);
    conveyorsChanged = true;
    spawned.push({ type: 'conveyor' });
  }

  const getCounts = () =>
    countEndlessObstacles({
      grid: nextGrid,
      crates: nextCrates,
      stones: nextStones,
      frostGrid: nextFrost,
      ivyGrid: nextIvy,
      conveyors: nextConveyors,
    });

  const buildOpenCells = (avoidEdgeForStone: boolean): CellCoord[] => {
    const crateKeys = new Set(nextCrates.filter((c) => !c.opened).map((c) => cellKey(c.row, c.col)));
    const stoneKeys = new Set(nextStones.filter((s) => !s.cleared).map((s) => cellKey(s.row, s.col)));
    const open: CellCoord[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const k = cellKey(r, c);
        if (crateKeys.has(k) || stoneKeys.has(k)) continue;
        if ((nextFrost[r]?.[c] ?? 0) > 0) continue;
        if ((nextIvy[r]?.[c] ?? 0) > 0) continue;
        const tile = nextGrid[r]?.[c];
        if (!tile) continue;
        if (tile.special !== 'none' || tile.isCollectible || (tile.chainHp ?? 0) > 0) continue;
        if (avoidEdgeForStone) {
          if (isCornerCoord(r, c, rows, cols)) continue;
          if (hasAdjacentStone(nextStones, r, c)) continue;
          // Keep top row free so gravity refill feels unobstructed
          if (r === 0) continue;
        }
        open.push({ row: r, col: c });
      }
    }
    return open;
  };

  const buildBlocked = () => {
    const b = new Set<string>();
    for (const s of nextStones) {
      if (!s.cleared) b.add(cellKey(s.row, s.col));
    }
    return b;
  };

  const tryPlaceType = (type: Exclude<EndlessObstacleType, 'conveyor'>): boolean => {
    const counts = getCounts();
    if (counts.total >= phaseConfig.maxActiveObstacles) return false;
    if (counts[type] >= phaseConfig.caps[type]) return false;

    const candidates = buildOpenCells(type === 'stone' || type === 'crate');
    if (candidates.length === 0) return false;

    // Shuffle candidate probe order up to 8 tries for fairness
    const maxTries = Math.min(8, candidates.length);
    for (let t = 0; t < maxTries; t++) {
      const idx = Math.floor(rng() * candidates.length);
      const coord = candidates.splice(idx, 1)[0];
      const hp: 1 | 2 = rng() < phaseConfig.heavyHpChance ? 2 : 1;

      if (type === 'frost') {
        const fg = ensureFrost();
        fg[coord.row][coord.col] = hp;
        spawned.push({ type: 'frost', coord, hp });
        return true;
      }

      if (type === 'ivy') {
        const ig = ensureIvy();
        // Keep ivy count strictly capped
        if (countIvyCells(ig) >= phaseConfig.caps.ivy) return false;
        ig[coord.row][coord.col] = hp;
        spawned.push({ type: 'ivy', coord, hp });
        return true;
      }

      if (type === 'crate') {
        // Avoid placing crates where they trap a corner or sit on conveyor rows when possible
        const onConveyor = nextConveyors.some((cv) => cv.row === coord.row);
        if (onConveyor && candidates.length > 0) continue;
        const cs = ensureCrates();
        cs.push({
          id: `endless_crate_${endlessObstacleIdSeq++}`,
          furnitureId: `endless_bonus_${endlessObstacleIdSeq}`,
          row: coord.row,
          col: coord.col,
          hp,
          maxHp: hp,
          opened: false,
          isReplayToken: false,
        });
        spawned.push({ type: 'crate', coord, hp });
        return true;
      }

      if (type === 'chain') {
        const gr = ensureGrid();
        const tile = gr[coord.row][coord.col];
        if (!tile) continue;
        tile.chainHp = hp;
        if (findValidMove(gr, buildBlocked())) {
          spawned.push({ type: 'chain', coord, hp });
          return true;
        }
        // Roll back if chaining this tile eliminated the last valid swap
        tile.chainHp = 0;
        continue;
      }

      if (type === 'stone') {
        const onConveyor = nextConveyors.some((cv) => cv.row === coord.row);
        if (onConveyor) continue;
        const st = ensureStones();
        const candidateStone: StoneState = {
          id: `endless_stone_${endlessObstacleIdSeq++}`,
          row: coord.row,
          col: coord.col,
          hp,
          maxHp: hp,
          cleared: false,
        };
        st.push(candidateStone);
        if (findValidMove(nextGrid, buildBlocked())) {
          spawned.push({ type: 'stone', coord, hp });
          return true;
        }
        // Roll back if placing stone soft-locks the board
        st.pop();
        continue;
      }
    }
    return false;
  };

  // First honor any forced types (e.g., on phase transition so new mechanics appear right away)
  const queueTypes = (params.forcedTypes ?? []).filter(
    (t): t is Exclude<EndlessObstacleType, 'conveyor'> => t !== 'conveyor'
  );
  for (const forced of queueTypes) {
    tryPlaceType(forced);
  }

  // Fill remaining slots up to waveSpawnCount using weighted random selection
  const remaining = Math.max(0, phaseConfig.waveSpawnCount - spawned.filter((s) => s.type !== 'conveyor').length);
  for (let i = 0; i < remaining; i++) {
    const counts = getCounts();
    if (counts.total >= phaseConfig.maxActiveObstacles) break;
    const weighted: Array<{ type: Exclude<EndlessObstacleType, 'conveyor'>; weight: number }> = [];
    for (const [k, w] of Object.entries(phaseConfig.obstacleWeights)) {
      const type = k as Exclude<EndlessObstacleType, 'conveyor'>;
      if (w && w > 0 && counts[type] < phaseConfig.caps[type]) {
        weighted.push({ type, weight: w });
      }
    }
    const pick = pickWeightedObstacle(weighted, rng);
    if (!pick) break;
    tryPlaceType(pick);
  }

  if (spawned.length === 0 && !conveyorsChanged) {
    return { snapshot: params.snapshot, spawned: [], conveyorsChanged: false };
  }

  return {
    snapshot: {
      grid: nextGrid,
      crates: nextCrates,
      stones: nextStones,
      frostGrid: nextFrost,
      ivyGrid: nextIvy,
      conveyors: nextConveyors,
    },
    spawned,
    conveyorsChanged,
  };
}

export interface EndlessChallenge {
  id: number;
  kind: EndlessChallengeKind;
  target: number;
  progress: number;
  bonusPoints: number;
  phaseAtStart: number;
  /** Tracks distinct obstacle types cleared inside a `clear_obstacle_mix` challenge */
  obstacleTypesHit: Exclude<EndlessObstacleType, 'conveyor'>[];
  completed: boolean;
}

export interface EndlessChallengeEvent {
  tilesCleared?: number;
  specialsCreated?: number;
  maxComboDepth?: number;
  comboSteps?: number;
  specialCombos?: number;
  scoreEarned?: number;
  frostCleared?: number;
  cratesOpened?: number;
  chainsBroken?: number;
  stonesCleared?: number;
  ivyCleared?: number;
}

let challengeIdSeq = 1;
export function resetEndlessChallengeIdSeq(start = 1): void {
  challengeIdSeq = start;
}

/** Generates a fair, phase-scaled optional Endless challenge matched to actually available mechanics. */
export function generateEndlessChallenge(params: {
  phaseConfig: EndlessPhaseConfig;
  obstacles: EndlessObstacleCounts;
  excludeKind?: EndlessChallengeKind;
  rng?: () => number;
}): EndlessChallenge {
  const rng = params.rng ?? Math.random;
  const { phaseConfig, obstacles } = params;
  const p = phaseConfig.phase;

  const hasAnyObstacle =
    obstacles.total > 0 || phaseConfig.unlockedObstacles.some((o) => o !== 'conveyor');
  const unlockedNonConveyorCount = phaseConfig.unlockedObstacles.filter((o) => o !== 'conveyor').length;
  const hasObstacleVariety = obstacles.distinctTypes >= 2 || unlockedNonConveyorCount >= 3;

  const pool: Array<{ kind: EndlessChallengeKind; weight: number }> = [
    { kind: 'clear_tiles', weight: 22 },
    { kind: 'create_specials', weight: 20 },
    { kind: 'trigger_combo', weight: 18 },
    { kind: 'score_burst', weight: 18 },
  ];

  if (p >= 2) {
    pool.push({ kind: 'special_combo', weight: 12 });
  }
  if (hasAnyObstacle) {
    pool.push({ kind: 'clear_obstacles', weight: 24 });
  }
  if (hasObstacleVariety && p >= 3) {
    pool.push({ kind: 'clear_obstacle_mix', weight: 18 });
  }

  let filtered = params.excludeKind ? pool.filter((item) => item.kind !== params.excludeKind) : pool;
  if (filtered.length === 0) filtered = pool;

  const totalWeight = filtered.reduce((acc, item) => acc + item.weight, 0);
  let roll = rng() * totalWeight;
  let picked: EndlessChallengeKind = filtered[0].kind;
  for (const item of filtered) {
    roll -= item.weight;
    if (roll <= 0) {
      picked = item.kind;
      break;
    }
  }

  const bonusScale = Math.min(3, 1 + (p - 1) * 0.25);

  let target = 24;
  let bonusPoints = Math.round(450 * bonusScale);

  switch (picked) {
    case 'clear_tiles':
      target = Math.min(80, 22 + (p - 1) * 6);
      bonusPoints = Math.round(400 * bonusScale);
      break;
    case 'create_specials':
      target = Math.min(8, 2 + Math.floor((p - 1) / 2));
      bonusPoints = Math.round(550 * bonusScale);
      break;
    case 'trigger_combo':
      target = Math.min(10, 3 + Math.floor((p - 1) / 2));
      bonusPoints = Math.round(500 * bonusScale);
      break;
    case 'special_combo':
      target = Math.min(4, 1 + Math.floor((p - 2) / 3));
      bonusPoints = Math.round(700 * bonusScale);
      break;
    case 'score_burst':
      target = Math.round((1500 + (p - 1) * 900) / 100) * 100;
      bonusPoints = Math.round(500 * bonusScale);
      break;
    case 'clear_obstacles':
      target = Math.min(14, 3 + Math.floor(p * 0.9));
      bonusPoints = Math.round(600 * bonusScale);
      break;
    case 'clear_obstacle_mix':
      // Require clearing across at least 2 distinct obstacle types
      target = 2;
      bonusPoints = Math.round(750 * bonusScale);
      break;
  }

  return {
    id: challengeIdSeq++,
    kind: picked,
    target,
    progress: 0,
    bonusPoints,
    phaseAtStart: p,
    obstacleTypesHit: [],
    completed: false,
  };
}

/** Applies genuine gameplay events to the active Endless challenge. Never mutates input. */
export function advanceEndlessChallenge(
  challenge: EndlessChallenge | null,
  event: EndlessChallengeEvent
): {
  next: EndlessChallenge | null;
  justCompleted: boolean;
  rewardBonus: number;
} {
  if (!challenge || challenge.completed) {
    return { next: challenge, justCompleted: false, rewardBonus: 0 };
  }

  let delta = 0;
  let nextTypes = challenge.obstacleTypesHit;

  const totalObstaclesCleared =
    (event.frostCleared ?? 0) +
    (event.cratesOpened ?? 0) +
    (event.chainsBroken ?? 0) +
    (event.stonesCleared ?? 0) +
    (event.ivyCleared ?? 0);

  switch (challenge.kind) {
    case 'clear_tiles':
      delta = Math.max(0, Math.round(event.tilesCleared ?? 0));
      break;
    case 'create_specials':
      delta = Math.max(0, Math.round(event.specialsCreated ?? 0));
      break;
    case 'trigger_combo':
      delta = Math.max(0, Math.round(event.comboSteps ?? 0));
      if (delta === 0 && (event.maxComboDepth ?? 0) >= 2) {
        delta = 1;
      }
      break;
    case 'special_combo':
      delta = Math.max(0, Math.round(event.specialCombos ?? 0));
      break;
    case 'score_burst':
      delta = Math.max(0, Math.round(event.scoreEarned ?? 0));
      break;
    case 'clear_obstacles':
      delta = totalObstaclesCleared;
      break;
    case 'clear_obstacle_mix': {
      const hitSet = new Set(challenge.obstacleTypesHit);
      const before = hitSet.size;
      if ((event.frostCleared ?? 0) > 0) hitSet.add('frost');
      if ((event.cratesOpened ?? 0) > 0) hitSet.add('crate');
      if ((event.chainsBroken ?? 0) > 0) hitSet.add('chain');
      if ((event.stonesCleared ?? 0) > 0) hitSet.add('stone');
      if ((event.ivyCleared ?? 0) > 0) hitSet.add('ivy');
      if (hitSet.size > before) {
        nextTypes = Array.from(hitSet);
        delta = hitSet.size - before;
      }
      break;
    }
  }

  if (delta <= 0) {
    return { next: challenge, justCompleted: false, rewardBonus: 0 };
  }

  const nextProgress = Math.min(challenge.target, challenge.progress + delta);
  const completed = nextProgress >= challenge.target;
  return {
    next: {
      ...challenge,
      progress: nextProgress,
      obstacleTypesHit: nextTypes,
      completed,
    },
    justCompleted: completed,
    rewardBonus: completed ? challenge.bonusPoints : 0,
  };
}

/**
 * Calculates extra Endless-only milestone bonus points for obstacle clearing, special combos,
 * and phase score scaling. Always applied strictly once per gameplay event.
 */
export function calculateEndlessBonusPoints(params: {
  phaseConfig: EndlessPhaseConfig;
  specialsCreated?: number;
  specialCombos?: number;
  frostCleared?: number;
  chainsBroken?: number;
  ivyCleared?: number;
}): number {
  const rawBonus =
    (params.specialsCreated ?? 0) * 90 +
    (params.specialCombos ?? 0) * 180 +
    (params.frostCleared ?? 0) * 120 +
    (params.chainsBroken ?? 0) * 110 +
    (params.ivyCleared ?? 0) * 140;
  if (rawBonus <= 0) return 0;
  return Math.round(rawBonus * params.phaseConfig.scoreBonusMultiplier);
}

/** Cosmetic milestone badges for Endless Mode (never grants unlimited currency or furniture). */
export interface EndlessBadgeDef {
  id: string;
  titleKey:
    | 'endlessBadgePhase3'
    | 'endlessBadgePhase5'
    | 'endlessBadgeBeyond'
    | 'endlessBadgeHunter'
    | 'endlessBadgeChallenger'
    | 'endlessBadgeCombo';
  isEarned: (progress: Pick<PersistedProgress, 'endlessBestScore' | 'endlessBestCombo' | 'endlessStats'>) => boolean;
}

export const ENDLESS_BADGES: readonly EndlessBadgeDef[] = [
  {
    id: 'endless_phase_3',
    titleKey: 'endlessBadgePhase3',
    isEarned: (p) => (p.endlessStats?.highestPhase ?? 1) >= 3 || p.endlessBestScore >= 7500,
  },
  {
    id: 'endless_phase_5',
    titleKey: 'endlessBadgePhase5',
    isEarned: (p) => (p.endlessStats?.highestPhase ?? 1) >= 5 || p.endlessBestScore >= 30000,
  },
  {
    id: 'endless_beyond',
    titleKey: 'endlessBadgeBeyond',
    isEarned: (p) => (p.endlessStats?.highestPhase ?? 1) >= 6 || p.endlessBestScore >= 50000,
  },
  {
    id: 'endless_obstacles_50',
    titleKey: 'endlessBadgeHunter',
    isEarned: (p) => (p.endlessStats?.totalObstaclesCleared ?? 0) >= 50,
  },
  {
    id: 'endless_challenges_10',
    titleKey: 'endlessBadgeChallenger',
    isEarned: (p) => (p.endlessStats?.totalChallengesCompleted ?? 0) >= 10,
  },
  {
    id: 'endless_combo_6',
    titleKey: 'endlessBadgeCombo',
    isEarned: (p) => p.endlessBestCombo >= 6,
  },
];

export function getEarnedEndlessBadges(
  progress: Pick<PersistedProgress, 'endlessBestScore' | 'endlessBestCombo' | 'endlessStats'>
): EndlessBadgeDef[] {
  return ENDLESS_BADGES.filter((b) => b.isEarned(progress));
}

export function sanitizeEndlessStats(raw: unknown): EndlessStats {
  const obj = raw && typeof raw === 'object' ? (raw as Partial<EndlessStats>) : {};
  const posInt = (v: unknown, min = 0) =>
    typeof v === 'number' && Number.isFinite(v) ? Math.max(min, Math.round(v)) : min;
  return {
    highestPhase: posInt(obj.highestPhase, 1),
    totalObstaclesCleared: posInt(obj.totalObstaclesCleared, 0),
    totalChallengesCompleted: posInt(obj.totalChallengesCompleted, 0),
    totalSpecialsCreated: posInt(obj.totalSpecialsCreated, 0),
    totalSpecialCombos: posInt(obj.totalSpecialCombos, 0),
    longestRunMoves: posInt(obj.longestRunMoves, 0),
  };
}
