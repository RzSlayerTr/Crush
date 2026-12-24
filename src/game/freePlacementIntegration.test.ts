import test from 'node:test';
import assert from 'node:assert/strict';
import { ROOMS } from './catalog';
import { validateRoomLayout } from './freePlacementEngine';
import {
  loadEditorRoom,
  persistEditorRoom,
} from './freePlacementEditor';
import {
  FREE_ROOM_MAPPINGS,
  createDefaultLayoutForMappedRoom,
  getFreeRoomMappingByLegacyId,
  getSupportedFreeRoomMappings,
  getUnmappedLegacyRoomIds,
  getUnsupportedFreeRoomInfos,
  getUnsupportedFreeRoomMappings,
  isKnownLegacyHouseRoom,
  resolveInitialFreeRoomId,
  shouldConfirmEditorExit,
  toEditorRoomPresets,
} from './freePlacementIntegration';
import {
  FREE_LAYOUTS_STORAGE_KEY,
  type KeyValueStorageAdapter,
} from './freePlacementStorage';
import { getT } from './i18n';

const LEGACY_PROGRESS_KEY = 'tile_and_style_progress_v1';

function createMemoryStorage(initial: Record<string, string> = {}): {
  adapter: KeyValueStorageAdapter;
  store: Map<string, string>;
} {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    store,
    adapter: {
      getItem: (key) => store.get(key) ?? null,
      setItem: (key, value) => {
        store.set(key, value);
      },
      removeItem: (key) => {
        store.delete(key);
      },
    },
  };
}

test('all 12 legacy rooms are explicitly mapped with no duplicates or unknown IDs', () => {
  assert.equal(getUnmappedLegacyRoomIds().length, 0);
  assert.equal(FREE_ROOM_MAPPINGS.length, ROOMS.length);

  const legacyIds = new Set<string>();
  const freeIds = new Set<string>();

  for (const entry of FREE_ROOM_MAPPINGS) {
    assert.equal(isKnownLegacyHouseRoom(entry.legacyRoomId), true);
    assert.equal(legacyIds.has(entry.legacyRoomId), false);
    legacyIds.add(entry.legacyRoomId);

    assert.ok(entry.label.en.length > 0 && entry.label.tr.length > 0);
    assert.ok(entry.shortLabel.en.length > 0 && entry.shortLabel.tr.length > 0);

    if (entry.status === 'supported') {
      assert.ok(entry.freeRoomId && entry.freeRoomId.startsWith('free_'));
      assert.equal(entry.freeRoomId, entry.freeRoomId);
      assert.notEqual(entry.freeRoomId, entry.legacyRoomId);
      assert.equal(freeIds.has(entry.freeRoomId), false);
      freeIds.add(entry.freeRoomId);
      assert.ok((entry.gridCols ?? 0) >= 4 && (entry.gridRows ?? 0) >= 4);
    } else {
      assert.equal(entry.freeRoomId, undefined);
      assert.ok(
        entry.unsupportedReason &&
          entry.unsupportedReason.en.length > 0 &&
          entry.unsupportedReason.tr.length > 0
      );
    }
  }
});

test('incompatible architectural shells are explicitly unsupported, never silently aliased', () => {
  const incompatible = ['h1_kitchen', 'h2_entry', 'h3_sunroom', 'h4_terrace', 'h4_skyline'];
  for (const roomId of incompatible) {
    const mapping = getFreeRoomMappingByLegacyId(roomId);
    assert.ok(mapping, `Missing mapping for ${roomId}`);
    assert.equal(mapping.status, 'unsupported');
    assert.equal(mapping.freeRoomId, undefined);
    assert.ok(mapping.unsupportedReason?.en);
  }

  assert.equal(getSupportedFreeRoomMappings().length, 3);
  assert.equal(getUnsupportedFreeRoomMappings().length, 9);
  assert.equal(toEditorRoomPresets('en').length, 3);
  assert.equal(getUnsupportedFreeRoomInfos('tr').length, 9);
});

test('resolveInitialFreeRoomId picks direct, same-house, or safe fallback deterministically', () => {
  assert.equal(resolveInitialFreeRoomId('h1_living'), 'free_h1_living');
  assert.equal(resolveInitialFreeRoomId('h2_lounge'), 'free_h2_lounge');
  assert.equal(resolveInitialFreeRoomId('h2_studio'), 'free_h2_studio');
  // Unsupported room inside House 2 resolves to House 2's supported lounge.
  assert.equal(resolveInitialFreeRoomId('h2_entry'), 'free_h2_lounge');
  // Unsupported room in a house with no supported rooms falls back to free_h1_living.
  assert.equal(resolveInitialFreeRoomId('h4_terrace'), 'free_h1_living');
  // Unknown room ID safely falls back to first supported room.
  assert.equal(resolveInitialFreeRoomId('nonexistent_room'), 'free_h1_living');

  // When unlock filtering is applied with empty placedStyles, only House 0 is unlocked.
  assert.deepEqual(
    getSupportedFreeRoomMappings({}).map((m) => m.freeRoomId),
    ['free_h1_living']
  );
  assert.equal(resolveInitialFreeRoomId('h2_lounge', {}), 'free_h1_living');
});

test('every supported mapped room builds a valid default layout with its isolated roomId', () => {
  for (const entry of getSupportedFreeRoomMappings()) {
    const layout = createDefaultLayoutForMappedRoom(entry.freeRoomId!, 2000);
    assert.ok(layout, `Expected default layout for ${entry.freeRoomId}`);
    assert.equal(layout.roomId, entry.freeRoomId);
    assert.equal(layout.gridCols, entry.gridCols);
    assert.equal(layout.gridRows, entry.gridRows);
    assert.equal(layout.updatedAt, 2000);
    const validation = validateRoomLayout(layout);
    assert.equal(
      validation.valid,
      true,
      `Invalid layout for ${entry.freeRoomId}: ${JSON.stringify(validation.errors)}`
    );
  }
  assert.equal(createDefaultLayoutForMappedRoom('h4_terrace'), null);
});

test('switching and reopening supported rooms persists under isolated key and preserves legacy save', () => {
  const legacyPayload = JSON.stringify({
    version: 8,
    currentRoomId: 'h1_living',
    blueprintTokens: 42,
    placedStyles: { h1_liv_sofa: 1 },
  });
  const { adapter, store } = createMemoryStorage({
    [LEGACY_PROGRESS_KEY]: legacyPayload,
  });

  // Open Living Room (default), remove one item? Just save a valid modified layout (empty or subset).
  const living = loadEditorRoom(
    'free_h1_living',
    () => createDefaultLayoutForMappedRoom('free_h1_living', 100)!,
    { storage: adapter }
  );
  assert.equal(living.source, 'default');
  assert.equal(living.canPersist, true);

  const modifiedLiving = {
    ...living.layout,
    items: living.layout.items.filter((it) => it.instanceId !== 'plant_1'),
    updatedAt: 5000,
  };
  const saveLiving = persistEditorRoom(modifiedLiving, living.canPersist, { storage: adapter });
  assert.equal(saveLiving.ok, true);
  assert.equal(saveLiving.saveStatus, 'saved');

  // Switch to Lounge and persist a distinct modification.
  const lounge = loadEditorRoom(
    'free_h2_lounge',
    () => createDefaultLayoutForMappedRoom('free_h2_lounge', 200)!,
    { storage: adapter }
  );
  assert.equal(lounge.source, 'default');
  const modifiedLounge = {
    ...lounge.layout,
    items: lounge.layout.items.filter((it) => it.instanceId !== 'plant_c'),
    updatedAt: 6000,
  };
  const saveLounge = persistEditorRoom(modifiedLounge, lounge.canPersist, { storage: adapter });
  assert.equal(saveLounge.ok, true);

  // Reopen Living Room and verify its saved state survived room switching.
  const reopenedLiving = loadEditorRoom(
    'free_h1_living',
    () => createDefaultLayoutForMappedRoom('free_h1_living', 9000)!,
    { storage: adapter }
  );
  assert.equal(reopenedLiving.source, 'saved');
  assert.equal(reopenedLiving.layout.items.length, modifiedLiving.items.length);
  assert.equal(
    reopenedLiving.layout.items.some((it) => it.instanceId === 'plant_1'),
    false
  );

  // Reopen Lounge and verify independence.
  const reopenedLounge = loadEditorRoom(
    'free_h2_lounge',
    () => createDefaultLayoutForMappedRoom('free_h2_lounge', 9000)!,
    { storage: adapter }
  );
  assert.equal(reopenedLounge.source, 'saved');
  assert.equal(reopenedLounge.layout.items.length, modifiedLounge.items.length);

  // Verify strict persistence isolation.
  assert.ok(store.has(FREE_LAYOUTS_STORAGE_KEY));
  assert.equal(store.get(LEGACY_PROGRESS_KEY), legacyPayload);
});

test('exit guard protects unsaved edits and active drag/placement without blocking clean exits', () => {
  assert.equal(
    shouldConfirmEditorExit({ hasUnsavedChanges: false, isPlacingOrDragging: false }),
    false
  );
  assert.equal(
    shouldConfirmEditorExit({ hasUnsavedChanges: true, isPlacingOrDragging: false }),
    true
  );
  assert.equal(
    shouldConfirmEditorExit({ hasUnsavedChanges: false, isPlacingOrDragging: true }),
    true
  );

  // Simulate read-only/corrupt storage refusal leaving edits unsaved.
  const { adapter } = createMemoryStorage({
    [FREE_LAYOUTS_STORAGE_KEY]: '{not-valid-json',
  });
  const loaded = loadEditorRoom(
    'free_h1_living',
    () => createDefaultLayoutForMappedRoom('free_h1_living', 100)!,
    { storage: adapter }
  );
  assert.equal(loaded.canPersist, false);
  const failedPersist = persistEditorRoom(loaded.layout, loaded.canPersist, { storage: adapter });
  assert.equal(failedPersist.ok, false);
  assert.equal(failedPersist.saveStatus, 'error');
  assert.equal(
    shouldConfirmEditorExit({
      hasUnsavedChanges: !failedPersist.ok,
      isPlacingOrDragging: false,
      saveStatus: failedPersist.saveStatus,
    }),
    true
  );
});

test('EN and TR translations define Free Home Design labels', () => {
  for (const lang of ['en', 'tr'] as const) {
    const t = getT(lang);
    assert.ok(t.freeDesignBtn.length > 0);
    assert.ok(t.freeDesignTitle.length > 0);
    assert.ok(t.freeDesignBack.length > 0);
    assert.ok(t.freeDesignUnsavedTitle.length > 0);
    assert.ok(t.freeDesignUnsavedKeep.length > 0);
    assert.ok(t.freeDesignUnsavedDiscard.length > 0);
  }
});
