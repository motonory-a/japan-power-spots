// 3つの層をそろえて、アプリ用のデータを作る(通信なし。手元でも Actions でも同じ結果になる)。
//   node scripts/build_layers.mjs           … 作り直す
//   node scripts/build_layers.mjs --check   … 作り直した結果が、置いてあるファイルと同じかだけ確かめる(テスト用)
// 層(設計書 2026-12-20 1-1):
//   A 土台(公開・ODbL)  : onsen/data/osm/extract.json(OSM)+ data/a/additions.json(自社で足した施設)
//                          + data/a/overrides.json(自社で直した所)− data/a/hidden.json(閉店など隠したもの)
//                          → data/a/places_a.json(公開する土台)・data/a/dedupe_log.json(まとめた記録)
//   B 公式のタトゥー情報 : data/b/official.json(OSM から1件も取らない。A とは施設番号だけでつなぐ)
//   C 報告の集計         : data/c/reports.json(OSM から取らない。A とは施設番号だけでつなぐ)
//   アプリ用             : app/src/data/places.json(A を小さくしたもの)・official.json(B)・reports.json(C)
// 施設番号:自社の通し番号(OR000001…)。OSM の番号は横に持つだけ(変わることがあるため)。data/a/id_registry.json で固定する。
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import { PREFS, KINDS, kindOf, excluded, normName, meters, sameName } from "./osm_lib.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ROOTS = (app = path.resolve(HERE, "..")) => ({ app, data: path.resolve(app, "../data") });
const read = (f, d) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : d);
const PREF_JA = Object.fromEntries(PREFS.map(([c, ja]) => [c, ja]));
const PREF_BY_JA = Object.fromEntries(PREFS.map(([c, ja]) => [ja, c]));
export const prefOfAddress = (a = "") => { const m = String(a).match(/^(北海道|東京都|大阪府|京都府|.{2,3}県)/); return m ? PREF_BY_JA[m[1]] || null : null; };
const DEDUPE_M = 100;
export const ORIGINS = ["osm", "ryuride", "osm+ryuride"];

function addressOf(t) {
  if (t["addr:full"]) return t["addr:full"];
  const parts = [t["addr:province"], t["addr:city"], t["addr:quarter"], t["addr:neighbourhood"]].filter(Boolean).join("");
  const num = [t["addr:block_number"], t["addr:housenumber"]].filter(Boolean).join("-");
  return t["addr:city"] ? parts + num : "";
}
const web = (t) => { const u = t.website || t["contact:website"] || ""; return /^https?:\/\/\S+$/.test(u) ? u : ""; };
const prefer = (a, b) => {
  // まとめるときに残すほう:公衆浴場 > 宿、種類が名札で決まったもの > 名前から、項目の多いほう、OSM 番号の小さいほう
  const score = (x) => [x.tags.amenity === "public_bath" ? 1 : 0, x.kind_from === "tag" ? 1 : 0, Object.keys(x.tags).length];
  const sa = score(a), sb = score(b);
  for (let i = 0; i < sa.length; i++) if (sa[i] !== sb[i]) return sa[i] > sb[i] ? a : b;
  return a.osm < b.osm ? a : b;
};

export function build(roots = ROOTS(), { today = new Date().toISOString().slice(0, 10) } = {}) {
  const D = (...x) => path.join(roots.data, ...x);
  const extract = read(D("osm/extract.json"), { items: [], osm_base: null });
  const additions = read(D("a/additions.json"), { places: [] });
  const overrides = read(D("a/overrides.json"), { osm: {} });
  const hidden = read(D("a/hidden.json"), { places: {} });
  const registry = read(D("a/id_registry.json"), { next: 1, ids: {} });
  const official = read(D("b/official.json"), { entries: [] });
  const reports = read(D("c/reports.json"), { facilities: {} });
  const log = { merged: [], skipped: { unnamed: 0, excluded: 0, no_kind: 0, outside_japan: 0 }, adopted: [] };

  // 1) OSM の1件ずつを形にする
  const items = [];
  for (const it of extract.items || []) {
    const t = it.tags || {};
    if (excluded(t)) { log.skipped.excluded++; continue; }
    const [kind, kind_from] = kindOf(t);
    if (!kind) { log.skipped.no_kind++; continue; }
    const name_ja = t["name:ja"] || t.name || "";
    if (!name_ja) { log.skipped.unnamed++; continue; }
    if (!PREF_JA[it.pref]) { log.skipped.outside_japan++; continue; }
    items.push({ osm: it.osm, lat: it.lat, lon: it.lon, pref: it.pref, tags: t, kind, kind_from, name_ja });
  }
  // 2) OSM の中の重複をまとめる(100m 以内で名前がほぼ同じ)。まとめた記録を残す。
  items.sort((a, b) => a.osm.localeCompare(b.osm));
  const cell = (x) => `${Math.floor(x.lat / 0.002)}:${Math.floor(x.lon / 0.0025)}`;
  const grid = new Map();
  for (const x of items) { const k = cell(x); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(x); }
  const parent = new Map(items.map((x) => [x.osm, x.osm]));
  const find = (k) => { while (parent.get(k) !== k) { parent.set(k, parent.get(parent.get(k))); k = parent.get(k); } return k; };
  for (const x of items) {
    const [a, b] = cell(x).split(":").map(Number);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const y of grid.get(`${a + i}:${b + j}`) || []) {
      if (y.osm <= x.osm) continue;
      if (meters(x, y) <= DEDUPE_M && sameName(x.name_ja, y.name_ja)) { const rx = find(x.osm), ry = find(y.osm); if (rx !== ry) parent.set(ry, rx); }
    }
  }
  const groups = new Map();
  for (const x of items) { const r = find(x.osm); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(x); }
  const places = [];
  for (const g of groups.values()) {
    const keep = g.reduce(prefer);
    const others = g.filter((x) => x !== keep).map((x) => x.osm).sort();
    if (others.length) log.merged.push({ kept: keep.osm, merged: others, name: keep.name_ja });
    const t = keep.tags, o = overrides.osm?.[keep.osm] || {};
    places.push({
      key: keep.osm, keys: [keep.osm, ...others], osm: keep.osm, also_osm: others,
      name_ja: o.name_ja || keep.name_ja, name_en: o.name_en || t["name:en"] || "", kana: t["name:ja-Hira"] || t["name:ja_kana"] || t["name:ja-Kana"] || "",
      kind: o.kind || keep.kind, kind_from: o.kind ? "ryuride" : keep.kind_from,
      lat: keep.lat, lon: keep.lon, pref: keep.pref, city: o.city || t["addr:city"] || "",
      address_ja: o.address_ja || addressOf(t), address_from: o.address_ja ? o.address_from || "official" : addressOf(t) ? "osm" : "",
      website: o.website || web(t), origin: Object.keys(o).length ? "osm+ryuride" : "osm", adopt: o.adopt || null,
    });
  }
  // 3) 自社で足した施設(OSM に無いもの)。OSM 側に同じ施設が見つかって overrides で adopt されたものは足さない。
  const adopted = new Set(places.map((x) => x.adopt).filter(Boolean));
  for (const a of additions.places || []) {
    if (adopted.has(a.key)) { log.adopted.push(a.key); continue; }
    places.push({
      key: a.key, keys: [a.key], osm: "", also_osm: [], name_ja: a.name_ja, name_en: a.name_en || "", kana: a.kana || "",
      kind: a.kind, kind_from: "ryuride", lat: a.lat ?? null, lon: a.lon ?? null, pref: a.pref || prefOfAddress(a.address_ja), city: a.city || "",
      address_ja: a.address_ja || "", address_from: a.address_from || "", website: a.website || "", origin: "ryuride", adopt: null,
    });
  }
  // 4) 施設番号を決める(前に付けた番号はそのまま。adopt は自社で足したときの番号を引きつぐ)
  const ids = { ...registry.ids };
  let next = registry.next || 1;
  places.sort((a, b) => a.key.localeCompare(b.key));
  for (const p of places) {
    const known = [p.adopt, ...p.keys].filter(Boolean).map((k) => ids[k]).filter(Boolean).sort();
    p.id = known[0] || `OR${String(next++).padStart(6, "0")}`;
    for (const k of p.keys) ids[k] = p.id;
  }
  // 5) 隠したもの(閉店など)を外す。消さずに hidden.json に残す(取り直したときに復活させないため)
  const visible = places.filter((p) => !hidden.places?.[p.id]);
  visible.sort((a, b) => a.id.localeCompare(b.id));
  const A = visible.map((p) => ({
    id: p.id, osm: p.osm, also_osm: p.also_osm, name_ja: p.name_ja, name_en: p.name_en, kana: p.kana, kind: p.kind, kind_from: p.kind_from,
    lat: p.lat, lon: p.lon, pref: p.pref, city: p.city, address_ja: p.address_ja, address_from: p.address_from, website: p.website, origin: p.origin,
  }));
  const count = (f) => A.reduce((m, p) => ((m[f(p)] = (m[f(p)] || 0) + 1), m), {});
  const placesA = {
    about: "Onsen Ready の土台データ(層A)。温泉・銭湯・足湯などの名前・場所・種類。タトゥーの情報は入っていない(別の層で、OSM 由来ではない)。",
    license: "ODbL-1.0", license_url: "https://opendatacommons.org/licenses/odbl/1-0/",
    attribution: "© OpenStreetMap contributors", attribution_url: "https://www.openstreetmap.org/copyright",
    osm_base: extract.osm_base || null, total: A.length, by_kind: count((p) => p.kind), by_pref: count((p) => p.pref), places: A,
  };
  // 6) アプリ用(小さくした A と、B・C の写し)
  const app = {
    v: 1, origins: ORIGINS, osm_base: extract.osm_base || null, total: A.length, kinds: KINDS, prefs: PREFS.map(([c, ja, en]) => [c, ja, en]),
    // 並び: [番号, 名前(日), 名前(英), 種類の番号, 都道府県, 緯度, 経度, 市町村, 住所, ウェブサイト, 出どころ(0=OSM 1=自社 2=OSM+自社で直した)]
    places: A.map((p) => [p.id, p.name_ja, p.name_en, KINDS.indexOf(p.kind), p.pref, p.lat, p.lon, p.city, p.address_ja, p.website, ORIGINS.indexOf(p.origin)]),
  };
  const out = {
    "a/places_a.json": placesA,
    "a/id_registry.json": { about: "施設番号の台帳。OSM の番号(n/w/r)や自社で足した施設(r:)と、自社の通し番号を結ぶ。番号は使い回さない。", next, ids: Object.fromEntries(Object.entries(ids).sort()) },
    "a/dedupe_log.json": { about: "重複をまとめた記録と、入れなかった件数(build_layers.mjs が作る)", ...log },
  };
  const appOut = { "src/data/places.json": app, "src/data/official.json": official, "src/data/reports.json": reports };
  return { out, appOut, A, placesA, official, reports };
}

const dump = (j) => JSON.stringify(j, null, 1) + "\n";
const dumpApp = (j) => JSON.stringify(j) + "\n";
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const roots = ROOTS();
  const r = build(roots);
  const files = [...Object.entries(r.out).map(([f, j]) => [path.join(roots.data, f), dump(j)]), ...Object.entries(r.appOut).map(([f, j]) => [path.join(roots.app, f), f.endsWith("places.json") ? dumpApp(j) : dump(j)])];
  if (process.argv.includes("--check")) {
    const diff = files.filter(([f, s]) => !fs.existsSync(f) || fs.readFileSync(f, "utf8") !== s).map(([f]) => path.relative(roots.app, f));
    console.log(diff.length ? `NG  作り直すと変わるファイル: ${diff.join(", ")}(node scripts/build_layers.mjs を動かす)` : "OK  置いてあるデータは作り直した結果と同じ");
    process.exit(diff.length ? 1 : 0);
  }
  for (const [f, s] of files) { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); }
  console.log(`層A ${r.A.length} 件 ${JSON.stringify(r.placesA.by_kind)} / 公式(B) ${r.official.entries?.length || 0} 件 / 報告(C) ${Object.keys(r.reports.facilities || {}).length} 施設`);
}
