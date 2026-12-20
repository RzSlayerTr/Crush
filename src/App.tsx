import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Clock,
  Flame,
  Hammer,
  Home,
  Lock,
  Map as MapIcon,
  Paintbrush,
  Play,
  Plus,
  Settings,
  ShoppingBag,
  Shuffle,
  Star,
  Trophy,
} from 'lucide-react';
import { gameAudio } from './game/audio';
import {
  HOUSES,
  LEVELS,
  getFurnitureById,
  getHouseById,
  getHouseSlotIds,
  getLevelByIndex,
  getRoomById,
  isHouseComplete,
  isHouseUnlocked,
  isRoomComplete,
} from './game/catalog';
import { formatStr, getT } from './game/i18n';
import {
  calculateStars,
  calculateStreakMultiplier,
  canClaimEarlyWin,
  checkLevelOutcome,
  checkTimeAttackOutcome,
  createInitialCrates,
  createInitialGrid,
  createInitialStones,
  getTimeAttackDuration,
} from './game/matchEngine';
import {
  clearProgress,
  getModeProgress,
  loadProgress,
  recordModeLevelLaunch,
  recordModeLevelWin,
  saveProgress,
} from './game/storage';
import {
  AppScreen,
  BoosterInventory,
  CrateState,
  ElementType,
  FurnitureSlotDef,
  GameMode,
  GameOutcome,
  PersistedProgress,
  StoneState,
  Tile,
  ViewMode,
} from './game/types';
import { FurnitureArt } from './components/FurnitureArt';
import { LevelMapModal } from './components/LevelMapModal';
import {
  HouseCompleteModal,
  LevelWinModal,
  OutOfMovesModal,
  PreLevelBriefModal,
  SettingsModal,
  ShopModal,
} from './components/Modals';
import { PuzzleBoard } from './components/PuzzleBoard';
import { RoomScene } from './components/RoomScene';
import { StyleDrawer } from './components/StyleDrawer';
import { TitleScreen } from './components/TitleScreen';
import { VerticalStarMeter } from './components/VerticalStarMeter';

interface FlyingBlueprint {
  id: number;
  furnitureId: string;
  isReplayToken: boolean;
  startX: number;
  startY: number;
  dx: number;
  dy: number;
}

type ActiveModal =
  | { type: 'none' }
  | { type: 'map' }
  | { type: 'brief'; levelIndex: number; returnTo: 'map' | 'none' }
  | { type: 'win' }
  | { type: 'lost' }
  | { type: 'shop'; returnTo?: 'map' | 'none' }
  | { type: 'houseComplete'; houseId: string }
  | { type: 'settings'; returnTo?: 'map' | 'none' };

let flyIdCounter = 1;

export default function App() {
  const initialProgress = useMemo(() => loadProgress(), []);
  const shouldAutostart = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  }, []);

  const [progress, setProgress] = useState<PersistedProgress>(initialProgress);
  const lang = progress.language;
  const gameMode = progress.preferredMode;
  const activeModeProgress = useMemo(
    () => getModeProgress(progress, gameMode),
    [progress, gameMode]
  );
  const t = getT(lang);

  const [screen, setScreen] = useState<AppScreen>(shouldAutostart ? 'playing' : 'title');
  const [viewMode, setViewMode] = useState<ViewMode>('puzzle');
  const [activeLevelIdx, setActiveLevelIdx] = useState<number>(() =>
    Math.max(0, getModeProgress(initialProgress, initialProgress.preferredMode).currentLevel - 1)
  );
  const [activeHouseIdx, setActiveHouseIdx] = useState<number>(initialProgress.currentHouseIndex);
  const [activeRoomId, setActiveRoomId] = useState<string>(initialProgress.currentRoomId);

  const currentLevel = getLevelByIndex(activeLevelIdx);
  const currentHouse = HOUSES[Math.max(0, Math.min(activeHouseIdx, HOUSES.length - 1))];
  const currentRoom = currentHouse.roomIds.includes(activeRoomId)
    ? getRoomById(activeRoomId)
    : getRoomById(currentHouse.roomIds[0]);

  const [grid, setGrid] = useState<(Tile | null)[][]>(() => createInitialGrid(currentLevel));
  const [crates, setCrates] = useState<CrateState[]>(() =>
    createInitialCrates(currentLevel, new Set(initialProgress.discoveredFurnitureIds))
  );
  const [stones, setStones] = useState<StoneState[]>(() => createInitialStones(currentLevel));
  const [movesLeft, setMovesLeft] = useState<number>(currentLevel.moves);
  const [secondsLeft, setSecondsLeft] = useState<number>(() => getTimeAttackDuration(currentLevel));
  const [levelScore, setLevelScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [chargedElements, setChargedElements] = useState<ElementType[]>([]);
  const [tokensThisLevel, setTokensThisLevel] = useState<number>(0);
  const [discoveredThisLevel, setDiscoveredThisLevel] = useState<string[]>([]);
  const [outcome, setOutcome] = useState<GameOutcome>('playing');

  const outcomeRef = useRef<GameOutcome>('playing');
  const levelScoreRef = useRef(0);
  const secondsLeftRef = useRef(secondsLeft);
  useEffect(() => {
    secondsLeftRef.current = secondsLeft;
  }, [secondsLeft]);

  // Boosters
  const [hammerActive, setHammerActive] = useState(false);
  const [paintbrushActive, setPaintbrushActive] = useState(false);
  const [shuffleTrigger, setShuffleTrigger] = useState(0);
  const [bonusFlash, setBonusFlash] = useState(false);
  const [timeBonusBanner, setTimeBonusBanner] = useState<number | null>(null);

  // Strict single-active modal state machine
  const [selectedSlot, setSelectedSlot] = useState<FurnitureSlotDef | null>(null);
  const [recentlyPlacedId, setRecentlyPlacedId] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<ActiveModal>({ type: 'none' });
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [flyingTokens, setFlyingTokens] = useState<FlyingBlueprint[]>([]);

  const homeBtnRef = useRef<HTMLButtonElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const timeBannerTimerRef = useRef<number | null>(null);

  useEffect(() => {
    gameAudio.setMuted(progress.muted);
  }, [progress.muted]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    if (screen === 'title' && activeModal.type === 'none') {
      document.body.dataset.state = 'title';
    } else if (
      activeModal.type === 'settings' ||
      activeModal.type === 'map' ||
      activeModal.type === 'brief' ||
      activeModal.type === 'shop'
    ) {
      document.body.dataset.state = 'paused';
    } else if (
      activeModal.type === 'win' ||
      activeModal.type === 'lost' ||
      activeModal.type === 'houseComplete'
    ) {
      document.body.dataset.state = 'gameover';
    } else {
      document.body.dataset.state = 'playing';
    }
  }, [screen, activeModal.type]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  }, []);

  const toggleLanguage = useCallback(() => {
    gameAudio.playUiToggle();
    setProgress((prev) => ({
      ...prev,
      language: prev.language === 'tr' ? 'en' : 'tr',
    }));
  }, []);

  const handleChangeGameMode = useCallback(
    (mode: GameMode) => {
      gameAudio.playUiToggle();
      const targetModeProg = getModeProgress(progress, mode);
      setProgress((prev) => ({
        ...prev,
        preferredMode: mode,
      }));
      setActiveModal((prevModal) => {
        if (prevModal.type !== 'brief') return prevModal;
        const maxIdx = Math.max(0, targetModeProg.maxUnlockedLevel - 1);
        if (prevModal.levelIndex > maxIdx) {
          return {
            ...prevModal,
            levelIndex: Math.max(0, Math.min(maxIdx, targetModeProg.currentLevel - 1)),
          };
        }
        return prevModal;
      });
    },
    [progress]
  );

  const launchLevel = useCallback(
    (idx: number) => {
      const safeIdx = Math.max(0, Math.min(idx, LEVELS.length - 1));
      const lvl = getLevelByIndex(safeIdx);
      const timeDur = getTimeAttackDuration(lvl);
      setActiveLevelIdx(safeIdx);
      setGrid(createInitialGrid(lvl));
      setCrates(createInitialCrates(lvl, new Set(progress.discoveredFurnitureIds)));
      setStones(createInitialStones(lvl));
      setMovesLeft(lvl.moves);
      setSecondsLeft(timeDur);
      secondsLeftRef.current = timeDur;
      levelScoreRef.current = 0;
      setLevelScore(0);
      setStreak(0);
      setChargedElements([]);
      setTokensThisLevel(0);
      setDiscoveredThisLevel([]);
      outcomeRef.current = 'playing';
      setOutcome('playing');
      setHammerActive(false);
      setPaintbrushActive(false);
      setActiveModal({ type: 'none' });
      setScreen('playing');
      setViewMode('puzzle');
      setProgress((prev) => recordModeLevelLaunch(prev, prev.preferredMode, safeIdx + 1));
    },
    [progress.discoveredFurnitureIds]
  );

  const openLevelBrief = useCallback((idx: number, returnTo: 'map' | 'none' = 'none') => {
    gameAudio.playUiToggle();
    const safeIdx = Math.max(0, Math.min(idx, LEVELS.length - 1));
    setActiveModal({ type: 'brief', levelIndex: safeIdx, returnTo });
  }, []);

  const handleStartFromMenu = useCallback(() => {
    gameAudio.playUiToggle();
    (document.activeElement as HTMLElement | null)?.blur?.();
    const targetIdx = Math.max(0, activeModeProgress.currentLevel - 1);
    launchLevel(targetIdx);
  }, [activeModeProgress.currentLevel, launchLevel]);

  const finalizeWin = useCallback(
    (
      finalCrates: CrateState[],
      finalMoves: number,
      scoreAtFinish: number,
      finalTimeLeft = secondsLeftRef.current
    ) => {
      if (outcomeRef.current !== 'playing') return;
      outcomeRef.current = 'won';
      const bonusPoints =
        gameMode === 'time_attack'
          ? Math.max(0, finalTimeLeft) * 60
          : Math.max(0, finalMoves) * 120;
      const finalLevelScore = scoreAtFinish + bonusPoints;
      const earnedStars = Math.max(1, calculateStars(finalLevelScore, currentLevel.starThresholds));
      levelScoreRef.current = finalLevelScore;
      setLevelScore(finalLevelScore);
      setOutcome('won');
      setActiveModal({ type: 'win' });
      const newIds = finalCrates.filter((c) => !c.isReplayToken).map((c) => c.furnitureId);
      setDiscoveredThisLevel((prev) => Array.from(new Set([...prev, ...newIds])));
      gameAudio.playLevelWin();

      setProgress((prev) =>
        recordModeLevelWin(prev, prev.preferredMode, {
          levelId: currentLevel.id,
          finalLevelScore,
          bonusPoints,
          earnedStars,
          discoveredFurnitureIds: newIds,
        })
      );
    },
    [currentLevel, gameMode]
  );

  // Zamana Karşı (Time Attack) 1s countdown loop
  useEffect(() => {
    if (
      screen !== 'playing' ||
      viewMode !== 'puzzle' ||
      gameMode !== 'time_attack' ||
      activeModal.type !== 'none' ||
      outcome !== 'playing'
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        const next = Math.max(0, prev - 1);
        secondsLeftRef.current = next;
        return next;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [screen, viewMode, gameMode, activeModal.type, outcome]);

  // Evaluate Time Attack when clock reaches 0
  useEffect(() => {
    if (
      screen !== 'playing' ||
      viewMode !== 'puzzle' ||
      gameMode !== 'time_attack' ||
      activeModal.type !== 'none' ||
      outcome !== 'playing'
    ) {
      return;
    }
    if (secondsLeft <= 0) {
      const nextOutcome = checkTimeAttackOutcome(
        0,
        crates,
        currentLevel.starThresholds,
        levelScoreRef.current
      );
      if (nextOutcome === 'won') {
        finalizeWin(crates, movesLeft, levelScoreRef.current, 0);
      } else {
        outcomeRef.current = 'lost';
        setOutcome('lost');
        setActiveModal({ type: 'lost' });
        gameAudio.playOutOfMoves();
      }
    }
  }, [
    secondsLeft,
    screen,
    viewMode,
    gameMode,
    activeModal.type,
    outcome,
    crates,
    currentLevel.starThresholds,
    movesLeft,
    finalizeWin,
  ]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        screen === 'title' &&
        activeModal.type === 'none' &&
        (e.key === 'Enter' || e.key === ' ')
      ) {
        e.preventDefault();
        handleStartFromMenu();
        return;
      }
      if (e.key.toLowerCase() === 'm') {
        setProgress((prev) => ({ ...prev, muted: !prev.muted }));
        return;
      }
      if (e.key === 'Escape') {
        if (hammerActive) {
          setHammerActive(false);
        } else if (paintbrushActive) {
          setPaintbrushActive(false);
        } else if (selectedSlot) {
          setSelectedSlot(null);
        } else if (activeModal.type === 'brief') {
          setActiveModal(activeModal.returnTo === 'map' ? { type: 'map' } : { type: 'none' });
        } else if (activeModal.type === 'shop' || activeModal.type === 'settings') {
          setActiveModal(activeModal.returnTo === 'map' ? { type: 'map' } : { type: 'none' });
        } else if (activeModal.type === 'map') {
          setActiveModal({ type: 'none' });
        } else if (screen === 'playing' && activeModal.type === 'none' && outcome === 'playing') {
          setActiveModal({ type: 'settings' });
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    screen,
    handleStartFromMenu,
    hammerActive,
    paintbrushActive,
    selectedSlot,
    activeModal,
    outcome,
  ]);

  const discoveredSet = useMemo(
    () => new Set(progress.discoveredFurnitureIds),
    [progress.discoveredFurnitureIds]
  );

  const unplacedCount = useMemo(
    () =>
      progress.discoveredFurnitureIds.filter((id) => progress.placedStyles[id] === undefined)
        .length,
    [progress.discoveredFurnitureIds, progress.placedStyles]
  );

  const totalStarsEarned = useMemo(
    () => Object.values(activeModeProgress.stars).reduce((a, b) => a + b, 0),
    [activeModeProgress.stars]
  );
  const maxTotalStars = LEVELS.length * 3;

  const currentRoomFurnishedCount = useMemo(
    () => currentRoom.slotIds.filter((id) => progress.placedStyles[id] !== undefined).length,
    [currentRoom, progress.placedStyles]
  );
  const currentRoomTotal = currentRoom.slotIds.length;

  const currentHouseSlotIds = useMemo(() => getHouseSlotIds(currentHouse.id), [currentHouse.id]);
  const currentHouseFurnishedCount = useMemo(
    () => currentHouseSlotIds.filter((id) => progress.placedStyles[id] !== undefined).length,
    [currentHouseSlotIds, progress.placedStyles]
  );
  const currentHouseTotal = currentHouseSlotIds.length;

  const foundInLevelCount = crates.filter((c) => c.opened).length;
  const totalInLevelCount = crates.length;
  const currentStars = calculateStars(levelScore, currentLevel.starThresholds);
  const streakMultiplier = calculateStreakMultiplier(streak);
  const canClaimWin =
    outcome === 'playing' &&
    canClaimEarlyWin(levelScore, currentLevel.starThresholds) &&
    (gameMode === 'time_attack' ? secondsLeft > 0 : movesLeft > 0);

  const handleFurnitureDiscovered = useCallback(
    (furnitureId: string, isReplayToken: boolean, originRect: DOMRect) => {
      if (isReplayToken) {
        setTokensThisLevel((n) => n + 1);
        setProgress((prev) => ({
          ...prev,
          blueprintTokens: prev.blueprintTokens + 1,
        }));
      } else {
        setDiscoveredThisLevel((prev) =>
          prev.includes(furnitureId) ? prev : [...prev, furnitureId]
        );
        setProgress((prev) => {
          if (prev.discoveredFurnitureIds.includes(furnitureId)) return prev;
          return {
            ...prev,
            discoveredFurnitureIds: [...prev.discoveredFurnitureIds, furnitureId],
          };
        });
      }

      const homeRect = homeBtnRef.current?.getBoundingClientRect();
      const startX = originRect.left + originRect.width / 2;
      const startY = originRect.top + originRect.height / 2;
      const endX = homeRect ? homeRect.left + homeRect.width / 2 : startX + 80;
      const endY = homeRect ? homeRect.top + homeRect.height / 2 : window.innerHeight - 40;
      const id = flyIdCounter++;
      setFlyingTokens((prev) => [
        ...prev,
        { id, furnitureId, isReplayToken, startX, startY, dx: endX - startX, dy: endY - startY },
      ]);
      window.setTimeout(() => {
        setFlyingTokens((prev) => prev.filter((tok) => tok.id !== id));
      }, 800);
    },
    []
  );

  const handleScoreAdd = useCallback((points: number) => {
    levelScoreRef.current += points;
    setLevelScore(levelScoreRef.current);
    setProgress((prev) => {
      const nextScore = prev.score + points;
      return {
        ...prev,
        score: nextScore,
        highScore: Math.max(prev.highScore, nextScore),
      };
    });
  }, []);

  const handleStreakChange = useCallback((hadMatch: boolean) => {
    setStreak((prev) => (hadMatch ? prev + 1 : 0));
  }, []);

  const handleFusionChestBurst = useCallback(() => {
    setTokensThisLevel((n) => n + 1);
    setProgress((prev) => ({
      ...prev,
      blueprintTokens: prev.blueprintTokens + 1,
    }));
    showToast(`${t.elementalFusionBanner} +1 ${t.tokens}`);
  }, [showToast, t.elementalFusionBanner, t.tokens]);

  const handleTimeBonus = useCallback((bonusSec: number) => {
    if (bonusSec <= 0) return;
    setSecondsLeft((prev) => {
      const next = prev + bonusSec;
      secondsLeftRef.current = next;
      return next;
    });
    setTimeBonusBanner(bonusSec);
    if (timeBannerTimerRef.current) window.clearTimeout(timeBannerTimerRef.current);
    timeBannerTimerRef.current = window.setTimeout(() => {
      setTimeBonusBanner(null);
    }, 850);
  }, []);

  const handleTurnSettled = useCallback(
    (finalCrates: CrateState[], finalMoves: number) => {
      if (outcomeRef.current !== 'playing') return;
      const liveScore = levelScoreRef.current;
      const nextOutcome =
        gameMode === 'time_attack'
          ? checkTimeAttackOutcome(
              secondsLeftRef.current,
              finalCrates,
              currentLevel.starThresholds,
              liveScore
            )
          : checkLevelOutcome(finalMoves, finalCrates, currentLevel.starThresholds, liveScore);

      if (nextOutcome === 'won') {
        finalizeWin(finalCrates, finalMoves, liveScore, secondsLeftRef.current);
      } else if (nextOutcome === 'lost') {
        outcomeRef.current = 'lost';
        setOutcome('lost');
        setActiveModal({ type: 'lost' });
        gameAudio.playOutOfMoves();
      }
    },
    [currentLevel.starThresholds, finalizeWin, gameMode]
  );

  // Boosters
  const handleToggleHammer = useCallback(() => {
    if (outcome !== 'playing') return;
    if (progress.boosters.hammer <= 0) {
      gameAudio.playInvalid();
      showToast(t.noHammer);
      return;
    }
    gameAudio.playUiToggle();
    setPaintbrushActive(false);
    setHammerActive((prev) => !prev);
  }, [outcome, progress.boosters.hammer, showToast, t.noHammer]);

  const handleTogglePaintbrush = useCallback(() => {
    if (outcome !== 'playing') return;
    if (progress.boosters.paintbrush <= 0) {
      gameAudio.playInvalid();
      showToast(t.noPaintbrush);
      return;
    }
    gameAudio.playUiToggle();
    setHammerActive(false);
    setPaintbrushActive((prev) => !prev);
  }, [outcome, progress.boosters.paintbrush, showToast, t.noPaintbrush]);

  const handleUseExtraMovesOrTime = useCallback(() => {
    if (progress.boosters.extraMoves <= 0) {
      gameAudio.playInvalid();
      showToast(t.noExtraMoves);
      return;
    }
    gameAudio.playBooster();
    setProgress((prev) => ({
      ...prev,
      boosters: { ...prev.boosters, extraMoves: Math.max(0, prev.boosters.extraMoves - 1) },
    }));
    if (gameMode === 'time_attack') {
      setSecondsLeft((s) => {
        const next = s + 10;
        secondsLeftRef.current = next;
        return next;
      });
      showToast(t.extraTimeAdded);
    } else {
      setMovesLeft((m) => m + 5);
      showToast(t.extraMovesAdded);
    }
    setBonusFlash(true);
    if (outcome === 'lost') {
      outcomeRef.current = 'playing';
      setOutcome('playing');
      setActiveModal({ type: 'none' });
    }
    window.setTimeout(() => setBonusFlash(false), 650);
  }, [
    progress.boosters.extraMoves,
    gameMode,
    outcome,
    showToast,
    t.extraTimeAdded,
    t.extraMovesAdded,
    t.noExtraMoves,
  ]);

  const handleUseShuffle = useCallback(() => {
    if (outcome !== 'playing') return;
    if (progress.boosters.shuffle <= 0) {
      gameAudio.playInvalid();
      showToast(t.noShuffle);
      return;
    }
    setHammerActive(false);
    setPaintbrushActive(false);
    setProgress((prev) => ({
      ...prev,
      boosters: { ...prev.boosters, shuffle: Math.max(0, prev.boosters.shuffle - 1) },
    }));
    setShuffleTrigger((n) => n + 1);
  }, [outcome, progress.boosters.shuffle, showToast, t.noShuffle]);

  const handleBuyBooster = useCallback(
    (boosterKey: keyof BoosterInventory, cost: number) => {
      if (progress.blueprintTokens < cost) {
        gameAudio.playInvalid();
        showToast(t.notEnoughTokens);
        return;
      }
      gameAudio.playBooster();
      setProgress((prev) => {
        if (prev.blueprintTokens < cost) return prev;
        return {
          ...prev,
          blueprintTokens: prev.blueprintTokens - cost,
          boosters: {
            ...prev.boosters,
            [boosterKey]: (prev.boosters[boosterKey] ?? 0) + 1,
          },
        };
      });
      showToast(t.boosterBought);
    },
    [progress.blueprintTokens, showToast, t.boosterBought, t.notEnoughTokens]
  );

  const handleChooseStyle = useCallback((slotId: string, styleIndex: number) => {
    gameAudio.playPlaceFurniture();
    setRecentlyPlacedId(slotId);
    setSelectedSlot(null);

    window.setTimeout(() => {
      setRecentlyPlacedId((cur) => (cur === slotId ? null : cur));
    }, 550);

    setProgress((prev) => {
      const nextPlaced = { ...prev.placedStyles, [slotId]: styleIndex };
      const furn = getFurnitureById(slotId);
      const completedHouses = new Set(prev.completedHouseIds);
      let nextBoosters = prev.boosters;

      if (furn && isHouseComplete(furn.houseId, nextPlaced) && !completedHouses.has(furn.houseId)) {
        completedHouses.add(furn.houseId);
        nextBoosters = {
          hammer: prev.boosters.hammer + 1,
          paintbrush: prev.boosters.paintbrush + 1,
          extraMoves: prev.boosters.extraMoves + 1,
          shuffle: prev.boosters.shuffle + 1,
        };
        window.setTimeout(() => {
          gameAudio.playRoomComplete();
          setActiveModal({ type: 'houseComplete', houseId: furn.houseId });
        }, 420);
      }

      return {
        ...prev,
        placedStyles: nextPlaced,
        completedHouseIds: Array.from(completedHouses),
        boosters: nextBoosters,
      };
    });
  }, []);

  const handleLockedSlotClick = useCallback(
    (slot: FurnitureSlotDef) => {
      gameAudio.playInvalid();
      showToast(
        formatStr(t.foundInLevel, {
          name: slot.name[lang],
          lvl: slot.foundInLevel,
        })
      );
    },
    [lang, showToast, t.foundInLevel]
  );

  const handleNextHouse = useCallback(() => {
    const completedHouse =
      activeModal.type === 'houseComplete' ? getHouseById(activeModal.houseId) : null;
    setActiveModal({ type: 'none' });
    if (!completedHouse) return;

    const nextIdx = completedHouse.index + 1;
    if (nextIdx < HOUSES.length) {
      const nextHouse = HOUSES[nextIdx];
      setActiveHouseIdx(nextIdx);
      setActiveRoomId(nextHouse.roomIds[0]);
      setProgress((prev) => ({
        ...prev,
        currentHouseIndex: nextIdx,
        currentRoomId: nextHouse.roomIds[0],
      }));
      const firstLevelOfHouse = LEVELS.findIndex((l) => l.houseId === nextHouse.id);
      if (firstLevelOfHouse >= 0) {
        launchLevel(firstLevelOfHouse);
      }
      setViewMode('home');
      showToast(nextHouse.name[lang]);
    }
  }, [activeModal, lang, launchLevel, showToast]);

  const handleResetProgress = useCallback(() => {
    const fresh = clearProgress(lang);
    setProgress(fresh);
    setActiveHouseIdx(0);
    setActiveRoomId(HOUSES[0].roomIds[0]);
    setActiveLevelIdx(0);
    const lvl0 = getLevelByIndex(0);
    const dur0 = getTimeAttackDuration(lvl0);
    setGrid(createInitialGrid(lvl0));
    setCrates(createInitialCrates(lvl0));
    setStones(createInitialStones(lvl0));
    setMovesLeft(lvl0.moves);
    setSecondsLeft(dur0);
    secondsLeftRef.current = dur0;
    levelScoreRef.current = 0;
    setLevelScore(0);
    setStreak(0);
    setChargedElements([]);
    setTokensThisLevel(0);
    setDiscoveredThisLevel([]);
    outcomeRef.current = 'playing';
    setOutcome('playing');
    setHammerActive(false);
    setPaintbrushActive(false);
    setSelectedSlot(null);
    setActiveModal({ type: 'none' });
    setViewMode('puzzle');
    showToast(t.progressReset);
  }, [lang, showToast, t.progressReset]);

  const hasSavedProgress =
    activeModeProgress.completedLevels.length > 0 ||
    activeModeProgress.currentLevel > 1 ||
    activeModeProgress.maxUnlockedLevel > 1 ||
    Object.keys(activeModeProgress.bestScores).length > 0;

  const briefLevelDef =
    activeModal.type === 'brief' ? getLevelByIndex(activeModal.levelIndex) : null;

  const isTimeMode = gameMode === 'time_attack';
  const counterUrgent = isTimeMode ? secondsLeft <= 15 : movesLeft <= 4;

  // Primary goal furniture icon for center HUD card
  const primaryGoalCrate = crates.find((c) => !c.opened) ?? crates[0];
  const primaryGoalFurn = primaryGoalCrate ? getFurnitureById(primaryGoalCrate.furnitureId) : null;

  return (
    <div className="w-full h-[100dvh] flex items-center justify-center bg-gradient-to-br from-[#DED2BF] via-[#ECE3D5] to-[#D9CBB5] sm:p-4 overflow-hidden">
      <main className="relative w-full h-full sm:max-w-[440px] sm:h-[min(868px,96dvh)] sm:rounded-[34px] overflow-hidden flex flex-col bg-[#F5EDE1] sm:shadow-[0_28px_68px_rgba(58,42,28,0.28),0_0_0_3px_#5A4636]">
        {screen === 'title' ? (
          <TitleScreen
            lang={lang}
            gameMode={gameMode}
            hasProgress={hasSavedProgress}
            totalStars={totalStarsEarned}
            maxStars={maxTotalStars}
            blueprintTokens={progress.blueprintTokens}
            unplacedCount={unplacedCount}
            currentHouseName={currentHouse.name[lang]}
            currentRoomName={currentRoom.name[lang]}
            currentHouseFurnished={currentHouseFurnishedCount}
            currentHouseTotal={currentHouseTotal}
            currentLevelNumber={activeModeProgress.currentLevel}
            onToggleLanguage={toggleLanguage}
            onChangeGameMode={handleChangeGameMode}
            onPlay={handleStartFromMenu}
            onOpenMap={() => {
              gameAudio.playUiToggle();
              setActiveModal({ type: 'map' });
            }}
            onOpenHome={() => {
              gameAudio.playUiToggle();
              setActiveModal({ type: 'none' });
              setScreen('playing');
              setViewMode('home');
            }}
            onOpenShop={() => {
              gameAudio.playUiToggle();
              setActiveModal({ type: 'shop', returnTo: 'none' });
            }}
            onOpenSettings={() => {
              gameAudio.playUiToggle();
              setActiveModal({ type: 'settings', returnTo: 'none' });
            }}
          />
        ) : (
          <>
            {/* Main Play Area (Sunlit Garden-Window Backdrop for Puzzle, or 4-House Interior for My Home) */}
            <section className="relative flex-1 min-h-0 flex flex-col overflow-hidden bg-gradient-to-b from-[#F4ECDF] via-[#EFE5D6] to-[#E6D9C5]">
              {viewMode === 'puzzle' ? (
                <div
                  className="relative w-full h-full flex flex-col items-center justify-between pt-2.5 pb-2 px-3 overflow-hidden"
                  style={{
                    background:
                      'radial-gradient(circle at 22% 8%, rgba(255,252,243,0.92) 0%, rgba(255,252,243,0) 56%), radial-gradient(circle at 82% 85%, rgba(212,181,138,0.22) 0%, rgba(212,181,138,0) 50%), linear-gradient(180deg, #FBF5EA 0%, #F1E3CE 52%, #E4CFB2 100%)',
                  }}
                >
                  {/* Top Warm Cream Bevelled HUD Card + Floating Level Pill + Tactile 4-Booster Tray */}
                  <div className="relative z-10 w-full max-w-[404px] shrink-0 pt-3.5 flex flex-col items-center">
                    {/* Floating Oak-Rimmed Level Pill straddling top border */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20 px-5 h-[29px] rounded-full bg-gradient-to-b from-[#FFFDF7] to-[#F2DFC2] border-[2px] border-[#8D5A36] shadow-[0_3px_0_#6B4122,0_5px_12px_rgba(62,38,18,0.18),inset_0_2px_0_rgba(255,255,255,0.92)] flex items-center gap-1.5 whitespace-nowrap">
                      <span className="font-display text-[15px] font-black text-[#472913] tracking-tight leading-none">
                        {formatStr(t.levelLabel, { lvl: currentLevel.id })}
                      </span>
                      {isTimeMode && (
                        <span className="px-1.5 py-0.5 rounded-full bg-gradient-to-b from-[#69A4D2] to-[#4178A4] border border-[#295070] text-[9px] font-extrabold text-white inline-flex items-center gap-0.5 shadow-xs">
                          <Clock className="w-2.5 h-2.5" />
                          {t.timeAttackMode}
                        </span>
                      )}
                    </div>

                    {/* Warm Cream Bevelled HUD Card */}
                    <div className="relative w-full rounded-[24px] bg-gradient-to-b from-[#FFFDF6] via-[#FAF0DF] to-[#F0DEC3] border-[2px] border-[#8D5A36] shadow-[0_4px_0_#6B4122,0_10px_22px_rgba(62,38,18,0.16),inset_0_2px_0_rgba(255,255,255,0.94)] px-3 pt-4 pb-2.5 flex items-center gap-2.5">
                      {/* Left: Glossy Gold/Amber Star Progress Bar + Dynamic Score */}
                      <div className="w-[112px] sm:w-[120px] shrink-0 flex flex-col items-center">
                        <VerticalStarMeter
                          score={levelScore}
                          thresholds={currentLevel.starThresholds}
                          onStarEarned={(idx) => gameAudio.playStarEarned(idx)}
                        />
                        <div className="flex items-center justify-center gap-1 mt-1.5 leading-none text-[11.5px] tabular-nums whitespace-nowrap">
                          <span
                            data-testid="puzzle-score"
                            className={`font-display font-black ${
                              currentStars >= 1 ? 'text-[#2D6E44]' : 'text-[#472913]'
                            }`}
                          >
                            {levelScore.toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-US')}
                          </span>
                          <span className="text-[#9E7E5E] font-bold">/</span>
                          <span
                            data-testid="target-score-label"
                            className="font-bold text-[#614228]"
                          >
                            {currentLevel.starThresholds[0].toLocaleString(
                              lang === 'tr' ? 'tr-TR' : 'en-US'
                            )}{' '}
                            {t.scoreUnit}
                          </span>
                        </div>
                      </div>

                      {/* Hairline Warm Walnut Vertical Divider */}
                      <span
                        aria-hidden="true"
                        className="w-[1.5px] self-stretch my-1 bg-[#D2B796] shrink-0 rounded-full"
                      />

                      {/* Center: Dynamic Furniture Goal, Mini Crate Icon & Counter */}
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <div className="text-[12px] font-display font-black text-[#472913] leading-tight truncate">
                          {t.target}: {primaryGoalFurn ? primaryGoalFurn.name[lang] : t.crates}
                        </div>

                        <div className="flex items-center gap-1.5 mt-1">
                          <div className="w-6 h-6 shrink-0 flex items-center justify-center">
                            {primaryGoalFurn ? (
                              <FurnitureArt
                                kind={primaryGoalFurn.kind}
                                style={primaryGoalFurn.styles[0]}
                              />
                            ) : (
                              <Star className="w-5 h-5 fill-[#FFC940] text-[#7A480B]" />
                            )}
                          </div>

                          {/* Mini Oak Crate Glyph */}
                          <svg viewBox="0 0 28 28" className="w-6 h-6 shrink-0" aria-hidden="true">
                            <rect
                              x="2"
                              y="2"
                              width="24"
                              height="24"
                              rx="3"
                              fill="#E5C294"
                              stroke="#7D532F"
                              strokeWidth="1.7"
                            />
                            <rect
                              x="5.5"
                              y="5.5"
                              width="17"
                              height="17"
                              rx="2"
                              fill="#F6E5CC"
                              stroke="#9E7144"
                              strokeWidth="1.1"
                            />
                            <path
                              d="M9.5 13 C9.5 10.5 11 9.5 14 9.5 C17 9.5 18.5 10.5 18.5 13 L18.5 17 L9.5 17 Z"
                              fill="#C79663"
                              stroke="#6B4423"
                              strokeWidth="1.1"
                            />
                            <rect
                              x="8.2"
                              y="13"
                              width="2.4"
                              height="4.6"
                              rx="1"
                              fill="#B8834E"
                              stroke="#6B4423"
                              strokeWidth="1"
                            />
                            <rect
                              x="17.4"
                              y="13"
                              width="2.4"
                              height="4.6"
                              rx="1"
                              fill="#B8834E"
                              stroke="#6B4423"
                              strokeWidth="1"
                            />
                          </svg>

                          <span
                            data-testid="crates-progress"
                            className="text-[11.5px] font-extrabold text-[#573B23] tabular-nums whitespace-nowrap"
                          >
                            {t.crates}: {foundInLevelCount}/{totalInLevelCount}
                          </span>
                        </div>

                        {(streak >= 2 || canClaimWin) && (
                          <div className="flex items-center gap-1 mt-1 flex-wrap">
                            {streak >= 2 && (
                              <span
                                data-testid="streak-badge"
                                className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-gradient-to-b from-[#FFE69D] to-[#F0BA45] border-[1.5px] border-[#8F5A12] text-[9.5px] font-display font-black text-[#4E2C04] shadow-[0_1.5px_0_#7A4B0C] tabular-nums"
                              >
                                <Flame className="w-2.5 h-2.5 fill-[#D96B27] text-[#7A340B]" />
                                {t.comboWord} {streakMultiplier}×!
                              </span>
                            )}
                            {canClaimWin && (
                              <button
                                type="button"
                                data-testid="claim-win-btn"
                                onClick={() =>
                                  finalizeWin(
                                    crates,
                                    movesLeft,
                                    levelScoreRef.current,
                                    secondsLeftRef.current
                                  )
                                }
                                className="px-2.5 py-0.5 rounded-full bg-gradient-to-b from-[#66BA6E] to-[#3B8249] hover:brightness-105 border-[1.5px] border-[#22522B] text-[#FFFDF8] font-display font-black text-[9.5px] inline-flex items-center gap-1 shadow-[0_1.5px_0_#1A4021] cursor-pointer"
                              >
                                <Trophy className="w-2.5 h-2.5" />
                                {t.claimWinBtn}
                              </button>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Right: Tactile Bevelled Moves / Timer Medallion */}
                      <div
                        className={`relative w-[62px] h-[62px] rounded-full border-[2.2px] flex flex-col items-center justify-center shrink-0 transition-transform ${
                          isTimeMode
                            ? counterUrgent
                              ? 'bg-gradient-to-b from-[#FDE2DA] to-[#EA9684] border-[#8F3524] shadow-[0_3px_0_#702516,inset_0_2px_0_rgba(255,255,255,0.85)]'
                              : 'bg-gradient-to-b from-[#DCEEFB] to-[#98C4E5] border-[#38668D] shadow-[0_3px_0_#2A4F6E,inset_0_2px_0_rgba(255,255,255,0.9)]'
                            : counterUrgent
                              ? 'bg-gradient-to-b from-[#FDE2DA] to-[#EA9684] border-[#8F3524] shadow-[0_3px_0_#702516,inset_0_2px_0_rgba(255,255,255,0.85)]'
                              : 'bg-gradient-to-b from-[#FFFDF7] to-[#EBD3B1] border-[#8D5A36] shadow-[0_3px_0_#6B4122,inset_0_2px_0_rgba(255,255,255,0.92)]'
                        } ${bonusFlash ? 'scale-110' : ''}`}
                      >
                        <span
                          data-testid="moves-count"
                          className={`font-display text-[24px] font-black leading-none tabular-nums ${
                            counterUrgent
                              ? 'text-[#7F1D11] anim-urgent'
                              : isTimeMode
                                ? 'text-[#1D4466]'
                                : 'text-[#472913]'
                          }`}
                        >
                          {isTimeMode ? secondsLeft : movesLeft}
                        </span>
                        <span
                          className={`text-[10px] font-extrabold leading-none mt-0.5 ${
                            counterUrgent
                              ? 'text-[#7F1D11]'
                              : isTimeMode
                                ? 'text-[#2D5A80]'
                                : 'text-[#6B4A2E]'
                          }`}
                        >
                          {isTimeMode ? t.secondsShort : t.moves}
                        </span>
                        {timeBonusBanner !== null && isTimeMode && (
                          <span className="absolute -bottom-2 px-1.5 py-0.5 rounded-full bg-[#3D7A55] border border-[#FFFDF8] text-white text-[9px] font-display font-black shadow-md anim-modal-pop">
                            +{timeBonusBanner}
                            {t.secondsShort}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Warm Oak & Parchment Tray with 4 Chunky 3D-Lite Studio Booster Buttons */}
                    <div className="relative z-20 mt-2.5 inline-flex items-center justify-center gap-2.5 px-3 py-2 rounded-[20px] bg-gradient-to-b from-[#FFF9EE] to-[#EED9BC] border-[2px] border-[#8D5A36] shadow-[0_3.5px_0_#6B4122,0_8px_16px_rgba(62,38,18,0.14),inset_0_2px_0_rgba(255,255,255,0.92)]">
                      {/* 1. Shuffle (Sky-Slate 3D-Lite) */}
                      <button
                        type="button"
                        data-testid="booster-shuffle"
                        aria-label={t.shuffle}
                        title={t.shuffle}
                        onClick={handleUseShuffle}
                        className={`relative w-[58px] h-[40px] rounded-[13px] border-[2px] flex items-center justify-center cursor-pointer transition-all active:translate-y-[2px] ${
                          progress.boosters.shuffle > 0
                            ? 'bg-gradient-to-b from-[#7AAAD0] via-[#598CB4] to-[#3E6E94] border-[#294E6B] text-[#FFFDF9] shadow-[0_4px_0_#21415A,0_5px_10px_rgba(33,65,90,0.22),inset_0_2px_0_rgba(255,255,255,0.52)] hover:brightness-105'
                            : 'bg-gradient-to-b from-[#DDD3C5] to-[#BFB2A0] border-[#8A7863] text-[#5E4E3D] opacity-80 shadow-[0_3px_0_#73624F]'
                        }`}
                      >
                        <Shuffle className="w-[19px] h-[19px] stroke-[2.4] drop-shadow-[0_1px_1px_rgba(24,48,68,0.45)]" />
                        <span className="absolute -top-2 -right-1.5 min-w-[20px] h-[20px] px-1 rounded-full bg-gradient-to-b from-[#FFFDF8] to-[#F2DFC2] border-[1.8px] border-[#6B4122] text-[#472913] font-display text-[10.5px] font-black flex items-center justify-center shadow-[0_1.5px_0_#59351B] tabular-nums">
                          {progress.boosters.shuffle}
                        </span>
                      </button>

                      {/* 2. Hammer (Terracotta 3D-Lite) */}
                      <button
                        type="button"
                        data-testid="booster-hammer"
                        aria-label={t.hammer}
                        title={t.hammer}
                        onClick={handleToggleHammer}
                        className={`relative w-[58px] h-[40px] rounded-[13px] border-[2px] flex items-center justify-center cursor-pointer transition-all active:translate-y-[2px] ${
                          hammerActive
                            ? 'bg-gradient-to-b from-[#F09A84] via-[#D8694F] to-[#B64830] border-[#752919] ring-3 ring-[#F5C542] text-[#FFFDF9] shadow-[0_4px_0_#612013,inset_0_2px_0_rgba(255,255,255,0.62)] scale-105'
                            : progress.boosters.hammer > 0
                              ? 'bg-gradient-to-b from-[#E5836B] via-[#CD6047] to-[#AE452E] border-[#752919] text-[#FFFDF9] shadow-[0_4px_0_#612013,0_5px_10px_rgba(97,32,19,0.24),inset_0_2px_0_rgba(255,255,255,0.5)] hover:brightness-105'
                              : 'bg-gradient-to-b from-[#DDD3C5] to-[#BFB2A0] border-[#8A7863] text-[#5E4E3D] opacity-80 shadow-[0_3px_0_#73624F]'
                        }`}
                      >
                        <Hammer className="w-[19px] h-[19px] stroke-[2.3] drop-shadow-[0_1px_1px_rgba(88,24,14,0.45)]" />
                        <span className="absolute -top-2 -right-1.5 min-w-[20px] h-[20px] px-1 rounded-full bg-gradient-to-b from-[#FFFDF8] to-[#F2DFC2] border-[1.8px] border-[#6B4122] text-[#472913] font-display text-[10.5px] font-black flex items-center justify-center shadow-[0_1.5px_0_#59351B] tabular-nums">
                          {progress.boosters.hammer}
                        </span>
                      </button>

                      {/* 3. Paintbrush (Sage Botanical 3D-Lite) */}
                      <button
                        type="button"
                        data-testid="booster-paintbrush"
                        aria-label={t.paintbrush}
                        title={t.paintbrush}
                        onClick={handleTogglePaintbrush}
                        className={`relative w-[58px] h-[40px] rounded-[13px] border-[2px] flex items-center justify-center cursor-pointer transition-all active:translate-y-[2px] ${
                          paintbrushActive
                            ? 'bg-gradient-to-b from-[#89CB8F] via-[#5BA463] to-[#418249] border-[#234E29] ring-3 ring-[#F5C542] text-[#FFFDF9] shadow-[0_4px_0_#1B3E20,inset_0_2px_0_rgba(255,255,255,0.62)] scale-105'
                            : progress.boosters.paintbrush > 0
                              ? 'bg-gradient-to-b from-[#74B67B] via-[#4F9257] to-[#397341] border-[#234E29] text-[#FFFDF9] shadow-[0_4px_0_#1B3E20,0_5px_10px_rgba(27,62,32,0.24),inset_0_2px_0_rgba(255,255,255,0.5)] hover:brightness-105'
                              : 'bg-gradient-to-b from-[#DDD3C5] to-[#BFB2A0] border-[#8A7863] text-[#5E4E3D] opacity-80 shadow-[0_3px_0_#73624F]'
                        }`}
                      >
                        <Paintbrush className="w-[19px] h-[19px] stroke-[2.3] drop-shadow-[0_1px_1px_rgba(20,54,24,0.45)]" />
                        <span className="absolute -top-2 -right-1.5 min-w-[20px] h-[20px] px-1 rounded-full bg-gradient-to-b from-[#FFFDF8] to-[#F2DFC2] border-[1.8px] border-[#6B4122] text-[#472913] font-display text-[10.5px] font-black flex items-center justify-center shadow-[0_1.5px_0_#59351B] tabular-nums">
                          {progress.boosters.paintbrush}
                        </span>
                      </button>

                      {/* 4. +5 Moves / +10s (Warm Honey Gold 3D-Lite) */}
                      <button
                        type="button"
                        data-testid="booster-extra-moves"
                        aria-label={isTimeMode ? t.extraTime : t.extraMoves}
                        title={isTimeMode ? t.extraTime : t.extraMoves}
                        onClick={handleUseExtraMovesOrTime}
                        className={`relative w-[58px] h-[40px] rounded-[13px] border-[2px] flex items-center justify-center cursor-pointer transition-all active:translate-y-[2px] ${
                          progress.boosters.extraMoves > 0
                            ? 'bg-gradient-to-b from-[#FAD165] via-[#E5A732] to-[#C88218] border-[#7B4B0C] text-[#472705] shadow-[0_4px_0_#663D08,0_5px_10px_rgba(102,61,8,0.24),inset_0_2px_0_rgba(255,255,255,0.68)] hover:brightness-105'
                            : 'bg-gradient-to-b from-[#DDD3C5] to-[#BFB2A0] border-[#8A7863] text-[#5E4E3D] opacity-80 shadow-[0_3px_0_#73624F]'
                        }`}
                      >
                        <span className="font-display text-[15.5px] font-black tracking-tight flex items-center drop-shadow-[0_1px_0_rgba(255,248,215,0.65)]">
                          <Plus className="w-3.5 h-3.5 stroke-[3]" />
                          {isTimeMode ? '10s' : '5'}
                        </span>
                        <span className="absolute -top-2 -right-1.5 min-w-[20px] h-[20px] px-1 rounded-full bg-gradient-to-b from-[#FFFDF8] to-[#F2DFC2] border-[1.8px] border-[#6B4122] text-[#472913] font-display text-[10.5px] font-black flex items-center justify-center shadow-[0_1.5px_0_#59351B] tabular-nums">
                          {progress.boosters.extraMoves}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Natural Oak Wood Match-3 Board */}
                  <div className="relative z-10 w-full max-w-[404px] shrink-0 flex flex-col items-center justify-center">
                    <PuzzleBoard
                      key={`${currentLevel.id}-${gameMode}`}
                      lang={lang}
                      level={currentLevel}
                      gameMode={gameMode}
                      grid={grid}
                      crates={crates}
                      stones={stones}
                      disabled={outcome !== 'playing' || activeModal.type !== 'none'}
                      hammerActive={hammerActive}
                      paintbrushActive={paintbrushActive}
                      movesLeft={movesLeft}
                      streak={streak}
                      shuffleTrigger={shuffleTrigger}
                      chargedElements={chargedElements}
                      onChargedElementsChange={setChargedElements}
                      onFusionChestBurst={handleFusionChestBurst}
                      onGridChange={setGrid}
                      onCratesChange={setCrates}
                      onStonesChange={setStones}
                      onMoveUsed={() => setMovesLeft((m) => Math.max(0, m - 1))}
                      onHammerUsed={() => {
                        setHammerActive(false);
                        setProgress((prev) => ({
                          ...prev,
                          boosters: {
                            ...prev.boosters,
                            hammer: Math.max(0, prev.boosters.hammer - 1),
                          },
                        }));
                      }}
                      onPaintbrushUsed={() => {
                        setPaintbrushActive(false);
                        setProgress((prev) => ({
                          ...prev,
                          boosters: {
                            ...prev.boosters,
                            paintbrush: Math.max(0, prev.boosters.paintbrush - 1),
                          },
                        }));
                      }}
                      onTimeBonus={handleTimeBonus}
                      onScoreAdd={handleScoreAdd}
                      onStreakChange={handleStreakChange}
                      onFurnitureDiscovered={handleFurnitureDiscovered}
                      onTurnSettled={handleTurnSettled}
                    />
                  </div>

                  {/* Clean Subtle Bottom Prompt */}
                  <p className="relative z-10 px-2 py-0.5 text-[11.5px] font-bold text-[#5E412A] shrink-0 text-center max-w-[94%] leading-snug">
                    {isTimeMode ? t.boardHintTime : t.boardHint}
                  </p>
                </div>
              ) : (
                <div className="w-full h-full flex flex-col justify-between">
                  {/* House / Room Header for My Home view */}
                  <header className="relative z-20 px-3 py-2 shrink-0 bg-[#FFFDF8] border-b-[2px] border-[#C9B7A0] shadow-[0_2px_8px_rgba(68,50,34,0.06)]">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <h1 className="font-display text-sm font-extrabold text-[#3A2F26] truncate leading-tight">
                            {currentHouse.name[lang]} · {currentRoom.name[lang]}
                          </h1>
                          <div className="flex items-center gap-2 text-[11px] font-bold tabular-nums mt-0.5">
                            <span data-testid="room-progress-label" className="text-[#3D7A55]">
                              {t.roomProgress}: {currentRoomFurnishedCount}/{currentRoomTotal}
                            </span>
                            <span className="text-[#C7B6A0]">·</span>
                            <span data-testid="house-progress-label" className="text-[#A46E1B]">
                              {t.houseProgress}: {currentHouseFurnishedCount}/{currentHouseTotal}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {progress.blueprintTokens > 0 && (
                            <button
                              type="button"
                              onClick={() => setActiveModal({ type: 'shop', returnTo: 'none' })}
                              className="px-2.5 py-1 rounded-xl bg-[#FCF2DC] border-[1.8px] border-[#D49F4F] text-[#7A5114] text-[11px] font-display font-extrabold tabular-nums cursor-pointer"
                            >
                              {progress.blueprintTokens} {t.tokens}
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="w-full h-2 rounded-full bg-[#E5D9C7] border-[1.5px] border-[#9C8770] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#6BAE82] to-[#3D7A55] transition-all duration-300"
                          style={{
                            width: `${Math.round((currentHouseFurnishedCount / Math.max(1, currentHouseTotal)) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  </header>

                  <div className="flex-1 min-h-0 flex flex-col justify-between py-2 px-3">
                    {/* 4-House Switcher with Cutaway Thumbnail Previews */}
                    <div className="space-y-2 shrink-0 z-10">
                      <div className="grid grid-cols-4 gap-1.5">
                        {HOUSES.map((house) => {
                          const unlocked = isHouseUnlocked(house.index, progress.placedStyles);
                          const isActive = house.index === activeHouseIdx;
                          const done = isHouseComplete(house.id, progress.placedStyles);
                          return (
                            <button
                              key={house.id}
                              type="button"
                              data-testid={`house-tab-${house.index}`}
                              onClick={() => {
                                if (!unlocked) {
                                  gameAudio.playInvalid();
                                  showToast(t.lockedHouseMsg);
                                  return;
                                }
                                gameAudio.playUiToggle();
                                setActiveHouseIdx(house.index);
                                setActiveRoomId(house.roomIds[0]);
                                setSelectedSlot(null);
                                setProgress((prev) => ({
                                  ...prev,
                                  currentHouseIndex: house.index,
                                  currentRoomId: house.roomIds[0],
                                }));
                              }}
                              className={`relative overflow-hidden rounded-[13px] border-[2px] h-[48px] flex flex-col items-center justify-end p-1 transition-all cursor-pointer ${
                                !unlocked
                                  ? 'border-[#C2B29C] opacity-72'
                                  : isActive
                                    ? 'border-[#3D7A55] ring-2 ring-[#A9CEB3] shadow-sm'
                                    : 'border-[#BFA98E] hover:border-[#8C735B]'
                              }`}
                            >
                              <img
                                src={house.thumbnail}
                                alt=""
                                referrerPolicy="no-referrer"
                                className={`absolute inset-0 w-full h-full object-cover ${
                                  !unlocked ? 'grayscale opacity-65' : ''
                                }`}
                              />
                              <div
                                className="absolute inset-0 pointer-events-none"
                                style={{
                                  background:
                                    'linear-gradient(180deg, rgba(36,26,18,0.12) 0%, rgba(36,26,18,0.78) 100%)',
                                }}
                              />
                              {!unlocked && (
                                <Lock className="relative z-10 w-3 h-3 text-[#FFFDF8] mb-0.5" />
                              )}
                              {done && (
                                <span className="absolute top-1 right-1 z-10 w-4 h-4 rounded-full bg-[#2E6F49] border border-[#FFFDF8] flex items-center justify-center shadow-xs">
                                  <Check className="w-2.5 h-2.5 text-[#FFFDF8] stroke-[3]" />
                                </span>
                              )}
                              <span className="relative z-10 text-[9px] font-display font-extrabold text-[#FFFDF8] truncate w-full text-center leading-none">
                                {house.name[lang].split(' ')[0]}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Multi-Room Switcher inside Active House */}
                      <div className="flex items-center justify-center gap-1.5">
                        {currentHouse.roomIds.map((rid) => {
                          const rDef = getRoomById(rid);
                          const active = rDef.id === currentRoom.id;
                          const rDone = isRoomComplete(rDef.id, progress.placedStyles);
                          const rCount = rDef.slotIds.filter(
                            (id) => progress.placedStyles[id] !== undefined
                          ).length;
                          return (
                            <button
                              key={rid}
                              type="button"
                              data-testid={`room-tab-${rid}`}
                              onClick={() => {
                                gameAudio.playUiToggle();
                                setActiveRoomId(rid);
                                setSelectedSlot(null);
                                setProgress((prev) => ({ ...prev, currentRoomId: rid }));
                              }}
                              className={`px-3 h-8 rounded-full border-[1.8px] text-[11px] font-display font-bold flex items-center gap-1 cursor-pointer transition-all tabular-nums whitespace-nowrap ${
                                active
                                  ? 'bg-[#3D7A55] border-[#244D34] text-[#FFFDF8] shadow-xs'
                                  : 'bg-[#FFFDF8]/92 border-[#CBBBA5] text-[#594638] hover:bg-[#FFFDF8]'
                              }`}
                            >
                              {rDone && <Check className="w-3 h-3" />}
                              <span>{rDef.shortName[lang]}</span>
                              <span className="opacity-80">
                                {rCount}/{rDef.slotIds.length}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex-1 min-h-0 flex items-center justify-center">
                      <RoomScene
                        lang={lang}
                        room={currentRoom}
                        discoveredIds={discoveredSet}
                        placedStyles={progress.placedStyles}
                        selectedSlotId={selectedSlot?.id ?? null}
                        recentlyPlacedId={recentlyPlacedId}
                        onSelectSlot={(slot) => {
                          gameAudio.playSelect();
                          setSelectedSlot(slot);
                        }}
                        onLockedSlotClick={handleLockedSlotClick}
                      />
                    </div>

                    <p className="text-center text-xs font-semibold text-[#75614F] shrink-0 pb-1">
                      {currentRoomFurnishedCount === currentRoomTotal
                        ? t.allStyledHint
                        : t.tapHotspots}
                    </p>
                  </div>
                </div>
              )}

              {toastMessage && (
                <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-2xl bg-[#3A2E25] border border-[#FFFDF8]/20 text-[#FFFDF8] text-xs font-extrabold shadow-xl whitespace-nowrap anim-modal-pop">
                  {toastMessage}
                </div>
              )}

              <StyleDrawer
                lang={lang}
                slot={selectedSlot}
                currentStyleIndex={
                  selectedSlot ? progress.placedStyles[selectedSlot.id] : undefined
                }
                onChooseStyle={handleChooseStyle}
                onClose={() => setSelectedSlot(null)}
              />
            </section>

            {/* Warm Cream & Oak 5-Tab Navigation Dock (Harita, Evim, Tactile 3D Oyna Medallion, Dükkan, Ayarlar) */}
            <nav
              aria-label="Game view switcher"
              className="relative z-20 shrink-0 px-2 pt-1.5 pb-1.5 bg-gradient-to-b from-[#FFFDF7] to-[#F2DFC4] border-t-[2.5px] border-[#8D5A36] shadow-[0_-4px_14px_rgba(62,38,18,0.14),inset_0_1.5px_0_rgba(255,255,255,0.9)]"
            >
              <div className="grid grid-cols-5 gap-1 items-end">
                {/* 1. Harita */}
                <button
                  type="button"
                  data-testid="tab-map"
                  onClick={() => {
                    gameAudio.playUiToggle();
                    setHammerActive(false);
                    setPaintbrushActive(false);
                    setActiveModal({ type: 'map' });
                  }}
                  className="h-11 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[#5E412A] hover:bg-[#EAD4B6]/60 cursor-pointer transition-colors"
                >
                  <MapIcon className="w-[19px] h-[19px] stroke-[2.2] text-[#BD6D28]" />
                  <span className="text-[10.5px] font-display font-extrabold leading-none">
                    {t.mapNav}
                  </span>
                </button>

                {/* 2. Evim */}
                <button
                  ref={homeBtnRef}
                  type="button"
                  data-testid="tab-home"
                  onClick={() => {
                    gameAudio.playUiToggle();
                    setSelectedSlot(null);
                    setHammerActive(false);
                    setPaintbrushActive(false);
                    setViewMode('home');
                  }}
                  className={`relative h-11 rounded-xl flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                    viewMode === 'home'
                      ? 'bg-[#DDF0E0] text-[#225433] border-[1.5px] border-[#4A8F5C] shadow-xs'
                      : 'text-[#5E412A] hover:bg-[#EAD4B6]/60'
                  }`}
                >
                  <Home className="w-[19px] h-[19px] stroke-[2.2] text-[#3B875B]" />
                  <span className="text-[10.5px] font-display font-extrabold leading-none">
                    {t.myHome}
                  </span>
                  {unplacedCount > 0 && (
                    <span
                      data-testid="unplaced-badge"
                      className="absolute -top-0.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-gradient-to-b from-[#E5735F] to-[#C84A35] border-[1.5px] border-[#FFFDF9] text-[#FFFDF9] text-[9.5px] font-black flex items-center justify-center shadow-[0_1.5px_0_#7D2719] tabular-nums"
                    >
                      {unplacedCount}
                    </span>
                  )}
                </button>

                {/* 3. Prominent Tactile 3D Center Play Medallion (Oyna) */}
                <button
                  type="button"
                  data-testid="tab-puzzle"
                  onClick={() => {
                    gameAudio.playUiToggle();
                    setSelectedSlot(null);
                    setViewMode('puzzle');
                  }}
                  className="relative flex flex-col items-center justify-end gap-0.5 cursor-pointer group"
                >
                  <span
                    className={`w-[54px] h-[54px] -mt-5 rounded-full flex items-center justify-center transition-all group-active:translate-y-[2px] ${
                      viewMode === 'puzzle'
                        ? 'bg-gradient-to-b from-[#6ED663] via-[#41AA46] to-[#267A30] border-[2.5px] border-[#F6CA5E] ring-[1.8px] ring-[#664112] shadow-[0_4px_0_#1E5924,0_6px_14px_rgba(32,74,34,0.34),inset_0_2px_0_rgba(255,255,255,0.55)]'
                        : 'bg-gradient-to-b from-[#FFFDF7] to-[#EBD3B1] border-[2.2px] border-[#8D5A36] shadow-[0_4px_0_#6B4122,0_6px_12px_rgba(62,38,18,0.2),inset_0_2px_0_rgba(255,255,255,0.9)]'
                    }`}
                  >
                    <Play
                      className={`w-[22px] h-[22px] ml-0.5 ${
                        viewMode === 'puzzle'
                          ? 'fill-[#FFFDF8] text-[#FFFDF8] drop-shadow-[0_1.5px_2px_rgba(18,66,24,0.55)]'
                          : 'fill-[#472913] text-[#472913]'
                      }`}
                    />
                  </span>
                  <span
                    className={`text-[10.5px] font-display font-black leading-none ${
                      viewMode === 'puzzle' ? 'text-[#24592C]' : 'text-[#5E412A]'
                    }`}
                  >
                    {t.puzzle}
                  </span>
                </button>

                {/* 4. Dükkan */}
                <button
                  type="button"
                  data-testid="tab-shop"
                  onClick={() => {
                    gameAudio.playUiToggle();
                    setHammerActive(false);
                    setPaintbrushActive(false);
                    setActiveModal({ type: 'shop', returnTo: 'none' });
                  }}
                  className="relative h-11 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[#5E412A] hover:bg-[#EAD4B6]/60 cursor-pointer transition-colors"
                >
                  <ShoppingBag className="w-[19px] h-[19px] stroke-[2.2] text-[#C94D3D]" />
                  <span className="text-[10.5px] font-display font-extrabold leading-none">
                    {t.shop}
                  </span>
                  {progress.blueprintTokens > 0 && (
                    <span className="absolute -top-0.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-gradient-to-b from-[#F5B932] to-[#D48216] border-[1.5px] border-[#FFFDF9] text-[#472705] text-[9.5px] font-black flex items-center justify-center shadow-[0_1.5px_0_#7D4A0A] tabular-nums">
                      {progress.blueprintTokens}
                    </span>
                  )}
                </button>

                {/* 5. Ayarlar */}
                <button
                  type="button"
                  data-testid="tab-settings"
                  onClick={() => {
                    gameAudio.playUiToggle();
                    setActiveModal({ type: 'settings', returnTo: 'none' });
                  }}
                  className="h-11 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[#5E412A] hover:bg-[#EAD4B6]/60 cursor-pointer transition-colors"
                >
                  <Settings className="w-[19px] h-[19px] stroke-[2.2] text-[#6B4E37]" />
                  <span className="text-[10.5px] font-display font-extrabold leading-none">
                    {t.settings}
                  </span>
                </button>
              </div>
            </nav>

            {/* Flying Blueprint Discovery Overlay */}
            <div className="pointer-events-none fixed inset-0 z-[70] overflow-hidden">
              {flyingTokens.map((tok) => {
                const furn = getFurnitureById(tok.furnitureId);
                if (!furn) return null;
                return (
                  <div
                    key={tok.id}
                    style={{
                      left: tok.startX - 24,
                      top: tok.startY - 24,
                      ['--fx' as string]: `${tok.dx}px`,
                      ['--fy' as string]: `${tok.dy}px`,
                    }}
                    className="fixed w-12 h-12 rounded-2xl bg-[#FFFDF8] border-[2px] border-[#D49F4F] shadow-2xl p-1 flex items-center justify-center anim-fly-blueprint"
                  >
                    {tok.isReplayToken ? (
                      <Star className="w-7 h-7 fill-[#E5AA3C] text-[#7F5414]" />
                    ) : (
                      <FurnitureArt kind={furn.kind} style={furn.styles[0]} />
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Strict Single-Active Modal State Machine */}
        {activeModal.type === 'map' && (
          <LevelMapModal
            lang={lang}
            gameMode={gameMode}
            highestLevelUnlocked={Math.max(0, activeModeProgress.maxUnlockedLevel - 1)}
            currentLevelIndex={Math.max(0, activeModeProgress.currentLevel - 1)}
            completedLevelIds={activeModeProgress.completedLevels}
            levelStars={activeModeProgress.stars}
            levelBestScores={activeModeProgress.bestScores}
            placedStyles={progress.placedStyles}
            blueprintTokens={progress.blueprintTokens}
            onChangeGameMode={handleChangeGameMode}
            onSelectLevel={(idx) => openLevelBrief(idx, 'map')}
            onGoMenu={() => {
              setActiveModal({ type: 'none' });
              setScreen('title');
            }}
            onOpenHome={() => {
              setActiveModal({ type: 'none' });
              setScreen('playing');
              setViewMode('home');
            }}
            onOpenShop={() => setActiveModal({ type: 'shop', returnTo: 'map' })}
            onOpenSettings={() => setActiveModal({ type: 'settings', returnTo: 'map' })}
            onClose={() => setActiveModal({ type: 'none' })}
          />
        )}

        {activeModal.type === 'brief' && briefLevelDef && (
          <PreLevelBriefModal
            lang={lang}
            gameMode={gameMode}
            level={briefLevelDef}
            bestScore={activeModeProgress.bestScores[briefLevelDef.id] ?? 0}
            earnedStars={activeModeProgress.stars[briefLevelDef.id] ?? 0}
            isReplay={activeModeProgress.completedLevels.includes(briefLevelDef.id)}
            boosters={progress.boosters}
            onChangeGameMode={handleChangeGameMode}
            onStart={() => launchLevel(activeModal.levelIndex)}
            onClose={() =>
              setActiveModal(activeModal.returnTo === 'map' ? { type: 'map' } : { type: 'none' })
            }
          />
        )}

        {activeModal.type === 'shop' && (
          <ShopModal
            lang={lang}
            tokens={progress.blueprintTokens}
            boosters={progress.boosters}
            onBuyBooster={handleBuyBooster}
            onClose={() =>
              setActiveModal(activeModal.returnTo === 'map' ? { type: 'map' } : { type: 'none' })
            }
          />
        )}

        {activeModal.type === 'win' && (
          <LevelWinModal
            key={`win-${currentLevel.id}`}
            lang={lang}
            gameMode={gameMode}
            level={currentLevel}
            score={levelScore}
            starsEarned={Math.max(1, calculateStars(levelScore, currentLevel.starThresholds))}
            bestScore={activeModeProgress.bestScores[currentLevel.id] ?? levelScore}
            movesLeft={movesLeft}
            timeLeft={secondsLeft}
            tokensGained={tokensThisLevel}
            discoveredFurnitureIds={discoveredThisLevel}
            hasMoreLevels={activeLevelIdx < LEVELS.length - 1}
            onDecorate={() => {
              const targetHouse = getHouseById(currentLevel.houseId);
              if (isHouseUnlocked(targetHouse.index, progress.placedStyles)) {
                setActiveHouseIdx(targetHouse.index);
                setActiveRoomId(currentLevel.roomId);
                setProgress((prev) => ({
                  ...prev,
                  currentHouseIndex: targetHouse.index,
                  currentRoomId: currentLevel.roomId,
                }));
              }
              setOutcome('playing');
              setActiveModal({ type: 'none' });
              setViewMode('home');
            }}
            onReplay={() => launchLevel(activeLevelIdx)}
            onOpenMap={() => {
              setOutcome('playing');
              setActiveModal({ type: 'map' });
            }}
            onNextLevel={() => {
              openLevelBrief(activeLevelIdx + 1, 'none');
            }}
          />
        )}

        {activeModal.type === 'lost' && (
          <OutOfMovesModal
            lang={lang}
            gameMode={gameMode}
            level={currentLevel}
            foundCount={foundInLevelCount}
            totalCount={totalInLevelCount}
            score={levelScore}
            extraMovesCount={progress.boosters.extraMoves}
            onUseExtraMoves={handleUseExtraMovesOrTime}
            onRetry={() => launchLevel(activeLevelIdx)}
            onOpenMap={() => {
              setOutcome('playing');
              setActiveModal({ type: 'map' });
            }}
          />
        )}

        {activeModal.type === 'houseComplete' && (
          <HouseCompleteModal
            lang={lang}
            house={getHouseById(activeModal.houseId)}
            isFinalHouse={activeModal.houseId === HOUSES[HOUSES.length - 1].id}
            onNextHouse={() => {
              if (activeModal.houseId === HOUSES[HOUSES.length - 1].id) {
                setActiveModal({ type: 'none' });
              } else {
                handleNextHouse();
              }
            }}
            onStayInHouse={() => setActiveModal({ type: 'none' })}
          />
        )}

        {activeModal.type === 'settings' && (
          <SettingsModal
            lang={lang}
            muted={progress.muted}
            highScore={progress.highScore}
            levelNumber={screen === 'title' ? activeModeProgress.currentLevel : currentLevel.id}
            blueprintTokens={progress.blueprintTokens}
            onToggleLanguage={toggleLanguage}
            onToggleMute={() => setProgress((prev) => ({ ...prev, muted: !prev.muted }))}
            onGoMenu={() => {
              setActiveModal({ type: 'none' });
              setScreen('title');
            }}
            onResetProgress={handleResetProgress}
            onClose={() =>
              setActiveModal(activeModal.returnTo === 'map' ? { type: 'map' } : { type: 'none' })
            }
          />
        )}
      </main>
    </div>
  );
}
