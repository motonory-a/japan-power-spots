// Node 20+. No requests leave this test.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {execFileSync} from 'node:child_process';
const spots=JSON.parse(execFileSync('node',['scripts/food_spots.cjs']));
const requests=[];
let fail=true;
globalThis.fetch=async url=>{
  assert.equal(url.protocol,'file:');
  requests.push(url.href);
  if (fail) {fail=false; throw Error('offline');}
  const data=readFileSync(url);
  assert(data.length<=300000);
  return new Response(requests.length%2===0 ? data : gunzipSync(data));
};
const {nearbyFood}=await import('../assets/js/food-nearby.mjs');
await assert.rejects(nearbyFood('../',null),RangeError);
assert.equal(requests.length,0);
await assert.rejects(nearbyFood('01','test'),/offline/);
const ids=new Set(), linked=new Set();
let count=0,hits=0,max=0;
for(let i=1;i<=47;i++){
  const code=String(i).padStart(2,'0');
  const points=spots.filter(s=>s[2]===code);
  const {shops}=JSON.parse(gunzipSync(readFileSync('data/food-nearby/'+code+'.json.gz')));
  const all=new Set(shops.map(r=>r[0]));
  assert.equal(all.size,shops.length);
  const seen=new Set();
  const views=await Promise.all(points.map(s=>nearbyFood(i,s[0])));
  assert.equal(requests.length,i+1);
  assert.equal((await nearbyFood(code,'missing')).covered,false);
  for(const [j,v] of views.entries()){
    assert(v.covered && v.spot_id===points[j][0] && v.credit.includes('OpenStreetMap'));
    if(v.shops.length)hits++;
    max=Math.max(max,v.shops.length);
    const local=new Set();
    let prev=-1;
    for(const item of v.shops){
      assert(!local.has(item.osm)); local.add(item.osm);
      assert(item.name && item.source.endsWith('/'+item.osm.slice(1)));
      assert(item.straight_m<=900 && item.walk_min===null && item.status==='check');
      assert(!('phone' in item || 'address' in item || 'price' in item));
      const seq=item.straight_m+(item.chain?1000:0);
      assert(seq>=prev);prev=seq;
      seen.add(item.osm);ids.add(item.osm);count++;
    }
    linked.add(v.spot_id);
  }
  assert.deepEqual(seen,all);
}
assert.equal(linked.size,1000);
assert(ids.size>=30000);
console.log({unique:ids.size,links:count,hits,max,requests:requests.length});
