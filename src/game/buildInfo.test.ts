import test from 'node:test';
import assert from 'node:assert/strict';
import { BUILD_ID, BUILD_TIMESTAMP, formatBuildTimestamp } from './buildInfo';
import { getT } from './i18n';

test('buildInfo exports safe compile-time constants and localized UTC timestamps', () => {
  assert.equal(typeof BUILD_ID, 'string');
  assert.ok(BUILD_ID.length > 0);
  assert.equal(typeof BUILD_TIMESTAMP, 'string');

  const sampleIso = '2026-12-23T14:08:02.000Z';
  const en = formatBuildTimestamp(sampleIso, 'en');
  const tr = formatBuildTimestamp(sampleIso, 'tr');

  assert.ok(en.includes('2026'));
  assert.ok(en.includes('14:08'));
  assert.ok(en.endsWith('UTC'));

  assert.ok(tr.includes('2026'));
  assert.ok(tr.includes('14:08'));
  assert.ok(tr.endsWith('UTC'));

  assert.equal(formatBuildTimestamp('', 'en'), '—');
  assert.equal(formatBuildTimestamp('not-a-date', 'tr'), '—');
});

test('i18n includes localized build metadata labels for EN and TR', () => {
  const en = getT('en');
  const tr = getT('tr');
  assert.equal(en.buildLabel, 'Build');
  assert.equal(en.builtAtLabel, 'Built');
  assert.equal(tr.buildLabel, 'Sürüm');
  assert.equal(tr.builtAtLabel, 'Derleme');
});
