import { IntroMechanic, Language, LevelDef } from './types';

export interface MechanicGuideEntry {
  id: IntroMechanic;
  introLevel: number;
  category: 'special' | 'obstacle' | 'synergy';
  accentColor: string;
  title: { tr: string; en: string };
  shortBadge: { tr: string; en: string };
  summary: { tr: string; en: string };
  howToPlay: { tr: string; en: string };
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
    title: { tr: 'Mobilya Sandığı', en: 'Furniture Crate' },
    shortBadge: { tr: 'Engel', en: 'Obstacle' },
    summary: {
      tr: 'İçinde evini süsleyecek yeni mobilya veya bonus jeton saklıdır.',
      en: 'Contains a furniture piece for your home or bonus replay tokens.',
    },
    howToPlay: {
      tr: 'Sandığın hemen yanında eşleştirme yap veya özel taş patlatarak kır.',
      en: 'Match directly adjacent to the crate or hit it with a special blast.',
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
    title: { tr: 'Çizgi Süpürücü', en: 'Line Sweeper' },
    shortBadge: { tr: 'Özel Taş', en: 'Special' },
    summary: {
      tr: 'Patladığında tüm satırı veya tüm sütunu tek hamlede temizler.',
      en: 'Clears an entire row or column in a single blast.',
    },
    howToPlay: {
      tr: 'Aynı renkten 4 taşı düz sıra hâlinde eşleştirerek oluştur.',
      en: 'Match 4 tiles of the same color in a straight line to forge one.',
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
    title: { tr: '3×3 Dekor Bombası', en: '3×3 Decor Bomb' },
    shortBadge: { tr: 'Özel Taş', en: 'Special' },
    summary: {
      tr: 'Çevresindeki 3×3 alanı güçlü biçimde patlatır; buz ve sandıkları kolay kırar.',
      en: 'Blasts a 3×3 area around itself—ideal for crates, frost, and stones.',
    },
    howToPlay: {
      tr: '5 taşı L veya T biçiminde eşleştirerek oluştur.',
      en: 'Match 5 tiles in an L or T shape to craft a Decor Bomb.',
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
    title: { tr: 'Pirinç Kilit', en: 'Brass Strap Lock' },
    shortBadge: { tr: 'Engel', en: 'Obstacle' },
    summary: {
      tr: 'Kilitli taş sürüklenemez ama rengi görünür. Kalın kilitler 2 katmanlıdır.',
      en: 'Locked tiles cannot be swapped, though their color still matches. Thick straps take 2 hits.',
    },
    howToPlay: {
      tr: 'Kilitli taşı aynı renkle eşleştirerek veya özel taşla vurarak kilidi çöz.',
      en: 'Include the locked tile in a color match or strike it with a blast.',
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
    title: { tr: 'Mermer Taş Blok', en: 'Marble Stone Block' },
    shortBadge: { tr: 'Engel', en: 'Obstacle' },
    summary: {
      tr: 'Tahtadaki sabit engeldir; kaydırılamaz ve rengi eşleşmez.',
      en: 'A solid fixed obstacle—it cannot be moved or color-matched.',
    },
    howToPlay: {
      tr: 'Hemen yanında eşleştirme yap veya bomba / çizgi süpürücü ile çatlatıp kır.',
      en: 'Make matches directly next to it or hit it with bombs and line sweepers.',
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
    title: { tr: 'Özel Taş Sinerjisi', en: 'Special Synergy' },
    shortBadge: { tr: 'Kombo', en: 'Combo' },
    summary: {
      tr: 'İki özel taşı birbiriyle değiştirince çok daha büyük alan temizlenir!',
      en: 'Swapping two adjacent specials triggers a massive combined blast!',
    },
    howToPlay: {
      tr: 'Çizgi + Bomba dev artı patlatır; Prizma + Özel taş o rengin hepsini dönüştürür.',
      en: 'Line + Bomb blasts a giant cross; Prism + Special converts every matching tile.',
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
    title: { tr: 'Gökkuşağı Prizma', en: 'Rainbow Prism' },
    shortBadge: { tr: 'Özel Taş', en: 'Special' },
    summary: {
      tr: 'Seçtiğin renkteki tüm taşları tahtadan tek seferde süpürür.',
      en: 'Clears every single tile of the color you swap it with.',
    },
    howToPlay: {
      tr: '5 aynı taşı düz bir çizgide eşleştir; ardından herhangi bir renkle takas et.',
      en: 'Match 5 tiles in a straight line, then swap it with any adjacent color.',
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
    title: { tr: 'Patron Dalgası', en: 'Boss Signature Pulse' },
    shortBadge: { tr: 'Patron', en: 'Boss' },
    summary: {
      tr: 'Mini-boss ve bölüm sonu patronları belirli hamle aralıklarında yeni engel ekler.',
      en: 'Mini-boss and boss stages periodically pulse a new hazard onto an open tile.',
    },
    howToPlay: {
      tr: 'Üstteki sayaç dolmadan önce özel taş biriktir ve hedeflere odaklan.',
      en: 'Watch the pulse counter at the top and prepare special tiles before it triggers.',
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
    title: { tr: 'Seramik Buz', en: 'Glazed Ceramic Frost' },
    shortBadge: { tr: 'Engel', en: 'Obstacle' },
    summary: {
      tr: 'Taşın altındaki zeminde yer alır. Kalın buz katmanları 2 kez kırılır.',
      en: 'Sits beneath a tile on the board floor. Thick frost requires 2 clears.',
    },
    howToPlay: {
      tr: 'Buzlu karenin tam üzerinde eşleştirme yap veya özel taş patlat.',
      en: 'Match directly on top of the frosted cell or hit it with a special blast.',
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
    title: { tr: 'Yayılan Sarmaşık', en: 'Spreading Ivy' },
    shortBadge: { tr: 'Engel', en: 'Obstacle' },
    summary: {
      tr: 'Hiç sarmaşık temizlemediğin hamlelerde yakındaki bir kareye yayılır.',
      en: 'If you end a move without clearing any ivy, it spreads to a nearby cell.',
    },
    howToPlay: {
      tr: 'Her birkaç hamlede bir sarmaşık kırarak yayılmasını durdur. Gül sarmaşıkları 2 vuruş ister.',
      en: 'Clear at least one vine to pause growth. Rose-briar ivy takes 2 hits.',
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
    title: { tr: 'Plan Rulosu Teslimatı', en: 'Blueprint Delivery' },
    shortBadge: { tr: 'Hedef', en: 'Objective' },
    summary: {
      tr: 'Altın plan rulosu eşleşmez ve kırılamaz; en alt çıkış okuna indirilmelidir.',
      en: 'Golden blueprint scrolls cannot be matched—guide them down to the exit arrow.',
    },
    howToPlay: {
      tr: 'Rulonun altındaki taşları temizle ve aşağı düşmesini sağla.',
      en: 'Clear tiles directly below the scroll so gravity drops it into the chute.',
    },
    traits: {
      canMove: true,
      canMatch: false,
      canDestroy: false,
    },
  },
  {
    id: 'conveyor',
    introLevel: 27,
    category: 'obstacle',
    accentColor: '#5C6F82',
    title: { tr: 'Hareketli Bant', en: 'Conveyor Belt' },
    shortBadge: { tr: 'Mekanik', en: 'Board' },
    summary: {
      tr: 'Her hamle sonunda ok yönünde tüm satırı 1 kare kaydırır; taşlar ve kilitler sabit kalır.',
      en: 'Shifts its entire row 1 cell per move in the arrow direction; stones and locks hold fast.',
    },
    howToPlay: {
      tr: 'Hamle öncesi kayma yönünü hesapla; yeni kendiliğinden eşleşmeler kurabilirsin!',
      en: 'Plan around the shift—conveyors can set up free chain reactions and special combos.',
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

export function getFirstEncounterMechanic(level: Pick<LevelDef, 'id' | 'introMechanic' | 'isMiniBoss' | 'isBoss'>): IntroMechanic | null {
  if (level.introMechanic) return level.introMechanic;
  if (level.id === 1) return 'crates';
  if (level.id === 8) return 'special_combo';
  if (level.id === 12 || ((level.isMiniBoss || level.isBoss) && level.id >= 12)) {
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
