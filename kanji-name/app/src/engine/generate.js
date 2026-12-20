// 名前(英字)→ カタカナ → 漢字の当て字の候補。AIは使わない。アプリの中の辞書だけで動く(電波なし・費用0円)。
// 流れ:
//  1) 名前をカタカナにする(names.js の辞書 → 日本式ローマ字として読めればそれ → phonics.js で綴りから推しはかる)
//  2) カタカナを拍に分け、似た音への置きかえ(例 ティ→チ、パ→ハ)も候補に入れる
//  3) 拍の並びに、読みが合う漢字を当てはめる(読みは全部 KANJIDIC2 で確かめた読み)
//  4) 点数(下の SCORE)で並べ、似すぎない3案を選ぶ
import { KANJI } from "../data/kanji.js";
import { kataToHira, hiraToKata, morae, vowelOf, toRomaji, romajiToHira } from "./kana.js";
import { NAMES } from "./names.js";
import { englishToKatakana } from "./phonics.js";

// 組み合わせると別の(よくない・おかしな)言葉になる字の並び。候補から外す。
// (辞書に入っている字どうしで作れてしまう言葉を、意味を確かめて入れている。辞書に字を足したら見直す)
export const BANNED_PAIRS = ["愛人", "亜流", "馬鹿", "仁丹", "多情", "留守", "遊人", "里子", "下流", "情夫", "情事", "無情", "未練", "流産",
  "水子", "子宮", "童貞", "家出", "出家", "家来", "遊里", "流人", "情人", "二心", "仁義"];

// 点数のつけ方(1案ごと)。テストで「この点数の付け方で、どの名前でも3案出るか」を確かめている。
export const SCORE = {
  nameReading: -0.3, // 名乗り(名前だけに使う読み)は少し下げる
  twoMora: 0.3, // 2拍以上の読み(舞=まい など)は少し上げる(字数が少なくまとまる)
  extend: 0.45, // 「レ」に「麗(れい)」のように、読みが1拍長いときの差し引き
  approxScale: 0.6, // 似た音への置きかえの差し引きの重さ
  manyChars: 0.3, // 5字以上になったら1字ごとに差し引く
  repeat: 0.8, // 同じ字を2回使ったら差し引く
  theme: 0.25, // 2字以上が同じテーマ(花・光など)なら足す
  soundOnly: 0.15, // 音のためだけの字(亜・伊など)は差し引く
  styleMatch: 0.4, // 選んだ雰囲気(女性的・男性的)に合う字は足す
  gendered: 0.2, // 雰囲気を選ばないときは、性別の傾向が強い字を少し下げる
  skipLong: 0.3, // 長音(ー)を字にしないときの差し引き
  longStart: 1.5, // 長音(ー)から新しい字を始めるときの差し引き(マリー → 莉+唯 のような足し字を避ける)
};

// 似た音への置きかえ(元の拍 → [置きかえる拍の並び, 差し引き])
const APPROX = {
  ぢ: [[["じ"], 0.1]], づ: [[["ず"], 0.1]], を: [[["お"], 0]],
  ゔぁ: [[["ば"], 0.3]], ゔぃ: [[["び"], 0.3]], ゔ: [[["ぶ"], 0.3]], ゔぇ: [[["べ"], 0.3], [["へ"], 0.6]], ゔぉ: [[["ぼ"], 0.3]],
  ふぁ: [[["は"], 0.5], [["ふ", "あ"], 0.6]], ふぃ: [[["ひ"], 0.5], [["ふ", "い"], 0.6]], ふぇ: [[["へ"], 0.5], [["ふ", "え"], 0.6]], ふぉ: [[["ほ"], 0.5], [["ふ", "お"], 0.6]],
  てぃ: [[["ち"], 0.4], [["て"], 0.5], [["て", "い"], 0.5]], でぃ: [[["じ"], 0.4], [["で"], 0.5], [["で", "い"], 0.5]],
  とぅ: [[["つ"], 0.4], [["と"], 0.4]], どぅ: [[["ど"], 0.4], [["ず"], 0.5]],
  うぃ: [[["う", "い"], 0.3], [["い"], 0.5]], うぇ: [[["う", "え"], 0.3], [["え"], 0.5]], うぉ: [[["お"], 0.3], [["う", "お"], 0.4]],
  しぇ: [[["せ"], 0.4], [["し", "え"], 0.4]], じぇ: [[["ぜ"], 0.4], [["じ", "え"], 0.4]], ちぇ: [[["ち", "え"], 0.4], [["せ"], 0.6]],
  いぇ: [[["え"], 0.3], [["い", "え"], 0.4]], つぁ: [[["さ"], 0.4], [["つ", "あ"], 0.5]], くぁ: [[["か"], 0.3]], ぐぁ: [[["が"], 0.3]],
  じゃ: [[["しゃ"], 0.5], [["じ", "あ"], 0.55], [["じ", "や"], 0.6], [["ざ"], 0.6]],
  ぬ: [[["の"], 0.5], [["ね"], 0.6]], へ: [[["え"], 0.5], [["ひ"], 0.6]], め: [[["み"], 0.6]],
};
const DAKU = { が: "か", ぎ: "き", ぐ: "く", げ: "け", ご: "こ", ざ: "さ", じ: "し", ず: "す", ぜ: "せ", ぞ: "そ", だ: "た", で: "て", ど: "と", ば: "は", び: "ひ", ぶ: "ふ", べ: "へ", ぼ: "ほ" };
const HANDAKU = { ぱ: ["は", "ば"], ぴ: ["ひ", "び"], ぷ: ["ふ", "ぶ"], ぺ: ["へ", "べ"], ぽ: ["ほ", "ぼ"] };
const I_ROW = { きゃ: "き", しゃ: "し", ちゃ: "ち", にゃ: "に", ひゃ: "ひ", みゃ: "み", りゃ: "り", ぎゃ: "ぎ", じゃ: "じ", びゃ: "び", ぴゃ: "ぴ" };

export function alternatives(m) {
  const alts = [[[m], 0], ...(APPROX[m] || [])];
  if (DAKU[m]) alts.push([[DAKU[m]], 0.35]);
  if (HANDAKU[m]) { alts.push([[HANDAKU[m][0]], 0.5]); alts.push([[HANDAKU[m][1]], 0.55]); }
  if (m.length === 2 && "ゃゅょ".includes(m[1])) {
    const base = I_ROW[m[0] + "ゃ"] || null;
    if (base) alts.push([[base, { ゃ: "や", ゅ: "ゆ", ょ: "よ" }[m[1]]], 0.6]);
    if (HANDAKU[m[0]]) alts.push([[HANDAKU[m[0]][0] + m[1]], 0.5]);
    if (DAKU[m[0]]) alts.push([[DAKU[m[0]] + m[1]], 0.35]);
  }
  return alts;
}

// 置きかえをもう一段たどる(例 ヅ→ズ→ス、ピャ→ピ+ヤ→ヒ+ヤ)。差し引きは足し算。少ない順に最大8通り
export function expand(m) {
  const best = new Map();
  const put = (seq, pen) => { const k = seq.join(","); if (!best.has(k) || best.get(k)[1] > pen) best.set(k, [seq, pen]); };
  for (const [seq, pen] of alternatives(m)) {
    put(seq, pen);
    let acc = [[[], pen]];
    for (const x of seq) {
      const next = [];
      for (const [s0, p0] of acc) for (const [s1, p1] of alternatives(x)) next.push([[...s0, ...s1], p0 + p1]);
      acc = next.sort((a, b) => a[1] - b[1]).slice(0, 6);
    }
    for (const [s2, p2] of acc) put(s2, p2);
  }
  return [...best.values()].sort((a, b) => a[1] - b[1] || (a[0].join() < b[0].join() ? -1 : 1)).slice(0, 8);
}

// 読みの索引(最初の拍 → 漢字と読み)
const BY_FIRST = new Map();
for (const e of KANJI) for (const r of e.r) {
  const rm = morae(r.y);
  if (!BY_FIRST.has(rm[0])) BY_FIRST.set(rm[0], []);
  BY_FIRST.get(rm[0]).push({ e, y: r.y, type: r.type, rm });
}
export const readingsStartingWith = (m) => BY_FIRST.get(m) || [];

// カタカナ → 拍の並び(長音は母音に、っ・ー・ん は「飛ばしてもよい拍」として印を付ける)
const LONG = { a: "あ", i: "い", u: "う", e: "い", o: "う" };
export function units(kana) {
  const ms = morae(kataToHira(kana).replace(/[^\u3041-\u3096ー]/g, ""));
  const out = [];
  for (const m of ms) {
    if (m === "ー") { const v = vowelOf(out[out.length - 1]?.m); if (v) out.push({ m: LONG[v], skip: SCORE.skipLong, long: true }); continue; }
    if (m === "っ") { out.push({ m, skip: 0.15 }); continue; }
    if (m === "ん") { out.push({ m, skip: 1.0 }); continue; }
    out.push({ m });
  }
  return out;
}

// 置きかえの組み合わせ(差し引きの少ない順に最大 MAXV 通り)
const MAXV = 24;
function variants(us) {
  let beam = [{ seq: [], pen: 0 }];
  for (const u of us) {
    const alts = u.skip != null || u.long ? [[[u.m], 0]] : expand(u.m);
    const next = [];
    for (const b of beam) for (const [ms, p] of alts) next.push({ seq: [...b.seq, ...ms.map((m, i) => ({ m, skip: i === 0 ? u.skip : undefined, src: i === 0 ? u.m : "", long: u.long }))], pen: b.pen + p });
    next.sort((a, b) => a.pen - b.pen);
    beam = next.slice(0, MAXV);
  }
  return beam;
}

const EXT_OK = { い: ["e", "i"], う: ["o", "u"] };
function quality(e, type, rm, style) {
  let q = e.w + (type === "name" ? SCORE.nameReading : 0) + (rm.length >= 2 ? SCORE.twoMora : 0);
  if (e.t.includes("sound")) q -= SCORE.soundOnly;
  if (style === "f" || style === "m") { if (e.g === style) q += SCORE.styleMatch; }
  else if (e.g) q -= SCORE.gendered;
  return q;
}
const allowed = (e, style) => !((style === "f" && e.g === "m") || (style === "m" && e.g === "f"));

// 1通りの拍の並びに漢字を当てはめる(各位置で上位 K 個だけ残す)
const K = 80;
function fill(seq, basePen, style) {
  const at = Array.from({ length: seq.length + 1 }, () => []);
  at[0].push({ parts: [], pen: basePen, sumq: 0 });
  const key = (s) => s.sumq / Math.max(1, s.parts.length) - SCORE.approxScale * s.pen;
  for (let i = 0; i < seq.length; i++) {
    if (!at[i].length) continue;
    at[i].sort((a, b) => key(b) - key(a)); at[i] = at[i].slice(0, K);
    for (const s of at[i]) {
      if (seq[i].skip != null) at[i + 1].push({ ...s, pen: s.pen + seq[i].skip });
      for (const c of readingsStartingWith(seq[i].m)) {
        if (!allowed(c.e, style)) continue;
        let j = 0; while (j < c.rm.length && i + j < seq.length && c.rm[j] === seq[i + j].m) j++;
        let ext = false;
        if (j < c.rm.length) {
          // 読みが1拍だけ長い(レ に 麗=れい)。長い分は「い」か「う」で、前の母音に合うときだけ
          const last = c.rm[c.rm.length - 1];
          if (!(j === c.rm.length - 1 && j >= 1 && EXT_OK[last]?.includes(vowelOf(c.rm[j - 1])))) continue;
          ext = true;
        }
        const sound = seq.slice(i, i + j).map((x) => x.src || "").join("");
        at[i + j].push({ parts: [...s.parts, { e: c.e, y: c.y, type: c.type, ext, sound }], pen: s.pen + (ext ? SCORE.extend : 0) + (seq[i].long ? SCORE.longStart : 0), sumq: s.sumq + quality(c.e, c.type, c.rm, style) });
      }
    }
  }
  return at[seq.length];
}

export function finalScore(c) {
  const n = c.parts.length;
  let sc = c.sumq / n - SCORE.approxScale * c.pen - SCORE.manyChars * Math.max(0, n - 4);
  const ks = c.parts.map((p) => p.e.k);
  sc -= SCORE.repeat * (ks.length - new Set(ks).size);
  const tags = {};
  for (const p of c.parts) for (const t of new Set(p.e.t)) if (t !== "sound") tags[t] = (tags[t] || 0) + 1;
  if (Object.values(tags).some((v) => v >= 2)) sc += SCORE.theme;
  return sc;
}
const hasBanned = (s) => BANNED_PAIRS.some((b) => s.includes(b));

// カタカナから候補を作る。max=見せる数。style: "f" | "m" | "any"
export function candidatesFor(kana, { style = "any", max = 3 } = {}) {
  const us = units(kana);
  if (!us.length) return [];
  const pool = new Map();
  for (const v of variants(us)) for (const c of fill(v.seq, v.pen, style)) {
    const s = c.parts.map((p) => p.e.k).join("");
    if (hasBanned(s)) continue;
    const sc = finalScore(c);
    if (!pool.has(s) || pool.get(s).score < sc) pool.set(s, { ...c, kanji: s, score: sc });
  }
  const all = [...pool.values()].sort((a, b) => b.score - a.score || (a.kanji < b.kanji ? -1 : 1));
  // 似すぎない案から選ぶ(同じ字が半分を超えて重ならない)。足りなければ順に足す
  const picked = [];
  const overlap = (a, b) => { const s = new Set(b.parts.map((p) => p.e.k)); return a.parts.filter((p) => s.has(p.e.k)).length; };
  for (const c of all) {
    if (picked.length >= max) break;
    if (picked.every((p) => overlap(c, p) <= Math.floor(Math.max(c.parts.length, p.parts.length) / 2))) picked.push(c);
  }
  for (const c of all) { if (picked.length >= max) break; if (!picked.includes(c)) picked.push(c); }
  return picked;
}

// 名前(英字・ひらがな・カタカナ)→ カタカナ。最初の語だけを使う(名字は使わない)。
export function nameToKana(input) {
  const words = String(input || "").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return null;
  const word = words[0];
  const rest = words.slice(1);
  if (/^[\u30a1-\u30fcー]+$/.test(word)) return { kana: word, source: "kana", g: "u", word, rest };
  if (/^[\u3041-\u3096ー]+$/.test(word)) return { kana: hiraToKata(word), source: "kana", g: "u", word, rest };
  const plain = word.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z]/g, "");
  if (!plain) return null;
  const hit = NAMES[plain];
  if (hit) return { kana: hit.kana, source: "dict", g: hit.g, word, rest };
  const ro = /[^aeiou]e$/.test(plain) ? null : romajiToHira(plain);
  if (ro) return { kana: hiraToKata(ro), source: "romaji", g: "u", word, rest };
  const ph = englishToKatakana(plain);
  return ph ? { kana: ph, source: "phonics", g: "u", word, rest } : null;
}

// 「こう聞こえる」の入力(例 mai-ke-ru / マイケル)→ カタカナ
export function soundToKana(input) {
  const s = String(input || "").trim();
  if (!s) return null;
  if (/^[\u30a1-\u30fcー\s]+$/.test(s)) return s.replace(/\s/g, "");
  if (/^[\u3041-\u3096ー\s]+$/.test(s)) return hiraToKata(s.replace(/\s/g, ""));
  const ro = romajiToHira(s);
  if (ro) return hiraToKata(ro);
  const ph = englishToKatakana(s);
  return ph || null;
}

export const romajiOfKana = (kana) => toRomaji(kataToHira(kana));
