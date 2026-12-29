import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {sample, prefectures} from './fixtures.mjs';
import {messages, languages} from '../../assets/js/psj-food/labels.mjs';
const {chromium} = createRequire(import.meta.url)('playwright');

// Loopback-only runner. GA, outgoing links, tiles and production data are never requested.
const volume = process.env.FOOD_VOLUME_DIR;
let simulateOutage = false;
const leaflet = process.env.LEAFLET_DIR;
const root = new URL('../../',import.meta.url);
const files = Object.fromEntries(prefectures.map(([p],i)=>[p,'/test-'+i+'.json']));
const harness = String.raw`
<!doctype html><meta charset=utf-8><main></main>
<script src="/assets/js/analytics.js"></script>
<script>
window.eventsSeen=[];
window.outgoing=[];
window.track=(...args)=>eventsSeen.push(args);
window.open=(...args)=>outgoing.push(args);
</script>
<script src="/data/gourmet.js"></script>
${leaflet ? '<link rel="stylesheet" href="/leaflet.css"><script src="/leaflet.js"></script>':''}
<script type=module>
import {mountFood} from '/assets/js/psj-food/mount.mjs';
import {prefectures} from '/assets/js/psj-food/storage.mjs';
import {showPins} from '/assets/js/psj-food/map.mjs';
const regions=prefectures(${JSON.stringify(files)});
const drawMap = window.L && ((canvas,pins,select) => {
  canvas.style.height = '220px';
  const map = L.map(canvas,{zoomAnimation:false, attributionControl:false});
  const remove = showPins(L,map,pins,select);
  return () => {remove();map.remove()};
});
window.showVolume = async initial => {
  const {volumeRegions} = await import('/assets/js/psj-food/volume.mjs');
  window.stopFood?.();
  window.stopFood=mountFood(document.querySelector('main'),{regions:volumeRegions(),language:'ja',initial,drawMap});
};
window.start = (language='ja',initial={})=>{
  window.stopFood?.();
  window.stopFood=mountFood(document.querySelector('main'),{regions,history:true,language,initial,drawMap});
};
window.start();
</script>
`;

const server = createServer((req,res)=>{
  const path=req.url.split('?')[0]; // 地図の候補は ?r=版 が付く
  let type='text/javascript', body;
  if(path==='/') {
    type='text/html'; body=harness;
  } else if (/^\/test-[0-4]\.json$/.test(path)) {
    const i=Number(path[6]);
    type='application/json';
    const shops=[sample(i),sample(i,{name:'別の店',kind:'cafe',chain:true,osm:true,solo:null,walk_min:8})];
    if(i===1) shops.push(...Array.from({length:49},(_,j)=>sample(1,{name:'候補'+j,lat:null})));
    if(i===2) shops.push(sample(2,{name:'<img src=x onerror="window.hit=1">',url:'javascript:alert(1)'}));
    body=JSON.stringify(shops);
  } else if (/^\/(sw\.js|assets\/js\/analytics\.js|data\/gourmet(-zh|-ko|-fr|-es)?\.js|assets\/js\/psj-food\/[a-z]+\.mjs)$/.test(path)) {
    body=readFileSync(new URL(path.slice(1),root));
  } else if(volume && /^\/data\/food-nearby\/\d{2}\.json\.gz$/.test(path)) {
    if(simulateOutage) {res.writeHead(503).end();return;}
    type='application/gzip';
    body=readFileSync(join(volume,path.slice(-10)));
  } else if(leaflet && /^\/leaflet\.(css|js)$/.test(path)) {
    body=readFileSync(join(leaflet,path.slice(1)));
    if(path.endsWith('css')) type='text/css';
  } else {res.writeHead(404).end();return;}
  res.writeHead(200,{'Content-Type':type+';charset=utf-8','Cache-Control':'no-store'}).end(body);
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const url='http://127.0.0.1:'+server.address().port+'/';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
const errors=[];
let runs=0;
async function setup(width) {
  const ctx=await browser.newContext({viewport:{width,height:756}});
  const page=await ctx.newPage();
  page.setDefaultTimeout(4000);
  page.on('pageerror',error=>{errors.push(error.message);console.error(error.message)});
  const requests=[];
  page.on('request',r=>{
    if(!r.url().startsWith(url)) errors.push('non-local request');
    if(/\.json(\.gz)?$/.test(r.url().split("?")[0])) requests.push(r.url());
  });
  await page.goto(url);
  await page.waitForSelector('[name=pref]');
  const btn=name=>page.getByRole('button',{name,exact:true});
  const field=name=>page.locator('[name='+name+']');
  return {ctx,page,btn,field,requests};
}
try {
  for (const language of languages) for (const width of [360,393]) {
    const t=messages(language);
    const {ctx,page,btn,field,requests}=await setup(width);
    if(!['ja','en'].includes(language)) await page.addScriptTag({url:'/data/gourmet-'+language+'.js'});
    await page.evaluate(lang=>start(lang),language);
    assert.equal(await page.locator('h2').textContent(),t.title);
    assert.equal(requests.length,0);
    await field('dish').selectOption('伊勢うどん');
    await btn('試験の店0').waitFor();
    assert.deepEqual(requests,[url+'test-0.json']);
    assert.equal(await page.locator('article').count(),2);
    assert((await page.locator('main').textContent()).includes('ODbL'));
    await field('query').fill('Ｓｈｉｋｅｎ');
    await btn(t.search).click();
    await field('walk').selectOption('5');
    await field('time').selectOption('morning');
    await field('solo').check();
    assert.equal(await page.locator('article').count(),1);
    await field('kids').check();
    assert.equal(await page.getByRole('status').textContent(),t.none);
    await field('kids').uncheck();
    await btn('試験の店0').click();
    await btn(t.save).click();
    await btn(t.remove).waitFor();
    await btn(t.official).click();
    await btn(t.map).click();
    const link=page.locator('a[href*="mlat="]');
    assert.equal(await link.count(),1);
    assert.equal(await link.getAttribute('rel'),'noopener noreferrer');
    if(leaflet) assert.equal(await page.locator('.leaflet-interactive').count(),1);
    await page.goBack();
    await btn(t.remove).waitFor();
    await btn(t.back).click();
    await field('query').waitFor();
    assert.equal(await field('query').inputValue(),'Ｓｈｉｋｅｎ');
    assert(await field('solo').isChecked());
    assert.equal(page.url(),url);
    assert.deepEqual(await page.evaluate(()=>eventsSeen),[['food_shop_open'],['food_shop_official'],['food_shop_map']]);
    assert.deepEqual(await page.evaluate(()=>outgoing),[['https://example.invalid/menu','_blank','noopener,noreferrer']]);
    assert(!await page.evaluate(()=>JSON.stringify([history.state,localStorage]).includes('Ｓｈｉｋｅｎ')));
    await btn(t.saved).click();
    await btn('試験の店0').click();
    await btn(t.remove).click();
    await btn(t.back).click();
    await page.getByText(t.none,{exact:true}).waitFor();
    await ctx.close();
    console.log('OK',language,width); runs++;
  }
  const t=messages('ja');
  {
    const {ctx,page,btn,field,requests}=await setup(320);
    await field('query').fill('伊勢うどん');
    await field('query').press('Enter');
    assert.equal(requests.length,0);
    await btn('伊勢うどん · 三重県').click();
    await btn('試験の店0').waitFor();
    await page.evaluate(()=>start('ja',{pref:'東京都',spot_id:'test-1'}));
    await btn(t.more).click();
    assert.equal(await page.locator('article').count(),51);
    const last=btn('別の店');
    await last.focus();
    const y=await page.evaluate(()=>scrollY);
    assert.ok(y>1000);
    await last.click();
    await btn(t.save).waitFor();
    await page.goBack();
    await last.waitFor();
    assert.equal(await page.locator('article').count(),51);
    assert(Math.abs(y-await page.evaluate(()=>scrollY)) < 3);
    await page.goForward();
    await btn(t.save).waitFor();
    await page.goBack();
    await btn(t.map).click();
    assert.equal(await page.locator('a[href*="mlat="]').count(),2);
    if(leaflet) await page.locator('.leaflet-interactive').last().dispatchEvent('click');
    else await btn('別の店').click();
    await btn(t.save).waitFor();
    await page.evaluate(()=>history.go(-2));
    await last.waitFor();
    assert.equal(await page.locator('article').count(),51);
    await ctx.close();
    console.log('OK discovery, pagination, scroll, forward, pins, multi-step history',!!leaflet); runs++;
  }
  {
    const {ctx,page,btn,field}=await setup(393);
    await page.evaluate(()=>start('ja',{dish:'八ツ橋'}));
    const literal=btn('<img src=x onerror="window.hit=1">');
    await literal.click();
    assert.equal(await page.locator('main img').count(),0);
    assert.equal(await btn(t.official).count(),0);
    assert.equal(await page.evaluate(()=>window.hit),undefined);
    await page.evaluate(()=>start('ja'));
    for(const [i,[pref,spot]] of prefectures.entries()) {
      await field('pref').selectOption(pref);
      if(i===1) await btn(t.more).click();
      await btn('試験の店'+i).waitFor();
      await field('spot').selectOption('test-'+i);
      assert((await page.locator('article').first().textContent()).includes(spot));
    }
    await ctx.close(); console.log('OK five regions, deep link, plain text'); runs++;
  }
  {
    const {ctx,page,btn,field}=await setup(360);
    await page.evaluate(async()=>{await navigator.serviceWorker.register('/sw.js');await navigator.serviceWorker.ready;});
    await page.reload();
    await field('pref').selectOption('三重県');
    await btn('試験の店0').click();
    await btn(t.save).click();
    await page.waitForFunction(async()=>!!(await (await caches.open('psj-v1')).match('/assets/js/psj-food/mount.mjs')));
    await ctx.setOffline(true);
    await page.reload();
    await page.getByText(t.offline,{exact:true}).waitFor();
    await field('pref').selectOption('東京都');
    await btn(t.retry).waitFor();
    await field('pref').selectOption('三重県');
    await btn('試験の店0').click();
    await btn(t.remove).waitFor();
    assert.equal(await btn(t.official).count(),0);
    await btn(t.map).click();
    assert.equal(await page.locator('main a, [data-food-map]').count(),0);
    assert((await page.locator('main').textContent()).includes('34.46, 136.72'));
    assert.deepEqual(await page.evaluate(()=>eventsSeen),[]);
    await page.reload();
    await btn(t.saved).click();
    await btn('試験の店0').click();
    await btn(t.remove).waitFor();
    await ctx.setOffline(false);
    await btn(t.official).waitFor();
    await ctx.close(); console.log('OK service worker, offline reload, miss, cache, saved, reconnect'); runs++;
  }
  if (volume) {
    const {ctx,page,btn,requests}=await setup(393);
    assert.equal(requests.length,0);
    simulateOutage=true;
    await page.evaluate(()=>showVolume({pref:'三重県',spot_id:'osm-w555110597'}));
    await btn(t.retry).waitFor();
    simulateOutage=false;
    await btn(t.retry).click();
    await page.locator('article').first().waitFor();
    for (const [pref,spot_id] of [['三重県','osm-w555110597'],['東京都','osm-w173154847'],
      ['京都府','osm-w336641107'],['島根県','osm-w52958212'],['福岡県','osm-w1353165321']]) {
      await page.evaluate(initial=>showVolume(initial),{pref,spot_id});
      const first=page.locator('article').first();
      await first.waitFor({timeout:15000});
      const text=await first.textContent();
      assert(text.includes(t.straight) && text.includes(t.mapDate) && text.includes(t.check));
      assert(!text.includes(t.walk));
      await first.locator('button').click();
      assert.equal(await btn(t.official).count(),0);
      assert.equal(await page.locator('a[href*="opendatacommons.org"]').count(),1);
      assert.equal(await page.locator('a[href*="openstreetmap.org/copyright"]').count(),1);
      await btn(t.map).click();
      assert.equal(await page.locator('a[href*="mlat="]').count(),1);
    }
    assert.equal(new Set(requests).size,5);
    await ctx.setOffline(true);
    await page.evaluate(()=>showVolume({pref:'京都府',spot_id:'osm-w336641107'}));
    await page.locator('article').first().waitFor();
    await page.getByText(t.copy,{exact:true}).waitFor();
    await page.evaluate(()=>showVolume({pref:'京都府',spot_id:'unknown'}));
    await page.getByText(t.outside,{exact:true}).waitFor();
    await ctx.close();
    console.log('OK real gzip: outage, retry, 5 sites, credit, detail, pins, offline, unknown'); runs++;
  }
  assert.deepEqual(errors,[]);
  console.log(runs,'browser scenarios passed');
} finally {
  await browser.close();
  server.close();
}
