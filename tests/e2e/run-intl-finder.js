/*
 * 海外版(英・西・仏・韓・中)の「スポット探し」(xx/finder/)の確認
 * PR #47(海外版の軽量化:スポットのデータを候補だけに絞った)のあとも、
 * 5言語とも東京・京都で結果が出ること、ページのエラーがないことを確かめる。
 * 英語版は誕生日なしで出せる。ほかの言語は誕生日を入れてから探す。
 * 実行方法： cd tests/e2e && node run-intl-finder.js
 */
'use strict';
const { chromium } = require('playwright');
const path = require('path');
const root = path.join(__dirname, '../..');
const results = [];
const check = (name, ok, info = '') => { results.push(ok); console.log((ok ? '  OK  ' : '  NG  ') + name + (info ? '  ' + info : '')); };

async function find(browser, lang, city, withBirthday) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e.message || e)));
  await page.route('**/*', (r) => (r.request().url().startsWith('file:') ? r.continue() : r.abort()));
  await page.goto('file://' + path.join(root, lang, 'finder/index.html'));
  await page.waitForSelector('#finder-form');
  await page.waitForFunction(() => document.querySelectorAll('#city option').length > 1);
  const spots = await page.evaluate(() => (window.ALL_SPOTS || []).length);
  await page.evaluate(({ city, withBirthday }) => {
    try { localStorage.clear(); } catch (e) { /* file: */ }
    const s = document.getElementById('city');
    s.value = city; s.dispatchEvent(new Event('change', { bubbles: true }));
    const row = document.querySelector('#finder-form .bd-row');
    if (withBirthday && row) {
      const y = row.querySelector('.bd-year');
      y.value = '1985'; y.dispatchEvent(new Event('input', { bubbles: true }));
      const [m, d] = row.querySelectorAll('select');
      m.value = '4'; m.dispatchEvent(new Event('change', { bubbles: true }));
      d.value = '12'; d.dispatchEvent(new Event('change', { bubbles: true }));
    }
    document.getElementById('finder-form').requestSubmit();
  }, { city, withBirthday });
  let cards = 0;
  try {
    await page.waitForFunction(() => document.querySelectorAll('#result-cards a').length > 0, null, { timeout: 10000 });
    cards = await page.$$eval('#result-cards > *', (c) => c.filter((x) => x.querySelector('a')).length);
  } catch (e) { /* 結果が出なかった */ }
  const first = await page.$eval('#result-cards', (r) => (r.innerText || '').split('\n').find((t) => t.trim()) || '');
  await page.close();
  return { cards, errors, spots, first };
}

(async () => {
  const browser = await chromium.launch();
  try {
    for (const lang of ['en', 'es', 'fr', 'ko', 'zh']) {
      for (const city of ['tokyo', 'kyoto']) {
        const r = await find(browser, lang, city, lang !== 'en');
        check(`${lang}/finder ${city}:結果が出る`, r.cards >= 1, `cards=${r.cards} spots=${r.spots} 1件目=${r.first.slice(0, 40)}`);
        check(`${lang}/finder ${city}:ページのエラーなし`, r.errors.length === 0, r.errors.slice(0, 2).join(' | '));
      }
    }
    const r = await find(browser, 'en', 'tokyo', false);
    check('en/finder:誕生日なしでも結果が出る', r.cards >= 1, `cards=${r.cards}`);
  } finally {
    await browser.close();
  }
  const ng = results.filter((x) => !x).length;
  console.log(ng ? `\n不合格 ${ng} 件` : '\nすべて合格');
  process.exit(ng ? 1 : 0);
})();
