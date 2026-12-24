/**
 * Pure rendering-calibration layer for Tile & Style's Free-Placement Home Design canvas.
 *
 * Intentionally separated from `freePlacementEngine.ts` and `kenneyCatalog.ts` so visual
 * anchor, offset, and uniform-scale calibration can iterate without altering spatial
 * math, collision rules, or catalog definitions.
 *
 * No React, DOM, Vite, or browser APIs — fully testable in Node.
 */

import {
  DEFAULT_WALL_HEIGHT_TILES,
  getParentTabletopElevation,
  getWallPlacementBounds,
  projectWorldToScreen,
  type FreeIsoViewportConfig,
  type ScreenPoint2D,
  type WorldPoint3D,
} from './freePlacementEngine';
import type {
  KenneyAssetDef,
  KenneyDirection,
  PlacedFurnitureInstance,
  RoomLayoutState,
} from './freePlacementTypes';
import {
  KENNEY_CALIBRATION_BY_ASSET,
  KENNEY_CALIBRATION_BY_ASSET_DIR,
  KENNEY_CALIBRATION_TIERS,
  type CalibrationTier,
} from './kenneyCalibrationData';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/**
 * Uniform visual calibration override for a Kenney sprite.
 * Never provides separate `scaleX`/`scaleY` so original PNG aspect ratios cannot distort.
 */
export interface SpriteRenderCalibrationOverride {
  /** Override normalized horizontal anchor inside PNG bounds (0=left, 1=right). */
  anchorXRatio?: number;
  /** Override normalized vertical anchor inside PNG bounds (0=top, 1=bottom). */
  anchorYRatio?: number;
  /** Uniform sprite scale multiplier applied on top of `viewport.scale` (must be > 0). */
  scaleMultiplier?: number;
  /** Fine horizontal screen nudge in unscaled native sprite pixels. */
  offsetPxX?: number;
  /** Fine vertical screen nudge in unscaled native sprite pixels. */
  offsetPxY?: number;
  /**
   * Optional measured visual height (in unscaled native sprite px) from this parent's
   * base anchor up to its flat tabletop surface. Used strictly by the renderer so
   * `tabletop` children visually rest on the parent sprite without changing engine math.
   */
  tabletopSurfacePx?: number;
}

/** Optional override lookup table keyed by `assetId` or `${assetId}:${direction}`. */
export interface CalibrationTable {
  /** Global uniform sprite scale factor applied across all assets (default 1.0). */
  globalScaleMultiplier?: number;
  /** Per-asset defaults overriding catalog metadata. */
  byAsset?: Readonly<Record<string, SpriteRenderCalibrationOverride>>;
  /** Per-asset + per-direction overrides taking highest precedence. */
  byAssetDir?: Readonly<Record<string, SpriteRenderCalibrationOverride>>;
}

export interface ResolvedSpriteCalibration {
  anchorXRatio: number;
  anchorYRatio: number;
  scaleMultiplier: number;
  offsetPxX: number;
  offsetPxY: number;
  tabletopSurfacePx?: number;
  hasOverride: boolean;
  isProvisional: boolean;
}

export interface SpriteRenderRect {
  left: number;
  top: number;
  width: number;
  height: number;
  nativeWidthPx: number;
  nativeHeightPx: number;
  effectiveScale: number;
  anchorScreenX: number;
  anchorScreenY: number;
  worldAnchor: WorldPoint3D;
  calibration: ResolvedSpriteCalibration;
}

export interface LineSegment2D {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface RoomShellGeometry {
  floorPolygon: readonly ScreenPoint2D[];
  backLeftWallPolygon: readonly ScreenPoint2D[];
  backRightWallPolygon: readonly ScreenPoint2D[];
  floorGridLines: readonly LineSegment2D[];
  backLeftWallGridLines: readonly LineSegment2D[];
  backRightWallGridLines: readonly LineSegment2D[];
}

export interface ComputeSpriteOptions {
  calibration?: CalibrationTable;
  wallHeightTiles?: number;
  wallTolerance?: number;
  parentInstance?: PlacedFurnitureInstance;
  parentAsset?: KenneyAssetDef;
  parentResolvedDirection?: KenneyDirection;
}

// ---------------------------------------------------------------------------
// Calibration Resolution
// ---------------------------------------------------------------------------

/** Build lookup key for `CalibrationTable.byAssetDir`. */
export function makeCalibrationKey(assetId: string, direction: KenneyDirection): string {
  return `${assetId}:${direction}`;
}

/**
 * Resolve final anchor, uniform scale multiplier, and pixel nudge for a sprite,
 * merging catalog defaults → global scale → per-asset override → per-asset+direction override.
 */
export function resolveSpriteCalibration(
  asset: KenneyAssetDef,
  direction: KenneyDirection,
  table?: CalibrationTable
): ResolvedSpriteCalibration {
  const meta = asset.renderMeta[direction];
  const baseAnchorX = meta?.anchorXRatio ?? 0.5;
  const baseAnchorY = meta?.anchorYRatio ?? 1.0;

  const assetOverride = table?.byAsset?.[asset.id];
  const dirOverride = table?.byAssetDir?.[makeCalibrationKey(asset.id, direction)];
  const globalScale =
    table?.globalScaleMultiplier !== undefined &&
    Number.isFinite(table.globalScaleMultiplier) &&
    table.globalScaleMultiplier > 0
      ? table.globalScaleMultiplier
      : 1;

  const hasOverride = Boolean(assetOverride || dirOverride || table?.globalScaleMultiplier !== undefined);

  const rawScale = dirOverride?.scaleMultiplier ?? assetOverride?.scaleMultiplier ?? 1;
  const safeScale = Number.isFinite(rawScale) && rawScale > 0 ? rawScale : 1;

  return {
    anchorXRatio: dirOverride?.anchorXRatio ?? assetOverride?.anchorXRatio ?? baseAnchorX,
    anchorYRatio: dirOverride?.anchorYRatio ?? assetOverride?.anchorYRatio ?? baseAnchorY,
    scaleMultiplier: globalScale * safeScale,
    offsetPxX: dirOverride?.offsetPxX ?? assetOverride?.offsetPxX ?? 0,
    offsetPxY: dirOverride?.offsetPxY ?? assetOverride?.offsetPxY ?? 0,
    tabletopSurfacePx: dirOverride?.tabletopSurfacePx ?? assetOverride?.tabletopSurfacePx,
    hasOverride,
    isProvisional: meta?.provisional ?? true,
  };
}

// ---------------------------------------------------------------------------
// World Anchor & Sprite Rectangle Computation
// ---------------------------------------------------------------------------

/**
 * Compute the 3D world contact anchor point used to project an instance onto screen.
 * Reuses `getWallPlacementBounds` and `getParentTabletopElevation` from `freePlacementEngine.ts`.
 */
export function getInstanceWorldAnchor(
  instance: PlacedFurnitureInstance,
  asset: KenneyAssetDef,
  options?: Pick<ComputeSpriteOptions, 'wallHeightTiles' | 'wallTolerance' | 'parentInstance' | 'parentAsset'>
): WorldPoint3D {
  const wallHeight = options?.wallHeightTiles ?? DEFAULT_WALL_HEIGHT_TILES;

  if (asset.layer === 'wall') {
    const wallBounds = getWallPlacementBounds(instance, asset, options?.wallTolerance);
    const centerY = (instance.elevation ?? 0) + asset.footprint.heightTiles * 0.5;
    if (wallBounds?.wallSide === 'back_left') {
      return { x: 0, z: instance.z, y: centerY };
    }
    if (wallBounds?.wallSide === 'back_right') {
      return { x: instance.x, z: 0, y: centerY };
    }
    return { x: instance.x, z: instance.z, y: centerY };
  }

  if (asset.layer === 'ceiling') {
    return {
      x: instance.x,
      z: instance.z,
      y: instance.elevation ?? wallHeight,
    };
  }

  if (asset.layer === 'tabletop') {
    const fallbackElev =
      options?.parentInstance && options?.parentAsset
        ? getParentTabletopElevation(options.parentInstance, options.parentAsset)
        : 0;
    return {
      x: instance.x,
      z: instance.z,
      y: instance.elevation ?? fallbackElev,
    };
  }

  // `floor` and `rug` rest directly on the floor plane (elevation defaults to 0)
  return {
    x: instance.x,
    z: instance.z,
    y: instance.elevation ?? 0,
  };
}

/**
 * Compute the exact screen-space rectangle for a Kenney PNG sprite.
 * Preserves exact original PNG aspect ratio (`width / height === widthPx / heightPx`),
 * uses ONLY `projectWorldToScreen()` from `freePlacementEngine.ts`, and never derives
 * sprite width/height from logical collision footprints.
 */
export function computeSpriteRenderRect(
  instance: PlacedFurnitureInstance,
  asset: KenneyAssetDef,
  resolvedDirection: KenneyDirection,
  viewport: FreeIsoViewportConfig,
  options?: ComputeSpriteOptions
): SpriteRenderRect | null {
  const meta = asset.renderMeta[resolvedDirection];
  if (!meta) return null;

  let worldAnchor = getInstanceWorldAnchor(instance, asset, options);
  const calibration = resolveSpriteCalibration(asset, resolvedDirection, options?.calibration);

  let screenAnchor = projectWorldToScreen(worldAnchor, viewport);

  // If rendering a tabletop child whose parent defines a calibrated native surface height,
  // project from the parent's floor base (y=0 or parent elevation) and lift visually by
  // tabletopSurfacePx * parentScale so props rest directly on the parent's drawn surface.
  if (
    asset.layer === 'tabletop' &&
    options?.parentInstance &&
    options?.parentAsset
  ) {
    const parentDir = options.parentResolvedDirection ?? options.parentInstance.direction;
    const parentCal = resolveSpriteCalibration(
      options.parentAsset,
      parentDir,
      options.calibration
    );
    if (parentCal.tabletopSurfacePx !== undefined && Number.isFinite(parentCal.tabletopSurfacePx)) {
      const parentBaseElev = options.parentInstance.elevation ?? 0;
      const baseScreen = projectWorldToScreen(
        { x: instance.x, z: instance.z, y: parentBaseElev },
        viewport
      );
      const parentScale = viewport.scale * parentCal.scaleMultiplier;
      screenAnchor = {
        x: baseScreen.x + parentCal.offsetPxX * viewport.scale,
        y:
          baseScreen.y -
          parentCal.tabletopSurfacePx * parentScale +
          parentCal.offsetPxY * viewport.scale,
      };
      worldAnchor = {
        x: instance.x,
        z: instance.z,
        y: parentBaseElev + (parentCal.tabletopSurfacePx * parentCal.scaleMultiplier) / viewport.elevationUnitPx,
      };
    }
  }

  const effectiveScale = viewport.scale * calibration.scaleMultiplier;
  const width = meta.widthPx * effectiveScale;
  const height = meta.heightPx * effectiveScale;

  const left =
    screenAnchor.x - width * calibration.anchorXRatio + calibration.offsetPxX * viewport.scale;
  const top =
    screenAnchor.y - height * calibration.anchorYRatio + calibration.offsetPxY * viewport.scale;

  return {
    left,
    top,
    width,
    height,
    nativeWidthPx: meta.widthPx,
    nativeHeightPx: meta.heightPx,
    effectiveScale,
    anchorScreenX: screenAnchor.x,
    anchorScreenY: screenAnchor.y,
    worldAnchor,
    calibration,
  };
}

// ---------------------------------------------------------------------------
// Room Shell Geometry (Floor Diamond + Two Back Walls)
// ---------------------------------------------------------------------------

/**
 * Project the room floor diamond, both visible back walls, and reference tile grids
 * exclusively through `projectWorldToScreen()` so geometry always matches furniture projection.
 */
export function computeRoomShellGeometry(
  room: Pick<RoomLayoutState, 'gridCols' | 'gridRows'>,
  viewport: FreeIsoViewportConfig,
  wallHeightTiles = DEFAULT_WALL_HEIGHT_TILES
): RoomShellGeometry {
  const cols = room.gridCols;
  const rows = room.gridRows;

  const f00 = projectWorldToScreen({ x: 0, z: 0, y: 0 }, viewport);
  const fC0 = projectWorldToScreen({ x: cols, z: 0, y: 0 }, viewport);
  const fCR = projectWorldToScreen({ x: cols, z: rows, y: 0 }, viewport);
  const f0R = projectWorldToScreen({ x: 0, z: rows, y: 0 }, viewport);

  const w00 = projectWorldToScreen({ x: 0, z: 0, y: wallHeightTiles }, viewport);
  const wC0 = projectWorldToScreen({ x: cols, z: 0, y: wallHeightTiles }, viewport);
  const w0R = projectWorldToScreen({ x: 0, z: rows, y: wallHeightTiles }, viewport);

  const floorGridLines: LineSegment2D[] = [];
  for (let x = 0; x <= Math.ceil(cols); x++) {
    const clampedX = Math.min(x, cols);
    const a = projectWorldToScreen({ x: clampedX, z: 0, y: 0 }, viewport);
    const b = projectWorldToScreen({ x: clampedX, z: rows, y: 0 }, viewport);
    floorGridLines.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y });
    if (clampedX === cols) break;
  }
  for (let z = 0; z <= Math.ceil(rows); z++) {
    const clampedZ = Math.min(z, rows);
    const a = projectWorldToScreen({ x: 0, z: clampedZ, y: 0 }, viewport);
    const b = projectWorldToScreen({ x: cols, z: clampedZ, y: 0 }, viewport);
    floorGridLines.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y });
    if (clampedZ === rows) break;
  }

  const backLeftWallGridLines: LineSegment2D[] = [];
  for (let z = 0; z <= Math.ceil(rows); z++) {
    const clampedZ = Math.min(z, rows);
    const a = projectWorldToScreen({ x: 0, z: clampedZ, y: 0 }, viewport);
    const b = projectWorldToScreen({ x: 0, z: clampedZ, y: wallHeightTiles }, viewport);
    backLeftWallGridLines.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y });
    if (clampedZ === rows) break;
  }

  const backRightWallGridLines: LineSegment2D[] = [];
  for (let x = 0; x <= Math.ceil(cols); x++) {
    const clampedX = Math.min(x, cols);
    const a = projectWorldToScreen({ x: clampedX, z: 0, y: 0 }, viewport);
    const b = projectWorldToScreen({ x: clampedX, z: 0, y: wallHeightTiles }, viewport);
    backRightWallGridLines.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y });
    if (clampedX === cols) break;
  }

  return {
    floorPolygon: [f00, fC0, fCR, f0R],
    backLeftWallPolygon: [f00, f0R, w0R, w00],
    backRightWallPolygon: [f00, fC0, wC0, w00],
    floorGridLines,
    backLeftWallGridLines,
    backRightWallGridLines,
  };
}

// ---------------------------------------------------------------------------
// Centralized Catalog-Wide Calibration Preset (Phase 4.5.1 + 4.5.2)
// ---------------------------------------------------------------------------

export { KENNEY_CALIBRATION_TIERS, type CalibrationTier };

/**
 * Pixel-measured visual calibration overrides covering all 120 Kenney Isometric
 * catalog families relative to `floorFull_SE.png` (`208×152 px`, `FREE_ISO_SLOPE = 0.6952`).
 *
 * - Base-diamond center anchors (`anchorXRatio`, `anchorYRatio`) align each cropped PNG's
 *   floor contact center to logical `(x, z)`.
 * - Uniform `scaleMultiplier` values compensate for Kenney furniture exports being ~1.65–1.85×
 *   smaller than `floorFull_SE.png` while preserving exact PNG aspect ratios.
 * - `tabletopSurfacePx` stores measured front-leg height in native PNG pixels for suitable
 *   `supportsTabletop` parent assets so props rest flush on the visible parent top plane.
 */
export const KENNEY_CALIBRATION_PRESET: CalibrationTable = {
  byAsset: KENNEY_CALIBRATION_BY_ASSET,
  byAssetDir: KENNEY_CALIBRATION_BY_ASSET_DIR,
};

/** Return deterministic counts of `full`, `partial`, and `provisional` families. */
export function getKenneyCalibrationSummary(): {
  total: number;
  full: number;
  partial: number;
  provisional: number;
  withTabletopSurfacePx: number;
  directionalOverrides: number;
} {
  const tiers = Object.values(KENNEY_CALIBRATION_TIERS);
  const withTabletopSurfacePx = Object.values(KENNEY_CALIBRATION_BY_ASSET).filter(
    (v) => v.tabletopSurfacePx !== undefined
  ).length;
  return {
    total: tiers.length,
    full: tiers.filter((t) => t === 'full').length,
    partial: tiers.filter((t) => t === 'partial').length,
    provisional: tiers.filter((t) => t === 'provisional').length,
    withTabletopSurfacePx,
    directionalOverrides: Object.keys(KENNEY_CALIBRATION_BY_ASSET_DIR).length,
  };
}


