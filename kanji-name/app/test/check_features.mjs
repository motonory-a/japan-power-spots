// 買い切りの形・鍵を入れていないこと・外へ送らないこと(AIも使わない)を確かめる。 node test/check_features.mjs
import fs from "fs";
import path from "path";
import { p, imp, checker } from "./_root.mjs";
const { check, done } = checker();
const cfg = await imp(p("src/config.js"));
const pur = fs.readFileSync(p("src/purchases.js"), "utf8");
const app = fs.readFileSync(p("App.js"), "utf8");
const pkg = JSON.parse(fs.readFileSync(p("package.json"), "utf8"));

check("商品ID が jp.co.ryuride.kanjiname.full", cfg.PRODUCT_ID === "jp.co.ryuride.kanjiname.full");
check("値段の仮表示は $2.99(本当の値段は App Store から出す)", cfg.PRICE_FALLBACK === "$2.99" && /priceString/.test(pur));
check("無料は3案、完全版は10案", cfg.FREE_COUNT === 3 && cfg.FULL_COUNT === 10);
check("画面は「買っていれば10案、そうでなければ3案」", /pur\.own \? FULL_COUNT : FREE_COUNT/.test(app));
check("買っていない人は、無料でない柄を選べない", /!d\.free && !pur\.own/.test(app));
const ids = cfg.CARD_STYLES.map((d) => d.id);
check("カードの柄の名前が重ならない", new Set(ids).size === ids.length);
check("無料の柄は掛け軸とはんこの2つ", JSON.stringify(cfg.CARD_STYLES.filter((d) => d.free).map((d) => d.kind).sort()) === JSON.stringify(["scroll", "seal"]));
check("完全版だけの柄がある", cfg.CARD_STYLES.some((d) => !d.free));
check("柄の色は全部 #RRGGBB(絵の素材は使わない)", cfg.CARD_STYLES.every((d) => Object.entries(d).filter(([k]) => !["id", "free", "kind"].includes(k)).every(([, v]) => /^#[0-9A-F]{6}$/i.test(v))));
check("RevenueCat の鍵は空のまま(鍵は入れない)", /RC_KEYS = \{ ios: "", android: "" \}/.test(pur));
check("RevenueCat に名前を渡していない(configure は鍵だけ)", /P\.configure\(\{ apiKey: RC_KEY \}\)/.test(pur));

// アプリの全ファイル(App.js と src/)
const files = ["App.js"];
const walk = (d) => { for (const f of fs.readdirSync(p(d))) { const x = path.join(d, f); if (fs.statSync(p(x)).isDirectory()) walk(x); else if (/\.js$/.test(f)) files.push(x); } };
walk("src");
const src = Object.fromEntries(files.map((f) => [f, fs.readFileSync(p(f), "utf8")]));
const find = (rx) => files.filter((f) => rx.test(src[f]));
check("鍵らしき文字列(appl_…・sk-…・AIza…・秘密鍵)が無い", find(/appl_[A-Za-z0-9]{6,}|\bsk-[A-Za-z0-9]{8,}|AIza[0-9A-Za-z_-]{10,}|-----BEGIN/).length === 0, ` (${find(/appl_[A-Za-z0-9]{6,}|\bsk-[A-Za-z0-9]{8,}|AIza/).join(", ")})`);
check("外へ送る処理(fetch・XMLHttpRequest・WebSocket・axios)が無い", find(/\bfetch\s*\(|XMLHttpRequest|WebSocket|axios/).length === 0, ` (${find(/\bfetch\s*\(|XMLHttpRequest|WebSocket|axios/).join(", ")})`);
check("AI(Anthropic・OpenAI など)を使っていない", find(/anthropic|openai|gemini|api\.claude/i).length === 0);
check("名前を保存する処理(AsyncStorage・SecureStore・ファイル書き込み)が無い", find(/AsyncStorage|SecureStore|writeAsStringAsync|FileSystem\./).length === 0);
const urls = files.flatMap((f) => [...src[f].matchAll(/https?:\/\/[^\s"'`)]+/g)].map((m) => `${f}:${m[0]}`));
check("ネットの住所を書いているのは src/config.js(ポリシー・規約)だけ", urls.every((u) => u.startsWith("src/config.js:https://motonory-a.github.io/")), ` (${urls.join(", ")})`);
const deps = Object.keys(pkg.dependencies || {});
const BAD = /firebase|admob|google-mobile-ads|tracking-transparency|amplitude|segment|mixpanel|sentry|appsflyer|adjust|facebook|branch|analytics|async-storage|secure-store|camera|image-picker|location|contacts/i;
check("広告・分析・追跡・保存・カメラなどの部品を入れていない", deps.filter((d) => BAD.test(d)).length === 0, ` (${deps.filter((d) => BAD.test(d)).join(", ")})`);
check("画像の保存・共有に使う部品が入っている(view-shot・sharing)", deps.includes("react-native-view-shot") && deps.includes("expo-sharing"));
check("筆文字フォントを読む部品が入っている(expo-font)", deps.includes("expo-font"));
done();
