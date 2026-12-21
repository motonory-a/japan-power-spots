// OSM(OpenStreetMap)の配布サーバー(Overpass)から、日本国内の温泉・銭湯・足湯を取り出し、件数を実測する。
// 通信が要るので GitHub Actions(.github/workflows/onsen-osm.yml)で動かす。手元では動かさなくてよい。
//   node scripts/osm_fetch.mjs            … 続きから取得(終わった区切りは飛ばす)。全部そろったら extract.json と counts.json を作る
//   ONSEN_OSM_PREFS=13,14 node ...        … 一部の都道府県だけ進める
//   node scripts/osm_fetch.mjs --probe    … お試し(各サーバーに小さな問い合わせを1回ずつ。何も保存しない)
//
// 2026-12-21 の作り直し(前の版は、混んでいるサーバーから XML の「エラーの紙」が返ると止まり、6時間近く待ち続けた):
//  1. 小さく取る … 都道府県をさらに緯度1度×経度1度の四角(区切り)に分けて、1区切りずつ問い合わせる。
//  2. やり直す   … 返事が JSON でない(XML・HTML)・混雑(429)・サーバーの不調(5xx)・時間切れのときは、
//                  30秒→60秒→120秒→240秒と待ち時間を伸ばしてやり直す(1区切りにつき最大5回)。
//  3. 切り替える … 配布サーバーを複数用意し、失敗したら次のサーバーへ切り替える。同時に投げるのは必ず1本、問い合わせの間は必ずあける。
//  4. 続きから   … 1区切り終わるごとに ../data/osm/parts/ に保存する。途中で止まっても、次は終わっていない区切りだけを取る。
//                  5回やり直してもだめな区切りは「まだ」の印と理由を残して次へ進む(次の回でもう一度)。
//                  3区切り続けてだめなら、サーバーが不調と見ていったん終わる(待ち続けない)。
//  5. 全部そろったときだけ extract.json / counts.json を作る(中途半端なデータは土台に入れない)。
//     取り終えてから7日の間は取り直さない(次の定期の回=3か月後には、新しく取り直す)。
//
// 配布サーバーの選び方(OSM の公式の一覧 https://wiki.openstreetmap.org/wiki/Overpass_API を 2026-12-21 に確認。並びは、お試しで速く安定していた順):
//  - ovp.dresel.systems(アジア用)… 「無料・鍵なし・同時4本まで・User-Agent を付ける」。データの更新は1日1回(夜)
//  - maps.vk.com(以前の maps.mail.ru)… 「どんな用途でも可」
//  - overpass.private.coffee … 「どんな用途でも可・回数制限なし」(以前の overpass.kumi.systems と同じ運営)
//  - overpass-api.de(本家)は入れない。「OSM コミュニティ向け。商用のアプリ・サイトで使うのはほぼ規約違反」と書かれているため。
// タトゥーの情報は取らない(osm_lib.mjs の keepTags が項目をしぼる)。サーバーの返事そのものは保存しない。
// 取ったものは OpenStreetMap のデータ:© OpenStreetMap contributors、ODbL 1.0。層B(公式のタトゥー情報)・層C(報告)とは混ぜない。
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import { PREFS, keepTags, kindOf, excluded } from "./osm_lib.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OUT_DEFAULT = path.resolve(HERE, "../../data/osm");
export const ENDPOINTS = [
  "https://ovp.dresel.systems/api-as/interpreter",
  "https://maps.vk.com/osm/tools/overpass/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
];
export const WAITS_MS = [30000, 60000, 120000, 240000]; // やり直しの前に待つ時間(4回待つ=最大5回試す)
export const TRIES = WAITS_MS.length + 1;
export const CELL_DEG = 1; // 区切りの大きさ(度)
export const QUERY_VERSION = 2; // 問い合わせの形を変えたら上げる(古い途中経過は使わない)
export const STOP_AFTER_FAILS = 3; // 続けてこの数の区切りがだめなら、いったん終わる
export const STALE_DAYS = 14; // これより古いデータしか持っていないサーバーは使わない
export const FRESH_DAYS = 7; // 最後まで取り終えてからこの日数の間は、取り直さない(サーバーに余分な負担をかけない)
export const RESTART_DAYS = 14; // 途中経過がこれより古ければ、最初から取り直す(新旧のデータを混ぜない)
export const EXIT = { done: 0, more: 75, servers: 76 };
export const LICENSE = { license: "ODbL-1.0", attribution: "© OpenStreetMap contributors", attribution_url: "https://www.openstreetmap.org/copyright" };
const UA = "onsen-ready-osm-extract/2.0 (quarterly small batch; one request at a time; contact: info@ryuride.co.jp)";
const JAPAN = { s: 17, w: 120, n: 48, e: 156 }; // 日本がすっぽり入る広めの枠(これをはみ出す範囲は切る)

const host = (u) => { try { return new URL(u).host; } catch { return String(u); } };
const r4 = (x) => Math.round(x * 1e4) / 1e4;

// 都道府県の外枠(南西北東)を、区切り(四角)に分ける。番号は「緯度の番号_経度の番号」。
export function tilesFor(b, cell = CELL_DEG) {
  const out = [];
  const i0 = Math.floor(b.s / cell), i1 = Math.max(i0, Math.ceil(b.n / cell) - 1);
  const j0 = Math.floor(b.w / cell), j1 = Math.max(j0, Math.ceil(b.e / cell) - 1);
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) out.push({ id: `${i}_${j}`, s: r4(i * cell), w: r4(j * cell), n: r4((i + 1) * cell), e: r4((j + 1) * cell) });
  return out;
}

export const boundsQuery = (code) => `[out:json][timeout:120];
rel["ISO3166-2"="JP-${code}"]["admin_level"="4"];
out tags bb;`;

// 1区切りの問い合わせ。県の範囲(area)と四角(南,西,北,東)の両方に入るものだけ。
// 最初の「out count」は「このサーバーが県の範囲を持っているか」の確認用(0 なら、空の返事を「0件」と取り違えないよう失敗にする)。
export const tileQuery = (code, t) => {
  const bb = `(${t.s},${t.w},${t.n},${t.e})`;
  return `[out:json][timeout:180];
area["ISO3166-2"="JP-${code}"]["admin_level"="4"]->.a;
.a out count;
(
  nwr["amenity"="public_bath"](area.a)${bb};
  nwr["amenity"="foot_bath"](area.a)${bb};
  nwr["bath:type"]["amenity"!="public_bath"](area.a)${bb};
)->.baths;
.baths out center tags;
nwr["natural"="hot_spring"](area.a)${bb}; out count;
nwr["disused:amenity"="public_bath"](area.a)${bb}; out count;
nwr["abandoned:amenity"="public_bath"](area.a)${bb}; out count;`;
};

// 返事を確かめる。JSON でない・サーバーからの注意書き(remark)・古すぎるデータは、理由を付けて失敗にする。
export function parseReply(status, text, { now = Date.now() } = {}) {
  if (status === 429) throw Object.assign(new Error("混雑(HTTP 429)"), { kind: "busy" });
  if (status >= 500) throw Object.assign(new Error(`サーバーの不調(HTTP ${status})`), { kind: "server" });
  const head = String(text).replace(/<\?xml[^>]*\?>|<!DOCTYPE[^>]*>|<(script|style|title)[^>]*>[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 200);
  if (status < 200 || status >= 300) throw Object.assign(new Error(`HTTP ${status}: ${head}`), { kind: "http" });
  let j;
  try { j = JSON.parse(text); } catch { throw Object.assign(new Error(`JSON でない返事(XML・HTML のエラーの紙): ${head}`), { kind: "not_json" }); }
  if (!j || !Array.isArray(j.elements)) throw Object.assign(new Error(`形のちがう返事: ${head}`), { kind: "not_json" });
  if (j.remark && /error|timed out|runtime|out of memory/i.test(j.remark)) throw Object.assign(new Error(`サーバーからの注意書き: ${String(j.remark).slice(0, 160)}`), { kind: "remark" });
  const base = j.osm3s?.timestamp_osm_base || null;
  if (base && now - Date.parse(base) > STALE_DAYS * 86400000) throw Object.assign(new Error(`データが古い(${base})`), { kind: "stale", drop: true });
  return j;
}

// 区切りの返事を、保存する形にする(使う項目だけ。タトゥーなどは keepTags が落とす)。
export function readTile(j) {
  const cnt = j.elements.filter((e) => e.type === "count").map((e) => Number(e.tags?.total || 0));
  if (cnt.length !== 4) throw Object.assign(new Error(`返事の形が想定とちがう(数の行が ${cnt.length} 個)`), { kind: "shape" });
  if (!(cnt[0] >= 1)) throw Object.assign(new Error("このサーバーは県の範囲を持っていない"), { kind: "no_area", drop: true });
  const rows = [];
  for (const e of j.elements) {
    if (e.type === "count") continue;
    const key = e.type[0] + e.id, tags = e.tags || {};
    const why = excluded(tags);
    if (why) { rows.push({ osm: key, x: why }); continue; }
    const [kind] = kindOf(tags);
    if (!kind) { rows.push({ osm: key, x: "no_bath_type" }); continue; }
    const lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon;
    if (typeof lat !== "number" || typeof lon !== "number") { rows.push({ osm: key, x: "no_position" }); continue; }
    rows.push({ osm: key, lat: +lat.toFixed(6), lon: +lon.toFixed(6), tags: keepTags(tags) });
  }
  rows.sort((a, b) => a.osm.localeCompare(b.osm));
  return { rows, hot_spring_points: cnt[1], disused_public_bath: cnt[2], abandoned_public_bath: cnt[3] };
}

// 県の外枠の返事を読む(同じ県の境界が2つ以上あれば、全部が入る枠にする)。
export function readBounds(j, code) {
  const bs = j.elements.filter((e) => e.type === "relation" && e.tags?.["ISO3166-2"] === `JP-${code}` && e.bounds).map((e) => e.bounds);
  if (!bs.length) throw Object.assign(new Error("県の外枠が返ってこなかった"), { kind: "shape" });
  const b = { s: Math.min(...bs.map((x) => x.minlat)), w: Math.min(...bs.map((x) => x.minlon)), n: Math.max(...bs.map((x) => x.maxlat)), e: Math.max(...bs.map((x) => x.maxlon)) };
  const c = { s: Math.max(b.s, JAPAN.s), w: Math.max(b.w, JAPAN.w), n: Math.min(b.n, JAPAN.n), e: Math.min(b.e, JAPAN.e) };
  if (![c.s, c.w, c.n, c.e].every(Number.isFinite) || c.s >= c.n || c.w >= c.e) throw Object.assign(new Error(`県の外枠がおかしい: ${JSON.stringify(b)}`), { kind: "shape" });
  return { s: r4(c.s), w: r4(c.w), n: r4(c.n), e: r4(c.e) };
}

const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch { return d; } };
const writeJson = (f, j, pretty) => { fs.mkdirSync(path.dirname(f), { recursive: true }); const tmp = f + ".tmp"; fs.writeFileSync(tmp, (pretty ? JSON.stringify(j, null, 1) : JSON.stringify(j)) + "\n"); fs.renameSync(tmp, f); };

// 途中経過から、今どこまで終わっているかを数える。
export function progress(out = OUT_DEFAULT, cell = CELL_DEG) {
  const p = { prefs_total: PREFS.length, prefs_done: 0, tiles_done: 0, tiles_known: 0, prefs_without_bounds: [], pending: [] };
  for (const [code, ja] of PREFS) {
    const part = readJson(path.join(out, "parts", `${code}.json`), null);
    if (!part?.bounds) { p.prefs_without_bounds.push(code); continue; }
    const tiles = tilesFor(part.bounds, cell);
    p.tiles_known += tiles.length;
    let left = 0;
    for (const t of tiles) {
      const s = part.tiles?.[t.id];
      if (s?.done) p.tiles_done++;
      else { left++; p.pending.push({ pref: code, name: ja, tile: t.id, tries: s?.tries || 0, error: s?.error || null }); }
    }
    if (!left) p.prefs_done++;
  }
  p.complete = p.prefs_done === PREFS.length;
  return p;
}

// 全部の区切りがそろったあと、1つにまとめる(同じものが2つの区切り・2つの県に出ても1件に数える)。
export function assemble(out = OUT_DEFAULT, { now = Date.now(), cell = CELL_DEG } = {}) {
  const items = new Map();
  const counts = { by_pref: {}, osm_base: null, osm_base_newest: null, servers: {} };
  for (const [code] of PREFS) {
    const part = readJson(path.join(out, "parts", `${code}.json`), null);
    if (!part?.bounds) throw new Error(`${code}: まだ取れていない`);
    const c = { elements: 0, kept: 0, kinds: {}, excluded: {}, unnamed: 0, hot_spring_points: 0, disused_public_bath: 0, abandoned_public_bath: 0, tiles: 0 };
    const seen = new Set();
    for (const t of tilesFor(part.bounds, cell)) {
      const s = part.tiles?.[t.id];
      if (!s?.done) throw new Error(`${code} の区切り ${t.id}: まだ取れていない`);
      c.tiles++;
      c.hot_spring_points += s.hot_spring_points || 0; c.disused_public_bath += s.disused_public_bath || 0; c.abandoned_public_bath += s.abandoned_public_bath || 0;
      counts.servers[s.server] = (counts.servers[s.server] || 0) + 1;
      if (s.osm_base) {
        if (!counts.osm_base || s.osm_base < counts.osm_base) counts.osm_base = s.osm_base;
        if (!counts.osm_base_newest || s.osm_base > counts.osm_base_newest) counts.osm_base_newest = s.osm_base;
      }
      for (const r of s.rows || []) {
        if (seen.has(r.osm)) continue; // 区切りの境目にまたがるものは1回だけ数える
        seen.add(r.osm);
        c.elements++;
        if (r.x) { c.excluded[r.x] = (c.excluded[r.x] || 0) + 1; continue; }
        const [kind] = kindOf(r.tags);
        if (!r.tags.name && !r.tags["name:ja"]) c.unnamed++;
        c.kinds[kind] = (c.kinds[kind] || 0) + 1;
        c.kept++;
        if (!items.has(r.osm)) items.set(r.osm, { osm: r.osm, pref: code, lat: r.lat, lon: r.lon, tags: r.tags });
      }
    }
    counts.by_pref[code] = c;
  }
  const sum = (f) => Object.values(counts.by_pref).reduce((a, c) => a + f(c), 0);
  counts.total = {
    elements: sum((c) => c.elements), kept_before_dedupe: sum((c) => c.kept), unique_osm_objects: items.size, unnamed: sum((c) => c.unnamed),
    hot_spring_points: sum((c) => c.hot_spring_points), disused_public_bath: sum((c) => c.disused_public_bath), abandoned_public_bath: sum((c) => c.abandoned_public_bath),
    tiles: sum((c) => c.tiles), kinds: {}, excluded: {},
  };
  for (const c of Object.values(counts.by_pref)) {
    for (const [k, v] of Object.entries(c.kinds)) counts.total.kinds[k] = (counts.total.kinds[k] || 0) + v;
    for (const [k, v] of Object.entries(c.excluded)) counts.total.excluded[k] = (counts.total.excluded[k] || 0) + v;
  }
  counts.fetched_at = new Date(now).toISOString();
  counts.note = "Overpass API で、都道府県を緯度1度×経度1度の区切りに分けて実測(都道府県の境目にあるものは両方の県で数えることがあるため、unique_osm_objects が重なりを除いた数。源泉・閉店の数は区切りごとの数の合計で、区切りの境目にまたがるものは2回数えることがある)。© OpenStreetMap contributors, ODbL 1.0";
  const extract = { ...LICENSE, osm_base: counts.osm_base, fetched_at: counts.fetched_at, items: [...items.values()].sort((a, b) => a.osm.localeCompare(b.osm)) };
  writeJson(path.join(out, "extract.json"), extract, false);
  writeJson(path.join(out, "counts.json"), { ...LICENSE, ...counts }, true);
  return { extract, counts };
}

// 取得の本体。通信(fetchImpl)・待つ(sleep)・時計(now)は外から渡せる(テストでは偽物を渡す)。
export async function run({
  out = OUT_DEFAULT, fetchImpl = globalThis.fetch, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), now = () => Date.now(), log = console.log,
  endpoints = ENDPOINTS, pauseMs = 5000, budgetMs = 25 * 60000, only = [], timeoutMs = 240000, cell = CELL_DEG, force = false,
} = {}) {
  const t0 = now();
  const parts = path.join(out, "parts");
  const metaFile = path.join(parts, "_run.json");
  let meta = readJson(metaFile, null);
  const same = meta && meta.query_version === QUERY_VERSION && meta.cell_deg === cell;
  if (same && meta.completed_at && !force && t0 - Date.parse(meta.completed_at) <= FRESH_DAYS * 86400000 && fs.existsSync(path.join(out, "extract.json"))) {
    log(`取り終えたばかり(${meta.completed_at})なので、取り直さない。取り直すときは ONSEN_OSM_FORCE=1。`);
    return { complete: true, skipped: true, stop: null, got: 0, requests: 0, progress: progress(out, cell), exit: EXIT.done };
  }
  const why = !meta ? "はじめて" : !same ? "取り方が変わった" : meta.completed_at ? "前回の分は取り終えている" : t0 - Date.parse(meta.started_at) > RESTART_DAYS * 86400000 ? "途中経過が古い" : null;
  if (why) {
    log(`新しく取り始める(${why})`);
    fs.rmSync(parts, { recursive: true, force: true });
    meta = { about: "OSM 取得の途中経過(osm_fetch.mjs が使う)。区切りごとの結果は同じフォルダの 01.json〜47.json。", ...LICENSE, query_version: QUERY_VERSION, cell_deg: cell, started_at: new Date(t0).toISOString(), completed_at: null };
    writeJson(metaFile, meta, true);
  } else log(`続きから(取り始め ${meta.started_at})`);

  // 配布サーバーの切り替え:うまくいっている間は同じサーバー、失敗したら次へ。使えないと分かったサーバーは外す。
  // 3回続けて失敗したサーバーは、今回(この1回の実行)はあと回しにする(ほかに使えるサーバーがある間は聞きに行かない)。
  const alive = [...endpoints];
  const streak = new Map();
  const pick = () => { const good = alive.filter((u) => (streak.get(u) || 0) < 3); const pool = good.length ? good : alive; return pool[cur % pool.length]; };
  let cur = 0, asked = 0, busy = false, requests = 0;
  async function ask(q, label, read) {
    if (asked++) await sleep(pauseMs); // 問い合わせの間は必ずあける
    let last;
    for (let i = 0; i < TRIES; i++) {
      if (!alive.length) throw Object.assign(new Error("使える配布サーバーが無い"), { kind: "no_server" });
      const url = pick();
      try {
        if (busy) throw new Error("同時に2本投げようとした(プログラムのまちがい)");
        busy = true; requests++;
        let r, text;
        try {
          r = await fetchImpl(url, { method: "POST", headers: { "User-Agent": UA, "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" }, body: "data=" + encodeURIComponent(q), signal: AbortSignal.timeout(timeoutMs) });
          text = await r.text();
        } finally { busy = false; }
        const j = parseReply(r.status, text, { now: now() });
        const value = read(j);
        streak.set(url, 0);
        return { value, server: host(url), osm_base: j.osm3s?.timestamp_osm_base || null };
      } catch (e) {
        last = e;
        if (e.drop) { alive.splice(alive.indexOf(url), 1); log(`  ${host(url)} は今回は使わない(${e.message})`); }
        else { cur++; streak.set(url, (streak.get(url) || 0) + 1); }
        const wait = WAITS_MS[i];
        log(`  ${label}: ${host(url)} ${e.message}${i < TRIES - 1 ? ` → ${wait / 1000}秒待ってやり直し (${i + 1}/${TRIES})` : ` (${TRIES}/${TRIES})`}`);
        if (i < TRIES - 1) await sleep(wait);
      }
    }
    throw new Error(String(last?.message || last).slice(0, 300));
  }

  const list = only.length ? PREFS.filter(([c]) => only.includes(c)) : PREFS;
  let fails = 0, got = 0, stop = null;
  const overtime = () => now() - t0 > budgetMs;
  outer: for (const [code, ja] of list) {
    const file = path.join(parts, `${code}.json`);
    const part = readJson(file, null) || { ...LICENSE, pref: code, name: ja, bounds: null, bounds_tries: 0, bounds_error: null, tiles: {} };
    if (!part.bounds) {
      if (overtime()) { stop = "time"; break; }
      try {
        const r = await ask(boundsQuery(code), `${code} ${ja} の外枠`, (j) => readBounds(j, code));
        part.bounds = r.value; part.bounds_error = null; fails = 0; got++;
      } catch (e) {
        part.bounds_tries = (part.bounds_tries || 0) + 1; part.bounds_error = e.message; fails++;
        log(`${code} ${ja}: 外枠が取れなかった → 次の回でもう一度`);
      }
      writeJson(file, part, false);
      if (!part.bounds) { if (fails >= STOP_AFTER_FAILS || !alive.length) { stop = "servers"; break; } continue; }
    }
    const tiles = tilesFor(part.bounds, cell);
    const todo = tiles.filter((t) => !part.tiles[t.id]?.done);
    if (!todo.length) continue;
    log(`${code} ${ja}: 区切り ${tiles.length} 個のうち、残り ${todo.length} 個`);
    for (const t of todo) {
      if (overtime()) { stop = "time"; break outer; }
      try {
        const r = await ask(tileQuery(code, t), `${code} ${ja} 区切り ${t.id}`, readTile);
        part.tiles[t.id] = { done: true, at: new Date(now()).toISOString(), server: r.server, osm_base: r.osm_base, ...r.value };
        fails = 0; got++;
        if (r.value.rows.length) log(`  区切り ${t.id}: ${r.value.rows.length} 件(${r.server})`);
      } catch (e) {
        part.tiles[t.id] = { done: false, tries: (part.tiles[t.id]?.tries || 0) + 1, at: new Date(now()).toISOString(), error: e.message };
        fails++;
        log(`  区切り ${t.id}: 取れなかった → 次の回でもう一度`);
      }
      writeJson(file, part, false); // 1区切りごとに保存
      if (fails >= STOP_AFTER_FAILS || !alive.length) { stop = "servers"; break outer; }
    }
  }
  const p = progress(out, cell);
  meta.progress = { at: new Date(now()).toISOString(), prefs_done: p.prefs_done, prefs_total: p.prefs_total, tiles_done: p.tiles_done, tiles_known: p.tiles_known, prefs_without_bounds: p.prefs_without_bounds, pending: p.pending.slice(0, 200) };
  let result = null;
  if (p.complete) {
    result = assemble(out, { now: now(), cell });
    meta.completed_at = new Date(now()).toISOString();
    log(`全部そろった: ${result.extract.items.length} 件(${JSON.stringify(result.counts.total.kinds)})`);
  } else log(`まだ途中: 都道府県 ${p.prefs_done}/${p.prefs_total}、区切り ${p.tiles_done}/${p.tiles_known}(外枠がまだの県 ${p.prefs_without_bounds.length})。今回 ${got} 個進んだ。${stop === "servers" ? "サーバーの不調が続いたので、いったん終わる。" : stop === "time" ? "時間になったので、いったん保存する。" : ""}`);
  writeJson(metaFile, meta, true);
  return { complete: p.complete, stop, got, requests, progress: p, exit: p.complete ? EXIT.done : stop === "servers" || !got ? EXIT.servers : EXIT.more };
}

// お試し:各サーバーに小さな問い合わせをいくつか聞いて、返事の様子と掛かった時間を表示する(保存しない)。
const plain = (t) => String(t).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
export async function probe({ fetchImpl = globalThis.fetch, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), log = console.log, endpoints = ENDPOINTS, pauseMs = 5000 } = {}) {
  const core = { s: 35, w: 139, n: 36, e: 140 };
  const tests = [
    ["外枠(東京)", boundsQuery("13"), (j) => JSON.stringify(readBounds(j, "13"))],
    ["区切り(東京の中心)", tileQuery("13", core), (j) => `${readTile(j).rows.length} 件`],
    ["区切り(東京の海 25,150)", tileQuery("13", { s: 25, w: 150, n: 26, e: 151 }), (j) => `${readTile(j).rows.length} 件`],
    ["大きな区切り(東京の海 4度 20,148)", tileQuery("13", { s: 20, w: 148, n: 24, e: 152 }), (j) => `${readTile(j).rows.length} 件`],
    ["区切り(北海道 43,141)", tileQuery("01", { s: 43, w: 141, n: 44, e: 142 }), (j) => `${readTile(j).rows.length} 件`],
    ["四角だけ(県の範囲なし 35,139)", `[out:json][timeout:180];(nwr["amenity"="public_bath"](35,139,36,140);nwr["amenity"="foot_bath"](35,139,36,140);nwr["bath:type"]["amenity"!="public_bath"](35,139,36,140););out center tags;`, (j) => `${j.elements.length} 件`],
    ["四角だけ・大きめ(4度 34,136)", `[out:json][timeout:180];(nwr["amenity"="public_bath"](34,136,38,140);nwr["amenity"="foot_bath"](34,136,38,140);nwr["bath:type"]["amenity"!="public_bath"](34,136,38,140););out ids;`, (j) => `${j.elements.length} 件`],
    ["県まるごと(東京・番号だけ)", `[out:json][timeout:180];area["ISO3166-2"="JP-13"]["admin_level"="4"]->.a;(nwr["amenity"="public_bath"](area.a);nwr["amenity"="foot_bath"](area.a);nwr["bath:type"]["amenity"!="public_bath"](area.a););out ids;`, (j) => `${j.elements.length} 件`],
  ];
  let n = 0;
  for (const url of endpoints) {
    for (const [label, q, read] of tests) {
      if (n++) await sleep(pauseMs);
      const t = Date.now();
      try {
        const r = await fetchImpl(url, { method: "POST", headers: { "User-Agent": UA, "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" }, body: "data=" + encodeURIComponent(q), signal: AbortSignal.timeout(240000) });
        const text = await r.text();
        const ms = Date.now() - t;
        try { const j = parseReply(r.status, text); log(`${host(url)} ${label}: ${ms}ms ${read(j)} 基準時刻 ${j.osm3s?.timestamp_osm_base}`); }
        catch (e) { log(`${host(url)} ${label}: HTTP ${r.status} ${ms}ms 読めない: ${e.message} / ${plain(text).slice(0, 400)}`); }
      } catch (e) { log(`${host(url)} ${label}: 通信できない ${Date.now() - t}ms ${e.message}`); }
    }
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const env = process.env;
  const endpoints = (env.ONSEN_OSM_ENDPOINTS || "").split(",").map((x) => x.trim()).filter(Boolean);
  const opts = { ...(endpoints.length ? { endpoints } : {}), ...(env.ONSEN_OSM_PAUSE_MS ? { pauseMs: Number(env.ONSEN_OSM_PAUSE_MS) } : {}) };
  if (process.argv.includes("--probe")) { await probe(opts); process.exit(0); }
  const only = (env.ONSEN_OSM_PREFS || "").split(",").map((x) => x.trim()).filter(Boolean);
  const r = await run({ ...opts, only, force: env.ONSEN_OSM_FORCE === "1", ...(env.ONSEN_OSM_BUDGET_MIN ? { budgetMs: Number(env.ONSEN_OSM_BUDGET_MIN) * 60000 } : {}) });
  process.exit(r.exit);
}
