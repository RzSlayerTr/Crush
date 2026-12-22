import {
  BoardShapeName,
  CellCoord,
  GemColor,
  LevelArchetype,
  LevelDef,
  LevelObjective,
  MapChapterDef,
} from './types';

export const MAP_CHAPTERS: MapChapterDef[] = [
  {
    id: 'ch1_cottage',
    index: 0,
    name: { tr: 'Nordik Kulübe', en: 'Nordic Cottage' },
    subtitle: { tr: 'Bölüm 1–25', en: 'Levels 1–25' },
    accentColor: '#C87E45',
    levelRange: [1, 25],
    houseId: 'starter_home',
  },
  {
    id: 'ch2_loft',
    index: 1,
    name: { tr: 'Şehir Loftu', en: 'City Loft' },
    subtitle: { tr: 'Bölüm 26–50', en: 'Levels 26–50' },
    accentColor: '#4B8FA6',
    levelRange: [26, 50],
    houseId: 'compact_loft',
  },
  {
    id: 'ch3_villa',
    index: 2,
    name: { tr: 'Akdeniz Villası', en: 'Coast Villa' },
    subtitle: { tr: 'Bölüm 51–75', en: 'Levels 51–75' },
    accentColor: '#5B84B1',
    levelRange: [51, 75],
    houseId: 'grand_villa',
  },
  {
    id: 'ch4_penthouse',
    index: 3,
    name: { tr: 'Çatı Katı', en: 'Sun Penthouse' },
    subtitle: { tr: 'Bölüm 76–100', en: 'Levels 76–100' },
    accentColor: '#8B6246',
    levelRange: [76, 100],
    houseId: 'sun_penthouse',
  },
  {
    id: 'ch5_winter',
    index: 4,
    name: { tr: 'Kuzey Kış Bahçesi', en: 'Nordic Wintergarden' },
    subtitle: { tr: 'Bölüm 101–125', en: 'Levels 101–125' },
    accentColor: '#3A7CA5',
    levelRange: [101, 125],
  },
  {
    id: 'ch6_atelier',
    index: 5,
    name: { tr: 'Metropol Atölye', en: 'Metro Atelier' },
    subtitle: { tr: 'Bölüm 126–150', en: 'Levels 126–150' },
    accentColor: '#9E4B3A',
    levelRange: [126, 150],
  },
  {
    id: 'ch7_aegean',
    index: 6,
    name: { tr: 'Ege Pavilyonu', en: 'Aegean Pavilion' },
    subtitle: { tr: 'Bölüm 151–175', en: 'Levels 151–175' },
    accentColor: '#2B7A78',
    levelRange: [151, 175],
  },
  {
    id: 'ch8_horizon',
    index: 7,
    name: { tr: 'Büyük Ufuk', en: 'Grand Horizon' },
    subtitle: { tr: 'Bölüm 176–200', en: 'Levels 176–200' },
    accentColor: '#B56B1E',
    levelRange: [176, 200],
  },
];

const MASTER_COLORS: GemColor[] = ['ruby', 'sapphire', 'emerald', 'teal', 'amber', 'amethyst'];

const CH_NAMES: Record<number, { houseId: string; roomIds: string[]; prefixTr: string[]; prefixEn: string[] }> = {
  5: {
    houseId: 'starter_home',
    roomIds: ['h1_living', 'h1_kitchen', 'h1_bedroom'],
    prefixTr: [
      'Buzlu Avlu', 'Kar Çiçeği', 'Huş Galeri', 'Fener Köşesi', 'Kuzey Terası',
      'Kış Çaylığı', 'Ayaz Şömine', 'Sıcak Keten', 'Çam Koridoru', 'Kristal Hol',
      'Kardan Kemer', 'Kuzey Ayazı', 'Kış Güneşi', 'Kürk Sedir', 'Buzul Masa',
      'İskandinav Çatı', 'Seramik Ocak', 'Çam Esintisi', 'Kuzey Pencere', 'Kardelen Raf',
      'Frost Salonu', 'Gümüş Avize', 'Karlı Kemer', 'Kutup Köşkü', 'Kış Bahçesi Finali',
    ],
    prefixEn: [
      'Frost Court', 'Snow Bloom', 'Birch Gallery', 'Lantern Nook', 'North Terrace',
      'Winter Tea', 'Chill Hearth', 'Warm Linen', 'Pine Hall', 'Crystal Entry',
      'Snow Arch', 'Nordic Snap', 'Winter Sun', 'Fleece Bench', 'Glacier Table',
      'Nordic Roof', 'Ceramic Stove', 'Pine Breeze', 'North Window', 'Snowdrop Shelf',
      'Frost Salon', 'Silver Halo', 'Snow Vault', 'Polar Study', 'Wintergarden Finale',
    ],
  },
  6: {
    houseId: 'compact_loft',
    roomIds: ['h2_entry', 'h2_lounge', 'h2_studio'],
    prefixTr: [
      'Pirinç Atölye', 'Tuğla Hol', 'Loft Köprü', 'Tasarım Masası', 'Bakır Hat',
      'Şehir Işığı', 'Çelik Kemer', 'Kumaş Rafı', 'Gece Lambası', 'Ceviz Kiriş',
      'Çatı Penceresi', 'Atölye Kelepçesi', 'Beton Avlu', 'Bant Çarkı', 'Minimal Köşe',
      'Konyak Deri', 'Duman Cam', 'Şehir Terası', 'Stüdyo Merdiven', 'Akustik Duvar',
      'Pirinç Ray', 'Sıcak Galeri', 'Loft Kulesi', 'Çizim Stüdyosu', 'Metropol Finali',
    ],
    prefixEn: [
      'Brass Atelier', 'Brick Entry', 'Loft Bridge', 'Draft Desk', 'Copper Line',
      'City Glow', 'Steel Arch', 'Fabric Rack', 'Night Lamp', 'Walnut Beam',
      'Skylight Bay', 'Atelier Clamp', 'Concrete Court', 'Belt Drive', 'Calm Corner',
      'Cognac Lounge', 'Smoked Glass', 'Urban Deck', 'Studio Stair', 'Acoustic Wall',
      'Brass Rail', 'Warm Gallery', 'Loft Tower', 'Sketch Studio', 'Metro Finale',
    ],
  },
  7: {
    houseId: 'grand_villa',
    roomIds: ['h3_salon', 'h3_sunroom', 'h3_suite'],
    prefixTr: [
      'Ege Kapısı', 'Zeytin Avlu', 'Limon Veranda', 'Turkuaz Kemer', 'Taş Bahçe',
      'Begonvil Yolu', 'Deniz Esintisi', 'Mermer Havuz', 'Beyaz Pergola', 'Ada Köşesi',
      'Sarmaşık Duvar', 'Ege Sarmaşığı', 'Kıyı Terası', 'Sedir Gölgelik', 'Lavanta Hol',
      'Güneş Salonu', 'Seramik Çeşme', 'Rüzgâr Kemer', 'Süit Balkon', 'İnci Odası',
      'Zeytin Gölgelik', 'Sıcak Taş', 'Kumsal Pencere', 'Kıyı Kulesi', 'Pavilyon Finali',
    ],
    prefixEn: [
      'Aegean Gate', 'Olive Court', 'Lemon Porch', 'Teal Arch', 'Stone Garden',
      'Bougainvillea', 'Sea Breeze', 'Marble Basin', 'White Pergola', 'Island Nook',
      'Ivy Wall', 'Aegean Bloom', 'Coast Terrace', 'Cedar Shade', 'Lavender Hall',
      'Sun Salon', 'Tile Fountain', 'Wind Arch', 'Suite Balcony', 'Pearl Chamber',
      'Olive Shade', 'Warm Stone', 'Shore Window', 'Coast Tower', 'Pavilion Finale',
    ],
  },
  8: {
    houseId: 'sun_penthouse',
    roomIds: ['h4_terrace', 'h4_library', 'h4_skyline'],
    prefixTr: [
      'Altın Şafak', 'Ufuk Balkonu', 'Kütüphane Üst', 'Panorama Kemer', 'Bronz Hol',
      'Zirve Merdiven', 'Kehribar Oda', 'Yıldız Çatısı', 'Büyük Kasa', 'Ceviz Galeri',
      'Güneş Saati', 'Ufuk Mührü', 'Bulut Terası', 'Büyük Avize', 'Sessiz Arşiv',
      'Gökyüzü Yolu', 'Pırlanta Cam', 'Sıcak Mermer', 'Kubbe Salonu', 'Altın Köprü',
      'Mimar Zirvesi', 'Son Eskiz', 'Yüksek Avlu', 'Büyük Tac', 'İki Yüzüncü Zirve',
    ],
    prefixEn: [
      'Golden Dawn', 'Horizon Deck', 'Upper Library', 'Vista Arch', 'Bronze Hall',
      'Apex Stair', 'Amber Room', 'Star Roof', 'Grand Vault', 'Walnut Gallery',
      'Sundial Loft', 'Horizon Seal', 'Cloud Terrace', 'Grand Halo', 'Quiet Archive',
      'Sky Walk', 'Diamond Glass', 'Warm Marble', 'Dome Salon', 'Golden Bridge',
      'Summit Hall', 'Final Sketch', 'High Court', 'Master Crown', 'Bicentennial Finale',
    ],
  },
};

export const MASTER_LEVEL_TITLES: Record<string, { tr: string; en: string }> = (() => {
  const out: Record<string, { tr: string; en: string }> = {};
  for (const ch of [5, 6, 7, 8]) {
    const startId = (ch - 1) * 25 + 1;
    CH_NAMES[ch].prefixTr.forEach((tr, idx) => {
      const id = startId + idx;
      out[`master_${id}`] = { tr, en: CH_NAMES[ch].prefixEn[idx] };
    });
  }
  return out;
})();

const MASTER_SHAPES: BoardShapeName[] = [
  'octagon', 'courtyard', 'diamond', 'cross', 'bridge',
  'hourglass', 'u_shape', 'l_shape', 'corridor', 'terrace',
  'islands', 'twin_islands', 'asymmetric', 'corner_vault', 'arena',
];

const BOSS_SHAPES_MASTER: Record<number, BoardShapeName> = {
  112: 'courtyard',
  125: 'diamond',
  137: 'cross',
  150: 'corridor',
  162: 'bridge',
  175: 'terrace',
  187: 'hourglass',
  200: 'arena',
};

const REPLAY_FURNITURE_IDS = [
  'h1_liv_rug', 'h1_liv_sofa', 'h1_kit_table', 'h1_bed_bed',
  'h2_ent_rug', 'h2_lng_sofa', 'h2_stu_desk',
  'h3_sal_sofa', 'h3_sun_chair', 'h3_sui_bed',
  'h4_ter_chair', 'h4_lib_desk', 'h4_sky_sofa',
];

function round50(n: number): number {
  return Math.max(50, Math.round(n / 50) * 50);
}

function openCells(rows: number, cols: number, blocked: Set<string>): CellCoord[] {
  const out: CellCoord[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!blocked.has(`${r},${c}`)) out.push({ row: r, col: c });
    }
  }
  return out;
}

export function buildMasterLevels101To200(
  shapeHolesFn: (shape: BoardShapeName, rows: number, cols: number) => CellCoord[]
): LevelDef[] {
  const levels: LevelDef[] = [];

  for (let levelNumber = 101; levelNumber <= 200; levelNumber++) {
    const chapter = Math.floor((levelNumber - 1) / 25) + 1; // 5..8
    const localIdx = (levelNumber - 1) % 25; // 0..24
    const meta = CH_NAMES[chapter];
    const roomId = meta.roomIds[localIdx % meta.roomIds.length];

    const isBoss = levelNumber === 125 || levelNumber === 150 || levelNumber === 175 || levelNumber === 200;
    const isMiniBoss = levelNumber === 112 || levelNumber === 137 || levelNumber === 162 || levelNumber === 187;
    const isBreather = !isBoss && !isMiniBoss && (localIdx === 4 || localIdx === 14 || localIdx === 20);

    const shape: BoardShapeName =
      BOSS_SHAPES_MASTER[levelNumber] ??
      (isBreather ? 'octagon' : MASTER_SHAPES[(levelNumber * 3 + chapter) % MASTER_SHAPES.length]);

    const { rows, cols } = isBoss
      ? { rows: 8, cols: 8 }
      : isMiniBoss
        ? levelNumber % 2 === 0
          ? { rows: 7, cols: 8 }
          : { rows: 8, cols: 7 }
        : isBreather
          ? { rows: 6, cols: 7 }
          : localIdx % 5 === 1
            ? { rows: 7, cols: 8 }
            : localIdx % 5 === 3
              ? { rows: 8, cols: 7 }
              : { rows: 7, cols: 7 };

    const holes = shapeHolesFn(shape, rows, cols);
    const holeKeys = new Set(holes.map((h) => `${h.row},${h.col}`));
    const occupied = new Set<string>(holeKeys);

    // Choose archetype with genuine rhythmic variety
    let archetype: LevelArchetype;
    if (isBoss || isMiniBoss) {
      archetype = 'milestone_boss';
    } else if (isBreather) {
      archetype = localIdx % 2 === 0 ? 'bomb_craft' : 'color_harvest';
    } else {
      const cycle: LevelArchetype[] = [
        'frost_clear',
        'conveyor_flow',
        'ivy_control',
        'delivery',
        'chain_break',
        'stone_breaker',
        'crate_hunt',
        'color_harvest',
        'bomb_craft',
      ];
      archetype = cycle[(localIdx + chapter * 2) % cycle.length];
    }

    const interior = openCells(rows, cols, occupied).filter(
      (pt) => pt.row >= 1 && pt.row <= rows - 2 && pt.col >= 1 && pt.col <= cols - 2
    );
    // Deterministic spatial offset so neighboring levels never look identical
    const seed = (levelNumber * 7 + chapter * 13) % Math.max(1, interior.length);
    const rotated = [...interior.slice(seed), ...interior.slice(0, seed)];

    // Stones (1–2 HP)
    const stones: Array<{ row: number; col: number; hp: number }> = [];
    const wantStones = isBoss || isMiniBoss ? 3 : archetype === 'stone_breaker' ? 3 : archetype === 'crate_hunt' ? 1 : isBreather ? 0 : (localIdx % 3 === 0 ? 2 : 0);
    for (const pt of rotated) {
      if (stones.length >= wantStones) break;
      const k = `${pt.row},${pt.col}`;
      if (occupied.has(k)) continue;
      // Avoid crowding top/bottom edge rows
      if (pt.row === 0 || pt.row === rows - 1) continue;
      occupied.add(k);
      stones.push({ row: pt.row, col: pt.col, hp: chapter >= 7 || isBoss || stones.length % 2 === 0 ? 2 : 1 });
    }

    // Crates (replay bonus tokens using existing valid furniture IDs)
    const crates: Array<{ furnitureId: string; row: number; col: number; hp: number }> = [];
    const wantCrates = isBoss ? 3 : isMiniBoss ? 2 : archetype === 'crate_hunt' ? 3 : isBreather ? 1 : (localIdx % 4 === 1 ? 2 : 1);
    for (const pt of [...rotated].reverse()) {
      if (crates.length >= wantCrates) break;
      const k = `${pt.row},${pt.col}`;
      if (occupied.has(k)) continue;
      occupied.add(k);
      crates.push({
        furnitureId: REPLAY_FURNITURE_IDS[(levelNumber + crates.length) % REPLAY_FURNITURE_IDS.length],
        row: pt.row,
        col: pt.col,
        hp: chapter >= 6 || isBoss ? 2 : 1,
      });
    }

    // Conveyors (1–3 belts depending on chapter & archetype)
    const conveyors: Array<{ row: number; direction: 'left' | 'right' }> = [];
    if (archetype === 'conveyor_flow' || isBoss || (isMiniBoss && chapter >= 6)) {
      const r1 = Math.max(1, Math.min(rows - 2, Math.floor(rows / 2) - 1));
      const r2 = Math.max(1, Math.min(rows - 2, Math.floor(rows / 2) + 1));
      conveyors.push({ row: r1, direction: levelNumber % 2 === 0 ? 'right' : 'left' });
      if ((chapter >= 6 && archetype === 'conveyor_flow') || isBoss) {
        if (r2 !== r1) conveyors.push({ row: r2, direction: levelNumber % 2 === 0 ? 'left' : 'right' });
      }
      if (levelNumber === 200 && rows >= 8) {
        const mid = Math.floor(rows / 2);
        if (mid !== r1 && mid !== r2) conveyors.push({ row: mid, direction: 'right' });
      }
    }

    // Chains (1–2 HP brass straps)
    const chains: CellCoord[] = [];
    const chainKeys = new Set<string>();
    const wantChains = isBoss ? 4 : isMiniBoss ? 3 : archetype === 'chain_break' ? 4 : isBreather ? 0 : (localIdx % 3 === 2 ? 2 : 0);
    for (const pt of openCells(rows, cols, occupied)) {
      if (chains.length >= wantChains) break;
      if ((pt.row + pt.col + levelNumber) % 2 !== 0) continue;
      if (pt.row === 0 || pt.row === rows - 1) continue;
      const k = `${pt.row},${pt.col}`;
      if (!chainKeys.has(k)) {
        chainKeys.add(k);
        chains.push(pt);
      }
    }
    const chainSpecs =
      chains.length > 0
        ? chains.map((ch, idx) => ({
            row: ch.row,
            col: ch.col,
            hp: (chapter >= 7 || isBoss || (idx % 2 === 0 && chapter >= 6) ? 2 : 1) as 1 | 2,
          }))
        : undefined;

    // Frost glaze (1–2 HP)
    let frost: Array<{ row: number; col: number; hp: 1 | 2 }> | undefined;
    const frostKeys = new Set<string>();
    if (archetype === 'frost_clear' || levelNumber === 125 || levelNumber === 175 || levelNumber === 200) {
      const targetFrost = isBoss ? 10 : Math.min(12, 7 + (chapter - 5));
      const pool = openCells(rows, cols, occupied).filter(
        (pt) => pt.row >= 1 && pt.row <= rows - 2 && pt.col >= 1 && pt.col <= cols - 2
      );
      const chosen = pool.slice(0, targetFrost);
      if (chosen.length > 0) {
        frost = chosen.map((pt, idx) => {
          frostKeys.add(`${pt.row},${pt.col}`);
          return {
            row: pt.row,
            col: pt.col,
            hp: (isBoss || idx % 2 === 0 ? 2 : 1) as 1 | 2,
          };
        });
      }
    }

    // Delivery blueprint scrolls
    let collectibles: CellCoord[] | undefined;
    let deliveryCols: number[] | undefined;
    if (archetype === 'delivery' || levelNumber === 150 || levelNumber === 187 || levelNumber === 200) {
      const validCols: number[] = [];
      for (let c = 1; c < cols - 1; c++) {
        const bottomOpen = !holeKeys.has(`${rows - 1},${c}`);
        const topCell = [0, 1].find((r) => !occupied.has(`${r},${c}`));
        if (bottomOpen && topCell !== undefined) validCols.push(c);
      }
      if (validCols.length > 0) {
        const wantDeliv = Math.min(validCols.length, isBoss ? 3 : 2);
        const step = Math.max(1, Math.floor(validCols.length / wantDeliv));
        const chosenCols: number[] = [];
        for (let i = 0; i < validCols.length && chosenCols.length < wantDeliv; i += step) {
          chosenCols.push(validCols[i]);
        }
        deliveryCols = chosenCols;
        collectibles = chosenCols.map((c) => {
          const r = !occupied.has(`0,${c}`) ? 0 : 1;
          occupied.add(`${r},${c}`);
          return { row: r, col: c };
        });
        for (let i = chains.length - 1; i >= 0; i--) {
          if (collectibles.some((col) => col.row === chains[i].row && col.col === chains[i].col)) {
            chainKeys.delete(`${chains[i].row},${chains[i].col}`);
            chains.splice(i, 1);
          }
        }
      }
    }

    // Spreading Ivy (1–2 HP rose-briar ivy)
    let ivy: CellCoord[] | undefined;
    let ivySpecs: Array<{ row: number; col: number; hp: 1 | 2 }> | undefined;
    if (archetype === 'ivy_control' || levelNumber === 125 || levelNumber === 162 || levelNumber === 175 || levelNumber === 200) {
      const forbid = new Set<string>([...occupied, ...frostKeys, ...chainKeys]);
      const pool = openCells(rows, cols, forbid).filter(
        (pt) => pt.row >= 1 && pt.row <= rows - 2 && pt.col >= 1 && pt.col <= cols - 2
      );
      const cr = (rows - 1) / 2;
      const cc = (cols - 1) / 2;
      pool.sort((a, b) => Math.hypot(a.row - cr, a.col - cc) - Math.hypot(b.row - cr, b.col - cc));
      const wantIvy = isBoss ? 4 : isMiniBoss ? 4 : Math.min(5, 3 + (chapter >= 7 ? 1 : 0));
      const chosen = pool.slice(0, wantIvy);
      if (chosen.length > 0) {
        ivy = chosen;
        ivySpecs = chosen.map((pt, idx) => ({
          row: pt.row,
          col: pt.col,
          hp: (isBoss || chapter >= 7 || idx % 2 === 0 ? 2 : 1) as 1 | 2,
        }));
      }
    }

    // Rebalanced wave-like moves & realistic monotonically increasing star thresholds
    const progress = (levelNumber - 101) / 99; // 0..1
    const baseStar1 = round50(7800 + progress * 6400);
    const star1 = isBreather ? round50(baseStar1 * 0.85) : baseStar1;
    const star2 = round50(star1 * 1.42);
    const star3 = round50(star1 * 1.88);

    const load =
      crates.reduce((s, c) => s + c.hp, 0) * 0.5 +
      stones.reduce((s, x) => s + x.hp, 0) * 0.45 +
      chains.length * 0.4 +
      conveyors.length * 0.55 +
      (frost?.length ?? 0) * 0.25 +
      (ivy?.length ?? 0) * 0.45 +
      (collectibles?.length ?? 0) * 1.1;

    const moves = isBoss
      ? Math.min(29, 25 + Math.floor(load * 0.22))
      : isMiniBoss
        ? Math.min(27, 23 + Math.floor(load * 0.22))
        : isBreather
          ? Math.max(17, Math.min(20, 17 + Math.floor(load * 0.2)))
          : Math.max(19, Math.min(26, 19 + Math.floor(load * 0.35)));

    const numColors = chapter >= 7 && (localIdx % 3 === 0 || isBoss) ? 6 : 5;

    // Objectives strictly aligned with actual obstacles present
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
    if (isBoss) {
      objectives.push({ kind: 'special', target: levelNumber === 200 ? 3 : 2 });
    } else if (isMiniBoss) {
      if (chains.length > 0) objectives.push({ kind: 'chains', target: Math.min(3, chains.length) });
      else if (stones.length > 0) objectives.push({ kind: 'stones', target: stones.length });
    } else {
      if (archetype === 'bomb_craft') objectives.push({ kind: 'special', target: chapter >= 7 ? 3 : 2 });
      if (archetype === 'color_harvest') {
        objectives.push({
          kind: 'color',
          color: MASTER_COLORS[(levelNumber + chapter) % numColors],
          target: Math.min(26, 16 + (chapter - 4) * 2),
        });
      }
      if (archetype === 'chain_break' && chains.length > 0) {
        objectives.push({ kind: 'chains', target: chains.length });
      }
      if (archetype === 'stone_breaker' && stones.length > 0) {
        objectives.push({ kind: 'stones', target: stones.length });
      }
      if (archetype === 'crate_hunt' && crates.length > 0) {
        objectives.push({ kind: 'crates', target: crates.length });
      }
      if (archetype === 'conveyor_flow') {
        if (chains.length > 0) objectives.push({ kind: 'chains', target: chains.length });
        else {
          objectives.push({
            kind: 'color',
            color: MASTER_COLORS[(levelNumber + 2) % numColors],
            target: Math.min(24, 15 + (chapter - 4) * 2),
          });
        }
      }
    }
    objectives.push({ kind: 'score', target: star1 });

    const difficulty: 1 | 2 | 3 | 4 | 5 = isBoss
      ? 5
      : isBreather
        ? 3
        : chapter >= 7
          ? 5
          : 4;

    levels.push({
      id: levelNumber,
      houseId: meta.houseId,
      roomId,
      titleKey: `master_${levelNumber}`,
      shape,
      rows,
      cols,
      moves,
      numColors,
      starThresholds: [star1, Math.max(star1 + 150, star2), Math.max(star2 + 200, star3)],
      holes: holes.length > 0 ? holes : undefined,
      stones: stones.length > 0 ? stones : undefined,
      chains: chains.length > 0 ? chains : undefined,
      chainSpecs: chainSpecs && chains.length > 0 ? chainSpecs.slice(0, chains.length) : undefined,
      conveyors: conveyors.length > 0 ? conveyors : undefined,
      crates,
      frost,
      ivy,
      ivySpecs,
      collectibles,
      deliveryCols,
      archetype,
      chapter,
      difficulty,
      isBoss,
      isMiniBoss,
      objectives,
      rewardTokens: isBoss ? 3 : isMiniBoss ? 1 : 0,
    });
  }

  return levels;
}
