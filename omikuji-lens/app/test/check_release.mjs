// 本番の住所(API_URL)の差し替えと、本番ビルド前の点検を確かめる。 node test/check_release.mjs
// 本物のファイルは書き換えない(一時フォルダの写しで試す)。
import fs from "fs";
import os from "os";
import path from "path";
import { spawnSync } from "child_process";
import { APP, p, checker } from "./_root.mjs";
const { check, done } = checker();

// 1. 住所はアプリ全体で src/config.js の1か所だけ
const files = ["App.js", ...fs.readdirSync(p("src")).map((f) => "src/" + f)];
const urlLines = files.flatMap((f) => fs.readFileSync(p(f), "utf8").split("\n").map((l) => [f, l])).filter(([, l]) => /export const API_URL\b/.test(l));
check("API_URL を決めているのは src/config.js の1か所だけ", urlLines.length === 1 && urlLines[0][0] === "src/config.js");
const others = files.filter((f) => f !== "src/config.js").filter((f) => /workers\.dev|https:\/\/[^"'`\s]*\/(read|status)\b/.test(fs.readFileSync(p(f), "utf8")));
check("ほかのファイルにサーバーの住所を直接書いていない", others.length === 0, ` (${others.join(", ")})`);
check("今は仮の値(空)のまま(本番の住所はまだ無い)", /^export const API_URL = "";$/m.test(fs.readFileSync(p("src/config.js"), "utf8")));
const pkg = JSON.parse(fs.readFileSync(p("package.json"), "utf8"));
check("EAS のビルド前に本番の点検が自動で動く(eas-build-pre-install)", pkg.scripts?.["eas-build-pre-install"] === "node scripts/check_release.mjs");

// 2. 一時フォルダの写しで、差し替えと点検を試す
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "omikuji-release-"));
try {
  fs.cpSync(APP, tmp, { recursive: true, filter: (s) => !s.includes("node_modules") });
  const run = (script, args = [], env = {}) => spawnSync(process.execPath, [path.join(tmp, "scripts", script), ...args], { env: { ...process.env, OL_APP_ROOT: tmp, ...env }, encoding: "utf8" });
  const cfg = () => fs.readFileSync(path.join(tmp, "src/config.js"), "utf8");

  check("本番ビルド:住所が空のままだと止まる", run("check_release.mjs", [], { EAS_BUILD_PROFILE: "production" }).status === 1);
  check("試しのビルド(preview):注意を出して続ける", run("check_release.mjs", [], { EAS_BUILD_PROFILE: "preview" }).status === 0);
  for (const bad of ["http://omikuji-lens-api.x.workers.dev", "https://omikuji-lens-api.x.workers.dev/", "https://omikuji-lens-api.x.workers.dev/read", "omikuji-lens-api.x.workers.dev", "https://a.workers.dev?x=1"]) {
    const r = run("set_api_url.mjs", [bad]);
    check(`おかしい住所は書き込まない(${bad})`, r.status !== 0 && /^export const API_URL = "";$/m.test(cfg()));
  }
  const good = "https://omikuji-lens-api.example.workers.dev";
  const r = run("set_api_url.mjs", [good]);
  check("正しい住所は src/config.js に書き込まれる", r.status === 0 && cfg().includes(`export const API_URL = "${good}";`));
  check("書き込んだあとも API_URL の行は1つだけ", (cfg().match(/export const API_URL/g) || []).length === 1);
  const rel = run("check_release.mjs", [], { EAS_BUILD_PROFILE: "production" });
  check("住所を入れても、RevenueCat の鍵と EAS のプロジェクト番号が無ければ本番は止まる", rel.status === 1 && !/API_URL/.test(rel.stdout) && /RevenueCat/.test(rel.stdout) && /projectId/.test(rel.stdout));
  fs.writeFileSync(path.join(tmp, "src/purchases.js"), fs.readFileSync(path.join(tmp, "src/purchases.js"), "utf8").replace('RC_KEYS = { ios: ""', 'RC_KEYS = { ios: "appl_TESTONLY123"'));
  const aj = JSON.parse(fs.readFileSync(path.join(tmp, "app.json"), "utf8")); aj.expo.extra = { eas: { projectId: "00000000-0000-0000-0000-000000000000" } };
  fs.writeFileSync(path.join(tmp, "app.json"), JSON.stringify(aj, null, 2));
  check("全部そろえば本番の点検は合格", run("check_release.mjs", [], { EAS_BUILD_PROFILE: "production" }).status === 0);
  check("--clear で空に戻せる", run("set_api_url.mjs", ["--clear"]).status === 0 && /^export const API_URL = "";$/m.test(cfg()));
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
done();
