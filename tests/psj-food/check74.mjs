// 独立点検(FOOD-CHECK-74・FOOD-RECHECK-03)で見つかった問題の再発防止。直す前のコードでは落ちる。
//   node tests/psj-food/check74.mjs      環境変数は screen.mjs と同じ。FOOD_VOLUME_DIR があれば地図候補も見る。
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {existsSync, readFileSync, readdirSync, statSync} from 'node:fs';
import {extname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {gunzipSync, gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const {chromium} = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');

const root = fileURLToPath(new URL('../../',import.meta.url));
const volume = process.env.FOOD_VOLUME_DIR;
const types = {'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.gz':'application/gzip'};
const REMOVED = 'n6305158775'; // 東本願寺の近くで、点検の後に除いた店
let candidates = false, mapMode = 'now', shopPatch = null;
const mapAsked = [];
const server = createServer((req,res) => {
  let path = decodeURIComponent(new URL(req.url,'http://x').pathname);
  if (path.endsWith('/')) path += 'index.html';
  let file = join(root,path), body;
  if (volume && path.startsWith('/data/food-nearby/')) {
    mapAsked.push(path);
    if (mapMode === 'down') return res.writeHead(404).end();
    file = join(volume,path.slice(18));
  }
  if (path.includes('..') || !existsSync(file) || !statSync(file).isFile()) return res.writeHead(404).end();
  body = readFileSync(file);
  if (candidates && path.endsWith('/settings.mjs')) body = String(body).replace('mapCandidates: false','mapCandidates: true');
  if (mapMode === 'old' && path.endsWith('26.json.gz')) {
    const old = JSON.parse(gunzipSync(body));
    const at = old.spots.find(s => s[0] === 'osm-w619901207');
    delete old.screened;
    old.shops.push([REMOVED,'除いた店',0,Math.round(at[2]*1e6),Math.round(at[3]*1e6)]);
    body = gzipSync(JSON.stringify(old));
  }
  if (shopPatch && /\/data\/food-shops\/\d\d\.json$/.test(path)) { const file = JSON.parse(body); body = JSON.stringify({...file,shops:file.shops.map(shopPatch)}); }
  res.writeHead(200,{'Content-Type':(types[extname(file)] || 'application/octet-stream') + (/\.(html|js|mjs|css|json)$/.test(file) ? ';charset=utf-8' : ''),'Cache-Control':'no-store'}).end(body);
});
await new Promise(done => server.listen(0,'127.0.0.1',done));
const base = 'http://127.0.0.1:' + server.address().port + '/';
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
const data = readdirSync(join(root,'data/food-shops')).filter(f => f !== 'index.json').flatMap(f => JSON.parse(readFileSync(join(root,'data/food-shops',f))).shops);
const failed = [];
let runs = 0;
async function setup({at, width = 360, height = 640, zoom = 1, sw = 'block'} = {}) {
  const ctx = await browser.newContext({viewport:{width,height},serviceWorkers:sw,hasTouch:true,timezoneId:'America/New_York'}); // 端末が海外の時刻でも日本の日付で
  await ctx.route(u => !u.href.startsWith(base),r => r.abort());
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  if (at) await page.clock.setFixedTime(new Date(at));
  await page.addInitScript(zoom => {
    window.seen = [];
    Object.defineProperty(window,'track',{configurable:true,get:() => (...a) => window.seen.push(a),set() {}});
    if (zoom > 1) addEventListener('DOMContentLoaded',() => { document.documentElement.style.fontSize = 16 * zoom + 'px'; });
  },zoom);
  return {ctx,page,key:k => page.locator('[data-key="' + k + '"]')};
}
async function check(name,fn) {
  if (process.env.ONLY && !name.includes(process.env.ONLY)) return;
  try { await fn(); runs++; console.log('OK',name); }
  catch (e) { failed.push(name); console.log('NG',name,'\n  ',String(e.message).split('\n').slice(0,6).join('\n   ')); }
}
const open = async (page,url) => { await page.goto('about:blank'); await page.goto(base + url); await page.locator('.pf-card').first().waitFor(); };

// 1 見えている店は全部開く。どの時間帯でも、公式・戻る・位置・保存・計測1回まで。
const loose = [...new Set(data.filter(s => !s.time.length).map(s => s.spot_id))];
for (const lang of ['ja','en','zh','ko','fr','es']) await check('1 時間帯の記録が無い店も開く ' + lang,async () => {
  const {ctx,page,key} = await setup({zoom:lang === 'ja' ? 2 : 1});
  let opened = 0;
  try {
    for (const id of loose) for (const time of lang === 'ja' ? ['lunch','morning','snack','dinner'] : ['lunch']) {
      await open(page,(lang === 'ja' ? '' : lang + '/') + 'food.html#spot=' + id);
      if (await key('t:' + time).getAttribute('aria-pressed') !== 'true') await key('t:' + time).click();
      const names = data.filter(s => s.spot_id === id && !s.time.length).map(s => s.name);
      for (const name of names) {
        const button = page.locator('.pf-card',{hasText:name}).locator('.pf-more').first();
        await button.scrollIntoViewIfNeeded();
        const n = await page.evaluate(() => seen.filter(e => e[0] === 'food_shop_open').length);
        // 位置は、押すために画面が動き終わった「押した瞬間」で見る
        await page.evaluate(() => addEventListener('click',() => { window.pressedAt = scrollY; },{capture:true,once:true}));
        await button.click();
        await page.locator('.pf-detail').waitFor({timeout:4000});
        const y = await page.evaluate(() => pressedAt);
        assert.match(await key('official').getAttribute('href'),/^https?:/);
        assert.equal(await page.evaluate(() => seen.filter(e => e[0] === 'food_shop_open').length),n + 1);
        await page.goBack();
        await button.waitFor();
        assert.equal(await key('t:' + time).getAttribute('aria-pressed'),'true');
        assert(Math.abs(y - await page.evaluate(() => scrollY)) < 3,'位置');
        opened++;
      }
      if (lang !== 'ja') continue;
      const save = page.locator('.pf-save').last();
      await save.click(); assert.equal(await save.getAttribute('aria-pressed'),'true');
      await save.click(); assert.equal(await save.getAttribute('aria-pressed'),'false');
    }
    assert(opened >= loose.length);
  } finally { await ctx.close(); }
});
await check('1 ほかの聖地の店や、条件で外れた店までは開かない',async () => {
  const {createSession} = await import('../../assets/js/psj-food/session.mjs');
  const {untimed} = await import('../../assets/js/psj-food/catalog.mjs');
  const rows = data.filter(s => s.pref === '奈良県');
  const app = createSession({regions:{names:['奈良県'],load:async () => ({rows})},storage:{getItem:() => null,setItem() {}},online:() => true,track() {},also:untimed});
  await app.listing({pref:'奈良県',spot_id:'osm-w1134500300',time:'lunch',flags:[]});
  const v = app.snapshot(), far = v.catalog.find(s => s.spot_id !== 'osm-w1134500300');
  assert.equal(app.open('detail',far.key),false);
  assert.equal(app.open('detail',v.also[0].key),true);
  app.back(); app.filter({kind:'sake'});
  assert.equal(app.open('detail',v.also[0].key),false);
});

// 3 年末年始。休みと分かっている日は通常の時刻を出さず、分からない日は公式の案内へ。
const detailOf = async (page,spot,name) => {
  await open(page,'food.html#spot=' + spot);
  if (await page.locator('[data-key="t:lunch"]').getAttribute('aria-pressed') === 'true') await page.locator('[data-key="t:lunch"]').click();
  await page.locator('.pf-card',{hasText:name}).locator('.pf-more').click();
  await page.locator('.pf-detail').waitFor();
  return page.locator('.pf-detail').innerText();
};
await check('3 休みの日は通常の時刻を出さない(元日のそばじ)',async () => {
  const {ctx,page} = await setup({at:'2027-01-01T12:00:00+09:00'});
  try {
    const text = await detailOf(page,'osm-w29178625','そばじ アトレ川崎店');
    assert(!(await page.locator('.pf-detail dl').innerText()).includes('7:00'),'通常の時刻が出ている');
    assert(/今日はお休み/.test(text) && text.includes('1/2') && text.includes('10:00–21:00'));
    await open(page,'food.html#spot=osm-w29178625');
    assert.equal(await page.locator('.pf-group',{hasText:'今日はお休み'}).count() + await page.locator('.pf-bar',{hasText:'今日はお休み'}).count(),1);
  } finally { await ctx.close(); }
});
await check('3 日本の日付で切りかわり、分かっている日は時刻、1/8 で通常に戻る',async () => {
  const {ctx,page} = await setup({at:'2027-01-02T00:30:00+09:00'});
  try {
    let text = await detailOf(page,'osm-w29178625','そばじ アトレ川崎店');
    assert(!text.includes('今日はお休み') && text.includes('10:00–21:00'));
    assert(!text.includes('通常の営業時間'),'年末年始の期間中は通常の時刻を出さない');
    await page.clock.setFixedTime(new Date('2027-01-08T00:01:00+09:00'));
    text = await detailOf(page,'osm-w29178625','そばじ アトレ川崎店');
    assert(!text.includes('年末年始') && text.includes('7:00～23:00'));
  } finally { await ctx.close(); }
});
await check('3 日別が分からない店は「公式の案内で確認」を営業時間より上に出す',async () => {
  const {ctx,page} = await setup({at:'2026-12-28T12:00:00+09:00'});
  try {
    shopPatch = s => ({...s,days:undefined});
    const text = await detailOf(page,'osm-w173154847','舟和 浅草本店');
    const at = text.indexOf('年末年始は公式の案内で確認');
    assert(at > -1 && at < text.indexOf('10:00～19:00'));
    await page.clock.setFixedTime(new Date('2026-12-30T12:00:00+09:00'));
    const inside = await detailOf(page,'osm-w173154847','舟和 浅草本店');
    assert(inside.includes('年末年始は公式の案内で確認') && !inside.includes('10:00～19:00'),'分からない日に通常の時刻を出さない');
  } finally { shopPatch = null; await ctx.close(); }
});
// 点検NEWYEAR-04。館の時刻は店の営業時刻として出さず、受け渡しだけの日は食べられる店に並べない。
await check('年末年始 館の時刻だけの元日は「館の予定」(6言語)',async () => {
  const words = {"": "施設の予定です。この店の営業は未確認です。", "en": "These hours are for the building. We haven’t confirmed whether this shop is open.", "zh": "這是整棟商場的安排，這家店是否營業仍待確認。", "ko": "시설 전체 일정입니다. 이 매장의 영업 여부는 아직 확인되지 않았습니다.", "fr": "Ces horaires concernent le bâtiment. L’ouverture de ce commerce reste à confirmer.", "es": "Este horario corresponde al recinto. Aún no se ha confirmado si abre este local."};
  for (const [lang,word] of Object.entries(words)) {
    const {ctx,page} = await setup({at:'2027-01-01T12:00:00+09:00'});
    try {
      await open(page,(lang && lang + '/') + 'food.html#spot=osm-w303929291');
      const card = page.locator('.pf-card',{hasText:'フラゴラ'});
      await card.waitFor();
      assert((await card.locator('.pf-rest').innerText()).startsWith(word),lang);
      await card.locator('.pf-more').click();
      const text = await page.locator('.pf-newyear').innerText();
      assert(text.includes(word) && !/\d:\d\d/.test(text),lang + text);
      assert(!(await page.locator('.pf-detail dl').innerText()).match(/\d:\d\d/),'通常の時刻も出さない');
    } finally { await ctx.close(); }
  }
});
await check('年末年始 田中屋の大晦日は受け渡しだけで、昼の店に並べない',async () => {
  const {ctx,page} = await setup({at:'2026-12-31T12:00:00+09:00'});
  try {
    await open(page,'food.html#spot=osm-w52958212');
    const group = page.locator('.pf-group',{hasText:'今日は予約品の受け渡しだけ'}), bar = page.locator('.pf-bar',{hasText:'今日は予約品の受け渡しだけ'});
    assert.equal(await group.count() + await bar.count(),1);
    const names = await page.locator('.pf-card').allInnerTexts();
    const at = names.findIndex(n => n.includes('田中屋'));
    assert(at > -1 && names.slice(at).every(n => /田中屋|今日は/.test(n)),'受け渡しだけ・休みの店は後ろ');
    const text = await detailOf(page,'osm-w52958212','そば処 田中屋');
    assert(/12\/31\s*予約品の受け渡しだけ/.test(text) && !/営業（時刻/.test(text));
    await page.clock.setFixedTime(new Date('2026-12-29T12:00:00+09:00'));
    await open(page,'food.html#spot=osm-w52958212');
    assert.match(await page.locator('.pf-card',{hasText:'田中屋'}).locator('.pf-rest').innerText(),/予約品の受け渡しだけ 12\/31/);
  } finally { await ctx.close(); }
});
await check('年末年始 夜だけ分かっている日と予定の日は、一覧でも断りを出す',async () => {
  for (const [at,spot,name,want] of [['2026-12-31','osm-w555110597','五十鈴川カフェ',/21時〜翌5時.*昼.*未確認/],['2026-12-29','wd-Q917195','峰道レストラン',/予定.*10:00–15:30/],['2027-01-07','wd-Q917195','峰道レストラン',/今日はお休み/]]) {
    const {ctx,page} = await setup({at:at + 'T12:00:00+09:00'});
    try {
      await open(page,'food.html#spot=' + spot);
      await page.locator('.pf-card').first().waitFor();
      if (!await page.locator('.pf-card',{hasText:name}).count()) await page.locator('[data-key="alltimes"]').click();
      assert.match(await page.locator('.pf-card',{hasText:name}).locator('.pf-rest').innerText(),want,name);
    } finally { await ctx.close(); }
  }
});
// 4 期間つきの中休み
await check('4 すし哲の平日の中休み',async () => {
  const {ctx,page} = await setup({at:'2026-12-28T15:30:00+09:00'});
  try {
    const text = await detailOf(page,'osm-w61904156','すし哲');
    assert(text.includes('11:00～15:00、16:30～22:00') && text.includes('平日') && text.indexOf('16:30～22:00') < text.indexOf('11:00～22:00'));
    await page.clock.setFixedTime(new Date('2027-02-01T12:00:00+09:00'));
    assert(!(await detailOf(page,'osm-w61904156','すし哲')).includes('16:30'));
  } finally { await ctx.close(); }
});
await check('5 根拠の届かない店と保留の店は出ない',async () => {
  for (const name of ['荒木屋','そば処 八雲','喫茶きっちん','食堂 暁316','お茶処 花結び','くろゆりの里','食彩館せせらぎ','道の駅 瀬女','抹茶館','延暦寺会館']) assert(!data.some(s => s.name.includes(name)),name);
});

// 地図の候補。古い版の控えから、除いた店を戻さない。
if (volume) {
  candidates = true;
  const expand = async page => {
    await page.locator('.pf-osm summary').click();
    await page.locator('.pf-osm li, .pf-osm [role=status]:not(:text("読み込み中"))').first().waitFor();
    while (await page.locator('.pf-osm button',{hasText:'続きを見る'}).count()) await page.locator('.pf-osm button',{hasText:'続きを見る'}).click();
    return page.locator('.pf-osm').innerHTML();
  };
  for (const how of ['404','圏外']) await check('地図 古い控え+' + how + ' でも除いた店は0件。お気に入りは残る',async () => {
    const {ctx,page} = await setup({sw:how === '圏外' ? 'allow' : 'block'});
    try {
      // 古い版が端末に残った形を、前の保存先と sw.js の保存先の両方に作る
      mapMode = 'old';
      await open(page,'food.html#spot=osm-w619901207');
      await page.locator('.pf-save').first().click();
      await page.evaluate(async () => {
        const url = new URL('data/food-nearby/26.json.gz',location.href).href, r = await fetch(url);
        for (const name of ['pilgrimage-food-v1','psj-v1']) await (await caches.open(name)).put(url,r.clone());
      });
      if (how === '圏外') { await page.waitForFunction(async () => !!(await (await caches.open('psj-v1')).match('assets/js/psj-food/volume.mjs')) || !!(await fetch('assets/js/psj-food/volume.mjs')).ok); await page.waitForTimeout(4000); }
      mapMode = 'down';
      if (how === '圏外') await ctx.setOffline(true);
      await page.reload();
      await page.locator('.pf-card').first().waitFor();
      const html = await expand(page);
      assert(!html.includes(REMOVED) && !html.includes('除いた店'),'除いた店が戻った');
      assert.equal(await page.locator('.pf-osm li').count(),0);
      assert(html.includes('再読み込み'));
      assert.equal(await page.locator('.pf-save[aria-pressed=true]').count(),1,'お気に入りが消えた');
      if (how === '404') {
        mapMode = 'now';
        await page.locator('.pf-osm button').click();
        await page.locator('.pf-osm li').first().waitFor();
        assert(!(await page.locator('.pf-osm').innerHTML()).includes(REMOVED));
      }
    } finally { mapMode = 'now'; await ctx.close(); }
  });
  await check('地図 今の版の控えは、通信できなくても出典と「保存時の情報」つきで使える',async () => {
    const {ctx,page} = await setup();
    try {
      await open(page,'food.html#spot=osm-w619901207'); await expand(page);
      mapMode = 'down'; await page.reload(); await page.locator('.pf-card').first().waitFor();
      const html = await expand(page);
      assert(await page.locator('.pf-osm li').count() > 20);
      assert(html.includes('保存時の情報です') && html.includes('OpenStreetMap contributors') && html.includes('ODbL'));
    } finally { mapMode = 'now'; await ctx.close(); }
  });
  await check('地図 東京は聖地ごとの小さいファイルを使い、無ければ県のファイル',async () => {
    const {ctx,page} = await setup();
    try {
      mapAsked.length = 0;
      await open(page,'food.html#spot=osm-w173154847'); await expand(page);
      assert.deepEqual(mapAsked,['/data/food-nearby/13/osm-w173154847.json.gz']);
      const {loadSpot} = await import('../../assets/js/psj-food/volume.mjs');
      const asked = [], fetcher = async url => { asked.push(new URL(url).pathname.slice(1)); const f = join(volume,new URL(url).pathname.slice(1)); return asked.length === 1 ? new Response('',{status:404}) : new Response(readFileSync(f)); };
      const r = await loadSpot('東京都','osm-w173154847',{base:'https://x.test/',fetcher,online:() => true,getCache:async () => { throw 0; }});
      assert.deepEqual(asked,['13/osm-w173154847.json.gz','13.json.gz']); assert(r.rows.length);
    } finally { await ctx.close(); }
  });
  await check('地図 紹介した店は候補に重ねない',async () => {
    const {ctx,page} = await setup();
    try {
      await open(page,'food.html#spot=osm-w555110597');
      await expand(page);
      const names = await page.locator('.pf-osm li a').allTextContents();
      for (const n of ['ふくすけ','海老丸','五十鈴川カフェ']) assert(!names.some(x => x.includes(n)),n);
    } finally { await ctx.close(); }
  });
}
await browser.close(); server.close();
console.log(runs + '件合格',failed.length + '件不合格');
process.exit(failed.length ? 1 : 0);
