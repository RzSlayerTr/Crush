import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Flame,
  Grid3x3,
  Hammer,
  Home,
  Lock,
  Map as MapIcon,
  Plus,
  Settings,
  Shuffle,
  Star,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { gameAudio } from './game/audio';
import {
  HOUSES,
  LEVELS,
  getFurnitureById,
  getHouseById,
  getHouseSlotIds,
  getLevelByIndex,
  getLevelTitle,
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
  createInitialCrates,
  createInitialGrid,
  createInitialStones,
} from './game/matchEngine';
import { clearProgress, loadProgress, saveProgress } from './game/storage';
import {
  AppScreen,
  CrateState,
  FurnitureSlotDef,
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
  | { type: 'houseComplete'; houseId: string }
  | { type: 'settings' };

let flyIdCounter = 1;

export default function App() {
  const initialProgress = useMemo(() => loadProgress(), []);
  const shouldAutostart = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  }, []);

  const [progress, setProgress] = useState<PersistedProgress>(initialProgress);
  const lang = progress.language;
  const t = getT(lang);

  const [screen, setScreen] = useState<AppScreen>(shouldAutostart ? 'playing' : 'title');
  const [viewMode, setViewMode] = useState<ViewMode>('puzzle');
  const [activeLevelIdx, setActiveLevelIdx] = useState<number>(initialProgress.currentLevelIndex);
  const [activeHouseIdx, setActiveHouseIdx] = useState<number>(initialProgress.currentHouseIndex);
  const [activeRoomId, setActiveRoomId] = useState<string>(initialProgress.currentRoomId);

  const currentLevel = getLevelByIndex(activeLevelIdx);
  const currentLevelRoom = getRoomById(currentLevel.roomId);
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
  const [levelScore, setLevelScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [tokensThisLevel, setTokensThisLevel] = useState<number>(0);
  const [discoveredThisLevel, setDiscoveredThisLevel] = useState<string[]>([]);
  const [outcome, setOutcome] = useState<GameOutcome>('playing');

  const levelScoreRef = useRef(0);

  // Boosters
  const [hammerActive, setHammerActive] = useState(false);
  const [shuffleTrigger, setShuffleTrigger] = useState(0);
  const [bonusMovesFlash, setBonusMovesFlash] = useState(false);

  // Strict single-active modal state machine (eliminates any overlap / z-index collision)
  const [selectedSlot, setSelectedSlot] = useState<FurnitureSlotDef | null>(null);
  const [recentlyPlacedId, setRecentlyPlacedId] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<ActiveModal>({ type: 'none' });
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [flyingTokens, setFlyingTokens] = useState<FlyingBlueprint[]>([]);

  const homeBtnRef = useRef<HTMLButtonElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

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
      activeModal.type === 'brief'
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

  const launchLevel = useCallback(
    (idx: number) => {
      const safeIdx = Math.max(0, Math.min(idx, LEVELS.length - 1));
      const lvl = getLevelByIndex(safeIdx);
      setActiveLevelIdx(safeIdx);
      setGrid(createInitialGrid(lvl));
      setCrates(createInitialCrates(lvl, new Set(progress.discoveredFurnitureIds)));
      setStones(createInitialStones(lvl));
      setMovesLeft(lvl.moves);
      levelScoreRef.current = 0;
      setLevelScore(0);
      setStreak(0);
      setTokensThisLevel(0);
      setDiscoveredThisLevel([]);
      setOutcome('playing');
      setHammerActive(false);
      setActiveModal({ type: 'none' });
      setScreen('playing');
      setViewMode('puzzle');
      setProgress((prev) => ({ ...prev, currentLevelIndex: safeIdx }));
    },
    [progress.discoveredFurnitureIds]
  );

  const openLevelBrief = useCallback((idx: number, returnTo: 'map' | 'none' = 'none') => {
    gameAudio.playUiToggle();
    const safeIdx = Math.max(0, Math.min(idx, LEVELS.length - 1));
    setOutcome('playing');
    setActiveModal({ type: 'brief', levelIndex: safeIdx, returnTo });
  }, []);

  const handleStartFromMenu = useCallback(() => {
    gameAudio.playUiToggle();
    (document.activeElement as HTMLElement | null)?.blur?.();
    setActiveModal({ type: 'none' });
    setScreen('playing');
    setViewMode('puzzle');
  }, []);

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
        } else if (selectedSlot) {
          setSelectedSlot(null);
        } else if (activeModal.type === 'brief') {
          setActiveModal(activeModal.returnTo === 'map' ? { type: 'map' } : { type: 'none' });
        } else if (activeModal.type === 'map' || activeModal.type === 'settings') {
          setActiveModal({ type: 'none' });
        } else if (screen === 'playing' && activeModal.type === 'none' && outcome === 'playing') {
          setActiveModal({ type: 'settings' });
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, handleStartFromMenu, hammerActive, selectedSlot, activeModal, outcome]);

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
    () => Object.values(progress.levelStars).reduce((a, b) => a + b, 0),
    [progress.levelStars]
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
    movesLeft > 0;

  const finalizeWin = useCallback(
    (finalCrates: CrateState[], finalMoves: number, scoreAtFinish: number) => {
      const moveBonus = finalMoves * 120;
      const finalLevelScore = scoreAtFinish + moveBonus;
      const earnedStars = Math.max(1, calculateStars(finalLevelScore, currentLevel.starThresholds));
      levelScoreRef.current = finalLevelScore;
      setLevelScore(finalLevelScore);
      setOutcome('won');
      setActiveModal({ type: 'win' });
      const newIds = finalCrates.filter((c) => !c.isReplayToken).map((c) => c.furnitureId);
      setDiscoveredThisLevel((prev) => Array.from(new Set([...prev, ...newIds])));
      gameAudio.playLevelWin();

      setProgress((prev) => {
        const prevStars = prev.levelStars[currentLevel.id] ?? 0;
        const gotNewThreeStar = earnedStars === 3 && prevStars < 3;
        const completedLevelIds = prev.completedLevelIds.includes(currentLevel.id)
          ? prev.completedLevelIds
          : [...prev.completedLevelIds, currentLevel.id];
        const discovered = new Set(prev.discoveredFurnitureIds);
        finalCrates.forEach((c) => {
          if (!c.isReplayToken) discovered.add(c.furnitureId);
        });
        const bestForLevel = Math.max(prev.levelBestScores[currentLevel.id] ?? 0, finalLevelScore);
        const totalScore = prev.score + moveBonus;
        return {
          ...prev,
          completedLevelIds,
          discoveredFurnitureIds: Array.from(discovered),
          levelStars: {
            ...prev.levelStars,
            [currentLevel.id]: Math.max(prevStars, earnedStars),
          },
          levelBestScores: {
            ...prev.levelBestScores,
            [currentLevel.id]: bestForLevel,
          },
          boosters: gotNewThreeStar
            ? { ...prev.boosters, hammer: prev.boosters.hammer + 1 }
            : prev.boosters,
          highestLevelUnlocked: Math.min(
            LEVELS.length - 1,
            Math.max(prev.highestLevelUnlocked, activeLevelIdx + 1)
          ),
          score: totalScore,
          highScore: Math.max(prev.highScore, totalScore),
        };
      });
    },
    [activeLevelIdx, currentLevel]
  );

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

  const handleTurnSettled = useCallback(
    (finalCrates: CrateState[], finalMoves: number) => {
      const liveScore = levelScoreRef.current;
      const nextOutcome = checkLevelOutcome(
        finalMoves,
        finalCrates,
        currentLevel.starThresholds,
        liveScore
      );
      if (nextOutcome === 'won') {
        finalizeWin(finalCrates, finalMoves, liveScore);
      } else if (nextOutcome === 'lost') {
        setOutcome('lost');
        setActiveModal({ type: 'lost' });
        gameAudio.playOutOfMoves();
      }
    },
    [currentLevel.starThresholds, finalizeWin]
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
    setHammerActive((prev) => !prev);
  }, [outcome, progress.boosters.hammer, showToast, t.noHammer]);

  const handleUseExtraMoves = useCallback(() => {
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
    setMovesLeft((m) => m + 5);
    setBonusMovesFlash(true);
    if (outcome === 'lost') {
      setOutcome('playing');
      setActiveModal({ type: 'none' });
    }
    window.setTimeout(() => setBonusMovesFlash(false), 650);
    showToast(t.extraMovesAdded);
  }, [progress.boosters.extraMoves, outcome, showToast, t.extraMovesAdded, t.noExtraMoves]);

  const handleUseShuffle = useCallback(() => {
    if (outcome !== 'playing') return;
    if (progress.boosters.shuffle <= 0) {
      gameAudio.playInvalid();
      showToast(t.noShuffle);
      return;
    }
    setHammerActive(false);
    setProgress((prev) => ({
      ...prev,
      boosters: { ...prev.boosters, shuffle: Math.max(0, prev.boosters.shuffle - 1) },
    }));
    setShuffleTrigger((n) => n + 1);
  }, [outcome, progress.boosters.shuffle, showToast, t.noShuffle]);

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
    setGrid(createInitialGrid(lvl0));
    setCrates(createInitialCrates(lvl0));
    setStones(createInitialStones(lvl0));
    setMovesLeft(lvl0.moves);
    levelScoreRef.current = 0;
    setLevelScore(0);
    setStreak(0);
    setTokensThisLevel(0);
    setDiscoveredThisLevel([]);
    setOutcome('playing');
    setHammerActive(false);
    setSelectedSlot(null);
    setActiveModal({ type: 'none' });
    setViewMode('puzzle');
    showToast(t.progressReset);
  }, [lang, showToast, t.progressReset]);

  const hasSavedProgress =
    progress.score > 0 ||
    progress.discoveredFurnitureIds.length > 0 ||
    progress.currentLevelIndex > 0;

  const briefLevelDef =
    activeModal.type === 'brief' ? getLevelByIndex(activeModal.levelIndex) : null;

  return (
    <div className="w-full h-[100dvh] flex items-center justify-center bg-gradient-to-br from-[#DED2BF] via-[#ECE3D5] to-[#D9CBB5] sm:p-4 overflow-hidden">
      <main className="relative w-full h-full sm:max-w-[440px] sm:h-[min(868px,96dvh)] sm:rounded-[34px] overflow-hidden flex flex-col bg-[#F5EDE1] sm:shadow-[0_28px_68px_rgba(58,42,28,0.28),0_0_0_3px_#5A4636]">
        {screen === 'title' ? (
          <TitleScreen
            lang={lang}
            hasProgress={hasSavedProgress}
            totalStars={totalStarsEarned}
            maxStars={maxTotalStars}
            currentHouseName={currentHouse.name[lang]}
            currentRoomName={currentRoom.name[lang]}
            currentHouseFurnished={currentHouseFurnishedCount}
            currentHouseTotal={currentHouseTotal}
            currentLevelNumber={currentLevel.id}
            onToggleLanguage={toggleLanguage}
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
            onOpenSettings={() => {
              gameAudio.playUiToggle();
              setActiveModal({ type: 'settings' });
            }}
          />
        ) : (
          <>
            {/* Compact Commercial Top Bar */}
            <header className="relative z-20 px-3 py-2 shrink-0 bg-[#FFFDF8] border-b-[2px] border-[#C9B7A0] shadow-[0_2px_8px_rgba(68,50,34,0.06)]">
              {viewMode === 'puzzle' ? (
                <div className="flex items-center justify-between gap-2">
                  {/* Moves Counter */}
                  <div
                    className={`relative flex flex-col items-center justify-center min-w-[58px] px-2 py-1 rounded-[16px] border-[2px] ${
                      movesLeft <= 4
                        ? 'bg-gradient-to-b from-[#D96F5D] to-[#A84031] border-[#66251C] shadow-[0_3px_0_#592018]'
                        : 'bg-gradient-to-b from-[#5A4738] to-[#3B2E24] border-[#2C221A] shadow-[0_3px_0_#261D16]'
                    } ${bonusMovesFlash ? 'scale-110 transition-transform' : ''}`}
                  >
                    <span className="text-[9px] font-extrabold uppercase tracking-wider text-[#F2E6D6] leading-none">
                      {t.moves}
                    </span>
                    <span
                      data-testid="moves-count"
                      className={`font-display text-2xl font-extrabold leading-none mt-0.5 tabular-nums text-[#FFFDF8] ${
                        movesLeft <= 4 ? 'anim-urgent' : ''
                      }`}
                    >
                      {movesLeft}
                    </span>
                  </div>

                  {/* Level / Score / Target / Chests */}
                  <div className="flex-1 min-w-0 flex flex-col items-start px-2.5 py-1 rounded-[16px] bg-[#F5EDE1] border-[1.5px] border-[#D8C9B5]">
                    <div className="flex items-center gap-1.5 w-full">
                      <span className="font-display text-xs font-extrabold text-[#3A2F26] whitespace-nowrap tabular-nums">
                        {t.lvl} {currentLevel.id}
                      </span>
                      <span className="text-[#C7B6A0]">·</span>
                      <span
                        data-testid="puzzle-score"
                        className="font-display text-sm font-extrabold text-[#3D7A55] tabular-nums truncate"
                      >
                        {levelScore} {t.pts}
                      </span>
                      {streak >= 2 && (
                        <span
                          data-testid="streak-badge"
                          className="ml-auto inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#F9E8CE] border border-[#D49A48] text-[10px] font-display font-extrabold text-[#8A5414] tabular-nums shrink-0"
                        >
                          <Flame className="w-2.5 h-2.5 fill-[#D9822B] text-[#8A5414]" />
                          {streakMultiplier}×
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 w-full text-[10px] font-bold tabular-nums">
                      <span
                        data-testid="target-score-label"
                        className={currentStars >= 1 ? 'text-[#3D7A55]' : 'text-[#6E5B49]'}
                      >
                        {t.target}: {currentLevel.starThresholds[0]}
                      </span>
                      <span className="text-[#C7B6A0]">|</span>
                      <span
                        data-testid="crates-progress"
                        className="text-[#9E691D] whitespace-nowrap"
                      >
                        {t.crates}: {foundInLevelCount}/{totalInLevelCount}
                      </span>
                    </div>
                  </div>

                  {/* Utility Icons */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      tabIndex={-1}
                      aria-label={progress.muted ? 'Unmute' : 'Mute'}
                      onClick={(e) => {
                        e.currentTarget.blur();
                        setProgress((prev) => ({ ...prev, muted: !prev.muted }));
                      }}
                      className="w-10 h-10 rounded-full bg-[#EFE6D8] hover:bg-[#E2D4C0] border-[1.8px] border-[#7D6652] text-[#3A2F26] flex items-center justify-center cursor-pointer active:translate-y-[1px]"
                    >
                      {progress.muted ? (
                        <VolumeX className="w-4 h-4 text-[#CC5E4B]" />
                      ) : (
                        <Volume2 className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      tabIndex={-1}
                      aria-label={t.settings}
                      onClick={(e) => {
                        e.currentTarget.blur();
                        setActiveModal({ type: 'settings' });
                      }}
                      className="w-10 h-10 rounded-full bg-[#EFE6D8] hover:bg-[#E2D4C0] border-[1.8px] border-[#7D6652] text-[#3A2F26] flex items-center justify-center cursor-pointer active:translate-y-[1px]"
                    >
                      <Settings className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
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
                        <span className="px-2 py-1 rounded-xl bg-[#FCF2DC] border-[1.8px] border-[#D49F4F] text-[#7A5114] text-[11px] font-display font-extrabold tabular-nums">
                          {progress.blueprintTokens}
                        </span>
                      )}
                      <button
                        type="button"
                        tabIndex={-1}
                        aria-label={t.settings}
                        onClick={(e) => {
                          e.currentTarget.blur();
                          setActiveModal({ type: 'settings' });
                        }}
                        className="w-10 h-10 rounded-full bg-[#EFE6D8] hover:bg-[#E2D4C0] border-[1.8px] border-[#7D6652] text-[#3A2F26] flex items-center justify-center cursor-pointer"
                      >
                        <Settings className="w-4 h-4" />
                      </button>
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
              )}
            </header>

            {/* Main Play Area */}
            <section className="relative flex-1 min-h-0 flex flex-col justify-center overflow-hidden bg-gradient-to-b from-[#F4ECDF] via-[#EFE5D6] to-[#E6D9C5]">
              {viewMode === 'puzzle' ? (
                <div className="w-full h-full flex flex-col items-center justify-between py-2.5 px-2.5">
                  {/* Objective Strip */}
                  <div className="w-full max-w-[404px] flex flex-col items-center gap-1.5 shrink-0">
                    <div className="flex items-center gap-1.5 text-[11px] text-[#75614F] font-bold">
                      <span>{currentLevelRoom.name[lang]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#3A2F26]">{getLevelTitle(currentLevel, lang)}</span>
                      {canClaimWin && (
                        <button
                          type="button"
                          data-testid="claim-win-btn"
                          onClick={() => finalizeWin(crates, movesLeft, levelScoreRef.current)}
                          className="ml-2 px-2.5 py-0.5 rounded-lg bg-[#3D7A55] hover:bg-[#316345] border-[1.5px] border-[#224730] text-white font-display font-extrabold text-[10px] inline-flex items-center gap-1 shadow-sm cursor-pointer animate-pulse"
                        >
                          <Trophy className="w-3 h-3" />
                          {t.claimWinBtn}
                        </button>
                      )}
                    </div>
                    <div className="flex items-center justify-center gap-1.5 flex-wrap">
                      {crates.map((crate) => {
                        const furn = getFurnitureById(crate.furnitureId);
                        if (!furn) return null;
                        return (
                          <div
                            key={`obj-${crate.id}`}
                            className={`flex items-center gap-1.5 pl-1 pr-2.5 py-0.5 rounded-2xl border-[2px] transition-all ${
                              crate.opened
                                ? 'bg-[#E9F2EB] border-[#3D7A55] text-[#285238]'
                                : 'bg-[#FFFDF8] border-[#C9913B] text-[#3A2F26] shadow-[0_2px_0_rgba(140,94,30,0.3)]'
                            }`}
                          >
                            <div
                              className={`w-6 h-6 rounded-lg p-0.5 flex items-center justify-center shrink-0 ${
                                crate.opened ? 'bg-[#D6E9DC]' : 'bg-[#FAF0D9]'
                              }`}
                            >
                              <FurnitureArt kind={furn.kind} style={furn.styles[0]} />
                            </div>
                            <span className="text-[10px] font-extrabold leading-tight whitespace-nowrap">
                              {crate.isReplayToken ? t.tokens : furn.name[lang]}
                            </span>
                            {crate.opened ? (
                              <span className="w-4 h-4 rounded-full bg-[#3D7A55] text-white flex items-center justify-center shrink-0">
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                              </span>
                            ) : (
                              <span className="text-[10px] font-extrabold text-[#593A0C] bg-[#F5D99D] border border-[#9E6B24] px-1 rounded-md tabular-nums">
                                {crate.hp}×
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Board + Vertical Brass Star Meter */}
                  <div className="w-full max-w-[408px] px-1 flex items-center justify-center gap-2.5 my-auto">
                    <VerticalStarMeter
                      score={levelScore}
                      thresholds={currentLevel.starThresholds}
                      onStarEarned={(idx) => gameAudio.playStarEarned(idx)}
                    />
                    <PuzzleBoard
                      key={currentLevel.id}
                      lang={lang}
                      level={currentLevel}
                      grid={grid}
                      crates={crates}
                      stones={stones}
                      disabled={outcome !== 'playing' || activeModal.type !== 'none'}
                      hammerActive={hammerActive}
                      movesLeft={movesLeft}
                      streak={streak}
                      shuffleTrigger={shuffleTrigger}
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
                      onScoreAdd={handleScoreAdd}
                      onStreakChange={handleStreakChange}
                      onFurnitureDiscovered={handleFurnitureDiscovered}
                      onTurnSettled={handleTurnSettled}
                    />
                  </div>

                  {/* Bottom Boosters Dock (>=44px touch targets, clear counts & states) */}
                  <div className="w-full max-w-[396px] shrink-0 space-y-1.5">
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        data-testid="booster-hammer"
                        onClick={handleToggleHammer}
                        className={`h-11 px-2.5 rounded-[15px] border-[2px] text-[11px] font-display font-extrabold flex items-center justify-between cursor-pointer transition-all active:translate-y-[1px] ${
                          hammerActive
                            ? 'bg-[#E5AA3C] border-[#593A0C] text-[#3B2608] shadow-[0_3px_0_#4F330A]'
                            : progress.boosters.hammer > 0
                              ? 'bg-[#FFFDF8] hover:bg-[#FCF3E0] border-[#B88338] text-[#6E4916] shadow-[0_3px_0_rgba(140,94,30,0.38)]'
                              : 'bg-[#E7DEC9]/75 border-[#C4B49E] text-[#8E7D6B] opacity-75'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1 truncate">
                          <Hammer className="w-3.5 h-3.5 shrink-0" />
                          {t.hammer}
                        </span>
                        <span className="min-w-[20px] h-[20px] px-1 rounded-full bg-[#6E4916] text-[#FFFDF8] text-[10px] flex items-center justify-center tabular-nums">
                          {progress.boosters.hammer}
                        </span>
                      </button>

                      <button
                        type="button"
                        data-testid="booster-extra-moves"
                        onClick={handleUseExtraMoves}
                        className={`h-11 px-2.5 rounded-[15px] border-[2px] text-[11px] font-display font-extrabold flex items-center justify-between cursor-pointer transition-all active:translate-y-[1px] ${
                          progress.boosters.extraMoves > 0
                            ? 'bg-[#FFFDF8] hover:bg-[#EAF3EC] border-[#3D7A55] text-[#285238] shadow-[0_3px_0_rgba(45,96,65,0.38)]'
                            : 'bg-[#E7DEC9]/75 border-[#C4B49E] text-[#8E7D6B] opacity-75'
                        }`}
                      >
                        <span className="inline-flex items-center gap-0.5 truncate">
                          <Plus className="w-3.5 h-3.5 shrink-0" />
                          {t.extraMoves.replace('+', '')}
                        </span>
                        <span className="min-w-[20px] h-[20px] px-1 rounded-full bg-[#2E6142] text-[#FFFDF8] text-[10px] flex items-center justify-center tabular-nums">
                          {progress.boosters.extraMoves}
                        </span>
                      </button>

                      <button
                        type="button"
                        data-testid="booster-shuffle"
                        onClick={handleUseShuffle}
                        className={`h-11 px-2.5 rounded-[15px] border-[2px] text-[11px] font-display font-extrabold flex items-center justify-between cursor-pointer transition-all active:translate-y-[1px] ${
                          progress.boosters.shuffle > 0
                            ? 'bg-[#FFFDF8] hover:bg-[#EBF2F7] border-[#4A7BC7] text-[#274B80] shadow-[0_3px_0_rgba(42,78,134,0.36)]'
                            : 'bg-[#E7DEC9]/75 border-[#C4B49E] text-[#8E7D6B] opacity-75'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1 truncate">
                          <Shuffle className="w-3.5 h-3.5 shrink-0" />
                          {t.shuffle}
                        </span>
                        <span className="min-w-[20px] h-[20px] px-1 rounded-full bg-[#2D548E] text-[#FFFDF8] text-[10px] flex items-center justify-center tabular-nums">
                          {progress.boosters.shuffle}
                        </span>
                      </button>
                    </div>
                    <p className="text-center text-[10px] font-semibold text-[#7A6756]">
                      {t.boardHint}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="w-full h-full flex flex-col justify-between py-2 px-3">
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

            {/* Clean Bottom Navigation */}
            <nav
              aria-label="Game view switcher"
              className="relative z-20 shrink-0 px-3 py-2 bg-[#FFFDF8] border-t-[2px] border-[#C9B7A0]"
            >
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  data-testid="tab-puzzle"
                  onClick={() => {
                    gameAudio.playUiToggle();
                    setSelectedSlot(null);
                    setViewMode('puzzle');
                  }}
                  className={`h-11 px-2 rounded-[16px] font-display text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                    viewMode === 'puzzle'
                      ? 'bg-[#4A3A2D] text-[#FFFDF8] border-[2px] border-[#33271E] shadow-[0_3px_0_#2A2018]'
                      : 'bg-[#EFE6D8] text-[#594638] border-[1.8px] border-[#CBBBA5] hover:bg-[#E4D7C4]'
                  }`}
                >
                  <Grid3x3 className="w-4 h-4" />
                  <span>{t.puzzle}</span>
                </button>

                <button
                  type="button"
                  data-testid="tab-map"
                  onClick={() => {
                    gameAudio.playUiToggle();
                    setHammerActive(false);
                    setActiveModal({ type: 'map' });
                  }}
                  className="h-11 px-2 rounded-[16px] text-[#4A3112] font-display text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer casa-btn-honey"
                >
                  <MapIcon className="w-4 h-4" />
                  <span>{t.levels}</span>
                </button>

                <button
                  ref={homeBtnRef}
                  type="button"
                  data-testid="tab-home"
                  onClick={() => {
                    gameAudio.playUiToggle();
                    setSelectedSlot(null);
                    setHammerActive(false);
                    setViewMode('home');
                  }}
                  className={`relative h-11 px-2 rounded-[16px] font-display text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                    viewMode === 'home'
                      ? 'bg-[#3D7A55] text-[#FFFDF8] border-[2px] border-[#254D34] shadow-[0_3px_0_#1E402B]'
                      : 'bg-[#EAF3EC] text-[#2B593C] border-[1.8px] border-[#82AF90] hover:bg-[#DCECE0]'
                  }`}
                >
                  <Home className="w-4 h-4" />
                  <span>{t.myHome}</span>
                  {unplacedCount > 0 && (
                    <span
                      data-testid="unplaced-badge"
                      className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#E5AA3C] border-[1.5px] border-[#6E471E] text-[#3B2608] text-[10px] font-extrabold flex items-center justify-center shadow-sm tabular-nums"
                    >
                      {unplacedCount}
                    </span>
                  )}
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
            highestLevelUnlocked={progress.highestLevelUnlocked}
            currentLevelIndex={activeLevelIdx}
            completedLevelIds={progress.completedLevelIds}
            levelStars={progress.levelStars}
            levelBestScores={progress.levelBestScores}
            blueprintTokens={progress.blueprintTokens}
            onSelectLevel={(idx) => openLevelBrief(idx, 'map')}
            onClose={() => setActiveModal({ type: 'none' })}
          />
        )}

        {activeModal.type === 'brief' && briefLevelDef && (
          <PreLevelBriefModal
            lang={lang}
            level={briefLevelDef}
            bestScore={progress.levelBestScores[briefLevelDef.id] ?? 0}
            earnedStars={progress.levelStars[briefLevelDef.id] ?? 0}
            isReplay={progress.completedLevelIds.includes(briefLevelDef.id)}
            boosters={progress.boosters}
            onStart={() => launchLevel(activeModal.levelIndex)}
            onClose={() =>
              setActiveModal(activeModal.returnTo === 'map' ? { type: 'map' } : { type: 'none' })
            }
          />
        )}

        {activeModal.type === 'win' && (
          <LevelWinModal
            key={`win-${currentLevel.id}`}
            lang={lang}
            level={currentLevel}
            score={levelScore}
            starsEarned={Math.max(1, calculateStars(levelScore, currentLevel.starThresholds))}
            bestScore={progress.levelBestScores[currentLevel.id] ?? levelScore}
            movesLeft={movesLeft}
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
            level={currentLevel}
            foundCount={foundInLevelCount}
            totalCount={totalInLevelCount}
            score={levelScore}
            extraMovesCount={progress.boosters.extraMoves}
            onUseExtraMoves={handleUseExtraMoves}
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
            levelNumber={currentLevel.id}
            blueprintTokens={progress.blueprintTokens}
            onToggleLanguage={toggleLanguage}
            onToggleMute={() => setProgress((prev) => ({ ...prev, muted: !prev.muted }))}
            onGoMenu={() => {
              setActiveModal({ type: 'none' });
              setScreen('title');
            }}
            onResetProgress={handleResetProgress}
            onClose={() => setActiveModal({ type: 'none' })}
          />
        )}
      </main>
    </div>
  );
}
