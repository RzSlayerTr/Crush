import { ArrowLeftRight, Lock, Play, RotateCcw, Star, X } from 'lucide-react';
import { HOUSES, LEVELS, getLevelTitle } from '../game/catalog';
import { getT } from '../game/i18n';
import { Language } from '../game/types';

interface LevelMapModalProps {
  lang: Language;
  highestLevelUnlocked: number;
  currentLevelIndex: number;
  completedLevelIds: number[];
  levelStars: Record<number, number>;
  levelBestScores: Record<number, number>;
  blueprintTokens: number;
  onSelectLevel: (levelIndex: number) => void;
  onClose: () => void;
}

/**
 * Scrollable 100-level progression map organized into 4 Houses / Chapters with quick-jump tabs
 * and cutaway diorama thumbnail banners.
 */
export function LevelMapModal({
  lang,
  highestLevelUnlocked,
  currentLevelIndex,
  completedLevelIds,
  levelStars,
  levelBestScores,
  blueprintTokens,
  onSelectLevel,
  onClose,
}: LevelMapModalProps) {
  const t = getT(lang);
  const completedSet = new Set(completedLevelIds);
  const totalStarsEarned = Object.values(levelStars).reduce((a, b) => a + b, 0);
  const maxStars = LEVELS.length * 3;

  const grouped = HOUSES.map((house) => {
    const levels = LEVELS.map((def, idx) => ({ def, idx })).filter(
      (x) => x.def.houseId === house.id
    );
    const houseStars = levels.reduce((acc, item) => acc + (levelStars[item.def.id] ?? 0), 0);
    return {
      house,
      levels,
      houseStars,
      houseMaxStars: levels.length * 3,
    };
  });

  const scrollToChapter = (houseId: string) => {
    const el = document.getElementById(`chapter-${houseId}`);
    if (el) el.scrollIntoView({ behavior: 'auto', block: 'start' });
  };

  return (
    <div
      data-testid="map-modal-backdrop"
      className="absolute inset-0 z-50 flex flex-col bg-[#2E231B]/65"
      onClick={onClose}
    >
      <div
        role="dialog"
        data-testid="map-modal"
        aria-label={t.levelsMap}
        className="relative flex flex-col w-full h-full bg-gradient-to-b from-[#F5EDE1] to-[#E9DEC9] anim-modal-pop"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 bg-[#FFFDF8] border-b-[2px] border-[#C9B7A0] shadow-xs">
          <div className="flex items-center justify-between px-4 pt-3 pb-2">
            <div>
              <h2 className="font-display text-xl font-extrabold text-[#3A2F26] leading-tight">
                {t.levelsMap}
              </h2>
              <div className="flex items-center gap-2 text-xs font-bold text-[#75614F] mt-0.5 tabular-nums">
                <span className="inline-flex items-center gap-1 text-[#A46E1B]">
                  <Star className="w-3.5 h-3.5 fill-[#E5AA3C] text-[#7F5414]" />
                  {totalStarsEarned}/{maxStars} {t.stars}
                </span>
                <span>·</span>
                <span className="text-[#665444]">{LEVELS.length}</span>
                {blueprintTokens > 0 && (
                  <>
                    <span>·</span>
                    <span className="text-[#3D7A55]">
                      {blueprintTokens} {t.tokens}
                    </span>
                  </>
                )}
              </div>
            </div>
            <button
              type="button"
              aria-label={t.cancel}
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-[#EFE6D8] hover:bg-[#E2D4C0] border-[2px] border-[#78624E] flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5 text-[#3A2F26]" />
            </button>
          </div>

          {/* Chapter quick-jump tabs */}
          <div className="grid grid-cols-4 gap-1.5 px-3 pb-2.5">
            {grouped.map(({ house }) => (
              <button
                key={`jump-${house.id}`}
                type="button"
                onClick={() => scrollToChapter(house.id)}
                className="h-8 px-1.5 rounded-xl bg-[#F2E8D8] hover:bg-[#E7D8C2] border-[1.5px] border-[#C9B7A0] text-[10px] font-display font-extrabold text-[#4A3A2D] tabular-nums flex items-center justify-center gap-1 cursor-pointer truncate"
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: house.accentColor }}
                />
                <span>
                  {house.levelRange[0]}–{house.levelRange[1]}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable 100-level grid grouped by 4 Houses */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
          {grouped.map(({ house, levels, houseStars, houseMaxStars }) => (
            <section key={house.id} id={`chapter-${house.id}`} className="space-y-2.5 scroll-mt-2">
              {/* House isometric diorama banner */}
              <div className="relative overflow-hidden rounded-[20px] border-[2px] border-[#BFA98E] bg-[#EFE4D4] h-[86px] flex items-center shadow-xs">
                <img
                  src={house.thumbnail}
                  alt={house.name[lang]}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(44,32,22,0.82) 0%, rgba(44,32,22,0.48) 58%, rgba(44,32,22,0.12) 100%)',
                  }}
                />
                <div className="relative z-10 px-4 py-2 text-[#FFFDF8] flex flex-col justify-center">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-[#FFFDF8]/75 shrink-0"
                      style={{ backgroundColor: house.accentColor }}
                    />
                    <h3 className="font-display text-base font-extrabold leading-tight">
                      {house.name[lang]}
                    </h3>
                  </div>
                  <div className="text-[11px] font-semibold text-[#F4EAE0] mt-0.5 tabular-nums flex items-center gap-2">
                    <span>{house.subtitle[lang]}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1 text-[#FBE09B]">
                      <Star className="w-3 h-3 fill-[#F0C060] text-[#F0C060]" />
                      {houseStars}/{houseMaxStars}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {levels.map(({ def, idx }) => {
                  const unlocked = idx <= highestLevelUnlocked;
                  const completed = completedSet.has(def.id);
                  const isCurrent = idx === currentLevelIndex;
                  const stars = levelStars[def.id] ?? 0;
                  const best = levelBestScores[def.id] ?? 0;
                  const hasConveyor = (def.conveyors?.length ?? 0) > 0;

                  return (
                    <button
                      key={def.id}
                      type="button"
                      disabled={!unlocked}
                      data-testid={`map-level-${def.id}`}
                      onClick={() => onSelectLevel(idx)}
                      className={`relative text-left p-2.5 rounded-[18px] border-[2px] transition-all flex flex-col justify-between min-h-[108px] ${
                        !unlocked
                          ? 'bg-[#E5DBCC]/80 border-[#CBBBA6] text-[#968371] cursor-not-allowed opacity-75'
                          : isCurrent
                            ? 'bg-[#FBF3E2] border-[#8A6128] shadow-[0_3px_0_#724E1E] cursor-pointer active:translate-y-[2px]'
                            : completed
                              ? 'bg-[#FFFDF8] border-[#3D7A55] shadow-[0_3px_0_#2D5E40] cursor-pointer active:translate-y-[2px]'
                              : 'bg-[#FFFDF8] border-[#7D6652] shadow-[0_3px_0_#594638] cursor-pointer active:translate-y-[2px]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span
                            className={`w-7 h-7 shrink-0 rounded-xl font-display font-extrabold text-xs flex items-center justify-center tabular-nums ${
                              !unlocked
                                ? 'bg-[#D3C6B4] text-[#7D6A58]'
                                : completed
                                  ? 'bg-[#3D7A55] text-white'
                                  : 'bg-[#4D3B2D] text-[#FFFDF8]'
                            }`}
                          >
                            {def.id}
                          </span>
                          <span className="font-display text-[11px] font-bold text-[#3A2F26] leading-tight line-clamp-2">
                            {getLevelTitle(def, lang)}
                          </span>
                        </div>
                        {!unlocked && <Lock className="w-4 h-4 shrink-0 text-[#968371]" />}
                      </div>

                      <div className="flex items-center gap-1 my-1 flex-wrap">
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#EFE6D8] text-[#665444]">
                          {t.shapes[def.shape]}
                        </span>
                        {hasConveyor && (
                          <span className="inline-flex items-center gap-0.5 text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#DEECEE] text-[#2F636B]">
                            <ArrowLeftRight className="w-2.5 h-2.5" />
                            {t.conveyor}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-0.5 mb-1">
                        {[1, 2, 3].map((n) => (
                          <Star
                            key={n}
                            className={`w-3.5 h-3.5 ${
                              stars >= n
                                ? 'fill-[#E5AA3C] text-[#7F5414]'
                                : 'fill-[#E3D9CB] text-[#B8A793]'
                            }`}
                          />
                        ))}
                      </div>

                      <div className="flex items-center justify-between text-[10px] font-bold">
                        <span className="text-[#786554] tabular-nums">
                          {best > 0 ? `${t.best} ${best}` : `${def.starThresholds[0]} ${t.pts}`}
                        </span>
                        {unlocked && (
                          <span
                            className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md ${
                              completed
                                ? 'bg-[#E5F1E8] text-[#2B6140]'
                                : 'bg-[#F3DFB6] text-[#5E3E12]'
                            }`}
                          >
                            {completed ? (
                              <>
                                <RotateCcw className="w-2.5 h-2.5" />
                                {t.replay}
                              </>
                            ) : (
                              <>
                                <Play className="w-2.5 h-2.5 fill-current" />
                                {t.play}
                              </>
                            )}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
