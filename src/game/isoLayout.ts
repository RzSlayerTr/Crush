import { FurnitureSlotDef } from './types';

/**
 * Shared isometric room geometry contract for SVG viewBox 400 x 360.
 * All floor, wall, and ceiling anchors derive strictly from these exact corner coordinates
 * so zero furniture pieces float, clip outside walls, or overlap awkwardly.
 */
export const ROOM_VIEWBOX = {
  width: 400,
  height: 360,
  /** Back corner on floor plane */
  floorTop: { x: 200, y: 162 },
  /** Right corner on floor plane */
  floorRight: { x: 378, y: 242 },
  /** Front corner on floor plane */
  floorBottom: { x: 200, y: 324 },
  /** Left corner on floor plane */
  floorLeft: { x: 22, y: 242 },
  /** Vertical wall height in SVG units */
  wallHeight: 144,
} as const;

export interface IsoPlacement {
  /** Horizontal center percentage inside the 400x360 room container */
  leftPct: number;
  /** Vertical anchor percentage inside the 400x360 room container */
  topPct: number;
  /** Hotspot center vertical percentage (visually centered on the object) */
  hotspotTopPct: number;
  /** Rendered width percentage */
  widthPct: number;
  /** Rendered height percentage */
  heightPct: number;
  /** CSS transform aligning the slot to its anchor plane */
  transform: string;
  /** Deterministic painter's algorithm z-index */
  zIndex: number;
  /** Subtle perspective scale derived from depth */
  scale: number;
}

export function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

/**
 * Maps normalized floor coordinates (u, v) in [0, 1]^2 onto the isometric floor diamond.
 * u moves from back corner toward front-right wall edge; v moves from back corner toward front-left wall edge.
 */
export function isoFloorPoint(u: number, v: number): { x: number; y: number } {
  const cu = clamp01(u);
  const cv = clamp01(v);
  const { floorTop, floorRight, floorLeft } = ROOM_VIEWBOX;
  const duX = floorRight.x - floorTop.x;
  const duY = floorRight.y - floorTop.y;
  const dvX = floorLeft.x - floorTop.x;
  const dvY = floorLeft.y - floorTop.y;
  return {
    x: floorTop.x + duX * cu + dvX * cv,
    y: floorTop.y + duY * cu + dvY * cv,
  };
}

/**
 * Maps normalized left-wall coordinates (u along wall back->front, h height 0=baseboard..1=ceiling).
 */
export function wallLeftPoint(u: number, h: number): { x: number; y: number } {
  const cu = clamp01(u);
  const ch = clamp01(h);
  const base = isoFloorPoint(0, cu);
  return {
    x: base.x,
    y: base.y - ch * ROOM_VIEWBOX.wallHeight,
  };
}

/**
 * Maps normalized right-wall coordinates (u along wall back->front, h height 0=baseboard..1=ceiling).
 */
export function wallRightPoint(u: number, h: number): { x: number; y: number } {
  const cu = clamp01(u);
  const ch = clamp01(h);
  const base = isoFloorPoint(cu, 0);
  return {
    x: base.x,
    y: base.y - ch * ROOM_VIEWBOX.wallHeight,
  };
}

/**
 * Subtle isometric depth scale so objects closer to the front feel naturally grounded.
 */
export function depthScale(u: number, v: number): number {
  const depth = (clamp01(u) + clamp01(v)) / 2; // 0 at back corner, 1 at front corner
  return Number((0.92 + depth * 0.12).toFixed(3));
}

/**
 * Computes the exact anchored screen position, z-index, and hotspot center for any furniture slot.
 */
export function computeSlotPlacement(slot: FurnitureSlotDef): IsoPlacement {
  const { width, height, wallHeight } = ROOM_VIEWBOX;

  if (slot.anchor === 'rug') {
    const pt = isoFloorPoint(slot.anchorU, slot.anchorV);
    const scale = depthScale(slot.anchorU, slot.anchorV);
    const leftPct = (pt.x / width) * 100;
    const topPct = (pt.y / height) * 100;
    return {
      leftPct,
      topPct,
      hotspotTopPct: topPct + slot.heightPct * 0.08,
      widthPct: slot.widthPct,
      heightPct: slot.heightPct,
      transform: `translate(-50%, -50%) scale(${scale})`,
      zIndex: 8 + (slot.layerOffset ?? 0),
      scale,
    };
  }

  if (slot.anchor === 'wall_left') {
    const pt = wallLeftPoint(slot.anchorU, slot.anchorV);
    const leftPct = (pt.x / width) * 100;
    const topPct = (pt.y / height) * 100;
    return {
      leftPct,
      topPct,
      hotspotTopPct: topPct,
      widthPct: slot.widthPct,
      heightPct: slot.heightPct,
      transform: 'translate(-50%, -50%)',
      zIndex: 12 + (slot.layerOffset ?? 0),
      scale: 1,
    };
  }

  if (slot.anchor === 'wall_right') {
    const pt = wallRightPoint(slot.anchorU, slot.anchorV);
    const leftPct = (pt.x / width) * 100;
    const topPct = (pt.y / height) * 100;
    return {
      leftPct,
      topPct,
      hotspotTopPct: topPct,
      widthPct: slot.widthPct,
      heightPct: slot.heightPct,
      transform: 'translate(-50%, -50%)',
      zIndex: 12 + (slot.layerOffset ?? 0),
      scale: 1,
    };
  }

  if (slot.anchor === 'ceiling') {
    const floorPt = isoFloorPoint(slot.anchorU, slot.anchorV);
    const ceilingY = Math.max(12, floorPt.y - wallHeight - 66);
    const leftPct = (floorPt.x / width) * 100;
    const topPct = (ceilingY / height) * 100;
    return {
      leftPct,
      topPct,
      hotspotTopPct: topPct + slot.heightPct * 0.56,
      widthPct: slot.widthPct,
      heightPct: slot.heightPct,
      transform: 'translate(-50%, 0%)',
      zIndex: 36 + (slot.layerOffset ?? 0),
      scale: 1,
    };
  }

  // Default: floor-anchored item whose bottom edge rests directly at isoFloorPoint(u, v)
  const pt = isoFloorPoint(slot.anchorU, slot.anchorV);
  const scale = depthScale(slot.anchorU, slot.anchorV);
  const depthSort = Math.round((clamp01(slot.anchorU) + clamp01(slot.anchorV)) * 10);
  const leftPct = (pt.x / width) * 100;
  const topPct = (pt.y / height) * 100;
  return {
    leftPct,
    topPct,
    hotspotTopPct: Math.max(14, topPct - slot.heightPct * 0.44),
    widthPct: slot.widthPct,
    heightPct: slot.heightPct,
    transform: `translate(-50%, -94%) scale(${scale})`,
    zIndex: 14 + depthSort + (slot.layerOffset ?? 0),
    scale,
  };
}
