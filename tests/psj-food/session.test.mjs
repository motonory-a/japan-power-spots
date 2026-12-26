import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createSession} from '../../assets/js/psj-food/session.mjs';
import {prefectures} from '../../assets/js/psj-food/storage.mjs';
import {sample} from './fixtures.mjs';

const pref = '三重県';
const base = 'https://example.invalid/japan-power-spots/';
const files = {[pref]:'data/mie.json'};

test('no cross-origin manifest, credentials, hash or query',()=>{
  for (const file of ['//elsewhere.invalid/x','https://x@example.invalid/x','x?query','x#p','data:text/plain,x']) {
    assert.throws(()=>prefectures({[pref]:file},{base}));
  }
});
test('timeout releases the in-flight entry, retry selects only this region',async()=>{
  let calls = 0;
  const regions = prefectures(files,{base,online:()=>true,timeout:10,
    getCache(){throw Error('storage denied');},
    fetcher(url,options) {
      assert.equal(url,base+'data/mie.json');
      assert.equal(options.credentials,'omit');
      if (++calls===1) return new Promise((_,reject)=>options.signal.addEventListener('abort',reject));
      return Response.json([sample()]);
    }
  });
  await assert.rejects(regions.load(pref));
  assert.equal((await regions.load(pref)).rows.length,1);
  assert.equal(calls,2);
});
test('a valid empty replacement clears the old offline list',async()=>{
  let online=true, cached, rows=[sample()];
  const regions=prefectures(files,{base,online:()=>online,fetcher:()=>Response.json(rows),
    getCache:()=>({put:(_,v)=>{cached=v;},match:()=>cached.clone()})});
  await regions.load(pref);
  rows=[];
  await regions.load(pref);
  online=false;
  assert.deepEqual((await regions.load(pref)).rows,[]);
});
test('map covers only filtered shops with coordinates, third-party errors do not break navigation',async()=>{
  const regions={load:()=>({rows:[sample(),sample(0,{name:'座標なし',lat:null}),sample(0,{name:'不明',solo:null})]})};
  const app=createSession({regions,online:()=>true,track:()=>{throw Error('disabled');}});
  await app.listing({pref});
  app.filter({flags:['solo']});
  const {pins,rows}=app.snapshot();
  assert.equal(pins.length,1);
  assert.equal(rows.length,2);
  assert(!app.open('map',rows.find(s=>s.lat==null).key));
  assert(!app.open('detail','other'));
  assert(app.open('map'));
  assert(app.open('detail',pins[0].key));
  assert.equal(app.official(),'https://example.invalid/menu');
  assert(app.back());
  assert(app.back());
  assert(!app.back());
  assert.deepEqual(app.snapshot().filters,{pref,flags:['solo']});
});
test('two tabs can refresh saved places, even with all caches unavailable',async()=>{
  let data=null;
  const storage={getItem:()=>data,setItem:(_,v)=>{data=v;},removeItem:()=>{data=null;}};
  const regions={load:()=>({rows:[sample()]})};
  const options={regions,storage,online:()=>false};
  const a=createSession(options), b=createSession(options);
  await a.listing({pref});
  b.listing();
  b.open('saved');
  a.open('detail',a.snapshot().rows[0].key);
  for(const n of [1,0]){
    a.toggle();
    b.refresh();
    assert.equal(b.snapshot().rows.length,n);
    assert.equal(a.official(),null);
  }
});

test('version 1 map rows: straight distance only, real OSM ids, no guessed URLs or accessibility',async()=>{
  const {decodeVolume}=await import('../../assets/js/psj-food/volume.mjs');
  const {catalog,search}=await import('../../assets/js/psj-food/catalog.mjs');
  const data={version:1, screened:2, osm_date:'2026-12-24', checked:'2026-12-26',pref:'24',status:'check',kinds:['meal'],
    spots:[['a','甲',34.46,136.72],['b','乙',34.461,136.72],['c','丙',34.48,136.72]],
    shops:[['w100','試験',0,34461000,136720000,'udon',null,'https://example.invalid',2,1]]};
  assert.throws(()=>decodeVolume(data,'東京都'));
  assert.throws(()=>decodeVolume({...data,version:2},pref));
  for (const old of [{screened:undefined},{screened:1},{osm_date:'2026-12-01'},{checked:'2026-12-25'}]) assert.throws(()=>decodeVolume({...data,...old},pref)); // 版違いの控えは読まない
  const {rows,coverage}=decodeVolume(data,pref);
  assert.equal(coverage.size,3);
  assert.equal(rows.length,2);
  const list=catalog(rows,pref);
  assert.equal(search(list).length,1);
  const [nearest]=search(list,{query:'udon'});
  assert.equal(nearest.spot_id,'b');
  assert.equal(nearest.chain,true);
  assert.equal(nearest.url,null);
  assert.equal(nearest.wheelchair,null);
  assert.equal(nearest.straight_m,0);
  assert.equal(nearest.source[0],'https://www.openstreetmap.org/way/100');
  assert.equal(search(list,{spot_id:'a'})[0].straight_m,111);
  assert.equal(search(list,{minutes:15}).length,0);
});
