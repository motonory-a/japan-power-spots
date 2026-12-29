// 画面の文言が7言語(英・韓・繁中・簡中・仏・西・日。Omikuji Lens と同じ)でそろっているかを確かめる。 node test/check_i18n.mjs
import fs from "fs";
import { p, imp, checker } from "./_root.mjs";
const { check, done } = checker();
const { LANGS, LANG_LABEL, T, pickLang, t } = await imp(p("src/i18n.js"));
const WANT = ["en", "ko", "zh-Hant", "zh-Hans", "fr", "es", "ja"];
check("言語は7つ(Omikuji Lens と同じ並び)", JSON.stringify(LANGS) === JSON.stringify(WANT));
check("言語の表示名が7つそろっている", WANT.every((l) => LANG_LABEL[l]));
const keys = Object.keys(T.en);
const vars = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");
const SAME_OK = { fr: ["contact"], es: [] };
const SCRIPT = { ja: /[\u3040-\u30FF\u4E00-\u9FFF]/, "zh-Hant": /[\u4E00-\u9FFF]/, "zh-Hans": /[\u4E00-\u9FFF]/, ko: /[\uAC00-\uD7A3]/ };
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
  if (SCRIPT[l]) { const bad = keys.filter((k) => T[l]?.[k] && !SCRIPT[l].test(T[l][k])); check(`${l}:その言語の文字で書いてある`, bad.length === 0, `\n    怪しい: ${bad.join(", ")}`); }
}
const hantWrong = keys.filter((k) => /[们这为说时设选择确认无关于点击图际费里]/.test(T["zh-Hant"][k] || ""));
check("繁体字に簡体字が混ざっていない", hantWrong.length === 0, ` (${hantWrong.join(", ")})`);
const hansWrong = keys.filter((k) => /[們這為說時設選擇確認無關於點擊圖際費裡價資訊]/.test(T["zh-Hans"][k] || ""));
check("簡体字に繁体字が混ざっていない", hansWrong.length === 0, ` (${hansWrong.join(", ")})`);
const app = fs.readFileSync(p("App.js"), "utf8");
const used = [...new Set([...app.matchAll(/\bt\(lang, "(\w+)"/g)].map((m) => m[1]))];
const usedMissing = used.filter((k) => !keys.includes(k));
check(`App.js で使う文言(${used.length} 個)が全部ある`, usedMissing.length === 0, ` (${usedMissing.join(", ")})`);
const visits = JSON.parse(fs.readFileSync(p("src/data/facilities.json"), "utf8")).facilities.map(f => f.visit.access);
const indirect = [...visits, "statusOk", "statusConditional", "statusCover", "statusPrivate", "statusNg", "statusUnverified", "bought", "buyFailed", "restored", "nothingToRestore", "restoreFailed", "tabPlaces", "tabCards", "tabManners", "tabSprings"];
const unused = keys.filter((k) => !app.includes(`"${k}"`) && !indirect.includes(k));
check("使われていない文言がない", unused.length === 0, ` (${unused.join(", ")})`);
check("端末の言語から選ぶ:日本語", pickLang([{ languageTag: "ja-JP" }]) === "ja");
check("端末の言語から選ぶ:中国語(台湾)は繁体字、(中国)は簡体字", pickLang([{ languageTag: "zh-Hant-TW" }]) === "zh-Hant" && pickLang([{ languageTag: "zh-Hans-CN" }]) === "zh-Hans");
check("端末の言語から選ぶ:韓国語・フランス語・スペイン語", pickLang(["ko-KR"]) === "ko" && pickLang(["fr-CA"]) === "fr" && pickLang(["es-MX"]) === "es");
check("知らない言語(ドイツ語)は英語", pickLang([{ languageTag: "de-DE" }]) === "en");
check("差し込みが入る", t("en", "placesCount", { n: 7 }).includes("7") && t("ja", "checkedLabel", { date: "2026-12-20" }).includes("2026-12-20"));
done();
