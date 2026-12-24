/**
 * Deterministic visual-calibration preview scenes using real Kenney Isometric catalog IDs.
 * Every scene is validated strictly against `validateRoomLayout()`.
 *
 * Pure TS — no React, DOM, Vite, or browser imports.
 */

import { addFurnitureInstance } from './freePlacementEngine';
import type { PlacedFurnitureInstance, RoomLayoutState } from './freePlacementTypes';

function buildScene(
  roomId: string,
  gridCols: number,
  gridRows: number,
  items: readonly PlacedFurnitureInstance[]
): RoomLayoutState {
  let layout: RoomLayoutState = {
    roomId,
    gridCols,
    gridRows,
    items: [],
    updatedAt: 1000,
  };

  for (const item of items) {
    const res = addFurnitureInstance(layout, item);
    if (!res.ok) {
      throw new Error(
        `Demo scene "${roomId}" failed to place "${item.instanceId}" (${item.assetId}): ${JSON.stringify(res.errors)}`
      );
    }
    layout = res.layout;
  }
  return layout;
}

/**
 * Primary 6×6 showcase scene containing all required Phase 4.5 / 4.5.1 object types
 * arranged cleanly according to each asset's visually verified SE facing and footprint:
 * - Rug (`rugRectangle`, 2×3) beneath the lounge cluster
 * - Sofa (`loungeSofa`, 1.1×2.2, SE facing +X) facing coffee table across the rug
 * - Coffee table (`tableCoffee`, 1×1.6, SE) with `books` resting on top
 * - Bed (`bedSingle`, 2×1.2, SE headboard against back_left wall)
 * - Tall cabinet (`bookcaseClosed`, 0.6×1, SE against back_left wall)
 * - Desk (`desk`, 1×2, SE against back_left wall) with `laptop` + `lampRoundTable` along Z
 * - Chair (`chair`, 0.8×0.8, SW facing +Z toward the lounge)
 * - Plant (`pottedPlant`, 0.6×0.6, NE near front-right corner)
 * - Wall-mounted objects (`bathroomMirror`, `bathroomCabinet` on back_left; `lampWall` on back_right)
 * - Ceiling fan (`ceilingFan`, SE hub-anchored high at y=2.65 above the room center)
 */
export function createShowcaseDemoScene(): RoomLayoutState {
  return buildScene('preview_showcase_6x6', 6, 6, [
    // Rug underneath the lounge cluster (2×3 in SE -> [2.0,4.0] x [2.0,5.0])
    {
      instanceId: 'rug_main',
      assetId: 'rugRectangle',
      direction: 'SE',
      x: 3.1,
      z: 3.5,
      addedAt: 1000,
    },
    // Back-left wall (x = 0)
    {
      instanceId: 'mirror_wall',
      assetId: 'bathroomMirror',
      direction: 'SE',
      x: 0,
      z: 0.9,
      elevation: 1.1,
      addedAt: 1000,
    },
    {
      instanceId: 'cab_wall',
      assetId: 'bathroomCabinet',
      direction: 'SE',
      x: 0,
      z: 4.3,
      elevation: 1.25,
      addedAt: 1000,
    },
    // Back-right wall (z = 0)
    {
      instanceId: 'lamp_wall',
      assetId: 'lampWall',
      direction: 'SW',
      x: 3.6,
      z: 0,
      elevation: 1.45,
      addedAt: 1000,
    },
    // Bed along back-left wall (2×1.2 in SE -> [0.1,2.1] x [0.2,1.4])
    {
      instanceId: 'bed_1',
      assetId: 'bedSingle',
      direction: 'SE',
      x: 1.1,
      z: 0.8,
      addedAt: 1000,
    },
    // Tall bookcase along back-left wall (0.6×1 in SE -> [0.05,0.65] x [1.9,2.9])
    {
      instanceId: 'bookcase_1',
      assetId: 'bookcaseClosed',
      direction: 'SE',
      x: 0.35,
      z: 2.4,
      addedAt: 1000,
    },
    // Desk along back-left wall (1×2 in SE -> [0.1,1.1] x [3.3,5.3])
    {
      instanceId: 'desk_1',
      assetId: 'desk',
      direction: 'SE',
      x: 0.6,
      z: 4.3,
      addedAt: 1000,
    },
    // Two tabletop children spaced along the desk's REAL long Z axis
    {
      instanceId: 'laptop_1',
      assetId: 'laptop',
      direction: 'SE',
      x: 0.6,
      z: 3.9,
      elevation: 0.9,
      parentInstanceId: 'desk_1',
      addedAt: 1000,
    },
    {
      instanceId: 'desk_lamp_1',
      assetId: 'lampRoundTable',
      direction: 'SE',
      x: 0.6,
      z: 4.65,
      elevation: 0.9,
      parentInstanceId: 'desk_1',
      addedAt: 1000,
    },
    // Sofa resting on the rug (1.1×2.2 in SE, facing +X toward coffee table)
    {
      instanceId: 'sofa_1',
      assetId: 'loungeSofa',
      direction: 'SE',
      x: 2.55,
      z: 3.5,
      addedAt: 1000,
    },
    // Coffee table in front of sofa (1×1.6 in SE) with books centered on top
    {
      instanceId: 'coffee_table_1',
      assetId: 'tableCoffee',
      direction: 'SE',
      x: 3.8,
      z: 3.5,
      addedAt: 1000,
    },
    {
      instanceId: 'books_1',
      assetId: 'books',
      direction: 'NW',
      x: 3.8,
      z: 3.5,
      elevation: 0.6,
      parentInstanceId: 'coffee_table_1',
      addedAt: 1000,
    },
    // Chair facing +Z toward the lounge area
    {
      instanceId: 'chair_1',
      assetId: 'chair',
      direction: 'SW',
      x: 4.0,
      z: 1.5,
      addedAt: 1000,
    },
    // Tall plant near front-right corner for depth-sorting check
    {
      instanceId: 'plant_1',
      assetId: 'pottedPlant',
      direction: 'NE',
      x: 5.3,
      z: 5.0,
      addedAt: 1000,
    },
    // Ceiling fan positioned in open ceiling air clear of bed_1's sprite bounds
    {
      instanceId: 'fan_1',
      assetId: 'ceilingFan',
      direction: 'SE',
      x: 4.5,
      z: 1.8,
      elevation: 2.9,
      addedAt: 1000,
    },
  ]);
}

/** Secondary 5×4 compact scene verifying room shell & viewport scaling on non-square grids. */
export function createCompactDemoScene(): RoomLayoutState {
  return buildScene('preview_compact_5x4', 5, 4, [
    {
      instanceId: 'rug_c',
      assetId: 'rugRectangle',
      direction: 'SE',
      x: 2.5,
      z: 2.0,
      addedAt: 1000,
    },
    {
      instanceId: 'mirror_c',
      assetId: 'bathroomMirror',
      direction: 'SE',
      x: 0,
      z: 1.1,
      elevation: 1.1,
      addedAt: 1000,
    },
    {
      instanceId: 'sofa_c',
      assetId: 'loungeSofa',
      direction: 'SE',
      x: 1.9,
      z: 2.0,
      addedAt: 1000,
    },
    {
      instanceId: 'table_c',
      assetId: 'tableCoffee',
      direction: 'SE',
      x: 3.2,
      z: 2.0,
      addedAt: 1000,
    },
    {
      instanceId: 'books_c',
      assetId: 'books',
      direction: 'SE',
      x: 3.2,
      z: 2.0,
      elevation: 0.6,
      parentInstanceId: 'table_c',
      addedAt: 1000,
    },
    {
      instanceId: 'plant_c',
      assetId: 'pottedPlant',
      direction: 'NE',
      x: 4.4,
      z: 3.3,
      addedAt: 1000,
    },
    {
      instanceId: 'fan_c',
      assetId: 'ceilingFan',
      direction: 'SE',
      x: 2.5,
      z: 2.0,
      elevation: 2.65,
      addedAt: 1000,
    },
  ]);
}
