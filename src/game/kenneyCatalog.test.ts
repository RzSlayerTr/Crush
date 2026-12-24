import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  KENNEY_DIRECTIONS,
  type AssetCategory,
  type AssetRole,
  type PlacementLayer,
} from './freePlacementTypes';
import {
  KENNEY_ASSET_DIR,
  KENNEY_CATALOG,
  KENNEY_DUPLICATE_FILE_ALIASES,
  KENNEY_EXCLUDED_STRUCTURAL_IDS,
  KENNEY_INCOMPLETE_FAMILIES,
  getKenneyAssetById,
  getKenneyAssetsByCategory,
  getKenneyAssetsByRole,
  getKenneyCanonicalFilename,
  getKenneyCatalogStats,
} from './kenneyCatalog';

const VALID_CATEGORIES = new Set<AssetCategory>([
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
]);

const VALID_ROLES = new Set<Exclude<AssetRole, 'structural'>>([
  'furniture',
  'decoration',
  'tabletop',
  'wall_ceiling',
  'appliance',
]);

const VALID_LAYERS = new Set<PlacementLayer>([
  'floor',
  'rug',
  'wall',
  'tabletop',
  'ceiling',
]);

function readPngDimensions(filePath: string): { width: number; height: number } {
  const buf = fs.readFileSync(filePath);
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  assert.ok(buf.length >= 24 && buf.subarray(0, 8).equals(sig), `Invalid PNG: ${filePath}`);
  assert.equal(buf.toString('ascii', 12, 16), 'IHDR', `Missing IHDR: ${filePath}`);
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

function sha256File(filePath: string): string {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

test('Every Kenney catalog asset references real PNG files with exact IHDR dimensions', () => {
  const diskFiles = new Set(
    fs.readdirSync(KENNEY_ASSET_DIR).filter((f) => f.toLowerCase().endsWith('.png'))
  );
  assert.equal(diskFiles.size, 558, 'Expected all 558 uploaded PNG files intact on disk');

  const seenIds = new Set<string>();
  const referencedUniqueFiles = new Set<string>();

  for (const asset of KENNEY_CATALOG) {
    assert.ok(!seenIds.has(asset.id), `Duplicate asset id: ${asset.id}`);
    seenIds.add(asset.id);
    assert.ok(asset.availableDirections.length > 0, `${asset.id} has no directions`);

    // Ensure availableDirections + missingDirections partition all 4 canonical directions cleanly
    const combined = new Set([...asset.availableDirections, ...asset.missingDirections]);
    assert.equal(combined.size, 4, `${asset.id} direction partition mismatch`);
    for (const d of KENNEY_DIRECTIONS) {
      assert.ok(combined.has(d), `${asset.id} missing classification for ${d}`);
    }

    for (const dir of asset.availableDirections) {
      const meta = asset.renderMeta[dir];
      assert.ok(meta, `Missing renderMeta for ${asset.id}_${dir}`);
      assert.ok(diskFiles.has(meta.filename), `Referenced file missing on disk: ${meta.filename}`);
      assert.ok(meta.widthPx > 0 && meta.heightPx > 0, `Invalid dimensions for ${asset.id}_${dir}`);
      assert.ok(meta.anchorXRatio >= 0 && meta.anchorXRatio <= 1);
      assert.ok(meta.anchorYRatio >= 0 && meta.anchorYRatio <= 1);
      assert.equal(meta.provisional, true, `${asset.id}_${dir} anchor should stay provisional`);

      const actual = readPngDimensions(path.join(KENNEY_ASSET_DIR, meta.filename));
      assert.equal(meta.widthPx, actual.width, `${asset.id}_${dir} width mismatch`);
      assert.equal(meta.heightPx, actual.height, `${asset.id}_${dir} height mismatch`);

      referencedUniqueFiles.add(meta.filename);
    }

    for (const missingDir of asset.missingDirections) {
      assert.equal(
        asset.renderMeta[missingDir],
        undefined,
        `${asset.id} should not define renderMeta for missing direction ${missingDir}`
      );
    }
  }

  // 120 families * 4 - 2 missing bath dirs - 3 canonical alias deduplications = 475 unique PNG files
  assert.equal(KENNEY_CATALOG.length, 120);
  assert.equal(referencedUniqueFiles.size, 475);
});

test('Incomplete bathroom cabinet families and SHA-256 duplicate aliases are handled accurately', () => {
  const bathCab = getKenneyAssetById('bathroomCabinet');
  assert.ok(bathCab);
  assert.deepEqual(bathCab.availableDirections, ['NE', 'NW', 'SE']);
  assert.deepEqual(bathCab.missingDirections, ['SW']);
  assert.deepEqual(KENNEY_INCOMPLETE_FAMILIES.bathroomCabinet, ['SW']);

  const bathDrawer = getKenneyAssetById('bathroomCabinetDrawer');
  assert.ok(bathDrawer);
  assert.deepEqual(bathDrawer.availableDirections, ['NW', 'SE', 'SW']);
  assert.deepEqual(bathDrawer.missingDirections, ['NE']);
  assert.deepEqual(KENNEY_INCOMPLETE_FAMILIES.bathroomCabinetDrawer, ['NE']);

  // Every alias pair must exist on disk and be byte-for-byte identical via SHA-256
  const aliasEntries = Object.entries(KENNEY_DUPLICATE_FILE_ALIASES);
  assert.equal(aliasEntries.length, 3);
  for (const [redundantFile, canonicalFile] of aliasEntries) {
    const redundantPath = path.join(KENNEY_ASSET_DIR, redundantFile);
    const canonicalPath = path.join(KENNEY_ASSET_DIR, canonicalFile);
    assert.ok(fs.existsSync(redundantPath), `Preserved redundant file missing: ${redundantFile}`);
    assert.ok(fs.existsSync(canonicalPath), `Canonical file missing: ${canonicalFile}`);
    assert.equal(
      sha256File(redundantPath),
      sha256File(canonicalPath),
      `Alias pair not byte-identical: ${redundantFile} vs ${canonicalFile}`
    );
  }

  // Confirm catalog canonical lookups point to the canonical deduplicated files
  assert.equal(
    getKenneyCanonicalFilename('kitchenCabinetUpperDouble', 'NE'),
    'kitchenCabinetUpper_NE.png'
  );
  assert.equal(
    getKenneyCanonicalFilename('kitchenCabinetUpperDouble', 'NW'),
    'kitchenCabinetUpper_NW.png'
  );
  assert.equal(getKenneyCanonicalFilename('plantSmall2', 'SE'), 'plantSmall2_NE.png');
});

test('Structural shell elements are excluded and 100% of disk families are accounted for', () => {
  const excludedSet = new Set(KENNEY_EXCLUDED_STRUCTURAL_IDS);
  assert.equal(excludedSet.size, 20);

  for (const asset of KENNEY_CATALOG) {
    assert.equal(
      excludedSet.has(asset.id),
      false,
      `Structural asset leaked into catalog: ${asset.id}`
    );
    assert.notEqual(asset.role as string, 'structural');
  }

  const diskFamilies = new Set(
    fs
      .readdirSync(KENNEY_ASSET_DIR)
      .filter((f) => f.endsWith('.png'))
      .map((f) => f.replace(/_(NE|NW|SE|SW)\.png$/, ''))
  );
  assert.equal(diskFamilies.size, 140);
  assert.equal(KENNEY_CATALOG.length + excludedSet.size, diskFamilies.size);
  for (const fam of diskFamilies) {
    assert.ok(
      Boolean(getKenneyAssetById(fam)) || excludedSet.has(fam),
      `Unaccounted disk family: ${fam}`
    );
  }
});

test('All catalog metadata (names, categories, roles, layers, provisional footprints) are valid', () => {
  for (const asset of KENNEY_CATALOG) {
    assert.ok(asset.name.tr.trim().length > 0, `${asset.id} missing TR name`);
    assert.ok(asset.name.en.trim().length > 0, `${asset.id} missing EN name`);
    assert.ok(VALID_CATEGORIES.has(asset.category), `${asset.id} invalid category: ${asset.category}`);
    assert.ok(VALID_ROLES.has(asset.role), `${asset.id} invalid role: ${asset.role}`);
    assert.ok(VALID_LAYERS.has(asset.layer), `${asset.id} invalid layer: ${asset.layer}`);
    assert.ok(asset.roomTags.length > 0, `${asset.id} missing roomTags`);
    assert.ok(asset.footprint.widthTiles > 0 && asset.footprint.depthTiles > 0 && asset.footprint.heightTiles > 0);
    assert.equal(asset.footprint.provisional, true, `${asset.id} footprint should be marked provisional`);
    assert.equal(asset.calibrationStatus, 'provisional');

    if (asset.role === 'tabletop') {
      assert.equal(asset.layer, 'tabletop');
      assert.equal(asset.canPlaceIndependently, false);
    } else {
      assert.equal(asset.canPlaceIndependently, true);
    }
  }

  // Every one of the 14 categories must have at least 1 asset
  for (const cat of VALID_CATEGORIES) {
    assert.ok(getKenneyAssetsByCategory(cat).length > 0, `Category empty: ${cat}`);
  }

  // Stats helper matches direct counts
  const stats = getKenneyCatalogStats();
  assert.equal(stats.totalAssets, 120);
  assert.equal(stats.excludedStructuralCount, 20);
  assert.equal(stats.totalDirectionEntries, 478);
  assert.equal(stats.uniqueReferencedFileCount, 475);
  assert.equal(stats.duplicateAliasesCount, 3);
  assert.equal(stats.incompleteFamiliesCount, 2);
  assert.equal(stats.provisionalCount, 120);
  assert.equal(
    getKenneyAssetsByRole('furniture').length +
      getKenneyAssetsByRole('decoration').length +
      getKenneyAssetsByRole('tabletop').length +
      getKenneyAssetsByRole('wall_ceiling').length +
      getKenneyAssetsByRole('appliance').length,
    120
  );
});
