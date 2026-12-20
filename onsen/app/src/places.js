// 施設のデータを読む(3つの層をアプリの中でつなぐ)。
//   A 土台(places.json:OSM+自社で足した施設。公開・ODbL)… 名前・場所・種類
//   B 公式のタトゥー情報(official.json。OSM 由来ではない)… 施設番号(place)でつなぐ
//   C 報告の集計(reports.json。OSM 由来ではない)… 施設番号でつなぐ
// データはアプリの中だけ(電波なしで読める)。外へ何も送らない。
import PLACES from "./data/places.json";
import OFFICIAL from "./data/official.json";
import REPORTS from "./data/reports.json";

export const KINDS = PLACES.kinds;
export const PREFS = PLACES.prefs.map(([code, ja, en]) => ({ code, ja, en }));
// 足湯は服のまま足だけ入るので、タトゥーの欄を出さない(設計書 1-2)
export const NO_TATTOO_KINDS = ["foot_bath"];
export const tattooApplies = (p) => !!p && !NO_TATTOO_KINDS.includes(p.kind);

const decode = ([id, name_ja, name_en, k, pref, lat, lon, city, address_ja, website, o]) =>
  ({ id, name_ja, name_en, kind: KINDS[k] || "bath", pref, lat, lon, city, address_ja, website, origin: PLACES.origins[o] || "osm" });
export const ALL = PLACES.places.map(decode);
export const BY_ID = new Map(ALL.map((p) => [p.id, p]));
export const OFFICIAL_BY_ID = new Map((OFFICIAL.entries || []).map((e) => [e.place, e]));
export const REPORTS_BY_ID = new Map(Object.entries(REPORTS.facilities || {}));
export const SOURCES = OFFICIAL.sources || {};
export const AREAS = OFFICIAL.areas || [];
export const OSM_BASE = PLACES.osm_base;

export const officialOf = (p) => (p && tattooApplies(p) ? OFFICIAL_BY_ID.get(p.id) || null : null);
export const reportsOf = (p) => (p && tattooApplies(p) ? REPORTS_BY_ID.get(p.id) || null : null);
export const isVerified = (p) => !!officialOf(p);
export const hasMap = (p) => typeof p?.lat === "number" && typeof p?.lon === "number";

// 表示する名前:英語の画面では英語名(無ければ日本語名)、日本語の画面では日本語名
export const nameOf = (p, lang) => (lang === "ja" ? p.name_ja : p.name_en || p.name_ja);
export const subNameOf = (p, lang) => (lang === "ja" ? p.name_en || "" : p.name_en ? p.name_ja : "");
export const prefName = (code, lang) => { const x = PREFS.find((p) => p.code === code); return x ? (lang === "ja" ? x.ja : x.en) : ""; };

// 一覧の並び:公式で確かめた施設を先に、そのあと名前の順(設計書 3-4)
export const sortForList = (list, lang) =>
  [...list].sort((a, b) => (isVerified(b) - isVerified(a)) || nameOf(a, lang).localeCompare(nameOf(b, lang), lang === "ja" ? "ja" : "en"));

// 名前で探す(日本語・英語・かなのどれでも。全角半角の違いは見ない)
const norm = (s) => String(s || "").normalize("NFKC").toLowerCase().replace(/\s+/g, "");
export function searchByName(q, list = ALL, limit = 100) {
  const n = norm(q);
  if (n.length < 1) return [];
  const out = [];
  for (const p of list) { if (norm(p.name_ja).includes(n) || norm(p.name_en).includes(n) || norm(p.city).includes(n)) { out.push(p); if (out.length >= limit) break; } }
  return out;
}

export const countByPref = () => { const m = {}; for (const p of ALL) m[p.pref] = (m[p.pref] || 0) + 1; return m; };
export const TOTALS = { places: ALL.length, verified: ALL.filter(isVerified).length, withReports: ALL.filter((p) => !!reportsOf(p)).length };
