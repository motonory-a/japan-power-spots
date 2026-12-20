// タトゥーの扱いの表示を確かめる。いちばん大事な決まり:「未確認」を OK と表示しない。公式と報告を混ぜない。 node test/check_status.mjs
import fs from "fs";
import { p, imp, checker } from "./_root.mjs";
const { check, done } = checker();
const { STATUS, statusOf, isTattooOk, isStale } = await imp(p("src/status.js"));
const { T, LANGS, t } = await imp(p("src/i18n.js"));
const B = JSON.parse(fs.readFileSync(p("src/data/official.json"), "utf8"));

check("5種類の表示がある", JSON.stringify(Object.keys(STATUS)) === JSON.stringify(["ok", "cover", "private_only", "ng", "unverified"]));
check("「未確認」は OK の表示にならない", statusOf({ tattoo: "unverified" }) !== STATUS.ok && statusOf({ tattoo: "unverified" }).key === "statusUnverified");
check("公式の情報が無い施設(null)は「未確認」", statusOf(null) === STATUS.unverified && statusOf(undefined) === STATUS.unverified);
check("知らない値・空・項目なしは「未確認」になる(OKにならない)", ["", "OK", "yes", "true", "toString", "__proto__", undefined, null].every((v) => statusOf({ tattoo: v }) === STATUS.unverified) && statusOf({}) === STATUS.unverified);
check("「タトゥーOKだけ」の絞り込みに入るのは公式の ok だけ", ["cover", "private_only", "ng", "unverified", "", undefined].every((v) => !isTattooOk({ tattoo: v })) && isTattooOk({ tattoo: "ok" }) && !isTattooOk(null));
check("「未確認」の色は OK の色(緑)と違う", STATUS.unverified.color !== STATUS.ok.color && STATUS.unverified.icon !== STATUS.ok.icon);
check("確認日が12か月を過ぎたら「古い」", isStale("2025-11-30", new Date("2026-12-20T00:00:00Z")) && !isStale("2026-06-01", new Date("2026-12-20T00:00:00Z")));
for (const l of LANGS) {
  const labels = Object.values(STATUS).map((x) => t(l, x.key));
  check(`${l}:5種類の表示の言葉がすべて違う`, new Set(labels).size === labels.length);
  check(`${l}:「未確認」の言葉に OK を含まない`, !/OK|可|가능/.test(t(l, "statusUnverified")) && !/OK|可|가능/.test(t(l, "statusUnverifiedShort")));
}
check("日英:公式の表示は「公式:」「Official:」で始まる(報告と見分ける。設計書 3-2)", ["statusOk", "statusCover", "statusPrivate", "statusNg"].every((k) => T.ja[k].startsWith("公式:") && T.en[k].startsWith("Official:")));
check("日英:報告の言葉に OK を使わない(報告は「入れた」の件数だけ)", ["reportsCount", "reportsNone", "reportsBreakdown"].every((k) => !/OK/.test(T.ja[k]) && !/OK/.test(T.en[k])));
const app = fs.readFileSync(p("App.js"), "utf8");
check("画面は表示を必ず statusOf / isTattooOk で決める(tattoo の値を直接比べない)", !/\.tattoo\s*[!=]==?/.test(app) && /statusOf\(official\)/.test(app) && /isTattooOk\(officialOf\(p\)\)/.test(app));
check("公式は塗りつぶしの札(色つき)、報告は線だけの札(色なし・緑を使わない)", /badgeFill: \{[^}]*borderRadius/.test(app) && /backgroundColor: st\.color/.test(app) && /reportBox: \{[^}]*borderWidth: 1\.5[^}]*backgroundColor: "transparent"/.test(app) && !/reportBox: \{[^}]*#2E7D32/.test(app));
check("施設の画面は「公式の決まり」→「入った人の報告」→ひとことの順", app.indexOf('t(lang, "officialTitle")') > 0 && app.indexOf('t(lang, "officialTitle")') < app.indexOf('t(lang, "reportsTitle")') && app.indexOf('t(lang, "reportsTitle")') < app.indexOf("t(lang, advice)"));
check("「未確認」のときは説明(statusUnverifiedHelp)を出す", /st === STATUS\.unverified && <Text[^>]*>\{t\(lang, "statusUnverifiedHelp"\)\}/.test(app));
check("詳しい画面に出典・最終確認日・古いときの注意・変わることがある注意を出す", /t\(lang, "sourceLabel"\)/.test(app) && /t\(lang, "checkedLabel", \{ date: official\.checked \}\)/.test(app) && /isStale\(official\.checked\) &&/.test(app) && /t\(lang, "changeWarning"\)/.test(app));
check("足湯はタトゥーの欄を出さない", /!tattooApplies\(p\) \? <Text[^>]*>\{t\(lang, "footBathNote"\)\}/.test(app));
check("一覧は公式で確かめた施設を先に並べる", /sortForList\(xs, lang\)/.test(fs.readFileSync(p("App.js"), "utf8")) && /isVerified\(b\) - isVerified\(a\)/.test(fs.readFileSync(p("src/places.js"), "utf8")));
const shownOk = B.entries.filter((f) => isTattooOk(f)).map((f) => f.tattoo);
check(`データで「タトゥーOK」と表示される施設(${shownOk.length}件)は、すべて公式で ok と確かめたもの`, shownOk.every((x) => x === "ok"));
done();
