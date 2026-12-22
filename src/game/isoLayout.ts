import { FurnitureAnchor, FurnitureKind, FurnitureSlotDef, RoomDef, SurfaceType } from './types';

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

/** Exact isometric floor-edge slope (dy / dx = 80 / 178) shared by RoomScene and FurnitureArt. */
export const ISO_SLOPE =
  (ROOM_VIEWBOX.floorRight.y - ROOM_VIEWBOX.floorTop.y) /
  (ROOM_VIEWBOX.floorRight.x - ROOM_VIEWBOX.floorTop.x);

/**
 * Canonical viewBox dimensions and anchor-pivot contract per furniture kind.
 * Enforces unified proportions, silhouettes, and contact grounding across all 3 style variants.
 */
export const FURNITURE_ART_SPECS: Record<
  FurnitureKind,
  {
    viewBoxWidth: number;
    viewBoxHeight: number;
    surfaceType: SurfaceType;
    /** Normalized vertical contact line inside the SVG viewBox (0=top, 1=bottom). */
    contactYRatio: number;
  }
> = {
  rug: { viewBoxWidth: 220, viewBoxHeight: 112, surfaceType: 'rug', contactYRatio: 0.5 },
  statement_rug: { viewBoxWidth: 220, viewBoxHeight: 112, surfaceType: 'rug', contactYRatio: 0.5 },
  sofa: { viewBoxWidth: 240, viewBoxHeight: 164, surfaceType: 'floor', contactYRatio: 0.9 },
  sectional_sofa: { viewBoxWidth: 248, viewBoxHeight: 174, surfaceType: 'floor', contactYRatio: 0.9 },
  armchair: { viewBoxWidth: 148, viewBoxHeight: 138, surfaceType: 'floor', contactYRatio: 0.9 },
  coffee_table: { viewBoxWidth: 172, viewBoxHeight: 116, surfaceType: 'floor', contactYRatio: 0.9 },
  marble_table: { viewBoxWidth: 166, viewBoxHeight: 108, surfaceType: 'floor', contactYRatio: 0.9 },
  platform_bed: { viewBoxWidth: 244, viewBoxHeight: 168, surfaceType: 'floor', contactYRatio: 0.9 },
  desk: { viewBoxWidth: 220, viewBoxHeight: 152, surfaceType: 'floor', contactYRatio: 0.9 },
  bookshelf: { viewBoxWidth: 136, viewBoxHeight: 204, surfaceType: 'floor', contactYRatio: 0.9 },
  floor_lamp: { viewBoxWidth: 96, viewBoxHeight: 196, surfaceType: 'floor', contactYRatio: 0.91 },
  arch_lamp: { viewBoxWidth: 138, viewBoxHeight: 200, surfaceType: 'floor', contactYRatio: 0.9 },
  plant_monstera: { viewBoxWidth: 128, viewBoxHeight: 156, surfaceType: 'floor', contactYRatio: 0.9 },
  fiddle_tree: { viewBoxWidth: 136, viewBoxHeight: 202, surfaceType: 'floor', contactYRatio: 0.9 },
  wall_art: { viewBoxWidth: 184, viewBoxHeight: 122, surfaceType: 'wall', contactYRatio: 0.5 },
  pendant_light: { viewBoxWidth: 136, viewBoxHeight: 136, surfaceType: 'ceiling', contactYRatio: 0.04 },
};

const WALL_SLOPE_DEG = Number(
  (
    (Math.atan2(
      ROOM_VIEWBOX.floorRight.y - ROOM_VIEWBOX.floorTop.y,
      ROOM_VIEWBOX.floorRight.x - ROOM_VIEWBOX.floorTop.x
    ) *
      180) /
    Math.PI
  ).toFixed(2)
);

/**
 * Explicit walkable/drawable architectural polygons, window cutout zones, and anchor bounds.
 */
export const ROOM_GEOMETRY = {
  wallSlopeDeg: WALL_SLOPE_DEG,
  floorPolygon: [
    ROOM_VIEWBOX.floorTop,
    ROOM_VIEWBOX.floorRight,
    ROOM_VIEWBOX.floorBottom,
    ROOM_VIEWBOX.floorLeft,
  ],
  leftWallPolygon: [
    { x: ROOM_VIEWBOX.floorLeft.x, y: ROOM_VIEWBOX.floorLeft.y - ROOM_VIEWBOX.wallHeight },
    { x: ROOM_VIEWBOX.floorTop.x, y: ROOM_VIEWBOX.floorTop.y - ROOM_VIEWBOX.wallHeight },
    ROOM_VIEWBOX.floorTop,
    ROOM_VIEWBOX.floorLeft,
  ],
  rightWallPolygon: [
    { x: ROOM_VIEWBOX.floorTop.x, y: ROOM_VIEWBOX.floorTop.y - ROOM_VIEWBOX.wallHeight },
    { x: ROOM_VIEWBOX.floorRight.x, y: ROOM_VIEWBOX.floorRight.y - ROOM_VIEWBOX.wallHeight },
    ROOM_VIEWBOX.floorRight,
    ROOM_VIEWBOX.floorTop,
  ],
  windowZones: {
    standard: { wall: 'wall_right' as const, uMin: 0.28, uMax: 0.85, hMin: 0.18, hMax: 0.8 },
    sunroom: { wall: 'wall_right' as const, uMin: 0.12, uMax: 0.92, hMin: 0.12, hMax: 0.85 },
  },
  surfaceBounds: {
    floor: { uMin: 0.1, uMax: 0.88, vMin: 0.14, vMax: 0.86 },
    rug: { uMin: 0.3, uMax: 0.7, vMin: 0.3, vMax: 0.7 },
    wall_left: { uMin: 0.18, uMax: 0.82, vMin: 0.26, vMax: 0.76 },
    wall_right: { uMin: 0.18, uMax: 0.82, vMin: 0.26, vMax: 0.76 },
    ceiling: { uMin: 0.28, uMax: 0.72, vMin: 0.28, vMax: 0.72 },
  } satisfies Record<FurnitureAnchor, { uMin: number; uMax: number; vMin: number; vMax: number }>,
} as const;

export interface IsoPlacement {
  /** Normalized x% alias inside the 400x360 room container */
  xPct: number;
  /** Normalized y% alias inside the 400x360 room container */
  yPct: number;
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
  /** CSS transform-origin aligned strictly with the anchor point so scaling never drifts */
  transformOrigin: string;
  /** Deterministic painter's algorithm z-index */
  zIndex: number;
  /** Subtle perspective scale derived from depth */
  scale: number;
  /** Semantic architectural surface category */
  surfaceType: SurfaceType;
}

export function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

export function clampToSurface(
  anchor: FurnitureAnchor,
  u: number,
  v: number
): { u: number; v: number } {
  const b = ROOM_GEOMETRY.surfaceBounds[anchor];
  return {
    u: Math.max(b.uMin, Math.min(b.uMax, u)),
    v: Math.max(b.vMin, Math.min(b.vMax, v)),
  };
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
 * Computes the exact clamped screen position, z-index, surfaceType, and hotspot center for any slot.
 * Invariant to selected style variant so swapping between 3 color/material options never shifts placement.
 */
export function computeSlotPlacement(slot: FurnitureSlotDef): IsoPlacement {
  const { width, height, wallHeight } = ROOM_VIEWBOX;
  const { u, v } = clampToSurface(slot.anchor, slot.anchorU, slot.anchorV);

  if (slot.anchor === 'rug') {
    const pt = isoFloorPoint(u, v);
    const scale = depthScale(u, v);
    const leftPct = (pt.x / width) * 100;
    const topPct = (pt.y / height) * 100;
    return {
      xPct: leftPct,
      yPct: topPct,
      leftPct,
      topPct,
      hotspotTopPct: topPct + slot.heightPct * 0.08,
      widthPct: slot.widthPct,
      heightPct: slot.heightPct,
      transform: `translate(-50%, -50%) scale(${scale})`,
      transformOrigin: '50% 50%',
      zIndex: 8 + (slot.layerOffset ?? 0),
      scale,
      surfaceType: 'rug',
    };
  }

  if (slot.anchor === 'wall_left') {
    const pt = wallLeftPoint(u, v);
    const leftPct = (pt.x / width) * 100;
    const topPct = (pt.y / height) * 100;
    return {
      xPct: leftPct,
      yPct: topPct,
      leftPct,
      topPct,
      hotspotTopPct: topPct,
      widthPct: slot.widthPct,
      heightPct: slot.heightPct,
      transform: `translate(-50%, -50%) skewY(-${ROOM_GEOMETRY.wallSlopeDeg}deg)`,
      transformOrigin: '50% 50%',
      zIndex: 12 + (slot.layerOffset ?? 0),
      scale: 1,
      surfaceType: 'wall',
    };
  }

  if (slot.anchor === 'wall_right') {
    const pt = wallRightPoint(u, v);
    const leftPct = (pt.x / width) * 100;
    const topPct = (pt.y / height) * 100;
    return {
      xPct: leftPct,
      yPct: topPct,
      leftPct,
      topPct,
      hotspotTopPct: topPct,
      widthPct: slot.widthPct,
      heightPct: slot.heightPct,
      transform: `translate(-50%, -50%) skewY(${ROOM_GEOMETRY.wallSlopeDeg}deg)`,
      transformOrigin: '50% 50%',
      zIndex: 12 + (slot.layerOffset ?? 0),
      scale: 1,
      surfaceType: 'wall',
    };
  }

  if (slot.anchor === 'ceiling') {
    const floorPt = isoFloorPoint(u, v);
    const ceilingY = Math.max(12, floorPt.y - wallHeight - 64);
    const leftPct = (floorPt.x / width) * 100;
    const topPct = (ceilingY / height) * 100;
    return {
      xPct: leftPct,
      yPct: topPct,
      leftPct,
      topPct,
      hotspotTopPct: topPct + slot.heightPct * 0.56,
      widthPct: slot.widthPct,
      heightPct: slot.heightPct,
      transform: 'translate(-50%, 0%)',
      transformOrigin: '50% 0%',
      zIndex: 38 + (slot.layerOffset ?? 0),
      scale: 1,
      surfaceType: 'ceiling',
    };
  }

  // Default: floor-anchored item whose contact shadow rests directly at isoFloorPoint(u, v)
  const pt = isoFloorPoint(u, v);
  const scale = depthScale(u, v);
  const depthSort = Math.round((u + v) * 10);
  const leftPct = (pt.x / width) * 100;
  const topPct = (pt.y / height) * 100;
  return {
    xPct: leftPct,
    yPct: topPct,
    leftPct,
    topPct,
    hotspotTopPct: Math.max(14, topPct - slot.heightPct * 0.44),
    widthPct: slot.widthPct,
    heightPct: slot.heightPct,
    transform: `translate(-50%, -90%) scale(${scale})`,
    transformOrigin: '50% 90%',
    zIndex: 14 + depthSort + (slot.layerOffset ?? 0),
    scale,
    surfaceType: 'floor',
  };
}

/**
 * Programmatic spatial audit validating that all slots inside a room remain within bounds,
 * respect surface layering, avoid right-wall window collisions, and maintain floor clearance.
 */
export function auditRoomFurniture(room: RoomDef, slots: FurnitureSlotDef[]): string[] {
  const issues: string[] = [];
  const bounds = ROOM_GEOMETRY.surfaceBounds;
  const isSunroom = room.archType === 'sunroom' || room.archType === 'terrace';
  const winZone = isSunroom
    ? ROOM_GEOMETRY.windowZones.sunroom
    : ROOM_GEOMETRY.windowZones.standard;

  const placed = slots.map((slot) => ({ slot, placement: computeSlotPlacement(slot) }));

  for (const { slot, placement } of placed) {
    const b = bounds[slot.anchor];
    if (
      slot.anchorU < b.uMin ||
      slot.anchorU > b.uMax ||
      slot.anchorV < b.vMin ||
      slot.anchorV > b.vMax
    ) {
      issues.push(
        `Slot ${slot.id} anchor (${slot.anchorU}, ${slot.anchorV}) outside ${slot.anchor} bounds`
      );
    }

    const halfW = (placement.widthPct * placement.scale) / 2;
    const xMin = placement.leftPct - halfW;
    const xMax = placement.leftPct + halfW;
    let yMin: number;
    let yMax: number;
    if (placement.surfaceType === 'floor') {
      yMin = placement.topPct - placement.heightPct * placement.scale * 0.9;
      yMax = placement.topPct + placement.heightPct * placement.scale * 0.1;
    } else if (placement.surfaceType === 'ceiling') {
      yMin = placement.topPct;
      yMax = placement.topPct + placement.heightPct;
    } else {
      const halfH = (placement.heightPct * placement.scale) / 2;
      yMin = placement.topPct - halfH;
      yMax = placement.topPct + halfH;
    }

    if (xMin < 2 || xMax > 98 || yMin < 4 || yMax > 96) {
      issues.push(
        `Slot ${slot.id} rendered box [${xMin.toFixed(1)}..${xMax.toFixed(1)}, ${yMin.toFixed(1)}..${yMax.toFixed(1)}] clips room canvas`
      );
    }

    if (slot.styles.length !== 3) {
      issues.push(`Slot ${slot.id} must define exactly 3 style options (found ${slot.styles.length})`);
    }

    if (
      slot.anchor === 'wall_right' &&
      slot.anchorU >= winZone.uMin &&
      slot.anchorU <= winZone.uMax &&
      slot.anchorV >= winZone.hMin &&
      slot.anchorV <= winZone.hMax
    ) {
      issues.push(`Slot ${slot.id} overlaps right-wall window zone`);
    }
  }

  const rugs = placed.filter((p) => p.placement.surfaceType === 'rug');
  const nonRugs = placed.filter((p) => p.placement.surfaceType !== 'rug');
  for (const r of rugs) {
    for (const o of nonRugs) {
      if (r.placement.zIndex >= o.placement.zIndex) {
        issues.push(`Rug ${r.slot.id} zIndex (${r.placement.zIndex}) >= ${o.slot.id}`);
      }
    }
  }

  const floorItems = placed.filter((p) => p.placement.surfaceType === 'floor');
  for (let i = 0; i < floorItems.length; i++) {
    for (let j = i + 1; j < floorItems.length; j++) {
      const a = floorItems[i];
      const b = floorItems[j];
      const floorDist = Math.hypot(
        a.slot.anchorU - b.slot.anchorU,
        a.slot.anchorV - b.slot.anchorV
      );
      if (floorDist < 0.28) {
        issues.push(
          `Floor slots ${a.slot.id} and ${b.slot.id} are too close (dist=${floorDist.toFixed(3)})`
        );
      }
    }
  }

  // Contextual check: plants, trees, and tall lamps should hug walls/corners
  // instead of obstructing the central walkable floor space.
  for (const { slot } of floorItems) {
    if (
      slot.kind === 'plant_monstera' ||
      slot.kind === 'fiddle_tree' ||
      slot.kind === 'floor_lamp' ||
      slot.kind === 'arch_lamp'
    ) {
      const nearBackWall = slot.anchorV <= 0.24;
      const nearLeftWall = slot.anchorU <= 0.24;
      const nearRightWall = slot.anchorU >= 0.78 && slot.anchorV <= 0.26;
      const nearFrontCorner = slot.anchorV >= 0.62 && slot.anchorU <= 0.24;
      if (!nearBackWall && !nearLeftWall && !nearRightWall && !nearFrontCorner) {
        issues.push(
          `Accent item ${slot.id} (${slot.kind}) sits in open central floor (${slot.anchorU}, ${slot.anchorV})`
        );
      }
    }
  }

  return issues;
}
