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
  BOARD_BACKDROP_IMAGE,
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
import { ElementMiniIcon } from './components/GemTile';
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
                <div className="relative w-full h-full flex flex-col items-center justify-between pt-3 pb-2 px-2.5 overflow-hidden">
                  {/* Warm Sunlit Garden-Window Living Room Backdrop */}
                  <img
                    src={BOARD_BACKDROP_IMAGE}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(255,248,236,0.28) 0%, rgba(255,246,232,0.12) 45%, rgba(44,30,18,0.22) 100%)',
                    }}
                  />

                  {/* Top Peach-Salmon Beveled HUD Card + Overlapping 4 Circular Blue Boosters */}
                  <div className="relative z-10 w-full max-w-[404px] shrink-0 pt-2">
                    {/* Coral Level Banner Pill overlapping top border */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20 px-4 h-[26px] rounded-full bg-gradient-to-b from-[#FF8C73] to-[#D94D38] border-[2px] border-[#8A291B] shadow-[0_3px_0_rgba(104,28,16,0.42)] flex items-center gap-1.5 whitespace-nowrap">
                      <span className="font-display text-xs font-extrabold text-white tracking-wide drop-shadow-[0_1px_1px_rgba(80,18,8,0.6)]">
                        {formatStr(t.levelLabel, { lvl: currentLevel.id })}
                      </span>
                      {isTimeMode && (
                        <span className="px-1.5 py-0.2 rounded-full bg-[#245EB8] text-[9px] font-extrabold text-white inline-flex items-center gap-0.5">
                          <Clock className="w-2.5 h-2.5" />
                          {t.timeAttackMode}
                        </span>
                      )}
                    </div>

                    {/* Peach-Salmon HUD Card */}
                    <div className="relative rounded-[24px] bg-gradient-to-b from-[#FFD2C1] via-[#FBB7A3] to-[#F39F88] border-[2.5px] border-[#C46B55] shadow-[0_5px_0_rgba(145,68,50,0.34),inset_0_2px_0_rgba(255,255,255,0.68)] px-2.5 pt-3.5 pb-6 flex items-center gap-2">
                      {/* Left: Curved 1-2-3 Star Tube */}
                      <VerticalStarMeter
                        score={levelScore}
                        thresholds={currentLevel.starThresholds}
                        onStarEarned={(idx) => gameAudio.playStarEarned(idx)}
                      />

                      {/* Center: Warm Cream Elemental Target & Score Panel */}
                      <div className="flex-1 min-w-0 rounded-[18px] bg-gradient-to-b from-[#FFF9EE] to-[#F8E7CE] border-[2px] border-[#C99B7B] shadow-[inset_0_2px_4px_rgba(130,86,52,0.12)] px-2 py-1.5 flex items-center gap-2">
                        {/* Crate / Furniture Mini Emblem */}
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#E5A456] to-[#B06C28] border-[2px] border-[#784314] shadow-[0_2px_0_#63350D] p-1 flex items-center justify-center shrink-0">
                          {primaryGoalFurn ? (
                            <FurnitureArt
                              kind={primaryGoalFurn.kind}
                              style={primaryGoalFurn.styles[0]}
                            />
                          ) : (
                            <Star className="w-5 h-5 fill-[#FFE58F] text-[#7A4B0C]" />
                          )}
                        </div>

                        {/* Elemental Fusion Formula, Target Score & Live Progress */}
                        <div className="min-w-0 flex-1">
                          <div className="text-[10px] font-display font-black text-[#6E3614] leading-tight truncate">
                            {t.elementalGoal}
                          </div>

                          {/* Visual 4-Element Nexus Formula Bar */}
                          <div
                            data-testid="fusion-nexus-bar"
                            aria-label={`${t.fireName} + ${t.waterName} + ${t.earthName} + ${t.airName} = ${t.nexusName}`}
                            className="flex items-center gap-0.5 mt-0.5"
                          >
                            {(['fire', 'water', 'earth', 'air'] as const).map((el, idx) => {
                              const lit = chargedElements.includes(el);
                              const elLabel =
                                el === 'fire'
                                  ? t.fireName
                                  : el === 'water'
                                    ? t.waterName
                                    : el === 'earth'
                                      ? t.earthName
                                      : t.airName;
                              return (
                                <div key={el} className="flex items-center gap-0.5">
                                  {idx > 0 && (
                                    <span className="text-[9px] font-black text-[#9A6E4E] leading-none">
                                      +
                                    </span>
                                  )}
                                  <span
                                    title={elLabel}
                                    data-element-lit={lit ? 'true' : 'false'}
                                    className={`w-[18px] h-[18px] rounded-full flex items-center justify-center border transition-all ${
                                      lit
                                        ? 'bg-[#FFE7B3] border-[#D9821E] scale-110 shadow-[0_0_6px_rgba(240,170,40,0.75)]'
                                        : 'bg-[#F0E0C8]/75 border-[#CEB497] opacity-60'
                                    }`}
                                  >
                                    <ElementMiniIcon element={el} className="w-3.5 h-3.5" />
                                  </span>
                                </div>
                              );
                            })}
                            <span className="text-[9px] font-black text-[#9A6E4E] leading-none mx-0.5">
                              =
                            </span>
                            <span
                              title={t.nexusName}
                              className={`w-[19px] h-[19px] rounded-full flex items-center justify-center border transition-all ${
                                chargedElements.length >= 3
                                  ? 'bg-[#FFF3BF] border-[#C97C16] shadow-[0_0_8px_rgba(255,204,70,0.85)]'
                                  : 'bg-[#EFE0CB] border-[#C7A987]'
                              }`}
                            >
                              <ElementMiniIcon element="ether" className="w-3.5 h-3.5" />
                            </span>
                          </div>

                          <div className="flex items-center gap-1 mt-1 leading-none flex-wrap">
                            <span
                              data-testid="puzzle-score"
                              className="font-display text-[11px] font-extrabold text-[#2F7A4A] tabular-nums"
                            >
                              {levelScore.toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-US')}
                            </span>
                            <span className="text-[#B89D82] text-[10px]">/</span>
                            <span
                              data-testid="target-score-label"
                              className={`font-display text-[11px] font-black tabular-nums ${
                                currentStars >= 1 ? 'text-[#2F7A4A]' : 'text-[#4B2B11]'
                              }`}
                            >
                              {currentLevel.starThresholds[0].toLocaleString(
                                lang === 'tr' ? 'tr-TR' : 'en-US'
                              )}{' '}
                              {t.scoreUnit}
                            </span>
                            <span className="text-[#C7B099]">·</span>
                            <span
                              data-testid="crates-progress"
                              className="text-[10px] font-extrabold text-[#8E5718] tabular-nums whitespace-nowrap"
                            >
                              {t.crates}: {foundInLevelCount}/{totalInLevelCount}
                            </span>
                          </div>

                          {(streak >= 2 || canClaimWin) && (
                            <div className="flex items-center gap-1 mt-1 flex-wrap">
                              {streak >= 2 && (
                                <span
                                  data-testid="streak-badge"
                                  className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#F9E3C2] border border-[#D49A48] text-[9px] font-display font-extrabold text-[#8A5414] tabular-nums"
                                >
                                  <Flame className="w-2.5 h-2.5 fill-[#D9822B] text-[#8A5414]" />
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
                                  className="px-2 py-0.5 rounded-md bg-[#3D7A55] hover:bg-[#316345] border border-[#224730] text-white font-display font-extrabold text-[9px] inline-flex items-center gap-0.5 shadow-xs cursor-pointer animate-pulse"
                                >
                                  <Trophy className="w-2.5 h-2.5" />
                                  {t.claimWinBtn}
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Right: Circular Moves or Timer Medallion */}
                      <div
                        className={`relative w-[68px] h-[68px] rounded-full border-[3.5px] flex flex-col items-center justify-center shrink-0 transition-transform ${
                          isTimeMode
                            ? counterUrgent
                              ? 'bg-gradient-to-b from-[#FF8B78] to-[#D6422F] border-[#FFFDF8] ring-2 ring-[#8A1F12] shadow-[0_4px_0_#7A1B10]'
                              : 'bg-gradient-to-b from-[#72B7FF] to-[#2F75DF] border-[#FFFDF8] ring-2 ring-[#1D4E9E] shadow-[0_4px_0_#1D4E9E]'
                            : counterUrgent
                              ? 'bg-gradient-to-b from-[#FFE6E0] to-[#F6B7AB] border-[#D6422F] shadow-[0_4px_0_#9E2C1E]'
                              : 'bg-gradient-to-b from-[#FFFDF8] to-[#FCEBDB] border-[#E87C64] shadow-[0_4px_0_#B55640]'
                        } ${bonusFlash ? 'scale-110' : ''}`}
                      >
                        <span
                          data-testid="moves-count"
                          className={`font-display text-[26px] font-black leading-none tabular-nums ${
                            isTimeMode
                              ? 'text-white drop-shadow-[0_1px_2px_rgba(12,34,76,0.45)]'
                              : counterUrgent
                                ? 'text-[#B82818]'
                                : 'text-[#5C2E20]'
                          } ${counterUrgent ? 'anim-urgent' : ''}`}
                        >
                          {isTimeMode ? secondsLeft : movesLeft}
                        </span>
                        <span
                          className={`text-[9px] font-display font-extrabold leading-none mt-0.5 ${
                            isTimeMode
                              ? 'text-[#EBF5FF]'
                              : counterUrgent
                                ? 'text-[#8F2115]'
                                : 'text-[#7A4A3B]'
                          }`}
                        >
                          {isTimeMode ? t.secondsShort : t.moves}
                        </span>
                        {timeBonusBanner !== null && isTimeMode && (
                          <span className="absolute -bottom-2 px-1.5 py-0.5 rounded-full bg-[#369C57] border border-white text-white text-[9px] font-display font-black shadow-md anim-modal-pop">
                            +{timeBonusBanner}
                            {t.secondsShort}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* 4 Glossy Circular Blue Booster Buttons Overlapping Peach HUD Bottom Rim */}
                    <div className="relative z-20 -mt-5 flex items-center justify-center gap-3.5 px-4">
                      {/* 1. Shuffle */}
                      <button
                        type="button"
                        data-testid="booster-shuffle"
                        aria-label={t.shuffle}
                        title={t.shuffle}
                        onClick={handleUseShuffle}
                        className={`relative w-[48px] h-[48px] rounded-full border-[2.5px] flex items-center justify-center cursor-pointer transition-transform active:translate-y-[2px] ${
                          progress.boosters.shuffle > 0
                            ? 'bg-gradient-to-b from-[#77C0FF] via-[#408AE8] to-[#235EB5] border-[#FFFDF8] ring-2 ring-[#244E8C] text-white shadow-[0_4px_0_#1D4178]'
                            : 'bg-gradient-to-b from-[#C7D3DF] to-[#98A9BA] border-[#F0F4F8] ring-2 ring-[#768594] text-white/85 opacity-85'
                        }`}
                      >
                        <Shuffle className="w-5 h-5 stroke-[2.5]" />
                        <span className="absolute -bottom-1 -right-1 min-w-[20px] h-[20px] px-1 rounded-full bg-[#E53E30] border-[1.8px] border-[#FFFDF8] text-white font-display text-[10px] font-black flex items-center justify-center shadow-xs tabular-nums">
                          {progress.boosters.shuffle}
                        </span>
                      </button>

                      {/* 2. Hammer */}
                      <button
                        type="button"
                        data-testid="booster-hammer"
                        aria-label={t.hammer}
                        title={t.hammer}
                        onClick={handleToggleHammer}
                        className={`relative w-[48px] h-[48px] rounded-full border-[2.5px] flex items-center justify-center cursor-pointer transition-transform active:translate-y-[2px] ${
                          hammerActive
                            ? 'bg-gradient-to-b from-[#FFE270] to-[#D98418] border-[#FFFDF8] ring-4 ring-[#F6C84C] text-[#472706] shadow-[0_4px_0_#8C4B06] scale-105'
                            : progress.boosters.hammer > 0
                              ? 'bg-gradient-to-b from-[#77C0FF] via-[#408AE8] to-[#235EB5] border-[#FFFDF8] ring-2 ring-[#244E8C] text-white shadow-[0_4px_0_#1D4178]'
                              : 'bg-gradient-to-b from-[#C7D3DF] to-[#98A9BA] border-[#F0F4F8] ring-2 ring-[#768594] text-white/85 opacity-85'
                        }`}
                      >
                        <Hammer className="w-5 h-5 stroke-[2.5]" />
                        <span className="absolute -bottom-1 -right-1 min-w-[20px] h-[20px] px-1 rounded-full bg-[#E53E30] border-[1.8px] border-[#FFFDF8] text-white font-display text-[10px] font-black flex items-center justify-center shadow-xs tabular-nums">
                          {progress.boosters.hammer}
                        </span>
                      </button>

                      {/* 3. Paintbrush */}
                      <button
                        type="button"
                        data-testid="booster-paintbrush"
                        aria-label={t.paintbrush}
                        title={t.paintbrush}
                        onClick={handleTogglePaintbrush}
                        className={`relative w-[48px] h-[48px] rounded-full border-[2.5px] flex items-center justify-center cursor-pointer transition-transform active:translate-y-[2px] ${
                          paintbrushActive
                            ? 'bg-gradient-to-b from-[#DC9EFF] to-[#8C37C9] border-[#FFFDF8] ring-4 ring-[#D99EFF] text-white shadow-[0_4px_0_#591D87] scale-105'
                            : progress.boosters.paintbrush > 0
                              ? 'bg-gradient-to-b from-[#77C0FF] via-[#408AE8] to-[#235EB5] border-[#FFFDF8] ring-2 ring-[#244E8C] text-white shadow-[0_4px_0_#1D4178]'
                              : 'bg-gradient-to-b from-[#C7D3DF] to-[#98A9BA] border-[#F0F4F8] ring-2 ring-[#768594] text-white/85 opacity-85'
                        }`}
                      >
                        <Paintbrush className="w-5 h-5 stroke-[2.5]" />
                        <span className="absolute -bottom-1 -right-1 min-w-[20px] h-[20px] px-1 rounded-full bg-[#E53E30] border-[1.8px] border-[#FFFDF8] text-white font-display text-[10px] font-black flex items-center justify-center shadow-xs tabular-nums">
                          {progress.boosters.paintbrush}
                        </span>
                      </button>

                      {/* 4. +5 Moves / +10s */}
                      <button
                        type="button"
                        data-testid="booster-extra-moves"
                        aria-label={isTimeMode ? t.extraTime : t.extraMoves}
                        title={isTimeMode ? t.extraTime : t.extraMoves}
                        onClick={handleUseExtraMovesOrTime}
                        className={`relative w-[48px] h-[48px] rounded-full border-[2.5px] flex items-center justify-center cursor-pointer transition-transform active:translate-y-[2px] ${
                          progress.boosters.extraMoves > 0
                            ? 'bg-gradient-to-b from-[#77C0FF] via-[#408AE8] to-[#235EB5] border-[#FFFDF8] ring-2 ring-[#244E8C] text-white shadow-[0_4px_0_#1D4178]'
                            : 'bg-gradient-to-b from-[#C7D3DF] to-[#98A9BA] border-[#F0F4F8] ring-2 ring-[#768594] text-white/85 opacity-85'
                        }`}
                      >
                        <span className="font-display text-xs font-black tracking-tight flex items-center">
                          <Plus className="w-3.5 h-3.5 stroke-[3]" />
                          {isTimeMode ? '10s' : '5'}
                        </span>
                        <span className="absolute -bottom-1 -right-1 min-w-[20px] h-[20px] px-1 rounded-full bg-[#E53E30] border-[1.8px] border-[#FFFDF8] text-white font-display text-[10px] font-black flex items-center justify-center shadow-xs tabular-nums">
                          {progress.boosters.extraMoves}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Dark Espresso-Walnut Framed Match-3 Board */}
                  <div className="relative z-10 w-full max-w-[404px] flex-1 min-h-0 flex flex-col items-center justify-center my-1">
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

                  {/* Compact Subtle Bottom Prompt */}
                  <div className="relative z-10 px-3 py-0.5 rounded-full bg-[#FFFDF8]/88 border border-[#C9B7A0] text-[10px] font-bold text-[#5A4636] shadow-xs shrink-0 text-center max-w-[96%]">
                    {isTimeMode ? t.boardHintTime : t.boardHint}
                  </div>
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

            {/* Bottom 5-Tab Navigation Dock (Harita, Evim, Center Oyna, Dükkan, Ayarlar) */}
            <nav
              aria-label="Game view switcher"
              className="relative z-20 shrink-0 px-2 py-1.5 bg-gradient-to-b from-[#FFFDF8] to-[#F4E4D1] border-t-[2.5px] border-[#C99B7B] shadow-[0_-3px_10px_rgba(72,44,24,0.12)]"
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
                  className="h-11 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[#784A24] hover:bg-[#F5E6D4] cursor-pointer"
                >
                  <MapIcon className="w-[18px] h-[18px] text-[#B8682C]" />
                  <span className="text-[10px] font-display font-extrabold leading-none">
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
                      ? 'bg-[#E3F2E7] text-[#245937] border border-[#72B386]'
                      : 'text-[#5A4636] hover:bg-[#F5E6D4]'
                  }`}
                >
                  <Home className="w-[18px] h-[18px] text-[#3D7A55]" />
                  <span className="text-[10px] font-display font-extrabold leading-none">
                    {t.myHome}
                  </span>
                  {unplacedCount > 0 && (
                    <span
                      data-testid="unplaced-badge"
                      className="absolute -top-1 right-1.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#E5AA3C] border-[1.5px] border-[#6E471E] text-[#3B2608] text-[9px] font-extrabold flex items-center justify-center shadow-xs tabular-nums"
                    >
                      {unplacedCount}
                    </span>
                  )}
                </button>

                {/* 3. Oversized Center Oyna */}
                <button
                  type="button"
                  data-testid="tab-puzzle"
                  onClick={() => {
                    gameAudio.playUiToggle();
                    setSelectedSlot(null);
                    setViewMode('puzzle');
                  }}
                  className="relative -mt-3.5 h-[56px] rounded-[20px] bg-gradient-to-b from-[#FFE6D2] via-[#F9C69D] to-[#E69364] border-[2.5px] border-[#8A4423] shadow-[0_4px_0_#6B3318] flex flex-col items-center justify-center gap-0.5 cursor-pointer active:translate-y-[2px]"
                >
                  <span className="w-7 h-7 rounded-full bg-gradient-to-b from-[#77DAED] to-[#3495B6] border-[2px] border-[#FFFDF8] flex items-center justify-center shadow-xs">
                    <Play className="w-3.5 h-3.5 fill-white text-white ml-0.5" />
                  </span>
                  <span className="text-[10px] font-display font-black text-[#4B230E] leading-none">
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
                  className="relative h-11 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[#784A24] hover:bg-[#F5E6D4] cursor-pointer"
                >
                  <ShoppingBag className="w-[18px] h-[18px] text-[#C4593C]" />
                  <span className="text-[10px] font-display font-extrabold leading-none">
                    {t.shop}
                  </span>
                  {progress.blueprintTokens > 0 && (
                    <span className="absolute -top-1 right-1.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#3C7EE3] border-[1.5px] border-[#FFFDF8] text-white text-[9px] font-extrabold flex items-center justify-center shadow-xs tabular-nums">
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
                  className="h-11 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[#5A4636] hover:bg-[#F5E6D4] cursor-pointer"
                >
                  <Settings className="w-[18px] h-[18px] text-[#6B5A4D]" />
                  <span className="text-[10px] font-display font-extrabold leading-none">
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
