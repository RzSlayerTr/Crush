import { FurnitureKind, FurnitureStyleOption } from '../game/types';

interface FurnitureArtProps {
  kind: FurnitureKind;
  style: FurnitureStyleOption;
  className?: string;
}

/**
 * Tactile, warm-shaded isometric furniture illustrations with soft contact shadows
 * and rounded bevels so every piece sits naturally inside the room architecture.
 */
export function FurnitureArt({ kind, style, className = 'w-full h-full' }: FurnitureArtProps) {
  const { primary, secondary, accent } = style;
  const uid = `${kind}-${style.id}`.replace(/[^a-zA-Z0-9_-]/g, '');

  switch (kind) {
    case 'rug':
    case 'statement_rug':
      return (
        <svg viewBox="0 0 220 110" className={className} aria-hidden="true">
          <defs>
            <linearGradient id={`rug-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={primary} />
              <stop offset="100%" stopColor={secondary} />
            </linearGradient>
          </defs>
          {/* Soft floor shadow */}
          <polygon points="110,12 208,56 110,101 12,56" fill="rgba(54,40,28,0.12)" />
          {/* Rug body */}
          <polygon
            points="110,8 206,53 110,98 14,53"
            fill={`url(#rug-${uid})`}
            stroke={secondary}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Subtle woven border */}
          <polygon
            points="110,18 184,53 110,88 36,53"
            fill="none"
            stroke={accent}
            strokeWidth={kind === 'statement_rug' ? '3.5' : '2.2'}
            strokeDasharray={kind === 'statement_rug' ? 'none' : '8 5'}
            opacity="0.82"
          />
          {kind === 'statement_rug' && (
            <polygon
              points="110,34 150,53 110,72 70,53"
              fill={accent}
              opacity="0.28"
              stroke={accent}
              strokeWidth="1.5"
            />
          )}
          {/* Fringe edges */}
          <g stroke={accent} strokeWidth="2" strokeLinecap="round" opacity="0.65">
            <line x1="20" y1="59" x2="14" y2="62" />
            <line x1="36" y1="67" x2="30" y2="70" />
            <line x1="52" y1="74" x2="46" y2="77" />
            <line x1="68" y1="82" x2="62" y2="85" />
            <line x1="84" y1="89" x2="78" y2="92" />
          </g>
        </svg>
      );

    case 'sofa':
      return (
        <svg viewBox="0 0 180 120" className={className} aria-hidden="true">
          {/* Grounded ambient contact shadow */}
          <ellipse cx="90" cy="100" rx="74" ry="13" fill="rgba(54,40,28,0.22)" />
          {/* Tapered oak legs */}
          <path
            d="M36 90 L32 103 M144 90 L148 103 M62 94 L60 105 M118 94 L120 105"
            stroke="#6E4C32"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          {/* Backrest */}
          <rect x="24" y="24" width="132" height="50" rx="18" fill={secondary} />
          <rect x="27" y="22" width="126" height="44" rx="16" fill={primary} />
          {/* Seat cushions */}
          <rect
            x="26"
            y="58"
            width="63"
            height="28"
            rx="9"
            fill={primary}
            stroke={secondary}
            strokeWidth="1.8"
          />
          <rect
            x="91"
            y="58"
            width="63"
            height="28"
            rx="9"
            fill={primary}
            stroke={secondary}
            strokeWidth="1.8"
          />
          {/* Base apron */}
          <rect x="24" y="80" width="132" height="14" rx="6" fill={secondary} />
          {/* Rounded arms */}
          <rect x="16" y="42" width="22" height="46" rx="11" fill={secondary} />
          <rect x="18" y="40" width="18" height="42" rx="9" fill={primary} />
          <rect x="142" y="42" width="22" height="46" rx="11" fill={secondary} />
          <rect x="144" y="40" width="18" height="42" rx="9" fill={primary} />
          {/* Cozy linen accent pillows */}
          <rect
            x="38"
            y="37"
            width="24"
            height="23"
            rx="6"
            fill={accent}
            transform="rotate(-10 50 48)"
          />
          <rect
            x="118"
            y="38"
            width="24"
            height="22"
            rx="6"
            fill={accent}
            transform="rotate(9 130 49)"
          />
          {/* Soft fabric highlight */}
          <path
            d="M40 27 Q90 22 140 27"
            stroke="rgba(255,255,255,0.42)"
            strokeWidth="3.5"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'sectional_sofa':
      return (
        <svg viewBox="0 0 210 130" className={className} aria-hidden="true">
          <ellipse cx="105" cy="108" rx="88" ry="14" fill="rgba(54,40,28,0.22)" />
          <path
            d="M28 96 L24 110 M182 96 L186 110 M122 104 L122 115"
            stroke="#6E4C32"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          {/* Backrest */}
          <rect x="18" y="22" width="174" height="48" rx="18" fill={secondary} />
          <rect x="21" y="20" width="168" height="42" rx="16" fill={primary} />
          {/* Seat cushions */}
          <rect
            x="20"
            y="54"
            width="56"
            height="28"
            rx="8"
            fill={primary}
            stroke={secondary}
            strokeWidth="1.6"
          />
          <rect
            x="78"
            y="54"
            width="56"
            height="28"
            rx="8"
            fill={primary}
            stroke={secondary}
            strokeWidth="1.6"
          />
          {/* Chaise lounge wing */}
          <rect
            x="135"
            y="54"
            width="55"
            height="42"
            rx="10"
            fill={primary}
            stroke={secondary}
            strokeWidth="1.6"
          />
          {/* Lower apron */}
          <rect x="18" y="76" width="118" height="14" rx="5" fill={secondary} />
          <rect x="134" y="88" width="56" height="13" rx="5" fill={secondary} />
          {/* Arms */}
          <rect x="10" y="42" width="20" height="46" rx="10" fill={secondary} />
          <rect x="12" y="40" width="16" height="42" rx="8" fill={primary} />
          <rect x="182" y="42" width="20" height="54" rx="10" fill={secondary} />
          <rect x="184" y="40" width="16" height="50" rx="8" fill={primary} />
          {/* Throw pillows */}
          <rect
            x="34"
            y="34"
            width="23"
            height="22"
            rx="6"
            fill={accent}
            transform="rotate(-8 45 45)"
          />
          <rect
            x="150"
            y="34"
            width="24"
            height="22"
            rx="6"
            fill={accent}
            transform="rotate(8 162 45)"
          />
          <path
            d="M36 25 Q105 20 174 25"
            stroke="rgba(255,255,255,0.44)"
            strokeWidth="3.5"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'coffee_table':
      return (
        <svg viewBox="0 0 150 96" className={className} aria-hidden="true">
          <ellipse cx="75" cy="79" rx="58" ry="11" fill="rgba(54,40,28,0.22)" />
          <path
            d="M38 56 L30 82 M112 56 L120 82 M56 60 L54 78 M94 60 L96 78"
            stroke={secondary}
            strokeWidth="6"
            strokeLinecap="round"
          />
          {/* Thick slab tabletop */}
          <ellipse cx="75" cy="48" rx="60" ry="20" fill={secondary} />
          <ellipse cx="75" cy="43" rx="60" ry="20" fill={primary} />
          <ellipse cx="66" cy="39" rx="34" ry="8" fill="rgba(255,255,255,0.28)" />
          {/* Ceramic tray & mug */}
          <ellipse cx="92" cy="42" rx="14" ry="5.5" fill={accent} opacity="0.92" />
          <rect
            x="86"
            y="30"
            width="9"
            height="11"
            rx="2.5"
            fill="#FFFDF8"
            stroke={secondary}
            strokeWidth="1"
          />
          <rect
            x="44"
            y="37"
            width="20"
            height="8"
            rx="2"
            fill="#FFF8EE"
            stroke={secondary}
            strokeWidth="1"
            transform="rotate(-6 54 41)"
          />
        </svg>
      );

    case 'marble_table':
      return (
        <svg viewBox="0 0 160 100" className={className} aria-hidden="true">
          <ellipse cx="80" cy="83" rx="58" ry="11" fill="rgba(54,40,28,0.22)" />
          {/* Sculpted pedestal drum */}
          <rect x="52" y="48" width="56" height="33" rx="10" fill={secondary} />
          <rect x="58" y="48" width="16" height="32" rx="4" fill="rgba(255,255,255,0.24)" />
          {/* Oval stone tabletop */}
          <ellipse cx="80" cy="45" rx="63" ry="20" fill={secondary} />
          <ellipse cx="80" cy="40" rx="63" ry="20" fill={primary} />
          <path
            d="M34 40 Q62 32 90 43 T128 38"
            fill="none"
            stroke={secondary}
            strokeWidth="1.6"
            opacity="0.45"
          />
          {/* Ceramic vase & sprig */}
          <path d="M72 37 C69 27 72 22 76 20 L84 20 C88 22 91 27 88 37 Z" fill={accent} />
          <circle cx="80" cy="14" r="5" fill="#6D9468" />
          <circle cx="86" cy="16" r="3.5" fill="#82A87D" />
        </svg>
      );

    case 'floor_lamp':
      return (
        <svg viewBox="0 0 90 190" className={className} aria-hidden="true">
          <ellipse cx="45" cy="176" rx="22" ry="7" fill="rgba(54,40,28,0.22)" />
          <ellipse cx="45" cy="173" rx="17" ry="6" fill={secondary} />
          <line
            x1="45"
            y1="62"
            x2="45"
            y2="171"
            stroke={secondary}
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <line
            x1="43"
            y1="64"
            x2="43"
            y2="169"
            stroke="rgba(255,255,255,0.38)"
            strokeWidth="1.8"
          />
          {/* Warm soft glow halo */}
          <ellipse cx="45" cy="64" rx="28" ry="18" fill={accent} opacity="0.42" />
          {/* Linen drum shade */}
          <polygon
            points="24,18 66,18 75,62 15,62"
            fill={primary}
            stroke={secondary}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <polygon points="24,18 45,18 39,62 15,62" fill="rgba(255,255,255,0.32)" />
          <ellipse cx="45" cy="18" rx="21" ry="4.5" fill={accent} opacity="0.92" />
        </svg>
      );

    case 'arch_lamp':
      return (
        <svg viewBox="0 0 130 195" className={className} aria-hidden="true">
          <ellipse cx="32" cy="180" rx="21" ry="7" fill="rgba(54,40,28,0.24)" />
          <ellipse cx="32" cy="176" rx="18" ry="6.5" fill={secondary} />
          <path
            d="M32 174 L32 82 Q32 18 92 22 L92 48"
            fill="none"
            stroke={secondary}
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <ellipse cx="92" cy="70" rx="24" ry="18" fill={accent} opacity="0.4" />
          <path
            d="M68 62 A24 24 0 0 1 116 62 Z"
            fill={primary}
            stroke={secondary}
            strokeWidth="2"
          />
          <ellipse cx="92" cy="62" rx="24" ry="6.5" fill={accent} />
        </svg>
      );

    case 'pendant_light':
      return (
        <svg viewBox="0 0 130 130" className={className} aria-hidden="true">
          <ellipse cx="65" cy="5" rx="13" ry="4" fill={secondary} />
          <line x1="65" y1="5" x2="65" y2="50" stroke={secondary} strokeWidth="3.5" />
          <circle cx="65" cy="49" r="5.5" fill={secondary} />
          <ellipse cx="65" cy="96" rx="44" ry="18" fill={accent} opacity="0.42" />
          <path
            d="M22 80 A43 32 0 0 1 108 80 Z"
            fill={primary}
            stroke={secondary}
            strokeWidth="2.4"
          />
          <path
            d="M34 74 A28 20 0 0 1 65 53"
            stroke="rgba(255,255,255,0.5)"
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
          />
          <ellipse
            cx="65"
            cy="80"
            rx="43"
            ry="9"
            fill={accent}
            stroke={secondary}
            strokeWidth="1.5"
          />
        </svg>
      );

    case 'platform_bed':
      return (
        <svg viewBox="0 0 210 140" className={className} aria-hidden="true">
          <ellipse cx="105" cy="118" rx="90" ry="14" fill="rgba(54,40,28,0.22)" />
          <rect x="26" y="18" width="158" height="46" rx="14" fill={secondary} />
          <rect x="30" y="21" width="150" height="40" rx="11" fill="#7D583B" />
          <rect x="20" y="54" width="170" height="58" rx="12" fill="#8C6546" />
          {/* Crisp linen mattress & duvet */}
          <rect x="24" y="46" width="162" height="52" rx="10" fill={accent} />
          <rect x="24" y="66" width="162" height="36" rx="10" fill={primary} />
          <rect x="24" y="66" width="162" height="10" rx="4" fill={secondary} opacity="0.28" />
          {/* Soft pillows */}
          <rect
            x="36"
            y="37"
            width="60"
            height="24"
            rx="8"
            fill="#FFFDF8"
            stroke="#E0D5C5"
            strokeWidth="1.4"
          />
          <rect
            x="114"
            y="37"
            width="60"
            height="24"
            rx="8"
            fill="#FFFDF8"
            stroke="#E0D5C5"
            strokeWidth="1.4"
          />
          <rect x="20" y="96" width="170" height="17" rx="5" fill="#6E4C32" />
        </svg>
      );

    case 'desk':
      return (
        <svg viewBox="0 0 190 126" className={className} aria-hidden="true">
          <ellipse cx="95" cy="108" rx="76" ry="12" fill="rgba(54,40,28,0.22)" />
          <line
            x1="34"
            y1="62"
            x2="26"
            y2="108"
            stroke={secondary}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <line
            x1="156"
            y1="62"
            x2="164"
            y2="108"
            stroke={secondary}
            strokeWidth="6"
            strokeLinecap="round"
          />
          {/* Side drawer unit */}
          <rect x="122" y="58" width="38" height="38" rx="5" fill={secondary} />
          <line
            x1="133"
            y1="71"
            x2="149"
            y2="71"
            stroke={accent}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <line
            x1="133"
            y1="84"
            x2="149"
            y2="84"
            stroke={accent}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          {/* Desktop */}
          <rect
            x="16"
            y="48"
            width="158"
            height="16"
            rx="6"
            fill={primary}
            stroke={secondary}
            strokeWidth="1.8"
          />
          {/* Laptop */}
          <rect x="66" y="24" width="46" height="26" rx="3.5" fill="#4C443D" />
          <rect x="69" y="27" width="40" height="20" rx="2" fill="#E8F0F2" />
          <rect x="60" y="48" width="58" height="5" rx="2" fill="#6E6359" />
          {/* Ceramic desk cup */}
          <rect
            x="34"
            y="36"
            width="10"
            height="12"
            rx="2.5"
            fill={accent}
            stroke={secondary}
            strokeWidth="1"
          />
        </svg>
      );

    case 'bookshelf':
      return (
        <svg viewBox="0 0 110 185" className={className} aria-hidden="true">
          <ellipse cx="55" cy="174" rx="44" ry="8" fill="rgba(54,40,28,0.22)" />
          <rect x="14" y="14" width="82" height="158" rx="9" fill={secondary} />
          <rect x="20" y="22" width="70" height="31" rx="4" fill="#F2EAE0" opacity="0.9" />
          <rect x="20" y="61" width="70" height="31" rx="4" fill="#F2EAE0" opacity="0.9" />
          <rect x="20" y="100" width="70" height="31" rx="4" fill="#F2EAE0" opacity="0.9" />
          <rect x="20" y="139" width="70" height="25" rx="4" fill={primary} />
          {/* Tasteful neutral & muted book spines */}
          <rect x="26" y="27" width="9" height="26" rx="1.5" fill="#6B8E76" />
          <rect x="37" y="31" width="9" height="22" rx="1.5" fill="#C97E56" />
          <rect x="48" y="26" width="8" height="27" rx="1.5" fill="#5D7D99" />
          <circle cx="74" cy="43" r="9" fill={accent} opacity="0.88" />
          <rect x="26" y="66" width="11" height="26" rx="1.5" fill={accent} />
          <rect x="39" y="70" width="9" height="22" rx="1.5" fill="#9E8770" />
          <rect x="64" y="65" width="9" height="27" rx="1.5" fill="#6B8E76" />
          <rect x="75" y="69" width="9" height="23" rx="1.5" fill="#C89B58" />
          <rect x="28" y="105" width="10" height="26" rx="1.5" fill="#5D7D99" />
          <rect x="40" y="108" width="9" height="23" rx="1.5" fill="#C97E56" />
          <rect x="68" y="114" width="14" height="17" rx="3" fill="#B59B7E" />
        </svg>
      );

    case 'plant_monstera':
      return (
        <svg viewBox="0 0 120 148" className={className} aria-hidden="true">
          <ellipse cx="60" cy="136" rx="34" ry="8" fill="rgba(54,40,28,0.22)" />
          <path
            d="M36 90 L84 90 L76 134 L44 134 Z"
            fill={accent}
            stroke="#6E4C32"
            strokeWidth="1.5"
            strokeOpacity="0.35"
          />
          <rect x="31" y="84" width="58" height="9" rx="4.5" fill={accent} />
          <path
            d="M60 88 C52 60 36 44 20 40"
            stroke={secondary}
            strokeWidth="3.5"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M60 88 C68 58 84 44 100 38"
            stroke={secondary}
            strokeWidth="3.5"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M60 88 L60 28"
            stroke={secondary}
            strokeWidth="3.5"
            fill="none"
            strokeLinecap="round"
          />
          <ellipse cx="26" cy="40" rx="21" ry="13" fill={primary} transform="rotate(-24 26 40)" />
          <ellipse cx="94" cy="39" rx="21" ry="13" fill={primary} transform="rotate(24 94 39)" />
          <ellipse cx="60" cy="24" rx="16" ry="20" fill={primary} />
          <ellipse cx="46" cy="58" rx="16" ry="11" fill={secondary} transform="rotate(-12 46 58)" />
          <ellipse cx="74" cy="60" rx="15" ry="10" fill={secondary} transform="rotate(14 74 60)" />
        </svg>
      );

    case 'fiddle_tree':
      return (
        <svg viewBox="0 0 120 190" className={className} aria-hidden="true">
          <ellipse cx="60" cy="176" rx="33" ry="8" fill="rgba(54,40,28,0.22)" />
          <path d="M36 130 L84 130 L76 174 L44 174 Z" fill={accent} />
          <rect x="31" y="124" width="58" height="9" rx="4.5" fill={accent} />
          <path
            d="M60 128 C58 98 63 72 60 32"
            stroke="#6E4C32"
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
          />
          <ellipse cx="38" cy="84" rx="22" ry="13" fill={secondary} transform="rotate(-16 38 84)" />
          <ellipse cx="82" cy="78" rx="22" ry="13" fill={secondary} transform="rotate(16 82 78)" />
          <ellipse cx="38" cy="56" rx="21" ry="12" fill={primary} transform="rotate(-24 38 56)" />
          <ellipse cx="82" cy="50" rx="21" ry="12" fill={primary} transform="rotate(24 82 50)" />
          <ellipse cx="60" cy="30" rx="22" ry="18" fill={primary} />
        </svg>
      );

    case 'wall_art':
      return (
        <svg viewBox="0 0 176 116" className={className} aria-hidden="true">
          {/* Soft drop shadow on plaster wall */}
          <rect x="10" y="14" width="46" height="90" rx="4" fill="rgba(54,40,28,0.16)" />
          <rect x="67" y="14" width="46" height="90" rx="4" fill="rgba(54,40,28,0.16)" />
          <rect x="124" y="14" width="46" height="90" rx="4" fill="rgba(54,40,28,0.16)" />
          {/* Three framed botanical/abstract panels */}
          <rect
            x="8"
            y="10"
            width="46"
            height="90"
            rx="3"
            fill={primary}
            stroke="#6E523A"
            strokeWidth="4"
          />
          <circle cx="31" cy="56" r="14" fill={accent} opacity="0.88" />
          <rect
            x="65"
            y="10"
            width="46"
            height="90"
            rx="3"
            fill={primary}
            stroke="#6E523A"
            strokeWidth="4"
          />
          <path d="M73 84 Q88 30 103 84 Z" fill={secondary} opacity="0.82" />
          <circle cx="88" cy="34" r="7" fill={accent} />
          <rect
            x="122"
            y="10"
            width="46"
            height="90"
            rx="3"
            fill={primary}
            stroke="#6E523A"
            strokeWidth="4"
          />
          <rect x="132" y="28" width="26" height="48" rx="13" fill={accent} opacity="0.85" />
        </svg>
      );

    case 'armchair':
      return (
        <svg viewBox="0 0 130 126" className={className} aria-hidden="true">
          <ellipse cx="65" cy="110" rx="44" ry="10" fill="rgba(54,40,28,0.22)" />
          <line
            x1="36"
            y1="88"
            x2="28"
            y2="110"
            stroke={accent}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <line
            x1="94"
            y1="88"
            x2="102"
            y2="110"
            stroke={accent}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <rect x="24" y="22" width="82" height="58" rx="22" fill={secondary} />
          <rect x="28" y="20" width="74" height="50" rx="20" fill={primary} />
          <rect x="16" y="48" width="98" height="42" rx="18" fill={secondary} />
          <rect x="22" y="54" width="86" height="32" rx="14" fill={primary} />
          <path
            d="M40 28 Q65 23 90 28"
            stroke="rgba(255,255,255,0.44)"
            strokeWidth="3.5"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}
