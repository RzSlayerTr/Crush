import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Hammer, Package, Sparkles } from 'lucide-react';
import { gameAudio } from '../game/audio';
import { GEM_META, getFurnitureById } from '../game/catalog';
import { getT } from '../game/i18n';
import { Paintbrush } from 'lucide-react';
import {
  applyGravityAndRefill,
  applyPaintbrushAt,
  buildBlockedSet,
  buildHoleSet,
  calculateMatchScore,
  calculateStreakMultiplier,
  canSwapCells,
  cellKey,
  cloneGrid,
  expandSpecialClears,
  findImpactedCrateIds,
  findImpactedStoneIds,
  findMatches,
  findValidMove,
  getElementForColor,
  getElementalBoosterTitle,
  getSpecialSwapBlast,
  getTimeBonusSeconds,
  isAdjacent,
  parseCellKey,
  resolveElementalFusion,
  shiftConveyorRows,
  shuffleGrid,
} from '../game/matchEngine';
import {
  CellCoord,
  ConveyorDef,
  CrateState,
  ElementType,
  ElementalFusionResult,
  GameMode,
  GemColor,
  Language,
  LevelDef,
  SpecialType,
  StoneState,
  Tile,
} from '../game/types';
import { BlueprintCrateFrame, GemTile, StoneBlocker } from './GemTile';
import {
  MOTION_CAPS,
  MOTION_DURATIONS,
  MOTION_EASE,
  MOTION_PALETTE,
  computeClearDelayMs,
  computeDropOffsetPct,
  computeFallDropDuration,
  computeTileStaggerMs,
} from '../game/motion';

interface Particle {
  id: number;
  x: number;
  y: number;
  tx: number;
  ty: number;
  color: string;
  size: number;
  sparkle: boolean;
}

interface FloatingText {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  big?: boolean;
}

interface BeamEffect {
  id: number;
  type: 'row' | 'col';
  index: number;
  color: GemColor;
}

interface PuzzleBoardProps {
  lang: Language;
  level: LevelDef;
  gameMode: GameMode;
  grid: (Tile | null)[][];
  crates: CrateState[];
  stones: StoneState[];
  disabled: boolean;
  hammerActive: boolean;
  paintbrushActive: boolean;
  movesLeft: number;
  streak: number;
  shuffleTrigger: number;
  chargedElements?: ElementType[];
  onChargedElementsChange?: (elements: ElementType[]) => void;
  onFusionChestBurst?: () => void;
  onGridChange: (nextGrid: (Tile | null)[][]) => void;
  onCratesChange: (nextCrates: CrateState[]) => void;
  onStonesChange: (nextStones: StoneState[]) => void;
  onMoveUsed: () => void;
  onHammerUsed: () => void;
  onPaintbrushUsed: () => void;
  onTimeBonus?: (seconds: number) => void;
  onScoreAdd: (points: number) => void;
  onStreakChange: (hadMatch: boolean) => void;
  onFurnitureDiscovered: (furnitureId: string, isReplayToken: boolean, originRect: DOMRect) => void;
  onTurnSettled: (finalCrates: CrateState[], finalMoves: number, finalScoreDelta: number) => void;
  onBusyChange?: (busy: boolean) => void;
}

let fxIdCounter = 1;

export function PuzzleBoard({
  lang,
  level,
  gameMode,
  grid,
  crates,
  stones,
  disabled,
  hammerActive,
  paintbrushActive,
  movesLeft,
  streak,
  shuffleTrigger,
  chargedElements = [],
  onChargedElementsChange,
  onFusionChestBurst,
  onGridChange,
  onCratesChange,
  onStonesChange,
  onMoveUsed,
  onHammerUsed,
  onPaintbrushUsed,
  onTimeBonus,
  onScoreAdd,
  onStreakChange,
  onFurnitureDiscovered,
  onTurnSettled,
  onBusyChange,
}: PuzzleBoardProps) {
  const t = getT(lang);
  const boardRef = useRef<HTMLDivElement | null>(null);
  const [selected, setSelected] = useState<CellCoord | null>(null);
  const [poppingKeys, setPoppingKeys] = useState<Set<string>>(new Set());
  const [invalidKeys, setInvalidKeys] = useState<Set<string>>(new Set());
  const [swapOffset, setSwapOffset] = useState<Record<string, { x: number; y: number }>>({});
  const [shakeBoard, setShakeBoard] = useState(false);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [beams, setBeams] = useState<BeamEffect[]>([]);
  const [hintKeys, setHintKeys] = useState<Set<string>>(new Set());
  const [shufflingNotice, setShufflingNotice] = useState(false);
  const [fusionOverlay, setFusionOverlay] = useState<{
    id: number;
    fusion: ElementalFusionResult;
  } | null>(null);

  const busyRef = useRef(false);
  const runEpochRef = useRef(0);
  const trackedTimersRef = useRef<Set<number>>(new Set());
  const dragStartRef = useRef<{ coord: CellCoord; x: number; y: number; fired: boolean } | null>(
    null
  );
  const idleTimerRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  const gridRef = useRef(grid);
  const cratesRef = useRef(crates);
  const stonesRef = useRef(stones);
  const movesRef = useRef(movesLeft);
  const streakRef = useRef(streak);
  const chargedRef = useRef<ElementType[]>(chargedElements);
  useEffect(() => {
    chargedRef.current = chargedElements;
  }, [chargedElements]);

  const holeSet = useMemo(() => buildHoleSet(level), [level]);
  const conveyorByRow = useMemo(() => {
    const map = new Map<number, ConveyorDef>();
    for (const c of level.conveyors ?? []) {
      map.set(c.row, c);
    }
    return map;
  }, [level.conveyors]);

  useEffect(() => {
    gridRef.current = grid;
  }, [grid]);
  useEffect(() => {
    cratesRef.current = crates;
  }, [crates]);
  useEffect(() => {
    stonesRef.current = stones;
  }, [stones]);
  useEffect(() => {
    movesRef.current = movesLeft;
  }, [movesLeft]);
  useEffect(() => {
    streakRef.current = streak;
  }, [streak]);

  const scheduleTimeout = useCallback((fn: () => void, ms: number): number => {
    const id = window.setTimeout(() => {
      trackedTimersRef.current.delete(id);
      if (mountedRef.current) fn();
    }, ms);
    trackedTimersRef.current.add(id);
    return id;
  }, []);

  const sleep = useCallback(
    (ms: number) =>
      new Promise<void>((resolve) => {
        scheduleTimeout(resolve, ms);
      }),
    [scheduleTimeout]
  );

  const clearAllTimers = useCallback(() => {
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
    for (const id of trackedTimersRef.current) {
      window.clearTimeout(id);
    }
    trackedTimersRef.current.clear();
  }, []);

  const setBusy = useCallback(
    (next: boolean) => {
      busyRef.current = next;
      onBusyChange?.(next);
    },
    [onBusyChange]
  );

  useEffect(() => {
    const epochRef = runEpochRef;
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      epochRef.current++;
      busyRef.current = false;
      clearAllTimers();
    };
  }, [clearAllTimers]);

  // Trigger manual shuffle booster animation when parent increments shuffleTrigger
  const prevShuffleRef = useRef(shuffleTrigger);
  useEffect(() => {
    if (shuffleTrigger > prevShuffleRef.current) {
      prevShuffleRef.current = shuffleTrigger;
      if (busyRef.current || disabled) return;
      const myEpoch = ++runEpochRef.current;
      setBusy(true);
      void (async () => {
        try {
          setShufflingNotice(true);
          gameAudio.playBooster();
          await sleep(MOTION_DURATIONS.shuffleMs - 20);
          if (!mountedRef.current || myEpoch !== runEpochRef.current) return;
          const blocked = buildBlockedSet(holeSet, stonesRef.current);
          const next = shuffleGrid(gridRef.current, level.numColors, Math.random, blocked);
          onGridChange(next);
          gridRef.current = next;
          setShufflingNotice(false);
        } finally {
          if (myEpoch === runEpochRef.current) {
            setShufflingNotice(false);
            setBusy(false);
          }
        }
      })();
    }
  }, [shuffleTrigger, disabled, holeSet, level.numColors, onGridChange, setBusy, sleep]);

  const scheduleHintTimer = useCallback(() => {
    if (idleTimerRef.current !== null) window.clearTimeout(idleTimerRef.current);
    if (disabled || busyRef.current || hammerActive || paintbrushActive) return;
    idleTimerRef.current = window.setTimeout(() => {
      if (!mountedRef.current || disabled || busyRef.current) return;
      const blocked = buildBlockedSet(holeSet, stonesRef.current);
      const move = findValidMove(gridRef.current, blocked);
      if (move) {
        setHintKeys(
          new Set([cellKey(move[0].row, move[0].col), cellKey(move[1].row, move[1].col)])
        );
      }
    }, MOTION_DURATIONS.hintDelayMs);
  }, [disabled, hammerActive, paintbrushActive, holeSet]);

  const resetHintTimer = useCallback(() => {
    setHintKeys(new Set());
    scheduleHintTimer();
  }, [scheduleHintTimer]);

  useEffect(() => {
    scheduleHintTimer();
    return () => {
      if (idleTimerRef.current !== null) window.clearTimeout(idleTimerRef.current);
    };
  }, [grid, disabled, hammerActive, paintbrushActive, scheduleHintTimer]);

  const spawnParticlesForCells = useCallback(
    (keys: Set<string>, colorOverride?: string) => {
      const boardEl = boardRef.current;
      if (!boardEl) return;
      const rect = boardEl.getBoundingClientRect();
      const cellW = rect.width / level.cols;
      const cellH = rect.height / level.rows;
      const created: Particle[] = [];

      let count = 0;
      for (const k of keys) {
        if (count >= MOTION_CAPS.maxClearCellsForParticles) break;
        const { row, col } = parseCellKey(k);
        const tile = gridRef.current[row]?.[col];
        const baseColor = colorOverride ?? (tile ? GEM_META[tile.color].color : MOTION_PALETTE.sparkGold);
        const cx = (col + 0.5) * cellW;
        const cy = (row + 0.5) * cellH;
        const perTile =
          keys.size > 8 ? MOTION_CAPS.maxParticlesPerTileLarge : MOTION_CAPS.maxParticlesPerTile;
        for (let i = 0; i < perTile; i++) {
          const angle = (Math.PI * 2 * i) / perTile + Math.random() * 0.6;
          const dist = 18 + Math.random() * 30;
          const isSpark = i % 2 === 0;
          created.push({
            id: fxIdCounter++,
            x: cx,
            y: cy,
            tx: Math.cos(angle) * dist,
            ty: Math.sin(angle) * dist,
            color: isSpark ? MOTION_PALETTE.sparkGold : baseColor,
            size: isSpark ? 10 + Math.random() * 4.5 : 5 + Math.random() * 3.5,
            sparkle: isSpark,
          });
        }
        count++;
      }

      setParticles((prev) =>
        [...prev, ...created].slice(-MOTION_CAPS.maxParticles)
      );
      const ids = new Set(created.map((p) => p.id));
      scheduleTimeout(() => {
        setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
      }, MOTION_DURATIONS.particleMs);
    },
    [level.cols, level.rows, scheduleTimeout]
  );

  const spawnFloatingText = useCallback(
    (coord: CellCoord, text: string, color = '#4A3624', big = false) => {
      const boardEl = boardRef.current;
      if (!boardEl) return;
      const rect = boardEl.getBoundingClientRect();
      const x = ((coord.col + 0.5) / level.cols) * rect.width;
      const y = ((coord.row + 0.35) / level.rows) * rect.height;
      const id = fxIdCounter++;
      setFloatingTexts((prev) =>
        [...prev, { id, x, y, text, color, big }].slice(-MOTION_CAPS.maxFloatingTexts)
      );
      scheduleTimeout(() => {
        setFloatingTexts((prev) => prev.filter((f) => f.id !== id));
      }, MOTION_DURATIONS.floatScoreMs);
    },
    [level.cols, level.rows, scheduleTimeout]
  );

  const triggerShake = useCallback(() => {
    setShakeBoard(true);
    scheduleTimeout(() => {
      setShakeBoard(false);
    }, MOTION_DURATIONS.boardShakeMs);
  }, [scheduleTimeout]);

  const flashBeams = useCallback(
    (newBeams: Array<{ type: 'row' | 'col'; index: number; color: GemColor }>) => {
      if (newBeams.length === 0) return;
      const mapped = newBeams.map((b) => ({ ...b, id: fxIdCounter++ }));
      const ids = new Set(mapped.map((b) => b.id));
      setBeams((prev) => [...prev, ...mapped]);
      scheduleTimeout(() => {
        setBeams((prev) => prev.filter((b) => !ids.has(b.id)));
      }, MOTION_DURATIONS.beamMs);
    },
    [scheduleTimeout]
  );

  const applyHazardDamage = useCallback(
    (
      workingCrates: CrateState[],
      workingStones: StoneState[],
      workingGrid: (Tile | null)[][],
      clearedKeys: Set<string>,
      directHammer = false
    ): {
      nextCrates: CrateState[];
      nextStones: StoneState[];
      openedCount: number;
      stonesClearedCount: number;
    } => {
      for (const k of Array.from(clearedKeys)) {
        const { row, col } = parseCellKey(k);
        const tile = workingGrid[row]?.[col];
        if (tile && (tile.chainHp ?? 0) > 0) {
          tile.chainHp = 0;
          gameAudio.playChainBreak();
          spawnParticlesForCells(new Set([k]), '#E8DFD2');
          spawnFloatingText({ row, col }, t.unlockedToast, '#7A5838');
          if (!directHammer) {
            clearedKeys.delete(k);
          }
        }
      }

      const impactedCrateIds = findImpactedCrateIds(workingCrates, clearedKeys);
      let openedCount = 0;
      const boardEl = boardRef.current;
      const rect = boardEl?.getBoundingClientRect();

      const nextCrates = workingCrates.map((crate) => {
        if (!impactedCrateIds.includes(crate.id) || crate.opened) return crate;
        const nextHp = crate.hp - 1;
        if (nextHp <= 0) {
          openedCount++;
          gameAudio.playCrateOpen();
          spawnParticlesForCells(new Set([cellKey(crate.row, crate.col)]), '#E8B84E');
          if (rect) {
            const cw = rect.width / level.cols;
            const ch = rect.height / level.rows;
            const origin = new DOMRect(
              rect.left + crate.col * cw,
              rect.top + crate.row * ch,
              cw,
              ch
            );
            onFurnitureDiscovered(crate.furnitureId, Boolean(crate.isReplayToken), origin);
          }
          const furn = getFurnitureById(crate.furnitureId);
          spawnFloatingText(
            { row: crate.row, col: crate.col },
            crate.isReplayToken
              ? t.tokenToast
              : furn
                ? `${t.foundToast} ${furn.name[lang]}`
                : t.foundToast,
            '#8F5718',
            true
          );
          return { ...crate, hp: 0, opened: true };
        }
        gameAudio.playCrateCrack();
        spawnParticlesForCells(new Set([cellKey(crate.row, crate.col)]), '#E5B968');
        spawnFloatingText({ row: crate.row, col: crate.col }, t.crackToast, '#9E6019');
        return { ...crate, hp: nextHp };
      });

      const impactedStoneIds = findImpactedStoneIds(workingStones, clearedKeys);
      let stonesClearedCount = 0;
      const nextStones = workingStones.map((stone) => {
        if (!impactedStoneIds.includes(stone.id) || stone.cleared) return stone;
        const nextHp = stone.hp - 1;
        gameAudio.playStoneCrack();
        spawnParticlesForCells(new Set([cellKey(stone.row, stone.col)]), '#B5A796');
        if (nextHp <= 0) {
          stonesClearedCount++;
          spawnFloatingText({ row: stone.row, col: stone.col }, t.smashToast, '#6E5B49');
          return { ...stone, hp: 0, cleared: true };
        }
        return { ...stone, hp: nextHp };
      });

      return { nextCrates, nextStones, openedCount, stonesClearedCount };
    },
    [
      lang,
      level.cols,
      level.rows,
      onFurnitureDiscovered,
      spawnFloatingText,
      spawnParticlesForCells,
      t,
    ]
  );

  const runCascadeAndSettle = useCallback(
    async (
      myEpoch: number,
      initialGrid: (Tile | null)[][],
      initialCrates: CrateState[],
      initialStones: StoneState[],
      initialAnchors: CellCoord[],
      startingCombo: number,
      remainingMoves: number,
      activeStreakMultiplier: number,
      initialScoreDelta: number,
      hadMatchAlready: boolean
    ) => {
      let workingGrid = initialGrid;
      let workingCrates = initialCrates;
      let workingStones = initialStones;
      let comboDepth = startingCombo;
      let preferredAnchors = initialAnchors;
      let totalScoreDelta = initialScoreDelta;
      let matchedThisTurn = hadMatchAlready;
      let conveyorRan = false;
      let cascadeGuard = 0;

      while (cascadeGuard < 14) {
        cascadeGuard++;
        const groups = findMatches(workingGrid, preferredAnchors);
        preferredAnchors = [];

        if (groups.length === 0) {
          // After normal matches settle, shift conveyor rows once and check for bonus cascade!
          if (!conveyorRan && level.conveyors && level.conveyors.length > 0) {
            conveyorRan = true;
            const blocked = buildBlockedSet(holeSet, workingStones);
            const shifted = shiftConveyorRows(workingGrid, level.conveyors, blocked);
            if (shifted.moved) {
              workingGrid = shifted.grid;
              gameAudio.playConveyor();
              onGridChange(workingGrid);
              gridRef.current = workingGrid;
              await sleep(MOTION_DURATIONS.conveyorShiftMs);
              if (!mountedRef.current || myEpoch !== runEpochRef.current) return;
              continue;
            }
          }
          break;
        }

        matchedThisTurn = true;
        comboDepth++;
        const seedKeys = new Set<string>();
        const spawns: Array<{ coord: CellCoord; color: GemColor; special: SpecialType }> = [];
        let maxMatchSize = 0;

        for (const g of groups) {
          if (g.cells.length > maxMatchSize) maxMatchSize = g.cells.length;
          for (const c of g.cells) seedKeys.add(cellKey(c.row, c.col));
          if (g.spawnSpecial !== 'none') {
            spawns.push({ coord: g.anchor, color: g.color, special: g.spawnSpecial });
          }
        }

        const expanded = expandSpecialClears(workingGrid, seedKeys);
        const clearedKeys = new Set<string>(expanded.clearedKeys);
        const blockedNow = buildBlockedSet(holeSet, workingStones);
        const matchedColors = groups.map((g) => g.color);

        // Evaluate bonus chain reactions & special room reward chest
        const fusionEval = resolveElementalFusion(
          workingGrid,
          clearedKeys,
          matchedColors,
          chargedRef.current,
          comboDepth,
          blockedNow
        );
        chargedRef.current = fusionEval.nextCharged;
        onChargedElementsChange?.(fusionEval.nextCharged);

        let fusionBonusPts = 0;
        if (fusionEval.fusion) {
          fusionBonusPts = fusionEval.fusion.bonusPoints;
          for (const extraK of fusionEval.fusion.extraClearKeys) {
            clearedKeys.add(extraK);
          }
          const fid = fxIdCounter++;
          setFusionOverlay({ id: fid, fusion: fusionEval.fusion });
          scheduleTimeout(() => {
            setFusionOverlay((cur) => (cur?.id === fid ? null : cur));
          }, MOTION_DURATIONS.bonusBannerMs);
          if (fusionEval.fusion.isNexusChest) {
            gameAudio.playRainbow();
            onFusionChestBurst?.();
          } else {
            gameAudio.playSpecialBlaster();
          }
        } else if (expanded.beams.length > 0) {
          gameAudio.playSpecialBlaster();
        } else {
          gameAudio.playMatch(comboDepth);
        }

        const isBigChain =
          maxMatchSize >= 4 ||
          comboDepth >= 2 ||
          expanded.beams.length > 0 ||
          Boolean(fusionEval.fusion);

        // Crisp 48ms impact hit-stop only on big chains/specials before shake + burst
        if (isBigChain) {
          await sleep(MOTION_DURATIONS.hitStopMs);
          if (!mountedRef.current || myEpoch !== runEpochRef.current) return;
          triggerShake();
        }

        if (expanded.beams.length > 0) {
          flashBeams(expanded.beams);
        }

        setPoppingKeys(new Set(clearedKeys));
        spawnParticlesForCells(
          clearedKeys,
          fusionEval.fusion ? fusionEval.fusion.accentColor : undefined
        );

        const haz = applyHazardDamage(workingCrates, workingStones, workingGrid, clearedKeys);
        workingCrates = haz.nextCrates;
        workingStones = haz.nextStones;
        onCratesChange(workingCrates);
        onStonesChange(workingStones);
        cratesRef.current = workingCrates;
        stonesRef.current = workingStones;

        const pts =
          calculateMatchScore(
            clearedKeys.size,
            comboDepth,
            haz.openedCount,
            haz.stonesClearedCount,
            activeStreakMultiplier
          ) + fusionBonusPts;
        totalScoreDelta += pts;
        onScoreAdd(pts);

        const firstGroup = groups[0];
        if (gameMode === 'time_attack') {
          const bonusSec = getTimeBonusSeconds(
            clearedKeys.size,
            expanded.beams.length + (fusionEval.fusion ? 1 : 0),
            comboDepth
          );
          if (bonusSec > 0) {
            onTimeBonus?.(bonusSec);
            spawnFloatingText(
              { row: Math.max(0, firstGroup.anchor.row - 1), col: firstGroup.anchor.col },
              `+${bonusSec}${t.secondsShort}`,
              '#3D7A55',
              true
            );
          }
        }

        const formattedPts = pts.toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-US');
        const tag = fusionEval.fusion
          ? `+${fusionEval.fusion.bonusPoints.toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-US')} ${t.fusionWord}`
          : comboDepth >= 2 || activeStreakMultiplier > 1
            ? `${t.comboWord} x${Math.max(comboDepth, Math.round(activeStreakMultiplier + 1))}! +${formattedPts}`
            : `+${formattedPts}`;
        spawnFloatingText(
          firstGroup.anchor,
          tag,
          fusionEval.fusion
            ? '#B5630A'
            : comboDepth > 1 || activeStreakMultiplier > 1
              ? '#9E5410'
              : '#6E4722',
          maxMatchSize >= 4 || comboDepth >= 2 || Boolean(fusionEval.fusion)
        );

        await sleep(
          computeClearDelayMs({
            comboDepth,
            maxMatchSize,
            hasBonus: Boolean(fusionEval.fusion),
          })
        );
        if (!mountedRef.current || myEpoch !== runEpochRef.current) return;

        for (const k of clearedKeys) {
          const { row, col } = parseCellKey(k);
          workingGrid[row][col] = null;
        }

        for (const sp of spawns) {
          workingGrid[sp.coord.row][sp.coord.col] = {
            id: fxIdCounter++ + 10000,
            color: sp.color,
            special: sp.special,
            isNew: false,
            fallDistance: 0,
            chainHp: 0,
          };
          spawnFloatingText(
            sp.coord,
            getElementalBoosterTitle(sp.color, sp.special, lang),
            sp.special === 'rainbow' ? '#9E6116' : '#8A4F22',
            true
          );
        }

        setPoppingKeys(new Set());
        const blocked = buildBlockedSet(holeSet, workingStones);
        workingGrid = applyGravityAndRefill(workingGrid, level.numColors, Math.random, blocked);
        let maxFall = 1;
        for (const rowArr of workingGrid) {
          for (const tCell of rowArr) {
            if (tCell && tCell.isNew && (tCell.fallDistance ?? 1) > maxFall) {
              maxFall = tCell.fallDistance ?? 1;
            }
          }
        }
        onGridChange(workingGrid);
        gridRef.current = workingGrid;
        await sleep(computeFallDropDuration(maxFall) + 40);
        if (!mountedRef.current || myEpoch !== runEpochRef.current) return;
      }

      const finalBlocked = buildBlockedSet(holeSet, workingStones);
      if (!findValidMove(workingGrid, finalBlocked)) {
        setShufflingNotice(true);
        await sleep(MOTION_DURATIONS.shuffleMs);
        if (!mountedRef.current || myEpoch !== runEpochRef.current) return;
        const shuffled = shuffleGrid(workingGrid, level.numColors, Math.random, finalBlocked);
        onGridChange(shuffled);
        gridRef.current = shuffled;
        setShufflingNotice(false);
      }

      setBusy(false);
      onStreakChange(matchedThisTurn);
      onTurnSettled(workingCrates, remainingMoves, totalScoreDelta);
    },
    [
      applyHazardDamage,
      flashBeams,
      gameMode,
      holeSet,
      lang,
      level.conveyors,
      level.numColors,
      onChargedElementsChange,
      onCratesChange,
      onFusionChestBurst,
      onGridChange,
      onScoreAdd,
      onStonesChange,
      onStreakChange,
      onTimeBonus,
      onTurnSettled,
      scheduleTimeout,
      sleep,
      spawnFloatingText,
      spawnParticlesForCells,
      t.comboWord,
      t.fusionWord,
      t.secondsShort,
      setBusy,
      triggerShake,
    ]
  );

  const triggerHammerAt = useCallback(
    async (coord: CellCoord) => {
      if (busyRef.current || disabled || holeSet.has(cellKey(coord.row, coord.col))) return;
      const myEpoch = ++runEpochRef.current;
      setBusy(true);
      onHammerUsed();
      try {
        gameAudio.playHammer();
        triggerShake();

        const key = cellKey(coord.row, coord.col);
        const workingGrid = cloneGrid(gridRef.current);
        const expanded = expandSpecialClears(workingGrid, new Set<string>([key]));
        if (expanded.beams.length > 0) flashBeams(expanded.beams);

        setPoppingKeys(new Set(expanded.clearedKeys));
        spawnParticlesForCells(expanded.clearedKeys, '#E8B84E');

        const haz = applyHazardDamage(
          cratesRef.current,
          stonesRef.current,
          workingGrid,
          expanded.clearedKeys,
          true
        );
        onCratesChange(haz.nextCrates);
        onStonesChange(haz.nextStones);
        cratesRef.current = haz.nextCrates;
        stonesRef.current = haz.nextStones;

        const pts = calculateMatchScore(
          expanded.clearedKeys.size,
          1,
          haz.openedCount,
          haz.stonesClearedCount,
          1
        );
        onScoreAdd(pts);
        spawnFloatingText(coord, `${t.smashToast} +${pts}`, '#8F5218', true);

        await sleep(200);
        if (!mountedRef.current || myEpoch !== runEpochRef.current) return;

        for (const k of expanded.clearedKeys) {
          const { row, col } = parseCellKey(k);
          workingGrid[row][col] = null;
        }
        setPoppingKeys(new Set());
        const blocked = buildBlockedSet(holeSet, haz.nextStones);
        const fallen = applyGravityAndRefill(workingGrid, level.numColors, Math.random, blocked);
        onGridChange(fallen);
        gridRef.current = fallen;
        await sleep(225);
        if (!mountedRef.current || myEpoch !== runEpochRef.current) return;

        await runCascadeAndSettle(
          myEpoch,
          fallen,
          haz.nextCrates,
          haz.nextStones,
          [],
          1,
          movesRef.current,
          calculateStreakMultiplier(streakRef.current + 1),
          pts,
          true
        );
      } finally {
        if (myEpoch === runEpochRef.current && busyRef.current) {
          setBusy(false);
        }
      }
    },
    [
      applyHazardDamage,
      disabled,
      flashBeams,
      holeSet,
      level.numColors,
      onCratesChange,
      onGridChange,
      onHammerUsed,
      onScoreAdd,
      onStonesChange,
      runCascadeAndSettle,
      sleep,
      spawnFloatingText,
      spawnParticlesForCells,
      t.smashToast,
      setBusy,
      triggerShake,
    ]
  );

  const triggerPaintbrushAt = useCallback(
    async (coord: CellCoord) => {
      if (busyRef.current || disabled || holeSet.has(cellKey(coord.row, coord.col))) return;
      const blocked = buildBlockedSet(holeSet, stonesRef.current);
      const result = applyPaintbrushAt(gridRef.current, coord, blocked);
      if (!result) return;

      const myEpoch = ++runEpochRef.current;
      setBusy(true);
      onPaintbrushUsed();
      try {
        gameAudio.playBooster();
        triggerShake();
        onGridChange(result.grid);
        gridRef.current = result.grid;
        spawnParticlesForCells(result.paintedKeys, GEM_META[result.targetColor].color);
        spawnFloatingText(coord, t.paintToast, '#3D7A55', true);
        await sleep(220);
        if (!mountedRef.current || myEpoch !== runEpochRef.current) return;

        await runCascadeAndSettle(
          myEpoch,
          result.grid,
          cratesRef.current,
          stonesRef.current,
          [coord],
          0,
          movesRef.current,
          calculateStreakMultiplier(streakRef.current + 1),
          0,
          true
        );
      } finally {
        if (myEpoch === runEpochRef.current && busyRef.current) {
          setBusy(false);
        }
      }
    },
    [
      disabled,
      holeSet,
      onGridChange,
      onPaintbrushUsed,
      runCascadeAndSettle,
      sleep,
      spawnFloatingText,
      spawnParticlesForCells,
      t.paintToast,
      setBusy,
      triggerShake,
    ]
  );

  const attemptSwap = useCallback(
    async (a: CellCoord, b: CellCoord) => {
      if (
        busyRef.current ||
        disabled ||
        !isAdjacent(a, b) ||
        (gameMode === 'normal' && movesRef.current <= 0)
      ) {
        return;
      }
      const currentGrid = gridRef.current;
      const blocked = buildBlockedSet(holeSet, stonesRef.current);
      if (!canSwapCells(currentGrid, blocked, a, b)) {
        gameAudio.playInvalid();
        setInvalidKeys(new Set([cellKey(a.row, a.col), cellKey(b.row, b.col)]));
        scheduleTimeout(() => {
          setInvalidKeys(new Set());
        }, MOTION_DURATIONS.invalidSwapMs);
        return;
      }

      const myEpoch = ++runEpochRef.current;
      setBusy(true);
      setSelected(null);
      setHintKeys(new Set());
      gameAudio.playSwap();

      try {
        let remainingMoves = movesRef.current;
        if (gameMode === 'normal') {
          remainingMoves = Math.max(0, movesRef.current - 1);
          movesRef.current = remainingMoves;
          onMoveUsed();
        }

        const dx = (b.col - a.col) * 100;
        const dy = (b.row - a.row) * 100;
        setSwapOffset({
          [cellKey(a.row, a.col)]: { x: dx, y: dy },
          [cellKey(b.row, b.col)]: { x: -dx, y: -dy },
        });
        await sleep(MOTION_DURATIONS.swapMs);
        if (!mountedRef.current || myEpoch !== runEpochRef.current) return;

        const specialBlast = getSpecialSwapBlast(currentGrid, a, b, lang);
        let workingGrid = cloneGrid(currentGrid);
        const tmp = workingGrid[a.row][a.col];
        workingGrid[a.row][a.col] = workingGrid[b.row][b.col];
        workingGrid[b.row][b.col] = tmp;

        const initialMatches = specialBlast ? [] : findMatches(workingGrid, [b, a]);

        if (!specialBlast && initialMatches.length === 0) {
          // Non-matching swap bounces back, resets streak, and STILL settles (checks conveyor/loss)!
          gameAudio.playInvalid();
          setSwapOffset({});
          setInvalidKeys(new Set([cellKey(a.row, a.col), cellKey(b.row, b.col)]));
          await sleep(MOTION_DURATIONS.invalidSwapMs);
          if (!mountedRef.current || myEpoch !== runEpochRef.current) return;
          setInvalidKeys(new Set());

          // Shift conveyors even after wasted swap so board stays dynamic
          if (level.conveyors && level.conveyors.length > 0) {
            const shifted = shiftConveyorRows(currentGrid, level.conveyors, blocked);
            if (shifted.moved) {
              onGridChange(shifted.grid);
              gridRef.current = shifted.grid;
              gameAudio.playConveyor();
              await sleep(220);
              if (!mountedRef.current || myEpoch !== runEpochRef.current) return;
              await runCascadeAndSettle(
                myEpoch,
                shifted.grid,
                cratesRef.current,
                stonesRef.current,
                [],
                0,
                remainingMoves,
                1,
                0,
                false
              );
              return;
            }
          }

          setBusy(false);
          onStreakChange(false);
          onTurnSettled(cratesRef.current, remainingMoves, 0);
          return;
        }

        setSwapOffset({});
        onGridChange(workingGrid);
        gridRef.current = workingGrid;

        let workingCrates = cratesRef.current;
        let workingStones = stonesRef.current;
        let startCombo = 0;
        let scoreDelta = 0;
        const nextStreakMult = calculateStreakMultiplier(streakRef.current + 1);

        if (specialBlast) {
          startCombo = 1;
          gameAudio.playRainbow();
          flashBeams(specialBlast.beams);
          triggerShake();
          setPoppingKeys(new Set(specialBlast.clearedKeys));
          spawnParticlesForCells(specialBlast.clearedKeys);
          spawnFloatingText(b, specialBlast.comboLabel, '#9C4C28', true);
          await sleep(220);
          if (!mountedRef.current || myEpoch !== runEpochRef.current) return;

          const haz = applyHazardDamage(
            workingCrates,
            workingStones,
            workingGrid,
            specialBlast.clearedKeys
          );
          workingCrates = haz.nextCrates;
          workingStones = haz.nextStones;
          onCratesChange(workingCrates);
          onStonesChange(workingStones);
          cratesRef.current = workingCrates;
          stonesRef.current = workingStones;

          const pts =
            calculateMatchScore(
              specialBlast.clearedKeys.size,
              1,
              haz.openedCount,
              haz.stonesClearedCount,
              nextStreakMult
            ) + 280;
          scoreDelta += pts;
          onScoreAdd(pts);

          for (const k of specialBlast.clearedKeys) {
            const { row, col } = parseCellKey(k);
            workingGrid[row][col] = null;
          }
          setPoppingKeys(new Set());
          const bSet = buildBlockedSet(holeSet, workingStones);
          workingGrid = applyGravityAndRefill(workingGrid, level.numColors, Math.random, bSet);
          onGridChange(workingGrid);
          gridRef.current = workingGrid;
          await sleep(225);
          if (!mountedRef.current || myEpoch !== runEpochRef.current) return;
        }

        await runCascadeAndSettle(
          myEpoch,
          workingGrid,
          workingCrates,
          workingStones,
          [b, a],
          startCombo,
          remainingMoves,
          nextStreakMult,
          scoreDelta,
          specialBlast !== null
        );
      } finally {
        if (myEpoch === runEpochRef.current && busyRef.current) {
          setBusy(false);
        }
      }
    },
    [
      applyHazardDamage,
      disabled,
      flashBeams,
      gameMode,
      holeSet,
      lang,
      level.conveyors,
      level.numColors,
      onCratesChange,
      onGridChange,
      onMoveUsed,
      onScoreAdd,
      onStonesChange,
      onStreakChange,
      onTurnSettled,
      runCascadeAndSettle,
      scheduleTimeout,
      setBusy,
      sleep,
      spawnFloatingText,
      spawnParticlesForCells,
      triggerShake,
    ]
  );

  const handleTilePointerDown = (
    row: number,
    col: number,
    e: React.PointerEvent<HTMLButtonElement>
  ) => {
    if (disabled || busyRef.current) return;
    if (hammerActive) {
      void triggerHammerAt({ row, col });
      return;
    }
    if (paintbrushActive) {
      void triggerPaintbrushAt({ row, col });
      return;
    }
    resetHintTimer();
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {
      // Ignore synthetic events without pointer capture
    }
    dragStartRef.current = {
      coord: { row, col },
      x: e.clientX,
      y: e.clientY,
      fired: false,
    };
  };

  const handleTilePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const start = dragStartRef.current;
    if (!start || start.fired || disabled || busyRef.current || hammerActive || paintbrushActive) {
      return;
    }
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.hypot(dx, dy) >= 20) {
      start.fired = true;
      const target: CellCoord =
        Math.abs(dx) > Math.abs(dy)
          ? { row: start.coord.row, col: start.coord.col + (dx > 0 ? 1 : -1) }
          : { row: start.coord.row + (dy > 0 ? 1 : -1), col: start.coord.col };
      if (
        target.row >= 0 &&
        target.row < level.rows &&
        target.col >= 0 &&
        target.col < level.cols
      ) {
        void attemptSwap(start.coord, target);
      }
    }
  };

  const handleTilePointerUp = (row: number, col: number) => {
    const start = dragStartRef.current;
    dragStartRef.current = null;
    if (disabled || busyRef.current || hammerActive || paintbrushActive) return;
    if (start && start.fired) return;

    const clicked: CellCoord = { row, col };
    if (!selected) {
      gameAudio.playSelect();
      setSelected(clicked);
      return;
    }
    if (selected.row === row && selected.col === col) {
      setSelected(null);
      return;
    }
    if (isAdjacent(selected, clicked)) {
      void attemptSwap(selected, clicked);
    } else {
      gameAudio.playSelect();
      setSelected(clicked);
    }
  };

  const crateByCell = new Map<string, CrateState>();
  for (const c of crates) {
    if (!c.opened) crateByCell.set(cellKey(c.row, c.col), c);
  }
  const stoneByCell = new Map<string, StoneState>();
  for (const s of stones) {
    if (!s.cleared) stoneByCell.set(cellKey(s.row, s.col), s);
  }

  return (
    <div className="relative w-full max-w-[min(calc(100%-12px),392px,calc(100dvh-304px-env(safe-area-inset-top)-env(safe-area-inset-bottom)))] mx-auto">
      {hammerActive && (
        <div className="absolute -top-7 left-1/2 -translate-x-1/2 z-40 px-3.5 py-1 rounded-full bg-gradient-to-b from-[#FCE6DF] to-[#F6C8BC] border-[2px] border-[#8C3724] text-[#5E1D11] text-[11px] font-display font-extrabold flex items-center gap-1.5 shadow-[0_2px_0_#6B2415] whitespace-nowrap anim-hammer-pulse pointer-events-none">
          <Hammer className="w-3.5 h-3.5" />
          {t.tapToSmash}
        </div>
      )}
      {!hammerActive && paintbrushActive && (
        <div className="absolute -top-7 left-1/2 -translate-x-1/2 z-40 px-3.5 py-1 rounded-full bg-gradient-to-b from-[#E1F3DF] to-[#C2E3BF] border-[2px] border-[#2E6235] text-[#1D4A22] text-[11px] font-display font-extrabold flex items-center gap-1.5 shadow-[0_2px_0_#1E4424] whitespace-nowrap anim-hammer-pulse pointer-events-none">
          <Paintbrush className="w-3.5 h-3.5" />
          {t.tapToPaint}
        </div>
      )}

      <div
        ref={boardRef}
        data-testid="puzzle-board"
        className={`relative aspect-square w-full rounded-[24px] p-2.5 touch-none select-none border-[3px] border-[#7D532F] shadow-[0_6px_0_#6B4423,0_16px_30px_rgba(58,36,18,0.22),inset_0_2px_0_rgba(255,248,232,0.78)] ${
          shakeBoard ? 'anim-board-shake' : ''
        } ${hammerActive ? 'ring-4 ring-[#CF6249]/85' : paintbrushActive ? 'ring-4 ring-[#519459]/85' : ''}`}
        style={{
          background: 'linear-gradient(160deg, #E7C69A 0%, #CEA06B 50%, #B17E4C 100%)',
        }}
      >
        {/* Subtle inner oak chamfer ring */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[4px] rounded-[19px] border border-[#FFF5E2]/55"
        />

        <div
          className="relative w-full h-full grid gap-[3px] p-[3.5px] rounded-[15px] bg-[#D6BE9F] shadow-[inset_0_3px_7px_rgba(78,52,26,0.28)]"
          style={{
            gridTemplateColumns: `repeat(${level.cols}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${level.rows}, minmax(0, 1fr))`,
          }}
        >
          {/* Conveyor Row Tracks + Visible Edge Arrow Tabs */}
          {Array.from(conveyorByRow.values()).map((conv) => (
            <div
              key={`conv-track-${conv.row}`}
              data-testid={`conveyor-row-${conv.row}`}
              className="pointer-events-none absolute inset-x-0 z-20 rounded-lg border-[1.8px] border-[#78A8CE]/85 bg-[#CEE3F4]/45"
              style={{
                top: `${(conv.row / level.rows) * 100}%`,
                height: `${(1 / level.rows) * 100}%`,
              }}
            >
              <span className="absolute -left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-6 rounded-l-full bg-[#92BDE0] border-[1.5px] border-r-0 border-[#5884AA] text-[#284E70] shadow flex items-center justify-center">
                {conv.direction === 'left' ? (
                  <ChevronLeft className="w-3 h-3 stroke-[3]" />
                ) : (
                  <ChevronRight className="w-3 h-3 stroke-[3]" />
                )}
              </span>
              <span className="absolute -right-3.5 top-1/2 -translate-y-1/2 w-3.5 h-6 rounded-r-full bg-[#92BDE0] border-[1.5px] border-l-0 border-[#5884AA] text-[#284E70] shadow flex items-center justify-center">
                {conv.direction === 'left' ? (
                  <ChevronLeft className="w-3 h-3 stroke-[3]" />
                ) : (
                  <ChevronRight className="w-3 h-3 stroke-[3]" />
                )}
              </span>
            </div>
          ))}

          {grid.map((rowArr, r) =>
            rowArr.map((tile, c) => {
              const key = cellKey(r, c);
              if (holeSet.has(key)) {
                return <div key={`hole-${r}-${c}`} className="rounded-[9px]" aria-hidden="true" />;
              }

              const stone = stoneByCell.get(key);
              const crate = crateByCell.get(key);
              const conv = conveyorByRow.get(r);
              const isSelected = selected?.row === r && selected?.col === c;
              const isPopping = poppingKeys.has(key);
              const isInvalid = invalidKeys.has(key);
              const isHinted = hintKeys.has(key);
              const offset = swapOffset[key];
              const isAltBg = (r + c) % 2 === 0;
              const furn = crate ? getFurnitureById(crate.furnitureId) : undefined;

              return (
                <div
                  key={`cell-${r}-${c}`}
                  className="relative rounded-[9px] overflow-visible flex items-center justify-center z-10"
                  style={{
                    background:
                      conv && !crate
                        ? isAltBg
                          ? 'rgba(202, 224, 243, 0.9)'
                          : 'rgba(181, 210, 234, 0.92)'
                        : isAltBg
                          ? 'linear-gradient(160deg, #FDF9F2 0%, #F4E8D7 100%)'
                          : 'linear-gradient(160deg, #F6ECDC 0%, #EAD9C2 100%)',
                    boxShadow: isPopping
                      ? 'inset 0 0 12px rgba(246,196,69,0.75), 0 0 8px rgba(246,196,69,0.45)'
                      : conv && !crate
                        ? 'inset 0 0 0 1.4px rgba(84,136,182,0.55)'
                        : 'inset 0 1px 0 rgba(255,255,255,0.92), inset 0 -1.5px 3px rgba(108,76,44,0.14)',
                  }}
                >
                  {conv && !crate && (
                    <span className="pointer-events-none absolute inset-x-0 bottom-0.5 flex items-center justify-center opacity-65 z-0">
                      {conv.direction === 'left' ? (
                        <ChevronLeft className="w-2.5 h-2.5 text-[#3B6D96]" />
                      ) : (
                        <ChevronRight className="w-2.5 h-2.5 text-[#3B6D96]" />
                      )}
                    </span>
                  )}

                  {crate && (
                    <div
                      data-testid={`crate-${crate.furnitureId}`}
                      className="absolute inset-0 rounded-[9px] pointer-events-none overflow-hidden"
                    >
                      <BlueprintCrateFrame
                        hp={crate.hp}
                        maxHp={crate.maxHp}
                        isReplayToken={crate.isReplayToken}
                      />
                    </div>
                  )}

                  {stone ? (
                    <button
                      type="button"
                      data-testid={`stone-${r}-${c}`}
                      aria-label={`${t.stones} ${stone.hp} ${t.hpShort} r${r + 1} c${c + 1}`}
                      onClick={() => {
                        if (hammerActive) void triggerHammerAt({ row: r, col: c });
                      }}
                      className={`w-full h-full flex items-center justify-center ${
                        hammerActive ? 'cursor-crosshair hover:scale-105' : 'cursor-default'
                      }`}
                    >
                      <StoneBlocker hp={stone.hp} maxHp={stone.maxHp} />
                    </button>
                  ) : (
                    tile && (
                      <button
                        type="button"
                        data-testid={`tile-${r}-${c}`}
                        data-color={tile.color}
                        data-element={getElementForColor(tile.color)}
                        data-special={tile.special}
                        data-chained={(tile.chainHp ?? 0) > 0 ? 'true' : 'false'}
                        aria-label={`${
                          lang === 'tr' ? GEM_META[tile.color].labelTr : GEM_META[tile.color].label
                        } r${r + 1} c${c + 1}`}
                        onPointerDown={(e) => handleTilePointerDown(r, c, e)}
                        onPointerMove={handleTilePointerMove}
                        onPointerUp={() => handleTilePointerUp(r, c)}
                        onPointerCancel={() => {
                          dragStartRef.current = null;
                        }}
                        style={{
                          transform: offset
                            ? `translate3d(${offset.x}%, ${offset.y}%, 0)`
                            : undefined,
                          transition: offset
                            ? `transform ${MOTION_DURATIONS.swapMs}ms ${MOTION_EASE.springSoft}`
                            : 'transform 120ms ease-out',
                          ['--drop-y' as string]: tile.isNew
                            ? `${computeDropOffsetPct(tile.fallDistance ?? 1)}%`
                            : undefined,
                          ['--dur' as string]: tile.isNew
                            ? `${computeFallDropDuration(tile.fallDistance ?? 1)}ms`
                            : isPopping
                              ? `${MOTION_DURATIONS.matchClearMs}ms`
                              : undefined,
                          ['--delay' as string]: tile.isNew
                            ? `${computeTileStaggerMs(r, c, MOTION_DURATIONS.gravityStaggerMs, 80)}ms`
                            : isPopping
                              ? `${computeTileStaggerMs(r, c, MOTION_DURATIONS.clearStaggerMs, 48)}ms`
                              : undefined,
                        }}
                        className={`relative z-10 focus-visible:outline-2 focus-visible:outline-white rounded-[9px] ${
                          hammerActive || paintbrushActive
                            ? 'cursor-crosshair hover:scale-105'
                            : 'cursor-pointer active:scale-[1.06] active:-translate-y-0.5'
                        } ${
                          crate
                            ? 'w-[68%] h-[68%] bg-[#FFFDF8]/45 rounded-[8px] shadow-[0_1px_2px_rgba(92,64,34,0.18)]'
                            : 'w-[94%] h-[94%]'
                        } ${isPopping ? 'anim-tile-pop' : ''} ${
                          isInvalid ? 'anim-invalid-shake' : ''
                        } ${tile.isNew ? 'anim-tile-spawn' : ''}`}
                      >
                        <GemTile
                          color={tile.color}
                          special={tile.special}
                          selected={isSelected}
                          hinted={isHinted}
                          chained={(tile.chainHp ?? 0) > 0}
                        />
                      </button>
                    )
                  )}

                  {crate && (
                    <div className="pointer-events-none absolute -top-1 -right-1 z-20 flex items-center justify-center w-[19px] h-[19px] rounded-full bg-[#FFF4CF] text-[#6B471A] border-[1.5px] border-[#A87A42] shadow-xs">
                      {crate.hp > 1 ? (
                        <span className="text-[10px] font-display font-extrabold leading-none tabular-nums">
                          {crate.hp}
                        </span>
                      ) : furn ? (
                        <Package className="w-2.5 h-2.5 stroke-[2.6]" />
                      ) : (
                        <Sparkles className="w-2.5 h-2.5" />
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Blaster Beams Layer */}
        <div className="pointer-events-none absolute inset-1.5 overflow-hidden rounded-[16px] z-30">
          {beams.map((beam) => {
            const colorHex = GEM_META[beam.color].color;
            if (beam.type === 'row') {
              const topPct = ((beam.index + 0.5) / level.rows) * 100;
              return (
                <div
                  key={beam.id}
                  style={{
                    top: `${topPct}%`,
                    background: `linear-gradient(90deg, transparent, ${colorHex}CC, ${MOTION_PALETTE.sparkCream}, ${colorHex}CC, transparent)`,
                    boxShadow: `0 0 12px ${colorHex}77`,
                  }}
                  className="absolute left-0 right-0 h-5 -translate-y-1/2 rounded-full anim-beam-x"
                />
              );
            }
            const leftPct = ((beam.index + 0.5) / level.cols) * 100;
            return (
              <div
                key={beam.id}
                style={{
                  left: `${leftPct}%`,
                  background: `linear-gradient(180deg, transparent, ${colorHex}CC, ${MOTION_PALETTE.sparkCream}, ${colorHex}CC, transparent)`,
                  boxShadow: `0 0 12px ${colorHex}77`,
                }}
                className="absolute top-0 bottom-0 w-5 -translate-x-1/2 rounded-full anim-beam-y"
              />
            );
          })}
        </div>

        {/* Pop Particles & Warm Sparkle Bursts Layer */}
        <div className="pointer-events-none absolute inset-0 overflow-visible z-40">
          {particles.map((p) => (
            <span
              key={p.id}
              style={{
                left: p.x,
                top: p.y,
                width: p.size,
                height: p.size,
                backgroundColor: p.color,
                clipPath: p.sparkle
                  ? 'polygon(50% 0%, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0% 50%, 38% 38%)'
                  : undefined,
                boxShadow: p.sparkle ? '0 0 6px rgba(218, 168, 66, 0.58)' : undefined,
                ['--tx' as string]: `${p.tx}px`,
                ['--ty' as string]: `${p.ty}px`,
                ['--dur' as string]: `${MOTION_DURATIONS.particleMs}ms`,
              }}
              className={`absolute anim-particle -translate-x-1/2 -translate-y-1/2 ${
                p.sparkle ? '' : 'rounded-full shadow-xs'
              }`}
            />
          ))}
        </div>

        {/* Floating Score / Bonus Popups */}
        <div className="pointer-events-none absolute inset-0 overflow-visible z-50">
          {floatingTexts.map((f) => (
            <span
              key={f.id}
              style={{
                left: f.x,
                top: f.y,
                color: f.color,
                textShadow: '0 1.5px 0 rgba(255,253,249,0.95), 0 2px 6px rgba(82,54,26,0.28)',
              }}
              className={`absolute font-display font-black whitespace-nowrap anim-float-score tabular-nums ${
                f.big ? 'text-[17px]' : 'text-[14px]'
              }`}
            >
              {f.text}
            </span>
          ))}
        </div>

        {/* Cozy Room Bonus Burst Overlay */}
        {fusionOverlay && (
          <div
            data-testid="elemental-fusion-banner"
            className="pointer-events-none absolute inset-0 z-50 flex flex-col items-center justify-center p-4 anim-fusion-burst"
          >
            {fusionOverlay.fusion.isNexusChest ? (
              <div className="relative flex flex-col items-center justify-center">
                <svg
                  viewBox="0 0 220 180"
                  className="w-[200px] h-[160px] drop-shadow-[0_6px_14px_rgba(120,84,42,0.32)]"
                  aria-hidden="true"
                >
                  <path
                    d="M18 22 Q68 28 96 76"
                    fill="none"
                    stroke="#E46C5C"
                    strokeWidth="10"
                    strokeLinecap="round"
                    opacity="0.85"
                  />
                  <path
                    d="M202 22 Q152 28 124 76"
                    fill="none"
                    stroke="#88BCE2"
                    strokeWidth="10"
                    strokeLinecap="round"
                    opacity="0.85"
                  />
                  <path
                    d="M24 156 Q72 132 96 102"
                    fill="none"
                    stroke="#6AA855"
                    strokeWidth="9"
                    strokeLinecap="round"
                    opacity="0.85"
                  />
                  <path
                    d="M196 156 Q148 132 124 102"
                    fill="none"
                    stroke="#C29FDB"
                    strokeWidth="9"
                    strokeLinecap="round"
                    opacity="0.85"
                  />
                  <circle cx="110" cy="88" r="44" fill="rgba(255, 240, 178, 0.72)" />
                  <rect
                    x="74"
                    y="64"
                    width="72"
                    height="48"
                    rx="10"
                    fill="#E5C294"
                    stroke="#8A6038"
                    strokeWidth="3.8"
                  />
                  <rect
                    x="81"
                    y="71"
                    width="58"
                    height="34"
                    rx="5"
                    fill="#F3DAB4"
                    stroke="#A7794B"
                    strokeWidth="2"
                  />
                  <path
                    d="M110 77 L113.8 84.8 L122.4 86 L116.2 92 L117.7 100.4 L110 96.4 L102.3 100.4 L103.8 92 L97.6 86 L106.2 84.8 Z"
                    fill="#F6C244"
                    stroke="#9F681A"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                </svg>
                <div className="-mt-36 px-3.5 py-1 rounded-full bg-[#FFFDF9]/95 border-[1.8px] border-[#D6B07B] text-[#7D4D1E] font-display text-sm font-black tracking-wide shadow-md text-center">
                  {lang === 'tr' ? fusionOverlay.fusion.titleTr : fusionOverlay.fusion.titleEn}
                </div>
                <div className="mt-20 px-3 py-0.5 rounded-full bg-[#FFF5D6]/95 border border-[#D6B07B] text-[#7D4D1E] font-display text-base font-black shadow-sm tabular-nums">
                  +
                  {fusionOverlay.fusion.bonusPoints.toLocaleString(
                    lang === 'tr' ? 'tr-TR' : 'en-US'
                  )}{' '}
                  {t.fusionWord}
                </div>
              </div>
            ) : (
              <div className="px-4 py-2 rounded-2xl bg-[#FFFDF9]/95 border-[1.8px] border-[#D8B584] shadow-lg text-center">
                <div className="font-display text-sm font-black text-[#8F591E] tracking-wide">
                  {lang === 'tr' ? fusionOverlay.fusion.titleTr : fusionOverlay.fusion.titleEn}
                </div>
                <div className="font-display text-xs font-extrabold text-[#5E4531] tabular-nums">
                  +
                  {fusionOverlay.fusion.bonusPoints.toLocaleString(
                    lang === 'tr' ? 'tr-TR' : 'en-US'
                  )}{' '}
                  {t.fusionWord}
                </div>
              </div>
            )}
          </div>
        )}

        {shufflingNotice && (
          <div className="absolute inset-0 z-50 rounded-[20px] bg-[#F7EFE3]/75 flex items-center justify-center pointer-events-none">
            <div className="px-5 py-2.5 rounded-2xl bg-[#FFFDF9] border-[2px] border-[#D6B07B] text-[#6E4922] font-display font-extrabold text-sm shadow-lg">
              {t.shuffling}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
