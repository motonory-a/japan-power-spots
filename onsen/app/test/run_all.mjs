// テストを全部まとめて実行する。 node test/run_all.mjs (または npm test)
import { spawnSync } from "child_process";
import path from "path";
const dir = path.dirname(new URL(import.meta.url).pathname);
const runs = [
  ["地図一覧と営業時間・料金の出典日", "check_directory.mjs"],
  ["英語の時間・休業・料金", "check_english.mjs"],
  ["温泉の2つの掲載範囲と例外", "check_duet.mjs"],
  ["施設検索・保存・地図", "check_places.mjs"],
  ["施設データ(全件に公式の出典と確認日・推測で埋めない・写真なし・形)", "check_data.mjs"],
  ["タトゥーの表示(「未確認」を OK と見せない)", "check_status.mjs"],
  ["効能・情報の言い切りの禁止(画面・データ・規約、各言語)", "check_wording.mjs"],
  ["画面の文言の7言語", "check_i18n.mjs"],
  ["受付カード・読み上げ・入浴の作法・泉質の中身", "check_content.mjs"],
  ["app.json(bundleId・許可を聞かない・アイコンは dot 待ち)", "check_app_json.mjs"],
  ["ホーム画面の名前の7言語(Expo の最終設定)", "check_locales.mjs"],
  ["プライバシーポリシー・利用規約・特定商取引法の表記(下書き)", "check_legal.mjs"],
  ["買い切り・鍵なし・通信なし・AIなし・地図とメールは外のアプリ", "check_features.mjs"],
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
