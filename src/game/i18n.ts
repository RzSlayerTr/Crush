import { BoardShapeName, Language } from './types';

export interface Translations {
  tagline: string;
  play: string;
  continuePlaying: string;
  levelsMap: string;
  mapNav: string;
  homeMenu: string;
  myHome: string;
  shop: string;
  settings: string;
  puzzle: string;
  levels: string;
  moves: string;
  target: string;
  pts: string;
  scoreUnit: string;
  lvl: string;
  crates: string;
  streak: string;
  hammer: string;
  paintbrush: string;
  extraMoves: string;
  extraTime: string;
  shuffle: string;
  tapToSmash: string;
  tapToPaint: string;
  shuffling: string;
  boardHint: string;
  boardHintTime: string;
  claimWinBtn: string;
  roomProgress: string;
  houseProgress: string;
  gardenProgressLabel: string;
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
  bonusTimeLeft: string;
  nextLevel: string;
  outOfMoves: string;
  timeUp: string;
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
  noPaintbrush: string;
  noExtraMoves: string;
  noShuffle: string;
  extraMovesAdded: string;
  extraTimeAdded: string;
  stars: string;
  tokens: string;
  colors: string;
  hitLabel: string;
  unlockedToast: string;
  crackToast: string;
  smashToast: string;
  paintToast: string;
  foundToast: string;
  tokenToast: string;
  normalMode: string;
  timeAttackMode: string;
  timeAttackTagline: string;
  secondsShort: string;
  noMovesLimit: string;
  shopSubtitle: string;
  buy: string;
  notEnoughTokens: string;
  boosterBought: string;
  earnTokensHint: string;
  elementalGoal: string;
  elementalFusionBanner: string;
  fusionWord: string;
  comboWord: string;
  fireName: string;
  waterName: string;
  earthName: string;
  airName: string;
  etherName: string;
  nexusName: string;
  shapes: Record<BoardShapeName, string>;
}

const EN: Translations = {
  tagline: 'Match, Discover & Design Your Dream Homes!',
  play: 'Play',
  continuePlaying: 'Continue',
  levelsMap: 'Garden Map',
  mapNav: 'Map',
  homeMenu: 'Menu',
  myHome: 'My Home',
  shop: 'Shop',
  settings: 'Settings',
  puzzle: 'Play',
  levels: 'Map',
  moves: 'Moves',
  target: 'Goal',
  pts: 'pts',
  scoreUnit: 'Pts',
  lvl: 'Lvl',
  crates: 'Chests',
  streak: 'Combo',
  hammer: 'Hammer',
  paintbrush: 'Brush',
  extraMoves: '+5 Moves',
  extraTime: '+10s',
  shuffle: 'Shuffle',
  tapToSmash: 'Tap any crystal, chest or stone',
  tapToPaint: 'Tap any element to paint & fuse',
  shuffling: 'Tornado Shuffling…',
  boardHint: 'Swipe or tap adjacent elements · 4+ triggers Elemental Fusion!',
  boardHintTime: 'Fast swaps · Fuse elements for +2s/+3s!',
  claimWinBtn: 'Finish',
  roomProgress: 'Room',
  houseProgress: 'House',
  gardenProgressLabel: 'Garden Estate',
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
  stones: 'Monolith',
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
  bonusTimeLeft: 'Time Left',
  nextLevel: 'Next Level',
  outOfMoves: 'Out of Moves',
  timeUp: "Time's Up!",
  soClose: 'Reach {score} pts to clear Level {lvl}',
  retryLevel: 'Try Again',
  backToMap: 'Garden Map',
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
  noHammer: 'No hammers left — visit Shop or earn 3★',
  noPaintbrush: 'No brushes left — visit Shop to restock',
  noExtraMoves: 'No extra moves/time left — visit Shop',
  noShuffle: 'No shuffles left — visit Shop to restock',
  extraMovesAdded: '+5 Moves added',
  extraTimeAdded: '+10 seconds added!',
  stars: 'Stars',
  tokens: 'Tokens',
  colors: 'elements',
  hitLabel: 'hit',
  unlockedToast: 'UNLOCKED',
  crackToast: 'CRACK!',
  smashToast: 'QUAKE!',
  paintToast: 'INFUSED!',
  foundToast: 'FOUND',
  tokenToast: '+1 TOKEN',
  normalMode: 'Classic',
  timeAttackMode: 'Time Attack',
  timeAttackTagline: 'Beat the score before time runs out!',
  secondsShort: 's',
  noMovesLimit: 'Unlimited swaps · Race the clock',
  shopSubtitle: 'Stock up on elemental studio boosters',
  buy: 'Get',
  notEnoughTokens: 'Not enough Design Tokens',
  boosterBought: 'Booster added to your kit!',
  earnTokensHint: 'Earn Design Tokens from chests & replayed levels',
  elementalGoal: 'Goal: Fuse the Elements!',
  elementalFusionBanner: 'ELEMENTAL FUSION!',
  fusionWord: 'FUSION!',
  comboWord: 'COMBO',
  fireName: 'Fire',
  waterName: 'Water',
  earthName: 'Earth',
  airName: 'Air',
  etherName: 'Ether',
  nexusName: 'Elemental Nexus',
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
  tagline: 'Eşleştir, Keşfet, Hayalindeki Evleri Döşe!',
  play: 'Oyna',
  continuePlaying: 'Devam Et',
  levelsMap: 'Bahçe Haritası',
  mapNav: 'Harita',
  homeMenu: 'Ana Menü',
  myHome: 'Evim',
  shop: 'Dükkan',
  settings: 'Ayarlar',
  puzzle: 'Oyna',
  levels: 'Harita',
  moves: 'Hamle',
  target: 'Hedef',
  pts: 'puan',
  scoreUnit: 'Puan',
  lvl: 'Bölüm',
  crates: 'Sandık',
  streak: 'Kombo',
  hammer: 'Çekiç',
  paintbrush: 'Fırça',
  extraMoves: '+5 Hamle',
  extraTime: '+10 sn',
  shuffle: 'Karıştır',
  tapToSmash: 'Bir kristal, sandık veya taşa dokun',
  tapToPaint: 'Birleştirmek için tahtadaki bir elemente dokun',
  shuffling: 'Hortum Karıştırıyor…',
  boardHint: 'Elementleri kaydır · 4+ eşleşme Elemental Birleşme başlatır!',
  boardHintTime: 'Sınırsız takas · Füzyonlar +2s/+3s ekler!',
  claimWinBtn: 'Bitir',
  roomProgress: 'Oda',
  houseProgress: 'Ev',
  gardenProgressLabel: 'Bahçe Evi',
  lockedHouseMsg: 'Açmak için önceki evdeki tüm odaları tamamla',
  tapHotspots: 'Mobilyayı yerleştirmek için (+) noktasına dokun',
  allStyledHint: 'Stilini değiştirmek için bir mobilyaya dokun',
  chooseStyleHint: 'Yerleştirmek için bir stil seç',
  restyleHint: 'Yeni stil seç',
  foundInLevel: '{name} için {lvl}. bölümü oyna',
  levelLabel: 'Bölüm {lvl}',
  targets: 'Hedefler',
  hazards: 'Tahta Düzeni',
  chains: 'Zincir',
  stones: 'Kaya',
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
  bonusTimeLeft: 'Kalan Süre',
  nextLevel: 'Sonraki Bölüm',
  outOfMoves: 'Hamle Bitti',
  timeUp: 'Süre Doldu!',
  soClose: '{lvl}. bölümü geçmek için {score} puana ulaş',
  retryLevel: 'Tekrar Dene',
  backToMap: 'Bahçe Haritası',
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
  noHammer: 'Çekiç kalmadı — Dükkandan al veya 3★ kazan',
  noPaintbrush: 'Fırça kalmadı — Dükkandan yenileyebilirsin',
  noExtraMoves: 'Ek hamle/süre kalmadı — Dükkana göz at',
  noShuffle: 'Karıştır kalmadı — Dükkandan yenileyebilirsin',
  extraMovesAdded: '+5 Hamle eklendi',
  extraTimeAdded: '+10 saniye eklendi!',
  stars: 'Yıldız',
  tokens: 'Jeton',
  colors: 'element',
  hitLabel: 'vuruş',
  unlockedToast: 'AÇILDI',
  crackToast: 'ÇATLADI!',
  smashToast: 'DEPREM!',
  paintToast: 'BİRLEŞTİ!',
  foundToast: 'BULUNDU',
  tokenToast: '+1 JETON',
  normalMode: 'Normal',
  timeAttackMode: 'Zamana Karşı',
  timeAttackTagline: 'Süre dolmadan hedef puana ulaş!',
  secondsShort: 'sn',
  noMovesLimit: 'Sınırsız takas · Hızlı eşleştir!',
  shopSubtitle: 'Tasarım jetonlarınla elemental güçlendiriciler edin',
  buy: 'Al',
  notEnoughTokens: 'Yetersiz tasarım jetonu',
  boosterBought: 'Güçlendirici çantana eklendi!',
  earnTokensHint: 'Sandıklardan ve tekrar bölümlerden jeton kazan',
  elementalGoal: 'Hedef: Elementleri Birleştir!',
  elementalFusionBanner: 'ELEMENTAL BİRLEŞME!',
  fusionWord: 'FÜZYON!',
  comboWord: 'KOMBO',
  fireName: 'Ateş',
  waterName: 'Su',
  earthName: 'Toprak',
  airName: 'Hava',
  etherName: 'Eter',
  nexusName: 'Elemental Nexus',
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
