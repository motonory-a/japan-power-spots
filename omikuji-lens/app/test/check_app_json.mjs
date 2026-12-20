// app.json に、アプリ名・bundleId・アイコン・カメラの説明がきちんと入っているかを確かめる。 node test/check_app_json.mjs
// 再発防止:Japan Power Spot Journey でアイコン未設定(白い四角)のまま出してしまった失敗(2026-12)を二度と起こさない。
import fs from "fs";
import zlib from "zlib";
import { p, checker } from "./_root.mjs";
const { check, done } = checker();
const app = JSON.parse(fs.readFileSync(p("app.json"), "utf8")).expo;

check("アプリ名が「Omikuji Lens」", app.name === "Omikuji Lens");
check("ホーム画面の表示名も「Omikuji Lens」", app.ios?.infoPlist?.CFBundleDisplayName === "Omikuji Lens");
check("bundleIdentifier が jp.co.ryuride.omikujilens", app.ios?.bundleIdentifier === "jp.co.ryuride.omikujilens");
check("暗号化の申告(ITSAppUsesNonExemptEncryption=false)がある", app.ios?.infoPlist?.ITSAppUsesNonExemptEncryption === false);
check("カメラを使う理由が書いてある", /omikuji/i.test(app.ios?.infoPlist?.NSCameraUsageDescription || ""));
check("写真を選ぶ理由が書いてある", /omikuji/i.test(app.ios?.infoPlist?.NSPhotoLibraryUsageDescription || ""));
const loc = (app.plugins || []).find((x) => Array.isArray(x) && x[0] === "expo-localization")?.[1]?.supportedLocales || [];
check("7言語(英・韓・繁中・簡中・仏・西・日)を申告している", ["en", "ko", "zh-Hant", "zh-Hans", "fr", "es", "ja"].every((l) => loc.includes(l)) && loc.length === 7);
check("マイクは使わない(許可を聞かない)", JSON.stringify(app.plugins).includes('"microphonePermission":false'));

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
for (const [label, path] of [["アイコン(expo.icon)", app.icon], ["アイコン(ios.icon)", app.ios?.icon]]) {
  check(`${label} が設定されている`, typeof path === "string" && path.length > 0);
  const exists = !!path && fs.existsSync(p(path));
  check(`${label} のファイルがある(${path})`, exists);
  if (!exists) continue;
  const im = png(p(path));
  check(`${label} は PNG`, !!im);
  if (!im) continue;
  check(`${label} は 1024×1024`, im.w === 1024 && im.h === 1024, `(今は ${im.w}×${im.h})`);
  check(`${label} に透明がない(Apple の決まり)`, im.type === 2 && im.depth === 8);
  if (!(im.type === 2 && im.depth === 8) || im.w !== 1024 || im.h !== 1024) continue;
  let white = 0, n = 0; const colors = new Set();
  for (let i = 0; i < im.px.length; i += im.bpp * 97) {
    const r = im.px[i], g = im.px[i + 1], b = im.px[i + 2]; n++;
    if (r > 240 && g > 240 && b > 240) white++;
    colors.add((r >> 4) * 256 + (g >> 4) * 16 + (b >> 4));
  }
  check(`${label} が白い四角ではない(白っぽい所 ${Math.round((white / n) * 100)}%)`, white / n < 0.5);
  check(`${label} が一色だけの絵ではない(色の数 ${colors.size})`, colors.size > 5);
  const c = [0, 1023 * im.bpp, 1023 * 1024 * im.bpp, (1024 * 1024 - 1) * im.bpp].map((i) => im.px[i] + im.px[i + 1] + im.px[i + 2]);
  check(`${label} の四隅が白くない(角が丸く切られても白が出ない)`, c.every((v) => v < 600));
}
check("起動画面の絵(splash)がある", !!app.splash?.image && fs.existsSync(p(app.splash.image)));
done();
