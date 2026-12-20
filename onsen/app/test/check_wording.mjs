// 言い切りが無いかを全言語で確かめる。 node test/check_wording.mjs
// 2つの決まり:(1)効能を言い切らない(「治る」「効く」など。公的な適応症の紹介にとどめる)
//              (2)情報の正しさや入れることを保証しない(「必ず入れる」「保証します」など)
//              (3)宣伝で「完全版」「すべて」「日本一」と言わない(実際の件数で言う。代表の決定 ① 2026-12-20)
// 調べる範囲:画面の文言(7言語)・公式の説明(日英)・泉質の説明(日英)・受付カード・入浴の作法・App.js と src/ の文字列・規約(3つ)・locales・app.json。
import fs from "fs";
import * as acorn from "acorn";
import { transformSync } from "esbuild";
import { p, base, imp, checker } from "./_root.mjs";
const { check, done } = checker();

export const BANNED = {
  en: [/\bcures?\b/i, /\bcured\b/i, /\bheals?\b/i, /\bwill (cure|heal|improve|relieve|treat|fix|help)\b/i, /\beffective (for|against|in treating)\b/i, /\b(treats?|relieves?) (your|the|pain|skin)\b/i, /(?<!(not|n't|no|without) )\bguarantee/i, /\bproven\b/i, /\bdefinitely\b/i, /\b100 ?%/, /\bmiracle/i, /\balways (accepted|allowed|welcome)\b/i],
  ja: [/治る/, /治ります/, /治せ/, /効きます/, /効く/, /効果があります/, /効果抜群/, /改善します/, /必ず/, /絶対/, /(?<!を)保証します/, /確実に/, /万能/],
  ko: [/치료됩니다/, /낫습니다/, /효과가 있습니다/, /반드시/, /보장합니다/, /확실히/, /무조건/],
  zh: [/治癒/, /治愈/, /保證有效/, /保证有效/, /一定會/, /一定会/, /根治/, /保證/, /保证/],
  fr: [/\bguérit\b/i, /\bguérir\b/i, /\befficace contre\b/i, /(?<!(pas|aucune|sans) )\bgaranti/i, /à coup sûr/i, /\bsoigne\b/i],
  es: [/\bcura\b/i, /\bcurará/i, /\beficaz contra\b/i, /(?<!(no|sin|ninguna) )\bgarantiz/i, /\bsin duda\b/i, /\bsana\b/i],
};
// 宣伝の言い過ぎ(景品表示法の優良誤認のおそれ)
export const HYPE = [/完全版/, /全国すべて/, /すべての(温泉|銭湯|施設|入浴施設)/, /全ての(温泉|銭湯|施設)/, /日本一/, /網羅/, /\bcomplete (list|guide|version|database|edition)\b/i, /\bevery (onsen|hot spring|sento|bath(house)?|bathing place)s? in Japan\b/i, /\ball (the )?(onsen|hot springs|sento|baths|bathing places) in Japan\b/i, /\bfull version\b/i, /\b(#1|number one|no\. ?1)\b/i];
const ALLRX = Object.values(BANNED).flat().concat(HYPE);
export const hit = (s) => ALLRX.filter((r) => r.test(s)).map((r) => r.source);
const report = (list) => list.slice(0, 15).map((s) => `\n    「${s}」(${hit(s)})`).join("");
const collect = (v, out = []) => { if (typeof v === "string") out.push(v); else if (Array.isArray(v)) v.forEach((x) => collect(x, out)); else if (v && typeof v === "object") Object.values(v).forEach((x) => collect(x, out)); return out; };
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
// 禁止語の一覧そのものが働くか(見本で確かめる)
check("禁止語の見本:「This water cures eczema」を見つける", hit("This water cures eczema").length > 0);
check("禁止語の見本:「この湯で治ります」を見つける", hit("この湯で治ります").length > 0);
check("禁止語の見本:「We guarantee entry」を見つける", hit("We guarantee entry").length > 0);
check("禁止語の見本:「We do not guarantee」は言い切りではない", hit("We do not guarantee that it is correct").length === 0);
check("禁止語の見本:「完全版」「All onsen in Japan」「Full version」を見つける", hit("温泉アプリ完全版").length > 0 && hit("All onsen in Japan").length > 0 && hit("Unlock the full version").length > 0);
check("禁止語の見本:「全国 9,000 件」は言い過ぎではない", hit("全国 9,000 件の入浴施設").length === 0);

const { T } = await imp(p("src/i18n.js"));
for (const l of Object.keys(T)) { const bad = Object.values(T[l]).filter((s) => hit(s).length); check(`画面の文言(${l})に言い切りがない`, bad.length === 0, report(bad)); }
const B = JSON.parse(fs.readFileSync(p("src/data/official.json"), "utf8"));
const notes = B.entries.flatMap((f) => [f.note_en, f.note_ja]);
check(`公式の説明(${B.entries.length} 件・日英)に言い切りがない`, notes.filter((s) => hit(s).length).length === 0, report(notes.filter((s) => hit(s).length)));
const adds = JSON.parse(fs.readFileSync(p("../data/a/additions.json"), "utf8")).places.map((x) => x.name_en || "");
check("当社が足した施設の英語名に言い切りがない", adds.filter((s) => hit(s).length).length === 0, report(adds.filter((s) => hit(s).length)));
const appj = collect(JSON.parse(fs.readFileSync(p("app.json"), "utf8")));
check("app.json(アプリ名など)に言い過ぎがない", appj.filter((s) => hit(s).length).length === 0, report(appj.filter((s) => hit(s).length)));
check("README に「完全版」「すべて」と言い切る宣伝の文がない", hit(fs.readFileSync(base("README.md"), "utf8").replace(/「完全版」「すべて」は使わない/g, "")).filter((x) => HYPE.some((r) => r.source === x)).length === 0);
const springs = JSON.parse(fs.readFileSync(p("src/data/springs.json"), "utf8"));
const sp = collect(springs);
check("泉質の説明に言い切りがない", sp.filter((s) => hit(s).length).length === 0, report(sp.filter((s) => hit(s).length)));
const listed = springs.types.flatMap((x) => x.listed_en).concat(springs.general_listed_en);
const listedJa = springs.types.flatMap((x) => x.listed_ja).concat(springs.general_listed_ja);
check("適応症の一覧(日本語)は病名・症状の名前だけ(「〜に効く」「改善」のような文にしない)", listedJa.every((s) => !/(効|治|改善|良い|よい|ききめ)/.test(s) && s.length <= 120));
check("適応症の一覧は病名・症状の名前だけ(「〜に効く」のような文にしない)", listed.every((s) => !/\b(for|helps?|improves?|reduces?|good for|effective|will|can)\b/i.test(s) && s.length <= 200));
const { CARDS } = await imp(p("src/data/cards.js"));
const { STEPS } = await imp(p("src/data/etiquette.js"));
const cs = collect(CARDS).concat(collect(STEPS));
check("受付カード・入浴の作法に言い切りがない", cs.filter((s) => hit(s).length).length === 0, report(cs.filter((s) => hit(s).length)));
for (const f of ["App.js", "src/config.js", "src/status.js", "src/links.js", "src/purchases.js"]) {
  const bad = strings(p(f)).filter((s) => hit(s).length);
  check(`${f} の文字列に言い切りがない`, bad.length === 0, report(bad));
}
for (const f of fs.readdirSync(p("locales")).filter((x) => x.endsWith(".json"))) {
  const bad = collect(JSON.parse(fs.readFileSync(p("locales", f), "utf8"))).filter((s) => hit(s).length);
  check(`locales/${f} に言い切りがない`, bad.length === 0, report(bad));
}
for (const f of ["legal/privacy.html", "legal/terms.html", "legal/tokushoho.html"]) {
  const txt = fs.readFileSync(base(f), "utf8").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  const bad = txt.split(/(?<=[.。!?])\s*/).filter((s) => hit(s).length);
  check(`${f} に言い切りがない`, bad.length === 0, report(bad));
}
done();
