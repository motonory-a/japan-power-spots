// 入った人の報告(層C)の見せ方と、公式との組み合わせのひとこと(設計書 3-2・3-3・3-5、代表の決定 ④)。
// 決まり:
//  - 報告は「件数と時期」だけ。1件ずつの文章は出さない。報告に OK の色(緑)は使わない(線だけの札)。
//  - 「受付で確認せずに入った」報告は、入れた件数に数えない(集計の時点で除く。scripts/aggregate_reports.mjs)。
//  - 12か月より前は薄く、24か月より前は「古い報告」にたたんで見出しの件数に数えない。
//  - 「入れます」とは書かない。「報告があります」で止める。
import { monthsSince, statusOf, STATUS } from "./status.js";

export const RESULTS = ["asked_allowed", "covered_allowed", "redirected_private", "refused"];
// C の1施設分 → 画面に出す形
// 入力: { months: { "2026-08": { asked_allowed, covered_allowed, redirected_private, refused }, ... } }
export function summarize(entry, today = new Date()) {
  const empty = { total: 0, recent: 0, faded: 0, old: 0, from: null, to: null, counts: Object.fromEntries(RESULTS.map((r) => [r, 0])) };
  if (!entry || !entry.months) return empty;
  const s = { ...empty, counts: { ...empty.counts } };
  for (const [month, c] of Object.entries(entry.months).sort()) {
    const n = RESULTS.reduce((a, r) => a + (Number(c?.[r]) || 0), 0);
    if (!n) continue;
    const age = monthsSince(month, today);
    if (age > 24 || age < 0) { s.old += n; continue; }
    if (age >= 12) s.faded += n; else s.recent += n;
    s.total += n;
    s.from = s.from || month; s.to = month;
    for (const r of RESULTS) s.counts[r] += Number(c?.[r]) || 0;
  }
  return s;
}
const allowed = (s) => s.counts.asked_allowed + s.counts.covered_allowed;

// 公式と報告の組み合わせ → ひとことのキー(i18n の advice*)
export function adviceKey(official, s) {
  const st = statusOf(official);
  const ok = allowed(s) > 0, refused = s.counts.refused > 0;
  if (st === STATUS.ok) return refused ? "adviceOkButRefused" : ok ? "adviceOkAgree" : "adviceOk";
  if (st === STATUS.ng) return ok ? "adviceNgButAllowed" : "adviceNg";
  if (st === STATUS.cover || st === STATUS.private_only) return refused ? "adviceCondRefused" : "adviceCond";
  return ok ? "adviceUnverifiedAllowed" : "adviceUnverified";
}
// NG なのに入れた報告がある/未確認のときは、受付カード・シール・貸切の案内を一緒に出す(設計書 3-3)
export const needsDeskHelp = (key) => ["adviceNgButAllowed", "adviceNg", "adviceUnverified", "adviceUnverifiedAllowed", "adviceOkButRefused", "adviceCondRefused"].includes(key);
