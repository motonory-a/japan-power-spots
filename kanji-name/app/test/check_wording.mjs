// 言い切り(「幸運になる」「必ず」「あなたに〜をもたらす」など)が無いかを、全言語で確かめる。 node test/check_wording.mjs
// 調べる範囲:画面の文言(全言語)・漢字の意味・アプリが作る説明文(全部の試しの名前の全案)・App.js と src/ の文字列・許可の説明文・規約・ストア文言の下書き。
// 当社は字の意味を辞書どおりに伝えるだけ。運や将来のことは言わない。
import fs from "fs";
import * as acorn from "acorn";
import { transformSync } from "esbuild";
import { p, base, imp, checker } from "./_root.mjs";
import { ALL } from "./names_for_test.mjs";
import { BANNED, hit } from "./check_wording_rules.mjs";
export { BANNED, hit };
const { check, done } = checker();

const report = (list) => list.slice(0, 15).map((s) => `\n    「${s}」(${hit(s)})`).join("");

const strings = (file) => {
  const js = transformSync(fs.readFileSync(file, "utf8"), { loader: "jsx", jsx: "transform", format: "esm" }).code;
  const ast = acorn.parse(js, { ecmaVersion: "latest", sourceType: "module" });
  const out = [];
  const walk = (x) => {
    if (!x || typeof x.type !== "string") return;
    if (x.type === "Literal" && typeof x.value === "string") out.push(x.value);
    if (x.type === "TemplateElement") out.push(x.value.cooked || "");
    for (const k in x) { const v = x[k]; if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v.type === "string") walk(v); }
  };
  walk(ast);
  return out;
};
const collect = (v, out = []) => { if (typeof v === "string") out.push(v); else if (Array.isArray(v)) v.forEach((x) => collect(x, out)); else if (v && typeof v === "object") Object.values(v).forEach((x) => collect(x, out)); return out; };

const { T } = await imp(p("src/i18n.js"));
for (const l of Object.keys(T)) { const bad = Object.values(T[l]).filter((s) => hit(s).length); check(`画面の文言(${l})に言い切りがない`, bad.length === 0, report(bad)); }
const { KANJI } = await imp(p("src/data/kanji.js"));
const badM = KANJI.map((e) => e.m).filter((s) => hit(s).length);
check(`漢字の意味(${KANJI.length} 字)に言い切りがない`, badM.length === 0, report(badM));
const X = await imp(p("src/engine/explain.js"));
const out = [];
for (const n of ALL) collect(X.makeKanjiNames(n, { max: 10 }).candidates, out);
const badOut = [...new Set(out.filter((s) => typeof s === "string" && hit(s).length))];
check(`アプリが作る説明文(${ALL.length} 名×最大10案、文 ${out.length} 個)に言い切りがない`, badOut.length === 0, report(badOut));
check("説明の文の型(THEME・組み合わせの文)に言い切りがない", hit(strings(p("src/engine/explain.js")).join("\n")).length === 0);
for (const f of ["App.js", "src/config.js", "src/purchases.js", "src/card/Card.js", "src/engine/generate.js"]) {
  const bad = strings(p(f)).filter((s) => hit(s).length);
  check(`${f} の文字列に言い切りがない`, bad.length === 0, report(bad));
}
for (const f of fs.readdirSync(p("locales")).filter((x) => x.endsWith(".json"))) {
  const bad = collect(JSON.parse(fs.readFileSync(p("locales", f), "utf8"))).filter((s) => hit(s).length);
  check(`許可の説明文 locales/${f} に言い切りがない`, bad.length === 0, report(bad));
}
for (const f of ["legal/privacy.html", "legal/terms.html", "store/listing.md"]) {
  const txt = fs.readFileSync(base(f), "utf8").replace(/<[^>]+>/g, " ");
  check(`${f} に言い切りがない`, hit(txt).length === 0, hit(txt).join(","));
}
// 点検そのものが効くか
check("点検が効く:各言語の言い切りの見本で引っかかる", ["幸運になる名前", "This name will bring you luck", "You will be happy", "반드시 이루어집니다", "一定會成功", "Vous allez réussir", "Te traerá suerte", "Du wirst glücklich"].every((s) => hit(s).length > 0));
check("点検が効く:ふつうの説明(good fortune, joy など辞書の意味)は引っかからない", hit("good fortune, joy") .length === 0 && hit("Together: dance + hope.").length === 0);
done();
