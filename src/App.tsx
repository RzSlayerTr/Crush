import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Clock,
  Flame,
  Hammer,
  Home,
  Infinity as InfinityIcon,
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
import { BOOSTER_CONFIG, isBoosterUnlocked } from './game/economy';
import {
  calculateStars,
  calculateStreakMultiplier,
  canClaimEarlyWin,
  checkEndlessOutcome,
  checkLevelOutcome,
  checkTimeAttackOutcome,
  createEndlessBoardDef,
  createInitialCrates,
  createInitialGrid,
  createInitialStones,
  getEndlessTier,
  getTimeAttackDuration,
} from './game/matchEngine';
import { MOTION_DURATIONS } from './game/motion';
import {
  clearProgress,
  getModeProgress,
  loadProgress,
  recordEndlessRunStart,
  recordModeLevelLaunch,
  recordModeLevelWin,
  saveProgress,
  updateEndlessRecord,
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
import { BottomNavBar } from './components/BottomNavBar';
import { FurnitureArt } from './components/FurnitureArt';
import { LevelMapModal } from './components/LevelMapModal';
import {
  EndlessSummaryModal,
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
  | { type: 'endlessSummary' }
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

  const endlessBoardDef = useMemo(() => createEndlessBoardDef(), []);
  const currentLevel = getLevelByIndex(activeLevelIdx);
  const activeBoardDef = gameMode === 'endless' ? endlessBoardDef : currentLevel;
  const currentHouse = HOUSES[Math.max(0, Math.min(activeHouseIdx, HOUSES.length - 1))];
  const currentRoom = currentHouse.roomIds.includes(activeRoomId)
    ? getRoomById(activeRoomId)
    : getRoomById(currentHouse.roomIds[0]);

  const [levelSessionId, setLevelSessionId] = useState<number>(1);
  const [boardBusy, setBoardBusy] = useState<boolean>(false);
  const [grid, setGrid] = useState<(Tile | null)[][]>(() => createInitialGrid(activeBoardDef));
  const [crates, setCrates] = useState<CrateState[]>(() =>
    initialProgress.preferredMode === 'endless'
      ? []
      : createInitialCrates(
          currentLevel,
          new Set(initialProgress.discoveredFurnitureIds),
          initialProgress.preferredMode === 'time_attack'
        )
  );
  const [stones, setStones] = useState<StoneState[]>(() =>
    initialProgress.preferredMode === 'endless' ? [] : createInitialStones(currentLevel)
  );
  const [movesLeft, setMovesLeft] = useState<number>(currentLevel.moves);
  const [secondsLeft, setSecondsLeft] = useState<number>(() => getTimeAttackDuration(currentLevel));
  const [levelScore, setLevelScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [endlessRunBestCombo, setEndlessRunBestCombo] = useState<number>(0);
  const [endlessIsNewRecord, setEndlessIsNewRecord] = useState<boolean>(false);
  const [chargedElements, setChargedElements] = useState<ElementType[]>([]);
  const [tokensThisLevel, setTokensThisLevel] = useState<number>(0);
  const [discoveredThisLevel, setDiscoveredThisLevel] = useState<string[]>([]);
  const [outcome, setOutcome] = useState<GameOutcome>('playing');

  const outcomeRef = useRef<GameOutcome>('playing');
  const levelScoreRef = useRef(0);
  const secondsLeftRef = useRef(secondsLeft);
  const progressRef = useRef<PersistedProgress>(progress);
  const gameModeRef = useRef<GameMode>(gameMode);
  const endlessRunStartBestRef = useRef<number>(initialProgress.endlessBestScore);
  const endlessRecordCueShownRef = useRef<boolean>(false);
  const endlessRunBestComboRef = useRef<number>(0);
  const pendingTimersRef = useRef<Set<number>>(new Set());
  useEffect(() => {
    secondsLeftRef.current = secondsLeft;
  }, [secondsLeft]);
  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);
  useEffect(() => {
    gameModeRef.current = gameMode;
  }, [gameMode]);

  const scheduleAppTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      pendingTimersRef.current.delete(id);
      fn();
    }, ms);
    pendingTimersRef.current.add(id);
    return id;
  }, []);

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
    gameAudio.setMusicEnabled(progress.musicEnabled);
  }, [progress.musicEnabled]);

  // Unlock WebAudio & cozy ambient loop on first gesture; pause cleanly when tab is hidden
  useEffect(() => {
    const onFirstGesture = () => {
      gameAudio.unlock();
    };
    const onVisibilityChange = () => {
      gameAudio.handleVisibilityChange(document.hidden);
    };
    window.addEventListener('pointerdown', onFirstGesture, { once: true, passive: true });
    window.addEventListener('keydown', onFirstGesture, { once: true });
    document.addEventListener('visibilitychange', onVisibilityChange);

    const timers = pendingTimersRef.current;
    return () => {
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      if (timeBannerTimerRef.current !== null) window.clearTimeout(timeBannerTimerRef.current);
      for (const id of timers) window.clearTimeout(id);
      timers.clear();
      gameAudio.stopMusic();
    };
  }, []);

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
      activeModal.type === 'houseComplete' ||
      activeModal.type === 'endlessSummary'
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
    }, MOTION_DURATIONS.toastMs);
  }, []);

  const toggleLanguage = useCallback(() => {
    gameAudio.playUiToggle();
    setProgress((prev) => ({
      ...prev,
      language: prev.language === 'tr' ? 'en' : 'tr',
    }));
  }, []);

  const handleChangeGameMode = useCallback((mode: GameMode) => {
    gameAudio.playUiToggle();
    gameModeRef.current = mode;
    setProgress((prev) => ({
      ...prev,
      preferredMode: mode,
    }));
    if (mode === 'endless') return;
    const targetModeProg = getModeProgress(progressRef.current, mode);
    setActiveLevelIdx(Math.max(0, targetModeProg.currentLevel - 1));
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
  }, []);

  const launchEndlessRun = useCallback(() => {
    const startBest = progressRef.current.endlessBestScore;
    endlessRunStartBestRef.current = startBest;
    endlessRecordCueShownRef.current = false;
    endlessRunBestComboRef.current = 0;
    setEndlessRunBestCombo(0);
    setEndlessIsNewRecord(false);
    setLevelSessionId((s) => s + 1);
    setBoardBusy(false);
    setGrid(createInitialGrid(endlessBoardDef));
    setCrates([]);
    setStones([]);
    setMovesLeft(0);
    setSecondsLeft(0);
    secondsLeftRef.current = 0;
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
    gameModeRef.current = 'endless';
    setProgress((prev) => recordEndlessRunStart({ ...prev, preferredMode: 'endless' }));
  }, [endlessBoardDef]);

  const launchLevel = useCallback(
    (idx: number, modeOverride?: GameMode) => {
      const mode = modeOverride ?? gameModeRef.current;
      if (mode === 'endless') {
        launchEndlessRun();
        return;
      }
      const safeIdx = Math.max(0, Math.min(idx, LEVELS.length - 1));
      const lvl = getLevelByIndex(safeIdx);
      const timeDur = getTimeAttackDuration(lvl);
      setLevelSessionId((s) => s + 1);
      setBoardBusy(false);
      setActiveLevelIdx(safeIdx);
      setGrid(createInitialGrid(lvl));
      setCrates(
        createInitialCrates(
          lvl,
          new Set(progressRef.current.discoveredFurnitureIds),
          mode === 'time_attack'
        )
      );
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
      setProgress((prev) => recordModeLevelLaunch(prev, mode, safeIdx + 1));
    },
    [launchEndlessRun]
  );

  const openLevelBrief = useCallback((idx: number, returnTo: 'map' | 'none' = 'none') => {
    gameAudio.playUiToggle();
    if (gameModeRef.current === 'endless') {
      gameModeRef.current = 'normal';
      setProgress((prev) => ({ ...prev, preferredMode: 'normal' }));
    }
    const safeIdx = Math.max(0, Math.min(idx, LEVELS.length - 1));
    setActiveModal({ type: 'brief', levelIndex: safeIdx, returnTo });
  }, []);

  const handleStartFromMenu = useCallback(() => {
    gameAudio.playUiToggle();
    (document.activeElement as HTMLElement | null)?.blur?.();
    if (gameModeRef.current === 'endless') {
      launchEndlessRun();
      return;
    }
    const targetIdx = Math.max(0, activeModeProgress.currentLevel - 1);
    launchLevel(targetIdx);
  }, [activeModeProgress.currentLevel, launchEndlessRun, launchLevel]);

  const finalizeWin = useCallback(
    (
      finalCrates: CrateState[],
      finalMoves: number,
      scoreAtFinish: number,
      finalTimeLeft = secondsLeftRef.current
    ) => {
      if (outcomeRef.current !== 'playing') return;
      const activeMode = gameModeRef.current;
      if (activeMode === 'endless') return;
      outcomeRef.current = 'won';
      const bonusPoints =
        activeMode === 'time_attack'
          ? Math.max(0, finalTimeLeft) * 60
          : Math.max(0, finalMoves) * 120;
      const finalLevelScore = scoreAtFinish + bonusPoints;
      const earnedStars = Math.max(1, calculateStars(finalLevelScore, currentLevel.starThresholds));
      levelScoreRef.current = finalLevelScore;
      setLevelScore(finalLevelScore);
      setOutcome('won');
      setActiveModal({ type: 'win' });
      // Strictly isolate furniture unlocking to Normal mode only
      const newIds =
        activeMode === 'normal'
          ? finalCrates.filter((c) => !c.isReplayToken).map((c) => c.furnitureId)
          : [];
      if (newIds.length > 0) {
        setDiscoveredThisLevel((prev) => Array.from(new Set([...prev, ...newIds])));
      }
      gameAudio.playLevelWin();

      setProgress((prev) =>
        recordModeLevelWin(prev, activeMode, {
          levelId: currentLevel.id,
          finalLevelScore,
          bonusPoints,
          earnedStars,
          discoveredFurnitureIds: newIds,
        })
      );
    },
    [currentLevel]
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

  // Safety net: in Normal mode, resolve win/loss if moves hit 0 while the board is idle
  useEffect(() => {
    if (
      screen !== 'playing' ||
      viewMode !== 'puzzle' ||
      gameMode !== 'normal' ||
      activeModal.type !== 'none' ||
      outcome !== 'playing' ||
      boardBusy ||
      movesLeft > 0
    ) {
      return;
    }
    const nextOutcome = checkLevelOutcome(
      0,
      crates,
      currentLevel.starThresholds,
      levelScoreRef.current
    );
    if (nextOutcome === 'won') {
      finalizeWin(crates, 0, levelScoreRef.current, 0);
    } else if (nextOutcome === 'lost') {
      outcomeRef.current = 'lost';
      setOutcome('lost');
      setActiveModal({ type: 'lost' });
      gameAudio.playOutOfMoves();
    }
  }, [
    movesLeft,
    boardBusy,
    screen,
    viewMode,
    gameMode,
    activeModal.type,
    outcome,
    crates,
    currentLevel.starThresholds,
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
    gameMode !== 'endless' &&
    outcome === 'playing' &&
    canClaimEarlyWin(levelScore, currentLevel.starThresholds) &&
    (gameMode === 'time_attack' ? secondsLeft > 0 : movesLeft > 0);

  const handleFurnitureDiscovered = useCallback(
    (furnitureId: string, isReplayToken: boolean, originRect: DOMRect) => {
      // Strictly ignore furniture unlocking during Endless Mode
      if (gameModeRef.current === 'endless') return;
      // Never unlock or mutate Normal-mode furniture during Time Attack
      const effectiveReplayToken = isReplayToken || gameModeRef.current === 'time_attack';
      if (effectiveReplayToken) {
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
        {
          id,
          furnitureId,
          isReplayToken: effectiveReplayToken,
          startX,
          startY,
          dx: endX - startX,
          dy: endY - startY,
        },
      ]);
      scheduleAppTimeout(() => {
        setFlyingTokens((prev) => prev.filter((tok) => tok.id !== id));
      }, 800);
    },
    [scheduleAppTimeout]
  );

  const handleScoreAdd = useCallback(
    (points: number) => {
      const nextRunScore = levelScoreRef.current + points;
      levelScoreRef.current = nextRunScore;
      setLevelScore(nextRunScore);

      if (gameModeRef.current === 'endless') {
        const beatPrior =
          nextRunScore > 0 && nextRunScore > progressRef.current.endlessBestScore;
        if (beatPrior) {
          setEndlessIsNewRecord(true);
          if (!endlessRecordCueShownRef.current && endlessRunStartBestRef.current > 0) {
            endlessRecordCueShownRef.current = true;
            showToast(`★ ${t.endlessNewRecord}`);
          }
        }
        setProgress((prev) => updateEndlessRecord(prev, nextRunScore, endlessRunBestComboRef.current));
        return;
      }

      setProgress((prev) => {
        const nextScore = prev.score + points;
        return {
          ...prev,
          score: nextScore,
          highScore: Math.max(prev.highScore, nextScore),
        };
      });
    },
    [showToast, t.endlessNewRecord]
  );

  const handleStreakChange = useCallback((hadMatch: boolean) => {
    setStreak((prev) => {
      const next = hadMatch ? prev + 1 : 0;
      if (gameModeRef.current === 'endless' && next > endlessRunBestComboRef.current) {
        endlessRunBestComboRef.current = next;
        setEndlessRunBestCombo(next);
        setProgress((p) => updateEndlessRecord(p, levelScoreRef.current, next));
      }
      return next;
    });
  }, []);

  const handleFusionChestBurst = useCallback(() => {
    if (gameModeRef.current === 'endless') {
      showToast(t.elementalFusionBanner);
      return;
    }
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
      if (gameMode === 'endless') {
        checkEndlessOutcome();
        return;
      }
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
    if (gameMode === 'endless') {
      showToast(t.endlessBoosterUnused);
      return;
    }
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
    scheduleAppTimeout(() => setBonusFlash(false), MOTION_DURATIONS.bonusFlashMs);
  }, [
    progress.boosters.extraMoves,
    gameMode,
    outcome,
    scheduleAppTimeout,
    showToast,
    t.extraTimeAdded,
    t.extraMovesAdded,
    t.noExtraMoves,
    t.endlessBoosterUnused,
  ]);

  const handleUseShuffle = useCallback(() => {
    if (outcome !== 'playing' || boardBusy || activeModal.type !== 'none') return;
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
  }, [outcome, boardBusy, activeModal.type, progress.boosters.shuffle, showToast, t.noShuffle]);

  const highestReachedLevel = useMemo(
    () => Math.max(progress.normal.maxUnlockedLevel, progress.timeAttack.maxUnlockedLevel),
    [progress.normal.maxUnlockedLevel, progress.timeAttack.maxUnlockedLevel]
  );

  const handleBuyBooster = useCallback(
    (boosterKey: keyof BoosterInventory) => {
      const cfg = BOOSTER_CONFIG[boosterKey];
      if (!isBoosterUnlocked(boosterKey, highestReachedLevel)) {
        gameAudio.playInvalid();
        showToast(formatStr(t.boosterLockedToast, { lvl: cfg.unlockLevel }));
        return;
      }
      if (progressRef.current.blueprintTokens < cfg.cost) {
        gameAudio.playInvalid();
        showToast(t.notEnoughTokens);
        return;
      }
      let purchased = false;
      setProgress((prev) => {
        if (prev.blueprintTokens < cfg.cost) return prev;
        purchased = true;
        return {
          ...prev,
          blueprintTokens: prev.blueprintTokens - cfg.cost,
          boosters: {
            ...prev.boosters,
            [boosterKey]: (prev.boosters[boosterKey] ?? 0) + 1,
          },
        };
      });
      if (purchased) {
        gameAudio.playBooster();
        showToast(t.boosterBought);
      }
    },
    [highestReachedLevel, showToast, t.boosterBought, t.boosterLockedToast, t.notEnoughTokens]
  );

  const handleChooseStyle = useCallback(
    (slotId: string, styleIndex: number) => {
      gameAudio.playPlaceFurniture();
      setRecentlyPlacedId(slotId);
      setSelectedSlot(null);

      scheduleAppTimeout(() => {
        setRecentlyPlacedId((cur) => (cur === slotId ? null : cur));
      }, MOTION_DURATIONS.furnitureSettleMs);

      const snapshot = progressRef.current;
      const nextPlaced = { ...snapshot.placedStyles, [slotId]: styleIndex };
      const furn = getFurnitureById(slotId);
      const justCompletedHouseId =
        furn &&
        isHouseComplete(furn.houseId, nextPlaced) &&
        !snapshot.completedHouseIds.includes(furn.houseId)
          ? furn.houseId
          : null;

      setProgress((prev) => {
        const mergedPlaced = { ...prev.placedStyles, [slotId]: styleIndex };
        const completedHouses = new Set(prev.completedHouseIds);
        let nextBoosters = prev.boosters;

        if (justCompletedHouseId && !completedHouses.has(justCompletedHouseId)) {
          completedHouses.add(justCompletedHouseId);
          nextBoosters = {
            hammer: prev.boosters.hammer + 1,
            paintbrush: prev.boosters.paintbrush + 1,
            extraMoves: prev.boosters.extraMoves + 1,
            shuffle: prev.boosters.shuffle + 1,
          };
        }

        return {
          ...prev,
          placedStyles: mergedPlaced,
          completedHouseIds: Array.from(completedHouses),
          boosters: nextBoosters,
        };
      });

      // Trigger completion fanfare & modal cleanly outside state updater (StrictMode-safe)
      if (justCompletedHouseId) {
        scheduleAppTimeout(() => {
          gameAudio.playRoomComplete();
          setActiveModal({ type: 'houseComplete', houseId: justCompletedHouseId });
        }, MOTION_DURATIONS.houseCompleteDelayMs);
      }
    },
    [scheduleAppTimeout]
  );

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
    gameModeRef.current = fresh.preferredMode;
    endlessRunStartBestRef.current = 0;
    endlessRecordCueShownRef.current = false;
    endlessRunBestComboRef.current = 0;
    setEndlessRunBestCombo(0);
    setEndlessIsNewRecord(false);
    setProgress(fresh);
    setActiveHouseIdx(0);
    setActiveRoomId(HOUSES[0].roomIds[0]);
    setActiveLevelIdx(0);
    const lvl0 = getLevelByIndex(0);
    const dur0 = getTimeAttackDuration(lvl0);
    setLevelSessionId((s) => s + 1);
    setBoardBusy(false);
    setGrid(createInitialGrid(lvl0));
    setCrates(createInitialCrates(lvl0, new Set(), fresh.preferredMode === 'time_attack'));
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
  const isEndlessMode = gameMode === 'endless';
  const counterUrgent = !isEndlessMode && (isTimeMode ? secondsLeft <= 15 : movesLeft <= 4);
  const endlessTier = useMemo(() => getEndlessTier(levelScore), [levelScore]);

  // Primary goal furniture icon for center HUD card
  const primaryGoalCrate = crates.find((c) => !c.opened) ?? crates[0];
  const primaryGoalFurn = primaryGoalCrate ? getFurnitureById(primaryGoalCrate.furnitureId) : null;

  return (
    <div className="app-shell-viewport flex items-center justify-center bg-gradient-to-br from-[#DED2BF] via-[#ECE3D5] to-[#D9CBB5] sm:p-4">
      <main className="relative w-full h-full sm:max-w-[440px] sm:h-[min(868px,96dvh)] sm:rounded-[34px] overflow-hidden overflow-x-clip flex flex-col bg-[#F5EDE1] sm:shadow-[0_28px_68px_rgba(58,42,28,0.28),0_0_0_3px_#5A4636]">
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
            endlessBestScore={progress.endlessBestScore}
            endlessRunCount={progress.endlessRunCount}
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
                  key="view-puzzle"
                  className="relative w-full h-full flex flex-col items-center justify-between gap-[clamp(4px,1dvh,10px)] safe-top-pad pb-[clamp(4px,1dvh,8px)] overflow-hidden overflow-x-clip anim-view-enter"
                  style={{
                    background:
                      'radial-gradient(circle at 22% 8%, rgba(255,252,243,0.92) 0%, rgba(255,252,243,0) 56%), radial-gradient(circle at 82% 85%, rgba(212,181,138,0.22) 0%, rgba(212,181,138,0) 50%), linear-gradient(180deg, #FBF5EA 0%, #F1E3CE 52%, #E4CFB2 100%)',
                  }}
                >
                  {/* Top Warm Cream Bevelled HUD Card + Floating Level Pill + Tactile 4-Booster Tray */}
                  <div className="relative z-10 w-full max-w-[404px] shrink-0 pt-3.5 flex flex-col items-center">
                    {/* Floating Oak-Rimmed Level / Endless Pill straddling top border */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20 px-4 h-[29px] rounded-full bg-gradient-to-b from-[#FFFDF7] to-[#F2DFC2] border-[2px] border-[#8D5A36] shadow-[0_3px_0_#6B4122,0_5px_12px_rgba(62,38,18,0.18),inset_0_2px_0_rgba(255,255,255,0.92)] flex items-center gap-1.5 whitespace-nowrap">
                      {isEndlessMode ? (
                        <>
                          <InfinityIcon className="w-4 h-4 text-[#2E6B52] stroke-[2.5]" />
                          <span className="font-display text-[14px] font-black text-[#264A3B] tracking-tight leading-none">
                            {t.endlessMode}
                          </span>
                          {endlessIsNewRecord && (
                            <span
                              data-testid="endless-record-pill"
                              className="px-1.5 py-0.5 rounded-full bg-gradient-to-b from-[#FFE69D] to-[#F0BA45] border border-[#8F5A12] text-[9px] font-black text-[#4E2C04]"
                            >
                              {t.endlessNewRecord}
                            </span>
                          )}
                        </>
                      ) : (
                        <>
                          <span className="font-display text-[15px] font-black text-[#472913] tracking-tight leading-none">
                            {formatStr(t.levelLabel, { lvl: currentLevel.id })}
                          </span>
                          {isTimeMode && (
                            <span className="px-1.5 py-0.5 rounded-full bg-gradient-to-b from-[#69A4D2] to-[#4178A4] border border-[#295070] text-[9px] font-extrabold text-white inline-flex items-center gap-0.5 shadow-xs">
                              <Clock className="w-2.5 h-2.5" />
                              {t.timeAttackMode}
                            </span>
                          )}
                        </>
                      )}
                    </div>

                    {/* Warm Cream Bevelled HUD Card */}
                    {isEndlessMode ? (
                      <div className="relative w-full rounded-[22px] sm:rounded-[24px] bg-gradient-to-b from-[#FFFDF6] via-[#F2F7F3] to-[#E3EEE7] border-[2px] border-[#4A7A63] shadow-[0_4px_0_#315746,0_10px_22px_rgba(32,62,48,0.16),inset_0_2px_0_rgba(255,255,255,0.94)] px-[clamp(10px,3vw,14px)] pt-[clamp(16px,2.2dvh,18px)] pb-[clamp(9px,1.3dvh,11px)] flex items-center gap-[clamp(8px,2.2vw,12px)]">
                        {/* Left: Live Score + Calm Milestone Tier Bar */}
                        <div className="w-[clamp(108px,31vw,132px)] shrink-0 flex flex-col">
                          <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#4C7A63]">
                            {t.score}
                          </div>
                          <div
                            data-testid="puzzle-score"
                            className="font-display text-[21px] font-black text-[#264A3B] leading-tight tabular-nums"
                          >
                            {levelScore.toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-US')}
                          </div>
                          <div className="mt-1 h-2 w-full rounded-full bg-[#CCE0D4] border border-[#84AD96] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#72C296] to-[#3B825D] transition-all duration-300"
                              style={{ width: `${endlessTier.progressPct}%` }}
                            />
                          </div>
                        </div>

                        <span
                          aria-hidden="true"
                          className="w-[1.5px] self-stretch my-1 bg-[#B3CEC0] shrink-0 rounded-full"
                        />

                        {/* Center: Best Score, Calm Rank & Optional Combo Badge */}
                        <div className="flex-1 min-w-0 flex flex-col justify-center">
                          <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#8C5B18]">
                            {t.endlessBest}
                          </div>
                          <div
                            data-testid="endless-best-score"
                            className="font-display text-[17px] font-black text-[#8A5410] leading-tight tabular-nums truncate"
                          >
                            {progress.endlessBestScore.toLocaleString(
                              lang === 'tr' ? 'tr-TR' : 'en-US'
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                            <span className="text-[10.5px] font-bold text-[#4D6E5E] truncate">
                              {t[endlessTier.labelKey]}
                            </span>
                            {streak >= 2 && (
                              <span
                                data-testid="streak-badge"
                                className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-gradient-to-b from-[#FFE69D] to-[#F0BA45] border border-[#8F5A12] text-[9px] font-display font-black text-[#4E2C04] tabular-nums"
                              >
                                <Flame className="w-2.5 h-2.5 fill-[#D96B27] text-[#7A340B]" />
                                {streakMultiplier}×
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Right: Finish & View Summary Button */}
                        <button
                          type="button"
                          data-testid="endless-finish-btn"
                          onClick={() => {
                            gameAudio.playUiToggle();
                            setHammerActive(false);
                            setPaintbrushActive(false);
                            setActiveModal({ type: 'endlessSummary' });
                          }}
                          className="h-[54px] px-3 rounded-2xl bg-gradient-to-b from-[#FFFDF7] to-[#E6F1EA] hover:brightness-98 border-[2px] border-[#4A7A63] shadow-[0_3px_0_#315746,inset_0_2px_0_rgba(255,255,255,0.92)] flex flex-col items-center justify-center shrink-0 cursor-pointer active:translate-y-[1px]"
                        >
                          <InfinityIcon className="w-4 h-4 text-[#2E6B52] stroke-[2.5]" />
                          <span className="font-display text-[11px] font-black text-[#264A3B] leading-tight mt-0.5">
                            {t.endlessFinishBtn}
                          </span>
                        </button>
                      </div>
                    ) : (
                    <div className="relative w-full rounded-[22px] sm:rounded-[24px] bg-gradient-to-b from-[#FFFDF6] via-[#FAF0DF] to-[#F0DEC3] border-[2px] border-[#8D5A36] shadow-[0_4px_0_#6B4122,0_10px_22px_rgba(62,38,18,0.16),inset_0_2px_0_rgba(255,255,255,0.94)] px-[clamp(8px,2.8vw,12px)] pt-[clamp(14px,2dvh,16px)] pb-[clamp(8px,1.2dvh,10px)] flex items-center gap-[clamp(6px,2vw,10px)]">
                      {/* Left: Glossy Gold/Amber Star Progress Bar + Dynamic Score */}
                      <div className="w-[clamp(96px,28vw,120px)] shrink-0 flex flex-col items-center">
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

                      {/* Center: Dynamic Goal (Furniture in Classic, Bonus Chest in Time Attack) */}
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <div className="text-[12px] font-display font-black text-[#472913] leading-tight truncate">
                          {t.target}:{' '}
                          {isTimeMode
                            ? t.timeAttackChestLabel
                            : primaryGoalFurn
                              ? primaryGoalFurn.name[lang]
                              : t.crates}
                        </div>

                        <div className="flex items-center gap-1.5 mt-1">
                          <div className="w-6 h-6 shrink-0 flex items-center justify-center">
                            {!isTimeMode && primaryGoalFurn ? (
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
                        className={`relative w-[62px] h-[62px] rounded-full border-[2.2px] flex flex-col items-center justify-center shrink-0 transition-transform duration-200 ${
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
                    )}

                    {/* Warm Oak & Parchment Tray with 4 Chunky 3D-Lite Studio Booster Buttons */}
                    <div className="relative z-20 mt-[clamp(6px,1.2dvh,10px)] inline-flex items-center justify-center gap-[clamp(7px,2.4vw,10px)] px-[clamp(9px,2.8vw,12px)] py-[clamp(6px,0.95dvh,8px)] rounded-[20px] bg-gradient-to-b from-[#FFF9EE] to-[#EED9BC] border-[2px] border-[#8D5A36] shadow-[0_3.5px_0_#6B4122,0_8px_16px_rgba(62,38,18,0.14),inset_0_2px_0_rgba(255,255,255,0.92)]">
                      {/* 1. Shuffle (Sky-Slate 3D-Lite) */}
                      <button
                        type="button"
                        data-testid="booster-shuffle"
                        aria-label={t.shuffle}
                        title={t.shuffle}
                        onClick={handleUseShuffle}
                        className={`relative w-[clamp(48px,14.2vw,58px)] h-[clamp(36px,5.1dvh,42px)] rounded-[13px] border-[2px] flex items-center justify-center cursor-pointer transition-all duration-150 active:translate-y-[2.5px] active:scale-[0.96] ${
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
                        className={`relative w-[clamp(48px,14.2vw,58px)] h-[clamp(36px,5.1dvh,42px)] rounded-[13px] border-[2px] flex items-center justify-center cursor-pointer transition-all duration-150 active:translate-y-[2.5px] active:scale-[0.96] ${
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
                        className={`relative w-[clamp(48px,14.2vw,58px)] h-[clamp(36px,5.1dvh,42px)] rounded-[13px] border-[2px] flex items-center justify-center cursor-pointer transition-all duration-150 active:translate-y-[2.5px] active:scale-[0.96] ${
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

                      {/* 4. +5 Moves / +10s (hidden in Endless Mode where moves/time are unlimited) */}
                      {!isEndlessMode && (
                        <button
                          type="button"
                          data-testid="booster-extra-moves"
                          aria-label={isTimeMode ? t.extraTime : t.extraMoves}
                          title={isTimeMode ? t.extraTime : t.extraMoves}
                          onClick={handleUseExtraMovesOrTime}
                          className={`relative w-[clamp(48px,14.2vw,58px)] h-[clamp(36px,5.1dvh,42px)] rounded-[13px] border-[2px] flex items-center justify-center cursor-pointer transition-all duration-150 active:translate-y-[2.5px] active:scale-[0.96] ${
                            progress.boosters.extraMoves > 0
                              ? 'bg-gradient-to-b from-[#FAD165] via-[#E5A732] to-[#C88218] border-[#7B4B0C] text-[#472705] shadow-[0_4px_0_#663D08,0_5px_10px_rgba(102,61,8,0.24),inset_0_2px_0_rgba(255,255,255,0.68)] hover:brightness-105'
                              : 'bg-gradient-to-b from-[#DDD3C5] to-[#BFB2A0] border-[#8A7863] text-[#5E4E3D] opacity-80 shadow-[0_3px_0_#73624F]'
                          }`}
                        >
                          <span className="font-display text-[15.5px] font-black tracking-tight flex items-center drop-shadow-[0_1px_0_rgba(255,248,215,0.65)]">
                            <Plus className="w-3.5 h-3.5 stroke-[3]" />
                            {isTimeMode ? `10${t.secondsShort}` : '5'}
                          </span>
                          <span className="absolute -top-2 -right-1.5 min-w-[20px] h-[20px] px-1 rounded-full bg-gradient-to-b from-[#FFFDF8] to-[#F2DFC2] border-[1.8px] border-[#6B4122] text-[#472913] font-display text-[10.5px] font-black flex items-center justify-center shadow-[0_1.5px_0_#59351B] tabular-nums">
                            {progress.boosters.extraMoves}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Natural Oak Wood Match-3 Board */}
                  <div className="relative z-10 w-full max-w-[404px] shrink-0 flex flex-col items-center justify-center">
                    <PuzzleBoard
                      key={`${levelSessionId}-${activeBoardDef.id}-${gameMode}`}
                      lang={lang}
                      level={activeBoardDef}
                      gameMode={gameMode}
                      grid={grid}
                      crates={crates}
                      stones={stones}
                      disabled={outcome !== 'playing' || activeModal.type !== 'none'}
                      onBusyChange={setBoardBusy}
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
                    {isEndlessMode
                      ? t.boardHintEndless
                      : isTimeMode
                        ? t.boardHintTime
                        : t.boardHint}
                  </p>
                </div>
              ) : (
                <div
                  key="view-home"
                  className="w-full h-full flex flex-col justify-between overflow-x-clip anim-view-enter"
                >
                  {/* House / Room Header for My Home view */}
                  <header className="relative z-20 safe-top-pad pb-2 shrink-0 bg-[#FFFDF8] border-b-[2px] border-[#C9B7A0] shadow-[0_2px_8px_rgba(68,50,34,0.06)]">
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

                  <div className="flex-1 min-h-0 flex flex-col justify-between py-2 pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))]">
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
                <div className="pointer-events-none absolute top-[max(0.75rem,calc(env(safe-area-inset-top)+0.5rem))] left-1/2 -translate-x-1/2 z-40 max-w-[calc(100%-2rem)] px-4 py-2 rounded-2xl bg-[#3A2E25] border border-[#FFFDF8]/20 text-[#FFFDF8] text-xs font-extrabold shadow-xl text-center leading-snug anim-modal-pop">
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

            {/* Unified Warm Cream & Oak 5-Tab Navigation Dock */}
            <BottomNavBar
              ariaLabel={t.puzzle}
              items={[
                {
                  id: 'map',
                  label: t.mapNav,
                  icon: MapIcon,
                  iconColorClass: 'text-[#C47B34]',
                  testId: 'tab-map',
                  onClick: () => {
                    gameAudio.playUiToggle();
                    setHammerActive(false);
                    setPaintbrushActive(false);
                    setActiveModal({ type: 'map' });
                  },
                },
                {
                  id: 'home',
                  label: t.myHome,
                  icon: Home,
                  iconColorClass: 'text-[#3B856E]',
                  active: viewMode === 'home',
                  badge: unplacedCount,
                  badgeVariant: 'terracotta',
                  badgeTestId: 'unplaced-badge',
                  testId: 'tab-home',
                  buttonRef: homeBtnRef,
                  onClick: () => {
                    gameAudio.playUiToggle();
                    setSelectedSlot(null);
                    setHammerActive(false);
                    setPaintbrushActive(false);
                    setViewMode('home');
                  },
                },
                {
                  id: 'puzzle',
                  label: t.puzzle,
                  icon: Play,
                  iconColorClass: 'text-[#5C3B22]',
                  fillIconWhenActive: true,
                  active: viewMode === 'puzzle',
                  testId: 'tab-puzzle',
                  onClick: () => {
                    gameAudio.playUiToggle();
                    setSelectedSlot(null);
                    setViewMode('puzzle');
                  },
                },
                {
                  id: 'shop',
                  label: t.shop,
                  icon: ShoppingBag,
                  iconColorClass: 'text-[#C65848]',
                  badge: progress.blueprintTokens,
                  badgeVariant: 'honey',
                  testId: 'tab-shop',
                  onClick: () => {
                    gameAudio.playUiToggle();
                    setHammerActive(false);
                    setPaintbrushActive(false);
                    setActiveModal({ type: 'shop', returnTo: 'none' });
                  },
                },
                {
                  id: 'settings',
                  label: t.settings,
                  icon: Settings,
                  iconColorClass: 'text-[#6A503C]',
                  testId: 'tab-settings',
                  onClick: () => {
                    gameAudio.playUiToggle();
                    setActiveModal({ type: 'settings', returnTo: 'none' });
                  },
                },
              ]}
            />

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
            highestReachedLevel={highestReachedLevel}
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
              launchLevel(activeLevelIdx + 1);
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

        {activeModal.type === 'endlessSummary' && (
          <EndlessSummaryModal
            lang={lang}
            runScore={levelScore}
            bestScore={progress.endlessBestScore}
            isNewRecord={endlessIsNewRecord}
            runBestCombo={endlessRunBestCombo}
            allTimeBestCombo={progress.endlessBestCombo}
            runCount={progress.endlessRunCount}
            tierLabel={t[endlessTier.labelKey]}
            onPlayAgain={() => launchEndlessRun()}
            onContinue={() => setActiveModal({ type: 'none' })}
            onGoMenu={() => {
              setActiveModal({ type: 'none' });
              setScreen('title');
            }}
          />
        )}

        {activeModal.type === 'settings' && (
          <SettingsModal
            lang={lang}
            muted={progress.muted}
            musicEnabled={progress.musicEnabled}
            highScore={isEndlessMode ? progress.endlessBestScore : progress.highScore}
            levelNumber={screen === 'title' ? activeModeProgress.currentLevel : currentLevel.id}
            blueprintTokens={progress.blueprintTokens}
            onToggleLanguage={toggleLanguage}
            onToggleMute={() => setProgress((prev) => ({ ...prev, muted: !prev.muted }))}
            onToggleMusic={() =>
              setProgress((prev) => ({ ...prev, musicEnabled: !prev.musicEnabled }))
            }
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
