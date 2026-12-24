import React from 'react';
import { Lock, RotateCcw, RotateCw, Trash2, X } from 'lucide-react';
import type { CalibrationTier } from '../game/freePlacementCalibration';
import { LAYER_LABELS } from '../game/freePlacementEditor';
import type { KenneyAssetDef, PlacedFurnitureInstance, PlacementLayer } from '../game/freePlacementTypes';
import type { Language } from '../game/types';

const LAYER_LABELS_I18N: Readonly<Record<PlacementLayer, { en: string; tr: string }>> = {
  floor: { en: LAYER_LABELS.floor, tr: 'Zemin' },
  tabletop: { en: LAYER_LABELS.tabletop, tr: 'Masaüstü' },
  wall: { en: LAYER_LABELS.wall, tr: 'Duvar' },
  ceiling: { en: LAYER_LABELS.ceiling, tr: 'Tavan' },
  rug: { en: LAYER_LABELS.rug, tr: 'Halı' },
};

export interface PlacementActionBarProps {
  /** Selected instance currently in the room (when not placing a new item). */
  selectedInstance: PlacedFurnitureInstance | null;
  selectedAsset: KenneyAssetDef | null;
  selectedCalibrationTier?: CalibrationTier;
  attachedChildCount?: number;
  /** True when the selected existing instance is not yet unlocked in progression (grandfathered). */
  isGrandfatheredLocked?: boolean;
  /** Localized unlock hint explaining how to unlock additional copies. */
  unlockHintText?: string;
  lang?: Language;
  /** Asset currently armed in tap-to-place mode. */
  placingAsset: KenneyAssetDef | null;
  showDebugInfo: boolean;
  onRotateCCW: () => void;
  onRotateCW: () => void;
  onRemove: () => void;
  onDeselect: () => void;
  onCancelPlacement: () => void;
}

export const PlacementActionBar: React.FC<PlacementActionBarProps> = ({
  selectedInstance,
  selectedAsset,
  selectedCalibrationTier,
  attachedChildCount = 0,
  isGrandfatheredLocked = false,
  unlockHintText,
  lang = 'en',
  placingAsset,
  showDebugInfo,
  onRotateCCW,
  onRotateCW,
  onRemove,
  onDeselect,
  onCancelPlacement,
}) => {
  if (placingAsset) {
    return (
      <div
        role="toolbar"
        aria-label={lang === 'tr' ? 'Yerleşim kontrolleri' : 'Placement controls'}
        data-testid="placement-action-bar"
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-[#5c3d24] bg-[#fffdf8]/95 px-4 py-2.5 text-[#432712] shadow-lg backdrop-blur-sm"
      >
        <div className="min-w-0">
          <p className="truncate font-display text-sm font-semibold text-[#432712]">
            {lang === 'tr'
              ? `Yerleştiriliyor: ${placingAsset.name.tr}`
              : `Placing ${placingAsset.name.en}`}
          </p>
          <p className="text-xs text-[#6c4f37]">
            {LAYER_LABELS_I18N[placingAsset.layer][lang]} ·{' '}
            {lang === 'tr' ? 'Yerleştirmek için odaya tıklayın' : 'Move over the room and click to place'}
          </p>
        </div>
        <button
          type="button"
          onClick={onCancelPlacement}
          className="flex min-h-[42px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#c7b090] bg-[#f6ecdc] px-3.5 text-xs font-semibold text-[#432712] transition hover:bg-[#ecdcc4]"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          {lang === 'tr' ? 'İptal' : 'Cancel'}
        </button>
      </div>
    );
  }

  if (!selectedInstance || !selectedAsset) {
    return null;
  }

  const displayName = selectedAsset.name[lang];
  const tierNote =
    selectedCalibrationTier === 'provisional'
      ? 'Provisional'
      : showDebugInfo && selectedCalibrationTier === 'partial'
        ? 'Partial'
        : null;

  return (
    <div
      role="toolbar"
      aria-label={
        lang === 'tr' ? `${displayName} için işlemler` : `Actions for ${displayName}`
      }
      data-testid="placement-action-bar"
      className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border-2 border-[#5c3d24] bg-[#fffdf8]/95 px-3.5 py-2.5 text-[#432712] shadow-lg backdrop-blur-sm"
    >
      <div className="min-w-0 pr-2">
        <p className="flex items-center gap-1.5 truncate font-display text-sm font-semibold text-[#432712]">
          <span className="truncate">{displayName}</span>
          {isGrandfatheredLocked && (
            <span
              data-testid="selected-grandfathered-badge"
              title={unlockHintText}
              className="inline-flex shrink-0 items-center gap-1 rounded border border-[#c99746] bg-[#faf2e3] px-1.5 py-0.5 text-[10px] font-semibold text-[#8a5710]"
            >
              <Lock className="h-2.5 w-2.5" aria-hidden="true" />
              {lang === 'tr' ? 'Kilitli' : 'Locked'}
            </span>
          )}
        </p>
        <p className="truncate text-xs text-[#6c4f37] tabular-nums">
          {[
            LAYER_LABELS_I18N[selectedAsset.layer][lang],
            lang === 'tr'
              ? `Yön ${selectedInstance.direction}`
              : `Facing ${selectedInstance.direction}`,
            attachedChildCount > 0
              ? lang === 'tr'
                ? `üstte ${attachedChildCount}`
                : `${attachedChildCount} on top`
              : null,
            tierNote,
            showDebugInfo ? selectedInstance.instanceId : null,
          ]
            .filter(Boolean)
            .join(' · ')}
        </p>
        {isGrandfatheredLocked && unlockHintText && (
          <p className="truncate text-[11px] font-medium text-[#8a5710]">
            {lang === 'tr'
              ? `Mevcut öğe kullanılabilir · Yeni kopya için: ${unlockHintText}`
              : `Existing copy usable · ${unlockHintText} for more`}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={onRotateCCW}
          aria-label={
            lang === 'tr'
              ? `${displayName} öğesini sola döndür`
              : `Rotate ${selectedAsset.name.en} counter-clockwise`
          }
          className="flex min-h-[42px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#bfa786] bg-[#fffdf8] px-3 text-xs font-semibold text-[#432712] transition hover:bg-[#f2e6d4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3d7a55]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">{lang === 'tr' ? 'Sola' : 'Left'}</span>
        </button>

        <button
          type="button"
          onClick={onRotateCW}
          aria-label={
            lang === 'tr'
              ? `${displayName} öğesini sağa döndür`
              : `Rotate ${selectedAsset.name.en} clockwise`
          }
          className="flex min-h-[42px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#bfa786] bg-[#fffdf8] px-3 text-xs font-semibold text-[#432712] transition hover:bg-[#f2e6d4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3d7a55]"
        >
          <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{lang === 'tr' ? 'Döndür' : 'Rotate'}</span>
        </button>

        <button
          type="button"
          onClick={onRemove}
          aria-label={
            attachedChildCount > 0
              ? lang === 'tr'
                ? `${displayName} öğesini ve üzerindeki ${attachedChildCount} masaüstü öğesini envantere geri al`
                : `Remove ${selectedAsset.name.en} and return ${attachedChildCount} tabletop items to inventory`
              : lang === 'tr'
                ? `${displayName} öğesini kaldır`
                : `Remove ${selectedAsset.name.en}`
          }
          title={
            attachedChildCount > 0
              ? lang === 'tr'
                ? `Bu öğeyi ve üzerindeki ${attachedChildCount} masaüstü öğesini envantere geri alır`
                : `Removes this item and returns ${attachedChildCount} tabletop ${attachedChildCount === 1 ? 'item' : 'items'} to inventory`
              : lang === 'tr'
                ? 'Bu öğeyi envantere geri al'
                : 'Return this item to inventory'
          }
          className="flex min-h-[42px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#a94232] bg-[#c85b47] px-3 text-xs font-semibold text-[#fffdf8] transition hover:bg-[#b54d3b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c85b47]"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{lang === 'tr' ? 'Kaldır' : 'Remove'}</span>
        </button>

        <button
          type="button"
          onClick={onDeselect}
          aria-label={lang === 'tr' ? 'Düzenlemeyi bitir' : 'Done editing item'}
          className="flex min-h-[42px] w-[42px] shrink-0 items-center justify-center rounded-lg border border-[#c7b090] bg-[#f6ecdc] text-[#432712] transition hover:bg-[#ecdcc4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3d7a55]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
