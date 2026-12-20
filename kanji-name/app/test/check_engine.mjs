// 名前→漢字の当て字を確かめる。 node test/check_engine.mjs
// ・120件以上の英語などの名前で、必ず3案出る(3つの雰囲気「指定なし・女性・男性」すべてで)
// ・全部の案が、辞書にある実在の漢字・その字の辞書どおりの読み・意味だけでできている
// ・カタカナのどの1音からでも3案出る(辞書の穴がない)
// ・同じ入力なら同じ答え。おかしな入力でも止まらない
import { p, imp, checker } from "./_root.mjs";
import { ALL, IN_DICT, NOT_IN_DICT } from "./names_for_test.mjs";
const { check, done } = checker();
const { KANJI } = await imp(p("src/data/kanji.js"));
const G = await imp(p("src/engine/generate.js"));
const X = await imp(p("src/engine/explain.js"));
const { morae } = await imp(p("src/engine/kana.js"));
const { FREE_COUNT, FULL_COUNT } = await imp(p("src/config.js"));
const byK = new Map(KANJI.map((e) => [e.k, e]));

check(`試す名前が120件以上(${ALL.length} 件:辞書にある ${IN_DICT.length}・まぜた ${NOT_IN_DICT.length})`, ALL.length >= 120);
check("無料で見せる案は3つ", FREE_COUNT === 3);

function verify(r, label) {
  const errs = [];
  if (!r.ok) return [`${label}: 案が出ない`];
  if (r.candidates.length < 3) errs.push(`${label}: 案が ${r.candidates.length} つ`);
  const seen = new Set();
  for (const c of r.candidates) {
    if (seen.has(c.kanji)) errs.push(`${label}: 同じ案が2回(${c.kanji})`); seen.add(c.kanji);
    if (G.BANNED_PAIRS.some((b) => c.kanji.includes(b))) errs.push(`${label}: よくない並び(${c.kanji})`);
    if ([...c.kanji].length !== c.parts.length) errs.push(`${label}: 字と説明の数が合わない(${c.kanji})`);
    if (c.parts.map((x) => x.readingKana).join("") !== c.reading) errs.push(`${label}: 読みのつながりが合わない(${c.kanji})`);
    for (const part of c.parts) {
      const e = byK.get(part.kanji);
      if (!e) { errs.push(`${label}: 辞書に無い字(${part.kanji})`); continue; }
      if (!e.r.some((x) => x.y === part.readingKana)) errs.push(`${label}: ${part.kanji} の辞書に無い読み(${part.readingKana})`);
      if (part.meaning !== e.m || !/[a-z]{3,}/i.test(part.meaning)) errs.push(`${label}: ${part.kanji} の意味がおかしい`);
      if (!part.readingType || !part.reading || !part.soundNote) errs.push(`${label}: ${part.kanji} の説明が欠けている`);
    }
    if (!/^Together: .+\.$/.test(c.together) || !c.theme) errs.push(`${label}: 組み合わせの説明が欠けている`);
  }
  return errs;
}

let errs = [];
for (const name of ALL) for (const style of [null, "any", "f", "m"]) errs.push(...verify(X.makeKanjiNames(name, { style, max: FREE_COUNT }), `${name}/${style || "自動"}`));
check(`全部の名前×雰囲気(${ALL.length * 4} 通り)で3案出て、全部が辞書の字・読み・意味`, errs.length === 0, "\n    " + errs.slice(0, 30).join("\n    "));

// 完全版(最大10案):3案以上・10案以下、最初の3つは無料の3案と同じ
errs = [];
for (const name of ALL) {
  const free = X.makeKanjiNames(name, { max: FREE_COUNT }), full = X.makeKanjiNames(name, { max: FULL_COUNT });
  errs.push(...verify(full, `${name}/完全版`));
  if (full.candidates.length > FULL_COUNT) errs.push(`${name}: 完全版が ${full.candidates.length} 案`);
  if (JSON.stringify(full.candidates.slice(0, 3).map((c) => c.kanji)) !== JSON.stringify(free.candidates.map((c) => c.kanji))) errs.push(`${name}: 完全版の最初の3案が無料と違う`);
}
check("完全版(最大10案)も全部の名前で正しく、最初の3案は無料と同じ", errs.length === 0, "\n    " + errs.slice(0, 20).join("\n    "));

// 雰囲気:女性を選べば男性の傾向の字は出ない(逆も)
errs = [];
for (const name of ALL) for (const [style, ng] of [["f", "m"], ["m", "f"]]) for (const c of X.makeKanjiNames(name, { style, max: FULL_COUNT }).candidates) for (const part of c.parts) if (byK.get(part.kanji)?.g === ng) errs.push(`${name}/${style}: ${part.kanji}`);
check("「女性らしく」で男性の傾向の字、「男性らしく」で女性の傾向の字が出ない", errs.length === 0, " " + errs.slice(0, 10).join(" "));

// カタカナの1音ずつ(辞書の穴がない)
const HIRA = [..."あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをがぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽゔ"];
const YOON = ["きゃ", "きゅ", "きょ", "しゃ", "しゅ", "しょ", "ちゃ", "ちゅ", "ちょ", "にゃ", "にゅ", "にょ", "ひゃ", "ひゅ", "ひょ", "みゃ", "みゅ", "みょ", "りゃ", "りゅ", "りょ", "ぎゃ", "ぎゅ", "ぎょ", "じゃ", "じゅ", "じょ", "びゃ", "びゅ", "びょ", "ぴゃ", "ぴゅ", "ぴょ",
  "ふぁ", "ふぃ", "ふぇ", "ふぉ", "てぃ", "でぃ", "とぅ", "どぅ", "うぃ", "うぇ", "うぉ", "しぇ", "じぇ", "ちぇ", "いぇ", "つぁ", "ゔぁ", "ゔぃ", "ゔぇ", "ゔぉ"];
const kata = (h) => h.replace(/[\u3041-\u3096]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));
const holes = [];
for (const m of [...HIRA, ...YOON]) for (const style of ["any", "f", "m"]) {
  const n = G.candidatesFor(kata(m), { style, max: 3 }).length;
  if (n < 3) holes.push(`${kata(m)}/${style}=${n}`);
  const n2 = G.candidatesFor(kata(m) + "ン", { style, max: 3 }).length, n3 = G.candidatesFor(kata(m) + "ー", { style, max: 3 }).length;
  if (n2 < 3) holes.push(`${kata(m)}ン/${style}=${n2}`); if (n3 < 3) holes.push(`${kata(m)}ー/${style}=${n3}`);
}
check(`カタカナの1音(${HIRA.length + YOON.length} 音)と「〜ン」「〜ー」の全部で3案出る(3つの雰囲気とも)`, holes.length === 0, " " + holes.join(" "));

// 決まった答え・名前の読み取り
const m = X.makeKanjiNames("Michael");
check("Michael は マイケル と読む(辞書)", m.kana === "マイケル" && m.source === "dict");
check("Michael の案に「舞」(まい)を使う案がある", X.makeKanjiNames("Michael", { max: FULL_COUNT }).candidates.some((c) => c.parts[0].kanji === "舞" && c.parts[0].readingKana === "まい"));
check("Kenta は日本式のローマ字として ケンタ と読む", X.makeKanjiNames("Kenta").kana === "ケンタ");
check("Brennan は綴りから ブレナン と推しはかる", X.makeKanjiNames("Brennan").kana === "ブレナン");
check("「こう聞こえる」(mai-ke-ru)で読みを直せる", X.makeKanjiNames("Mikael", { sound: "mai-ke-ru" }).kana === "マイケル");
check("カタカナで直接入れても使える", X.makeKanjiNames("マイケル").kana === "マイケル");
const two = X.makeKanjiNames("Emily Watson");
check("名字があれば最初の語だけ使い、そのことを知らせる", two.kana === "エミリー" && two.ignored.join() === "Watson");
check("同じ入力なら同じ答え(並びも同じ)", JSON.stringify(X.makeKanjiNames("Olivia")) === JSON.stringify(X.makeKanjiNames("Olivia")));
for (const bad of ["", "   ", "123", "!!!", "😀"]) {
  let r; try { r = X.makeKanjiNames(bad); } catch (e) { r = { crashed: e.message }; }
  check(`おかしな入力「${bad}」でも止まらず「読めない」と返す`, r && r.ok === false && !r.crashed);
}
const t0 = Date.now(); const long = X.makeKanjiNames("Wolfeschlegelsteinhausenbergerdorff", { max: FULL_COUNT });
check(`とても長い名前でも2秒以内に答える(${Date.now() - t0}ms)`, Date.now() - t0 < 2000 && long.ok);
check("よくない字の並びの一覧に、大事なものが入っている(馬鹿・愛人・亜流・水子・童貞・家出)", ["馬鹿", "愛人", "亜流", "水子", "童貞", "家出"].every((x) => G.BANNED_PAIRS.includes(x)));
// 一覧の言葉は「辞書の字だけで作れる」ものが中心。作れる言葉が実際に候補から外れることを確かめる
const byKana = (k) => G.candidatesFor(k, { style: "any", max: 50 }).map((c) => c.kanji);
check("「水子」(みずこ)は候補に出ない", !byKana("ミズコ").some((s) => s.includes("水子")));
check("「童貞」(どうてい)は候補に出ない", !byKana("ドウテイ").some((s) => s.includes("童貞")));
const { toRomaji } = await imp(p("src/engine/kana.js"));
check("ローマ字:最後の「ん」は n(けん→ken、まくしみりあん→makushimirian)、間の「ん+母音」は n'", toRomaji("けん") === "ken" && toRomaji("まくしみりあん") === "makushimirian" && toRomaji("けんいち") === "ken'ichi");
errs = [];
for (const name of ALL) { const r = X.makeKanjiNames(name, { max: FULL_COUNT }); const txt = JSON.stringify(r); if (/undefined|NaN|null"/.test(txt) || /'["-]|'$/.test(r.kanaRomaji)) errs.push(name); }
check("説明に undefined・NaN などの壊れた文字が出ない", errs.length === 0, " " + errs.join(" "));
check("拍の分け方:シャーロット", morae("しゃーろっと").join("|") === "しゃ|ー|ろ|っ|と");
done();
