import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {catalog,dishIndex,fold,jstDate,kinds,needs,normalize,search,times,webLink} from '../../assets/js/psj-food/catalog.mjs';
import {savedKey,savedShops,prefectures as feed} from '../../assets/js/psj-food/storage.mjs';
import {createSession} from '../../assets/js/psj-food/session.mjs';
import {messages,languages} from '../../assets/js/psj-food/labels.mjs';
import {mapLink} from '../../assets/js/psj-food/map.mjs';
import {sample,prefectures} from './fixtures.mjs';

const context = {};
function load(key) {
  vm.runInNewContext(fs.readFileSync(new URL('../../data/gourmet'+key+'.js',import.meta.url),'utf8'),context);
}
load('');
const dishes = dishIndex(context.GOURMET);
const pref = '三重県', today = '2026-12-26';
const build = rows => catalog(rows,pref,dishes,today);
const one = build([sample()]);
const store = () => {
  const map = new Map();
  return {getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
};

test('use all prefectures and all dishes from the existing directory',()=>{
  const groups = Object.values(context.GOURMET);
  assert.equal(groups.length,47);
  assert.ok(groups.flat().length>=331);
  for (const [pref,spot,dish] of prefectures) assert(dishes.get(dish)?.prefs.has(pref),spot+': '+dish);
});
for (const lang of languages) test('labels and dish queries: '+lang,()=>{
  const labels=messages(lang);
  for (const key of [...Object.keys(messages('ja')),...times,...needs,...kinds]) assert.ok(labels[key],key);
  if (!['ja','en'].includes(lang)) load('-'+lang);
  const index=dishIndex(context.GOURMET,context.GOURMET_T);
  const name=context.GOURMET_T?.['八ツ橋']?.[0] || context.GOURMET['京都府'][1][1];
  assert.equal(search(catalog([sample(2)],'京都府',index,today),{query:name}).length,1);
  assert.equal(messages('zh-Hant').title,messages('zh').title);
});
test('width, kana, accents, multiple terms and exact dish',()=>{
  for(const query of ['ｼｹﾝ','しけん　伊勢','ＳｈｉＫＥＮ','shiken no mise','三重県 試験','ＭＩＥ','伊勢うどん'])
    assert.equal(search(one,{query}).length,1);
  assert.equal(fold('Crème'),fold('creme'));
  assert.equal(search(one,{dish:'うどん'}).length,0);
  assert.equal(search(one,{query:'伊勢 清水寺'}).length,0);
});
test('spot ID wins, fallback by exact spot name only when ID missing',()=>{
  const shops=build([sample(),sample(0,{spot_id:'other'}),sample(0,{spot_id:''})]);
  assert.equal(search(shops,{spot_id:'test-0'}).length,1);
  assert.equal(search(shops,{spot_id:'test-0',spot:'伊勢神宮'}).length,2);
  assert.equal(search(shops,{spot_id:'bad',spot:'伊勢'}).length,0);
});
for(const flag of needs) test('positive evidence only: '+flag,()=>{
  for(const value of [null,undefined,false,0,'yes','true',true]) {
    const shops=build([sample(0,{[flag]:value})]);
    assert.equal(search(shops,{flags:[flag]}).length,Number(value===true));
  }
});
test('AND filters, inclusive walking limit and unknown walks',()=>{
  const f={flags:['solo','wheelchair'],time:'lunch',minutes:5,kind:'meal',dish:'伊勢うどん'};
  assert.equal(search(one,f).length,1);
  for(const patch of [{minutes:4},{kind:'cafe'},{time:'snack'},{flags:['kids','solo']}])
    assert.equal(search(one,{...f,...patch}).length,0);
  for(const walk_min of [null,undefined,-1,'5',Infinity]) {
    assert.equal(search(build([sample(0,{walk_min})]),f).length,0);
  }
});
test('local before unknown before chains, and deduplicate per spot',()=>{
  const rows=[sample(0,{name:'休',chain:true,walk_min:1}),sample(0,{chain:null,name:'不明'}),
    sample(),sample(),sample(0,{name:'近',walk_min:2})];
  assert.deepEqual(search(build(rows)).map(s=>s.name),['近','試験の店0','不明','休']);
});
test('reject closed, wrong-prefecture and malformed records; discard extra personal fields',()=>{
  assert.equal(build([sample(1),sample(0,{status:'closed'}),sample(0,{name:' '}),null]).length,0);
  const [row]=build([sample(0,{owner:'PRIVATE',phone:'PRIVATE',address:'PRIVATE',photos:['PRIVATE']})]);
  assert(!JSON.stringify(row).includes('PRIVATE'));
});
test('dates, unknowns, OSM, price and stale date boundary in Japan',()=>{
  assert.equal(jstDate(Date.parse('2026-12-25T15:00Z')),today);
  for(const checked of [null,'2026-02-30','2099-01-01','2024-12-26']){
    const [s]=build([sample(0,{checked,price:'100'})]);
    assert.equal(s.status,'check');
    assert.equal(s.price,'');
  }
  assert.equal(build([sample(0,{checked:'2024-12-27',price:'100'})])[0].price,'100');
  for(const override of [{source:[]},{source:['https://tourism.invalid/']},{url:null},{source:['https://www.openstreetmap.org/node/1']},{osm:true}])
    assert.equal(build([sample(0,{price:'100',...override})])[0].price,'');
});
test('maps use only valid coordinates, never query names; unsafe links rejected',()=>{
  for(const lat of [0,null,999,'35',NaN]) assert.equal(mapLink(build([sample(0,{lat})])[0]),null);
  assert.equal(mapLink(one[0]),'https://www.openstreetmap.org/?mlat=34.46&mlon=136.72#map=18/34.46/136.72');
  for(const url of ['javascript:alert(1)','//x.com','https://a@b.com','data:text/html,test','file:///x'])
    assert.equal(webLink(url),null);
});
test('save and remove after reload, no query history or extra data written',()=>{
  const db=store(), saved=savedShops(db);
  const s=normalize(sample(0,{id:'osm:1',memo:'private'}),pref,today);
  saved.toggle({...s,search:'private'});
  assert(!db.getItem(savedKey).includes('private'));
  assert.equal(savedShops(db).read()[0].key,s.key);
  assert.deepEqual(saved.toggle(s),[]);
  assert.equal(db.getItem(savedKey),undefined);
  db.setItem(savedKey,'broken');
  assert.throws(()=>saved.toggle(s));
  assert.equal(db.getItem(savedKey),'broken');
});
test('one request, retry, validated offline cache; HTML and invalid JSON never replace it',async()=>{
  const data=new Map(),requests=[];
  let online=true, body=JSON.stringify([sample()]);
  const regions=feed({[pref]:'mie.json'},{base:'https://example.invalid/food/',online:()=>online,
    getCache:()=>({put:(k,v)=>data.set(k,v),match:k=>data.get(k)?.clone()}),
    fetcher:async url=>{requests.push(url);return new Response(body);}});
  assert.equal(requests.length,0);
  await assert.rejects(regions.load('unknown'));
  const [a,b]=await Promise.all([regions.load(pref),regions.load(pref)]);
  assert.equal(a,b);
  assert.equal(requests.length,1);
  for (const invalid of ['<html>', '{}', JSON.stringify([sample(1)]),'[null]']) {
    body=invalid;
    const r=await regions.load(pref);
    assert(r.fallback);
    assert.equal(r.rows[0].pref,pref);
  }
  online=false;
  assert((await regions.load(pref)).fallback);
  assert.equal(requests.length,5);
  data.clear();
  await assert.rejects(regions.load(pref));
});
test('a failed cache write still allows online browsing and a failed save stays unsaved',async()=>{
  const fail=()=>{throw Error('quota')};
  const regions=feed({[pref]:'mie.json'},{base:'https://example.invalid/',online:()=>true,
    fetcher:()=>Response.json([sample()]),getCache:()=>({put:fail})});
  const app=createSession({regions,storage:{...store(),setItem:fail},online:()=>true});
  await app.listing({pref});
  assert.equal(app.snapshot().cached,false);
  app.open('detail',one[0].key);
  app.toggle();
  assert(app.snapshot().storageError);
  assert.equal(app.snapshot().saved.size,0);
});
test('region changes cannot display a late response or a late failure',async()=>{
  for (const fail of [false,true]) {
    let finish;
    const regions={load:p=>p===pref?new Promise((ok,bad)=>{finish=()=>fail?bad(Error()):ok({rows:[sample()]})}):{rows:[sample(1)]}};
    const app=createSession({regions,storage:store(),online:()=>true});
    const first=app.listing({pref});
    await app.filter({pref:'東京都'});
    finish();await first;
    assert.equal(app.snapshot().rows[0].pref,'東京都');
    assert.equal(app.snapshot().error,false);
  }
});
test('large input: 30,000 synthetic associations; pins and filter never diverge',()=>{
  const rows=Array.from({length:30000},(_,i)=>sample(0,{name:'試験'+i,chain:!!(i%3),solo:!!(i%2)}));
  const shops=build(rows);
  assert.equal(shops.length,30000);
  assert.equal(search(shops,{flags:['solo'],query:'試験'}).length,15000);
});
