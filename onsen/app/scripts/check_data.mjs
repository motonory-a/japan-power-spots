// 3つの層(A 土台・B 公式のタトゥー情報・C 報告の集計)とアプリ用データの点検。データを足したり直したりしたら必ず動かす。
//   node scripts/check_data.mjs            … 点検して結果を出す(問題があれば終了コード1)
// 決まり(設計書 2026-12-20、代表の決定 ②④⑧):
//  A:ODbL と OSM の出典を明記。タトゥーの情報を入れない。施設番号は OR+6桁で重ならない。野湯(源泉)は入れない。
//  B:OSM から1件も取らない(OSM の項目・OSM の出典を持たない)。全件に公式の出典URLと最終確認日。施設とは番号(place)だけでつなぐ。
//    公式で確かめられないものは "unverified"。推測で埋めない。口コミ・ブログ・まとめは出典にしない。説明は日英、自分の言葉で短く。
//  C:OSM から取らない。件数と月だけ(1件ずつの文章を入れない)。施設とは番号だけでつなぐ。
//  アプリ用(app/src/data):A を小さくしたもの・B と C の写しが、元と同じであること。
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import { KINDS, PREFS } from "./osm_lib.mjs";

export const STATUSES = ["ok", "cover", "private_only", "ng", "unverified"];
export const SOURCE_KINDS = ["facility", "operator", "municipal", "tourism_official"];
const B_FIELDS = ["place", "legacy_id", "area", "tattoo", "day_use", "note_en", "note_ja", "source", "checked", "conditions"];
const A_FIELDS = ["id", "osm", "also_osm", "name_ja", "name_en", "kana", "kind", "kind_from", "lat", "lon", "pref", "city", "address_ja", "address_from", "website", "origin"];
const C_MONTH_KEYS = ["asked_allowed", "covered_allowed", "redirected_private", "refused"];
// 出典にしてはいけない場所(口コミ・ブログ・まとめ・予約サイト・地図・OSM)
export const BAD_HOSTS = /(nifty|jorudan|tripadvisor|ameblo|note\.com|hatena|livedoor|fc2|blogspot|wordpress\.com|klook|japanese-onsen\.com|onedayawaytravel|japan-experience|tsunagujapan|gltjp|aumo|rurubu|jalan|rakuten|booking\.com|expedia|google\.|goo\.gl|timeout|matcha-jp|japankuru|umetravel|haniseoul|sakuramobile|yukoyuko|4travel|tabi-mag|asahi-net|honichi|san-tatsu|mapfan|tokubai|instagram|facebook|x\.com|twitter|youtube|tiktok|reddit|openstreetmap|osm\.org|overpass)/i;
const host = (u) => (String(u).match(/^https:\/\/([^/?#:]+)/) || [])[1] || "";
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s + "T00:00:00Z")) && new Date(s + "T00:00:00Z").toISOString().slice(0, 10) === s;
const PREF_CODES = new Set(PREFS.map(([c]) => c));
const JA = /[\u3040-\u30FF\u4E00-\u9FFF]/;
const inJapan = (lat, lon) => lat >= 20 && lat <= 46.5 && lon >= 122 && lon <= 154.5;

export function validate({ A, B, C, extract, registry, app }, { today = new Date().toISOString().slice(0, 10) } = {}) {
  const errors = [], warnings = [];
  const E = (id, m) => errors.push(`${id}: ${m}`), W = (id, m) => warnings.push(`${id}: ${m}`);

  // ---- A 土台(公開・ODbL) ----
  if (A?.license !== "ODbL-1.0") E("A", "ライセンス(ODbL-1.0)の表示が無い");
  if (A?.attribution !== "© OpenStreetMap contributors" || A?.attribution_url !== "https://www.openstreetmap.org/copyright") E("A", "OSM の出典表示(© OpenStreetMap contributors と copyright への住所)が無い");
  const places = A?.places || [];
  if (!places.length) E("A", "施設が無い");
  if (A?.total !== places.length) E("A", "total と件数が合わない");
  if (/tattoo|タトゥー|刺青|入れ墨/i.test(JSON.stringify(places))) E("A", "土台(A)にタトゥーの情報が入っている(A はタトゥーを持たない)");
  const ids = new Set();
  for (const p of places) {
    const id = p?.id || "(番号なし)";
    for (const k of Object.keys(p)) if (!A_FIELDS.includes(k)) E(id, `A に決まりに無い項目「${k}」`);
    if (!/^OR\d{6}$/.test(p.id || "")) E(id, "施設番号の形が不正(OR+6桁)");
    if (ids.has(p.id)) E(id, "施設番号の重複"); ids.add(p.id);
    if (!p.name_ja || !String(p.name_ja).trim()) E(id, "名前(日本語)が無い");
    if (!KINDS.includes(p.kind)) E(id, `知らない種類: ${p.kind}`);
    if (!PREF_CODES.has(p.pref)) E(id, `都道府県が不正: ${p.pref}`);
    if (!["osm", "ryuride", "osm+ryuride"].includes(p.origin)) E(id, `出どころが不正: ${p.origin}`);
    if (p.origin !== "ryuride" && !/^[nwr]\d+$/.test(p.osm || "")) E(id, "OSM 由来なのに OSM 番号が無い");
    if (p.lat === null || p.lon === null) { if (p.origin !== "ryuride") E(id, "OSM 由来なのに場所が無い"); else W(id, "場所(緯度経度)がまだ無い(地図に出ない)"); }
    else if (typeof p.lat !== "number" || typeof p.lon !== "number" || !inJapan(p.lat, p.lon)) E(id, `場所が日本の外か不正: ${p.lat},${p.lon}`);
    if (p.website && !/^https?:\/\/\S+$/.test(p.website)) E(id, "ウェブサイトの形が不正");
    if (registry && registry.ids && !Object.values(registry.ids).includes(p.id)) E(id, "施設番号が台帳(id_registry.json)に無い");
  }
  if (/https?:\/\/[^"]+\.(jpe?g|png|gif|webp|heic)(\?[^"]*)?"/i.test(JSON.stringify(A || {}))) E("A", "画像の住所が入っている(写真は使わない)");
  if (registry) {
    const used = Object.values(registry.ids || {});
    const max = Math.max(0, ...used.map((x) => Number(String(x).slice(2))));
    if ((registry.next || 0) <= max) E("台帳", "次の番号(next)が使った番号以下(番号を使い回すおそれ)");
  }
  // OSM から取り出したもの
  if (extract) {
    if (extract.items?.length && (extract.license !== "ODbL-1.0" || extract.attribution !== "© OpenStreetMap contributors")) E("extract", "OSM の取得結果にライセンス・出典の表示が無い");
    const bad = (extract.items || []).filter((x) => Object.keys(x.tags || {}).some((k) => /tattoo|opening_hours|fee|charge|phone/i.test(k)));
    if (bad.length) E("extract", `OSM から取ってはいけない項目(タトゥー・営業時間・料金・電話)がある: ${bad.slice(0, 3).map((x) => x.osm).join(", ")}`);
    if ((extract.items || []).some((x) => x.tags?.natural === "hot_spring" && !x.tags?.amenity && !x.tags?.["bath:type"])) E("extract", "野湯・源泉(natural=hot_spring)が入っている");
  }

  // ---- B 公式のタトゥー情報(OSM 由来ではない) ----
  if (B?.derived_from_osm !== false) E("B", "derived_from_osm: false が無い(B は OSM から取らない)");
  if (JSON.stringify(B?.statuses) !== JSON.stringify(STATUSES)) E("B", "状態の種類が決まりと違う");
  if (JSON.stringify(B?.source_kinds) !== JSON.stringify(SOURCE_KINDS)) E("B", "出典の種類が決まりと違う");
  for (const [h, s] of Object.entries(B?.sources || {})) {
    if (!SOURCE_KINDS.includes(s?.kind)) E(`sources.${h}`, `出典の種類(kind)が不正: ${s?.kind}`);
    if (!s?.publisher || s.publisher.length < 3) E(`sources.${h}`, "発行元(publisher)が無い");
    if (BAD_HOSTS.test(h)) E(`sources.${h}`, "口コミ・ブログ・まとめ・予約サイト・OSM は出典にできない");
    if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(h)) E(`sources.${h}`, "ホスト名の形が不正");
  }
  const areas = new Set((B?.areas || []).map((r) => r.id));
  const byId = new Map(places.map((p) => [p.id, p]));
  const seen = new Set();
  const entries = B?.entries || [];
  if (!entries.length) E("B", "公式の情報が無い");
  for (const f of entries) {
    const id = f?.legacy_id || f?.place || "(不明)";
    for (const k of Object.keys(f)) if (!B_FIELDS.includes(k)) E(id, `B に決まりに無い項目「${k}」(名前・場所・OSM の項目は A に置く)`);
    if (!byId.has(f.place)) E(id, `施設番号 ${f.place} が土台(A)に無い`);
    else if (byId.get(f.place).kind === "foot_bath") E(id, "足湯にタトゥーの情報を付けている(足湯はタトゥー欄なし)");
    if (seen.has(f.place)) E(id, "同じ施設に公式の情報が2つある"); seen.add(f.place);
    if (f.area && !areas.has(f.area)) E(id, `知らない観光地域: ${f.area}`);
    if (!STATUSES.includes(f.tattoo)) E(id, `タトゥーの扱いが不正: ${f.tattoo}(確かめられないものは unverified)`);
    if (!(f.day_use === null || typeof f.day_use === "boolean")) E(id, "day_use は true/false/null");
    const h = host(f.source);
    if (!h) E(id, "公式の出典URL(https)が無い");
    else if (!B.sources?.[h]) E(id, `出典の場所 ${h} が sources(公式の一覧)に登録されていない`);
    if (BAD_HOSTS.test(f.source || "")) E(id, "口コミ・ブログ・まとめ・OSM は出典にできない");
    if (!isDate(f.checked || "")) E(id, `最終確認日の形が不正: ${f.checked}`);
    else {
      if (f.checked > today) E(id, `最終確認日が未来: ${f.checked}`);
      if (f.checked < "2026-01-01") E(id, `最終確認日が古すぎる: ${f.checked}`);
      const days = (Date.parse(today) - Date.parse(f.checked)) / 86400000;
      if (days > 180) W(id, `最終確認から ${Math.round(days)} 日。確かめ直す時期`);
    }
    if (typeof f.note_en !== "string" || !f.note_en.trim()) E(id, "説明(英語)が無い");
    if ((f.note_en || "").length > 240) E(id, "説明(英語)が長すぎる(公式ページを丸写ししない。240字まで)");
    if (JA.test(f.note_en || "")) E(id, "説明(英語)に日本語が混ざっている");
    if (typeof f.note_ja !== "string" || !JA.test(f.note_ja)) E(id, "説明(日本語)が無い");
    if ((f.note_ja || "").length > 160) E(id, "説明(日本語)が長すぎる(160字まで)");
    if (f.tattoo === "unverified" && /\b(welcome|accept(s|ed)?|allowed|ok)\b/i.test(f.note_en || "") && !/(not|without|only)/i.test(f.note_en)) E(id, "未確認なのに「OK」のような説明");
    if (f.tattoo === "unverified" && /(OK|入れます|入浴できます)/.test(f.note_ja || "") && !/(ない|ません)/.test(f.note_ja)) E(id, "未確認なのに「OK」のような説明(日本語)");
  }
  if (/openstreetmap|"osm"|"also_osm"|"lat"|"lon"|"tags"/i.test(JSON.stringify(B?.entries || []))) E("B", "公式の情報に OSM の項目・場所が混ざっている(B は OSM から取らない)");

  // ---- C 報告の集計(OSM 由来ではない) ----
  if (C?.derived_from_osm !== false) E("C", "derived_from_osm: false が無い(C は OSM から取らない)");
  if (C?.rules?.count_only_asked_at_desk !== true) E("C", "「受付で確認せずに入った報告は数えない」の決まりが無い");
  for (const [id, f] of Object.entries(C?.facilities || {})) {
    if (!byId.has(id)) E(`C.${id}`, "施設番号が土台(A)に無い");
    else if (byId.get(id).kind === "foot_bath") E(`C.${id}`, "足湯に報告を付けている");
    for (const k of Object.keys(f)) if (!["months", "closed"].includes(k)) E(`C.${id}`, `決まりに無い項目「${k}」(件数と月だけ。文章は入れない)`);
    for (const [m, c] of Object.entries(f.months || {})) {
      if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(m) || m > today.slice(0, 7)) E(`C.${id}`, `月の形が不正か未来: ${m}`);
      for (const k of Object.keys(c)) if (!C_MONTH_KEYS.includes(k)) E(`C.${id}`, `決まりに無い数え方「${k}」`);
      for (const k of C_MONTH_KEYS) if (!Number.isInteger(c[k]) || c[k] < 0) E(`C.${id}`, `${m} の ${k} が0以上の整数でない`);
    }
    if (f.closed !== undefined && (!Number.isInteger(f.closed) || f.closed < 0)) E(`C.${id}`, "closed が0以上の整数でない");
  }

  // ---- アプリ用 ----
  if (app) {
    if (app.places?.total !== places.length || app.places?.places?.length !== places.length) E("app", "アプリ用の施設の件数が土台(A)と違う(build_layers.mjs を動かす)");
    if (JSON.stringify(app.official) !== JSON.stringify(B)) E("app", "アプリ用の公式の情報が data/b と違う(build_layers.mjs を動かす)");
    if (JSON.stringify(app.reports) !== JSON.stringify(C)) E("app", "アプリ用の報告の集計が data/c と違う(build_layers.mjs を動かす)");
    if (/tattoo|タトゥー/i.test(JSON.stringify(app.places || {}))) E("app", "アプリ用の土台にタトゥーの情報が入っている");
  }
  const count = (k) => entries.filter((f) => f.tattoo === k).length;
  const byKind = places.reduce((m, p) => ((m[p.kind] = (m[p.kind] || 0) + 1), m), {});
  return { errors, warnings, summary: { places: places.length, byKind, official: entries.length, ...Object.fromEntries(STATUSES.map((k) => [k, count(k)])), reports: Object.keys(C?.facilities || {}).length } };
}

const APP = process.env.OR_APP_ROOT ? path.resolve(process.env.OR_APP_ROOT) : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA = path.resolve(APP, "../data");
const read = (f) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : null);
export const loadAll = () => ({
  A: read(path.join(DATA, "a/places_a.json")), B: read(path.join(DATA, "b/official.json")), C: read(path.join(DATA, "c/reports.json")),
  extract: read(path.join(DATA, "osm/extract.json")), registry: read(path.join(DATA, "a/id_registry.json")),
  app: { places: read(path.join(APP, "src/data/places.json")), official: read(path.join(APP, "src/data/official.json")), reports: read(path.join(APP, "src/data/reports.json")) },
});

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const r = validate(loadAll());
  console.log("件数:", JSON.stringify(r.summary));
  for (const w of r.warnings.slice(0, 30)) console.log("注意 " + w);
  if (r.warnings.length > 30) console.log(`注意 ほか ${r.warnings.length - 30} 件`);
  for (const e of r.errors) console.log("NG  " + e);
  console.log(r.errors.length ? `\n問題 ${r.errors.length} 件(直してから出すこと)` : "\nOK  データの点検に合格");
  process.exit(r.errors.length ? 1 : 0);
}
