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
  music: string;
  soundOn: string;
  soundOff: string;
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
  hpShort: string;
  unlockAtLevel: string;
  boosterLockedToast: string;
  timeAttackChestLabel: string;
  timeAttackWinHint: string;
  specialGrandDesign: string;
  specialStyleSweep: string;
  specialDecorBurst: string;
  specialRoomSweep: string;
  inboxTitle: string;
  inboxUnplaced: string;
  inboxTokens: string;
  endlessMode: string;
  endlessTagline: string;
  boardHintEndless: string;
  endlessBest: string;
  endlessNewRecord: string;
  endlessFinishBtn: string;
  endlessSummaryTitle: string;
  endlessBestCombo: string;
  endlessRuns: string;
  endlessPlayAgain: string;
  endlessBackMenu: string;
  endlessUnlimited: string;
  endlessNoFurniture: string;
  endlessBoosterUnused: string;
  endlessTier1: string;
  endlessTier2: string;
  endlessTier3: string;
  endlessTier4: string;
  endlessTier5: string;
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
  crates: 'Crates',
  streak: 'Combo',
  hammer: 'Hammer',
  paintbrush: 'Brush',
  extraMoves: '+5 Moves',
  extraTime: '+10s',
  shuffle: 'Shuffle',
  tapToSmash: 'Tap any decor piece, crate or stone',
  tapToPaint: 'Tap any decor piece to repaint & match',
  shuffling: 'Rearranging Board…',
  boardHint: 'Match decor pieces · 4+ triggers Style Burst!',
  boardHintTime: 'Fast swaps · Style bursts add +2s/+3s!',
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
  chains: 'Straps',
  stones: 'Stone',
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
  music: 'Music',
  soundOn: 'ON',
  soundOff: 'OFF',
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
  colors: 'styles',
  hitLabel: 'hit',
  unlockedToast: 'UNLOCKED',
  crackToast: 'CRACK!',
  smashToast: 'CLEARED!',
  paintToast: 'RESTYLED!',
  foundToast: 'FOUND',
  tokenToast: '+1 TOKEN',
  normalMode: 'Classic',
  timeAttackMode: 'Time Attack',
  timeAttackTagline: 'Beat the score before time runs out!',
  secondsShort: 's',
  noMovesLimit: 'Unlimited swaps · Race the clock',
  shopSubtitle: 'Stock up on cozy studio boosters',
  buy: 'Get',
  notEnoughTokens: 'Not enough Design Tokens',
  boosterBought: 'Booster added to your kit!',
  earnTokensHint: 'Earn Design Tokens from crates & replayed levels',
  elementalGoal: 'Goal: Collect Furniture!',
  elementalFusionBanner: 'ROOM BONUS!',
  fusionWord: 'BONUS!',
  comboWord: 'COMBO',
  fireName: 'Armchair',
  waterName: 'Cushion',
  earthName: 'Plant',
  airName: 'Coffee Cup',
  etherName: 'Table Lamp',
  nexusName: 'Room Bonus',
  hpShort: 'HP',
  unlockAtLevel: 'Lv {lvl}',
  boosterLockedToast: 'Unlocks at Level {lvl}',
  timeAttackChestLabel: 'Bonus Chest',
  timeAttackWinHint: 'Time Attack cleared! Earn furniture in Classic mode.',
  specialGrandDesign: 'GRAND DESIGN!',
  specialStyleSweep: 'STYLE SWEEP!',
  specialDecorBurst: 'DECOR BURST!',
  specialRoomSweep: 'ROOM SWEEP!',
  inboxTitle: 'Studio Inbox',
  inboxUnplaced: 'Ready to place in Home: {n}',
  inboxTokens: 'Design Tokens: {n}',
  endlessMode: 'Endless',
  endlessTagline: 'Relax & chase your best score!',
  boardHintEndless: 'No timer · No move limit · Beat your best!',
  endlessBest: 'Best',
  endlessNewRecord: 'New Record!',
  endlessFinishBtn: 'Finish',
  endlessSummaryTitle: 'Run Summary',
  endlessBestCombo: 'Best Combo',
  endlessRuns: 'Runs',
  endlessPlayAgain: 'Play Again',
  endlessBackMenu: 'Main Menu',
  endlessUnlimited: 'Free',
  endlessNoFurniture: 'Pure high-score mode · Furniture unlocks in Classic.',
  endlessBoosterUnused: 'Unlimited swaps in Endless Mode',
  endlessTier1: 'Calm Start',
  endlessTier2: 'Cozy Flow',
  endlessTier3: 'Golden Rhythm',
  endlessTier4: 'Master Calm',
  endlessTier5: 'Studio Legend',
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
  tapToSmash: 'Bir eşya, sandık veya taşa dokun',
  tapToPaint: 'Boyamak için bir dekor parçasına dokun',
  shuffling: 'Tahta Düzenleniyor…',
  boardHint: 'Eşyaları eşleştir · Mobilya sandıklarını topla!',
  boardHintTime: 'Hızlı eşleştir · Büyük kombolar +2sn/+3sn ekler!',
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
  music: 'Müzik',
  soundOn: 'Açık',
  soundOff: 'Kapalı',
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
  colors: 'parça',
  hitLabel: 'vuruş',
  unlockedToast: 'AÇILDI',
  crackToast: 'ÇATLADI!',
  smashToast: 'KIRILDI!',
  paintToast: 'YENİLENDİ!',
  foundToast: 'BULUNDU',
  tokenToast: '+1 JETON',
  normalMode: 'Normal',
  timeAttackMode: 'Zamana Karşı',
  timeAttackTagline: 'Süre dolmadan hedef puana ulaş!',
  secondsShort: 'sn',
  noMovesLimit: 'Sınırsız takas · Hızlı eşleştir!',
  shopSubtitle: 'Tasarım jetonlarınla stüdyo güçlendiricileri edin',
  buy: 'Al',
  notEnoughTokens: 'Yetersiz tasarım jetonu',
  boosterBought: 'Güçlendirici çantana eklendi!',
  earnTokensHint: 'Sandıklardan ve tekrar bölümlerden jeton kazan',
  elementalGoal: 'Hedef: Eşyaları Topla!',
  elementalFusionBanner: 'ODA BONUSU!',
  fusionWord: 'BONUS!',
  comboWord: 'KOMBO',
  fireName: 'Koltuk',
  waterName: 'Yastık',
  earthName: 'Bitki',
  airName: 'Fincan',
  etherName: 'Abajur',
  nexusName: 'Oda Bonusu',
  hpShort: 'Can',
  unlockAtLevel: 'Bölüm {lvl}',
  boosterLockedToast: '{lvl}. bölümde açılır',
  timeAttackChestLabel: 'Bonus Sandık',
  timeAttackWinHint: 'Zamana Karşı tamam! Mobilyalar Normal modda açılır.',
  specialGrandDesign: 'BÜYÜK TASARIM!',
  specialStyleSweep: 'STİL ŞERİDİ!',
  specialDecorBurst: 'DEKOR PATLAMASI!',
  specialRoomSweep: 'ODA SÜPÜRME!',
  inboxTitle: 'Tasarım Posta Kutusu',
  inboxUnplaced: 'Yerleştirilmemiş mobilya: {n}',
  inboxTokens: 'Tasarım Jetonu: {n}',
  endlessMode: 'Sonsuz',
  endlessTagline: 'Rahatla ve en yüksek puanı yakala!',
  boardHintEndless: 'Süre yok · Hamle sınırı yok · Rekorunu kır!',
  endlessBest: 'Rekor',
  endlessNewRecord: 'Yeni Rekor!',
  endlessFinishBtn: 'Bitir',
  endlessSummaryTitle: 'Sonsuz Tur Özeti',
  endlessBestCombo: 'En İyi Kombo',
  endlessRuns: 'Turlar',
  endlessPlayAgain: 'Tekrar Oyna',
  endlessBackMenu: 'Ana Ekran',
  endlessUnlimited: 'Sınırsız',
  endlessNoFurniture: 'Saf yüksek puan modu · Mobilyalar Normal modda açılır.',
  endlessBoosterUnused: 'Sonsuz Modda hamle ve süre sınırı yok',
  endlessTier1: 'Sakin Başlangıç',
  endlessTier2: 'Keyifli Akış',
  endlessTier3: 'Altın Ritim',
  endlessTier4: 'Usta Denge',
  endlessTier5: 'Stüdyo Efsanesi',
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
