import { BoardShapeName, Language } from './types';

export interface Translations {
  tagline: string;
  play: string;
  continuePlaying: string;
  levelsMap: string;
  mapNav: string;
  homeMenu: string;
  myHome: string;
  freeDesignBtn: string;
  freeDesignTitle: string;
  freeDesignBack: string;
  freeDesignUnsupportedNote: string;
  freeDesignUnsavedTitle: string;
  freeDesignUnsavedKeep: string;
  freeDesignUnsavedDiscard: string;
  freeDesignDismissNotice: string;
  classicDecorationBtn: string;
  backToFreeDesignBtn: string;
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
  boardHintChallenge: string;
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
  mutedLabel: string;
  muteChannel: string;
  unmuteChannel: string;
  buildLabel: string;
  builtAtLabel: string;
  language: string;
  mainMenu: string;
  resetProgress: string;
  resetConfirmText: string;
  cancel: string;
  resetAll: string;
  progressReset: string;
  progressResetError: string;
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
  specialMegaBomb: string;
  specialGiantCross: string;
  specialBombStorm: string;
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
  endlessPhaseLabel: string;
  endlessPhaseUpToast: string;
  endlessNewObstacleToast: string;
  endlessChallengeTitle: string;
  endlessChallengeDoneToast: string;
  endlessChallengeSkipLabel: string;
  endlessChalClearTiles: string;
  endlessChalCreateSpecials: string;
  endlessChalTriggerCombo: string;
  endlessChalSpecialCombo: string;
  endlessChalScoreBurst: string;
  endlessChalClearObstacles: string;
  endlessChalClearObstacleMix: string;
  endlessObsFrost: string;
  endlessObsCrate: string;
  endlessObsChain: string;
  endlessObsStone: string;
  endlessObsIvy: string;
  endlessObsConveyor: string;
  endlessCrateBonusToast: string;
  endlessHighestPhase: string;
  endlessObstaclesCleared: string;
  endlessChallengesDone: string;
  endlessSpecialsCreated: string;
  endlessSpecialCombosLabel: string;
  endlessLongestRun: string;
  endlessMovesUnit: string;
  endlessNewPhaseRecord: string;
  endlessNewComboRecord: string;
  endlessBadgesLabel: string;
  endlessBadgePhase3: string;
  endlessBadgePhase5: string;
  endlessBadgeBeyond: string;
  endlessBadgeHunter: string;
  endlessBadgeChallenger: string;
  endlessBadgeCombo: string;
  endlessRecordVsBest: string;
  endlessPointsToRecord: string;
  frostLabel: string;
  deliveryLabel: string;
  bombLabel: string;
  bossStageBadge: string;
  miniBossBadge: string;
  objScore: string;
  objCrates: string;
  objFrost: string;
  objStones: string;
  objChains: string;
  objDeliver: string;
  objSpecial: string;
  objColor: string;
  challengesBtn: string;
  challengeHubTitle: string;
  challengeHubSubtitle: string;
  tabDaily: string;
  tabWeekly: string;
  tabBonus: string;
  tabMilestones: string;
  dailyTitle: string;
  dailyDesc: string;
  dailyStreakLabel: string;
  dailyBestStreakLabel: string;
  dailyCompletedToday: string;
  dailyPlayBtn: string;
  dailyReplayBtn: string;
  dailyDateLabel: string;
  weeklyTitle: string;
  weeklyDesc: string;
  weeklyGrandReward: string;
  weeklyGrandClaimed: string;
  weeklyStageLabel: string;
  bonusTitle: string;
  bonusDesc: string;
  bonusUnlockHint: string;
  bonusClearedBadge: string;
  milestonesTitle: string;
  milestonesStarTrack: string;
  milestonesAchievements: string;
  claimRewardBtn: string;
  claimedBadge: string;
  lockedBadge: string;
  threeStarBonusHint: string;
  objectivesIncompleteHint: string;
  // New decoration satisfaction & engagement keys
  surfacesBtn: string;
  surfacesTitle: string;
  surfacesSubtitle: string;
  wallPaintLabel: string;
  floorFinishLabel: string;
  photoModeBtn: string;
  photoModeExit: string;
  beforeAfterBtn: string;
  beforeAfterTitle: string;
  beforeAfterSubtitle: string;
  beforeLabel: string;
  afterLabel: string;
  beforeAfterSliderLabel: string;
  roomTransformedTitle: string;
  ivyLabel: string;
  objIvy: string;
  ivySpreadToast: string;
  loginCalendarBtn: string;
  loginCalendarTitle: string;
  loginCalendarSubtitle: string;
  loginDayLabel: string;
  loginGrandLabel: string;
  loginClaimBtn: string;
  loginClaimedToday: string;
  loginTomorrowHint: string;
  loginStreakSummary: string;
  loginClaimedToast: string;
  bossPulseBadge: string;
  bossPulseNow: string;
  bossPulseTriggered: string;
  thickIvyToast: string;
  surfaceLockedToast: string;
  surfaceUnlockedToast: string;
  styleMasteryBadge: string;
  objectiveDoneToast: string;
  archetypes: Record<
    | 'tutorial'
    | 'score_rush'
    | 'crate_hunt'
    | 'stone_breaker'
    | 'frost_clear'
    | 'color_harvest'
    | 'delivery'
    | 'conveyor_flow'
    | 'bomb_craft'
    | 'milestone_boss'
    | 'bonus_puzzle'
    | 'ivy_control'
    | 'chain_break',
    string
  >;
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
  boardHintChallenge: 'Complete all board goals · Chain specials for big combos!',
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
  soundEffects: 'Sound Effects',
  music: 'Music',
  soundOn: 'ON',
  soundOff: 'OFF',
  mutedLabel: 'Muted',
  muteChannel: 'Mute {name}',
  unmuteChannel: 'Unmute {name}',
  buildLabel: 'Build',
  builtAtLabel: 'Built',
  language: 'Language',
  mainMenu: 'Home Screen',
  resetProgress: 'Reset Progress',
  resetConfirmText: 'Erase all houses, stars, furniture, and scores?',
  cancel: 'Cancel',
  resetAll: 'Reset All',
  progressReset: 'Progress reset to Level 1',
  progressResetError: 'Reset could not complete because browser storage failed. Your existing save was kept.',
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
  specialMegaBomb: 'MEGA BLAST!',
  specialGiantCross: 'GIANT CROSS!',
  specialBombStorm: 'BOMB STORM!',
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
  endlessPhaseLabel: 'Phase {n}',
  endlessPhaseUpToast: 'Phase {n} · {name}!',
  endlessNewObstacleToast: 'New obstacle: {name}',
  endlessChallengeTitle: 'Challenge',
  endlessChallengeDoneToast: 'Challenge Complete! +{pts}',
  endlessChallengeSkipLabel: 'New challenge',
  endlessChalClearTiles: 'Clear {n} tiles',
  endlessChalCreateSpecials: 'Create {n} specials',
  endlessChalTriggerCombo: 'Trigger {n} combos',
  endlessChalSpecialCombo: 'Combine specials {n}×',
  endlessChalScoreBurst: 'Earn {n} pts',
  endlessChalClearObstacles: 'Clear {n} obstacles',
  endlessChalClearObstacleMix: 'Clear {n} obstacle types',
  endlessObsFrost: 'Glaze Ice',
  endlessObsCrate: 'Bonus Crate',
  endlessObsChain: 'Chain Lock',
  endlessObsStone: 'Stone',
  endlessObsIvy: 'Ivy Vine',
  endlessObsConveyor: 'Conveyor Belt',
  endlessCrateBonusToast: 'Bonus Crate!',
  endlessHighestPhase: 'Top Phase',
  endlessObstaclesCleared: 'Obstacles',
  endlessChallengesDone: 'Challenges',
  endlessSpecialsCreated: 'Specials',
  endlessSpecialCombosLabel: 'Combos (2×)',
  endlessLongestRun: 'Longest Run',
  endlessMovesUnit: 'moves',
  endlessNewPhaseRecord: 'New Phase Record!',
  endlessNewComboRecord: 'New Combo Record!',
  endlessBadgesLabel: 'Badges',
  endlessBadgePhase3: 'Phase 3',
  endlessBadgePhase5: 'Phase 5',
  endlessBadgeBeyond: 'Beyond V',
  endlessBadgeHunter: '50 Cleared',
  endlessBadgeChallenger: '10 Goals',
  endlessBadgeCombo: '6× Combo',
  endlessRecordVsBest: 'Personal best beaten!',
  endlessPointsToRecord: '{n} pts to record',
  frostLabel: 'Glaze Ice',
  deliveryLabel: 'Blueprints',
  bombLabel: '3×3 Bomb',
  bossStageBadge: 'HOUSE BOSS',
  miniBossBadge: 'MILESTONE',
  objScore: 'Score',
  objCrates: 'Crates',
  objFrost: 'Glaze',
  objStones: 'Stones',
  objChains: 'Straps',
  objDeliver: 'Scrolls',
  objSpecial: 'Specials',
  objColor: 'Collect',
  challengesBtn: 'Challenges',
  challengeHubTitle: 'Events & Mastery',
  challengeHubSubtitle: 'Daily puzzles, weekly tours, bonus vaults & star rewards',
  tabDaily: 'Daily',
  tabWeekly: 'Weekly',
  tabBonus: 'Bonus',
  tabMilestones: 'Mastery',
  dailyTitle: "Today's Blueprint Puzzle",
  dailyDesc: 'Fresh daily layout with bonus tokens & booster reward.',
  dailyStreakLabel: 'Daily Streak',
  dailyBestStreakLabel: 'Best Streak',
  dailyCompletedToday: 'Cleared Today!',
  dailyPlayBtn: 'Play Daily',
  dailyReplayBtn: 'Replay Today',
  dailyDateLabel: 'Puzzle #{date}',
  weeklyTitle: 'Weekly 5-Stage Design Tour',
  weeklyDesc: 'Clear all 5 escalating stages this week to unlock the Grand Studio Chest!',
  weeklyGrandReward: 'Grand Chest: +{n} Tokens · +1 Hammer · +1 Brush',
  weeklyGrandClaimed: 'Weekly Grand Chest Claimed!',
  weeklyStageLabel: 'Stage {n}/5',
  bonusTitle: 'Master Vault Levels',
  bonusDesc: 'Handcrafted puzzle variants unlocked as you progress through the estate.',
  bonusUnlockHint: 'Reach Level {lvl} in Classic',
  bonusClearedBadge: 'Cleared',
  milestonesTitle: 'Stars & Studio Mastery',
  milestonesStarTrack: 'Star Milestone Chests',
  milestonesAchievements: 'Craftsmanship Badges',
  claimRewardBtn: 'Claim',
  claimedBadge: 'Claimed',
  lockedBadge: 'Locked',
  threeStarBonusHint: '3★ Bonus: +1 Hammer',
  objectivesIncompleteHint: 'Complete all board goals & reach {score} pts',
  surfacesBtn: 'Surfaces',
  surfacesTitle: 'Walls & Floors',
  surfacesSubtitle: 'Customize paint tone and floor finish for this room',
  wallPaintLabel: 'Wall Paint',
  floorFinishLabel: 'Floor Finish',
  photoModeBtn: 'Photo Mode',
  photoModeExit: 'Exit Photo Mode',
  beforeAfterBtn: 'Before / After',
  beforeAfterTitle: 'Transformation View',
  beforeAfterSubtitle: 'Drag the divider to compare before and after styling',
  beforeLabel: 'Before',
  afterLabel: 'After',
  beforeAfterSliderLabel: 'Before and after comparison slider',
  roomTransformedTitle: 'Room Complete!',
  ivyLabel: 'Spreading Ivy',
  objIvy: 'Ivy',
  ivySpreadToast: 'Ivy spread! Match on vines to clear them.',
  loginCalendarBtn: 'Daily Gifts',
  loginCalendarTitle: '7-Day Login Rewards',
  loginCalendarSubtitle: 'Visit daily for escalating tokens and studio boosters',
  loginDayLabel: 'Day {n}',
  loginGrandLabel: 'Grand Day 7 Gift',
  loginClaimBtn: 'Claim Today’s Gift',
  loginClaimedToday: 'Claimed Today!',
  loginTomorrowHint: 'Come back tomorrow to unlock the next reward',
  loginStreakSummary: 'Current Streak: {n}/7 days',
  loginClaimedToast: 'Day {n} gift claimed!',
  bossPulseBadge: 'Pulse in {n}',
  bossPulseNow: 'Pulse!',
  bossPulseTriggered: '{name}!',
  thickIvyToast: 'THICK VINE TRIMMED!',
  surfaceLockedToast: 'Unlock with {req}',
  surfaceUnlockedToast: 'New finish unlocked: {name}',
  styleMasteryBadge: 'Styled!',
  objectiveDoneToast: 'Goal Complete!',
  freeDesignBtn: 'Free Design',
  freeDesignTitle: 'Free Home Design',
  freeDesignBack: 'My Home',
  freeDesignUnsupportedNote: '{n} other rooms not yet supported',
  freeDesignUnsavedTitle: 'Unsaved placement changes will be lost.',
  freeDesignUnsavedKeep: 'Keep Editing',
  freeDesignUnsavedDiscard: 'Discard & Leave',
  freeDesignDismissNotice: 'Dismiss',
  classicDecorationBtn: 'Classic Decoration',
  backToFreeDesignBtn: 'Back to Free Design',
  archetypes: {
    tutorial: 'Guide',
    score_rush: 'Score Rush',
    crate_hunt: 'Crate Hunt',
    stone_breaker: 'Stone Craft',
    frost_clear: 'Glaze Melt',
    color_harvest: 'Style Harvest',
    delivery: 'Blueprint Drop',
    conveyor_flow: 'Belt Flow',
    bomb_craft: 'Bomb Studio',
    milestone_boss: 'House Boss',
    bonus_puzzle: 'Vault Puzzle',
    ivy_control: 'Ivy Trim',
    chain_break: 'Strap Break',
  },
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
  freeDesignBtn: 'Serbest Tasarım',
  freeDesignTitle: 'Serbest Ev Tasarımı',
  freeDesignBack: 'Evim',
  freeDesignUnsupportedNote: '{n} diğer oda henüz desteklenmiyor',
  freeDesignUnsavedTitle: 'Kaydedilmemiş yerleşim değişiklikleri kaybolacak.',
  freeDesignUnsavedKeep: 'Düzenlemeye Dön',
  freeDesignUnsavedDiscard: 'Vazgeç ve Çık',
  freeDesignDismissNotice: 'Kapat',
  classicDecorationBtn: 'Klasik Dekorasyon',
  backToFreeDesignBtn: 'Serbest Tasarıma Dön',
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
  boardHintChallenge: 'Tahtadaki hedefleri tamamla · Özel taşlarla kombo yap!',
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
  soundEffects: 'Ses Efektleri',
  music: 'Müzik',
  soundOn: 'Açık',
  soundOff: 'Kapalı',
  mutedLabel: 'Sessiz',
  muteChannel: '{name} sesini kapat',
  unmuteChannel: '{name} sesini aç',
  buildLabel: 'Sürüm',
  builtAtLabel: 'Derleme',
  language: 'Dil',
  mainMenu: 'Ana Ekran',
  resetProgress: 'İlerlemeyi Sıfırla',
  resetConfirmText: 'Tüm evler, yıldızlar, mobilyalar ve puanlar silinsin mi?',
  cancel: 'İptal',
  resetAll: 'Sıfırla',
  progressReset: 'İlerleme 1. Bölüme sıfırlandı',
  progressResetError: 'Tarayıcı depolaması hata verdiği için sıfırlama tamamlanamadı. Mevcut kaydın korundu.',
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
  specialMegaBomb: 'DEV PATLAMA!',
  specialGiantCross: 'ÜÇLÜ SÜPÜRME!',
  specialBombStorm: 'BOMBA FIRTINASI!',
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
  endlessPhaseLabel: 'Aşama {n}',
  endlessPhaseUpToast: 'Aşama {n} · {name}!',
  endlessNewObstacleToast: 'Yeni engel: {name}',
  endlessChallengeTitle: 'Görev',
  endlessChallengeDoneToast: 'Görev Tamam! +{pts}',
  endlessChallengeSkipLabel: 'Yeni görev',
  endlessChalClearTiles: '{n} taş temizle',
  endlessChalCreateSpecials: '{n} özel taş üret',
  endlessChalTriggerCombo: '{n} kombo yap',
  endlessChalSpecialCombo: '{n} özel taş birleştir',
  endlessChalScoreBurst: '{n} puan topla',
  endlessChalClearObstacles: '{n} engel temizle',
  endlessChalClearObstacleMix: '{n} farklı engel temizle',
  endlessObsFrost: 'Seramik Buz',
  endlessObsCrate: 'Bonus Sandık',
  endlessObsChain: 'Zincir Kilidi',
  endlessObsStone: 'Taş Blok',
  endlessObsIvy: 'Sarmaşık',
  endlessObsConveyor: 'Kayar Bant',
  endlessCrateBonusToast: 'Bonus Sandık!',
  endlessHighestPhase: 'Rekor Aşama',
  endlessObstaclesCleared: 'Engeller',
  endlessChallengesDone: 'Görevler',
  endlessSpecialsCreated: 'Özel Taşlar',
  endlessSpecialCombosLabel: 'Özel Birleşim',
  endlessLongestRun: 'En Uzun Tur',
  endlessMovesUnit: 'hamle',
  endlessNewPhaseRecord: 'Yeni Aşama Rekoru!',
  endlessNewComboRecord: 'Yeni Kombo Rekoru!',
  endlessBadgesLabel: 'Rozetler',
  endlessBadgePhase3: 'Aşama 3',
  endlessBadgePhase5: 'Aşama 5',
  endlessBadgeBeyond: '5+ Usta',
  endlessBadgeHunter: '50 Engel',
  endlessBadgeChallenger: '10 Görev',
  endlessBadgeCombo: '6× Kombo',
  endlessRecordVsBest: 'Kişisel rekor geçildi!',
  endlessPointsToRecord: 'Rekora {n} puan kaldı',
  frostLabel: 'Seramik Buz',
  deliveryLabel: 'Plan Rulosu',
  bombLabel: '3×3 Bomba',
  bossStageBadge: 'EV FİNALİ',
  miniBossBadge: 'ARA FİNAL',
  objScore: 'Puan',
  objCrates: 'Sandık',
  objFrost: 'Buz',
  objStones: 'Kaya',
  objChains: 'Zincir',
  objDeliver: 'Rulo',
  objSpecial: 'Özel',
  objColor: 'Topla',
  challengesBtn: 'Görevler',
  challengeHubTitle: 'Etkinlik & Ustalık',
  challengeHubSubtitle: 'Günlük bulmaca, haftalık tur, bonus kasa ve yıldız ödülleri',
  tabDaily: 'Günlük',
  tabWeekly: 'Haftalık',
  tabBonus: 'Bonus',
  tabMilestones: 'Ustalık',
  dailyTitle: 'Günün Tasarım Bulmacası',
  dailyDesc: 'Her gün yenilenen özel tahta — jeton ve güçlendirici ödüllü.',
  dailyStreakLabel: 'Günlük Seri',
  dailyBestStreakLabel: 'En Uzun Seri',
  dailyCompletedToday: 'Bugün Tamamlandı!',
  dailyPlayBtn: 'Günlüğü Oyna',
  dailyReplayBtn: 'Tekrar Oyna',
  dailyDateLabel: 'Bulmaca #{date}',
  weeklyTitle: 'Haftalık 5 Aşamalı Tasarım Turu',
  weeklyDesc: 'Bu haftaki 5 aşamayı tamamla ve Büyük Stüdyo Sandığını kazan!',
  weeklyGrandReward: 'Büyük Ödül: +{n} Jeton · +1 Çekiç · +1 Fırça',
  weeklyGrandClaimed: 'Haftalık Büyük Ödül Alındı!',
  weeklyStageLabel: 'Aşama {n}/5',
  bonusTitle: 'Ustalık Kasa Bölümleri',
  bonusDesc: 'Evlerde ilerledikçe açılan özel bulmaca sahneleri.',
  bonusUnlockHint: 'Normal modda {lvl}. bölüme ulaş',
  bonusClearedBadge: 'Tamamlandı',
  milestonesTitle: 'Yıldızlar & Stüdyo Ustalığı',
  milestonesStarTrack: 'Yıldız Sandıkları',
  milestonesAchievements: 'Ustalık Rozetleri',
  claimRewardBtn: 'Ödülü Al',
  claimedBadge: 'Alındı',
  lockedBadge: 'Kilitli',
  threeStarBonusHint: '3★ Bonusu: +1 Çekiç',
  objectivesIncompleteHint: 'Tüm hedefleri tamamla ve {score} puana ulaş',
  surfacesBtn: 'Yüzeyler',
  surfacesTitle: 'Duvar & Zemin',
  surfacesSubtitle: 'Bu odanın duvar boyasını ve zemin kaplamasını seç',
  wallPaintLabel: 'Duvar Rengi',
  floorFinishLabel: 'Zemin Kaplaması',
  photoModeBtn: 'Fotoğraf Modu',
  photoModeExit: 'Fotoğraf Modundan Çık',
  beforeAfterBtn: 'Önce / Sonra',
  beforeAfterTitle: 'Dönüşüm Görünümü',
  beforeAfterSubtitle: 'Sürgüyü kaydırarak odanın eski ve yeni halini karşılaştır',
  beforeLabel: 'Önce',
  afterLabel: 'Sonra',
  beforeAfterSliderLabel: 'Önce ve sonra karşılaştırma sürgüsü',
  roomTransformedTitle: 'Oda Tamamlandı!',
  ivyLabel: 'Yayılan Sarmaşık',
  objIvy: 'Sarmaşık',
  ivySpreadToast: 'Sarmaşık yayıldı! Temizlemek için üzerinde eşleştir.',
  loginCalendarBtn: 'Günlük Ödül',
  loginCalendarTitle: '7 Günlük Giriş Takvimi',
  loginCalendarSubtitle: 'Her gün gel, artan jeton ve güçlendirici ödüllerini topla',
  loginDayLabel: '{n}. Gün',
  loginGrandLabel: '7. Gün Büyük Ödül',
  loginClaimBtn: 'Bugünkü Ödülü Al',
  loginClaimedToday: 'Bugün Alındı!',
  loginTomorrowHint: 'Sıradaki ödül için yarın tekrar gel',
  loginStreakSummary: 'Güncel Seri: {n}/7 gün',
  loginClaimedToast: '{n}. gün ödülü alındı!',
  bossPulseBadge: 'Dalga: {n}',
  bossPulseNow: 'Dalga!',
  bossPulseTriggered: '{name}!',
  thickIvyToast: 'KALIN SARMAŞIK BUDANDI!',
  surfaceLockedToast: 'Açmak için: {req}',
  surfaceUnlockedToast: 'Yeni kaplama açıldı: {name}',
  styleMasteryBadge: 'Stilli!',
  objectiveDoneToast: 'Hedef Tamam!',
  archetypes: {
    tutorial: 'Öğretici',
    score_rush: 'Puan Yarışı',
    crate_hunt: 'Sandık Avı',
    stone_breaker: 'Taş Kırma',
    frost_clear: 'Buz Çözme',
    color_harvest: 'Renk Hasadı',
    delivery: 'Plan Teslimi',
    conveyor_flow: 'Bant Akışı',
    bomb_craft: 'Bomba Ustası',
    milestone_boss: 'Ev Finali',
    bonus_puzzle: 'Kasa Bulmacası',
    ivy_control: 'Sarmaşık Temizliği',
    chain_break: 'Zincir Kırma',
  },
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
