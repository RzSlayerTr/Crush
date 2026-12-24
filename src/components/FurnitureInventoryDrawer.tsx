import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Lock, Package, Search, X } from 'lucide-react';
import {
  CATEGORY_ORDER,
  LAYER_LABELS,
  LAYER_ORDER,
  getInventoryCategoryCounts,
  getInventoryEntries,
  getOwnershipStats,
  type InventoryEntrySummary,
  type OwnershipFilter,
} from '../game/freePlacementEditor';
import { CATEGORY_LABELS_I18N } from '../game/freePlacementNotifications';
import type {
  AssetCategory,
  PlacementLayer,
  RoomLayoutState,
} from '../game/freePlacementTypes';
import type { Language } from '../game/types';
import { getCachedKenneyAssetUrl, loadKenneyAssetUrl } from './kenneyAssetUrls';

interface InventoryThumbnailProps {
  entry: InventoryEntrySummary;
}

const InventoryThumbnail: React.FC<InventoryThumbnailProps> = ({ entry }) => {
  const { asset, defaultDirection, unlocked } = entry;
  const key = `${asset.id}:${defaultDirection}`;
  const [loadedMap, setLoadedMap] = useState<Record<string, string>>({});
  const [failedMap, setFailedMap] = useState<Record<string, true>>({});

  const cachedUrl = getCachedKenneyAssetUrl(asset.id, defaultDirection);
  const url = failedMap[key] ? null : (cachedUrl ?? loadedMap[key] ?? null);

  useEffect(() => {
    if (cachedUrl || failedMap[key] || loadedMap[key]) return;
    let cancelled = false;
    void loadKenneyAssetUrl(asset.id, defaultDirection).then((next) => {
      if (cancelled) return;
      if (next) {
        setLoadedMap((prev) => (prev[key] === next ? prev : { ...prev, [key]: next }));
      } else {
        setFailedMap((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [asset.id, defaultDirection, cachedUrl, failedMap, loadedMap, key]);

  return (
    <div
      className={`relative flex h-14 w-14 items-center justify-center rounded-lg p-1 ${
        unlocked ? 'bg-[#f3eadb]' : 'bg-[#ebe4d8]'
      }`}
    >
      {!url ? (
        <Package
          className={`h-5 w-5 ${unlocked ? 'text-[#8a6d4f]' : 'text-[#9e9182]'}`}
          aria-hidden="true"
        />
      ) : (
        <img
          src={url}
          alt=""
          draggable={false}
          referrerPolicy="no-referrer"
          className={`max-h-full max-w-full object-contain ${
            unlocked ? '' : 'opacity-45 grayscale'
          }`}
          onError={() => setFailedMap((prev) => (prev[key] ? prev : { ...prev, [key]: true }))}
        />
      )}
      {!unlocked && (
        <span
          aria-hidden="true"
          className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full border border-[#8c7862] bg-[#fffdf8] text-[#5c3d24] shadow-sm"
        >
          <Lock className="h-3 w-3" />
        </span>
      )}
    </div>
  );
};

const OWNERSHIP_FILTER_ORDER: readonly OwnershipFilter[] = [
  'all',
  'unlocked',
  'locked',
  'placed',
] as const;

const OWNERSHIP_FILTER_LABELS: Readonly<Record<OwnershipFilter, { en: string; tr: string }>> = {
  all: { en: 'All', tr: 'Tümü' },
  unlocked: { en: 'Unlocked', tr: 'Açık' },
  locked: { en: 'Locked', tr: 'Kilitli' },
  placed: { en: 'Placed', tr: 'Odada' },
};

const LAYER_LABELS_I18N: Readonly<Record<PlacementLayer, { en: string; tr: string }>> = {
  floor: { en: LAYER_LABELS.floor, tr: 'Zemin' },
  tabletop: { en: LAYER_LABELS.tabletop, tr: 'Masaüstü' },
  wall: { en: LAYER_LABELS.wall, tr: 'Duvar' },
  ceiling: { en: LAYER_LABELS.ceiling, tr: 'Tavan' },
  rug: { en: LAYER_LABELS.rug, tr: 'Halı' },
};

export interface FurnitureInventoryDrawerProps {
  layout: RoomLayoutState;
  activePlacementAssetId: string | null;
  showDebugInfo: boolean;
  /** Optional progression-derived ownership set (omitted only in standalone preview sandbox). */
  unlockedAssetIds?: ReadonlySet<string>;
  /** Optional UI language (defaults to `'en'`). */
  lang?: Language;
  onSelectForPlacement: (assetId: string) => void;
  onStartDrag: (assetId: string, clientX: number, clientY: number, pointerId: number) => void;
  /** Optional mobile close handler when rendered as a bottom sheet. */
  onCloseMobile?: () => void;
  className?: string;
}

export const FurnitureInventoryDrawer: React.FC<FurnitureInventoryDrawerProps> = ({
  layout,
  activePlacementAssetId,
  showDebugInfo,
  unlockedAssetIds,
  lang = 'en',
  onSelectForPlacement,
  onStartDrag,
  onCloseMobile,
  className = '',
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | AssetCategory>('all');
  const [selectedLayer, setSelectedLayer] = useState<'all' | PlacementLayer>('all');
  const [selectedOwnership, setSelectedOwnership] = useState<OwnershipFilter>('all');
  const [search, setSearch] = useState('');
  const categoryCounts = useMemo(() => getInventoryCategoryCounts(), []);

  // Track pointer down per card so dragging past 6px starts canvas drag immediately,
  // while a crisp tap activates tap-to-place mode (works smoothly on mouse & touch).
  const pendingDragRef = useRef<{
    assetId: string;
    pointerId: number;
    startX: number;
    startY: number;
    started: boolean;
  } | null>(null);

  const ownershipStats = useMemo(
    () => getOwnershipStats(unlockedAssetIds),
    [unlockedAssetIds]
  );

  const entries = useMemo(
    () =>
      getInventoryEntries(
        layout,
        {
          category: selectedCategory,
          layer: selectedLayer,
          ownership: selectedOwnership,
          search,
        },
        unlockedAssetIds
      ),
    [layout, selectedCategory, selectedLayer, selectedOwnership, search, unlockedAssetIds]
  );

  const totalCatalogCount = ownershipStats.totalCount;

  return (
    <aside
      aria-label={lang === 'tr' ? 'Mobilya envanteri' : 'Furniture inventory'}
      data-testid="furniture-inventory-drawer"
      className={`flex flex-col border-[#cbb699] bg-[#faf4ea] text-[#432712] ${className}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-[#dfd1bc] px-4 py-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <h2 className="font-display text-sm font-semibold tracking-tight text-[#432712]">
              {lang === 'tr' ? 'Mobilya Kataloğu' : 'Furniture Catalog'}
            </h2>
            <span
              data-testid="inventory-ownership-counter"
              className="text-xs font-semibold text-[#2f6e49] tabular-nums"
            >
              {lang === 'tr'
                ? `Açık ${ownershipStats.unlockedCount} / ${ownershipStats.totalCount}`
                : `Unlocked ${ownershipStats.unlockedCount} / ${ownershipStats.totalCount}`}
            </span>
          </div>
          <p className="text-xs text-[#6c4f37] tabular-nums">
            {lang === 'tr'
              ? `${totalCatalogCount} öğeden ${entries.length} tanesi gösteriliyor`
              : `Showing ${entries.length} of ${totalCatalogCount} items`}
          </p>
        </div>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label={lang === 'tr' ? 'Envanteri kapat' : 'Close inventory'}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#c7b090] bg-[#fffdf8] text-[#432712] transition hover:bg-[#f2e6d4] lg:hidden"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Search + Filters */}
      <div className="flex flex-col gap-2.5 border-b border-[#dfd1bc] px-4 py-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#80654a]"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label={lang === 'tr' ? 'Mobilya ara' : 'Search furniture'}
            placeholder={
              lang === 'tr' ? 'Koltuk, lamba, halı ara…' : 'Search chairs, lamps, rugs…'
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="min-h-[40px] w-full rounded-lg border border-[#cbb699] bg-[#fffdf8] pl-9 pr-3 text-xs text-[#432712] placeholder:text-[#8b735a] focus:border-[#3d7a55] focus:outline-none focus:ring-2 focus:ring-[#3d7a55]/25"
          />
        </div>

        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="inv-category-select">
            {lang === 'tr' ? 'Kategoriye göre filtrele' : 'Filter by category'}
          </label>
          <select
            id="inv-category-select"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value as 'all' | AssetCategory)}
            className="min-h-[38px] flex-1 rounded-lg border border-[#cbb699] bg-[#fffdf8] px-2.5 text-xs font-medium text-[#432712] focus:border-[#3d7a55] focus:outline-none focus:ring-2 focus:ring-[#3d7a55]/25"
          >
            <option value="all">
              {lang === 'tr'
                ? `Tüm kategoriler (${totalCatalogCount})`
                : `All categories (${totalCatalogCount})`}
            </option>
            {CATEGORY_ORDER.map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_LABELS_I18N[cat][lang]} ({categoryCounts[cat]})
              </option>
            ))}
          </select>
        </div>

        {/* Ownership segmented filter */}
        <div
          className="grid grid-cols-4 gap-1 rounded-lg bg-[#ece0cf] p-0.5"
          role="group"
          data-testid="inventory-ownership-filters"
          aria-label={lang === 'tr' ? 'Sahiplik durumuna göre filtrele' : 'Filter by ownership'}
        >
          {OWNERSHIP_FILTER_ORDER.map((filterKey) => (
            <button
              key={filterKey}
              type="button"
              data-testid={`ownership-filter-${filterKey}`}
              onClick={() => setSelectedOwnership(filterKey)}
              aria-pressed={selectedOwnership === filterKey}
              className={`min-h-[30px] rounded-md px-1.5 py-1 text-[11px] font-semibold transition whitespace-nowrap ${
                selectedOwnership === filterKey
                  ? 'bg-[#fffdf8] text-[#2f6e49] shadow-sm'
                  : 'text-[#6c4f37] hover:text-[#432712]'
              }`}
            >
              {OWNERSHIP_FILTER_LABELS[filterKey][lang]}
            </button>
          ))}
        </div>

        {/* Layer segmented filter */}
        <div
          className="flex flex-wrap items-center gap-1"
          role="group"
          aria-label={lang === 'tr' ? 'Yerleşim yüzeyine göre filtrele' : 'Filter by placement surface'}
        >
          <button
            type="button"
            onClick={() => setSelectedLayer('all')}
            aria-pressed={selectedLayer === 'all'}
            className={`shrink-0 whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium transition ${
              selectedLayer === 'all'
                ? 'bg-[#3d7a55] text-[#fffdf8]'
                : 'bg-[#eee3d2] text-[#5c3d24] hover:bg-[#e5d5bc]'
            }`}
          >
            {lang === 'tr' ? 'Tümü' : 'All'}
          </button>
          {LAYER_ORDER.map((layer) => (
            <button
              key={layer}
              type="button"
              onClick={() => setSelectedLayer(layer)}
              aria-pressed={selectedLayer === layer}
              className={`shrink-0 whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium transition ${
                selectedLayer === layer
                  ? 'bg-[#3d7a55] text-[#fffdf8]'
                  : 'bg-[#eee3d2] text-[#5c3d24] hover:bg-[#e5d5bc]'
              }`}
            >
              {LAYER_LABELS_I18N[layer][lang]}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Catalog Grid */}
      <div className="flex-1 overflow-y-auto px-3 py-3">
        {entries.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[#cbb699] bg-[#fffdf8]/70 px-4 py-10 text-center">
            <p className="text-xs font-medium text-[#5c3d24]">
              {lang === 'tr' ? 'Eşleşen mobilya bulunamadı' : 'No matching furniture found'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setSelectedLayer('all');
                setSelectedOwnership('all');
                setSearch('');
              }}
              className="rounded-lg border border-[#c7b090] bg-[#fffdf8] px-3 py-1.5 text-xs font-medium text-[#432712] hover:bg-[#f2e6d4]"
            >
              {lang === 'tr' ? 'Filtreleri temizle' : 'Clear filters'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2" data-testid="inventory-grid">
            {entries.map((entry) => {
              const {
                asset,
                calibrationTier,
                placedCount,
                hasMissingDirections,
                unlocked,
                unlockHint,
                proxyNote,
              } = entry;
              const isArmed = unlocked && activePlacementAssetId === asset.id;
              const isGrandfathered = !unlocked && placedCount > 0;
              const displayName = asset.name[lang];
              const hintText = unlockHint?.[lang];
              const titleParts: string[] = [];

              if (!unlocked) {
                titleParts.push(
                  lang === 'tr'
                    ? `${displayName} — Kilitli${hintText ? ` (${hintText})` : ''}`
                    : `${displayName} — Locked${hintText ? ` (${hintText})` : ''}`
                );
                if (isGrandfathered) {
                  titleParts.push(
                    lang === 'tr'
                      ? 'Mevcut öğe odada kullanılabilir, ancak yeni kopya eklenemez.'
                      : 'Existing placed copy remains usable, but additional copies are locked.'
                  );
                }
              } else if (calibrationTier === 'provisional') {
                titleParts.push(`${displayName} — Provisional geometry, available for testing`);
              } else {
                titleParts.push(`${displayName} — Drag into room or click to place`);
              }
              if (proxyNote) {
                titleParts.push(proxyNote);
              }

              const statusBits = [
                placedCount > 0
                  ? lang === 'tr'
                    ? `${placedCount} odada`
                    : `${placedCount} placed`
                  : null,
                isGrandfathered ? (lang === 'tr' ? 'Kilitli' : 'Locked') : null,
                unlocked && calibrationTier === 'provisional'
                  ? 'Provisional'
                  : unlocked && showDebugInfo && calibrationTier === 'partial'
                    ? 'Partial'
                    : null,
                unlocked && hasMissingDirections
                  ? `No ${asset.missingDirections.join('/')}`
                  : null,
              ].filter(Boolean);

              return (
                <button
                  key={asset.id}
                  type="button"
                  disabled={!unlocked}
                  aria-disabled={!unlocked}
                  data-inventory-asset-id={asset.id}
                  data-locked={unlocked ? 'false' : 'true'}
                  data-placed-count={placedCount}
                  aria-label={
                    !unlocked
                      ? lang === 'tr'
                        ? `${displayName} (Kilitli${hintText ? `, ${hintText}` : ''})${placedCount > 0 ? `, ${placedCount} odada` : ''}`
                        : `${displayName} (Locked${hintText ? `, ${hintText}` : ''})${placedCount > 0 ? `, ${placedCount} in room` : ''}`
                      : lang === 'tr'
                        ? `${displayName} yerleştir (${LAYER_LABELS_I18N[asset.layer].tr})${placedCount > 0 ? `, ${placedCount} odada` : ''}`
                        : `Place ${displayName} (${LAYER_LABELS_I18N[asset.layer].en})${placedCount > 0 ? `, ${placedCount} in room` : ''}`
                  }
                  aria-pressed={unlocked ? isArmed : undefined}
                  title={titleParts.join(' · ')}
                  onPointerDown={(ev) => {
                    if (!unlocked) return;
                    if (ev.button !== 0 && ev.pointerType === 'mouse') return;
                    pendingDragRef.current = {
                      assetId: asset.id,
                      pointerId: ev.pointerId,
                      startX: ev.clientX,
                      startY: ev.clientY,
                      started: false,
                    };
                  }}
                  onPointerMove={(ev) => {
                    if (!unlocked) return;
                    const p = pendingDragRef.current;
                    if (!p || p.pointerId !== ev.pointerId || p.started) return;
                    if (Math.hypot(ev.clientX - p.startX, ev.clientY - p.startY) >= 8) {
                      p.started = true;
                      onStartDrag(asset.id, ev.clientX, ev.clientY, ev.pointerId);
                      pendingDragRef.current = null;
                    }
                  }}
                  onPointerUp={(ev) => {
                    if (pendingDragRef.current?.pointerId === ev.pointerId) {
                      pendingDragRef.current = null;
                    }
                  }}
                  onPointerCancel={() => {
                    pendingDragRef.current = null;
                  }}
                  onClick={() => {
                    if (!unlocked) return;
                    onSelectForPlacement(asset.id);
                  }}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border p-2.5 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3d7a55] ${
                    !unlocked
                      ? isGrandfathered
                        ? 'cursor-not-allowed border-dashed border-[#c99746] bg-[#faf2e3] text-[#6d5841]'
                        : 'cursor-not-allowed border-dashed border-[#cfc2ae] bg-[#f4ede2]/80 text-[#7d6c5a]'
                      : isArmed
                        ? 'cursor-pointer border-[#285238] bg-[#e6f1e9] shadow-sm'
                        : 'cursor-pointer border-[#ddd0bc] bg-[#fffdf8] hover:border-[#b79d7c] hover:bg-[#fcf6eb]'
                  }`}
                >
                  <InventoryThumbnail entry={entry} />
                  <div className="flex w-full flex-col gap-0.5">
                    <span
                      className={`line-clamp-2 text-xs font-semibold leading-tight ${
                        unlocked ? 'text-[#432712]' : 'text-[#6c5b49]'
                      }`}
                    >
                      {displayName}
                    </span>
                    <span className="text-[11px] leading-tight text-[#6c4f37] tabular-nums">
                      {LAYER_LABELS_I18N[asset.layer][lang]} · {asset.footprint.widthTiles}×{asset.footprint.depthTiles}
                    </span>
                    {!unlocked && hintText && (
                      <span
                        data-testid={`unlock-hint-${asset.id}`}
                        className="line-clamp-2 text-[10px] font-medium leading-snug text-[#7a5d3d]"
                      >
                        {hintText}
                      </span>
                    )}
                    {statusBits.length > 0 && (
                      <span
                        className={`text-[10px] leading-tight tabular-nums ${
                          isGrandfathered ? 'font-semibold text-[#9a6314]' : 'text-[#7c5f43]'
                        }`}
                      >
                        {statusBits.join(' · ')}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Subtle footer tip */}
      <div className="border-t border-[#dfd1bc] px-4 py-2 text-[11px] text-[#6c4f37]">
        {lang === 'tr'
          ? 'Açık mobilyayı odaya sürükleyin veya tıklayarak yerleştirin.'
          : 'Drag unlocked furniture into the room or click to place it.'}
      </div>
    </aside>
  );
};
