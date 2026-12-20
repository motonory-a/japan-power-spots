// 漢字の辞書を作る:data/kanji_source.txt(人が書いた表)+ 照合用の KANJIDIC2 → app/src/data/kanji.js(アプリが使う)。
// 使い方: node scripts/build_dict.mjs   (--check を付けると、書き出さずに「今のファイルと同じか」だけ確かめる)
// 決まり:
//  ・常用漢字か人名用漢字だけ(KANJIDIC2 の grade 1〜6・8・9・10)
//  ・読みは KANJIDIC2 にある読み(音読み・訓読みの語幹・名乗り)だけ。無い読みが1つでもあれば止める
//  ・同じ字が2回出てきたら読みをまとめる(意味が違えば止める)
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(process.env.KN_ROOT || path.join(HERE, "../.."));
const APP = path.join(ROOT, "app");

export const k2h = (s) => s.replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
export function attested(ref) {
  const out = {};
  for (const o of ref.on) out[k2h(o).replace(/-/g, "")] ??= "on";
  for (const k0 of ref.kun) { const k = k0.replace(/-/g, ""); out[k.split(".")[0]] ??= "kun"; out[k.replace(".", "")] ??= "kun"; }
  for (const n of ref.nanori) out[n] ??= "name";
  return out;
}
export function loadRef(root = ROOT) { return JSON.parse(fs.readFileSync(path.join(root, "data/ref/kanjidic2_subset.json"), "utf8")).kanji; }
export function parseSource(text) {
  const map = new Map(), errors = [];
  text.split("\n").forEach((line, i) => {
    line = line.trim(); if (!line || line.startsWith("#")) return;
    const f = line.split("|");
    if (f.length !== 6) { errors.push(`${i + 1}行目:欄の数が6でない`); return; }
    const [k, r, m, t, w, g] = f;
    if ([...k].length !== 1) errors.push(`${i + 1}行目:字が1字でない「${k}」`);
    const e = map.get(k) || { k, r: [], m, t: t.split(/\s+/).filter(Boolean), w: Number(w), g: g === "-" ? null : g, line: i + 1 };
    if (e.m !== m) errors.push(`${i + 1}行目:「${k}」の意味が前と違う(${e.m} / ${m})`);
    for (const x of r.split(",").map((s) => s.trim()).filter(Boolean)) if (!e.r.includes(x)) e.r.push(x);
    map.set(k, e);
  });
  return { entries: [...map.values()], errors };
}
export function build(root = ROOT) {
  const ref = loadRef(root);
  const { entries, errors } = parseSource(fs.readFileSync(path.join(root, "data/kanji_source.txt"), "utf8"));
  const out = [];
  for (const e of entries) {
    const rf = ref[e.k];
    if (!rf) { errors.push(`「${e.k}」は常用漢字・人名用漢字の一覧に無い`); continue; }
    const at = attested(rf);
    const rs = [];
    for (const y of e.r) {
      if (!/^[\u3041-\u3096]+$/.test(y)) { errors.push(`「${e.k}」の読み「${y}」がひらがなでない`); continue; }
      if (!at[y]) { errors.push(`「${e.k}」の読み「${y}」は辞書(KANJIDIC2)に無い`); continue; }
      rs.push({ y, type: at[y] });
    }
    if (!(e.w >= 1 && e.w <= 3)) errors.push(`「${e.k}」の重みが1〜3でない`);
    if (e.g && !["f", "m"].includes(e.g)) errors.push(`「${e.k}」の性別の傾向が f/m/- でない`);
    out.push({ k: e.k, m: e.m, t: e.t, w: e.w, g: e.g, jinmei: rf.g >= 9, r: rs });
  }
  const js = "// 自動で作ったファイル。手で直さない。元は data/kanji_source.txt(直したら node scripts/build_dict.mjs)。\n" +
    "// 読みの種類 type:on=音読み・kun=訓読み・name=名乗り(名前に使う読み)。すべて KANJIDIC2 で確かめた読み。\n" +
    "export const KANJI = [\n" + out.map((e) => "  " + JSON.stringify(e)).join(",\n") + ",\n];\n";
  return { js, errors, count: out.length };
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const { js, errors, count } = build();
  if (errors.length) { console.error("止めました:\n  " + errors.join("\n  ")); process.exit(1); }
  const dst = path.join(APP, "src/data/kanji.js");
  if (process.argv.includes("--check")) {
    const same = fs.existsSync(dst) && fs.readFileSync(dst, "utf8") === js;
    console.log(same ? "辞書は最新" : "辞書が古い(node scripts/build_dict.mjs を実行して)"); process.exit(same ? 0 : 1);
  }
  fs.writeFileSync(dst, js);
  console.log(`辞書を書き出し: ${count} 字 → ${dst}`);
}
