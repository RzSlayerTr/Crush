import { GemColor, SpecialType } from '../game/types';

interface GemTileProps {
  color: GemColor;
  special?: SpecialType;
  selected?: boolean;
  hinted?: boolean;
  chained?: boolean;
}

/**
 * Harmonious, tactile ceramic & enamel tile palette inspired by handcrafted home decor.
 * Warm natural hues with clear silhouette separation and soft ambient occlusion.
 */
const PALETTES: Record<
  GemColor,
  { top: string; mid: string; base: string; rim: string; cream: string; deep: string }
> = {
  sapphire: {
    top: '#7CA8E4',
    mid: '#4C7DC4',
    base: '#315898',
    rim: '#223B68',
    cream: '#EEF4FC',
    deep: '#2A4E86',
  },
  ruby: {
    top: '#E88C79',
    mid: '#CC5E4B',
    base: '#9B3F31',
    rim: '#6B281E',
    cream: '#FCEEEB',
    deep: '#8E382B',
  },
  emerald: {
    top: '#78BA90',
    mid: '#488D64',
    base: '#2F6847',
    rim: '#1E4630',
    cream: '#EDF6F0',
    deep: '#2A5E40',
  },
  amber: {
    top: '#F4C96C',
    mid: '#D7952E',
    base: '#A86D18',
    rim: '#73480E',
    cream: '#FDF6E6',
    deep: '#966114',
  },
  amethyst: {
    top: '#BA96D8',
    mid: '#865EAC',
    base: '#5E3D7F',
    rim: '#3F2757',
    cream: '#F5EFFA',
    deep: '#563775',
  },
  teal: {
    top: '#79C4C4',
    mid: '#3D8F8F',
    base: '#256669',
    rim: '#184648',
    cream: '#ECF6F6',
    deep: '#215D60',
  },
};

export function GemTile({
  color,
  special = 'none',
  selected = false,
  hinted = false,
  chained = false,
}: GemTileProps) {
  if (special === 'rainbow') {
    return (
      <div
        className={`relative w-full h-full flex items-center justify-center rounded-[13px] border-[2px] border-[#FFFDF7] transition-transform duration-150 ${
          selected ? 'scale-108 ring-2 ring-[#F2C97D] shadow-xl' : ''
        } ${hinted ? 'anim-hint-glow' : ''}`}
        style={{
          background:
            'radial-gradient(circle at 30% 25%, #FFFDF8 0%, #F2C97D 24%, #DF8D7E 48%, #7CA8E4 74%, #4D3F6B 100%)',
          boxShadow:
            '0 3px 0 #3D2E54, 0 6px 12px rgba(61, 46, 84, 0.34), inset 0 2px 3px rgba(255,255,255,0.92), inset 0 -3px 0 rgba(45, 34, 64, 0.45)',
        }}
      >
        <svg viewBox="0 0 48 48" className="w-[84%] h-[84%] anim-rainbow-spin" aria-hidden="true">
          <defs>
            <linearGradient id="ceramicPrismGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFDF8" />
              <stop offset="30%" stopColor="#7CA8E4" />
              <stop offset="56%" stopColor="#BA96D8" />
              <stop offset="80%" stopColor="#E88C79" />
              <stop offset="100%" stopColor="#F4C96C" />
            </linearGradient>
          </defs>
          <polygon
            points="24,5 39,13 43,29 33,42 15,42 5,29 9,13"
            fill="url(#ceramicPrismGrad)"
            stroke="#FFFDF8"
            strokeWidth="2.2"
          />
          <polygon points="24,10 34,19 24,25 14,19" fill="rgba(255,255,255,0.88)" />
          <polygon points="24,25 34,19 36,32 24,38" fill="rgba(255,255,255,0.24)" />
          <polygon points="24,25 14,19 12,32 24,38" fill="rgba(45,34,64,0.24)" />
        </svg>
        <span
          className="absolute inset-x-[18%] top-[9%] h-[22%] rounded-full pointer-events-none"
          style={{
            background: 'linear-gradient(180deg, rgba(255,255,255,0.88), rgba(255,255,255,0))',
          }}
        />
      </div>
    );
  }

  const p = PALETTES[color];

  return (
    <div
      className={`relative w-full h-full flex items-center justify-center rounded-[13px] border-[1.8px] transition-transform duration-150 ${
        selected ? 'scale-108 ring-2 ring-[#F8E2B0]' : ''
      } ${hinted ? 'anim-hint-glow' : ''}`}
      style={{
        borderColor: p.rim,
        background: `linear-gradient(165deg, ${p.top} 0%, ${p.mid} 46%, ${p.base} 100%)`,
        boxShadow: selected
          ? `0 0 0 2px #FFFDF8, 0 5px 12px rgba(45,34,26,0.34), inset 0 2px 2px rgba(255,255,255,0.75), inset 0 -3px 0 ${p.rim}`
          : `0 3px 0 ${p.rim}, 0 4px 7px rgba(45, 34, 26, 0.2), inset 0 2px 2px rgba(255,255,255,0.58), inset 0 -2px 0 rgba(0,0,0,0.22)`,
      }}
    >
      {/* Subtle porcelain glaze reflection */}
      <span
        className="absolute top-[7%] left-[13%] right-[13%] h-[26%] rounded-full pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(255,255,255,0.52) 0%, rgba(255,255,255,0.06) 100%)',
        }}
      />

      {/* Tactile embossed 3D home-decor silhouette */}
      <svg
        viewBox="0 0 48 48"
        className="w-[78%] h-[78%] relative z-10 drop-shadow-[0_1.5px_1.5px_rgba(35,26,20,0.34)]"
        aria-hidden="true"
      >
        {color === 'sapphire' && (
          /* Tufted Ceramic Throw Cushion */
          <g>
            <rect
              x="9"
              y="11"
              width="30"
              height="27"
              rx="8"
              fill={p.cream}
              stroke={p.deep}
              strokeWidth="1.2"
            />
            <path
              d="M12 18 Q24 26 36 18"
              fill="none"
              stroke={p.mid}
              strokeWidth="1.8"
              strokeLinecap="round"
              opacity="0.48"
            />
            <path
              d="M12 31 Q24 23 36 31"
              fill="none"
              stroke={p.mid}
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.32"
            />
            <circle cx="24" cy="24.5" r="3.6" fill={p.mid} stroke="#FFFFFF" strokeWidth="1.2" />
            <ellipse cx="18" cy="16" rx="4.5" ry="1.8" fill="#FFFFFF" opacity="0.82" />
          </g>
        )}

        {color === 'ruby' && (
          /* Cozy Mid-Century Armchair */
          <g>
            <rect
              x="13"
              y="12"
              width="22"
              height="15"
              rx="6"
              fill={p.cream}
              stroke={p.deep}
              strokeWidth="1.2"
            />
            <rect
              x="9"
              y="21"
              width="7"
              height="13"
              rx="3.2"
              fill={p.cream}
              stroke={p.deep}
              strokeWidth="1.1"
            />
            <rect
              x="32"
              y="21"
              width="7"
              height="13"
              rx="3.2"
              fill={p.cream}
              stroke={p.deep}
              strokeWidth="1.1"
            />
            <rect
              x="13"
              y="24"
              width="22"
              height="10"
              rx="3"
              fill={p.top}
              stroke="#FFFFFF"
              strokeWidth="1.1"
            />
            <line
              x1="15"
              y1="34"
              x2="13.5"
              y2="39.5"
              stroke="#FFF8F0"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <line
              x1="33"
              y1="34"
              x2="34.5"
              y2="39.5"
              stroke="#FFF8F0"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </g>
        )}

        {color === 'emerald' && (
          /* Botanical Potted Houseplant */
          <g>
            <path
              d="M16 29 L32 29 L29.5 40.5 L18.5 40.5 Z"
              fill="#D5956B"
              stroke={p.deep}
              strokeWidth="1.2"
            />
            <rect
              x="14.5"
              y="26.5"
              width="19"
              height="4"
              rx="2"
              fill="#E3AA82"
              stroke={p.deep}
              strokeWidth="1"
            />
            <path
              d="M24 26 C13 24 11 12 21 9 C22 16 23.5 21 24 26 Z"
              fill={p.cream}
              stroke={p.deep}
              strokeWidth="1"
            />
            <path
              d="M24 26 C35 24 37 12 27 9 C26 16 24.5 21 24 26 Z"
              fill="#FFFFFF"
              stroke={p.deep}
              strokeWidth="1"
            />
            <path d="M24 25 C20 15 24 6 24 6 C24 6 28 15 24 25 Z" fill={p.cream} />
          </g>
        )}

        {color === 'amber' && (
          /* Warm Ceramic Table Lamp */
          <g>
            <polygon
              points="15 10 33 10 39 25 9 25"
              fill={p.cream}
              stroke={p.deep}
              strokeWidth="1.2"
            />
            <polygon points="15 10 24 10 21 25 9 25" fill="#FFFFFF" opacity="0.72" />
            <path
              d="M21 25 L27 25 L28 34 L20 34 Z"
              fill="#FFFFFF"
              stroke={p.deep}
              strokeWidth="1"
            />
            <ellipse
              cx="24"
              cy="36.5"
              rx="9.5"
              ry="3.8"
              fill={p.cream}
              stroke={p.deep}
              strokeWidth="1.1"
            />
          </g>
        )}

        {color === 'amethyst' && (
          /* Ornate Sunburst / Star Mirror */
          <g>
            <polygon
              points="24,5 29.2,16 41.5,17.8 32.5,26.5 34.8,39 24,33 13.2,39 15.5,26.5 6.5,17.8 18.8,16"
              fill={p.cream}
              stroke={p.deep}
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <circle cx="24" cy="23.5" r="7.5" fill={p.top} stroke="#FFFFFF" strokeWidth="1.6" />
            <path
              d="M20 20 Q23 18 26 20"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.85"
            />
          </g>
        )}

        {color === 'teal' && (
          /* Sculpted Porcelain Amphora Vase */
          <g>
            <path
              d="M19 9 L29 9 L27.5 16 C34 19 35 30 29.5 38 L18.5 38 C13 30 14 19 20.5 16 Z"
              fill={p.cream}
              stroke={p.deep}
              strokeWidth="1.2"
            />
            <ellipse
              cx="24"
              cy="9"
              rx="5.5"
              ry="2.2"
              fill="#FFFFFF"
              stroke={p.deep}
              strokeWidth="1"
            />
            <path
              d="M17.5 26 Q24 29.5 30.5 26"
              fill="none"
              stroke={p.mid}
              strokeWidth="2.2"
              opacity="0.52"
            />
            <ellipse cx="20.5" cy="22" rx="2" ry="4.5" fill="#FFFFFF" opacity="0.72" />
          </g>
        )}
      </svg>

      {/* Directional Line Blaster Overlays */}
      {special === 'line_h' && (
        <div className="absolute inset-0 z-20 flex items-center justify-between px-0.5 pointer-events-none">
          <svg
            viewBox="0 0 12 20"
            className="w-3 h-4 text-[#FFFDF8] drop-shadow-[0_1px_2px_rgba(30,20,10,0.65)]"
          >
            <path
              d="M9 2L2 10L9 18"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="absolute inset-x-0 h-[4.5px] bg-[#FFFDF8]/92 rounded-full shadow-[0_0_8px_rgba(255,250,235,0.95)]" />
          <svg
            viewBox="0 0 12 20"
            className="w-3 h-4 text-[#FFFDF8] drop-shadow-[0_1px_2px_rgba(30,20,10,0.65)]"
          >
            <path
              d="M3 2L10 10L3 18"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}

      {special === 'line_v' && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-between py-0.5 pointer-events-none">
          <svg
            viewBox="0 0 20 12"
            className="w-4 h-3 text-[#FFFDF8] drop-shadow-[0_1px_2px_rgba(30,20,10,0.65)]"
          >
            <path
              d="M2 9L10 2L18 9"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="absolute inset-y-0 w-[4.5px] bg-[#FFFDF8]/92 rounded-full shadow-[0_0_8px_rgba(255,250,235,0.95)]" />
          <svg
            viewBox="0 0 20 12"
            className="w-4 h-3 text-[#FFFDF8] drop-shadow-[0_1px_2px_rgba(30,20,10,0.65)]"
          >
            <path
              d="M2 3L10 10L18 3"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}

      {/* Brass & Iron Lock Chain Overlay */}
      {chained && (
        <div className="absolute inset-0 z-30 rounded-[11px] pointer-events-none overflow-hidden">
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <line
              x1="2"
              y1="2"
              x2="46"
              y2="46"
              stroke="#EAE4DA"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <line
              x1="2"
              y1="2"
              x2="46"
              y2="46"
              stroke="#685A4D"
              strokeWidth="2.4"
              strokeDasharray="5 4"
            />
            <line
              x1="46"
              y1="2"
              x2="2"
              y2="46"
              stroke="#EAE4DA"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <line
              x1="46"
              y1="2"
              x2="2"
              y2="46"
              stroke="#685A4D"
              strokeWidth="2.4"
              strokeDasharray="5 4"
            />
            <circle cx="24" cy="24" r="8" fill="#E8C26E" stroke="#5A3F1A" strokeWidth="2.2" />
            <rect x="21.5" y="22.2" width="5" height="4.8" rx="1" fill="#5A3F1A" />
          </svg>
        </div>
      )}
    </div>
  );
}

/**
 * Unmistakable carved oak & brushed-brass furniture-blueprint treasure frame.
 * Visually shows frosted/wooden toughness layers for 1–3 HP crates.
 */
export function BlueprintCrateFrame({ hp, maxHp }: { hp: number; maxHp: number }) {
  const damaged = maxHp > 1 && hp < maxHp;
  const frosted = hp >= 3;

  return (
    <div
      className="relative w-full h-full rounded-[12px] overflow-hidden"
      style={{
        background: frosted
          ? 'linear-gradient(145deg, #F5E6C4 0%, #9E7342 100%)'
          : hp === 2
            ? 'linear-gradient(145deg, #F5D99D 0%, #BA7E34 100%)'
            : 'linear-gradient(145deg, #FBF0C9 0%, #D99F42 100%)',
        boxShadow:
          'inset 0 0 0 2.5px #6E471E, inset 0 2px 3px rgba(255,250,230,0.85), 0 0 10px rgba(212, 152, 56, 0.42)',
      }}
    >
      {/* Subtle brass corner brackets */}
      <svg
        viewBox="0 0 44 44"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <path
          d="M4 12 L4 4 L12 4"
          fill="none"
          stroke="#FFF3D2"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M32 4 L40 4 L40 12"
          fill="none"
          stroke="#FFF3D2"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M4 32 L4 40 L12 40"
          fill="none"
          stroke="#6B441C"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.65"
        />
        <path
          d="M32 40 L40 40 L40 32"
          fill="none"
          stroke="#6B441C"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.65"
        />
        {damaged && (
          <path
            d="M7 8 L19 18 L15 27 L34 33"
            fill="none"
            stroke="#4F2F12"
            strokeWidth="2.6"
            strokeLinecap="round"
            opacity="0.82"
          />
        )}
      </svg>
    </div>
  );
}

/**
 * Warm travertine/marble blocker requiring adjacent matches or blasts to crack.
 */
export function StoneBlocker({ hp, maxHp }: { hp: number; maxHp: number }) {
  return (
    <div
      className="relative w-[94%] h-[94%] rounded-[12px] border-[2px] border-[#4F4338] flex items-center justify-center overflow-hidden"
      style={{
        background:
          hp > 1
            ? 'linear-gradient(155deg, #A99B8C 0%, #6B5D4F 100%)'
            : 'linear-gradient(155deg, #D8CCC0 0%, #968576 100%)',
        boxShadow: '0 3px 0 #3E332A, inset 0 2px 2px rgba(255,250,242,0.52)',
      }}
    >
      <svg viewBox="0 0 40 40" className="w-full h-full" aria-hidden="true">
        <path
          d="M5 12 L16 7 L28 15 L36 10"
          fill="none"
          stroke="rgba(255,250,240,0.42)"
          strokeWidth="2"
        />
        <path d="M7 31 L20 24 L34 29" fill="none" stroke="rgba(62,51,42,0.28)" strokeWidth="2" />
        {maxHp > 1 && hp === 1 && (
          <path
            d="M6 6 L18 19 L14 29 L35 34"
            fill="none"
            stroke="#362C24"
            strokeWidth="3"
            strokeLinecap="round"
          />
        )}
      </svg>
      <span className="absolute bottom-0.5 right-1.5 text-[10px] font-display font-extrabold text-[#FFFDF8] drop-shadow-[0_1px_2px_rgba(40,30,22,0.9)] tabular-nums">
        {hp}
      </span>
    </div>
  );
}
