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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "onsen-break-"));
  fs.cpSync(path.join(BASE, "legal"), path.join(dir, "legal"), { recursive: true });
  fs.cpSync(APP, path.join(dir, "app"), { recursive: true, filter: (s) => !s.includes("node_modules") });
  if (fs.existsSync(path.join(APP, "node_modules"))) fs.symlinkSync(path.join(APP, "node_modules"), path.join(dir, "app/node_modules"), "dir");
  return dir;
};
const edit = (file, fn) => { const s = fs.readFileSync(file, "utf8"); const t = fn(s); if (t === s) throw new Error(`壊せなかった(置きかえる文字が見つからない): ${file}`); fs.writeFileSync(file, t); };
const data = (d, fn) => { const f = path.join(d, "app/src/data/facilities.json"); const j = JSON.parse(fs.readFileSync(f, "utf8")); fn(j); fs.writeFileSync(f, JSON.stringify(j, null, 1)); };
const fac = (j, id) => j.facilities.find((x) => x.id === id);
const run = (script, dir) => spawnSync(process.execPath, ["--no-warnings", path.join(HERE, script)], { env: { ...process.env, OR_APP_ROOT: path.join(dir, "app") }, encoding: "utf8" });
const A = (d, f) => path.join(d, "app", f);

const CASES = [
  ["データ:壊していない写しは合格する(比べるための基準)", "check_data.mjs", () => {}, 0],
  ["データ:出典URLを消すと不合格", "check_data.mjs", (d) => data(d, (j) => { fac(j, "tokyo-daikokuyu").source = ""; }), 1, /^NG  .*(出典)/m],
  ["データ:最終確認日を消すと不合格", "check_data.mjs", (d) => data(d, (j) => { delete fac(j, "hakone-tenzan").checked; }), 1, /^NG  .*(checked|最終確認日)/m],
  ["データ:最終確認日を未来にすると不合格", "check_data.mjs", (d) => data(d, (j) => { fac(j, "hakone-tenzan").checked = "2099-01-01"; }), 1, /^NG  .*(未来)/m],
  ["データ:出典を個人ブログ(ameblo)にすると不合格", "check_data.mjs", (d) => data(d, (j) => { j.sources["ameblo.jp"] = { publisher: "someone's blog", kind: "facility" }; fac(j, "fuji-yurari").source = "https://ameblo.jp/x/entry-1.html"; }), 1, /^NG  .*(口コミ・ブログ)/m],
  ["データ:公式の一覧に無い場所を出典にすると不合格", "check_data.mjs", (d) => data(d, (j) => { fac(j, "fuji-yurari").source = "https://www.example-onsen-guide.com/yurari"; }), 1, /^NG  .*(sources\(公式の一覧\)に登録されていない)/m],
  ["データ:写真の項目を足すと不合格", "check_data.mjs", (d) => data(d, (j) => { fac(j, "kinosaki-ichinoyu").photo = "https://example.com/a.jpg"; }), 1, /^NG  .*(決まりに無い項目|画像)/m],
  ["データ:決まりに無い扱い(maybe)を入れると不合格", "check_data.mjs", (d) => data(d, (j) => { fac(j, "beppu-takegawara").tattoo = "maybe"; }), 1, /^NG  .*(タトゥーの扱いが不正)/m],
  ["データ:未確認なのに「Tattoos are welcome」と書くと不合格", "check_data.mjs", (d) => data(d, (j) => { fac(j, "beppu-takegawara").tattoo = "unverified"; fac(j, "beppu-takegawara").note_en = "Tattoos are welcome."; }), 1, /^NG  .*(未確認なのに)/m],
  ["データ:公式ページを丸写しのような長文にすると不合格", "check_data.mjs", (d) => data(d, (j) => { fac(j, "tokyo-koganeyu").note_en = "x".repeat(300); }), 1, /^NG  .*(長すぎる)/m],
  ["表示:「未確認」を OK として見せる改造をすると不合格", "check_status.mjs", (d) => edit(A(d, "src/status.js"), (s) => s.replace('unverified: { key: "statusUnverified", color: "#616161", icon: "?" }', 'unverified: { key: "statusOk", color: "#2E7D32", icon: "✓" }')), 1, /^NG  .*(「未確認」は OK の表示にならない)/m],
  ["表示:知らない値を OK 扱いにすると不合格", "check_status.mjs", (d) => edit(A(d, "src/status.js"), (s) => s.replace(": STATUS.unverified);", ": STATUS.ok);")), 1, /^NG  .*(知らない値)/m],
  ["表示:絞り込みを tattoo の値で直接比べると不合格", "check_status.mjs", (d) => edit(A(d, "App.js"), (s) => s.replace("(!onlyOk || isTattooOk(f))", '(!onlyOk || f.tattoo !== "ng")')), 1, /^NG  .*(statusOf \/ isTattooOk)/m],
  ["言い切り:泉質の説明に「This spring cures eczema」を入れると不合格", "check_wording.mjs", (d) => edit(A(d, "src/data/springs.json"), (s) => s.replace("Usually clear and mild.", "Usually clear and mild. This spring cures eczema.")), 1, /^NG  .*(泉質の説明)/m],
  ["言い切り:日本語の画面に「必ず入れます」を入れると不合格", "check_wording.mjs", (d) => edit(A(d, "src/i18n.js"), (s) => s.replace('statusOk: "タトゥーOK",', 'statusOk: "必ず入れます",')), 1, /^NG  .*(画面の文言\(ja\))/m],
  ["言い切り:利用規約に「We guarantee entry」を入れると不合格", "check_wording.mjs", (d) => edit(path.join(d, "legal/terms.html"), (s) => s.replace("<h2>The facility decides</h2>", "<h2>The facility decides</h2><p>We guarantee entry.</p>")), 1, /^NG  .*(legal\/terms\.html)/m],
  ["7言語:韓国語の文言を1つ消すと不合格", "check_i18n.mjs", (d) => edit(A(d, "src/i18n.js"), (s) => s.replace('    stop: "정지",\n', "")), 1, /^NG  .*(ko:抜けがない)/m],
  ["7言語:フランス語を英語のまま残すと不合格", "check_i18n.mjs", (d) => edit(A(d, "src/i18n.js"), (s) => s.replace('back: "Retour"', 'back: "Back"')), 1, /^NG  .*(fr:英語のまま)/m],
  ["中身:泉質の適応症を1つ足すと不合格(環境省の表と違う)", "check_content.mjs", (d) => edit(A(d, "src/data/springs.json"), (s) => s.replace('"Insomnia",', '"Insomnia",\n    "Hair loss",')), 1, /^NG  .*(環境省の表と同じ)/m],
  ["中身:有料のカード(貸切風呂)を無料にすると不合格", "check_content.mjs", (d) => edit(A(d, "src/data/cards.js"), (s) => s.replace('{ id: "private", free: false', '{ id: "private", free: true')), 1, /^NG  .*(無料のカード)/m],
  ["中身:入浴の作法のスペイン語を1つ消すと不合格", "check_content.mjs", (d) => edit(A(d, "src/data/etiquette.js"), (s) => s.replace('    es: "Recoge el pelo largo para que no toque el agua.",\n', "")), 1, /^NG  .*(es が全手順にある)/m],
  ["app.json:位置の許可を足すと不合格", "check_app_json.mjs", (d) => edit(A(d, "app.json"), (s) => s.replace('"ITSAppUsesNonExemptEncryption": false,', '"ITSAppUsesNonExemptEncryption": false,\n        "NSLocationWhenInUseUsageDescription": "location",')), 1, /^NG  .*(許可)/m],
  ["app.json:bundleIdentifier を変えると不合格", "check_app_json.mjs", (d) => edit(A(d, "app.json"), (s) => s.replace("jp.co.ryuride.onsen", "com.example.x")), 1, /^NG  .*(bundleIdentifier)/m],
  ["規約:プライバシーポリシーの問い合わせ先を別の宛先にすると不合格", "check_legal.mjs", (d) => edit(path.join(d, "legal/privacy.html"), (s) => s.replaceAll("mailto:info@ryuride.co.jp", "mailto:" + "akimoto" + "@ryuride.co.jp")), 1, /^NG  .*(問い合わせ先|宛先)/m],
  ["規約:特定商取引法の表記から運営責任者を消すと不合格", "check_legal.mjs", (d) => edit(path.join(d, "legal/tokushoho.html"), (s) => s.replace("<tr><th>運営責任者</th><td>穐本源法</td></tr>", "")), 1, /^NG  .*(運営責任者)/m],
  ["規約:簡体字の節を丸ごと消すと不合格", "check_legal.mjs", (d) => edit(path.join(d, "legal/privacy.html"), (s) => s.replace(/<section id="zh-Hans" lang="zh-Hans">[\s\S]*?<\/section>/, "")), 1, /^NG  .*(zh-Hans の節がある)/m],
  ["買い切り:鍵(appl_…)を書くと不合格", "check_features.mjs", (d) => edit(A(d, "src/purchases.js"), (s) => s.replace('RC_KEYS = { ios: ""', 'RC_KEYS = { ios: "appl_ABCDEF123456"')), 1, /^NG  .*(鍵)/m],
  ["買い切り:外へ送る処理(fetch)を足すと不合格", "check_features.mjs", (d) => edit(A(d, "App.js"), (s) => s.replace("export default function App() {", 'fetch("https://example.com/log");\nexport default function App() {')), 1, /^NG  .*(外へ送る処理)/m],
  ["買い切り:「情報が古い」の宛先を変えると不合格", "check_features.mjs", (d) => edit(A(d, "src/config.js"), (s) => s.replace('CONTACT_EMAIL = "info@ryuride.co.jp"', 'CONTACT_EMAIL = "test@example.com"')), 1, /^NG  .*(info@ryuride\.co\.jp)/m],
  ["構文:App.js の書き方を壊すと不合格", "check_syntax.mjs", (d) => edit(A(d, "App.js"), (s) => s.replace("export default function App() {", "export default function App() {{")), 1, /^NG  .*(App.js の構文)/m],
];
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
