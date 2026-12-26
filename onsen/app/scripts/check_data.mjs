// 施設データ(src/data/facilities.json)の点検。データを足したり直したりしたら必ず動かす。
//   node scripts/check_data.mjs            … 点検して結果を出す(問題があれば終了コード1)
// 決まり:
//  - 全件に「公式の出典URL(https)」と「最終確認日」。出典の場所(ホスト)は sources に登録した公式のものだけ。
//  - 公式で確かめられないものは tattoo を "unverified"(未確認)にする。推測で埋めない。
//  - 口コミサイト・個人ブログ・まとめ記事は出典にしない。施設の写真は使わない(画像の住所を入れない)。
//  - 文章は自分の言葉で短く(公式ページの丸写しをしない)。
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";

export const STATUSES = ["ok", "conditional", "cover", "private_only", "ng", "unverified"];
export const SOURCE_KINDS = ["facility", "operator", "municipal", "tourism_official"];
export const TYPES = ["sento", "day_onsen", "public_bath", "resort_onsen", "outdoor"];
const FIELDS = ["id", "region", "name_en", "name_ja", "type", "address_ja", "tattoo", "note_en", "source", "checked", "address_source", "address_from", "visit"];
// 出典にしてはいけない場所(口コミ・ブログ・まとめ・予約サイト・地図)
export const BAD_HOSTS = /(nifty|jorudan|tripadvisor|ameblo|note\.com|hatena|livedoor|fc2|blogspot|wordpress\.com|klook|japanese-onsen\.com|onedayawaytravel|japan-experience|tsunagujapan|gltjp|aumo|rurubu|jalan|rakuten|booking\.com|expedia|google\.|goo\.gl|timeout|matcha-jp|japankuru|umetravel|haniseoul|sakuramobile|yukoyuko|4travel|tabi-mag|asahi-net|honichi|san-tatsu|mapfan|tokubai|instagram|facebook|x\.com|twitter|youtube|tiktok|reddit)/i;
const PREF = /^(北海道|東京都|大阪府|京都府|.{2,3}県)/;
const host = (u) => (String(u).match(/^https:\/\/([^/?#:]+)/) || [])[1] || "";
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s + "T00:00:00Z")) && new Date(s + "T00:00:00Z").toISOString().slice(0, 10) === s;

export function validate(data, { today = new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10) } = {}) {
  const errors = [], warnings = [];
  const E = (id, m) => errors.push(`${id}: ${m}`), W = (id, m) => warnings.push(`${id}: ${m}`);
  if (JSON.stringify(data.statuses) !== JSON.stringify(STATUSES)) E("statuses", "状態の種類が決まりと違う");
  if (JSON.stringify(data.source_kinds) !== JSON.stringify(SOURCE_KINDS)) E("source_kinds", "出典の種類が決まりと違う");
  for (const [h, s] of Object.entries(data.sources || {})) {
    if (!SOURCE_KINDS.includes(s?.kind)) E(`sources.${h}`, `出典の種類(kind)が不正: ${s?.kind}`);
    if (!s?.publisher || s.publisher.length < 3) E(`sources.${h}`, "発行元(publisher)が無い");
    if (BAD_HOSTS.test(h)) E(`sources.${h}`, "口コミ・ブログ・まとめ・予約サイトは出典にできない");
    if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(h)) E(`sources.${h}`, "ホスト名の形が不正");
  }
  const regions = new Set();
  for (const r of data.regions || []) {
    if (regions.has(r.id)) E(`regions.${r.id}`, "地域の重複");
    regions.add(r.id);
    if (!r.name_en || !r.name_ja) E(`regions.${r.id}`, "地域の名前が無い");
  }
  const ids = new Set(), places = new Set();
  const list = data.facilities || [];
  if (!Array.isArray(list) || !list.length) E("facilities", "施設が無い");
  for (const f of list) {
    const id = f?.id || "(idなし)";
    for (const k of Object.keys(f)) if (!FIELDS.includes(k)) E(id, `決まりに無い項目「${k}」(写真などは入れない)`);
    for (const k of ["id", "region", "name_en", "name_ja", "type", "address_ja", "tattoo", "note_en", "source", "checked", "address_from"])
      if (typeof f[k] !== "string" || !f[k].trim()) E(id, `${k} が空`);
    if (!/^[a-z0-9]+(-[a-z0-9]+)+$/.test(f.id || "")) E(id, "id の形が不正(地域-名前)");
    if (f.id && !f.id.startsWith(f.region + "-")) E(id, "id が地域名で始まっていない");
    if (ids.has(f.id)) E(id, "id の重複"); ids.add(f.id);
    const key = `${f.name_ja}|${f.address_ja}`; if (places.has(key)) E(id, "同じ施設の重複"); places.add(key);
    if (!regions.has(f.region)) E(id, `知らない地域: ${f.region}`);
    if (!TYPES.includes(f.type)) E(id, `知らない種類: ${f.type}`);
    if (!STATUSES.includes(f.tattoo)) E(id, `タトゥーの扱いが不正: ${f.tattoo}(確かめられないものは unverified)`);
    if (!PREF.test(f.address_ja || "")) E(id, "住所が都道府県から始まっていない");
    // 出典
    const h = host(f.source);
    if (!h) E(id, "公式の出典URL(https)が無い");
    else if (!data.sources?.[h]) E(id, `出典の場所 ${h} が sources(公式の一覧)に登録されていない`);
    if (BAD_HOSTS.test(f.source || "")) E(id, "口コミ・ブログ・まとめは出典にできない");
    const v = f.visit;
    if (!Number.isInteger(v?.row) || v.row < 1 ||
        !["hours", "closed", "adult", "asOf", "source"].every(k => typeof v[k] === "string" && v[k].trim()) ||
        !["dayVisit", "guestsOnly", "dayPaused", "closedNow", "packageVisit", "winterPrivate", "janPause", "bookPrivate", "outdoorOnly"].includes(v.access))
      E(id, "日帰り・営業・料金の情報が不完全");
    if (!data.sources?.[host(v?.source)] || BAD_HOSTS.test(v?.source || "")) E(id, "料金の出典が不正");
    // 確認日
    if (!isDate(f.checked || "")) E(id, `最終確認日の形が不正: ${f.checked}`);
    else {
      if (f.checked > today) E(id, `最終確認日が未来: ${f.checked}`);
      if (f.checked < "2026-01-01") E(id, `最終確認日が古すぎる: ${f.checked}`);
      const days = (Date.parse(today) - Date.parse(f.checked)) / 86400000;
      if (days > 180) W(id, `最終確認から ${Math.round(days)} 日。確かめ直す時期`);
    }
    // 住所の出典
    if (f.address_from === "official") {
      const ah = host(f.address_source);
      if (!ah || !data.sources?.[ah]) E(id, "住所の出典(address_source)が公式の一覧に無い");
    } else if (f.address_from === "public_listing") {
      if ("address_source" in f) E(id, "public_listing のときは address_source を書かない");
      W(id, "住所は公式で確かめられず、公開の施設案内で確認(タトゥーの扱いは公式で確認済み)");
    } else if (f.address_from === "municipality") {
      if ("address_source" in f || !/[市区町村]/.test(f.address_ja)) E(id, "市区町村の確認が必要");
    } else E(id, `address_from が不正: ${f.address_from}`);
    // 文章
    if ((f.note_en || "").length > 240) E(id, "説明が長すぎる(公式ページを丸写ししない。240字まで)");
    if (/[\u3040-\u30FF\u4E00-\u9FFF]/.test(f.note_en || "")) E(id, "説明(英語)に日本語が混ざっている");
    if (f.tattoo === "unverified" && /\b(welcome|accept(s|ed)?|allowed|ok)\b/i.test(f.note_en || "") && !/(not|without|only)/i.test(f.note_en)) E(id, "未確認なのに「OK」のような説明");
  }
  // 写真・画像は使わない
  const img = JSON.stringify(data).match(/https?:\/\/[^"]+\.(jpe?g|png|gif|webp|heic)(\?[^"]*)?"/gi) || [];
  if (img.length) E("data", `画像の住所が入っている: ${img.join(", ")}`);
  const count = (k) => list.filter((f) => f.tattoo === k).length;
  const byRegion = Object.fromEntries([...regions].map((r) => [r, list.filter((f) => f.region === r).length]));
  return { errors, warnings, summary: { total: list.length, ...Object.fromEntries(STATUSES.map((k) => [k, count(k)])), byRegion } };
}

const APP = process.env.OR_APP_ROOT ? path.resolve(process.env.OR_APP_ROOT) : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const loadData = () => JSON.parse(fs.readFileSync(path.join(APP, "src/data/facilities.json"), "utf8"));

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const r = validate(loadData());
  console.log("件数:", JSON.stringify(r.summary));
  for (const w of r.warnings) console.log("注意 " + w);
  for (const e of r.errors) console.log("NG  " + e);
  console.log(r.errors.length ? `\n問題 ${r.errors.length} 件(直してから出すこと)` : "\nOK  データの点検に合格");
  process.exit(r.errors.length ? 1 : 0);
}
