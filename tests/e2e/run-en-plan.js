/*
 * 英語版の旅程づくり(en/plan/)の確認
 * 誕生日は英語版では任意。空でも旅程が出ること(PR #37 の再発防止)、入れたときは九星の説明が出ること。
 * 実行方法： cd tests/e2e && node run-en-plan.js
 */
'use strict';
const { chromium } = require('playwright');
const path = require('path');
const root = path.join(__dirname, '../..');
const target = path.join(root, 'en/plan/index.html');
const results = [];
const check = (name, ok, info = '') => { results.push(ok); console.log((ok ? '  OK  ' : '  NG  ') + name + (info ? '  ' + info : '')); };
const ymd = (d) => d.toISOString().slice(0, 10);

async function plan(browser, bday) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e.message || e)));
  await page.route('**/*', (r) => (r.request().url().startsWith('file:') ? r.continue() : r.abort()));
  await page.goto('file://' + target);
  await page.waitForSelector('#plan-form');
  const from = ymd(new Date(Date.now() + 3 * 864e5));
  await page.evaluate(({ from, bday }) => {
    try { localStorage.clear(); } catch (e) { /* file: */ }
    const b = document.getElementById('plan-bday'); b.value = bday; b.dispatchEvent(new Event('change', { bubbles: true }));
    const rows = document.querySelectorAll('.en-leg-from');
    rows.forEach((r, i) => { r.value = i === 0 ? from : ''; delete r.dataset.touched; });
    rows[0].dispatchEvent(new Event('input', { bubbles: true }));
    rows[0].dispatchEvent(new Event('change', { bubbles: true }));
  }, { from, bday });
  await page.evaluate(() => document.getElementById('plan-form').requestSubmit());
  let ok = true;
  try { await page.waitForSelector('#plan-out .en-day', { timeout: 10000 }); } catch (e) { ok = false; }
  const out = {
    ok,
    errors,
    days: await page.$$eval('#plan-out .en-day', (d) => d.length),
    items: await page.$$eval('#plan-out .en-day-item', (d) => d.length),
    note: await page.$eval('#plan-out', (o) => (o.querySelector('.note') || {}).textContent || ''),
    errorBox: await page.$eval('#plan-error', (b) => (b.hidden ? '' : b.textContent))
  };
  await page.close();
  return out;
}

(async () => {
  const browser = await chromium.launch();
  console.log('[誕生日なし]');
  const a = await plan(browser, '');
  check('エラーの箱が出ない', !a.errorBox, a.errorBox);
  check('旅程(日ごとの欄)が出る', a.ok && a.days >= 1, 'days=' + a.days);
  check('行き先が1つ以上選ばれる', a.items >= 1, 'items=' + a.items);
  check('九星を使わない説明文', /Add your birthday/.test(a.note) && !/undefined/.test(a.note), a.note.slice(0, 60));
  check('画面のエラー(例外)なし', a.errors.length === 0, a.errors.join(' | '));
  console.log('[誕生日あり]');
  const b = await plan(browser, '1990-05-15');
  check('旅程が出る', b.ok && b.days >= 1, 'days=' + b.days);
  check('九星の説明文', /Nine Star Ki:/.test(b.note) && !/undefined/.test(b.note), b.note.slice(0, 60));
  check('画面のエラー(例外)なし', b.errors.length === 0, b.errors.join(' | '));
  await browser.close();
  const ng = results.filter((r) => !r).length;
  console.log('\n結果：' + (results.length - ng) + '件成功 / ' + ng + '件失敗');
  process.exit(ng ? 1 : 0);
})();
