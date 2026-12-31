// 品質テスト係 2026-12-30 追加。初詣の案内(#139・#149・#159)の境目を、作った人とは別の目で確かめる。
//   node tests/qa-midnight-1230.cjs   (リポジトリの直下で。Playwright/Chromium、通信なし)
// A 日本時間0時ちょうど(=UTC 15:00)と1ミリ秒前、12/31→1/1、終了日の当日と翌日、1/31→2/1
// B 古い呼び方(日付なし)・空や壊れた日付・知らない言語でも落ちず、{ } が画面に出ない
// C 詳細を開いたまま、復帰の合図なし(タイマーだけ)で日本時間0時をまたいでも案内が切り替わる
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const JSTDate = require(path.join(root, 'assets/js/jst-date.js'));
const spots = require(path.join(root, 'data/curated-info.js')).CURATED_INFO;
const langs = ['ja', 'en', 'zh', 'ko', 'fr', 'es', 'zh-cn'];
const ids = Object.keys(spots).filter(k => spots[k].newYear2027);
assert.equal(ids.length, 20, '初詣の共通表は20か所');
const text = (id, lang, ms) => spots[id].newYear2027.text(lang, JSTDate.today(ms));
const jst = s => Date.parse(s + '+09:00');

// A 境目。日本時間の0時はUTCの前日15時。端末の時刻帯には左右されない。
assert.equal(JSTDate.today(Date.parse('2026-12-31T14:59:59.999Z')), '2026-12-31');
assert.equal(JSTDate.today(Date.parse('2026-12-31T15:00:00.000Z')), '2027-01-01');
assert.equal(JSTDate.today(Date.parse('2027-01-31T15:00:00.000Z')), '2027-02-01');
// 最終日(この日まで出す)。newyear1000.cjs の表と同じ値を、時刻の側から確かめる。
const last = {Q287165:3,Q696362:2,Q687168:6,Q710786:4,Q703633:7,Q712824:31,Q700448:5,Q460367:1,Q11633343:6,
  Q705949:5,Q714742:3,Q701927:31,Q715632:3,Q704686:7,Q704622:11,Q133753:3,Q710086:3,Q631373:7,Q403338:3,Q385793:3};
for (const id of ids) {
  const end = last[id];
  const lastDay = '2027-01-' + String(end).padStart(2, '0');
  for (const lang of langs) {
    // 終了日の23:59:59.999 はまだ出す。翌日の0:00:00 からは出さない。
    assert(text(id, lang, jst(lastDay + 'T23:59:59.999')), id + ' ' + lang + ' 最終日の終わり');
    const next = jst(lastDay + 'T00:00:00') + 864e5;
    assert.equal(text(id, lang, next), '', id + ' ' + lang + ' 最終日の翌日0時');
    // 12/31 の 23:59 と 1/1 の 0:00 で、どちらも何かは出る(年越しの瞬間に消えない)
    assert(text(id, lang, jst('2026-12-31T23:59:59.999')), id + ' 大晦日');
    assert(text(id, lang, jst('2027-01-01T00:00:00')), id + ' 元日0時');
  }
}
// 12/31→1/1 で「12月31日」の欄だけ消える所(香椎宮・大阪天満宮・上賀茂の楼門)
assert.match(text('Q631373', 'ja', jst('2026-12-31T23:59:59')), /12月31日/);
assert.doesNotMatch(text('Q631373', 'ja', jst('2027-01-01T00:00:00')), /12月31日/);
assert.match(text('Q385793', 'ja', jst('2027-01-01T00:00:00')), /^2027年初詣 · 開門予定 1月1日 00:00–20:00/);
assert.doesNotMatch(text('Q700448', 'ja', jst('2027-01-01T00:00:00')), /楼門 12月31日/);
// 氷川神社:1/5 と 1/6 は別の時刻(#139)。1/6 の朝には 1/5 の欄が消える
assert.match(text('Q703633', 'ja', jst('2027-01-05T12:00:00')), /1月5日 08:00–18:30 \/ 1月6日 08:00–18:00/);
assert.doesNotMatch(text('Q703633', 'ja', jst('2027-01-06T00:00:00')), /1月5日/);
// 日光二荒山神社:1/9〜11 は 7時〜16時(#149)を7言語とも同じ時刻で
for (const lang of langs) assert.match(text('Q701927', lang, jst('2027-01-10T09:00:00')), /07:00–16:00/);
// 1/31 まで出す所(「以降」の表記)は、2/1 の0時に消える
for (const id of ['Q712824', 'Q701927']) {
  assert(text(id, 'ja', jst('2027-01-31T23:59:59.999')));
  assert.equal(text(id, 'ja', jst('2027-02-01T00:00:00')), '');
}
// 個別の4か所と補足の切り替え(#159)。1/1 は残し、1/2 の0時から外す
const notes = (id, iso) => spots[id].notesOn(iso), hours = (id, iso) => spots[id].hoursOn(iso);
assert.match(notes('Q696641', '2027-01-01'), /元日は0時/);
assert.doesNotMatch(notes('Q696641', '2027-01-02'), /元日|2027/);
assert.match(hours('Q4333366', '2027-01-01'), /23:40/);
assert.doesNotMatch(hours('Q4333366', '2027-01-02'), /2026年12月31日|23:40/);
// 金刀比羅宮:公式の時間表どおり、その日の時刻だけを出す。12/31〜1/10 に通常の授与所8:30を混ぜない(CHECK-166)
for (const [day, want] of [
  ['2026-12-31', /1月3日20:00まで連続.*元日19:00まで連続/], ['2027-01-01', /1月3日20:00まで連続.*元日19:00まで連続/],
  ['2027-01-02', /授与所6:00～18:00、奥社9:00～17:30/], ['2027-01-03', /1月3日20:00まで連続.*授与所6:00～18:00/],
  ['2027-01-04', /御祈祷・授与所7:00～17:00/], ['2027-01-05', /御扉7:00～17:00、御祈祷・授与所8:00～17:00/],
  ['2027-01-10', /御扉7:00～17:00、御祈祷・授与所8:00～17:00/]
]) {
  assert.match(hours('Q94760', day), want, day);
  assert.doesNotMatch(hours('Q94760', day), /授与所8:30～17:00|御祈祷9:00～17:00|受付16:30/, day);
}
for (const day of ['2027-01-11', '2027-02-01']) {
  assert.match(hours('Q94760', day), /授与所8:30～17:00、御祈祷9:00～17:00/);
  assert.doesNotMatch(hours('Q94760', day), /特別時間|正月|1月/);
}
assert(notes('Q710786', '2027-01-04'));
assert.equal(notes('Q710786', '2027-01-05'), '');
assert.match(notes('Q385141', '2027-01-31'), /6日からは17時/);
assert.equal(notes('Q385141', '2027-02-01'), '明治28年（1895）創建。');
for (const id of ['Q696641', 'Q385141', 'Q704622']) assert.doesNotMatch(notes(id, '2027-02-01'), /2027年/);
// 由緒など、期限のない部分は消さない
assert.match(notes('Q704622', '2027-01-12'), /^天孫降臨神話/);

// B 古いデータ・呼び方との互換。日付なし=元の全文(旧版の呼び方)、壊れた日付・知らない言語でも落ちない
for (const id of ids) {
  const item = spots[id].newYear2027;
  assert.equal(item.text('ja'), item.text('ja', '2026-12-31'), id + ' 日付なしは全文');
  assert.equal(item.text('xx', '2027-01-01'), item.text('en', '2027-01-01'), id + ' 知らない言語は英語');
  assert.equal(item.text('ZH-CN', '2027-01-01'), item.text('zh-cn', '2027-01-01'), id + ' 大文字の言語コード');
  for (const bad of ['', null, undefined, '2027-1-1', 'abc']) {
    const v = item.text('ja', bad);
    assert.equal(typeof v, 'string', id + ' ' + bad);
    assert.doesNotMatch(v, /[{}]|undefined|NaN/, id + ' ' + bad);
  }
  for (const lang of langs) for (let d = 1; d <= 31; d++) {
    const v = item.text(lang, '2027-01-' + String(d).padStart(2, '0'));
    assert.doesNotMatch(v, /[{}]|undefined|NaN| \/ $| · $|^ · /, id + ' ' + lang + ' ' + d);
  }
  // 日本語の欄は日本語の月日で、英数字の月名を混ぜない
  assert.doesNotMatch(item.text('ja', '2026-12-31'), /Jan|Dec|janv|ene\./, id);
  assert.match(item.text('ja', '2026-12-31'), /^2027年初詣 · /, id);
}
console.log('A/B: 20か所 × 7言語、日本時間0時の前後・終了日の翌日・2/1・互換 PASS');

// C 開いたままの詳細。合図(pageshow・focus・表示切り替え)なしで、タイマーだけで0時に切り替わる
(async () => {
  const {chromium} = require('playwright');
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM});
  try {
    for (const timezoneId of ['America/Los_Angeles', 'Asia/Tokyo']) {
      const p = await browser.newPage({timezoneId, serviceWorkers: 'block'});
      const errors = [];
      p.on('pageerror', e => errors.push(e.message));
      await p.route('**/*', r => r.abort());
      await p.clock.install({time: new Date(jst('2026-12-31T23:59:00'))});
      await p.setContent('<dialog id="spot-detail"></dialog>');
      for (const f of ['assets/js/jst-date.js', 'data/curated-info.js', 'assets/js/detail.js']) await p.addScriptTag({path: path.join(root, f)});
      await p.evaluate(() => SpotDetail.init({routeUrl: () => '#'}));
      const read = () => p.evaluate(() => (document.querySelector('[data-year-info]')?.firstChild.textContent || '').trim());
      const open = id => p.evaluate(id => SpotDetail.open({id, name: id, verified: CURATED_INFO[id], prefecture: '', category: ''}), id);
      await open('Q631373');
      assert.match(await read(), /12月31日/, timezoneId + ' 大晦日の香椎宮');
      await p.clock.runFor(61000); // 1/1 0:00:01
      assert.doesNotMatch(await read(), /12月31日/, timezoneId + ' 0時のタイマーで12/31の欄が消える');
      assert.match(await read(), /1月1日–1月7日/);
      // 1/7 の終わりから 1/8 へ。案内の行ごと消え、空の行が残らない
      await p.clock.setSystemTime(new Date(jst('2027-01-07T23:59:30')));
      await p.evaluate(() => window.dispatchEvent(new Event('pageshow')));
      assert.match(await read(), /1月7日/);
      await p.clock.runFor(31000);
      assert.equal(await p.locator('[data-year-info]').count(), 0, timezoneId + ' 1/8 0時に案内を外す');
      assert.equal(await p.evaluate(() => [...document.querySelectorAll('.detail-info dt')].filter(d => d.textContent === '年末年始').length), 0);
      assert.equal(await p.evaluate(() => document.querySelector('[data-visit-field="hours"]')?.previousElementSibling.textContent), '参拝時間');
      assert.deepEqual(errors, []);
      await p.close();
    }
    console.log('C: 詳細を開いたまま、タイマーだけで 12/31→1/1・1/7→1/8 PASS(ロサンゼルス・東京)');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
