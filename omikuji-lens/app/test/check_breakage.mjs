// わざと壊した写しを作って、点検がちゃんと「不合格」を出すかを確かめる(点検そのものの点検)。 node test/check_breakage.mjs
// 本物のファイルには触らない。一時フォルダに写して壊す。
import fs from "fs";
import os from "os";
import path from "path";
import zlib from "zlib";
import { spawnSync } from "child_process";
import { APP, BASE, checker } from "./_root.mjs";
const { check, done } = checker();
const HERE = path.dirname(new URL(import.meta.url).pathname);

const copy = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "omikuji-break-"));
  for (const d of ["legal", "server"]) fs.cpSync(path.join(BASE, d), path.join(dir, d), { recursive: true, filter: (s) => !s.includes("node_modules") });
  fs.cpSync(APP, path.join(dir, "app"), { recursive: true, filter: (s) => !s.includes("node_modules") });
  // Expo の最終設定を読む点検(check_locales)のため、部品(node_modules)は本物を指すだけにする(写さない・壊さない)
  if (fs.existsSync(path.join(APP, "node_modules"))) fs.symlinkSync(path.join(APP, "node_modules"), path.join(dir, "app/node_modules"), "dir");
  return dir;
};
const edit = (file, fn) => fs.writeFileSync(file, fn(fs.readFileSync(file, "utf8")));
const run = (script, dir) => spawnSync(process.execPath, ["--no-warnings", path.join(HERE, script)], { env: { ...process.env, OL_APP_ROOT: path.join(dir, "app") }, encoding: "utf8" });
const runServer = (dir) => spawnSync(process.execPath, ["--no-warnings", path.join(dir, "server/test/run.mjs")], { encoding: "utf8" });

function whitePng() {
  const w = 1024, raw = Buffer.alloc(w * (w * 3 + 1), 255); for (let y = 0; y < w; y++) raw[y * (w * 3 + 1)] = 0;
  const crcT = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const ch = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const h = Buffer.alloc(13); h.writeUInt32BE(w, 0); h.writeUInt32BE(w, 4); h[8] = 8; h[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ch("IHDR", h), ch("IDAT", zlib.deflateSync(raw)), ch("IEND", Buffer.alloc(0))]);
}

const CASES = [
  ["壊していない写しは合格する(比べるための基準)", "check_app_json.mjs", () => {}, 0],
  ["app.json からアイコンの指定を消すと不合格", "check_app_json.mjs", (d) => edit(path.join(d, "app/app.json"), (s) => s.replace(/"icon": "\.\/assets\/icon\.png",\n/, "")), 1],
  ["アイコンを白い四角にすると不合格", "check_app_json.mjs", (d) => fs.writeFileSync(path.join(d, "app/assets/icon.png"), whitePng()), 1],
  ["bundleIdentifier を変えると不合格", "check_app_json.mjs", (d) => edit(path.join(d, "app/app.json"), (s) => s.replace("jp.co.ryuride.omikujilens", "com.example.x")), 1],
  ["韓国語の文言を1つ消すと不合格", "check_i18n.mjs", (d) => edit(path.join(d, "app/src/i18n.js"), (s) => s.replace(/    tagline: "신사에서[^\n]*\n/, "")), 1],
  ["スペイン語を英語のまま残すと不合格", "check_i18n.mjs", (d) => edit(path.join(d, "app/src/i18n.js"), (s) => s.replace('back: "Atrás"', 'back: "Back"')), 1],
  ["辞書のフランス語を1つ消すと不合格", "check_i18n.mjs", (d) => edit(path.join(d, "app/src/dict.js"), (s) => s.replace(', fr: "Grande bénédiction"', "")), 1],
  ["日本語に「必ず」を入れると不合格", "check_wording.mjs", (d) => edit(path.join(d, "app/src/i18n.js"), (s) => s.replace('tagline: "神社で引いたおみくじが分かる。"', 'tagline: "必ず当たるおみくじ。"')), 1],
  ["英語に「You will」を入れると不合格", "check_wording.mjs", (d) => edit(path.join(d, "app/src/dict.js"), (s) => s.replace('"What the paper says about love and relationships."', '"You will find love."')), 1],
  ["中国語に「一定會」を入れると不合格", "check_wording.mjs", (d) => edit(path.join(d, "app/src/i18n.js"), (s) => s.replace('tagline: "看懂你在神社抽到的御神籤。"', 'tagline: "一定會實現。"')), 1],
  ["同意なしで写真を送るように変えると不合格", "check_features.mjs", (d) => edit(path.join(d, "app/src/api.js"), (s) => s.replace('if (!consent) return { ok: false, reason: "no_consent", fallback: "manual" };', "")), 1],
  ["アプリにAIの鍵を書くと不合格", "check_features.mjs", (d) => edit(path.join(d, "app/src/config.js"), (s) => s + '\nexport const K = "sk-ant-xxxxxxxx";\n'), 1],
  ["作法の画面を飛ばすと不合格", "check_features.mjs", (d) => edit(path.join(d, "app/App.js"), (s) => s.replace('if (!mannersSeen) { setScreen("manners"); return; }', "")), 1],
  ["許可の説明文:壊していない写しは合格する(基準)", "check_locales.mjs", () => {}, 0],
  ["許可の説明文:フランス語のカメラの説明を消すと不合格", "check_locales.mjs", (d) => edit(path.join(d, "app/locales/fr.json"), (s) => s.replace(/\n    "NSCameraUsageDescription": "[^"]*",/, "")), 1],
  ["許可の説明文:韓国語の写真の説明を英語のまま残すと不合格", "check_locales.mjs", (d) => edit(path.join(d, "app/locales/ko.json"), (s) => s.replace(/"NSPhotoLibraryUsageDescription": "[^"]*"/, '"NSPhotoLibraryUsageDescription": "Used to choose a photo of your omikuji so the app can read it."')), 1],
  ["許可の説明文:locales から日本語を外すと不合格", "check_locales.mjs", (d) => edit(path.join(d, "app/app.json"), (s) => s.replace(/,\n      "ja": "\.\/locales\/ja\.json"/, "")), 1],
  ["許可の説明文:繁体字に簡体字を混ぜると不合格", "check_locales.mjs", (d) => edit(path.join(d, "app/locales/zh-Hant.json"), (s) => s.replace("讀取", "读取")), 1],
  ["許可の説明文:Face ID の許可(訳なし)が戻ると不合格", "check_locales.mjs", (d) => edit(path.join(d, "app/app.json"), (s) => s.replace('"faceIDPermission": false', '"faceIDPermission": "Allow $(PRODUCT_NAME) to access your Face ID biometric data."')), 1],
  ["ポリシー:壊していない写しは合格する(基準)", "check_privacy.mjs", () => {}, 0],
  ["ポリシー:スペイン語の「30日以内に削除」を消すと不合格", "check_privacy.mjs", (d) => edit(path.join(d, "legal/privacy.html"), (s) => s.replace("se eliminan automáticamente dentro de los 30 días", "se eliminan")), 1],
  ["ポリシー:韓国語の節を丸ごと消すと不合格", "check_privacy.mjs", (d) => edit(path.join(d, "legal/privacy.html"), (s) => s.replace(/<section id="ko" lang="ko">[\s\S]*?<\/section>/, "")), 1],
  ["ポリシー:問い合わせ先を別の宛先にすると不合格", "check_privacy.mjs", (d) => edit(path.join(d, "legal/privacy.html"), (s) => s.replace("mailto:info@ryuride.co.jp", "mailto:info@example.com")), 1],
  ["ポリシー:利用規約の問い合わせ先を古い宛先に戻すと不合格", "check_privacy.mjs", (d) => edit(path.join(d, "legal/terms.html"), (s) => s.replace(/info@ryuride\.co\.jp/g, "akimoto" + "@ryuride.co.jp")), 1],
  ["ポリシー:出典で確認できない「学習に使わない」を足すと不合格", "check_privacy.mjs", (d) => edit(path.join(d, "legal/privacy.html"), (s) => s.replace("<h2>Contact</h2>", "<p>Anthropic does not use API data for training.</p><h2>Contact</h2>")), 1],
  ["ポリシー:日本語の「保存しません」を消すと不合格", "check_privacy.mjs", (d) => edit(path.join(d, "legal/privacy.html"), (s) => s.replace("当社は写真を保存しません。", "")), 1],
  ["言い切り:日本語の許可の説明文に「必ず」を入れると不合格", "check_wording.mjs", (d) => edit(path.join(d, "app/locales/ja.json"), (s) => s.replace("おみくじを撮影して", "必ずおみくじを撮影して")), 1],
  ["App.js の書き方を壊すと不合格", "check_syntax.mjs", (d) => edit(path.join(d, "app/App.js"), (s) => s.replace("export default function App() {", "export default function App() {{")), 1],
];
for (const [name, script, breakIt, want] of CASES) {
  const dir = copy();
  try { breakIt(dir); const r = run(script, dir); check(name, (r.status === 0 ? 0 : 1) === want, `\n${r.stdout}${r.stderr}`); }
  finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
// サーバー:鍵が無いときの安全な止まり方を外すと、サーバーのテストが不合格になる
const SERVER = [
  ["サーバー:壊していない写しは合格する", () => {}, 0],
  ["サーバー:鍵が無いときの安全な止まり方を外すと不合格", (d) => edit(path.join(d, "server/src/index.js"), (s) => s.replace('if (!env.ANTHROPIC_API_KEY || !env.LIMITER) return json({ error: "not_ready", fallback: "manual" }, 503);', "")), 1],
  ["サーバー:写真を回数の記録係に渡すように変えると不合格", (d) => edit(path.join(d, "server/src/index.js"), (s) => s.replace('const g = await gate(env, "begin", { deviceId, paid, who: await who(request) });', 'const g = await gate(env, "begin", { deviceId, paid, who: await who(request), image });')), 1],
  ["サーバー:無料の上限を外すと不合格", (d) => edit(path.join(d, "server/src/index.js"), (s) => s.replace("if (st.left <= 0)", "if (false)")), 1],
  ["サーバー:読めなかった回を「AIを呼んだ回数」に数えないようにすると不合格", (d) => edit(path.join(d, "server/src/index.js"), (s) => s.replace("[kTry]: String(c.tries + 1), ", "")), 1],
  ["サーバー:全員合わせた1日の上限を外すと不合格", (d) => edit(path.join(d, "server/src/index.js"), (s) => s.replace("if (c.gAll >= L.AI_GLOBAL_PER_DAY)", "if (false)")), 1],
  ["サーバー:読めなかったときに枚数を戻さないと不合格", (d) => edit(path.join(d, "server/src/index.js"), (s) => s.replace("if (n > 0) await this.storage.put(k, String(n - 1));", "")), 1],
  ["サーバー:CORS の許可を付けると不合格", (d) => edit(path.join(d, "server/src/index.js"), (s) => s.replace('"x-content-type-options": "nosniff" };', '"x-content-type-options": "nosniff", "access-control-allow-origin": "*" };')), 1],
];
for (const [name, breakIt, want] of SERVER) {
  const dir = copy();
  try { breakIt(dir); const r = runServer(dir); check(name, (r.status === 0 ? 0 : 1) === want, `\n${r.stdout}${r.stderr}`); }
  finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
done();
