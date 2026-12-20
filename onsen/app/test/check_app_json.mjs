// app.json に、アプリ名・bundleId・許可の説明などがきちんと入っているかを確かめる。 node test/check_app_json.mjs
// アイコンと起動画面の絵は dot が作る決まり(Claude は画像を作らない)。入るまでは本番ビルドを止める(scripts/check_release.mjs)。
// 入ったら 1024×1024・透明なし・白い四角でないことを確かめる(アイコン未設定の白い四角で出した失敗を二度としない)。
import fs from "fs";
import zlib from "zlib";
import { p, checker } from "./_root.mjs";
const { check, done } = checker();
const app = JSON.parse(fs.readFileSync(p("app.json"), "utf8")).expo;
const eas = JSON.parse(fs.readFileSync(p("eas.json"), "utf8"));

check("bundleIdentifier が jp.co.ryuride.onsen", app.ios?.bundleIdentifier === "jp.co.ryuride.onsen");
// 名前は決定済み:仮の名前の書き方が onsen/ に残っていないか(このファイル自身は除く)
{
  const pathm = await import("path"); const here = new URL(import.meta.url).pathname;
  const root = pathm.default.resolve(p(""), ".."); const bad = [];
  const OLD = [new RegExp("仮の" + "英語名"), new RegExp("working " + "title", "i"), new RegExp("NAME" + "_DECIDED"), new RegExp("仮: " + "Onsen"), new RegExp("仮の" + "名前です")];
  const walk = (d) => { for (const f of fs.readdirSync(d)) { if (f === "node_modules" || f.startsWith(".")) continue; const x = pathm.default.join(d, f); if (fs.statSync(x).isDirectory()) walk(x); else if (/\.(js|mjs|json|html|md)$/.test(f) && x !== here) { const s = fs.readFileSync(x, "utf8"); for (const r of OLD) if (r.test(s)) bad.push(`${pathm.default.relative(root, x)}(${r.source})`); } } };
  walk(root);
  check("名前が仮のときの書き方(仮の英語名・working title・NAME_DECIDED など)が残っていない", bad.length === 0, bad.map((x) => `\n    ${x}`).join(""));
}
check("アプリ名は Onsen Ready(代表の決定 2026-12-20)", app.name === "Onsen Ready" && app.ios?.infoPlist?.CFBundleDisplayName === "Onsen Ready");
check("ホーム画面の表示名が12字以内(長いと切れる)", (app.ios?.infoPlist?.CFBundleDisplayName || "").length > 0 && app.ios.infoPlist.CFBundleDisplayName.length <= 12);
check("暗号化の申告(ITSAppUsesNonExemptEncryption=false)がある", app.ios?.infoPlist?.ITSAppUsesNonExemptEncryption === false);
const perms = Object.keys(app.ios?.infoPlist || {}).filter((k) => /UsageDescription$/.test(k));
check("許可(位置・カメラ・マイク・写真など)を何も聞かない", perms.length === 0, ` (${perms.join(", ")})`);
check("iPhone だけ(iPad は出さない)", JSON.stringify(app.platforms) === JSON.stringify(["ios"]) && app.ios?.supportsTablet === false);
const loc = (app.plugins || []).find((x) => Array.isArray(x) && x[0] === "expo-localization")?.[1]?.supportedLocales || [];
check("7言語(英・韓・繁中・簡中・仏・西・日)を申告している", ["en", "ko", "zh-Hant", "zh-Hans", "fr", "es", "ja"].every((l) => loc.includes(l)) && loc.length === 7);
check("本番ビルドは番号を自動で上げる(autoIncrement)", eas.build?.production?.autoIncrement === true);
check("Expo のアカウント名は ryuride", app.owner === "ryuride");
const rel = fs.readFileSync(p("scripts/check_release.mjs"), "utf8");
check("アイコン・起動画面の絵が無いあいだは本番ビルドを止める仕組みがある", /アイコンがまだ無い/.test(rel) && /splash\.image/.test(rel));

function png(file) {
  const b = fs.readFileSync(file);
  if (b.readUInt32BE(0) !== 0x89504e47) return null;
  let q = 8, w, h, depth, type; const idat = [];
  while (q < b.length) {
    const len = b.readUInt32BE(q), t = b.toString("ascii", q + 4, q + 8), d = b.subarray(q + 8, q + 8 + len);
    if (t === "IHDR") { w = d.readUInt32BE(0); h = d.readUInt32BE(4); depth = d[8]; type = d[9]; }
    if (t === "IDAT") idat.push(d);
    q += 12 + len;
  }
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const bpp = type === 6 ? 4 : type === 2 ? 3 : 0;
  const stride = w * bpp, px = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], row = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? px[y * stride + x - bpp] : 0, up = y ? px[(y - 1) * stride + x] : 0, c = x >= bpp && y ? px[(y - 1) * stride + x - bpp] : 0;
      let v = row[x];
      if (f === 1) v += a; else if (f === 2) v += up; else if (f === 3) v += (a + up) >> 1;
      else if (f === 4) { const pp = a + up - c, pa = Math.abs(pp - a), pb = Math.abs(pp - up), pc = Math.abs(pp - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? up : c; }
      px[y * stride + x] = v & 255;
    }
  }
  return { w, h, depth, type, px, bpp };
}
if (!app.icon) console.log("注意 アイコンはまだ無い(dot に注文中)。本番ビルドは止まる");
for (const [label, path] of [["アイコン(expo.icon)", app.icon], ["アイコン(ios.icon)", app.ios?.icon]]) {
  if (!path) continue;
  const exists = fs.existsSync(p(path));
  check(`${label} のファイルがある(${path})`, exists);
  if (!exists) continue;
  const im = png(p(path));
  check(`${label} は PNG`, !!im);
  if (!im) continue;
  check(`${label} は 1024×1024`, im.w === 1024 && im.h === 1024, `(今は ${im.w}×${im.h})`);
  check(`${label} に透明がない(Apple の決まり)`, im.type === 2 && im.depth === 8);
  if (!(im.type === 2 && im.depth === 8) || im.w !== 1024 || im.h !== 1024) continue;
  let white = 0, n = 0;
  for (let i = 0; i < im.px.length; i += im.bpp * 97) { const r = im.px[i], g = im.px[i + 1], b = im.px[i + 2]; n++; if (r > 240 && g > 240 && b > 240) white++; }
  check(`${label} が白い四角ではない(白っぽい所 ${Math.round((white / n) * 100)}%)`, white / n < 0.5);
}
done();
