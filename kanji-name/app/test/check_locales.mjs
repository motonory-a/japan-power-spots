// iPhone の許可の説明文(写真に保存)とホーム画面の名前が、7言語すべてに抜けなく入っているかを確かめる。 node test/check_locales.mjs
// 調べ方:Expo 自身が最終的に作る設定(introspect)から「説明文が要る許可」を全部拾い、
//         Expo 自身の読み込み処理(getResolvedLocalesAsync)で各言語のファイルを読んで照らし合わせる(Omikuji Lens と同じやり方)。
import fs from "fs";
import path from "path";
import { createRequire } from "module";
import { spawnSync } from "child_process";
import { APP, p, checker } from "./_root.mjs";
const { check, done } = checker();
const WANT = ["en", "ja", "es", "fr", "zh-Hant", "ko", "de"];
const app = JSON.parse(fs.readFileSync(p("app.json"), "utf8")).expo;
const locales = app.locales || {};
check("locales に7言語がちょうどある", JSON.stringify(Object.keys(locales)) === JSON.stringify(WANT), `(今は ${Object.keys(locales).join(",")})`);
check("言語の混在を許す設定(CFBundleAllowMixedLocalizations=true)がある", app.ios?.infoPlist?.CFBundleAllowMixedLocalizations === true);
const sup = (app.plugins || []).find((x) => Array.isArray(x) && x[0] === "expo-localization")?.[1]?.supportedLocales || [];
check("expo-localization の対応言語と locales の言語が同じ", JSON.stringify([...sup].sort()) === JSON.stringify(Object.keys(locales).sort()));
for (const l of WANT) check(`言語ファイル(${l})がある`, typeof locales[l] === "string" && fs.existsSync(p(locales[l])));

const cli = path.join(APP, "node_modules/expo/bin/cli");
check("Expo が入っている(npm ci 済み)", fs.existsSync(cli));
let finalPlist = {};
if (fs.existsSync(cli)) {
  const r = spawnSync(process.execPath, [cli, "config", "--type", "introspect", "--json"], { cwd: APP, encoding: "utf8", env: { ...process.env, EXPO_NO_TELEMETRY: "1", CI: "1" } });
  try { finalPlist = JSON.parse(r.stdout).ios?.infoPlist || {}; } catch { finalPlist = {}; }
  check("Expo の最終設定を読めた", Object.keys(finalPlist).length > 0, `\n${r.stderr}`);
}
const need = Object.keys(finalPlist).filter((k) => /UsageDescription$/.test(k)).sort();
check(`説明文が要る許可は「写真に保存」だけ(${need.join("・") || "なし"})`, JSON.stringify(need) === JSON.stringify(["NSPhotoLibraryAddUsageDescription"]));

const req = createRequire(path.join(APP, "package.json"));
const { getResolvedLocalesAsync } = req(req.resolve("@expo/config-plugins/build/utils/locales"));
const { localesMap } = await getResolvedLocalesAsync(APP, locales, "ios");
const SCRIPT = { ja: /[\u3040-\u30FF]/, "zh-Hant": /[\u4E00-\u9FFF]/, ko: /[\uAC00-\uD7A3]/, en: /photo/i, es: /fotos/i, fr: /photos/i, de: /Fotos/ };
for (const l of WANT) {
  const m = localesMap[l] || {};
  const missing = need.filter((k) => typeof m[k] !== "string" || m[k].trim().length < 8);
  check(`${l}:許可の説明文に抜けがない`, missing.length === 0, `\n    抜け: ${missing.join(", ")}`);
  check(`${l}:ホーム画面の名前が app.json と同じ`, m.CFBundleDisplayName === app.ios.infoPlist.CFBundleDisplayName);
  const bad = need.filter((k) => m[k] && !SCRIPT[l].test(m[k]));
  check(`${l}:説明文がその言語で書いてある`, bad.length === 0);
  if (l === "en") check("en:英語の説明文が app.json の既定の文と同じ", need.every((k) => m[k] === finalPlist[k]));
  else check(`${l}:英語のまま残った説明文がない`, need.every((k) => m[k] !== localesMap.en?.[k]));
  const extra = Object.keys(m).filter((k) => /UsageDescription$/.test(k) && !need.includes(k));
  check(`${l}:使わない許可の説明文が混ざっていない`, extra.length === 0, `\n    余分: ${extra.join(", ")}`);
}
check("繁体字に簡体字が混ざっていない", !/[们这为说时储选择]/.test(JSON.stringify(localesMap["zh-Hant"] || {})));
done();
