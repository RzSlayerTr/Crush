import { ALL_GEM_COLORS } from './catalog';
import { getT } from './i18n';
import {
  CellCoord,
  ConveyorDef,
  CrateState,
  ElementType,
  ElementalFusionResult,
  GameOutcome,
  GemColor,
  Language,
  LevelDef,
  MatchGroup,
  SpecialType,
  StoneState,
  Tile,
} from './types';

let nextTileId = 1;

export function resetTileIdCounter(start = 1): void {
  nextTileId = start;
}

export function allocTileId(): number {
  return nextTileId++;
}

export function pickRandomColor(numColors: number, rng: () => number = Math.random): GemColor {
  const poolSize = Math.max(3, Math.min(numColors, ALL_GEM_COLORS.length));
  const idx = Math.floor(rng() * poolSize);
  return ALL_GEM_COLORS[idx];
}

export function cloneGrid(grid: (Tile | null)[][]): (Tile | null)[][] {
  return grid.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

export function isAdjacent(a: CellCoord, b: CellCoord): boolean {
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col) === 1;
}

export function cellKey(row: number, col: number): string {
  return `${row},${col}`;
}

export function parseCellKey(key: string): CellCoord {
  const [r, c] = key.split(',').map(Number);
  return { row: r, col: c };
}

export function buildHoleSet(level: Pick<LevelDef, 'holes'>): Set<string> {
  const set = new Set<string>();
  for (const h of level.holes ?? []) {
    set.add(cellKey(h.row, h.col));
  }
  return set;
}

export function buildBlockedSet(holeSet: Set<string>, stones: StoneState[]): Set<string> {
  const blocked = new Set<string>(holeSet);
  for (const s of stones) {
    if (!s.cleared) blocked.add(cellKey(s.row, s.col));
  }
  return blocked;
}

export function canSwapCells(
  grid: (Tile | null)[][],
  blockedSet: Set<string>,
  a: CellCoord,
  b: CellCoord
): boolean {
  if (!isAdjacent(a, b)) return false;
  if (blockedSet.has(cellKey(a.row, a.col)) || blockedSet.has(cellKey(b.row, b.col))) {
    return false;
  }
  const tileA = grid[a.row]?.[a.col];
  const tileB = grid[b.row]?.[b.col];
  if (!tileA || !tileB) return false;
  if ((tileA.chainHp ?? 0) > 0 || (tileB.chainHp ?? 0) > 0) return false;
  return true;
}

/**
 * Finds all horizontal and vertical runs of length >= 3, merges intersecting runs of the same
 * color into match groups, and assigns special block rewards (4-line => line blaster,
 * 5+ or L/T cluster => rainbow bomb).
 */
export function findMatches(
  grid: (Tile | null)[][],
  preferredAnchors: CellCoord[] = []
): MatchGroup[] {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;

  interface Run {
    cells: CellCoord[];
    orientation: 'h' | 'v';
    color: GemColor;
  }

  const runs: Run[] = [];

  // Horizontal runs
  for (let r = 0; r < rows; r++) {
    let c = 0;
    while (c < cols) {
      const tile = grid[r][c];
      if (!tile || tile.special === 'rainbow') {
        c++;
        continue;
      }
      let end = c + 1;
      while (
        end < cols &&
        grid[r][end] &&
        grid[r][end]!.special !== 'rainbow' &&
        grid[r][end]!.color === tile.color
      ) {
        end++;
      }
      const len = end - c;
      if (len >= 3) {
        const cells: CellCoord[] = [];
        for (let k = c; k < end; k++) cells.push({ row: r, col: k });
        runs.push({ cells, orientation: 'h', color: tile.color });
      }
      c = end;
    }
  }

  // Vertical runs
  for (let c = 0; c < cols; c++) {
    let r = 0;
    while (r < rows) {
      const tile = grid[r][c];
      if (!tile || tile.special === 'rainbow') {
        r++;
        continue;
      }
      let end = r + 1;
      while (
        end < rows &&
        grid[end][c] &&
        grid[end][c]!.special !== 'rainbow' &&
        grid[end][c]!.color === tile.color
      ) {
        end++;
      }
      const len = end - r;
      if (len >= 3) {
        const cells: CellCoord[] = [];
        for (let k = r; k < end; k++) cells.push({ row: k, col: c });
        runs.push({ cells, orientation: 'v', color: tile.color });
      }
      r = end;
    }
  }

  if (runs.length === 0) return [];

  // Merge intersecting runs of the same color via union-find
  const parent = runs.map((_, i) => i);
  const find = (i: number): number => {
    while (parent[i] !== i) {
      parent[i] = parent[parent[i]];
      i = parent[i];
    }
    return i;
  };
  const union = (a: number, b: number) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent[ra] = rb;
  };

  for (let i = 0; i < runs.length; i++) {
    const setI = new Set(runs[i].cells.map((p) => cellKey(p.row, p.col)));
    for (let j = i + 1; j < runs.length; j++) {
      if (runs[i].color !== runs[j].color) continue;
      if (runs[j].cells.some((p) => setI.has(cellKey(p.row, p.col)))) {
        union(i, j);
      }
    }
  }

  const buckets = new Map<number, Run[]>();
  for (let i = 0; i < runs.length; i++) {
    const root = find(i);
    if (!buckets.has(root)) buckets.set(root, []);
    buckets.get(root)!.push(runs[i]);
  }

  const groups: MatchGroup[] = [];
  for (const bucketRuns of buckets.values()) {
    const cellMap = new Map<string, CellCoord>();
    let maxRunLen = 0;
    let hasH = false;
    let hasV = false;

    for (const run of bucketRuns) {
      if (run.cells.length > maxRunLen) maxRunLen = run.cells.length;
      if (run.orientation === 'h') hasH = true;
      if (run.orientation === 'v') hasV = true;
      for (const cell of run.cells) {
        cellMap.set(cellKey(cell.row, cell.col), cell);
      }
    }

    const cells = Array.from(cellMap.values());
    const orientation: 'h' | 'v' | 'cluster' = hasH && hasV ? 'cluster' : hasH ? 'h' : 'v';

    let spawnSpecial: SpecialType = 'none';
    if (maxRunLen >= 5 || (hasH && hasV && cells.length >= 5)) {
      spawnSpecial = 'rainbow';
    } else if (maxRunLen === 4) {
      spawnSpecial = orientation === 'h' ? 'line_h' : 'line_v';
    }

    let anchor = cells[Math.floor(cells.length / 2)];
    for (const pref of preferredAnchors) {
      if (cellMap.has(cellKey(pref.row, pref.col))) {
        anchor = pref;
        break;
      }
    }

    groups.push({
      cells,
      orientation,
      color: bucketRuns[0].color,
      spawnSpecial,
      anchor,
    });
  }

  return groups;
}

export function findMostCommonColor(grid: (Tile | null)[][]): GemColor {
  const counts = new Map<GemColor, number>();
  for (const row of grid) {
    for (const tile of row) {
      if (tile && tile.special !== 'rainbow') {
        counts.set(tile.color, (counts.get(tile.color) ?? 0) + 1);
      }
    }
  }
  let best: GemColor = 'sapphire';
  let bestCount = -1;
  for (const [color, count] of counts.entries()) {
    if (count > bestCount) {
      best = color;
      bestCount = count;
    }
  }
  return best;
}

export function expandSpecialClears(
  grid: (Tile | null)[][],
  initialKeys: Set<string>,
  rainbowTargetColor?: GemColor
): {
  clearedKeys: Set<string>;
  beams: Array<{ type: 'row' | 'col'; index: number; color: GemColor }>;
} {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const cleared = new Set<string>(initialKeys);
  const triggered = new Set<string>();
  const beams: Array<{ type: 'row' | 'col'; index: number; color: GemColor }> = [];
  const queue = Array.from(initialKeys);

  while (queue.length > 0) {
    const key = queue.shift()!;
    if (triggered.has(key)) continue;
    const { row, col } = parseCellKey(key);
    const tile = grid[row]?.[col];
    if (!tile || tile.special === 'none') continue;

    triggered.add(key);

    if (tile.special === 'line_h') {
      beams.push({ type: 'row', index: row, color: tile.color });
      for (let c = 0; c < cols; c++) {
        const k = cellKey(row, c);
        if (!cleared.has(k)) {
          cleared.add(k);
          queue.push(k);
        }
      }
    } else if (tile.special === 'line_v') {
      beams.push({ type: 'col', index: col, color: tile.color });
      for (let r = 0; r < rows; r++) {
        const k = cellKey(r, col);
        if (!cleared.has(k)) {
          cleared.add(k);
          queue.push(k);
        }
      }
    } else if (tile.special === 'rainbow') {
      const targetColor = rainbowTargetColor ?? findMostCommonColor(grid);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const t = grid[r][c];
          if (t && t.color === targetColor) {
            const k = cellKey(r, c);
            if (!cleared.has(k)) {
              cleared.add(k);
              queue.push(k);
            }
          }
        }
      }
    }
  }

  return { clearedKeys: cleared, beams };
}

export function getSpecialSwapBlast(
  grid: (Tile | null)[][],
  a: CellCoord,
  b: CellCoord,
  lang: Language = 'en'
): {
  clearedKeys: Set<string>;
  beams: Array<{ type: 'row' | 'col'; index: number; color: GemColor }>;
  comboLabel: string;
} | null {
  const t = getT(lang);
  const tileA = grid[a.row]?.[a.col];
  const tileB = grid[b.row]?.[b.col];
  if (!tileA || !tileB) return null;

  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const aIsRainbow = tileA.special === 'rainbow';
  const bIsRainbow = tileB.special === 'rainbow';
  const aIsLine = tileA.special === 'line_h' || tileA.special === 'line_v';
  const bIsLine = tileB.special === 'line_h' || tileB.special === 'line_v';

  if (aIsRainbow && bIsRainbow) {
    const all = new Set<string>();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        all.add(cellKey(r, c));
      }
    }
    return {
      clearedKeys: all,
      beams: [
        { type: 'row', index: b.row, color: 'amethyst' },
        { type: 'col', index: b.col, color: 'sapphire' },
      ],
      comboLabel: t.specialGrandDesign,
    };
  }

  if ((aIsRainbow && bIsLine) || (bIsRainbow && aIsLine)) {
    const targetColor = aIsLine ? tileA.color : tileB.color;
    const seeds = new Set<string>([cellKey(a.row, a.col), cellKey(b.row, b.col)]);
    const beams: Array<{ type: 'row' | 'col'; index: number; color: GemColor }> = [
      { type: 'row', index: b.row, color: targetColor },
      { type: 'col', index: b.col, color: targetColor },
    ];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const t = grid[r][c];
        if (t && (t.color === targetColor || r === b.row || c === b.col)) {
          seeds.add(cellKey(r, c));
        }
      }
    }
    const expanded = expandSpecialClears(grid, seeds, targetColor);
    return {
      clearedKeys: expanded.clearedKeys,
      beams: [...beams, ...expanded.beams],
      comboLabel: t.specialStyleSweep,
    };
  }

  if (aIsRainbow || bIsRainbow) {
    const targetColor = aIsRainbow ? tileB.color : tileA.color;
    const seeds = new Set<string>([cellKey(a.row, a.col), cellKey(b.row, b.col)]);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const t = grid[r][c];
        if (t && t.color === targetColor) {
          seeds.add(cellKey(r, c));
        }
      }
    }
    const expanded = expandSpecialClears(grid, seeds, targetColor);
    return {
      clearedKeys: expanded.clearedKeys,
      beams: expanded.beams,
      comboLabel: t.specialDecorBurst,
    };
  }

  if (aIsLine && bIsLine) {
    const seeds = new Set<string>([cellKey(a.row, a.col), cellKey(b.row, b.col)]);
    for (let c = 0; c < cols; c++) seeds.add(cellKey(b.row, c));
    for (let r = 0; r < rows; r++) seeds.add(cellKey(r, b.col));
    const expanded = expandSpecialClears(grid, seeds);
    return {
      clearedKeys: expanded.clearedKeys,
      beams: [
        { type: 'row', index: b.row, color: tileA.color },
        { type: 'col', index: b.col, color: tileB.color },
        ...expanded.beams,
      ],
      comboLabel: t.specialRoomSweep,
    };
  }

  return null;
}

export function findImpactedCrateIds(crates: CrateState[], clearedKeys: Set<string>): string[] {
  const impacted: string[] = [];
  for (const crate of crates) {
    if (crate.opened) continue;
    const hit =
      clearedKeys.has(cellKey(crate.row, crate.col)) ||
      clearedKeys.has(cellKey(crate.row - 1, crate.col)) ||
      clearedKeys.has(cellKey(crate.row + 1, crate.col)) ||
      clearedKeys.has(cellKey(crate.row, crate.col - 1)) ||
      clearedKeys.has(cellKey(crate.row, crate.col + 1));
    if (hit) impacted.push(crate.id);
  }
  return impacted;
}

export function findImpactedStoneIds(stones: StoneState[], clearedKeys: Set<string>): string[] {
  const impacted: string[] = [];
  for (const stone of stones) {
    if (stone.cleared) continue;
    const hit =
      clearedKeys.has(cellKey(stone.row, stone.col)) ||
      clearedKeys.has(cellKey(stone.row - 1, stone.col)) ||
      clearedKeys.has(cellKey(stone.row + 1, stone.col)) ||
      clearedKeys.has(cellKey(stone.row, stone.col - 1)) ||
      clearedKeys.has(cellKey(stone.row, stone.col + 1));
    if (hit) impacted.push(stone.id);
  }
  return impacted;
}

/**
 * Gravity & refill respecting board cutouts (holes) and active stone blockers.
 * Surviving tiles slide downward past empty/hole cells to rest in open playable slots.
 */
export function applyGravityAndRefill(
  grid: (Tile | null)[][],
  numColors: number,
  rng: () => number = Math.random,
  blockedSet: Set<string> = new Set()
): (Tile | null)[][] {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const next: (Tile | null)[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => null)
  );

  for (let c = 0; c < cols; c++) {
    const playableRows: number[] = [];
    for (let r = rows - 1; r >= 0; r--) {
      if (!blockedSet.has(cellKey(r, c))) {
        playableRows.push(r);
      }
    }

    const survivors: Array<{ tile: Tile; originalRow: number }> = [];
    for (const r of playableRows) {
      const tile = grid[r][c];
      if (tile) {
        survivors.push({ tile, originalRow: r });
      }
    }

    let idx = 0;
    for (const targetRow of playableRows) {
      if (idx < survivors.length) {
        const s = survivors[idx];
        next[targetRow][c] = {
          ...s.tile,
          isNew: false,
          fallDistance: Math.max(0, targetRow - s.originalRow),
        };
      } else {
        next[targetRow][c] = {
          id: allocTileId(),
          color: pickRandomColor(numColors, rng),
          special: 'none',
          isNew: true,
          fallDistance: playableRows.length - idx,
        };
      }
      idx++;
    }
  }

  return next;
}

export function findValidMove(
  grid: (Tile | null)[][],
  blockedSet: Set<string> = new Set()
): [CellCoord, CellCoord] | null {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;

  const tryPair = (a: CellCoord, b: CellCoord): boolean => {
    if (!canSwapCells(grid, blockedSet, a, b)) return false;
    if (getSpecialSwapBlast(grid, a, b) !== null) return true;

    const copy = cloneGrid(grid);
    const tA = copy[a.row][a.col];
    const tB = copy[b.row][b.col];
    copy[a.row][a.col] = tB;
    copy[b.row][b.col] = tA;
    return findMatches(copy).length > 0;
  };

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (c + 1 < cols && tryPair({ row: r, col: c }, { row: r, col: c + 1 })) {
        return [
          { row: r, col: c },
          { row: r, col: c + 1 },
        ];
      }
      if (r + 1 < rows && tryPair({ row: r, col: c }, { row: r + 1, col: c })) {
        return [
          { row: r, col: c },
          { row: r + 1, col: c },
        ];
      }
    }
  }

  return null;
}

export function createInitialStones(level: LevelDef): StoneState[] {
  return (level.stones ?? []).map((def, idx) => ({
    id: `stone_${level.id}_${idx}`,
    row: def.row,
    col: def.col,
    hp: def.hp,
    maxHp: def.hp,
    cleared: false,
  }));
}

export function createInitialGrid(
  level: Pick<LevelDef, 'rows' | 'cols' | 'numColors' | 'holes' | 'stones' | 'chains'>,
  rng: () => number = Math.random
): (Tile | null)[][] {
  const { rows, cols, numColors } = level;
  const holeSet = buildHoleSet(level);
  const stoneSet = new Set<string>((level.stones ?? []).map((s) => cellKey(s.row, s.col)));
  const chainSet = new Set<string>((level.chains ?? []).map((c) => cellKey(c.row, c.col)));
  const blockedSet = new Set<string>([...holeSet, ...stoneSet]);

  for (let attempt = 0; attempt < 30; attempt++) {
    const grid: (Tile | null)[][] = [];
    for (let r = 0; r < rows; r++) {
      const row: (Tile | null)[] = [];
      for (let c = 0; c < cols; c++) {
        const k = cellKey(r, c);
        if (blockedSet.has(k)) {
          row.push(null);
          continue;
        }
        let color = pickRandomColor(numColors, rng);
        let guard = 0;
        while (
          guard < 24 &&
          ((c >= 2 && row[c - 1]?.color === color && row[c - 2]?.color === color) ||
            (r >= 2 && grid[r - 1][c]?.color === color && grid[r - 2][c]?.color === color))
        ) {
          color = pickRandomColor(numColors, rng);
          guard++;
        }
        row.push({
          id: allocTileId(),
          color,
          special: 'none',
          isNew: false,
          fallDistance: 0,
          chainHp: chainSet.has(k) ? 1 : 0,
        });
      }
      grid.push(row);
    }

    if (findMatches(grid).length === 0 && findValidMove(grid, blockedSet) !== null) {
      return grid;
    }
  }

  return createSimpleNoMatchGrid(rows, cols, numColors, blockedSet, chainSet);
}

function createSimpleNoMatchGrid(
  rows: number,
  cols: number,
  numColors: number,
  blockedSet: Set<string>,
  chainSet: Set<string>
): (Tile | null)[][] {
  const grid: (Tile | null)[][] = [];
  for (let r = 0; r < rows; r++) {
    const row: (Tile | null)[] = [];
    for (let c = 0; c < cols; c++) {
      const k = cellKey(r, c);
      if (blockedSet.has(k)) {
        row.push(null);
        continue;
      }
      const color = ALL_GEM_COLORS[(r * 2 + c) % numColors];
      row.push({
        id: allocTileId(),
        color,
        special: 'none',
        isNew: false,
        fallDistance: 0,
        chainHp: chainSet.has(k) ? 1 : 0,
      });
    }
    grid.push(row);
  }
  return grid;
}

export function shuffleGrid(
  grid: (Tile | null)[][],
  numColors: number,
  rng: () => number = Math.random,
  blockedSet: Set<string> = new Set()
): (Tile | null)[][] {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;

  for (let attempt = 0; attempt < 25; attempt++) {
    const copy = cloneGrid(grid);
    const regularPositions: CellCoord[] = [];
    const regularColors: GemColor[] = [];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (blockedSet.has(cellKey(r, c))) continue;
        const t = copy[r][c];
        if (!t) {
          copy[r][c] = {
            id: allocTileId(),
            color: pickRandomColor(numColors, rng),
            special: 'none',
          };
        } else if (t.special === 'none' && (t.chainHp ?? 0) === 0) {
          regularPositions.push({ row: r, col: c });
          regularColors.push(t.color);
        }
      }
    }

    for (let i = regularColors.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [regularColors[i], regularColors[j]] = [regularColors[j], regularColors[i]];
    }

    regularPositions.forEach((pos, idx) => {
      const t = copy[pos.row][pos.col];
      if (t) {
        t.color = regularColors[idx];
        t.isNew = false;
        t.fallDistance = 0;
      }
    });

    if (findMatches(copy).length === 0 && findValidMove(copy, blockedSet) !== null) {
      return copy;
    }
  }

  // Deterministic fallback: rebuild regular cells with zero initial matches and force one swappable match
  const fallback = cloneGrid(grid);
  const safeColors = Math.max(3, Math.min(numColors, ALL_GEM_COLORS.length));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (blockedSet.has(cellKey(r, c))) continue;
      const t = fallback[r][c];
      if (t && (t.special !== 'none' || (t.chainHp ?? 0) > 0)) continue;
      fallback[r][c] = {
        id: t?.id ?? allocTileId(),
        color: ALL_GEM_COLORS[(r * 2 + c) % safeColors],
        special: 'none',
        isNew: false,
        fallDistance: 0,
        chainHp: 0,
      };
    }
  }

  // If no valid move yet, craft a clean horizontal L-hook swap (A, A, B) with A adjacent to B
  if (findValidMove(fallback, blockedSet) === null) {
    const targetColor = ALL_GEM_COLORS[0];
    const altColor = ALL_GEM_COLORS[1];
    outer: for (let r = 0; r < rows; r++) {
      for (let c = 0; c + 3 < cols; c++) {
        const coords: CellCoord[] = [
          { row: r, col: c },
          { row: r, col: c + 1 },
          { row: r, col: c + 2 },
          { row: r, col: c + 3 },
        ];
        const usable = coords.every((pt) => {
          const cell = fallback[pt.row][pt.col];
          return (
            !blockedSet.has(cellKey(pt.row, pt.col)) &&
            cell !== null &&
            cell.special === 'none' &&
            (cell.chainHp ?? 0) === 0
          );
        });
        if (!usable) continue;
        fallback[r][c]!.color = targetColor;
        fallback[r][c + 1]!.color = targetColor;
        fallback[r][c + 2]!.color = altColor;
        fallback[r][c + 3]!.color = targetColor;
        if (findMatches(fallback).length === 0 && findValidMove(fallback, blockedSet) !== null) {
          break outer;
        }
      }
    }
  }

  return fallback;
}

export function createInitialCrates(
  level: LevelDef,
  alreadyDiscoveredIds: Set<string> = new Set(),
  isTimeAttack = false
): CrateState[] {
  return level.crates.map((def, idx) => ({
    id: `crate_${level.id}_${idx}_${def.furnitureId}`,
    furnitureId: def.furnitureId,
    row: def.row,
    col: def.col,
    hp: def.hp,
    maxHp: def.hp,
    opened: false,
    isReplayToken: isTimeAttack || alreadyDiscoveredIds.has(def.furnitureId),
  }));
}

/**
 * Shifts playable, non-blocked, non-chained tiles cyclically along each conveyor row.
 * Holes, stone blockers, and chained tiles stay anchored in place.
 */
export function shiftConveyorRows(
  grid: (Tile | null)[][],
  conveyors: ConveyorDef[] | undefined,
  blockedSet: Set<string> = new Set()
): { grid: (Tile | null)[][]; moved: boolean } {
  if (!conveyors || conveyors.length === 0) {
    return { grid, moved: false };
  }
  const next = cloneGrid(grid);
  let moved = false;

  for (const conv of conveyors) {
    const r = conv.row;
    const row = next[r];
    if (!row) continue;

    const movableCols: number[] = [];
    for (let c = 0; c < row.length; c++) {
      const tile = row[c];
      if (!tile) continue;
      if (blockedSet.has(cellKey(r, c))) continue;
      if ((tile.chainHp ?? 0) > 0) continue;
      movableCols.push(c);
    }

    if (movableCols.length < 2) continue;

    const tiles = movableCols.map((c) => row[c]);
    if (conv.direction === 'right') {
      const last = tiles.pop()!;
      tiles.unshift(last);
    } else {
      const first = tiles.shift()!;
      tiles.push(first);
    }

    movableCols.forEach((c, idx) => {
      const shifted = tiles[idx];
      if (shifted) {
        row[c] = { ...shifted, isNew: false, fallDistance: 0 };
      }
    });
    moved = true;
  }

  return { grid: next, moved };
}

export function calculateStreakMultiplier(streak: number): number {
  if (streak <= 1) return 1;
  return Math.min(3, 1 + (streak - 1) * 0.5);
}

export function calculateMatchScore(
  clearedCount: number,
  comboDepth: number,
  cratesOpenedCount: number,
  stonesClearedCount = 0,
  streakMultiplier = 1
): number {
  const base = clearedCount * 65;
  const comboMultiplier = 1 + Math.max(0, comboDepth - 1) * 0.5;
  const crateBonus = cratesOpenedCount * 350;
  const stoneBonus = stonesClearedCount * 200;
  return Math.round(base * comboMultiplier * streakMultiplier + crateBonus + stoneBonus);
}

export function calculateStars(score: number, thresholds: [number, number, number]): number {
  if (score >= thresholds[2]) return 3;
  if (score >= thresholds[1]) return 2;
  if (score >= thresholds[0]) return 1;
  return 0;
}

export function canClaimEarlyWin(score: number, thresholds: [number, number, number]): boolean {
  return score >= thresholds[0];
}

/**
 * Score-first win evaluation:
 * - Instant Perfect Win when player hits 3 stars AND opens all bonus crates.
 * - On movesLeft <= 0: won if score >= 1-star target (starThresholds[0]), else lost.
 * - While moves remain: player can keep chasing 2-3 stars or bonus crates, or Claim Win manually.
 */
export function checkLevelOutcome(
  movesLeft: number,
  crates: CrateState[],
  starThresholds: [number, number, number],
  currentScore: number
): GameOutcome {
  const allCratesOpened = crates.length === 0 || crates.every((c) => c.opened);
  const stars = calculateStars(currentScore, starThresholds);

  if (stars >= 3 && allCratesOpened) {
    return 'won';
  }
  if (movesLeft <= 0) {
    return stars >= 1 ? 'won' : 'lost';
  }
  return 'playing';
}

/**
 * Computes round duration (60–90 seconds) for "Zamana Karşı" (Time Attack) mode.
 */
export function getTimeAttackDuration(level: Pick<LevelDef, 'moves'>): number {
  return Math.max(60, Math.min(90, 56 + Math.round(level.moves * 1.15)));
}

/**
 * Returns bonus seconds earned (+2s or +3s) on special triggers, 4+ clears, or cascades.
 * Wasted or plain 3-tile swaps add 0 time.
 */
export function getTimeBonusSeconds(
  clearedCount: number,
  specialCount: number,
  comboDepth: number
): number {
  if (comboDepth >= 3 || specialCount >= 2 || clearedCount >= 7) return 3;
  if (comboDepth === 2 || specialCount === 1 || clearedCount >= 4) return 2;
  return 0;
}

export function checkTimeAttackOutcome(
  secondsLeft: number,
  crates: CrateState[],
  starThresholds: [number, number, number],
  currentScore: number
): GameOutcome {
  const allCratesOpened = crates.length === 0 || crates.every((c) => c.opened);
  const stars = calculateStars(currentScore, starThresholds);

  if (stars >= 3 && allCratesOpened) {
    return 'won';
  }
  if (secondsLeft <= 0) {
    return stars >= 1 ? 'won' : 'lost';
  }
  return 'playing';
}

/**
 * Paintbrush Booster: paints the tapped tile + adjacent playable neighbors to a single color
 * (or upgrades isolated tiles to a Rainbow Prism), guaranteeing an immediate combo burst.
 */
export function applyPaintbrushAt(
  grid: (Tile | null)[][],
  coord: CellCoord,
  blockedSet: Set<string> = new Set()
): { grid: (Tile | null)[][]; paintedKeys: Set<string>; targetColor: GemColor } | null {
  const center = grid[coord.row]?.[coord.col];
  if (!center || blockedSet.has(cellKey(coord.row, coord.col))) return null;

  const next = cloneGrid(grid);
  const targetColor = center.special === 'rainbow' ? findMostCommonColor(grid) : center.color;
  const paintedKeys = new Set<string>([cellKey(coord.row, coord.col)]);

  const dirs = [
    { dr: -1, dc: 0 },
    { dr: 1, dc: 0 },
    { dr: 0, dc: -1 },
    { dr: 0, dc: 1 },
  ];

  for (const { dr, dc } of dirs) {
    const nr = coord.row + dr;
    const nc = coord.col + dc;
    const k = cellKey(nr, nc);
    if (blockedSet.has(k)) continue;
    const neighbor = next[nr]?.[nc];
    if (!neighbor || (neighbor.chainHp ?? 0) > 0) continue;
    neighbor.color = targetColor;
    paintedKeys.add(k);
  }

  if (paintedKeys.size < 3) {
    next[coord.row][coord.col] = {
      ...center,
      color: targetColor,
      special: 'rainbow',
      chainHp: 0,
    };
  } else {
    next[coord.row][coord.col] = {
      ...center,
      color: targetColor,
      chainHp: 0,
    };
  }

  return { grid: next, paintedKeys, targetColor };
}

export function getElementForColor(color: GemColor): ElementType {
  switch (color) {
    case 'ruby':
      return 'fire';
    case 'sapphire':
      return 'water';
    case 'emerald':
      return 'earth';
    case 'teal':
      return 'air';
    case 'amber':
    case 'amethyst':
    default:
      return 'ether';
  }
}

export function getElementalBoosterTitle(
  color: GemColor,
  special: SpecialType,
  lang: 'tr' | 'en'
): string {
  if (special === 'rainbow') {
    return lang === 'tr' ? 'YILDIZ DEKOR!' : 'STAR DECOR!';
  }
  const el = getElementForColor(color);
  if (el === 'fire') return lang === 'tr' ? 'DEKOR KOMBO!' : 'DECOR COMBO!';
  if (el === 'water') return lang === 'tr' ? 'TASARIM PATLAMASI!' : 'STYLE BURST!';
  if (el === 'earth') return lang === 'tr' ? 'UYUMLU SERİ!' : 'MATCH STREAK!';
  if (el === 'air') return lang === 'tr' ? 'STİL DALGASI!' : 'COZY WAVE!';
  return lang === 'tr' ? 'ODA BONUSU!' : 'ROOM BONUS!';
}

export const PRIMAL_ELEMENTS: ElementType[] = ['fire', 'water', 'earth', 'air'];

/**
 * Evaluates cozy Decor Combo & Room Bonus reactions during a clear wave.
 * - Completing all 4 main decor sets unlocks the Room Bonus (+1,200 BONUS!).
 * - Matching 4+ decor pieces or cascades triggers warm Style Burst bonuses with extra clears.
 */
export function resolveElementalFusion(
  grid: (Tile | null)[][],
  matchedKeys: Set<string>,
  matchedColors: GemColor[],
  previouslyCharged: ElementType[],
  comboDepth: number,
  blockedSet: Set<string> = new Set()
): {
  nextCharged: ElementType[];
  fusion: ElementalFusionResult | null;
} {
  const waveElements = new Set<ElementType>(matchedColors.map(getElementForColor));
  const chargedSet = new Set<ElementType>(previouslyCharged);
  for (const el of waveElements) {
    if (PRIMAL_ELEMENTS.includes(el)) {
      chargedSet.add(el);
    }
  }

  // Inspect directly adjacent elemental tiles for contact sparks/pair fusions
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const touchingElements = new Set<ElementType>(waveElements);
  const candidateTargets: string[] = [];

  for (const k of matchedKeys) {
    const { row, col } = parseCellKey(k);
    const dirs = [
      { dr: -1, dc: 0 },
      { dr: 1, dc: 0 },
      { dr: 0, dc: -1 },
      { dr: 0, dc: 1 },
    ];
    for (const { dr, dc } of dirs) {
      const nr = row + dr;
      const nc = col + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      const nk = cellKey(nr, nc);
      if (matchedKeys.has(nk) || blockedSet.has(nk)) continue;
      const neighbor = grid[nr]?.[nc];
      if (neighbor) {
        touchingElements.add(getElementForColor(neighbor.color));
        candidateTargets.push(nk);
      }
    }
  }

  const pickExtraTargets = (limit: number): string[] => {
    const unique: string[] = [];
    const seen = new Set<string>();
    for (const k of candidateTargets) {
      if (!seen.has(k)) {
        seen.add(k);
        unique.push(k);
        if (unique.length >= limit) break;
      }
    }
    return unique;
  };

  const hasAllFour = PRIMAL_ELEMENTS.every((el) => chargedSet.has(el));
  if (hasAllFour) {
    return {
      nextCharged: [],
      fusion: {
        kind: 'nexus',
        titleTr: 'ODA BONUSU!',
        titleEn: 'ROOM BONUS!',
        bonusPoints: 1200,
        extraClearKeys: pickExtraTargets(5),
        accentColor: '#E8B84E',
        elementsInvolved: ['fire', 'water', 'earth', 'air'],
        isNexusChest: true,
      },
    };
  }

  // Trigger secondary decor burst on 4+ clears, cascades (combo >= 2), or multi-piece waves
  const shouldTriggerReaction = matchedKeys.size >= 4 || comboDepth >= 2 || waveElements.size >= 2;
  if (!shouldTriggerReaction) {
    return { nextCharged: Array.from(chargedSet), fusion: null };
  }

  const has = (el: ElementType) => touchingElements.has(el);
  if (has('fire') && has('water')) {
    return {
      nextCharged: Array.from(chargedSet),
      fusion: {
        kind: 'steam',
        titleTr: 'DEKOR KOMBO!',
        titleEn: 'DECOR COMBO!',
        bonusPoints: 650,
        extraClearKeys: pickExtraTargets(3),
        accentColor: '#E49B7A',
        elementsInvolved: ['fire', 'water'],
        isNexusChest: false,
      },
    };
  }
  if (has('earth') && has('water')) {
    return {
      nextCharged: Array.from(chargedSet),
      fusion: {
        kind: 'bloom',
        titleTr: 'DOĞAL UYUM!',
        titleEn: 'BOTANIC MATCH!',
        bonusPoints: 650,
        extraClearKeys: pickExtraTargets(3),
        accentColor: '#76B362',
        elementsInvolved: ['earth', 'water'],
        isNexusChest: false,
      },
    };
  }
  if (has('air') && has('fire')) {
    return {
      nextCharged: Array.from(chargedSet),
      fusion: {
        kind: 'firestorm',
        titleTr: 'TASARIM PATLAMASI!',
        titleEn: 'STYLE BURST!',
        bonusPoints: 750,
        extraClearKeys: pickExtraTargets(4),
        accentColor: '#E46C5C',
        elementsInvolved: ['air', 'fire'],
        isNexusChest: false,
      },
    };
  }
  if (has('air') && has('water')) {
    return {
      nextCharged: Array.from(chargedSet),
      fusion: {
        kind: 'cyclone',
        titleTr: 'UYUMLU SERİ!',
        titleEn: 'MATCH STREAK!',
        bonusPoints: 650,
        extraClearKeys: pickExtraTargets(3),
        accentColor: '#88BCE2',
        elementsInvolved: ['air', 'water'],
        isNexusChest: false,
      },
    };
  }
  if (has('earth') && has('fire')) {
    return {
      nextCharged: Array.from(chargedSet),
      fusion: {
        kind: 'magma',
        titleTr: 'SICAK STİL!',
        titleEn: 'WARM PALETTE!',
        bonusPoints: 750,
        extraClearKeys: pickExtraTargets(4),
        accentColor: '#D99B4E',
        elementsInvolved: ['earth', 'fire'],
        isNexusChest: false,
      },
    };
  }

  return {
    nextCharged: Array.from(chargedSet),
    fusion: {
      kind: 'firestorm',
      titleTr: 'DEKOR SERİSİ!',
      titleEn: 'STYLE STREAK!',
      bonusPoints: 650,
      extraClearKeys: pickExtraTargets(2),
      accentColor: '#E8B84E',
      elementsInvolved: Array.from(waveElements),
      isNexusChest: false,
    },
  };
}

/**
 * Clean, obstacle-free 7x7 relaxing board definition for Endless Mode (Sonsuz Mod).
 * Zero furniture crates, zero stones/chains/holes, zero move or timer cap.
 */
export function createEndlessBoardDef(): LevelDef {
  return {
    id: 0,
    houseId: 'endless',
    roomId: 'endless',
    titleKey: 'endlessMode',
    shape: 'square',
    rows: 7,
    cols: 7,
    moves: 0,
    numColors: 5,
    starThresholds: [2500, 7500, 15000],
    crates: [],
    stones: [],
    chains: [],
    holes: [],
    conveyors: [],
  };
}

/** Endless Mode never ends automatically — only when the player chooses to finish. */
export function checkEndlessOutcome(): 'playing' {
  return 'playing';
}

export interface EndlessTierInfo {
  tier: number;
  prevThreshold: number;
  nextThreshold: number;
  progressPct: number;
  labelKey: 'endlessTier1' | 'endlessTier2' | 'endlessTier3' | 'endlessTier4' | 'endlessTier5';
}

const ENDLESS_TIER_THRESHOLDS = [0, 2500, 7500, 15000, 30000, 50000];
const ENDLESS_TIER_KEYS: Array<EndlessTierInfo['labelKey']> = [
  'endlessTier1',
  'endlessTier2',
  'endlessTier3',
  'endlessTier4',
  'endlessTier5',
];

/** Computes a calm, non-stressful milestone tier bar for Endless Mode score feedback. */
export function getEndlessTier(score: number): EndlessTierInfo {
  const safe = Math.max(0, score);
  for (let i = 0; i < ENDLESS_TIER_KEYS.length - 1; i++) {
    const low = ENDLESS_TIER_THRESHOLDS[i];
    const high = ENDLESS_TIER_THRESHOLDS[i + 1];
    if (safe < high) {
      return {
        tier: i + 1,
        prevThreshold: low,
        nextThreshold: high,
        progressPct: Math.min(100, Math.round(((safe - low) / Math.max(1, high - low)) * 100)),
        labelKey: ENDLESS_TIER_KEYS[i],
      };
    }
  }
  const baseTop = ENDLESS_TIER_THRESHOLDS[ENDLESS_TIER_THRESHOLDS.length - 1];
  const step = 25000;
  const extraTiers = Math.floor(Math.max(0, safe - baseTop) / step);
  const low = baseTop + extraTiers * step;
  const high = low + step;
  return {
    tier: ENDLESS_TIER_KEYS.length + extraTiers,
    prevThreshold: low,
    nextThreshold: high,
    progressPct: Math.min(100, Math.round(((safe - low) / step) * 100)),
    labelKey: 'endlessTier5',
  };
}

