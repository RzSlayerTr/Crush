import type { BossSignatureDef } from './bossMechanics';
import {
  buildBlockedSet,
  buildHoleSet,
  canSwapCells,
  cellKey,
  cloneGrid,
  expandSpecialClears,
  findImpactedCrateIds,
  findImpactedStoneIds,
  findMatches,
  findValidMove,
  getDeliveryExitCells,
} from './matchEngine';
import {
  CellCoord,
  CrateState,
  IntroMechanic,
  Language,
  LevelDef,
  StoneState,
  Tile,
} from './types';

export type TutorialInteractionMode = 'swap_action' | 'observe_turn';

export type TutorialActionGoal =
  | 'crate_hit'
  | 'line_created_or_fired'
  | 'bomb_created_or_fired'
  | 'chain_broken'
  | 'stone_hit'
  | 'special_combo'
  | 'rainbow_fired'
  | 'turn_completed'
  | 'frost_hit'
  | 'ivy_hit'
  | 'delivery_moved'
  | 'conveyor_shifted';

export interface MechanicGuideEntry {
  id: IntroMechanic;
  introLevel: number;
  category: 'special' | 'obstacle' | 'synergy';
  accentColor: string;
  interactionMode: TutorialInteractionMode;
  actionGoal: TutorialActionGoal;
  title: { tr: string; en: string };
  shortBadge: { tr: string; en: string };
  summary: { tr: string; en: string };
  howToPlay: { tr: string; en: string };
  actionPrompt: { tr: string; en: string };
  successPrompt: { tr: string; en: string };
  traits: {
    canMove: boolean;
    canMatch: boolean;
    canDestroy: boolean;
    hitsLabel?: { tr: string; en: string };
  };
}

export const MECHANIC_GUIDE: MechanicGuideEntry[] = [
  {
    id: 'crates',
    introLevel: 1,
    category: 'obstacle',
    accentColor: '#B57B45',
    interactionMode: 'swap_action',
    actionGoal: 'crate_hit',
    title: { tr: 'Mobilya Sandığı', en: 'Furniture Crate' },
    shortBadge: { tr: 'Engel', en: 'Obstacle' },
    summary: {
      tr: 'Sandıkların içinde odana yerleştireceğin mobilya parçaları veya bonus jetonlar bulunur.',
      en: 'Crates hold new furniture pieces for your rooms or bonus replay tokens.',
    },
    howToPlay: {
      tr: 'Sandığın hemen bitişiğinde eşleştirme yap veya özel taş patlatarak sandığı aç.',
      en: 'Match directly adjacent to a crate or hit it with a special blast to crack it open.',
    },
    actionPrompt: {
      tr: 'Sandığı kırmak için işaretli iki taşı birbirinin yerine kaydır!',
      en: 'Swap the highlighted tiles next to the crate to crack it open!',
    },
    successPrompt: {
      tr: 'Harika! Sandığın yanındaki eşleştirme sandığı kırdı.',
      en: 'Awesome! Matching next to the crate popped it right open.',
    },
    traits: {
      canMove: false,
      canMatch: false,
      canDestroy: true,
      hitsLabel: { tr: '1–2 Vuruş', en: '1–2 Hits' },
    },
  },
  {
    id: 'lines',
    introLevel: 2,
    category: 'special',
    accentColor: '#3A7CA5',
    interactionMode: 'swap_action',
    actionGoal: 'line_created_or_fired',
    title: { tr: 'Çizgi Süpürücü', en: 'Line Sweeper' },
    shortBadge: { tr: 'Özel Taş', en: 'Special' },
    summary: {
      tr: 'Patladığında bulunduğu tüm satırı veya tüm sütunu tek seferde süpürür.',
      en: 'Blasts across an entire row or column in a single sweep.',
    },
    howToPlay: {
      tr: 'Aynı türden 4 taşı düz sıra hâlinde eşleştirerek Çizgi Süpürücü üret.',
      en: 'Match 4 matching tiles in a straight line to forge a Line Sweeper.',
    },
    actionPrompt: {
      tr: '4’lü eşleştirme kurup Çizgi Süpürücü üretmek için işaretli taşları kaydır!',
      en: 'Swap the highlighted tiles to match 4 in a row and forge a Line Sweeper!',
    },
    successPrompt: {
      tr: 'Süper! Çizgi Süpürücü artık tahtada — onu eşleştirerek tüm hattı temizleyebilirsin.',
      en: 'Nice! You forged a Line Sweeper—match it anytime to clear the whole line.',
    },
    traits: {
      canMove: true,
      canMatch: true,
      canDestroy: true,
    },
  },
  {
    id: 'bomb',
    introLevel: 4,
    category: 'special',
    accentColor: '#C86D3B',
    interactionMode: 'swap_action',
    actionGoal: 'bomb_created_or_fired',
    title: { tr: '3×3 Dekor Bombası', en: '3×3 Decor Bomb' },
    shortBadge: { tr: 'Özel Taş', en: 'Special' },
    summary: {
      tr: 'Patladığında çevresindeki 3×3 alanı güçlü biçimde temizler.',
      en: 'Detonates a 3×3 burst around itself—great for sandboxes, frost, and stones.',
    },
    howToPlay: {
      tr: '5 taşı L veya T biçiminde eşleştirerek 3×3 Dekor Bombası oluştur.',
      en: 'Match 5 tiles in an L or T shape to craft a 3×3 Decor Bomb.',
    },
    actionPrompt: {
      tr: 'T biçiminde 5’li eşleşme ile Bomba üretmek için işaretli taşları kaydır!',
      en: 'Swap the highlighted tiles to complete the T-shape and craft a Decor Bomb!',
    },
    successPrompt: {
      tr: 'Harika! 3×3 Dekor Bombası hazır — patlatınca çevresindeki her şeyi sarsar.',
      en: 'Awesome! Your 3×3 Decor Bomb is forged and ready to blast nearby tiles.',
    },
    traits: {
      canMove: true,
      canMatch: true,
      canDestroy: true,
    },
  },
  {
    id: 'chains',
    introLevel: 5,
    category: 'obstacle',
    accentColor: '#A87938',
    interactionMode: 'swap_action',
    actionGoal: 'chain_broken',
    title: { tr: 'Pirinç Kilit', en: 'Brass Strap Lock' },
    shortBadge: { tr: 'Engel', en: 'Obstacle' },
    summary: {
      tr: 'Kilitli taş sürüklenemez ama kendi rengiyle eşleşebilir. Kalın kilitler 2 vuruş ister.',
      en: 'Locked tiles cannot be swapped, but still match in place. Thick straps take 2 hits.',
    },
    howToPlay: {
      tr: 'Diğer taşları kaydırarak kilitli taşı eşleşmeye dâhil et veya özel taşla vur.',
      en: 'Slide free neighbors to match through the locked tile or hit it with a blast.',
    },
    actionPrompt: {
      tr: 'Kilitli taşın kilidini kırmak için işaretli taşları eşleştir!',
      en: 'Swap the highlighted tiles to match through the locked tile and break the strap!',
    },
    successPrompt: {
      tr: 'Kilit kırıldı! Artık o karedeki taş serbestçe hareket edebilir.',
      en: 'Unlocked! That tile is now free to swap and fall normally.',
    },
    traits: {
      canMove: false,
      canMatch: true,
      canDestroy: true,
      hitsLabel: { tr: '1–2 Vuruş', en: '1–2 Hits' },
    },
  },
  {
    id: 'stones',
    introLevel: 6,
    category: 'obstacle',
    accentColor: '#76797D',
    interactionMode: 'swap_action',
    actionGoal: 'stone_hit',
    title: { tr: 'Mermer Taş Blok', en: 'Marble Stone Block' },
    shortBadge: { tr: 'Engel', en: 'Obstacle' },
    summary: {
      tr: 'Tahtada sabit duran sert bloktur; taşınamaz ve renk eşleşmesine girmez.',
      en: 'A solid obstacle—it cannot move or color-match, blocking tiles above from falling through.',
    },
    howToPlay: {
      tr: 'Hemen bitişiğinde eşleştirme yap veya bomba / çizgi süpürücü ile kır.',
      en: 'Make matches directly next to the stone or hit it with bombs, lines, or the Hammer.',
    },
    actionPrompt: {
      tr: 'Taş bloku parçalamak için hemen yanındaki işaretli taşları eşleştir!',
      en: 'Swap the highlighted tiles right beside the stone to shatter it!',
    },
    successPrompt: {
      tr: 'Taş parçalandı! Sütun tekrar aşağı doğru açıldı.',
      en: 'Shattered! The column is clear for tiles to flow again.',
    },
    traits: {
      canMove: false,
      canMatch: false,
      canDestroy: true,
      hitsLabel: { tr: '1–2 Vuruş', en: '1–2 Hits' },
    },
  },
  {
    id: 'special_combo',
    introLevel: 8,
    category: 'synergy',
    accentColor: '#8B5CF6',
    interactionMode: 'swap_action',
    actionGoal: 'special_combo',
    title: { tr: 'Özel Taş Sinerjisi', en: 'Special Synergy' },
    shortBadge: { tr: 'Kombo', en: 'Combo' },
    summary: {
      tr: 'Yan yana duran iki özel taşı doğrudan birbiriyle takas ederek dev bir kombo patlatabilirsin!',
      en: 'Swap two adjacent special tiles directly with each other to unleash a super blast!',
    },
    howToPlay: {
      tr: 'Çizgi + Bomba dev 3 satır/sütun artısı patlatır; Prizma + Özel tüm rengi dönüştürür.',
      en: 'Line + Bomb blasts a giant 3-row/col cross; Prism + Special transforms every match.',
    },
    actionPrompt: {
      tr: 'Dev artı patlaması başlatmak için yan yana duran iki özel taşı birbiriyle değiştir!',
      en: 'Swap the two highlighted special tiles together to trigger a Giant Cross!',
    },
    successPrompt: {
      tr: 'Muhteşem kombo! İki özel taş aynı anda tahtayı süpürdü.',
      en: 'Massive synergy! Combining specials clears huge areas in one move.',
    },
    traits: {
      canMove: true,
      canMatch: true,
      canDestroy: true,
    },
  },
  {
    id: 'rainbow',
    introLevel: 10,
    category: 'special',
    accentColor: '#C25B88',
    interactionMode: 'swap_action',
    actionGoal: 'rainbow_fired',
    title: { tr: 'Gökkuşağı Prizma', en: 'Rainbow Prism' },
    shortBadge: { tr: 'Özel Taş', en: 'Special' },
    summary: {
      tr: 'Düz sırada 5 taşı eşleştirince doğar. Hangi renkle değiştirirsen tahtadaki o rengin hepsini siler!',
      en: 'Forged from a straight 5-match. Swap it with any adjacent tile to clear that entire color!',
    },
    howToPlay: {
      tr: 'Prizmayı yanında duran istediğin bir taşla yer değiştir ve tüm eşlerini süpür.',
      en: 'Match 5 in a straight line to make one, then swap it with any neighboring color.',
    },
    actionPrompt: {
      tr: 'Tüm aynı renk taşları süpürmek için Gökkuşağı Prizmayı yanındaki taşla değiştir!',
      en: 'Swap the Rainbow Prism with the highlighted tile to clear every matching piece!',
    },
    successPrompt: {
      tr: 'Parlak temizlik! Seçtiğin tüm dekorlar tek seferde silindi.',
      en: 'Brilliant sweep! Every tile of that color was cleared at once.',
    },
    traits: {
      canMove: true,
      canMatch: false,
      canDestroy: true,
    },
  },
  {
    id: 'boss_pulse',
    introLevel: 12,
    category: 'synergy',
    accentColor: '#B8721E',
    interactionMode: 'observe_turn',
    actionGoal: 'turn_completed',
    title: { tr: 'Patron Dalgası', en: 'Boss Signature Pulse' },
    shortBadge: { tr: 'Patron', en: 'Boss' },
    summary: {
      tr: 'Mini-boss ve bölüm sonu patronlarında üstteki sayaç sıfırlandığında tahtaya yeni bir engel eklenir.',
      en: 'On Mini-Boss and Boss stages, the top counter ticks down each move until a hazard pulses.',
    },
    howToPlay: {
      tr: 'Üstteki taçlı patron sayacını takip et ve dalga gelmeden önce özel taşlar hazırla.',
      en: 'Watch the crowned pulse badge at the top and prepare specials before it hits 0.',
    },
    actionPrompt: {
      tr: 'Üstteki patron sayacının geri sayımını görmek için tahtada bir hamle yap!',
      en: 'Make a move on the board and watch the Boss Pulse counter tick down!',
    },
    successPrompt: {
      tr: 'Sayaç 1 hamle azaldı! Sıfır olmadan hedeflere odaklan.',
      en: 'Counter ticked down! Clear objectives cleanly between each pulse.',
    },
    traits: {
      canMove: false,
      canMatch: false,
      canDestroy: true,
    },
  },
  {
    id: 'frost',
    introLevel: 15,
    category: 'obstacle',
    accentColor: '#4A92B8',
    interactionMode: 'swap_action',
    actionGoal: 'frost_hit',
    title: { tr: 'Seramik Buz', en: 'Glazed Ceramic Frost' },
    shortBadge: { tr: 'Engel', en: 'Obstacle' },
    summary: {
      tr: 'Taşların altındaki zemini kaplar. Kalın (2) buz tabakaları iki kez kırılmalıdır.',
      en: 'Coats the tile floor beneath pieces. Thick (2) frost layers need two clears.',
    },
    howToPlay: {
      tr: 'Buzlu karenin tam üzerinde eşleştirme yap veya özel taş patlat.',
      en: 'Match directly on top of frosted cells or hit them with specials.',
    },
    actionPrompt: {
      tr: 'Buzlu kareyi eritmek için işaretli taşları kaydır!',
      en: 'Swap the highlighted tiles to match right over the frosted cell!',
    },
    successPrompt: {
      tr: 'Buz çatladı! Zemindeki tüm buzları temizleyince hedef tamamlanır.',
      en: 'Cracked the glaze! Keep matching over frosted squares to clear the floor.',
    },
    traits: {
      canMove: false,
      canMatch: true,
      canDestroy: true,
      hitsLabel: { tr: '1–2 Kat', en: '1–2 Layers' },
    },
  },
  {
    id: 'ivy',
    introLevel: 18,
    category: 'obstacle',
    accentColor: '#4F8A42',
    interactionMode: 'swap_action',
    actionGoal: 'ivy_hit',
    title: { tr: 'Yayılan Sarmaşık', en: 'Spreading Ivy' },
    shortBadge: { tr: 'Engel', en: 'Obstacle' },
    summary: {
      tr: 'Hiç sarmaşık budamadığın hamlelerin sonunda komşu bir kareye yayılır.',
      en: 'If you finish a move without trimming any ivy, it spreads to one nearby cell.',
    },
    howToPlay: {
      tr: 'Sarmaşıklı karenin üstünde eşleştirme yaparak buda ve büyümesini durdur.',
      en: 'Match over an ivy cell to trim it and halt its spread for that turn.',
    },
    actionPrompt: {
      tr: 'Sarmaşığı budamak için işaretli taşları kaydır!',
      en: 'Swap the highlighted tiles to match over an ivy vine and trim it!',
    },
    successPrompt: {
      tr: 'Sarmaşık budandı! Bu turda yayılması da durduruldu.',
      en: 'Trimmed cleanly! Clearing ivy stops it from spreading this turn.',
    },
    traits: {
      canMove: false,
      canMatch: true,
      canDestroy: true,
      hitsLabel: { tr: '1–2 Kat', en: '1–2 Layers' },
    },
  },
  {
    id: 'delivery',
    introLevel: 20,
    category: 'obstacle',
    accentColor: '#D49A2A',
    interactionMode: 'swap_action',
    actionGoal: 'delivery_moved',
    title: { tr: 'Plan Rulosu Teslimatı', en: 'Blueprint Delivery' },
    shortBadge: { tr: 'Hedef', en: 'Objective' },
    summary: {
      tr: 'Altın plan rulosu eşleşmez ve patlamaz; en alttaki altın çıkış okuna inmelidir.',
      en: 'Golden blueprint scrolls cannot match—drop them down to the golden bottom exit chutes.',
    },
    howToPlay: {
      tr: 'Rulonun altındaki taşları eşleştir ki yerçekimiyle çıkış okuna insin.',
      en: 'Clear tiles directly beneath the scroll so gravity pulls it down to the exit.',
    },
    actionPrompt: {
      tr: 'Altın rulonun altındaki sırayı açmak için işaretli taşları kaydır!',
      en: 'Swap the highlighted tiles below the blueprint scroll to drop it down!',
    },
    successPrompt: {
      tr: 'Harika! Rulo çıkış okuna doğru bir kademe daha yaklaştı.',
      en: 'Great drop! Keep clearing underneath until it reaches the bottom arrow.',
    },
    traits: {
      canMove: true,
      canMatch: false,
      canDestroy: false,
    },
  },
  {
    id: 'conveyor',
    introLevel: 29,
    category: 'obstacle',
    accentColor: '#5C6F82',
    interactionMode: 'swap_action',
    actionGoal: 'conveyor_shifted',
    title: { tr: 'Hareketli Bant', en: 'Conveyor Belt' },
    shortBadge: { tr: 'Mekanik', en: 'Board' },
    summary: {
      tr: 'Her hamle sonunda mavi şeritteki tüm taşlar ok yönünde 1 kare kayar.',
      en: 'At the end of every move, tiles on the blue belt shift 1 space in the arrow direction.',
    },
    howToPlay: {
      tr: 'Bant üzerindeki taşların hamle sonunda kayacağını hesaba katarak zincir reaksiyon kur!',
      en: 'Plan around the belt shift—moving tiles can form free bonus matches!',
    },
    actionPrompt: {
      tr: 'Bantın kayışını görmek için mavi şeritteki işaretli taşları eşleştir!',
      en: 'Swap the highlighted tiles on the belt to watch the conveyor row shift!',
    },
    successPrompt: {
      tr: 'Gördün mü? Bant tüm satırı bir adım kaydırarak tahtayı yeniledi.',
      en: 'See that shift? The belt moves every unlocked tile along the row after each turn.',
    },
    traits: {
      canMove: true,
      canMatch: true,
      canDestroy: false,
    },
  },
];

export const MECHANIC_BY_ID: Record<IntroMechanic, MechanicGuideEntry> = MECHANIC_GUIDE.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<IntroMechanic, MechanicGuideEntry>
);

export function getMechanicEntry(id: IntroMechanic): MechanicGuideEntry {
  return MECHANIC_BY_ID[id];
}

export function getFirstEncounterMechanic(
  level: Pick<LevelDef, 'id' | 'introMechanic' | 'isMiniBoss' | 'isBoss'>
): IntroMechanic | null {
  if (level.introMechanic) return level.introMechanic;
  if ((level.isMiniBoss || level.isBoss) && level.id >= 12) {
    return 'boss_pulse';
  }
  return null;
}

export function getMechanicCategoryLabel(
  category: MechanicGuideEntry['category'],
  lang: Language
): string {
  if (category === 'special') return lang === 'tr' ? 'Özel Taşlar' : 'Special Tiles';
  if (category === 'obstacle') return lang === 'tr' ? 'Engeller & Hedefler' : 'Obstacles & Goals';
  return lang === 'tr' ? 'Kombo & Patronlar' : 'Synergy & Bosses';
}

export interface TutorialBoardContext {
  level: LevelDef;
  grid: (Tile | null)[][];
  crates: CrateState[];
  stones: StoneState[];
  frostGrid: number[][];
  ivyGrid?: number[][];
  bossSignature?: BossSignatureDef | null;
}

export interface TutorialValidationResult {
  valid: boolean;
  mechanicId: IntroMechanic;
  reason?: string;
  targetCells: CellCoord[];
  suggestedMove?: [CellCoord, CellCoord];
  focusTarget: 'board' | 'boss_banner';
}

function enumerateCandidateSwaps(
  grid: (Tile | null)[][],
  blockedSet: Set<string>
): Array<[CellCoord, CellCoord]> {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const pairs: Array<[CellCoord, CellCoord]> = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = { row: r, col: c };
      if (c + 1 < cols) {
        const b = { row: r, col: c + 1 };
        if (canSwapCells(grid, blockedSet, a, b)) pairs.push([a, b]);
      }
      if (r + 1 < rows) {
        const b = { row: r + 1, col: c };
        if (canSwapCells(grid, blockedSet, a, b)) pairs.push([a, b]);
      }
    }
  }
  return pairs;
}

function simulateSwapOutcome(
  grid: (Tile | null)[][],
  a: CellCoord,
  b: CellCoord
): {
  groups: ReturnType<typeof findMatches>;
  clearedKeys: Set<string>;
} {
  const copy = cloneGrid(grid);
  const tmp = copy[a.row][a.col];
  copy[a.row][a.col] = copy[b.row][b.col];
  copy[b.row][b.col] = tmp;
  const groups = findMatches(copy, [b, a]);
  const seedKeys = new Set<string>();
  for (const g of groups) {
    for (const cell of g.cells) {
      seedKeys.add(cellKey(cell.row, cell.col));
    }
  }
  const expanded = groups.length > 0 ? expandSpecialClears(copy, seedKeys) : null;
  return {
    groups,
    clearedKeys: expanded ? expanded.clearedKeys : new Set<string>(),
  };
}

/**
 * Strictly validates that the taught mechanic physically exists AND is accessible
 * on the actual live board before allowing a tutorial to start.
 */
export function validateTutorialAgainstBoard(
  mechanicId: IntroMechanic,
  ctx: TutorialBoardContext
): TutorialValidationResult {
  const { level, grid, crates, stones, frostGrid, ivyGrid, bossSignature } = ctx;
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const holeSet = buildHoleSet(level);
  const blockedSet = buildBlockedSet(holeSet, stones);
  const pairs = enumerateCandidateSwaps(grid, blockedSet);

  if (mechanicId === 'crates') {
    const openCrates = crates.filter((c) => !c.opened);
    if (openCrates.length === 0) {
      return {
        valid: false,
        mechanicId,
        reason: 'No unopened crates exist on board',
        targetCells: [],
        focusTarget: 'board',
      };
    }
    const crateCoords = openCrates.map((c) => ({ row: c.row, col: c.col }));
    for (const [a, b] of pairs) {
      const sim = simulateSwapOutcome(grid, a, b);
      if (sim.groups.length === 0) continue;
      if (findImpactedCrateIds(openCrates, sim.clearedKeys).length > 0) {
        return {
          valid: true,
          mechanicId,
          targetCells: crateCoords,
          suggestedMove: [a, b],
          focusTarget: 'board',
        };
      }
    }
    const fallback = findValidMove(grid, blockedSet);
    if (!fallback) {
      return {
        valid: false,
        mechanicId,
        reason: 'No valid swap exists on crate board',
        targetCells: crateCoords,
        focusTarget: 'board',
      };
    }
    return {
      valid: true,
      mechanicId,
      targetCells: crateCoords,
      suggestedMove: fallback,
      focusTarget: 'board',
    };
  }

  if (mechanicId === 'lines') {
    // 1) Look for an existing Line Sweeper tile on the board that can be swapped/triggered
    const existingLines: CellCoord[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const t = grid[r]?.[c];
        if (t && (t.special === 'line_h' || t.special === 'line_v')) {
          existingLines.push({ row: r, col: c });
        }
      }
    }
    // 2) Look for a 1-swap move that creates a Line Sweeper
    for (const [a, b] of pairs) {
      const sim = simulateSwapOutcome(grid, a, b);
      const lineGroup = sim.groups.find(
        (g) => g.spawnSpecial === 'line_h' || g.spawnSpecial === 'line_v'
      );
      if (lineGroup) {
        return {
          valid: true,
          mechanicId,
          targetCells: existingLines.length > 0 ? existingLines : [a, b],
          suggestedMove: [a, b],
          focusTarget: 'board',
        };
      }
    }
    if (existingLines.length > 0) {
      for (const [a, b] of pairs) {
        const tA = grid[a.row]?.[a.col];
        const tB = grid[b.row]?.[b.col];
        const involvesLine =
          tA?.special === 'line_h' ||
          tA?.special === 'line_v' ||
          tB?.special === 'line_h' ||
          tB?.special === 'line_v';
        if (involvesLine && simulateSwapOutcome(grid, a, b).groups.length > 0) {
          return {
            valid: true,
            mechanicId,
            targetCells: existingLines,
            suggestedMove: [a, b],
            focusTarget: 'board',
          };
        }
      }
      const fallback = findValidMove(grid, blockedSet);
      if (fallback) {
        return {
          valid: true,
          mechanicId,
          targetCells: existingLines,
          suggestedMove: fallback,
          focusTarget: 'board',
        };
      }
    }
    return {
      valid: false,
      mechanicId,
      reason: 'Board has neither a Line Sweeper tile nor a 4-match swap',
      targetCells: [],
      focusTarget: 'board',
    };
  }

  if (mechanicId === 'bomb') {
    const existingBombs: CellCoord[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (grid[r]?.[c]?.special === 'bomb') {
          existingBombs.push({ row: r, col: c });
        }
      }
    }
    for (const [a, b] of pairs) {
      const sim = simulateSwapOutcome(grid, a, b);
      if (sim.groups.some((g) => g.spawnSpecial === 'bomb')) {
        return {
          valid: true,
          mechanicId,
          targetCells: existingBombs.length > 0 ? existingBombs : [a, b],
          suggestedMove: [a, b],
          focusTarget: 'board',
        };
      }
    }
    if (existingBombs.length > 0) {
      const fallback = findValidMove(grid, blockedSet);
      if (fallback) {
        return {
          valid: true,
          mechanicId,
          targetCells: existingBombs,
          suggestedMove: fallback,
          focusTarget: 'board',
        };
      }
    }
    return {
      valid: false,
      mechanicId,
      reason: 'Board has neither a Decor Bomb tile nor an L/T-match swap',
      targetCells: [],
      focusTarget: 'board',
    };
  }

  if (mechanicId === 'chains') {
    const chainedCoords: CellCoord[] = [];
    const chainedSet = new Set<string>();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const t = grid[r]?.[c];
        if (t && (t.chainHp ?? 0) > 0 && !blockedSet.has(cellKey(r, c))) {
          chainedCoords.push({ row: r, col: c });
          chainedSet.add(cellKey(r, c));
        }
      }
    }
    if (chainedCoords.length === 0) {
      return {
        valid: false,
        mechanicId,
        reason: 'Board has no locked/chained tiles',
        targetCells: [],
        focusTarget: 'board',
      };
    }
    for (const [a, b] of pairs) {
      const sim = simulateSwapOutcome(grid, a, b);
      for (const k of sim.clearedKeys) {
        if (chainedSet.has(k)) {
          return {
            valid: true,
            mechanicId,
            targetCells: chainedCoords,
            suggestedMove: [a, b],
            focusTarget: 'board',
          };
        }
      }
    }
    const fallback = findValidMove(grid, blockedSet);
    if (!fallback) {
      return {
        valid: false,
        mechanicId,
        reason: 'No valid move exists on chained board',
        targetCells: chainedCoords,
        focusTarget: 'board',
      };
    }
    return {
      valid: true,
      mechanicId,
      targetCells: chainedCoords,
      suggestedMove: fallback,
      focusTarget: 'board',
    };
  }

  if (mechanicId === 'stones') {
    const activeStones = stones.filter((s) => !s.cleared);
    if (activeStones.length === 0) {
      return {
        valid: false,
        mechanicId,
        reason: 'Board has no active stone blocks',
        targetCells: [],
        focusTarget: 'board',
      };
    }
    const stoneCoords = activeStones.map((s) => ({ row: s.row, col: s.col }));
    for (const [a, b] of pairs) {
      const sim = simulateSwapOutcome(grid, a, b);
      if (sim.groups.length === 0) continue;
      if (findImpactedStoneIds(activeStones, sim.clearedKeys).length > 0) {
        return {
          valid: true,
          mechanicId,
          targetCells: stoneCoords,
          suggestedMove: [a, b],
          focusTarget: 'board',
        };
      }
    }
    const fallback = findValidMove(grid, blockedSet);
    if (!fallback) {
      return {
        valid: false,
        mechanicId,
        reason: 'No valid move exists on stone board',
        targetCells: stoneCoords,
        focusTarget: 'board',
      };
    }
    return {
      valid: true,
      mechanicId,
      targetCells: stoneCoords,
      suggestedMove: fallback,
      focusTarget: 'board',
    };
  }

  if (mechanicId === 'special_combo') {
    for (const [a, b] of pairs) {
      const tA = grid[a.row]?.[a.col];
      const tB = grid[b.row]?.[b.col];
      if (tA && tB && tA.special !== 'none' && tB.special !== 'none') {
        return {
          valid: true,
          mechanicId,
          targetCells: [a, b],
          suggestedMove: [a, b],
          focusTarget: 'board',
        };
      }
    }
    return {
      valid: false,
      mechanicId,
      reason: 'Board has no two adjacent swappable special tiles',
      targetCells: [],
      focusTarget: 'board',
    };
  }

  if (mechanicId === 'rainbow') {
    for (const [a, b] of pairs) {
      const tA = grid[a.row]?.[a.col];
      const tB = grid[b.row]?.[b.col];
      if (tA?.special === 'rainbow' && !tB?.isCollectible) {
        return {
          valid: true,
          mechanicId,
          targetCells: [a],
          suggestedMove: [a, b],
          focusTarget: 'board',
        };
      }
      if (tB?.special === 'rainbow' && !tA?.isCollectible) {
        return {
          valid: true,
          mechanicId,
          targetCells: [b],
          suggestedMove: [b, a],
          focusTarget: 'board',
        };
      }
    }
    for (const [a, b] of pairs) {
      const sim = simulateSwapOutcome(grid, a, b);
      if (sim.groups.some((g) => g.spawnSpecial === 'rainbow')) {
        return {
          valid: true,
          mechanicId,
          targetCells: [a, b],
          suggestedMove: [a, b],
          focusTarget: 'board',
        };
      }
    }
    return {
      valid: false,
      mechanicId,
      reason: 'Board has neither a swappable Rainbow Prism nor a 5-match swap',
      targetCells: [],
      focusTarget: 'board',
    };
  }

  if (mechanicId === 'boss_pulse') {
    if ((!level.isMiniBoss && !level.isBoss) || !bossSignature) {
      return {
        valid: false,
        mechanicId,
        reason: 'Level is not a Boss/Mini-Boss stage with an active BossSignature',
        targetCells: [],
        focusTarget: 'boss_banner',
      };
    }
    const fallback = findValidMove(grid, blockedSet);
    if (!fallback) {
      return {
        valid: false,
        mechanicId,
        reason: 'No valid move on boss board',
        targetCells: [],
        focusTarget: 'boss_banner',
      };
    }
    return {
      valid: true,
      mechanicId,
      targetCells: [],
      suggestedMove: fallback,
      focusTarget: 'boss_banner',
    };
  }

  if (mechanicId === 'frost') {
    const frostCoords: CellCoord[] = [];
    const frostSet = new Set<string>();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if ((frostGrid[r]?.[c] ?? 0) > 0 && !blockedSet.has(cellKey(r, c))) {
          frostCoords.push({ row: r, col: c });
          frostSet.add(cellKey(r, c));
        }
      }
    }
    if (frostCoords.length === 0) {
      return {
        valid: false,
        mechanicId,
        reason: 'Board has no active frost cells',
        targetCells: [],
        focusTarget: 'board',
      };
    }
    for (const [a, b] of pairs) {
      const sim = simulateSwapOutcome(grid, a, b);
      for (const k of sim.clearedKeys) {
        if (frostSet.has(k)) {
          return {
            valid: true,
            mechanicId,
            targetCells: frostCoords,
            suggestedMove: [a, b],
            focusTarget: 'board',
          };
        }
      }
    }
    const fallback = findValidMove(grid, blockedSet);
    if (!fallback) {
      return {
        valid: false,
        mechanicId,
        reason: 'No valid move on frost board',
        targetCells: frostCoords,
        focusTarget: 'board',
      };
    }
    return {
      valid: true,
      mechanicId,
      targetCells: frostCoords,
      suggestedMove: fallback,
      focusTarget: 'board',
    };
  }

  if (mechanicId === 'ivy') {
    const ivyCoords: CellCoord[] = [];
    const ivySet = new Set<string>();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if ((ivyGrid?.[r]?.[c] ?? 0) > 0 && !blockedSet.has(cellKey(r, c))) {
          ivyCoords.push({ row: r, col: c });
          ivySet.add(cellKey(r, c));
        }
      }
    }
    if (ivyCoords.length === 0) {
      return {
        valid: false,
        mechanicId,
        reason: 'Board has no active ivy cells',
        targetCells: [],
        focusTarget: 'board',
      };
    }
    for (const [a, b] of pairs) {
      const sim = simulateSwapOutcome(grid, a, b);
      for (const k of sim.clearedKeys) {
        if (ivySet.has(k)) {
          return {
            valid: true,
            mechanicId,
            targetCells: ivyCoords,
            suggestedMove: [a, b],
            focusTarget: 'board',
          };
        }
      }
    }
    const fallback = findValidMove(grid, blockedSet);
    if (!fallback) {
      return {
        valid: false,
        mechanicId,
        reason: 'No valid move on ivy board',
        targetCells: ivyCoords,
        focusTarget: 'board',
      };
    }
    return {
      valid: true,
      mechanicId,
      targetCells: ivyCoords,
      suggestedMove: fallback,
      focusTarget: 'board',
    };
  }

  if (mechanicId === 'delivery') {
    const collectibles: CellCoord[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (grid[r]?.[c]?.isCollectible) collectibles.push({ row: r, col: c });
      }
    }
    const exits = getDeliveryExitCells(level, stones);
    if (collectibles.length === 0 || exits.length === 0) {
      return {
        valid: false,
        mechanicId,
        reason: 'Board has no delivery collectibles or exit chutes',
        targetCells: [],
        focusTarget: 'board',
      };
    }
    const targetCells = [...collectibles, ...exits];
    for (const [a, b] of pairs) {
      const sim = simulateSwapOutcome(grid, a, b);
      if (sim.groups.length === 0) continue;
      // Prefer a match that clears a cell directly beneath a collectible in the same column
      const dropsCollectible = collectibles.some((colItem) => {
        for (const k of sim.clearedKeys) {
          const [kr, kc] = k.split(',').map(Number);
          if (kc === colItem.col && kr > colItem.row) return true;
        }
        return false;
      });
      if (dropsCollectible) {
        return {
          valid: true,
          mechanicId,
          targetCells,
          suggestedMove: [a, b],
          focusTarget: 'board',
        };
      }
    }
    const fallback = findValidMove(grid, blockedSet);
    if (!fallback) {
      return {
        valid: false,
        mechanicId,
        reason: 'No valid move on delivery board',
        targetCells,
        focusTarget: 'board',
      };
    }
    return {
      valid: true,
      mechanicId,
      targetCells,
      suggestedMove: fallback,
      focusTarget: 'board',
    };
  }

  // 'conveyor'
  const convRows = new Set((level.conveyors ?? []).map((c) => c.row));
  if (convRows.size === 0) {
    return {
      valid: false,
      mechanicId,
      reason: 'Level has no conveyor rows configured',
      targetCells: [],
      focusTarget: 'board',
    };
  }
  const convCells: CellCoord[] = [];
  for (const cr of convRows) {
    for (let c = 0; c < cols; c++) {
      if (!blockedSet.has(cellKey(cr, c))) {
        convCells.push({ row: cr, col: c });
      }
    }
  }
  if (convCells.length === 0) {
    return {
      valid: false,
      mechanicId,
      reason: 'Conveyor row has no playable cells',
      targetCells: [],
      focusTarget: 'board',
    };
  }
  for (const [a, b] of pairs) {
    const sim = simulateSwapOutcome(grid, a, b);
    if (sim.groups.length === 0) continue;
    const touchesConveyor =
      convRows.has(a.row) ||
      convRows.has(b.row) ||
      Array.from(sim.clearedKeys).some((k) => convRows.has(Number(k.split(',')[0])));
    if (touchesConveyor) {
      return {
        valid: true,
        mechanicId,
        targetCells: convCells,
        suggestedMove: [a, b],
        focusTarget: 'board',
      };
    }
  }
  const fallback = findValidMove(grid, blockedSet);
  if (!fallback) {
    return {
      valid: false,
      mechanicId,
      reason: 'No valid move on conveyor board',
      targetCells: convCells,
      focusTarget: 'board',
    };
  }
  return {
    valid: true,
    mechanicId,
    targetCells: convCells,
    suggestedMove: fallback,
    focusTarget: 'board',
  };
}

export function logTutorialValidationFailure(
  mechanicId: IntroMechanic,
  levelId: number,
  reason: string
): void {
  const isDev =
    (typeof import.meta !== 'undefined' && Boolean((import.meta as { env?: { DEV?: boolean } }).env?.DEV)) ||
    (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production');
  if (isDev) {
    console.warn(`[TutorialValidation] Skipping '${mechanicId}' on Lv ${levelId}: ${reason}`);
  }
}
