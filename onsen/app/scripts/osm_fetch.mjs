// OSM の Overpass から、日本国内の温泉・銭湯・足湯を都道府県ごとに取り出し、件数を実測する。
// 通信が要るので GitHub Actions(.github/workflows/onsen-osm.yml)で動かす。手元では動かさなくてよい。
//   node scripts/osm_fetch.mjs            … 47都道府県を順に取得 → ../data/osm/extract.json と counts.json
//   ONSEN_OSM_PREFS=13,14 node ...        … 一部の都道府県だけ(試し用。結果は保存しない)
// Overpass に負担をかけない決まり:1回に1都道府県・次の問い合わせまで 20 秒あける・混んでいたら待って(最大4回)やり直す・
// 失敗した都道府県は最後にもう一度だけ回す。それでも失敗があれば保存しない(中途半端なデータを入れない)。同時に2つ以上は投げない。
// タトゥーの情報は取らない(osm_lib.mjs の keepTags が項目をしぼる)。
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { PREFS, keepTags, kindOf, excluded } from "./osm_lib.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(HERE, "../../data/osm");
const ENDPOINTS = ["https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter", "https://maps.mail.ru/osm/tools/overpass/api/interpreter"];
const PAUSE = Number(process.env.ONSEN_OSM_PAUSE_MS || 20000);
const UA = "osm-onsen-extract/1.0 (small batch, one request at a time)";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const query = (code) => `[out:json][timeout:600];
area["ISO3166-2"="JP-${code}"]["admin_level"="4"]->.a;
(
  nwr["amenity"="public_bath"](area.a);
  nwr["amenity"="foot_bath"](area.a);
  nwr["bath:type"]["amenity"!="public_bath"](area.a);
)->.baths;
.baths out center tags;
nwr["natural"="hot_spring"](area.a); out count;
nwr["disused:amenity"="public_bath"](area.a); out count;
nwr["abandoned:amenity"="public_bath"](area.a); out count;`;

async function ask(q, label) {
  let last;
  const TRIES = 5;
  for (let i = 0; i < TRIES; i++) {
    const url = ENDPOINTS[i % ENDPOINTS.length];
    try {
      const r = await fetch(url, { method: "POST", headers: { "User-Agent": UA, "Content-Type": "application/x-www-form-urlencoded" }, body: "data=" + encodeURIComponent(q), signal: AbortSignal.timeout(660000) });
      if (r.status === 429 || r.status === 504 || r.status >= 500) throw new Error(`HTTP ${r.status}`);
      const text = await r.text();
      if (!r.ok) throw new Error(`HTTP ${r.status}: ${text.slice(0, 200)}`);
      let j;
      try { j = JSON.parse(text); } catch { throw new Error(`JSON でない返事: ${text.replace(/\s+/g, " ").slice(0, 300)}`); }
      if (j.remark && /error|timed out|runtime/i.test(j.remark)) throw new Error(`Overpass remark: ${j.remark}`);
      return j;
    } catch (e) {
      last = e;
      const wait = 90000 * (i + 1);
      console.log(`  ${label}: ${url.split("/")[2]} ${e.message} → ${wait / 1000}秒待ってやり直し (${i + 1}/${TRIES})`);
      if (i < TRIES - 1) await sleep(wait);
    }
  }
  throw new Error(`${label}: 取得できなかった (${last?.message})`);
}

const only = (process.env.ONSEN_OSM_PREFS || "").split(",").map((x) => x.trim()).filter(Boolean);
const list = only.length ? PREFS.filter(([c]) => only.includes(c)) : PREFS;
const items = new Map();
const counts = { by_pref: {}, osm_base: null };
let n = 0;
const failed = [];
async function one(code, ja) {
  const j = await ask(query(code), `${code} ${ja}`);
  counts.osm_base ||= j.osm3s?.timestamp_osm_base || null;
  const c = { elements: 0, kept: 0, kinds: {}, excluded: {}, unnamed: 0, hot_spring_points: 0, disused_public_bath: 0, abandoned_public_bath: 0 };
  const cnt = j.elements.filter((e) => e.type === "count").map((e) => Number(e.tags?.total || 0));
  [c.hot_spring_points, c.disused_public_bath, c.abandoned_public_bath] = [cnt[0] || 0, cnt[1] || 0, cnt[2] || 0];
  for (const e of j.elements) {
    if (e.type === "count") continue;
    c.elements++;
    const tags = e.tags || {};
    const why = excluded(tags);
    if (why) { c.excluded[why] = (c.excluded[why] || 0) + 1; continue; }
    const [kind] = kindOf(tags);
    if (!kind) { c.excluded.no_bath_type = (c.excluded.no_bath_type || 0) + 1; continue; }
    const lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon;
    if (typeof lat !== "number" || typeof lon !== "number") { c.excluded.no_position = (c.excluded.no_position || 0) + 1; continue; }
    if (!tags.name && !tags["name:ja"]) c.unnamed++;
    c.kinds[kind] = (c.kinds[kind] || 0) + 1;
    c.kept++;
    const key = e.type[0] + e.id;
    if (!items.has(key)) items.set(key, { osm: key, pref: code, lat: +lat.toFixed(6), lon: +lon.toFixed(6), tags: keepTags(tags) });
  }
  counts.by_pref[code] = c;
  console.log(`${code} ${ja}: 取得 ${c.elements} / 使う ${c.kept} ${JSON.stringify(c.kinds)} 源泉 ${c.hot_spring_points}`);
}
for (const [code, ja] of list) {
  if (n++) await sleep(PAUSE);
  try { await one(code, ja); } catch (e) { console.log(`  ${e.message} → 最後にもう一度`); failed.push([code, ja]); }
}
if (failed.length) {
  console.log(`\nもう一度: ${failed.map(([c]) => c).join(",")}(5分待ってから)`);
  await sleep(300000);
  for (const [code, ja] of failed) { await sleep(PAUSE); await one(code, ja); }
}
if (only.length) { console.log("(一部だけの試しなので保存しない)"); process.exit(0); }
const sum = (f) => Object.values(counts.by_pref).reduce((a, c) => a + f(c), 0);
counts.total = {
  elements: sum((c) => c.elements), kept_before_dedupe: sum((c) => c.kept), unique_osm_objects: items.size, unnamed: sum((c) => c.unnamed),
  hot_spring_points: sum((c) => c.hot_spring_points), disused_public_bath: sum((c) => c.disused_public_bath), abandoned_public_bath: sum((c) => c.abandoned_public_bath),
  kinds: {}, excluded: {},
};
for (const c of Object.values(counts.by_pref)) {
  for (const [k, v] of Object.entries(c.kinds)) counts.total.kinds[k] = (counts.total.kinds[k] || 0) + v;
  for (const [k, v] of Object.entries(c.excluded)) counts.total.excluded[k] = (counts.total.excluded[k] || 0) + v;
}
counts.fetched_at = new Date().toISOString();
counts.note = "Overpass API で都道府県ごとに実測(都道府県の境目にあるものは両方で数えることがあるため、unique_osm_objects が重なりを除いた数)。© OpenStreetMap contributors, ODbL 1.0";
const extract = { license: "ODbL-1.0", attribution: "© OpenStreetMap contributors", osm_base: counts.osm_base, fetched_at: counts.fetched_at, items: [...items.values()].sort((a, b) => a.osm.localeCompare(b.osm)) };
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "extract.json"), JSON.stringify(extract) + "\n");
fs.writeFileSync(path.join(OUT, "counts.json"), JSON.stringify(counts, null, 1) + "\n");
console.log(`\n保存: ${items.size} 件(${JSON.stringify(counts.total.kinds)})`);
