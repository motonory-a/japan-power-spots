// 地図の印(重くならない作り)・報告の数え方と見せ方(代表の決定 ④)・公式と報告の組み合わせのひとことを確かめる。 node test/check_logic.mjs
import { p, imp, checker } from "./_root.mjs";
const { check, done } = checker();
const M = await imp(p("src/map.js"));
const R = await imp(p("src/reports.js"));
const G = await imp(p("scripts/aggregate_reports.mjs"));
const { STATUS } = await imp(p("src/status.js"));

// ---- 地図 ----
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const many = Array.from({ length: 20000 }, (_, i) => ({ id: `OR${String(i + 1).padStart(6, "0")}`, lat: 31 + rnd() * 13, lon: 130 + rnd() * 12, verified: i % 40 === 0 }));
const t0 = Date.now();
const all = M.markersFor(many, M.JAPAN);
const ms = Date.now() - t0;
check(`2万件でも、全国表示の印は200個以下の上限(${M.MAX_MARKERS})まで(今 ${all.length} 個)`, M.MAX_MARKERS <= 200 && all.length > 0 && all.length <= M.MAX_MARKERS);
check(`2万件の印の計算が速い(${ms}ms、300ms 未満)`, ms < 300);
const sumCount = (xs) => xs.reduce((a, m) => a + (m.type === "group" ? m.count : 1), 0);
const visible = many.filter((x) => M.inRegion(x, M.JAPAN)).length;
check("まとめた印の数を足すと、見えている施設の数と同じ(取りこぼしがない)", sumCount(all) === visible);
const small = { latitude: 35.68, longitude: 139.76, latitudeDelta: 0.05, longitudeDelta: 0.05 };
const few = [{ id: "OR000001", lat: 35.68, lon: 139.76, verified: true }, { id: "OR000002", lat: 35.681, lon: 139.761, verified: false }, { id: "OR000003", lat: 34.7, lon: 135.5, verified: false }];
const near = M.markersFor(few, small);
check("近づいたら1件ずつの印になる(見えない所の施設は出さない)", near.length === 2 && near.every((m) => m.type === "place") && !near.some((m) => m.id === "OR000003"));
check("公式で確かめた施設は1件ずつの印で出す(まとめない)", near.some((m) => m.id === "OR000001" && m.verified));
check("場所の無い施設(緯度経度が null)は地図に出さない(落ちない)", M.markersFor([{ id: "OR000009", lat: null, lon: null }], M.JAPAN).length === 0);
const z = M.zoomInto({ lat: 35, lon: 139 }, M.JAPAN);
check("まとめた印を押すと、その場所へ寄る(範囲が狭くなる)", z.latitudeDelta < M.JAPAN.latitudeDelta && z.latitude === 35);

// ---- 報告の集計(運営の表 → C) ----
const row = (o) => ({ place: "OR000001", month: "2026-10", status: "adopted", asked_at_desk: true, result: "allowed", staff: false, ...o });
const a = G.aggregate([
  row({}), row({ result: "covered_allowed" }), row({ result: "refused" }),
  row({ asked_at_desk: false }), // 受付で確認せずに入った → 数えない
  row({ status: "held" }), row({ status: "rejected" }), // 保留・却下は数えない
  row({ staff: true }), // 施設の関係者は数えない
  row({ result: "closed" }), // 閉まっていた → 件数に入れず closed
  row({ month: "2099-01" }), row({ place: "x" }), row({ result: "great" }), // 形がおかしいものは数えない
], { today: "2026-12-20" });
const f1 = a.facilities.OR000001;
check("「受付で確認せずに入った」報告は入れた件数に数えない(代表の決定 ④)", f1.months["2026-10"].asked_allowed === 1 && a.skipped.not_asked === 1);
check("AI 上司が採用したものだけ数える(保留・却下は数えない)", a.skipped.not_adopted === 2);
check("施設の関係者の報告は数えない", a.skipped.staff === 1);
check("「閉まっていた」は報告の件数に入れず、閉店の候補として別に数える", f1.closed === 1);
check("未来の月・知らない施設番号・知らない結果は数えない", a.skipped.bad === 3);
check("集計は件数と月だけ(文章の項目が無い)", Object.keys(f1).sort().join() === "closed,months" && Object.keys(f1.months["2026-10"]).sort().join() === "asked_allowed,covered_allowed,redirected_private,refused");

// ---- 報告の見せ方(古さ) ----
const today = new Date("2026-12-20T00:00:00Z");
const s = R.summarize({ months: { "2026-08": { asked_allowed: 2, covered_allowed: 1, redirected_private: 0, refused: 0 }, "2025-06": { asked_allowed: 0, covered_allowed: 0, redirected_private: 0, refused: 1 }, "2023-01": { asked_allowed: 5, covered_allowed: 0, redirected_private: 0, refused: 0 } } }, today);
check("12か月以内はふつう、12〜24か月は薄く、24か月より前は「古い報告」で件数に数えない", s.total === 4 && s.recent === 3 && s.faded === 1 && s.old === 5);
check("時期(いちばん古い月〜新しい月)は数えた報告から", s.from === "2025-06" && s.to === "2026-08");
check("報告が無い施設は0件(「まだありません」)", R.summarize(null, today).total === 0 && R.summarize({ months: {} }, today).total === 0);

// ---- 公式と報告の組み合わせ(設計書 3-3) ----
const none = R.summarize(null, today);
const ok = R.summarize({ months: { "2026-11": { asked_allowed: 1, covered_allowed: 0, redirected_private: 0, refused: 0 } } }, today);
const ng = R.summarize({ months: { "2026-11": { asked_allowed: 0, covered_allowed: 0, redirected_private: 0, refused: 1 } } }, today);
check("公式OK+入れた → 報告も合っている", R.adviceKey({ tattoo: "ok" }, ok) === "adviceOkAgree");
check("公式OK+断られた → 受付で聞いて", R.adviceKey({ tattoo: "ok" }, ng) === "adviceOkButRefused");
check("公式NG+入れた → 聞いてみる価値。断られたら従う。受付カードなどを一緒に出す", R.adviceKey({ tattoo: "ng" }, ok) === "adviceNgButAllowed" && R.needsDeskHelp("adviceNgButAllowed"));
check("公式NG+なし → 貸切風呂のある施設を探す", R.adviceKey({ tattoo: "ng" }, none) === "adviceNg");
check("未確認+入れた/なし", R.adviceKey(null, ok) === "adviceUnverifiedAllowed" && R.adviceKey(null, none) === "adviceUnverified" && R.adviceKey({ tattoo: "maybe" }, none) === "adviceUnverified");
check("報告だけでは公式の状態は変わらない(未確認+入れた報告でも OK の表示にならない)", R.adviceKey(null, ok) !== "adviceOk" && STATUS.ok.key === "statusOk");
done();
