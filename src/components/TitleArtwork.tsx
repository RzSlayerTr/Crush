/**
 * Bespoke painterly SVG logo for the Tile & Style Main Menu:
 * - TileAndStyleLogo: Glossy 3D logo with tilted teal/gold gem & cozy house
 */

export function TileAndStyleLogo() {
  return (
    <svg
      viewBox="0 0 360 88"
      className="w-[316px] max-w-full h-auto select-none"
      role="img"
      aria-label="Tile & Style"
      style={{
        filter: 'drop-shadow(0 5px 8px rgba(72, 42, 16, 0.34))',
      }}
    >
      <defs>
        <linearGradient id="logoGemBevel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF0A0" />
          <stop offset="50%" stopColor="#E6A12E" />
          <stop offset="100%" stopColor="#A65E14" />
        </linearGradient>
        <linearGradient id="logoGemCore" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#72F2D4" />
          <stop offset="48%" stopColor="#26B99E" />
          <stop offset="100%" stopColor="#127A6A" />
        </linearGradient>
        <linearGradient id="logoTileGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF196" />
          <stop offset="35%" stopColor="#FFCB42" />
          <stop offset="72%" stopColor="#F59B1B" />
          <stop offset="100%" stopColor="#D66D0D" />
        </linearGradient>
        <linearGradient id="logoStyleGreen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#C9F573" />
          <stop offset="38%" stopColor="#6CD443" />
          <stop offset="75%" stopColor="#32A236" />
          <stop offset="100%" stopColor="#1E6B24" />
        </linearGradient>
        <linearGradient id="logoRoofTerracotta" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FF8D6E" />
          <stop offset="100%" stopColor="#C8462B" />
        </linearGradient>
      </defs>

      {/* Left tilted golden-beveled teal diamond gem */}
      <g transform="translate(34, 44) rotate(-8)">
        <rect
          x="-23"
          y="-23"
          width="46"
          height="46"
          rx="10"
          transform="rotate(45)"
          fill="#6E3B12"
          stroke="#FFF9EC"
          strokeWidth="4"
        />
        <rect
          x="-20"
          y="-20"
          width="40"
          height="40"
          rx="8"
          transform="rotate(45)"
          fill="url(#logoGemBevel)"
        />
        <rect
          x="-14"
          y="-14"
          width="28"
          height="28"
          rx="5"
          transform="rotate(45)"
          fill="url(#logoGemCore)"
          stroke="#B9FFF0"
          strokeWidth="1.5"
        />
        {/* Gem sparkle facets */}
        <polygon points="0,-13 8,0 0,13 -8,0" fill="rgba(255,255,255,0.42)" />
        <ellipse
          cx="-6"
          cy="-7"
          rx="4"
          ry="2.2"
          transform="rotate(-40 -6 -7)"
          fill="#FFFFFF"
          opacity="0.82"
        />
      </g>

      {/* Right tilted cozy cottage emblem */}
      <g transform="translate(321, 37) rotate(11)">
        {/* Outer cream sticker border */}
        <path
          d="M-21 -3 L0 -23 L21 -3 L17 20 L-17 20 Z"
          fill="#FFF9EC"
          stroke="#FFF9EC"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        {/* Grass base */}
        <ellipse
          cx="0"
          cy="20"
          rx="19"
          ry="4.5"
          fill="#4BA845"
          stroke="#265A24"
          strokeWidth="1.6"
        />
        {/* House body */}
        <rect
          x="-14"
          y="-2"
          width="28"
          height="21"
          rx="3"
          fill="#FFF5DE"
          stroke="#6E3E18"
          strokeWidth="2.2"
        />
        {/* Window & door */}
        <rect
          x="-10"
          y="3"
          width="8"
          height="8"
          rx="1.5"
          fill="#8CD7F5"
          stroke="#6E3E18"
          strokeWidth="1.5"
        />
        <line x1="-6" y1="3" x2="-6" y2="11" stroke="#6E3E18" strokeWidth="1.2" />
        <line x1="-10" y1="7" x2="-2" y2="7" stroke="#6E3E18" strokeWidth="1.2" />
        <rect
          x="2"
          y="5"
          width="8"
          height="14"
          rx="1.5"
          fill="#B76A32"
          stroke="#6E3E18"
          strokeWidth="1.5"
        />
        {/* Terracotta roof */}
        <path
          d="M-20 0 L0 -18 L20 0 L15 2 L0 -12 L-15 2 Z"
          fill="url(#logoRoofTerracotta)"
          stroke="#6E2414"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <rect
          x="8"
          y="-15"
          width="5"
          height="9"
          rx="1"
          fill="#C85338"
          stroke="#6E2414"
          strokeWidth="1.5"
        />
      </g>

      {/* Chunky 3D Typography: Outer cream sticker + warm brown extrusion + glossy gradient */}
      <g
        fontFamily="Outfit, system-ui, sans-serif"
        fontWeight="900"
        fontSize="48"
        letterSpacing="-1.4"
      >
        {/* Cream outer halo */}
        <text x="66" y="60" fill="#FFF9EC" stroke="#FFF9EC" strokeWidth="12" strokeLinejoin="round">
          Tile &amp; Style
        </text>
        {/* Warm chestnut extrusion shadow */}
        <text
          x="66"
          y="62"
          fill="#6E3B12"
          stroke="#6E3B12"
          strokeWidth="6.5"
          strokeLinejoin="round"
        >
          Tile &amp; Style
        </text>
        {/* Top glossy fill */}
        <text x="66" y="59" stroke="#7A4216" strokeWidth="2.4" paintOrder="stroke fill">
          <tspan fill="url(#logoTileGold)">Tile &amp; </tspan>
          <tspan fill="url(#logoStyleGreen)">Style</tspan>
        </text>
      </g>

      {/* Tiny golden sparkle accents */}
      <path
        d="M58 18 L60 22 L64 24 L60 26 L58 30 L56 26 L52 24 L56 22 Z"
        fill="#FFF7C2"
        opacity="0.92"
      />
      <path
        d="M294 14 L295.5 17 L298.5 18.5 L295.5 20 L294 23 L292.5 20 L289.5 18.5 L292.5 17 Z"
        fill="#FFF7C2"
        opacity="0.92"
      />
    </svg>
  );
}
