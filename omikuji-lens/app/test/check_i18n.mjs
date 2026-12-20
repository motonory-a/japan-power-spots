// 全言語の翻訳の抜けを確かめる(画面の文言・辞書・サーバーとの約束)。 node test/check_i18n.mjs
import fs from "fs";
import { p, base, imp, checker } from "./_root.mjs";
const { check, done } = checker();
const { LANGS, LANG_LABEL, T, pickLang, t } = await imp(p("src/i18n.js"));
const D = await imp(p("src/dict.js"));
const O = await imp(p("src/omamori.js"));
const S = await imp(base("server/src/index.js"));

const WANT = ["en", "ko", "zh-Hant", "zh-Hans", "fr", "es", "ja"];
check("言語は7つ(英・韓・繁中・簡中・仏・西・日)", JSON.stringify(LANGS) === JSON.stringify(WANT));
check("サーバーが受け付ける言語と同じ", JSON.stringify(S.LANGS) === JSON.stringify(WANT));
check("言語の表示名が7つそろっている", WANT.every((l) => LANG_LABEL[l]));

const keys = Object.keys(T.en);
const vars = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");
for (const l of WANT) {
  const missing = keys.filter((k) => typeof T[l]?.[k] !== "string" || !T[l][k].trim());
  const extra = Object.keys(T[l] || {}).filter((k) => !keys.includes(k));
  check(`画面の文言:${l} に抜けがない(${keys.length}個)`, missing.length === 0, `\n    抜け: ${missing.join(", ")}`);
  check(`画面の文言:${l} に余分なキーがない`, extra.length === 0, `\n    余分: ${extra.join(", ")}`);
  const badVar = keys.filter((k) => T[l]?.[k] && vars(T[l][k]) !== vars(T.en[k]));
  check(`画面の文言:${l} の差し込み({n}など)が英語と同じ`, badVar.length === 0, `\n    違う: ${badVar.join(", ")}`);
  if (l !== "en") {
    const same = keys.filter((k) => T[l]?.[k] === T.en[k] && !["passTitle"].includes(k));
    check(`画面の文言:${l} に英語のまま残った文がない`, same.length === 0, `\n    英語のまま: ${same.join(", ")}`);
  }
}
const full = (o) => WANT.every((l) => typeof o?.[l] === "string" && o[l].trim());
const bad = [];
for (const f of D.FORTUNES) if (!full(f.name)) bad.push(`吉凶 ${f.key}`);
for (const s of [...D.SECTIONS, D.OTHER_SECTION]) { if (!full(s.name)) bad.push(`項目名 ${s.key}`); if (!full(s.about)) bad.push(`項目の説明 ${s.key}`); }
for (const ph of D.PHRASES) if (!full(ph.mean)) bad.push(`言葉 ${ph.jp}`);
const badO = [];
for (const x of [...O.OMAMORI_TYPES, O.OTHER_OMAMORI]) for (const f of ["name", "about", "keep"]) if (!full(x[f])) badO.push(`お守り ${x.key} の ${f}`);
check(`お守りの辞書(種類${O.OMAMORI_TYPES.length}+そのほか・名前/説明/持ち方)が全言語そろっている`, badO.length === 0, `\n    抜け: ${badO.join(", ")}`);
const sameO = [...O.OMAMORI_TYPES, O.OTHER_OMAMORI].flatMap((x) => ["about", "keep"].flatMap((f) => WANT.filter((l) => l !== "en" && x[f][l] === x[f].en).map((l) => `${x.key}.${f}.${l}`)));
check("お守りの辞書に英語のまま残った文がない", sameO.length === 0, `\n    英語のまま: ${sameO.join(", ")}`);
check("お守りの種類はサーバーの一覧と同じ(「その他」を含む)", JSON.stringify([...O.OMAMORI_TYPES.map((x) => x.key), "other"]) === JSON.stringify(S.OMAMORI_TYPE_KEYS));
check("お知らせの文({type} 入り)が7言語そろっている", WANT.every((l) => /\{type\}/.test(T[l].reminderBody) && T[l].reminderTitle));
check(`辞書(吉凶${D.FORTUNES.length}・項目${D.SECTIONS.length}・言葉${D.PHRASES.length})が全言語そろっている`, bad.length === 0, `\n    抜け: ${bad.join(", ")}`);
check("辞書の吉凶はサーバーの吉凶の一覧と同じ", JSON.stringify(D.FORTUNES.map((f) => f.key)) === JSON.stringify(S.FORTUNE_KEYS));
check("辞書の項目はサーバーの項目の一覧と同じ(「その他」を除く)", JSON.stringify([...D.SECTIONS.map((s) => s.key), "other"]) === JSON.stringify(S.SECTION_KEYS));
check("吉凶の並びは大吉から始まり大凶で終わる", D.FORTUNES[0].key === "daikichi" && D.FORTUNES.at(-1).key === "daikyo");
check("端末の言語から選ぶ:台湾→繁体・中国→簡体・韓国→韓国語・ドイツ→英語",
  pickLang([{ languageTag: "zh-Hant-TW" }]) === "zh-Hant" && pickLang([{ languageTag: "zh-CN" }]) === "zh-Hans" && pickLang([{ languageTag: "ko-KR" }]) === "ko" && pickLang([{ languageTag: "de-DE" }]) === "en");
check("差し込みが効く", t("en", "freeLeft", { n: 2 }) === "Free readings left: 2" && t("ja", "buy", { price: "¥600" }) === "¥600で買う");
done();
