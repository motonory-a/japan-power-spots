// OSM(OpenStreetMap)から温泉・銭湯・足湯を取り出すときの共通の決まり。取得(osm_fetch.mjs)と整形(build_layers.mjs)が使う。
// 決まり(設計書 2026-12-20 1-2・1-3、代表の決定 ②⑧):
//  - タトゥーの情報は OSM から1件も取らない(取り出す項目は下の KEEP_TAGS だけ。tattoo を含む項目は入れない)。
//  - 足湯は入れる(タトゥー欄は出さない)。野湯・源泉(natural=hot_spring)は入れない(件数だけ数える)。
//  - 閉店・廃業(disused:/abandoned:/was: や disused=yes など)と、一般の人が入れないもの(access=private/no)は入れない。
//  - 営業時間・料金は OSM にあっても取らない(古いことが多い)。
export const PREFS = [
  ["01", "北海道", "Hokkaido"], ["02", "青森県", "Aomori"], ["03", "岩手県", "Iwate"], ["04", "宮城県", "Miyagi"], ["05", "秋田県", "Akita"],
  ["06", "山形県", "Yamagata"], ["07", "福島県", "Fukushima"], ["08", "茨城県", "Ibaraki"], ["09", "栃木県", "Tochigi"], ["10", "群馬県", "Gunma"],
  ["11", "埼玉県", "Saitama"], ["12", "千葉県", "Chiba"], ["13", "東京都", "Tokyo"], ["14", "神奈川県", "Kanagawa"], ["15", "新潟県", "Niigata"],
  ["16", "富山県", "Toyama"], ["17", "石川県", "Ishikawa"], ["18", "福井県", "Fukui"], ["19", "山梨県", "Yamanashi"], ["20", "長野県", "Nagano"],
  ["21", "岐阜県", "Gifu"], ["22", "静岡県", "Shizuoka"], ["23", "愛知県", "Aichi"], ["24", "三重県", "Mie"], ["25", "滋賀県", "Shiga"],
  ["26", "京都府", "Kyoto"], ["27", "大阪府", "Osaka"], ["28", "兵庫県", "Hyogo"], ["29", "奈良県", "Nara"], ["30", "和歌山県", "Wakayama"],
  ["31", "鳥取県", "Tottori"], ["32", "島根県", "Shimane"], ["33", "岡山県", "Okayama"], ["34", "広島県", "Hiroshima"], ["35", "山口県", "Yamaguchi"],
  ["36", "徳島県", "Tokushima"], ["37", "香川県", "Kagawa"], ["38", "愛媛県", "Ehime"], ["39", "高知県", "Kochi"], ["40", "福岡県", "Fukuoka"],
  ["41", "佐賀県", "Saga"], ["42", "長崎県", "Nagasaki"], ["43", "熊本県", "Kumamoto"], ["44", "大分県", "Oita"], ["45", "宮崎県", "Miyazaki"],
  ["46", "鹿児島県", "Kagoshima"], ["47", "沖縄県", "Okinawa"],
];
// 種類(アプリの表示と同じ並び)。foot_bath はタトゥー欄を出さない。
export const KINDS = ["onsen", "sento", "super_sento", "lodging_onsen", "sand_bath", "foot_bath", "bath"];
// 取り出す項目(これ以外は捨てる)。tattoo・営業時間・料金・電話は取らない。
export const KEEP_TAGS = /^(name|name:ja|name:en|name:ja-Latn|name:ja_rm|name:ja-Hira|name:ja_kana|name:ja-Kana|amenity|tourism|leisure|bath:type|bath:sand_bath|addr:.+|website|contact:website|disused|abandoned|access)$/;
export const keepTags = (tags = {}) => Object.fromEntries(Object.entries(tags).filter(([k]) => KEEP_TAGS.test(k) && !/tattoo/i.test(k)));

// 1件の種類を決める。返り値 [種類, 決め方("tag" | "name" | "none")]
export function kindOf(tags = {}) {
  const bt = String(tags["bath:type"] || "").split(";").map((x) => x.trim().toLowerCase());
  const lodging = /^(hotel|guest_house|hostel|motel|apartment|chalet|camp_site)$/.test(tags.tourism || "") && tags.amenity !== "public_bath";
  if (bt.includes("foot_bath") || tags.amenity === "foot_bath") return ["foot_bath", "tag"];
  if (bt.some((x) => /^(onsen|hot_spring|thermal)$/.test(x))) return [lodging ? "lodging_onsen" : "onsen", "tag"];
  if (bt.includes("super_sento")) return ["super_sento", "tag"];
  if (bt.includes("sento")) return ["sento", "tag"];
  if (bt.includes("sunayu") || tags["bath:sand_bath"] === "yes") return ["sand_bath", "tag"];
  const n = tags.name || tags["name:ja"] || "";
  if (/足湯/.test(n)) return ["foot_bath", "name"];
  if (/砂湯|砂むし|砂蒸し/.test(n)) return ["sand_bath", "name"];
  if (/スーパー銭湯|健康ランド|スパ銭/.test(n)) return ["super_sento", "name"];
  if (/銭湯/.test(n)) return ["sento", "name"];
  if (/温泉|鉱泉|の湯$|湯元|湯本/.test(n) && tags.amenity === "public_bath") return ["onsen", "name"];
  if (tags.amenity === "public_bath") return ["bath", "none"];
  return [null, "none"]; // bath:type が無い宿などは入れない
}

// 入れないもの(閉店・廃業・一般の人が入れない)
export function excluded(tags = {}) {
  if (Object.keys(tags).some((k) => /^(disused|abandoned|was|demolished|removed|razed):/.test(k))) return "closed";
  if (/^(yes|true)$/i.test(tags.disused || "") || /^(yes|true)$/i.test(tags.abandoned || "")) return "closed";
  if (/^(private|no)$/.test(tags.access || "")) return "private";
  if (tags.natural === "hot_spring" && !tags.amenity) return "spring";
  return null;
}

// 名前を比べるための形(全角半角・空白・よくある付け足しをそろえる)
export function normName(s = "") {
  return String(s).normalize("NFKC").toLowerCase().replace(/[\s・･()()「」『』【】\[\]〈〉<>~〜\-‐ー―—_.,、。'"’]/g, "")
    .replace(/(日帰り温泉|日帰り入浴|天然温泉|温泉施設|公衆浴場|共同浴場|共同湯)/g, "");
}
// 2点の距離(m)
export function meters(a, b) {
  const R = 6371000, r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}
// 名前がほぼ同じか(同じ、または片方がもう片方を含み、短いほうが2字以上)
export function sameName(a, b) {
  const x = normName(a), y = normName(b);
  if (!x || !y) return false;
  if (x === y) return true;
  const [s, l] = x.length <= y.length ? [x, y] : [y, x];
  return s.length >= 2 && l.includes(s);
}
