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
const shops = readdirSync(join(root,'data/food-shops')).filter(f => f !== 'index.json').flatMap(f => JSON.parse(read('data/food-shops/' + f)).shops);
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
    assert([0,1,2,3,4].includes(v[0]),s.name + d);
    if (v[0] === 4) assert(v[1],'断りの文が要る');
    else if (v[0] !== 1) assert.equal(v.length,1,s.name + d + ' に時刻が残っている');
    else assert(!/区画|館の|館基本|館通常|館短縮|変更店一覧の対象外|受渡のみ/.test(v[1] || ''),s.name + d + v[1]);
  }
  for (const [n,d] of [['スープカレーとカレーの店 天馬','2026-12-30'],['塩竈 すし哲','2026-12-31']]) assert.deepEqual(day(n)[d],[2],n);
  const mine = day('比叡山峰道レストラン');
  assert.deepEqual([mine['2026-12-30'],mine['2026-12-31'],mine['2027-01-07']],[[0],[0],[0]]);
  assert.match(mine['2026-12-29'][1],/予定.*10:00–15:30.*15:00/);
  assert.match(mine['2027-01-01'][1],/^10:00–17:00/);
  assert.match(day('五十鈴川カフェ')['2026-12-31'][1],/^21時〜翌5時.*昼.*未確認/);
  assert.deepEqual(day('そば処 田中屋')['2026-12-31'],[3]);
});
test('点検05:前の号の「営業」257行は、05を取り込むと1行も残らない',() => {
  const lines = read('tests/psj-food/fixtures/newyear-04-gone257.csv').trim().split('\n');
  assert.equal(lines.length,258);
  const box = mkdtempSync(join(tmpdir(),'food-257-'));
  try {
    // 前の号がある所へ、今の表をそのまま取り込む
    cpSync(join(root,'scripts/food_shops'),join(box,'scripts/food_shops'),{recursive:true});
    cpSync(join(root,'scripts/build_food_shops.py'),join(box,'scripts/build_food_shops.py'));
    mkdirSync(join(box,'inbox'));
    const before = readdirSync(join(box,'scripts/food_shops/days')).sort();
    assert(before.includes('99_補い.csv'));
    const now = before.filter(f => !f.startsWith('99_'));
    assert.deepEqual(now,['PSJ-FOOD-NEWYEAR-05_日別.csv']);
    cpSync(join(box,'scripts/food_shops/days',now[0]),join(box,'inbox',now[0]));
    rmSync(join(box,'scripts/food_shops/days',now[0]));
    writeFileSync(join(box,'scripts/food_shops/days/PSJ-FOOD-NEWYEAR-04_日別.csv'),lines.map(l => l.slice(0,l.lastIndexOf(','))).join('\n') + '\n');
    const r = spawnSync('python3',['-B','-c','import sys;sys.path.insert(0,"scripts");import build_food_shops as b;b.take_in("inbox")'],{cwd:box,encoding:'utf8'});
    assert.equal(r.status,0,r.stderr);
    assert.deepEqual(readdirSync(join(box,'scripts/food_shops/days')).sort(),before);
  } finally { rmSync(box,{recursive:true,force:true}); }
  let seen = 0;
  for (const line of lines.slice(1)) {
    const [,id,name,day] = line.split(','), s = shops.find(x => x.spot_id === id.replace(/^osm-wd:/,'wd-') && x.name === name);
    if (!s) continue;
    seen++;
    if (id === 'osm-w303929291' && name === 'カフェ 高崎じまん' && ['2026-12-31','2027-01-01'].includes(day)) {
      // 12/25の個店告知は閉店のみ。以前の館の開店時刻が戻っていないこと。
      assert.deepEqual(s.days[day],[1,'21:00閉店（開店時刻未確認）']);
      assert(s.days_source.includes('https://www.opa-club.com/takasaki/shop/2203/news/245028'));
    } else {
      assert(![1,4].includes(s.days?.[day]?.[0]),name + day + ' に前の営業が残っている');
    }
  }
  assert(seen > 150,'店名の照合 ' + seen);
});
test('点検05:昼に食べられない日と、神椿の食事の締切',() => {
  const day = n => shops.find(s => s.name === n).days;
  for (const [n,d,code] of [['ふくすけ','2027-01-01',4],['五十鈴川カフェ','2026-12-31',4],['五十鈴川カフェ','2027-01-01',4],['海老丸','2027-01-01',4],['そば処 田中屋','2026-12-31',3],['浅草梅園 浅草本店','2027-01-06',4],
    ['CAFÉ 杜のテラス2nd','2027-01-01',4],['NOODLE ＆ RICE BOWL','2027-01-01',4],['諏訪御湖鶴酒造場 蔵元直営ショップ','2027-01-01',4],['諏訪御湖鶴酒造場 蔵元直営ショップ','2027-01-02',4],['諏訪御湖鶴酒造場 蔵元直営ショップ','2027-01-03',4],['回転寿司 根室花まる','2026-12-31',3]])
    assert.equal(day(n)[d][0],code,n + d);
  for (const d of ['2026-12-29','2026-12-30','2026-12-31','2027-01-04','2027-01-05']) assert.match(day('神椿')[d][1],/食事16:00まで/);
  const code = text => spawnSync('python3',['-B','-c','import sys;sys.path.insert(0,"scripts");import build_food_shops as b;print(b.day_state({"状態":"営業","時刻":sys.argv[1]}))',text],{cwd:root,encoding:'utf8'}).stdout.trim();
  assert.equal(code('朝食のみ7:00–9:30'),'limited'); // 次の版の店(サンパステル)
  assert.equal(code('昼のみ・時刻未確認'),'open');
});
test('聖地はサイトと同じ追加8ファイルまで照合し、除外した所は入れない',() => {
  const run = ids => JSON.parse(spawnSync('node',['scripts/food_shop_spots.cjs'],{cwd:root,encoding:'utf8',input:JSON.stringify(ids),maxBuffer:1 << 26}).stdout);
  const ids = readdirSync(join(root,'data/extra')).map(f => 'osm-' + read('data/extra/' + f).match(/\n\["(\w+)"/)[1]);
  assert.equal(ids.length,8);
  const got = run(ids);
  assert(ids.filter(i => got[i]?.lat).length >= 7,JSON.stringify(Object.keys(got)));
  const out = [...read('data/exclude.js').matchAll(/["']?([nwr]\d{5,})["']?\s*:/g)].map(m => 'osm-' + m[1]);
  assert(out.length > 5);
  assert.deepEqual(Object.keys(run(out)).filter(k => k !== '_dishes'),[]);
});
test('時刻の入った文は補足から分けてあり、店データには版がある',() => {
  const clock = /(?:\d{1,2}|[一二三四五六七八九十]+)\s*(?:[:：]\s*\d{2}|時(?!間))/;
  for (const s of shops) for (const k of ['why','tip','closed','price','walk_from']) assert(!clock.test(s[k] || ''),s.name + ' ' + k + ' ' + s[k]);
  assert(shops.filter(s => s.tip_full).length > 20 && shops.every(s => s.why),'分けた後も紹介の文が残る');
  for (const f of Object.values(index.prefs)) assert.equal(JSON.parse(read('data/food-shops/' + f.file)).edition,index.edition);
  assert(read('assets/js/psj-food/edition.mjs').includes('default ' + index.edition + ';'));
});
test('日別の新しい表は同じ列のまま差し替わり、前の表の行が生き返らない。補いは勝つ',() => {
  const box = mkdtempSync(join(tmpdir(),'food-days-'));
  try {
    for (const p of ['scripts/food_shops','data/food-shops']) cpSync(join(root,p),join(box,p),{recursive:true});
    for (const p of ['build_food_shops.py','food_shop_spots.cjs']) cpSync(join(root,'scripts',p),join(box,'scripts',p));
    cpSync(join(root,'assets/js/psj-food'),join(box,'assets/js/psj-food'),{recursive:true});
    for (const p of readdirSync(root)) if (!existsSync(join(box,p))) symlinkSync(join(root,p),join(box,p));
    for (const p of readdirSync(join(root,'data'))) if (!existsSync(join(box,'data',p))) symlinkSync(join(root,'data',p),join(box,'data',p));
    for (const d of ['assets','assets/js']) for (const p of readdirSync(join(root,d))) if (!existsSync(join(box,d,p))) symlinkSync(join(root,d,p),join(box,d,p));
    writeFileSync(join(box,'scripts/food_shops/days/99_補い.csv'),'通番,spot_id,店名,日付,状態,時刻,出典,確認日\n8,osm-w52958212,そば処 田中屋,2026-12-31,予約受渡のみ,,https://example.jp/y,2026-12-26\n');
    const inbox = join(box,'inbox'); mkdirSync(inbox);
    const url = 'https://example.jp/x', row = (id,name,d,state,time = '') => ['1',id,name,d,state,time,url,'2026-12-26'].join();
    writeFileSync(join(inbox,'PSJ-FOOD-NEWYEAR-06_日別.csv'),['通番,spot_id,店名,日付,状態,時刻,出典URL,確認日',
      row('osm-w29178625','そばじ アトレ川崎店','2027-01-02','公式で未確認'),
      row('osm-w303929291','フラゴラ','2027-01-01','公式で未確認','館の予定 11:00–21:00'),
      row('osm-w303929291','フラゴラ','2026-12-31','営業','12:00–15:00'),
      row('osm-w555110597','ふくすけ','2026-12-29','短縮予定','9:00–12:00'),
      row('osm-w52958212','そば処 田中屋','2026-12-31','休み')].join('\n') + '\n');
    const run = (...a) => spawnSync('python3',['-B','scripts/build_food_shops.py',...a],{cwd:box,encoding:'utf8'});
    const r = run('--import',inbox);
    assert.equal(r.status,0,r.stderr);
    assert.match(r.stdout,/補いと違う.*田中屋/);
    const now = readdirSync(join(box,'data/food-shops')).filter(f => f !== 'index.json').flatMap(f => JSON.parse(readFileSync(join(box,'data/food-shops',f),'utf8')).shops);
    const day = n => now.find(s => s.name === n).days;
    assert.equal(day('そばじ アトレ川崎店')?.['2027-01-02'],undefined,'未確認に戻った日');
    assert.deepEqual(day('フラゴラ')['2027-01-01'],[2]);
    assert.deepEqual(day('フラゴラ')['2026-12-31'],[1,'12:00–15:00']);
    assert.match(day('ふくすけ')['2026-12-29'][1],/^予定/);
    assert.deepEqual(day('そば処 田中屋')['2026-12-31'],[3],'補いが勝つ');
    assert.equal(day('鍵善良房 四条本店')?.['2027-01-02'],undefined,'同じ表の新しい号は丸ごと替わる');
    assert.equal(run('--check').status,0);
    // 別の表(追加の店の分など)は、書いてある店・日だけ替える
    rmSync(join(inbox,'PSJ-FOOD-NEWYEAR-06_日別.csv'));
    writeFileSync(join(inbox,'追加_日別.csv'),['通番,spot_id,店名,日付,状態,時刻,出典URL,確認日',row('osm-w303929291','フラゴラ','2026-12-31','休み')].join('\n') + '\n');
    const add = run('--import',inbox,'--check');
    assert.equal(add.status,0,add.stderr);
    const then = JSON.parse(readFileSync(join(box,'data/food-shops',index.prefs['群馬県'].file),'utf8')).shops.find(s => s.name === 'フラゴラ').days;
    assert.deepEqual([then['2026-12-31'],then['2027-01-01']],[[0],[2]]);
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

test('733: 比叡茶寮2店に親施設の年末年始の時刻・終日休業を転記しない', () => {
  // https://www.hieizan.co.jp/topics/2184/ は茶寮を大晦日の夜間特別営業から除外。
  // 昼間を含む個店の日別発表が出た場合だけ、その出典に基づき判定を更新する。
  for (const [name, dates] of [
    ['比叡茶寮 叡山亭', ['2026-12-29','2026-12-30','2026-12-31','2027-01-01','2027-01-02','2027-01-03']],
    ['比叡茶寮 根本中堂前店', ['2026-12-29']]
  ]) {
    const found = shops.filter(s => s.spot_id === 'wd-Q917195' && s.name === name);
    assert.equal(found.length, 1, name);
    assert.match(found[0].hours, /16:30/);
    for (const date of dates) assert.equal(found[0].days?.[date], undefined, name + ' ' + date);
  }
});
