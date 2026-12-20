// 筆文字風のフォントを確かめる。 node test/check_font.mjs
// ・辞書の全漢字・ひらがな・カタカナがフォントに入っている(入っていないと、その字だけ別の字体になる)
// ・フォントの中の著作権とライセンス(OFL)の欄が残っている ・大きすぎない ・App.js が読み込んでいる
import fs from "fs";
import { p, imp, checker } from "./_root.mjs";
const { check, done } = checker();
const FONT = p("assets/fonts/YujiSyuku-KanjiName.ttf");
check("フォントのファイルがある", fs.existsSync(FONT));
const b = fs.readFileSync(FONT);
const tables = {};
const num = b.readUInt16BE(4);
for (let i = 0; i < num; i++) { const o = 12 + i * 16; tables[b.toString("ascii", o, o + 4)] = { off: b.readUInt32BE(o + 8), len: b.readUInt32BE(o + 12) }; }
// cmap(字 → 字形)を読む(format 4 と 12)
function cmap() {
  const set = new Set(); const t = tables.cmap; if (!t) return set;
  const n = b.readUInt16BE(t.off + 2);
  for (let i = 0; i < n; i++) {
    const sub = t.off + b.readUInt32BE(t.off + 4 + i * 8 + 4); const fmt = b.readUInt16BE(sub);
    if (fmt === 4) {
      const segX2 = b.readUInt16BE(sub + 6), ends = sub + 14, starts = ends + segX2 + 2, deltas = starts + segX2, ranges = deltas + segX2;
      for (let s = 0; s < segX2 / 2; s++) {
        const end = b.readUInt16BE(ends + s * 2), start = b.readUInt16BE(starts + s * 2), delta = b.readInt16BE(deltas + s * 2), ro = b.readUInt16BE(ranges + s * 2);
        for (let c = start; c <= end && c !== 0xffff; c++) {
          let g; if (ro === 0) g = (c + delta) & 0xffff; else { const gi = ranges + s * 2 + ro + (c - start) * 2; g = b.readUInt16BE(gi); if (g) g = (g + delta) & 0xffff; }
          if (g) set.add(c);
        }
      }
    } else if (fmt === 12) {
      const groups = b.readUInt32BE(sub + 12);
      for (let gi = 0; gi < groups; gi++) { const o = sub + 16 + gi * 12; const s0 = b.readUInt32BE(o), e0 = b.readUInt32BE(o + 4); for (let c = s0; c <= e0; c++) set.add(c); }
    }
  }
  return set;
}
const have = cmap();
const { KANJI } = await imp(p("src/data/kanji.js"));
const missK = KANJI.map((e) => e.k).filter((k) => !have.has(k.codePointAt(0)));
check(`辞書の全漢字(${KANJI.length} 字)がフォントに入っている`, missK.length === 0, ` 抜け: ${missK.join("")}(python3 scripts/make_font.py で作り直す)`);
const kana = [];
for (let c = 0x3041; c <= 0x3093; c++) kana.push(c);
for (let c = 0x30a1; c <= 0x30f4; c++) kana.push(c);
const missKana = kana.filter((c) => !have.has(c)).map((c) => String.fromCodePoint(c));
check("ひらがな・カタカナが全部入っている", missKana.length === 0, ` 抜け: ${missKana.join("")}`);
check("英字が入っている", [..."ABCabc"].every((c) => have.has(c.codePointAt(0))));
// name 表(著作権・ライセンスの欄)
const nm = tables.name; const names = [];
if (nm) {
  const count = b.readUInt16BE(nm.off + 2), so = nm.off + b.readUInt16BE(nm.off + 4);
  for (let i = 0; i < count; i++) {
    const r = nm.off + 6 + i * 12, pid = b.readUInt16BE(r), nid = b.readUInt16BE(r + 6), len = b.readUInt16BE(r + 8), off = b.readUInt16BE(r + 10);
    const raw = b.subarray(so + off, so + off + len);
    const s = pid === 3 || pid === 0 ? Buffer.from(raw).swap16().toString("utf16le") : raw.toString("latin1");
    names.push([nid, s]);
  }
}
check("フォントの中に著作権の欄が残っている(Yuji Project Authors)", names.some(([id, s]) => id === 0 && /Yuji Project Authors/.test(s)));
check("フォントの中にライセンス(SIL Open Font License)の欄が残っている", names.some(([id, s]) => id === 13 && /Open Font License/i.test(s)));
check(`フォントが大きすぎない(${Math.round(b.length / 1024)} KB、3 MB 以下)`, b.length < 3 * 1024 * 1024);
const app = fs.readFileSync(p("App.js"), "utf8");
check("App.js がこのフォントを読み込んでいる", app.includes('require("./assets/fonts/YujiSyuku-KanjiName.ttf")'));
done();
