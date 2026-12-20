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
// 無料と買い切りの線引き(代表の決定 ⑤:全国の地図と公式状態は無料、絞り込み・報告の内訳・カード全部は買い切り)
check("無料:地図・一覧・名前で探す・公式の状態・報告の件数・カード2枚・入り方・データとライセンス", ["map", "list", "search", "officialStatus", "reportCount", "freeCards", "manners", "dataLicense"].every((f) => cfg.canUse(f, false)));
check("買い切り:絞り込み・報告の内訳・カードすべて・泉質の解説(買っていなければ使えない)", ["filters", "reportBreakdown", "allCards", "springs"].every((f) => !cfg.canUse(f, false) && cfg.canUse(f, true)));
check("知らない機能は使えない扱い(無料にしない)", !cfg.canUse("unknown", false) && !cfg.canUse("unknown", true));
check("地域で鍵をかけない(全国が無料。前の「東京・箱根だけ無料」をやめた)", !("FREE_REGIONS" in cfg) && !/FREE_REGIONS/.test(app));
check("画面で買い切りの機能は canUse で決める(絞り込み・内訳・カード・泉質)", /const paid = canUse\("filters", pur\.own\)/.test(app) && /canUse\("reportBreakdown", pur\.own\)/.test(app) && /canUse\("allCards", pur\.own\)/.test(app) && /canUse\("springs", pur\.own\)/.test(app));
check("買っていない人の絞り込みは効かない(条件を使うのは paid のときだけ)", /if \(paid && filter\)/.test(app) && /if \(paid && kind\)/.test(app));
check("地図・公式の状態の表示に鍵をかけていない", !/canUse\("map"/.test(app) && /<MapScreen lang=\{lang\} openPlace=\{openPlace\} \/>/.test(app));
check("値段の決まり(海外 5.99ドル・日本 480〜600円。代表の決定 ⑥)", cfg.PRICE_PLAN.usd === 5.99 && cfg.PRICE_PLAN.jpy_min === 480 && cfg.PRICE_PLAN.jpy_max === 600);
check("問い合わせ先は info@ryuride.co.jp", cfg.CONTACT_EMAIL === "info@ryuride.co.jp");

// 地図・メール
const f = { id: "OR000001", name_en: "Test Bath", name_ja: "テスト湯", address_ja: "東京都新宿区1-2-3", lat: null, lon: null };
const g = { ...f, lat: 35.69, lon: 139.7 };
check("地図は外の地図アプリ(Apple のマップ)を施設名と住所で開く", L.appleMaps(f).startsWith("https://maps.apple.com/?q=") && decodeURIComponent(L.appleMaps(f)).includes("テスト湯 東京都新宿区1-2-3"));
check("場所が分かる施設は、その場所(緯度経度)で開く", L.appleMaps(g).endsWith("&ll=35.69,139.7") && L.googleMaps(g).endsWith("query=35.69,139.7"));
check("Google マップも外のアプリ(ウェブの住所)で開く", L.googleMaps(f).startsWith("https://www.google.com/maps/search/?api=1&query="));
const m = L.reportMail(f, { checked: "2026-12-20" });
check("「まちがいを知らせる」はメールのアプリを開くだけ(宛先 info@ryuride.co.jp)", m.startsWith("mailto:info@ryuride.co.jp?subject="));
check("知らせるメールに施設番号・名前・公式の確認日が入る", decodeURIComponent(m).includes("OR000001") && decodeURIComponent(m).includes("Test Bath") && decodeURIComponent(m).includes("2026-12-20"));
check("ウェブサイトは http/https だけ開く", L.safeWeb("https://a.jp/") === "https://a.jp/" && L.safeWeb("javascript:alert(1)") === "" && L.safeWeb("") === "");
check("ホスト名の取り出し", L.hostOf("https://www.example.jp/a?b=1") === "www.example.jp" && L.hostOf("http://x.jp/") === "");
check("投稿機能(UGC)が無い(文字を入力する欄は名前で探す1つだけ。報告フォームは次の段階・代表の確認後)", (app.match(/<TextInput/g) || []).length === 1 && /<TextInput style=\{s\.input\} value=\{q\} onChangeText=\{setQ\}/.test(app) && !/docs\.google\.com\/forms|forms\.gle/.test(app));
check("地図は iPhone 標準の地図(react-native-maps、鍵なし・Google の地図を使わない)", /from "react-native-maps"/.test(app) && !/PROVIDER_GOOGLE|provider=/.test(app));
check("地図で自分の位置を使わない(showsUserLocation={false})", /showsUserLocation=\{false\}/.test(app) && !/followsUserLocation|requestForegroundPermissions/.test(app));
check("地図の隅に OSM の出典(© OpenStreetMap contributors)を出し、押すと著作権のページ", cfg.OSM_CREDIT === "© OpenStreetMap contributors" && /<Text style=\{s\.creditText\}>\{OSM_CREDIT\}<\/Text>/.test(app) && /open\(OSM_COPYRIGHT_URL\)/.test(app));
check("設定に「データとライセンス」(OSM・ODbL・土台の置き場所へのリンク)", /t\(lang, "dataTitle"\)/.test(app) && /open\(ODBL_URL\)/.test(app) && /open\(DATA_URL\)/.test(app) && cfg.DATA_URL.endsWith("/onsen/data/a"));

// アプリの全ファイル(App.js と src/)
const files = ["App.js"];
const walk = (d) => { for (const x of fs.readdirSync(p(d))) { const y = path.join(d, x); if (fs.statSync(p(y)).isDirectory()) walk(y); else if (/\.(js|json)$/.test(x)) files.push(y); } };
walk("src");
const src = Object.fromEntries(files.map((x) => [x, fs.readFileSync(p(x), "utf8")]));
const find = (rx) => files.filter((x) => rx.test(src[x]));
check("鍵らしき文字列(appl_…・sk-…・AIza…・秘密鍵)が無い", find(/appl_[A-Za-z0-9]{6,}|\bsk-[A-Za-z0-9]{8,}|AIza[0-9A-Za-z_-]{10,}|-----BEGIN/).length === 0);
check("外へ送る処理(fetch・XMLHttpRequest・WebSocket・axios)が無い", find(/\bfetch\s*\(|XMLHttpRequest|WebSocket|axios/).length === 0, ` (${find(/\bfetch\s*\(|XMLHttpRequest|WebSocket|axios/).join(", ")})`);
check("AI(Anthropic・OpenAI・Gemini など)を使っていない", find(/anthropic|openai|gemini|api\.claude/i).length === 0);
check("保存する処理(AsyncStorage・SecureStore・ファイル書き込み)が無い", find(/AsyncStorage|SecureStore|writeAsStringAsync|FileSystem\./).length === 0);
const code = files.filter((x) => x.endsWith(".js"));
const urls = code.flatMap((x) => [...src[x].matchAll(/https?:\/\/[^\s"'`)$]+/g)].map((mm) => `${x}:${mm[0]}`));
const OKURL = [/^src\/config\.js:https:\/\/motonory-a\.github\.io\/japan-power-spots\/onsen\/legal\/$/, /^src\/links\.js:https:\/\/maps\.apple\.com\/\?q=$/, /^src\/links\.js:https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=$/,
  /^src\/config\.js:https:\/\/github\.com\/motonory-a\/japan-power-spots\/tree\/main\/onsen\/data\/a$/, /^src\/config\.js:https:\/\/www\.openstreetmap\.org\/copyright$/, /^src\/config\.js:https:\/\/opendatacommons\.org\/licenses\/odbl\/1-0\/$/];
check("コードに書いた住所はポリシー・規約・地図・OSM と ODbL・土台の置き場所だけ", urls.every((u) => OKURL.some((r) => r.test(u))), ` (${urls.join(", ")})`);
const deps = Object.keys(pkg.dependencies || {});
const BAD = /firebase|admob|google-mobile-ads|tracking-transparency|amplitude|segment|mixpanel|sentry|appsflyer|adjust|facebook|branch|analytics|async-storage|secure-store|camera|image-picker|location|contacts|maps|webview|mapbox|google-maps/i;
const ALLOWED = ["react-native-maps"]; // iPhone 標準の地図を出すだけ(鍵なし・位置は使わない)
check("広告・分析・追跡・保存・位置の部品を入れていない(地図の部品は react-native-maps だけ)", deps.filter((d) => BAD.test(d) && !ALLOWED.includes(d)).length === 0, ` (${deps.filter((d) => BAD.test(d) && !ALLOWED.includes(d)).join(", ")})`);
const imgs = [];
const walk2 = (d) => { for (const x of fs.readdirSync(d)) { if (x === "node_modules" || x.startsWith(".")) continue; const y = path.join(d, x); if (fs.statSync(y).isDirectory()) walk2(y); else if (/\.(png|jpe?g|gif|webp|heic|svg)$/i.test(x)) imgs.push(y); } };
walk2(p(""));
const extraImgs = imgs.filter((x) => !/assets\/(icon|splash-icon)\.png$/.test(x));
check("画像はアイコンと起動画面の絵(dot が作る)だけ。施設の写真などは置かない", extraImgs.length === 0, ` (${extraImgs.join(", ")})`);
done();
