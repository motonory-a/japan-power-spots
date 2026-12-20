// iPhone の許可の説明文(カメラ・写真など)が、7言語すべてに抜けなく入っているかを確かめる。 node test/check_locales.mjs
// 決定 2026-12-20(代表「1〜7 おすすめでOK」の7):Expo の locales(言語ごとの JSON)で InfoPlist の文字列を入れる。
// 調べ方:Expo 自身が最終的に作る設定(introspect)から「説明文が要る許可」を全部拾い、
//         Expo 自身の読み込み処理(getResolvedLocalesAsync)で各言語のファイルを読んで、1つずつ照らし合わせる。
import fs from "fs";
import path from "path";
import { createRequire } from "module";
import { spawnSync } from "child_process";
import { APP, p, checker } from "./_root.mjs";
const { check, done } = checker();
const WANT = ["en", "ko", "zh-Hant", "zh-Hans", "fr", "es", "ja"];
const app = JSON.parse(fs.readFileSync(p("app.json"), "utf8")).expo;

// 1. app.json の申告
const locales = app.locales || {};
check("locales に7言語(英・韓・繁中・簡中・仏・西・日)がちょうどある", JSON.stringify(Object.keys(locales)) === JSON.stringify(WANT), `(今は ${Object.keys(locales).join(",")})`);
check("言語の混在を許す設定(CFBundleAllowMixedLocalizations=true)がある", app.ios?.infoPlist?.CFBundleAllowMixedLocalizations === true);
const sup = (app.plugins || []).find((x) => Array.isArray(x) && x[0] === "expo-localization")?.[1]?.supportedLocales || [];
check("expo-localization の対応言語と locales の言語が同じ", JSON.stringify([...sup].sort()) === JSON.stringify(Object.keys(locales).sort()));
for (const l of WANT) check(`言語ファイル(${l})がある`, typeof locales[l] === "string" && fs.existsSync(p(locales[l])));

// 2. Expo が最終的に作る設定から、説明文が要る許可(…UsageDescription)を全部拾う
const cli = path.join(APP, "node_modules/expo/bin/cli");
check("Expo が入っている(npm ci 済み)", fs.existsSync(cli));
let finalPlist = {};
if (fs.existsSync(cli)) {
  const r = spawnSync(process.execPath, [cli, "config", "--type", "introspect", "--json"], { cwd: APP, encoding: "utf8", env: { ...process.env, EXPO_NO_TELEMETRY: "1", CI: "1" } });
  try { finalPlist = JSON.parse(r.stdout).ios?.infoPlist || {}; } catch { finalPlist = {}; }
  check("Expo の最終設定を読めた", Object.keys(finalPlist).length > 0, `\n${r.stderr}`);
}
const need = Object.keys(finalPlist).filter((k) => /UsageDescription$/.test(k)).sort();
check(`説明文が要る許可を拾えた(${need.join("・") || "なし"})`, need.includes("NSCameraUsageDescription") && need.includes("NSPhotoLibraryUsageDescription"));
check("使っていない Face ID の許可は出さない(初期の英語文のまま残さない)", !need.includes("NSFaceIDUsageDescription"));
check("マイクの許可は出さない", !need.includes("NSMicrophoneUsageDescription"));

// 3. Expo 自身の読み込み処理で各言語を読み、抜けを調べる
const req = createRequire(path.join(APP, "package.json"));
const { getResolvedLocalesAsync } = req(req.resolve("@expo/config-plugins/build/utils/locales"));
const { localesMap } = await getResolvedLocalesAsync(APP, locales, "ios");
const SCRIPT = { ko: /[\uAC00-\uD7A3]/, "zh-Hant": /[籤讀於]/, "zh-Hans": /[签读于]/, ja: /[\u3040-\u30FF]/, fr: /omikuji/i, es: /omikuji/i, en: /omikuji/i };
const ZH_WRONG = { "zh-Hant": /[签读于这为]/, "zh-Hans": /[籤讀於這為]/ };
for (const l of WANT) {
  const m = localesMap[l] || {};
  const missing = need.filter((k) => typeof m[k] !== "string" || m[k].trim().length < 8);
  check(`${l}:許可の説明文に抜けがない(${need.length}個)`, missing.length === 0, `\n    抜け: ${missing.join(", ")}`);
  check(`${l}:アプリ名は「Omikuji Lens」`, m.CFBundleDisplayName === "Omikuji Lens");
  const bad = need.filter((k) => m[k] && !SCRIPT[l].test(m[k]));
  check(`${l}:説明文がその言語で書いてある`, bad.length === 0, `\n    怪しい: ${bad.map((k) => `${k}=${m[k]}`).join(" / ")}`);
  if (ZH_WRONG[l]) { const mix = need.filter((k) => ZH_WRONG[l].test(m[k] || "")); check(`${l}:繁体字と簡体字が混ざっていない`, mix.length === 0, `\n    ${mix.join(", ")}`); }
  if (l === "en") {
    const diff = need.filter((k) => m[k] !== finalPlist[k]);
    check("en:英語の説明文が app.json の既定の文と同じ", diff.length === 0, `\n    違う: ${diff.join(", ")}`);
  } else {
    const same = need.filter((k) => m[k] && m[k] === localesMap.en?.[k]);
    check(`${l}:英語のまま残った説明文がない`, same.length === 0, `\n    英語のまま: ${same.join(", ")}`);
  }
  const extra = Object.keys(m).filter((k) => /UsageDescription$/.test(k) && !need.includes(k));
  check(`${l}:使わない許可の説明文が混ざっていない`, extra.length === 0, `\n    余分: ${extra.join(", ")}`);
}
done();
