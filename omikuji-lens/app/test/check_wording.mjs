// 占いの言い切り表現が、アプリの文章に入っていないかを確かめる(全言語)。 node test/check_wording.mjs
// 調べる範囲:画面の文言(src/i18n.js)・辞書(src/dict.js)・App.js と src/ の文字列(コメントは除く)・プライバシーポリシーと利用規約。
// 当社は占わない。「紙に書いてあることを訳す」言い方だけにする(設計書 5「当社が占わない書き方」)。
import fs from "fs";
import * as acorn from "acorn";
import { transformSync } from "esbuild";
import { p, base, imp, checker } from "./_root.mjs";
const { check, done } = checker();

export const BANNED = {
  // お守り(2026-12-20 追加):ご利益・効き目・「守ってくれる」の言い切りも禁止
  ja: [/必ず/, /絶対/, /(?<!思い)当たる/, /当たり(?!前)/, /的中/, /運が上が/, /運が良くな/, /開運/, /保証/, /確実に/, /占います/, /あなたの運勢/, /になります/, /ご利益があ/, /守ってくれ/, /守られます/, /効果があ/, /効き目があ/],
  en: [/\byou will\b/i, /\bguarantee/i, /\bdefinitely\b/i, /\bcome true\b/i, /\baccurate\b/i, /\byour fortune (today|is)\b/i, /\blucky\b/i, /\bwill bring you\b/i, /\bwill protect\b/i, /\bprotects you\b/i, /\bkeeps you safe\b/i, /\bbrings? (good )?luck\b/i],
  ko: [/반드시/, /무조건/, /틀림없이/, /적중/, /보장/, /운이 좋아/, /행운이 찾아/, /지켜\s?줍니다/, /지켜\s?줄 것/, /효험이 있/],
  zh: [/一定會/, /一定会/, /必定/, /保證/, /保证/, /必然/, /準確/, /准确/, /靈驗/, /灵验/, /轉運/, /转运/, /保佑你/, /會保護你/, /会保护你/],
  fr: [/\bvous allez\b/i, /\bgaranti/i, /à coup sûr/i, /\bcertainement\b/i, /\bse réalisera\b/i, /\bporte-bonheur\b/i, /\bvous protégera\b/i, /\bporte chance\b/i],
  es: [/\bseguro que\b/i, /\bgarantiz/i, /\bsin duda\b/i, /\bse cumplirá\b/i, /\bcon certeza\b/i, /\bte traerá\b/i, /\bte protegerá/i, /\btrae suerte\b/i],
};
const ALL = Object.values(BANNED).flat();
const hit = (s) => ALL.filter((r) => r.test(s)).map((r) => r.source);

const strings = (file) => {
  const src = fs.readFileSync(file, "utf8");
  const js = transformSync(src, { loader: "jsx", jsx: "transform", format: "esm" }).code;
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
const report = (list) => list.map((s) => `\n    「${s}」(${hit(s)})`).join("");

const { T } = await imp(p("src/i18n.js"));
for (const l of Object.keys(T)) {
  const bad = Object.values(T[l]).filter((s) => hit(s).length);
  check(`画面の文言(${l})に占いの言い切りがない`, bad.length === 0, report(bad));
}
const D = await imp(p("src/dict.js"));
const dictStrings = [];
const collect = (v) => { if (typeof v === "string") dictStrings.push(v); else if (Array.isArray(v)) v.forEach(collect); else if (v && typeof v === "object") Object.values(v).forEach(collect); };
collect([D.FORTUNES, D.SECTIONS, D.OTHER_SECTION, D.PHRASES]);
const O = await imp(p("src/omamori.js"));
collect([O.OMAMORI_TYPES, O.OTHER_OMAMORI]);
const badDict = dictStrings.filter((s) => hit(s).length);
check(`辞書の文(${dictStrings.length}個)に占いの言い切りがない`, badDict.length === 0, report(badDict));
for (const f of ["App.js", "src/api.js", "src/purchases.js", "src/device.js", "src/config.js", "src/omamori.js", "src/omamoriDevice.js", "src/OmamoriScreens.js", "src/ui.js"]) {
  const bad = strings(p(f)).filter((s) => hit(s).length);
  check(`${f} の文字列に占いの言い切りがない`, bad.length === 0, report(bad));
}
for (const f of fs.readdirSync(p("locales")).filter((x) => x.endsWith(".json"))) {
  const vals = []; collect(JSON.parse(fs.readFileSync(p("locales", f), "utf8")));
  function collect(v) { if (typeof v === "string") vals.push(v); else if (v && typeof v === "object") Object.values(v).forEach(collect); }
  const bad = vals.filter((s) => hit(s).length);
  check(`許可の説明文 locales/${f} に占いの言い切りがない`, bad.length === 0, report(bad));
}
for (const f of ["legal/privacy.html", "legal/terms.html", "store/listing.md"]) {
  const txt = fs.readFileSync(base(f), "utf8").replace(/<[^>]+>/g, " ");
  check(`${f} に占いの言い切りがない`, hit(txt).length === 0, hit(txt).join(","));
}
// 点検そのものが効いているか(わざと言い切りを入れた文で引っかかるか)
check("点検が効く:各言語の言い切りの見本で引っかかる", ["必ず叶います", "You will be rich", "반드시 이루어집니다", "一定會成功", "一定会成功", "Vous allez réussir", "Sin duda lo lograrás"].every((s) => hit(s).length > 0));
check("点検が効く:お守りのご利益の言い切りの見本で引っかかる", ["必ずご利益があります", "神様が守ってくれます", "This charm will protect you", "이 부적이 지켜 줍니다", "神明會保護你", "Elle vous protégera", "Te protegerá siempre"].every((s) => hit(s).length > 0));
check("点検が効く:「思い当たる」「当たり前」は引っかからない", hit("思い当たる") .length === 0 && hit("当たり前") .length === 0);
done();
