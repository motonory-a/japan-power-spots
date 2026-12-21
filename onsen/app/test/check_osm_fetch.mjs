// OSM 取得(scripts/osm_fetch.mjs)の点検。通信はしない(偽物のサーバーと偽物の時計で確かめる)。 node test/check_osm_fetch.mjs
// 確かめること:XML のエラーの紙が返ったら待ち時間を伸ばしてやり直す・サーバーを切り替える・1区切りごとに保存して続きから再開する・
// 再開しても同じものを2回取らない/2回数えない・タトゥーなどを保存しない・出典(ODbL)の表示・同時に1本だけ・待ち続けない。
import fs from "fs";
import os from "os";
import path from "path";
import { fileURLToPath } from "url";
import { p, imp, checker } from "./_root.mjs";
const { check, done } = checker();
const F = await imp(p("scripts/osm_fetch.mjs"));
const { PREFS } = await imp(p("scripts/osm_lib.mjs"));

const XML = `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Strict//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-strict.dtd">\n<html><body><p>The server is probably too busy to handle your request.</p></body></html>`;
const T0 = Date.parse("2026-12-21T00:00:00Z");
const BASE = "2026-12-20T12:00:00Z";
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "onsen-osm-"));
const rd = (f) => JSON.parse(fs.readFileSync(f, "utf8"));

// 偽物の日本:13(東京)だけ 2×2 の4区切り、ほかの県は1区切り。
const boundsOf = (code) => (code === "13" ? { minlat: 35.2, minlon: 139.1, maxlat: 36.8, maxlon: 140.9 } : { minlat: 34.2, minlon: 135.1, maxlat: 34.8, maxlon: 135.9 });
const node = (id, lat, lon, tags) => ({ type: "node", id, lat, lon, tags });
const WORLD = {
  "13:35_139": [node(1, 35.5, 139.5, { amenity: "public_bath", name: "一の湯", "bath:type": "onsen", tattoo: "no", "tattoo:allowed": "no", opening_hours: "10:00-22:00", fee: "yes", charge: "500 JPY", phone: "+81-3-0000-0000" }),
    { type: "way", id: 7, center: { lat: 35.5, lon: 139.9999 }, tags: { amenity: "public_bath", name: "境目の湯" } },
    node(2, 35.6, 139.6, { amenity: "public_bath", "disused:amenity": "public_bath", name: "やめた湯" })],
  "13:35_140": [{ type: "way", id: 7, center: { lat: 35.5, lon: 139.9999 }, tags: { amenity: "public_bath", name: "境目の湯" } }, node(3, 35.5, 140.5, { amenity: "foot_bath", name: "駅前の足湯" })],
  "13:36_139": [node(4, 36.5, 139.5, { amenity: "public_bath", name: "銭湯 松の湯" }), node(9, 36.2, 139.2, { amenity: "public_bath", name: "県境の湯", "bath:type": "onsen" })],
  "13:36_140": [],
  "14:34_135": [node(9, 36.2, 139.2, { amenity: "public_bath", name: "県境の湯", "bath:type": "onsen" }), node(5, 34.5, 135.5, { amenity: "public_bath", name: "浜の湯" })],
  "27:34_135": [node(6, 34.6, 135.6, { tourism: "hotel", name: "宿だけ" })],
};
// 偽物の配布サーバー。plan(呼び出しの情報) が返す文字列をそのまま返事にする(無ければふつうの JSON)。
function server({ plan = () => null, clock } = {}) {
  const calls = []; let active = 0, maxActive = 0;
  const fetchImpl = async (url, opt) => {
    active++; maxActive = Math.max(maxActive, active);
    await null;
    const q = decodeURIComponent(opt.body.replace(/^data=/, ""));
    const code = q.match(/JP-(\d\d)/)[1];
    const bb = q.match(/\(area\.a\)\((-?[\d.]+),(-?[\d.]+),/);
    const tile = bb ? `${Math.floor(Number(bb[1]))}_${Math.floor(Number(bb[2]))}` : null;
    const call = { n: calls.length, url, host: new URL(url).host, code, tile, key: tile ? `${code}:${tile}` : `${code}:bounds`, at: clock ? clock.t : 0, ua: opt.headers["User-Agent"], q };
    calls.push(call);
    active--;
    const forced = plan(call);
    if (forced) return { status: forced.status ?? 200, text: async () => forced.text };
    const osm3s = { timestamp_osm_base: BASE };
    if (!tile) return { status: 200, text: async () => JSON.stringify({ osm3s, elements: [{ type: "relation", id: Number(code), bounds: boundsOf(code), tags: { "ISO3166-2": `JP-${code}`, admin_level: "4" } }] }) };
    const cnt = (n) => ({ type: "count", id: 0, tags: { nodes: String(n), ways: "0", relations: "0", total: String(n) } });
    return { status: 200, text: async () => JSON.stringify({ osm3s, elements: [cnt(1), ...(WORLD[call.key] || []), cnt(code === "13" && tile === "35_139" ? 2 : 0), cnt(0), cnt(0)] }) };
  };
  return { fetchImpl, calls, get maxActive() { return maxActive; } };
}
const world = (out, plan, extra = {}) => {
  const clock = { t: T0 }, sleeps = [], logs = [];
  const s = server({ plan: plan || (() => null), clock });
  const opts = { out, fetchImpl: s.fetchImpl, sleep: async (ms) => { sleeps.push(ms); clock.t += ms; }, now: () => clock.t, log: (x) => logs.push(x), pauseMs: 5000, budgetMs: 1e12, ...extra };
  return { s, sleeps, logs, opts, clock };
};

// ---- 区切りの分け方・返事の読み方 ----
const tl = F.tilesFor({ s: 35.2, w: 139.1, n: 36.8, e: 140.9 });
check("都道府県を緯度1度×経度1度の区切りに分ける", tl.map((t) => t.id).join() === "35_139,35_140,36_139,36_140" && tl[0].s === 35 && tl[0].w === 139 && tl[0].n === 36 && tl[0].e === 140);
check("ちょうど線の上で終わる枠は、余分な区切りを作らない", F.tilesFor({ s: 34, w: 135, n: 35, e: 136 }).length === 1 && F.tilesFor({ s: 24.05, w: 122.9, n: 24.06, e: 123.01 }).map((t) => t.id).join() === "24_122,24_123");
const kindOfErr = (f) => { try { f(); return "ok"; } catch (e) { return e.kind; } };
check("XML のエラーの紙は「JSON でない返事」として失敗にする(落ちない)", kindOfErr(() => F.parseReply(200, XML, { now: T0 })) === "not_json");
check("混雑(429)・サーバーの不調(502/504)は失敗にする", kindOfErr(() => F.parseReply(429, "", { now: T0 })) === "busy" && kindOfErr(() => F.parseReply(502, XML, { now: T0 })) === "server" && kindOfErr(() => F.parseReply(504, "", { now: T0 })) === "server");
check("サーバーの注意書き(時間切れなど)が付いた返事は失敗にする", kindOfErr(() => F.parseReply(200, JSON.stringify({ elements: [], remark: "runtime error: Query timed out in \"query\" at line 3 after 181 seconds." }), { now: T0 })) === "remark");
check("古すぎるデータしか持たないサーバーは使わない", kindOfErr(() => F.parseReply(200, JSON.stringify({ elements: [], osm3s: { timestamp_osm_base: "2026-10-01T00:00:00Z" } }), { now: T0 })) === "stale");
check("やり直しは 30秒→60秒→120秒→240秒、最大5回", F.WAITS_MS.join() === "30000,60000,120000,240000" && F.TRIES === 5);
check("本家(overpass-api.de)は使わない(商用アプリでの利用は規約に合わない)。使うのは https の3つ", F.ENDPOINTS.length === 3 && F.ENDPOINTS.every((u) => /^https:\/\/[^/]+\/.*interpreter$/.test(u)) && !F.ENDPOINTS.some((u) => /overpass-api\.de|kumi\.systems|mail\.ru/.test(u)));
check("問い合わせにタトゥーの項目が無い・県の範囲と四角の両方でしぼる", !/tattoo/i.test(F.tileQuery("13", tl[0])) && /\(area\.a\)\(35,139,36,140\)/.test(F.tileQuery("13", tl[0])) && /JP-13/.test(F.tileQuery("13", tl[0])));

// ---- 1) XML が返ったら、待ち時間を伸ばして、サーバーを切り替えてやり直す ----
{
  const out = tmp(); let hit = 0;
  const w = world(out, (c) => (c.key === "13:35_139" && hit++ < 2 ? { text: XML } : null), { only: ["13"] });
  const r = await F.run(w.opts);
  const tries = w.s.calls.filter((c) => c.key === "13:35_139");
  check("XML が2回返っても、3回目で取れる(止まらない)", tries.length === 3 && rd(path.join(out, "parts/13.json")).tiles["35_139"].done === true);
  check("待ち時間は 30秒 → 60秒 と伸びる", w.sleeps.filter((x) => x >= 30000).join() === "30000,60000");
  check("失敗したら次の配布サーバーへ切り替える", new Set(tries.map((c) => c.host)).size === 3 && tries[0].host !== tries[1].host && tries[1].host !== tries[2].host);
  check("うまくいっている間は同じサーバーを使い続ける", new Set(w.s.calls.filter((c) => c.n > tries[2].n).map((c) => c.host)).size === 1);
  check("一部の県だけでは「全部そろった」にしない(extract.json を作らない)", r.complete === false && !fs.existsSync(path.join(out, "extract.json")));
  check("自己紹介(User-Agent)を付けて問い合わせる", w.s.calls.every((c) => /onsen-ready/.test(c.ua)));
}
// ---- 2) 5回だめなら、印と理由を残して次へ進む。次の回でその区切りだけ取り直す ----
{
  const out = tmp(); let broken = true;
  const w = world(out, (c) => (broken && c.key === "13:35_140" ? { text: XML } : null));
  const r1 = await F.run(w.opts);
  const bad = w.s.calls.filter((c) => c.key === "13:35_140");
  const t = rd(path.join(out, "parts/13.json")).tiles;
  check("XML が返り続ける区切りは5回でやめる(待ち時間 30→60→120→240秒)", bad.length === 5 && w.sleeps.filter((x) => x >= 30000).join() === "30000,60000,120000,240000");
  check("だめだった区切りに「まだ」の印と理由を残す", t["35_140"].done === false && t["35_140"].tries === 1 && /JSON でない返事/.test(t["35_140"].error));
  check("だめな区切りがあっても、ほかの区切り・ほかの県は取り終える", t["35_139"].done && t["36_139"].done && t["36_140"].done && rd(path.join(out, "parts/47.json")).tiles["34_135"].done === true);
  check("1つでも「まだ」があれば、まとめのファイルは作らない", r1.complete === false && r1.exit === F.EXIT.more && !fs.existsSync(path.join(out, "extract.json")));
  const meta = rd(path.join(out, "parts/_run.json"));
  check("途中経過に「どこが・なぜ まだか」を書く", meta.progress.pending.length === 1 && meta.progress.pending[0].pref === "13" && meta.progress.pending[0].tile === "35_140" && /JSON でない返事/.test(meta.progress.pending[0].error) && meta.completed_at === null);
  // 次の回(サーバーが直った)
  broken = false;
  const w2 = world(out, null);
  const r2 = await F.run(w2.opts);
  check("次の回は、終わっていない区切りだけを取りに行く(取り終えた区切り・外枠は飛ばす)", w2.s.calls.length === 1 && w2.s.calls[0].key === "13:35_140");
  check("全部そろったら、まとめのファイルを作る", r2.complete === true && r2.exit === F.EXIT.done && fs.existsSync(path.join(out, "extract.json")) && fs.existsSync(path.join(out, "counts.json")));
}
// ---- 3) 途中で時間切れ → 再開。重複しない・数えすぎない ----
{
  const out = tmp();
  const seen = [];
  let rounds = 0, r;
  do {
    const w = world(out, null, { budgetMs: 60000 }); // 偽物の時計で1分ごとにいったん終わる
    r = await F.run(w.opts);
    seen.push(...w.s.calls.map((c) => c.key));
    check(`同時に投げる問い合わせは1本だけ(${++rounds} 回目)`, w.s.maxActive === 1, "");
    if (rounds === 1) {
      check("時間になったら、いったん保存して終わる(続きあり)", r.complete === false && r.stop === "time" && r.exit === F.EXIT.more && r.got > 0);
      check("問い合わせの間は必ずあける(5秒)", w.sleeps.length === w.s.calls.length - 1 && w.sleeps.every((x) => x === 5000));
      check("1区切りごとに保存している(途中で止まっても残る)", fs.existsSync(path.join(out, "parts/01.json")) && rd(path.join(out, "parts/01.json")).tiles["34_135"].done === true);
    }
  } while (!r.complete && rounds < 50);
  check(`何回かに分けて最後まで取れる(${rounds} 回)`, r.complete && rounds > 3);
  check("再開しても、同じ区切り・同じ外枠を2回取りに行かない", new Set(seen).size === seen.length && seen.length === 47 + 46 + 4);
  const ex = rd(path.join(out, "extract.json")), co = rd(path.join(out, "counts.json"));
  const keys = ex.items.map((x) => x.osm);
  check("まとめた結果に同じ施設が2回出ない", new Set(keys).size === keys.length);
  check("区切りの境目にまたがる施設(w7)は1件・1回だけ数える", keys.filter((k) => k === "w7").length === 1 && co.by_pref["13"].elements === 6 && co.by_pref["13"].kept === 5);
  check("県の境目で両方の県に出る施設(n9)は1件(先の県)にまとめ、重なりを除いた数を出す", keys.filter((k) => k === "n9").length === 1 && ex.items.find((x) => x.osm === "n9").pref === "13" && co.total.kept_before_dedupe === 7 && co.total.unique_osm_objects === 6);
  check("閉店・温泉の印の無い宿は入れず、数だけ残す", !keys.includes("n2") && !keys.includes("n6") && co.by_pref["13"].excluded.closed === 1 && co.by_pref["27"].excluded.no_bath_type === 1);
  check("種類別・都道府県別の数が合う", JSON.stringify(co.by_pref["13"].kinds) === JSON.stringify({ onsen: 3, foot_bath: 1, sento: 1 }) && co.by_pref["13"].tiles === 4 && co.total.tiles === 50 && co.by_pref["13"].hot_spring_points === 2);
  check("まとめの形は今までと同じ(osm・pref・lat・lon・tags)", ex.items.every((x) => Object.keys(x).join() === "osm,pref,lat,lon,tags" && /^[nwr]\d+$/.test(x.osm)) && keys.join() === [...keys].sort().join());
  const all = fs.readdirSync(path.join(out, "parts")).map((f) => fs.readFileSync(path.join(out, "parts", f), "utf8")).join("") + JSON.stringify(ex) + JSON.stringify(co);
  check("タトゥー・営業時間・料金・電話は、途中経過にもまとめにも保存しない", !/tattoo|opening_hours|"fee"|"charge"|phone/i.test(all) && ex.items.find((x) => x.osm === "n1").tags.name === "一の湯");
  check("層B・層C のもの(公式のタトゥー情報・報告)は、取得結果に混ざらない", !/official|reports|derived_from_osm/i.test(all));
  const lic = (j) => j.license === "ODbL-1.0" && j.attribution === "© OpenStreetMap contributors";
  check("出典(© OpenStreetMap contributors)と ODbL の表示が、まとめ・件数・途中経過の全部にある", lic(ex) && lic(co) && lic(rd(path.join(out, "parts/13.json"))) && lic(rd(path.join(out, "parts/_run.json"))) && /openstreetmap\.org\/copyright/.test(co.attribution_url));
  check("データの基準時刻と、使った配布サーバーを記録する", ex.osm_base === BASE && co.osm_base === BASE && Object.values(co.servers).reduce((a, b) => a + b, 0) === 50);
  check("終わった印(completed_at)を付ける", !!rd(path.join(out, "parts/_run.json")).completed_at);
  // 終わったあと:すぐの回は取り直さない(サーバーに余分な負担をかけない)。日がたった回(定期)は新しく取り直す。
  const w3 = world(out, null);
  const r3 = await F.run(w3.opts);
  check("取り終えてすぐの回は、1回も問い合わせない(まとめはそのまま)", r3.complete && r3.skipped && r3.exit === F.EXIT.done && w3.s.calls.length === 0 && rd(path.join(out, "extract.json")).items.length === 6);
  const w4 = world(out, null, { budgetMs: 1 });
  w4.clock.t = T0 + 30 * 86400000;
  await F.run(w4.opts);
  check("日がたった次の回(定期)は、新しく取り直す(古い結果を「取り終えた」と思いこまない)", /新しく取り始める/.test(w4.logs[0]) && rd(path.join(out, "parts/_run.json")).completed_at === null && w4.s.calls.length >= 1);
}
// ---- 4) サーバーがずっと不調なら、待ち続けずにいったん終わる ----
{
  const out = tmp();
  const w = world(out, () => ({ text: XML }));
  const r = await F.run(w.opts);
  check("3つ続けてだめなら、いったん終わる(6時間待ち続けない)", r.stop === "servers" && r.exit === F.EXIT.servers && w.s.calls.length === 15 && r.complete === false);
  check("そのときも理由を残す", /JSON でない返事/.test(rd(path.join(out, "parts/01.json")).bounds_error));
  const w2 = world(out, (c) => ({ status: c.n % 2 ? 504 : 429, text: "" }));
  const r2 = await F.run(w2.opts);
  check("混雑(429)・不調(504)が続くときも同じ(落ちない・待ち続けない)", r2.stop === "servers" && w2.s.calls.length === 15);
}
// ---- 5) 県の範囲を持っていないサーバー・古いサーバーは外して、ほかのサーバーで取る ----
{
  const out = tmp();
  const first = new URL(F.ENDPOINTS[0]).host, second = new URL(F.ENDPOINTS[1]).host;
  const zero = JSON.stringify({ osm3s: { timestamp_osm_base: BASE }, elements: [0, 0, 0, 0].map(() => ({ type: "count", id: 0, tags: { total: "0" } })) });
  const old = JSON.stringify({ osm3s: { timestamp_osm_base: "2026-09-01T00:00:00Z" }, elements: [] });
  const w = world(out, (c) => (c.tile && c.host === first ? { text: zero } : c.host === second ? { text: old } : null), { only: ["13"] });
  await F.run(w.opts);
  const t = rd(path.join(out, "parts/13.json")).tiles;
  check("空の返事を「0件」と取り違えない(県の範囲が無いサーバーは外す)", w.s.calls.filter((c) => c.tile && c.host === first).length === 1 && t["35_139"].done && t["35_139"].rows.length === 3);
  check("古いデータのサーバーは外す", w.s.calls.filter((c) => c.host === second).length === 1 && Object.values(t).every((x) => x.done && x.server === new URL(F.ENDPOINTS[2]).host));
}
// ---- 5b) 失敗が続くサーバーは、あと回しにする ----
{
  const out = tmp();
  const [a, b, c] = F.ENDPOINTS.map((u) => new URL(u).host);
  const first = new Set();
  const w = world(out, (x) => (x.host === a || x.host === c ? { text: XML } : x.tile && !first.has(x.key) ? (first.add(x.key), { text: XML }) : null), { only: ["13"] });
  await F.run(w.opts);
  const n = (h) => w.s.calls.filter((x) => x.host === h).length;
  check("3回続けて失敗したサーバーには、ほかが使える間は聞きに行かない", n(a) === 3 && n(c) <= 3 && Object.values(rd(path.join(out, "parts/13.json")).tiles).every((t) => t.done && t.server === b));
}
// ---- 6) ワークフロー(保存のしかた) ----
{
  const yml = fs.readFileSync(fileURLToPath(new URL("../../../.github/workflows/onsen-osm.yml", import.meta.url)), "utf8") // ワークフローはいつも本物を見る;
  const save = fs.readFileSync(p("scripts/osm_save.sh"), "utf8");
  check("ワークフローは同時に1つだけ動く・時間切れの前に自分で区切る", /concurrency:\s*\n\s*group: onsen-osm\s*\n\s*cancel-in-progress: false/.test(yml) && /timeout-minutes: 3[0-5]\d/.test(yml) && /ONSEN_OSM_BUDGET_MIN/.test(yml));
  check("保存がぶつかったら、取り込み直して(pull --rebase)やり直す", /git pull -q --rebase origin/.test(save) && /for i in 1 2 3 4 5/.test(save));
  check("ふだんの保存は、ほかの人の変更を消さない(強制の上書きは定期用の専用ブランチだけ)", !/push[^\n]*(-f|--force)/.test(yml) && (save.match(/push[^\n]*(-f|--force)/g) || []).length === 1 && /ONSEN_OSM_SAVE_FORCE/.test(save));
  check("保存するのは取得結果と土台だけ(onsen/data と app/src/data)。main には直接書かない", /git add -A onsen\/data onsen\/app\/src\/data/.test(save) && /onsen-osm-update/.test(yml));
  check("土台(層A)の作り直しは、全部そろったときだけ", /if: steps\.fetch\.outputs\.complete == 'true'/.test(yml));
  const src = fs.readFileSync(p("scripts/osm_fetch.mjs"), "utf8");
  check("取得のプログラムは層B・層C のファイルに触らない・鍵を使わない", !/data\/b|data\/c|official\.json|reports\.json/.test(src) && !/api[_-]?key|token|secret/i.test(src));
  check("全国47都道府県が対象", PREFS.length === 47);
}
done();
