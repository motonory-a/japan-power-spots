// 辞書に無い名前を、英語の綴りからカタカナに推しはかる(完全ではない。利用者が「こう聞こえる」で直せる)。
// 例:Brennan → ブレナン、Kaylee → ケイリー。

const V = "aeiou";
const isV = (c) => V.includes(c);

// 1) 綴り → ローマ字に近い音の並び
export function spellToSound(word) {
  let w = String(word).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z]/g, "");
  if (!w) return "";
  w = w.replace(/([^aeiou])([aeiou])(ck|kk|pp|tt|k|p|t)$/, "$1$2Q$3");
  w = w.replace(/^x/, "z").replace(/([bdfgkmprstz])\1/g, "$1");
  w = w.replace(/^kn/, "n").replace(/^wr/, "r").replace(/^ps/, "s").replace(/^gn/, "n").replace(/^wh/, "w");
  w = w.replace(/Q(ck|kk|pp|tt)$/, (m, x) => "Q" + x[1]);
  w = w.replace(/tch/g, "ch").replace(/ph/g, "f").replace(/ck/g, "k").replace(/qu/g, "kw").replace(/x/g, "ks");
  w = w.replace(/^gh/, "g").replace(/gh/g, "");
  w = w.replace(/[ts]ion/g, "shon").replace(/th/g, "s");
  w = w.replace(/c(?=[eiy])/g, "s").replace(/ch/g, "C").replace(/c/g, "k").replace(/C/g, "ch");
  // 語の終わりの「子音+e」(Kate・Mike・Jude)
  w = w.replace(/a([bdfgklmnprstvz])e$/, "ei$1").replace(/i([bdfgklmnprstvz])e$/, "ai$1").replace(/o([bdfgklmnprstvz])e$/, "ou$1")
    .replace(/u([bdfgklmnprstvz])e$/, "uu$1").replace(/e([bdfgklmnprstvz])e$/, "ii$1");
  w = w.replace(/([^aeiou])le$/, "$1ru").replace(/([^aeiouy])e$/, "$1");
  // 母音の組み合わせ
  w = w.replace(/ee|ea/g, "ii").replace(/oo/g, "uu").replace(/ou/g, "au").replace(/ow$/, "ou").replace(/ai|ay/g, "ei")
    .replace(/ey$/, "ii").replace(/ie$/, "ii").replace(/oa/g, "ou").replace(/au|aw/g, "oo").replace(/ew/g, "yuu").replace(/oy/g, "oi").replace(/ue$/, "uu");
  // y の扱い
  w = w.replace(/^y(?=[aeiou])/, "Y").replace(/y$/, "ii").replace(/y/g, "i").replace(/Y/g, "y");
  // r で終わる母音(Hunter・Taylor・Bird)
  w = w.replace(/[eiu]r(?=[^aeiou]|$)/g, "aa").replace(/ar(?=[^aeiou]|$)/g, "aa").replace(/or(?=[^aeiou]|$)/g, "oo");
  w = w.replace(/l/g, "r").replace(/v/g, "b");
  w = w.replace(/w(?![aeiou])/g, "");
  w = w.replace(/([bdfgkmprstz])\1/g, "$1").replace(/nn/g, "n");
  return w;
}

const K = {
  "": { a: "ア", i: "イ", u: "ウ", e: "エ", o: "オ" },
  k: { a: "カ", i: "キ", u: "ク", e: "ケ", o: "コ" }, g: { a: "ガ", i: "ギ", u: "グ", e: "ゲ", o: "ゴ" },
  s: { a: "サ", i: "シ", u: "ス", e: "セ", o: "ソ" }, z: { a: "ザ", i: "ジ", u: "ズ", e: "ゼ", o: "ゾ" },
  t: { a: "タ", i: "ティ", u: "トゥ", e: "テ", o: "ト" }, d: { a: "ダ", i: "ディ", u: "ドゥ", e: "デ", o: "ド" },
  n: { a: "ナ", i: "ニ", u: "ヌ", e: "ネ", o: "ノ" }, h: { a: "ハ", i: "ヒ", u: "フ", e: "ヘ", o: "ホ" },
  f: { a: "ファ", i: "フィ", u: "フ", e: "フェ", o: "フォ" }, b: { a: "バ", i: "ビ", u: "ブ", e: "ベ", o: "ボ" },
  p: { a: "パ", i: "ピ", u: "プ", e: "ペ", o: "ポ" }, m: { a: "マ", i: "ミ", u: "ム", e: "メ", o: "モ" },
  y: { a: "ヤ", i: "イ", u: "ユ", e: "イェ", o: "ヨ" }, r: { a: "ラ", i: "リ", u: "ル", e: "レ", o: "ロ" },
  w: { a: "ワ", i: "ウィ", u: "ウ", e: "ウェ", o: "ウォ" }, j: { a: "ジャ", i: "ジ", u: "ジュ", e: "ジェ", o: "ジョ" },
  sh: { a: "シャ", i: "シ", u: "シュ", e: "シェ", o: "ショ" }, ch: { a: "チャ", i: "チ", u: "チュ", e: "チェ", o: "チョ" },
};
const ALONE = { t: "ト", d: "ド", ch: "チ", j: "ジ", sh: "シュ", n: "ン", k: "ク", g: "グ", s: "ス", z: "ズ", h: "", f: "フ", b: "ブ", p: "プ", m: "ム", r: "ル", y: "イ", w: "" };

// 2) 音の並び → カタカナ
export function soundToKatakana(s) {
  let out = "", i = 0, lastV = "";
  while (i < s.length) {
    let c = s[i];
    if (c === "Q") { out += "ッ"; i++; lastV = ""; continue; }
    if (isV(c)) {
      // 同じ母音が続けば長音
      if (c === lastV && out && !out.endsWith("ー")) { out += "ー"; i++; continue; }
      out += K[""][c]; lastV = c; i++; continue;
    }
    let cons = c; if ((c === "s" || c === "c") && s[i + 1] === "h") cons = s.slice(i, i + 2);
    const nx = s[i + cons.length];
    if (cons === "n" && !isV(nx || "") && nx !== "y") { out += "ン"; i++; lastV = ""; continue; }
    if (nx && isV(nx) && K[cons]) { out += K[cons][nx]; lastV = nx; i += cons.length + 1; continue; }
    if (cons === "k" && nx === "s") { out += "クス"; i += 2; lastV = ""; continue; }
    out += ALONE[cons] ?? ""; lastV = ""; i += cons.length;
  }
  return out;
}

export const englishToKatakana = (word) => soundToKatakana(spellToSound(word));
