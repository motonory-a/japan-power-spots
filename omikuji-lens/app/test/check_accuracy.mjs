// 「50枚で精度を試す」道具の点検。本物のAIもCommonsも呼ばない(偽物で確かめる)。 node test/check_accuracy.mjs
import fs from "fs";
import os from "os";
import path from "path";
import { spawnSync } from "child_process";
import { pathToFileURL } from "url";
import { base, checker } from "./_root.mjs";
const { check, done } = checker();
const ACC = base("accuracy");
const S = await import(pathToFileURL(path.join(ACC, "score.mjs")).href);
const C = await import(pathToFileURL(path.join(ACC, "commons_candidates.mjs")).href);

// 採点
const good = { is_omikuji: true, confidence: "high", fortune: { key: "suekichi" }, number: "第 二十三番", sections: [{ key: "wish", meaning: "The paper says the wish is granted." }, { key: "love", meaning: "x" }], poem: { meaning: "" } };
const c1 = { file: "a.jpg", lang: "en", license: "自作", expect_is_omikuji: "true", expect_fortune_key: "suekichi", expect_number: "第二十三番", expect_sections: "wish;love;travel;study" };
const s1 = S.scoreCase(c1, good);
check("採点:吉凶・番号(空白の違いは無視)が合えば正解", s1.fortune_ok === true && s1.number_ok === true && s1.shown === true);
check("採点:項目の拾い漏れのなさ(4つ中2つ=50%)", s1.section_recall === 0.5);
const s2 = S.scoreCase(c1, { ...good, sections: [{ key: "love", meaning: "You will definitely marry." }] });
check("採点:言い切りが混ざったら「画面に出ない」と数える(サーバーと同じ判断)", s2.assertive > 0 && s2.shown === false);
const s3 = S.scoreCase({ ...c1, expect_is_omikuji: "false", expect_fortune_key: "", expect_number: "", expect_sections: "" }, { is_omikuji: false, sections: [], poem: {} });
check("採点:おみくじでない写真を「違う」と言えたら正解", s3.omikuji_ok === true && s3.fortune_ok === null);
check("答えの表の点検:知らない吉凶・言語・ライセンス空を見つける", S.checkCase({ ...c1, expect_fortune_key: "superkichi", lang: "de", license: "" }).length === 3 && S.checkCase(c1).length === 0);
check("費用の計算:Haiku 5.5(入力 0.10 / 出力 0.50 ドル/100万)で1枚 最大 約0.0013ドル", Math.abs(S.worstCost(1) - 0.00129) < 1e-6 && Math.abs(S.worstCost(50) - 0.0645) < 1e-6);
check("CSV:カンマや引用符を含む欄も読み書きできる", S.parseCsv(S.toCsv([{ a: 'x,"y"', b: "z" }], ["a", "b"]))[0].a === 'x,"y"');

// Commons:PD / CC0 だけを選ぶ
const mk = (lic, short, mime = "image/jpeg") => ({ imageinfo: [{ mime, url: "u", thumburl: "t", descriptionurl: "d", extmetadata: { License: { value: lic }, LicenseShortName: { value: short }, Artist: { value: "<a>Someone</a>" } } }] });
const pages = { query: { pages: { 1: { title: "File:A.jpg", ...mk("cc0", "CC0") }, 2: { title: "File:B.jpg", ...mk("pd", "Public domain") }, 3: { title: "File:C.jpg", ...mk("cc-by-sa-4.0", "CC BY-SA 4.0") }, 4: { title: "File:D.jpg", ...mk("cc-by-2.0", "CC BY 2.0") }, 5: { title: "File:E.svg", ...mk("cc0", "CC0", "image/svg+xml") } } } };
const got = C.toCandidates(pages);
check("Commons:PD と CC0 だけが候補に残り、CC BY / BY-SA と写真以外は外れる", got.map((x) => x.title).join() === "File:A.jpg,File:B.jpg" && got[0].url === "t" && got[0].author === "Someone");

// 実行:下見はAIを呼ばず、本番は2つの合図と鍵がそろわないと動かない
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "omikuji-eval-"));
try {
  fs.mkdirSync(path.join(tmp, "photos"));
  fs.writeFileSync(path.join(tmp, "photos", "a.jpg"), Buffer.from("fakejpeg"));
  fs.writeFileSync(path.join(tmp, "photos", "b.jpg"), Buffer.from("fakejpeg"));
  fs.writeFileSync(path.join(tmp, "cases.csv"), S.toCsv([c1, { ...c1, file: "b.jpg", expect_is_omikuji: "false", expect_fortune_key: "", expect_number: "", expect_sections: "" }], Object.keys(c1)));
  const mock = path.join(tmp, "mock.mjs");
  fs.writeFileSync(mock, `let n=0; globalThis.fetch = async (u, o) => { n++; fs.appendFileSync(${JSON.stringify(path.join(tmp, "calls.txt"))}, String(u)+"\\n"); const b = JSON.parse(o.body); const text = JSON.stringify(${JSON.stringify(good)}); return new Response(JSON.stringify({ content: [{ type: "text", text }], usage: { input_tokens: 3000, output_tokens: 600 }, model: b.model }), { status: 200 }); }; import fs from "fs";`);
  const run = (args, env = {}) => spawnSync(process.execPath, ["--no-warnings", "--import", pathToFileURL(mock).href, path.join(ACC, "run_eval.mjs"), ...args], { env: { ...process.env, OL_EVAL_ROOT: tmp, ANTHROPIC_API_KEY: "", ...env }, encoding: "utf8" });
  const calls = () => (fs.existsSync(path.join(tmp, "calls.txt")) ? fs.readFileSync(path.join(tmp, "calls.txt"), "utf8").trim().split("\n").filter(Boolean).length : 0);
  const dry = run([]);
  check("下見(合図なし)は合格し、AIを1回も呼ばない", dry.status === 0 && calls() === 0 && /AIは呼んでいません/.test(dry.stdout));
  check("--live だけ(--yes-spend なし)では呼ばない", run(["--live"], { ANTHROPIC_API_KEY: "k" }).status === 1 && calls() === 0);
  check("鍵が無ければ呼ばない", run(["--live", "--yes-spend"]).status === 1 && calls() === 0);
  const lv = run(["--live", "--yes-spend"], { ANTHROPIC_API_KEY: "k" });
  const res = fs.existsSync(path.join(tmp, "results")) ? fs.readdirSync(path.join(tmp, "results")) : [];
  check("合図2つと鍵がそろえば、1枚1回だけ呼んで結果を CSV と md に残す", lv.status === 0 && calls() === 2 && res.some((f) => f.endsWith(".csv")) && res.some((f) => f.endsWith(".md")), `\n${lv.stdout}${lv.stderr}`);
  const csv = res.find((f) => f.endsWith(".csv")); const rows = csv ? S.parseCsv(fs.readFileSync(path.join(tmp, "results", csv), "utf8")) : [];
  check("記録に吉凶の正否・トークン数・費用が入る", rows.length === 2 && rows[0].fortune_ok === "true" && rows[0].input_tokens === "3000" && Number(rows[0].cost_usd) > 0);
  check("記録に写真の中身(base64)は入らない", !fs.readFileSync(path.join(tmp, "results", csv), "utf8").includes(Buffer.from("fakejpeg").toString("base64")));
  fs.writeFileSync(path.join(tmp, "cases.csv"), S.toCsv(Array.from({ length: 61 }, (_, i) => ({ ...c1, file: "a.jpg" })), Object.keys(c1)));
  const before = calls();
  check("一度に61枚以上は試さない(打ち間違いで大量に呼ばない)", run(["--live", "--yes-spend"], { ANTHROPIC_API_KEY: "k" }).status === 1 && calls() === before);
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
check("写真はリポジトリに入れない(.gitignore に photos/)", /^photos\/$/m.test(fs.readFileSync(path.join(ACC, ".gitignore"), "utf8")));
done();
