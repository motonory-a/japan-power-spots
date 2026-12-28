import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {closedOn} from '../../assets/js/psj-food/catalog.mjs';
const read = name => readFileSync(new URL('../../' + name, import.meta.url), 'utf8');
const index = JSON.parse(read('data/food-shops/index.json'));
const shops = Object.values(index.prefs).flatMap(({file}) => JSON.parse(read('data/food-shops/' + file)).shops);
const draft = read('scripts/food_shops/drafts/gurume652.jsonl').trim().split('\n').map(JSON.parse);
const byNumber = no => shops.find(s => s.url === draft.find(d => d.research_no === no).url);
test('652: 25 unique locations and six languages, no assumed closing days', () => {
  assert.equal(draft.length, 25);
  for (const d of draft) {
    const s = byNumber(d.research_no);
    assert.equal(shops.filter(r => r.url === d.url).length, 1);
    assert.equal(s.spot_id, d.spot_id);
    assert.equal(s.why, d.why);
    assert.equal(s.closed, d.closed);
    for (const lang of ['en','zh','ko','fr','es']) assert(s.world[lang].intro);
    if (!s.reading) assert.match(s.visit, /読みは未確認/);
  }
});
test('652: date-specific hours take priority over weekly schedules', () => {
  for (const no of [750,755,759,991,1000]) assert(closedOn(byNumber(no),'2027-01-01'));
  assert(closedOn(byNumber(750),'2027-01-03'));
  assert.deepEqual(byNumber(755).days['2026-12-30'], [1,'10:00–22:30']);
  assert(!closedOn(byNumber(759),'2027-01-11'));
  assert(closedOn(byNumber(759),'2027-01-12'));
  assert.deepEqual(byNumber(1000).days['2026-12-31'], [1,'11:00–14:00 / 16:00–18:00']);
  assert.match(byNumber(676).visit, /日曜/);
});
