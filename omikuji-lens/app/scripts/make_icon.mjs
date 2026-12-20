// 仮のアイコン(1024×1024・透明なし)と起動画面の絵を作る。 node scripts/make_icon.mjs
// 本番のアイコンは dot(ChatGPT)に注文する(設計書 7)。それまでの仮の絵。白い四角にはしない。
// 絵柄(設計書の案A):朱色の地に、細長いおみくじの紙。その上に丸いレンズが重なり、レンズの中だけ字がくっきり見える。
import fs from "fs";
import zlib from "zlib";

const RED = [183, 40, 46], RED_DARK = [140, 24, 32], PAPER = [247, 241, 227], INK = [40, 34, 30], INK_SOFT = [170, 158, 140], GOLD = [201, 162, 39], LENS = [255, 252, 244];

function crcTable() { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; }
const CRC = crcTable();
const crc32 = (b) => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type, "ascii"), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(td)); return Buffer.concat([len, td, c]); };

function png(w, h, pixel) {
  const raw = Buffer.alloc(h * (w * 3 + 1));
  const SS = [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]; // 4点で平均してふちをなめらかに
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

const inRoundRect = (x, y, x0, y0, x1, y1, r) => {
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  const cx = Math.min(Math.max(x, x0 + r), x1 - r), cy = Math.min(Math.max(y, y0 + r), y1 - r);
  return (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
};

// 1024 の座標で描く(scale で他の大きさにも使う)
function scene(scale, ox = 0, oy = 0, bg = RED) {
  const P = { x0: 352, y0: 120, x1: 672, y1: 904 }; // 紙
  const L = { cx: 600, cy: 610, r: 210, ring: 26 }; // レンズ
  return (px, py) => {
    const x = (px - ox) / scale, y = (py - oy) / scale;
    if (x < -40 || x > 1064 || y < -40 || y > 1064) return bg;
    const d = Math.hypot(x - L.cx, y - L.cy);
    // 持ち手
    const hx = x - (L.cx + 150), hy = y - (L.cy + 150);
    const along = (hx + hy) / Math.SQRT2, across = (hx - hy) / Math.SQRT2;
    if (d > L.r + L.ring - 4 && along > -10 && along < 210 && Math.abs(across) < 34) return RED_DARK;
    if (d <= L.r + L.ring && d > L.r) return GOLD;
    const inLens = d <= L.r;
    const mag = inLens ? 1.35 : 1;
    // レンズの中は、中心から少し拡大して見せる
    const sx = inLens ? L.cx + (x - L.cx) / mag : x, sy = inLens ? L.cy + (y - L.cy) / mag : y;
    // 紙の影
    if (!inLens && inRoundRect(x, y, P.x0 + 18, P.y0 + 22, P.x1 + 18, P.y1 + 22, 26) && !inRoundRect(x, y, P.x0, P.y0, P.x1, P.y1, 26)) return [150, 30, 38];
    if (inRoundRect(sx, sy, P.x0, P.y0, P.x1, P.y1, 26)) {
      // 上の赤い帯(吉凶の欄)
      if (sy > P.y0 + 40 && sy < P.y0 + 190 && sx > P.x0 + 60 && sx < P.x1 - 60) {
        const cx = (P.x0 + P.x1) / 2;
        // 「吉」の字に見える形(横線3本と口)
        const t = 14;
        const lx = sx - cx, ly = sy - (P.y0 + 40);
        const stroke = (Math.abs(ly - 30) < t / 2 && Math.abs(lx) < 70) || (Math.abs(ly - 62) < t / 2 && Math.abs(lx) < 46) || (Math.abs(lx) < t / 2 && ly > 12 && ly < 62) ||
          (ly > 82 && ly < 140 && Math.abs(lx) < 50 && (Math.abs(lx) > 50 - t || ly < 82 + t || ly > 140 - t));
        return stroke ? RED : PAPER;
      }
      // 縦書きの行(墨の線)
      const cols = [0, 1, 2, 3, 4];
      for (const c of cols) {
        const cx = P.x1 - 70 - c * 46;
        const top = P.y0 + 240 + (c % 2) * 30, bot = P.y1 - 60 - (c % 3) * 50;
        if (Math.abs(sx - cx) < (inLens ? 9 : 7) && sy > top && sy < bot) {
          const seg = Math.floor((sy - top) / 38) % 4; // 字のすき間
          if (seg !== 3) return inLens ? INK : INK_SOFT;
        }
      }
      return inLens ? LENS : PAPER;
    }
    if (inLens) return [205, 70, 74]; // レンズ越しの朱色(少し明るく)
    return bg;
  };
}

const outDir = new URL("../assets/", import.meta.url);
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(new URL("icon.png", outDir), png(1024, 1024, scene(1)));
// 起動画面:同じ絵を小さめに中央へ
fs.writeFileSync(new URL("splash-icon.png", outDir), png(1024, 1024, scene(0.7, 154, 154)));
console.log("assets/icon.png と assets/splash-icon.png を作りました");
