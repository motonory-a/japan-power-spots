// 漢字の辞書を確かめる。 node test/check_dict.mjs
// ・常用漢字か人名用漢字だけ(KANJIDIC2 の grade で確かめる)
// ・悪い意味の字・不吉な字・差別的な字を入れていない(下の BANNED と、意味の言葉の点検の両方)
// ・読みは全部 KANJIDIC2 にある読み、意味は KANJIDIC2 の意味と重なる(重ならない字は、人が確かめた理由を MEANING_REVIEWED に書く)
// ・自動で作るファイル(src/data/kanji.js)が、元の表(data/kanji_source.txt)と同じ
import fs from "fs";
import { p, base, imp, checker } from "./_root.mjs";
const { check, done } = checker();
const { KANJI } = await imp(p("src/data/kanji.js"));
const ref = JSON.parse(fs.readFileSync(base("data/ref/kanjidic2_subset.json"), "utf8")).kanji;
process.env.KN_ROOT = base("");
const B = await imp(p("scripts/build_dict.mjs"));

// 名前に使わない字(悪い意味・不吉・差別的・体の部位や汚いもの・武器・数字の4と9 など)
export const BANNED = [..."死亡葬墓棺喪弔霊鬼魔妖怪呪祟怨恨憎嫌悪邪罪犯刑獄囚奴隷卑賤蔑侮辱恥醜汚穢糞尿屁尻臭腐朽枯衰滅敗負損失欠落堕墜崩壊破砕裂傷痛苦辛悲哀泣涙嘆憂鬱悩惨凄寂孤独貧乏困窮飢餓病疾患症痢癌疫毒害災禍厄凶殺斬討戦争闘撃攻侵略奪盗賊詐欺偽狂痴愚鈍呆盲唖姦淫妾娼妓婢媚乱暴虐惑迷怒憤嫉妬吝嗇骨屍血腸尾毛爪蛇蚊鼠豚狸蛮夷狄末終別離去散逝没消絶断刺刃剣刀銃砲弾爆兵軍錯誤虚無不非否寡弱劣便瘍腫瘡疹嘔吐拷牢檻縛鎖忌罰懲叱責罵嘲俗悔恐怖畏慄慌怠惰猾奸姑婆四九下肉菌虫蛮鬼屈脅迫威"];
// 意味にこの言葉が入っていたら止める(KANJIDIC2 の意味と、当社の意味の両方を見る)
const NEG = /\b(death|die|dies|dead|kill|murder|corpse|disease|sick|illness|poison|curse|evil|demon|devil|ghost|hell|grave|tomb|funeral|mourning|blood|bloody|filth|dirty|dung|excrement|urine|slave|prison|crime|criminal|sin|war|defeat|ruin|destroy|destruction|collapse|decay|rot|poverty|poor|sorrow|grief|weep|tears|misfortune|calamity|disaster|harm|pain|suffer|bitter|hate|hatred|resent|jealous|anger|angry|rage|fool|foolish|stupid|idiot|insane|crazy|lewd|obscene|adultery|steal|thief|robber|betray|abandon|loss|fail|failure|wither|cheap|vulgar|menace|threaten|intimidate|wound|injury|fetters|numb|drunkard|illusion|immature|bewitch|weakness|admonish|forfeit|trouble|defy|apologize|refuse|conceited|boasting|ostentatious|headstrong|naughty|pimple|suspicion|gang|tears|lonely|alone|barbarian|insult|shame|ugly|filthy|fear|terror|cruel|violence|weapon|sword|gun|bomb|soldier|army|error|mistake|false|lie|empty|void|vacant|negative|minus|lose|lost|end|dying|wither)\b/i;
// 上の言葉が KANJIDIC2 の意味に入っているが、名前によく使われ、当社の意味は良い意味だけにした字(人が確かめた理由)
export const NEG_REVIEWED = {
  安: "KANJIDIC2 に cheap もあるが、名前では「安らか(peaceful)」の意味で使う(安奈・安里)",
  偉: "conceited もあるが、主な意味は great, admirable。名前に広く使う",
  華: "ostentatious もあるが、主な意味は splendor, flower。名前に広く使う(華子)",
  緒: "end もあるが、名前では「緒(いとぐち・はじまり)」として広く使う(奈緒)",
  果: "end もあるが、主な意味は fruit, achieve(果歩)",
  空: "empty, void もあるが、名前では「そら(sky)」として広く使う(空・大空)",
  創: "wound もあるが、名前では「創る(create)」の意味で使う(創太)",
  虎: "drunkard(俗語)もあるが、主な意味は tiger(虎太郎)",
  夢: "illusion もあるが、主な意味は dream(夢・夢子)",
  若: "immature もあるが、主な意味は young(若菜)",
  誠: "admonish もあるが、主な意味は sincerity(誠)",
  流: "forfeit もあるが、主な意味は flow(流星・瑠流)",
  絆: "fetters もあるが、名前では「人と人の絆(bonds)」の意味で使う",
  麻: "numb もあるが、主な意味は hemp, flax(麻衣)",
  朱: "bloody もあるが、主な意味は vermilion(朱里)",
  澄: "look grave(すました顔)もあるが、grave は「お墓」ではなく「まじめな」の意味。主な意味は clear(澄)",
};
// 当社の意味と KANJIDIC2 の意味で言葉が重ならないが、人が確かめて正しいとした字
export const MEANING_REVIEWED = {
  霞: "KANJIDIC2 は be hazy(かすむ)。名詞の「霞=mist, haze」で同じ意味",
  琥: "KANJIDIC2 は jewelled utensil。人名では琥珀(amber)の字として使う",
  然: "KANJIDIC2 は so; sort of thing。「自然(nature)」の然で、so の意味も併記している",
  博: "KANJIDIC2 は Dr.; win acclaim; exposition。「博識(broad knowledge)」の博",
  如: "KANJIDIC2 は like; as if。当社の意味も like, as if(like は短いので照合から外れるだけ)",
};

// 1. 元の表から作り直したものと同じか
const built = B.build(base(""));
check("元の表(data/kanji_source.txt)に誤りがない", built.errors.length === 0, "\n    " + built.errors.join("\n    "));
check("src/data/kanji.js が元の表から作ったものと同じ(node scripts/build_dict.mjs 済み)", fs.readFileSync(p("src/data/kanji.js"), "utf8") === built.js);

// 2. 1字ずつ
check(`辞書の字数が十分(${KANJI.length} 字、300字以上)`, KANJI.length >= 300);
const ks = KANJI.map((e) => e.k);
check("同じ字が2回入っていない", new Set(ks).size === ks.length);
const notOfficial = KANJI.filter((e) => !ref[e.k] || ![1, 2, 3, 4, 5, 6, 8, 9, 10].includes(ref[e.k].g)).map((e) => e.k);
check("全部が常用漢字か人名用漢字", notOfficial.length === 0, ` (${notOfficial.join("")})`);
const jin = KANJI.filter((e) => e.jinmei !== (ref[e.k]?.g >= 9)).map((e) => e.k);
check("人名用漢字の印(jinmei)が正しい", jin.length === 0, ` (${jin.join("")})`);
const banned = KANJI.filter((e) => BANNED.includes(e.k)).map((e) => e.k);
check(`名前に使わない字(${BANNED.length}字の一覧)が入っていない`, banned.length === 0, ` (${banned.join("")})`);
const negMine = KANJI.filter((e) => NEG.test(e.m)).map((e) => `${e.k}=${e.m}`);
check("当社の意味の説明に、悪い意味の言葉が無い", negMine.length === 0, "\n    " + negMine.join("\n    "));
const negRef = KANJI.filter((e) => NEG.test((ref[e.k]?.en || []).join("; ")) && !NEG_REVIEWED[e.k]).map((e) => `${e.k}: ${ref[e.k].en.join("; ")}`);
check("辞書(KANJIDIC2)の意味に悪い言葉がある字は、理由を確かめた字だけ", negRef.length === 0, "\n    " + negRef.join("\n    "));
const staleNeg = Object.keys(NEG_REVIEWED).filter((k) => !ks.includes(k) || !NEG.test((ref[k]?.en || []).join("; ")));
check("確かめた理由の一覧に、もう要らない行が無い", staleNeg.length === 0, ` (${staleNeg.join("")})`);
for (const k of Object.keys(NEG_REVIEWED).filter((k) => ks.includes(k) && NEG.test((ref[k]?.en || []).join("; ")))) check(`「${k}」は理由が書いてある`, NEG_REVIEWED[k].length > 5);

const attestedBad = [];
for (const e of KANJI) { const at = B.attested(ref[e.k] || { on: [], kun: [], nanori: [] }); for (const r of e.r) if (at[r.y] !== r.type) attestedBad.push(`${e.k}:${r.y}(${r.type})`); }
check("読みは全部 KANJIDIC2 にあり、種類(音・訓・名乗り)も合っている", attestedBad.length === 0, ` (${attestedBad.join(" ")})`);
const noReading = KANJI.filter((e) => !e.r.length).map((e) => e.k);
check("全部の字に読みがある", noReading.length === 0, ` (${noReading.join("")})`);
const noMeaning = KANJI.filter((e) => !/[a-z]{3,}/i.test(e.m || "")).map((e) => e.k);
check("全部の字に英語の意味がある", noMeaning.length === 0, ` (${noMeaning.join("")})`);

const STOP = new Set("a an the of to and or as in on for with be like its".split(" "));
const words = (s) => s.toLowerCase().replace(/[^a-z ]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w));
const stem = (w) => w.replace(/ies$/, "y").replace(/([^s])s$/, "$1").replace(/(ing|ed)$/, "").slice(0, 4);
const off = KANJI.filter((e) => { const mine = words(e.m).map(stem); const th = new Set(words((ref[e.k]?.en || []).join(" ")).map(stem)); return !mine.some((w) => th.has(w)); }).map((e) => e.k);
const offUnreviewed = off.filter((k) => !MEANING_REVIEWED[k]);
check(`意味が KANJIDIC2 の意味と重なる(重ならない ${off.length} 字は理由つきで確認済み)`, offUnreviewed.length === 0, "\n    " + offUnreviewed.map((k) => `${k}: 当社「${KANJI.find((e) => e.k === k).m}」/ 辞書「${ref[k].en.join("; ")}」`).join("\n    "));
const staleM = Object.keys(MEANING_REVIEWED).filter((k) => !off.includes(k));
check("意味の確認済み一覧に、もう要らない行が無い", staleM.length === 0, ` (${staleM.join("")})`);

const TAGS = new Set(["love", "peace", "light", "nature", "water", "sky", "plant", "flower", "color", "beauty", "virtue", "wisdom", "strength", "joy", "art", "music", "gem", "season", "growth", "harmony", "life", "time", "sound"]);
const badTag = KANJI.filter((e) => !e.t.length || e.t.some((t) => !TAGS.has(t))).map((e) => e.k);
check("テーマの印が決まった言葉だけ", badTag.length === 0, ` (${badTag.join("")})`);
check("重みは1〜3、性別の傾向は f・m・なし", KANJI.every((e) => [1, 2, 3].includes(e.w) && [null, "f", "m"].includes(e.g)));

// 3. 点検そのものが効くか(見本で引っかかるか)
check("点検が効く:意味の言葉の点検は「death」「poison」で引っかかる", NEG.test("death") && NEG.test("a poison") && !NEG.test("dance"));
done();
