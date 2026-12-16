/*
 * 下の階層のページ(en/finder/ など)でも動くJSに、相対パスのページリンクを直書きしていないかの確認
 * 2026-12-16 食べ物写真のリンクが 'gourmet.html#...' の直書きで en/finder/gourmet.html を指し、404になった再発防止
 * 実行方法: node tests/run-link-tests.js
 */
'use strict';
const fs = require('fs');
const files = ['assets/js/nearby.js', 'assets/js/edition/app.js', 'en/app-en.js', 'intl/app-en.js'];
let ng = 0;
for (const f of files) {
  fs.readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
    // 'xxx.html' を href や link() に直接渡している行。Nearby.gourmetUrl を通したもの・予備の書き方は除く
    if (/(href\s*=|link\()\s*'[a-z][\w-]*\.html/.test(line) && !/gourmetUrl/.test(line)) {
      ng++; console.log('NG ' + f + ':' + (i + 1) + '  ' + line.trim().slice(0, 140));
    }
  });
}
console.log(ng ? ng + ' 件: Nearby.gourmetUrl のように言語のフォルダから組み立ててください' : 'OK 相対リンクの直書きなし');
process.exit(ng ? 1 : 0);
