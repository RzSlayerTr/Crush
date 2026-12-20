import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MOTION_CAPS,
  MOTION_DURATIONS,
  computeClearDelayMs,
  computeDropOffsetPct,
  computeFallDropDuration,
  computeStarProgressPct,
  computeStarScaleX,
  computeTileStaggerMs,
} from './motion';

test('computeFallDropDuration scales smoothly with fall distance and clamps to bounds', () => {
  assert.equal(computeFallDropDuration(0), MOTION_DURATIONS.gravityBaseMs);
  assert.equal(computeFallDropDuration(1), MOTION_DURATIONS.gravityBaseMs);
  assert.ok(computeFallDropDuration(3) > computeFallDropDuration(1));
  assert.equal(computeFallDropDuration(99), computeFallDropDuration(MOTION_CAPS.maxDropCells));
  assert.ok(computeFallDropDuration(99) <= MOTION_DURATIONS.gravityMaxMs);
});

test('computeTileStaggerMs computes bounded positive stagger delays', () => {
  assert.equal(computeTileStaggerMs(0, 0), 0);
  assert.ok(computeTileStaggerMs(1, 2) > computeTileStaggerMs(0, 1));
  assert.equal(computeTileStaggerMs(20, 20, 22, 80), 80);
  assert.equal(computeTileStaggerMs(-3, -2), 0);
});

test('computeClearDelayMs distinguishes normal clears from combos and specials', () => {
  assert.equal(
    computeClearDelayMs({ comboDepth: 1, maxMatchSize: 3, hasBonus: false }),
    MOTION_DURATIONS.matchClearMs
  );
  assert.equal(
    computeClearDelayMs({ comboDepth: 2, maxMatchSize: 3, hasBonus: false }),
    MOTION_DURATIONS.comboClearMs
  );
  assert.equal(
    computeClearDelayMs({ comboDepth: 1, maxMatchSize: 4, hasBonus: false }),
    MOTION_DURATIONS.comboClearMs
  );
  assert.equal(
    computeClearDelayMs({ comboDepth: 1, maxMatchSize: 3, hasBonus: true }),
    MOTION_DURATIONS.comboClearMs
  );
});

test('computeStarProgressPct and computeStarScaleX clamp safely to 0..100 and 0..1', () => {
  assert.equal(computeStarProgressPct(-50, [100, 250, 500]), 0);
  assert.equal(computeStarProgressPct(250, [100, 250, 500]), 50);
  assert.equal(computeStarProgressPct(900, [100, 250, 500]), 100);
  assert.equal(computeStarScaleX(0, [100, 250, 500]), 0);
  assert.equal(computeStarScaleX(250, [100, 250, 500]), 0.5);
  assert.equal(computeStarScaleX(900, [100, 250, 500]), 1);
  // Zero max threshold guard
  assert.equal(computeStarProgressPct(10, [0, 0, 0]), 100);
});

test('computeDropOffsetPct increases with fall distance and stays capped', () => {
  assert.equal(computeDropOffsetPct(1), 90);
  assert.ok(computeDropOffsetPct(3) > computeDropOffsetPct(1));
  assert.equal(computeDropOffsetPct(99), computeDropOffsetPct(MOTION_CAPS.maxDropCells));
  assert.ok(computeDropOffsetPct(99) <= 220);
});
