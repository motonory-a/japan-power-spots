// わざと壊した写しを作って、点検がちゃんと「不合格」を出すかを確かめる(点検そのものの点検)。 node test/check_breakage.mjs
// 本物のファイルには触らない。一時フォルダに写して壊す。
import fs from "fs";
import os from "os";
import path from "path";
import { spawnSync } from "child_process";
import { APP, BASE, checker } from "./_root.mjs";
const { check, done } = checker();
const HERE = path.dirname(new URL(import.meta.url).pathname);

const copy = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kanji-break-"));
  for (const d of ["legal", "data", "store", "README.md"]) fs.cpSync(path.join(BASE, d), path.join(dir, d), { recursive: true });
  fs.cpSync(APP, path.join(dir, "app"), { recursive: true, filter: (s) => !s.includes("node_modules") });
  // Expo の設定を読む点検(check_locales)のため、部品(node_modules)は本物を指すだけにする(写さない・壊さない)
  if (fs.existsSync(path.join(APP, "node_modules"))) fs.symlinkSync(path.join(APP, "node_modules"), path.join(dir, "app/node_modules"), "dir");
  return dir;
};
const edit = (file, fn) => { const s = fs.readFileSync(file, "utf8"); const t = fn(s); if (t === s) throw new Error(`壊せなかった(置きかえる文字が見つからない): ${file}`); fs.writeFileSync(file, t); };
const add = (file, text) => fs.appendFileSync(file, text);
const rebuild = (d) => spawnSync(process.execPath, [path.join(d, "app/scripts/build_dict.mjs")], { env: { ...process.env, KN_ROOT: d }, encoding: "utf8" });
const run = (script, dir) => spawnSync(process.execPath, ["--no-warnings", path.join(HERE, script)], { env: { ...process.env, KN_APP_ROOT: path.join(dir, "app") }, encoding: "utf8" });
const SRC = (d) => path.join(d, "data/kanji_source.txt");

const CASES = [
  ["辞書:壊していない写しは合格する(比べるための基準)", "check_dict.mjs", () => {}, 0],
  ["辞書:「死」を入れると不合格", "check_dict.mjs", (d) => { add(SRC(d), "死|し|death|life|1|-\n"); rebuild(d); }, 1, /^NG  .*(名前に使わない字)/m],
  ["辞書:常用・人名用でない字(薔)を入れると不合格", "check_dict.mjs", (d) => { add(SRC(d), "薔|しょう|rose|flower|2|f\n"); rebuild(d); }, 1, /^NG  .*\n\s+.*(常用漢字・人名用漢字の一覧に無い)/m],
  ["辞書:辞書に無い読み(舞=まお)を入れると不合格", "check_dict.mjs", (d) => edit(SRC(d), (s) => s.replace("舞|ぶ,ま,まい|", "舞|ぶ,ま,まお|")), 1, /^NG  .*\n\s+.*(辞書\(KANJIDIC2\)に無い)/m],
  ["辞書:意味を悪い言葉に変えると不合格", "check_dict.mjs", (d) => { edit(SRC(d), (s) => s.replace("舞|ぶ,ま,まい|dance|", "舞|ぶ,ま,まい|dance of death|")); rebuild(d); }, 1, /^NG  .*(悪い意味の言葉)/m],
  ["辞書:意味を辞書と違うもの(computer)に変えると不合格", "check_dict.mjs", (d) => { edit(SRC(d), (s) => s.replace("舞|ぶ,ま,まい|dance|", "舞|ぶ,ま,まい|computer|")); rebuild(d); }, 1, /^NG  .*(意味が KANJIDIC2 の意味と重なる)/m],
  ["辞書:辞書の意味に悪い言葉がある字(威=menace)を入れると不合格", "check_dict.mjs", (d) => { add(SRC(d), "威|い|dignity, majesty|strength|1|m\n"); rebuild(d); }, 1, /^NG  .*(理由を確かめた字だけ)/m],
  ["辞書:自動で作るファイルを手で直すと不合格", "check_dict.mjs", (d) => edit(path.join(d, "app/src/data/kanji.js"), (s) => s.replace('"m":"dance"', '"m":"dance, leap"')), 1, /^NG  .*(元の表から作ったものと同じ)/m],
  ["名前→漢字:壊していない写しは合格する(基準)", "check_engine.mjs", () => {}, 0],
  ["名前→漢字:2案しか出さないようにすると不合格", "check_engine.mjs", (d) => edit(path.join(d, "app/src/engine/generate.js"), (s) => s.replace("  return picked;\n}", "  return picked.slice(0, 2);\n}")), 1, /^NG  .*(3案出て)/m],
  ["名前→漢字:「ル」の字(留・瑠・流・琉)を辞書から消すと不合格", "check_engine.mjs", (d) => { edit(SRC(d), (s) => s.split("\n").filter((l) => !/^(留|瑠|流|琉)\|/.test(l)).join("\n")); rebuild(d); }, 1, /^NG  .*(3案出て|カタカナの1音)/m],
  ["名前→漢字:よくない並びの一覧から「馬鹿」を消すと不合格", "check_engine.mjs", (d) => edit(path.join(d, "app/src/engine/generate.js"), (s) => s.replace('"馬鹿", ', "")), 1, /^NG  .*(よくない字の並び)/m],
  ["言い切り:壊していない写しは合格する(基準)", "check_wording.mjs", () => {}, 0],
  ["言い切り:英語の画面に「will bring you luck」を入れると不合格", "check_wording.mjs", (d) => edit(path.join(d, "app/src/i18n.js"), (s) => s.replace('make: "Show my kanji names",', 'make: "This name will bring you luck",')), 1, /^NG  .*(画面の文言\(en\))/m],
  ["言い切り:説明の文の型に「will bring you luck」を入れると不合格", "check_wording.mjs", (d) => edit(path.join(d, "app/src/engine/explain.js"), (s) => s.replace('else theme = "Each character was chosen mainly for its sound.";', 'else theme = "Each character was chosen mainly for its sound.";\n  theme += " This name will bring you luck.";')), 1, /^NG  .*(アプリが作る説明文)/m],
  ["言い切り:日本語の画面に「幸運になる」を入れると不合格", "check_wording.mjs", (d) => edit(path.join(d, "app/src/i18n.js"), (s) => s.replace("make: \"漢字の名前を見る\",", "make: \"幸運になる名前を見る\",")), 1, /^NG  .*(画面の文言\(ja\))/m],
  ["7言語:ドイツ語の文言を1つ消すと不合格", "check_i18n.mjs", (d) => edit(path.join(d, "app/src/i18n.js"), (s) => s.replace('    share: "Bild sichern oder teilen",\n', "")), 1, /^NG  .*(de:抜けがない)/m],
  ["7言語:フランス語を英語のまま残すと不合格", "check_i18n.mjs", (d) => edit(path.join(d, "app/src/i18n.js"), (s) => s.replace('back: "Retour"', 'back: "Back"')), 1, /^NG  .*(fr:英語のまま)/m],
  ["app.json:bundleIdentifier を変えると不合格", "check_app_json.mjs", (d) => edit(path.join(d, "app/app.json"), (s) => s.replace("jp.co.ryuride.kanjiname", "com.example.x")), 1, /^NG  .*(bundleIdentifier)/m],
  ["app.json:使わないカメラの許可を足すと不合格", "check_app_json.mjs", (d) => edit(path.join(d, "app/app.json"), (s) => s.replace('"ITSAppUsesNonExemptEncryption": false,', '"ITSAppUsesNonExemptEncryption": false,\n        "NSCameraUsageDescription": "camera",')), 1, /^NG  .*(使わない許可)/m],
  ["許可の説明文:韓国語の「写真に保存」の説明を消すと不合格", "check_locales.mjs", (d) => edit(path.join(d, "app/locales/ko.json"), (s) => s.replace(/,\n    "NSPhotoLibraryAddUsageDescription": "[^"]*"/, "")), 1, /^NG  .*(ko:許可の説明文に抜けがない)/m],
  ["規約:プライバシーポリシーの問い合わせ先を別の宛先にすると不合格", "check_legal.mjs", (d) => edit(path.join(d, "legal/privacy.html"), (s) => s.replace("mailto:info@ryuride.co.jp", "mailto:" + "akimoto" + "@ryuride.co.jp")), 1, /^NG  .*(de の問い合わせ先|en の問い合わせ先|古い問い合わせ先)/m],
  ["規約:ドイツ語の節を丸ごと消すと不合格", "check_legal.mjs", (d) => edit(path.join(d, "legal/privacy.html"), (s) => s.replace(/<section id="de" lang="de">[\s\S]*?<\/section>/, "")), 1, /^NG  .*(de の節がある)/m],
  ["フォント:フォントに無い字(栞)を辞書に足すと不合格", "check_font.mjs", (d) => { add(SRC(d), "栞|しおり|bookmark|art|1|-\n"); rebuild(d); }, 1, /^NG  .*(辞書の全漢字)/m],
  ["買い切り:鍵(appl_…)を書くと不合格", "check_features.mjs", (d) => edit(path.join(d, "app/src/purchases.js"), (s) => s.replace('RC_KEYS = { ios: ""', 'RC_KEYS = { ios: "appl_ABCDEF123456"')), 1, /^NG  .*(鍵)/m],
  ["買い切り:外へ送る処理(fetch)を足すと不合格", "check_features.mjs", (d) => edit(path.join(d, "app/App.js"), (s) => s.replace("export default function App() {", 'fetch("https://example.com/log");\nexport default function App() {')), 1, /^NG  .*(外へ送る処理)/m],
  ["買い切り:無料の案を5つにすると不合格", "check_features.mjs", (d) => edit(path.join(d, "app/src/config.js"), (s) => s.replace("FREE_COUNT = 3", "FREE_COUNT = 5")), 1, /^NG  .*(無料は3案)/m],
  ["ストア文言:壊していない写しは合格する(基準)", "check_store.mjs", () => {}, 0],
  ["ストア文言:韓国語のアプリ名を訳してしまうと不合格", "check_store.mjs", (d) => edit(path.join(d, "store/listing.md"), (s) => s.replace("## ko\n\n- Name: Zen Name", "## ko\n\n- Name: 젠 네임")), 1, /^NG  .*(ko:アプリ名は Zen Name)/m],
  ["ストア文言:ドイツ語の副題を31文字にすると不合格", "check_store.mjs", (d) => edit(path.join(d, "store/listing.md"), (s) => s.replace("- Subtitle: Dein Name in japanischen Kanji", "- Subtitle: Dein Name in japanischen Kanji!!")), 1, /^NG  .*(de:副題が画面の副題|de:サブタイトル30文字以内)/m],
  ["ストア文言:英語の説明に「will bring you luck」を入れると不合格", "check_store.mjs", (d) => edit(path.join(d, "store/listing.md"), (s) => s.replace("Careful by design", "This name will bring you luck")), 1, /^NG  .*(en:言い切りがない)/m],
  ["古い名前:壊していない写しは合格する(基準)", "check_name.mjs", () => {}, 0],
  ["古い名前:README に古い仮の名前を書き戻すと不合格", "check_name.mjs", (d) => edit(path.join(d, "README.md"), (s) => s.replace("# Zen Name", "# " + ["Kanji", "Name", "Maker"].join(" "))), 1, /^NG  .*(古い名前・仮の名前の止め)/m],
  ["古い名前:利用規約の題を古い名前に戻すと不合格", "check_name.mjs", (d) => edit(path.join(d, "legal/terms.html"), (s) => s.replace("<title>Zen Name", "<title>" + ["Kanji", "Name", "Maker"].join(" "))), 1, /^NG  .*(古い名前・仮の名前の止め)/m],
  ["構文:App.js の書き方を壊すと不合格", "check_syntax.mjs", (d) => edit(path.join(d, "app/App.js"), (s) => s.replace("export default function App() {", "export default function App() {{")), 1, /^NG  .*(App.js の構文)/m],
];
// 不合格になるだけでなく、「狙った点検」が NG を出したことも確かめる(why)
for (const [name, script, breakIt, want, why] of CASES) {
  const dir = copy();
  try {
    breakIt(dir); const r = run(script, dir);
    const okStatus = (r.status === 0 ? 0 : 1) === want, okWhy = !why || why.test(r.stdout);
    check(name, okStatus && okWhy, `\n${okWhy ? "" : "(狙った点検の NG が出ていない)\n"}${r.stdout}${r.stderr}`.slice(0, 3000));
  }
  catch (e) { check(name, false, `\n    ${e.message}`); }
  finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
done();
