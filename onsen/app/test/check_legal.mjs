// プライバシーポリシー(7言語・何も集めない)・利用規約・特定商取引法の表記(下書き)と問い合わせ先を確かめる。 node test/check_legal.mjs
import fs from "fs";
import path from "path";
import { p, base, imp, checker } from "./_root.mjs";
const { check, done } = checker();
const priv = fs.readFileSync(base("legal/privacy.html"), "utf8");
const terms = fs.readFileSync(base("legal/terms.html"), "utf8");
const tok = fs.readFileSync(base("legal/tokushoho.html"), "utf8");
const cfg = await imp(p("src/config.js"));
const sec = (html, id) => (html.match(new RegExp(`<section id="${id}" lang="${id}">([\\s\\S]*?)</section>`)) || [])[1] || "";
const MUST = {
  en: ["not sent to us", "no tracking", "does not use your location", "built-in text-to-speech", "Nothing is sent unless you send it yourself", "RevenueCat", "MapKit"],
  ja: ["送ることはありません", "追跡はなく", "位置情報も使いません", "読み上げ機能", "ご自身で送信しない限り何も送られません", "RevenueCat", "MapKit"],
  ko: ["전송되지 않습니다", "추적이 없으며", "위치 정보도 사용하지 않습니다", "음성 읽기 기능", "직접 보내지 않으면", "RevenueCat", "MapKit"],
  "zh-Hant": ["不會傳送給本公司", "追蹤", "不使用位置資訊", "朗讀功能", "除非你自己寄出", "RevenueCat", "MapKit"],
  "zh-Hans": ["不会发送给本公司", "跟踪", "不使用位置信息", "朗读功能", "除非你自己发送", "RevenueCat", "MapKit"],
  fr: ["ne nous est pas envoyé", "ni de pistage", "n'utilise pas votre position", "synthèse vocale intégrée", "Rien n'est envoyé si vous ne l'envoyez pas vous-même", "RevenueCat", "MapKit"],
  es: ["no se nos envía", "ni seguimiento", "no usa tu ubicación", "lectura de texto integrada", "No se envía nada si no lo envías tú", "RevenueCat", "MapKit"],
};
for (const [l, words] of Object.entries(MUST)) {
  const s = sec(priv, l);
  check(`プライバシーポリシー:${l} の節がある`, s.length > 300);
  const miss = words.filter((w) => !s.includes(w));
  check(`プライバシーポリシー:${l} に大事なこと(送らない・追跡しない・位置を使わない・読み上げ・メール・購入・地図の画面(MapKit))が書いてある`, miss.length === 0, ` 抜け: ${miss.join(" / ")}`);
  check(`プライバシーポリシー:${l} の問い合わせ先は info@ryuride.co.jp`, s.includes("mailto:info@ryuride.co.jp"));
}
check("プライバシーポリシーの節はちょうど7言語", (priv.match(/<section id="/g) || []).length === 7);
const te = sec(terms, "en"), tj = sec(terms, "ja");
check("利用規約:英語と日本語がある", te.length > 300 && tj.length > 300);
check("利用規約:情報は変わること・施設に確かめること(英)", /can change at any time/.test(te) && /check with the facility before you go/.test(te));
check("利用規約:情報は変わること・施設に確かめること(日)", /予告なく変わることがあります/.test(tj) && /行く前に施設へ確かめてください/.test(tj));
check("利用規約:効能は保証しない・医療の助言ではない(英・日)", /not medical advice/.test(te) && /do not guarantee any health effect/.test(te) && /医療の助言ではなく/.test(tj) && /効果を保証するものではありません/.test(tj));
check("利用規約:入れるかどうかは施設が決める(英・日)", /Each facility decides who may enter/.test(te) && /各施設が決めます/.test(tj));
check("利用規約:問い合わせ先は info@ryuride.co.jp", (terms.match(/mailto:info@ryuride\.co\.jp/g) || []).length === 2);
check("特定商取引法の表記:下書きと分かる", /下書き/.test(tok) && /DRAFT/.test(tok));
check("特定商取引法の表記:販売事業者 リュウライド株式会社", /<th>販売事業者<\/th><td>リュウライド株式会社<\/td>/.test(tok));
check("特定商取引法の表記:運営責任者 穐本源法", /<th>運営責任者<\/th><td>穐本源法<\/td>/.test(tok));
check("特定商取引法の表記:所在地・電話は「請求があった場合には遅滞なく開示いたします」", /<th>所在地<\/th><td>請求があった場合には遅滞なく開示いたします<\/td>/.test(tok) && /<th>電話番号<\/th><td>請求があった場合には遅滞なく開示いたします<\/td>/.test(tok));
check("特定商取引法の表記:問い合わせ先は info@ryuride.co.jp", tok.includes("mailto:info@ryuride.co.jp"));
check("特定商取引法の表記:個人の住所・電話番号を書いていない", !/〒\d{3}-?\d{4}|0\d{1,3}-\d{2,4}-\d{4}|\b090|\b080|富久町/.test(tok));
check("3つとも検索に出さない(noindex)", [priv, terms, tok].every((h) => /<meta name="robots" content="noindex">/.test(h)));
const OLD = "akimoto" + "@", OLD2 = "motonory" + "@";
const files = [];
const walk = (d) => { for (const f of fs.readdirSync(d)) { if (f === "node_modules" || f.startsWith(".")) continue; const x = path.join(d, f); if (fs.statSync(x).isDirectory()) walk(x); else if (/\.(js|mjs|json|html|md|txt)$/.test(f)) files.push(x); } };
walk(base(""));
const old = files.filter((f) => { const s = fs.readFileSync(f, "utf8"); return s.includes(OLD) || s.includes(OLD2); });
check(`代表個人の宛先をどこにも使っていない(${files.length} ファイル)`, old.length === 0, ` (${old.join(", ")})`);
check("アプリのポリシー・規約の場所が legal/ の公開場所", cfg.PRIVACY_URL === "https://motonory-a.github.io/japan-power-spots/onsen/legal/privacy.html" && cfg.TERMS_URL.endsWith("/onsen/legal/terms.html"));
check("プライバシーポリシー:地図の画面の説明(英・日)がある", /<h2>Map screen<\/h2>/.test(priv) && /<h2>地図の画面<\/h2>/.test(priv));
done();
