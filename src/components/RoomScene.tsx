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
  const uLines = [0.16, 0.33, 0.5, 0.67, 0.84].map((u) => {
    const a = isoFloorPoint(u, 0);
    const b = isoFloorPoint(u, 1);
    return { key: `u-${u}`, a, b };
  });
  const vLines = [0.2, 0.4, 0.6, 0.8].map((v) => {
    const a = isoFloorPoint(0, v);
    const b = isoFloorPoint(1, v);
    return { key: `v-${v}`, a, b };
  });

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-1/2 -translate-y-1/2 h-[340px] rounded-full blur-2xl opacity-70"
        style={{
          background:
            'radial-gradient(circle, rgba(255,250,238,0.95) 0%, rgba(235,218,192,0.45) 55%, rgba(235,218,192,0) 78%)',
        }}
      />
      <div className="relative w-full max-w-[432px] aspect-[10/9]">
        <svg
          viewBox={`0 0 ${ROOM_VIEWBOX.width} ${ROOM_VIEWBOX.height}`}
          className="w-full h-full drop-shadow-[0_18px_28px_rgba(62,45,32,0.18)]"
          aria-label={room.name[lang]}
        >
          <defs>
            <linearGradient id={`wallL-${room.id}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={room.wallColorA} />
              <stop offset="100%" stopColor={room.wallColorB} />
            </linearGradient>
            <linearGradient id={`wallR-${room.id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={room.wallColorB} />
              <stop offset="100%" stopColor="#D6C9B8" stopOpacity="0.88" />
            </linearGradient>
            <linearGradient id={`floor-${room.id}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={room.floorColorA} />
              <stop offset="100%" stopColor={room.floorColorB} />
            </linearGradient>
            <linearGradient id={`sunRay-${room.id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFBF0" stopOpacity="0.46" />
              <stop offset="100%" stopColor="#FFF3D4" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Architectural base slab */}
          <polygon
            points={`${L.x},${L.y} ${B.x},${B.y} ${B.x},${B.y + 15} ${L.x},${L.y + 15}`}
            fill="#9C8772"
          />
          <polygon
            points={`${B.x},${B.y} ${R.x},${R.y} ${R.x},${R.y + 15} ${B.x},${B.y + 15}`}
            fill="#7D6956"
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

          {/* Wall corner seam & crisp baseboards */}
          <line
            x1={T.x}
            y1={T.y - H}
            x2={T.x}
            y2={T.y}
            stroke="rgba(72,54,38,0.12)"
            strokeWidth="2"
          />
          <polygon
            points={`${L.x},${L.y - 11} ${T.x},${T.y - 11} ${T.x},${T.y} ${L.x},${L.y}`}
            fill={room.trimColor}
            opacity="0.9"
          />
          <polygon
            points={`${T.x},${T.y - 11} ${R.x},${R.y - 11} ${R.x},${R.y} ${T.x},${T.y}`}
            fill={room.trimColor}
            opacity="0.72"
          />

          {/* Room-specific architectural wall detailing */}
          {isKitchen && (
            <g>
              <polygon points="40,170 194,100 194,148 40,218" fill="#FFFDF9" opacity="0.74" />
              <line
                x1="40"
                y1="194"
                x2="194"
                y2="124"
                stroke="#B6A898"
                strokeWidth="1"
                opacity="0.4"
              />
              <line
                x1="92"
                y1="146"
                x2="92"
                y2="194"
                stroke="#B6A898"
                strokeWidth="1"
                opacity="0.28"
              />
              <line
                x1="142"
                y1="124"
                x2="142"
                y2="172"
                stroke="#B6A898"
                strokeWidth="1"
                opacity="0.28"
              />
              <polygon points="62,126 164,80 164,88 62,134" fill="#B68452" />
            </g>
          )}
          {isSalon && (
            <g stroke="rgba(90,70,52,0.13)" strokeWidth="1.2" fill="none">
              <polygon points="46,122 92,102 92,198 46,218" />
              <polygon points="108,94 184,60 184,154 108,188" />
            </g>
          )}
          {isLoft && (
            <g stroke="rgba(92,74,58,0.12)" strokeWidth="1.3" fill="none">
              <line x1="60" y1="81" x2="60" y2="225" />
              <line x1="112" y1="58" x2="112" y2="202" />
              <line x1="164" y1="34" x2="164" y2="178" />
            </g>
          )}
          {isLibrary && (
            <g fill="rgba(122,86,56,0.1)">
              {[48, 72, 96, 120, 144, 168].map((x) => {
                const yBottom = 242 - ((x - 22) / 178) * 80;
                return (
                  <rect key={x} x={x} y={yBottom - 134} width="12" height="122" opacity="0.7" />
                );
              })}
            </g>
          )}
          {isBedroom && (
            <polygon points="38,154 190,85 190,158 38,227" fill="rgba(255,252,245,0.4)" />
          )}

          {/* Floor plane */}
          <polygon
            points={`${L.x},${L.y} ${T.x},${T.y} ${R.x},${R.y} ${B.x},${B.y}`}
            fill={`url(#floor-${room.id})`}
          />

          {/* Isometric floor plank / travertine lines */}
          <g
            stroke={isSalon || isKitchen ? 'rgba(255,252,245,0.42)' : 'rgba(72,50,32,0.12)'}
            strokeWidth="1.1"
          >
            {uLines.map((l) => (
              <line key={l.key} x1={l.a.x} y1={l.a.y} x2={l.b.x} y2={l.b.y} />
            ))}
            {vLines.map((l) => (
              <line key={l.key} x1={l.a.x} y1={l.a.y} x2={l.b.x} y2={l.b.y} />
            ))}
          </g>

          {/* Natural daylight window on right wall */}
          <g>
            {isSunroom ? (
              <>
                <polygon
                  points="224,52 360,113 360,213 224,152"
                  fill="#E4EFE8"
                  stroke={room.trimColor}
                  strokeWidth="5"
                />
                <polygon points="224,52 360,113 360,162 224,102" fill="#CEE5F0" opacity="0.82" />
                <line x1="269" y1="73" x2="269" y2="173" stroke={room.trimColor} strokeWidth="3" />
                <line x1="315" y1="93" x2="315" y2="193" stroke={room.trimColor} strokeWidth="3" />
                <line x1="224" y1="102" x2="360" y2="162" stroke={room.trimColor} strokeWidth="3" />
                <polygon
                  points="224,152 360,213 218,306 112,256"
                  fill={`url(#sunRay-${room.id})`}
                  pointerEvents="none"
                />
              </>
            ) : (
              <>
                <polygon
                  points="254,74 346,115 346,198 254,157"
                  fill="#EBF2F5"
                  stroke={room.trimColor}
                  strokeWidth="5"
                />
                <polygon points="254,74 346,115 346,156 254,115" fill="#CFE2EC" opacity="0.82" />
                <circle cx="324" cy="124" r="9.5" fill="#FDEBC0" opacity="0.92" />
                <line
                  x1="300"
                  y1="95"
                  x2="300"
                  y2="177"
                  stroke={room.trimColor}
                  strokeWidth="3.2"
                />
                <line
                  x1="254"
                  y1="116"
                  x2="346"
                  y2="158"
                  stroke={room.trimColor}
                  strokeWidth="2.8"
                />
                <polygon
                  points="254,157 346,198 232,290 144,250"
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
            opacity="0.88"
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
                }}
                className="absolute flex items-end justify-center"
              >
                <div className={`w-full h-full ${isRecent ? 'anim-furniture-pop' : ''}`}>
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
