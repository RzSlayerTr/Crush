/**
 * Explicit adapter between Tile & Style's legacy 12-room estate catalog (`src/game/catalog.ts`)
 * and the isolated Free-Placement Home Design editor (`freePlacementEditor.ts`).
 *
 * Pure TS — intentionally free of React, DOM, browser APIs, localStorage, and Vite.
 *
 * Core invariants:
 * - Every legacy room in `ROOMS` is explicitly classified as `supported` or `unsupported`.
 * - Incompatible shells (e.g., outdoor terrace, glazed sunroom, entryway doorway) and
 *   uncalibrated rooms are NEVER silently mapped to a generic room.
 * - Supported rooms use dedicated `free_*` room IDs persisted under
 *   `tile_and_style_free_layouts_v1`, keeping `tile_and_style_progress_v1` untouched.
 */

import { HOUSES, ROOMS, getHouseById, getHouseSlotIds, isHouseUnlocked } from './catalog';
import { addFurnitureInstance } from './freePlacementEngine';
import {
  createEmptyEditorRoom,
  type EditorRoomPreset,
  type SaveStatus,
} from './freePlacementEditor';
import type { PlacedFurnitureInstance, RoomLayoutState } from './freePlacementTypes';
import type { Language } from './types';

export type FreeRoomSupportStatus = 'supported' | 'unsupported';

export type FreeRoomDefaultKind = 'showcase_6x6' | 'compact_5x4' | 'empty_studio_6x6';

export type FreeRoomAccessDenialReason = 'ROOM_UNKNOWN' | 'ROOM_UNSUPPORTED' | 'HOUSE_LOCKED';

export interface FreeRoomMappingEntry {
  legacyRoomId: string;
  houseId: string;
  houseIndex: number;
  status: FreeRoomSupportStatus;
  /** Dedicated isolated ID persisted inside `tile_and_style_free_layouts_v1` (supported only). */
  freeRoomId?: string;
  /** Logical room grid dimensions (supported only). */
  gridCols?: number;
  gridRows?: number;
  /** Which calibrated seed layout to use when no saved free layout exists yet. */
  defaultKind?: FreeRoomDefaultKind;
  /** Localized room display label for the editor selector. */
  label: { en: string; tr: string };
  shortLabel: { en: string; tr: string };
  /** Explicit human-readable explanation when `status === 'unsupported'`. */
  unsupportedReason?: { en: string; tr: string };
}

/**
 * Exhaustive, explicit mapping for all 12 legacy rooms across the 4 houses.
 *
 * Only rectangular indoor rooms whose architectural shell and Kenney starter layout
 * have been calibrated are marked `supported`.
 */
export const FREE_ROOM_MAPPINGS: readonly FreeRoomMappingEntry[] = [
  // House 1: Nordic Cottage
  {
    legacyRoomId: 'h1_living',
    houseId: 'starter_home',
    houseIndex: 0,
    status: 'supported',
    freeRoomId: 'free_h1_living',
    gridCols: 6,
    gridRows: 6,
    defaultKind: 'showcase_6x6',
    label: { en: 'Nordic Cottage · Living Room (6×6)', tr: 'Nordik Kulübe · Oturma Odası (6×6)' },
    shortLabel: { en: 'Living (6×6)', tr: 'Salon (6×6)' },
  },
  {
    legacyRoomId: 'h1_kitchen',
    houseId: 'starter_home',
    houseIndex: 0,
    status: 'unsupported',
    label: { en: 'Nordic Cottage · Kitchenette', tr: 'Nordik Kulübe · Mutfak Köşesi' },
    shortLabel: { en: 'Kitchen', tr: 'Mutfak' },
    unsupportedReason: {
      en: 'Kitchen counter and appliance shell is not yet calibrated for free placement.',
      tr: 'Mutfak tezgahı ve cihaz kabuğu serbest yerleşim için henüz kalibre edilmedi.',
    },
  },
  {
    legacyRoomId: 'h1_bedroom',
    houseId: 'starter_home',
    houseIndex: 0,
    status: 'unsupported',
    label: { en: 'Nordic Cottage · Bedroom', tr: 'Nordik Kulübe · Yatak Odası' },
    shortLabel: { en: 'Bedroom', tr: 'Yatak' },
    unsupportedReason: {
      en: 'Dedicated bedroom free-placement preset is pending calibration.',
      tr: 'Özel yatak odası serbest yerleşim şablonu henüz kalibre edilmedi.',
    },
  },

  // House 2: City Loft
  {
    legacyRoomId: 'h2_entry',
    houseId: 'compact_loft',
    houseIndex: 1,
    status: 'unsupported',
    label: { en: 'City Loft · Entryway', tr: 'Şehir Loftu · Giriş Holü' },
    shortLabel: { en: 'Entry', tr: 'Giriş' },
    unsupportedReason: {
      en: 'Entryway doorway clearance geometry is not yet supported.',
      tr: 'Giriş holü kapı boşluğu geometrisi henüz desteklenmiyor.',
    },
  },
  {
    legacyRoomId: 'h2_lounge',
    houseId: 'compact_loft',
    houseIndex: 1,
    status: 'supported',
    freeRoomId: 'free_h2_lounge',
    gridCols: 5,
    gridRows: 4,
    defaultKind: 'compact_5x4',
    label: { en: 'City Loft · Lounge (5×4)', tr: 'Şehir Loftu · Loft Salon (5×4)' },
    shortLabel: { en: 'Lounge (5×4)', tr: 'Lounge (5×4)' },
  },
  {
    legacyRoomId: 'h2_studio',
    houseId: 'compact_loft',
    houseIndex: 1,
    status: 'supported',
    freeRoomId: 'free_h2_studio',
    gridCols: 6,
    gridRows: 6,
    defaultKind: 'empty_studio_6x6',
    label: { en: 'City Loft · Studio Nook (6×6)', tr: 'Şehir Loftu · Çalışma Stüdyosu (6×6)' },
    shortLabel: { en: 'Studio (6×6)', tr: 'Stüdyo (6×6)' },
  },

  // House 3: Coast Villa
  {
    legacyRoomId: 'h3_salon',
    houseId: 'grand_villa',
    houseIndex: 2,
    status: 'unsupported',
    label: { en: 'Coast Villa · Grand Salon', tr: 'Akdeniz Villası · Büyük Salon' },
    shortLabel: { en: 'Salon', tr: 'Salon' },
    unsupportedReason: {
      en: 'Oversized salon floorplan is not yet calibrated for free placement.',
      tr: 'Büyük salon planı serbest yerleşim için henüz kalibre edilmedi.',
    },
  },
  {
    legacyRoomId: 'h3_sunroom',
    houseId: 'grand_villa',
    houseIndex: 2,
    status: 'unsupported',
    label: { en: 'Coast Villa · Sunroom', tr: 'Akdeniz Villası · Kış Bahçesi' },
    shortLabel: { en: 'Sunroom', tr: 'Bahçe' },
    unsupportedReason: {
      en: 'Glazed sunroom wall shell is not yet supported.',
      tr: 'Cam duvarlı kış bahçesi kabuğu henüz desteklenmiyor.',
    },
  },
  {
    legacyRoomId: 'h3_suite',
    houseId: 'grand_villa',
    houseIndex: 2,
    status: 'unsupported',
    label: { en: 'Coast Villa · Master Suite', tr: 'Akdeniz Villası · Ebeveyn Süiti' },
    shortLabel: { en: 'Suite', tr: 'Süit' },
    unsupportedReason: {
      en: 'Master suite layout preset is pending calibration.',
      tr: 'Ebeveyn süiti yerleşim şablonu henüz kalibre edilmedi.',
    },
  },

  // House 4: Sun Penthouse
  {
    legacyRoomId: 'h4_terrace',
    houseId: 'sun_penthouse',
    houseIndex: 3,
    status: 'unsupported',
    label: { en: 'Sun Penthouse · Sky Terrace', tr: 'Çatı Katı · Teras Bahçe' },
    shortLabel: { en: 'Terrace', tr: 'Teras' },
    unsupportedReason: {
      en: 'Outdoor terrace railing shell is not yet supported.',
      tr: 'Açık teras korkuluk kabuğu henüz desteklenmiyor.',
    },
  },
  {
    legacyRoomId: 'h4_library',
    houseId: 'sun_penthouse',
    houseIndex: 3,
    status: 'unsupported',
    label: { en: 'Sun Penthouse · Library Nook', tr: 'Çatı Katı · Okuma Kütüphanesi' },
    shortLabel: { en: 'Library', tr: 'Kitaplık' },
    unsupportedReason: {
      en: 'Library alcove wall geometry is pending calibration.',
      tr: 'Kütüphane duvar geometrisi henüz kalibre edilmedi.',
    },
  },
  {
    legacyRoomId: 'h4_skyline',
    houseId: 'sun_penthouse',
    houseIndex: 3,
    status: 'unsupported',
    label: { en: 'Sun Penthouse · Skyline Salon', tr: 'Çatı Katı · Panorama Salon' },
    shortLabel: { en: 'Skyline', tr: 'Panorama' },
    unsupportedReason: {
      en: 'Panoramic glazing salon shell is not yet supported.',
      tr: 'Panoramik cam salon kabuğu henüz desteklenmiyor.',
    },
  },
] as const;

export interface UnsupportedFreeRoomInfo {
  legacyRoomId: string;
  label: string;
  reason: string;
}

export interface LockedFreeRoomInfo {
  legacyRoomId: string;
  freeRoomId: string;
  houseId: string;
  houseIndex: number;
  label: string;
  shortLabel: string;
  reason: string;
  requiredHouseName: string;
  completedSlots: number;
  totalSlots: number;
}

export interface FreeRoomAccessCheck {
  allowed: boolean;
  reason?: FreeRoomAccessDenialReason;
  mapping?: FreeRoomMappingEntry;
  message?: string;
}

export interface EditorExitGuardState {
  hasUnsavedChanges: boolean;
  isPlacingOrDragging: boolean;
  saveStatus?: SaveStatus;
}

export function getFreeRoomMappingByLegacyId(
  legacyRoomId: string
): FreeRoomMappingEntry | undefined {
  return FREE_ROOM_MAPPINGS.find((entry) => entry.legacyRoomId === legacyRoomId);
}

export function getFreeRoomMappingByFreeId(
  freeRoomId: string
): FreeRoomMappingEntry | undefined {
  return FREE_ROOM_MAPPINGS.find(
    (entry) => entry.status === 'supported' && entry.freeRoomId === freeRoomId
  );
}

/**
 * Returns supported mapped rooms.
 * House unlock filtering is applied when `placedStyles` is supplied.
 * House 0 (`starter_home`) is always unlocked, so at least one room (`free_h1_living`) is always available.
 */
export function getSupportedFreeRoomMappings(
  placedStyles?: Record<string, number>
): FreeRoomMappingEntry[] {
  return FREE_ROOM_MAPPINGS.filter((entry) => {
    if (entry.status !== 'supported' || !entry.freeRoomId) return false;
    if (!placedStyles) return true;
    const house = getHouseById(entry.houseId);
    if (!house) return false;
    return isHouseUnlocked(house.index, placedStyles);
  });
}

export function getUnsupportedFreeRoomMappings(
  placedStyles?: Record<string, number>
): FreeRoomMappingEntry[] {
  return FREE_ROOM_MAPPINGS.filter((entry) => {
    if (entry.status !== 'unsupported') return false;
    if (!placedStyles) return true;
    const house = getHouseById(entry.houseId);
    if (!house) return false;
    return isHouseUnlocked(house.index, placedStyles);
  });
}

/**
 * Finds the first incomplete preceding house blocking `houseIndex` under the
 * existing `isHouseUnlocked()` rule (every slot in preceding houses must have a placed style).
 */
function getBlockingPrecedingHouseProgress(
  houseIndex: number,
  placedStyles: Record<string, number>
): { houseName: { en: string; tr: string }; completedSlots: number; totalSlots: number } | null {
  for (let i = 0; i < houseIndex; i++) {
    const house = HOUSES[i];
    if (!house) continue;
    const slotIds = getHouseSlotIds(house.id);
    const completedSlots = slotIds.filter((id) => placedStyles[id] !== undefined).length;
    if (completedSlots < slotIds.length) {
      return {
        houseName: house.name,
        completedSlots,
        totalSlots: slotIds.length,
      };
    }
  }
  return null;
}

/**
 * Returns supported Free Design rooms that are currently locked by house progression,
 * along with localized explanations referencing the required preceding house.
 */
export function getLockedSupportedFreeRoomInfos(
  lang: Language,
  placedStyles: Record<string, number>
): LockedFreeRoomInfo[] {
  const locked: LockedFreeRoomInfo[] = [];

  for (const entry of FREE_ROOM_MAPPINGS) {
    if (entry.status !== 'supported' || !entry.freeRoomId) continue;
    const house = getHouseById(entry.houseId);
    if (!house || isHouseUnlocked(house.index, placedStyles)) continue;

    const blocker = getBlockingPrecedingHouseProgress(house.index, placedStyles);
    const requiredHouseName = blocker?.houseName[lang] ?? HOUSES[Math.max(0, house.index - 1)].name[lang];
    const completedSlots = blocker?.completedSlots ?? 0;
    const totalSlots = blocker?.totalSlots ?? 0;

    const reason =
      lang === 'tr'
        ? `Açmak için ${requiredHouseName} evini tamamla (${completedSlots}/${totalSlots})`
        : `Complete ${requiredHouseName} to unlock (${completedSlots}/${totalSlots})`;

    locked.push({
      legacyRoomId: entry.legacyRoomId,
      freeRoomId: entry.freeRoomId,
      houseId: entry.houseId,
      houseIndex: entry.houseIndex,
      label: entry.label[lang],
      shortLabel: entry.shortLabel[lang],
      reason,
      requiredHouseName,
      completedSlots,
      totalSlots,
    });
  }

  return locked;
}

/**
 * Checks whether a room (by `freeRoomId` or `legacyRoomId`) may be opened in Free Home Design.
 * Enforces both support classification and existing `isHouseUnlocked()` progression rules.
 */
export function checkFreeRoomAccess(
  roomId: string,
  placedStyles?: Record<string, number>,
  lang: Language = 'en'
): FreeRoomAccessCheck {
  const mapping = getFreeRoomMappingByFreeId(roomId) ?? getFreeRoomMappingByLegacyId(roomId);
  if (!mapping) {
    return {
      allowed: false,
      reason: 'ROOM_UNKNOWN',
      message: lang === 'tr' ? 'Bu oda bulunamadı.' : 'This room does not exist.',
    };
  }

  if (mapping.status !== 'supported' || !mapping.freeRoomId) {
    return {
      allowed: false,
      reason: 'ROOM_UNSUPPORTED',
      mapping,
      message:
        mapping.unsupportedReason?.[lang] ??
        (lang === 'tr'
          ? 'Bu oda henüz Serbest Tasarım için desteklenmiyor.'
          : 'This room is not yet supported in Free Design.'),
    };
  }

  if (placedStyles) {
    const house = getHouseById(mapping.houseId);
    if (!house || !isHouseUnlocked(house.index, placedStyles)) {
      const blocker = house ? getBlockingPrecedingHouseProgress(house.index, placedStyles) : null;
      const requiredHouseName =
        blocker?.houseName[lang] ?? HOUSES[Math.max(0, (house?.index ?? 1) - 1)].name[lang];
      const completedSlots = blocker?.completedSlots ?? 0;
      const totalSlots = blocker?.totalSlots ?? 0;
      return {
        allowed: false,
        reason: 'HOUSE_LOCKED',
        mapping,
        message:
          lang === 'tr'
            ? `Açmak için ${requiredHouseName} evini tamamla (${completedSlots}/${totalSlots})`
            : `Complete ${requiredHouseName} to unlock (${completedSlots}/${totalSlots})`,
      };
    }
  }

  return { allowed: true, mapping };
}

/** Convenience boolean wrapper around `checkFreeRoomAccess` for supported `free_*` IDs. */
export function isFreeRoomAccessible(
  freeRoomId: string,
  placedStyles?: Record<string, number>
): boolean {
  const mapping = getFreeRoomMappingByFreeId(freeRoomId);
  if (!mapping) return false;
  return checkFreeRoomAccess(freeRoomId, placedStyles).allowed;
}

/**
 * Returns supported Free Design rooms that transitioned from locked to unlocked
 * between two `placedStyles` snapshots according to `isHouseUnlocked()`.
 */
export function getNewlyUnlockedFreeRoomMappings(
  previousPlacedStyles: Record<string, number>,
  nextPlacedStyles: Record<string, number>
): FreeRoomMappingEntry[] {
  const prevUnlocked = new Set(
    getSupportedFreeRoomMappings(previousPlacedStyles).map((entry) => entry.freeRoomId!)
  );
  return getSupportedFreeRoomMappings(nextPlacedStyles).filter(
    (entry) => entry.freeRoomId && !prevUnlocked.has(entry.freeRoomId)
  );
}

/** Converts supported mapped rooms into `EditorRoomPreset` items consumed by `FreeRoomEditor`. */
export function toEditorRoomPresets(
  lang: Language,
  placedStyles?: Record<string, number>
): EditorRoomPreset[] {
  return getSupportedFreeRoomMappings(placedStyles).map((entry) => ({
    roomId: entry.freeRoomId!,
    label: entry.label[lang],
    shortLabel: entry.shortLabel[lang],
    gridCols: entry.gridCols ?? 6,
    gridRows: entry.gridRows ?? 6,
  }));
}

export function getUnsupportedFreeRoomInfos(
  lang: Language,
  placedStyles?: Record<string, number>
): UnsupportedFreeRoomInfo[] {
  return getUnsupportedFreeRoomMappings(placedStyles).map((entry) => ({
    legacyRoomId: entry.legacyRoomId,
    label: entry.label[lang],
    reason:
      entry.unsupportedReason?.[lang] ??
      (lang === 'tr' ? 'Bu oda henüz desteklenmiyor.' : 'This room is not yet supported.'),
  }));
}

/**
 * Resolves which supported `freeRoomId` should open when entering Free Home Design
 * from a given legacy room. Falls back deterministically to the first unlocked supported
 * room (`free_h1_living`) rather than returning an invalid or incompatible mapping.
 */
export function resolveInitialFreeRoomId(
  preferredLegacyRoomId: string,
  placedStyles?: Record<string, number>
): string {
  const supported = getSupportedFreeRoomMappings(placedStyles);
  const direct = supported.find((entry) => entry.legacyRoomId === preferredLegacyRoomId);
  if (direct?.freeRoomId) return direct.freeRoomId;

  // Prefer a supported room in the same house before falling back to the first supported room.
  const preferredMapping = getFreeRoomMappingByLegacyId(preferredLegacyRoomId);
  if (preferredMapping) {
    const sameHouse = supported.find((entry) => entry.houseId === preferredMapping.houseId);
    if (sameHouse?.freeRoomId) return sameHouse.freeRoomId;
  }

  return supported[0]?.freeRoomId ?? 'free_h1_living';
}

function buildStarterRoom(
  roomId: string,
  gridCols: number,
  gridRows: number,
  now: number,
  items: readonly PlacedFurnitureInstance[]
): RoomLayoutState {
  let layout: RoomLayoutState = {
    roomId,
    gridCols,
    gridRows,
    items: [],
    updatedAt: now,
  };
  for (const item of items) {
    const res = addFurnitureInstance(layout, item);
    if (!res.ok) {
      throw new Error(
        `Starter layout "${roomId}" failed to place "${item.instanceId}" (${item.assetId}): ${JSON.stringify(res.errors)}`
      );
    }
    layout = res.layout;
  }
  return { ...layout, updatedAt: now };
}

/**
 * Starter-safe 6×6 living room layout for new main-app profiles.
 * Uses exclusively items from the 12-item starter kit (`getStarterKitAssetIds()`).
 * Standalone preview demo scenes in `freePlacementDemoScene.ts` remain untouched.
 */
export function createStarterLivingLayout(
  roomId = 'free_h1_living',
  gridCols = 6,
  gridRows = 6,
  now = Date.now()
): RoomLayoutState {
  return buildStarterRoom(roomId, gridCols, gridRows, now, [
    {
      instanceId: 'rug_main',
      assetId: 'rugRectangle',
      direction: 'SE',
      x: 3.1,
      z: 3.5,
      addedAt: now,
    },
    {
      instanceId: 'bench_1',
      assetId: 'bench',
      direction: 'SW',
      x: 1.4,
      z: 0.5,
      addedAt: now,
    },
    {
      instanceId: 'bookcase_low_1',
      assetId: 'bookcaseOpenLow',
      direction: 'SE',
      x: 0.35,
      z: 2.0,
      addedAt: now,
    },
    {
      instanceId: 'desk_1',
      assetId: 'desk',
      direction: 'SE',
      x: 0.6,
      z: 4.3,
      addedAt: now,
    },
    {
      instanceId: 'desk_lamp_1',
      assetId: 'lampRoundTable',
      direction: 'SE',
      x: 0.6,
      z: 4.65,
      elevation: 0.9,
      parentInstanceId: 'desk_1',
      addedAt: now,
    },
    {
      instanceId: 'side_table_1',
      assetId: 'sideTable',
      direction: 'SW',
      x: 3.6,
      z: 0.4,
      addedAt: now,
    },
    {
      instanceId: 'sofa_1',
      assetId: 'loungeSofa',
      direction: 'SE',
      x: 2.55,
      z: 3.5,
      addedAt: now,
    },
    {
      instanceId: 'coffee_table_1',
      assetId: 'tableCoffee',
      direction: 'SE',
      x: 3.8,
      z: 3.5,
      addedAt: now,
    },
    {
      instanceId: 'books_1',
      assetId: 'books',
      direction: 'NW',
      x: 3.8,
      z: 3.5,
      elevation: 0.6,
      parentInstanceId: 'coffee_table_1',
      addedAt: now,
    },
    {
      instanceId: 'chair_1',
      assetId: 'chair',
      direction: 'SW',
      x: 4.0,
      z: 1.5,
      addedAt: now,
    },
    {
      instanceId: 'plant_1',
      assetId: 'pottedPlant',
      direction: 'NE',
      x: 5.3,
      z: 5.0,
      addedAt: now,
    },
  ]);
}

/**
 * Starter-safe 5×4 compact lounge layout for new main-app profiles.
 * Uses exclusively items from the 12-item starter kit (`getStarterKitAssetIds()`).
 */
export function createStarterCompactLayout(
  roomId = 'free_h2_lounge',
  gridCols = 5,
  gridRows = 4,
  now = Date.now()
): RoomLayoutState {
  return buildStarterRoom(roomId, gridCols, gridRows, now, [
    {
      instanceId: 'rug_c',
      assetId: 'rugRectangle',
      direction: 'SE',
      x: 2.5,
      z: 2.0,
      addedAt: now,
    },
    {
      instanceId: 'sofa_c',
      assetId: 'loungeSofa',
      direction: 'SE',
      x: 1.9,
      z: 2.0,
      addedAt: now,
    },
    {
      instanceId: 'table_c',
      assetId: 'tableCoffee',
      direction: 'SE',
      x: 3.2,
      z: 2.0,
      addedAt: now,
    },
    {
      instanceId: 'books_c',
      assetId: 'books',
      direction: 'SE',
      x: 3.2,
      z: 2.0,
      elevation: 0.6,
      parentInstanceId: 'table_c',
      addedAt: now,
    },
    {
      instanceId: 'plant_c',
      assetId: 'pottedPlant',
      direction: 'NE',
      x: 4.4,
      z: 3.3,
      addedAt: now,
    },
  ]);
}

/**
 * Builds the starter-safe default layout for a mapped main-app `freeRoomId`.
 * Never places locked furniture for new profiles, and never overwrites saved layouts.
 * Returns `null` if the ID is not a recognized supported mapping.
 */
export function createDefaultLayoutForMappedRoom(
  freeRoomId: string,
  now = Date.now()
): RoomLayoutState | null {
  const mapping = getFreeRoomMappingByFreeId(freeRoomId);
  if (!mapping || !mapping.freeRoomId) return null;

  const gridCols = mapping.gridCols ?? 6;
  const gridRows = mapping.gridRows ?? 6;

  if (mapping.defaultKind === 'showcase_6x6') {
    return createStarterLivingLayout(mapping.freeRoomId, gridCols, gridRows, now);
  }

  if (mapping.defaultKind === 'compact_5x4') {
    return createStarterCompactLayout(mapping.freeRoomId, gridCols, gridRows, now);
  }

  return createEmptyEditorRoom(mapping.freeRoomId, gridCols, gridRows, now);
}

/**
 * Explicit check ensuring every single legacy room in `ROOMS` has a corresponding mapping entry.
 * Used by unit tests to catch any future room additions that forget explicit classification.
 */
export function getUnmappedLegacyRoomIds(): string[] {
  const mappedIds = new Set(FREE_ROOM_MAPPINGS.map((entry) => entry.legacyRoomId));
  return ROOMS.filter((room) => !mappedIds.has(room.id)).map((room) => room.id);
}

/**
 * Returns whether exiting Free Home Design or switching rooms should ask for confirmation
 * so the player never accidentally discards unpersisted placement edits or an active drag.
 */
export function shouldConfirmEditorExit(state: EditorExitGuardState): boolean {
  return Boolean(state.hasUnsavedChanges || state.isPlacingOrDragging);
}

/** Sanity check returning whether `legacyRoomId` belongs to a valid house in `HOUSES`. */
export function isKnownLegacyHouseRoom(legacyRoomId: string): boolean {
  return HOUSES.some((house) => house.roomIds.includes(legacyRoomId));
}
