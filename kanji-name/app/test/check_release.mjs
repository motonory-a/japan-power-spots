// 本番ビルド前の点検(scripts/check_release.mjs)が、仮の値のままでは止まるかを確かめる。 node test/check_release.mjs
// 本物のファイルは書き換えない(一時フォルダの写しで試す)。
import fs from "fs";
import os from "os";
import path from "path";
import { spawnSync } from "child_process";
import { APP, p, checker } from "./_root.mjs";
const { check, done } = checker();
const pkg = JSON.parse(fs.readFileSync(p("package.json"), "utf8"));
check("EAS のビルド前に本番の点検が自動で動く(eas-build-pre-install)", pkg.scripts?.["eas-build-pre-install"] === "node scripts/check_release.mjs");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "kanji-release-"));
try {
  fs.cpSync(APP, tmp, { recursive: true, filter: (s) => !s.includes("node_modules") });
  const run = (env = {}) => spawnSync(process.execPath, [path.join(tmp, "scripts/check_release.mjs")], { env: { ...process.env, KN_APP_ROOT: tmp, ...env }, encoding: "utf8" });
  const edit = (f, fn) => fs.writeFileSync(path.join(tmp, f), fn(fs.readFileSync(path.join(tmp, f), "utf8")));
  const r0 = run({ EAS_BUILD_PROFILE: "production" });
  check("本番ビルド:今の(仮の)状態では止まる", r0.status === 1 && /RevenueCat/.test(r0.stdout) && /projectId/.test(r0.stdout) && /アプリ名/.test(r0.stdout));
  check("試しのビルド(preview):注意を出して続ける", run({ EAS_BUILD_PROFILE: "preview" }).status === 0);
  edit("src/purchases.js", (s) => s.replace('RC_KEYS = { ios: ""', 'RC_KEYS = { ios: "appl_TESTONLY123"'));
  edit("src/config.js", (s) => s.replace("export const NAME_DECIDED = false;", "export const NAME_DECIDED = true;"));
  const r1 = run({ EAS_BUILD_PROFILE: "production" });
  check("鍵と名前がそろっても、EAS のプロジェクト番号が無ければ止まる", r1.status === 1 && /projectId/.test(r1.stdout) && !/RevenueCat/.test(r1.stdout));
  const aj = JSON.parse(fs.readFileSync(path.join(tmp, "app.json"), "utf8")); aj.expo.extra = { eas: { projectId: "00000000-0000-0000-0000-000000000000" } };
  fs.writeFileSync(path.join(tmp, "app.json"), JSON.stringify(aj, null, 2));
  check("全部そろえば本番の点検は合格", run({ EAS_BUILD_PROFILE: "production" }).status === 0);
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
done();
