const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { chromium } = require('playwright');
const read = path => fs.readFileSync(path, 'utf8');
const ctx = vm.createContext({});
for (const path of ['assets/js/jst-date.js', 'data/curated-info.js'])
  vm.runInContext(read(path), ctx);
for (const [id, field, date, old, next] of [
  ['Q3511694','fee','2027-01-01',/700円.*200円/,/1,000円.*300円/],
  ['Q715632','hours','2027-01-15',/18:00/,/西大門は17:00/]
]) {
  for (const delta of [-86400000, -1, 0, 86400000]) {
    ctx.now = Date.parse(date+'T00:00:00+09:00') + delta;
    vm.runInContext('Date.now=()=>now', ctx);
    const actual = ctx.CURATED_INFO[id][field];
    assert.match(actual, delta < 0 ? old : next);
    assert.doesNotMatch(actual, delta < 0 ? next : old);
  }
}
assert.match(ctx.CURATED_INFO.Q704686.hours, /神門 5:30.*幣殿 6:00/);
const groups = [
  [3,9,17,21,35,37,38,39,40,42,44,45,47,48,50,55,58,59,61,63,65,80],
  [8,19,20,22,25,56,60,71], [6,15,24,66], [14,92]
];
const audit = read('ai-reports/codex/2026-12-27_PSJ-FIX-467.csv').split('\n');
(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM});
  try {
    for (const width of [320,390,1024]) {
      const page = await browser.newPage({viewport:{width,height:800}});
      await page.route('**/*', r=>r.abort());
      await page.setContent(read('onsen/index.html'));
      const section = page.locator('#bath-conditions');
      const details = section.locator('details');
      assert.equal(await details.count(), groups.length);
      for (const [i, ids] of groups.entries()) {
        const group = details.nth(i);
        await group.locator('summary').click();
        const rows = group.locator('li');
        assert(await rows.first().isVisible());
        assert.deepEqual(await rows.evaluateAll(ls=>ls.map(l=>Number(l.dataset.bath))), ids);
        for (const id of ids) {
          const row = group.locator('[data-bath="'+id+'"]');
          const refs = await row.locator('a').evaluateAll(ls=>ls.map(l=>l.getAttribute('href')));
          assert.equal(refs.length > 0, i !== 3);
          const source = audit.find(line=>line.startsWith('未'+id+','));
          for (const url of refs) assert(source.includes('200 '+url), url);
        }
      }
      assert(await section.evaluate(s=>s.scrollWidth<=s.clientWidth+1));
      console.log('PASS',width, '36 facilities');
      await page.close();
    }
  } finally { await browser.close(); }
})();
