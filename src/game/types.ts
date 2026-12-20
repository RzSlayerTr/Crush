export type GemColor = 'sapphire' | 'ruby' | 'emerald' | 'amber' | 'amethyst' | 'teal';

export type ElementType = 'fire' | 'water' | 'earth' | 'air' | 'ether';

export type ElementalBoosterKind =
  'fire_blast' | 'water_splash' | 'earth_quake' | 'tornado' | 'fusion_chest';

export interface ElementalFusionResult {
  kind: 'steam' | 'bloom' | 'firestorm' | 'cyclone' | 'magma' | 'nexus';
  titleTr: string;
  titleEn: string;
  bonusPoints: number;
  extraClearKeys: string[];
  accentColor: string;
  elementsInvolved: ElementType[];
  isNexusChest: boolean;
}

export type SpecialType = 'none' | 'line_h' | 'line_v' | 'rainbow';

export type Language = 'tr' | 'en';

export interface Tile {
  id: number;
  color: GemColor;
  special: SpecialType;
  isNew?: boolean;
  fallDistance?: number;
  /** Locked/chained tiles cannot be swapped until unlocked by a match or blast */
  chainHp?: number;
}

export interface CellCoord {
  row: number;
  col: number;
}

export interface CrateState {
  id: string;
  furnitureId: string;
  row: number;
  col: number;
  hp: number;
  maxHp: number;
  opened: boolean;
  isReplayToken?: boolean;
}

export interface StoneState {
  id: string;
  row: number;
  col: number;
  hp: number;
  maxHp: number;
  cleared: boolean;
}

export interface ConveyorDef {
  row: number;
  direction: 'left' | 'right';
}

export interface MatchGroup {
  cells: CellCoord[];
  orientation: 'h' | 'v' | 'cluster';
  color: GemColor;
  spawnSpecial: SpecialType;
  anchor: CellCoord;
}

export type BoardShapeName =
  | 'square'
  | 'octagon'
  | 'diamond'
  | 'hourglass'
  | 'u_shape'
  | 'l_shape'
  | 'cross'
  | 'courtyard'
  | 'bridge'
  | 'arena'
  | 'islands'
  | 'corridor'
  | 'terrace'
  | 'twin_islands'
  | 'asymmetric'
  | 'corner_vault';

export interface LevelDef {
  id: number;
  houseId: string;
  roomId: string;
  titleKey: string;
  shape: BoardShapeName;
  rows: number;
  cols: number;
  moves: number;
  numColors: number;
  /** 1-star (minimum win target), 2-star, and 3-star score thresholds */
  starThresholds: [number, number, number];
  holes?: CellCoord[];
  stones?: Array<{ row: number; col: number; hp: number }>;
  chains?: CellCoord[];
  conveyors?: ConveyorDef[];
  crates: Array<{
    furnitureId: string;
    row: number;
    col: number;
    hp: number;
  }>;
}

export interface FurnitureStyleOption {
  id: string;
  name: { tr: string; en: string };
  primary: string;
  secondary: string;
  accent: string;
  swatch: string;
}

export type FurnitureKind =
  | 'sofa'
  | 'coffee_table'
  | 'rug'
  | 'floor_lamp'
  | 'platform_bed'
  | 'desk'
  | 'arch_lamp'
  | 'bookshelf'
  | 'plant_monstera'
  | 'sectional_sofa'
  | 'marble_table'
  | 'statement_rug'
  | 'wall_art'
  | 'pendant_light'
  | 'armchair'
  | 'fiddle_tree';

export type FurnitureAnchor = 'floor' | 'rug' | 'wall_left' | 'wall_right' | 'ceiling';
export type SurfaceType = 'floor' | 'wall' | 'tabletop' | 'rug' | 'ceiling';

export interface FurnitureSlotDef {
  /** Unique slot key inside its room (e.g., h1_liv_sofa) */
  id: string;
  houseId: string;
  roomId: string;
  kind: FurnitureKind;
  name: { tr: string; en: string };
  foundInLevel: number;
  /** Explicit architectural anchor plane */
  anchor: FurnitureAnchor;
  /**
   * Normalized coordinate inside the anchor plane:
   * - floor / rug: u ∈ [0,1] (back-left → back-right), v ∈ [0,1] (back-left → front-left)
   * - wall_left / wall_right: u ∈ [0,1] along wall from back corner toward front edge, v ∈ [0,1] height from baseboard to ceiling
   * - ceiling: u ∈ [0,1], v ∈ [0,1] floor coordinate directly beneath the fixture
   */
  anchorU: number;
  anchorV: number;
  widthPct: number;
  heightPct: number;
  /** Layer override (0=rug, 1=wall decor, 2=depth-sorted floor items, 3=ceiling) */
  layerOffset?: number;
  styles: [FurnitureStyleOption, FurnitureStyleOption, FurnitureStyleOption];
}

export interface RoomDef {
  id: string;
  houseId: string;
  name: { tr: string; en: string };
  shortName: { tr: string; en: string };
  wallColorA: string;
  wallColorB: string;
  floorColorA: string;
  floorColorB: string;
  trimColor: string;
  accentColor: string;
  archType:
    | 'living'
    | 'kitchen'
    | 'bedroom'
    | 'entry'
    | 'loft'
    | 'studio'
    | 'salon'
    | 'sunroom'
    | 'terrace'
    | 'library';
  slotIds: string[];
}

export interface HouseDef {
  id: string;
  index: number;
  name: { tr: string; en: string };
  subtitle: { tr: string; en: string };
  accentColor: string;
  thumbnail: string;
  roomIds: string[];
  levelRange: [number, number];
}

export type AppScreen = 'title' | 'playing';
export type ViewMode = 'puzzle' | 'home';
export type GameOutcome = 'playing' | 'won' | 'lost';
export type GameMode = 'normal' | 'time_attack' | 'endless';

export interface BoosterInventory {
  hammer: number;
  paintbrush: number;
  extraMoves: number;
  shuffle: number;
}

export interface ModeProgressState {
  currentLevel: number;
  maxUnlockedLevel: number;
  completedLevels: number[];
  bestScores: Record<number, number>;
  stars: Record<number, number>;
}

export interface PersistedProgress {
  version: number;
  language: Language;
  preferredMode: GameMode;
  currentHouseIndex: number;
  currentRoomId: string;
  normal: ModeProgressState;
  timeAttack: ModeProgressState;
  score: number;
  highScore: number;
  discoveredFurnitureIds: string[];
  placedStyles: Record<string, number>;
  completedHouseIds: string[];
  blueprintTokens: number;
  boosters: BoosterInventory;
  muted: boolean;
  musicEnabled: boolean;
  endlessBestScore: number;
  endlessRunCount: number;
  endlessBestCombo: number;
}
