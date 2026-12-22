import { CellCoord, CrateState, LevelDef, Tile } from './types';
import { cellKey } from './matchEngine';

export type BossPulseKind = 'frost' | 'chain' | 'ivy' | 'double_chain' | 'frost_ivy' | 'rotating';

export interface BossSignatureDef {
  levelId: number;
  everyNTurns: number;
  kind: BossPulseKind;
  title: { tr: string; en: string };
  description: { tr: string; en: string };
  accentColor: string;
}

export const BOSS_SIGNATURES: Record<number, BossSignatureDef> = {
  12: {
    levelId: 12,
    everyNTurns: 5,
    kind: 'frost',
    title: { tr: 'Buz Nefesi', en: 'Frost Pulse' },
    description: {
      tr: 'Her 5 hamlede 1 kare seramik buzla kaplanır.',
      en: 'Every 5 moves, 1 open tile gains ceramic frost.',
    },
    accentColor: '#4A92B8',
  },
  25: {
    levelId: 25,
    everyNTurns: 4,
    kind: 'frost',
    title: { tr: 'Kulübe Donu', en: 'Cottage Chill' },
    description: {
      tr: 'Her 4 hamlede 1 kare buzlanır — özel taşlarla kır!',
      en: 'Every 4 moves, 1 tile freezes — blast with specials!',
    },
    accentColor: '#3A81AA',
  },
  37: {
    levelId: 37,
    everyNTurns: 5,
    kind: 'chain',
    title: { tr: 'Pirinç Kilit', en: 'Brass Lock' },
    description: {
      tr: 'Her 5 hamlede 1 taş zincirle kilitlenir.',
      en: 'Every 5 moves, 1 tile locks under a brass strap.',
    },
    accentColor: '#A87938',
  },
  50: {
    levelId: 50,
    everyNTurns: 4,
    kind: 'chain',
    title: { tr: 'Loft Kelepçesi', en: 'Loft Clamp' },
    description: {
      tr: 'Her 4 hamlede 1 taş zincirlenir — bantları takip et!',
      en: 'Every 4 moves, 1 tile straps shut — watch the belts!',
    },
    accentColor: '#926026',
  },
  62: {
    levelId: 62,
    everyNTurns: 5,
    kind: 'ivy',
    title: { tr: 'Sarmaşık Filizi', en: 'Vine Sprout' },
    description: {
      tr: 'Her 5 hamlede yeni 1 sarmaşık filizlenir.',
      en: 'Every 5 moves, a fresh ivy vine sprouts.',
    },
    accentColor: '#4F8A42',
  },
  75: {
    levelId: 75,
    everyNTurns: 4,
    kind: 'frost_ivy',
    title: { tr: 'Villa Dörtlüsü', en: 'Villa Bloom & Chill' },
    description: {
      tr: 'Her 4 hamlede sırayla buz veya kalın sarmaşık belirir.',
      en: 'Every 4 moves, alternates between frost and thick ivy.',
    },
    accentColor: '#43826B',
  },
  87: {
    levelId: 87,
    everyNTurns: 5,
    kind: 'double_chain',
    title: { tr: 'Çift Kilit', en: 'Fortified Seal' },
    description: {
      tr: 'Her 5 hamlede 2 katmanlı zincir kilit oluşur.',
      en: 'Every 5 moves, a 2-layer brass strap locks a tile.',
    },
    accentColor: '#8B5624',
  },
  100: {
    levelId: 100,
    everyNTurns: 4,
    kind: 'rotating',
    title: { tr: 'Büyük Final Dalgası', en: 'Grand Finale Pulse' },
    description: {
      tr: 'Her 4 hamlede buz, kalın sarmaşık veya kilit sırayla devreye girer.',
      en: 'Every 4 moves, cycles frost, thick ivy, and brass straps.',
    },
    accentColor: '#B8721E',
  },
  112: {
    levelId: 112,
    everyNTurns: 5,
    kind: 'frost',
    title: { tr: 'Kuzey Ayazı', en: 'Nordic Snap' },
    description: {
      tr: 'Her 5 hamlede bir kare derin buzla kaplanır.',
      en: 'Every 5 moves, a tile gains deep Nordic frost.',
    },
    accentColor: '#3A7CA5',
  },
  125: {
    levelId: 125,
    everyNTurns: 4,
    kind: 'frost_ivy',
    title: { tr: 'Kış Bahçesi Şoku', en: 'Wintergarden Pulse' },
    description: {
      tr: 'Her 4 hamlede buz ve kalın sarmaşık sırayla belirir.',
      en: 'Every 4 moves, frost and thick ivy alternate.',
    },
    accentColor: '#2E7D8B',
  },
  137: {
    levelId: 137,
    everyNTurns: 5,
    kind: 'double_chain',
    title: { tr: 'Atölye Kelepçesi', en: 'Atelier Clamp' },
    description: {
      tr: 'Her 5 hamlede 2 katmanlı pirinç kilit iner.',
      en: 'Every 5 moves, a 2-layer brass lock seals a tile.',
    },
    accentColor: '#8B5E34',
  },
  150: {
    levelId: 150,
    everyNTurns: 4,
    kind: 'rotating',
    title: { tr: 'Metropol Ritmi', en: 'Metro Cadence' },
    description: {
      tr: 'Her 4 hamlede buz, sarmaşık ve çift kilit döner.',
      en: 'Every 4 moves, cycles frost, ivy, and double locks.',
    },
    accentColor: '#9E4B3A',
  },
  162: {
    levelId: 162,
    everyNTurns: 5,
    kind: 'ivy',
    title: { tr: 'Ege Sarmaşığı', en: 'Aegean Bloom' },
    description: {
      tr: 'Her 5 hamlede gür bir sarmaşık filizlenir.',
      en: 'Every 5 moves, a dense ivy vine sprouts.',
    },
    accentColor: '#3F7D4C',
  },
  175: {
    levelId: 175,
    everyNTurns: 4,
    kind: 'frost_ivy',
    title: { tr: 'Pavilyon Dalgası', en: 'Pavilion Tide' },
    description: {
      tr: 'Her 4 hamlede sırayla buz veya gül sarmaşığı oluşur.',
      en: 'Every 4 moves, frost or rose-ivy sweeps in.',
    },
    accentColor: '#2B7A78',
  },
  187: {
    levelId: 187,
    everyNTurns: 4,
    kind: 'double_chain',
    title: { tr: 'Ufuk Mührü', en: 'Horizon Seal' },
    description: {
      tr: 'Her 4 hamlede 2 katmanlı pirinç kilit vurur.',
      en: 'Every 4 moves, a fortified brass strap locks a tile.',
    },
    accentColor: '#7C4D25',
  },
  200: {
    levelId: 200,
    everyNTurns: 4,
    kind: 'rotating',
    title: { tr: 'İki Yüzüncü Zirve', en: 'Bicentennial Finale' },
    description: {
      tr: 'Her 4 hamlede buz, kalın sarmaşık ve çift kilit sırayla döner!',
      en: 'Every 4 moves, cycles frost, thick ivy, and fortified locks!',
    },
    accentColor: '#B56B1E',
  },
};

export function getBossSignature(level: Pick<LevelDef, 'id' | 'isBoss' | 'isMiniBoss'>): BossSignatureDef | null {
  if (!level.isBoss && !level.isMiniBoss) return null;
  return BOSS_SIGNATURES[level.id] ?? null;
}

export function getMovesUntilNextBossPulse(
  signature: BossSignatureDef | null,
  turnsTaken: number
): number {
  if (!signature) return 0;
  const mod = turnsTaken % signature.everyNTurns;
  return mod === 0 && turnsTaken > 0 ? 0 : signature.everyNTurns - mod;
}

export function resolveEffectivePulseKind(
  kind: BossPulseKind,
  pulseIndex: number
): 'frost' | 'chain' | 'double_chain' | 'ivy' {
  if (kind === 'rotating') {
    const cycle: Array<'frost' | 'ivy' | 'double_chain'> = ['frost', 'ivy', 'double_chain'];
    return cycle[pulseIndex % cycle.length];
  }
  if (kind === 'frost_ivy') {
    return pulseIndex % 2 === 0 ? 'frost' : 'ivy';
  }
  return kind;
}

export interface BossPulseResult {
  appliedKind: 'frost' | 'chain' | 'double_chain' | 'ivy' | null;
  coord: CellCoord | null;
  nextGrid: (Tile | null)[][];
  nextFrost: number[][];
  nextIvy: number[][];
}

/**
 * Applies a fair, strictly capped Boss Signature twist to one open playable cell.
 * Never overwrites holes, stones, crates, collectibles, or special tiles.
 */
export function applyBossPulse(
  signature: BossSignatureDef,
  pulseIndex: number,
  grid: (Tile | null)[][],
  frostGrid: number[][],
  ivyGrid: number[][],
  blockedSet: Set<string>,
  crates: CrateState[],
  rng: () => number = Math.random
): BossPulseResult {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  if (rows === 0 || cols === 0) {
    return { appliedKind: null, coord: null, nextGrid: grid, nextFrost: frostGrid, nextIvy: ivyGrid };
  }

  const effectiveKind = resolveEffectivePulseKind(signature.kind, pulseIndex);
  const crateKeys = new Set(crates.filter((c) => !c.opened).map((c) => cellKey(c.row, c.col)));

  // Enforce generous fairness caps so Boss Pulses create urgency without ever soft-locking
  let playableCount = 0;
  let frostCount = 0;
  let ivyCount = 0;
  let chainCount = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const k = cellKey(r, c);
      if (blockedSet.has(k)) continue;
      playableCount++;
      if ((frostGrid[r]?.[c] ?? 0) > 0) frostCount++;
      if ((ivyGrid[r]?.[c] ?? 0) > 0) ivyCount++;
      if ((grid[r]?.[c]?.chainHp ?? 0) > 0) chainCount++;
    }
  }

  const maxFrost = Math.max(4, Math.floor(playableCount * 0.35));
  const maxIvy = Math.max(3, Math.floor(playableCount * 0.32));
  const maxChains = Math.max(3, Math.floor(playableCount * 0.22));

  if (effectiveKind === 'frost' && frostCount >= maxFrost) {
    return { appliedKind: null, coord: null, nextGrid: grid, nextFrost: frostGrid, nextIvy: ivyGrid };
  }
  if (effectiveKind === 'ivy' && ivyCount >= maxIvy) {
    return { appliedKind: null, coord: null, nextGrid: grid, nextFrost: frostGrid, nextIvy: ivyGrid };
  }
  if ((effectiveKind === 'chain' || effectiveKind === 'double_chain') && chainCount >= maxChains) {
    return { appliedKind: null, coord: null, nextGrid: grid, nextFrost: frostGrid, nextIvy: ivyGrid };
  }

  const candidates: CellCoord[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const k = cellKey(r, c);
      if (blockedSet.has(k) || crateKeys.has(k)) continue;
      const tile = grid[r]?.[c];
      if (!tile || tile.isCollectible || tile.special !== 'none') continue;
      if (effectiveKind === 'frost' && (frostGrid[r]?.[c] ?? 0) >= 2) continue;
      if (effectiveKind === 'ivy' && (ivyGrid[r]?.[c] ?? 0) >= 2) continue;
      if (
        (effectiveKind === 'chain' || effectiveKind === 'double_chain') &&
        (tile.chainHp ?? 0) > 0
      ) {
        continue;
      }
      candidates.push({ row: r, col: c });
    }
  }

  if (candidates.length === 0) {
    return { appliedKind: null, coord: null, nextGrid: grid, nextFrost: frostGrid, nextIvy: ivyGrid };
  }

  // Prefer cells not already maxed out; for frost/ivy prefer fresh open cells first
  const freshCandidates = candidates.filter((pt) => {
    if (effectiveKind === 'frost') return (frostGrid[pt.row]?.[pt.col] ?? 0) === 0;
    if (effectiveKind === 'ivy') return (ivyGrid[pt.row]?.[pt.col] ?? 0) === 0;
    return true;
  });
  const pool = freshCandidates.length > 0 ? freshCandidates : candidates;
  const pick = pool[Math.floor(rng() * pool.length)];

  if (effectiveKind === 'frost') {
    const nextFrost = frostGrid.map((row) => [...row]);
    nextFrost[pick.row][pick.col] = Math.min(2, (nextFrost[pick.row][pick.col] ?? 0) + 1);
    return {
      appliedKind: 'frost',
      coord: pick,
      nextGrid: grid,
      nextFrost,
      nextIvy: ivyGrid,
    };
  }

  if (effectiveKind === 'ivy') {
    const nextIvy = ivyGrid.map((row) => [...row]);
    const targetHp = signature.levelId >= 75 ? 2 : 1;
    nextIvy[pick.row][pick.col] = Math.min(2, Math.max(targetHp, (nextIvy[pick.row][pick.col] ?? 0) + 1));
    return {
      appliedKind: 'ivy',
      coord: pick,
      nextGrid: grid,
      nextFrost: frostGrid,
      nextIvy,
    };
  }

  const nextGrid = grid.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
  const tile = nextGrid[pick.row][pick.col];
  if (tile) {
    tile.chainHp = effectiveKind === 'double_chain' ? 2 : 1;
  }
  return {
    appliedKind: effectiveKind,
    coord: pick,
    nextGrid,
    nextFrost: frostGrid,
    nextIvy: ivyGrid,
  };
}
