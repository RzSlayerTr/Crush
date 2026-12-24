import test from 'node:test';
import assert from 'node:assert/strict';
import { getHouseSlotIds } from './catalog';
import {
  canLeaveFreeDesignDirectly,
  computeOpenClassicDecorationState,
  computeOpenFreeDesignState,
  isBottomNavVisible,
  isHomeTabHighlighted,
  type HomeNavigationSnapshot,
} from './freePlacementNavigation';
import { deriveUnlockedKenneyAssets } from './freePlacementUnlocks';
import { loadEditorRoom, persistEditorRoom } from './freePlacementEditor';
import { createDefaultLayoutForMappedRoom, checkFreeRoomAccess } from './freePlacementIntegration';
import type { KeyValueStorageAdapter } from './freePlacementStorage';
import { createDefaultProgress } from './storage';

function buildHouse1CompleteStyles(): Record<string, number> {
  const placed: Record<string, number> = {};
  for (const id of getHouseSlotIds('starter_home')) {
    placed[id] = 0;
  }
  return placed;
}

function createMemoryStorage(initial: Record<string, string> = {}): KeyValueStorageAdapter {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

function makeSnapshot(overrides: Partial<HomeNavigationSnapshot> = {}): HomeNavigationSnapshot {
  return {
    screen: 'playing',
    viewMode: 'puzzle',
    activeHouseIdx: 0,
    activeRoomId: 'h1_living',
    freeDesignInitialRoomId: 'free_h1_living',
    hasSelectedSlot: false,
    surfaceDrawerOpen: false,
    photoMode: false,
    hammerActive: false,
    paintbrushActive: false,
    ...overrides,
  };
}

test('1 & 2. Bottom nav Home opens Free Design directly and Home tab stays active inside Free Design', () => {
  const res = computeOpenFreeDesignState(
    makeSnapshot({ viewMode: 'puzzle', hammerActive: true, paintbrushActive: true }),
    {}
  );
  assert.equal(res.changed, true);
  assert.equal(res.next.screen, 'playing');
  assert.equal(res.next.viewMode, 'free_design');
  assert.equal(res.next.freeDesignInitialRoomId, 'free_h1_living');
  assert.equal(res.next.hammerActive, false);
  assert.equal(res.next.paintbrushActive, false);

  // Home tab highlighted and bottom dock visible in free_design
  assert.equal(isHomeTabHighlighted('free_design'), true);
  assert.equal(isHomeTabHighlighted('puzzle'), false);
  assert.equal(isBottomNavVisible('free_design', false), true);
  assert.equal(isBottomNavVisible('home', false), true);
  assert.equal(isBottomNavVisible('home', true), false);

  // Re-tapping Home while already in free_design is a safe no-op (no remount/reset)
  const repeat = computeOpenFreeDesignState(res.next, {});
  assert.equal(repeat.changed, false);
  assert.equal(repeat.next, res.next);
});

test('3, 4 & 5. Title screen, Level map, and Gameplay completion Home entries open Free Design directly', () => {
  // Title screen -> My Home
  const fromTitle = computeOpenFreeDesignState(
    makeSnapshot({ screen: 'title', viewMode: 'puzzle' }),
    {}
  );
  assert.equal(fromTitle.changed, true);
  assert.equal(fromTitle.next.screen, 'playing');
  assert.equal(fromTitle.next.viewMode, 'free_design');

  // Level map -> My Home (from puzzle or title)
  const fromMap = computeOpenFreeDesignState(
    makeSnapshot({ screen: 'playing', viewMode: 'puzzle', activeRoomId: 'h1_bedroom' }),
    {}
  );
  assert.equal(fromMap.next.viewMode, 'free_design');
  assert.equal(fromMap.next.freeDesignInitialRoomId, 'free_h1_living');
  assert.equal(fromMap.next.activeRoomId, 'h1_bedroom');

  // Gameplay win completion -> Decorate when House 2 is unlocked
  const h1Done = buildHouse1CompleteStyles();
  const fromWin = computeOpenFreeDesignState(
    makeSnapshot({ screen: 'playing', viewMode: 'puzzle', activeHouseIdx: 1, activeRoomId: 'h2_lounge' }),
    h1Done,
    'h2_lounge'
  );
  assert.equal(fromWin.next.screen, 'playing');
  assert.equal(fromWin.next.viewMode, 'free_design');
  assert.equal(fromWin.next.freeDesignInitialRoomId, 'free_h2_lounge');
});

test('6, 7 & 8. Classic Decoration opens cleanly, preserves legacy room context, and returns to Free Design without loop', () => {
  // Player starts with unsupported legacy room h1_bedroom selected
  const enteredFree = computeOpenFreeDesignState(
    makeSnapshot({ viewMode: 'puzzle', activeHouseIdx: 0, activeRoomId: 'h1_bedroom' }),
    {}
  );
  assert.equal(enteredFree.next.viewMode, 'free_design');
  assert.equal(enteredFree.next.freeDesignInitialRoomId, 'free_h1_living');
  assert.equal(enteredFree.next.activeRoomId, 'h1_bedroom');

  // Switch to Classic Decoration (clean editor state)
  const toClassic = computeOpenClassicDecorationState(enteredFree.next, {
    hasUnsavedChanges: false,
    isPlacingOrDragging: false,
  });
  assert.equal(toClassic.allowed, true);
  assert.equal(toClassic.needsConfirmation, false);
  assert.equal(toClassic.next.viewMode, 'home');
  assert.equal(toClassic.next.activeHouseIdx, 0);
  assert.equal(toClassic.next.activeRoomId, 'h1_bedroom');
  assert.equal(isHomeTabHighlighted('home'), true);

  // Return from Classic Decoration to Free Design
  const backToFree = computeOpenFreeDesignState(toClassic.next, {});
  assert.equal(backToFree.changed, true);
  assert.equal(backToFree.next.viewMode, 'free_design');
  assert.equal(backToFree.next.freeDesignInitialRoomId, 'free_h1_living');
  assert.equal(backToFree.next.activeRoomId, 'h1_bedroom');
});

test('9. Unsaved Free Design edits or active placement/drag cannot be silently discarded', () => {
  const freeSnap = makeSnapshot({ screen: 'playing', viewMode: 'free_design' });

  // Switching to Classic Decoration while dirty or dragging is blocked for confirmation
  const blockedUnsaved = computeOpenClassicDecorationState(freeSnap, {
    hasUnsavedChanges: true,
    isPlacingOrDragging: false,
  });
  assert.equal(blockedUnsaved.allowed, false);
  assert.equal(blockedUnsaved.needsConfirmation, true);
  assert.equal(blockedUnsaved.next.viewMode, 'free_design');

  const blockedDragging = computeOpenClassicDecorationState(freeSnap, {
    hasUnsavedChanges: false,
    isPlacingOrDragging: true,
  });
  assert.equal(blockedDragging.allowed, false);
  assert.equal(blockedDragging.needsConfirmation, true);

  // Leaving Free Design externally (to Puzzle or Title) is also guarded
  assert.equal(
    canLeaveFreeDesignDirectly('playing', 'free_design', {
      hasUnsavedChanges: true,
      isPlacingOrDragging: false,
    }),
    false
  );
  assert.equal(
    canLeaveFreeDesignDirectly('playing', 'free_design', {
      hasUnsavedChanges: false,
      isPlacingOrDragging: true,
    }),
    false
  );
  assert.equal(
    canLeaveFreeDesignDirectly('playing', 'free_design', {
      hasUnsavedChanges: false,
      isPlacingOrDragging: false,
    }),
    true
  );
  assert.equal(
    canLeaveFreeDesignDirectly('playing', 'puzzle', {
      hasUnsavedChanges: true,
      isPlacingOrDragging: true,
    }),
    true
  );
});

test('10, 11, 12 & 13. Room locks, furniture ownership, progression, and saved free layouts stay intact across Home navigation', () => {
  const progress = createDefaultProgress();
  progress.language = 'en';
  progress.blueprintTokens = 35;
  progress.normal.currentLevel = 4;

  // House 2 rooms remain locked on fresh progress even if preferred
  const nav = computeOpenFreeDesignState(
    makeSnapshot({ activeRoomId: 'h2_lounge' }),
    progress.placedStyles,
    'h2_lounge'
  );
  assert.equal(nav.next.freeDesignInitialRoomId, 'free_h1_living');
  assert.equal(checkFreeRoomAccess('free_h2_lounge', progress.placedStyles, 'en').allowed, false);

  // Ownership remains strictly starter-only (12 items)
  assert.equal(deriveUnlockedKenneyAssets(progress).unlockedIds.size, 12);

  // Saved Free Design layout survives navigation back and forth
  const storage = createMemoryStorage();
  const initial = loadEditorRoom(
    'free_h1_living',
    () => createDefaultLayoutForMappedRoom('free_h1_living', 100)!,
    { storage }
  );
  const edited = {
    ...initial.layout,
    items: initial.layout.items.filter((i) => i.instanceId !== 'plant_1'),
    updatedAt: 999,
  };
  assert.equal(persistEditorRoom(edited, true, { storage }).ok, true);

  // Leave to Classic, then return to Free Design, reload from storage
  const classic = computeOpenClassicDecorationState(nav.next, {
    hasUnsavedChanges: false,
    isPlacingOrDragging: false,
  });
  const back = computeOpenFreeDesignState(classic.next, progress.placedStyles);
  const reloaded = loadEditorRoom(
    back.next.freeDesignInitialRoomId,
    () => createDefaultLayoutForMappedRoom('free_h1_living', 200)!,
    { storage }
  );
  assert.equal(reloaded.source, 'saved');
  assert.equal(reloaded.layout.items.length, edited.items.length);

  // Match-3 progress values remain untouched
  assert.equal(progress.blueprintTokens, 35);
  assert.equal(progress.normal.currentLevel, 4);
});
