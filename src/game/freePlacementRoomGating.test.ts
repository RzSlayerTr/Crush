import test from 'node:test';
import assert from 'node:assert/strict';
import { getHouseSlotIds, isHouseUnlocked } from './catalog';
import {
  loadEditorRoom,
  persistEditorRoom,
} from './freePlacementEditor';
import {
  FREE_ROOM_MAPPINGS,
  checkFreeRoomAccess,
  createStarterCompactLayout,
  getLockedSupportedFreeRoomInfos,
  getNewlyUnlockedFreeRoomMappings,
  getSupportedFreeRoomMappings,
  getUnsupportedFreeRoomInfos,
  getUnsupportedFreeRoomMappings,
  isFreeRoomAccessible,
  resolveInitialFreeRoomId,
  toEditorRoomPresets,
} from './freePlacementIntegration';
import {
  buildFreeDesignUnlockNotification,
  detectProgressionUnlockTransition,
} from './freePlacementNotifications';
import {
  FREE_LAYOUTS_STORAGE_KEY,
  type KeyValueStorageAdapter,
} from './freePlacementStorage';
import { getNewlyUnlockedKenneyAssets } from './freePlacementUnlocks';
import {
  claimMilestoneReward,
  createDefaultProgress,
  recordModeLevelWin,
} from './storage';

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

function buildHouse1PlacedStyles(omitSlotId?: string): Record<string, number> {
  const placed: Record<string, number> = {};
  for (const slotId of getHouseSlotIds('starter_home')) {
    if (slotId === omitSlotId) continue;
    placed[slotId] = 0;
  }
  return placed;
}

test('1. fresh profile can access free_h1_living', () => {
  const fresh = createDefaultProgress();
  assert.equal(isFreeRoomAccessible('free_h1_living', fresh.placedStyles), true);
  assert.equal(checkFreeRoomAccess('free_h1_living', fresh.placedStyles, 'en').allowed, true);
  assert.equal(checkFreeRoomAccess('h1_living', fresh.placedStyles, 'tr').allowed, true);
  assert.deepEqual(
    getSupportedFreeRoomMappings(fresh.placedStyles).map((m) => m.freeRoomId),
    ['free_h1_living']
  );
  assert.deepEqual(
    toEditorRoomPresets('en', fresh.placedStyles).map((r) => r.roomId),
    ['free_h1_living']
  );
});

test('2. fresh profile cannot access either House 2 Free Design room', () => {
  const fresh = createDefaultProgress();
  assert.equal(isFreeRoomAccessible('free_h2_lounge', fresh.placedStyles), false);
  assert.equal(isFreeRoomAccessible('free_h2_studio', fresh.placedStyles), false);

  const lockedEn = getLockedSupportedFreeRoomInfos('en', fresh.placedStyles);
  const lockedTr = getLockedSupportedFreeRoomInfos('tr', fresh.placedStyles);
  assert.deepEqual(
    lockedEn.map((r) => r.freeRoomId),
    ['free_h2_lounge', 'free_h2_studio']
  );
  assert.equal(lockedEn[0].completedSlots, 0);
  assert.equal(lockedEn[0].totalSlots, getHouseSlotIds('starter_home').length);
  assert.match(lockedEn[0].reason, /Nordic Cottage/i);
  assert.match(lockedTr[0].reason, /Nordik Kulübe/i);
});

test('3. House 2 rooms become accessible when existing progression rule is satisfied', () => {
  const house1Complete = buildHouse1PlacedStyles();
  assert.equal(isHouseUnlocked(1, house1Complete), true);
  assert.equal(isFreeRoomAccessible('free_h2_lounge', house1Complete), true);
  assert.equal(isFreeRoomAccessible('free_h2_studio', house1Complete), true);
  assert.deepEqual(
    getSupportedFreeRoomMappings(house1Complete).map((m) => m.freeRoomId),
    ['free_h1_living', 'free_h2_lounge', 'free_h2_studio']
  );
  assert.equal(getLockedSupportedFreeRoomInfos('en', house1Complete).length, 0);
  assert.equal(resolveInitialFreeRoomId('h2_lounge', house1Complete), 'free_h2_lounge');
  assert.equal(resolveInitialFreeRoomId('h2_studio', house1Complete), 'free_h2_studio');
});

test('4. House 2 rooms remain locked when even one required House 1 slot is incomplete', () => {
  const h1Slots = getHouseSlotIds('starter_home');
  assert.ok(h1Slots.length > 1);

  for (const missingSlot of h1Slots) {
    const partial = buildHouse1PlacedStyles(missingSlot);
    assert.equal(isHouseUnlocked(1, partial), false, `Expected House 2 locked without ${missingSlot}`);
    assert.equal(isFreeRoomAccessible('free_h2_lounge', partial), false);
    assert.equal(isFreeRoomAccessible('free_h2_studio', partial), false);
    const locked = getLockedSupportedFreeRoomInfos('en', partial);
    assert.equal(locked.length, 2);
    assert.equal(locked[0].completedSlots, h1Slots.length - 1);
    assert.equal(locked[0].totalSlots, h1Slots.length);
  }
});

test('5. all 9 unsupported rooms remain disabled regardless of house completion', () => {
  const house1Complete = buildHouse1PlacedStyles();
  const unsupported = getUnsupportedFreeRoomMappings();
  assert.equal(unsupported.length, 9);
  assert.equal(FREE_ROOM_MAPPINGS.length, 12);
  assert.equal(getUnsupportedFreeRoomInfos('en').length, 9);
  assert.equal(getUnsupportedFreeRoomInfos('tr').length, 9);

  for (const entry of unsupported) {
    const checkEn = checkFreeRoomAccess(entry.legacyRoomId, house1Complete, 'en');
    const checkTr = checkFreeRoomAccess(entry.legacyRoomId, house1Complete, 'tr');
    assert.equal(checkEn.allowed, false);
    assert.equal(checkEn.reason, 'ROOM_UNSUPPORTED');
    assert.ok(checkEn.message && checkEn.message.length > 0);
    assert.equal(checkTr.allowed, false);
    assert.ok(checkTr.message && checkTr.message.length > 0);
  }
});

test('6. direct attempts to open a locked or unknown room are rejected safely', () => {
  const fresh = createDefaultProgress();
  const lockedCheck = checkFreeRoomAccess('free_h2_lounge', fresh.placedStyles, 'en');
  assert.equal(lockedCheck.allowed, false);
  assert.equal(lockedCheck.reason, 'HOUSE_LOCKED');
  assert.match(lockedCheck.message ?? '', /0\/10/);

  const studioCheck = checkFreeRoomAccess('h2_studio', fresh.placedStyles, 'tr');
  assert.equal(studioCheck.allowed, false);
  assert.equal(studioCheck.reason, 'HOUSE_LOCKED');
  assert.match(studioCheck.message ?? '', /0\/10/);

  const unknownCheck = checkFreeRoomAccess('free_nonexistent_room', fresh.placedStyles, 'en');
  assert.equal(unknownCheck.allowed, false);
  assert.equal(unknownCheck.reason, 'ROOM_UNKNOWN');

  assert.equal(resolveInitialFreeRoomId('h2_lounge', fresh.placedStyles), 'free_h1_living');
  assert.equal(resolveInitialFreeRoomId('h2_studio', fresh.placedStyles), 'free_h1_living');
  assert.equal(resolveInitialFreeRoomId('h2_entry', fresh.placedStyles), 'free_h1_living');
});

test('7 & 8. existing locked-room saved layouts are preserved and load once unlocked', () => {
  const { adapter, store } = createMemoryStorage();
  const customSavedLounge = createStarterCompactLayout('free_h2_lounge', 5, 4, 4242);
  const trimmed = {
    ...customSavedLounge,
    items: customSavedLounge.items.filter((it) => it.instanceId !== 'plant_c'),
    updatedAt: 5555,
  };

  const saved = persistEditorRoom(trimmed, true, { storage: adapter });
  assert.equal(saved.ok, true);
  const rawBeforeUnlock = store.get(FREE_LAYOUTS_STORAGE_KEY);
  assert.ok(rawBeforeUnlock);

  // While House 1 is incomplete, free_h2_lounge is blocked from access, yet stored data stays untouched.
  const partial = buildHouse1PlacedStyles('h1_bed_plant');
  assert.equal(isFreeRoomAccessible('free_h2_lounge', partial), false);
  assert.equal(store.get(FREE_LAYOUTS_STORAGE_KEY), rawBeforeUnlock);

  // Once House 1 is completed, free_h2_lounge becomes accessible and loads its preserved save.
  const complete = buildHouse1PlacedStyles();
  assert.equal(isFreeRoomAccessible('free_h2_lounge', complete), true);
  const loaded = loadEditorRoom(
    'free_h2_lounge',
    () => createStarterCompactLayout('free_h2_lounge', 5, 4, 9999),
    { storage: adapter }
  );
  assert.equal(loaded.source, 'saved');
  assert.equal(loaded.layout.items.length, trimmed.items.length);
  assert.equal(loaded.layout.updatedAt, 5555);
  assert.equal(
    loaded.layout.items.some((it) => it.instanceId === 'plant_c'),
    false
  );
});

test('9. newly unlocked furniture is identified accurately via getNewlyUnlockedKenneyAssets', () => {
  const prev = createDefaultProgress();
  const next = recordModeLevelWin(prev, 'normal', {
    levelId: 1,
    finalLevelScore: 1500,
    bonusPoints: 240,
    earnedStars: 3,
    discoveredFurnitureIds: ['h1_liv_rug'],
  });

  const directDiff = getNewlyUnlockedKenneyAssets(prev, next);
  assert.deepEqual(
    directDiff.map((d) => d.assetId),
    ['rugSquare']
  );

  const transition = detectProgressionUnlockTransition(prev, next);
  assert.equal(transition.hasNewUnlocks, true);
  assert.deepEqual(
    transition.newlyUnlockedFurniture.map((d) => d.assetId),
    ['rugSquare']
  );

  const noticeEn = buildFreeDesignUnlockNotification({
    id: 'n1',
    newlyUnlockedFurniture: transition.newlyUnlockedFurniture,
    newlyUnlockedRooms: transition.newlyUnlockedRooms,
    lang: 'en',
  });
  const noticeTr = buildFreeDesignUnlockNotification({
    id: 'n1',
    newlyUnlockedFurniture: transition.newlyUnlockedFurniture,
    newlyUnlockedRooms: transition.newlyUnlockedRooms,
    lang: 'tr',
  });
  assert.ok(noticeEn && noticeEn.kind === 'furniture');
  assert.match(noticeEn.body, /Square Rug/i);
  assert.match(noticeEn.body, /Rugs/i);
  assert.match(noticeEn.body, /Free Design/i);
  assert.ok(noticeTr && noticeTr.kind === 'furniture');
  assert.match(noticeTr.body, /Halılar/i);
  assert.match(noticeTr.body, /Serbest Tasarım/i);
});

test('10. initial hydration does not produce false unlock notifications', () => {
  const hydrated = recordModeLevelWin(createDefaultProgress(), 'normal', {
    levelId: 1,
    finalLevelScore: 1600,
    bonusPoints: 240,
    earnedStars: 3,
    discoveredFurnitureIds: ['h1_liv_rug'],
  });

  const transition = detectProgressionUnlockTransition(null, hydrated);
  assert.equal(transition.hasNewUnlocks, false);
  assert.equal(transition.newlyUnlockedFurniture.length, 0);
  assert.equal(transition.newlyUnlockedRooms.length, 0);
});

test('11. already-owned furniture and ordinary state changes produce no duplicate notifications', () => {
  const prev = recordModeLevelWin(createDefaultProgress(), 'normal', {
    levelId: 1,
    finalLevelScore: 1500,
    bonusPoints: 240,
    earnedStars: 3,
    discoveredFurnitureIds: ['h1_liv_rug'],
  });
  // Re-winning level 1 or changing UI preferences (language / audio) must not re-notify.
  const replayed = recordModeLevelWin(prev, 'normal', {
    levelId: 1,
    finalLevelScore: 2200,
    bonusPoints: 360,
    earnedStars: 3,
    discoveredFurnitureIds: ['h1_liv_rug'],
  });
  const langChanged = { ...replayed, language: 'en' as const };
  const seen = new Set<string>(['rugSquare']);

  assert.equal(detectProgressionUnlockTransition(prev, replayed, seen).hasNewUnlocks, false);
  assert.equal(detectProgressionUnlockTransition(replayed, langChanged, seen).hasNewUnlocks, false);
});

test('12. multiple newly unlocked assets are summarized cleanly in a compact grouped notice', () => {
  const prev = createDefaultProgress();
  // Claiming stars_12 unlocks 3 kitchen furniture families together.
  const afterMilestone = claimMilestoneReward(prev, 'stars_12', 25, 'hammer');
  // Also discover 1 legacy slot in the same batch to verify "+1 more" truncation beyond 3 named items.
  const afterBoth = recordModeLevelWin(afterMilestone, 'normal', {
    levelId: 1,
    finalLevelScore: 1500,
    bonusPoints: 240,
    earnedStars: 3,
    discoveredFurnitureIds: ['h1_liv_rug'],
  });

  const transition = detectProgressionUnlockTransition(prev, afterBoth);
  assert.equal(transition.newlyUnlockedFurniture.length, 4);

  const noticeEn = buildFreeDesignUnlockNotification({
    id: 'multi-1',
    newlyUnlockedFurniture: transition.newlyUnlockedFurniture,
    newlyUnlockedRooms: [],
    lang: 'en',
  });
  assert.ok(noticeEn);
  assert.equal(noticeEn.kind, 'furniture');
  assert.equal(noticeEn.totalFurnitureCount, 4);
  assert.equal(noticeEn.furnitureItems.length, 3);
  assert.equal(noticeEn.extraFurnitureCount, 1);
  assert.match(noticeEn.title, /4/);
  assert.match(noticeEn.body, /and 1 more/);

  const noticeTr = buildFreeDesignUnlockNotification({
    id: 'multi-1',
    newlyUnlockedFurniture: transition.newlyUnlockedFurniture,
    newlyUnlockedRooms: [],
    lang: 'tr',
  });
  assert.ok(noticeTr);
  assert.match(noticeTr.body, /ve 1 diğer/);
});

test('13. repeated renders and room unlock dedup do not repeat notifications', () => {
  const partial = {
    ...createDefaultProgress(),
    placedStyles: buildHouse1PlacedStyles('h1_bed_plant'),
  };
  const complete = {
    ...partial,
    placedStyles: buildHouse1PlacedStyles(),
  };

  assert.deepEqual(
    getNewlyUnlockedFreeRoomMappings(partial.placedStyles, complete.placedStyles).map(
      (r) => r.freeRoomId
    ),
    ['free_h2_lounge', 'free_h2_studio']
  );

  const first = detectProgressionUnlockTransition(partial, complete);
  assert.equal(first.hasNewUnlocks, true);
  assert.equal(first.newlyUnlockedRooms.length, 2);

  const roomNotice = buildFreeDesignUnlockNotification({
    id: 'rooms-1',
    newlyUnlockedFurniture: first.newlyUnlockedFurniture,
    newlyUnlockedRooms: first.newlyUnlockedRooms,
    lang: 'en',
  });
  assert.ok(roomNotice);
  assert.equal(roomNotice.kind, 'rooms');
  assert.match(roomNotice.body, /Lounge/i);
  assert.match(roomNotice.body, /Studio/i);

  const seenRooms = new Set(first.newlyUnlockedRooms.map((r) => r.freeRoomId!));
  assert.equal(
    detectProgressionUnlockTransition(complete, complete, undefined, seenRooms).hasNewUnlocks,
    false
  );
  assert.equal(
    detectProgressionUnlockTransition(partial, complete, undefined, seenRooms).hasNewUnlocks,
    false
  );
});

test('14. no storage schema or key changes occur when checking room access and persisting saves', () => {
  const { adapter, store } = createMemoryStorage();
  const res = persistEditorRoom(createStarterCompactLayout('free_h2_lounge', 5, 4, 888), true, {
    storage: adapter,
  });
  assert.equal(res.ok, true);
  assert.deepEqual(Array.from(store.keys()), [FREE_LAYOUTS_STORAGE_KEY]);
  assert.equal(FREE_LAYOUTS_STORAGE_KEY, 'tile_and_style_free_layouts_v1');
  assert.equal(LEGACY_PROGRESS_KEY, 'tile_and_style_progress_v1');

  const envelope = JSON.parse(store.get(FREE_LAYOUTS_STORAGE_KEY)!);
  assert.equal(envelope.schemaVersion, 1);
  assert.ok(Array.isArray(envelope.rooms));
  assert.ok(envelope.rooms.some((r: { roomId: string }) => r.roomId === 'free_h2_lounge'));
});

test('15. existing Match-3 progression and milestone reward quantities remain unchanged', () => {
  const base = createDefaultProgress();
  const tokensBefore = base.blueprintTokens;
  const hammersBefore = base.boosters.hammer;

  const afterMilestone = claimMilestoneReward(base, 'stars_12', 25, 'hammer');
  assert.equal(afterMilestone.blueprintTokens, tokensBefore + 25);
  assert.equal(afterMilestone.boosters.hammer, hammersBefore + 1);
  assert.deepEqual(afterMilestone.claimedMilestoneIds, ['stars_12']);

  // Duplicate claim remains strictly a no-op.
  const duplicateClaim = claimMilestoneReward(afterMilestone, 'stars_12', 25, 'hammer');
  assert.equal(duplicateClaim.blueprintTokens, afterMilestone.blueprintTokens);
  assert.equal(duplicateClaim.boosters.hammer, afterMilestone.boosters.hammer);

  // Unlock notification helpers never mutate input progress.
  const beforeJson = JSON.stringify(afterMilestone);
  const diff = detectProgressionUnlockTransition(base, afterMilestone);
  buildFreeDesignUnlockNotification({
    id: 'immutability-check',
    newlyUnlockedFurniture: diff.newlyUnlockedFurniture,
    newlyUnlockedRooms: diff.newlyUnlockedRooms,
    lang: 'en',
  });
  assert.equal(JSON.stringify(afterMilestone), beforeJson);
});
