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
  LevelObjective,
  LevelObjectiveProgress,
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
      if (!tile || tile.special === 'rainbow' || tile.isCollectible) {
        c++;
        continue;
      }
      let end = c + 1;
      while (
        end < cols &&
        grid[r][end] &&
        grid[r][end]!.special !== 'rainbow' &&
        !grid[r][end]!.isCollectible &&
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
      if (!tile || tile.special === 'rainbow' || tile.isCollectible) {
        r++;
        continue;
      }
      let end = r + 1;
      while (
        end < rows &&
        grid[end][c] &&
        grid[end][c]!.special !== 'rainbow' &&
        !grid[end][c]!.isCollectible &&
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

  if (runs.length > 1) {
    for (let i = 0; i < runs.length; i++) {
      const cellsI = runs[i].cells;
      const colorI = runs[i].color;
      for (let j = i + 1; j < runs.length; j++) {
        if (colorI !== runs[j].color) continue;
        const cellsJ = runs[j].cells;
        let overlaps = false;
        for (let a = 0; a < cellsI.length && !overlaps; a++) {
          const ci = cellsI[a];
          for (let b = 0; b < cellsJ.length; b++) {
            const cj = cellsJ[b];
            if (ci.row === cj.row && ci.col === cj.col) {
              overlaps = true;
              break;
            }
          }
        }
        if (overlaps) union(i, j);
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
    if (maxRunLen >= 5) {
      spawnSpecial = 'rainbow';
    } else if (hasH && hasV && cells.length >= 5) {
      spawnSpecial = 'bomb';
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
      if (tile && tile.special !== 'rainbow' && !tile.isCollectible) {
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
  bombs: Array<{ row: number; col: number; color: GemColor }>;
} {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const cleared = new Set<string>(initialKeys);
  const triggered = new Set<string>();
  const beams: Array<{ type: 'row' | 'col'; index: number; color: GemColor }> = [];
  const bombs: Array<{ row: number; col: number; color: GemColor }> = [];
  const queue = Array.from(initialKeys);

  while (queue.length > 0) {
    const key = queue.shift()!;
    if (triggered.has(key)) continue;
    const { row, col } = parseCellKey(key);
    const tile = grid[row]?.[col];
    if (!tile || tile.special === 'none' || tile.isCollectible) continue;

    triggered.add(key);

    if (tile.special === 'line_h') {
      beams.push({ type: 'row', index: row, color: tile.color });
      for (let c = 0; c < cols; c++) {
        const target = grid[row]?.[c];
        if (target?.isCollectible) continue;
        const k = cellKey(row, c);
        if (!cleared.has(k)) {
          cleared.add(k);
          queue.push(k);
        }
      }
    } else if (tile.special === 'line_v') {
      beams.push({ type: 'col', index: col, color: tile.color });
      for (let r = 0; r < rows; r++) {
        const target = grid[r]?.[col];
        if (target?.isCollectible) continue;
        const k = cellKey(r, col);
        if (!cleared.has(k)) {
          cleared.add(k);
          queue.push(k);
        }
      }
    } else if (tile.special === 'bomb') {
      bombs.push({ row, col, color: tile.color });
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = row + dr;
          const nc = col + dc;
          if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
          const target = grid[nr]?.[nc];
          if (target?.isCollectible) continue;
          const k = cellKey(nr, nc);
          if (!cleared.has(k)) {
            cleared.add(k);
            queue.push(k);
          }
        }
      }
    } else if (tile.special === 'rainbow') {
      const targetColor = rainbowTargetColor ?? findMostCommonColor(grid);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const t = grid[r][c];
          if (t && !t.isCollectible && t.color === targetColor) {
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

  return { clearedKeys: cleared, beams, bombs };
}

export function getSpecialSwapBlast(
  grid: (Tile | null)[][],
  a: CellCoord,
  b: CellCoord,
  lang: Language = 'en'
): {
  clearedKeys: Set<string>;
  beams: Array<{ type: 'row' | 'col'; index: number; color: GemColor }>;
  bombs: Array<{ row: number; col: number; color: GemColor }>;
  comboLabel: string;
} | null {
  const t = getT(lang);
  const tileA = grid[a.row]?.[a.col];
  const tileB = grid[b.row]?.[b.col];
  if (!tileA || !tileB) return null;
  if (tileA.isCollectible || tileB.isCollectible) return null;

  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const aIsRainbow = tileA.special === 'rainbow';
  const bIsRainbow = tileB.special === 'rainbow';
  const aIsBomb = tileA.special === 'bomb';
  const bIsBomb = tileB.special === 'bomb';
  const aIsLine = tileA.special === 'line_h' || tileA.special === 'line_v';
  const bIsLine = tileB.special === 'line_h' || tileB.special === 'line_v';

  if (aIsRainbow && bIsRainbow) {
    const all = new Set<string>();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (grid[r]?.[c]?.isCollectible) continue;
        all.add(cellKey(r, c));
      }
    }
    return {
      clearedKeys: all,
      beams: [
        { type: 'row', index: b.row, color: 'amethyst' },
        { type: 'col', index: b.col, color: 'sapphire' },
      ],
      bombs: [{ row: b.row, col: b.col, color: 'amber' }],
      comboLabel: t.specialGrandDesign,
    };
  }

  if ((aIsRainbow && bIsBomb) || (bIsRainbow && aIsBomb)) {
    const targetColor = aIsBomb ? tileA.color : tileB.color;
    const seeds = new Set<string>([cellKey(a.row, a.col), cellKey(b.row, b.col)]);
    const extraBombs: Array<{ row: number; col: number; color: GemColor }> = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = grid[r]?.[c];
        if (cell && !cell.isCollectible && cell.color === targetColor) {
          extraBombs.push({ row: r, col: c, color: targetColor });
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const nr = r + dr;
              const nc = c + dc;
              if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
              if (grid[nr]?.[nc]?.isCollectible) continue;
              seeds.add(cellKey(nr, nc));
            }
          }
        }
      }
    }
    const expanded = expandSpecialClears(grid, seeds, targetColor);
    return {
      clearedKeys: expanded.clearedKeys,
      beams: expanded.beams,
      bombs: [...extraBombs, ...expanded.bombs],
      comboLabel: t.specialBombStorm,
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
        const cell = grid[r][c];
        if (cell && !cell.isCollectible && (cell.color === targetColor || r === b.row || c === b.col)) {
          seeds.add(cellKey(r, c));
        }
      }
    }
    const expanded = expandSpecialClears(grid, seeds, targetColor);
    return {
      clearedKeys: expanded.clearedKeys,
      beams: [...beams, ...expanded.beams],
      bombs: expanded.bombs,
      comboLabel: t.specialStyleSweep,
    };
  }

  if (aIsRainbow || bIsRainbow) {
    const targetColor = aIsRainbow ? tileB.color : tileA.color;
    const seeds = new Set<string>([cellKey(a.row, a.col), cellKey(b.row, b.col)]);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = grid[r][c];
        if (cell && !cell.isCollectible && cell.color === targetColor) {
          seeds.add(cellKey(r, c));
        }
      }
    }
    const expanded = expandSpecialClears(grid, seeds, targetColor);
    return {
      clearedKeys: expanded.clearedKeys,
      beams: expanded.beams,
      bombs: expanded.bombs,
      comboLabel: t.specialDecorBurst,
    };
  }

  if (aIsBomb && bIsBomb) {
    const seeds = new Set<string>([cellKey(a.row, a.col), cellKey(b.row, b.col)]);
    for (let dr = -2; dr <= 2; dr++) {
      for (let dc = -2; dc <= 2; dc++) {
        const nr = b.row + dr;
        const nc = b.col + dc;
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
        if (grid[nr]?.[nc]?.isCollectible) continue;
        seeds.add(cellKey(nr, nc));
      }
    }
    const expanded = expandSpecialClears(grid, seeds);
    return {
      clearedKeys: expanded.clearedKeys,
      beams: expanded.beams,
      bombs: [{ row: b.row, col: b.col, color: tileB.color }, ...expanded.bombs],
      comboLabel: t.specialMegaBomb,
    };
  }

  if ((aIsBomb && bIsLine) || (bIsBomb && aIsLine)) {
    const seeds = new Set<string>([cellKey(a.row, a.col), cellKey(b.row, b.col)]);
    const crossBeams: Array<{ type: 'row' | 'col'; index: number; color: GemColor }> = [];
    for (let dr = -1; dr <= 1; dr++) {
      const rr = b.row + dr;
      if (rr >= 0 && rr < rows) {
        crossBeams.push({ type: 'row', index: rr, color: tileB.color });
        for (let c = 0; c < cols; c++) {
          if (!grid[rr]?.[c]?.isCollectible) seeds.add(cellKey(rr, c));
        }
      }
    }
    for (let dc = -1; dc <= 1; dc++) {
      const cc = b.col + dc;
      if (cc >= 0 && cc < cols) {
        crossBeams.push({ type: 'col', index: cc, color: tileA.color });
        for (let r = 0; r < rows; r++) {
          if (!grid[r]?.[cc]?.isCollectible) seeds.add(cellKey(r, cc));
        }
      }
    }
    const expanded = expandSpecialClears(grid, seeds);
    return {
      clearedKeys: expanded.clearedKeys,
      beams: [...crossBeams, ...expanded.beams],
      bombs: [{ row: b.row, col: b.col, color: tileB.color }, ...expanded.bombs],
      comboLabel: t.specialGiantCross,
    };
  }

  if (aIsLine && bIsLine) {
    const seeds = new Set<string>([cellKey(a.row, a.col), cellKey(b.row, b.col)]);
    for (let c = 0; c < cols; c++) {
      if (!grid[b.row]?.[c]?.isCollectible) seeds.add(cellKey(b.row, c));
    }
    for (let r = 0; r < rows; r++) {
      if (!grid[r]?.[b.col]?.isCollectible) seeds.add(cellKey(r, b.col));
    }
    const expanded = expandSpecialClears(grid, seeds);
    return {
      clearedKeys: expanded.clearedKeys,
      beams: [
        { type: 'row', index: b.row, color: tileA.color },
        { type: 'col', index: b.col, color: tileB.color },
        ...expanded.beams,
      ],
      bombs: expanded.bombs,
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

function matchableColorAt(
  grid: (Tile | null)[][],
  r: number,
  c: number,
  a: CellCoord,
  tileA: Tile | null,
  b: CellCoord,
  tileB: Tile | null
): Tile['color'] | null {
  const tile =
    r === a.row && c === a.col
      ? tileB
      : r === b.row && c === b.col
        ? tileA
        : grid[r][c];
  if (!tile || tile.special === 'rainbow' || tile.isCollectible) return null;
  return tile.color;
}

function createsMatchAtVirtual(
  grid: (Tile | null)[][],
  rows: number,
  cols: number,
  center: CellCoord,
  a: CellCoord,
  tileA: Tile | null,
  b: CellCoord,
  tileB: Tile | null
): boolean {
  const targetColor = matchableColorAt(grid, center.row, center.col, a, tileA, b, tileB);
  if (!targetColor) return false;

  // Horizontal run count
  let hCount = 1;
  for (let c = center.col - 1; c >= 0; c--) {
    if (matchableColorAt(grid, center.row, c, a, tileA, b, tileB) === targetColor) hCount++;
    else break;
  }
  for (let c = center.col + 1; c < cols; c++) {
    if (matchableColorAt(grid, center.row, c, a, tileA, b, tileB) === targetColor) hCount++;
    else break;
  }
  if (hCount >= 3) return true;

  // Vertical run count
  let vCount = 1;
  for (let r = center.row - 1; r >= 0; r--) {
    if (matchableColorAt(grid, r, center.col, a, tileA, b, tileB) === targetColor) vCount++;
    else break;
  }
  for (let r = center.row + 1; r < rows; r++) {
    if (matchableColorAt(grid, r, center.col, a, tileA, b, tileB) === targetColor) vCount++;
    else break;
  }
  return vCount >= 3;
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

    const tileA = grid[a.row][a.col];
    const tileB = grid[b.row][b.col];
    return (
      createsMatchAtVirtual(grid, rows, cols, a, a, tileA, b, tileB) ||
      createsMatchAtVirtual(grid, rows, cols, b, a, tileA, b, tileB)
    );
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

export function createInitialFrost(
  level: Pick<LevelDef, 'rows' | 'cols' | 'frost' | 'holes'>
): number[][] {
  const frostGrid: number[][] = Array.from({ length: level.rows }, () =>
    Array.from({ length: level.cols }, () => 0)
  );
  const holeSet = buildHoleSet(level);
  for (const f of level.frost ?? []) {
    if (
      f.row >= 0 &&
      f.row < level.rows &&
      f.col >= 0 &&
      f.col < level.cols &&
      !holeSet.has(cellKey(f.row, f.col))
    ) {
      frostGrid[f.row][f.col] = Math.max(1, Math.min(2, f.hp));
    }
  }
  return frostGrid;
}

export function applyFrostDamage(
  frostGrid: number[][],
  damagedKeys: Set<string>,
  bonusDamageKeys?: Set<string>
): {
  nextFrost: number[][];
  crackedCoords: CellCoord[];
  clearedCoords: CellCoord[];
} {
  if (frostGrid.length === 0 || damagedKeys.size === 0) {
    return { nextFrost: frostGrid, crackedCoords: [], clearedCoords: [] };
  }
  let changed = false;
  const crackedCoords: CellCoord[] = [];
  const clearedCoords: CellCoord[] = [];
  const nextFrost = frostGrid.map((row) => [...row]);

  for (const key of damagedKeys) {
    const { row, col } = parseCellKey(key);
    const hp = nextFrost[row]?.[col] ?? 0;
    if (hp > 0) {
      changed = true;
      const dmg = bonusDamageKeys?.has(key) ? 2 : 1;
      const nextHp = Math.max(0, hp - dmg);
      nextFrost[row][col] = nextHp;
      if (nextHp <= 0) {
        clearedCoords.push({ row, col });
      } else {
        crackedCoords.push({ row, col });
      }
    }
  }

  return {
    nextFrost: changed ? nextFrost : frostGrid,
    crackedCoords,
    clearedCoords,
  };
}

export function createInitialIvy(
  level: Pick<LevelDef, 'rows' | 'cols' | 'ivy' | 'ivySpecs' | 'holes'>
): number[][] {
  const ivyGrid: number[][] = Array.from({ length: level.rows }, () =>
    Array.from({ length: level.cols }, () => 0)
  );
  const holeSet = buildHoleSet(level);
  for (const cell of level.ivy ?? []) {
    if (
      cell.row >= 0 &&
      cell.row < level.rows &&
      cell.col >= 0 &&
      cell.col < level.cols &&
      !holeSet.has(cellKey(cell.row, cell.col))
    ) {
      ivyGrid[cell.row][cell.col] = 1;
    }
  }
  for (const spec of level.ivySpecs ?? []) {
    if (
      spec.row >= 0 &&
      spec.row < level.rows &&
      spec.col >= 0 &&
      spec.col < level.cols &&
      !holeSet.has(cellKey(spec.row, spec.col))
    ) {
      ivyGrid[spec.row][spec.col] = Math.max(1, Math.min(2, spec.hp));
    }
  }
  return ivyGrid;
}

export function countIvyCells(ivyGrid: number[][] | undefined): number {
  if (!ivyGrid || ivyGrid.length === 0) return 0;
  let total = 0;
  for (const row of ivyGrid) {
    for (const v of row) {
      if (v > 0) total++;
    }
  }
  return total;
}

export function applyIvyDamage(
  ivyGrid: number[][],
  clearedKeys: Set<string>,
  bonusDamageKeys?: Set<string>
): {
  nextIvy: number[][];
  damagedCoords: CellCoord[];
  clearedCoords: CellCoord[];
} {
  if (ivyGrid.length === 0 || clearedKeys.size === 0) {
    return { nextIvy: ivyGrid, damagedCoords: [], clearedCoords: [] };
  }
  let changed = false;
  const damagedCoords: CellCoord[] = [];
  const clearedCoords: CellCoord[] = [];
  const nextIvy = ivyGrid.map((row) => [...row]);

  for (const key of clearedKeys) {
    const { row, col } = parseCellKey(key);
    const hp = nextIvy[row]?.[col] ?? 0;
    if (hp > 0) {
      const dmg = bonusDamageKeys?.has(key) ? 2 : 1;
      const nextHp = Math.max(0, hp - dmg);
      nextIvy[row][col] = nextHp;
      changed = true;
      if (nextHp <= 0) {
        clearedCoords.push({ row, col });
      } else {
        damagedCoords.push({ row, col });
      }
    }
  }

  return {
    nextIvy: changed ? nextIvy : ivyGrid,
    damagedCoords,
    clearedCoords,
  };
}

/**
 * Spreads botanical Ivy to 1 random orthogonally adjacent open playable cell.
 * Caps total coverage at 45% of playable cells so boards never soft-lock.
 */
export function spreadIvy(
  ivyGrid: number[][],
  blockedSet: Set<string>,
  crates: CrateState[],
  grid: (Tile | null)[][],
  rng: () => number = Math.random
): {
  nextIvy: number[][];
  spreadCoord: CellCoord | null;
} {
  const rows = ivyGrid.length;
  const cols = ivyGrid[0]?.length ?? 0;
  if (rows === 0 || cols === 0) {
    return { nextIvy: ivyGrid, spreadCoord: null };
  }

  const currentCount = countIvyCells(ivyGrid);
  if (currentCount === 0) {
    return { nextIvy: ivyGrid, spreadCoord: null };
  }

  let playableCount = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!blockedSet.has(cellKey(r, c))) playableCount++;
    }
  }
  const maxIvy = Math.max(1, Math.floor(playableCount * 0.45));
  if (currentCount >= maxIvy) {
    return { nextIvy: ivyGrid, spreadCoord: null };
  }

  const activeCrateKeys = new Set(
    crates.filter((cr) => !cr.opened).map((cr) => cellKey(cr.row, cr.col))
  );
  const candidateMap = new Map<string, CellCoord>();
  const dirs = [
    { dr: -1, dc: 0 },
    { dr: 1, dc: 0 },
    { dr: 0, dc: -1 },
    { dr: 0, dc: 1 },
  ];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if ((ivyGrid[r]?.[c] ?? 0) <= 0) continue;
      for (const { dr, dc } of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
        if ((ivyGrid[nr]?.[nc] ?? 0) > 0) continue;
        const nk = cellKey(nr, nc);
        if (blockedSet.has(nk)) continue;
        if (activeCrateKeys.has(nk)) continue;
        const tile = grid[nr]?.[nc];
        if (tile?.isCollectible) continue;
        candidateMap.set(nk, { row: nr, col: nc });
      }
    }
  }

  const candidates = Array.from(candidateMap.values());
  if (candidates.length === 0) {
    return { nextIvy: ivyGrid, spreadCoord: null };
  }

  const pick = candidates[Math.floor(rng() * candidates.length)];
  const nextIvy = ivyGrid.map((row) => [...row]);
  nextIvy[pick.row][pick.col] = 1;
  return { nextIvy, spreadCoord: pick };
}

export function getDeliveryExitCells(
  level: Pick<LevelDef, 'rows' | 'cols' | 'holes' | 'deliveryCols'>,
  stones: StoneState[] = []
): CellCoord[] {
  if (!level.deliveryCols || level.deliveryCols.length === 0) return [];
  const holeSet = buildHoleSet(level);
  const stoneKeys = new Set(stones.filter((s) => !s.cleared).map((s) => cellKey(s.row, s.col)));
  const exits: CellCoord[] = [];

  for (const c of level.deliveryCols) {
    if (c < 0 || c >= level.cols) continue;
    for (let r = level.rows - 1; r >= 0; r--) {
      const k = cellKey(r, c);
      if (!holeSet.has(k) && !stoneKeys.has(k)) {
        exits.push({ row: r, col: c });
        break;
      }
    }
  }
  return exits;
}

export function collectDeliveryItems(
  grid: (Tile | null)[][],
  level: Pick<LevelDef, 'rows' | 'cols' | 'holes' | 'deliveryCols'>,
  stones: StoneState[] = []
): {
  grid: (Tile | null)[][];
  collectedCount: number;
  collectedCoords: CellCoord[];
} {
  const exits = getDeliveryExitCells(level, stones);
  if (exits.length === 0) {
    return { grid, collectedCount: 0, collectedCoords: [] };
  }

  const collectedCoords: CellCoord[] = [];
  let nextGrid: (Tile | null)[][] | null = null;

  for (const exit of exits) {
    const tile = grid[exit.row]?.[exit.col];
    if (tile?.isCollectible) {
      if (!nextGrid) nextGrid = cloneGrid(grid);
      nextGrid[exit.row][exit.col] = null;
      collectedCoords.push(exit);
    }
  }

  return {
    grid: nextGrid ?? grid,
    collectedCount: collectedCoords.length,
    collectedCoords,
  };
}

export function countCollectiblesOnBoard(grid: (Tile | null)[][]): number {
  let count = 0;
  for (const row of grid) {
    for (const tile of row) {
      if (tile?.isCollectible) count++;
    }
  }
  return count;
}

export function spawnDeliveryCollectible(
  grid: (Tile | null)[][],
  blockedSet: Set<string>,
  rng: () => number = Math.random
): (Tile | null)[][] {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const candidateCols: Array<{ row: number; col: number }> = [];

  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const k = cellKey(r, c);
      if (blockedSet.has(k)) continue;
      const cell = grid[r]?.[c];
      if (cell && !cell.isCollectible && cell.special === 'none' && (cell.chainHp ?? 0) === 0) {
        candidateCols.push({ row: r, col: c });
      }
      break;
    }
  }

  if (candidateCols.length === 0) return grid;
  const pick = candidateCols[Math.floor(rng() * candidateCols.length)];
  const next = cloneGrid(grid);
  next[pick.row][pick.col] = {
    id: allocTileId(),
    color: 'amber',
    special: 'none',
    isCollectible: true,
    isNew: true,
    fallDistance: 1,
    chainHp: 0,
  };
  return next;
}

type TutorialGridLevel = Pick<
  LevelDef,
  'rows' | 'cols' | 'numColors' | 'holes' | 'stones' | 'chains' | 'chainSpecs' | 'collectibles'
> &
  Partial<
    Pick<LevelDef, 'introMechanic' | 'crates' | 'frost' | 'ivy' | 'ivySpecs' | 'conveyors' | 'deliveryCols'>
  >;

interface ForcedTutorialCell {
  row: number;
  col: number;
  color: GemColor;
  special?: SpecialType;
}

function tryApplyForcedPattern(
  baseGrid: (Tile | null)[][],
  forcedCells: ForcedTutorialCell[],
  blockedSet: Set<string>,
  numColors: number,
  rng: () => number,
  swapPair: [CellCoord, CellCoord]
): (Tile | null)[][] | null {
  const rows = baseGrid.length;
  const cols = baseGrid[0]?.length ?? 0;
  const poolSize = Math.max(3, Math.min(numColors, ALL_GEM_COLORS.length));
  const candidate = cloneGrid(baseGrid);
  const protectedKeys = new Set<string>();

  for (const fc of forcedCells) {
    if (fc.row < 0 || fc.row >= rows || fc.col < 0 || fc.col >= cols) return null;
    if (blockedSet.has(cellKey(fc.row, fc.col))) return null;
    const existing = candidate[fc.row]?.[fc.col];
    if (!existing || existing.isCollectible) return null;
    candidate[fc.row][fc.col] = {
      ...existing,
      color: fc.color,
      special: fc.special ?? 'none',
    };
    protectedKeys.add(cellKey(fc.row, fc.col));
  }

  // Repair any accidental initial matches on non-protected neighbors
  for (let pass = 0; pass < 20; pass++) {
    const groups = findMatches(candidate);
    if (groups.length === 0) break;
    let repairedAny = false;

    for (const g of groups) {
      const mutable = g.cells.find((pt) => {
        const k = cellKey(pt.row, pt.col);
        const t = candidate[pt.row]?.[pt.col];
        return !protectedKeys.has(k) && t && !t.isCollectible && t.special !== 'rainbow';
      });
      if (!mutable) return null;

      const t = candidate[mutable.row][mutable.col]!;
      const startOffset = Math.floor(rng() * poolSize);
      let picked: GemColor | null = null;
      for (let i = 0; i < poolSize; i++) {
        const candColor = ALL_GEM_COLORS[(startOffset + i) % poolSize];
        if (candColor === t.color) continue;
        // Avoid matching immediate left/right/up/down neighbors of the same color
        const left1 = candidate[mutable.row]?.[mutable.col - 1]?.color;
        const left2 = candidate[mutable.row]?.[mutable.col - 2]?.color;
        const right1 = candidate[mutable.row]?.[mutable.col + 1]?.color;
        const right2 = candidate[mutable.row]?.[mutable.col + 2]?.color;
        const up1 = candidate[mutable.row - 1]?.[mutable.col]?.color;
        const up2 = candidate[mutable.row - 2]?.[mutable.col]?.color;
        const down1 = candidate[mutable.row + 1]?.[mutable.col]?.color;
        const down2 = candidate[mutable.row + 2]?.[mutable.col]?.color;

        const hBad =
          (left1 === candColor && left2 === candColor) ||
          (right1 === candColor && right2 === candColor) ||
          (left1 === candColor && right1 === candColor);
        const vBad =
          (up1 === candColor && up2 === candColor) ||
          (down1 === candColor && down2 === candColor) ||
          (up1 === candColor && down1 === candColor);

        if (!hBad && !vBad) {
          picked = candColor;
          break;
        }
      }
      candidate[mutable.row][mutable.col] = {
        ...t,
        color: picked ?? ALL_GEM_COLORS[(ALL_GEM_COLORS.indexOf(t.color) + 1) % poolSize],
      };
      repairedAny = true;
    }
    if (!repairedAny) break;
  }

  if (findMatches(candidate).length > 0) return null;
  if (!canSwapCells(candidate, blockedSet, swapPair[0], swapPair[1])) return null;
  return candidate;
}

function applyTutorialBoardSetup(
  grid: (Tile | null)[][],
  level: TutorialGridLevel,
  blockedSet: Set<string>,
  rng: () => number
): (Tile | null)[][] {
  const mech = level.introMechanic;
  if (!mech || mech === 'boss_pulse') return grid;

  const rows = level.rows;
  const cols = level.cols;
  const numColors = Math.max(3, Math.min(level.numColors, ALL_GEM_COLORS.length));
  const crateSet = new Set((level.crates ?? []).map((c) => cellKey(c.row, c.col)));

  const colorA: GemColor = ALL_GEM_COLORS[0]; // sapphire
  const colorB: GemColor = ALL_GEM_COLORS[1]; // ruby
  const colorC: GemColor = ALL_GEM_COLORS[2]; // emerald
  const colorD: GemColor = ALL_GEM_COLORS[Math.min(3, numColors - 1)]; // amber

  const isClean = (r: number, c: number, allowCrate = false): boolean => {
    if (r < 0 || r >= rows || c < 0 || c >= cols) return false;
    const k = cellKey(r, c);
    if (blockedSet.has(k)) return false;
    if (!allowCrate && crateSet.has(k)) return false;
    const t = grid[r]?.[c];
    if (!t || t.isCollectible || (t.chainHp ?? 0) > 0) return false;
    return true;
  };

  // Helper to build a clean 1-swap horizontal or vertical 3-match passing through `target`
  const tryOneSwapMatchAt = (target: CellCoord): (Tile | null)[][] | null => {
    // 1) Horizontal line [r, cStart .. cStart+2] containing `target`, swapping the rightmost or leftmost cell vertically
    for (const cStart of [target.col - 2, target.col - 1, target.col]) {
      const r = target.row;
      if (cStart < 0 || cStart + 2 >= cols) continue;
      if (!isClean(r, cStart) || !isClean(r, cStart + 1) || !isClean(r, cStart + 2)) continue;
      for (const swapIdx of [0, 2]) {
        const sc = cStart + swapIdx;
        if (sc === target.col) continue;
        for (const dr of [-1, 1]) {
          const sr = r + dr;
          if (!isClean(sr, sc)) continue;
          const forced: ForcedTutorialCell[] = [];
          for (let i = 0; i < 3; i++) {
            forced.push({ row: r, col: cStart + i, color: i === swapIdx ? colorB : colorA });
          }
          forced.push({ row: sr, col: sc, color: colorA });
          // Guard horizontal flanks so it stays strictly a 3-match
          if (isClean(r, cStart - 1)) forced.push({ row: r, col: cStart - 1, color: colorC });
          if (isClean(r, cStart + 3)) forced.push({ row: r, col: cStart + 3, color: colorD });

          const built = tryApplyForcedPattern(
            grid,
            forced,
            blockedSet,
            numColors,
            rng,
            [{ row: sr, col: sc }, { row: r, col: sc }]
          );
          if (built) return built;
        }
      }
    }

    // 2) Vertical line [rStart .. rStart+2, c] containing `target`, swapping top or bottom cell horizontally
    for (const rStart of [target.row - 2, target.row - 1, target.row]) {
      const c = target.col;
      if (rStart < 0 || rStart + 2 >= rows) continue;
      if (!isClean(rStart, c) || !isClean(rStart + 1, c) || !isClean(rStart + 2, c)) continue;
      for (const swapIdx of [0, 2]) {
        const sr = rStart + swapIdx;
        if (sr === target.row) continue;
        for (const dc of [-1, 1]) {
          const sc = c + dc;
          if (!isClean(sr, sc)) continue;
          const forced: ForcedTutorialCell[] = [];
          for (let i = 0; i < 3; i++) {
            forced.push({ row: rStart + i, col: c, color: i === swapIdx ? colorB : colorA });
          }
          forced.push({ row: sr, col: sc, color: colorA });
          if (isClean(rStart - 1, c)) forced.push({ row: rStart - 1, col: c, color: colorC });
          if (isClean(rStart + 3, c)) forced.push({ row: rStart + 3, col: c, color: colorD });

          const built = tryApplyForcedPattern(
            grid,
            forced,
            blockedSet,
            numColors,
            rng,
            [{ row: sr, col: sc }, { row: sr, col: c }]
          );
          if (built) return built;
        }
      }
    }
    return null;
  };

  if (mech === 'crates') {
    for (const cr of level.crates ?? []) {
      const adj = [
        { row: cr.row - 1, col: cr.col },
        { row: cr.row + 1, col: cr.col },
        { row: cr.row, col: cr.col - 1 },
        { row: cr.row, col: cr.col + 1 },
      ];
      for (const pt of adj) {
        const res = tryOneSwapMatchAt(pt);
        if (res) return res;
      }
    }
  } else if (mech === 'stones') {
    for (const st of level.stones ?? []) {
      const adj = [
        { row: st.row - 1, col: st.col },
        { row: st.row + 1, col: st.col },
        { row: st.row, col: st.col - 1 },
        { row: st.row, col: st.col + 1 },
      ];
      for (const pt of adj) {
        const res = tryOneSwapMatchAt(pt);
        if (res) return res;
      }
    }
  } else if (mech === 'lines') {
    // 1-swap 4-in-a-row horizontal line producing line_h
    const rowOrder = [2, 1, 4, 3, 5, 0];
    for (const r of rowOrder) {
      if (r < 0 || r >= rows) continue;
      for (let c0 = 0; c0 <= cols - 4; c0++) {
        if (![0, 1, 2, 3].every((dc) => isClean(r, c0 + dc))) continue;
        for (const swapOff of [1, 2]) {
          const sc = c0 + swapOff;
          for (const dr of [-1, 1]) {
            const sr = r + dr;
            if (!isClean(sr, sc)) continue;
            const forced: ForcedTutorialCell[] = [
              { row: r, col: c0, color: colorC },
              { row: r, col: c0 + 1, color: colorC },
              { row: r, col: c0 + 2, color: colorC },
              { row: r, col: c0 + 3, color: colorC },
            ];
            forced[swapOff] = { row: r, col: sc, color: colorB };
            forced.push({ row: sr, col: sc, color: colorC });
            if (isClean(r, c0 - 1)) forced.push({ row: r, col: c0 - 1, color: colorD });
            if (isClean(r, c0 + 4)) forced.push({ row: r, col: c0 + 4, color: colorA });
            const oppR = r - dr;
            if (isClean(oppR, sc)) forced.push({ row: oppR, col: sc, color: colorD });

            const built = tryApplyForcedPattern(
              grid,
              forced,
              blockedSet,
              numColors,
              rng,
              [{ row: sr, col: sc }, { row: r, col: sc }]
            );
            if (built) return built;
          }
        }
      }
    }
  } else if (mech === 'bomb') {
    // 1-swap T-shape 5-tile match producing a 3x3 Decor Bomb
    for (let r = 1; r < rows - 2; r++) {
      for (let c = 1; c < cols - 1; c++) {
        if (
          isClean(r, c - 1) &&
          isClean(r, c) &&
          isClean(r, c + 1) &&
          isClean(r + 1, c) &&
          isClean(r + 2, c) &&
          isClean(r - 1, c)
        ) {
          const forced: ForcedTutorialCell[] = [
            { row: r, col: c - 1, color: colorD },
            { row: r, col: c, color: colorB },
            { row: r, col: c + 1, color: colorD },
            { row: r + 1, col: c, color: colorD },
            { row: r + 2, col: c, color: colorD },
            { row: r - 1, col: c, color: colorD },
          ];
          if (isClean(r, c - 2)) forced.push({ row: r, col: c - 2, color: colorA });
          if (isClean(r, c + 2)) forced.push({ row: r, col: c + 2, color: colorC });
          if (isClean(r + 3, c)) forced.push({ row: r + 3, col: c, color: colorA });

          const built = tryApplyForcedPattern(
            grid,
            forced,
            blockedSet,
            numColors,
            rng,
            [{ row: r - 1, col: c }, { row: r, col: c }]
          );
          if (built) return built;
        }
      }
    }
  } else if (mech === 'chains') {
    const chainCoords: CellCoord[] = [
      ...(level.chains ?? []),
      ...(level.chainSpecs ?? []).map((s) => ({ row: s.row, col: s.col })),
    ];
    for (const ch of chainCoords) {
      if (blockedSet.has(cellKey(ch.row, ch.col))) continue;
      const chTile = grid[ch.row]?.[ch.col];
      if (!chTile || (chTile.chainHp ?? 0) <= 0) continue;
      // Try horizontal 3-match anchored at chained tile (chained tile stays put, other cell swaps in)
      for (const cStart of [ch.col, ch.col - 1, ch.col - 2]) {
        if (cStart < 0 || cStart + 2 >= cols) continue;
        const othersOk = [0, 1, 2].every(
          (i) => cStart + i === ch.col || isClean(ch.row, cStart + i)
        );
        if (!othersOk) continue;
        for (let i = 0; i < 3; i++) {
          const sc = cStart + i;
          if (sc === ch.col) continue;
          for (const dr of [-1, 1]) {
            const sr = ch.row + dr;
            if (!isClean(sr, sc)) continue;
            const forced: ForcedTutorialCell[] = [];
            for (let j = 0; j < 3; j++) {
              forced.push({
                row: ch.row,
                col: cStart + j,
                color: cStart + j === sc ? colorB : colorC,
              });
            }
            forced.push({ row: sr, col: sc, color: colorC });
            if (isClean(ch.row, cStart - 1)) forced.push({ row: ch.row, col: cStart - 1, color: colorA });
            if (isClean(ch.row, cStart + 3)) forced.push({ row: ch.row, col: cStart + 3, color: colorD });
            const built = tryApplyForcedPattern(
              grid,
              forced,
              blockedSet,
              numColors,
              rng,
              [{ row: sr, col: sc }, { row: ch.row, col: sc }]
            );
            if (built) return built;
          }
        }
      }
    }
  } else if (mech === 'special_combo') {
    const preferredPairs: Array<[CellCoord, CellCoord]> = [
      [{ row: Math.floor(rows / 2), col: 1 }, { row: Math.floor(rows / 2), col: 2 }],
      [{ row: 2, col: 2 }, { row: 2, col: 3 }],
    ];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols - 1; c++) {
        preferredPairs.push([{ row: r, col: c }, { row: r, col: c + 1 }]);
      }
    }
    for (const [p1, p2] of preferredPairs) {
      if (!isClean(p1.row, p1.col) || !isClean(p2.row, p2.col)) continue;
      const built = tryApplyForcedPattern(
        grid,
        [
          { row: p1.row, col: p1.col, color: colorA, special: 'line_h' },
          { row: p2.row, col: p2.col, color: colorD, special: 'bomb' },
        ],
        blockedSet,
        numColors,
        rng,
        [p1, p2]
      );
      if (built) return built;
    }
  } else if (mech === 'rainbow') {
    const preferred: Array<[CellCoord, CellCoord]> = [
      [{ row: Math.floor(rows / 2), col: Math.floor(cols / 2) }, { row: Math.floor(rows / 2), col: Math.floor(cols / 2) - 1 }],
      [{ row: Math.floor(rows / 2), col: Math.floor(cols / 2) }, { row: Math.floor(rows / 2), col: Math.floor(cols / 2) + 1 }],
    ];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols - 1; c++) {
        preferred.push([{ row: r, col: c }, { row: r, col: c + 1 }]);
      }
    }
    for (const [p1, p2] of preferred) {
      if (!isClean(p1.row, p1.col) || !isClean(p2.row, p2.col)) continue;
      const built = tryApplyForcedPattern(
        grid,
        [
          { row: p1.row, col: p1.col, color: colorB, special: 'rainbow' },
          { row: p2.row, col: p2.col, color: colorB, special: 'none' },
        ],
        blockedSet,
        numColors,
        rng,
        [p1, p2]
      );
      if (built) return built;
    }
  } else if (mech === 'frost') {
    for (const f of level.frost ?? []) {
      const res = tryOneSwapMatchAt({ row: f.row, col: f.col });
      if (res) return res;
    }
  } else if (mech === 'ivy') {
    const ivies: CellCoord[] = [
      ...(level.ivy ?? []),
      ...(level.ivySpecs ?? []).map((s) => ({ row: s.row, col: s.col })),
    ];
    for (const iv of ivies) {
      const res = tryOneSwapMatchAt({ row: iv.row, col: iv.col });
      if (res) return res;
    }
  } else if (mech === 'delivery') {
    for (const colItem of level.collectibles ?? []) {
      for (let r = colItem.row + 1; r < rows; r++) {
        if (!isClean(r, colItem.col)) continue;
        const res = tryOneSwapMatchAt({ row: r, col: colItem.col });
        if (res) return res;
      }
    }
  } else if (mech === 'conveyor') {
    for (const conv of level.conveyors ?? []) {
      for (let c = 1; c < cols - 1; c++) {
        if (!isClean(conv.row, c)) continue;
        const res = tryOneSwapMatchAt({ row: conv.row, col: c });
        if (res) return res;
      }
    }
  }

  return grid;
}

export function createInitialGrid(
  level: TutorialGridLevel,
  rng: () => number = Math.random
): (Tile | null)[][] {
  const { rows, cols, numColors } = level;
  const holeSet = buildHoleSet(level);
  const stoneSet = new Set<string>((level.stones ?? []).map((s) => cellKey(s.row, s.col)));
  const chainHpMap = new Map<string, number>();
  for (const ch of level.chains ?? []) {
    chainHpMap.set(cellKey(ch.row, ch.col), 1);
  }
  for (const spec of level.chainSpecs ?? []) {
    chainHpMap.set(cellKey(spec.row, spec.col), spec.hp);
  }
  const collectibleSet = new Set<string>(
    (level.collectibles ?? []).map((c) => cellKey(c.row, c.col))
  );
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
        if (collectibleSet.has(k)) {
          row.push({
            id: allocTileId(),
            color: 'amber',
            special: 'none',
            isCollectible: true,
            isNew: false,
            fallDistance: 0,
            chainHp: 0,
          });
          continue;
        }
        let color = pickRandomColor(numColors, rng);
        let guard = 0;
        while (
          guard < 24 &&
          ((c >= 2 && row[c - 1] && !row[c - 1]!.isCollectible && row[c - 1]?.color === color &&
            row[c - 2] && !row[c - 2]!.isCollectible && row[c - 2]?.color === color) ||
            (r >= 2 && grid[r - 1][c] && !grid[r - 1][c]!.isCollectible && grid[r - 1][c]?.color === color &&
            grid[r - 2][c] && !grid[r - 2][c]!.isCollectible && grid[r - 2][c]?.color === color))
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
          chainHp: chainHpMap.get(k) ?? 0,
        });
      }
      grid.push(row);
    }

    if (findMatches(grid).length === 0 && findValidMove(grid, blockedSet) !== null) {
      return applyTutorialBoardSetup(grid, level, blockedSet, rng);
    }
  }

  return applyTutorialBoardSetup(
    createSimpleNoMatchGrid(rows, cols, numColors, blockedSet, chainHpMap, collectibleSet),
    level,
    blockedSet,
    rng
  );
}

function createSimpleNoMatchGrid(
  rows: number,
  cols: number,
  numColors: number,
  blockedSet: Set<string>,
  chainHpMap: Map<string, number>,
  collectibleSet: Set<string> = new Set()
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
      if (collectibleSet.has(k)) {
        row.push({
          id: allocTileId(),
          color: 'amber',
          special: 'none',
          isCollectible: true,
          isNew: false,
          fallDistance: 0,
          chainHp: 0,
        });
        continue;
      }
      const color = ALL_GEM_COLORS[(r * 2 + c) % numColors];
      row.push({
        id: allocTileId(),
        color,
        special: 'none',
        isNew: false,
        fallDistance: 0,
        chainHp: chainHpMap.get(k) ?? 0,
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
        } else if (t.special === 'none' && (t.chainHp ?? 0) === 0 && !t.isCollectible) {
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
      if (t && (t.special !== 'none' || (t.chainHp ?? 0) > 0 || t.isCollectible)) continue;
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
            (cell.chainHp ?? 0) === 0 &&
            !cell.isCollectible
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

export function createEmptyObjectiveProgress(): LevelObjectiveProgress {
  return {
    score: 0,
    cratesOpened: 0,
    frostCleared: 0,
    ivyCleared: 0,
    stonesCleared: 0,
    chainsBroken: 0,
    delivered: 0,
    specialsCreated: 0,
    colorCounts: {},
  };
}

export function getObjectiveCurrentValue(
  obj: LevelObjective,
  progress: LevelObjectiveProgress,
  currentScore: number,
  ivyRemaining?: number
): number {
  switch (obj.kind) {
    case 'score':
      return currentScore;
    case 'crates':
      return progress.cratesOpened;
    case 'frost':
      return progress.frostCleared;
    case 'ivy':
      if (ivyRemaining !== undefined) {
        return Math.max(0, obj.target - ivyRemaining);
      }
      return progress.ivyCleared;
    case 'stones':
      return progress.stonesCleared;
    case 'chains':
      return progress.chainsBroken;
    case 'deliver':
      return progress.delivered;
    case 'special':
      return progress.specialsCreated;
    case 'color':
      return obj.color ? progress.colorCounts[obj.color] ?? 0 : 0;
  }
}

export function areObjectivesComplete(
  objectives: LevelObjective[] | undefined,
  progress: LevelObjectiveProgress | undefined,
  starThresholds: [number, number, number],
  currentScore: number,
  ivyRemaining?: number
): boolean {
  if (calculateStars(currentScore, starThresholds) < 1) return false;
  if (!objectives || objectives.length === 0 || !progress) return true;
  return objectives.every((obj) => {
    if (obj.kind === 'ivy' && ivyRemaining !== undefined) {
      return ivyRemaining === 0;
    }
    return getObjectiveCurrentValue(obj, progress, currentScore, ivyRemaining) >= obj.target;
  });
}

export interface OutcomeObjectiveContext {
  objectives?: LevelObjective[];
  progress?: LevelObjectiveProgress;
  ivyRemaining?: number;
}

export function canClaimEarlyWin(
  score: number,
  thresholds: [number, number, number],
  objectiveContext?: OutcomeObjectiveContext
): boolean {
  if (score < thresholds[0]) return false;
  if (!objectiveContext?.objectives || !objectiveContext.progress) return true;
  return areObjectivesComplete(
    objectiveContext.objectives,
    objectiveContext.progress,
    thresholds,
    score,
    objectiveContext.ivyRemaining
  );
}

/**
 * Objective + score-aware win evaluation:
 * - Instant Perfect Win when player hits 3 stars AND opens all bonus crates AND completes all level objectives.
 * - On movesLeft <= 0: won if 1-star target AND all required level objectives are met, else lost.
 * - While moves remain: player can keep chasing 2-3 stars or bonus crates, or Claim Win manually once objectives + 1★ are done.
 */
export function checkLevelOutcome(
  movesLeft: number,
  crates: CrateState[],
  starThresholds: [number, number, number],
  currentScore: number,
  objectiveContext?: OutcomeObjectiveContext
): GameOutcome {
  const allCratesOpened = crates.length === 0 || crates.every((c) => c.opened);
  const stars = calculateStars(currentScore, starThresholds);
  const objectivesMet = objectiveContext
    ? areObjectivesComplete(
        objectiveContext.objectives,
        objectiveContext.progress,
        starThresholds,
        currentScore,
        objectiveContext.ivyRemaining
      )
    : true;

  if (stars >= 3 && allCratesOpened && objectivesMet) {
    return 'won';
  }
  if (movesLeft <= 0) {
    return stars >= 1 && objectivesMet ? 'won' : 'lost';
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
  currentScore: number,
  objectiveContext?: OutcomeObjectiveContext
): GameOutcome {
  const allCratesOpened = crates.length === 0 || crates.every((c) => c.opened);
  const stars = calculateStars(currentScore, starThresholds);
  const objectivesMet = objectiveContext
    ? areObjectivesComplete(
        objectiveContext.objectives,
        objectiveContext.progress,
        starThresholds,
        currentScore,
        objectiveContext.ivyRemaining
      )
    : true;

  if (stars >= 3 && allCratesOpened && objectivesMet) {
    return 'won';
  }
  if (secondsLeft <= 0) {
    return stars >= 1 && objectivesMet ? 'won' : 'lost';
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
  if (!center || center.isCollectible || blockedSet.has(cellKey(coord.row, coord.col))) return null;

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
    if (!neighbor || neighbor.isCollectible || (neighbor.chainHp ?? 0) > 0) continue;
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

