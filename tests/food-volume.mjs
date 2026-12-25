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
const {matches}=await import('../assets/js/food-matches.mjs');
const {foodKind,shortlist,localSignals}=await import('../assets/js/food-nearby.mjs');
for(const lang of ['ja','en','zh','zh-cn','fr','ko','es']){
  const labels=['meal','cafe','sweets','bakery','sake','market'].map(k=>foodKind(k,lang));
  assert(labels.every(Boolean) && new Set(labels).size===6);
}
const test=Array.from({length:21},(_,i)=>({name:i===3||i===20?'名物山菜':'店',kind:'meal',straight_m:i,osm:'n'+i}));
assert.equal(shortlist(test,['東京都','山菜'],2026)[0].osm,'n3');
assert(!shortlist(test,['東京都','山菜'],2026).some(x=>x.osm==='n20'));
assert.equal(localSignals({...test[3],since:1900},['東京都','山菜'],2026).score,84);
let joined=0,preferred=0;
let count=0,hits=0,max=0;
for(let i=1;i<=47;i++){
  const code=String(i).padStart(2,'0');
  const points=spots.filter(s=>s[2]===code);
  const {shops}=JSON.parse(gunzipSync(readFileSync('data/food-nearby/'+code+'.json.gz')));
  const all=new Set(shops.map(r=>r[0]));
  assert.equal(all.size,shops.length);
  const seen=new Set();
  const before=requests.length;
  const views=await Promise.all(points.map(s=>nearbyFood(i,s[0],{all:true})));
  assert.equal(requests.length-before,i===13 ? points.length : 1);
  assert.equal((await nearbyFood(code,'missing')).covered,false);
  for(const [j,v] of views.entries()){
    assert(v.covered && v.spot_id===points[j][0] && v.credit.includes('OpenStreetMap'));
    const shown=await nearbyFood(code,v.spot_id);
    assert(shown.shops.length<=20 && shown.total===v.shops.length);
    assert(shown.shops.every(s=>s.kind_label && s.local.score>=0));
    if(v.shops.length)hits++;
    max=Math.max(max,v.shops.length);
    const local=new Set();
    let prev=-1;
    for(const item of v.shops){
      assert(!local.has(item.osm)); local.add(item.osm);
      assert(item.name && item.source.endsWith('/'+item.osm.slice(1)));
      assert(item.straight_m<=900 && item.walk_min===null && item.status==='check');
      assert(!('phone' in item || 'address' in item || 'price' in item));
      if(item.editorial_row){
        joined++;
        const [row,sid,,name,eligible]=matches.get(item.osm);
        assert.equal(sid,v.spot_id);
        assert.equal(row,item.editorial_row);
        assert.equal(!!item.editorial_checked,eligible);
        if(eligible){preferred++;assert.equal(item.name,name);assert(![20,124,130].includes(row));}
      }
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
assert.equal(joined,51);
assert.equal(preferred,19);
console.log({joined,preferred,unique:ids.size,links:count,hits,max,requests:requests.length});
