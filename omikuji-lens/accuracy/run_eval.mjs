// 「50枚の写真で精度を試す」テストの実行と記録。
//   node run_eval.mjs              … 下見だけ(AIは呼ばない・お金はかからない)。答えの表と写真を点検し、最大の費用を出す
//   ANTHROPIC_API_KEY=… node run_eval.mjs --live --yes-spend   … 本当にAIを呼ぶ(お金がかかる。代表の許可を取ってから)
// 結果は results/日時.csv と results/日時.md に残る。サーバーと同じ指示文・同じ整え方・同じ「言い切り」の点検を使う。
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { PROMPT, cleanResult, MODEL_DEFAULT, MAX_TOKENS } from "../server/src/index.js";
import { parseCsv, toCsv, checkCase, scoreCase, summarize, costUsd, worstCost } from "./score.mjs";

const HERE = process.env.OL_EVAL_ROOT ? path.resolve(process.env.OL_EVAL_ROOT) : path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const live = args.includes("--live"), yes = args.includes("--yes-spend");
const MAX_CASES = 60; // 打ち間違いで大量に呼ばないための上限
const MAX_BYTES = 1572864;

const casesFile = path.join(HERE, "cases.csv");
if (!fs.existsSync(casesFile)) { console.log("NG  cases.csv がありません。photos.py で写真と答えを用意してください(README.md)"); process.exit(1); }
const cases = parseCsv(fs.readFileSync(casesFile, "utf8"));
let bad = 0;
for (const c of cases) {
  const errs = checkCase(c);
  const f = path.join(HERE, "photos", c.file || "");
  if (!fs.existsSync(f)) errs.push("写真が photos/ にない");
  else if (fs.statSync(f).size > MAX_BYTES) errs.push("1.5MB を超えている(photos.py prepare で縮める)");
  if (errs.length) { bad++; console.log(`NG  ${c.file}: ${errs.join(" / ")}`); }
}
const om = cases.filter((c) => c.expect_is_omikuji === "true").length;
console.log(`\n枚数 ${cases.length}(おみくじ ${om} / おみくじでない ${cases.length - om})、問題のある行 ${bad}`);
console.log(`最大の費用の目安: ${worstCost(cases.length).toFixed(3)} ドル(1枚 最大 ${worstCost(1).toFixed(5)} ドル)`);
if (bad) process.exit(1);
if (cases.length > MAX_CASES) { console.log(`NG  一度に試せるのは ${MAX_CASES} 枚まで`); process.exit(1); }
if (!live) { console.log("\n下見だけで終わりました(AIは呼んでいません)。本番は --live --yes-spend をつけて、代表の許可を取ってから。"); process.exit(0); }
if (!yes) { console.log("NG  お金がかかるので --yes-spend も必要です"); process.exit(1); }
if (!process.env.ANTHROPIC_API_KEY) { console.log("NG  ANTHROPIC_API_KEY が入っていません"); process.exit(1); }

const rows = [];
for (const c of cases) {
  const lang = c.lang || "en";
  const file = path.join(HERE, "photos", c.file);
  const mime = /\.png$/i.test(file) ? "image/png" : /\.webp$/i.test(file) ? "image/webp" : "image/jpeg";
  const t0 = Date.now(); const row = { file: c.file, lang, expect_is_omikuji: c.expect_is_omikuji };
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": process.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: process.env.MODEL || MODEL_DEFAULT, max_tokens: MAX_TOKENS, system: PROMPT(lang),
        messages: [{ role: "user", content: [{ type: "image", source: { type: "base64", media_type: mime, data: fs.readFileSync(file).toString("base64") } }, { type: "text", text: "Read this omikuji and return the JSON." }] }] }),
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`AI ${res.status}`);
    const text = (d.content || []).filter((x) => x.type === "text").map((x) => x.text).join("");
    const a = text.indexOf("{"), b = text.lastIndexOf("}");
    const result = cleanResult(a >= 0 && b > a ? JSON.parse(text.slice(a, b + 1)) : null);
    const sc = scoreCase(c, result);
    const inT = d.usage?.input_tokens || 0, outT = d.usage?.output_tokens || 0;
    Object.assign(row, sc, { got_fortune: result.fortune.key || "", got_number: result.number, input_tokens: inT, output_tokens: outT, cost_usd: costUsd(inT, outT).toFixed(6) });
  } catch (e) { row.error = String(e.message || e).slice(0, 80); }
  row.ms = Date.now() - t0; rows.push(row);
  console.log(`${row.error ? "NG " : "済 "} ${c.file} ${row.error || `吉凶 ${row.fortune_ok} 番号 ${row.number_ok}`}`);
}
const stamp = new Date().toISOString().replace(/[-:]/g, "").replace("T", "-").slice(0, 15);
fs.mkdirSync(path.join(HERE, "results"), { recursive: true });
const F = ["file", "lang", "expect_is_omikuji", "omikuji_ok", "shown", "fortune_ok", "got_fortune", "number_ok", "got_number", "section_recall", "assertive", "confidence", "input_tokens", "output_tokens", "cost_usd", "ms", "error"];
fs.writeFileSync(path.join(HERE, "results", `${stamp}.csv`), toCsv(rows, F));
const md = `# Omikuji Lens 精度テストの結果 ${stamp}\n\nモデル: ${process.env.MODEL || MODEL_DEFAULT}\n\n${summarize(rows)}\n`;
fs.writeFileSync(path.join(HERE, "results", `${stamp}.md`), md);
console.log("\n" + md);
