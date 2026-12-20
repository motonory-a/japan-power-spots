// 当社が足した施設(additions.json の r:…。今の公式確認済み50件など)を、OSM の施設と突き合わせる(通信なし)。
//   node scripts/link_official.mjs          … 候補を出すだけ(../data/a/link_review.json)
//   node scripts/link_official.mjs --apply  … 確かな組だけ overrides.json に書き、施設番号を引きつぐ(adopt)
// 確かな組:同じ都道府県で名前がほぼ同じ OSM の施設が1つだけ、かつ住所の市区町村が合う(OSM に住所が無いときは名前が完全に同じ)。
// あいまいなもの(候補が2つ以上・住所が合わない)は link_review.json に並べ、AI 上司が目で確かめてから manual に書く。
// 決まり:突き合わせに使うのは名前と住所だけ。タトゥーの情報は OSM から取らない(B はそのまま)。
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { normName, sameName, kindOf, excluded } from "./osm_lib.mjs";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const D = (...x) => path.resolve(HERE, "../../data", ...x);
const read = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const extract = read(D("osm/extract.json"));
const additions = read(D("a/additions.json"));
const overrides = read(D("a/overrides.json"));
const manual = fs.existsSync(D("a/link_manual.json")) ? read(D("a/link_manual.json")) : { links: {} };
const city = (a = "") => (String(a).match(/^(?:北海道|東京都|大阪府|京都府|.{2,3}県)(.+?[市区町村郡])/) || [])[1] || "";
const items = (extract.items || []).filter((x) => !excluded(x.tags) && kindOf(x.tags)[0] && (x.tags.name || x.tags["name:ja"]));
const review = [], sure = [];
for (const a of additions.places) {
  if (manual.links[a.key] !== undefined) { if (manual.links[a.key]) sure.push({ key: a.key, osm: manual.links[a.key], why: "manual" }); continue; }
  const cands = items.filter((x) => x.pref === a.pref && sameName(x.tags["name:ja"] || x.tags.name, a.name_ja.replace(/[((].*?[))]/g, "")) );
  const ac = city(a.address_ja);
  const scored = cands.map((x) => {
    const oc = x.tags["addr:city"] || city(x.tags["addr:full"] || "");
    const exact = normName(x.tags["name:ja"] || x.tags.name) === normName(a.name_ja.replace(/[((].*?[))]/g, ""));
    return { osm: x.osm, name: x.tags["name:ja"] || x.tags.name, city: oc, exact, cityOk: !!oc && !!ac && (ac.includes(oc) || oc.includes(ac)), lat: x.lat, lon: x.lon };
  });
  const good = scored.filter((s) => s.cityOk || (!s.city && s.exact));
  if (good.length === 1 && scored.length <= 2) sure.push({ key: a.key, osm: good[0].osm, why: good[0].cityOk ? "name+city" : "exact name" });
  else review.push({ key: a.key, name_ja: a.name_ja, address_ja: a.address_ja, candidates: scored });
}
fs.writeFileSync(D("a/link_review.json"), JSON.stringify({ about: "OSM との突き合わせであいまいだったもの。AI 上司が確かめて link_manual.json に書く(OSM 番号、または OSM に無ければ null)。", review }, null, 1) + "\n");
console.log(`確か ${sure.length} / あいまい・候補なし ${review.length}`);
if (process.argv.includes("--apply")) {
  for (const s of sure) {
    const a = additions.places.find((x) => x.key === s.key);
    overrides.osm[s.osm] = { adopt: a.key, name_en: a.name_en, address_ja: a.address_ja, address_from: a.address_from };
  }
  overrides.osm = Object.fromEntries(Object.entries(overrides.osm).sort());
  fs.writeFileSync(D("a/overrides.json"), JSON.stringify(overrides, null, 1) + "\n");
  console.log(`overrides.json に ${sure.length} 件`);
}
