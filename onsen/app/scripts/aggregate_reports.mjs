// 入った人の報告(1件ずつ。運営だけが持つ表)を、アプリに載せる集計(層C:件数と月だけ)に直す。
// 報告フォームは次の段階(代表の確認後)。ここでは「数え方の決まり」を先に固めておく(テストで確かめる)。
//   node scripts/aggregate_reports.mjs rows.json   … rows.json(運営の表を書き出したもの)から ../data/c/reports.json を作る
// 数え方の決まり(設計書 2-1・2-2、代表の決定 ③④):
//  - 載せるのは、AI 上司が確認して「採用」にしたものだけ(status === "adopted")。保留・却下は数えない。
//  - 施設の関係者の報告は数えない(staff === true)。
//  - 「受付で確認せずに入った」報告(asked_at_desk !== true)は、入れた件数に数えない(運営の参考だけ)。
//  - 「閉まっていた/無くなっていた」は報告の件数に入れず、closed として別に数える(2件で隠す候補。公式で確かめて確定)。
//  - 1件ずつの文章(言われたこと・大きさ・場所)は C に入れない。
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
export const RESULT_KEYS = { allowed: "asked_allowed", covered_allowed: "covered_allowed", redirected_private: "redirected_private", refused: "refused" };
const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

export function aggregate(rows, { today = new Date().toISOString().slice(0, 10) } = {}) {
  const facilities = {};
  const skipped = { not_adopted: 0, staff: 0, not_asked: 0, bad: 0 };
  for (const r of rows || []) {
    if (r?.status !== "adopted") { skipped.not_adopted++; continue; }
    if (r.staff === true) { skipped.staff++; continue; }
    if (!/^OR\d{6}$/.test(r.place || "") || !MONTH.test(r.month || "") || r.month > today.slice(0, 7)) { skipped.bad++; continue; }
    const f = (facilities[r.place] ||= { months: {}, closed: 0 });
    if (r.result === "closed") { f.closed++; continue; }
    const key = RESULT_KEYS[r.result];
    if (!key) { skipped.bad++; continue; }
    if (r.asked_at_desk !== true) { skipped.not_asked++; continue; }
    const m = (f.months[r.month] ||= { asked_allowed: 0, covered_allowed: 0, redirected_private: 0, refused: 0 });
    m[key]++;
  }
  for (const [id, f] of Object.entries(facilities)) if (!Object.keys(f.months).length && !f.closed) delete facilities[id];
  return { facilities, skipped };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const file = process.argv[2];
  if (!file) { console.log("使い方: node scripts/aggregate_reports.mjs rows.json"); process.exit(1); }
  const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../data/c/reports.json");
  const C = JSON.parse(fs.readFileSync(out, "utf8"));
  const r = aggregate(JSON.parse(fs.readFileSync(file, "utf8")));
  C.facilities = r.facilities; C.aggregated_at = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(out, JSON.stringify(C, null, 1) + "\n");
  console.log(`集計: ${Object.keys(r.facilities).length} 施設 / 数えなかったもの ${JSON.stringify(r.skipped)}`);
}
