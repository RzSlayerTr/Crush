import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  ALL_FREE_ASSETS,
  buildAssetLoaderIndex,
  getFreeAssetById,
  getFreeAssetCanonicalFilename,
} from './freeAssetCatalog';
import {
  KENNEY_CALIBRATION_PRESET,
  computeSpriteRenderRect,
  getFreeAssetCalibrationTier,
  getKenneyCalibrationSummary,
  resolveSpriteCalibration,
} from './freePlacementCalibration';
import {
  addOwnedFurnitureInstance,
  canPlaceNewAsset,
  computeDragPreview,
  getDefaultAssetDirection,
  getInventoryEntries,
  getOwnershipStats,
  resolvePointerCandidate,
  rotateSelectedInstance,
} from './freePlacementEditor';
import {
  addFurnitureInstance,
  createResponsiveViewport,
  rotateFurnitureInstance,
  sortPlacedInstancesForRender,
  validateInstancePlacement,
  validateRoomLayout,
} from './freePlacementEngine';
import {
  canRotateAsset,
  getAssetRotationMode,
  getSupportedWallSides,
  type RoomLayoutState,
} from './freePlacementTypes';
import { deriveUnlockedKenneyAssets } from './freePlacementUnlocks';
import {
  HOUSEHOLD_120_CALIBRATION_BY_ASSET,
  HOUSEHOLD_120_CALIBRATION_TIERS,
} from './household120Calibration';
import {
  HOUSEHOLD_120_ASSET_SUBDIR,
  HOUSEHOLD_120_CATALOG,
  HOUSEHOLD_120_DISK_DIR,
  getHousehold120AssetById,
} from './household120Catalog';
import { KENNEY_CATALOG, getKenneyAssetById } from './kenneyCatalog';
import { createDefaultProgress } from './storage';

function readPngDimensions(filePath: string): { width: number; height: number } {
  const buf = fs.readFileSync(filePath);
  const sig = '89504e470d0a1a0a';
  assert.equal(buf.subarray(0, 8).toString('hex'), sig, `Invalid PNG header: ${filePath}`);
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

test('Household-120 catalog registers all 100 PNGs accurately without touching KENNEY_CATALOG (120)', () => {
  assert.equal(KENNEY_CATALOG.length, 120);
  assert.equal(HOUSEHOLD_120_CATALOG.length, 100);
  assert.equal(ALL_FREE_ASSETS.length, 220);

  const diskDir = path.resolve(process.cwd(), HOUSEHOLD_120_DISK_DIR);
  const diskPngs = fs
    .readdirSync(diskDir)
    .filter((f) => f.toLowerCase().endsWith('.png'))
    .sort();
  assert.equal(diskPngs.length, 100);

  const kenneyIds = new Set(KENNEY_CATALOG.map((a) => a.id));
  const h120Ids = new Set<string>();
  const catalogFilenames = new Set<string>();

  for (const asset of HOUSEHOLD_120_CATALOG) {
    assert.ok(asset.id.startsWith('h120_'), `Expected h120_ prefix on ${asset.id}`);
    assert.ok(!kenneyIds.has(asset.id), `ID collision with KENNEY_CATALOG: ${asset.id}`);
    assert.ok(!h120Ids.has(asset.id), `Duplicate ID in HOUSEHOLD_120_CATALOG: ${asset.id}`);
    h120Ids.add(asset.id);

    assert.equal(asset.rotationMode, 'fixed');
    assert.equal(getAssetRotationMode(asset), 'fixed');
    assert.equal(canRotateAsset(asset), false);
    assert.equal(asset.availableDirections.length, 1);
    if (asset.id === 'h120_chaise_lounge') {
      assert.equal(asset.missingDirections.length, 2);
    } else {
      assert.equal(asset.missingDirections.length, 3);
    }
    assert.equal(asset.footprint.provisional, true);
    assert.equal(asset.calibrationStatus, 'provisional');

    const dir = asset.availableDirections[0];
    if (asset.id === 'h120_chaise_lounge') {
      assert.equal(dir, 'SE');
    } else {
      assert.equal(dir, 'SW', `Unexpected orientation for ${asset.id}: ${dir}`);
    }

    const meta = asset.renderMeta[dir];
    assert.ok(meta, `Missing renderMeta[${dir}] for ${asset.id}`);
    assert.ok(
      meta.filename.startsWith(`${HOUSEHOLD_120_ASSET_SUBDIR}/`),
      `Expected nested subpath filename for ${asset.id}: ${meta.filename}`
    );

    const diskFilename = meta.filename.slice(`${HOUSEHOLD_120_ASSET_SUBDIR}/`.length);
    assert.ok(!catalogFilenames.has(diskFilename), `Duplicate filename: ${diskFilename}`);
    catalogFilenames.add(diskFilename);

    const fullPath = path.join(diskDir, diskFilename);
    assert.ok(fs.existsSync(fullPath), `Missing PNG on disk: ${fullPath}`);
    const dims = readPngDimensions(fullPath);
    assert.equal(meta.widthPx, dims.width, `widthPx mismatch on ${asset.id}`);
    assert.equal(meta.heightPx, dims.height, `heightPx mismatch on ${asset.id}`);

    assert.equal(getHousehold120AssetById(asset.id), asset);
    assert.equal(getFreeAssetById(asset.id), asset);
    assert.equal(getFreeAssetCanonicalFilename(asset.id, dir), meta.filename);
    assert.equal(getKenneyAssetById(asset.id), undefined);
  }

  for (const file of diskPngs) {
    assert.ok(catalogFilenames.has(file), `Unregistered PNG on disk: ${file}`);
  }
});

test('Recursive asset loader index prevents nested directory basename collisions', () => {
  const index = buildAssetLoaderIndex([
    ['../assets/images/kenney-furniture/Isometric/chair_SE.png', 'kenney-chair'],
    ['../assets/images/kenney-furniture/Isometric/Household-120/chair_SE.png', 'nested-chair'],
    ['../assets/images/kenney-furniture/Isometric/Household-120/01_three_seat_sofa.png', 'h120-sofa'],
  ]);

  // Top-level Kenney lookup must never be overwritten by identical nested filename.
  assert.equal(index.resolve('chair_SE.png'), 'kenney-chair');
  // Nested asset must resolve via explicit subpath only.
  assert.equal(index.resolve('Household-120/chair_SE.png'), 'nested-chair');
  assert.equal(index.resolve('Household-120/01_three_seat_sofa.png'), 'h120-sofa');
  // Bare basename of nested-only asset must not leak into top-level lookups.
  assert.equal(index.resolve('01_three_seat_sofa.png'), undefined);
});

test('Per-item rotation blocks fixed Household-120 assets while preserving Kenney four-direction rotation', () => {
  const layout: RoomLayoutState = {
    roomId: 'rotation_test',
    gridCols: 6,
    gridRows: 6,
    updatedAt: 100,
    items: [
      {
        instanceId: 'kenney_chair_1',
        assetId: 'chair',
        direction: 'SE',
        x: 2,
        z: 2,
        addedAt: 100,
      },
      {
        instanceId: 'h120_sofa_1',
        assetId: 'h120_three_seat_sofa',
        direction: 'SW',
        x: 4,
        z: 3,
        addedAt: 100,
      },
    ],
  };

  // Existing Kenney four-direction item still rotates cleanly.
  const kenneyAsset = getFreeAssetById('chair')!;
  assert.equal(getAssetRotationMode(kenneyAsset), 'four-direction');
  assert.equal(canRotateAsset(kenneyAsset), true);

  const kenneyRot = rotateFurnitureInstance(layout, 'kenney_chair_1', 'cw', { updatedAt: 200 });
  assert.equal(kenneyRot.ok, true);
  assert.equal(kenneyRot.nextDirection, 'SW');

  // Fixed Household-120 item rejects CW and CCW rotation cleanly without mutating layout.
  const fixedRotEngine = rotateFurnitureInstance(layout, 'h120_sofa_1', 'cw', { updatedAt: 200 });
  assert.equal(fixedRotEngine.ok, false);
  assert.equal(fixedRotEngine.layout, layout);
  assert.equal(fixedRotEngine.previousDirection, 'SW');
  assert.equal(fixedRotEngine.nextDirection, 'SW');
  assert.equal(fixedRotEngine.errors[0]?.reason, 'FIXED_ROTATION_UNSUPPORTED');

  const fixedRotEditor = rotateSelectedInstance(layout, 'h120_sofa_1', 'ccw', 300);
  assert.equal(fixedRotEditor.ok, false);
  assert.equal(fixedRotEditor.layout, layout);
  assert.equal(fixedRotEditor.errors[0]?.reason, 'FIXED_ROTATION_UNSUPPORTED');
  assert.match(fixedRotEditor.feedbackMessage, /Fixed orientation/i);
});

test('Single-direction SW Household-120 wall assets are restricted to back_right wall without mirroring', () => {
  const wallAssets = HOUSEHOLD_120_CATALOG.filter((a) => a.layer === 'wall');
  assert.equal(wallAssets.length, 7);

  const emptyRoom: RoomLayoutState = {
    roomId: 'wall_test',
    gridCols: 6,
    gridRows: 6,
    updatedAt: 0,
    items: [],
  };

  for (const wallAsset of wallAssets) {
    assert.deepEqual(getSupportedWallSides(wallAsset), ['back_right']);
    assert.equal(getDefaultAssetDirection(wallAsset), 'SW');

    // Valid on back_right (z = 0)
    const onBackRight = validateInstancePlacement(emptyRoom, {
      instanceId: 'w_right',
      assetId: wallAsset.id,
      direction: 'SW',
      x: 2.5,
      z: 0,
      elevation: 1.2,
      addedAt: 0,
    });
    assert.equal(onBackRight.valid, true, `${wallAsset.id} should fit on back_right`);

    // Invalid on back_left (x = 0)
    const onBackLeft = validateInstancePlacement(emptyRoom, {
      instanceId: 'w_left',
      assetId: wallAsset.id,
      direction: 'SW',
      x: 0,
      z: 2.5,
      elevation: 1.2,
      addedAt: 0,
    });
    assert.equal(onBackLeft.valid, false, `${wallAsset.id} must be rejected on back_left`);
    assert.ok(onBackLeft.errors.some((e) => e.reason === 'INCOMPATIBLE_WALL_SIDE'));

    // Dragging near corner (0.2, 0.25) snaps onto supported back_right wall cleanly.
    const cornerCandidate = resolvePointerCandidate({
      layout: emptyRoom,
      asset: wallAsset,
      worldX: 0.2,
      worldZ: 0.25,
      mode: 'new',
    });
    assert.equal(cornerCandidate.z, 0);
    assert.equal(cornerCandidate.direction, 'SW');

    // Dragging onto back_left away from corner never fabricates SE and surfaces invalid preview.
    const leftCandidate = resolvePointerCandidate({
      layout: emptyRoom,
      asset: wallAsset,
      worldX: 0.2,
      worldZ: 3.2,
      mode: 'new',
    });
    assert.equal(leftCandidate.x, 0);
    assert.equal(leftCandidate.direction, 'SW');
    const preview = computeDragPreview(emptyRoom, leftCandidate, 'new');
    assert.equal(preview.valid, false);
    assert.ok(preview.errors.some((e) => e.reason === 'INCOMPATIBLE_WALL_SIDE'));
  }
});

test('Household-120 per-item calibration preserves PNG aspect ratios and keeps Kenney 120 summary intact', () => {
  // Existing Kenney calibration summary stays strictly 120 families.
  assert.equal(getKenneyCalibrationSummary().total, 120);

  const vp = createResponsiveViewport({ gridCols: 6, gridRows: 6 }, 1280, 720);
  const scales = new Set<number>();

  for (const asset of HOUSEHOLD_120_CATALOG) {
    assert.ok(HOUSEHOLD_120_CALIBRATION_BY_ASSET[asset.id], `Missing H120 calibration for ${asset.id}`);
    assert.equal(HOUSEHOLD_120_CALIBRATION_TIERS[asset.id], 'provisional');
    assert.equal(getFreeAssetCalibrationTier(asset.id), 'provisional');

    const dir = asset.availableDirections[0];
    const meta = asset.renderMeta[dir]!;
    const cal = resolveSpriteCalibration(asset, dir, KENNEY_CALIBRATION_PRESET);
    assert.ok(cal.scaleMultiplier > 0 && Number.isFinite(cal.scaleMultiplier));
    assert.ok(cal.anchorXRatio >= 0 && cal.anchorXRatio <= 1);
    assert.ok(cal.anchorYRatio >= 0 && cal.anchorYRatio <= 1);
    scales.add(cal.scaleMultiplier);

    if (asset.supportsTabletop) {
      assert.ok(
        cal.tabletopSurfacePx !== undefined && cal.tabletopSurfacePx > 0,
        `Expected tabletopSurfacePx on ${asset.id}`
      );
    } else {
      assert.equal(
        cal.tabletopSurfacePx,
        undefined,
        `Unexpected tabletopSurfacePx on non-supporting ${asset.id}`
      );
    }

    const rect = computeSpriteRenderRect(
      { instanceId: 't', assetId: asset.id, direction: dir, x: 2, z: 2, addedAt: 0 },
      asset,
      dir,
      vp,
      { calibration: KENNEY_CALIBRATION_PRESET }
    )!;
    assert.ok(rect);
    assert.ok(
      Math.abs(rect.width / rect.height - meta.widthPx / meta.heightPx) < 1e-9,
      `Aspect ratio drifted for ${asset.id}`
    );
  }

  // Per-item individual scales exist (not one single global multiplier across all 100 items).
  assert.ok(scales.size >= 8);

  // Baked-prop coffee table cannot host tabletop items; computer desk can.
  assert.equal(getFreeAssetById('h120_low_coffee_table')!.supportsTabletop, false);
  assert.equal(getFreeAssetById('h120_computer_desk')!.supportsTabletop, true);

  let room: RoomLayoutState = {
    roomId: 'h120_multi_layer',
    gridCols: 6,
    gridRows: 6,
    updatedAt: 0,
    items: [],
  };

  const addAll = [
    { instanceId: 'rug_1', assetId: 'h120_woven_bath_mat', direction: 'SW' as const, x: 3, z: 3, addedAt: 1 },
    { instanceId: 'wall_1', assetId: 'h120_wall_cupboard', direction: 'SW' as const, x: 2, z: 0, elevation: 1.2, addedAt: 2 },
    { instanceId: 'desk_1', assetId: 'h120_computer_desk', direction: 'SW' as const, x: 4, z: 1.5, addedAt: 3 },
    { instanceId: 'coffee_1', assetId: 'h120_low_coffee_table', direction: 'SW' as const, x: 2, z: 3, addedAt: 4 },
    { instanceId: 'laptop_1', assetId: 'h120_open_laptop', direction: 'SW' as const, x: 4, z: 1.4, elevation: 0.78, parentInstanceId: 'desk_1', addedAt: 5 },
    { instanceId: 'lamp_1', assetId: 'h120_copper_pendant_lamp', direction: 'SW' as const, x: 3, z: 3, elevation: 2.6, addedAt: 6 },
  ];
  for (const item of addAll) {
    const res = addFurnitureInstance(room, item);
    assert.equal(res.ok, true, JSON.stringify(res.errors));
    room = res.layout;
  }

  const invalidChild = addFurnitureInstance(room, {
    instanceId: 'bad_lamp',
    assetId: 'h120_adjustable_desk_lamp',
    direction: 'SW',
    x: 2,
    z: 3,
    elevation: 0.45,
    parentInstanceId: 'coffee_1',
    addedAt: 7,
  });
  assert.equal(invalidChild.ok, false);
  assert.equal(invalidChild.errors[0]?.reason, 'PARENT_NOT_TABLETOP_SUPPORT');

  const fullCheck = validateRoomLayout(room);
  assert.equal(fullCheck.valid, true, JSON.stringify(fullCheck.errors));

  const sortedIds = sortPlacedInstancesForRender(room).map((i) => i.instanceId);
  assert.equal(sortedIds[0], 'rug_1');
  assert.equal(sortedIds[1], 'wall_1');
  assert.equal(sortedIds[sortedIds.length - 1], 'lamp_1');
  assert.ok(sortedIds.indexOf('laptop_1') === sortedIds.indexOf('desk_1') + 1);
});

test('Normal player ownership and inventory remain strictly isolated to the 120 core Kenney families', () => {
  const initialProgress = createDefaultProgress();
  const { unlockedIds: starterUnlocked } = deriveUnlockedKenneyAssets(initialProgress);
  assert.equal(starterUnlocked.size, 12);
  for (const id of starterUnlocked) {
    assert.equal(id.startsWith('h120_'), false);
  }

  // Simulate full legacy completion
  const maxedProgress = {
    ...initialProgress,
    normal: {
      ...initialProgress.normal,
      highestUnlockedLevel: 200,
      completedLevels: Array.from({ length: 200 }, (_, i) => i + 1),
    },
    stars: 600,
    bonusLevelsCompleted: Array.from({ length: 50 }, (_, i) => i + 1),
    unlockedAchievementIds: ['first_room', 'level_10', 'perfect_clear', 'star_collector', 'bonus_master'],
    discoveredFurnitureIds: Array.from({ length: 60 }, (_, i) => `slot_${i}`),
  };
  const { unlockedIds: maxUnlocked } = deriveUnlockedKenneyAssets(maxedProgress);
  for (const id of maxUnlocked) {
    assert.equal(id.startsWith('h120_'), false, `Household-120 asset leaked into normal unlocks: ${id}`);
  }

  const room: RoomLayoutState = { roomId: 'inv_check', gridCols: 6, gridRows: 6, updatedAt: 0, items: [] };
  const allEntries = getInventoryEntries(room);
  const gatedEntries = getInventoryEntries(room, undefined, starterUnlocked);
  assert.equal(allEntries.length, 120);
  assert.equal(gatedEntries.length, 120);
  assert.equal(allEntries.some((e) => e.asset.id.startsWith('h120_')), false);
  assert.deepEqual(getOwnershipStats(starterUnlocked), { unlockedCount: 12, totalCount: 120 });

  const lockedAttempt = canPlaceNewAsset('h120_three_seat_sofa', starterUnlocked, 'en');
  assert.equal(lockedAttempt.allowed, false);
  assert.equal(lockedAttempt.issue?.reason, 'ASSET_LOCKED');

  const blockedAdd = addOwnedFurnitureInstance(
    room,
    {
      instanceId: 'sofa_blocked',
      assetId: 'h120_three_seat_sofa',
      direction: 'SW',
      x: 2,
      z: 2,
      addedAt: 1,
    },
    starterUnlocked
  );
  assert.equal(blockedAdd.ok, false);
  assert.equal(blockedAdd.blockedByOwnership, true);
});
