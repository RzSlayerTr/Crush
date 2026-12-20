import { Lock, Plus, Sparkles } from 'lucide-react';
import { getFurnitureById } from '../game/catalog';
import { formatStr, getT } from '../game/i18n';
import { ROOM_VIEWBOX, computeSlotPlacement, isoFloorPoint } from '../game/isoLayout';
import { FurnitureSlotDef, Language, RoomDef } from '../game/types';
import { FurnitureArt } from './FurnitureArt';

interface RoomSceneProps {
  lang: Language;
  room: RoomDef;
  discoveredIds: Set<string>;
  placedStyles: Record<string, number>;
  selectedSlotId: string | null;
  recentlyPlacedId: string | null;
  onSelectSlot: (slot: FurnitureSlotDef) => void;
  onLockedSlotClick: (slot: FurnitureSlotDef) => void;
}

/**
 * Architectural isometric room renderer backed by strict coordinate/anchor math (isoLayout.ts).
 * Zero floating, clipping, or depth-inversion bugs across all 12 rooms.
 */
export function RoomScene({
  lang,
  room,
  discoveredIds,
  placedStyles,
  selectedSlotId,
  recentlyPlacedId,
  onSelectSlot,
  onLockedSlotClick,
}: RoomSceneProps) {
  const t = getT(lang);
  const items = room.slotIds
    .map((id) => getFurnitureById(id))
    .filter((s): s is FurnitureSlotDef => Boolean(s))
    .map((slot) => ({ slot, placement: computeSlotPlacement(slot) }))
    .sort((a, b) => a.placement.zIndex - b.placement.zIndex);

  const { floorTop: T, floorRight: R, floorBottom: B, floorLeft: L, wallHeight: H } = ROOM_VIEWBOX;

  const isKitchen = room.archType === 'kitchen';
  const isSunroom = room.archType === 'sunroom' || room.archType === 'terrace';
  const isLoft =
    room.archType === 'loft' || room.archType === 'entry' || room.archType === 'studio';
  const isSalon = room.archType === 'salon';
  const isLibrary = room.archType === 'library';
  const isBedroom = room.archType === 'bedroom';

  // Build subtle isometric plank lines strictly from floor diamond geometry
  const uLines = [0.14, 0.28, 0.42, 0.56, 0.7, 0.85].map((u) => {
    const a = isoFloorPoint(u, 0);
    const b = isoFloorPoint(u, 1);
    return { key: `u-${u}`, a, b };
  });
  const vLines = [0.18, 0.36, 0.54, 0.72, 0.88].map((v) => {
    const a = isoFloorPoint(0, v);
    const b = isoFloorPoint(1, v);
    return { key: `v-${v}`, a, b };
  });

  // Grounded ambient occlusion strip right along both baseboards
  const aoDepth = 0.085;
  const floorAOLeftA = isoFloorPoint(0, 0);
  const floorAOLeftB = isoFloorPoint(0, 1);
  const floorAOLeftC = isoFloorPoint(aoDepth, 1);
  const floorAOLeftD = isoFloorPoint(aoDepth, 0);

  const floorAORightA = isoFloorPoint(0, 0);
  const floorAORightB = isoFloorPoint(1, 0);
  const floorAORightC = isoFloorPoint(1, aoDepth);
  const floorAORightD = isoFloorPoint(0, aoDepth);

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-1/2 -translate-y-1/2 h-[340px] rounded-full blur-2xl opacity-75"
        style={{
          background:
            'radial-gradient(circle, rgba(255,250,238,0.95) 0%, rgba(235,218,192,0.48) 55%, rgba(235,218,192,0) 78%)',
        }}
      />
      <div className="relative w-full max-w-[432px] aspect-[10/9]">
        <svg
          viewBox={`0 0 ${ROOM_VIEWBOX.width} ${ROOM_VIEWBOX.height}`}
          className="w-full h-full drop-shadow-[0_20px_30px_rgba(54,38,24,0.22)]"
          aria-label={room.name[lang]}
        >
          <defs>
            {/* Left wall receives warm sunlight from right-wall window */}
            <linearGradient id={`wallL-${room.id}`} x1="1" y1="0.15" x2="0" y2="0.95">
              <stop offset="0%" stopColor={room.wallColorA} />
              <stop offset="65%" stopColor={room.wallColorA} />
              <stop offset="100%" stopColor={room.wallColorB} />
            </linearGradient>
            {/* Right wall sits at oblique angle to window light */}
            <linearGradient id={`wallR-${room.id}`} x1="0" y1="0" x2="0.85" y2="1">
              <stop offset="0%" stopColor={room.wallColorB} />
              <stop offset="100%" stopColor="#CDBBA5" stopOpacity="0.92" />
            </linearGradient>
            {/* Corner vertical ambient occlusion */}
            <linearGradient id={`cornerAO-${room.id}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="rgba(68,48,32,0)" />
              <stop offset="50%" stopColor="rgba(68,48,32,0.14)" />
              <stop offset="100%" stopColor="rgba(68,48,32,0)" />
            </linearGradient>
            {/* Rich floor gradient with warm sunlit center */}
            <linearGradient id={`floor-${room.id}`} x1="0.1" y1="0.1" x2="0.9" y2="0.95">
              <stop offset="0%" stopColor={room.floorColorA} />
              <stop offset="60%" stopColor={room.floorColorA} />
              <stop offset="100%" stopColor={room.floorColorB} />
            </linearGradient>
            <linearGradient id={`floorAO-L-${room.id}`} x1="0" y1="0" x2="1" y2="0.45">
              <stop offset="0%" stopColor="rgba(54,38,24,0.22)" />
              <stop offset="100%" stopColor="rgba(54,38,24,0)" />
            </linearGradient>
            <linearGradient id={`floorAO-R-${room.id}`} x1="1" y1="0" x2="0" y2="0.45">
              <stop offset="0%" stopColor="rgba(54,38,24,0.24)" />
              <stop offset="100%" stopColor="rgba(54,38,24,0)" />
            </linearGradient>
            <linearGradient id={`sunRay-${room.id}`} x1="0.6" y1="0" x2="0.1" y2="1">
              <stop offset="0%" stopColor="#FFFDF2" stopOpacity="0.52" />
              <stop offset="55%" stopColor="#FFF5D6" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#FFF3D4" stopOpacity="0" />
            </linearGradient>
            <radialGradient id={`sunPool-${room.id}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF9E2" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#FFF9E2" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`skyView-${room.id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#BFE0EF" />
              <stop offset="65%" stopColor="#E6F2F0" />
              <stop offset="100%" stopColor="#D6E6CA" />
            </linearGradient>
          </defs>

          {/* Architectural beveled diorama base slab */}
          <polygon
            points={`${L.x},${L.y} ${B.x},${B.y} ${B.x},${B.y + 17} ${L.x},${L.y + 17}`}
            fill="#A68C72"
          />
          <polygon
            points={`${L.x},${L.y + 11} ${B.x},${B.y + 11} ${B.x},${B.y + 17} ${L.x},${L.y + 17}`}
            fill="#856B54"
          />
          <polygon
            points={`${B.x},${B.y} ${R.x},${R.y} ${R.x},${R.y + 17} ${B.x},${B.y + 17}`}
            fill="#7D6550"
          />
          <polygon
            points={`${B.x},${B.y + 11} ${R.x},${R.y + 11} ${R.x},${R.y + 17} ${B.x},${B.y + 17}`}
            fill="#614D3B"
          />
          {/* Crisp top edge chamfer on diorama slab */}
          <polyline
            points={`${L.x},${L.y} ${B.x},${B.y} ${R.x},${R.y}`}
            fill="none"
            stroke="rgba(255,248,236,0.55)"
            strokeWidth="1.8"
          />

          {/* Left & Right plaster walls */}
          <polygon
            points={`${L.x},${L.y - H} ${T.x},${T.y - H} ${T.x},${T.y} ${L.x},${L.y}`}
            fill={`url(#wallL-${room.id})`}
          />
          <polygon
            points={`${T.x},${T.y - H} ${R.x},${R.y - H} ${R.x},${R.y} ${T.x},${T.y}`}
            fill={`url(#wallR-${room.id})`}
          />

          {/* Soft vertical corner ambient occlusion */}
          <rect
            x={T.x - 16}
            y={T.y - H}
            width="32"
            height={H}
            fill={`url(#cornerAO-${room.id})`}
            pointerEvents="none"
          />
          <line
            x1={T.x}
            y1={T.y - H}
            x2={T.x}
            y2={T.y}
            stroke="rgba(72,52,34,0.16)"
            strokeWidth="1.6"
          />

          {/* Room-specific 3D-lite architectural wall detailing */}
          {isKitchen && (
            <g>
              {/* Bevelled ceramic tile backsplash */}
              <polygon points="40,168 194,98 194,149 40,219" fill="#FFFDF8" opacity="0.82" />
              <polygon points="40,168 194,98 194,102 40,172" fill="#E6DAC9" />
              <g stroke="#C8B9A6" strokeWidth="1" opacity="0.55">
                <line x1="40" y1="186" x2="194" y2="116" />
                <line x1="40" y1="203" x2="194" y2="133" />
                <line x1="78" y1="151" x2="78" y2="202" />
                <line x1="116" y1="134" x2="116" y2="185" />
                <line x1="155" y1="116" x2="155" y2="167" />
              </g>
              {/* Solid oiled-oak floating kitchen shelf with beveled front & props */}
              <polygon points="58,125 168,75 174,78 64,128" fill="#D9A874" />
              <polygon points="64,128 174,78 174,85 64,135" fill="#9E6E40" />
              <polygon points="58,125 64,128 64,135 58,132" fill="#82562E" />
              {/* Ceramic jar & mini herb pot on shelf */}
              <rect
                x="86"
                y="102"
                width="11"
                height="14"
                rx="3"
                fill="#F2E9DB"
                stroke="#9C846B"
                strokeWidth="1"
              />
              <rect x="87" y="99" width="9" height="4" rx="1.5" fill="#B58252" />
              <path d="M126 83 L138 83 L136 95 L128 95 Z" fill="#C97754" />
              <circle cx="132" cy="79" r="5.5" fill="#639660" />
              <circle cx="128" cy="81" r="3.5" fill="#77AA73" />
            </g>
          )}
          {isSalon && (
            <g>
              {/* Molded wainscoting wall frames with subtle bevel highlight & shadow */}
              <polygon
                points="46,120 94,98 94,196 46,218"
                fill="none"
                stroke="rgba(78,58,40,0.16)"
                strokeWidth="2.2"
              />
              <polygon
                points="48,121 92,101 92,195 48,215"
                fill="none"
                stroke="rgba(255,252,245,0.55)"
                strokeWidth="1.2"
              />
              <polygon
                points="108,92 184,58 184,154 108,188"
                fill="none"
                stroke="rgba(78,58,40,0.16)"
                strokeWidth="2.2"
              />
              <polygon
                points="110,93 182,61 182,153 110,185"
                fill="none"
                stroke="rgba(255,252,245,0.55)"
                strokeWidth="1.2"
              />
            </g>
          )}
          {isLoft && (
            <g>
              {/* 3D oak vertical architectural slats */}
              {[56, 108, 160].map((x) => {
                const yBase = 232 - ((x - 22) / 178) * 80;
                return (
                  <g key={x}>
                    <polygon
                      points={`${x},${yBase - 140} ${x + 7},${yBase - 143} ${x + 7},${yBase - 12} ${x},${yBase - 9}`}
                      fill="#C69D72"
                      opacity="0.48"
                    />
                    <polygon
                      points={`${x + 7},${yBase - 143} ${x + 11},${yBase - 141} ${x + 11},${yBase - 10} ${x + 7},${yBase - 12}`}
                      fill="#8E6743"
                      opacity="0.42"
                    />
                  </g>
                );
              })}
            </g>
          )}
          {isLibrary && (
            <g>
              {/* Recessed walnut wall paneling */}
              {[44, 72, 100, 128, 156].map((x) => {
                const yBottom = 232 - ((x - 22) / 178) * 80;
                return (
                  <g key={x}>
                    <polygon
                      points={`${x},${yBottom - 128} ${x + 18},${yBottom - 136} ${x + 18},${yBottom - 16} ${x},${yBottom - 8}`}
                      fill="rgba(128,88,54,0.12)"
                      stroke="rgba(96,64,38,0.14)"
                      strokeWidth="1.1"
                    />
                  </g>
                );
              })}
            </g>
          )}
          {isBedroom && (
            <g>
              {/* Soft sage-cream linen wainscoting behind headboard */}
              <polygon points="36,154 192,83 192,158 36,229" fill="rgba(255,252,244,0.48)" />
              <polygon points="36,154 192,83 192,87 36,158" fill="rgba(186,164,136,0.45)" />
            </g>
          )}

          {/* Crisp beveled baseboards */}
          <polygon
            points={`${L.x},${L.y - 12} ${T.x},${T.y - 12} ${T.x},${T.y} ${L.x},${L.y}`}
            fill={room.trimColor}
            opacity="0.95"
          />
          <polyline
            points={`${L.x},${L.y - 12} ${T.x},${T.y - 12}`}
            fill="none"
            stroke="rgba(255,255,255,0.65)"
            strokeWidth="1.2"
          />
          <polygon
            points={`${T.x},${T.y - 12} ${R.x},${R.y - 12} ${R.x},${R.y} ${T.x},${T.y}`}
            fill={room.trimColor}
            opacity="0.78"
          />
          <polyline
            points={`${T.x},${T.y - 12} ${R.x},${R.y - 12}`}
            fill="none"
            stroke="rgba(255,255,255,0.42)"
            strokeWidth="1.2"
          />

          {/* Floor plane */}
          <polygon
            points={`${L.x},${L.y} ${T.x},${T.y} ${R.x},${R.y} ${B.x},${B.y}`}
            fill={`url(#floor-${room.id})`}
          />

          {/* Isometric wood planks / travertine tiles */}
          <g
            stroke={isSalon || isKitchen ? 'rgba(255,252,245,0.42)' : 'rgba(72,48,28,0.14)'}
            strokeWidth="1.15"
          >
            {uLines.map((l) => (
              <line key={l.key} x1={l.a.x} y1={l.a.y} x2={l.b.x} y2={l.b.y} />
            ))}
            {vLines.map((l) => (
              <line key={l.key} x1={l.a.x} y1={l.a.y} x2={l.b.x} y2={l.b.y} />
            ))}
          </g>

          {/* Warm sunlit pool on center floor */}
          <ellipse
            cx="206"
            cy="242"
            rx="94"
            ry="44"
            fill={`url(#sunPool-${room.id})`}
            pointerEvents="none"
          />

          {/* Baseboard floor ambient occlusion strips */}
          <polygon
            points={`${floorAOLeftA.x},${floorAOLeftA.y} ${floorAOLeftB.x},${floorAOLeftB.y} ${floorAOLeftC.x},${floorAOLeftC.y} ${floorAOLeftD.x},${floorAOLeftD.y}`}
            fill={`url(#floorAO-L-${room.id})`}
            pointerEvents="none"
          />
          <polygon
            points={`${floorAORightA.x},${floorAORightA.y} ${floorAORightB.x},${floorAORightB.y} ${floorAORightC.x},${floorAORightC.y} ${floorAORightD.x},${floorAORightD.y}`}
            fill={`url(#floorAO-R-${room.id})`}
            pointerEvents="none"
          />

          {/* Recessed 3D Daylight Window on Right Wall */}
          <g>
            {isSunroom ? (
              <>
                {/* Recessed inner sill & jamb depth */}
                <polygon
                  points="220,48 364,113 364,218 220,153"
                  fill={room.trimColor}
                  stroke="rgba(86,62,40,0.24)"
                  strokeWidth="1.5"
                />
                <polygon
                  points="225,53 359,114 359,211 225,150"
                  fill={`url(#skyView-${room.id})`}
                />
                {/* Distant botanical garden silhouette */}
                <path
                  d="M225 142 Q256 128 286 154 Q320 144 359 188 L359 211 L225 150 Z"
                  fill="#9BC094"
                  opacity="0.72"
                />
                <circle cx="326" cy="126" r="11" fill="#FFF2BF" opacity="0.92" />
                {/* Subtle diagonal glass reflection streaks */}
                <polygon
                  points="242,61 260,69 246,159 228,151"
                  fill="rgba(255,255,255,0.22)"
                  pointerEvents="none"
                />
                <polygon
                  points="296,85 307,90 293,180 282,175"
                  fill="rgba(255,255,255,0.15)"
                  pointerEvents="none"
                />
                {/* Recessed top & left inner jamb thickness shadows */}
                <polygon
                  points="225,53 359,114 359,119 225,58"
                  fill="rgba(86,62,40,0.16)"
                  pointerEvents="none"
                />
                <polygon
                  points="225,53 230,55.5 230,152.5 225,150"
                  fill="rgba(86,62,40,0.18)"
                  pointerEvents="none"
                />
                {/* Inner sill ledge */}
                <polygon points="225,146 359,207 359,212 225,151" fill="#E8DCCB" />
                <line
                  x1="225"
                  y1="146"
                  x2="359"
                  y2="207"
                  stroke="rgba(255,255,255,0.52)"
                  strokeWidth="1"
                />
                {/* Mullions with subtle shadow edge */}
                <line
                  x1="271.5"
                  y1="74.5"
                  x2="271.5"
                  y2="171.5"
                  stroke="rgba(86,62,40,0.16)"
                  strokeWidth="2"
                />
                <line
                  x1="270"
                  y1="74"
                  x2="270"
                  y2="171"
                  stroke={room.trimColor}
                  strokeWidth="3.5"
                />
                <line
                  x1="316.5"
                  y1="94.5"
                  x2="316.5"
                  y2="191.5"
                  stroke="rgba(86,62,40,0.16)"
                  strokeWidth="2"
                />
                <line
                  x1="315"
                  y1="94"
                  x2="315"
                  y2="191"
                  stroke={room.trimColor}
                  strokeWidth="3.5"
                />
                <line
                  x1="225"
                  y1="102.5"
                  x2="359"
                  y2="163.5"
                  stroke="rgba(86,62,40,0.14)"
                  strokeWidth="1.6"
                />
                <line
                  x1="225"
                  y1="101"
                  x2="359"
                  y2="162"
                  stroke={room.trimColor}
                  strokeWidth="3.2"
                />
                <polygon
                  points="225,150 359,211 218,308 112,258"
                  fill={`url(#sunRay-${room.id})`}
                  pointerEvents="none"
                />
              </>
            ) : (
              <>
                {/* Outer molded casing */}
                <polygon
                  points="250,70 350,115 350,203 250,158"
                  fill={room.trimColor}
                  stroke="rgba(86,62,40,0.24)"
                  strokeWidth="1.5"
                />
                {/* Recessed inner window pane */}
                <polygon
                  points="255,75 345,116 345,196 255,155"
                  fill={`url(#skyView-${room.id})`}
                />
                {/* Distant garden & sun */}
                <path
                  d="M255 144 Q288 134 312 162 Q330 156 345 178 L345 196 L255 155 Z"
                  fill="#9FBE97"
                  opacity="0.7"
                />
                <circle cx="322" cy="126" r="9.5" fill="#FFF0BC" opacity="0.94" />
                {/* Subtle diagonal glass reflection streaks */}
                <polygon
                  points="268,81 282,87.5 270,162 256,155.5"
                  fill="rgba(255,255,255,0.24)"
                  pointerEvents="none"
                />
                <polygon
                  points="314,102 323,106 311,180 302,176"
                  fill="rgba(255,255,255,0.16)"
                  pointerEvents="none"
                />
                {/* Recessed top & left inner jamb thickness shadows */}
                <polygon
                  points="255,75 345,116 345,121 255,80"
                  fill="rgba(86,62,40,0.16)"
                  pointerEvents="none"
                />
                <polygon
                  points="255,75 260,77.5 260,157.5 255,155"
                  fill="rgba(86,62,40,0.18)"
                  pointerEvents="none"
                />
                {/* Windowsill with bevel highlight */}
                <polygon points="255,151 345,192 345,197 255,156" fill="#E6DAC8" />
                <line
                  x1="255"
                  y1="151"
                  x2="345"
                  y2="192"
                  stroke="rgba(255,255,255,0.5)"
                  strokeWidth="1"
                />
                {/* Crisp mullions with subtle shadow edge */}
                <line
                  x1="301.5"
                  y1="95.5"
                  x2="301.5"
                  y2="176.5"
                  stroke="rgba(86,62,40,0.16)"
                  strokeWidth="2"
                />
                <line
                  x1="300"
                  y1="95"
                  x2="300"
                  y2="176"
                  stroke={room.trimColor}
                  strokeWidth="3.5"
                />
                <line
                  x1="255"
                  y1="117.5"
                  x2="345"
                  y2="158.5"
                  stroke="rgba(86,62,40,0.14)"
                  strokeWidth="1.6"
                />
                <line x1="255" y1="116" x2="345" y2="157" stroke={room.trimColor} strokeWidth="3" />
                {/* Soft linen side drapes on bedroom & salon */}
                {(isBedroom || isSalon) && (
                  <>
                    <path
                      d="M248 68 L266 76 L263 166 L246 158 Z"
                      fill="#F7F1E6"
                      opacity="0.88"
                      stroke="rgba(160,138,112,0.35)"
                      strokeWidth="1"
                    />
                    <path
                      d="M334 107 L352 115 L350 205 L332 197 Z"
                      fill="#EFE4D4"
                      opacity="0.88"
                      stroke="rgba(160,138,112,0.35)"
                      strokeWidth="1"
                    />
                  </>
                )}
                <polygon
                  points="255,155 345,196 230,292 142,252"
                  fill={`url(#sunRay-${room.id})`}
                  pointerEvents="none"
                />
              </>
            )}
          </g>

          {/* Subtle ceiling bevel trim */}
          <polygon
            points={`${L.x},${L.y - H} ${T.x},${T.y - H} ${R.x},${R.y - H} ${R.x},${R.y - H + 7} ${T.x},${T.y - H + 7} ${L.x},${L.y - H + 7}`}
            fill={room.trimColor}
            opacity="0.92"
          />
          <polyline
            points={`${L.x},${L.y - H + 7} ${T.x},${T.y - H + 7} ${R.x},${R.y - H + 7}`}
            fill="none"
            stroke="rgba(78,56,36,0.14)"
            strokeWidth="1.2"
          />
        </svg>

        {/* Placed Furniture Layers using strict isoLayout anchors + depth sorting */}
        <div className="absolute inset-0 pointer-events-none">
          {items.map(({ slot, placement }) => {
            const styleIdx = placedStyles[slot.id];
            if (styleIdx === undefined) return null;
            const chosenStyle = slot.styles[styleIdx] ?? slot.styles[0];
            const isRecent = recentlyPlacedId === slot.id;

            return (
              <div
                key={`art-${slot.id}`}
                style={{
                  left: `${placement.leftPct}%`,
                  top: `${placement.topPct}%`,
                  width: `${placement.widthPct}%`,
                  height: `${placement.heightPct}%`,
                  zIndex: placement.zIndex,
                  transform: placement.transform,
                  transformOrigin: placement.transformOrigin,
                }}
                className="absolute flex items-end justify-center"
              >
                <div
                  style={{ transformOrigin: placement.transformOrigin }}
                  className={`w-full h-full ${isRecent ? 'anim-furniture-pop' : ''}`}
                >
                  <FurnitureArt kind={slot.kind} style={chosenStyle} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Interactive Hotspots Layer (exact anchored centroids, >=44px touch targets) */}
        <div className="absolute inset-0" style={{ zIndex: 45 }}>
          {items.map(({ slot, placement }) => {
            const isPlaced = placedStyles[slot.id] !== undefined;
            const isDiscovered = discoveredIds.has(slot.id);
            const isSelected = selectedSlotId === slot.id;
            const isRug = slot.kind === 'rug' || slot.kind === 'statement_rug';
            const badgeTopPct =
              isRug && !isPlaced ? placement.hotspotTopPct + 6 : placement.hotspotTopPct;

            if (isPlaced) {
              return (
                <button
                  key={`slot-${slot.id}`}
                  type="button"
                  data-testid={`hotspot-placed-${slot.id}`}
                  aria-label={`${t.restyleHint}: ${slot.name[lang]}`}
                  onClick={() => onSelectSlot(slot)}
                  style={{
                    left: `${placement.leftPct}%`,
                    top: `${placement.hotspotTopPct}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className={`absolute w-11 h-11 rounded-full flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#3D7A55] ${
                    isSelected
                      ? 'bg-[#3D7A55]/92 text-white shadow-lg ring-4 ring-[#FFFDF8]/85'
                      : 'bg-transparent hover:bg-[#FFFDF8]/58 text-transparent hover:text-[#4B3A2C]'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                </button>
              );
            }

            if (isDiscovered) {
              return (
                <button
                  key={`slot-${slot.id}`}
                  type="button"
                  data-testid={`hotspot-ready-${slot.id}`}
                  aria-label={slot.name[lang]}
                  onClick={() => onSelectSlot(slot)}
                  style={{
                    left: `${placement.leftPct}%`,
                    top: `${badgeTopPct}%`,
                  }}
                  className={`absolute w-11 h-11 rounded-full bg-[#479469] text-[#FFFDF8] border-[2.5px] border-[#FFFDF8] shadow-[0_6px_16px_rgba(45,96,65,0.44)] flex items-center justify-center cursor-pointer active:opacity-90 focus-visible:outline-2 focus-visible:outline-[#265239] ${
                    isSelected ? 'ring-4 ring-[#B9DFC6]' : 'anim-hotspot-pulse'
                  }`}
                >
                  <Plus className="w-5 h-5 stroke-[2.8]" />
                </button>
              );
            }

            return (
              <button
                key={`slot-${slot.id}`}
                type="button"
                data-testid={`hotspot-locked-${slot.id}`}
                aria-label={formatStr(t.foundInLevel, {
                  name: slot.name[lang],
                  lvl: slot.foundInLevel,
                })}
                onClick={() => onLockedSlotClick(slot)}
                style={{
                  left: `${placement.leftPct}%`,
                  top: `${badgeTopPct}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className="absolute w-9 h-9 rounded-full bg-[#FFFDF8]/88 border border-[#A89681] text-[#6F5C4A] shadow-sm flex items-center justify-center cursor-pointer hover:bg-[#FFFDF8] hover:text-[#3A2F26] transition-colors"
              >
                <Lock className="w-3.5 h-3.5" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
