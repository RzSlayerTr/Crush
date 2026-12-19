import { BoardShapeName, Language } from './types';

export interface Translations {
  tagline: string;
  play: string;
  continuePlaying: string;
  levelsMap: string;
  myHome: string;
  settings: string;
  puzzle: string;
  levels: string;
  moves: string;
  target: string;
  pts: string;
  lvl: string;
  crates: string;
  streak: string;
  hammer: string;
  extraMoves: string;
  shuffle: string;
  tapToSmash: string;
  shuffling: string;
  boardHint: string;
  claimWinBtn: string;
  roomProgress: string;
  houseProgress: string;
  lockedHouseMsg: string;
  tapHotspots: string;
  allStyledHint: string;
  chooseStyleHint: string;
  restyleHint: string;
  foundInLevel: string;
  levelLabel: string;
  targets: string;
  hazards: string;
  chains: string;
  stones: string;
  cutout: string;
  conveyor: string;
  replay: string;
  startLevel: string;
  replayLevel: string;
  levelCleared: string;
  perfectWin: string;
  tokensEarned: string;
  blueprintsUnlocked: string;
  score: string;
  best: string;
  bonusMoves: string;
  nextLevel: string;
  outOfMoves: string;
  soClose: string;
  retryLevel: string;
  backToMap: string;
  houseComplete: string;
  masterDesigner: string;
  nextHouse: string;
  admireHouse: string;
  continueDesigning: string;
  soundEffects: string;
  language: string;
  mainMenu: string;
  resetProgress: string;
  resetConfirmText: string;
  cancel: string;
  resetAll: string;
  progressReset: string;
  noHammer: string;
  noExtraMoves: string;
  noShuffle: string;
  extraMovesAdded: string;
  stars: string;
  tokens: string;
  colors: string;
  hitLabel: string;
  unlockedToast: string;
  crackToast: string;
  smashToast: string;
  foundToast: string;
  tokenToast: string;
  shapes: Record<BoardShapeName, string>;
}

const EN: Translations = {
  tagline: 'Match, collect & design warm homes',
  play: 'Play',
  continuePlaying: 'Continue',
  levelsMap: 'Levels Map',
  myHome: 'My Home',
  settings: 'Settings',
  puzzle: 'Play',
  levels: 'Levels',
  moves: 'Moves',
  target: 'Goal',
  pts: 'pts',
  lvl: 'Lvl',
  crates: 'Chests',
  streak: 'Streak',
  hammer: 'Hammer',
  extraMoves: '+5 Moves',
  shuffle: 'Shuffle',
  tapToSmash: 'Tap any tile, chest or stone',
  shuffling: 'Shuffling…',
  boardHint: 'Swipe or tap adjacent tiles · Every swap uses 1 move',
  claimWinBtn: 'Finish',
  roomProgress: 'Room',
  houseProgress: 'House',
  lockedHouseMsg: 'Finish every room in the previous house to unlock',
  tapHotspots: 'Tap a glowing (+) spot to place furniture',
  allStyledHint: 'Tap any piece to switch its style',
  chooseStyleHint: 'Pick a style to place it',
  restyleHint: 'Pick a new style',
  foundInLevel: 'Unlock {name} in Level {lvl}',
  levelLabel: 'Level {lvl}',
  targets: 'Goals',
  hazards: 'Board Layout',
  chains: 'Chains',
  stones: 'Marble',
  cutout: 'Shaped',
  conveyor: 'Belt',
  replay: 'Replay',
  startLevel: 'Start',
  replayLevel: 'Replay',
  levelCleared: 'Level {lvl} Complete',
  perfectWin: '3-Star Mastery!',
  tokensEarned: 'Bonus: +{n} Design Token',
  blueprintsUnlocked: 'New furniture ready in My Home',
  score: 'Score',
  best: 'Best',
  bonusMoves: 'Moves',
  nextLevel: 'Next Level',
  outOfMoves: 'Out of Moves',
  soClose: 'Reach {score} pts to clear Level {lvl}',
  retryLevel: 'Try Again',
  backToMap: 'Levels Map',
  houseComplete: 'House Complete!',
  masterDesigner: 'Master Designer!',
  nextHouse: 'Next House',
  admireHouse: 'Stay Here',
  continueDesigning: 'Keep Designing',
  soundEffects: 'Sound',
  language: 'Language',
  mainMenu: 'Home Screen',
  resetProgress: 'Reset Progress',
  resetConfirmText: 'Erase all houses, stars, furniture, and scores?',
  cancel: 'Cancel',
  resetAll: 'Reset All',
  progressReset: 'Progress reset to Level 1',
  noHammer: 'No hammers left — earn more on 3-star wins',
  noExtraMoves: 'No +5 Moves left',
  noShuffle: 'No shuffles left',
  extraMovesAdded: '+5 Moves added',
  stars: 'Stars',
  tokens: 'Tokens',
  colors: 'colors',
  hitLabel: 'hit',
  unlockedToast: 'UNLOCKED',
  crackToast: 'CRACK!',
  smashToast: 'SMASH!',
  foundToast: 'FOUND',
  tokenToast: '+1 TOKEN',
  shapes: {
    square: 'Classic',
    octagon: 'Octagon',
    diamond: 'Diamond',
    hourglass: 'Hourglass',
    u_shape: 'U-Hall',
    l_shape: 'L-Wing',
    cross: 'Cross',
    courtyard: 'Courtyard',
    bridge: 'Twin Bridge',
    arena: 'Grand Arena',
    islands: 'Islands',
    corridor: 'Corridor',
    terrace: 'Terrace',
    twin_islands: 'Twin Isles',
    asymmetric: 'Stepped',
    corner_vault: 'Vault',
  },
};

const TR: Translations = {
  tagline: 'Eşleştir, keşfet, hayalindeki evleri döşe',
  play: 'Oyna',
  continuePlaying: 'Devam Et',
  levelsMap: 'Bölüm Haritası',
  myHome: 'Evim',
  settings: 'Ayarlar',
  puzzle: 'Oyna',
  levels: 'Bölümler',
  moves: 'Hamle',
  target: 'Hedef',
  pts: 'puan',
  lvl: 'Böl',
  crates: 'Sandık',
  streak: 'Seri',
  hammer: 'Çekiç',
  extraMoves: '+5 Hamle',
  shuffle: 'Karıştır',
  tapToSmash: 'Bir taş, sandık veya bloğa dokun',
  shuffling: 'Karıştırılıyor…',
  boardHint: 'Komşu taşları kaydır veya dokun · Her takas 1 hamle',
  claimWinBtn: 'Bitir',
  roomProgress: 'Oda',
  houseProgress: 'Ev',
  lockedHouseMsg: 'Açmak için önceki evdeki tüm odaları tamamla',
  tapHotspots: 'Mobilyayı yerleştirmek için (+) noktasına dokun',
  allStyledHint: 'Stilini değiştirmek için bir mobilyaya dokun',
  chooseStyleHint: 'Yerleştirmek için bir stil seç',
  restyleHint: 'Yeni stil seç',
  foundInLevel: '{name} için {lvl}. bölümü oyna',
  levelLabel: '{lvl}. Bölüm',
  targets: 'Hedefler',
  hazards: 'Tahta Düzeni',
  chains: 'Zincir',
  stones: 'Mermer',
  cutout: 'Kesitli',
  conveyor: 'Bant',
  replay: 'Tekrar',
  startLevel: 'Başla',
  replayLevel: 'Tekrar Oyna',
  levelCleared: '{lvl}. Bölüm Tamam',
  perfectWin: '3 Yıldız Ustalık!',
  tokensEarned: 'Ödül: +{n} Tasarım Jetonu',
  blueprintsUnlocked: 'Yeni mobilyalar Evim bölümünde hazır',
  score: 'Puan',
  best: 'En İyi',
  bonusMoves: 'Hamle',
  nextLevel: 'Sonraki Bölüm',
  outOfMoves: 'Hamle Bitti',
  soClose: '{lvl}. bölümü geçmek için {score} puana ulaş',
  retryLevel: 'Tekrar Dene',
  backToMap: 'Bölüm Haritası',
  houseComplete: 'Ev Tamamlandı!',
  masterDesigner: 'Baş Mimar!',
  nextHouse: 'Sonraki Ev',
  admireHouse: 'Burada Kal',
  continueDesigning: 'Tasarıma Devam',
  soundEffects: 'Sesler',
  language: 'Dil',
  mainMenu: 'Ana Ekran',
  resetProgress: 'İlerlemeyi Sıfırla',
  resetConfirmText: 'Tüm evler, yıldızlar, mobilyalar ve puanlar silinsin mi?',
  cancel: 'İptal',
  resetAll: 'Sıfırla',
  progressReset: 'İlerleme 1. Bölüme sıfırlandı',
  noHammer: 'Çekiç kalmadı — 3 yıldızda yeniden kazanırsın',
  noExtraMoves: '+5 Hamle kalmadı',
  noShuffle: 'Karıştır kalmadı',
  extraMovesAdded: '+5 Hamle eklendi',
  stars: 'Yıldız',
  tokens: 'Jeton',
  colors: 'renk',
  hitLabel: 'vuruş',
  unlockedToast: 'AÇILDI',
  crackToast: 'ÇATLADI!',
  smashToast: 'KIRILDI!',
  foundToast: 'BULUNDU',
  tokenToast: '+1 JETON',
  shapes: {
    square: 'Klasik',
    octagon: 'Sekizgen',
    diamond: 'Elmas',
    hourglass: 'Kum Saati',
    u_shape: 'U-Hol',
    l_shape: 'L-Kanat',
    cross: 'Haç',
    courtyard: 'Avlu',
    bridge: 'Çift Köprü',
    arena: 'Büyük Arena',
    islands: 'Adalar',
    corridor: 'Koridor',
    terrace: 'Teras',
    twin_islands: 'İkiz Ada',
    asymmetric: 'Kademeli',
    corner_vault: 'Köşe Kemer',
  },
};

export function getT(lang: Language): Translations {
  return lang === 'tr' ? TR : EN;
}

export function formatStr(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));
}
