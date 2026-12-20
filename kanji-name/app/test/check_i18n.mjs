// 画面の文言が7言語(英・日・西・仏・繁中・韓・独)でそろっているかを確かめる。 node test/check_i18n.mjs
import fs from "fs";
import { p, imp, checker } from "./_root.mjs";
const { check, done } = checker();
const { LANGS, LANG_LABEL, T, pickLang, t } = await imp(p("src/i18n.js"));
const { CARD_STYLES } = await imp(p("src/config.js"));

const WANT = ["en", "ja", "es", "fr", "zh-Hant", "ko", "de"];
check("言語は7つ(英・日・西・仏・繁中・韓・独)", JSON.stringify(LANGS) === JSON.stringify(WANT));
check("言語の表示名が7つそろっている", WANT.every((l) => LANG_LABEL[l]));
const keys = Object.keys(T.en);
const vars = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");
// 英語と同じ綴りでよい言葉(その言語でも同じ言葉)
const SAME_OK = { es: ["vertical", "horizontal"], fr: ["vertical", "horizontal", "contact"], de: ["designLabel"] };
const SCRIPT = { ja: /[\u3040-\u30FF\u4E00-\u9FFF]/, "zh-Hant": /[\u4E00-\u9FFF]/, ko: /[\uAC00-\uD7A3]/ };
for (const l of WANT) {
  const missing = keys.filter((k) => typeof T[l]?.[k] !== "string" || !T[l][k].trim());
  const extra = Object.keys(T[l] || {}).filter((k) => !keys.includes(k));
  check(`${l}:抜けがない(${keys.length}個)`, missing.length === 0, `\n    抜け: ${missing.join(", ")}`);
  check(`${l}:余分なキーがない`, extra.length === 0, `\n    余分: ${extra.join(", ")}`);
  const badVar = keys.filter((k) => T[l]?.[k] && vars(T[l][k]) !== vars(T.en[k]));
  check(`${l}:差し込み({n}など)が英語と同じ`, badVar.length === 0, `\n    違う: ${badVar.join(", ")}`);
  if (l !== "en") {
    const same = keys.filter((k) => T[l]?.[k] === T.en[k] && !(SAME_OK[l] || []).includes(k));
    check(`${l}:英語のまま残った文がない`, same.length === 0, `\n    英語のまま: ${same.join(", ")}`);
  }
  if (SCRIPT[l]) { const bad = keys.filter((k) => T[l]?.[k] && !SCRIPT[l].test(T[l][k]) && !/^\{?\w+\}?$/.test(T[l][k])); check(`${l}:その言語の文字で書いてある`, bad.length === 0, `\n    怪しい: ${bad.join(", ")}`); }
}
const zhWrong = keys.filter((k) => /[们这为说时]/.test(T["zh-Hant"][k] || ""));
check("繁体字に簡体字が混ざっていない", zhWrong.length === 0, ` (${zhWrong.join(", ")})`);
// カードの柄の名前が全部ある
check("カードの柄の名前が全部の柄にある", CARD_STYLES.every((d) => keys.includes(`design_${d.id}`)));
// App.js で使う文言のキーが全部ある
const app = fs.readFileSync(p("App.js"), "utf8");
const used = [...new Set([...app.matchAll(/\bt\(lang, "(\w+)"/g)].map((m) => m[1]))];
const usedMissing = used.filter((k) => !keys.includes(k));
check(`App.js で使う文言(${used.length} 個)が全部ある`, usedMissing.length === 0, ` (${usedMissing.join(", ")})`);
// bought などは purchases.js の msg から t(lang, pur.msg) で使う
const unused = keys.filter((k) => !app.includes(`"${k}"`) && !k.startsWith("design_") && !["bought", "buyFailed", "restored", "nothingToRestore", "restoreFailed"].includes(k));
check("使われていない文言がない", unused.length === 0, ` (${unused.join(", ")})`);
// 言語の選び方
check("端末の言語から選ぶ:日本語", pickLang([{ languageTag: "ja-JP" }]) === "ja");
check("端末の言語から選ぶ:中国語は繁体字", pickLang([{ languageTag: "zh-Hant-TW" }]) === "zh-Hant" && pickLang([{ languageTag: "zh-Hans-CN" }]) === "zh-Hant");
check("端末の言語から選ぶ:ドイツ語", pickLang([{ languageTag: "de-AT" }]) === "de");
check("知らない言語は英語", pickLang([{ languageTag: "it-IT" }]) === "en");
check("差し込みが入る", t("en", "moreLocked", { n: 7 }).includes("7"));
done();
