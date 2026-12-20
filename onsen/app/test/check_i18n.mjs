// 画面の文言を確かめる。 node test/check_i18n.mjs
// 決まり(2026-12-20):日本語(ja)と英語(en)は全画面を完全対応(同じキーがすべてそろう)。
//   ほかの5言語(韓・繁中・簡中・仏・西)は今ある文言のまま。足りない文言は英語で出る(t() が英語に戻す)。ただし前からある大事な文言は消さない。
import fs from "fs";
import { p, imp, checker } from "./_root.mjs";
const { check, done } = checker();
const { LANGS, LANG_LABEL, T, pickLang, t } = await imp(p("src/i18n.js"));
const WANT = ["en", "ko", "zh-Hant", "zh-Hans", "fr", "es", "ja"];
check("言語は7つ(Omikuji Lens と同じ並び)", JSON.stringify(LANGS) === JSON.stringify(WANT));
check("言語の表示名が7つそろっている", WANT.every((l) => LANG_LABEL[l]));
const keys = Object.keys(T.en);
const vars = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");
// ほかの5言語が持ち続ける文言(前の版から。消すと英語に戻ってしまう)
const KEEP_OTHERS = ["tabPlaces", "tabCards", "tabManners", "settings", "placesCount", "filterAll", "filterTattooOk", "statusOk", "statusCover", "statusPrivate", "statusNg", "statusUnverified", "statusUnverifiedHelp", "sourceLabel", "checkedLabel", "openSource", "addressLabel", "openAppleMaps", "openGoogleMaps", "changeWarning", "cardsTitle", "cardsHint", "speak", "stop", "mannersTitle", "mannersNote", "springsTitle", "notMedical", "buy", "restore", "comingSoon", "language", "privacy", "terms", "contact", "back"];
const SAME_OK = { fr: ["contact"], es: [] };
const SCRIPT = { ja: /[\u3040-\u30FF\u4E00-\u9FFF]/, "zh-Hant": /[\u4E00-\u9FFF]/, "zh-Hans": /[\u4E00-\u9FFF]/, ko: /[\uAC00-\uD7A3]/ };
// 日本語と英語:完全対応
const jaMissing = keys.filter((k) => typeof T.ja[k] !== "string" || !T.ja[k].trim());
const jaExtra = Object.keys(T.ja).filter((k) => !keys.includes(k));
check(`ja:英語と同じ ${keys.length} 個の文言がすべてある(全画面を日本語で出せる)`, jaMissing.length === 0, `\n    抜け: ${jaMissing.join(", ")}`);
check("ja:余分なキーがない", jaExtra.length === 0, `\n    余分: ${jaExtra.join(", ")}`);
const jaSame = keys.filter((k) => T.ja[k] === T.en[k]);
check("ja:英語のまま残った文がない", jaSame.length === 0, `\n    英語のまま: ${jaSame.join(", ")}`);
const jaNotJa = keys.filter((k) => T.ja[k] && !SCRIPT.ja.test(T.ja[k]) && !/^(Open Database License)$/.test(T.ja[k]));
check("ja:日本語の文字で書いてある", jaNotJa.length === 0, `\n    怪しい: ${jaNotJa.join(", ")}`);
for (const l of WANT) {
  const have = Object.keys(T[l] || {});
  const extra = have.filter((k) => !keys.includes(k));
  check(`${l}:英語に無いキーがない`, extra.length === 0, `\n    余分: ${extra.join(", ")}`);
  const badVar = have.filter((k) => keys.includes(k) && vars(T[l][k]) !== vars(T.en[k]));
  check(`${l}:差し込み({n}など)が英語と同じ`, badVar.length === 0, `\n    違う: ${badVar.join(", ")}`);
  if (l === "en" || l === "ja") continue;
  const lost = KEEP_OTHERS.filter((k) => typeof T[l][k] !== "string" || !T[l][k].trim());
  check(`${l}:前からある大事な文言(${KEEP_OTHERS.length}個)が残っている`, lost.length === 0, `\n    抜け: ${lost.join(", ")}`);
  const same = have.filter((k) => T[l][k] === T.en[k] && !(SAME_OK[l] || []).includes(k));
  check(`${l}:英語のまま残った文がない`, same.length === 0, `\n    英語のまま: ${same.join(", ")}`);
  if (SCRIPT[l]) { const bad = have.filter((k) => !SCRIPT[l].test(T[l][k])); check(`${l}:その言語の文字で書いてある`, bad.length === 0, `\n    怪しい: ${bad.join(", ")}`); }
  check(`${l}:足りない文言は英語で出る`, t(l, "tabMap") === T.en.tabMap || t(l, "tabMap") === T[l].tabMap);
}
const hantWrong = Object.keys(T["zh-Hant"]).filter((k) => /[们这为说时设选择确认无关于点击图际费里]/.test(T["zh-Hant"][k] || ""));
check("繁体字に簡体字が混ざっていない", hantWrong.length === 0, ` (${hantWrong.join(", ")})`);
const hansWrong = Object.keys(T["zh-Hans"]).filter((k) => /[們這為說時設選擇確認無關於點擊圖際費裡價資訊]/.test(T["zh-Hans"][k] || ""));
check("簡体字に繁体字が混ざっていない", hansWrong.length === 0, ` (${hansWrong.join(", ")})`);
const app = fs.readFileSync(p("App.js"), "utf8");
const used = [...new Set([...app.matchAll(/\bt\(lang, "(\w+)"/g)].map((m) => m[1]))];
const usedMissing = used.filter((k) => !keys.includes(k));
check(`App.js で使う文言(${used.length} 個)が全部ある`, usedMissing.length === 0, ` (${usedMissing.join(", ")})`);
const indirect = ["statusOk", "statusCover", "statusPrivate", "statusNg", "statusUnverified", "bought", "buyFailed", "restored", "nothingToRestore", "restoreFailed", "tabMap", "tabPlaces", "tabCards", "tabManners",
  "kindOnsen", "kindSento", "kindSuperSento", "kindLodging", "kindSand", "kindFoot", "kindBath", "filterCover", "filterPrivate", "filterReports", "filterTattooOk", "creditOsm", "creditOwn",
  "adviceOk", "adviceOkAgree", "adviceOkButRefused", "adviceCond", "adviceCondRefused", "adviceNgButAllowed", "adviceNg", "adviceUnverifiedAllowed", "adviceUnverified"];
const reportsSrc = fs.readFileSync(p("src/reports.js"), "utf8");
check("ひとこと(advice*)のキーは reports.js が返すものと同じ", indirect.filter((k) => k.startsWith("advice")).every((k) => reportsSrc.includes(`"${k}"`)));
const unused = keys.filter((k) => !app.includes(`"${k}"`) && !indirect.includes(k));
check("使われていない文言がない", unused.length === 0, ` (${unused.join(", ")})`);
check("端末の言語から選ぶ:日本語", pickLang([{ languageTag: "ja-JP" }]) === "ja");
check("端末の言語から選ぶ:中国語(台湾)は繁体字、(中国)は簡体字", pickLang([{ languageTag: "zh-Hant-TW" }]) === "zh-Hant" && pickLang([{ languageTag: "zh-Hans-CN" }]) === "zh-Hans");
check("端末の言語から選ぶ:韓国語・フランス語・スペイン語", pickLang(["ko-KR"]) === "ko" && pickLang(["fr-CA"]) === "fr" && pickLang(["es-MX"]) === "es");
check("知らない言語(ドイツ語)は英語", pickLang([{ languageTag: "de-DE" }]) === "en");
check("差し込みが入る", t("en", "placesCount", { n: 7 }).includes("7") && t("ja", "checkedLabel", { date: "2026-12-20" }).includes("2026-12-20") && t("ja", "tagline", { n: 9123, m: 50 }).includes("9123"));
check("宣伝の文は実際の件数で言う(件数の差し込み {n}・{m} がある。代表の決定 ①)", /\{n\}/.test(T.en.tagline) && /\{m\}/.test(T.en.tagline) && /\{n\}/.test(T.ja.tagline) && /\{m\}/.test(T.ja.tagline) && /TOTALS\.places/.test(app));
done();
