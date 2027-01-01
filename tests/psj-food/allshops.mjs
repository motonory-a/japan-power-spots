import { localDay } from '../../assets/js/psj-food/screen-labels.mjs';
// 全店を機械で回す試験。人の抜き取りより先に見つけるための2本。
//   A 期間中の画面のどこにも、その店の日別表に無い時刻が出ない(全店×全日)
//   B 配布から外した店が、どの経路(一覧・検索・保存・直リンク・圏外・古い控え)からも出ない
// ほかに、保存した店の照合・0時またぎ・平日の注記。環境変数は screen.mjs と同じ。ONLY=A などで絞れる。
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {existsSync, readFileSync, readdirSync, statSync} from 'node:fs';
import {extname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const {chromium} = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');

const root = fileURLToPath(new URL('../../',import.meta.url));
const json = p => JSON.parse(readFileSync(join(root,p),'utf8'));
const types = {'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.txt':'text/plain'};
const index = json('data/food-shops/index.json'), rules = json('scripts/food_shops/rules.json');
const files = Object.fromEntries(readdirSync(join(root,'data/food-shops')).filter(f => f !== 'index.json').map(f => [f,json('data/food-shops/' + f)]));
const shops = Object.values(files).flatMap(f => f.shops);
let mode = 'now'; // 店データの返し方。now=今の版 / 404 / old=古い版を通信で返す
const server = createServer((req,res) => {
  let path = decodeURIComponent(new URL(req.url,'http://x').pathname);
  if (path.endsWith('/')) path += 'index.html';
  const file = join(root,path), name = path.match(/^\/data\/food-shops\/(.+)$/)?.[1];
  if (name && mode === '404' && name !== 'index.json' || name && mode === 'none') return res.writeHead(404).end();
  if (name && mode === 'old' && name !== 'index.json') return res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify(oldFile(name,true)));
  if (path.includes('..') || !existsSync(file) || !statSync(file).isFile()) return res.writeHead(404).end();
  res.writeHead(200,{'Content-Type':(types[extname(file)] || 'application/octet-stream') + ';charset=utf-8','Cache-Control':'no-store'}).end(readFileSync(file));
});
await new Promise(done => server.listen(0,'127.0.0.1',done));
const base = 'http://127.0.0.1:' + server.address().port + '/';
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
const failed = [];
let runs = 0;
async function check(name,fn) {
  if (process.env.ONLY && !name.startsWith(process.env.ONLY)) return;
  try { await fn(); runs++; console.log('OK',name); }
  catch (e) { failed.push(name); console.log('NG',name,'\n  ',String(e.message).split('\n').slice(0,14).join('\n   ')); }
}
async function setup({at, offline = false, seed = null} = {}) {
  const ctx = await browser.newContext({viewport:{width:393,height:852},serviceWorkers:'block',timezoneId:'America/Los_Angeles'});
  await ctx.route(u => !u.href.startsWith(base),r => r.abort());
  const page = await ctx.newPage();
  page.setDefaultTimeout(30000);
  if (at) await page.clock.setFixedTime(new Date(at));
  if (seed) {
    await page.goto(base + 'robots.txt');
    await page.evaluate(async ({caches:kept,saved}) => {
      const cache = await caches.open('pilgrimage-food-v1');
      for (const [f,body] of Object.entries(kept || {})) await cache.put(new URL('/data/food-shops/' + f,location).href,new Response(JSON.stringify(body)));
      if (saved) localStorage.setItem('psj.food.saved.v1',JSON.stringify(saved));
    },seed);
  }
  if (offline) {
    await page.addInitScript(() => Object.defineProperty(navigator,'onLine',{get:() => false}));
    await ctx.route(u => u.pathname.startsWith('/data/food-shops/'),r => r.abort());
  }
  return {ctx,page,key:k => page.locator('[data-key="' + k + '"]')};
}
const settled = page => page.waitForFunction(() => { const m = document.querySelector('.pf-main'); if (!m) return !!document.querySelector('#food > .pf-status ~ .pf-wide'); return ![...m.querySelectorAll('[role=status]')].some(x => /読み込み中/.test(x.textContent)); });
const go = async (page,url) => { await page.goto('about:blank'); await page.goto(base + url); await settled(page).catch(() => {}); };

// ---- A ----
// 全部の聖地の一覧と、全部の店のくわしい画面を、ページを開き直さずに組み立てて読む。
function readAll({spots,language,siteRoot}) {
  return (async () => {
    const [{mountScreen},{default:settings}] = await Promise.all([import('/assets/js/psj-food/screen.mjs'),import('/assets/js/psj-food/settings.mjs')]);
    const index = await (await fetch('/data/food-shops/index.json')).json();
    const memo = window.memo ||= new Map(), out = [], lunch = [];
    const fetcher = async url => { if (!memo.has(url)) memo.set(url,await (await fetch(url)).text()); return new Response(memo.get(url)); };
    // 全組の文言試験では、履歴の待機を省く。実ブラウザーの戻る・位置はscreen.mjsで別に検査。
    const box = document.body.appendChild(document.createElement('div'));
    box.hidden = true;
    let baseState;
    history.replaceState = state => { baseState = state; };
    history.pushState = () => {};
    history.back = () => dispatchEvent(new PopStateEvent('popstate',{state:baseState}));
    const until = async ok => { for (let i = 0; !ok(); i++) { if (i > 4000) throw new Error('待ちきれない'); await new Promise(r => setTimeout(r,2)); } };
    for (const id of spots) {
      let v;
      const screen = mountScreen(box,{mode:'near',spot:{id,...index.spots[id]},index,siteRoot,settings,fetcher,language,embedded:true,track() {},onView:x => { v = x; }});
      await until(() => v && !v.loading);
      // 昼で絞った一覧の、見出しと店の組
      const noon = box.querySelector('[data-key="t:lunch"]');
      if (noon.getAttribute('aria-pressed') !== 'true') noon.click();
      while (box.querySelector('[data-key=more]')) box.querySelector('[data-key=more]').click();
      let title = '';
      for (const n of box.querySelectorAll('.pf-bar h2,.pf-bar h3,.pf-bar h4,.pf-group,.pf-card')) {
        if (n.matches('.pf-card')) lunch.push({id,title,shop:n.querySelector('.pf-more').getAttribute('aria-label')}); else title = n.textContent;
      }
      box.querySelector('[data-key^="t:"][aria-pressed=true]')?.click();
      while (box.querySelector('[data-key=more]')) box.querySelector('[data-key=more]').click();
      const keys = [...box.querySelectorAll('.pf-card .pf-more')].map(b => b.dataset.key);
      for (const key of keys) {
        const button = box.querySelector('[data-key="' + CSS.escape(key) + '"]');
        const card = button.closest('.pf-card'), group = card.textContent;
        const rest = card.querySelector('.pf-rest')?.textContent || '';
        button.click();
        const detail = box.querySelector('.pf-detail'), copy = detail.cloneNode(true);
        const days = [...detail.querySelectorAll('.pf-newyear li')].map(li => [...li.children].map(x => x.textContent));
        copy.querySelector('.pf-newyear ul')?.remove();
        const review = detail.querySelector('details[data-review]');
        let proof = null;
        if (review) {
          review.open = true;
          review.dispatchEvent(new Event('toggle'));
          proof = {
            extra:review.querySelector('.pf-visit-extra')?.textContent || '',
            notes:[...review.querySelectorAll('dd')].map(x => x.textContent),
            links:[...review.querySelectorAll('a')].map(a => a.href)
          };
        }
        out.push({later:detail.querySelector('.pf-later')?.textContent||'',proof,key:key.slice(5),name:detail.querySelector('.pf-name').textContent,card:group,rest,days,ruled:!!detail.querySelector('.pf-newyear'),detail:copy.textContent});
        box.querySelector('[data-key=back]').click();
        await until(() => box.querySelector('[data-key="' + CSS.escape(key) + '"]'));
      }
      screen.unmount();
    }
    box.remove();
    for (const method of ["replaceState","pushState","back"]) delete history[method];
    return {out,lunch};
  })();
}
import {screenWords} from '../../assets/js/psj-food/screen-labels.mjs';
function checkReservation(shop,row,lang) {
  const expected = new Map([['地酒と和食 三十三間堂','reserveDinner'],['鉄板焼 石心亭','reserve'],['和田屋','reserve']]).get(shop.name);
  if (expected) {
    const label=screenWords(lang)[expected];
    assert.equal(shop.condition?.type,expected,shop.name);
    assert.ok(row.card.includes(label) && row.detail.includes(label),shop.name+' '+lang+' '+label);
  }
  if (['夢香台 駿河屋','ロビーラウンジ グランジュール'].includes(shop.name)) {
    assert.ok(!shop.condition,shop.name);
  }
}
const CLOCK = /(?:\d{1,2}|[一二三四五六七八九十]+)\s*(?:[:：]\s*\d{2}|時(?!間))/;
const all = Object.keys(index.spots);
const find = r => { const [pref,id] = JSON.parse(r.key); return shops.find(s => s.pref === pref && s.spot_id === id && s.name === r.name); };
const holiday = ['2026-12-29','2026-12-30','2026-12-31','2027-01-01','2027-01-02','2027-01-03','2027-01-04','2027-01-05','2027-01-06','2027-01-07'];
const plain = s => s.replace(/\s+/g,'');
await check('A 期間中の全店×前後を含む12日×6言語:日別表に無い時刻が、一覧にも、くわしい画面にも出ない',async () => {
  const {ctx,page} = await setup({at:'2026-12-29T00:00:01+09:00'});
  const bad = [];
  try {
    await page.goto(base + 'robots.txt');
    for (const day of ['2026-12-28', ...holiday, '2027-01-08']) for (const language of ['ja','en','zh','ko','fr','es']) {
      await page.clock.setFixedTime(new Date(day + (day === holiday[0] ? 'T00:00:01+09:00' : day === holiday.at(-1) ? 'T23:59:58+09:00' : 'T12:00:00+09:00')));
      console.log(day,language);
      const {out:rows,lunch} = await page.evaluate(readAll,{spots:all,language,siteRoot:base});
      if (language === 'ja') for (const x of lunch) {
        const s = shops.find(s => s.spot_id === x.id && x.shop.endsWith(' · ' + s.name)), code = s.days?.[day]?.[0];
        const want = {0:'今日はお休み',3:'今日は予約品の受け渡しだけ',4:'今日は時間や使い方が限られます'}[code];
        if (want ? !x.title.startsWith(want) : /^今日は/.test(x.title)) bad.push(day + ' 昼の一覧の見出し ' + s.name + ' ' + x.title);
      }
      const held = ['三峯神社 興雲閣（昼会席）','休暇村能登千里浜 レストラン日本海'];
      assert.equal(new Set(rows.map(r => r.key)).size + held.length,516 + 25 + 61);
      for (const name of held) assert(!rows.some(r => r.name === name), name);
      assert.equal(rows.length,shops.length,day + ' 全店を開けていない');
      for (const r of rows) {
        const s = find(r), at = day + ' ' + language + ' ' + (s?.name || r.key), table = s?.days || {}, now = table[day];
        if (!s) { bad.push(at + ' 店が合わない'); continue; }
        checkReservation(s,r,language);
        if (s.review) {
          // 同じ番号の原稿と全文照合し、価格や締切だけの違いも検出。
          const fields = ['food','booking','kids','dress','visit','dates'];
          assert.deepEqual(r.proof?.notes, fields.map(k => s.review.facts[k]).filter(Boolean), at);
          assert.deepEqual(r.proof.links, s.review.refs.map(u => new URL(u).href), at);
        }
        if (language !== 'ja') {
          const local = s.world[language], special = holiday.includes(day);
          const intro = special && local.holidayIntro || local.intro;
          const note = special ? local.holidayNote ?? local.note : local.note || local.regularNote;
          const description = special ? local.holidayDescription ?? local.description : local.description;
          const extra = special && (local.holidayNote != null ? local.note.slice(local.holidayNote.length)
            : local.holidayDescription != null ? local.description.slice(local.holidayDescription.length) : '');
          assert.equal(r.proof?.extra || '', extra ? extra.trim() : '', at + ' 来店補足');
          if (special && [local.regularNote, local.holidayIntro && local.intro].some(x => x && (r.card.includes(x) || r.detail.includes(x)))) bad.push(at + ' 通常時刻');
          for (const word of [intro, description, note, s.reading].filter(Boolean)) {
            if (!r.card.includes(word) || !r.detail.includes(word)) bad.push(at + ' 翻訳・読みの欠落 ' + word);
          }
        }
        if (!holiday.includes(day)) continue;
        if (!r.ruled) bad.push(at + ' 年末年始の欄が無い');
        // 予約締切などの個別条件だけを除き、通常営業時間の混入は引き続き検出する。
        const visit = language === 'ja' ? s.visit : s.visit && ((s.world[language].holidayNote ?? s.world[language].note) || (s.world[language].holidayDescription ?? s.world[language].description));
        if (visit) assert(r.detail.includes(visit) && r.card.includes(visit), at + ' 来店条件');
        const outside = [r.detail, r.card.replace(r.rest,'')].map(text =>
          text.replaceAll(s.name,'').replace(visit || '', '').match(CLOCK)).find(Boolean);
        if (outside) bad.push(at + ' 表の外の時刻:' + outside[0]);
        if (CLOCK.test(r.rest) && !([1,4].includes(now?.[0]) && plain(r.rest).endsWith(plain(localDay(now[1],language))))) bad.push(at + ' 札の時刻が今日の表と違う:' + r.rest);
        const allowed = new Set(Object.entries(table).filter(([d,v]) => d >= day && [1,4].includes(v[0])).map(([,v]) => localDay(v[1],language)));
        for (const [,text] of r.days) if (CLOCK.test(text) && !allowed.has(text)) bad.push(at + ' 欄の時刻が表に無い:' + text);
        if (r.proof && s.name === 'あつた蓬莱軒 神宮店') {
          const compact = (r.detail + r.proof.notes.join('')).replace(/[, .]/g,'');
          assert(/16500/.test(compact) && /10[%％]/.test(compact) && !/2027|11:00|19:00/.test((s.world[language]?.description || '') + r.proof.notes.join('')), at);
        }
        if (language !== 'ja') continue;
        if ((now?.[0] === 0) !== r.detail.includes('今日はお休み')) bad.push(at + ' 今日はお休み、が表と違う');
        if (now?.[0] === 2 && !/^施設の予定/.test(r.rest)) bad.push(at + ' 館の予定');
        // 夜・売店・朝食だけなどの日は、断りを一覧の札にもくわしい画面にも出す。
        if (now?.[0] === 4 && !(plain(r.rest).endsWith(plain(localDay(now[1],language))) && r.days.some(([,x]) => x === now[1]))) bad.push(at + ' 断りが出ていない');
        // 今日が営業と分かっていない店を、営業と言わない。
        if (now?.[0] !== 1 && /営業（|今日は営業/.test(r.card)) bad.push(at + ' 営業と出ている');
      }
    }
    assert.equal(bad.length,0,bad.length + '件\n' + bad.slice(0,12).join('\n'));
  } finally { await ctx.close(); }
});
await check('A 期間の外(1/8)は、通常の時刻と補足の全文に戻る',async () => {
  const {ctx,page} = await setup({at:'2027-01-08T00:00:01+09:00'});
  try {
    await page.goto(base + 'robots.txt');
    const {out:rows} = await page.evaluate(readAll,{spots:all,language:'ja',siteRoot:base});
    for (const r of rows) {
      const s = find(r);
      assert(!r.ruled,s.name);
      for (const text of [s.hours,s.tip_full || s.tip,s.why_full || s.why]) assert(!text || r.detail.includes(text.trim()),s.name + ' ' + text);
    }
  } finally { await ctx.close(); }
});

// ---- B ----
// 外した店。rules.json の hold に足したら、ここにも聖地を足す(足りなければ落ちる)。
const where = {'荒木屋':'osm-w52958212','そば処 八雲':'osm-w52958212','喫茶きっちん':'osm-w797748245','食堂 暁316':'osm-n1389203060','お茶処 花結び':'osm-n1389203060',
  'くろゆりの里':'osm-r11975106','食彩館せせらぎ':'osm-r11975106','道の駅 瀬女':'osm-r11975106','延暦寺会館（精進料理）':'wd-Q917195','MACCHA HOUSE 抹茶館（WITH HARAJUKU 2階）':Object.keys(index.spots).find(k => index.spots[k].name.startsWith('明治神宮'))};
const removed = Object.keys(rules.hold).map(name => {
  const spot_id = where[name];
  assert(spot_id && index.spots[spot_id],name + ' の聖地を tests/psj-food/allshops.mjs に足す');
  const {pref,name:spot} = index.spots[spot_id];
  return {spot,spot_id,pref,name,kind:'meal',why:'前の版の紹介',url:'https://removed.example/' + encodeURIComponent(name),source:['https://removed.example/'],checked:'2026-12-25',status:'ok',dish:[],time:['lunch']};
});
const spotsOf = [...new Set(removed.map(s => s.spot_id))];
function oldFile(name,versioned) {
  const f = files[name], rows = [...f.shops,...removed.filter(s => index.prefs[s.pref].file === name)];
  return versioned ? {edition:f.edition - 1,shops:rows} : rows;
}
const oldIndex = versioned => { const {edition,digest,...rest} = index; return versioned ? {...rest,edition:edition - 1} : rest; };
const oldCaches = versioned => Object.fromEntries([['index.json',oldIndex(versioned)],...Object.keys(files).map(f => [f,oldFile(f,versioned)])]);
const normal = async rows => { const {normalize} = await import('../../assets/js/psj-food/catalog.mjs'); return rows.map(s => normalize(s,s.pref)); };
async function none(page,at) {
  const text = await page.locator('#food').evaluate(n => { const c = n.cloneNode(true); c.querySelectorAll('.pf-away').forEach(x => x.remove()); return c.textContent + [...n.querySelectorAll('a')].map(a => a.href).join(' '); });
  for (const s of removed) assert(!text.replace(/「[^」]*」の検索結果/,'').includes(s.name) && !text.includes('removed.example'),at + ' に ' + s.name);
}
async function routes(page,key,at) {
  for (const id of spotsOf) {
    await go(page,'food.html#spot=' + id);
    await none(page,at + ' 直リンク');
    if (await key('t:lunch').count() && await key('t:lunch').getAttribute('aria-pressed') === 'true') await key('t:lunch').click();
    await none(page,at + ' 聖地の一覧');
    if (await key('map').count() && await key('map').isEnabled().catch(() => false)) { await key('map').click(); await none(page,at + ' 地図の一覧'); }
  }
  await go(page,'food.html');
  if (!await key('query').count()) return; // 一覧ごと取得できない時は、店を1つも出さない
  for (const s of removed) {
    await key('query').fill(s.name); await page.keyboard.press('Enter');
    await settled(page); await none(page,at + ' 検索');
  }
  await key('saved').click(); await settled(page); await none(page,at + ' 保存');
  assert.equal(await page.locator('.pf-away').count(),removed.length,at + ' 保存した外した店は、断りと解除だけ');
  assert.equal(await page.locator('.pf-away a, .pf-away .pf-more, .pf-away .pf-why').count(),0);
}
for (const [label,versioned] of [['版の無い古い控え',false],['前の版の控え',true]]) {
  for (const [state,opt] of [['通信できる',{}],['404',{server:'404'}],['一覧も404',{server:'none'}],['通信で古い版が返る',{server:'old'}],['圏外',{offline:true}]])
    await check('B 外した' + removed.length + '店が出ない:' + label + '・' + state,async () => {
      const {ctx,page,key} = await setup({at:'2027-01-01T12:00:00+09:00',offline:opt.offline,seed:{caches:oldCaches(versioned),saved:await normal(removed)}});
      mode = opt.server || 'now';
      try { await routes(page,key,label + ' ' + state); }
      finally { mode = 'now'; await ctx.close(); }
    });
}
await check('B 今の版の控えなら、404でも圏外でも使える',async () => {
  for (const opt of [{server:'none'},{offline:true}]) {
    const {ctx,page} = await setup({at:'2027-01-01T12:00:00+09:00',offline:opt.offline,seed:{caches:{'index.json':index,...files}}});
    mode = opt.server || 'now';
    try {
      for (const id of spotsOf) {
        await go(page,'food.html#spot=' + id);
        await page.locator('.pf-card').first().waitFor();
        await none(page,'今の版');
      }
    } finally { mode = 'now'; await ctx.close(); }
  }
});

// ---- 保存・日付・平日 ----
const soba = shops.find(s => s.name === 'そばじ アトレ川崎店');
await check('C 保存した店は消さず、今のデータで出す。元日の51は休み。外した店は断りと解除だけ',async () => {
  const old = await normal([...removed,{...soba,days:undefined,days_source:undefined,url:'https://old.example/soba',source:['https://old.example/soba'],tip:'通常は7時から。'}]);
  const {ctx,page,key} = await setup({at:'2027-01-01T12:00:00+09:00',seed:{saved:old}});
  try {
    await go(page,'food.html');
    await key('saved').click(); await settled(page);
    const card = page.locator('.pf-card:not(.pf-away)');
    assert.equal(await card.count(),1);
    assert.match(await card.innerText(),/今日はお休み/);
    assert.equal(await page.locator('.pf-away',{hasText:'掲載を休んでいます'}).count(),removed.length);
    const kept = await page.evaluate(() => JSON.parse(localStorage['psj.food.saved.v1']));
    assert.equal(kept.length,removed.length + 1,'保存を勝手に消さない');
    assert.equal(kept.find(s => s.name === soba.name).url,soba.url);
    await card.locator('.pf-more').click();
    assert.match(await page.locator('.pf-newyear').innerText(),/今日はお休み/);
    await key('back').click();
    await page.locator('.pf-away button').first().click();
    assert.equal(await page.locator('.pf-away').count(),removed.length - 1);
    // 聖地の一覧でも、保存の印が付いたまま(公式リンクが変わっても同じ店)
    await go(page,'food.html#spot=' + soba.spot_id);
    assert.equal(await page.locator('.pf-card',{hasText:soba.name}).locator('.pf-save').getAttribute('aria-pressed'),'true');
  } finally { await ctx.close(); }
});
await check('C 圏外で控えが無い時は、保存した店も古い案内を出さない',async () => {
  const {ctx,page,key} = await setup({at:'2027-01-01T12:00:00+09:00',offline:true,seed:{caches:{'index.json':index},saved:await normal([soba])}});
  try {
    await go(page,'food.html');
    await key('saved').click(); await settled(page);
    assert.match(await page.locator('.pf-away').innerText(),/確かめられません/);
    assert.equal(await page.locator('.pf-card:not(.pf-away)').count(),0);
  } finally { await ctx.close(); }
});
await check('D 日本の0時をまたぐと出し直す(画面に戻った時・開いたまま)',async () => {
  const {ctx,page} = await setup();
  try {
    await page.clock.install({time:new Date('2026-12-31T23:59:50+09:00')});
    const detail = async () => {
      await go(page,'food.html#spot=' + soba.spot_id);
      await page.locator('.pf-card',{hasText:soba.name}).locator('.pf-more').click();
      assert(!(await page.locator('.pf-detail').innerText()).includes('今日はお休み'));
    };
    await detail();
    await page.clock.runFor(12000);
    assert.match(await page.locator('.pf-newyear').innerText(),/今日はお休み/,'開いたまま');
    assert(!(await page.locator('.pf-newyear').innerText()).includes('12/31'));
  } finally { await ctx.close(); }
  const two = await setup({at:'2026-12-31T23:59:59+09:00'});
  try {
    await go(two.page,'food.html#spot=' + soba.spot_id);
    await two.page.locator('.pf-card',{hasText:soba.name}).locator('.pf-more').click();
    await two.page.clock.setFixedTime(new Date('2027-01-01T00:00:01+09:00'));
    await two.page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    assert.match(await two.page.locator('.pf-newyear').innerText(),/今日はお休み/,'画面に戻った時');
  } finally { await two.ctx.close(); }
});
await check('E すし哲の平日の注記は、土日祝に出さない',async () => {
  for (const [day,weekday] of [['2026-12-28',true],['2027-01-08',true],['2027-01-09',false],['2027-01-10',false],['2027-01-11',false],['2027-01-12',true],['2027-02-01',false]]) {
    const {ctx,page} = await setup({at:day + 'T12:00:00+09:00'});
    try {
      await go(page,'food.html#spot=osm-w61904156');
      if (!await page.locator('.pf-card',{hasText:'すし哲'}).count()) await page.locator('[data-key="alltimes"]').click();
      await page.locator('.pf-card',{hasText:'すし哲'}).locator('.pf-more').click();
      const text = await page.locator('.pf-detail').innerText();
      assert.equal(text.includes('の平日') && text.includes('16:30～22:00'),weekday,day);
      assert.equal(text.includes('土日祝の営業時間'),weekday,day);
    } finally { await ctx.close(); }
  }
});
await check('1123 角八本店の1月後半の不一致は、4日×6言語で確認を促す',async () => {
  const k = shops.find(s => s.name === '御菓子司 角八本店');
  const {ctx,page} = await setup({at:'2027-01-15T12:00:00+09:00'});
  try {
    await page.goto(base + 'robots.txt');
    for (const d of [15,22,28,29]) {
      const day = '2027-01-' + d;
      await page.clock.setFixedTime(new Date(day + 'T12:00:00+09:00'));
      assert.equal(k.days[day],undefined);
      for (const language of ['ja','en','zh','ko','fr','es']) {
        const {out} = await page.evaluate(readAll,{spots:[k.spot_id],language,siteRoot:base});
        const detail = out.find(r => r.name === k.name).detail;
        assert(detail.includes(language === 'ja' ? '店に確認' : k.world[language].regularNote),day + ' ' + language);
      }
    }
  } finally { await ctx.close(); }
});
await check('1146 通常の休みと異なる営業・臨時休業・期間外の休み',async()=>{
  const {ctx,page}=await setup({at:'2027-01-02T12:00:00+09:00'});
  const failures=[];
  try{
    await page.goto(base+'robots.txt');
    for(const language of ['ja','en','zh','ko','fr','es']){
      const t=screenWords(language);
      for(const [name,dates] of [
        ['日光まるひで食堂 本店',[5,6,12,13]],
        ['彩雲堂 松江本店',[2,7,14,21,28]]
      ]){
        const shop=shops.find(s=>s.name===name);
        for(const d of dates){
          const date='2027-01-'+String(d).padStart(2,'0');
          await page.clock.setFixedTime(new Date(date+'T12:00:00+09:00'));
          const {out}=await page.evaluate(readAll,{spots:[shop.spot_id],language,siteRoot:base});
          const row=out.find(s=>s.name===name);
          const ok=d===2 ? !row.days.some(([when])=>/1\/(14|21|28)/.test(when)) &&
              ['1/14','1/21','1/28'].every(x=>row.later.includes(x))
            : d===5||d===7 ? row.days.some(([when,txt])=>when==='1/'+d &&
              txt===localDay(d===5?'火曜の特別営業':'営業・時刻未確認',language))
            : row.rest.includes(t.restToday) && row.detail.includes(t.restToday) &&
              !row.detail.includes('11:00–16:00');
          if(!ok) failures.push([language,d]);
        }
      }
    }
    console.log('1146',54-failures.length,'/54',JSON.stringify(failures));
    assert.equal(failures.length,0);
  }finally{await ctx.close()}
});
await browser.close();
server.close();
console.log(runs + '件合格',failed.length + '件不合格',failed.join(' / '));
process.exit(failed.length ? 1 : 0);
