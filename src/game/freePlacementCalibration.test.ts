import assert from 'node:assert/strict';
import test from 'node:test';
import {
  KENNEY_CALIBRATION_PRESET,
  KENNEY_CALIBRATION_TIERS,
  computeRoomShellGeometry,
  computeSpriteRenderRect,
  getKenneyCalibrationSummary,
  makeCalibrationKey,
  resolveSpriteCalibration,
} from './freePlacementCalibration';
import {
  createCompactDemoScene,
  createShowcaseDemoScene,
} from './freePlacementDemoScene';
import {
  FREE_ISO_SLOPE,
  createResponsiveViewport,
  getRotatedFootprint,
  getWallPlacementBounds,
  projectWorldToScreen,
  sortPlacedInstancesForRender,
  validateRoomLayout,
} from './freePlacementEngine';
import { KENNEY_CATALOG, getKenneyAssetById } from './kenneyCatalog';

test('Showcase and compact demo scenes pass validateRoomLayout and include all required categories', () => {
  const showcase = createShowcaseDemoScene();
  const compact = createCompactDemoScene();

  const checkShow = validateRoomLayout(showcase);
  assert.equal(checkShow.valid, true, JSON.stringify(checkShow.errors));

  const checkCompact = validateRoomLayout(compact);
  assert.equal(checkCompact.valid, true, JSON.stringify(checkCompact.errors));

  const categories = new Set(
    showcase.items.map((it) => getKenneyAssetById(it.assetId)?.category).filter(Boolean)
  );
  assert.ok(categories.has('sofas_lounge'));
  assert.ok(categories.has('chairs_stools'));
  assert.ok(categories.has('tables_desks'));
  assert.ok(categories.has('bookcases_shelves') || categories.has('cabinets_storage'));
  assert.ok(categories.has('beds_bedroom'));
  assert.ok(categories.has('plants_decor'));
  assert.ok(categories.has('rugs'));
  assert.ok(categories.has('bathroom')); // wall-mounted mirror/cabinet
  assert.ok(categories.has('tabletop_accessories'));
});

test('Room shell geometry derives strictly from FREE_ISO_SLOPE projection helpers', () => {
  const scene = createShowcaseDemoScene();
  const vp = createResponsiveViewport(scene, 1200, 720);
  const shell = computeRoomShellGeometry(scene, vp, 2.6);

  const f00 = projectWorldToScreen({ x: 0, z: 0, y: 0 }, vp);
  const fC0 = projectWorldToScreen({ x: scene.gridCols, z: 0, y: 0 }, vp);
  const fCR = projectWorldToScreen({ x: scene.gridCols, z: scene.gridRows, y: 0 }, vp);
  const f0R = projectWorldToScreen({ x: 0, z: scene.gridRows, y: 0 }, vp);

  assert.deepEqual(shell.floorPolygon, [f00, fC0, fCR, f0R]);
  // Slope along +X edge must match FREE_ISO_SLOPE
  const edgeSlope = (fC0.y - f00.y) / (fC0.x - f00.x);
  assert.ok(Math.abs(edgeSlope - FREE_ISO_SLOPE) < 1e-9);

  // Back wall bases share exact vertices with floor polygon
  assert.deepEqual(shell.backLeftWallPolygon[0], f00);
  assert.deepEqual(shell.backLeftWallPolygon[1], f0R);
  assert.deepEqual(shell.backRightWallPolygon[0], f00);
  assert.deepEqual(shell.backRightWallPolygon[1], fC0);
});

test('Sprite render rects preserve exact PNG aspect ratio across scales and overrides', () => {
  const scene = createShowcaseDemoScene();
  const sofaInst = scene.items.find((i) => i.instanceId === 'sofa_1')!;
  const sofaAsset = getKenneyAssetById('loungeSofa')!;
  const meta = sofaAsset.renderMeta[sofaInst.direction]!;
  const expectedAspect = meta.widthPx / meta.heightPx;

  for (const [vw, vh, globalScale] of [
    [1440, 900, 1],
    [390, 844, 1],
    [1024, 768, 1.35],
  ] as const) {
    const vp = createResponsiveViewport(scene, vw, vh);
    const rect = computeSpriteRenderRect(sofaInst, sofaAsset, sofaInst.direction, vp, {
      calibration: { globalScaleMultiplier: globalScale },
    })!;
    assert.ok(rect);
    assert.ok(Math.abs(rect.width / rect.height - expectedAspect) < 1e-9);
    assert.equal(rect.nativeWidthPx, meta.widthPx);
    assert.equal(rect.nativeHeightPx, meta.heightPx);
  }
});

test('Calibration override precedence: per-asset+direction > per-asset > catalog default', () => {
  const sofa = getKenneyAssetById('loungeSofa')!;
  const dirKey = makeCalibrationKey('loungeSofa', 'SW');

  const resolvedSE = resolveSpriteCalibration(sofa, 'SE', {
    globalScaleMultiplier: 1.2,
    byAsset: { loungeSofa: { anchorYRatio: 0.92, offsetPxY: -4 } },
    byAssetDir: { [dirKey]: { anchorYRatio: 0.85, scaleMultiplier: 1.1, offsetPxX: 6 } },
  });
  assert.equal(resolvedSE.anchorYRatio, 0.92);
  assert.equal(resolvedSE.offsetPxY, -4);
  assert.ok(Math.abs(resolvedSE.scaleMultiplier - 1.2) < 1e-9);

  const resolvedSW = resolveSpriteCalibration(sofa, 'SW', {
    globalScaleMultiplier: 1.2,
    byAsset: { loungeSofa: { anchorYRatio: 0.92, offsetPxY: -4 } },
    byAssetDir: { [dirKey]: { anchorYRatio: 0.85, scaleMultiplier: 1.1, offsetPxX: 6 } },
  });
  assert.equal(resolvedSW.anchorYRatio, 0.85);
  assert.equal(resolvedSW.offsetPxX, 6);
  assert.equal(resolvedSW.offsetPxY, -4); // inherited from byAsset
  assert.ok(Math.abs(resolvedSW.scaleMultiplier - 1.32) < 1e-9);
});

test('Demo scene depth sorting preserves rug < wall < floor+tabletop < ceiling order', () => {
  const scene = createShowcaseDemoScene();
  const ordered = sortPlacedInstancesForRender(scene);
  const ids = ordered.map((i) => i.instanceId);

  assert.equal(ids[0], 'rug_main');
  assert.equal(ids[ids.length - 1], 'fan_1');

  const deskIdx = ids.indexOf('desk_1');
  const laptopIdx = ids.indexOf('laptop_1');
  const lampIdx = ids.indexOf('desk_lamp_1');
  assert.ok(laptopIdx > deskIdx && laptopIdx <= deskIdx + 2);
  assert.ok(lampIdx > deskIdx && lampIdx <= deskIdx + 2);

  const coffeeIdx = ids.indexOf('coffee_table_1');
  const booksIdx = ids.indexOf('books_1');
  assert.equal(booksIdx, coffeeIdx + 1);
});

test('tabletopSurfacePx calibration positions tabletop children relative to parent base without stretching', () => {
  const scene = createShowcaseDemoScene();
  const vp = createResponsiveViewport(scene, 1280, 720);
  const desk = scene.items.find((i) => i.instanceId === 'desk_1')!;
  const laptop = scene.items.find((i) => i.instanceId === 'laptop_1')!;
  const deskAsset = getKenneyAssetById('desk')!;
  const laptopAsset = getKenneyAssetById('laptop')!;

  const rawRect = computeSpriteRenderRect(laptop, laptopAsset, laptop.direction, vp)!;
  const calRect = computeSpriteRenderRect(laptop, laptopAsset, laptop.direction, vp, {
    parentInstance: desk,
    parentAsset: deskAsset,
    calibration: { byAsset: { desk: { tabletopSurfacePx: 50 } } },
  })!;

  const baseAnchor = projectWorldToScreen({ x: laptop.x, z: laptop.z, y: 0 }, vp);
  assert.ok(Math.abs(calRect.anchorScreenY - (baseAnchor.y - 50 * vp.scale)) < 1e-9);
  assert.ok(calRect.anchorScreenY > rawRect.anchorScreenY); // visually lower than provisional y=0.9*104
  assert.ok(
    Math.abs(calRect.width / calRect.height - laptopAsset.renderMeta.SE!.widthPx / laptopAsset.renderMeta.SE!.heightPx) <
      1e-9
  );
});

test('KENNEY_CALIBRATION_PRESET preserves aspect ratios and applies uniform scale + hub anchor', () => {
  const scene = createShowcaseDemoScene();
  const vp = createResponsiveViewport(scene, 1440, 900);
  const byId = new Map(scene.items.map((it) => [it.instanceId, it]));

  for (const inst of scene.items) {
    const asset = getKenneyAssetById(inst.assetId)!;
    const meta = asset.renderMeta[inst.direction]!;
    const parentInstance = inst.parentInstanceId ? byId.get(inst.parentInstanceId) : undefined;
    const parentAsset = parentInstance ? getKenneyAssetById(parentInstance.assetId) : undefined;

    const rect = computeSpriteRenderRect(inst, asset, inst.direction, vp, {
      calibration: KENNEY_CALIBRATION_PRESET,
      parentInstance,
      parentAsset,
    })!;
    assert.ok(rect);
    assert.ok(
      Math.abs(rect.width / rect.height - meta.widthPx / meta.heightPx) < 1e-9,
      `Aspect ratio drifted for ${inst.instanceId}`
    );
    assert.ok(rect.calibration.anchorXRatio >= 0 && rect.calibration.anchorXRatio <= 1);
    assert.ok(rect.calibration.anchorYRatio >= 0 && rect.calibration.anchorYRatio <= 1);
  }

  // Verify tabletop lift scales identically with parent uniform scaleMultiplier
  const desk = byId.get('desk_1')!;
  const deskAsset = getKenneyAssetById('desk')!;
  const laptop = byId.get('laptop_1')!;
  const laptopAsset = getKenneyAssetById('laptop')!;
  const deskScale = KENNEY_CALIBRATION_PRESET.byAsset!.desk.scaleMultiplier!;
  const deskLift = KENNEY_CALIBRATION_PRESET.byAsset!.desk.tabletopSurfacePx!;
  const lapRect = computeSpriteRenderRect(laptop, laptopAsset, laptop.direction, vp, {
    calibration: KENNEY_CALIBRATION_PRESET,
    parentInstance: desk,
    parentAsset: deskAsset,
  })!;
  const lapBase = projectWorldToScreen({ x: laptop.x, z: laptop.z, y: 0 }, vp);
  assert.ok(Math.abs(lapRect.anchorScreenY - (lapBase.y - deskLift * deskScale * vp.scale)) < 1e-9);

  // Verify ceilingFan uses hub center anchor (~0.52) rather than top blade edge (0)
  const fan = byId.get('fan_1')!;
  const fanAsset = getKenneyAssetById('ceilingFan')!;
  const fanCal = resolveSpriteCalibration(fanAsset, fan.direction, KENNEY_CALIBRATION_PRESET);
  assert.ok(fanCal.anchorYRatio > 0.45 && fanCal.anchorYRatio < 0.6);
});

test('Phase 4.5.2: All 120 families / 478 directional entries preserve aspect ratio, valid anchors, and tier counts', () => {
  const summary = getKenneyCalibrationSummary();
  assert.equal(summary.total, 120);
  assert.equal(summary.full + summary.partial + summary.provisional, 120);
  assert.equal(summary.full, 34);
  assert.equal(summary.partial, 61);
  assert.equal(summary.provisional, 25);
  assert.equal(summary.directionalOverrides, 20);
  assert.ok(summary.withTabletopSurfacePx >= 25);

  const vp = createResponsiveViewport({ gridCols: 6, gridRows: 6 }, 1280, 720);
  let checkedDirs = 0;

  for (const asset of KENNEY_CATALOG) {
    assert.ok(KENNEY_CALIBRATION_PRESET.byAsset?.[asset.id], `Missing preset for ${asset.id}`);
    assert.ok(KENNEY_CALIBRATION_TIERS[asset.id], `Missing tier for ${asset.id}`);

    const assetCal = KENNEY_CALIBRATION_PRESET.byAsset![asset.id];
    if (assetCal.tabletopSurfacePx !== undefined) {
      assert.equal(
        asset.supportsTabletop,
        true,
        `${asset.id} defines tabletopSurfacePx but supportsTabletop is false`
      );
      assert.ok(assetCal.tabletopSurfacePx > 0 && Number.isFinite(assetCal.tabletopSurfacePx));
    }

    for (const dir of asset.availableDirections) {
      const meta = asset.renderMeta[dir]!;
      const cal = resolveSpriteCalibration(asset, dir, KENNEY_CALIBRATION_PRESET);
      assert.ok(cal.anchorXRatio >= 0 && cal.anchorXRatio <= 1, `anchorX out of bounds: ${asset.id}:${dir}`);
      assert.ok(cal.anchorYRatio >= 0 && cal.anchorYRatio <= 1, `anchorY out of bounds: ${asset.id}:${dir}`);
      assert.ok(cal.scaleMultiplier > 0 && Number.isFinite(cal.scaleMultiplier));

      const rect = computeSpriteRenderRect(
        { instanceId: 't', assetId: asset.id, direction: dir, x: 2, z: 2, addedAt: 0 },
        asset,
        dir,
        vp,
        { calibration: KENNEY_CALIBRATION_PRESET }
      )!;
      assert.ok(rect);
      assert.ok(
        Math.abs(rect.width / rect.height - meta.widthPx / meta.heightPx) < 1e-9,
        `Aspect ratio mismatch on ${asset.id}:${dir}`
      );
      checkedDirs++;
    }
  }

  assert.equal(checkedDirs, 478);
});

test('Phase 4.5.2: Verified orientation corrections, asymmetric corners, and wall-span conventions hold', () => {
  // SE along +X (beds, toilets, computerMouse)
  for (const id of ['bedSingle', 'bedBunk', 'toilet', 'toiletSquare', 'computerMouse', 'loungeChairRelax']) {
    const asset = getKenneyAssetById(id)!;
    const se = getRotatedFootprint(asset, 'SE');
    const sw = getRotatedFootprint(asset, 'SW');
    assert.ok(se.widthX > se.depthZ, `${id} SE should extend along +X`);
    assert.ok(sw.depthZ > sw.widthX, `${id} SW should swap to +Z`);
  }

  // SE along +Z (sofas, tables, benches, bathtub, rugs, wide TVs/screens, bookcases, bars)
  for (const id of [
    'loungeSofa',
    'loungeDesignSofa',
    'loungeDesignChair',
    'desk',
    'table',
    'tableCloth',
    'tableGlass',
    'tableCross',
    'tableCrossCloth',
    'tableCoffee',
    'tableCoffeeGlass',
    'sideTable',
    'sideTableDrawers',
    'bookcaseClosed',
    'bookcaseClosedWide',
    'cabinetTelevision',
    'bench',
    'benchCushion',
    'bathtub',
    'kitchenBar',
    'kitchenBarEnd',
    'kitchenFridge',
    'kitchenFridgeLarge',
    'rugRectangle',
    'rugDoormat',
    'rugRounded',
    'computerScreen',
    'computerKeyboard',
    'televisionModern',
    'pillowLong',
  ]) {
    const asset = getKenneyAssetById(id)!;
    const se = getRotatedFootprint(asset, 'SE');
    const sw = getRotatedFootprint(asset, 'SW');
    assert.ok(se.depthZ > se.widthX, `${id} SE should extend along +Z`);
    assert.ok(sw.widthX > sw.depthZ, `${id} SW should swap to +X`);
  }

  // Asymmetric corner families provide explicit per-direction overrides for all available directions
  for (const id of ['deskCorner', 'loungeDesignSofaCorner', 'loungeSofaCorner', 'showerRound']) {
    const asset = getKenneyAssetById(id)!;
    for (const dir of asset.availableDirections) {
      assert.ok(
        KENNEY_CALIBRATION_PRESET.byAssetDir?.[makeCalibrationKey(id, dir)],
        `Missing directional override for asymmetric corner ${id}:${dir}`
      );
    }
  }

  // Wall assets preserve widthTiles = wall span convention
  const mirror = getKenneyAssetById('bathroomMirror')!;
  const wb = getWallPlacementBounds({ x: 0, z: 1.5, elevation: 1.0, direction: 'SE' }, mirror)!;
  assert.equal(wb.wallSide, 'back_left');
  assert.equal(wb.span, mirror.footprint.widthTiles);
  assert.equal(wb.thickness, mirror.footprint.depthTiles);

  // Showcase ceiling fan sprite bounding box does not overlap bed_1 on screen at 1440x900
  const showcase = createShowcaseDemoScene();
  const vp = createResponsiveViewport(showcase, 1440, 900);
  const bed = showcase.items.find((i) => i.instanceId === 'bed_1')!;
  const fan = showcase.items.find((i) => i.instanceId === 'fan_1')!;
  const bedRect = computeSpriteRenderRect(bed, getKenneyAssetById('bedSingle')!, bed.direction, vp, {
    calibration: KENNEY_CALIBRATION_PRESET,
  })!;
  const fanRect = computeSpriteRenderRect(fan, getKenneyAssetById('ceilingFan')!, fan.direction, vp, {
    calibration: KENNEY_CALIBRATION_PRESET,
  })!;
  const boxesOverlap =
    fanRect.left < bedRect.left + bedRect.width &&
    fanRect.left + fanRect.width > bedRect.left &&
    fanRect.top < bedRect.top + bedRect.height &&
    fanRect.top + fanRect.height > bedRect.top;
  assert.equal(boxesOverlap, false, 'fan_1 sprite rect should not overlap bed_1 sprite rect');
});

