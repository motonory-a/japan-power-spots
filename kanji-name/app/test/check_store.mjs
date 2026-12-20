// ストア文言の下書き(store/listing.md)が7言語そろい、名前は全言語で Zen Name、副題は画面の副題と同じ、
// 問い合わせ先・文字数の上限・言い切りの禁止を守っているかを確かめる。 node test/check_store.mjs
// 提出はしない(下書きの点検だけ)。
import fs from "fs";
import { p, base, imp, checker } from "./_root.mjs";
import { hit } from "./check_wording_rules.mjs";
const { check, done } = checker();
const md = fs.readFileSync(base("store/listing.md"), "utf8");
const { T } = await imp(p("src/i18n.js"));
const cfg = await imp(p("src/config.js"));
const WANT = ["en", "ja", "es", "fr", "zh-Hant", "ko", "de"];
const parts = {};
for (const m of md.matchAll(/<!-- lang:([A-Za-z-]+) -->([\s\S]*?)(?=<!-- lang:|$)/g)) parts[m[1]] = m[2];
check("7言語の下書きがそろっている", WANT.every((l) => parts[l]) && Object.keys(parts).length === 7, `(今は ${Object.keys(parts).join(",")})`);
check("設定のアプリ名は Zen Name・副題は Your Name in Japanese Kanji", cfg.APP_NAME === "Zen Name" && cfg.APP_SUBTITLE === "Your Name in Japanese Kanji");
check("画面の英語の副題が設定の副題と同じ", T.en.subtitle === cfg.APP_SUBTITLE);
const field = (s, name) => (s.match(new RegExp(`^- ${name}: (.*)$`, "m")) || [])[1] || "";
const len = (s) => [...s].length;
for (const l of WANT) {
  const s = parts[l] || "";
  const desc = (s.split("### Description")[1] || "").trim();
  check(`${l}:アプリ名は Zen Name(全言語で同じ)`, field(s, "Name") === "Zen Name");
  check(`${l}:副題が画面の副題(i18n の subtitle)と同じ`, field(s, "Subtitle") === T[l]?.subtitle, `(下書き「${field(s, "Subtitle")}」/ 画面「${T[l]?.subtitle}」)`);
  check(`${l}:サブタイトル30文字以内(${len(field(s, "Subtitle"))})`, len(field(s, "Subtitle")) > 0 && len(field(s, "Subtitle")) <= 30);
  check(`${l}:プロモーション用テキスト170文字以内(${len(field(s, "Promotional text"))})`, len(field(s, "Promotional text")) > 0 && len(field(s, "Promotional text")) <= 170);
  check(`${l}:キーワード100文字以内(${len(field(s, "Keywords"))})`, len(field(s, "Keywords")) > 0 && len(field(s, "Keywords")) <= 100);
  check(`${l}:説明は4,000文字以内(${len(desc)})`, desc.length > 200 && len(desc) <= 4000);
  check(`${l}:説明にアプリ名 Zen Name が出てくる`, desc.includes("Zen Name"));
  check(`${l}:問い合わせ先は info@ryuride.co.jp`, field(s, "Support") === "info@ryuride.co.jp" && desc.includes("info@ryuride.co.jp"));
  check(`${l}:無料3案・完全版10案が設定と同じ`, new RegExp(`\\b${cfg.FULL_COUNT}\\b`).test(desc) && /(three|3|tres|trois|三|세|drei)/i.test(desc));
  const bad = s.split("\n").filter((x) => hit(x).length);
  check(`${l}:言い切りがない`, bad.length === 0, bad.map((x) => `\n    「${x}」`).join(""));
}
const mails = [...md.matchAll(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+/g)].map((m) => m[0]);
check("ほかの宛先が書かれていない", mails.every((m) => m === "info@ryuride.co.jp"));
done();
