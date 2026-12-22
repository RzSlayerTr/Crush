import { memo } from 'react';
import { ElementType, GemColor, SpecialType } from '../game/types';

interface GemTileProps {
  color: GemColor;
  special?: SpecialType;
  selected?: boolean;
  hinted?: boolean;
  chained?: boolean;
  chainHp?: number;
  isCollectible?: boolean;
}

/**
 * Shared SVG gradient definitions rendered once per board to avoid duplicating
 * 10+ <linearGradient>/<radialGradient> nodes and DOM IDs inside every tile.
 * Kept mounted with zero box dimensions (never display:none) so WebKit/Safari
 * resolves url(#...) references reliably.
 */
export const GemTileDefs = memo(function GemTileDefs() {
  return (
    <svg
      width="0"
      height="0"
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none absolute w-0 h-0 overflow-hidden"
    >
      <defs>
        <radialGradient id="cozySparkleOrb" cx="42%" cy="36%" r="60%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="48%" stopColor="#FFF0B8" />
          <stop offset="86%" stopColor="#F4C762" />
          <stop offset="100%" stopColor="#D69B36" />
        </radialGradient>

        {/* Rich Terracotta Coral Armchair */}
        <linearGradient id="cozyChairBack" x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#F48F7E" />
          <stop offset="52%" stopColor="#DF5E4C" />
          <stop offset="100%" stopColor="#B93F30" />
        </linearGradient>
        <linearGradient id="cozyChairSeat" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F9A395" />
          <stop offset="100%" stopColor="#D75D4D" />
        </linearGradient>

        {/* Crisp Sky-Cerulean Tufted Cushion */}
        <radialGradient id="cozyPillowGrad" cx="38%" cy="30%" r="68%">
          <stop offset="0%" stopColor="#DFF0FC" />
          <stop offset="48%" stopColor="#8EC2E8" />
          <stop offset="100%" stopColor="#5896C6" />
        </radialGradient>

        {/* Botanical Sage Potted Plant */}
        <linearGradient id="cozyPotGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#EDCFA7" />
          <stop offset="55%" stopColor="#D0A473" />
          <stop offset="100%" stopColor="#AD7E4D" />
        </linearGradient>
        <linearGradient id="cozyLeafLight" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#A6DC86" />
          <stop offset="100%" stopColor="#53983E" />
        </linearGradient>
        <linearGradient id="cozyLeafDeep" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#82C468" />
          <stop offset="100%" stopColor="#3B792B" />
        </linearGradient>

        {/* Warm Honey-Gold Table Lamp */}
        <linearGradient id="cozyLampShade" x1="0.2" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor="#FFF0AF" />
          <stop offset="52%" stopColor="#F1C250" />
          <stop offset="100%" stopColor="#CF9424" />
        </linearGradient>
        <linearGradient id="cozyLampBase" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ECCB8E" />
          <stop offset="100%" stopColor="#AD7930" />
        </linearGradient>

        {/* Steaming Lavender Ceramic Coffee Mug */}
        <linearGradient id="cozyCupGrad" x1="0.2" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor="#F0E1FA" />
          <stop offset="52%" stopColor="#C9A2E3" />
          <stop offset="100%" stopColor="#9C6EC0" />
        </linearGradient>

        {/* Frosted Berry-Plum Candle Jar (6-color boards) */}
        <linearGradient id="cozyCandleGrad" x1="0.2" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor="#E6B9F5" />
          <stop offset="58%" stopColor="#B46ED2" />
          <stop offset="100%" stopColor="#843EA3" />
        </linearGradient>
      </defs>
    </svg>
  );
});

/**
 * 3D-lite cozy Scandinavian interior-design Match-3 pieces:
 * - ruby: Coral-terracotta cozy armchair
 * - sapphire: Pastel sky-blue tufted throw cushion
 * - emerald: Potted sage leafy plant
 * - amber: Warm butter-gold table lamp
 * - teal: Steaming pastel lavender coffee cup & saucer
 * - amethyst: Frosted plum-gold scented candle jar (for 6-color boards)
 * - isCollectible: Golden Blueprint Scroll delivery token
 */
export const GemTile = memo(function GemTile({
  color,
  special = 'none',
  selected = false,
  hinted = false,
  chained = false,
  chainHp,
  isCollectible = false,
}: GemTileProps) {
  const effectiveChainHp = chainHp ?? (chained ? 1 : 0);

  if (isCollectible) {
    return (
      <div
        data-collectible="true"
        className={`relative w-full h-full flex items-center justify-center rounded-[10px] transition-transform duration-150 ${
          selected ? 'scale-110 -translate-y-0.5' : ''
        } ${hinted ? 'anim-hint-glow' : ''}`}
        style={{
          background: 'linear-gradient(155deg, #FFF5D4 0%, #F3D17A 58%, #DCAC44 100%)',
          boxShadow: selected
            ? '0 0 0 2px #8F5A12, 0 0 12px rgba(235,172,54,0.75), inset 0 1.5px 0 rgba(255,255,255,0.95)'
            : 'inset 0 1.5px 0 rgba(255,255,255,0.95), inset 0 -2px 0 rgba(133,84,18,0.28), 0 2px 3px rgba(78,52,26,0.24)',
        }}
      >
        <svg viewBox="0 0 48 48" className="w-[90%] h-[90%] relative z-10" aria-hidden="true">
          <ellipse cx="24" cy="40.5" rx="13" ry="2.4" fill="rgba(104,68,18,0.22)" />
          {/* Rolled Blueprint Parchment */}
          <rect
            x="10"
            y="12"
            width="28"
            height="24"
            rx="4"
            fill="#FFFDF5"
            stroke="#85561B"
            strokeWidth="1.9"
          />
          {/* Top & Bottom Scroll Cylinders */}
          <rect
            x="8"
            y="9"
            width="32"
            height="6.5"
            rx="3.2"
            fill="#F4D37C"
            stroke="#85561B"
            strokeWidth="1.7"
          />
          <rect
            x="8"
            y="32.5"
            width="32"
            height="6.5"
            rx="3.2"
            fill="#E7BE58"
            stroke="#85561B"
            strokeWidth="1.7"
          />
          {/* Blueprint Interior Grid & Mini Home Silhouette */}
          <rect
            x="14"
            y="17.5"
            width="20"
            height="13"
            rx="2"
            fill="#E7F2FA"
            stroke="#598BB4"
            strokeWidth="1.2"
          />
          <path
            d="M24 19.5 L30.5 24 H28.5 V28.8 H19.5 V24 H17.5 Z"
            fill="#7AAAD0"
            stroke="#2D5A80"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          {/* Golden Ribbon Tie */}
          <rect
            x="21.5"
            y="8.5"
            width="5"
            height="31"
            rx="1.5"
            fill="#D4664E"
            stroke="#7A2D1D"
            strokeWidth="1.2"
            opacity="0.88"
          />
          {/* Subtle Downward Drop Chevron */}
          <path
            d="M20.5 39.2 L24 43 L27.5 39.2"
            fill="none"
            stroke="#8F5512"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }

  if (special === 'rainbow') {
    return (
      <div
        className={`relative w-full h-full flex items-center justify-center rounded-full transition-transform duration-150 anim-special-telegraph ${
          selected ? 'scale-112 ring-2 ring-[#E8B243]' : ''
        } ${hinted ? 'anim-hint-glow' : ''}`}
        style={{
          boxShadow: selected
            ? '0 0 0 2px #E8B243, 0 2px 6px rgba(186, 134, 48, 0.36)'
            : '0 2px 4px rgba(186, 134, 48, 0.24)',
        }}
      >
        <svg viewBox="0 0 48 48" className="w-[94%] h-[94%]" aria-hidden="true">
          <circle
            cx="24"
            cy="24"
            r="18"
            fill="url(#cozySparkleOrb)"
            stroke="#9E6E24"
            strokeWidth="1.8"
          />
          <g className="origin-center anim-rainbow-spin" style={{ transformOrigin: '24px 24px' }}>
            <path
              d="M24 8 L27.2 20.8 L40 24 L27.2 27.2 L24 40 L20.8 27.2 L8 24 L20.8 20.8 Z"
              fill="#FFFDF8"
              stroke="#C98A2B"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </g>
          <circle cx="15" cy="14" r="1.6" fill="#FFFFFF" />
          <circle cx="33.5" cy="15.5" r="1.3" fill="#FFF7D6" />
          <circle cx="32" cy="34" r="1.5" fill="#FFFFFF" />
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full flex items-center justify-center rounded-[9px] transition-transform duration-150 ${
        selected ? 'scale-110 -translate-y-0.5' : ''
      } ${hinted ? 'anim-hint-glow' : ''}`}
      style={{
        background: selected
          ? 'radial-gradient(circle at 38% 30%, rgba(255,248,214,0.92) 0%, rgba(249,224,158,0.45) 100%)'
          : 'linear-gradient(165deg, rgba(255,253,249,0.78) 0%, rgba(244,232,213,0.48) 100%)',
        boxShadow: selected
          ? '0 0 0 2px #E5A732, 0 0 12px rgba(235,172,54,0.72), inset 0 1.5px 0 rgba(255,255,255,0.95)'
          : 'inset 0 1.5px 0 rgba(255,255,255,0.92), inset 0 -1.5px 0 rgba(145,112,78,0.18), 0 2px 3px rgba(78,52,26,0.22)',
      }}
    >
      {(special === 'line_h' || special === 'line_v') && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[2%] rounded-[9px] border-[2px] border-[#D99B34] bg-[#FFF4C8]/35 shadow-[0_0_6px_rgba(217,155,52,0.42)] anim-special-telegraph"
        />
      )}

      {special === 'bomb' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[1%] rounded-[9px] border-[2.2px] border-[#B9522B] bg-[radial-gradient(circle_at_center,rgba(255,226,142,0.42)_0%,rgba(224,104,58,0.22)_72%,transparent_100%)] shadow-[0_0_8px_rgba(208,90,46,0.5)] anim-special-telegraph"
        />
      )}

      <svg viewBox="0 0 48 48" className="w-[89%] h-[89%] relative z-10" aria-hidden="true">

        {color === 'ruby' && (
          /* CORAL ARMCHAIR */
          <g>
            {/* Soft contact shadow */}
            <ellipse cx="24" cy="40.5" rx="14" ry="2.6" fill="rgba(110,72,44,0.18)" />
            {/* Wooden stub legs */}
            <rect
              x="11.5"
              y="34.5"
              width="3.8"
              height="5.5"
              rx="1.4"
              fill="#8C5834"
              stroke="#5E381E"
              strokeWidth="1.2"
            />
            <rect
              x="32.7"
              y="34.5"
              width="3.8"
              height="5.5"
              rx="1.4"
              fill="#8C5834"
              stroke="#5E381E"
              strokeWidth="1.2"
            />
            {/* Rounded backrest */}
            <path
              d="M11 23 C11 12.5 15 9.5 24 9.5 C33 9.5 37 12.5 37 23 L37 32 L11 32 Z"
              fill="url(#cozyChairBack)"
              stroke="#7A3429"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            {/* Back cushion stitching subtle highlight */}
            <path
              d="M16 14.5 Q24 12.8 32 14.5"
              fill="none"
              stroke="#FFD4CC"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.7"
            />
            {/* Plump seat cushion */}
            <rect
              x="12"
              y="24"
              width="24"
              height="9.5"
              rx="4"
              fill="url(#cozyChairSeat)"
              stroke="#7A3429"
              strokeWidth="1.5"
            />
            {/* Front base apron */}
            <rect
              x="9.5"
              y="30"
              width="29"
              height="6"
              rx="2.6"
              fill="#D45747"
              stroke="#7A3429"
              strokeWidth="1.6"
            />
            {/* Left & Right rolled armrests */}
            <rect
              x="7.5"
              y="20.5"
              width="7.2"
              height="14.5"
              rx="3.6"
              fill="url(#cozyChairBack)"
              stroke="#7A3429"
              strokeWidth="1.6"
            />
            <rect
              x="33.3"
              y="20.5"
              width="7.2"
              height="14.5"
              rx="3.6"
              fill="url(#cozyChairBack)"
              stroke="#7A3429"
              strokeWidth="1.6"
            />
            <ellipse cx="11" cy="22.8" rx="1.8" ry="1.1" fill="#FFD4CC" opacity="0.72" />
            <ellipse cx="37" cy="22.8" rx="1.8" ry="1.1" fill="#FFD4CC" opacity="0.72" />
          </g>
        )}

        {color === 'sapphire' && (
          /* SKY-BLUE TUFTED THROW CUSHION */
          <g>
            <ellipse cx="24" cy="40.5" rx="12.5" ry="2.4" fill="rgba(76,104,130,0.16)" />
            {/* Plump cushion outer shape with pinched corners */}
            <path
              d="M9.5 11.5 Q24 8.5 38.5 11.5 Q41 24 38.5 36.5 Q24 39.5 9.5 36.5 Q7 24 9.5 11.5 Z"
              fill="url(#cozyPillowGrad)"
              stroke="#3E6B8E"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            {/* Inner seam border */}
            <path
              d="M12.5 14 Q24 11.8 35.5 14 Q37.5 24 35.5 34 Q24 36.2 12.5 34 Q10.5 24 12.5 14 Z"
              fill="none"
              stroke="#E7F4FD"
              strokeWidth="1.1"
              strokeDasharray="2.5 2"
              opacity="0.75"
            />
            {/* Tuft creases radiating from center button */}
            <path
              d="M24 24 L17.5 17.5 M24 24 L30.5 17.5 M24 24 L17.5 30.5 M24 24 L30.5 30.5"
              stroke="#4B7B9F"
              strokeWidth="1.3"
              strokeLinecap="round"
              opacity="0.65"
            />
            {/* Center button tuft */}
            <circle cx="24" cy="24" r="3.4" fill="#9BC8E8" stroke="#3E6B8E" strokeWidth="1.4" />
            <circle cx="23.2" cy="23.2" r="1" fill="#F0F8FF" opacity="0.9" />
            {/* Soft top-left highlight */}
            <path
              d="M13 13.5 Q18 12 23 12.2"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="1.8"
              strokeLinecap="round"
              opacity="0.8"
            />
          </g>
        )}

        {color === 'emerald' && (
          /* POTTED SAGE LEAFY PLANT */
          <g>
            <ellipse cx="24" cy="41" rx="10" ry="2.2" fill="rgba(96,74,48,0.16)" />
            {/* Back leaves */}
            <path
              d="M24 24 C20 15 19 8 24 5.5 C29 8 28 15 24 24 Z"
              fill="url(#cozyLeafDeep)"
              stroke="#346328"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M22 25 C14 21 9 14.5 10.5 10 C15 10 20 15.5 22 25 Z"
              fill="url(#cozyLeafLight)"
              stroke="#346328"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M26 25 C34 21 39 14.5 37.5 10 C33 10 28 15.5 26 25 Z"
              fill="url(#cozyLeafLight)"
              stroke="#346328"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Front lower splayed leaves */}
            <path
              d="M21 26 C14 25 8 22 8.5 17.5 C13 17 18.5 20.5 21 26 Z"
              fill="url(#cozyLeafDeep)"
              stroke="#346328"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path
              d="M27 26 C34 25 40 22 39.5 17.5 C35 17 29.5 20.5 27 26 Z"
              fill="url(#cozyLeafDeep)"
              stroke="#346328"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            {/* Leaf midribs */}
            <path
              d="M24 22 L24 9 M21 23 L13 13.5 M27 23 L35 13.5"
              stroke="#D8F3C8"
              strokeWidth="1.1"
              strokeLinecap="round"
              opacity="0.72"
            />
            {/* Terracotta/sand pot body */}
            <path
              d="M15 26 L33 26 L30.2 39.5 C30 40.4 28.8 41 24 41 C19.2 41 18 40.4 17.8 39.5 Z"
              fill="url(#cozyPotGrad)"
              stroke="#7A5432"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            {/* Pot rim */}
            <rect
              x="13.5"
              y="23.5"
              width="21"
              height="4.4"
              rx="2"
              fill="#EAD0AE"
              stroke="#7A5432"
              strokeWidth="1.5"
            />
            <path d="M16 32.5 H32" stroke="#9D7246" strokeWidth="1.1" opacity="0.55" />
          </g>
        )}

        {color === 'amber' && (
          /* WARM GOLDEN TABLE LAMP */
          <g>
            <ellipse cx="24" cy="41.2" rx="10.5" ry="2.2" fill="rgba(120,86,40,0.18)" />
            {/* Warm glow halo under lampshade */}
            <ellipse cx="24" cy="24.5" rx="12" ry="4" fill="#FFEFA8" opacity="0.55" />
            {/* Turned wood/brass base */}
            <ellipse
              cx="24"
              cy="39"
              rx="9.5"
              ry="3"
              fill="url(#cozyLampBase)"
              stroke="#7B5420"
              strokeWidth="1.5"
            />
            <path
              d="M20.5 38 C20.5 33.5 22 31.5 22 25.5 L26 25.5 C26 31.5 27.5 33.5 27.5 38 Z"
              fill="url(#cozyLampBase)"
              stroke="#7B5420"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            {/* Pull cord */}
            <line x1="28.5" y1="24" x2="28.5" y2="29.5" stroke="#8C6429" strokeWidth="1.2" />
            <circle cx="28.5" cy="30.2" r="1.2" fill="#E8B84A" stroke="#7B5420" strokeWidth="0.9" />
            {/* Flared fabric shade */}
            <path
              d="M15.5 8.5 Q24 7 32.5 8.5 L38 24.2 Q24 26.8 10 24.2 Z"
              fill="url(#cozyLampShade)"
              stroke="#855E1E"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            {/* Shade highlight pleats */}
            <path
              d="M19 9.5 L16 23.5 M24 9 L24 24.2"
              stroke="#FFF9DC"
              strokeWidth="1.4"
              strokeLinecap="round"
              opacity="0.7"
            />
            <ellipse
              cx="24"
              cy="8.5"
              rx="3"
              ry="1.1"
              fill="#D4A338"
              stroke="#855E1E"
              strokeWidth="1.1"
            />
          </g>
        )}

        {color === 'teal' && (
          /* STEAMING PASTEL LAVENDER COFFEE CUP & SAUCER */
          <g>
            <ellipse cx="24" cy="40.2" rx="14.5" ry="2.5" fill="rgba(92,70,104,0.16)" />
            {/* Subtle steam curls */}
            <path
              d="M18.5 16.5 C16.8 14.2 20 12.2 18.2 9.5"
              fill="none"
              stroke="#A384B8"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.82"
            />
            <path
              d="M23.5 15.5 C21.8 12.8 25.2 10.5 23.2 7.5"
              fill="none"
              stroke="#A384B8"
              strokeWidth="1.7"
              strokeLinecap="round"
              opacity="0.88"
            />
            <path
              d="M28.5 16.5 C26.8 14.2 30 12.2 28.2 9.5"
              fill="none"
              stroke="#A384B8"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.82"
            />
            {/* Saucer */}
            <ellipse
              cx="23.5"
              cy="36.5"
              rx="14.5"
              ry="4.2"
              fill="url(#cozyCupGrad)"
              stroke="#68477B"
              strokeWidth="1.6"
            />
            <ellipse cx="23.5" cy="35.8" rx="10" ry="2" fill="#F5EBFC" opacity="0.7" />
            {/* Cup handle */}
            <path
              d="M32.5 22.5 C38.5 22.5 39.2 30.5 32.5 31.5"
              fill="none"
              stroke="#68477B"
              strokeWidth="3.6"
              strokeLinecap="round"
            />
            <path
              d="M32.5 22.5 C38.5 22.5 39.2 30.5 32.5 31.5"
              fill="none"
              stroke="#DFC7F0"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
            {/* Cup body */}
            <path
              d="M12.5 20.5 L34.5 20.5 C34.5 31 30 36 23.5 36 C17 36 12.5 31 12.5 20.5 Z"
              fill="url(#cozyCupGrad)"
              stroke="#68477B"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            {/* Coffee rim & surface */}
            <ellipse
              cx="23.5"
              cy="20.5"
              rx="11"
              ry="3.1"
              fill="#F5ECFC"
              stroke="#68477B"
              strokeWidth="1.5"
            />
            <ellipse cx="23.5" cy="20.8" rx="8.4" ry="1.9" fill="#8C5F41" />
            {/* Glossy ceramic highlight */}
            <path
              d="M15.5 24.5 Q16 29.5 18.5 32.5"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="1.8"
              strokeLinecap="round"
              opacity="0.72"
            />
          </g>
        )}

        {color === 'amethyst' && (
          /* FROSTED PLUM-GOLD SCENTED CANDLE JAR (6-color boards) */
          <g>
            <ellipse cx="24" cy="41" rx="11" ry="2.2" fill="rgba(96,58,116,0.18)" />
            {/* Warm candle flame glow */}
            <circle cx="24" cy="11.5" r="6" fill="#FFE89E" opacity="0.55" />
            {/* Flame */}
            <path
              d="M24 5.5 C26.5 9 27.5 11.8 26.8 14 C26.2 15.8 21.8 15.8 21.2 14 C20.5 11.8 21.5 9 24 5.5 Z"
              fill="#FFBA3B"
              stroke="#9C570F"
              strokeWidth="1.1"
            />
            <path d="M24 9.5 C25 11.2 25.2 13 24 14 C22.8 13 23 11.2 24 9.5 Z" fill="#FFFDF2" />
            {/* Wick */}
            <line x1="24" y1="14.5" x2="24" y2="17.5" stroke="#4D311B" strokeWidth="1.4" />
            {/* Glass jar body */}
            <rect
              x="13"
              y="17.5"
              width="22"
              height="22"
              rx="5"
              fill="url(#cozyCandleGrad)"
              stroke="#5D2D78"
              strokeWidth="1.7"
            />
            {/* Wax top ellipse */}
            <ellipse
              cx="24"
              cy="18.2"
              rx="10.2"
              ry="2.6"
              fill="#FFF5E1"
              stroke="#5D2D78"
              strokeWidth="1.3"
            />
            {/* Brass decorative band + cream label */}
            <rect
              x="16.5"
              y="24.5"
              width="15"
              height="9.5"
              rx="2.5"
              fill="#FFF9EE"
              stroke="#B88B44"
              strokeWidth="1.3"
            />
            <path d="M20.5 29.2 H27.5" stroke="#9C6CB5" strokeWidth="1.5" strokeLinecap="round" />
            <path
              d="M15.8 21 L15.8 35"
              stroke="#FFFFFF"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.65"
            />
          </g>
        )}
      </svg>

      {/* Directional Line Blaster Overlays */}
      {special === 'line_h' && (
        <div className="absolute inset-0 z-20 flex items-center justify-between px-0.5 pointer-events-none">
          <svg viewBox="0 0 12 20" className="w-3 h-4 text-[#FFF7D6]">
            <path
              d="M9 2L2 10L9 18"
              fill="none"
              stroke="rgba(92,58,18,0.78)"
              strokeWidth="5.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M9 2L2 10L9 18"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="absolute inset-x-0 h-[3.5px] bg-[#FFE88C]/90 rounded-full shadow-[0_0_8px_rgba(235,175,55,0.9)]" />
          <svg viewBox="0 0 12 20" className="w-3 h-4 text-[#FFF7D6]">
            <path
              d="M3 2L10 10L3 18"
              fill="none"
              stroke="rgba(92,58,18,0.78)"
              strokeWidth="5.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M3 2L10 10L3 18"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}

      {special === 'line_v' && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-between py-0.5 pointer-events-none">
          <svg viewBox="0 0 20 12" className="w-4 h-3 text-[#FFF7D6]">
            <path
              d="M2 9L10 2L18 9"
              fill="none"
              stroke="rgba(92,58,18,0.78)"
              strokeWidth="5.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M2 9L10 2L18 9"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="absolute inset-y-0 w-[3.5px] bg-[#FFE88C]/90 rounded-full shadow-[0_0_8px_rgba(235,175,55,0.9)]" />
          <svg viewBox="0 0 20 12" className="w-4 h-3 text-[#FFF7D6]">
            <path
              d="M2 3L10 10L18 3"
              fill="none"
              stroke="rgba(92,58,18,0.78)"
              strokeWidth="5.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M2 3L10 10L18 3"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}

      {/* 3x3 Decor Bomb Corner Spark & Burst Emblem */}
      {special === 'bomb' && (
        <div className="absolute inset-0 z-20 pointer-events-none flex items-end justify-end p-[2px]">
          <svg viewBox="0 0 24 24" className="w-[46%] h-[46%]">
            <circle cx="12" cy="13.5" r="7.5" fill="#4E2B19" stroke="#FFD678" strokeWidth="1.6" />
            <path d="M12 6 L14 3.5 M14 3.5 L16.5 2.5" stroke="#8C4F28" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="17.2" cy="2.6" r="2.2" fill="#FFD147" stroke="#D1512A" strokeWidth="0.9" />
            <path
              d="M9 13.5 H15 M12 10.5 V16.5"
              stroke="#FFE89E"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          </svg>
        </div>
      )}

      {/* Woven Brass Lock Chain Overlay (1 or 2 HP) */}
      {effectiveChainHp > 0 && (
        <div className="absolute inset-0 z-30 rounded-[10px] pointer-events-none overflow-hidden">
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <line
              x1="3"
              y1="3"
              x2="45"
              y2="45"
              stroke={effectiveChainHp >= 2 ? '#D9C7B0' : '#EFE5D5'}
              strokeWidth={effectiveChainHp >= 2 ? '6' : '5'}
              strokeLinecap="round"
            />
            <line
              x1="3"
              y1="3"
              x2="45"
              y2="45"
              stroke={effectiveChainHp >= 2 ? '#4D3827' : '#7A5F46'}
              strokeWidth="2.4"
              strokeDasharray="5 4"
            />
            <line
              x1="45"
              y1="3"
              x2="3"
              y2="45"
              stroke={effectiveChainHp >= 2 ? '#D9C7B0' : '#EFE5D5'}
              strokeWidth={effectiveChainHp >= 2 ? '6' : '5'}
              strokeLinecap="round"
            />
            <line
              x1="45"
              y1="3"
              x2="3"
              y2="45"
              stroke={effectiveChainHp >= 2 ? '#4D3827' : '#7A5F46'}
              strokeWidth="2.4"
              strokeDasharray="5 4"
            />
            <circle
              cx="24"
              cy="24"
              r={effectiveChainHp >= 2 ? '8.8' : '7.5'}
              fill={effectiveChainHp >= 2 ? '#E5A83C' : '#F2CF80'}
              stroke="#5A3B16"
              strokeWidth="2"
            />
            {effectiveChainHp >= 2 ? (
              <text
                x="24"
                y="27.5"
                textAnchor="middle"
                fill="#4A2906"
                fontSize="11"
                fontWeight="900"
              >
                2
              </text>
            ) : (
              <rect x="21.6" y="22.3" width="4.8" height="4.4" rx="1" fill="#6B4A1E" />
            )}
          </svg>
        </div>
      )}
    </div>
  );
});

/**
 * Compact crisp SVG icon kept exported for HUD/modal summaries.
 */
export function ElementMiniIcon({
  element,
  className = 'w-4 h-4',
}: {
  element: ElementType;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      {element === 'fire' && (
        <path
          d="M12 2 C14.5 6.5 19 9.5 19 14.5 A7 7 0 1 1 5 14.5 C5 10 8.5 7 10 4.5 C10.6 6.5 11.4 6.5 12 2 Z"
          fill="#E46C5C"
          stroke="#FFE07D"
          strokeWidth="1.4"
        />
      )}
      {element === 'water' && (
        <circle cx="12" cy="12" r="9" fill="#8DC0E6" stroke="#FFFFFF" strokeWidth="1.5" />
      )}
      {element === 'earth' && (
        <polygon
          points="12,3 20,9 18,20 6,20 4,9"
          fill="#65A650"
          stroke="#D8F3C8"
          strokeWidth="1.5"
        />
      )}
      {element === 'air' && (
        <circle cx="12" cy="12" r="9" fill="#C9A8DF" stroke="#FFFFFF" strokeWidth="1.4" />
      )}
      {element === 'ether' && (
        <polygon points="12,2 17,12 12,22 7,12" fill="#F4C762" stroke="#FFFDF8" strokeWidth="1.4" />
      )}
    </svg>
  );
}

/**
 * Warm oak slatted wooden furniture crate with mini armchair emblem, matching image_4644a3.jpg.
 */
export const BlueprintCrateFrame = memo(function BlueprintCrateFrame({
  hp,
  maxHp,
  isReplayToken = false,
}: {
  hp: number;
  maxHp: number;
  isReplayToken?: boolean;
}) {
  const damaged = maxHp > 1 && hp < maxHp;

  return (
    <div
      className="relative w-full h-full rounded-[9px] overflow-hidden flex items-center justify-center"
      style={{
        background: isReplayToken
          ? 'linear-gradient(160deg, #C7E0F4 0%, #96BEE0 100%)'
          : 'linear-gradient(160deg, #E2BD8B 0%, #C7955D 100%)',
        boxShadow: isReplayToken
          ? 'inset 0 0 0 1.8px #4F7DA4, 0 1.5px 3px rgba(48,78,108,0.28)'
          : 'inset 0 0 0 1.8px #7B522C, 0 1.5px 3px rgba(84,56,28,0.28)',
      }}
    >
      <span
        className="pointer-events-none absolute inset-0 anim-crate-shimmer"
        style={{
          background:
            'radial-gradient(circle at 35% 30%, rgba(255,252,240,0.42) 0%, rgba(255,245,214,0) 70%)',
        }}
      />
      <svg
        viewBox="0 0 44 44"
        className="relative z-10 w-[94%] h-[94%] pointer-events-none"
        aria-hidden="true"
      >
        {/* Wooden crate outer corner rails */}
        <rect
          x="3"
          y="3"
          width="38"
          height="38"
          rx="4"
          fill={isReplayToken ? '#B8D5ED' : '#D9AA72'}
          stroke={isReplayToken ? '#456D91' : '#6E4826'}
          strokeWidth="2.1"
        />
        {/* Inner horizontal slats */}
        <rect
          x="8"
          y="8"
          width="28"
          height="28"
          rx="2.5"
          fill={isReplayToken ? '#E3F0FB' : '#F1D9B6'}
          stroke={isReplayToken ? '#5F8AB2' : '#8D6035'}
          strokeWidth="1.5"
        />
        <line
          x1="8.5"
          y1="15"
          x2="35.5"
          y2="15"
          stroke={isReplayToken ? '#A9C8E2' : '#C99F6D'}
          strokeWidth="1.15"
        />
        <line
          x1="8.5"
          y1="29"
          x2="35.5"
          y2="29"
          stroke={isReplayToken ? '#A9C8E2' : '#C99F6D'}
          strokeWidth="1.15"
        />
        {/* Mini carved armchair / star emblem inside crate */}
        {isReplayToken ? (
          <path
            d="M22 13.5 L24.6 18.8 L30.4 19.6 L26.2 23.7 L27.2 29.5 L22 26.8 L16.8 29.5 L17.8 23.7 L13.6 19.6 L19.4 18.8 Z"
            fill="#F4C754"
            stroke="#7A5212"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        ) : (
          <g>
            <path
              d="M15.5 21 C15.5 16.5 17.5 15 22 15 C26.5 15 28.5 16.5 28.5 21 L28.5 26.5 L15.5 26.5 Z"
              fill="#B67E47"
              stroke="#5C3819"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <rect
              x="13.5"
              y="20.5"
              width="3.6"
              height="7"
              rx="1.6"
              fill="#B8834E"
              stroke="#7A522C"
              strokeWidth="1.3"
            />
            <rect
              x="26.9"
              y="20.5"
              width="3.6"
              height="7"
              rx="1.6"
              fill="#B8834E"
              stroke="#7A522C"
              strokeWidth="1.3"
            />
            <rect
              x="15.2"
              y="24.8"
              width="13.6"
              height="3.4"
              rx="1.2"
              fill="#B8834E"
              stroke="#7A522C"
              strokeWidth="1.3"
            />
            <line
              x1="17.5"
              y1="28.2"
              x2="17.5"
              y2="30.5"
              stroke="#7A522C"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <line
              x1="26.5"
              y1="28.2"
              x2="26.5"
              y2="30.5"
              stroke="#7A522C"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* Corner wood nails */}
        <circle cx="5.8" cy="5.8" r="1" fill={isReplayToken ? '#5882A6' : '#8A6038'} />
        <circle cx="38.2" cy="5.8" r="1" fill={isReplayToken ? '#5882A6' : '#8A6038'} />
        <circle cx="5.8" cy="38.2" r="1" fill={isReplayToken ? '#5882A6' : '#8A6038'} />
        <circle cx="38.2" cy="38.2" r="1" fill={isReplayToken ? '#5882A6' : '#8A6038'} />

        {damaged && (
          <path
            d="M8 10 L19 20 L15 28 L35 34"
            fill="none"
            stroke="#FFFDF2"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.95"
          />
        )}
      </svg>
    </div>
  );
});

/**
 * Warm carved travertine stone blocker fitting the cream-and-wood aesthetic.
 */
export const StoneBlocker = memo(function StoneBlocker({ hp, maxHp }: { hp: number; maxHp: number }) {
  return (
    <div
      className="relative w-[94%] h-[94%] rounded-[9px] border-[1.8px] border-[#7E7060] flex items-center justify-center overflow-hidden"
      style={{
        background:
          hp > 1
            ? 'linear-gradient(155deg, #D5CBC0 0%, #ACA092 100%)'
            : 'linear-gradient(155deg, #E3DACF 0%, #C2B6A7 100%)',
        boxShadow: '0 2px 0 #7E7060, inset 0 2px 2px rgba(255,252,245,0.55)',
      }}
    >
      <svg viewBox="0 0 40 40" className="w-full h-full" aria-hidden="true">
        <rect
          x="5.5"
          y="5.5"
          width="29"
          height="29"
          rx="4.5"
          fill="none"
          stroke="#8F8171"
          strokeWidth="1.5"
          opacity="0.7"
        />
        <path
          d="M20 11 L27 20 L20 29 L13 20 Z"
          fill="none"
          stroke={hp > 1 ? '#6A5E50' : '#96773B'}
          strokeWidth="1.8"
          strokeLinejoin="round"
          opacity="0.78"
        />
        {maxHp > 1 && hp === 1 && (
          <path
            d="M7 7 L18 19 L14 29 L33 33"
            fill="none"
            stroke="#594C3F"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        )}
      </svg>
      <span className="absolute bottom-0.5 right-1.5 text-[10px] font-display font-extrabold text-[#4A3D31] bg-[#FFFDF9]/85 px-1 rounded-full border border-[#A69785] leading-tight tabular-nums">
        {hp}
      </span>
    </div>
  );
});
