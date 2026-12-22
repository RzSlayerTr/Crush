import { useEffect } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  Crown,
  Lock,
  Move,
  SkipForward,
  Sparkles,
  X,
} from 'lucide-react';
import { getMechanicEntry } from '../game/mechanics';
import { CellCoord, IntroMechanic, Language } from '../game/types';
import { BlueprintCrateFrame, GemTile, GemTileDefs, StoneBlocker } from './GemTile';

export type TutorialCoachPhase = 'explain' | 'practice' | 'success';

/**
 * Genuine in-game asset preview composed directly from Tile & Style's actual
 * board tile, crate, stone, frost, ivy, conveyor, and scroll components.
 */
export function MechanicGlyph({
  id,
  size = 76,
  includeDefs = false,
}: {
  id: IntroMechanic;
  size?: number;
  includeDefs?: boolean;
}) {
  const cellPad = Math.max(4, Math.round(size * 0.08));
  const innerSize = size - cellPad * 2;

  return (
    <div
      style={{ width: size, height: size }}
      className="relative shrink-0 select-none rounded-[14px] p-[4px] bg-gradient-to-br from-[#E7C69A] to-[#BD8B56] border-[2px] border-[#6E4927] shadow-[0_2.5px_0_rgba(84,54,26,0.34),inset_0_1px_0_rgba(255,248,232,0.75)] flex items-center justify-center overflow-hidden"
      aria-hidden="true"
    >
      {includeDefs && <GemTileDefs />}
      <div
        className="relative w-full h-full rounded-[9px] flex items-center justify-center overflow-visible"
        style={{
          background:
            id === 'frost'
              ? 'linear-gradient(155deg, #D9F2FB 0%, #9BD5EE 58%, #7AC2E3 100%)'
              : id === 'conveyor'
                ? 'linear-gradient(180deg, #CEE3F4 0%, #B4D3EC 100%)'
                : 'linear-gradient(160deg, #FFFBF3 0%, #EFE0C8 100%)',
          boxShadow:
            id === 'frost'
              ? 'inset 0 0 0 2px #4A92B8, inset 0 2px 4px rgba(255,255,255,0.9)'
              : id === 'ivy'
                ? 'inset 0 0 0 2px #4F8A42, inset 0 0 8px rgba(85,146,66,0.25)'
                : id === 'conveyor'
                  ? 'inset 0 0 0 1.6px #78A8CE'
                  : 'inset 0 1px 0 rgba(255,255,255,0.9), inset 0 -1.5px 3px rgba(108,76,44,0.14)',
        }}
      >
        {id === 'crates' && <BlueprintCrateFrame hp={1} maxHp={1} />}

        {id === 'lines' && (
          <div className="w-[88%] h-[88%]">
            <GemTile color="sapphire" special="line_h" />
          </div>
        )}

        {id === 'bomb' && (
          <div className="w-[88%] h-[88%]">
            <GemTile color="amber" special="bomb" />
          </div>
        )}

        {id === 'chains' && (
          <div className="w-[88%] h-[88%]">
            <GemTile color="ruby" special="none" chained chainHp={1} />
          </div>
        )}

        {id === 'stones' && <StoneBlocker hp={1} maxHp={1} />}

        {id === 'rainbow' && (
          <div className="w-[88%] h-[88%]">
            <GemTile color="amethyst" special="rainbow" />
          </div>
        )}

        {id === 'special_combo' && (
          <div className="relative w-full h-full flex items-center justify-center gap-0.5 px-0.5">
            <div style={{ width: innerSize * 0.45, height: innerSize * 0.45 }}>
              <GemTile color="sapphire" special="line_h" />
            </div>
            <div style={{ width: innerSize * 0.45, height: innerSize * 0.45 }}>
              <GemTile color="amber" special="bomb" />
            </div>
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-1 py-[1px] rounded-full bg-[#6E49C6] border border-white text-[8px] font-black text-white shadow">
              ↔
            </span>
          </div>
        )}

        {id === 'boss_pulse' && (
          <div className="w-full h-full flex flex-col items-center justify-center gap-0.5 bg-gradient-to-b from-[#FFF7E6] to-[#F4DEC0] rounded-[8px] border border-[#B8721E]/60">
            <span className="w-7 h-7 rounded-full bg-[#FFF2D6] border-2 border-[#B8721E] text-[#B8721E] flex items-center justify-center shadow-xs">
              <Crown className="w-4 h-4" />
            </span>
            <span className="px-1.5 py-[1px] rounded-full bg-[#B8721E] text-white text-[8.5px] font-display font-black leading-none tabular-nums">
              5 → 0
            </span>
          </div>
        )}

        {id === 'frost' && (
          <>
            <span
              className="pointer-events-none absolute inset-[2px] rounded-[7px] border border-white/80"
              style={{
                background:
                  'linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 48%, rgba(164,222,244,0.35) 100%)',
              }}
            />
            <div className="relative z-10 w-[80%] h-[80%]">
              <GemTile color="emerald" special="none" />
            </div>
            <span className="absolute -top-1 -left-1 z-20 w-4 h-4 rounded-full bg-[#3A81AA] border border-white text-white font-display text-[8.5px] font-black flex items-center justify-center shadow-xs">
              2
            </span>
          </>
        )}

        {id === 'ivy' && (
          <>
            <div className="relative z-10 w-[80%] h-[80%]">
              <GemTile color="amber" special="none" />
            </div>
            <svg
              viewBox="0 0 40 40"
              className="pointer-events-none absolute inset-0 w-full h-full z-20 overflow-visible"
            >
              <rect
                x="1.5"
                y="1.5"
                width="37"
                height="37"
                rx="7"
                fill="rgba(79, 138, 66, 0.14)"
                stroke="#497F3C"
                strokeWidth="2.3"
                strokeDasharray="6 3"
              />
              <path d="M1 8 Q5 2 11 4 Q6 9 1 8 Z" fill="#5FA04B" stroke="#2E5B24" strokeWidth="0.9" />
              <path d="M39 32 Q35 38 29 36 Q34 31 39 32 Z" fill="#5FA04B" stroke="#2E5B24" strokeWidth="0.9" />
              <circle cx="34" cy="6" r="2.3" fill="#7AC062" stroke="#2E5B24" strokeWidth="0.8" />
              <circle cx="6" cy="34" r="2.1" fill="#7AC062" stroke="#2E5B24" strokeWidth="0.8" />
            </svg>
          </>
        )}

        {id === 'delivery' && (
          <>
            <div className="relative z-10 w-[84%] h-[84%] -translate-y-0.5">
              <GemTile color="amber" special="none" isCollectible />
            </div>
            <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 z-20 px-1 py-[1px] rounded-full bg-[#F5C542] border border-[#7D5012] text-[#4A2B05] flex items-center justify-center shadow-xs">
              <ChevronDown className="w-2.5 h-2.5 stroke-[3.2]" />
            </span>
          </>
        )}

        {id === 'conveyor' && (
          <div className="relative w-full h-full flex items-center justify-center gap-0.5 px-1">
            <span className="absolute -left-1 top-1/2 -translate-y-1/2 w-2.5 h-4 rounded-l-full bg-[#92BDE0] border border-[#5884AA] text-[#284E70] flex items-center justify-center z-20">
              <ChevronRight className="w-2.5 h-2.5 stroke-[3]" />
            </span>
            <div style={{ width: innerSize * 0.42, height: innerSize * 0.42 }} className="z-10">
              <GemTile color="teal" special="none" />
            </div>
            <div style={{ width: innerSize * 0.42, height: innerSize * 0.42 }} className="z-10">
              <GemTile color="ruby" special="none" />
            </div>
            <span className="absolute -right-1 top-1/2 -translate-y-1/2 w-2.5 h-4 rounded-r-full bg-[#92BDE0] border border-[#5884AA] text-[#284E70] flex items-center justify-center z-20">
              <ChevronRight className="w-2.5 h-2.5 stroke-[3]" />
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

interface MechanicTutorialOverlayProps {
  lang: Language;
  mechanicId: IntroMechanic;
  phase: TutorialCoachPhase;
  targetCells: CellCoord[];
  suggestedMove?: [CellCoord, CellCoord];
  boardRows: number;
  focusTarget: 'board' | 'boss_banner';
  onStartPractice: () => void;
  onSkip: () => void;
  onComplete: () => void;
}

export function MechanicTutorialOverlay({
  lang,
  mechanicId,
  phase,
  targetCells,
  suggestedMove,
  boardRows,
  focusTarget,
  onStartPractice,
  onSkip,
  onComplete,
}: MechanicTutorialOverlayProps) {
  const entry = getMechanicEntry(mechanicId);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onSkip();
      } else if (e.key === 'Enter' && phase === 'explain') {
        e.preventDefault();
        onStartPractice();
      } else if (e.key === 'Enter' && phase === 'success') {
        e.preventDefault();
        onComplete();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onComplete, onSkip, onStartPractice, phase]);

  // Anchor opposite the active board targets so highlighted tiles stay 100% uncovered & clickable
  const anchorBottom = (() => {
    if (focusTarget === 'boss_banner') return true;
    const refCells = suggestedMove ?? targetCells;
    if (refCells.length === 0) return true;
    const avgRow = refCells.reduce((s, c) => s + c.row, 0) / refCells.length;
    return avgRow < boardRows / 2;
  })();

  const dockClass = anchorBottom
    ? 'bottom-[max(0.65rem,env(safe-area-inset-bottom))] items-end'
    : 'top-[max(0.65rem,env(safe-area-inset-top))] items-start';

  const traits = [
    {
      label: lang === 'tr' ? 'Kaydırılır' : 'Movable',
      active: entry.traits.canMove,
      icon: entry.traits.canMove ? <Move className="w-3 h-3" /> : <Lock className="w-3 h-3" />,
    },
    {
      label: lang === 'tr' ? 'Eşleşir' : 'Matchable',
      active: entry.traits.canMatch,
      icon: entry.traits.canMatch ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />,
    },
    {
      label: entry.traits.hitsLabel
        ? entry.traits.hitsLabel[lang]
        : lang === 'tr'
          ? 'Kırılır'
          : 'Clearable',
      active: entry.traits.canDestroy,
      icon: entry.traits.canDestroy ? <Sparkles className="w-3 h-3" /> : <X className="w-3 h-3" />,
    },
  ];

  return (
    <div
      className={`fixed inset-x-0 z-[95] pointer-events-none flex justify-center px-3 ${dockClass}`}
      role="region"
      aria-labelledby="mechanic-tutorial-title"
      data-testid="mechanic-tutorial-overlay"
      data-phase={phase}
      data-dock={anchorBottom ? 'bottom' : 'top'}
    >
      {phase === 'explain' && (
        <div className="pointer-events-auto w-full max-w-[392px] rounded-[22px] bg-[#FAF4EA]/98 border-[2.8px] border-[#4D3627] shadow-[0_14px_34px_rgba(38,24,14,0.44),inset_0_1.5px_0_rgba(255,255,255,0.9)] p-3.5 text-[#3F2A1D] motion-reduce:animate-none animate-[popIn_180ms_ease-out]">
          <GemTileDefs />
          <div className="flex items-start justify-between gap-2.5 mb-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <MechanicGlyph id={mechanicId} size={58} />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span
                    className="px-1.5 py-0.5 rounded-full text-[9px] font-extrabold tracking-wide uppercase text-white border border-[#3F2A1D]/25 whitespace-nowrap"
                    style={{ backgroundColor: entry.accentColor }}
                  >
                    {entry.shortBadge[lang]}
                  </span>
                  <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#9A7148]">
                    {lang === 'tr' ? `Adım 1/2 · Böl. ${entry.introLevel}` : `Step 1/2 · Lv ${entry.introLevel}`}
                  </span>
                </div>
                <h2
                  id="mechanic-tutorial-title"
                  className="font-display text-[17px] font-extrabold leading-tight text-[#3F2A1D] mt-0.5 truncate"
                >
                  {entry.title[lang]}
                </h2>
              </div>
            </div>
            <button
              type="button"
              onClick={onSkip}
              data-testid="mechanic-tutorial-skip"
              aria-label={lang === 'tr' ? 'Eğitimi atla' : 'Skip tutorial'}
              className="px-2 py-1 rounded-full bg-[#EFE4D4] hover:bg-[#E6D6C0] border border-[#4D3627]/25 text-[11px] font-extrabold text-[#5A3F2B] flex items-center gap-1 shrink-0 cursor-pointer active:scale-95"
            >
              <span>{lang === 'tr' ? 'Atla' : 'Skip'}</span>
              <SkipForward className="w-3 h-3" />
            </button>
          </div>

          <p className="text-[12.5px] font-semibold leading-snug text-[#4E3626] mb-1.5">
            {entry.summary[lang]}
          </p>

          <div className="rounded-xl bg-[#F0E5D3] border border-[#4D3627]/15 px-2.5 py-1.5 mb-2">
            <p className="text-[12px] font-bold leading-snug text-[#3F2A1D]">
              {entry.howToPlay[lang]}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-1.5 mb-2.5">
            {traits.map((tr) => (
              <div
                key={tr.label}
                className={`rounded-lg border px-1.5 py-1 flex items-center justify-center gap-1 text-center ${
                  tr.active
                    ? 'bg-[#E5F2E4] border-[#4A7C4A]/35 text-[#2C5A2C]'
                    : 'bg-[#EFE6DB] border-[#4D3627]/18 text-[#7D6654]'
                }`}
              >
                {tr.icon}
                <span className="text-[10px] font-extrabold leading-none">{tr.label}</span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={onStartPractice}
            data-testid="mechanic-tutorial-next"
            className="w-full py-2.5 rounded-2xl bg-[#559F6B] hover:bg-[#498D5D] active:translate-y-[1px] text-white font-display font-extrabold text-[14px] border-2 border-[#2C573A] shadow-[0_3px_0_#244A32] transition-transform flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>
              {entry.interactionMode === 'observe_turn'
                ? lang === 'tr'
                  ? 'Tahtada Dene'
                  : 'Try on Board'
                : lang === 'tr'
                  ? 'Hadi Dene!'
                  : 'Try It Now!'}
            </span>
            <ArrowRight className="w-4 h-4 stroke-[2.6]" />
          </button>
        </div>
      )}

      {phase === 'practice' && (
        <div
          data-testid="mechanic-tutorial-practice"
          className="pointer-events-auto w-full max-w-[392px] rounded-[20px] bg-[#FFFDF8]/97 border-[2.5px] border-[#4D3627] shadow-[0_10px_28px_rgba(38,24,14,0.34),inset_0_1.5px_0_rgba(255,255,255,0.95)] p-2.5 sm:p-3 text-[#3F2A1D] motion-reduce:animate-none animate-[popIn_150ms_ease-out]"
        >
          <GemTileDefs />
          <div className="flex items-center gap-2.5">
            <MechanicGlyph id={mechanicId} size={46} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#9A7148]">
                  {lang === 'tr' ? `Adım 2/2 · ${entry.title.tr}` : `Step 2/2 · ${entry.title.en}`}
                </span>
                <button
                  type="button"
                  onClick={onSkip}
                  data-testid="mechanic-tutorial-skip"
                  className="px-2 py-0.5 rounded-full bg-[#EFE4D4] hover:bg-[#E4D3BC] border border-[#4D3627]/25 text-[10.5px] font-extrabold text-[#5A3F2B] cursor-pointer shrink-0"
                >
                  {lang === 'tr' ? 'Atla' : 'Skip'}
                </button>
              </div>
              <p
                id="mechanic-tutorial-title"
                className="text-[12.5px] font-display font-extrabold leading-snug text-[#3A2416] mt-0.5"
              >
                {entry.actionPrompt[lang]}
              </p>
            </div>
          </div>
          {entry.interactionMode === 'observe_turn' && (
            <div className="mt-2 flex justify-end">
              <button
                type="button"
                onClick={onComplete}
                data-testid="mechanic-tutorial-dismiss"
                className="px-3 py-1 rounded-xl bg-[#559F6B] text-white text-[11.5px] font-display font-extrabold border border-[#2C573A] cursor-pointer"
              >
                {lang === 'tr' ? 'Anladım' : 'Got It'}
              </button>
            </div>
          )}
        </div>
      )}

      {phase === 'success' && (
        <div
          data-testid="mechanic-tutorial-success"
          className="pointer-events-auto w-full max-w-[392px] rounded-[20px] bg-[#E8F4E6] border-[2.5px] border-[#3C6E3B] shadow-[0_10px_28px_rgba(32,68,30,0.28)] p-3 text-[#224421] motion-reduce:animate-none animate-[popIn_150ms_ease-out]"
        >
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-full bg-[#4F8D4D] text-white flex items-center justify-center shrink-0 shadow-xs">
              <Check className="w-5 h-5 stroke-[3]" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 id="mechanic-tutorial-title" className="font-display text-[13.5px] font-extrabold leading-tight">
                {entry.title[lang]}
              </h2>
              <p className="text-[12px] font-bold leading-snug text-[#2D572B] mt-0.5">
                {entry.successPrompt[lang]}
              </p>
            </div>
            <button
              type="button"
              onClick={onComplete}
              data-testid="mechanic-tutorial-dismiss"
              className="px-3 py-1.5 rounded-xl bg-[#3D7A55] hover:bg-[#316345] text-white font-display font-extrabold text-[12px] border border-[#224A32] shrink-0 cursor-pointer"
            >
              {lang === 'tr' ? 'Devam Et' : 'Continue'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
