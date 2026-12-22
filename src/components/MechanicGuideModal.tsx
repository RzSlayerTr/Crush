import { BookOpen, Check, Lock, Move, Sparkles, X } from 'lucide-react';
import {
  MECHANIC_GUIDE,
  MechanicGuideEntry,
  getMechanicCategoryLabel,
} from '../game/mechanics';
import { IntroMechanic, Language } from '../game/types';
import { GemTileDefs } from './GemTile';
import { MechanicGlyph } from './MechanicTutorialOverlay';

interface MechanicGuideModalProps {
  lang: Language;
  completedTutorials: string[];
  maxUnlockedLevel: number;
  onClose: () => void;
  onSelectMechanic?: (id: IntroMechanic) => void;
}

export function MechanicGuideModal({
  lang,
  completedTutorials,
  maxUnlockedLevel,
  onClose,
}: MechanicGuideModalProps) {
  const categories: MechanicGuideEntry['category'][] = ['special', 'obstacle', 'synergy'];

  return (
    <div
      className="fixed inset-0 z-[92] flex items-center justify-center p-3 bg-[#2E2016]/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mechanic-guide-title"
      data-testid="mechanic-guide-modal"
      onClick={onClose}
    >
      <GemTileDefs />
      <div
        className="w-full max-w-[400px] max-h-[86dvh] flex flex-col rounded-[26px] bg-[#FAF4EA] border-[3px] border-[#4D3627] shadow-[0_18px_42px_rgba(38,24,14,0.45)] overflow-hidden text-[#3F2A1D]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 px-4 py-3 bg-[#EFE4D4] border-b-2 border-[#4D3627]/15 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-[#D99B52] text-white border-2 border-[#4D3627]/30 flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h2 id="mechanic-guide-title" className="font-display text-base font-extrabold leading-tight truncate">
                {lang === 'tr' ? 'Oyun Mekanik Rehberi' : 'Mechanic Guide'}
              </h2>
              <p className="text-[11px] font-bold text-[#7C5D44]">
                {completedTutorials.length}/{MECHANIC_GUIDE.length}{' '}
                {lang === 'tr' ? 'keşfedildi' : 'seen'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'tr' ? 'Kapat' : 'Close'}
            className="w-9 h-9 rounded-full bg-[#FAF4EA] border-2 border-[#4D3627]/25 flex items-center justify-center text-[#5A3F2B] active:scale-95 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-4">
          {categories.map((cat) => {
            const entries = MECHANIC_GUIDE.filter((m) => m.category === cat);
            return (
              <section key={cat}>
                <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-[#8C6239] mb-2 px-0.5">
                  {getMechanicCategoryLabel(cat, lang)}
                </h3>
                <div className="space-y-2">
                  {entries.map((m) => {
                    const unlocked =
                      maxUnlockedLevel >= m.introLevel || completedTutorials.includes(m.id);
                    return (
                      <div
                        key={m.id}
                        className="rounded-2xl bg-white/80 border-2 border-[#4D3627]/15 p-2.5 flex items-start gap-2.5"
                      >
                        <MechanicGlyph id={m.id} size={54} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1.5">
                            <h4 className="font-display font-extrabold text-[13px] leading-tight truncate text-[#3F2A1D]">
                              {m.title[lang]}
                            </h4>
                            <span
                              className={`px-1.5 py-0.5 rounded-full text-[9px] font-extrabold whitespace-nowrap border ${
                                unlocked
                                  ? 'bg-[#E5F2E4] border-[#4A7C4A]/30 text-[#2C5A2C]'
                                  : 'bg-[#F0E6D8] border-[#4D3627]/15 text-[#7C5D44]'
                              }`}
                            >
                              {lang === 'tr' ? `Böl. ${m.introLevel}` : `Lv ${m.introLevel}`}
                            </span>
                          </div>
                          <p className="text-[11.5px] font-semibold leading-snug text-[#5A4232] mt-0.5">
                            {m.howToPlay[lang]}
                          </p>
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#F3E9DB] text-[9.5px] font-bold text-[#5A4232]">
                              {m.traits.canMove ? (
                                <Move className="w-2.5 h-2.5 text-[#3F7D4C]" />
                              ) : (
                                <Lock className="w-2.5 h-2.5 text-[#9A6E43]" />
                              )}
                              {m.traits.canMove
                                ? lang === 'tr'
                                  ? 'Oynar'
                                  : 'Moves'
                                : lang === 'tr'
                                  ? 'Sabit'
                                  : 'Fixed'}
                            </span>
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#F3E9DB] text-[9.5px] font-bold text-[#5A4232]">
                              {m.traits.canMatch ? (
                                <Check className="w-2.5 h-2.5 text-[#3F7D4C]" />
                              ) : (
                                <X className="w-2.5 h-2.5 text-[#9E5242]" />
                              )}
                              {m.traits.canMatch
                                ? lang === 'tr'
                                  ? 'Eşleşir'
                                  : 'Matches'
                                : lang === 'tr'
                                  ? 'Eşleşmez'
                                  : 'No match'}
                            </span>
                            {m.traits.canDestroy && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#E5F2E4] text-[9.5px] font-bold text-[#2C5A2C]">
                                <Sparkles className="w-2.5 h-2.5" />
                                {m.traits.hitsLabel
                                  ? m.traits.hitsLabel[lang]
                                  : lang === 'tr'
                                    ? 'Kırılır'
                                    : 'Clearable'}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
