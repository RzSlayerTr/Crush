import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_ELEVATION_UNIT_PX,
  DEFAULT_TILE_HALF_WIDTH_PX,
  FREE_ISO_ANGLE_DEG,
  FREE_ISO_SLOPE,
  SPATIAL_EPSILON,
  addFurnitureInstance,
  compareFootprintDepth,
  createResponsiveViewport,
  generateInstanceId,
  getInstanceBounds,
  getNextAvailableDirection,
  getParentTabletopElevation,
  getRotatedFootprint,
  moveFurnitureInstance,
  projectWorldToScreen,
  removeFurnitureInstance,
  rotateDirectionCCW,
  rotateDirectionCW,
  rotateFurnitureInstance,
  screenToWorldFloor,
  snapCoordinate,
  sortPlacedInstancesForRender,
  validateInstancePlacement,
  validateRoomLayout,
  wallToWorldPoint,
  type ExclusionZone,
  type FreeIsoViewportConfig,
} from './freePlacementEngine';
import type { PlacedFurnitureInstance, RoomLayoutState } from './freePlacementTypes';
import { getKenneyAssetById } from './kenneyCatalog';

function makeEmptyRoom(gridCols = 6, gridRows = 6, roomId = 'test_living'): RoomLayoutState {
  return {
    roomId,
    gridCols,
    gridRows,
    items: [],
    updatedAt: 1000,
  };
}

function makeInstance(
  partial: Partial<PlacedFurnitureInstance> &
    Pick<PlacedFurnitureInstance, 'instanceId' | 'assetId' | 'x' | 'z'>
): PlacedFurnitureInstance {
  return {
    direction: 'SE',
    addedAt: 1000,
    ...partial,
  };
}

const BASE_VIEWPORT: FreeIsoViewportConfig = {
  originX: 500,
  originY: 120,
  scale: 1,
  tileHalfWidthPx: DEFAULT_TILE_HALF_WIDTH_PX,
  elevationUnitPx: DEFAULT_ELEVATION_UNIT_PX,
};

// ---------------------------------------------------------------------------
// 1. World-to-screen projection
// ---------------------------------------------------------------------------
test('1. World-to-screen projection uses FREE_ISO_SLOPE = 0.6952 (~34.81°)', () => {
  assert.equal(FREE_ISO_SLOPE, 0.6952);
  assert.ok(Math.abs(FREE_ISO_ANGLE_DEG - 34.8058) < 0.01);

  const origin = projectWorldToScreen({ x: 0, z: 0, y: 0 }, BASE_VIEWPORT);
  assert.equal(origin.x, 500);
  assert.equal(origin.y, 120);

  const plusX = projectWorldToScreen({ x: 1, z: 0, y: 0 }, BASE_VIEWPORT);
  const plusZ = projectWorldToScreen({ x: 0, z: 1, y: 0 }, BASE_VIEWPORT);
  const elevated = projectWorldToScreen({ x: 0, z: 0, y: 1 }, BASE_VIEWPORT);

  assert.ok(Math.abs(plusX.x - (500 + 104)) < 1e-9);
  assert.ok(Math.abs(plusX.y - (120 + 104 * 0.6952)) < 1e-9);
  assert.ok(Math.abs(plusZ.x - (500 - 104)) < 1e-9);
  assert.ok(Math.abs(plusZ.y - (120 + 104 * 0.6952)) < 1e-9);

  // Slope dy/dx along +X must match FREE_ISO_SLOPE identically
  assert.ok(Math.abs((plusX.y - origin.y) / (plusX.x - origin.x) - FREE_ISO_SLOPE) < 1e-12);

  // Elevation moves straight up on screen without altering screen X
  assert.equal(elevated.x, origin.x);
  assert.equal(elevated.y, origin.y - DEFAULT_ELEVATION_UNIT_PX);

  // Wall plane helper produces matching coordinates for both walls
  assert.deepEqual(wallToWorldPoint('back_left', 2.5, 1.2), { x: 0, z: 2.5, y: 1.2 });
  assert.deepEqual(wallToWorldPoint('back_right', 3.0, 1.5), { x: 3.0, z: 0, y: 1.5 });
});

// ---------------------------------------------------------------------------
// 2. Screen-to-world inverse projection
// ---------------------------------------------------------------------------
test('2. Screen-to-world inverse projection maps diamond vertices and supports snapping', () => {
  const tileHalfH = DEFAULT_TILE_HALF_WIDTH_PX * FREE_ISO_SLOPE;
  const world = screenToWorldFloor(
    { x: BASE_VIEWPORT.originX + 104 * 2, y: BASE_VIEWPORT.originY + tileHalfH * 4 },
    BASE_VIEWPORT
  );
  // x - z = 2, x + z = 4 => x = 3, z = 1
  assert.ok(Math.abs(world.x - 3) < 1e-9);
  assert.ok(Math.abs(world.z - 1) < 1e-9);

  // Optional snap step
  assert.equal(snapCoordinate(1.37, 0.25), 1.25);
  assert.equal(snapCoordinate(1.38, 0.25), 1.5);
  const snapped = screenToWorldFloor(
    projectWorldToScreen({ x: 2.13, z: 3.88, y: 0 }, BASE_VIEWPORT),
    BASE_VIEWPORT,
    0.25
  );
  assert.deepEqual(snapped, { x: 2.25, z: 4 });
});

// ---------------------------------------------------------------------------
// 3. Coordinate round-trip precision
// ---------------------------------------------------------------------------
test('3. World <-> screen floor round-trip maintains sub-1e-9 precision across scales', () => {
  const samples = [
    { x: 0, z: 0 },
    { x: 1, z: 0 },
    { x: 0, z: 1 },
    { x: 5.75, z: 2.33 },
    { x: -1.5, z: 4.125 },
    { x: 12.34567, z: 8.91234 },
  ];
  const scales = [0.25, 0.62, 1, 1.75, 3.2];

  for (const scale of scales) {
    const vp: FreeIsoViewportConfig = { ...BASE_VIEWPORT, scale, originX: 320, originY: 180 };
    for (const pt of samples) {
      const screen = projectWorldToScreen({ ...pt, y: 0 }, vp);
      const back = screenToWorldFloor(screen, vp);
      assert.ok(Math.abs(back.x - pt.x) < 1e-9, `x drift at scale ${scale}: ${back.x} vs ${pt.x}`);
      assert.ok(Math.abs(back.z - pt.z) < 1e-9, `z drift at scale ${scale}: ${back.z} vs ${pt.z}`);
    }
  }
});

// ---------------------------------------------------------------------------
// 4. Responsive viewport scaling
// ---------------------------------------------------------------------------
test('4. Responsive viewport fits rooms cleanly across desktop and mobile without altering logical coords', () => {
  const room = { gridCols: 6, gridRows: 5 };
  const desktop = createResponsiveViewport(room, 1440, 900, { paddingRatio: 0.1 });
  const mobile = createResponsiveViewport(room, 390, 844, { paddingRatio: 0.08 });

  assert.ok(desktop.scale > mobile.scale);

  for (const [w, h, vp] of [
    [1440, 900, desktop],
    [390, 844, mobile],
  ] as const) {
    const corners = [
      { x: 0, z: 0, y: 0 },
      { x: room.gridCols, z: 0, y: 0 },
      { x: 0, z: room.gridRows, y: 0 },
      { x: room.gridCols, z: room.gridRows, y: 0 },
      { x: 0, z: 0, y: 2.6 },
    ];
    for (const c of corners) {
      const p = projectWorldToScreen(c, vp);
      assert.ok(p.x >= -1e-6 && p.x <= w + 1e-6, `x out of viewport ${w}: ${p.x}`);
      assert.ok(p.y >= -1e-6 && p.y <= h + 1e-6, `y out of viewport ${h}: ${p.y}`);
    }
  }

  // Invalid dimensions rejected explicitly
  assert.throws(() => createResponsiveViewport({ gridCols: 0, gridRows: 5 }, 800, 600), RangeError);
  assert.throws(() => createResponsiveViewport(room, 0, 600), RangeError);
});

// ---------------------------------------------------------------------------
// 5. Four-direction rotation & incomplete family handling
// ---------------------------------------------------------------------------
test('5. Four-direction rotation cycles CW/CCW and skips missing directions safely', () => {
  assert.equal(rotateDirectionCW('NE'), 'SE');
  assert.equal(rotateDirectionCW('SE'), 'SW');
  assert.equal(rotateDirectionCW('SW'), 'NW');
  assert.equal(rotateDirectionCW('NW'), 'NE');

  assert.equal(rotateDirectionCCW('NE'), 'NW');
  assert.equal(rotateDirectionCCW('NW'), 'SW');
  assert.equal(rotateDirectionCCW('SW'), 'SE');
  assert.equal(rotateDirectionCCW('SE'), 'NE');

  // bathroomCabinet is missing SW
  const bathCab = getKenneyAssetById('bathroomCabinet')!;
  const cabCW = getNextAvailableDirection(bathCab, 'SE', 'cw');
  assert.equal(cabCW.direction, 'NW');
  assert.deepEqual(cabCW.skipped, ['SW']);

  const cabCCW = getNextAvailableDirection(bathCab, 'NW', 'ccw');
  assert.equal(cabCCW.direction, 'SE');
  assert.deepEqual(cabCCW.skipped, ['SW']);

  // bathroomCabinetDrawer is missing NE
  const bathDrawer = getKenneyAssetById('bathroomCabinetDrawer')!;
  const drawerCW = getNextAvailableDirection(bathDrawer, 'NW', 'cw');
  assert.equal(drawerCW.direction, 'SE');
  assert.deepEqual(drawerCW.skipped, ['NE']);

  const drawerCCW = getNextAvailableDirection(bathDrawer, 'SE', 'ccw');
  assert.equal(drawerCCW.direction, 'NW');
  assert.deepEqual(drawerCCW.skipped, ['NE']);

  // Stateful rotateFurnitureInstance preserves missing-angle skip
  let room = makeEmptyRoom();
  const added = addFurnitureInstance(
    room,
    makeInstance({ instanceId: 'cab_1', assetId: 'bathroomCabinet', direction: 'SE', x: 0, z: 2, elevation: 1 })
  );
  assert.ok(added.ok);
  room = added.layout;
  const rot = rotateFurnitureInstance(room, 'cab_1', 'cw');
  assert.ok(rot.ok);
  assert.equal(rot.nextDirection, 'NW');
  assert.deepEqual(rot.skippedDirections, ['SW']);
  // Original layout untouched (immutable)
  assert.equal(room.items[0].direction, 'SE');
});

// ---------------------------------------------------------------------------
// 6. Footprint rotation independent of sprite dimensions
// ---------------------------------------------------------------------------
test('6. Non-square footprints swap axes on 90° turns independently of PNG pixels', () => {
  const sofa = getKenneyAssetById('loungeSofa')!; // 1.1 x 2.2 in SE
  const se = getRotatedFootprint(sofa, 'SE');
  const sw = getRotatedFootprint(sofa, 'SW');
  const nw = getRotatedFootprint(sofa, 'NW');
  const ne = getRotatedFootprint(sofa, 'NE');

  assert.deepEqual(se, { widthX: 1.1, depthZ: 2.2, heightTiles: 1, swapped: false });
  assert.deepEqual(sw, { widthX: 2.2, depthZ: 1.1, heightTiles: 1, swapped: true });
  assert.deepEqual(nw, { widthX: 1.1, depthZ: 2.2, heightTiles: 1, swapped: false });
  assert.deepEqual(ne, { widthX: 2.2, depthZ: 1.1, heightTiles: 1, swapped: true });

  // Center-anchored bounds stay centered when rotated
  const bSE = getInstanceBounds({ x: 3, z: 3, direction: 'SE' }, sofa);
  const bSW = getInstanceBounds({ x: 3, z: 3, direction: 'SW' }, sofa);
  assert.ok(Math.abs((bSE.minX + bSE.maxX) / 2 - 3) < SPATIAL_EPSILON);
  assert.ok(Math.abs((bSW.minX + bSW.maxX) / 2 - 3) < SPATIAL_EPSILON);
  assert.equal(bSE.width, 1.1);
  assert.equal(bSW.width, 2.2);

  // bedSingle verified regression: SE/NE elongated along X (2 x 1.2), SW/NW elongated along Z (1.2 x 2)
  const bed = getKenneyAssetById('bedSingle')!;
  assert.deepEqual(getRotatedFootprint(bed, 'SE'), { widthX: 2, depthZ: 1.2, heightTiles: 1, swapped: false });
  assert.deepEqual(getRotatedFootprint(bed, 'SW'), { widthX: 1.2, depthZ: 2, heightTiles: 1, swapped: true });
  assert.deepEqual(getRotatedFootprint(bed, 'NW'), { widthX: 2, depthZ: 1.2, heightTiles: 1, swapped: false });
  assert.deepEqual(getRotatedFootprint(bed, 'NE'), { widthX: 1.2, depthZ: 2, heightTiles: 1, swapped: true });

  // Square footprint keeps identical numeric spans on all four angles
  const chair = getKenneyAssetById('chair')!; // 0.8 x 0.8
  assert.equal(getRotatedFootprint(chair, 'SE').widthX, 0.8);
  assert.equal(getRotatedFootprint(chair, 'NE').widthX, 0.8);
  assert.equal(getRotatedFootprint(chair, 'NE').depthZ, 0.8);
});

// ---------------------------------------------------------------------------
// 7. Valid and invalid placement
// ---------------------------------------------------------------------------
test('7. Accepts valid placements and returns structured reasons for invalid ones', () => {
  const room = makeEmptyRoom();
  const valid = validateInstancePlacement(
    room,
    makeInstance({ instanceId: 'c1', assetId: 'chair', x: 2, z: 2 })
  );
  assert.equal(valid.valid, true);
  assert.equal(valid.errors.length, 0);

  const unknown = validateInstancePlacement(
    room,
    makeInstance({ instanceId: 'x1', assetId: 'nonexistentWidget', x: 2, z: 2 })
  );
  assert.equal(unknown.valid, false);
  assert.equal(unknown.errors[0].reason, 'UNKNOWN_ASSET');

  const badDir = validateInstancePlacement(
    room,
    makeInstance({ instanceId: 'b1', assetId: 'bathroomCabinetDrawer', direction: 'NE', x: 2, z: 2 })
  );
  assert.equal(badDir.valid, false);
  assert.ok(badDir.errors.some((e) => e.reason === 'INVALID_DIRECTION'));

  const nanCoord = validateInstancePlacement(
    room,
    makeInstance({ instanceId: 'n1', assetId: 'chair', x: Number.NaN, z: 2 })
  );
  assert.equal(nanCoord.valid, false);
  assert.equal(nanCoord.errors[0].reason, 'INVALID_COORDINATE');
});

// ---------------------------------------------------------------------------
// 8. Furniture collision & touching edges
// ---------------------------------------------------------------------------
test('8. Rejects overlapping floor footprints while allowing flush touching edges', () => {
  let room = makeEmptyRoom();
  const first = addFurnitureInstance(
    room,
    makeInstance({ instanceId: 't1', assetId: 'table', direction: 'SE', x: 2, z: 2 }) // 1.2x2 -> [1.4,2.6] x [1,3]
  );
  assert.ok(first.ok);
  room = first.layout;

  // Flush edge contact: chair (0.8 wide) centered at x=3.0 spans [2.6, 3.4]
  const touching = validateInstancePlacement(
    room,
    makeInstance({ instanceId: 'c_touch', assetId: 'chair', x: 3.0, z: 2 })
  );
  assert.equal(touching.valid, true);

  // Overlapping: chair centered at x=2.8 spans [2.4, 3.2]
  const overlap = validateInstancePlacement(
    room,
    makeInstance({ instanceId: 'c_overlap', assetId: 'chair', x: 2.8, z: 2 })
  );
  assert.equal(overlap.valid, false);
  assert.equal(overlap.errors[0].reason, 'COLLISION_FLOOR');
  assert.equal(overlap.errors[0].otherInstanceId, 't1');

  // Rotating a table near a chair that causes overlap must be rejected atomically
  const r2 = addFurnitureInstance(
    room,
    makeInstance({ instanceId: 'c_block', assetId: 'chair', x: 3.1, z: 2 }) // [2.7,3.5] x [1.6,2.4]
  );
  assert.ok(r2.ok);
  const badRotate = rotateFurnitureInstance(r2.layout, 't1', 'cw'); // table 1.2x2 -> 2x1.2 -> x=[1,3] overlaps [2.7,3.5]
  assert.equal(badRotate.ok, false);
  assert.ok(badRotate.errors.some((e) => e.reason === 'COLLISION_FLOOR'));
});

// ---------------------------------------------------------------------------
// 9. Room boundary violations & structural exclusion zones
// ---------------------------------------------------------------------------
test('9. Rejects out-of-bounds positions and floor exclusion zones', () => {
  const room = makeEmptyRoom(5, 5);
  // Exact boundary fit: table 1.2x2 centered at (0.6, 1) spans [0,1.2] x [0,2]
  const onEdge = validateInstancePlacement(
    room,
    makeInstance({ instanceId: 'ok', assetId: 'table', x: 0.6, z: 1 })
  );
  assert.equal(onEdge.valid, true);

  const outLeft = validateInstancePlacement(
    room,
    makeInstance({ instanceId: 'bad_l', assetId: 'table', x: 0.5, z: 1 })
  );
  assert.equal(outLeft.valid, false);
  assert.equal(outLeft.errors[0].reason, 'OUT_OF_BOUNDS');

  const outFar = validateInstancePlacement(
    room,
    makeInstance({ instanceId: 'bad_r', assetId: 'table', x: 4.5, z: 4.8 })
  );
  assert.equal(outFar.valid, false);
  assert.equal(outFar.errors[0].reason, 'OUT_OF_BOUNDS');

  const exclusionZones: ExclusionZone[] = [
    { id: 'doorway_swing', kind: 'floor', minX: 2, maxX: 3.5, minZ: 0, maxZ: 1.5 },
  ];
  const blocked = validateInstancePlacement(
    room,
    makeInstance({ instanceId: 'blocked', assetId: 'chair', x: 2.5, z: 0.8 }),
    { exclusionZones }
  );
  assert.equal(blocked.valid, false);
  assert.equal(blocked.errors[0].reason, 'IN_EXCLUSION_ZONE');
  assert.equal(blocked.errors[0].zoneId, 'doorway_swing');
});

// ---------------------------------------------------------------------------
// 10. Rug and floor interaction
// ---------------------------------------------------------------------------
test('10. Allows furniture on rugs while rejecting overlapping rugs by default', () => {
  let room = makeEmptyRoom(8, 8);
  const rug1 = addFurnitureInstance(
    room,
    makeInstance({ instanceId: 'rug_1', assetId: 'rugRectangle', x: 4, z: 4 }) // 3x2 -> [2.5,5.5] x [3,5]
  );
  assert.ok(rug1.ok);
  room = rug1.layout;

  // Floor sofa on top of rug -> ALLOWED
  const sofaOnRug = addFurnitureInstance(
    room,
    makeInstance({ instanceId: 'sofa_1', assetId: 'loungeSofa', x: 4, z: 4 })
  );
  assert.equal(sofaOnRug.ok, true);

  // Overlapping rug -> REJECTED by default
  const rugOverlap = validateInstancePlacement(
    room,
    makeInstance({ instanceId: 'rug_2', assetId: 'rugSquare', x: 4.5, z: 4 })
  );
  assert.equal(rugOverlap.valid, false);
  assert.equal(rugOverlap.errors[0].reason, 'COLLISION_RUG');

  // Allowed when explicitly enabled
  const rugOverlapAllowed = validateInstancePlacement(
    room,
    makeInstance({ instanceId: 'rug_2', assetId: 'rugSquare', x: 4.5, z: 4 }),
    { allowRugOverlap: true }
  );
  assert.equal(rugOverlapAllowed.valid, true);
});

// ---------------------------------------------------------------------------
// 11. Wall and ceiling constraints (including window exclusion zones)
// ---------------------------------------------------------------------------
test('11. Enforces wall plane contact, wall height, window exclusions, and ceiling overlap', () => {
  let room = makeEmptyRoom(6, 6);
  const windowZone: ExclusionZone[] = [
    { id: 'win_left', kind: 'wall', wallSide: 'back_left', minU: 2, maxU: 4, minY: 0.8, maxY: 2.2 },
  ];

  // Floating in middle of room -> NOT_ON_WALL
  const offWall = validateInstancePlacement(
    room,
    makeInstance({ instanceId: 'w_off', assetId: 'bathroomMirror', x: 3, z: 3, elevation: 1 })
  );
  assert.equal(offWall.valid, false);
  assert.equal(offWall.errors[0].reason, 'NOT_ON_WALL');

  // Blocking window on back_left wall -> IN_EXCLUSION_ZONE
  const onWindow = validateInstancePlacement(
    room,
    makeInstance({ instanceId: 'w_win', assetId: 'bathroomMirror', x: 0, z: 3, elevation: 1 }),
    { exclusionZones: windowZone }
  );
  assert.equal(onWindow.valid, false);
  assert.equal(onWindow.errors[0].reason, 'IN_EXCLUSION_ZONE');

  // Valid beside window on back_left wall
  const okWall = addFurnitureInstance(
    room,
    makeInstance({ instanceId: 'w_ok', assetId: 'bathroomMirror', x: 0, z: 1, elevation: 1 }),
    { exclusionZones: windowZone }
  );
  assert.ok(okWall.ok);
  room = okWall.layout;

  // Overlapping wall item on same wall -> COLLISION_WALL
  const wallCollide = validateInstancePlacement(
    room,
    makeInstance({ instanceId: 'w_col', assetId: 'lampWall', x: 0, z: 1.1, elevation: 1.2 })
  );
  assert.equal(wallCollide.valid, false);
  assert.equal(wallCollide.errors[0].reason, 'COLLISION_WALL');

  // Above wall height limit -> WALL_HEIGHT_EXCEEDED
  const tooHigh = validateInstancePlacement(
    room,
    makeInstance({ instanceId: 'w_high', assetId: 'lampWall', x: 4, z: 0, elevation: 2.4 }),
    { wallHeightTiles: 2.6 }
  );
  assert.equal(tooHigh.valid, false);
  assert.equal(tooHigh.errors[0].reason, 'WALL_HEIGHT_EXCEEDED');

  // Ceiling fan placement & collision (independent of floor furniture underneath)
  const withSofa = addFurnitureInstance(
    room,
    makeInstance({ instanceId: 's1', assetId: 'loungeSofa', x: 3, z: 3 })
  );
  assert.ok(withSofa.ok);
  room = withSofa.layout;

  const fan = addFurnitureInstance(
    room,
    makeInstance({ instanceId: 'fan_1', assetId: 'ceilingFan', x: 3, z: 3, elevation: 2.4 })
  );
  assert.ok(fan.ok);
  room = fan.layout;

  const fanOverlap = validateInstancePlacement(
    room,
    makeInstance({ instanceId: 'lamp_c', assetId: 'lampSquareCeiling', x: 3.4, z: 3, elevation: 2.4 })
  );
  assert.equal(fanOverlap.valid, false);
  assert.equal(fanOverlap.errors[0].reason, 'COLLISION_CEILING');
});

// ---------------------------------------------------------------------------
// 12. Tabletop parent-child relationships
// ---------------------------------------------------------------------------
test('12. Enforces tabletop parent requirement, supportsTabletop flag, bounds, and sibling overlap', () => {
  let room = makeEmptyRoom();

  // Independent tabletop placement rejected
  const orphan = validateInstancePlacement(
    room,
    makeInstance({ instanceId: 'lamp_1', assetId: 'lampRoundTable', x: 2, z: 2 })
  );
  assert.equal(orphan.valid, false);
  assert.equal(orphan.errors[0].reason, 'MISSING_TABLETOP_PARENT');

  // Non-supporting parent (chair) rejected
  const c = addFurnitureInstance(room, makeInstance({ instanceId: 'ch_1', assetId: 'chair', x: 1, z: 1 }));
  assert.ok(c.ok);
  room = c.layout;

  const badParent = validateInstancePlacement(
    room,
    makeInstance({ instanceId: 'lamp_bad', assetId: 'lampRoundTable', x: 1, z: 1, parentInstanceId: 'ch_1' })
  );
  assert.equal(badParent.valid, false);
  assert.equal(badParent.errors[0].reason, 'PARENT_NOT_TABLETOP_SUPPORT');

  // Valid desk (1x2 in SE) centered at (3, 3) -> [2.5,3.5] x [2,4]
  const deskRes = addFurnitureInstance(room, makeInstance({ instanceId: 'desk_1', assetId: 'desk', x: 3, z: 3 }));
  assert.ok(deskRes.ok);
  room = deskRes.layout;

  const deskAsset = getKenneyAssetById('desk')!;
  const tableElev = getParentTabletopElevation(deskRes.instance!, deskAsset);
  assert.equal(tableElev, 0.9);

  // Place laptop inside desk along Z axis
  const lap = addFurnitureInstance(
    room,
    makeInstance({
      instanceId: 'lap_1',
      assetId: 'laptop',
      x: 3,
      z: 2.5,
      elevation: tableElev,
      parentInstanceId: 'desk_1',
    })
  );
  assert.ok(lap.ok);
  room = lap.layout;

  // Outside desk bounds -> TABLETOP_OUT_OF_PARENT_BOUNDS
  const outDesk = validateInstancePlacement(
    room,
    makeInstance({
      instanceId: 'plant_out',
      assetId: 'plantSmall1',
      x: 3,
      z: 4.1,
      elevation: tableElev,
      parentInstanceId: 'desk_1',
    })
  );
  assert.equal(outDesk.valid, false);
  assert.equal(outDesk.errors[0].reason, 'TABLETOP_OUT_OF_PARENT_BOUNDS');

  // Sibling overlap on same desk -> COLLISION_TABLETOP
  const siblingOverlap = validateInstancePlacement(
    room,
    makeInstance({
      instanceId: 'books_1',
      assetId: 'books',
      x: 3,
      z: 2.6,
      elevation: tableElev,
      parentInstanceId: 'desk_1',
    })
  );
  assert.equal(siblingOverlap.valid, false);
  assert.equal(siblingOverlap.errors[0].reason, 'COLLISION_TABLETOP');

  // Non-overlapping sibling on other side of desk -> VALID
  const booksOk = addFurnitureInstance(
    room,
    makeInstance({
      instanceId: 'books_1',
      assetId: 'books',
      x: 3,
      z: 3.2,
      elevation: tableElev,
      parentInstanceId: 'desk_1',
    })
  );
  assert.ok(booksOk.ok);
  room = booksOk.layout;

  // Rotating desk 90° (1x2 -> 2x1) puts plant_edge (at z=3.75) outside new [2,4] x [2.5,3.5] -> REJECTED!
  const booksShift = addFurnitureInstance(
    room,
    makeInstance({
      instanceId: 'plant_edge',
      assetId: 'plantSmall1',
      x: 3,
      z: 3.75,
      elevation: tableElev,
      parentInstanceId: 'desk_1',
    })
  );
  assert.ok(booksShift.ok, JSON.stringify(booksShift.errors));
  const badRotDesk = rotateFurnitureInstance(booksShift.layout, 'desk_1', 'cw');
  assert.equal(badRotDesk.ok, false);
  assert.ok(badRotDesk.errors.some((e) => e.reason === 'TABLETOP_OUT_OF_PARENT_BOUNDS'));
});

// ---------------------------------------------------------------------------
// 13. Parent movement translates children together
// ---------------------------------------------------------------------------
test('13. Moving a parent translates attached tabletop children atomically', () => {
  let room = makeEmptyRoom(8, 8);
  room = addFurnitureInstance(room, makeInstance({ instanceId: 'desk_1', assetId: 'desk', x: 2, z: 2 })).layout;
  room = addFurnitureInstance(
    room,
    makeInstance({ instanceId: 'lap_1', assetId: 'laptop', x: 2, z: 1.5, elevation: 0.9, parentInstanceId: 'desk_1' })
  ).layout;
  room = addFurnitureInstance(
    room,
    makeInstance({ instanceId: 'lamp_1', assetId: 'lampRoundTable', x: 2, z: 2.5, elevation: 0.9, parentInstanceId: 'desk_1' })
  ).layout;

  const moved = moveFurnitureInstance(room, 'desk_1', { x: 5, z: 4, updatedAt: 2000 });
  assert.equal(moved.ok, true);
  assert.equal(moved.layout.updatedAt, 2000);

  const deskAfter = moved.layout.items.find((i) => i.instanceId === 'desk_1')!;
  const lapAfter = moved.layout.items.find((i) => i.instanceId === 'lap_1')!;
  const lampAfter = moved.layout.items.find((i) => i.instanceId === 'lamp_1')!;
  assert.equal(deskAfter.x, 5);
  assert.equal(deskAfter.z, 4);
  assert.equal(lapAfter.x, 5);
  assert.equal(lapAfter.z, 3.5);
  assert.equal(lampAfter.x, 5);
  assert.equal(lampAfter.z, 4.5);

  // Moving into out-of-bounds fails atomically leaving room untouched
  const blockedMove = moveFurnitureInstance(moved.layout, 'desk_1', { x: 7.8, z: 4 });
  assert.equal(blockedMove.ok, false);
  assert.equal(blockedMove.layout, moved.layout);

  // Original input room remains immutable
  assert.equal(room.items.find((i) => i.instanceId === 'desk_1')!.x, 2);
});

// ---------------------------------------------------------------------------
// 14. Parent removal and child inventory recovery
// ---------------------------------------------------------------------------
test('14. Removing a parent detaches and returns tabletop children for inventory recovery', () => {
  let room = makeEmptyRoom();
  room = addFurnitureInstance(room, makeInstance({ instanceId: 'desk_1', assetId: 'desk', x: 3, z: 3 })).layout;
  room = addFurnitureInstance(
    room,
    makeInstance({ instanceId: 'lap_1', assetId: 'laptop', x: 3, z: 2.5, elevation: 0.9, parentInstanceId: 'desk_1' })
  ).layout;
  room = addFurnitureInstance(
    room,
    makeInstance({ instanceId: 'plant_1', assetId: 'plantSmall2', x: 3, z: 3.5, elevation: 0.9, parentInstanceId: 'desk_1' })
  ).layout;
  room = addFurnitureInstance(room, makeInstance({ instanceId: 'chair_1', assetId: 'chair', x: 1, z: 1 })).layout;

  const res = removeFurnitureInstance(room, 'desk_1', 3000);
  assert.equal(res.ok, true);
  assert.equal(res.removed?.instanceId, 'desk_1');
  assert.equal(res.detachedChildren.length, 2);
  assert.deepEqual(
    res.detachedChildren.map((c) => c.instanceId).sort(),
    ['lap_1', 'plant_1']
  );
  // Only unrelated chair remains in room (no orphaned floating props)
  assert.deepEqual(
    res.layout.items.map((i) => i.instanceId),
    ['chair_1']
  );
  // Source room unchanged
  assert.equal(room.items.length, 4);
});

// ---------------------------------------------------------------------------
// 15. Multiple instances of the same asset
// ---------------------------------------------------------------------------
test('15. Supports multiple independent instances of the same furniture asset', () => {
  let room = makeEmptyRoom();
  const ids = new Set<string>();
  const positions = [
    { x: 1, z: 1, dir: 'SE' as const },
    { x: 2.5, z: 1, dir: 'SW' as const },
    { x: 4, z: 1, dir: 'NW' as const },
  ];

  for (const pos of positions) {
    const id = generateInstanceId('chair', ids);
    ids.add(id);
    const added = addFurnitureInstance(
      room,
      makeInstance({ instanceId: id, assetId: 'chair', direction: pos.dir, x: pos.x, z: pos.z })
    );
    assert.ok(added.ok);
    room = added.layout;
  }

  assert.deepEqual([...ids], ['chair_1', 'chair_2', 'chair_3']);
  assert.equal(room.items.length, 3);

  // Duplicate ID must be rejected
  const dup = addFurnitureInstance(
    room,
    makeInstance({ instanceId: 'chair_1', assetId: 'chair', x: 5, z: 5 })
  );
  assert.equal(dup.ok, false);
  assert.equal(dup.errors[0].reason, 'DUPLICATE_INSTANCE_ID');
});

// ---------------------------------------------------------------------------
// 16. Depth sorting for multi-tile, asymmetric, layered, and cyclic layouts
// ---------------------------------------------------------------------------
test('16. Topological depth sort handles multi-tile footprints, layers, parent-child order, and cycles', () => {
  // Classic multi-tile counterexample where naive center (cx + cz) fails:
  // Long sofa A: [0, 1] x [0, 4] -> center (0.5, 2.0) => cx+cz = 2.5
  // Small stool B: [1, 2] x [0, 0.5] -> center (1.5, 0.25) => cx+cz = 1.75 (smaller center, yet strictly IN FRONT!)
  const rel = compareFootprintDepth(
    { minX: 0, maxX: 1, minZ: 0, maxZ: 4, width: 1, depth: 4 },
    { minX: 1, maxX: 2, minZ: 0, maxZ: 0.5, width: 1, depth: 0.5 }
  );
  assert.equal(rel, -1);

  const layout: RoomLayoutState = {
    roomId: 'sort_test',
    gridCols: 8,
    gridRows: 8,
    updatedAt: 1000,
    items: [
      makeInstance({ instanceId: 'fan_1', assetId: 'ceilingFan', x: 4, z: 4, elevation: 2.4 }),
      makeInstance({ instanceId: 'lap_1', assetId: 'laptop', x: 1.8, z: 4.0, elevation: 0.9, parentInstanceId: 'desk_back' }),
      makeInstance({ instanceId: 'stool_front', assetId: 'stoolBar', x: 1.8, z: 0.5 }), // front of sofa along +X
      makeInstance({ instanceId: 'sofa_long', assetId: 'loungeSofaLong', direction: 'SW', x: 0.6, z: 2.0 }), // ~1.1 x 2.6 -> [0.05,1.15]x[0.7,3.3]
      makeInstance({ instanceId: 'rug_1', assetId: 'rugRectangle', x: 3, z: 3 }),
      makeInstance({ instanceId: 'wall_1', assetId: 'bathroomMirror', x: 0, z: 1.5, elevation: 1 }),
      makeInstance({ instanceId: 'desk_back', assetId: 'desk', x: 2, z: 4 }),
    ],
  };

  const sorted = sortPlacedInstancesForRender(layout);
  const ids = sorted.map((i) => i.instanceId);

  // Rug first, wall second, ceiling last
  assert.equal(ids[0], 'rug_1');
  assert.equal(ids[1], 'wall_1');
  assert.equal(ids[ids.length - 1], 'fan_1');

  // Laptop must immediately follow its parent desk_back
  const deskIdx = ids.indexOf('desk_back');
  assert.equal(ids[deskIdx + 1], 'lap_1');

  // Deterministic across repeated runs
  assert.deepEqual(
    sortPlacedInstancesForRender(layout).map((i) => i.instanceId),
    ids
  );

  // Verify sofa_long (SW rotated: 1.1x2.6 at x=0.6, z=2.0 -> [0.05,1.15]x[0.7,3.3])
  // precedes stool_front at x=1.8, z=0.5 ([1.5,2.1]x[0.2,0.8]) because sofa maxX(1.15) <= stool minX(1.5)
  // AND screen-X intervals overlap (sofa [-3.25, 0.45], stool [0.7, 1.9] — wait let's test direct overlap!)
  const overlapLayout: RoomLayoutState = {
    roomId: 'overlap_multi',
    gridCols: 8,
    gridRows: 8,
    updatedAt: 1000,
    items: [
      makeInstance({ instanceId: 'front_stool', assetId: 'stoolBar', x: 2.2, z: 2.2 }), // [1.9,2.5] x [1.9,2.5] -> center sum 4.4
      makeInstance({ instanceId: 'back_sofa', assetId: 'loungeSofa', direction: 'SE', x: 0.7, z: 2.3 }), // 1.1x2.2 -> [0.15,1.25] x [1.2,3.4] -> center sum 3.0
    ],
  };
  const overlapOrder = sortPlacedInstancesForRender(overlapLayout).map((i) => i.instanceId);
  assert.deepEqual(overlapOrder, ['back_sofa', 'front_stool']);

  // Forced overlapping malformed layout must still terminate cleanly and deterministically (cycle-safe fallback)
  const cyclicLayout: RoomLayoutState = {
    roomId: 'cycle_test',
    gridCols: 6,
    gridRows: 6,
    updatedAt: 1000,
    items: [
      makeInstance({ instanceId: 'a', assetId: 'loungeSofa', direction: 'SE', x: 2, z: 2 }),
      makeInstance({ instanceId: 'b', assetId: 'loungeSofa', direction: 'SW', x: 2.2, z: 2.2 }),
      makeInstance({ instanceId: 'c', assetId: 'loungeSofa', direction: 'NW', x: 2.1, z: 2.1 }),
    ],
  };
  const cyclicResult = sortPlacedInstancesForRender(cyclicLayout);
  assert.equal(cyclicResult.length, 3);
});

// ---------------------------------------------------------------------------
// 17. Invalid and malformed layouts
// ---------------------------------------------------------------------------
test('17. validateRoomLayout handles malformed inputs safely without throwing', () => {
  assert.equal(validateRoomLayout(null).valid, false);
  assert.equal(validateRoomLayout('bad').valid, false);
  assert.equal(validateRoomLayout({ roomId: 'x', gridCols: -4, gridRows: 5, items: [] }).valid, false);
  assert.equal(validateRoomLayout({ roomId: 'x', gridCols: 4, gridRows: 4, items: 'oops' }).valid, false);

  const malformed = {
    roomId: 'broken',
    gridCols: 5,
    gridRows: 5,
    updatedAt: 0,
    items: [
      makeInstance({ instanceId: 'dup', assetId: 'chair', x: 1, z: 1 }),
      makeInstance({ instanceId: 'dup', assetId: 'chair', x: 3, z: 3 }),
      makeInstance({ instanceId: 'unknown', assetId: 'rocketShip', x: 2, z: 2 }),
      makeInstance({ instanceId: 'bad_dir', assetId: 'bathroomCabinet', direction: 'SW', x: 0, z: 2, elevation: 1 }),
      makeInstance({ instanceId: 'nan_pos', assetId: 'chair', x: Number.POSITIVE_INFINITY, z: 1 }),
      makeInstance({ instanceId: 'oob', assetId: 'table', x: 5, z: 5 }),
      makeInstance({ instanceId: 'orphan', assetId: 'laptop', x: 2, z: 2, parentInstanceId: 'missing_desk' }),
      makeInstance({ instanceId: 'self_ref', assetId: 'books', x: 2, z: 2, parentInstanceId: 'self_ref' }),
      makeInstance({ instanceId: 'bad_parent', assetId: 'chair', x: 4, z: 4, parentInstanceId: 'dup' }),
    ],
  };

  const result = validateRoomLayout(malformed);
  assert.equal(result.valid, false);
  const reasons = new Set(result.errors.map((e) => e.reason));
  assert.ok(reasons.has('DUPLICATE_INSTANCE_ID'));
  assert.ok(reasons.has('UNKNOWN_ASSET'));
  assert.ok(reasons.has('INVALID_DIRECTION'));
  assert.ok(reasons.has('INVALID_COORDINATE'));
  assert.ok(reasons.has('OUT_OF_BOUNDS'));
  assert.ok(reasons.has('PARENT_NOT_FOUND'));
  assert.ok(reasons.has('PARENT_SELF_REFERENCE'));
  assert.ok(reasons.has('UNEXPECTED_PARENT_FOR_LAYER'));
});
