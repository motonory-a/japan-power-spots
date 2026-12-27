import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalize} from '../../assets/js/psj-food/catalog.mjs';

test('345番の曜日不一致は営業扱いにしない。元の日別表と隣の日を維持', () => {
  const file = new URL('../../data/food-shops/13.json', import.meta.url);
  const raw = JSON.parse(readFileSync(file)).shops.find(s => s.name === 'オールデイダイニング「ORIGAMI」');
  const saved = structuredClone(raw);
  const shop = normalize(raw, raw.pref, '2026-12-30');
  assert.equal(shop.days['2026-12-30'], undefined);
  assert.deepEqual(shop.days['2026-12-29'], saved.days['2026-12-29']);
  assert.deepEqual(raw, saved);
});
