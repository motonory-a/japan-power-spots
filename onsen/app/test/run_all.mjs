// テストを全部まとめて実行する。 node test/run_all.mjs (または npm test)
import { spawnSync } from "child_process";
import path from "path";
const dir = path.dirname(new URL(import.meta.url).pathname);
const runs = [
  ["3つの層(A 土台・B 公式・C 報告)の形・B は OSM 由来でない・ODbL の表示", "check_data.mjs"],
  ["タトゥーの表示(「未確認」を OK と見せない・公式と報告を分ける)", "check_status.mjs"],
  ["OSM 取得(XML が返ったらやり直す・サーバーを切り替える・続きから再開・重複しない)", "check_osm_fetch.mjs"],
  ["地図の印(重くならない)・報告の数え方・公式と報告のひとこと", "check_logic.mjs"],
  ["言い切り・効能・「完全版」の禁止(画面・データ・規約、各言語)", "check_wording.mjs"],
  ["画面の文言(日英は完全対応・ほかの言語は今のまま)", "check_i18n.mjs"],
  ["受付カード・読み上げ・入浴の作法・泉質の中身", "check_content.mjs"],
  ["app.json(bundleId・許可を聞かない・アイコンは dot 待ち)", "check_app_json.mjs"],
  ["ホーム画面の名前の7言語(Expo の最終設定)", "check_locales.mjs"],
  ["プライバシーポリシー・利用規約・特定商取引法の表記(下書き)", "check_legal.mjs"],
  ["無料と買い切りの線引き・鍵なし・通信なし・AIなし・OSM の出典", "check_features.mjs"],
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
