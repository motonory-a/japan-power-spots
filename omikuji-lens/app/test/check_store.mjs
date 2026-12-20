// ストア文言の下書き(store/listing.md)が7言語そろい、お守り機能・問い合わせ先・文字数の上限を守っているかを確かめる。 node test/check_store.mjs
// 提出はしない(下書きの点検だけ)。言い切りの禁止語は check_wording.mjs が同じファイルを調べる。
import fs from "fs";
import { base, checker } from "./_root.mjs";
const { check, done } = checker();
const md = fs.readFileSync(base("store/listing.md"), "utf8");
const WANT = ["en", "ko", "zh-Hant", "zh-Hans", "fr", "es", "ja"];
const parts = {};
const re = /<!-- lang:([A-Za-z-]+) -->([\s\S]*?)(?=<!-- lang:|$)/g;
for (const m of md.matchAll(re)) parts[m[1]] = m[2];
check("7言語の下書きがそろっている", WANT.every((l) => parts[l]) && Object.keys(parts).length === 7, `(今は ${Object.keys(parts).join(",")})`);
const OMA = { en: /omamori/i, ko: /오마모리/, "zh-Hant": /御守/, "zh-Hans": /御守/, fr: /omamori/i, es: /omamori/i, ja: /お守り/ };
const BOOK = { en: /My Omamori Book/, ko: /나의 오마모리 수첩/, "zh-Hant": /我的御守手帳/, "zh-Hans": /我的御守手帐/, fr: /carnet d’omamori/, es: /cuaderno de omamori/, ja: /マイお守り帳/ };
const field = (s, name) => (s.match(new RegExp(`^- ${name}: (.*)$`, "m")) || [])[1] || "";
for (const l of WANT) {
  const s = parts[l] || "";
  const desc = (s.split("### Description")[1] || "").trim();
  check(`${l}:お守りの機能が書いてある(説明とプロモーション)`, OMA[l].test(desc) && OMA[l].test(field(s, "Promotional text")));
  check(`${l}:マイお守り帳が書いてある`, BOOK[l].test(desc));
  check(`${l}:問い合わせ先は info@ryuride.co.jp`, field(s, "Support") === "info@ryuride.co.jp" && desc.includes("info@ryuride.co.jp"));
  check(`${l}:サブタイトル30文字以内(${[...field(s, "Subtitle")].length})`, [...field(s, "Subtitle")].length > 0 && [...field(s, "Subtitle")].length <= 30);
  check(`${l}:プロモーション用テキスト170文字以内(${[...field(s, "Promotional text")].length})`, [...field(s, "Promotional text")].length <= 170);
  check(`${l}:キーワード100文字以内(${[...field(s, "Keywords")].length})`, [...field(s, "Keywords")].length > 0 && [...field(s, "Keywords")].length <= 100);
  check(`${l}:説明は4,000文字以内(${[...desc].length})`, desc.length > 200 && [...desc].length <= 4000);
  check(`${l}:アプリ名は Omikuji Lens`, field(s, "Name") === "Omikuji Lens");
}
const mails = [...md.matchAll(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+/g)].map((m) => m[0]);
check("ほかの宛先が書かれていない", mails.every((m) => m === "info@ryuride.co.jp"));
done();
