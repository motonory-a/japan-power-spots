// Verify the inventory and the offline MVP against the packaged data.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {FREE_REGIONS} from '../src/config.js';
import {matches,validIds} from '../src/placeFilter.js';
import {appleMaps,googleMaps} from '../src/links.js';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const d=JSON.parse(read('../src/data/facilities.json'));
const all=d.facilities;
const free=r=>FREE_REGIONS.includes(r);
const saved=validIds(d,JSON.parse(JSON.stringify(all.map(x=>x.id))));
assert.equal(saved.length,new Set(saved).size);
const counts={};
for(const f of all){
  counts[f.tattoo]=(counts[f.tattoo]||0)+1;
  for(const q of [f.name_ja,f.name_en,f.name_en.toUpperCase()]){
    assert.equal(matches(d,q,true,saved,free).includes(f),free(f.region));
    assert.ok(matches(d,q,true,saved,()=>true).includes(f));
    assert.ok(!matches(d,q,true,saved.filter(x=>x!==f.id),()=>true).includes(f));
  }
  for(const fn of [appleMaps,googleMaps]) assert.equal(new URL(fn(f)).protocol,'https:');
}
const doc=read('../../docs/phase1.md');
const names={ok:'可',conditional:'条件付き',cover:'カバー条件',private_only:'貸切のみ',ng:'不可',unverified:'未確認'};
for(const [key,value] of Object.entries(counts)) assert.ok(doc.includes(names[key]+value),key);
assert.ok(doc.includes(d.regions.length+'地域'+all.length+'件'));
assert.ok(doc.includes('無料'+FREE_REGIONS.length+'地域'+all.filter(x=>free(x.region)).length+'件'));
console.log('PASS',all.length,counts);
