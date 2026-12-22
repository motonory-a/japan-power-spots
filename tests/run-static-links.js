/*
 * 全HTMLページの中のリンク(href/src)が、サイトの中のファイルを正しく指しているかの確認
 * 2026-12-22 品質総点検(Claude代行)で追加。切れたリンク=ファイルが無い先を一覧にする。
 * 実行方法: node tests/run-static-links.js   (結果の詳細は --list で全件)
 */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const SKIP_DIRS = new Set(['.git', 'node_modules', 'ios-app', 'omikuji-lens', 'kanji-name', 'onsen', 'research', 'review', 'ai-reports', 'ai-requests', 'tests', 'docs', 'scripts', 'store', 'share']);

function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    // 試作・下書きの置き場(-next / -hero / en-food* / en-near / ig)は公開ページから案内していないので見ない
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name) && !(dir === ROOT && /(-next|-hero)$|^en-food|^en-near$|^ig$/.test(e.name))) walk(path.join(dir, e.name), out); }
    else if (e.name.endsWith('.html')) out.push(path.join(dir, e.name));
  }
  return out;
}

const pages = walk(ROOT, []);
const broken = new Map(); // target -> [pages]
let checked = 0;
for (const p of pages) {
  const html = fs.readFileSync(p, 'utf8').replace(/<script[\s\S]*?<\/script>/gi, m => /\ssrc=/.test(m.slice(0, 200)) ? m.slice(0, m.indexOf('>') + 1) : '');
  const re = /\s(?:href|src)\s*=\s*["']([^"']+)["']/gi;
  let m;
  while ((m = re.exec(html))) {
    let u = m[1].trim();
    if (!u || /^(https?:|\/\/|mailto:|tel:|data:|javascript:|#|sms:|line:|\{|\$)/i.test(u)) continue;
    u = u.split('#')[0].split('?')[0];
    if (!u) continue;
    let target;
    try { u = decodeURIComponent(u); } catch (e) { /* そのまま */ }
    if (u.startsWith('/')) target = path.join(ROOT, u);
    else target = path.join(path.dirname(p), u);
    if (target.endsWith('/') || (fs.existsSync(target) && fs.statSync(target).isDirectory())) target = path.join(target, 'index.html');
    checked++;
    if (!fs.existsSync(target)) {
      const key = path.relative(ROOT, target);
      if (!broken.has(key)) broken.set(key, []);
      broken.get(key).push(path.relative(ROOT, p));
    }
  }
}
const list = [...broken.entries()].sort((a, b) => b[1].length - a[1].length);
console.log('ページ ' + pages.length + ' 枚 / リンク ' + checked + ' 本を確認');
const show = process.argv.includes('--list') ? list : list.slice(0, 40);
for (const [t, ps] of show) console.log('NG ' + t + '  ← ' + ps.length + 'ページ(例: ' + ps[0] + ')');
console.log(list.length ? '切れたリンク先 ' + list.length + ' 種類' : 'OK 切れたリンクなし');
process.exit(list.length ? 1 : 0);
