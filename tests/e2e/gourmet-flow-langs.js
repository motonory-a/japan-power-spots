// 料理写真タイルの行き先(gourmet.html#d=料理名)→図鑑の大きな画面→「お店を探す」が6言語で動くか(品質総点検 2026-12-22)
const { chromium } = require('playwright');
// 使い方: リポジトリの1つ上で python3 -m http.server 8765 を動かし、node tests/e2e/gourmet-flow-langs.js
const B = process.env.BASE || 'http://localhost:8765/japan-power-spots/';
(async () => {
  const br = await chromium.launch(); const ctx = await br.newContext({ viewport: { width: 390, height: 844 } });
  for (const [L, dish] of [['', '八ツ橋'], ['en/', '八ツ橋'], ['zh/', '八ツ橋'], ['ko/', '八ツ橋'], ['fr/', '八ツ橋'], ['es/', '八ツ橋'], ['', 'ジンギスカン'], ['en/', 'ジンギスカン']]) {
    const pg = await ctx.newPage(); const errs = [];
    pg.on('pageerror', e => errs.push(String(e).slice(0, 100)));
    pg.on('response', r => { if (r.url().startsWith(B) && r.status() >= 400) errs.push(r.status() + ' ' + r.url().slice(B.length)); });
    // タイルが作るURLと同じもの(Nearby.gourmetUrl)
    await pg.goto(B + L + 'gourmet.html#d=' + encodeURIComponent(dish), { waitUntil: 'networkidle' });
    await pg.waitForTimeout(1200);
    const info = await pg.evaluate(() => {
      const vis = e => e && e.offsetParent !== null;
      const dlg = document.querySelector('.gv-photo') && (document.querySelector('.gv-photo').closest('[class^=gv]:not(.gv-photo)') || document.body);
      const links = dlg ? [...dlg.querySelectorAll('a[href]')].map(a => (a.textContent.trim().slice(0, 18) + ' → ' + a.href.replace(location.origin, '').slice(0, 70))) : [];
      return { open: !!dlg, cls: dlg && dlg.className, links };
    });
    console.log((L || 'ja/') + dish + ' 大きな画面:' + (info.open ? 'あり(' + info.cls + ')' : 'なし') + ' エラー:' + (errs.join(' | ') || 'なし'));
    info.links.filter(x=>/maps|shop|店|Map|mapa|carte|지도|地图|地圖|Local|favor/i.test(x)).slice(0, 6).forEach(x => console.log('    ' + x));
    await pg.close();
  }
  await br.close();
})();
