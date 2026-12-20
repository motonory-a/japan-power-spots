// 受付カード(日英・読み上げ)・入浴の作法(7言語)・泉質(環境省の基準どおり)の中身を確かめる。 node test/check_content.mjs
import fs from "fs";
import path from "path";
import { p, base, imp, checker } from "./_root.mjs";
const { check, done } = checker();
const { CARDS, SPEECH_LANG } = await imp(p("src/data/cards.js"));
const { STEPS } = await imp(p("src/data/etiquette.js"));
const { LANGS } = await imp(p("src/i18n.js"));
const SP = JSON.parse(fs.readFileSync(p("src/data/springs.json"), "utf8"));
const app = fs.readFileSync(p("App.js"), "utf8");
const pkg = JSON.parse(fs.readFileSync(p("package.json"), "utf8"));

// 受付カード
const ids = CARDS.map((c) => c.id);
check("受付カードに「タトゥー」「貸切風呂」「タオル」がある", ["tattoo", "private", "towel"].every((x) => ids.includes(x)));
check("受付カードの id が重ならない", new Set(ids).size === ids.length);
check("全カードに日本語(店の人が読む)と英語(利用者が確かめる)がある", CARDS.every((c) => /[\u3040-\u30FF]/.test(c.ja) && /^[\x20-\x7E]+$/.test(c.en) && c.en.length >= 10));
check("日本語は丁寧な文(です・ます・か)で終わる", CARDS.every((c) => /(か？|です。|ます。|ますか？)$/.test(c.ja)));
check("無料のカードは「タトゥー」と「タオル」の2枚、ほかは買い切り", JSON.stringify(CARDS.filter((c) => c.free).map((c) => c.id)) === JSON.stringify(["tattoo", "towel"]));
check("読み上げは日本語(ja-JP)", SPEECH_LANG === "ja-JP");
check("読み上げは端末の機能(expo-speech)で日本語の文を読む", pkg.dependencies["expo-speech"] && /Speech\.speak\(c\.ja, \{ language: SPEECH_LANG/.test(app));
check("買っていない人は、無料でないカードを見られない", /const ok = c\.free \|\| canUse\("allCards", pur\.own\);/.test(app));
const audio = [];
const walk = (d) => { for (const f of fs.readdirSync(d)) { if (f === "node_modules" || f.startsWith(".")) continue; const x = path.join(d, f); if (fs.statSync(x).isDirectory()) walk(x); else if (/\.(mp3|wav|m4a|aac|caf|ogg)$/i.test(f)) audio.push(x); } };
walk(base(""));
check("音声ファイルを持っていない(音声は作らない)", audio.length === 0, ` (${audio.join(", ")})`);
check("音声を鳴らす別の部品(expo-av・expo-audio)を入れていない", !Object.keys(pkg.dependencies).some((d) => /expo-av|expo-audio|react-native-sound|react-native-tts/.test(d)));

// 入浴の作法
check("入浴の作法は6〜10の手順", STEPS.length >= 6 && STEPS.length <= 10);
check("「体を洗ってから入る」「タオルを湯に入れない」がある", ["wash", "towel"].every((x) => STEPS.some((s) => s.id === x)));
const SCRIPT = { ja: /[\u3040-\u30FF]/, ko: /[\uAC00-\uD7A3]/, "zh-Hant": /[\u4E00-\u9FFF]/, "zh-Hans": /[\u4E00-\u9FFF]/ };
for (const l of LANGS) {
  check(`入浴の作法:${l} が全手順にある`, STEPS.every((s) => typeof s[l] === "string" && s[l].trim().length > 5));
  if (SCRIPT[l]) check(`入浴の作法:${l} はその言語の文字`, STEPS.every((s) => SCRIPT[l].test(s[l])));
  if (l !== "en") check(`入浴の作法:${l} が英語のままではない`, STEPS.every((s) => s[l] !== s.en));
}
check("入浴の作法:繁体字に簡体字が混ざっていない", STEPS.every((s) => !/[们这为说时进澡发头湿热类]/.test(s["zh-Hant"])));
check("入浴の作法:簡体字に繁体字が混ざっていない", STEPS.every((s) => !/[們這為說時進髮頭濕熱類請]/.test(s["zh-Hans"])));

// 泉質(環境省 平成26年7月1日 環自総発第1407012号 の泉質別適応症(浴用)どおり)
check("泉質の出典は環境省(env.go.jp)の通知、日付 2014-07-01", /^https:\/\/www\.env\.go\.jp\//.test(SP.source.url) && SP.source.date === "2014-07-01");
const WANT = { "単純温泉": 3, "塩化物泉": 5, "炭酸水素塩泉": 4, "硫酸塩泉": 5, "二酸化炭素泉": 4, "含鉄泉": 0, "酸性泉": 4, "含よう素泉": 0, "硫黄泉": 5, "放射能泉": 3 };
check("療養泉の10種類がそろっている", JSON.stringify(SP.types.map((x) => x.name_ja)) === JSON.stringify(Object.keys(WANT)));
check("泉質ごとの適応症の数が環境省の表と同じ", SP.types.every((x) => x.listed_en.length === WANT[x.name_ja]), " " + SP.types.map((x) => `${x.name_ja}:${x.listed_en.length}`).join(" "));
check("硫酸塩泉は塩化物泉と同じ(表の「塩化物泉に同じ」)", JSON.stringify(SP.types.find((x) => x.id === "sulfate").listed_en) === JSON.stringify(SP.types.find((x) => x.id === "chloride").listed_en));
check("一般的適応症(浴用)は12項目", SP.general_listed_en.length === 12);
check("泉質の説明は英語", SP.types.every((x) => /^[\x20-\x7E°]+$/.test(x.about_en)));
check("泉質の説明に日本語がある(日本語の画面も完全対応)", SP.types.every((x) => /[\u3040-\u30FF]/.test(x.about_ja || "")));
check("泉質ごとの適応症(日本語)の数が英語と同じ", SP.types.every((x) => Array.isArray(x.listed_ja) && x.listed_ja.length === x.listed_en.length));
check("硫酸塩泉は塩化物泉と同じ(日本語)", JSON.stringify(SP.types.find((x) => x.id === "sulfate").listed_ja) === JSON.stringify(SP.types.find((x) => x.id === "chloride").listed_ja));
check("一般的適応症(浴用)の日本語も12項目", (SP.general_listed_ja || []).length === 12);
check("単純温泉の適応症(日本語)は環境省の表の言葉", JSON.stringify(SP.types.find((x) => x.id === "simple").listed_ja) === JSON.stringify(["自律神経不安定症", "不眠症", "うつ状態"]));
check("日本語の画面では泉質の説明・適応症を日本語で出す", /ja \? x\.about_ja : x\.about_en/.test(app) && /ja \? x\.listed_ja : x\.listed_en/.test(app) && /SPRINGS\.general_listed_ja/.test(app));
check("泉質の画面に「医療の助言ではない」を出す", /t\(lang, "notMedical"\)/.test(app));
check("泉質の画面に出典(環境省)へのリンクを出す", /open\(SPRINGS\.source\.url\)/.test(app));
done();
