import { ElementType, GemColor, SpecialType } from '../game/types';

interface GemTileProps {
  color: GemColor;
  special?: SpecialType;
  selected?: boolean;
  hinted?: boolean;
  chained?: boolean;
}

/**
 * Distinct 3D tactile Elemental Crystal & Orb pieces crafted after resource_467af3_final_ready.jpg:
 * - Fire (ruby): Glowing red-orange flame jewel crackling with golden lava embers
 * - Water (sapphire): Translucent cyan-blue swirling ocean wave orb with fluid highlights
 * - Earth (emerald): Mossy stone & emerald gemstone with sprouting leaves, blossom & roots
 * - Air (teal): Ethereal pale cyan-white translucent orb with swirling wind vortex
 * - Light / Ether (amber): Golden-purple winged celestial crystal emitting starlight sparkles
 * - Arcane Ether (amethyst): Violet-gold faceted cosmic prism crystal for 6-element boards
 */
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
        className={`relative w-full h-full flex items-center justify-center rounded-full transition-transform duration-150 ${
          selected ? 'scale-112 ring-2 ring-[#FFE58F]' : ''
        } ${hinted ? 'anim-hint-glow' : ''}`}
        style={{
          filter: 'drop-shadow(0 3px 6px rgba(255, 200, 80, 0.55))',
        }}
      >
        <svg viewBox="0 0 48 48" className="w-[94%] h-[94%] anim-rainbow-spin" aria-hidden="true">
          <defs>
            <radialGradient id="nexusCoreGrad" cx="45%" cy="40%" r="55%">
              <stop offset="0%" stopColor="#FFFDF8" />
              <stop offset="30%" stopColor="#FFE169" />
              <stop offset="60%" stopColor="#5ECBFF" />
              <stop offset="85%" stopColor="#D86BFF" />
              <stop offset="100%" stopColor="#FF5F2E" />
            </radialGradient>
          </defs>
          <circle
            cx="24"
            cy="24"
            r="19"
            fill="url(#nexusCoreGrad)"
            stroke="#FFF4B8"
            strokeWidth="2.5"
          />
          <polygon
            points="24,7 34,24 24,41 14,24"
            fill="rgba(255,255,255,0.72)"
            stroke="#7B4316"
            strokeWidth="1.2"
          />
          <polygon points="7,24 24,14 41,24 24,34" fill="rgba(255,255,255,0.34)" />
          <circle cx="24" cy="24" r="5" fill="#FFFDF8" />
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full flex items-center justify-center transition-transform duration-150 ${
        selected ? 'scale-110' : ''
      } ${hinted ? 'anim-hint-glow' : ''}`}
      style={{
        filter: selected
          ? 'drop-shadow(0 0 8px rgba(255, 232, 130, 0.95)) drop-shadow(0 3px 4px rgba(10,6,4,0.65))'
          : 'drop-shadow(0 3px 3px rgba(10, 6, 4, 0.58))',
      }}
    >
      {/* Special Booster Elemental Aura Ring */}
      {(special === 'line_h' || special === 'line_v') && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[2%] rounded-full border-[2px] border-[#FFF3B0]/85 shadow-[0_0_12px_rgba(255,222,102,0.8)]"
        />
      )}

      <svg viewBox="0 0 48 48" className="w-[92%] h-[92%] relative z-10" aria-hidden="true">
        <defs>
          <radialGradient id="elFireOuter" cx="50%" cy="62%" r="54%">
            <stop offset="0%" stopColor="#FFF7A6" />
            <stop offset="35%" stopColor="#FF9124" />
            <stop offset="72%" stopColor="#E63612" />
            <stop offset="100%" stopColor="#8F1408" />
          </radialGradient>
          <radialGradient id="elFireInner" cx="50%" cy="68%" r="48%">
            <stop offset="0%" stopColor="#FFFDF0" />
            <stop offset="55%" stopColor="#FFD23F" />
            <stop offset="100%" stopColor="#FF6B1A" />
          </radialGradient>

          <radialGradient id="elWaterOrb" cx="38%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#DCF6FF" />
            <stop offset="32%" stopColor="#4BC2FF" />
            <stop offset="72%" stopColor="#1475D6" />
            <stop offset="100%" stopColor="#093A7E" />
          </radialGradient>

          <linearGradient id="elEarthCrystal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#A8F779" />
            <stop offset="45%" stopColor="#3CB34A" />
            <stop offset="100%" stopColor="#165C22" />
          </linearGradient>

          <radialGradient id="elAirSphere" cx="35%" cy="30%" r="68%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="38%" stopColor="#D4F1FC" />
            <stop offset="76%" stopColor="#7EBEE0" />
            <stop offset="100%" stopColor="#417C9E" />
          </radialGradient>

          <linearGradient id="elEtherPrism" x1="0" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#FFF9DF" />
            <stop offset="40%" stopColor="#FFD07B" />
            <stop offset="75%" stopColor="#E394FF" />
            <stop offset="100%" stopColor="#8D3BD4" />
          </linearGradient>

          <radialGradient id="elArcaneOrb" cx="36%" cy="30%" r="66%">
            <stop offset="0%" stopColor="#FCE7FF" />
            <stop offset="38%" stopColor="#C464FF" />
            <stop offset="78%" stopColor="#7622BA" />
            <stop offset="100%" stopColor="#3A0B66" />
          </radialGradient>
        </defs>

        {color === 'ruby' && (
          /* ATEŞ (FIRE): Glowing red-orange flame jewel crackling with sparks & embers */
          <g>
            {/* Outer warm flame aura */}
            <path
              d="M24 3 C28 11 38 18 39 29 C39.5 38 32.8 44 24 44 C15.2 44 8.5 38 9 29 C10 19 16 14 19 9 C20 13 21.5 14.5 22.5 12 C23.5 9 23 5.5 24 3 Z"
              fill="url(#elFireOuter)"
              stroke="#5E0E04"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            {/* Secondary swirling flame tongue */}
            <path
              d="M24 11 C28 17 34.5 22.5 34.5 30.5 C34.5 37 29.8 41.2 24 41.2 C18.2 41.2 13.5 37 13.5 30.5 C13.5 24 18 19.5 21 15.5 C21.8 18.2 23 18.5 24 11 Z"
              fill="url(#elFireInner)"
            />
            {/* Glowing bright lava core */}
            <path
              d="M24 22 C26.8 25.5 29.2 28.5 29.2 32.5 C29.2 36 26.8 38.5 24 38.5 C21.2 38.5 18.8 36 18.8 32.5 C18.8 28.5 21.2 25.5 24 22 Z"
              fill="#FFFCE0"
              opacity="0.92"
            />
            {/* Crackling embers & sparks */}
            <circle cx="11" cy="15" r="1.7" fill="#FFCE4B" />
            <circle cx="36" cy="13" r="1.5" fill="#FFE875" />
            <circle cx="38" cy="21" r="1.2" fill="#FF9233" />
          </g>
        )}

        {color === 'sapphire' && (
          /* SU (WATER): Translucent deep cyan-blue swirling wave orb with specular highlights */
          <g>
            <circle
              cx="24"
              cy="24.5"
              r="18.5"
              fill="url(#elWaterOrb)"
              stroke="#09366E"
              strokeWidth="1.8"
            />
            {/* Cresting inner ocean wave */}
            <path
              d="M8.5 26 C13 18 20.5 16 25.5 20.5 C28.5 23 25 27.5 22 25.2 C25 21.5 19.5 19.5 16 23.5 C12.5 27.5 18 35.5 27 35.5 C33.5 35.5 38.5 30.5 40 25.5 C39 35.5 32.2 41.5 24 41.5 C15 41.5 8 34.5 8.5 26 Z"
              fill="#8CE4FF"
              opacity="0.62"
            />
            <path
              d="M12.5 28.5 C16.5 21.5 25 19 29 22.8 C27 20.2 20 19.5 15.5 24"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.1"
              strokeLinecap="round"
              opacity="0.92"
            />
            {/* Glossy fluid specular highlights */}
            <ellipse
              cx="16.5"
              cy="14.5"
              rx="4.8"
              ry="2.6"
              transform="rotate(-28 16.5 14.5)"
              fill="#FFFFFF"
              opacity="0.88"
            />
            <circle cx="33.5" cy="31" r="1.7" fill="#D4F5FF" opacity="0.85" />
          </g>
        )}

        {color === 'emerald' && (
          /* TOPRAK (EARTH): Forest-green gemstone with stone rock base, sprouting leaves & roots */
          <g>
            {/* Earthy stone crag & emerald core */}
            <polygon
              points="24,6 37,16 40,34 30,42 15,41 8,31 12,15"
              fill="#5D5146"
              stroke="#2D251E"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <polygon
              points="24,8 34,17 31,34 17,35 13,18"
              fill="url(#elEarthCrystal)"
              stroke="#194F21"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <polygon points="24,10 31,17 24,23 17,17" fill="#B6FC8E" opacity="0.72" />
            {/* Twisting green vines & roots wrapping the stone */}
            <path
              d="M9.5 31 C13 26 20 26.5 25 32.5 C29 37 35.5 36.5 38.5 31.5"
              fill="none"
              stroke="#4DC959"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d="M11 22 C16 20 22 23 26 21"
              fill="none"
              stroke="#329B3F"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            {/* Sprouting leaves + golden earth flower bud */}
            <path
              d="M10 21 C5.5 18 6 12 12 14 C13 17 12.5 20 10 21 Z"
              fill="#72E564"
              stroke="#1D5E23"
              strokeWidth="1.2"
            />
            <path
              d="M36 16 C40 12 43 16 39 21 C36.5 21 35 18.5 36 16 Z"
              fill="#60D453"
              stroke="#1D5E23"
              strokeWidth="1.2"
            />
            <circle cx="32.5" cy="11.5" r="2.6" fill="#FFD24C" stroke="#8F570B" strokeWidth="1" />
          </g>
        )}

        {color === 'teal' && (
          /* HAVA (AIR): Ethereal pale cyan-white swirling wind vortex / mini-tornado sphere */
          <g>
            <circle
              cx="24"
              cy="24.5"
              r="18.5"
              fill="url(#elAirSphere)"
              stroke="#3F7494"
              strokeWidth="1.7"
            />
            {/* Swirling translucent wind vortex spirals */}
            <path
              d="M11 22 C15 15 26 14 31 18.5 C34.5 21.8 30 27 24.5 25 C21 23.8 22.5 19.5 26.5 20.5"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.8"
              strokeLinecap="round"
              opacity="0.94"
            />
            <path
              d="M13 30 C18 26.5 28 28 34.5 24 C37.5 22 38 27.5 34 32 C29.5 36.8 18.5 36.5 15 32.5"
              fill="none"
              stroke="#EBF9FF"
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity="0.88"
            />
            <path
              d="M18 36 C22 38.5 28 37.5 31.5 34.5"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="1.9"
              strokeLinecap="round"
              opacity="0.75"
            />
            {/* Tiny wind-borne leaf/spark wisp */}
            <ellipse
              cx="16"
              cy="13.5"
              rx="4.2"
              ry="2"
              transform="rotate(-24 16 13.5)"
              fill="#FFFFFF"
              opacity="0.82"
            />
          </g>
        )}

        {color === 'amber' && (
          /* IŞIK / ETER (LIGHT / ETHER): Golden-purple winged celestial diamond emblem */
          <g>
            {/* Left & Right Celestial Angel Wings */}
            <path
              d="M17 24 C10 21 5.5 15 6.5 9.5 C10 11 13.5 13 17 16.5 C11 14 8.5 17 9 20.5 C12 20.5 14.5 21.8 17 24 Z"
              fill="#FFFDF8"
              stroke="#A37CB8"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path
              d="M31 24 C38 21 42.5 15 41.5 9.5 C38 11 34.5 13 31 16.5 C37 14 39.5 17 39 20.5 C36 20.5 33.5 21.8 31 24 Z"
              fill="#FFFDF8"
              stroke="#A37CB8"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path
              d="M18 28 C12.5 29 9.5 26 8.5 23 C12 23.5 15 24.5 18 26.5 Z"
              fill="#F3E6FF"
              stroke="#A37CB8"
              strokeWidth="1"
            />
            <path
              d="M30 28 C35.5 29 38.5 26 39.5 23 C36 23.5 33 24.5 30 26.5 Z"
              fill="#F3E6FF"
              stroke="#A37CB8"
              strokeWidth="1"
            />
            {/* Radiant Golden-Violet Celestial Crystal Core */}
            <polygon
              points="24,6 33,19 31,36 24,43 17,36 15,19"
              fill="url(#elEtherPrism)"
              stroke="#7A4212"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <polygon points="24,9 30,19 24,25 18,19" fill="rgba(255,255,255,0.88)" />
            <polygon points="24,25 30,19 29,34 24,40" fill="rgba(227, 148, 255, 0.55)" />
            {/* Magical 4-point star sparkles */}
            <path d="M12 37 L13 34 L14 37 L17 38 L14 39 L13 42 L12 39 L9 38 Z" fill="#FFF2A6" />
            <path
              d="M35 36 L36 33.5 L37 36 L39.5 37 L37 38 L36 40.5 L35 38 L32.5 37 Z"
              fill="#FFF2A6"
            />
          </g>
        )}

        {color === 'amethyst' && (
          /* KOZMİK ETER (ARCANE CRYSTAL for 6-element boards) */
          <g>
            <circle
              cx="24"
              cy="24.5"
              r="18"
              fill="url(#elArcaneOrb)"
              stroke="#3B0B66"
              strokeWidth="1.8"
            />
            <polygon
              points="24,10 34,24.5 24,39 14,24.5"
              fill="#F7C9FF"
              opacity="0.72"
              stroke="#FFFDF8"
              strokeWidth="1.3"
            />
            <circle cx="24" cy="24.5" r="4.5" fill="#FFF2A6" />
            <ellipse
              cx="16.5"
              cy="15"
              rx="4"
              ry="2.2"
              transform="rotate(-28 16.5 15)"
              fill="#FFFFFF"
              opacity="0.86"
            />
          </g>
        )}
      </svg>

      {/* Directional Line Blaster Overlays */}
      {special === 'line_h' && (
        <div className="absolute inset-0 z-20 flex items-center justify-between px-0.5 pointer-events-none">
          <svg
            viewBox="0 0 12 20"
            className="w-3 h-4 text-[#FFF6C4] drop-shadow-[0_1px_2px_rgba(30,20,10,0.85)]"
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
          <span className="absolute inset-x-0 h-[4px] bg-[#FFF4B0]/90 rounded-full shadow-[0_0_9px_rgba(255,220,110,0.95)]" />
          <svg
            viewBox="0 0 12 20"
            className="w-3 h-4 text-[#FFF6C4] drop-shadow-[0_1px_2px_rgba(30,20,10,0.85)]"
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
            className="w-4 h-3 text-[#FFF6C4] drop-shadow-[0_1px_2px_rgba(30,20,10,0.85)]"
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
          <span className="absolute inset-y-0 w-[4px] bg-[#FFF4B0]/90 rounded-full shadow-[0_0_9px_rgba(255,220,110,0.95)]" />
          <svg
            viewBox="0 0 20 12"
            className="w-4 h-3 text-[#FFF6C4] drop-shadow-[0_1px_2px_rgba(30,20,10,0.85)]"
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

      {/* Ancient Brass & Iron Lock Chain Overlay */}
      {chained && (
        <div className="absolute inset-0 z-30 rounded-[10px] pointer-events-none overflow-hidden">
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
 * Compact crisp SVG element icon for HUD formula strip and Fusion Chest badges.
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
          fill="#FF5C28"
          stroke="#FFE07D"
          strokeWidth="1.4"
        />
      )}
      {element === 'water' && (
        <circle cx="12" cy="12" r="9" fill="#2BA2F7" stroke="#BCEBFF" strokeWidth="1.5" />
      )}
      {element === 'earth' && (
        <polygon
          points="12,3 20,9 18,20 6,20 4,9"
          fill="#41BA52"
          stroke="#C2F79E"
          strokeWidth="1.5"
        />
      )}
      {element === 'air' && (
        <g>
          <circle cx="12" cy="12" r="9" fill="#BFE7F8" stroke="#FFFFFF" strokeWidth="1.4" />
          <path
            d="M7 10 C9.5 7.5 14.5 7.5 16 10.5 M8 14.5 C11 16 15 15.5 16.5 13"
            fill="none"
            stroke="#457E9E"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </g>
      )}
      {element === 'ether' && (
        <polygon points="12,2 17,12 12,22 7,12" fill="#F5C758" stroke="#FFFDF8" strokeWidth="1.4" />
      )}
    </svg>
  );
}

/**
 * Ornate Elemental Furniture Treasure Chest matching resource_467af3_final_ready.jpg:
 * Warm oak or royal sapphire chest with golden corner straps, elemental rune gems (red/blue/green/white),
 * and glowing cracks on hit.
 */
export function BlueprintCrateFrame({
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
      className="relative w-full h-full rounded-[10px] overflow-hidden flex items-center justify-center"
      style={{
        background: isReplayToken
          ? 'linear-gradient(155deg, #275291 0%, #152E58 100%)'
          : 'linear-gradient(155deg, #5A3A22 0%, #362112 100%)',
        boxShadow: isReplayToken
          ? 'inset 0 0 0 2px #4A95E8, 0 0 12px rgba(75,180,255,0.65)'
          : 'inset 0 0 0 2px #D99B3B, 0 0 12px rgba(255, 200, 75, 0.55)',
      }}
    >
      <span
        className="pointer-events-none absolute inset-0 anim-crate-shimmer"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, rgba(255,244,185,0.4) 0%, rgba(255,235,160,0) 70%)',
        }}
      />
      <svg
        viewBox="0 0 44 44"
        className="relative z-10 w-[94%] h-[94%] pointer-events-none"
        aria-hidden="true"
      >
        {/* Ornate chest body */}
        <rect
          x="4"
          y="10"
          width="36"
          height="26"
          rx="5"
          fill={isReplayToken ? '#2665BD' : '#8A4E24'}
          stroke="#F4C152"
          strokeWidth="2.4"
        />
        {/* Arched lid */}
        <path
          d="M5 18 Q22 6 39 18 Z"
          fill={isReplayToken ? '#3C86E8' : '#AD6730'}
          stroke="#FFE082"
          strokeWidth="2"
        />
        {/* Golden vertical trim bands */}
        <rect x="11" y="11" width="3.5" height="24" rx="1" fill="#F4C152" />
        <rect x="29.5" y="11" width="3.5" height="24" rx="1" fill="#F4C152" />
        {/* Elemental Rune Clasp in Center */}
        <polygon
          points="22,15 27,22 22,29 17,22"
          fill={isReplayToken ? '#88E3FF' : '#FFB9F0'}
          stroke="#FFFDF8"
          strokeWidth="1.5"
        />
        {/* 4 Elemental Corner Gems (Fire red, Water blue, Earth green, Air white) */}
        <circle cx="7" cy="13" r="1.8" fill="#FF5A2A" />
        <circle cx="37" cy="13" r="1.8" fill="#46B8FF" />
        <circle cx="7" cy="33" r="1.8" fill="#52D664" />
        <circle cx="37" cy="33" r="1.8" fill="#E8F9FF" />

        {damaged && (
          <path
            d="M8 12 L20 21 L16 29 L35 34"
            fill="none"
            stroke="#FFF4B8"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.95"
          />
        )}
      </svg>
    </div>
  );
}

/**
 * Ancient mossy granite monolith blocker etched with glowing elemental runes.
 */
export function StoneBlocker({ hp, maxHp }: { hp: number; maxHp: number }) {
  return (
    <div
      className="relative w-[94%] h-[94%] rounded-[10px] border-[2px] border-[#38332E] flex items-center justify-center overflow-hidden"
      style={{
        background:
          hp > 1
            ? 'linear-gradient(155deg, #7A746B 0%, #4A443D 100%)'
            : 'linear-gradient(155deg, #9C9489 0%, #635B52 100%)',
        boxShadow: '0 3px 0 #2A2520, inset 0 2px 2px rgba(255,250,242,0.35)',
      }}
    >
      <svg viewBox="0 0 40 40" className="w-full h-full" aria-hidden="true">
        {/* Moss accents */}
        <path d="M2 6 Q10 2 16 7 L4 11 Z" fill="#5BA84E" opacity="0.85" />
        {/* Etched glowing rune symbol */}
        <path
          d="M20 8 L28 20 L20 32 L12 20 Z M20 13 L20 27"
          fill="none"
          stroke={hp > 1 ? '#70D6FF' : '#FFE066'}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.85"
        />
        {maxHp > 1 && hp === 1 && (
          <path
            d="M6 6 L18 19 L14 29 L35 34"
            fill="none"
            stroke="#241E18"
            strokeWidth="3"
            strokeLinecap="round"
          />
        )}
      </svg>
      <span className="absolute bottom-0.5 right-1.5 text-[10px] font-display font-extrabold text-[#FFFDF8] drop-shadow-[0_1px_2px_rgba(20,16,12,0.95)] tabular-nums">
        {hp}
      </span>
    </div>
  );
}
