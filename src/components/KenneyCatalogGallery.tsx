import React, { useEffect, useMemo, useState } from 'react';
import {
  KENNEY_CALIBRATION_PRESET,
  KENNEY_CALIBRATION_TIERS,
  getKenneyCalibrationSummary,
  resolveSpriteCalibration,
} from '../game/freePlacementCalibration';
import { getRotatedFootprint } from '../game/freePlacementEngine';
import {
  KENNEY_DIRECTIONS,
  type AssetCategory,
  type KenneyAssetDef,
  type KenneyDirection,
} from '../game/freePlacementTypes';
import { KENNEY_CATALOG } from '../game/kenneyCatalog';
import { getCachedKenneyAssetUrl, loadKenneyAssetUrl } from './kenneyAssetUrls';

const CATEGORY_ORDER: readonly AssetCategory[] = [
  'sofas_lounge',
  'chairs_stools',
  'tables_desks',
  'beds_bedroom',
  'cabinets_storage',
  'bookcases_shelves',
  'rugs',
  'floor_lighting',
  'wall_ceiling_lighting',
  'plants_decor',
  'kitchen',
  'bathroom',
  'laundry',
  'tabletop_accessories',
];

const TIER_STYLES = {
  full: 'border-emerald-300 bg-emerald-50 text-emerald-800',
  partial: 'border-sky-300 bg-sky-50 text-sky-800',
  provisional: 'border-amber-300 bg-amber-50 text-amber-800',
} as const;

interface DirectionTileProps {
  asset: KenneyAssetDef;
  direction: KenneyDirection;
  showGuides: boolean;
}

const DirectionTile: React.FC<DirectionTileProps> = ({ asset, direction, showGuides }) => {
  const meta = asset.renderMeta[direction];
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  const url = meta ? (loadedUrl ?? getCachedKenneyAssetUrl(asset.id, direction) ?? null) : null;

  useEffect(() => {
    if (!meta || getCachedKenneyAssetUrl(asset.id, direction)) return;
    let cancelled = false;
    void loadKenneyAssetUrl(asset.id, direction).then((next) => {
      if (!cancelled && next) setLoadedUrl(next);
    });
    return () => {
      cancelled = true;
    };
  }, [asset.id, direction, meta]);

  if (!meta) {
    return (
      <div className="flex h-24 flex-col items-center justify-center rounded-lg border border-dashed border-stone-300 bg-stone-100/70 text-[10px] text-stone-400">
        <span className="font-mono font-semibold">{direction}</span>
        <span>missing</span>
      </div>
    );
  }

  const cal = resolveSpriteCalibration(asset, direction, KENNEY_CALIBRATION_PRESET);
  const rot = getRotatedFootprint(asset, direction);
  const maxDim = 72;
  const fitScale = Math.min(maxDim / meta.widthPx, maxDim / meta.heightPx, 1.5);
  const drawW = meta.widthPx * fitScale;
  const drawH = meta.heightPx * fitScale;

  return (
    <div className="flex flex-col items-center gap-1 rounded-lg border border-stone-200 bg-white/90 p-1.5">
      <div className="relative flex h-20 w-full items-center justify-center overflow-hidden rounded bg-[#efe9df]">
        {url && (
          <div className="relative" style={{ width: drawW, height: drawH }}>
            <img
              src={url}
              alt={`${asset.name.en} ${direction}`}
              draggable={false}
              className="block h-full w-full object-contain"
            />
            {showGuides && (
              <>
                <div className="pointer-events-none absolute inset-0 border border-dashed border-sky-600/70" />
                <div
                  className="pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2"
                  style={{
                    left: `${cal.anchorXRatio * 100}%`,
                    top: `${cal.anchorYRatio * 100}%`,
                  }}
                >
                  <span className="absolute left-0 right-0 top-1/2 h-[1.5px] -translate-y-1/2 bg-red-600" />
                  <span className="absolute bottom-0 top-0 left-1/2 w-[1.5px] -translate-x-1/2 bg-red-600" />
                </div>
              </>
            )}
          </div>
        )}
      </div>
      <div className="flex w-full items-center justify-between font-mono text-[9px] leading-tight text-stone-600">
        <span className="font-semibold text-stone-800">{direction}</span>
        <span>
          {meta.widthPx}×{meta.heightPx}
        </span>
      </div>
      <div className="flex w-full items-center justify-between font-mono text-[9px] leading-tight text-stone-500">
        <span>
          fp {rot.widthX}×{rot.depthZ}
        </span>
        <span>
          {cal.anchorXRatio.toFixed(2)},{cal.anchorYRatio.toFixed(2)}
        </span>
      </div>
    </div>
  );
};

export interface KenneyCatalogGalleryProps {
  showGuides: boolean;
}

export const KenneyCatalogGallery: React.FC<KenneyCatalogGalleryProps> = ({ showGuides }) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | AssetCategory>('sofas_lounge');
  const [selectedTier, setSelectedTier] = useState<'all' | 'full' | 'partial' | 'provisional'>('all');
  const [search, setSearch] = useState('');

  const summary = useMemo(() => getKenneyCalibrationSummary(), []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return KENNEY_CATALOG.filter((asset) => {
      if (selectedCategory !== 'all' && asset.category !== selectedCategory) return false;
      const tier = KENNEY_CALIBRATION_TIERS[asset.id] ?? 'provisional';
      if (selectedTier !== 'all' && tier !== selectedTier) return false;
      if (q && !asset.id.toLowerCase().includes(q) && !asset.name.en.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [selectedCategory, selectedTier, search]);

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-300 bg-[#faf7f2] px-4 py-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-stone-800">
            Showing {filtered.length}/{summary.total} families
          </span>
          <span className={`rounded border px-2 py-0.5 font-mono ${TIER_STYLES.full}`}>
            full: {summary.full}
          </span>
          <span className={`rounded border px-2 py-0.5 font-mono ${TIER_STYLES.partial}`}>
            partial: {summary.partial}
          </span>
          <span className={`rounded border px-2 py-0.5 font-mono ${TIER_STYLES.provisional}`}>
            provisional: {summary.provisional}
          </span>
          <span className="rounded border border-stone-300 bg-white px-2 py-0.5 font-mono text-stone-600">
            tabletopPx: {summary.withTabletopSurfacePx}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by category"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value as 'all' | AssetCategory)}
            className="rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs text-stone-800"
          >
            <option value="all">All categories (120)</option>
            {CATEGORY_ORDER.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by calibration tier"
            value={selectedTier}
            onChange={(e) =>
              setSelectedTier(e.target.value as 'all' | 'full' | 'partial' | 'provisional')
            }
            className="rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs text-stone-800"
          >
            <option value="all">All tiers</option>
            <option value="full">full</option>
            <option value="partial">partial</option>
            <option value="provisional">provisional</option>
          </select>
          <input
            type="search"
            aria-label="Search asset ID or name"
            placeholder="Search ID…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-36 rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs text-stone-800"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {filtered.map((asset) => {
          const tier = KENNEY_CALIBRATION_TIERS[asset.id] ?? 'provisional';
          const cal = resolveSpriteCalibration(asset, 'SE', KENNEY_CALIBRATION_PRESET);
          return (
            <article
              key={asset.id}
              data-asset-card={asset.id}
              className="flex flex-col gap-2 rounded-xl border border-stone-300 bg-[#faf7f2] p-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-mono text-xs font-semibold text-stone-900">{asset.id}</h2>
                  <p className="text-[11px] text-stone-600">
                    {asset.name.en} · {asset.layer}
                    {asset.supportsTabletop ? ' · supports tabletop' : ''}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                  <span className="rounded border border-stone-300 bg-white px-1.5 py-0.5 text-stone-700">
                    scale {cal.scaleMultiplier.toFixed(2)}×
                  </span>
                  {cal.tabletopSurfacePx !== undefined && (
                    <span className="rounded border border-teal-300 bg-teal-50 px-1.5 py-0.5 text-teal-800">
                      top {cal.tabletopSurfacePx}px
                    </span>
                  )}
                  <span className={`rounded border px-1.5 py-0.5 ${TIER_STYLES[tier]}`}>
                    {tier}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {KENNEY_DIRECTIONS.map((dir) => (
                  <DirectionTile
                    key={dir}
                    asset={asset}
                    direction={dir}
                    showGuides={showGuides}
                  />
                ))}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
