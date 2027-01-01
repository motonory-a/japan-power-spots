import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {nearbyFood} from '../assets/js/food-nearby.mjs';
const ids=JSON.parse(readFileSync('tests/food-recheck.json'));
const warn=Object.values(ids.warnings);
const groups={closed:warn.slice(0,6),warnings:warn.slice(6),hold:['n7278459965','w103997786'],
  parking:['n5509694424','w103997786'],F:Object.values(ids.uses),T:Object.values(ids.mixed),move:ids.near};
const sets={release:new Set(),all:new Set(),list:new Set()};
const urls=new Set(),hours=new Set(),pairs=[['w653307116','n6122763657'],['w229049922','w229049934'],['w552737911','n5336209460']];
let spots=0,links=0,visible=0,dupes=0,errors=0;
globalThis.fetch=async url=>new Response(readFileSync(url));
for(let i=1;i<=47;i++){
  const code=String(i).padStart(2,'0');
  const data=JSON.parse(gunzipSync(readFileSync('data/food-nearby/'+code+'.json.gz')));
  for(const [id,,,,,,h,url] of data.shops){
    sets.release.add(id);
    if(url)urls.add(id);
    if(h&&/[\uE000-\uF8FF]/u.test(h))hours.add(id);
  }
  for(const [sid] of data.spots){
    spots++;
    const all=await nearbyFood(code,sid,{all:true}),v=await nearbyFood(code,sid);
    const selected=new Set(all.shops.map(s=>s.osm));
    assert.equal(selected.size,all.shops.length);
    assert(v.shops.every(s=>selected.has(s.osm)));
    links+=selected.size;visible+=v.shops.length;
    for(const id of selected)sets.all.add(id);
    for(const s of v.shops)sets.list.add(s.osm);
    for(const [a,b] of pairs)if(selected.has(a)&&selected.has(b))dupes++;
    if(all.shops.some(s=>s.website_candidate))errors++;
  }
}
console.log({spots,links,visible,dupes,urls:urls.size,hours:hours.size,linkedSpots:errors});
for(const [k,set] of Object.entries(sets)){
 const counts=Object.fromEntries(Object.entries(groups).map(([name,list])=>[name,list.filter(id=>set.has(id)).length]));
 console.log(k,set.size,JSON.stringify(counts));
 errors+=Object.values(counts).reduce((a,b)=>a+b);
}
assert.equal(spots,1000);
assert.equal(errors+urls.size+hours.size+dupes,0);
assert.deepEqual(sets.release,sets.all);
assert(sets.all.has('w103997824')&&sets.all.has('n14128759041'));

// Same reader, replacing only the transport with the complete, cleaned prefecture.
const {nearbyFood:full}=await import('../assets/js/food-nearby.mjs?whole');
const whole=JSON.parse(gunzipSync(readFileSync('data/food-nearby/13.json.gz')));
const fetchLocal=globalThis.fetch;
for(const [sid] of whole.spots){
  const path='data/food-nearby/13/'+sid+'.json.gz';
  const part=JSON.parse(gunzipSync(readFileSync(path)));
  assert.equal(part.spots.length,1);
  assert.equal(part.spots[0][0],sid);
  const localIds=new Set(part.shops.map(r=>r[0]));
  assert.deepEqual(part.shops,whole.shops.filter(r=>localIds.has(r[0])));
  for(const all of [false,true]){
    globalThis.fetch=fetchLocal;
    const v=await nearbyFood(13,sid,{all});
    globalThis.fetch=async()=>new Response(JSON.stringify({...whole,spots:whole.spots.filter(s=>s[0]===sid)}));
    const ref=await full(13,sid,{all});
    assert.deepEqual(v,ref);
    if(all)assert.equal(part.shops.length,v.shops.length);
  }
}
console.log('Tokyo: identical IDs, rows, distances, order, credits',whole.spots.length);

// An accidentally reintroduced hold must disappear before either branch.
const {nearbyFood:injected}=await import('../assets/js/food-nearby.mjs?injected');
const sample={...whole,pref:'01',spots:[['fixture','試験',35,135]],
  shops:['n7278459965','w103997786','n5509694424','n0'].map(id=>[id,'試験',0,35000000,135000000])};
globalThis.fetch=async()=>new Response(JSON.stringify(sample));
for(const all of [false,true]){
  const v=await injected(1,'fixture',{all});
  assert.deepEqual(v.shops.map(s=>s.osm),['n0']);
  assert.equal(v.total,4);
  assert.equal(v.available,1);
}
