// アプリ名が「Zen Name」に決まった(代表の決定 2026-12-20)ので、古い仮の名前が画面・設定・文書に残っていないかを
// kanji-name/ 全体で機械的に確かめる。 node test/check_name.mjs
// (古い名前はこのファイル自身に書くと引っかかるので、分けて組み立てる)
import fs from "fs";
import path from "path";
import { p, base, imp, checker } from "./_root.mjs";
const { check, done } = checker();
const OLD = [
  new RegExp(["Kanji", "Name", "Maker"].join("[\\s_-]*"), "i"), // 古い仮の名前(空白・ハイフン・下線の区切りも)
  new RegExp('"' + ["Kanji", "Name"].join(" ") + '"'), // 以前のホーム画面の表示名
  new RegExp("NAME" + "_DECIDED"), // 名前が仮のあいだの止め(外した)
];
const files = [];
const walk = (d) => { for (const f of fs.readdirSync(d)) { if (f === "node_modules" || f.startsWith(".")) continue; const x = path.join(d, f); if (fs.statSync(x).isDirectory()) walk(x); else if (/\.(js|mjs|json|html|md|txt|yml)$/.test(f)) files.push(x); } };
walk(base(""));
check(`調べたファイルが十分ある(${files.length})`, files.length >= 40);
const bad = [];
for (const f of files) {
  const s = fs.readFileSync(f, "utf8");
  for (const r of OLD) if (r.test(s)) bad.push(`${path.relative(base(""), f)}(${r.source})`);
}
check("古い名前・仮の名前の止めがどこにも残っていない", bad.length === 0, bad.map((x) => `\n    ${x}`).join(""));
const app = JSON.parse(fs.readFileSync(p("app.json"), "utf8")).expo;
const cfg = await imp(p("src/config.js"));
check("app.json の name・表示名、設定の APP_NAME がすべて Zen Name", app.name === "Zen Name" && app.ios?.infoPlist?.CFBundleDisplayName === "Zen Name" && cfg.APP_NAME === "Zen Name");
for (const f of fs.readdirSync(p("locales"))) check(`locales/${f} のホーム画面の名前が Zen Name`, JSON.parse(fs.readFileSync(p("locales", f), "utf8")).ios?.CFBundleDisplayName === "Zen Name");
const appJs = fs.readFileSync(p("App.js"), "utf8");
check("画面の一番上に名前(APP_NAME)と副題(subtitle)を出している", /\{APP_NAME\}<\/Text>\s*<Text style=\{s\.subtitle\}>\{t\(lang, "subtitle"\)\}/.test(appJs));
for (const f of ["legal/privacy.html", "legal/terms.html"]) {
  const s = fs.readFileSync(base(f), "utf8");
  check(`${f} の題が Zen Name`, /<title>Zen Name /.test(s) && (s.match(/<h1>Zen Name/g) || []).length >= 2);
}
check("README の題が Zen Name", /^# Zen Name/.test(fs.readFileSync(base("README.md"), "utf8")));
done();
