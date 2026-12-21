import { Check, PaintRoller, X } from 'lucide-react';
import { getT } from '../game/i18n';
import { FLOOR_FINISHES, WALL_FINISHES } from '../game/surfaces';
import { Language, RoomDef, RoomSurfacePref } from '../game/types';

interface SurfaceDrawerProps {
  lang: Language;
  room: RoomDef;
  pref: RoomSurfacePref;
  onChangeSurface: (patch: Partial<RoomSurfacePref>) => void;
  onClose: () => void;
}

export function SurfaceDrawer({
  lang,
  room,
  pref,
  onChangeSurface,
  onClose,
}: SurfaceDrawerProps) {
  const t = getT(lang);

  return (
    <div
      className="absolute inset-0 z-50 flex flex-col justify-end bg-[#2F231A]/32 backdrop-blur-[2px] anim-backdrop-in"
      onClick={onClose}
    >
      <div
        role="dialog"
        data-testid="surface-drawer"
        aria-label={t.surfacesTitle}
        className="relative w-full max-h-[82dvh] overflow-y-auto rounded-t-[28px] bg-[#FCF8F1]/97 backdrop-blur-xl pt-3 safe-drawer-pad shadow-[0_-12px_36px_rgba(48,34,24,0.22)] border-t-2 border-[#D8C9B5] anim-drawer-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#C9B9A4]" />

        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-[#74B58D] to-[#3E7A56] border-[2px] border-[#264F37] text-[#FFFDF8] flex items-center justify-center shrink-0 shadow-[0_2px_0_#21422E]">
              <PaintRoller className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="font-display text-lg font-extrabold text-[#3A2F26] leading-tight truncate">
                {t.surfacesTitle}
              </h3>
              <p className="text-[11px] font-medium text-[#756250] leading-snug">
                {room.name[lang]} · {t.surfacesSubtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.cancel}
            className="w-10 h-10 rounded-full bg-[#EFE6D8] hover:bg-[#E4D7C4] text-[#4C3C2F] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Wall Paint Finishes */}
        <div className="mb-4">
          <div className="text-[11px] font-display font-extrabold uppercase tracking-wider text-[#6D5A48] mb-2">
            {t.wallPaintLabel}
          </div>
          <div className="grid grid-cols-5 gap-2">
            {WALL_FINISHES.map((finish) => {
              const isActive = pref.wallStyle === finish.index;
              const swatchA = finish.wallColorA ?? room.wallColorA;
              const swatchB = finish.wallColorB ?? room.wallColorB;
              return (
                <button
                  key={finish.id}
                  type="button"
                  data-testid={`wall-finish-${finish.index}`}
                  aria-pressed={isActive}
                  onClick={() => onChangeSurface({ wallStyle: finish.index })}
                  className={`relative flex flex-col items-center gap-1.5 p-2 rounded-2xl border-2 border-b-[3px] cursor-pointer transition-all active:translate-y-[1px] ${
                    isActive
                      ? 'border-[#3D7A55] bg-[#EAF4ED] shadow-[0_4px_10px_rgba(45,98,66,0.16)]'
                      : 'border-[#D7C7B2] bg-[#FFFDF9] hover:border-[#B8A083]'
                  }`}
                >
                  {isActive && (
                    <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#3D7A55] text-white flex items-center justify-center shadow border border-white">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  )}
                  <span
                    className="w-9 h-9 rounded-xl border border-[#5B4938]/28 shadow-inner"
                    style={{
                      background: `linear-gradient(135deg, ${swatchA} 0%, ${swatchB} 100%)`,
                    }}
                  />
                  <span className="text-[9.5px] font-display font-extrabold text-[#3A2F26] leading-[1.15] text-center min-h-[22px] flex items-center justify-center">
                    {finish.name[lang]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Floor Finishes */}
        <div>
          <div className="text-[11px] font-display font-extrabold uppercase tracking-wider text-[#6D5A48] mb-2">
            {t.floorFinishLabel}
          </div>
          <div className="grid grid-cols-5 gap-2">
            {FLOOR_FINISHES.map((finish) => {
              const isActive = pref.floorStyle === finish.index;
              const swatchA = finish.floorColorA ?? room.floorColorA;
              const swatchB = finish.floorColorB ?? room.floorColorB;
              return (
                <button
                  key={finish.id}
                  type="button"
                  data-testid={`floor-finish-${finish.index}`}
                  aria-pressed={isActive}
                  onClick={() => onChangeSurface({ floorStyle: finish.index })}
                  className={`relative flex flex-col items-center gap-1.5 p-2 rounded-2xl border-2 border-b-[3px] cursor-pointer transition-all active:translate-y-[1px] ${
                    isActive
                      ? 'border-[#3D7A55] bg-[#EAF4ED] shadow-[0_4px_10px_rgba(45,98,66,0.16)]'
                      : 'border-[#D7C7B2] bg-[#FFFDF9] hover:border-[#B8A083]'
                  }`}
                >
                  {isActive && (
                    <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#3D7A55] text-white flex items-center justify-center shadow border border-white">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  )}
                  <span
                    className="w-9 h-9 rounded-xl border border-[#5B4938]/28 shadow-inner relative overflow-hidden"
                    style={{
                      background: `linear-gradient(135deg, ${swatchA} 0%, ${swatchB} 100%)`,
                    }}
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 top-1/3 h-px"
                      style={{ backgroundColor: finish.lineColor ?? 'rgba(72,48,28,0.22)' }}
                    />
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 top-2/3 h-px"
                      style={{ backgroundColor: finish.lineColor ?? 'rgba(72,48,28,0.22)' }}
                    />
                  </span>
                  <span className="text-[9.5px] font-display font-extrabold text-[#3A2F26] leading-[1.15] text-center min-h-[22px] flex items-center justify-center">
                    {finish.name[lang]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
