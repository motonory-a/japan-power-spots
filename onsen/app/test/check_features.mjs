// 買い切りの形・鍵を入れていないこと・外へ送らないこと(AIも使わない)・地図とメールは外のアプリで開くことを確かめる。 node test/check_features.mjs
import fs from "fs";
import path from "path";
import { p, imp, checker } from "./_root.mjs";
const { check, done } = checker();
const cfg = await imp(p("src/config.js"));
const L = await imp(p("src/links.js"));
const pur = fs.readFileSync(p("src/purchases.js"), "utf8");
const app = fs.readFileSync(p("App.js"), "utf8");
const pkg = JSON.parse(fs.readFileSync(p("package.json"), "utf8"));

check("商品ID が jp.co.ryuride.onsen.full", cfg.PRODUCT_ID === "jp.co.ryuride.onsen.full");
check("値段の仮表示は $5.99(本当の値段は App Store から出す)", cfg.PRICE_FALLBACK === "$5.99" && /priceString/.test(pur));
check("RevenueCat の鍵は空のまま(鍵は入れない)", /RC_KEYS = \{ ios: "", android: "" \}/.test(pur));
check("RevenueCat に利用者の情報を渡していない(configure は鍵だけ)", /P\.configure\(\{ apiKey: RC_KEY \}\)/.test(pur));
check("買い切りで、全地域が見られる(買っていなければ無料の地域だけ)", /pur\.own \|\| FREE_REGIONS\.includes\(r\)/.test(app));
check("問い合わせ先は info@ryuride.co.jp", cfg.CONTACT_EMAIL === "info@ryuride.co.jp");

// 地図・メール
const f = { id: "tokyo-test", name_en: "Test Bath", name_ja: "テスト湯", address_ja: "東京都新宿区1-2-3", checked: "2026-12-20" };
check("地図は外の地図アプリ(Apple のマップ)を施設名と住所で開く", L.appleMaps(f).startsWith("https://maps.apple.com/?q=") && decodeURIComponent(L.appleMaps(f)).includes("テスト湯 東京都新宿区1-2-3"));
check("Google マップも外のアプリ(ウェブの住所)で開く", L.googleMaps(f).startsWith("https://www.google.com/maps/search/?api=1&query="));
const m = L.reportMail(f);
check("「情報が古い」はメールのアプリを開くだけ(宛先 info@ryuride.co.jp)", m.startsWith("mailto:info@ryuride.co.jp?subject="));
check("知らせるメールに施設の id・名前・最終確認日が入る", decodeURIComponent(m).includes("tokyo-test") && decodeURIComponent(m).includes("Test Bath") && decodeURIComponent(m).includes("2026-12-20"));
check("ホスト名の取り出し", L.hostOf("https://www.example.jp/a?b=1") === "www.example.jp" && L.hostOf("http://x.jp/") === "");
check("入力は端末内の施設検索1欄のみ", (app.match(/<TextInput/g)||[]).length===1 && /value=\{query\} onChangeText=\{setQuery\}/.test(app) && !/onSubmitEditing/.test(app));

// アプリの全ファイル(App.js と src/)
const files = ["App.js"];
const walk = (d) => { for (const x of fs.readdirSync(p(d))) { const y = path.join(d, x); if (fs.statSync(p(y)).isDirectory()) walk(y); else if (/\.(js|json)$/.test(x)) files.push(y); } };
walk("src");
const src = Object.fromEntries(files.map((x) => [x, fs.readFileSync(p(x), "utf8")]));
const find = (rx) => files.filter((x) => rx.test(src[x]));
check("鍵らしき文字列(appl_…・sk-…・AIza…・秘密鍵)が無い", find(/appl_[A-Za-z0-9]{6,}|\bsk-[A-Za-z0-9]{8,}|AIza[0-9A-Za-z_-]{10,}|-----BEGIN/).length === 0);
check("外へ送る処理(fetch・XMLHttpRequest・WebSocket・axios)が無い", find(/\bfetch\s*\(|XMLHttpRequest|WebSocket|axios/).length === 0, ` (${find(/\bfetch\s*\(|XMLHttpRequest|WebSocket|axios/).join(", ")})`);
check("AI(Anthropic・OpenAI・Gemini など)を使っていない", find(/anthropic|openai(?!r\.php)|gemini|api\.claude/i).length === 0);
check("別の保存APIは追加しない", find(/AsyncStorage|SecureStore|writeAsStringAsync|FileSystem\./).length === 0);
const code = files.filter((x) => x.endsWith(".js"));
const urls = code.flatMap((x) => [...src[x].matchAll(/https?:\/\/[^\s"'`)$]+/g)].map((mm) => `${x}:${mm[0]}`));
const OKURL = [/^src\/config\.js:https:\/\/motonory-a\.github\.io\/japan-power-spots\/onsen\/legal\/$/, /^src\/links\.js:https:\/\/maps\.apple\.com\/\?q=$/, /^src\/links\.js:https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=$/];
check("コードに書いた住所はポリシー・規約・地図だけ", urls.every((u) => OKURL.some((r) => r.test(u))), ` (${urls.join(", ")})`);
check("保存は施設IDの専用ファイルだけ", src["src/favorites.js"].includes("f.write(JSON.stringify(ids))") && !/query|address|name_/.test(src["src/favorites.js"]) && find(/\.write\(|localStorage\.setItem/).every(x => /^src[\/]favorites(\.web)?\.js$/.test(x)));
const deps = Object.keys(pkg.dependencies || {});
const BAD = /firebase|admob|google-mobile-ads|tracking-transparency|amplitude|segment|mixpanel|sentry|appsflyer|adjust|facebook|branch|analytics|async-storage|secure-store|camera|image-picker|location|contacts|maps|webview/i;
check("広告・分析・追跡・汎用ストレージ・位置・地図の部品を入れていない(地図は外のアプリ)", deps.filter((d) => BAD.test(d)).length === 0, ` (${deps.filter((d) => BAD.test(d)).join(", ")})`);
const imgs = [];
const walk2 = (d) => { for (const x of fs.readdirSync(d)) { if (x === "node_modules" || x.startsWith(".")) continue; const y = path.join(d, x); if (fs.statSync(y).isDirectory()) walk2(y); else if (/\.(png|jpe?g|gif|webp|heic|svg)$/i.test(x)) imgs.push(y); } };
walk2(p(""));
const extraImgs = imgs.filter((x) => !/assets\/(icon|splash-icon)\.png$/.test(x));
check("画像はアイコンと起動画面の絵(dot が作る)だけ。施設の写真などは置かない", extraImgs.length === 0, ` (${extraImgs.join(", ")})`);
done();
