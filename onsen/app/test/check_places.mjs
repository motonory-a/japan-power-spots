import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {matches,validIds} from '../src/placeFilter.js';
import {appleMaps,googleMaps} from '../src/links.js';
import {FREE_REGIONS} from '../src/config.js';
const d=JSON.parse(readFileSync(new URL('../src/data/facilities.json',import.meta.url)));
const free=id=>FREE_REGIONS.includes(id);
const ids=d.facilities.map(f=>f.id);
assert.deepEqual(validIds(d,[...ids,...ids,'unknown']),ids);
assert.throws(()=>validIds(d,{}));
assert.deepEqual(matches(d,'',true,ids,free),d.facilities.filter(f=>free(f.region)));
assert.deepEqual(matches(d,'ＴＯＫＹＯ',false,[],free),d.facilities.filter(f=>f.region==='tokyo'));
assert.deepEqual(matches(d,'',true,[],free),[]);
console.log('OK  保存一覧・地域・入力の正規化');
for(const f of d.facilities){
  for(const q of [f.name_ja,f.name_en.toUpperCase()]){
    assert.deepEqual(matches(d,q,true,[f.id],()=>true),[f]);
    assert.equal(matches(d,q,false,[],free).includes(f),free(f.region));
  }
  for(const [url,host,param] of [[appleMaps(f),'maps.apple.com','q'],[googleMaps(f),'www.google.com','query']]){
    const u=new URL(url);
    assert.equal(u.hostname,host);
    assert.equal(u.searchParams.get(param),f.name_ja+' '+f.address_ja);
  }
  console.log('OK  '+f.id);
}
