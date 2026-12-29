// Check layout after all stamps exist. Mobile innerWidth can grow with overflow.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

async function checkStampWidth(browser) {
  const failures = [];
  for (const mobile of [true, false]) {
    for (const width of [320, 360, 375, 376, 377, 390, 393, 640, 641, 1280]) {
      const ctx = await browser.newContext({
        viewport: { width, height: 800 }, isMobile: mobile, hasTouch: mobile, serviceWorkers: 'block'
      });
      try {
        const page = await ctx.newPage();
        await page.route(/^https?:/, route => route.abort());
        await page.goto(pathToFileURL(path.resolve(__dirname, '../../index.html')).href);
        await page.waitForFunction(() => document.querySelectorAll('.stamp-grid .stamp').length === 47);
        const result = await page.evaluate(async () => {
          await document.fonts.ready;
          const root = document.documentElement;
          const grid = document.querySelector('.stamp-grid');
          const book = grid.parentElement.getBoundingClientRect();
          const bounds = grid.getBoundingClientRect();
          const stamps = [...grid.querySelectorAll('.stamp')];
          const outside = stamps.filter(s => {
            const box = s.getBoundingClientRect();
            return box.left < Math.max(book.left, bounds.left) - 0.5 ||
                   box.right > Math.min(book.right, bounds.right) + 0.5 || box.width <= 0;
          }).length;
          const font = Math.min(...stamps.map(s => parseFloat(getComputedStyle(s.querySelector('.stamp-name')).fontSize)));
          // Fractional link overflow may be rounded away by scrollWidth.
          const links = [...document.querySelectorAll('#toplink .lang-link')];
          const linksFit = links.length === 5 && links.every(link => {
            const box = link.getBoundingClientRect();
            return box.width > 0 && box.left >= 0 && box.right <= root.clientWidth;
          });
          const heroTop = document.querySelector('.hero-img').getBoundingClientRect().top;
          return { client: root.clientWidth, scroll: root.scrollWidth, outside, font, linksFit, heroTop };
        });
        console.log(mobile ? 'mobile' : 'desktop', width, result);
        if (result.client !== width || result.scroll > result.client || result.outside || result.font < 14 ||
            !result.linksFit || (width === 390 && result.heroTop >= 60))
          failures.push({ mobile, width, ...result });
      } finally {
        await ctx.close();
      }
    }
  }
  assert.deepEqual(failures, []);
}
module.exports = checkStampWidth;
if (require.main === module) {
  (async () => {
    const browser = await require('playwright').chromium.launch();
    try { await checkStampWidth(browser); } finally { await browser.close(); }
  })().catch(error => { console.error(error); process.exitCode = 1; });
}
