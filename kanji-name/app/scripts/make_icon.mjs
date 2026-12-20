// 仮のアイコン(1024×1024・透明なし)と起動画面の絵を作る。 node scripts/make_icon.mjs
// 会社の決まりで、本番の絵(アイコン・ストア画像)は dot(ChatGPT)が作る。ここで作るのは、色のついた単純な図形だけの「仮」。
// 図形:朱色の地に、生成り色の縦長の四角(紙)と、その下の小さな朱色の四角(はんこ)。白い四角にはしない(Apple の審査で困るため)。
import fs from "fs";
import zlib from "zlib";

const RED = [183, 40, 46], PAPER = [245, 238, 223], DARK = [59, 42, 30];
function crcTable() { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; }
const CRC = crcTable();
const crc32 = (b) => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type, "ascii"), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(td)); return Buffer.concat([len, td, c]); };
function png(w, h, pixel) {
  const raw = Buffer.alloc(h * (w * 3 + 1));
  const SS = [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]];
  for (let y = 0; y < h; y++) {
    raw[y * (w * 3 + 1)] = 0;
    for (let x = 0; x < w; x++) {
      let r = 0, g = 0, b = 0;
      for (const [dx, dy] of SS) { const c = pixel(x + dx, y + dy); r += c[0]; g += c[1]; b += c[2]; }
      const o = y * (w * 3 + 1) + 1 + x * 3; raw[o] = r / 4; raw[o + 1] = g / 4; raw[o + 2] = b / 4;
    }
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2; // 8bit RGB(透明なし)
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}
const inRR = (x, y, x0, y0, x1, y1, r) => {
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  const cx = Math.min(Math.max(x, x0 + r), x1 - r), cy = Math.min(Math.max(y, y0 + r), y1 - r);
  return (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
};
function scene(scale, ox = 0, oy = 0) {
  return (px, py) => {
    const x = (px - ox) / scale, y = (py - oy) / scale;
    if (inRR(x, y, 300, 150, 724, 186, 18) || inRR(x, y, 300, 838, 724, 874, 18)) return DARK; // 軸
    if (inRR(x, y, 352, 186, 672, 838, 10)) {
      if (inRR(x, y, 556, 700, 636, 780, 10)) return RED; // はんこ
      return PAPER; // 紙
    }
    return RED;
  };
}
const out = new URL("../assets/", import.meta.url);
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(new URL("icon.png", out), png(1024, 1024, scene(1)));
fs.writeFileSync(new URL("splash-icon.png", out), png(1024, 1024, scene(0.6, 205, 205)));
console.log("仮のアイコンと起動画面の絵を書き出しました(assets/icon.png, assets/splash-icon.png)");
