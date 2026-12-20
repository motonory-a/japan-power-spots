// 本番ビルドの前の点検。EAS のビルドが始まる前に自動で動く(package.json の eas-build-pre-install)。
// 本番(EAS_BUILD_PROFILE=production)のときだけ、鍵や番号が未設定なら止める(アプリ名は Zen Name に決定済みなので、名前の止めは 2026-12-20 に外した)。試し(preview)のときは注意を出すだけ。
// 手で試す: EAS_BUILD_PROFILE=production node scripts/check_release.mjs
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const APP = process.env.KN_APP_ROOT ? path.resolve(process.env.KN_APP_ROOT) : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => fs.readFileSync(path.join(APP, f), "utf8");
const pur = read("src/purchases.js"), app = JSON.parse(read("app.json")).expo;
const prod = process.env.EAS_BUILD_PROFILE === "production";

const problems = [];
const rc = (pur.match(/RC_KEYS = \{ ios: "([^"]*)"/) || [])[1] ?? "";
if (!/^appl_[A-Za-z0-9]+$/.test(rc)) problems.push("RevenueCat の公開キー(appl_…)が src/purchases.js の RC_KEYS.ios に入っていない");
if (!app?.extra?.eas?.projectId) problems.push("app.json に EAS のプロジェクト番号(extra.eas.projectId)がない → npx eas init");

if (!problems.length) { console.log("OK  本番ビルドの準備ができています"); process.exit(0); }
for (const x of problems) console.log((prod ? "NG  " : "注意 ") + x);
if (prod) { console.log("\n本番ビルドを止めました(仮の値のまま App Store に出さないため)"); process.exit(1); }
console.log("\n(試しのビルドなので続けます)");
