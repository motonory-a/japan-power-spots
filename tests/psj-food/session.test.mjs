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
