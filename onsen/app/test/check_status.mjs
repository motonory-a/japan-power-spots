// タトゥーの扱いの表示を確かめる。いちばん大事な決まり:「未確認」を OK と表示しない。 node test/check_status.mjs
import fs from "fs";
import { p, imp, checker } from "./_root.mjs";
const { check, done } = checker();
const { STATUS, statusOf, isTattooOk } = await imp(p("src/status.js"));
const { T, LANGS } = await imp(p("src/i18n.js"));
const data = JSON.parse(fs.readFileSync(p("src/data/facilities.json"), "utf8"));

check("6種類の表示がある", JSON.stringify(Object.keys(STATUS)) === JSON.stringify(["ok", "conditional", "cover", "private_only", "ng", "unverified"]));
check("「未確認」は OK の表示にならない", statusOf({ tattoo: "unverified" }) !== STATUS.ok && statusOf({ tattoo: "unverified" }).key === "statusUnverified");
check("知らない値・空・項目なしは「未確認」になる(OKにならない)", ["", "OK", "yes", "true", "toString", "__proto__", undefined, null].every((v) => statusOf({ tattoo: v }) === STATUS.unverified) && statusOf(null) === STATUS.unverified && statusOf({}) === STATUS.unverified);
check("「タトゥーOKだけ」の絞り込みに入るのは ok だけ", ["conditional", "cover", "private_only", "ng", "unverified", "", undefined].every((v) => !isTattooOk({ tattoo: v })) && isTattooOk({ tattoo: "ok" }));
check("「未確認」の色は OK の色(緑)と違う", STATUS.unverified.color !== STATUS.ok.color && STATUS.unverified.icon !== STATUS.ok.icon);
for (const l of LANGS) {
  const labels = Object.values(STATUS).map((x) => T[l][x.key]);
  check(`${l}:6種類の表示の言葉がすべて違う`, new Set(labels).size === labels.length);
  check(`${l}:「未確認」の言葉に OK を含まない`, !/OK|可|가능/.test(T[l].statusUnverified));
}
const app = fs.readFileSync(p("App.js"), "utf8");
check("画面は表示を必ず statusOf / isTattooOk で決める(tattoo の値を直接比べない)", !/\.tattoo\s*===?/.test(app) && /statusOf\(f\)/.test(app) && /isTattooOk\(f\)/.test(app));
check("「未確認」のときは説明(statusUnverifiedHelp)を出す", /st === STATUS\.unverified && <Text[^>]*>\{t\(lang, "statusUnverifiedHelp"\)\}/.test(app));
check("詳しい画面に出典・最終確認日・変わることがある注意を出す", /t\(lang, "sourceLabel"\)/.test(app) && /t\(lang, "checkedLabel", \{ date: f\.checked \}\)/.test(app) && /t\(lang, "changeWarning"\)/.test(app));
const shownOk = data.facilities.filter((f) => isTattooOk(f)).map((f) => f.tattoo);
check(`データで「タトゥーOK」と表示される施設(${shownOk.length}件)は、すべて公式で ok と確かめたもの`, shownOk.every((x) => x === "ok"));
const tenzan = data.facilities.find(f => f.id === "hakone-tenzan");
check("天山は条件あり。緑とチェックとOK絞り込みから除外", !!tenzan && statusOf(tenzan) === STATUS.conditional && !isTattooOk(tenzan) && STATUS.conditional.color !== STATUS.ok.color && STATUS.conditional.icon !== STATUS.ok.icon);
check("箱根湯寮はOK", isTattooOk(data.facilities.find(f => f.id === "hakone-yuryo")));
for (const l of LANGS) check(l + " 天山の条件", !!T[l].tenzanRule && !!T[l].statusConditional);
check("全施設でOKの色・記号・抽出が一致", data.facilities.every(f =>
  isTattooOk(f) === (statusOf(f).color === STATUS.ok.color) &&
  isTattooOk(f) === (statusOf(f).icon === STATUS.ok.icon)));
done();
