import { useEffect } from 'react';
import { Check, Lock, Move, Sparkles, X } from 'lucide-react';
import { getMechanicEntry } from '../game/mechanics';
import { IntroMechanic, Language } from '../game/types';

/** Lightweight crisp inline SVG preview matching Tile & Style's actual board visuals. */
export function MechanicGlyph({ id, size = 76 }: { id: IntroMechanic; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      className="shrink-0 select-none"
      aria-hidden="true"
    >
      {/* Warm wooden tile pedestal */}
      <rect x="6" y="6" width="68" height="68" rx="16" fill="#F2E7D5" stroke="#5A3F2B" strokeWidth="2.5" />
      <rect x="10" y="10" width="60" height="60" rx="12" fill="#E6D5BA" opacity="0.7" />

      {id === 'crates' && (
        <g>
          <rect x="18" y="18" width="44" height="44" rx="8" fill="#C48952" stroke="#5A3F2B" strokeWidth="2.5" />
          <line x1="18" y1="32" x2="62" y2="32" stroke="#8C592C" strokeWidth="2.4" />
          <line x1="18" y1="48" x2="62" y2="48" stroke="#8C592C" strokeWidth="2.4" />
          <path d="M22 22 L58 58 M58 22 L22 58" stroke="#6E441F" strokeWidth="2.4" opacity="0.55" />
          <circle cx="40" cy="40" r="8" fill="#F4C75B" stroke="#5A3F2B" strokeWidth="2" />
          <path d="M36 40 L44 40 M40 36 L40 44" stroke="#5A3F2B" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {id === 'lines' && (
        <g>
          <rect x="19" y="19" width="42" height="42" rx="11" fill="#3A83B8" stroke="#1E4B6E" strokeWidth="2.5" />
          <rect x="24" y="23" width="32" height="10" rx="5" fill="#7AC0EE" opacity="0.55" />
          <path d="M21 40 L59 40" stroke="#FFF9EE" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M27 33 L19 40 L27 47" fill="none" stroke="#FFF9EE" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M53 33 L61 40 L53 47" fill="none" stroke="#FFF9EE" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {id === 'bomb' && (
        <g>
          <circle cx="40" cy="43" r="21" fill="#48423F" stroke="#221D1A" strokeWidth="2.5" />
          <circle cx="33" cy="36" r="6" fill="#78706B" opacity="0.65" />
          <rect x="34" y="16" width="12" height="8" rx="3" fill="#B5894A" stroke="#221D1A" strokeWidth="2" />
          <path d="M40 16 Q46 9 54 13" fill="none" stroke="#D9A441" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="56" cy="14" r="5" fill="#FFD15C" />
          <circle cx="56" cy="14" r="2.2" fill="#FFFDF2" />
          <text x="40" y="48" textAnchor="middle" fontSize="13" fontWeight="900" fill="#FFE6A8">3×3</text>
        </g>
      )}

      {id === 'rainbow' && (
        <g>
          <circle cx="40" cy="40" r="22" fill="#FFF7EB" stroke="#4D3627" strokeWidth="2.5" />
          <path d="M40 18 L59 40 L40 62 L21 40 Z" fill="#E36588" opacity="0.88" />
          <path d="M40 18 L59 40 L40 40 Z" fill="#F2B84B" />
          <path d="M40 40 L59 40 L40 62 Z" fill="#4A9AD4" />
          <path d="M21 40 L40 40 L40 62 Z" fill="#5BB278" />
          <circle cx="40" cy="40" r="6" fill="#FFFDF8" />
        </g>
      )}

      {id === 'chains' && (
        <g>
          <rect x="20" y="20" width="40" height="40" rx="10" fill="#D45753" stroke="#5A2825" strokeWidth="2" />
          <line x1="16" y1="24" x2="64" y2="56" stroke="#B8873D" strokeWidth="7" strokeLinecap="round" />
          <line x1="16" y1="24" x2="64" y2="56" stroke="#F0CC7A" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="64" y1="24" x2="16" y2="56" stroke="#A67630" strokeWidth="7" strokeLinecap="round" />
          <line x1="64" y1="24" x2="16" y2="56" stroke="#F0CC7A" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="40" cy="40" r="7" fill="#D9A84E" stroke="#5A3F2B" strokeWidth="2" />
          <circle cx="40" cy="40" r="2.3" fill="#5A3F2B" />
        </g>
      )}

      {id === 'stones' && (
        <g>
          <rect x="17" y="17" width="46" height="46" rx="9" fill="#9AA0A6" stroke="#3F4448" strokeWidth="2.6" />
          <polygon points="17,26 26,17 54,17 63,26 17,26" fill="#C4C9CE" opacity="0.7" />
          <polygon points="17,54 63,54 54,63 26,63" fill="#6F747A" opacity="0.7" />
          <path d="M29 27 L38 39 L33 48 L47 54" fill="none" stroke="#4D5258" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M49 26 L44 35" fill="none" stroke="#4D5258" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {id === 'frost' && (
        <g>
          <rect x="15" y="15" width="50" height="50" rx="10" fill="#B6E1F7" stroke="#3B7FA6" strokeWidth="2.6" />
          <rect x="20" y="20" width="40" height="40" rx="7" fill="#E3F5FF" opacity="0.78" />
          <path d="M24 26 L36 38 M44 24 L56 36 M26 52 L42 36" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" opacity="0.92" />
          <circle cx="40" cy="40" r="10" fill="#5BB278" stroke="#2D6A43" strokeWidth="2" opacity="0.9" />
        </g>
      )}

      {id === 'ivy' && (
        <g>
          <rect x="19" y="19" width="42" height="42" rx="10" fill="#E3B353" stroke="#6E4E1E" strokeWidth="2" />
          <path d="M16 58 Q30 42 40 38 Q50 34 64 20" fill="none" stroke="#3C6E31" strokeWidth="4" strokeLinecap="round" />
          <path d="M20 22 Q36 36 42 44 Q48 52 60 60" fill="none" stroke="#3C6E31" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="26" cy="46" rx="9" ry="5.5" transform="rotate(-35 26 46)" fill="#5DA14E" stroke="#2B5722" strokeWidth="1.5" />
          <ellipse cx="52" cy="30" rx="9" ry="5.5" transform="rotate(28 52 30)" fill="#6FB45F" stroke="#2B5722" strokeWidth="1.5" />
          <ellipse cx="48" cy="54" rx="8" ry="5" transform="rotate(-18 48 54)" fill="#4D8A40" stroke="#2B5722" strokeWidth="1.5" />
        </g>
      )}

      {id === 'delivery' && (
        <g>
          <rect x="26" y="16" width="28" height="36" rx="5" fill="#F2C85B" stroke="#6B4A14" strokeWidth="2.4" />
          <ellipse cx="40" cy="18" rx="14" ry="4" fill="#FFE08C" stroke="#6B4A14" strokeWidth="2" />
          <line x1="32" y1="28" x2="48" y2="28" stroke="#6B4A14" strokeWidth="2" strokeLinecap="round" />
          <line x1="32" y1="35" x2="45" y2="35" stroke="#6B4A14" strokeWidth="2" strokeLinecap="round" />
          <path d="M40 56 L40 67 M33 61 L40 68 L47 61" fill="none" stroke="#B8721E" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {id === 'conveyor' && (
        <g>
          <rect x="13" y="25" width="54" height="30" rx="15" fill="#5E6E7D" stroke="#2C353D" strokeWidth="2.5" />
          <rect x="19" y="30" width="42" height="20" rx="10" fill="#7D8E9E" />
          <path d="M27 34 L34 40 L27 46" fill="none" stroke="#FFF8EB" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M39 34 L46 40 L39 46" fill="none" stroke="#FFF8EB" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M51 34 L58 40 L51 46" fill="none" stroke="#FFF8EB" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {id === 'special_combo' && (
        <g>
          <circle cx="31" cy="40" r="15" fill="#3A83B8" stroke="#1E4B6E" strokeWidth="2.2" />
          <path d="M22 40 L40 40" stroke="#FFF8EB" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="49" cy="40" r="15" fill="#48423F" stroke="#221D1A" strokeWidth="2.2" />
          <circle cx="49" cy="40" r="5" fill="#FFD15C" />
          <path d="M40 24 L42 30 L48 32 L42 34 L40 40 L38 34 L32 32 L38 30 Z" fill="#FFE07D" stroke="#5A3F2B" strokeWidth="1.2" />
        </g>
      )}

      {id === 'boss_pulse' && (
        <g>
          <circle cx="40" cy="40" r="23" fill="#FFF3DC" stroke="#B8721E" strokeWidth="3" strokeDasharray="6 4" />
          <path d="M40 21 L45 33 L58 34 L48 43 L51 56 L40 49 L29 56 L32 43 L22 34 L35 33 Z" fill="#E6A13C" stroke="#5A3F2B" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="40" cy="41" r="5" fill="#FFF9EE" />
        </g>
      )}
    </svg>
  );
}

interface MechanicTutorialOverlayProps {
  lang: Language;
  mechanicId: IntroMechanic;
  onDismiss: () => void;
}

export function MechanicTutorialOverlay({
  lang,
  mechanicId,
  onDismiss,
}: MechanicTutorialOverlayProps) {
  const entry = getMechanicEntry(mechanicId);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onDismiss();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onDismiss]);

  const traits = [
    {
      label: lang === 'tr' ? 'Kaydırılabilir' : 'Movable',
      active: entry.traits.canMove,
      icon: entry.traits.canMove ? <Move className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />,
    },
    {
      label: lang === 'tr' ? 'Eşleşir' : 'Matchable',
      active: entry.traits.canMatch,
      icon: entry.traits.canMatch ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />,
    },
    {
      label: entry.traits.hitsLabel
        ? entry.traits.hitsLabel[lang]
        : lang === 'tr'
          ? 'Kırılır'
          : 'Clearable',
      active: entry.traits.canDestroy,
      icon: entry.traits.canDestroy ? <Sparkles className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-[95] flex items-end sm:items-center justify-center p-3 sm:p-4 bg-[#2E2016]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mechanic-tutorial-title"
      data-testid="mechanic-tutorial-overlay"
      onClick={onDismiss}
    >
      <div
        className="w-full max-w-[360px] rounded-[24px] bg-[#FAF4EA] border-[3px] border-[#4D3627] shadow-[0_14px_36px_rgba(38,24,14,0.42)] p-4 sm:p-5 text-[#3F2A1D] motion-reduce:animate-none animate-[popIn_180ms_ease-out]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative">
              <MechanicGlyph id={mechanicId} size={68} />
              <span
                className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded-full text-[9px] font-extrabold tracking-wide uppercase text-white border border-[#3F2A1D]/30 whitespace-nowrap"
                style={{ backgroundColor: entry.accentColor }}
              >
                {entry.shortBadge[lang]}
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#9A7148]">
                {lang === 'tr' ? `Yeni Mekanik · Böl. ${entry.introLevel}` : `New Mechanic · Lv ${entry.introLevel}`}
              </p>
              <h2
                id="mechanic-tutorial-title"
                className="font-display text-lg sm:text-xl font-extrabold leading-tight text-[#3F2A1D]"
              >
                {entry.title[lang]}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            aria-label={lang === 'tr' ? 'Kapat' : 'Close'}
            className="w-8 h-8 rounded-full bg-[#EFE4D4] border-2 border-[#4D3627]/25 flex items-center justify-center text-[#5A3F2B] active:scale-95 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-[13px] font-semibold leading-snug text-[#4E3626] mb-2">
          {entry.summary[lang]}
        </p>

        <div className="rounded-xl bg-[#F0E5D3] border border-[#4D3627]/15 px-3 py-2 mb-3">
          <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#8C6239] mb-0.5">
            {lang === 'tr' ? 'Nasıl Çözülür?' : 'How to Handle'}
          </p>
          <p className="text-[13px] font-bold leading-snug text-[#3F2A1D]">
            {entry.howToPlay[lang]}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-1.5 mb-3.5">
          {traits.map((tr) => (
            <div
              key={tr.label}
              className={`rounded-xl border px-1.5 py-1.5 flex flex-col items-center text-center gap-0.5 ${
                tr.active
                  ? 'bg-[#E5F2E4] border-[#4A7C4A]/35 text-[#2C5A2C]'
                  : 'bg-[#EFE6DB] border-[#4D3627]/18 text-[#7D6654]'
              }`}
            >
              {tr.icon}
              <span className="text-[10px] font-extrabold leading-tight">{tr.label}</span>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onDismiss}
          data-testid="mechanic-tutorial-dismiss"
          className="w-full py-3 rounded-2xl bg-[#6B9E5B] hover:bg-[#5E8E4F] active:translate-y-[1px] text-white font-display font-extrabold text-[15px] border-2 border-[#3C5F32] shadow-[0_3px_0_#3C5F32] transition-transform"
        >
          {lang === 'tr' ? 'Anladım!' : 'Got It!'}
        </button>
      </div>
    </div>
  );
}
