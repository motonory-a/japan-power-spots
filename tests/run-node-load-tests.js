// ページ作成プログラム(Node)が読むデータファイルが、ブラウザ専用の書き方(document など)で止まらないかを確かめる。
// 2026-12-19 data/food-photos.js の document.currentScript で en-pages が失敗した再発防止。
const fs = require('fs'), path = require('path'), vm = require('vm');
const r = (p) => path.join(__dirname, '..', p);
const files = ['assets/js/config.js', 'assets/js/jst-date.js', 'data/solar-terms.js', 'assets/js/kyusei.js', 'data/spots-demo.js', 'data/spots-osm.js',
  'data/curated-info.js', 'data/known-benefits.js', 'assets/js/data.js', 'assets/js/diagnosis.js', 'data/model-courses.js',
  'en/i18n-en.js', 'en/pool-en.js', 'data/en-labels.js', 'data/ranking.js', 'data/gourmet.js', 'data/food-photos.js'];
const ctx = { console }; ctx.window = ctx; ctx.globalThis = ctx; vm.createContext(ctx);
let ng = 0;
for (const f of files) {
  if (!fs.existsSync(r(f))) continue;
  try { vm.runInContext(fs.readFileSync(r(f), 'utf8').replace(/^var (\w+)/mg, 'this.$1').replace(/^const (\w+)/mg, 'this.$1'), ctx, { filename: f }); }
  catch (e) { ng++; console.log('NG ' + f + ': ' + e.message); }
}
if (!ctx.FOOD_PHOTOS || !Object.keys(ctx.FOOD_PHOTOS).length) { ng++; console.log('NG FOOD_PHOTOS が読めない'); }
console.log(ng ? `失敗 ${ng}件` : 'OK: Nodeで全データファイルを読めた(' + files.length + '件)');
process.exit(ng ? 1 : 0);
