// テストを全部まとめて実行する。 node test/run_all.mjs (または npm test)
// サーバーのテスト(本物のAIは呼ばない)も、ここから一緒に走らせる。
import { spawnSync } from "child_process";
import path from "path";
const dir = path.dirname(new URL(import.meta.url).pathname);
const runs = [
  ["アイコン・app.json", path.join(dir, "check_app_json.mjs")],
  ["全言語の翻訳の抜け", path.join(dir, "check_i18n.mjs")],
  ["許可の説明文(カメラ・写真)の7言語", path.join(dir, "check_locales.mjs")],
  ["プライバシーポリシーの7言語・30日・問い合わせ先", path.join(dir, "check_privacy.mjs")],
  ["占いの言い切りの禁止(各言語)", path.join(dir, "check_wording.mjs")],
  ["構文チェック", path.join(dir, "check_syntax.mjs")],
  ["同意・鍵・代替・作法・リンク", path.join(dir, "check_features.mjs")],
  ["本番の住所の差し替え・本番ビルド前の点検", path.join(dir, "check_release.mjs")],
  ["精度テストの道具(AIは呼ばない)", path.join(dir, "check_accuracy.mjs")],
  ["お守り(帳面・お知らせの予約と取り消し・画面の決まり)", path.join(dir, "check_omamori.mjs")],
  ["ストア文言の下書き(7言語・お守り・問い合わせ先・文字数)", path.join(dir, "check_store.mjs")],
  ["見た目の決まり(DESIGN.md)とコードの色", path.join(dir, "check_design.mjs")],
  ["サーバー(上限・鍵なし・写真を保存しない)", path.join(dir, "../../server/test/run.mjs")],
  ["わざと壊して不合格になるか", path.join(dir, "check_breakage.mjs")],
];
let ok = true; const lines = [];
for (const [name, f] of runs) {
  const r = spawnSync(process.execPath, ["--no-warnings", f], { encoding: "utf8" });
  const out = (r.stdout || "") + (r.stderr || "");
  const n = (out.match(/^OK  /gm) || []).length, ng = (out.match(/^NG  /gm) || []).length;
  const pass = r.status === 0; ok &&= pass;
  lines.push(`${pass ? "合格  " : "不合格"} ${name}(OK ${n} / NG ${ng})`);
  if (!pass || process.env.VERBOSE) console.log(`\n===== ${name} =====\n` + out);
}
console.log("\n" + lines.join("\n"));
console.log(ok ? "\n全部合格" : "\n不合格あり(マージしないこと)");
process.exit(ok ? 0 : 1);
