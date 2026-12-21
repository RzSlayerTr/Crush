import { ALL_GEM_COLORS, shapeHoles } from './catalog';
import { BoosterKey } from './economy';
import { BoardShapeName, CellCoord, LevelArchetype, LevelDef, LevelObjective } from './types';

export interface DailyChallengeDef {
  dateKey: string;
  yesterdayKey: string;
  level: LevelDef;
  rewardTokens: number;
  rewardBooster: BoosterKey;
}

export interface WeeklyStageDef {
  stageIndex: number; // 0..4
  title: { tr: string; en: string };
  level: LevelDef;
  rewardTokens: number;
}

export interface BonusLevelDef {
  bonusId: number;
  unlockAtLevel: number;
  title: { tr: string; en: string };
  subtitle: { tr: string; en: string };
  level: LevelDef;
  rewardTokens: number;
  rewardBooster: BoosterKey;
}

function hashSeed(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeSeededRng(seedStr: string): () => number {
  let s = hashSeed(seedStr) || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

export function getUtcDateKey(date: Date = new Date()): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayUtcKey(date: Date = new Date()): string {
  const prev = new Date(date.getTime() - 24 * 60 * 60 * 1000);
  return getUtcDateKey(prev);
}

export function getIsoWeekKey(date: Date = new Date()): string {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

const CHALLENGE_SHAPES: BoardShapeName[] = [
  'octagon',
  'diamond',
  'hourglass',
  'courtyard',
  'arena',
  'bridge',
  'terrace',
  'asymmetric',
];

const BOOSTER_CYCLE: BoosterKey[] = ['hammer', 'shuffle', 'extraMoves', 'paintbrush'];

export function getDailyChallengeDef(dateKey: string = getUtcDateKey()): DailyChallengeDef {
  const rng = makeSeededRng(`daily:${dateKey}`);
  const shape = CHALLENGE_SHAPES[Math.floor(rng() * CHALLENGE_SHAPES.length)];
  const rows = rng() > 0.45 ? 7 : 8;
  const cols = rows === 8 ? 8 : rng() > 0.5 ? 7 : 8;
  const holes = shapeHoles(shape, rows, cols);
  const holeKeys = new Set(holes.map((h) => `${h.row},${h.col}`));
  const numColors = rng() > 0.4 ? 5 : 6;

  const archetypePool: LevelArchetype[] = [
    'frost_clear',
    'delivery',
    'bomb_craft',
    'color_harvest',
    'stone_breaker',
    'ivy_control',
    'chain_break',
  ];
  const archetype = archetypePool[Math.floor(rng() * archetypePool.length)];

  const occupied = new Set<string>(holeKeys);
  const stones: Array<{ row: number; col: number; hp: number }> = [];
  const stoneCount = archetype === 'stone_breaker' ? 4 : 2;
  for (let i = 0; i < 20 && stones.length < stoneCount; i++) {
    const r = 1 + Math.floor(rng() * (rows - 2));
    const c = 1 + Math.floor(rng() * (cols - 2));
    const k = `${r},${c}`;
    if (!occupied.has(k)) {
      occupied.add(k);
      stones.push({ row: r, col: c, hp: rng() > 0.5 ? 2 : 1 });
    }
  }

  let frost: Array<{ row: number; col: number; hp: 1 | 2 }> | undefined;
  if (archetype === 'frost_clear') {
    frost = [];
    for (let r = 1; r < rows - 1 && frost.length < 10; r++) {
      for (let c = 1; c < cols - 1 && frost.length < 10; c++) {
        const k = `${r},${c}`;
        if (!occupied.has(k) && rng() > 0.3) {
          frost.push({ row: r, col: c, hp: rng() > 0.6 ? 2 : 1 });
        }
      }
    }
    if (frost.length < 6) {
      for (let r = 1; r < rows - 1 && frost.length < 6; r++) {
        for (let c = 1; c < cols - 1 && frost.length < 6; c++) {
          const k = `${r},${c}`;
          if (!occupied.has(k) && !frost.some((f) => f.row === r && f.col === c)) {
            frost.push({ row: r, col: c, hp: 1 });
          }
        }
      }
    }
  }

  let collectibles: CellCoord[] | undefined;
  let deliveryCols: number[] | undefined;
  if (archetype === 'delivery') {
    deliveryCols = [];
    collectibles = [];
    for (let c = 1; c < cols - 1 && deliveryCols.length < 2; c += 2) {
      if (!holeKeys.has(`${rows - 1},${c}`) && !occupied.has(`0,${c}`)) {
        deliveryCols.push(c);
        collectibles.push({ row: 0, col: c });
        occupied.add(`0,${c}`);
      }
    }
  }

  let ivy: CellCoord[] | undefined;
  if (archetype === 'ivy_control') {
    ivy = [];
    const midR = Math.floor(rows / 2);
    const midC = Math.floor(cols / 2);
    for (let r = midR - 1; r <= midR + 1 && ivy.length < 4; r++) {
      for (let c = midC - 1; c <= midC + 1 && ivy.length < 4; c++) {
        if (r >= 1 && r < rows - 1 && c >= 1 && c < cols - 1 && !occupied.has(`${r},${c}`)) {
          ivy.push({ row: r, col: c });
        }
      }
    }
  }

  let chains: CellCoord[] | undefined;
  if (archetype === 'chain_break') {
    chains = [];
    for (let r = 1; r < rows - 1 && chains.length < 4; r++) {
      for (let c = 1; c < cols - 1 && chains.length < 4; c++) {
        if (!occupied.has(`${r},${c}`) && rng() > 0.55) {
          chains.push({ row: r, col: c });
          occupied.add(`${r},${c}`);
        }
      }
    }
    if (chains.length < 2) {
      for (let r = 1; r < rows - 1 && chains.length < 3; r++) {
        for (let c = 1; c < cols - 1 && chains.length < 3; c++) {
          if (!occupied.has(`${r},${c}`)) {
            chains.push({ row: r, col: c });
            occupied.add(`${r},${c}`);
          }
        }
      }
    }
  }

  const conveyors =
    rng() > 0.45
      ? [{ row: Math.floor(rows / 2), direction: (rng() > 0.5 ? 'right' : 'left') as 'right' | 'left' }]
      : undefined;

  const star1 = 2600 + Math.floor(rng() * 6) * 200;
  const objectives: LevelObjective[] = [];
  if (collectibles && collectibles.length > 0) {
    objectives.push({ kind: 'deliver', target: collectibles.length });
  }
  if (frost && frost.length > 0) {
    objectives.push({ kind: 'frost', target: frost.length });
  }
  if (ivy && ivy.length > 0) {
    objectives.push({ kind: 'ivy', target: ivy.length });
  }
  if (chains && chains.length > 0) {
    objectives.push({ kind: 'chains', target: chains.length });
  }
  if (archetype === 'bomb_craft') {
    objectives.push({ kind: 'special', target: 2 });
  }
  if (archetype === 'color_harvest') {
    const color = ALL_GEM_COLORS[Math.floor(rng() * numColors)];
    objectives.push({ kind: 'color', color, target: 16 });
  }
  if (archetype === 'stone_breaker' && stones.length > 0) {
    objectives.push({ kind: 'stones', target: stones.length });
  }
  objectives.push({ kind: 'score', target: star1 });

  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));

  return {
    dateKey,
    yesterdayKey: getYesterdayUtcKey(dt),
    rewardTokens: 1,
    rewardBooster: BOOSTER_CYCLE[Math.floor(rng() * BOOSTER_CYCLE.length)],
    level: {
      id: 9001,
      houseId: 'daily',
      roomId: 'daily',
      titleKey: 'daily',
      shape,
      rows,
      cols,
      moves: 22,
      numColors,
      starThresholds: [star1, Math.round(star1 * 1.45), Math.round(star1 * 1.95)],
      holes: holes.length > 0 ? holes : undefined,
      stones,
      chains,
      conveyors,
      crates: [],
      frost,
      ivy,
      collectibles,
      deliveryCols,
      archetype,
      difficulty: 3,
      objectives,
      rewardTokens: 1,
    },
  };
}

export function getWeeklyChallengeStages(weekKey: string = getIsoWeekKey()): WeeklyStageDef[] {
  const rng = makeSeededRng(`weekly:${weekKey}`);
  const stageConfigs: Array<{
    title: { tr: string; en: string };
    archetype: LevelArchetype;
    rows: number;
    cols: number;
    moves: number;
    numColors: number;
    star1: number;
    rewardTokens: number;
    isBoss?: boolean;
  }> = [
    {
      title: { tr: '1. Eskiz Masası', en: '1. Drafting Table' },
      archetype: 'score_rush',
      rows: 6,
      cols: 6,
      moves: 18,
      numColors: 5,
      star1: 1800,
      rewardTokens: 1,
    },
    {
      title: { tr: '2. Buzlu Galeri', en: '2. Frosted Gallery' },
      archetype: 'frost_clear',
      rows: 7,
      cols: 7,
      moves: 21,
      numColors: 5,
      star1: 2800,
      rewardTokens: 1,
    },
    {
      title: { tr: '3. Plan Teslimatı', en: '3. Blueprint Drop' },
      archetype: 'delivery',
      rows: 7,
      cols: 7,
      moves: 22,
      numColors: 5,
      star1: 3600,
      rewardTokens: 1,
    },
    {
      title: { tr: '4. Bomba Atölyesi', en: '4. Bomb Workshop' },
      archetype: 'bomb_craft',
      rows: 7,
      cols: 8,
      moves: 23,
      numColors: 6,
      star1: 4500,
      rewardTokens: 1,
    },
    {
      title: { tr: '5. Haftalık Baş Mimar', en: '5. Weekly Grand Studio' },
      archetype: 'milestone_boss',
      rows: 8,
      cols: 8,
      moves: 25,
      numColors: 6,
      star1: 5800,
      rewardTokens: 2,
      isBoss: true,
    },
  ];

  return stageConfigs.map((cfg, idx) => {
    const shape = CHALLENGE_SHAPES[(Math.floor(rng() * CHALLENGE_SHAPES.length) + idx) % CHALLENGE_SHAPES.length];
    const holes = shapeHoles(shape, cfg.rows, cfg.cols);
    const holeKeys = new Set(holes.map((h) => `${h.row},${h.col}`));
    const occupied = new Set(holeKeys);

    const stones =
      idx >= 2
        ? [{ row: Math.floor(cfg.rows / 2), col: Math.floor(cfg.cols / 2) - 1, hp: idx >= 4 ? 2 : 1 }].filter(
            (s) => !occupied.has(`${s.row},${s.col}`)
          )
        : [];
    stones.forEach((s) => occupied.add(`${s.row},${s.col}`));

    const frost =
      cfg.archetype === 'frost_clear' || cfg.isBoss
        ? Array.from({ length: cfg.isBoss ? 10 : 8 }, (_, k) => {
            const r = 1 + (k % (cfg.rows - 2));
            const c = 1 + (Math.floor(k / 2) % (cfg.cols - 2));
            return { row: r, col: c, hp: (cfg.isBoss && k % 2 === 0 ? 2 : 1) as 1 | 2 };
          }).filter((f, i, arr) => !occupied.has(`${f.row},${f.col}`) && arr.findIndex((x) => x.row === f.row && x.col === f.col) === i)
        : undefined;

    const deliveryCols =
      cfg.archetype === 'delivery' || cfg.isBoss
        ? [1, cfg.cols - 2].filter((c) => !holeKeys.has(`${cfg.rows - 1},${c}`) && !occupied.has(`0,${c}`))
        : undefined;
    const collectibles = deliveryCols?.map((c) => ({ row: 0, col: c }));

    const objectives: LevelObjective[] = [];
    if (collectibles && collectibles.length > 0) {
      objectives.push({ kind: 'deliver', target: collectibles.length });
    }
    if (frost && frost.length > 0) {
      objectives.push({ kind: 'frost', target: frost.length });
    }
    if (cfg.archetype === 'bomb_craft') {
      objectives.push({ kind: 'special', target: 3 });
    }
    objectives.push({ kind: 'score', target: cfg.star1 });

    return {
      stageIndex: idx,
      title: cfg.title,
      rewardTokens: cfg.rewardTokens,
      level: {
        id: 9101 + idx,
        houseId: 'weekly',
        roomId: 'weekly',
        titleKey: 'weekly',
        shape,
        rows: cfg.rows,
        cols: cfg.cols,
        moves: cfg.moves,
        numColors: cfg.numColors,
        starThresholds: [cfg.star1, Math.round(cfg.star1 * 1.45), Math.round(cfg.star1 * 1.95)],
        holes: holes.length > 0 ? holes : undefined,
        stones: stones.length > 0 ? stones : undefined,
        conveyors: idx >= 3 ? [{ row: Math.floor(cfg.rows / 2), direction: 'right' }] : undefined,
        crates: [],
        frost,
        collectibles,
        deliveryCols,
        archetype: cfg.archetype,
        difficulty: (Math.min(5, idx + 1) as 1 | 2 | 3 | 4 | 5),
        isBoss: cfg.isBoss,
        objectives,
        rewardTokens: cfg.rewardTokens,
      },
    };
  });
}

export const WEEKLY_GRAND_REWARD_TOKENS = 3;

export const BONUS_LEVELS: BonusLevelDef[] = (() => {
  const specs: Array<{
    bonusId: number;
    unlockAtLevel: number;
    title: { tr: string; en: string };
    subtitle: { tr: string; en: string };
    shape: BoardShapeName;
    rows: number;
    cols: number;
    moves: number;
    numColors: number;
    archetype: LevelArchetype;
    rewardTokens: number;
    rewardBooster: BoosterKey;
    frostCount?: number;
    frostHp2?: boolean;
    deliveryCols?: number[];
    stoneCoords?: Array<{ row: number; col: number; hp: number }>;
    conveyors?: Array<{ row: number; direction: 'left' | 'right' }>;
    specialTarget?: number;
    star1: number;
  }> = [
    {
      bonusId: 1,
      unlockAtLevel: 8,
      title: { tr: 'Kasa I: Mini Küp', en: 'Vault I: Compact Cube' },
      subtitle: { tr: '6×6 dar alanda bomba zincirleri', en: 'Tight 6×6 bomb chain challenge' },
      shape: 'square',
      rows: 6,
      cols: 6,
      moves: 16,
      numColors: 4,
      archetype: 'bomb_craft',
      rewardTokens: 1,
      rewardBooster: 'hammer',
      specialTarget: 2,
      star1: 2200,
    },
    {
      bonusId: 2,
      unlockAtLevel: 18,
      title: { tr: 'Kasa II: Buzul Avlu', en: 'Vault II: Glazed Court' },
      subtitle: { tr: 'Sekizgen tahtada seramik buz çözme', en: 'Melt glaze ice in an octagon hall' },
      shape: 'octagon',
      rows: 7,
      cols: 7,
      moves: 20,
      numColors: 5,
      archetype: 'frost_clear',
      rewardTokens: 1,
      rewardBooster: 'shuffle',
      frostCount: 10,
      star1: 3000,
    },
    {
      bonusId: 3,
      unlockAtLevel: 28,
      title: { tr: 'Kasa III: Çifte Teslimat', en: 'Vault III: Twin Dispatch' },
      subtitle: { tr: 'İki rulo, hareketli bant üzerinde', en: 'Drop twin scrolls past a belt' },
      shape: 'bridge',
      rows: 7,
      cols: 7,
      moves: 21,
      numColors: 5,
      archetype: 'delivery',
      rewardTokens: 2,
      rewardBooster: 'extraMoves',
      deliveryCols: [1, 5],
      conveyors: [{ row: 3, direction: 'right' }],
      star1: 3500,
    },
    {
      bonusId: 4,
      unlockAtLevel: 40,
      title: { tr: 'Kasa IV: Mermer Kafes', en: 'Vault IV: Marble Lattice' },
      subtitle: { tr: 'Çift katmanlı taşları temizle', en: 'Shatter fortified marble stones' },
      shape: 'cross',
      rows: 7,
      cols: 7,
      moves: 21,
      numColors: 5,
      archetype: 'stone_breaker',
      rewardTokens: 2,
      rewardBooster: 'hammer',
      stoneCoords: [
        { row: 2, col: 3, hp: 2 },
        { row: 4, col: 3, hp: 2 },
        { row: 3, col: 2, hp: 2 },
        { row: 3, col: 4, hp: 2 },
      ],
      star1: 4200,
    },
    {
      bonusId: 5,
      unlockAtLevel: 55,
      title: { tr: 'Kasa V: Kristal Teras', en: 'Vault V: Crystal Terrace' },
      subtitle: { tr: '8×7 çift katlı seramik buz', en: '8×7 double-layer glazed ice arena' },
      shape: 'terrace',
      rows: 8,
      cols: 7,
      moves: 23,
      numColors: 6,
      archetype: 'frost_clear',
      rewardTokens: 2,
      rewardBooster: 'paintbrush',
      frostCount: 12,
      frostHp2: true,
      star1: 5200,
    },
    {
      bonusId: 6,
      unlockAtLevel: 70,
      title: { tr: 'Kasa VI: Hızlı Kurye', en: 'Vault VI: Express Courier' },
      subtitle: { tr: '3 Altın Plan Rulosunu indir', en: 'Guide 3 Golden Scrolls to the exits' },
      shape: 'arena',
      rows: 8,
      cols: 8,
      moves: 24,
      numColors: 6,
      archetype: 'delivery',
      rewardTokens: 2,
      rewardBooster: 'extraMoves',
      deliveryCols: [1, 3, 6],
      conveyors: [
        { row: 2, direction: 'left' },
        { row: 5, direction: 'right' },
      ],
      star1: 6200,
    },
    {
      bonusId: 7,
      unlockAtLevel: 85,
      title: { tr: 'Kasa VII: Altın Patlama', en: 'Vault VII: Golden Blast' },
      subtitle: { tr: 'Büyük 8×8 özel taş ustalığı', en: 'Grand 8×8 special craft showcase' },
      shape: 'courtyard',
      rows: 8,
      cols: 8,
      moves: 24,
      numColors: 6,
      archetype: 'bomb_craft',
      rewardTokens: 3,
      rewardBooster: 'paintbrush',
      specialTarget: 4,
      frostCount: 8,
      frostHp2: true,
      star1: 7200,
    },
    {
      bonusId: 8,
      unlockAtLevel: 95,
      title: { tr: 'Kasa VIII: Büyük Mimar', en: 'Vault VIII: Grand Architect' },
      subtitle: { tr: 'Buz, teslimat ve skor bir arada', en: 'Ultimate frost, scroll & score test' },
      shape: 'arena',
      rows: 8,
      cols: 8,
      moves: 26,
      numColors: 6,
      archetype: 'bonus_puzzle',
      rewardTokens: 4,
      rewardBooster: 'paintbrush',
      frostCount: 10,
      frostHp2: true,
      deliveryCols: [2, 5],
      conveyors: [{ row: 4, direction: 'right' }],
      star1: 8500,
    },
  ];

  return specs.map((sp) => {
    const holes = shapeHoles(sp.shape, sp.rows, sp.cols);
    const holeKeys = new Set(holes.map((h) => `${h.row},${h.col}`));
    const occupied = new Set(holeKeys);

    const stones = (sp.stoneCoords ?? []).filter((s) => !occupied.has(`${s.row},${s.col}`));
    stones.forEach((s) => occupied.add(`${s.row},${s.col}`));

    const deliveryCols = sp.deliveryCols?.filter(
      (c) => !holeKeys.has(`${sp.rows - 1},${c}`) && !occupied.has(`0,${c}`)
    );
    const collectibles = deliveryCols?.map((c) => {
      occupied.add(`0,${c}`);
      return { row: 0, col: c };
    });

    let frost: Array<{ row: number; col: number; hp: 1 | 2 }> | undefined;
    if (sp.frostCount) {
      frost = [];
      for (let r = 1; r < sp.rows - 1 && frost.length < sp.frostCount; r++) {
        for (let c = 1; c < sp.cols - 1 && frost.length < sp.frostCount; c++) {
          if (!occupied.has(`${r},${c}`)) {
            frost.push({ row: r, col: c, hp: sp.frostHp2 && (r + c) % 2 === 0 ? 2 : 1 });
          }
        }
      }
    }

    const objectives: LevelObjective[] = [];
    if (collectibles && collectibles.length > 0) {
      objectives.push({ kind: 'deliver', target: collectibles.length });
    }
    if (frost && frost.length > 0) {
      objectives.push({ kind: 'frost', target: frost.length });
    }
    if (stones.length > 0) {
      objectives.push({ kind: 'stones', target: stones.length });
    }
    if (sp.specialTarget) {
      objectives.push({ kind: 'special', target: sp.specialTarget });
    }
    objectives.push({ kind: 'score', target: sp.star1 });

    return {
      bonusId: sp.bonusId,
      unlockAtLevel: sp.unlockAtLevel,
      title: sp.title,
      subtitle: sp.subtitle,
      rewardTokens: sp.rewardTokens,
      rewardBooster: sp.rewardBooster,
      level: {
        id: 9200 + sp.bonusId,
        houseId: 'bonus',
        roomId: 'bonus',
        titleKey: `bonus_${sp.bonusId}`,
        shape: sp.shape,
        rows: sp.rows,
        cols: sp.cols,
        moves: sp.moves,
        numColors: sp.numColors,
        starThresholds: [sp.star1, Math.round(sp.star1 * 1.45), Math.round(sp.star1 * 1.95)],
        holes: holes.length > 0 ? holes : undefined,
        stones: stones.length > 0 ? stones : undefined,
        conveyors: sp.conveyors,
        crates: [],
        frost,
        collectibles,
        deliveryCols,
        archetype: sp.archetype,
        difficulty: sp.bonusId >= 6 ? 5 : sp.bonusId >= 3 ? 4 : 3,
        objectives,
        rewardTokens: sp.rewardTokens,
      },
    };
  });
})();
