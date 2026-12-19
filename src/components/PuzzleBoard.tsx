import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Hammer, Package, Sparkles } from 'lucide-react';
import { gameAudio } from '../game/audio';
import { GEM_META, getFurnitureById } from '../game/catalog';
import { getT } from '../game/i18n';
import {
  applyGravityAndRefill,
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
  getSpecialSwapBlast,
  isAdjacent,
  parseCellKey,
  shiftConveyorRows,
  shuffleGrid,
} from '../game/matchEngine';
import {
  CellCoord,
  ConveyorDef,
  CrateState,
  GemColor,
  Language,
  LevelDef,
  SpecialType,
  StoneState,
  Tile,
} from '../game/types';
import { BlueprintCrateFrame, GemTile, StoneBlocker } from './GemTile';

interface Particle {
  id: number;
  x: number;
  y: number;
  tx: number;
  ty: number;
  color: string;
  size: number;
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
  grid: (Tile | null)[][];
  crates: CrateState[];
  stones: StoneState[];
  disabled: boolean;
  hammerActive: boolean;
  movesLeft: number;
  streak: number;
  shuffleTrigger: number;
  onGridChange: (nextGrid: (Tile | null)[][]) => void;
  onCratesChange: (nextCrates: CrateState[]) => void;
  onStonesChange: (nextStones: StoneState[]) => void;
  onMoveUsed: () => void;
  onHammerUsed: () => void;
  onScoreAdd: (points: number) => void;
  onStreakChange: (hadMatch: boolean) => void;
  onFurnitureDiscovered: (furnitureId: string, isReplayToken: boolean, originRect: DOMRect) => void;
  onTurnSettled: (finalCrates: CrateState[], finalMoves: number, finalScoreDelta: number) => void;
}

let fxIdCounter = 1;

export function PuzzleBoard({
  lang,
  level,
  grid,
  crates,
  stones,
  disabled,
  hammerActive,
  movesLeft,
  streak,
  shuffleTrigger,
  onGridChange,
  onCratesChange,
  onStonesChange,
  onMoveUsed,
  onHammerUsed,
  onScoreAdd,
  onStreakChange,
  onFurnitureDiscovered,
  onTurnSettled,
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
    if (shuffleTrigger > prevShuffleRef.current && !busyRef.current && !disabled) {
      prevShuffleRef.current = shuffleTrigger;
      const myEpoch = ++runEpochRef.current;
      busyRef.current = true;
      void (async () => {
        setShufflingNotice(true);
        gameAudio.playBooster();
        await sleep(320);
        if (!mountedRef.current || myEpoch !== runEpochRef.current) return;
        const blocked = buildBlockedSet(holeSet, stonesRef.current);
        const next = shuffleGrid(gridRef.current, level.numColors, Math.random, blocked);
        onGridChange(next);
        gridRef.current = next;
        setShufflingNotice(false);
        busyRef.current = false;
      })();
    }
  }, [shuffleTrigger, disabled, holeSet, level.numColors, onGridChange, sleep]);

  const scheduleHintTimer = useCallback(() => {
    if (idleTimerRef.current !== null) window.clearTimeout(idleTimerRef.current);
    if (disabled || busyRef.current || hammerActive) return;
    idleTimerRef.current = window.setTimeout(() => {
      if (!mountedRef.current || disabled || busyRef.current) return;
      const blocked = buildBlockedSet(holeSet, stonesRef.current);
      const move = findValidMove(gridRef.current, blocked);
      if (move) {
        setHintKeys(
          new Set([cellKey(move[0].row, move[0].col), cellKey(move[1].row, move[1].col)])
        );
      }
    }, 4500);
  }, [disabled, hammerActive, holeSet]);

  const resetHintTimer = useCallback(() => {
    setHintKeys(new Set());
    scheduleHintTimer();
  }, [scheduleHintTimer]);

  useEffect(() => {
    scheduleHintTimer();
    return () => {
      if (idleTimerRef.current !== null) window.clearTimeout(idleTimerRef.current);
    };
  }, [grid, disabled, hammerActive, scheduleHintTimer]);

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
        if (count >= 14) break;
        const { row, col } = parseCellKey(k);
        const tile = gridRef.current[row]?.[col];
        const baseColor = colorOverride ?? (tile ? GEM_META[tile.color].color : '#FBBF24');
        const cx = (col + 0.5) * cellW;
        const cy = (row + 0.5) * cellH;
        const perTile = keys.size > 8 ? 3 : 4;
        for (let i = 0; i < perTile; i++) {
          const angle = (Math.PI * 2 * i) / perTile + Math.random() * 0.6;
          const dist = 22 + Math.random() * 32;
          created.push({
            id: fxIdCounter++,
            x: cx,
            y: cy,
            tx: Math.cos(angle) * dist,
            ty: Math.sin(angle) * dist,
            color: i % 2 === 0 ? baseColor : '#FFFFFF',
            size: 5 + Math.random() * 4,
          });
        }
        count++;
      }

      setParticles((prev) => [...prev.slice(-36), ...created]);
      const ids = new Set(created.map((p) => p.id));
      scheduleTimeout(() => {
        setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
      }, 500);
    },
    [level.cols, level.rows, scheduleTimeout]
  );

  const spawnFloatingText = useCallback(
    (coord: CellCoord, text: string, color = '#0F172A', big = false) => {
      const boardEl = boardRef.current;
      if (!boardEl) return;
      const rect = boardEl.getBoundingClientRect();
      const x = ((coord.col + 0.5) / level.cols) * rect.width;
      const y = ((coord.row + 0.35) / level.rows) * rect.height;
      const id = fxIdCounter++;
      setFloatingTexts((prev) => [...prev.slice(-8), { id, x, y, text, color, big }]);
      scheduleTimeout(() => {
        setFloatingTexts((prev) => prev.filter((f) => f.id !== id));
      }, 880);
    },
    [level.cols, level.rows, scheduleTimeout]
  );

  const triggerShake = useCallback(() => {
    setShakeBoard(true);
    scheduleTimeout(() => {
      setShakeBoard(false);
    }, 320);
  }, [scheduleTimeout]);

  const flashBeams = useCallback(
    (newBeams: Array<{ type: 'row' | 'col'; index: number; color: GemColor }>) => {
      if (newBeams.length === 0) return;
      const mapped = newBeams.map((b) => ({ ...b, id: fxIdCounter++ }));
      const ids = new Set(mapped.map((b) => b.id));
      setBeams((prev) => [...prev, ...mapped]);
      scheduleTimeout(() => {
        setBeams((prev) => prev.filter((b) => !ids.has(b.id)));
      }, 330);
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
          spawnParticlesForCells(new Set([k]), '#CBD5E1');
          spawnFloatingText({ row, col }, t.unlockedToast, '#334155');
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
          spawnParticlesForCells(new Set([cellKey(crate.row, crate.col)]), '#F59E0B');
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
            '#B45309',
            true
          );
          return { ...crate, hp: 0, opened: true };
        }
        gameAudio.playCrateCrack();
        spawnParticlesForCells(new Set([cellKey(crate.row, crate.col)]), '#FBBF24');
        spawnFloatingText({ row: crate.row, col: crate.col }, t.crackToast, '#D97706');
        return { ...crate, hp: nextHp };
      });

      const impactedStoneIds = findImpactedStoneIds(workingStones, clearedKeys);
      let stonesClearedCount = 0;
      const nextStones = workingStones.map((stone) => {
        if (!impactedStoneIds.includes(stone.id) || stone.cleared) return stone;
        const nextHp = stone.hp - 1;
        gameAudio.playStoneCrack();
        spawnParticlesForCells(new Set([cellKey(stone.row, stone.col)]), '#64748B');
        if (nextHp <= 0) {
          stonesClearedCount++;
          spawnFloatingText({ row: stone.row, col: stone.col }, t.smashToast, '#475569');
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
              await sleep(230);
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
        const clearedKeys = expanded.clearedKeys;

        if (expanded.beams.length > 0) {
          gameAudio.playSpecialBlaster();
          flashBeams(expanded.beams);
        } else {
          gameAudio.playMatch(comboDepth);
        }

        if (maxMatchSize >= 4 || comboDepth >= 2 || expanded.beams.length > 0) {
          triggerShake();
        }

        setPoppingKeys(new Set(clearedKeys));
        spawnParticlesForCells(clearedKeys);

        const haz = applyHazardDamage(workingCrates, workingStones, workingGrid, clearedKeys);
        workingCrates = haz.nextCrates;
        workingStones = haz.nextStones;
        onCratesChange(workingCrates);
        onStonesChange(workingStones);
        cratesRef.current = workingCrates;
        stonesRef.current = workingStones;

        const pts = calculateMatchScore(
          clearedKeys.size,
          comboDepth,
          haz.openedCount,
          haz.stonesClearedCount,
          activeStreakMultiplier
        );
        totalScoreDelta += pts;
        onScoreAdd(pts);

        const firstGroup = groups[0];
        const tag =
          activeStreakMultiplier > 1
            ? `${activeStreakMultiplier}× +${pts}`
            : comboDepth > 1
              ? `${comboDepth}× +${pts}`
              : `+${pts}`;
        spawnFloatingText(
          firstGroup.anchor,
          tag,
          comboDepth > 1 || activeStreakMultiplier > 1 ? '#059669' : '#0F172A',
          maxMatchSize >= 4 || comboDepth >= 2
        );

        await sleep(comboDepth >= 2 || maxMatchSize >= 4 ? 225 : 185);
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
            sp.special === 'rainbow' ? 'RAINBOW!' : 'BLASTER!',
            sp.special === 'rainbow' ? '#7C3AED' : '#2563EB',
            true
          );
        }

        setPoppingKeys(new Set());
        const blocked = buildBlockedSet(holeSet, workingStones);
        workingGrid = applyGravityAndRefill(workingGrid, level.numColors, Math.random, blocked);
        onGridChange(workingGrid);
        gridRef.current = workingGrid;
        await sleep(230);
        if (!mountedRef.current || myEpoch !== runEpochRef.current) return;
      }

      const finalBlocked = buildBlockedSet(holeSet, workingStones);
      if (!findValidMove(workingGrid, finalBlocked)) {
        setShufflingNotice(true);
        await sleep(360);
        if (!mountedRef.current || myEpoch !== runEpochRef.current) return;
        const shuffled = shuffleGrid(workingGrid, level.numColors, Math.random, finalBlocked);
        onGridChange(shuffled);
        gridRef.current = shuffled;
        setShufflingNotice(false);
      }

      busyRef.current = false;
      onStreakChange(matchedThisTurn);
      onTurnSettled(workingCrates, remainingMoves, totalScoreDelta);
    },
    [
      applyHazardDamage,
      flashBeams,
      holeSet,
      level.conveyors,
      level.numColors,
      onCratesChange,
      onGridChange,
      onScoreAdd,
      onStonesChange,
      onStreakChange,
      onTurnSettled,
      sleep,
      spawnFloatingText,
      spawnParticlesForCells,
      triggerShake,
    ]
  );

  const triggerHammerAt = useCallback(
    async (coord: CellCoord) => {
      if (busyRef.current || disabled || holeSet.has(cellKey(coord.row, coord.col))) return;
      const myEpoch = ++runEpochRef.current;
      busyRef.current = true;
      onHammerUsed();
      gameAudio.playHammer();
      triggerShake();

      const key = cellKey(coord.row, coord.col);
      const workingGrid = cloneGrid(gridRef.current);
      const expanded = expandSpecialClears(workingGrid, new Set<string>([key]));
      if (expanded.beams.length > 0) flashBeams(expanded.beams);

      setPoppingKeys(new Set(expanded.clearedKeys));
      spawnParticlesForCells(expanded.clearedKeys, '#F59E0B');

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
      spawnFloatingText(coord, `${t.smashToast} +${pts}`, '#D97706', true);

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
      triggerShake,
    ]
  );

  const attemptSwap = useCallback(
    async (a: CellCoord, b: CellCoord) => {
      if (busyRef.current || disabled || !isAdjacent(a, b) || movesRef.current <= 0) return;
      const currentGrid = gridRef.current;
      const blocked = buildBlockedSet(holeSet, stonesRef.current);
      if (!canSwapCells(currentGrid, blocked, a, b)) {
        gameAudio.playInvalid();
        setInvalidKeys(new Set([cellKey(a.row, a.col), cellKey(b.row, b.col)]));
        scheduleTimeout(() => {
          setInvalidKeys(new Set());
        }, 250);
        return;
      }

      const myEpoch = ++runEpochRef.current;
      busyRef.current = true;
      setSelected(null);
      setHintKeys(new Set());
      gameAudio.playSwap();

      // CRITICAL v3 FIX: Every valid orthogonal swap attempt consumes 1 move!
      onMoveUsed();
      const remainingMoves = Math.max(0, movesRef.current - 1);

      const dx = (b.col - a.col) * 100;
      const dy = (b.row - a.row) * 100;
      setSwapOffset({
        [cellKey(a.row, a.col)]: { x: dx, y: dy },
        [cellKey(b.row, b.col)]: { x: -dx, y: -dy },
      });
      await sleep(150);
      if (!mountedRef.current || myEpoch !== runEpochRef.current) return;

      const specialBlast = getSpecialSwapBlast(currentGrid, a, b);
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
        await sleep(250);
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

        busyRef.current = false;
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
        spawnFloatingText(b, specialBlast.comboLabel, '#7C3AED', true);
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
    },
    [
      applyHazardDamage,
      disabled,
      flashBeams,
      holeSet,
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
    if (!start || start.fired || disabled || busyRef.current || hammerActive) return;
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
    if (disabled || busyRef.current || hammerActive) return;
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
    <div className="relative flex-1 min-w-0 max-w-[366px] pr-0.5">
      {hammerActive && (
        <div className="absolute -top-7 left-1/2 -translate-x-1/2 z-40 px-3 py-1 rounded-full bg-amber-400 border-[2px] border-amber-900 text-amber-950 text-[11px] font-display font-extrabold flex items-center gap-1.5 shadow-md whitespace-nowrap anim-hammer-pulse pointer-events-none">
          <Hammer className="w-3.5 h-3.5" />
          {t.tapToSmash}
        </div>
      )}

      <div
        ref={boardRef}
        data-testid="puzzle-board"
        className={`relative aspect-square w-full rounded-[22px] p-1.5 touch-none select-none casa-panel ${
          shakeBoard ? 'anim-board-shake' : ''
        } ${hammerActive ? 'ring-4 ring-[#E5AA3C]/80' : ''}`}
        style={{
          background: 'linear-gradient(155deg, #DECDB6 0%, #C5B095 100%)',
        }}
      >
        <div
          className="relative w-full h-full grid gap-[3px]"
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
              className="pointer-events-none absolute inset-x-0 z-20 rounded-lg border-[1.8px] border-[#3F7E89]/70 bg-[#92C5CD]/22"
              style={{
                top: `${(conv.row / level.rows) * 100}%`,
                height: `${(1 / level.rows) * 100}%`,
              }}
            >
              <span className="absolute -left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-6 rounded-l-full bg-[#3D8F8F] border-[1.8px] border-r-0 border-[#1D4D4F] text-white shadow flex items-center justify-center">
                {conv.direction === 'left' ? (
                  <ChevronLeft className="w-3 h-3 stroke-[3]" />
                ) : (
                  <ChevronRight className="w-3 h-3 stroke-[3]" />
                )}
              </span>
              <span className="absolute -right-3.5 top-1/2 -translate-y-1/2 w-3.5 h-6 rounded-r-full bg-[#3D8F8F] border-[1.8px] border-l-0 border-[#1D4D4F] text-white shadow flex items-center justify-center">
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
                return <div key={`hole-${r}-${c}`} className="rounded-[10px]" aria-hidden="true" />;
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
                  className="relative rounded-[12px] overflow-visible flex items-center justify-center z-10"
                  style={{
                    background:
                      conv && !crate
                        ? isAltBg
                          ? 'rgba(220, 238, 240, 0.92)'
                          : 'rgba(195, 224, 228, 0.86)'
                        : isAltBg
                          ? '#F7EFE3'
                          : '#ECE1D1',
                    boxShadow:
                      conv && !crate
                        ? 'inset 0 0 0 1.4px rgba(52,115,126,0.34)'
                        : 'inset 0 2px 3px rgba(68,50,34,0.12)',
                  }}
                >
                  {conv && !crate && (
                    <span className="pointer-events-none absolute inset-x-0 bottom-0.5 flex items-center justify-center opacity-55 z-0">
                      {conv.direction === 'left' ? (
                        <ChevronLeft className="w-2.5 h-2.5 text-[#2C6B74]" />
                      ) : (
                        <ChevronRight className="w-2.5 h-2.5 text-[#2C6B74]" />
                      )}
                    </span>
                  )}

                  {crate && (
                    <div
                      data-testid={`crate-${crate.furnitureId}`}
                      className="absolute inset-0 rounded-[12px] pointer-events-none overflow-hidden"
                    >
                      <BlueprintCrateFrame hp={crate.hp} maxHp={crate.maxHp} />
                    </div>
                  )}

                  {stone ? (
                    <button
                      type="button"
                      data-testid={`stone-${r}-${c}`}
                      aria-label={`${t.stones} ${stone.hp} HP r${r + 1} c${c + 1}`}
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
                          transform: offset ? `translate(${offset.x}%, ${offset.y}%)` : undefined,
                          transition: offset
                            ? 'transform 150ms cubic-bezier(0.22, 1.2, 0.36, 1)'
                            : undefined,
                        }}
                        className={`relative z-10 focus-visible:outline-2 focus-visible:outline-slate-900 rounded-[12px] ${
                          hammerActive ? 'cursor-crosshair hover:scale-105' : 'cursor-pointer'
                        } ${crate ? 'w-[78%] h-[78%]' : 'w-[94%] h-[94%]'} ${
                          isPopping ? 'anim-tile-pop' : ''
                        } ${isInvalid ? 'anim-invalid-shake' : ''} ${
                          tile.isNew ? 'anim-tile-spawn' : ''
                        }`}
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
                    <div className="pointer-events-none absolute -top-1 -right-1 z-20 flex items-center justify-center w-[20px] h-[20px] rounded-full bg-[#E5AA3C] text-[#4E320C] border-[1.8px] border-[#6E471E] shadow-sm">
                      {crate.hp > 1 ? (
                        <span className="text-[10px] font-display font-extrabold leading-none tabular-nums">
                          {crate.hp}
                        </span>
                      ) : furn ? (
                        <Package className="w-2.5 h-2.5 stroke-[2.8]" />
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
                    background: `linear-gradient(90deg, transparent, ${colorHex}, #FFFFFF, ${colorHex}, transparent)`,
                    boxShadow: `0 0 18px ${colorHex}`,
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
                  background: `linear-gradient(180deg, transparent, ${colorHex}, #FFFFFF, ${colorHex}, transparent)`,
                  boxShadow: `0 0 18px ${colorHex}`,
                }}
                className="absolute top-0 bottom-0 w-5 -translate-x-1/2 rounded-full anim-beam-y"
              />
            );
          })}
        </div>

        {/* Pop Particles Layer */}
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
                ['--tx' as string]: `${p.tx}px`,
                ['--ty' as string]: `${p.ty}px`,
              }}
              className="absolute rounded-full shadow-sm anim-particle -translate-x-1/2 -translate-y-1/2"
            />
          ))}
        </div>

        {/* Floating Score / Bonus Popups */}
        <div className="pointer-events-none absolute inset-0 overflow-visible z-50">
          {floatingTexts.map((f) => (
            <span
              key={f.id}
              style={{ left: f.x, top: f.y, color: f.color }}
              className={`absolute font-display font-extrabold whitespace-nowrap drop-shadow-[0_2px_3px_rgba(255,255,255,0.95)] anim-float-score tabular-nums ${
                f.big ? 'text-[16px]' : 'text-[13px]'
              }`}
            >
              {f.text}
            </span>
          ))}
        </div>

        {shufflingNotice && (
          <div className="absolute inset-0 z-50 rounded-[20px] bg-slate-900/55 backdrop-blur-xs flex items-center justify-center pointer-events-none">
            <div className="px-5 py-2.5 rounded-2xl bg-amber-400 border-[2.5px] border-amber-900 text-amber-950 font-display font-extrabold text-sm shadow-xl">
              {t.shuffling}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
