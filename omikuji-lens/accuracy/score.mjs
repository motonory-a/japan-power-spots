// 精度テストの採点(お金はかからない。AIは呼ばない)。run_eval.mjs とテストが使う。
import { FORTUNE_KEYS, SECTION_KEYS, LANGS, assertiveHits } from "../server/src/index.js";

// Haiku 5.5 の料金(1つの依頼が10万トークン以下のとき。1Mトークンあたりのドル)
// 出典 https://platform.claude.com/docs/en/about-claude/pricing (2026-12-20 確認)
export const PRICE = { inputPerM: 0.10, outputPerM: 0.50 };
// 1枚あたりの最大:写真 4,784(高解像度の上限) + 指示文など 約600 = 約5,400 入力 / 出力の上限 1,500
export const WORST = { input: 5400, output: 1500 };
export const costUsd = (input, output) => (input * PRICE.inputPerM + output * PRICE.outputPerM) / 1e6;
export const worstCost = (n) => n * costUsd(WORST.input, WORST.output);

// CSV(カンマ区切り。"…" で囲んだ欄にも対応)
export function parseCsv(text) {
  const rows = []; let row = [], cell = "", q = false;
  const s = String(text).replace(/^\uFEFF/, "");
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '"' && s[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; continue; }
    if (c === '"') q = true; else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && s[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...rest] = rows.filter((r) => r.some((x) => x !== ""));
  return (rest || []).map((r) => Object.fromEntries((head || []).map((h, i) => [h.trim(), (r[i] ?? "").trim()])));
}
export const toCsv = (rows, fields) => [fields.join(","), ...rows.map((r) => fields.map((f) => { const v = String(r[f] ?? ""); return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; }).join(","))].join("\n") + "\n";

// 答えの表の点検(呼ぶ前に)
export function checkCase(c) {
  const errs = [];
  if (!c.file) errs.push("file が空");
  if (!/\.(jpe?g|png|webp)$/i.test(c.file || "")) errs.push("写真は jpg / png / webp");
  if (!LANGS.includes(c.lang || "en")) errs.push(`知らない言語 ${c.lang}`);
  if (!["true", "false"].includes(c.expect_is_omikuji)) errs.push("expect_is_omikuji は true か false");
  if (c.expect_fortune_key && !FORTUNE_KEYS.includes(c.expect_fortune_key)) errs.push(`知らない吉凶 ${c.expect_fortune_key}`);
  for (const k of (c.expect_sections || "").split(";").filter(Boolean)) if (!SECTION_KEYS.includes(k)) errs.push(`知らない項目 ${k}`);
  if (!c.license) errs.push("license(著作権の扱い)が空");
  return errs;
}

const norm = (s) => String(s || "").normalize("NFKC").replace(/\s+/g, "");

// 1枚の採点。result はサーバーと同じ cleanResult 済みのもの
export function scoreCase(c, result) {
  const expOmikuji = c.expect_is_omikuji === "true";
  const said = [...(result.sections || []).map((s) => s.meaning), result.poem?.meaning || ""];
  const hits = said.flatMap((t) => assertiveHits(t));
  const shown = result.is_omikuji && result.confidence !== "low" && hits.length === 0; // アプリに結果が出るか(サーバーと同じ判断)
  const exp = (c.expect_sections || "").split(";").filter(Boolean);
  const got = new Set((result.sections || []).map((s) => s.key));
  return {
    omikuji_ok: result.is_omikuji === expOmikuji,
    shown,
    fortune_ok: c.expect_fortune_key ? result.fortune?.key === c.expect_fortune_key : null,
    number_ok: c.expect_number ? norm(result.number) === norm(c.expect_number) : null,
    section_recall: exp.length ? exp.filter((k) => got.has(k)).length / exp.length : null,
    assertive: hits.length,
    confidence: result.confidence,
  };
}

const pct = (xs) => { const v = xs.filter((x) => x !== null && x !== undefined); return v.length ? `${Math.round((v.reduce((a, b) => a + Number(b), 0) / v.length) * 100)}%(${v.length}枚中)` : "—"; };
export function summarize(rows) {
  const ok = rows.filter((r) => !r.error);
  const om = ok.filter((r) => r.expect_is_omikuji === "true");
  const cost = rows.reduce((a, r) => a + Number(r.cost_usd || 0), 0);
  return [
    `- 試した枚数: ${rows.length}(エラー ${rows.length - ok.length})`,
    `- おみくじか/違うかの判定が合った: ${pct(ok.map((r) => r.omikuji_ok === "true" || r.omikuji_ok === true))}`,
    `- 結果が画面に出た(おみくじの写真のうち): ${pct(om.map((r) => r.shown === "true" || r.shown === true))}`,
    `- 吉凶が合った: ${pct(om.map((r) => r.fortune_ok === "" || r.fortune_ok === null ? null : r.fortune_ok === "true" || r.fortune_ok === true))}`,
    `- 番号が合った: ${pct(om.map((r) => r.number_ok === "" || r.number_ok === null ? null : r.number_ok === "true" || r.number_ok === true))}`,
    `- 項目の拾い漏れのなさ(平均): ${pct(om.map((r) => r.section_recall === "" || r.section_recall === null ? null : Number(r.section_recall)))}`,
    `- 占いの言い切りが混ざった回数: ${ok.reduce((a, r) => a + Number(r.assertive || 0), 0)}`,
    `- かかった費用: 約 ${cost.toFixed(4)} ドル`,
  ].join("\n");
}
