// 店データとページが、元の jsonl と作成プログラムからいつでも同じに作れること・公開の決まりを守ること。
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';

const root = fileURLToPath(new URL('../../',import.meta.url));
const read = p => readFileSync(join(root,p),'utf8');
const python = (...args) => spawnSync('python3',['-B',...args],{cwd:root,encoding:'utf8'});
const shops = readdirSync(join(root,'data/food-shops')).filter(f => f !== 'index.json').flatMap(f => JSON.parse(read('data/food-shops/' + f)));
const index = JSON.parse(read('data/food-shops/index.json'));
const rules = JSON.parse(read('scripts/food_shops/rules.json'));

test('店データとページが最新',() => {
  for (const script of ['build_food_shops','build_food_pages']) {
    const r = python('scripts/' + script + '.py','--check');
    assert.equal(r.status,0,r.stderr);
  }
});
test('公開用は ok の店だけ。保留の店・使わないサイト・根拠の無い徒歩の分は無い',() => {
  assert.equal(shops.length,index.count);
  for (const s of shops) {
    assert.equal(s.status,'ok');
    assert(!rules.hold[s.name],s.name);
    assert(s.url.startsWith('http') && s.source.length && /^\d{4}-\d\d-\d\d$/.test(s.checked),s.name);
    assert(!/tabelog|hotpepper|gnavi|retty|google\.|tripadvisor/.test([s.url,s.reserve_url,...s.source].join()),s.name);
    assert.equal(s.walk_min == null,!s.walk_from,s.name);
    assert(!(s.far && s.walk_min != null),s.name);
    assert(s.days === undefined || Object.keys(s.days).every(d => /^202\d-\d\d-\d\d$/.test(d)) && s.days_source.length,s.name);
    if (/徒歩圏外|^足をのばして/.test(s.tip || '')) assert(s.far,s.name);
  }
  for (const f of readdirSync(join(root,'scripts/food_shops')).filter(f => f.endsWith('.jsonl')))
    for (const line of read('scripts/food_shops/' + f).trim().split('\n')) assert.equal(JSON.parse(line).status,'ok','要確認の店はリポジトリに入れない');
});
test('点検74で外した店と、すし哲の中休み',() => {
  for (const n of ['荒木屋','そば処 八雲','喫茶きっちん','食堂 暁316','お茶処 花結び','くろゆりの里','食彩館せせらぎ','道の駅 瀬女']) assert(!shops.some(s => s.name === n),n);
  assert.deepEqual(shops.find(s => s.name.includes('すし哲')).periods[0].hours,'11:00～15:00、16:30～22:00');
  const day = n => shops.find(s => s.name === n).days;
  assert.deepEqual(day('鍵善良房 四条本店')['2027-01-02'],[0]);
  assert.deepEqual(day('あつた蓬莱軒 本店（陣屋）')['2027-01-06'],[0]);
  assert.match(day('九州味噌物語 マル㊁味噌らーめん')['2027-01-01'][1],/^11:00–18:00/);
  assert.deepEqual(day('塩竈 すし哲')['2027-01-01'],[0]);
  assert.deepEqual(day('比叡山峰道レストラン')['2026-12-31'],[0]);
});
test('点検NEWYEAR-04:館の時刻・受け渡しだけ・予定を、店の営業時刻として出さない',() => {
  const day = n => shops.find(s => s.name === n).days;
  for (const s of shops) for (const [d,v] of Object.entries(s.days || {})) {
    assert([0,1,2,3].includes(v[0]),s.name + d);
    if (v[0] !== 1) assert.equal(v.length,1,s.name + d + ' に時刻が残っている');
    else assert(!/区画|館の|館基本|館通常|館短縮|変更店一覧の対象外|受渡のみ/.test(v[1] || ''),s.name + d + v[1]);
  }
  for (const [n,d] of [['フラゴラ','2027-01-01'],['スープカレーとカレーの店 天馬','2026-12-30'],['塩竈 すし哲','2026-12-31']]) assert.deepEqual(day(n)[d],[2],n);
  const mine = day('比叡山峰道レストラン');
  assert.deepEqual([mine['2026-12-30'],mine['2026-12-31'],mine['2027-01-07']],[[0],[0],[0]]);
  assert.match(mine['2026-12-29'][1],/予定.*10:00–15:30.*15:00/);
  assert.match(mine['2027-01-01'][1],/^10:00–17:00/);
  assert.match(day('五十鈴川カフェ')['2026-12-31'][1],/^21:00–翌5:00.*昼.*未確認/);
  assert.deepEqual(day('そば処 田中屋')['2026-12-31'],[3]);
});
test('日別の新しい表は同じ列のまま差し替わり、前の表の行が生き返らない。補いは勝つ',() => {
  const box = mkdtempSync(join(tmpdir(),'food-days-'));
  try {
    for (const p of ['scripts/food_shops','data/food-shops']) cpSync(join(root,p),join(box,p),{recursive:true});
    for (const p of ['build_food_shops.py','food_shop_spots.cjs']) cpSync(join(root,'scripts',p),join(box,'scripts',p));
    mkdirSync(join(box,'assets'),{recursive:true});
    for (const p of readdirSync(root)) if (!existsSync(join(box,p))) symlinkSync(join(root,p),join(box,p));
    for (const p of readdirSync(join(root,'data'))) if (!existsSync(join(box,'data',p))) symlinkSync(join(root,'data',p),join(box,'data',p));
    for (const p of readdirSync(join(root,'assets'))) symlinkSync(join(root,'assets',p),join(box,'assets',p));
    const inbox = join(box,'inbox'); mkdirSync(inbox);
    const url = 'https://example.jp/x', row = (id,name,d,state,time = '') => ['1',id,name,d,state,time,url,'2026-12-26'].join();
    writeFileSync(join(inbox,'PSJ-FOOD-NEWYEAR-05_日別.csv'),['通番,spot_id,店名,日付,状態,時刻,出典URL,確認日',
      row('osm-w29178625','そばじ アトレ川崎店','2027-01-02','公式で未確認'),
      row('osm-w303929291','フラゴラ','2027-01-01','公式で未確認','館の予定 11:00–21:00'),
      row('osm-w303929291','フラゴラ','2026-12-31','営業','12:00–15:00'),
      row('osm-w555110597','ふくすけ','2026-12-29','短縮予定','9:00–12:00'),
      row('osm-w52958212','そば処 田中屋','2026-12-31','休み')].join('\n') + '\n');
    const run = (...a) => spawnSync('python3',['-B','scripts/build_food_shops.py',...a],{cwd:box,encoding:'utf8'});
    const r = run('--import',inbox);
    assert.equal(r.status,0,r.stderr);
    assert.match(r.stdout,/補いと違う.*田中屋/);
    const now = readdirSync(join(box,'data/food-shops')).filter(f => f !== 'index.json').flatMap(f => JSON.parse(readFileSync(join(box,'data/food-shops',f),'utf8')));
    const day = n => now.find(s => s.name === n).days;
    assert.equal(day('そばじ アトレ川崎店')['2027-01-02'],undefined,'未確認に戻った日');
    assert.deepEqual(day('フラゴラ')['2027-01-01'],[2]);
    assert.deepEqual(day('フラゴラ')['2026-12-31'],[1,'12:00–15:00']);
    assert.match(day('ふくすけ')['2026-12-29'][1],/^予定/);
    assert.deepEqual(day('そば処 田中屋')['2026-12-31'],[3],'補いが勝つ');
    assert.deepEqual(day('鍵善良房 四条本店')['2027-01-02'],[0],'新しい表に無い行は残る');
    assert.equal(run('--check').status,0);
  } finally { rmSync(box,{recursive:true,force:true}); }
});
test('英語の聖地ページに書いてある店が、今の店データと合う',() => {
  const seen = new Set();
  for (const f of readdirSync(join(root,'en/spots'))) {
    const html = read('en/spots/' + f), id = html.match(/data-food="([^"]+)"/)?.[1];
    assert.equal(!!id,html.includes('id="food-near"'),f);
    if (!id) continue;
    seen.add(id);
    assert(index.spots[id],f + ' の聖地に店が無い(node scripts/build_en_pages.js で作り直す)');
    assert(html.includes('data-file="' + index.prefs[index.spots[id].pref].file + '"'),f);
    const block = html.slice(html.indexOf('id="food-near"'),html.indexOf('id="lucky"'));
    const links = [...block.matchAll(/class="pf-more"[^>]*href="([^"]+)"/g)].map(m => m[1].replaceAll('&amp;','&'));
    assert(links.length,f);
    for (const u of links) assert(shops.some(s => s.spot_id === id && s.url === u),f + ' ' + u);
    assert(!/\d:\d\d/.test(block),f + ' に時刻が書いてある');
  }
  assert(seen.size > 40);
});
test('料理の絵は「種類の例」の品だけで、ファイルがある',() => {
  const no = new Set(read('scripts/food_shops/art.csv').split('\n').filter(l => l.includes('料理名と短文を優先')).map(l => l.split(',').slice(0,2).join()));
  for (const [pref,list] of Object.entries(index.art)) for (const [dish,file] of Object.entries(list)) {
    assert(existsSync(join(root,'assets/img/food/art',file)),dish);
    assert(!no.has(pref + ',' + dish),dish);
  }
});
test('6言語のページにアナリティクスのタグ・PWA があり、地図の候補は切ってある',() => {
  for (const d of ['','en/','zh/','ko/','fr/','es/']) {
    const html = read(d + 'food.html');
    assert.match(html,/<head>\n<!-- Google tag \(gtag\.js\) -->\n<script async src="https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=G-CX2WH9VGQ5">/);
    assert.match(html,/manifest\.webmanifest/); assert.match(html,/pwa\.js" defer/);
    assert(read(d + 'gourmet.html').includes('G-CX2WH9VGQ5') && read(d + 'gourmet.html').includes('href="food.html"'));
    assert(read('sitemap.xml').includes('/japan-power-spots/' + d + 'food.html<'));
  }
  assert.match(read('assets/js/psj-food/settings.mjs'),/mapCandidates: false/);
});
