// プライバシーポリシー(7言語・何も集めない)と利用規約、問い合わせ先、外部素材のライセンスの記録を確かめる。 node test/check_legal.mjs
import fs from "fs";
import path from "path";
import { p, base, imp, checker } from "./_root.mjs";
const { check, done } = checker();
const priv = fs.readFileSync(base("legal/privacy.html"), "utf8");
const terms = fs.readFileSync(base("legal/terms.html"), "utf8");
const cfg = await imp(p("src/config.js"));
const sec = (id) => (priv.match(new RegExp(`<section id="${id}" lang="${id}">([\\s\\S]*?)</section>`)) || [])[1] || "";

// 言語ごとに、必ず書いてあること(名前を送らない・保存しない・追跡しない・購入は RevenueCat・問い合わせ先)
const MUST = {
  en: ["not sent to us", "not saved", "no tracking", "RevenueCat", "does not receive your name"],
  ja: ["送ることはなく", "残りません", "追跡はありません", "RevenueCat", "受け取りません"],
  es: ["No se nos envían", "no se guardan", "ni seguimiento", "RevenueCat", "No recibe tu nombre"],
  fr: ["ne nous sont pas envoyés", "ne sont pas conservés", "ni pistage", "RevenueCat", "ne reçoit ni votre nom"],
  "zh-Hant": ["不會傳送給本公司", "不會保留", "追蹤", "RevenueCat", "不會收到你的姓名"],
  ko: ["전송되지 않으며", "남지 않습니다", "추적이 없습니다", "RevenueCat", "받지 않습니다"],
  de: ["weder an uns", "nicht gespeichert", "kein Tracking", "RevenueCat", "weder deinen Namen"],
};
for (const [l, words] of Object.entries(MUST)) {
  const s = sec(l);
  check(`プライバシーポリシー:${l} の節がある`, s.length > 200);
  const miss = words.filter((w) => !s.includes(w));
  check(`プライバシーポリシー:${l} に大事なこと(送らない・保存しない・追跡しない・購入の扱い)が書いてある`, miss.length === 0, ` 抜け: ${miss.join(" / ")}`);
  check(`プライバシーポリシー:${l} の問い合わせ先は info@ryuride.co.jp`, s.includes("mailto:info@ryuride.co.jp"));
}
check("プライバシーポリシーの節はちょうど7言語", (priv.match(/<section id="/g) || []).length === 7);
check("利用規約:英語と日本語がある", /Terms of Use/.test(terms) && /利用規約/.test(terms));
check("利用規約:問い合わせ先は info@ryuride.co.jp", terms.includes("mailto:info@ryuride.co.jp"));
check("利用規約:正式な翻訳ではない・読み方が違うことがある、と書いてある", /not an official translation/.test(terms) && /正式な翻訳ではなく/.test(terms) && /read some combinations differently/.test(terms));
check("利用規約:無料3案・完全版10案が設定と同じ", terms.includes(`shows ${cfg.FREE_COUNT} ideas`) && terms.includes(`up to ${cfg.FULL_COUNT} ideas`));
check("利用規約:フォントのライセンス(OFL)の表示がある", /SIL Open Font License 1\.1/.test(terms) && terms.includes("fonts/OFL-YujiSyuku.txt"));
check("フォントのライセンス全文がある(legal/fonts/OFL-YujiSyuku.txt)", /SIL OPEN FONT LICENSE Version 1\.1/i.test(fs.readFileSync(base("legal/fonts/OFL-YujiSyuku.txt"), "utf8")));
const third = fs.readFileSync(base("legal/THIRD_PARTY.md"), "utf8");
check("外部素材の記録(THIRD_PARTY.md)にフォントと KANJIDIC2 がある", /Yuji Syuku/.test(third) && /KANJIDIC2/.test(third) && /CC BY-SA 4\.0/.test(third));
check("照合用の KANJIDIC2 にも出典とライセンスが書いてある", /CC BY-SA 4\.0/.test(JSON.parse(fs.readFileSync(base("data/ref/kanjidic2_subset.json"), "utf8")).source));
// 問い合わせ先の統一(代表個人の宛先は使わない)。フォルダ全体を調べる
const OLD = "akimoto" + "@";
const files = [];
const walk = (d) => { for (const f of fs.readdirSync(d)) { if (f === "node_modules" || f.startsWith(".")) continue; const x = path.join(d, f); if (fs.statSync(x).isDirectory()) walk(x); else if (/\.(js|mjs|json|html|md|txt)$/.test(f)) files.push(x); } };
walk(base(""));
const old = files.filter((f) => fs.readFileSync(f, "utf8").includes(OLD));
check(`古い問い合わせ先(${OLD}…)をどこにも使っていない(${files.length} ファイル)`, old.length === 0, ` (${old.join(", ")})`);
check("アプリの問い合わせ先は info@ryuride.co.jp", cfg.CONTACT_EMAIL === "info@ryuride.co.jp");
check("アプリのポリシー・規約の場所が legal/ の公開場所", cfg.PRIVACY_URL.endsWith("/kanji-name/legal/privacy.html") && cfg.TERMS_URL.endsWith("/kanji-name/legal/terms.html") && cfg.PRIVACY_URL.startsWith("https://"));
done();
