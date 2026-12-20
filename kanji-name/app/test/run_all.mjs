// テストを全部まとめて実行する。 node test/run_all.mjs (または npm test)
import { spawnSync } from "child_process";
import path from "path";
const dir = path.dirname(new URL(import.meta.url).pathname);
const runs = [
  ["漢字の辞書(常用・人名用だけ・悪い字なし・読みと意味は辞書どおり)", "check_dict.mjs"],
  ["名前→漢字(120件以上の名前で必ず3案・全部が実在の字と意味)", "check_engine.mjs"],
  ["言い切りの禁止(画面・説明・規約、各言語)", "check_wording.mjs"],
  ["画面の文言の7言語", "check_i18n.mjs"],
  ["アイコン・app.json", "check_app_json.mjs"],
  ["許可の説明文(写真に保存)の7言語", "check_locales.mjs"],
  ["プライバシーポリシー・利用規約・問い合わせ先", "check_legal.mjs"],
  ["筆文字フォント(全漢字が入っているか・ライセンス)", "check_font.mjs"],
  ["買い切り・鍵なし・通信なし", "check_features.mjs"],
  ["ストア文言の下書き(7言語・名前 Zen Name・副題・文字数)", "check_store.mjs"],
  ["古い名前(仮の名前)が残っていない", "check_name.mjs"],
  ["見た目の決まり(DESIGN.md)とコードの色", "check_design.mjs"],
  ["構文チェック", "check_syntax.mjs"],
  ["本番ビルド前の点検", "check_release.mjs"],
  ["わざと壊して不合格になるか", "check_breakage.mjs"],
];
let ok = true; const lines = [];
for (const [name, f] of runs) {
  const r = spawnSync(process.execPath, ["--no-warnings", path.join(dir, f)], { encoding: "utf8", env: process.env });
  const out = (r.stdout || "") + (r.stderr || "");
  const n = (out.match(/^OK  /gm) || []).length, ng = (out.match(/^NG  /gm) || []).length;
  const pass = r.status === 0; ok &&= pass;
  lines.push(`${pass ? "合格  " : "不合格"} ${name}(OK ${n} / NG ${ng})`);
  if (!pass || process.env.VERBOSE) console.log(`\n===== ${name} =====\n` + out);
}
console.log("\n" + lines.join("\n"));
console.log(ok ? "\n全部合格" : "\n不合格あり(マージしないこと)");
process.exit(ok ? 0 : 1);
