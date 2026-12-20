import test from 'node:test';
import assert from 'node:assert/strict';
import { FURNITURE_CATALOG, ROOMS, getFurnitureById } from './catalog';
import {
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

  const floorPt = isoFloorPoint(lamp.anchorU, lamp.anchorV);
  assert.ok(Math.abs(floorPt.x - 200) < 12, 'Pendant lamp should remain centered over room axis');
});
