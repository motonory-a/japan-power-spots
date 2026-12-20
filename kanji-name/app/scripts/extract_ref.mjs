// 照合用の辞書(KANJIDIC2 の一部)を作る。アプリには入れない。テストと辞書づくりで「読み・意味・常用/人名用か」を確かめるためだけに使う。
// 使い方: node scripts/extract_ref.mjs <KANJIS.json のパス>
//   KANJIS.json は npm の kanjidic2-json@0.1.0(KANJIDIC2 を JSON にしたもの)に入っている。
//   npm pack kanjidic2-json@0.1.0 で取り出して、中の package/KANJIS.json を指定する(インストールはしない)。
// 出典:KANJIDIC2(Electronic Dictionary Research and Development Group, CC BY-SA 4.0)。表示は legal/THIRD_PARTY.md。
// 書き出すのは常用漢字(grade 1〜6・8)と人名用漢字(grade 9・10)だけ。
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const src = process.argv[2];
if (!src) { console.error("使い方: node scripts/extract_ref.mjs <KANJIS.json>"); process.exit(1); }
const all = JSON.parse(fs.readFileSync(src, "utf8"));
const out = {};
for (const e of all) {
  const g = e.grade;
  if (![1, 2, 3, 4, 5, 6, 8, 9, 10].includes(g)) continue;
  const r = e.readings || {};
  out[e.literal] = {
    g,
    on: r.ja_on || [],
    kun: r.ja_kun || [],
    nanori: e.nanoris || [],
    en: (e.meanings?.en || []).slice(0, 8),
  };
}
const dst = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../data/ref/kanjidic2_subset.json");
const body = JSON.stringify({
  source: "KANJIDIC2 (EDRDG), via npm kanjidic2-json@0.1.0. License: CC BY-SA 4.0 https://www.edrdg.org/edrdg/licence.html",
  note: "Joyo kanji (grade 1-6, 8) and Jinmeiyo kanji (grade 9, 10) only. Used by tests and the dictionary build; not shipped in the app.",
  kanji: out,
});
fs.writeFileSync(dst, body.replace(/\},"/g, '},\n"') + "\n");
console.log(`書き出し: ${Object.keys(out).length} 字 → ${dst}`);
