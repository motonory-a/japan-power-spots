// 本番ビルドの前の点検。EAS のビルドが始まる前に自動で動く(package.json の eas-build-pre-install)。
// 本番(EAS_BUILD_PROFILE=production)のときだけ、仮の値のままなら止める。試し(preview)のときは注意を出すだけ。
// 手で試す: EAS_BUILD_PROFILE=production node scripts/check_release.mjs
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const APP = process.env.OR_APP_ROOT ? path.resolve(process.env.OR_APP_ROOT) : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => fs.readFileSync(path.join(APP, f), "utf8");
const pur = read("src/purchases.js"), cfg = read("src/config.js"), app = JSON.parse(read("app.json")).expo;
const prod = process.env.EAS_BUILD_PROFILE === "production";

const problems = [];
const rc = (pur.match(/RC_KEYS = \{ ios: "([^"]*)"/) || [])[1] ?? "";
if (!/^appl_[A-Za-z0-9]+$/.test(rc)) problems.push("RevenueCat の公開キー(appl_…)が src/purchases.js の RC_KEYS.ios に入っていない");
if (!app?.extra?.eas?.projectId) problems.push("app.json に EAS のプロジェクト番号(extra.eas.projectId)がない → npx eas init");
if (!/^export const NAME_DECIDED = true;$/m.test(cfg)) problems.push("アプリ名がまだ仮のまま(代表が名前を決めたら app.json・locales・src/config.js の名前を直し、src/config.js の NAME_DECIDED を true にする)");
// アイコン(dot が作る)が入るまでは出さない(白い四角のアイコンで出した失敗を二度としないため)
if (!app?.icon || !fs.existsSync(path.join(APP, app.icon)) || !app?.ios?.icon) problems.push("アイコンがまだ無い(dot が作った 1024×1024 の PNG を assets/icon.png に置き、app.json の expo.icon と ios.icon に書く)");
if (!app?.splash?.image || !fs.existsSync(path.join(APP, app.splash.image))) problems.push("起動画面の絵(splash.image)がまだ無い(dot が作る)");

if (!problems.length) { console.log("OK  本番ビルドの準備ができています"); process.exit(0); }
for (const x of problems) console.log((prod ? "NG  " : "注意 ") + x);
if (prod) { console.log("\n本番ビルドを止めました(仮の値のまま App Store に出さないため)"); process.exit(1); }
console.log("\n(試しのビルドなので続けます)");
