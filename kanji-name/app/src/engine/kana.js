// かな・ローマ字の道具(アプリの中だけで動く。外へは何も送らない)。
// ・カタカナ⇔ひらがな ・ひらがなを拍(モーラ)に分ける ・ひらがな→ローマ字(ヘボン式)・ローマ字→ひらがな

export const kataToHira = (s) => String(s).replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
export const hiraToKata = (s) => String(s).replace(/[\u3041-\u3096]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));

const SMALL = new Set([..."ゃゅょぁぃぅぇぉゎ"]);
// ひらがな(長音「ー」を含んでよい)を拍に分ける。小さい字は前の字とくっつける。
export function morae(hira) {
  const out = [];
  for (const c of String(hira)) {
    if (SMALL.has(c) && out.length) out[out.length - 1] += c;
    else out.push(c);
  }
  return out;
}

// 拍の母音(長音を母音に直すときに使う)
const VOWEL_OF = {};
const ROWS = {
  a: "あかさたなはまやらわがざだばぱぁゃ", i: "いきしちにひみりぎじぢびぴぃ", u: "うくすつぬふむゆるぐずづぶぷぅゅゔ",
  e: "えけせてねへめれげぜでべぺぇ", o: "おこそとのほもよろをごぞどぼぽぉょ",
};
for (const [v, chars] of Object.entries(ROWS)) for (const c of chars) VOWEL_OF[c] = v;
export const vowelOf = (mora) => (mora ? VOWEL_OF[mora[mora.length - 1]] || null : null);

const R = {
  あ: "a", い: "i", う: "u", え: "e", お: "o", か: "ka", き: "ki", く: "ku", け: "ke", こ: "ko", さ: "sa", し: "shi", す: "su", せ: "se", そ: "so",
  た: "ta", ち: "chi", つ: "tsu", て: "te", と: "to", な: "na", に: "ni", ぬ: "nu", ね: "ne", の: "no", は: "ha", ひ: "hi", ふ: "fu", へ: "he", ほ: "ho",
  ま: "ma", み: "mi", む: "mu", め: "me", も: "mo", や: "ya", ゆ: "yu", よ: "yo", ら: "ra", り: "ri", る: "ru", れ: "re", ろ: "ro", わ: "wa", を: "o", ん: "n",
  が: "ga", ぎ: "gi", ぐ: "gu", げ: "ge", ご: "go", ざ: "za", じ: "ji", ず: "zu", ぜ: "ze", ぞ: "zo", だ: "da", ぢ: "ji", づ: "zu", で: "de", ど: "do",
  ば: "ba", び: "bi", ぶ: "bu", べ: "be", ぼ: "bo", ぱ: "pa", ぴ: "pi", ぷ: "pu", ぺ: "pe", ぽ: "po", ゔ: "vu",
  ぁ: "a", ぃ: "i", ぅ: "u", ぇ: "e", ぉ: "o", ゃ: "ya", ゅ: "yu", ょ: "yo",
};
const YOON = { ゃ: "a", ゅ: "u", ょ: "o", ぁ: "a", ぃ: "i", ぅ: "u", ぇ: "e", ぉ: "o" };
function moraRomaji(m) {
  if (!m) return "";
  if (m.length === 1) return R[m] ?? "";
  const head = m[0], tail = m[1];
  const base = R[head] ?? "";
  if (["し", "じ", "ち"].includes(head) && "ゃゅょ".includes(tail)) return base.slice(0, -1) + YOON[tail]; // sha, ju, cho
  if ("ゃゅょ".includes(tail)) return base.slice(0, -1) + "y" + YOON[tail]; // kya, ryu
  if (head === "ふ") return "f" + YOON[tail]; // fa, fi
  if (head === "て" || head === "で") return base[0] + YOON[tail]; // ti, di
  if (head === "と" || head === "ど") return base[0] + YOON[tail]; // tu, du
  if (head === "う") return "w" + YOON[tail]; // wi, we
  if (head === "ゔ") return "v" + YOON[tail];
  if (head === "し" || head === "じ" || head === "ち") return base.slice(0, -1) + YOON[tail]; // she, je, che
  if (head === "つ") return "ts" + YOON[tail];
  if (head === "い") return "y" + YOON[tail]; // ye
  return base.slice(0, -1) + YOON[tail];
}
// ひらがな→ローマ字(ヘボン式。長音は母音を重ねず、名前らしく素直に書く)
export function toRomaji(hira) {
  const ms = morae(hira);
  let out = "";
  for (let i = 0; i < ms.length; i++) {
    const m = ms[i];
    if (m === "っ") { const nx = moraRomaji(ms[i + 1] || ""); out += nx.startsWith("ch") ? "t" : nx[0] || ""; continue; }
    if (m === "ー") { const v = out.match(/[aeiou]$/)?.[0]; out += v || ""; continue; }
    if (m === "ん") { out += /^[aeiouy]/.test(moraRomaji(ms[i + 1] || "")) ? "n'" : "n"; continue; }
    out += moraRomaji(m);
  }
  return out;
}

// ローマ字(日本式の綴り)→ひらがな。全部読めたときだけ返す(読めない綴りがあれば null)。
const RK = {};
for (const [k, v] of Object.entries(R)) if (!"ぁぃぅぇぉゃゅょをぢづゔ".includes(k)) RK[v] = k;
Object.assign(RK, {
  si: "し", ti: "ち", tu: "つ", hu: "ふ", zi: "じ", di: "ぢ", du: "づ", wo: "を",
  kya: "きゃ", kyu: "きゅ", kyo: "きょ", sha: "しゃ", shu: "しゅ", sho: "しょ", sya: "しゃ", syu: "しゅ", syo: "しょ",
  cha: "ちゃ", chu: "ちゅ", cho: "ちょ", tya: "ちゃ", tyu: "ちゅ", tyo: "ちょ", nya: "にゃ", nyu: "にゅ", nyo: "にょ",
  hya: "ひゃ", hyu: "ひゅ", hyo: "ひょ", mya: "みゃ", myu: "みゅ", myo: "みょ", rya: "りゃ", ryu: "りゅ", ryo: "りょ",
  gya: "ぎゃ", gyu: "ぎゅ", gyo: "ぎょ", ja: "じゃ", ju: "じゅ", jo: "じょ", jya: "じゃ", jyu: "じゅ", jyo: "じょ",
  bya: "びゃ", byu: "びゅ", byo: "びょ", pya: "ぴゃ", pyu: "ぴゅ", pyo: "ぴょ",
  fa: "ふぁ", fi: "ふぃ", fe: "ふぇ", fo: "ふぉ", she: "しぇ", je: "じぇ", che: "ちぇ", wi: "うぃ", we: "うぇ",
  va: "ゔぁ", vi: "ゔぃ", vu: "ゔ", ve: "ゔぇ", vo: "ゔぉ", ye: "いぇ", tsa: "つぁ",
});
const RK_KEYS = Object.keys(RK).sort((a, b) => b.length - a.length);
export function romajiToHira(input) {
  let s = String(input).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z'\-\s]/g, "");
  s = s.replace(/[\s'\-]+/g, "-");
  s = s.replace(/â/g, "aa").replace(/ô/g, "ou");
  let out = "", i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === "-") { i++; continue; }
    // 長い母音の印(ā など)は上で外している。「n」の扱い:次が母音・y でなければ「ん」
    if (c === "n" && (i + 1 >= s.length || !/[aeiouy]/.test(s[i + 1]))) {
      if (s[i + 1] === "n" && /[aeiouy]/.test(s[i + 2] || "")) { out += "ん"; i++; continue; }
      out += "ん"; i++; continue;
    }
    if (c === s[i + 1] && /[kstcp]/.test(c)) { out += "っ"; i++; continue; }
    if (c === "t" && s.startsWith("tch", i)) { out += "っ"; i++; continue; }
    let hit = null;
    for (const k of RK_KEYS) if (s.startsWith(k, i)) { hit = k; break; }
    if (!hit) return null;
    out += RK[hit]; i += hit.length;
  }
  return out || null;
}
