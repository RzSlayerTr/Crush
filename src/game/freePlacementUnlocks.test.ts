import test from 'node:test';
import assert from 'node:assert/strict';
import { FURNITURE_CATALOG, LEVELS } from './catalog';
import { BONUS_LEVELS } from './challenges';
import {
  FURNITURE_UNLOCK_REGISTRY,
  deriveUnlockedKenneyAssets,
  getFurnitureUnlockEntry,
  getLegacySlotUnlockMapping,
  getNewlyUnlockedKenneyAssets,
  getProxyUnlockEntries,
  getStarterKitAssetIds,
  getUnlockSourceDistribution,
  validateFurnitureUnlockRegistry,
} from './freePlacementUnlocks';
import { KENNEY_CATALOG } from './kenneyCatalog';
import { ACHIEVEMENTS, STAR_MILESTONES } from './progression';
import { createDefaultProgress } from './storage';

test('registry maps all 120 Kenney asset families with zero duplicates, orphans, or bad references', () => {
  const validation = validateFurnitureUnlockRegistry();
  assert.equal(
    validation.valid,
    true,
    `Registry validation failed:\n${validation.errors.join('\n')}`
  );
  assert.equal(FURNITURE_UNLOCK_REGISTRY.length, 120);
  assert.equal(KENNEY_CATALOG.length, 120);

  const uniqueAssets = new Set(FURNITURE_UNLOCK_REGISTRY.map((entry) => entry.assetId));
  assert.equal(uniqueAssets.size, 120);

  for (const entry of FURNITURE_UNLOCK_REGISTRY) {
    assert.ok(entry.unlockHint.en.trim().length > 0);
    assert.ok(entry.unlockHint.tr.trim().length > 0);
    // Legacy slot IDs and Kenney asset IDs must remain distinct namespaces.
    if (entry.source.kind === 'legacy_slot') {
      assert.notEqual(entry.assetId, entry.source.slotId);
    }
  }
});

test('unlock distribution exactly matches approved Phase 5.2A counts across all six sources', () => {
  const dist = getUnlockSourceDistribution();
  assert.deepEqual(dist, {
    starter: 12,
    legacy_slot: 39,
    star_milestone: 26,
    bonus_level: 16,
    level_clear: 24,
    achievement: 3,
  });
  assert.equal(getStarterKitAssetIds().length, 12);
  assert.equal(getLegacySlotUnlockMapping().size, FURNITURE_CATALOG.length);

  // Every real mini-boss, house boss, star milestone, and bonus level is represented.
  const usedBossLevels = new Set(
    FURNITURE_UNLOCK_REGISTRY.filter((e) => e.source.kind === 'level_clear').map((e) =>
      e.source.kind === 'level_clear' ? e.source.levelId : -1
    )
  );
  const realBossLevels = LEVELS.filter((l) => l.isBoss || l.isMiniBoss).map((l) => l.id);
  assert.equal(usedBossLevels.size, realBossLevels.length);
  for (const id of realBossLevels) assert.equal(usedBossLevels.has(id), true);

  const usedMilestones = new Set(
    FURNITURE_UNLOCK_REGISTRY.filter((e) => e.source.kind === 'star_milestone').map((e) =>
      e.source.kind === 'star_milestone' ? e.source.milestoneId : ''
    )
  );
  assert.equal(usedMilestones.size, STAR_MILESTONES.length);

  const usedBonuses = new Set(
    FURNITURE_UNLOCK_REGISTRY.filter((e) => e.source.kind === 'bonus_level').map((e) =>
      e.source.kind === 'bonus_level' ? e.source.bonusId : -1
    )
  );
  assert.equal(usedBonuses.size, BONUS_LEVELS.length);

  const validAchievements = new Set(ACHIEVEMENTS.map((a) => a.id));
  for (const entry of FURNITURE_UNLOCK_REGISTRY) {
    if (entry.source.kind === 'achievement') {
      assert.equal(validAchievements.has(entry.source.achievementId), true);
    }
  }
});

test('fresh profile unlocks only the 12 starter items and leaves kitchen/beds/bathroom/laundry locked', () => {
  const fresh = createDefaultProgress();
  const snap = deriveUnlockedKenneyAssets(fresh);

  assert.equal(snap.unlockedIds.size, 12);
  assert.equal(snap.countsByCategory.kitchen.unlocked, 0);
  assert.equal(snap.countsByCategory.kitchen.total, 19);
  assert.equal(snap.countsByCategory.bathroom.unlocked, 0);
  assert.equal(snap.countsByCategory.bathroom.total, 10);
  assert.equal(snap.countsByCategory.laundry.unlocked, 0);
  assert.equal(snap.countsByCategory.laundry.total, 3);
  assert.equal(snap.countsByCategory.beds_bedroom.unlocked, 0);
  assert.equal(snap.countsByCategory.beds_bedroom.total, 6);
  assert.equal(snap.countsByCategory.sofas_lounge.unlocked, 1);
  assert.equal(snap.countsByCategory.sofas_lounge.total, 9);

  for (const id of getStarterKitAssetIds()) {
    assert.equal(snap.unlockedIds.has(id), true);
    assert.equal(snap.sourceByAssetId.get(id)?.kind, 'starter');
  }
});

test('each unlock source derives ownership strictly from its actual persisted field', () => {
  const base = createDefaultProgress();

  // legacy_slot -> discoveredFurnitureIds
  const withSlot = {
    ...base,
    discoveredFurnitureIds: ['h1_bed_bed'],
  };
  const slotSnap = deriveUnlockedKenneyAssets(withSlot);
  assert.equal(slotSnap.unlockedIds.has('bedSingle'), true);
  assert.equal(slotSnap.unlockedIds.has('cabinetBed'), false);
  assert.equal(slotSnap.unlockedIds.size, 13);

  // level_clear -> normal.completedLevels (not Time Attack)
  const withTimeAttackOnly = {
    ...base,
    timeAttack: { ...base.timeAttack, completedLevels: [12, 25] },
  };
  assert.equal(deriveUnlockedKenneyAssets(withTimeAttackOnly).unlockedIds.has('cabinetBed'), false);

  const withBossClears = {
    ...base,
    normal: { ...base.normal, completedLevels: [12, 25] },
  };
  const bossSnap = deriveUnlockedKenneyAssets(withBossClears);
  assert.equal(bossSnap.unlockedIds.has('cabinetBed'), true);
  assert.equal(bossSnap.unlockedIds.has('cabinetBedDrawer'), true);
  assert.equal(bossSnap.unlockedIds.has('loungeChair'), true);
  assert.equal(bossSnap.unlockedIds.size, 15);

  // star_milestone -> claimedMilestoneIds (must be claimed, not merely reached)
  const withMilestone = {
    ...base,
    claimedMilestoneIds: ['stars_12'],
  };
  const msSnap = deriveUnlockedKenneyAssets(withMilestone);
  assert.equal(msSnap.unlockedIds.has('kitchenCabinet'), true);
  assert.equal(msSnap.unlockedIds.has('kitchenSink'), true);
  assert.equal(msSnap.unlockedIds.has('kitchenStove'), true);
  assert.equal(msSnap.unlockedIds.size, 15);

  // bonus_level -> bonusLevelsCompleted
  const withBonus = {
    ...base,
    bonusLevelsCompleted: [3],
  };
  const bonusSnap = deriveUnlockedKenneyAssets(withBonus);
  assert.equal(bonusSnap.unlockedIds.has('laptop'), true);
  assert.equal(bonusSnap.unlockedIds.has('chairDesk'), true);
  assert.equal(bonusSnap.unlockedIds.size, 14);

  // achievement -> unlockedAchievementIds
  const withAch = {
    ...base,
    unlockedAchievementIds: ['ach_interior_stylist'],
  };
  const achSnap = deriveUnlockedKenneyAssets(withAch);
  assert.equal(achSnap.unlockedIds.has('bear'), true);
  assert.equal(achSnap.unlockedIds.size, 13);
});

test('retroactively unlocked complete progress yields all 120 unique families with valid category sums', () => {
  const full = {
    ...createDefaultProgress(),
    discoveredFurnitureIds: FURNITURE_CATALOG.map((s) => s.id),
    normal: {
      ...createDefaultProgress().normal,
      completedLevels: LEVELS.map((l) => l.id),
    },
    claimedMilestoneIds: STAR_MILESTONES.map((m) => m.id),
    bonusLevelsCompleted: BONUS_LEVELS.map((b) => b.bonusId),
    unlockedAchievementIds: ACHIEVEMENTS.map((a) => a.id),
  };

  const snap = deriveUnlockedKenneyAssets(full);
  assert.equal(snap.unlockedIds.size, 120);
  assert.equal(snap.sourceByAssetId.size, 120);

  let sumUnlocked = 0;
  let sumTotal = 0;
  for (const counts of Object.values(snap.countsByCategory)) {
    assert.equal(counts.unlocked, counts.total);
    sumUnlocked += counts.unlocked;
    sumTotal += counts.total;
  }
  assert.equal(sumUnlocked, 120);
  assert.equal(sumTotal, 120);
});

test('replaying progression or duplicating IDs never creates duplicate unlocks or mutates input', () => {
  const original = createDefaultProgress();
  original.discoveredFurnitureIds = ['h1_liv_rug', 'h1_liv_rug'];
  original.normal.completedLevels = [12, 12];
  original.claimedMilestoneIds = ['stars_12', 'stars_12'];
  original.bonusLevelsCompleted = [1, 1];
  original.unlockedAchievementIds = ['ach_interior_stylist', 'ach_interior_stylist'];

  const beforeJson = JSON.stringify(original);
  const snap1 = deriveUnlockedKenneyAssets(original);
  const snap2 = deriveUnlockedKenneyAssets(original);

  assert.equal(JSON.stringify(original), beforeJson);
  assert.equal(snap1.unlockedIds.size, snap2.unlockedIds.size);
  assert.equal(snap1.unlockedIds.size, 12 + 1 + 1 + 3 + 2 + 1);
  assert.equal(getNewlyUnlockedKenneyAssets(original, original).length, 0);
});

test('getNewlyUnlockedKenneyAssets returns only genuinely newly unlocked items in deterministic order', () => {
  const prev = {
    ...createDefaultProgress(),
    discoveredFurnitureIds: ['h1_liv_rug'],
    claimedMilestoneIds: ['stars_12'],
  };
  const next = {
    ...prev,
    discoveredFurnitureIds: ['h1_liv_rug', 'h1_liv_sofa'],
    normal: { ...prev.normal, completedLevels: [12] },
    claimedMilestoneIds: ['stars_12'],
    bonusLevelsCompleted: [1],
  };

  const prevJson = JSON.stringify(prev);
  const nextJson = JSON.stringify(next);
  const diff = getNewlyUnlockedKenneyAssets(prev, next);

  assert.equal(JSON.stringify(prev), prevJson);
  assert.equal(JSON.stringify(next), nextJson);
  assert.deepEqual(
    diff.map((d) => d.assetId),
    ['loungeDesignSofa', 'cardboardBoxClosed', 'cardboardBoxOpen', 'cabinetBed']
  );

  // Re-running after progress already contains those entries yields zero new unlocks.
  assert.equal(getNewlyUnlockedKenneyAssets(next, next).length, 0);
});

test('documented proxy legacy mappings are explicit and queryable', () => {
  const proxies = getProxyUnlockEntries();
  assert.ok(proxies.length > 0);
  for (const proxy of proxies) {
    assert.equal(proxy.source.kind, 'legacy_slot');
    assert.ok(proxy.proxyNote && proxy.proxyNote.length > 10);
    assert.deepEqual(getFurnitureUnlockEntry(proxy.assetId), proxy);
  }
});
