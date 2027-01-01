// 代表が決めた画面(food.html と聖地の「近くで食べる」)を、実際の店データで確かめる。
//   node tests/psj-food/screen.mjs
// CHROMIUM_PATH / PLAYWRIGHT(読み込む場所) / LEAFLET_DIR / FOOD_VOLUME_DIR(#72 の data/food-nearby) は任意。
// 外への通信はすべて止め、本物の GA・公式サイト・地図画像には触れない。
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {existsSync, readFileSync, readdirSync, statSync} from 'node:fs';
import {extname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {languages} from '../../assets/js/psj-food/labels.mjs';
import {screenWords} from '../../assets/js/psj-food/screen-labels.mjs';
const {chromium} = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');

const root = fileURLToPath(new URL('../../',import.meta.url));
const {LEAFLET_DIR:leaflet, FOOD_VOLUME_DIR:volume} = process.env;
const types = {'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.webmanifest':'application/manifest+json','.gz':'application/gzip'};
let candidates = false;
const server = createServer((req,res) => {
  let path = decodeURIComponent(new URL(req.url,'http://x').pathname);
  if (path.endsWith('/')) path += 'index.html';
  let file = join(root,path);
  if (volume && path.startsWith('/data/food-nearby/')) file = join(volume,path.slice(18));
  if (path.includes('..') || !existsSync(file) || !statSync(file).isFile()) return res.writeHead(404).end();
  let body = readFileSync(file);
  if (candidates && path.endsWith('/settings.mjs')) body = String(body).replace('mapCandidates: false','mapCandidates: true');
  res.writeHead(200,{'Content-Type':(types[extname(file)] || 'application/octet-stream') + (/\.(html|js|mjs|css|json)$/.test(file) ? ';charset=utf-8' : ''),'Cache-Control':'no-store'}).end(body);
});
await new Promise(done => server.listen(0,'127.0.0.1',done));
const base = 'http://127.0.0.1:' + server.address().port + '/';
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
const data = readdirSync(join(root,'data/food-shops')).filter(f => f !== 'index.json').flatMap(f => JSON.parse(readFileSync(join(root,'data/food-shops',f))).shops);
const index = JSON.parse(readFileSync(join(root,'data/food-shops/index.json')));
const ISE = 'osm-w555110597';
const iseNames = data.filter(s => s.spot_id === ISE).map(s => s.name);
const errors = [];
let runs = 0;
async function setup({width = 393, height = 800, sw = 'block', zoom = 1} = {}) {
  const ctx = await browser.newContext({viewport:{width,height},serviceWorkers:sw,hasTouch:true});
  await ctx.route(u => !u.href.startsWith(base),route => {
    const m = route.request().url().match(/leaflet\.(js|css)$/);
    return leaflet && m ? route.fulfill({path:join(leaflet,'leaflet.' + m[1]),headers:{'access-control-allow-origin':'*'}}) : route.abort();
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  page.on('pageerror',e => { errors.push(e.message); console.error(e); });
  await page.addInitScript(zoom => {
    window.seen = [];
    let real; Object.defineProperty(window,'track',{configurable:true,get:() => (...a) => window.seen.push(a),set:v => { real = v; }});
    if (zoom > 1) addEventListener('DOMContentLoaded',() => { document.documentElement.style.fontSize = 16 * zoom + 'px'; });
  },zoom);
  return {ctx,page,key:k => page.locator('[data-key="' + k + '"]')};
}
const fits = async (page,what) => {
  const bad = await page.evaluate(() => {
    const w = innerWidth, out = [];
    if (document.documentElement.scrollWidth > w) out.push('横にはみ出す ' + document.documentElement.scrollWidth);
    for (const e of document.querySelectorAll('.pf *')) {
      const r = e.getBoundingClientRect();
      if (r.width && !e.closest('.pf-hide,.leaflet-container') && (r.right > w + 1 || r.left < -1)) out.push(e.className + ':' + e.textContent.slice(0,20));
      if (e.matches('button,a.pf-cta,a.pf-wide,a.pf-tile,.pf-back,summary') && r.width && (r.height < 43.5 || r.width < 43.5)) out.push('小さい ' + e.className + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
      if (e.matches('button,.pf-name,.pf-shop,.pf-title') && !e.querySelector('svg') && e.scrollWidth > e.clientWidth + 1 && e.clientWidth) out.push('文字が切れる ' + e.textContent.slice(0,20));
    }
    const brand = document.querySelector('.pf-brand'), saved = document.querySelector('.pf-saved');
    if (brand && brand.getBoundingClientRect().right > saved.getBoundingClientRect().left + 1) out.push('見出しと保存が重なる');
    if (saved && saved.getBoundingClientRect().height > 60) out.push('保存の文字が折れる');
    return out;
  });
  assert.deepEqual(bad,[],what);
};
const names = page => page.locator('.pf-card').allTextContents();
const done = text => { console.log('OK',text); runs++; };

try {
  // Return from a shop marker without resetting the map to the bounds of all sites.
  if (leaflet) for (const width of [320,390]) {
    const {ctx,page,key}=await setup({width});
    await page.goto(base+'food.html#spot=osm-w311253277');
    await page.locator('.pf-card').first().waitFor();
    await page.addScriptTag({path:join(leaflet,'leaflet.js')});
    await page.addStyleTag({path:join(leaflet,'leaflet.css')});
    await page.evaluate(()=>L.Map.addInitHook(function(){window.testMap=this}));
    await key('map').click();
    const waitMap=()=>page.waitForFunction(()=>window.testMap?.getContainer().isConnected && window.testMap._loaded);
    await waitMap();
    const position=()=>page.evaluate(()=>{
      const m=window.testMap,c=m.getCenter();
      return [m.getZoom(),c.lat.toFixed(4),c.lng.toFixed(4)];
    });
    await page.evaluate(()=>window.testMap.setView([35.1196,138.9147],17,{animate:false,reset:true}));
    const seen=await position(); assert.equal(seen[0],17);
    for(const viaBrowser of [false,true]){
      await page.locator('path.leaflet-interactive').last().tap();
      await page.locator('.pf-detail').waitFor();
      assert.match(await page.locator('.pf-detail').innerText(),/和カフェ兎月園/);
      if(viaBrowser)await page.goBack();else await key('back').click();
      await waitMap();
      assert.deepEqual(await position(),seen);
    }
    await key('back').click();
    await page.locator('.pf-card').first().waitFor();
    await ctx.close(); done('地図の印から詳細、戻るで位置と倍率を維持 '+width);
  }
  // 6言語 × 幅393・320 × 文字の大きさ1倍・2倍。2画面と切りかえ、店のくわしい画面まで。
  for (const lang of process.env.ONLY_FLOW ? [] : languages) for (const [width,zoom] of [[393,1],[320,1],[320,2]]) {
    const t = screenWords(lang);
    const {ctx,page,key} = await setup({width,zoom});
    const url = base + (lang === 'ja' ? '' : lang + '/') + 'food.html';
    await page.goto(url);
    await page.locator('.pf-card').first().waitFor();
    assert.equal(await page.locator('h1').textContent(),t.title);
    assert.equal(await key('by:dish').getAttribute('aria-pressed'),'true','最初は料理から');
    assert.equal(await key('d:伊勢うどん').getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('.pf-card').count(),1);
    await fits(page,lang + width + 'B');
    await key('by:spot').click();
    await page.locator('[name=spot]').selectOption(ISE);
    assert.equal(await page.locator('.pf-card').count(),iseNames.length);
    await key('filter').click();
    await page.locator('.pf-panel').waitFor();
    await fits(page,lang + width + 'A');
    await page.goto('about:blank');
    await page.goto(url + '#spot=' + ISE);
    await page.locator('.pf-card').first().waitFor();
    assert.equal(await page.locator('h1').textContent(),t.nearby);
    assert.equal(await key('t:lunch').getAttribute('aria-pressed'),'true');
    assert((await page.locator('.pf-end').textContent()).includes(t.pictures));
    assert.equal(await page.locator('.pf-osm').count(),0,'地図の候補は初めは出ない');
    await fits(page,lang + width + 'near');
    await page.locator('.pf-card').filter({hasText:'ふくすけ'}).locator('.pf-more').click();
    const text = await page.locator('.pf-detail').textContent();
    for (const part of [t.checked,'2026.12.26',t.change,t.officialGo]) assert(text.includes(part),part);
    assert.equal(await key('official').getAttribute('href'),'https://okageyokocho.com/tenpo/fukusuke/');
    await fits(page,lang + width + 'detail');
    if (lang !== 'ja') {
      assert(!text.includes(t.original));
      assert.equal(await page.locator('.pf-detail .pf-world').count(),1);
      assert.equal(await page.locator('.pf-detail .pf-name').getAttribute('lang'),'ja');
    }
    await ctx.close();
    done([lang,width,'文字x' + zoom].join(' '));
  }
  // 全店が1度ずつ出て、要確認の店・根拠のない徒歩分や位置がない。
  {
    const {ctx,page,key} = await setup();
    await page.goto(base + 'food.html');
    await page.locator('[name=pref]').selectOption('*');
    await page.locator('.pf-card').first().waitFor();
    while (await key('more').count()) await key('more').click();
    assert.equal(await page.locator('.pf-card').count(),data.length);
    const cards = await names(page), now = new Date(Date.now() + 324e5).toISOString().slice(0,10);
    const inHoliday = now >= '2026-12-29' && now <= '2027-01-07'; // 期間中は時刻の無い文だけ
    for (const s of data) assert.equal(cards.filter(c => c.includes(s.name) && c.includes(inHoliday ? s.why : s.why_full || s.why)).length,1,s.name);
    assert.equal(data.filter(s => s.status !== 'ok').length,0);
    assert(data.filter(s => s.walk_min != null).every(s => s.walk_from),'起点の無い分は出さない');
    assert.equal(await page.locator('.pf-way:not(.pf-way-none)').filter({hasText:/徒歩/}).count(),data.filter(s => s.walk_min != null).length);
    const order = await page.locator('.pf-group').allTextContents();
    assert(order[0].startsWith('足をのばして') && order[1].startsWith('利用に条件のあるお店') && !order.some(x => x.startsWith('今日はお休み')) === !data.some(s => s.days?.[new Date(Date.now() + 324e5).toISOString().slice(0,10)]?.[0] === 0),order.join());
    for (const s of data.filter(s => s.condition)) assert.equal(await page.locator('.pf-card',{hasText:s.name}).locator('.pf-cond').count(),1,s.name);
    await key('map').click();
    const shopsWithPins = data.filter(s => s.lat != null && s.lon != null);
    assert.equal(shopsWithPins.length,25);
    await page.getByText(screenWords('ja').mapBoth,{exact:false}).waitFor();
    await page.getByText(screenWords('ja').mapSome).waitFor();
    if (leaflet) {
      await page.locator('.leaflet-interactive').first().waitFor();
      assert.equal(await page.locator('.leaflet-interactive').count(),Object.keys(index.spots).length + shopsWithPins.length,'聖地と確認済みの店だけ');
    }
    assert.equal(await page.locator('a[href*="mlat="]').count(),shopsWithPins.length);
    await ctx.close(); done('全' + data.length + '店・区分け・地図に確認済みの店だけ');
  }
  // 座標のある店は6言語で詳細から地図へ。外部の地図タイル・GAは読み込まない。
  for (const language of languages) {
    const {ctx,page} = await setup({width:320});
    await page.clock.setFixedTime(new Date('2027-01-08T03:00:00Z'));
    const fixture = base+'probe-1105.html';
    await page.route(fixture,route=>route.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}));
    await page.goto(fixture);
    const checked = await page.evaluate(async ({language,shops,index,base,withLeaflet,legend})=>{
      const {mountScreen} = await import('/assets/js/psj-food/screen.mjs');
      const {default:settings} = await import('/assets/js/psj-food/settings.mjs');
      const until = async fn => {
        for(let i=0;i<300;i++){
          if(fn()) return;
          await new Promise(r=>setTimeout(r,10));
        }
        throw Error('画面の読み込み待ち '+document.body.innerText.slice(0,80));
      };
      const results = [];
      for (const shop of shops) {
        const root = document.body.appendChild(document.createElement('div'));
        const id = shop.spot_id;
        const screen = mountScreen(root,{mode:'near',spot:{id,...index.spots[id]},index,language,
          siteRoot:base,settings,embedded:true,track(){}});
        await until(()=>root.querySelector('.pf-card'));
        root.querySelector('[data-key^="t:"][aria-pressed=true]')?.click();
        while(root.querySelector('[data-key=more]')) root.querySelector('[data-key=more]').click();
        const card = [...root.querySelectorAll('.pf-card')].find(c=>c.querySelector('.pf-name')?.textContent===shop.name);
        if (!card) throw Error(shop.name+' 一覧');
        card.querySelector('.pf-more').click();
        const detail = root.querySelector('.pf-detail');
        const local = shop.world[language];
        for (const term of [shop.name,shop.tip,local?.intro ?? shop.why,local?.regularNote ?? shop.closed,local?.hours89 ?? shop.hours])
          if (!detail.textContent.includes(term)) throw Error(shop.name+' '+language+' '+term);
        if (detail.querySelector('[data-key=official]').href!==new URL(shop.url).href) throw Error(shop.name+' 公式');
        detail.querySelector('[data-key=pin]').click();
        if(withLeaflet) await until(()=>root.querySelectorAll('.leaflet-interactive').length===2);
        if(!root.textContent.includes(legend) || !root.textContent.includes('OpenStreetMap')) throw Error(shop.name+' 凡例・出典');
        const links = root.querySelectorAll('.pf-places a');
        if(links.length!==1) throw Error(shop.name+' 店の数');
        const u = new URL(links[0].href);
        if(+u.searchParams.get('mlat')!==shop.lat || +u.searchParams.get('mlon')!==shop.lon) throw Error(shop.name+' 座標');
        results.push(shop.name);
        screen.unmount();
        root.remove();
      }
      return results;
    },{language,shops:data.filter(s=>s.lat!=null),index,base,withLeaflet:!!leaflet,legend:screenWords(language).mapBoth});
    assert.equal(new Set(checked).size,25);
    await ctx.close();
    done(language+' 25店の詳細・公式・地図');
  }
  // 検索・条件・保存・戻る・進む・位置・計測。
  {
    const {ctx,page,key} = await setup({height:600});
    await page.goto(base + 'food.html');
    await page.waitForFunction(() => seen.length);
    assert.deepEqual(await page.evaluate(() => seen),[['food_view',{screen:'find'}]],'見た、は画面に入った時に1回');
    await page.locator('[name=query]').fill('ｸﾏﾉ ｼｮｸ');
    await page.locator('[name=query]').press('Enter');
    await page.getByRole('status').filter({hasText:'該当する店はありません'}).waitFor();
    for (const [word,name] of [['江島神社','TODAI'],['しらす','とびっちょ'],['Ise Udon','ふくすけ'],['和田屋','和田屋'],['Kinkakuji','']]) {
      await page.locator('[name=query]').fill(word);
      await page.locator('[name=query]').press('Enter');
      if (name) await page.locator('.pf-card',{hasText:name}).first().waitFor();
      else assert.equal(await page.locator('.pf-card').count(),0);
    }
    assert(!page.url().includes('Kinkakuji'));
    await key('stop').click();
    await key('d:伊勢うどん').waitFor();
    assert.equal(await key('d:伊勢うどん').getAttribute('aria-pressed'),'true','検索をやめると元の料理へ');
    await key('by:spot').click();
    await page.locator('[name=pref]').selectOption('東京都');
    await page.locator('.pf-card',{hasText:'明治神宮'}).first().waitFor();
    const last = page.locator('.pf-more').nth(6);
    await last.scrollIntoViewIfNeeded();
    await last.focus();
    const y = await page.evaluate(() => scrollY);
    assert(y > 500);
    const label = await last.getAttribute('aria-label');
    await last.click();
    await page.locator('.pf-detail').waitFor();
    assert.equal(await page.evaluate(() => scrollY),0);
    assert.equal(await page.evaluate(() => document.activeElement.matches('h1')),true);
    await page.locator('.pf-save').click();
    assert.equal(await page.locator('.pf-save').getAttribute('aria-pressed'),'true');
    await page.goBack();
    await last.waitFor();
    assert(Math.abs(y - await page.evaluate(() => scrollY)) < 3,'位置が戻る');
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')),label);
    await page.goForward();
    await page.locator('.pf-detail').waitFor();
    await key('back').click();
    await last.waitFor();
    assert(Math.abs(y - await page.evaluate(() => scrollY)) < 3);
    await page.reload();
    await last.waitFor();
    await page.waitForFunction(y => Math.abs(scrollY - y) < 3,y);
    assert.equal(await page.locator('[name=pref]').inputValue(),'東京都','読み直しても条件が残る');
    await key('saved').click();
    assert.equal(await page.locator('.pf-card').count(),1);
    await page.locator('.pf-save').click();
    await page.getByRole('status').filter({hasText:'該当する店はありません'}).waitFor();
    await page.goBack();
    await page.locator('[name=pref]').selectOption('奈良県');
    await page.locator('.pf-card',{hasText:'Nara Halal'}).waitFor();
    await key('filter').click();
    await page.locator('[name=veg]').check();
    assert.equal(await page.locator('.pf-card').count(),1);
    assert.equal(await page.locator('[name=kids]').isDisabled(),true,'確かめた店が無い条件は選べない');
    await key('clear').click();
    await page.locator('.pf-more').first().click();
    await page.evaluate(() => document.querySelector('[data-key=official]').addEventListener('click',e => e.preventDefault()));
    await key('official').click();
    const seen = (await page.evaluate(() => seen)).filter(e => /^food_/.test(e[0]));
    assert.deepEqual(seen,[['food_shop_open'],['food_shop_official']]); // 読み直した後の分。戻る・進むでは増えない
    assert.equal((await page.evaluate(() => seen)).length,2,'推しはかりの計測が混ざらない');
    await ctx.close(); done('検索・条件・保存・戻る・進む・位置・読み直し・計測');
  }
  // キーボードと読み上げ。すべての操作に名前があり、絵は読み上げない。
  {
    const {ctx,page,key} = await setup();
    await page.goto(base + 'food.html#spot=' + ISE);
    await page.locator('.pf-card').first().waitFor();
    const nameless = await page.evaluate(() => [...document.querySelectorAll('.pf button,.pf a,.pf select,.pf input')].filter(e => !(e.getAttribute('aria-label') || e.textContent.trim() || e.closest('label'))).length);
    assert.equal(nameless,0);
    assert.equal(await page.locator('.pf img:not([alt=""])').count(),0);
    const levels = await page.evaluate(() => [...document.querySelectorAll('h1,h2,h3')].map(e => Number(e.tagName[1])));
    assert.equal(levels[0],1); levels.reduce((a,b) => { assert(b <= a + 1); return b; });
    await key('t:snack').focus();
    await page.keyboard.press('Space');
    assert.equal(await key('t:snack').getAttribute('aria-pressed'),'true');
    assert.equal(await page.evaluate(() => document.activeElement.dataset.key),'t:snack','選んでも位置を見失わない');
    await page.keyboard.press('Space');
    assert.equal(await key('t:snack').getAttribute('aria-pressed'),'false','もう一度押すと時間で絞らない');
    // 時間帯の記録が無い店も、時間で絞った時に黙って消さない
    await page.goto('about:blank');
    await page.goto(base + 'food.html#spot=osm-w52958212');
    await page.locator('.pf-card').first().waitFor();
    await page.goto('about:blank');
    await page.goto(base + 'food.html#spot=osm-w1353165321');
    await page.locator('.pf-card').first().waitFor();
    assert.equal(await page.locator('.pf-card',{hasText:'中神茶屋'}).locator('.pf-way').textContent(),'徒歩1分御本殿裏から');
    await page.goto('about:blank');
    await page.goto(base + 'food.html#spot=osm-w755073695');
    await page.locator('.pf-card').first().waitFor();
    assert.equal(await page.locator('.pf-card',{hasText:'興雲閣'}).count(),0,'保留の79番は出さない');
    await ctx.close(); done('キーボード・読み上げの名前・見出しの順');
  }
  // 圏外。一度開いた県と保存した店は使え、読んでいない県は「読み込めない」と分かる。
  {
    const {ctx,page,key} = await setup({sw:'allow'});
    await page.goto(base + 'food.html#spot=' + ISE);
    await page.locator('.pf-card').first().waitFor();
    await page.locator('.pf-save').first().click();
    await page.waitForFunction(async () => {
      const c = await caches.open('psj-v1');
      const need = ['food.html','assets/css/psj-food.css','data/gourmet.js?v=3.23.0',...['page','near','edition','settings','screen','screen-labels','labels','catalog','map','session','storage'].map(m => 'assets/js/psj-food/' + m + '.mjs')];
      return (await Promise.all(need.map(u => c.match(u)))).every(Boolean);
    },null,{timeout:20000});
    await page.waitForTimeout(2000); // sw.js の書き込みの途中で切ると、その控えは捨てられる
    await ctx.setOffline(true);
    await page.reload();
    await page.locator('.pf-card').first().waitFor();
    await page.getByText('圏外です').waitFor();
    assert.equal(await page.locator('.pf-card').count(),iseNames.length);
    await page.locator('.pf-more').first().click();
    assert.equal(await page.locator('.pf-detail a[href^="http"][target]').count(),0,'圏外では外へのリンクを出さない');
    await page.goBack();
    await key('saved').click();
    assert.equal(await page.locator('.pf-card').count(),1);
    await page.goto('about:blank');
    await page.goto(base + 'food.html');
    await page.locator('.pf-card').first().waitFor();
    await page.locator('[name=pref]').selectOption('福岡県');
    await key('retry').waitFor();
    await ctx.setOffline(false);
    await key('retry').click();
    await page.locator('.pf-card',{hasText:'小山田茶店'}).waitFor();
    await ctx.close(); done('圏外・読み直し・保存・復帰');
  }
  // 日本語の聖地のページ(詳細)の中。閉じ方と戻るが元の動きを壊さない。
  {
    const {ctx,page,key} = await setup();
    await page.goto(base + '#spot=' + ISE);
    const near = page.locator('#spot-detail .food-near');
    await near.locator('.pf-card').first().waitFor();
    assert.equal(await near.locator('.pf-card').count(),iseNames.length);
    await fits(page,'聖地の詳細');
    const box = page.locator('#spot-detail');
    await near.locator('.pf-more').nth(1).scrollIntoViewIfNeeded();
    const y = await box.evaluate(e => e.scrollTop);
    await near.locator('.pf-more').nth(1).click();
    await near.locator('.pf-detail').waitFor();
    await page.goBack();
    await near.locator('.pf-more').nth(1).waitFor();
    assert(Math.abs(y - await box.evaluate(e => e.scrollTop)) < 3);
    assert(page.url().endsWith('#spot=' + ISE));
    await near.locator('.pf-more').first().click();
    await page.locator('.detail-close').click();
    await page.waitForFunction(() => !location.hash);
    assert.equal(await box.evaluate(e => e.open),false);
    await page.evaluate(() => { location.hash = '#spot=' + encodeURIComponent(ALL_SPOTS.find(s => s.name === '靖国神社').id); });
    await page.locator('#detail-title',{hasText:'靖国神社'}).waitFor();
    await page.waitForTimeout(400);
    assert.equal(await near.isVisible(),false,'確かめた店の無い聖地では出さない');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !location.hash);
    await ctx.close(); done('聖地の詳細の中・閉じる・戻る・店の無い聖地');
  }
  // 英語の聖地ページ。
  if (existsSync(join(root,'en/spots/meiji-jingu-shrine.html')) || process.env.EN_SPOT) {
    const {ctx,page} = await setup();
    await page.goto(base + 'en/spots/' + (process.env.EN_SPOT || 'meiji-jingu-shrine.html'));
    await page.locator('.food-near .pf-card').first().waitFor();
    assert.equal(await page.locator('.food-near .pf-title').textContent(),'Eat nearby');
    assert.equal(await page.locator('h1').count(),1);
    await fits(page,'英語の聖地ページ');
    assert.equal((await page.evaluate(() => seen)).length,0,'下にある間は「見た」にしない');
    await page.locator('.food-near .pf-title').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => seen.length === 1 && seen[0][0] === 'food_view' && seen[0][1].screen === 'near');
    await ctx.close(); done('英語の聖地ページ');
  }
  // 地図の候補(設定を入れた時だけ)。紹介とは別の折りたたみで、開くまで読まない。
  if (volume) {
    candidates = true;
    const {ctx,page} = await setup();
    const asked = [];
    page.on('request',r => r.url().includes('food-nearby') && asked.push(r.url()));
    await page.goto(base + 'food.html#spot=' + ISE);
    await page.locator('.pf-osm').waitFor();
    assert.equal(asked.length,0);
    assert.equal(await page.locator('.pf-osm').evaluate(e => e.open),false);
    await page.locator('.pf-osm summary').click();
    await page.locator('.pf-osm li').first().waitFor();
    const text = await page.locator('.pf-osm').textContent();
    assert(text.includes('営業は未確認の、地図に載っている店') && text.includes('© OpenStreetMap contributors') && text.includes('ODbL') && /直線\d+m/.test(text) && !text.includes('徒歩'));
    assert.equal(asked.length,1);
    assert.equal(await page.locator('.pf-card').count(),iseNames.length,'紹介と混ざらない');
    const listed = await page.locator('.pf-osm li a').allTextContents();
    assert(!listed.some(n => iseNames.includes(n)),'紹介した店を重ねない');
    await fits(page,'地図の候補');
    await ctx.close(); done('地図の候補の折りたたみ');
    candidates = false;
  }
  assert.deepEqual(errors,[]);
  console.log(runs + '通りの画面試験に合格');
} finally {
  await browser.close();
  server.close();
}
