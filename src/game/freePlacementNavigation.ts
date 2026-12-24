/**
 * Pure navigation state helpers for Free Interior Design 2.0 (Phase 2.0A).
 *
 * Intentionally free of React, DOM, browser APIs, and localStorage.
 * Centralizes Home -> Free Design direct entry, Classic Decoration switching,
 * bottom navigation visibility/active state, and unsaved-edit exit guards.
 */

import {
  resolveInitialFreeRoomId,
  shouldConfirmEditorExit,
  type EditorExitGuardState,
} from './freePlacementIntegration';
import type { AppScreen, ViewMode } from './types';

export type HomeEntrySource =
  | 'bottom_nav'
  | 'title_menu'
  | 'title_inbox'
  | 'level_map'
  | 'win_decorate'
  | 'next_house'
  | 'classic_return';

export interface HomeNavigationSnapshot {
  screen: AppScreen;
  viewMode: ViewMode;
  activeHouseIdx: number;
  activeRoomId: string;
  freeDesignInitialRoomId: string;
  hasSelectedSlot: boolean;
  surfaceDrawerOpen: boolean;
  photoMode: boolean;
  hammerActive: boolean;
  paintbrushActive: boolean;
}

export interface OpenFreeDesignResult {
  changed: boolean;
  next: HomeNavigationSnapshot;
}

export interface OpenClassicDecorationResult {
  allowed: boolean;
  needsConfirmation: boolean;
  next: HomeNavigationSnapshot;
}

/**
 * The Home tab in `BottomNavBar` must stay highlighted both inside the primary
 * Free Design workspace and inside its secondary Classic Decoration view.
 */
export function isHomeTabHighlighted(viewMode: ViewMode): boolean {
  return viewMode === 'free_design' || viewMode === 'home';
}

/**
 * Keep the unified 5-tab navigation dock visible across Puzzle, Free Design,
 * and Classic Decoration (hiding it only in Gallery Photo Mode).
 */
export function isBottomNavVisible(viewMode: ViewMode, photoMode: boolean): boolean {
  return !(viewMode === 'home' && photoMode);
}

/**
 * Transitions any Home entry point directly into the integrated Free Design workspace
 * while preserving `activeHouseIdx`, `activeRoomId`, and progression/room gating.
 *
 * When already inside Free Design without an explicit target override, returns a safe
 * no-op so re-tapping the active Home tab never remounts or resets the editor.
 */
export function computeOpenFreeDesignState(
  snapshot: HomeNavigationSnapshot,
  placedStyles: Record<string, number>,
  preferredLegacyRoomId?: string
): OpenFreeDesignResult {
  const alreadyInFreeDesign =
    snapshot.screen === 'playing' &&
    snapshot.viewMode === 'free_design' &&
    !preferredLegacyRoomId;

  if (alreadyInFreeDesign) {
    return {
      changed: false,
      next: snapshot,
    };
  }

  const targetLegacyRoomId = preferredLegacyRoomId ?? snapshot.activeRoomId;
  const resolvedFreeRoomId = resolveInitialFreeRoomId(targetLegacyRoomId, placedStyles);

  return {
    changed: true,
    next: {
      ...snapshot,
      screen: 'playing',
      viewMode: 'free_design',
      freeDesignInitialRoomId: resolvedFreeRoomId,
      hasSelectedSlot: false,
      surfaceDrawerOpen: false,
      photoMode: false,
      hammerActive: false,
      paintbrushActive: false,
    },
  };
}

/**
 * Switches from Free Design into the preserved Classic Decoration screen,
 * respecting the existing unsaved-change / active-placement guard and
 * preserving the player's legacy house and room selection.
 */
export function computeOpenClassicDecorationState(
  snapshot: HomeNavigationSnapshot,
  guardState: EditorExitGuardState
): OpenClassicDecorationResult {
  if (snapshot.screen === 'playing' && snapshot.viewMode === 'free_design') {
    if (shouldConfirmEditorExit(guardState)) {
      return {
        allowed: false,
        needsConfirmation: true,
        next: snapshot,
      };
    }
  }

  return {
    allowed: true,
    needsConfirmation: false,
    next: {
      ...snapshot,
      screen: 'playing',
      viewMode: 'home',
      hasSelectedSlot: false,
      surfaceDrawerOpen: false,
      photoMode: false,
    },
  };
}

/**
 * Returns true if navigating out of the current view (e.g., to Puzzle or Title)
 * can proceed immediately without risking silent loss of unsaved Free Design edits
 * or an active drag/placement.
 */
export function canLeaveFreeDesignDirectly(
  screen: AppScreen,
  viewMode: ViewMode,
  guardState: EditorExitGuardState
): boolean {
  if (screen !== 'playing' || viewMode !== 'free_design') return true;
  return !shouldConfirmEditorExit(guardState);
}
