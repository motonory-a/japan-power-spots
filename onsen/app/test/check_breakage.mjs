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
  fs.cpSync(path.join(BASE, "data"), path.join(dir, "data"), { recursive: true });
  fs.copyFileSync(path.join(BASE, "README.md"), path.join(dir, "README.md"));
  fs.cpSync(APP, path.join(dir, "app"), { recursive: true, filter: (s) => !s.includes("node_modules") });
  if (fs.existsSync(path.join(APP, "node_modules"))) fs.symlinkSync(path.join(APP, "node_modules"), path.join(dir, "app/node_modules"), "dir");
  return dir;
};
const edit = (file, fn) => { const s = fs.readFileSync(file, "utf8"); const t = fn(s); if (t === s) throw new Error(`壊せなかった(置きかえる文字が見つからない): ${file}`); fs.writeFileSync(file, t); };
// 層を書き換える(B・C はアプリ用の写しも同じに書き換えて、「写しが違う」以外の点検で落ちることを確かめる)
const json = (f, fn) => { const j = JSON.parse(fs.readFileSync(f, "utf8")); fn(j); fs.writeFileSync(f, JSON.stringify(j, null, 1) + "\n"); };
const data = (d, fn) => { for (const f of ["data/b/official.json", "app/src/data/official.json"]) json(path.join(d, f), fn); };
const layerA = (d, fn) => json(path.join(d, "data/a/places_a.json"), fn);
const layerC = (d, fn) => { for (const f of ["data/c/reports.json", "app/src/data/reports.json"]) json(path.join(d, f), fn); };
const fac = (j, id) => j.entries.find((x) => x.legacy_id === id);
const run = (script, dir) => spawnSync(process.execPath, ["--no-warnings", path.join(HERE, script)], { env: { ...process.env, OR_APP_ROOT: path.join(dir, "app") }, encoding: "utf8" });
const A = (d, f) => path.join(d, "app", f);

const CASES = [
  ["データ:壊していない写しは合格する(比べるための基準)", "check_data.mjs", () => {}, 0],
  ["データ:出典URLを消すと不合格", "check_data.mjs", (d) => data(d, (j) => { fac(j, "tokyo-daikokuyu").source = ""; }), 1, /^NG  .*(出典)/m],
  ["データ:最終確認日を消すと不合格", "check_data.mjs", (d) => data(d, (j) => { delete fac(j, "hakone-tenzan").checked; }), 1, /^NG  .*(最終確認日)/m],
  ["データ:最終確認日を未来にすると不合格", "check_data.mjs", (d) => data(d, (j) => { fac(j, "hakone-tenzan").checked = "2099-01-01"; }), 1, /^NG  .*(未来)/m],
  ["データ:出典を個人ブログ(ameblo)にすると不合格", "check_data.mjs", (d) => data(d, (j) => { j.sources["ameblo.jp"] = { publisher: "someone's blog", kind: "facility" }; fac(j, "fuji-yurari").source = "https://ameblo.jp/x/entry-1.html"; }), 1, /^NG  .*(口コミ・ブログ)/m],
  ["データ:公式の一覧に無い場所を出典にすると不合格", "check_data.mjs", (d) => data(d, (j) => { fac(j, "fuji-yurari").source = "https://www.example-onsen-guide.com/yurari"; }), 1, /^NG  .*(sources\(公式の一覧\)に登録されていない)/m],
  ["データ:写真の項目を足すと不合格", "check_data.mjs", (d) => data(d, (j) => { fac(j, "kinosaki-ichinoyu").photo = "https://example.com/a.jpg"; }), 1, /^NG  .*(決まりに無い項目)/m],
  ["データ:決まりに無い扱い(maybe)を入れると不合格", "check_data.mjs", (d) => data(d, (j) => { fac(j, "beppu-takegawara").tattoo = "maybe"; }), 1, /^NG  .*(タトゥーの扱いが不正)/m],
  ["データ:未確認なのに「Tattoos are welcome」と書くと不合格", "check_data.mjs", (d) => data(d, (j) => { fac(j, "beppu-takegawara").note_en = "Tattoos are welcome."; }), 1, /^NG  .*(未確認なのに)/m],
  ["データ:公式ページを丸写しのような長文にすると不合格", "check_data.mjs", (d) => data(d, (j) => { fac(j, "tokyo-koganeyu").note_en = "x".repeat(300); }), 1, /^NG  .*(長すぎる)/m],
  ["データ:日本語の説明を消すと不合格(日英そろえる)", "check_data.mjs", (d) => data(d, (j) => { fac(j, "tokyo-koganeyu").note_ja = ""; }), 1, /^NG  .*(説明\(日本語\)が無い)/m],
  ["層B:OSM を出典にすると不合格(B は OSM から取らない)", "check_data.mjs", (d) => data(d, (j) => { j.sources["www.openstreetmap.org"] = { publisher: "OpenStreetMap", kind: "tourism_official" }; fac(j, "fuji-yurari").source = "https://www.openstreetmap.org/node/1"; }), 1, /^NG  .*(OSM は出典にできない|OSM)/m],
  ["層B:OSM の項目(tags)を混ぜると不合格", "check_data.mjs", (d) => data(d, (j) => { fac(j, "fuji-yurari").tags = { tattoo: "no" }; }), 1, /^NG  .*(決まりに無い項目「tags」|OSM の項目)/m],
  ["OSM 取得:壊していない写しは合格する(比べるための基準)", "check_osm_fetch.mjs", () => {}, 0],
  ["OSM 取得:やり直しをやめると不合格", "check_osm_fetch.mjs", (d) => edit(A(d, "scripts/osm_fetch.mjs"), (s) => s.replace("WAITS_MS = [30000, 60000, 120000, 240000]", "WAITS_MS = []")), 1, /^NG  .*(やり直し|3回目で取れる)/m],
  ["OSM 取得:取り終えた区切りを飛ばさないようにすると不合格", "check_osm_fetch.mjs", (d) => edit(A(d, "scripts/osm_fetch.mjs"), (s) => s.replace("tiles.filter((t) => !part.tiles[t.id]?.done)", "tiles")), 1, /^NG  .*(2回取りに行かない|終わっていない区切りだけ)/m],
  ["OSM 取得:区切りの境目の重なりを除かないと不合格", "check_osm_fetch.mjs", (d) => edit(A(d, "scripts/osm_fetch.mjs"), (s) => s.replace("if (seen.has(r.osm)) continue;", "")), 1, /^NG  .*(1回だけ数える)/m],
  ["OSM 取得:タトゥーの項目を落とさないと不合格", "check_osm_fetch.mjs", (d) => edit(A(d, "scripts/osm_fetch.mjs"), (s) => s.replace("tags: keepTags(tags) });", "tags });")), 1, /^NG  .*(タトゥー)/m],
  ["OSM 取得:本家のサーバー(商用アプリは規約に合わない)を足すと不合格", "check_osm_fetch.mjs", (d) => edit(A(d, "scripts/osm_fetch.mjs"), (s) => s.replace('"https://overpass.private.coffee/api/interpreter",', '"https://overpass.private.coffee/api/interpreter", "https://overpass-api.de/api/interpreter",')), 1, /^NG  .*(本家)/m],
  ["OSM 取得:出典の表示を消すと不合格", "check_osm_fetch.mjs", (d) => edit(A(d, "scripts/osm_fetch.mjs"), (s) => s.replace('attribution: "© OpenStreetMap contributors", ', "")), 1, /^NG  .*(出典)/m],
  ["層B:derived_from_osm を消すと不合格", "check_data.mjs", (d) => data(d, (j) => { delete j.derived_from_osm; }), 1, /^NG  .*(derived_from_osm)/m],
  ["層B:土台に無い施設番号につなぐと不合格", "check_data.mjs", (d) => data(d, (j) => { fac(j, "fuji-yurari").place = "OR999999"; }), 1, /^NG  .*(土台\(A\)に無い)/m],
  ["層A:土台にタトゥーの項目を足すと不合格", "check_data.mjs", (d) => layerA(d, (j) => { j.places[0].tattoo = "yes"; }), 1, /^NG  .*(タトゥーの情報が入っている|決まりに無い項目)/m],
  ["層A:ODbL の表示を消すと不合格", "check_data.mjs", (d) => layerA(d, (j) => { delete j.license; }), 1, /^NG  .*(ODbL)/m],
  ["層A:OSM の出典表示を消すと不合格", "check_data.mjs", (d) => layerA(d, (j) => { j.attribution = ""; }), 1, /^NG  .*(OSM の出典表示)/m],
  ["層A:施設番号を重ねると不合格", "check_data.mjs", (d) => layerA(d, (j) => { j.places[1].id = j.places[0].id; }), 1, /^NG  .*(重複)/m],
  ["層A:手で書き換える(作り直すと変わる)と不合格", "check_data.mjs", (d) => layerA(d, (j) => { j.places[0].name_en = "Hand edited"; }), 1, /^NG  .*(作り直した結果と同じ)/m],
  ["層C:報告に文章の項目を足すと不合格(件数と月だけ)", "check_data.mjs", (d) => layerC(d, (j) => { j.facilities.OR000001 = { months: { "2026-10": { asked_allowed: 1, covered_allowed: 0, redirected_private: 0, refused: 0 } }, comment: "とても親切" }; }), 1, /^NG  .*(決まりに無い項目「comment」)/m],
  ["層C:「受付で確認せず」の決まりを消すと不合格", "check_data.mjs", (d) => layerC(d, (j) => { j.rules.count_only_asked_at_desk = false; }), 1, /^NG  .*(受付で確認せずに入った)/m],
  ["表示:「未確認」を OK として見せる改造をすると不合格", "check_status.mjs", (d) => edit(A(d, "src/status.js"), (s) => s.replace('unverified: { key: "statusUnverified", color: "#757575", icon: "?" }', 'unverified: { key: "statusOk", color: "#2E7D32", icon: "✓" }')), 1, /^NG  .*(「未確認」は OK の表示にならない)/m],
  ["表示:知らない値を OK 扱いにすると不合格", "check_status.mjs", (d) => edit(A(d, "src/status.js"), (s) => s.replace(": STATUS.unverified);", ": STATUS.ok);")), 1, /^NG  .*(知らない値)/m],
  ["表示:絞り込みを tattoo の値で直接比べると不合格", "check_status.mjs", (d) => edit(A(d, "App.js"), (s) => s.replace("ok: (p) => isTattooOk(officialOf(p)),", 'ok: (p) => officialOf(p)?.tattoo !== "ng",')), 1, /^NG  .*(statusOf \/ isTattooOk)/m],
  ["表示:報告の枠を緑の塗りつぶしにすると不合格(公式と混ざる)", "check_status.mjs", (d) => edit(A(d, "App.js"), (s) => s.replace('backgroundColor: "transparent" },', 'backgroundColor: "#2E7D32" },')), 1, /^NG  .*(線だけの札)/m],
  ["表示:報告を公式より上に出すと不合格", "check_status.mjs", (d) => edit(A(d, "App.js"), (s) => s.replace('<Text style={s.h2}>{t(lang, "officialTitle")}</Text>', "").replace('<Text style={s.h2}>{t(lang, "reportsTitle")}</Text>', '<Text style={s.h2}>{t(lang, "reportsTitle")}</Text><Text style={s.h2}>{t(lang, "officialTitle")}</Text>')), 1, /^NG  .*(順)/m],
  ["報告:「受付で確認せず入った」を数えると不合格", "check_logic.mjs", (d) => edit(A(d, "scripts/aggregate_reports.mjs"), (s) => s.replace('if (r.asked_at_desk !== true) { skipped.not_asked++; continue; }', "")), 1, /^NG  .*(受付で確認せずに入った)/m],
  ["地図:印の数の上限を外すと不合格", "check_logic.mjs", (d) => edit(A(d, "src/map.js"), (s) => s.replace("export const MAX_MARKERS = 150;", "export const MAX_MARKERS = 100000;").replace("if (out.length <= room || n === 1)", "if (true)")), 1, /^NG  .*(印は)/m],
  ["言い切り:泉質の説明に「This spring cures eczema」を入れると不合格", "check_wording.mjs", (d) => edit(A(d, "src/data/springs.json"), (s) => s.replace("Usually clear and mild.", "Usually clear and mild. This spring cures eczema.")), 1, /^NG  .*(泉質の説明)/m],
  ["言い切り:日本語の画面に「必ず入れます」を入れると不合格", "check_wording.mjs", (d) => edit(A(d, "src/i18n.js"), (s) => s.replace('statusOk: "公式:タトゥーOK",', 'statusOk: "必ず入れます",')), 1, /^NG  .*(画面の文言\(ja\))/m],
  ["言い切り:日本語の画面に「完全版」を入れると不合格", "check_wording.mjs", (d) => edit(A(d, "src/i18n.js"), (s) => s.replace('unlockTitle: "買い切り",', 'unlockTitle: "完全版",')), 1, /^NG  .*(画面の文言\(ja\))/m],
  ["言い切り:英語の宣伝文に「every onsen in Japan」を入れると不合格", "check_wording.mjs", (d) => edit(A(d, "src/i18n.js"), (s) => s.replace('tagline: "Onsen, sento and foot baths in Japan:', 'tagline: "Every onsen in Japan:')), 1, /^NG  .*(画面の文言\(en\))/m],
  ["言い切り:公式の説明(日本語)に「効く」を入れると不合格", "check_wording.mjs", (d) => data(d, (j) => { fac(j, "tokyo-koganeyu").note_ja += "肌に効く湯です。"; }), 1, /^NG  .*(公式の説明)/m],
  ["言い切り:利用規約に「We guarantee entry」を入れると不合格", "check_wording.mjs", (d) => edit(path.join(d, "legal/terms.html"), (s) => s.replace("<h2>The facility decides</h2>", "<h2>The facility decides</h2><p>We guarantee entry.</p>")), 1, /^NG  .*(legal\/terms\.html)/m],
  ["日英:日本語の文言を1つ消すと不合格", "check_i18n.mjs", (d) => edit(A(d, "src/i18n.js"), (s) => s.replace('    reportsNone: "まだ報告はありません",\n', "")), 1, /^NG  .*(ja:英語と同じ)/m],
  ["日英:日本語を英語のまま残すと不合格", "check_i18n.mjs", (d) => edit(A(d, "src/i18n.js"), (s) => s.replace('tabMap: "地図",', 'tabMap: "Map",')), 1, /^NG  .*(ja:英語のまま)/m],
  ["ほかの言語:韓国語の前からある文言を消すと不合格", "check_i18n.mjs", (d) => edit(A(d, "src/i18n.js"), (s) => s.replace('    stop: "정지",\n', "")), 1, /^NG  .*(ko:前からある大事な文言)/m],
  ["ほかの言語:フランス語を英語のまま残すと不合格", "check_i18n.mjs", (d) => edit(A(d, "src/i18n.js"), (s) => s.replace('back: "Retour"', 'back: "Back"')), 1, /^NG  .*(fr:英語のまま)/m],
  ["中身:泉質の適応症を1つ足すと不合格(環境省の表と違う)", "check_content.mjs", (d) => edit(A(d, "src/data/springs.json"), (s) => s.replace('"Insomnia",', '"Insomnia",\n    "Hair loss",')), 1, /^NG  .*(環境省の表と同じ)/m],
  ["中身:泉質の日本語の説明を消すと不合格", "check_content.mjs", (d) => edit(A(d, "src/data/springs.json"), (s) => s.replace(/"about_ja": "[^"]*"/, '"about_ja": ""')), 1, /^NG  .*(泉質の説明に日本語)/m],
  ["中身:有料のカード(貸切風呂)を無料にすると不合格", "check_content.mjs", (d) => edit(A(d, "src/data/cards.js"), (s) => s.replace('{ id: "private", free: false', '{ id: "private", free: true')), 1, /^NG  .*(無料のカード)/m],
  ["中身:入浴の作法のスペイン語を1つ消すと不合格", "check_content.mjs", (d) => edit(A(d, "src/data/etiquette.js"), (s) => s.replace('    es: "Recoge el pelo largo para que no toque el agua.",\n', "")), 1, /^NG  .*(es が全手順にある)/m],
  ["app.json:位置の許可を足すと不合格", "check_app_json.mjs", (d) => edit(A(d, "app.json"), (s) => s.replace('"ITSAppUsesNonExemptEncryption": false,', '"ITSAppUsesNonExemptEncryption": false,\n        "NSLocationWhenInUseUsageDescription": "location",')), 1, /^NG  .*(許可)/m],
  ["app.json:bundleIdentifier を変えると不合格", "check_app_json.mjs", (d) => edit(A(d, "app.json"), (s) => s.replace("jp.co.ryuride.onsen", "com.example.x")), 1, /^NG  .*(bundleIdentifier)/m],
  ["規約:プライバシーポリシーの問い合わせ先を別の宛先にすると不合格", "check_legal.mjs", (d) => edit(path.join(d, "legal/privacy.html"), (s) => s.replaceAll("mailto:info@ryuride.co.jp", "mailto:" + "akimoto" + "@ryuride.co.jp")), 1, /^NG  .*(問い合わせ先|宛先)/m],
  ["規約:特定商取引法の表記から運営責任者を消すと不合格", "check_legal.mjs", (d) => edit(path.join(d, "legal/tokushoho.html"), (s) => s.replace("<tr><th>運営責任者</th><td>穐本源法</td></tr>", "")), 1, /^NG  .*(運営責任者)/m],
  ["規約:簡体字の節を丸ごと消すと不合格", "check_legal.mjs", (d) => edit(path.join(d, "legal/privacy.html"), (s) => s.replace(/<section id="zh-Hans" lang="zh-Hans">[\s\S]*?<\/section>/, "")), 1, /^NG  .*(zh-Hans の節がある)/m],
  ["規約:地図の画面(Apple への接続)の説明を消すと不合格", "check_legal.mjs", (d) => edit(path.join(d, "legal/privacy.html"), (s) => s.replace("<h2>Map screen</h2>", "<h2>Map</h2>").replace(/MapKit/g, "Map")), 1, /^NG  .*(地図の画面)/m],
  ["無料:絞り込みを無料にすると不合格", "check_features.mjs", (d) => edit(A(d, "src/config.js"), (s) => s.replace('export const FREE_FEATURES = ["map",', 'export const FREE_FEATURES = ["filters", "map",')), 1, /^NG  .*(買い切り:絞り込み)/m],
  ["無料:地図に鍵をかけると不合格", "check_features.mjs", (d) => edit(A(d, "src/config.js"), (s) => s.replace('export const FREE_FEATURES = ["map", ', "export const FREE_FEATURES = [")), 1, /^NG  .*(無料:地図)/m],
  ["無料:買っていない人に絞り込みを効かせると不合格", "check_features.mjs", (d) => edit(A(d, "App.js"), (s) => s.replace("if (paid && filter)", "if (filter)")), 1, /^NG  .*(買っていない人の絞り込み)/m],
  ["地図:OSM の出典を消すと不合格", "check_features.mjs", (d) => edit(A(d, "App.js"), (s) => s.replace("<Text style={s.creditText}>{OSM_CREDIT}</Text>", "<Text style={s.creditText}></Text>")), 1, /^NG  .*(OSM の出典)/m],
  ["地図:自分の位置を出すと不合格", "check_features.mjs", (d) => edit(A(d, "App.js"), (s) => s.replace("showsUserLocation={false}", "showsUserLocation")), 1, /^NG  .*(自分の位置)/m],
  ["買い切り:鍵(appl_…)を書くと不合格", "check_features.mjs", (d) => edit(A(d, "src/purchases.js"), (s) => s.replace('RC_KEYS = { ios: ""', 'RC_KEYS = { ios: "appl_ABCDEF123456"')), 1, /^NG  .*(鍵)/m],
  ["買い切り:外へ送る処理(fetch)を足すと不合格", "check_features.mjs", (d) => edit(A(d, "App.js"), (s) => s.replace("export default function App() {", 'fetch("https://example.com/log");\nexport default function App() {')), 1, /^NG  .*(外へ送る処理)/m],
  ["買い切り:「まちがいを知らせる」の宛先を変えると不合格", "check_features.mjs", (d) => edit(A(d, "src/config.js"), (s) => s.replace('CONTACT_EMAIL = "info@ryuride.co.jp"', 'CONTACT_EMAIL = "test@example.com"')), 1, /^NG  .*(info@ryuride\.co\.jp)/m],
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
