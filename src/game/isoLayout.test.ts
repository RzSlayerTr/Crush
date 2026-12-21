import test from 'node:test';
import assert from 'node:assert/strict';
import { FURNITURE_CATALOG, ROOMS, getFurnitureById } from './catalog';
import {
  FURNITURE_ART_SPECS,
  ISO_SLOPE,
  ROOM_VIEWBOX,
  auditRoomFurniture,
  computeSlotPlacement,
  isoFloorPoint,
  wallLeftPoint,
} from './isoLayout';
import type { FurnitureSlotDef } from './types';

test('all 12 rooms pass spatial audit with zero clipping or z-order issues', () => {
  for (const room of ROOMS) {
    const slots = room.slotIds
      .map((id) => getFurnitureById(id))
      .filter((s): s is FurnitureSlotDef => Boolean(s));
    const issues = auditRoomFurniture(room, slots);
    assert.deepEqual(issues, [], `Room ${room.id} reported spatial issues: ${issues.join('; ')}`);
  }
});

test('all furniture placements stay strictly below interactive hotspot zIndex 45', () => {
  for (const slot of FURNITURE_CATALOG) {
    const p = computeSlotPlacement(slot);
    assert.ok(p.zIndex < 45, `Slot ${slot.id} zIndex ${p.zIndex} collides with hotspot layer`);
    assert.ok(p.zIndex >= 8, `Slot ${slot.id} zIndex ${p.zIndex} dropped below floor base`);
  }
});

test('left wall shelf coordinates match exact room floor slope (80/178)', () => {
  const expectedSlope =
    (ROOM_VIEWBOX.floorRight.y - ROOM_VIEWBOX.floorTop.y) /
    (ROOM_VIEWBOX.floorRight.x - ROOM_VIEWBOX.floorTop.x);
  assert.ok(Math.abs(ISO_SLOPE - expectedSlope) < 1e-9, 'ISO_SLOPE must match ROOM_VIEWBOX');
  const a = wallLeftPoint(0.14, 0.65);
  const b = wallLeftPoint(0.85, 0.65);
  const actualSlope = (b.y - a.y) / (a.x - b.x);
  assert.ok(
    Math.abs(actualSlope - expectedSlope) < 1e-6,
    `Expected wall slope ${expectedSlope}, got ${actualSlope}`
  );
});

test('kitchen armchair sorts in front of breakfast table and pendant stays centered', () => {
  const table = getFurnitureById('h1_kit_table');
  const chair = getFurnitureById('h1_kit_chair');
  const lamp = getFurnitureById('h1_kit_lamp');
  assert.ok(table && chair && lamp);

  const tp = computeSlotPlacement(table);
  const cp = computeSlotPlacement(chair);
  const lp = computeSlotPlacement(lamp);
  assert.ok(cp.zIndex > tp.zIndex, 'Armchair should draw in front of breakfast table');
  assert.ok(lp.zIndex > cp.zIndex, 'Pendant lamp should draw above floor furniture');
  assert.equal(lp.transformOrigin, '50% 0%', 'Pendant pivot must stay pinned to ceiling canopy');
  assert.equal(cp.transformOrigin, '50% 90%', 'Armchair pivot must stay pinned to floor feet');

  // Chair must face directly toward the breakfast table (-u direction => facing 'back_left')
  assert.equal(chair.facing, 'back_left', 'Kitchen bistro chair must face back_left toward the table');
  const du = table.anchorU - chair.anchorU;
  const dv = table.anchorV - chair.anchorV;
  const dist = Math.hypot(du, dv);
  assert.ok(dist >= 0.28 && dist <= 0.34, `Chair-to-table distance ${dist} should sit comfortably paired`);
  const facingDot = (-du) / dist; // 'back_left' faces pure (-1, 0) in (u, v) plane
  assert.ok(facingDot > 0.98, `Expected chair facing aligned with table (dot=${facingDot.toFixed(3)})`);

  const floorPt = isoFloorPoint(lamp.anchorU, lamp.anchorV);
  assert.ok(Math.abs(floorPt.x - 200) < 12, 'Pendant lamp should remain centered over room axis');
});

test('all 39 slots define 3 style options and placement is invariant across styles', () => {
  assert.equal(FURNITURE_CATALOG.length, 39, 'Expected 39 total furniture slots');
  for (const slot of FURNITURE_CATALOG) {
    assert.equal(slot.styles.length, 3, `Slot ${slot.id} must have exactly 3 styles`);
    const base = computeSlotPlacement(slot);
    for (let i = 0; i < slot.styles.length; i++) {
      const stylesCopy: FurnitureSlotDef['styles'] = [
        slot.styles[0],
        slot.styles[1],
        slot.styles[2],
      ];
      // Swapping the order of styles must produce identical placement geometry
      [stylesCopy[0], stylesCopy[i]] = [stylesCopy[i], stylesCopy[0]];
      const variant: FurnitureSlotDef = { ...slot, styles: stylesCopy };
      const vp = computeSlotPlacement(variant);
      assert.deepEqual(vp, base, `Slot ${slot.id} placement shifted for style ${i}`);
    }
  }
});

test('FURNITURE_ART_SPECS covers every FurnitureKind used in catalog with positive viewBox dims', () => {
  const usedKinds = new Set(FURNITURE_CATALOG.map((s) => s.kind));
  for (const kind of usedKinds) {
    const spec = FURNITURE_ART_SPECS[kind];
    assert.ok(spec, `Missing FURNITURE_ART_SPECS entry for ${kind}`);
    assert.ok(spec.viewBoxWidth > 0 && spec.viewBoxHeight > 0, `Invalid viewBox for ${kind}`);
    assert.ok(
      spec.contactYRatio >= 0 && spec.contactYRatio <= 1,
      `Invalid contactYRatio for ${kind}`
    );
  }
});

test('wall artwork above bed and skyline sofa stays centered and slats stay below ceiling', () => {
  const suiArt = getFurnitureById('h3_sui_art');
  const skyArt = getFurnitureById('h4_sky_art');
  assert.ok(suiArt && skyArt);
  assert.ok(suiArt.anchorU >= 0.35 && suiArt.anchorU <= 0.44, 'h3_sui_art should center over bed');
  assert.ok(skyArt.anchorU >= 0.35 && skyArt.anchorU <= 0.44, 'h4_sky_art should center over sofa');

  for (const u of [0.05, 0.25, 0.5, 0.75, 0.95]) {
    assert.ok(
      wallLeftPoint(u, 0.952).y >= wallLeftPoint(u, 1).y,
      `Left wall treatment at u=${u} exceeds ceiling line`
    );
  }
});
