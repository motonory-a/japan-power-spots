// Optional compatibility check against a local checkout of the volume draft.
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {volumeRegions} from '../../assets/js/psj-food/volume.mjs';
import {catalog,search} from '../../assets/js/psj-food/catalog.mjs';

const dir=process.argv[2] || 'data/food-nearby';
let calls=0, size=0, max=0, sites=0, covered=0, pairs=0, accessible=0;
const ids=new Set();
const regions=volumeRegions({base:'https://example.invalid/',online:()=>true,getCache:()=>null,
  fetcher(url){
    calls++;
    const bytes=readFileSync(join(dir,new URL(url).pathname.slice(1)));
    max=Math.max(max,bytes.length);
    size+=bytes.length;
    assert(bytes.length<=300000);
    return new Response(calls%2===1 ? bytes : gunzipSync(bytes));
  }});
assert.equal(calls,0);
for (const pref of regions.names) {
  const {rows,coverage}=await regions.load(pref);
  const list=catalog(rows,pref);
  assert.equal(list.length,rows.length);
  const seenSites=new Set();
  for (const row of list) {
    assert(coverage.has(row.spot_id));
    seenSites.add(row.spot_id);
    assert.equal(row.url,null);
    assert.equal(row.walk_min,null);
    assert.equal(row.status,'check');
    assert.equal(row.price,'');
    assert(row.osm && row.straight_m<=900 && row.lat && row.lon);
    assert(row.source[0].startsWith('https://www.openstreetmap.org/'));
    ids.add(row.id);
  }
  pairs+=rows.length;
  sites+=coverage.size;
  covered+=seenSites.size;
  const visible=search(list);
  assert.equal(visible.length,new Set(list.map(row=>row.id)).size);
  assert.equal(search(list,{minutes:15}).length,0);
  accessible+=search(list,{flags:['wheelchair']}).length;
}
assert.equal(calls,47);
console.log({calls,size,max,sites,covered,pairs,unique:ids.size,accessible});
