import React, { useCallback, useMemo, useState } from 'react';
import {
  KENNEY_CALIBRATION_PRESET,
  type CalibrationTable,
} from '../game/freePlacementCalibration';
import {
  createCompactDemoScene,
  createShowcaseDemoScene,
} from '../game/freePlacementDemoScene';
import { FREE_ISO_ANGLE_DEG, FREE_ISO_SLOPE } from '../game/freePlacementEngine';
import {
  FreeRoomCanvas,
  type MissingAssetEvent,
  type RenderedItemReport,
} from './FreeRoomCanvas';
import { FreeRoomEditor } from './FreeRoomEditor';
import { KenneyCatalogGallery } from './KenneyCatalogGallery';

export const FreeRoomPreview: React.FC = () => {
  const [viewMode, setViewMode] = useState<'editor' | 'room' | 'gallery'>('editor');
  const [sceneKey, setSceneKey] = useState<'showcase' | 'compact'>('showcase');
  const [showDebugGuides, setShowDebugGuides] = useState<boolean>(true);
  const [useCalibrationPreset, setUseCalibrationPreset] = useState<boolean>(true);
  const [globalScale, setGlobalScale] = useState<number>(1.0);
  const [missingEvents, setMissingEvents] = useState<MissingAssetEvent[]>([]);
  const [report, setReport] = useState<RenderedItemReport[]>([]);

  const layout = useMemo(
    () => (sceneKey === 'showcase' ? createShowcaseDemoScene() : createCompactDemoScene()),
    [sceneKey]
  );

  const calibration = useMemo<CalibrationTable>(
    () =>
      useCalibrationPreset
        ? {
            ...KENNEY_CALIBRATION_PRESET,
            globalScaleMultiplier: globalScale,
          }
        : {
            globalScaleMultiplier: globalScale,
          },
    [globalScale, useCalibrationPreset]
  );

  const handleMissing = useCallback((ev: MissingAssetEvent) => {
    setMissingEvents((prev) => {
      if (prev.some((p) => p.instanceId === ev.instanceId && p.reason === ev.reason)) {
        return prev;
      }
      return [...prev, ev];
    });
  }, []);

  const handleReport = useCallback((next: RenderedItemReport[]) => {
    setReport(next);
  }, []);

  const loadedCount = report.filter((r) => r.urlLoaded).length;

  const modeButtons = (
    <div className="flex items-center gap-1 rounded-lg bg-[#ece0cf] p-0.5 text-xs">
      <button
        type="button"
        onClick={() => setViewMode('editor')}
        aria-pressed={viewMode === 'editor'}
        className={`whitespace-nowrap rounded-md px-2.5 py-1.5 font-semibold transition ${
          viewMode === 'editor'
            ? 'bg-[#fffdf8] text-[#432712] shadow-sm'
            : 'text-[#6c4f37] hover:text-[#432712]'
        }`}
      >
        Editor
      </button>
      <button
        type="button"
        onClick={() => setViewMode('room')}
        aria-pressed={viewMode === 'room'}
        className={`whitespace-nowrap rounded-md px-2.5 py-1.5 font-semibold transition ${
          viewMode === 'room'
            ? 'bg-[#fffdf8] text-[#432712] shadow-sm'
            : 'text-[#6c4f37] hover:text-[#432712]'
        }`}
      >
        Calib
      </button>
      <button
        type="button"
        onClick={() => setViewMode('gallery')}
        aria-pressed={viewMode === 'gallery'}
        className={`whitespace-nowrap rounded-md px-2.5 py-1.5 font-semibold transition ${
          viewMode === 'gallery'
            ? 'bg-[#fffdf8] text-[#432712] shadow-sm'
            : 'text-[#6c4f37] hover:text-[#432712]'
        }`}
      >
        Audit (120)
      </button>
    </div>
  );

  if (viewMode === 'editor') {
    return (
      <div className="h-[100dvh] w-full overflow-hidden">
        <FreeRoomEditor modeSwitchSlot={modeButtons} />
      </div>
    );
  }

  return (
    <div className="h-[100dvh] overflow-y-auto bg-[#e7e0d4] p-4 text-stone-900 sm:p-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 pb-8">
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-300 bg-[#faf7f2] px-4 py-3">
          <div>
            <h1 className="text-base font-semibold tracking-tight text-stone-900 sm:text-lg">
              Free Home Design — Calibration &amp; Catalog Audit
            </h1>
            <p className="text-xs text-stone-600">
              Projection slope {FREE_ISO_SLOPE} ({FREE_ISO_ANGLE_DEG.toFixed(2)}°) ·{' '}
              {viewMode === 'room'
                ? `${layout.gridCols}×${layout.gridRows} grid · ${loadedCount}/${report.length} Kenney PNGs loaded`
                : '120 catalog families · 478 directional entries'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {modeButtons}

            {viewMode === 'room' && (
              <>
                <button
                  type="button"
                  onClick={() => setSceneKey('showcase')}
                  className={`rounded-lg border px-3 py-1.5 font-medium transition ${
                    sceneKey === 'showcase'
                      ? 'border-stone-800 bg-stone-800 text-white'
                      : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  6×6 Showcase
                </button>
                <button
                  type="button"
                  onClick={() => setSceneKey('compact')}
                  className={`rounded-lg border px-3 py-1.5 font-medium transition ${
                    sceneKey === 'compact'
                      ? 'border-stone-800 bg-stone-800 text-white'
                      : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  5×4 Compact
                </button>
                <button
                  type="button"
                  onClick={() => setUseCalibrationPreset((v) => !v)}
                  className={`rounded-lg border px-3 py-1.5 font-medium transition ${
                    useCalibrationPreset
                      ? 'border-emerald-700 bg-emerald-700 text-white'
                      : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  {useCalibrationPreset ? 'Calib: On' : 'Calib: Raw'}
                </button>
                <label className="flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-stone-700">
                  <span>Scale</span>
                  <input
                    type="range"
                    min={0.6}
                    max={1.8}
                    step={0.05}
                    value={globalScale}
                    onChange={(e) => setGlobalScale(Number(e.target.value))}
                    className="w-20"
                  />
                  <span className="w-8 font-mono">{globalScale.toFixed(2)}×</span>
                </label>
              </>
            )}

            <button
              type="button"
              onClick={() => setShowDebugGuides((v) => !v)}
              className={`rounded-lg border px-3 py-1.5 font-medium transition ${
                showDebugGuides
                  ? 'border-sky-700 bg-sky-700 text-white'
                  : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-100'
              }`}
            >
              {showDebugGuides ? 'Hide Guides' : 'Show Guides'}
            </button>
          </div>
        </header>

        {viewMode === 'gallery' ? (
          <KenneyCatalogGallery showGuides={showDebugGuides} />
        ) : (
          <>
            <main className="h-[480px] w-full overflow-hidden rounded-xl border border-stone-300 shadow-sm sm:h-[600px]">
              <FreeRoomCanvas
                layout={layout}
                showDebugGuides={showDebugGuides}
                calibration={calibration}
                onMissingAsset={handleMissing}
                onRenderReport={handleReport}
              />
            </main>

            {missingEvents.length > 0 && (
              <div className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                Missing assets detected:{' '}
                {missingEvents.map((e) => `${e.instanceId} (${e.reason})`).join(', ')}
              </div>
            )}

            <section className="overflow-x-auto rounded-xl border border-stone-300 bg-[#faf7f2] p-3">
              <table className="w-full min-w-[640px] text-left text-xs">
                <thead className="border-b border-stone-300 text-stone-500">
                  <tr>
                    <th className="py-1.5 pr-3">Draw #</th>
                    <th className="py-1.5 pr-3">Instance</th>
                    <th className="py-1.5 pr-3">Asset</th>
                    <th className="py-1.5 pr-3">Layer</th>
                    <th className="py-1.5 pr-3">Dir (Req → Res)</th>
                    <th className="py-1.5 pr-3">Native px</th>
                    <th className="py-1.5 pr-3">Anchor (x,y)</th>
                    <th className="py-1.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200 font-mono text-[11px] text-stone-800">
                  {report.map((row, idx) => (
                    <tr key={row.instanceId}>
                      <td className="py-1 pr-3 text-stone-500">{idx + 1}</td>
                      <td className="py-1 pr-3">{row.instanceId}</td>
                      <td className="py-1 pr-3">{row.assetId}</td>
                      <td className="py-1 pr-3">{row.layer}</td>
                      <td className="py-1 pr-3">
                        {row.requestedDirection} → {row.resolvedDirection ?? '—'}
                        {row.usedFallbackDirection ? ' (fallback)' : ''}
                      </td>
                      <td className="py-1 pr-3">
                        {row.rect ? `${row.rect.nativeWidthPx}×${row.rect.nativeHeightPx}` : '—'}
                      </td>
                      <td className="py-1 pr-3">
                        {row.rect
                          ? `${row.rect.calibration.anchorXRatio}, ${row.rect.calibration.anchorYRatio}`
                          : '—'}
                      </td>
                      <td className="py-1">{row.urlLoaded ? 'loaded' : 'pending/missing'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </>
        )}
      </div>
    </div>
  );
};
