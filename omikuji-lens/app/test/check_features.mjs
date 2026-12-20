// アプリの大事な決まりが外れていないかを確かめる。 node test/check_features.mjs
// ・写真は同意のあとでしか送らない ・鍵はアプリに入れない ・読めないときは「自分で選ぶ」(電波なし)
// ・撮る前に作法の一言 ・プライバシーポリシーと利用規約へのリンク ・無料3枚/1日30枚がサーバーと同じ ・購入は形だけ(鍵は空)
import fs from "fs";
import { build } from "esbuild";
import { p, base, checker } from "./_root.mjs";
const { check, done } = checker();
const app = fs.readFileSync(p("App.js"), "utf8");
const api = fs.readFileSync(p("src/api.js"), "utf8");
const cfg = fs.readFileSync(p("src/config.js"), "utf8");
const pur = fs.readFileSync(p("src/purchases.js"), "utf8");
const toml = fs.readFileSync(base("server/wrangler.toml"), "utf8");
const allApp = [app, api, cfg, pur, ...["device.js", "omamori.js", "omamoriDevice.js", "OmamoriScreens.js", "ui.js"].map((f) => fs.readFileSync(p("src", f), "utf8"))].join("\n");

// 1. 同意(写真を外のAIに送る前)
const body = (name) => { const i = app.indexOf(`function ${name}(`); const j = app.indexOf("\nfunction ", i + 10); return app.slice(i, j < 0 ? undefined : j); };
const allScreens = app + fs.readFileSync(p("src/OmamoriScreens.js"), "utf8");
check("写真を送る処理(readPhoto)を呼ぶのは1か所だけ(おみくじ・お守り共通)", (allScreens.match(/readPhoto\(/g) || []).length === 1);
check("その1か所は同意の状態(consent)と読むものの種類(kind)を渡している", /readPhoto\(\{ consent, deviceId, lang, kind: what,/.test(app));
check("撮る/選ぶは、同意が無ければ同意の画面へ行く", /if \(!consent\) \{ setScreen\("consent"\); return; \}/.test(app));
check("初めて開いたとき(まだ答えていない)は同意の画面から始まる", /setScreen\(!agreed && !asked \? "consent" : "home"\)/.test(app));
check("同意の画面に「占わない」と「送る先・保存しない」が出る", /t\(lang, "notFortune"\)/.test(body("Consent")) && /t\(lang, "consentBody"\)/.test(body("Consent")));
check("同意の画面からプライバシーポリシーと利用規約を開ける", /<Links lang=\{lang\} \/>/.test(body("Consent")));
check("設定から同意を取り消せる", /consentWithdraw/.test(body("Settings")) && /saveConsent\(false\)/.test(app));
// api.js を実際に動かして、同意が無いと送らないことを確かめる(サーバーの住所が入っていても)
const stub = { name: "stub", setup(b) {
  b.onResolve({ filter: /^expo-image-manipulator$/ }, () => ({ path: "m", namespace: "stub" }));
  b.onResolve({ filter: /config\.js$/ }, () => ({ path: "c", namespace: "stub" }));
  b.onLoad({ filter: /^m$/, namespace: "stub" }, () => ({ contents: "export const SaveFormat={JPEG:'jpeg'}; export async function manipulateAsync(){return {base64:'QUJD'}}" }));
  b.onLoad({ filter: /^c$/, namespace: "stub" }, () => ({ contents: "export const API_URL='https://api.example.test'; export const MAX_EDGE=1568;" }));
} };
const out = await build({ entryPoints: [p("src/api.js")], bundle: true, write: false, format: "esm", platform: "neutral", plugins: [stub], logLevel: "silent" });
const mod = await import("data:text/javascript;base64," + Buffer.from(out.outputFiles[0].text).toString("base64"));
const sent = []; globalThis.fetch = async (u, o) => { sent.push({ u, o }); return new Response(JSON.stringify({ ok: true, result: {} }), { status: 200 }); };
let r = await mod.readPhoto({ consent: false, deviceId: "x".repeat(20), lang: "en", base64: "QUJD" });
check("同意が無いと、写真はどこにも送られない(動かして確認)", sent.length === 0 && r.fallback === "manual");
r = await mod.readPhoto({ consent: false, deviceId: "x".repeat(20), lang: "en", kind: "omamori", base64: "QUJD" });
check("お守りも、同意が無いと写真はどこにも送られない", sent.length === 0 && r.fallback === "manual");
r = await mod.readPhoto({ consent: true, deviceId: "x".repeat(20), lang: "en", base64: "QUJD" });
check("同意があれば、当社のサーバー(/read)にだけ送る", sent.length === 1 && String(sent[0].u) === "https://api.example.test/read" && r.ok === true);
check("種類を書かなければ「おみくじ」として送る", JSON.parse(sent[0].o.body).kind === "omikuji");
r = await mod.readPhoto({ consent: true, deviceId: "x".repeat(20), lang: "ko", kind: "omamori", base64: "QUJD" });
check("お守りは kind:\"omamori\" をつけて同じ /read に送る", sent.length === 2 && String(sent[1].u) === "https://api.example.test/read" && JSON.parse(sent[1].o.body).kind === "omamori");
r = await mod.readPhoto({ consent: true, deviceId: "x".repeat(20), lang: "en", kind: "tarot", base64: "QUJD" });
check("知らない種類は送らない", sent.length === 2 && r.ok === false);
globalThis.fetch = async () => { throw new Error("offline"); };
r = await mod.readPhoto({ consent: true, deviceId: "x".repeat(20), lang: "en", base64: "QUJD" });
check("つながらないときは「自分で選ぶ」へ案内する", r.ok === false && r.reason === "offline" && r.fallback === "manual");
check("送る前に写真を縮めて作り直す(長い辺1568・位置などの付属情報を落とす)", /MAX_EDGE = 1568/.test(cfg) && /manipulateAsync\(/.test(api) && /exif: false/.test(app));

// 2. 鍵をアプリに入れない
check("アプリに AI の鍵や送り先が書かれていない(サーバーを通す)", !/sk-ant-|x-api-key|api\.anthropic\.com|ANTHROPIC/.test(allApp));
check("RevenueCat の鍵はまだ空(形だけ)", /RC_KEYS = \{ ios: "", android: "" \}/.test(pur));
check("RevenueCat の秘密キー(sk_)がアプリに無い", !/sk_[A-Za-z0-9]{6,}/.test(allApp));
check("購入の復元ボタンがある(Apple の決まり)", /t\(lang, "restore"\)/.test(app) && /restorePurchases\(/.test(pur));
check("商品は買い切り omikuji_trip_pass / 権利 trip_pass", /PRODUCT_ID = "omikuji_trip_pass"/.test(cfg) && /ENTITLEMENT = "trip_pass"/.test(cfg) && /ENTITLEMENT = "trip_pass"/.test(fs.readFileSync(base("server/src/index.js"), "utf8")));

// 3. 回数がサーバーと同じ
check("無料3枚がアプリとサーバーで同じ", /FREE_TOTAL = 3/.test(cfg) && /FREE_TOTAL = "3"/.test(toml));
check("1日30枚がアプリとサーバーで同じ", /PAID_PER_DAY = 30/.test(cfg) && /PAID_PER_DAY = "30"/.test(toml));

// 4. 読めないときの代替(電波なしで動く)
const manual = body("Manual");
check("「自分で選ぶ」画面は通信をしない(辞書だけで動く)", manual.length > 100 && !/fetch|readOmikuji|fetchStatus/.test(manual));
check("「自分で選ぶ」は吉凶・項目・よく出る言葉を選べる", /FORTUNES\.map/.test(manual) && /SECTIONS\.map/.test(manual) && /PHRASES\.map/.test(manual));
check("サーバーが「自分で選ぶ」へ案内したら、その画面に移る", /setScreen\("manual"\)/.test(body("App") || app));
check("ホームから「自分で選ぶ」へいつでも行ける", /t\(lang, "manual"\)/.test(app));

// 5. 撮影の作法の一言(カメラを開く前)
check("初めて撮るときは作法の画面を出してから開く", /if \(!mannersSeen\) \{ setScreen\("manners"\); return; \}/.test(app) && /\["manners1", "manners2", "manners3"\]/.test(app));

// 6. 結果の画面
const res = body("Result");
check("結果に吉凶・並び(はしご)・項目ごと・歌・読めなかった所・結ぶ/持ち帰るが出る", /<Ladder/.test(res) && /sections/.test(res) && /poem/.test(res) && /unreadable/.test(res) && /<After/.test(res));
check("並びには「神社によって違う」の注意が添えてある", /t\(lang, "ladderNote"\)/.test(body("Ladder")));
check("結果にも「占わない」の一言が出る", /t\(lang, "notFortune"\)/.test(res));

// 7. プライバシーポリシーと利用規約
check("リンク先がこのフォルダの legal/ と一致", /omikuji-lens\/legal\//.test(cfg) && fs.existsSync(base("legal/privacy.html")) && fs.existsSync(base("legal/terms.html")));
const pv = fs.readFileSync(base("legal/privacy.html"), "utf8");
check("プライバシーポリシーに「写真を保存しない」「Anthropic」「回数だけ」「問い合わせ先」がある", /do not store your photo/i.test(pv) && /Anthropic/.test(pv) && /写真を保存しません/.test(pv) && /number of readings/i.test(pv) && /mailto:/.test(pv));
check("ホームと設定からもポリシーと規約を開ける", (app.match(/<Links lang=\{lang\} \/>/g) || []).length >= 3);
done();
