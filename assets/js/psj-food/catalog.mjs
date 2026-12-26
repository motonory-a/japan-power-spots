// Shop facts are supplied by editors. A missing fact is never a positive match.
export const kinds = ['meal', 'cafe', 'sweets', 'bakery', 'sake', 'market', 'souvenir'];
export const times = ['morning', 'lunch', 'snack', 'dinner'];
// 全国をまとめて探す時の印。県名ではない。
export const everywhere = '*';
export const needs = ['solo', 'kids', 'wheelchair', 'veg', 'english_menu'];
// Same canonical labels as the existing gourmet index.
export const prefectureNames = {
  北海道:'Hokkaido', 青森県:'Aomori', 岩手県:'Iwate', 宮城県:'Miyagi', 秋田県:'Akita',
  山形県:'Yamagata', 福島県:'Fukushima', 茨城県:'Ibaraki', 栃木県:'Tochigi', 群馬県:'Gunma',
  埼玉県:'Saitama', 千葉県:'Chiba', 東京都:'Tokyo', 神奈川県:'Kanagawa', 新潟県:'Niigata',
  富山県:'Toyama', 石川県:'Ishikawa', 福井県:'Fukui', 山梨県:'Yamanashi', 長野県:'Nagano',
  岐阜県:'Gifu', 静岡県:'Shizuoka', 愛知県:'Aichi', 三重県:'Mie', 滋賀県:'Shiga',
  京都府:'Kyoto', 大阪府:'Osaka', 兵庫県:'Hyogo', 奈良県:'Nara', 和歌山県:'Wakayama',
  鳥取県:'Tottori', 島根県:'Shimane', 岡山県:'Okayama', 広島県:'Hiroshima', 山口県:'Yamaguchi',
  徳島県:'Tokushima', 香川県:'Kagawa', 愛媛県:'Ehime', 高知県:'Kochi', 福岡県:'Fukuoka',
  佐賀県:'Saga', 長崎県:'Nagasaki', 熊本県:'Kumamoto', 大分県:'Oita', 宮崎県:'Miyazaki',
  鹿児島県:'Kagoshima', 沖縄県:'Okinawa'
};
const clean = value => typeof value === 'string' ? value.trim() : '';
const strings = values => Array.isArray(values) ? [...new Set(values.map(clean).filter(Boolean))] : [];

export function fold(text) {
  return clean(text).normalize('NFKC').toLowerCase()
    .replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96))
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC')
    .replace(/[\s・･'’\-]+/g, '');
}

export function webLink(value) {
  try {
    if (!/^https?:\/\//i.test(clean(value))) return null;
    const url = new URL(value);
    if (url.username || url.password || !url.hostname.includes('.')) return null;
    return url.href;
  } catch { return null; }
}

export function jstDate(now = Date.now()) {
  return new Date(now + 9 * 3600000).toISOString().slice(0, 10);
}

function validDate(s) {
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s)) &&
    new Date(s).toISOString().slice(0, 10) === s;
}

const isDay = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
// 日ごとの営業。[0]=休み、[1,時刻]=営業、[2]=館の予定だけ(店は未確認)、[3]=予約品の受け渡しだけ、[4,断り]=夜・売店・朝食だけなど。書かれていない日は「分からない」で、休みとも営業とも言わない。
function dayTable(days) {
  const table = {};
  for (const [d,v] of Object.entries(days && typeof days === 'object' ? days : {})) {
    if (isDay(d) && Array.isArray(v) && [0,1,2,3,4].includes(v[0])) table[d] = v[0] === 1 || v[0] === 4 ? [v[0],clean(v[1])] : [v[0]];
  }
  return table;
}
export const closedOn = (shop, day = jstDate()) => shop.days?.[day]?.[0] === 0;
export const weekdayOn = (day, skip = []) => ![0,6].includes(new Date(day).getUTCDay()) && !skip.includes(day);
export const pickupOn = (shop, day = jstDate()) => shop.days?.[day]?.[0] === 3;
export const limitedOn = (shop, day = jstDate()) => shop.days?.[day]?.[0] === 4;
// 時間帯で絞った時に、時間帯の記録が無いため別の見出しで出す店。ほかの条件はそのまま守る。
export const untimed = (rows, filters) => filters.time ? search(rows,{...filters,time:''}).filter(s => !s.time.length) : [];

// The same shop can have different walks from two shrines. Keep the associations separate.
export function normalize(raw, pref, today = jstDate()) {
  if (!raw || !clean(raw.name) || !clean(raw.spot) || !clean(pref) || raw.pref !== pref ||
      !kinds.includes(raw.kind) || !['ok','check'].includes(raw.status)) return null;
  const name = clean(raw.name), spot = clean(raw.spot), spot_id = clean(raw.spot_id);
  const checked = validDate(raw.checked) && raw.checked <= today ? raw.checked : null;
  const stale = !checked || Number(today.replaceAll('-', '')) - Number(checked.replaceAll('-', '')) >= 20000;
  const source = [...new Set(strings(raw.source).map(webLink).filter(Boolean))];
  const osm = raw.osm === true || source.some(u => /(^|\.)openstreetmap\.org$/.test(new URL(u).hostname));
  const status = stale || raw.status === 'check' || (!source.length && !osm) ? 'check' : 'ok';
  const {lat, lon} = raw;
  // This directory covers Japan only. Reject placeholders and swapped axes.
  const point = Number.isFinite(lat) && Number.isFinite(lon) &&
    lat >= 20 && lat <= 46 && lon >= 122 && lon <= 154;
  const walk = raw.walk_min;
  const url = webLink(raw.url);
  const officialSource = url && source.some(s => new URL(s).hostname === new URL(url).hostname);
  const key = JSON.stringify([pref, spot_id || spot, clean(raw.id) ||
    [fold(name), point ? lat : null, point ? lon : null, point ? null : url]]);
  const days = dayTable(raw.days);
  // TEXT-PACK-08 #345。公式の曜日に不一致。元の日別表は残し、営業確定としては扱わない。
  if (spot_id === 'osm-w509411458' && name === 'オールデイダイニング「ORIGAMI」') {
    delete days['2026-12-30'];
  }
  const shop = {
    review:raw.review, world:raw.world, reading:clean(raw.reading),
    key, id:clean(raw.id), pref, name, spot_id, spot, kind:raw.kind, checked, status, osm, source, url,
    name_kana:clean(raw.name_kana), name_romaji:clean(raw.name_romaji),
    spot_names:strings(raw.spot_names), dish:strings(raw.dish), time:strings(raw.time).filter(t => times.includes(t)),
    cuisine:clean(raw.cuisine),
    straight_m:Number.isInteger(raw.straight_m) && raw.straight_m >= 0 ? raw.straight_m : null,
    walk_min:Number.isInteger(walk) && walk >= 0 ? walk : null,
    lat:point ? lat : null, lon:point ? lon : null,
    chain:typeof raw.chain === 'boolean' ? raw.chain : null,
    visit:clean(raw.visit), why:clean(raw.why), tip:clean(raw.tip), why_full:clean(raw.why_full), tip_full:clean(raw.tip_full), closed_full:clean(raw.closed_full), hours:clean(raw.hours), closed:clean(raw.closed),
    price:status === 'ok' && officialSource && !osm ? clean(raw.price) : '',
    reserve_url:status === 'ok' && url && !osm ? webLink(raw.reserve_url) : null,
    // 歩いて行けない店と、だれでも入れるわけではない店。画面で分けて出す。
    far:raw.far === true, no_art:raw.no_art === true, walk_from:clean(raw.walk_from), days,
    days_source:strings(raw.days_source).map(webLink).filter(Boolean),
    use:['takeout','goods','bar'].includes(raw.use) ? raw.use : '',
    periods:(Array.isArray(raw.periods) ? raw.periods : []).filter(p => isDay(p?.from) && isDay(p?.to) && clean(p.hours))
      .map(p => ({from:p.from, to:p.to, on:p.on === 'weekday' ? 'weekday' : 'all', not:strings(p.not).filter(isDay), hours:clean(p.hours), source:webLink(p.source)})),
    condition:['group','guest','reserve','reserveDinner'].includes(raw.condition?.type) ? {type:raw.condition.type,
      min:Number.isInteger(raw.condition.min) ? raw.condition.min : null} : null,
    since:Number.isInteger(raw.since) && raw.since > 0 ? raw.since : null
  };
  for (const flag of needs) shop[flag] = typeof raw[flag] === 'boolean' ? raw[flag] : null;
  return shop;
}

// Use the existing Japanese dish names as stable keys, including in translated views.
export function dishIndex(gourmet = {}, translated = {}) {
  const entries = new Map();
  for (const [pref, dishes] of Object.entries(gourmet)) {
    for (const [name, en] of dishes) {
      if (!entries.has(name)) entries.set(name, {prefs:new Set(), names:new Set([name])});
      const entry = entries.get(name);
      entry.prefs.add(pref);
      for (const label of [en, translated[name]?.[0]]) if (label) entry.names.add(label);
    }
  }
  return entries;
}

export function catalog(rows, pref, dishes = new Map(), today = jstDate()) {
  if (!Array.isArray(rows)) throw new TypeError('Expected a prefecture array');
  const shops = new Map();
  for (const raw of rows) {
    const shop = normalize(raw, pref, today);
    if (!shop) continue;
    const old = shops.get(shop.key);
    if (old && (old.checked || '') >= (shop.checked || '')) continue;
    const terms = [shop.name, shop.name_kana, shop.name_romaji, shop.cuisine, shop.pref, prefectureNames[pref], shop.spot, ...shop.spot_names, ...shop.dish];
    for (const dish of shop.dish) terms.push(...(dishes.get(dish)?.names || []));
    shop.search = terms.map(fold).join('\n');
    shops.set(shop.key, shop);
  }
  return [...shops.values()];
}

const section = s => s.chain === true ? 2 : s.chain === false ? 0 : 1;
export function search(shops, filters = {}) {
  const {pref, spot, spot_id, kind, dish, time, minutes, flags = [], query} = filters;
  const words = clean(query).split(/\s+/u).map(fold).filter(Boolean);
  const matches = shops.filter(s => {
    if (pref && pref !== everywhere && s.pref !== pref) return false;
    if (spot_id && s.spot_id) {
      if (s.spot_id !== spot_id) return false;
    } else if (spot ? s.spot !== spot : !!spot_id) return false;
    if (kind && kind !== s.kind || dish && !s.dish.includes(dish)) return false;
    if (time && !s.time.includes(time)) return false;
    if (minutes != null && (s.walk_min == null || s.walk_min > minutes)) return false;
    return flags.every(f => needs.includes(f) && s[f] === true) &&
      words.every(word => s.search.includes(word));
  }).sort((a,b) => section(a) - section(b) ||
    Number(a.status === 'check') - Number(b.status === 'check') ||
    (a.walk_min ?? Infinity) - (b.walk_min ?? Infinity) ||
    (a.straight_m ?? Infinity) - (b.straight_m ?? Infinity) || a.name.localeCompare(b.name,'ja'));
  // A map shop may be near several sites. Keep the nearest matching association.
  const seen = new Set();
  return matches.filter(s => {
    if (!s.osm || !s.id) return true;
    if (seen.has(s.id)) return false;
    seen.add(s.id);
    return true;
  });
}

