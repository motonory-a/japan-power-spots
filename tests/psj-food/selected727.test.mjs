import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalize,closedOn} from '../../assets/js/psj-food/catalog.mjs';

const body = path => readFileSync(new URL('../../'+path,import.meta.url),'utf8');
const index = JSON.parse(body('data/food-shops/index.json'));
const rows = Object.values(index.prefs).flatMap(p => JSON.parse(body('data/food-shops/'+p.file)).shops);
const input = body('scripts/food_shops/drafts/selected727.jsonl').trim().split('\n').map(JSON.parse);
test('727 通常休・6言語・重複なし・日付別の表示',()=>{
  assert.equal(input.length,32);
  for(const r of input){
    const match = rows.filter(s => s.spot_id === r.spot_id && s.name === r.name);
    assert.equal(match.length,1,r.name);
    const s = match[0];
    assert(s.closed && !s.closed.includes('未確認'));
    assert(s.why && s.name);
    for(const lang of ['en','zh','ko','fr','es'])assert(s.world[lang]?.intro,r.name);
  }
  const shun = rows.find(r=>r.name==='四季彩華 旬太郎');
  const entry = normalize(shun,shun.pref,'2026-12-31');
  for(const d of ['2026-12-31','2027-01-01'])assert(closedOn(entry,d));
  for(const d of ['2026-12-30','2027-01-02'])assert(!closedOn(entry,d));
});
