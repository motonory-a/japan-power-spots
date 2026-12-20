// 候補の説明(英語)。各漢字の意味・読み・名前のどの音に当てたか、組み合わせの意味。
// 決まり:言い切らない(「幸運になる」「〜をもたらす」などは書かない)。字の意味を辞書どおりに伝えるだけ。
import { toRomaji, hiraToKata } from "./kana.js";
import { nameToKana, soundToKana, candidatesFor, romajiOfKana } from "./generate.js";

export const READING_LABEL = {
  on: "Sino-Japanese reading (on'yomi)",
  kun: "native Japanese reading (kun'yomi)",
  name: "reading used in names (nanori)",
};
export const THEME = {
  love: "love", peace: "calm", light: "light", nature: "nature", water: "water", sky: "the sky", plant: "plants",
  flower: "flowers", color: "color", beauty: "beauty", virtue: "good character", wisdom: "wisdom", strength: "strength",
  joy: "joy", art: "art", music: "music", gem: "jewels", season: "the seasons", growth: "growth", harmony: "harmony",
  life: "life", time: "time",
};
const first = (m) => m.split(/[;,]/)[0].trim();

export function explainCandidate(c) {
  const parts = c.parts.map((p) => {
    const reading = toRomaji(p.y);
    const sound = p.sound ? toRomaji(p.sound) : reading;
    let soundNote;
    if (p.ext) soundNote = `Read "${reading}", close to "${sound}" in your name.`;
    else if (sound !== reading) soundNote = `Read "${reading}", used for "${sound}" in your name.`;
    else soundNote = `Read "${reading}" for "${sound}" in your name.`;
    return { kanji: p.e.k, meaning: p.e.m, reading, readingKana: p.y, readingType: READING_LABEL[p.type], sound, soundNote, jinmei: p.e.jinmei };
  });
  const together = `Together: ${parts.map((p) => first(p.meaning)).join(" + ")}.`;
  const tags = {};
  for (const p of c.parts) for (const t of new Set(p.e.t)) if (THEME[t]) tags[t] = (tags[t] || 0) + 1;
  const top = Object.entries(tags).filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([t]) => THEME[t]);
  const themes = Object.entries(tags).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([t]) => THEME[t]).slice(0, 2);
  let theme;
  if (top.length) theme = `These characters share images of ${top.slice(0, 2).join(" and ")}.`;
  else if (themes.length >= 2) theme = `This combination brings together images of ${themes[0]} and ${themes[1]}.`;
  else if (themes.length === 1) theme = `This combination draws on images of ${themes[0]}.`;
  else theme = "Each character was chosen mainly for its sound.";
  const reading = c.parts.map((p) => p.y).join("");
  return {
    kanji: c.kanji,
    reading, readingKana: hiraToKata(reading), readingRomaji: c.parts.map((p) => toRomaji(p.y)).join("-"),
    parts, together, theme, score: c.score,
  };
}

// アプリが呼ぶ入口。name=入力された名前、sound=「こう聞こえる」(任意)、style="any"|"f"|"m"、max=見せる数
export function makeKanjiNames(name, { sound = "", style = null, max = 3 } = {}) {
  const base = nameToKana(name);
  const kana = (sound && soundToKana(sound)) || base?.kana || null;
  if (!kana) return { ok: false, reason: "unreadable" };
  const st = style || (base?.g === "f" ? "f" : base?.g === "m" ? "m" : "any");
  const cands = candidatesFor(kana, { style: st, max });
  if (!cands.length) return { ok: false, reason: "unreadable", kana };
  return {
    ok: true, kana, kanaRomaji: romajiOfKana(kana), source: sound ? "sound" : base?.source, style: st,
    word: base?.word || "", ignored: base?.rest || [], candidates: cands.map(explainCandidate),
  };
}
