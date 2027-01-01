#!/usr/bin/env node
/*
 * 英語版のスポットページを作る（v3.16）
 *   node scripts/build_en_pages.js --pool   … 英語版で扱うスポットの Wikidata 番号を data/en-pool.json に書く
 *   node scripts/build_en_pages.js          … en/spots/*.html・en/spots/index.html・data/en-labels.js・sitemap.xml を作る
 * 英語名は en/i18n-en.js の EN.names（手入力）→ data/en-wiki.json（Wikidata、scripts/fetch_en_wiki.py で取得）の順に使う。
 * 英語名がないスポットはページを作らない。
 * 書く内容は、全国データ・確認済み情報・Wikipedia の要約（出典つき）にあるものだけ。
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const SITE = 'https://motonory-a.github.io/japan-power-spots/';
const r = (p) => path.join(ROOT, p);

// ---------- データを読む（ブラウザと同じファイルを vm で実行） ----------
const ctx = { console };
ctx.window = ctx; ctx.globalThis = ctx;
vm.createContext(ctx);
['assets/js/config.js', 'assets/js/jst-date.js', 'data/solar-terms.js', 'assets/js/kyusei.js', 'data/spots-demo.js', 'data/spots-osm.js',
  'data/curated-info.js', 'data/known-benefits.js', 'assets/js/data.js', 'assets/js/diagnosis.js', 'data/model-courses.js', 'en/i18n-en.js', 'en/pool-en.js']
  .forEach((f) => vm.runInContext(fs.readFileSync(r(f), 'utf8').replace(/^var (\w+)/mg, 'this.$1'), ctx, { filename: f }));
const { ALL_SPOTS, EN, EnPool, Diagnosis: D, MODEL_COURSES, APP_CONFIG } = ctx;
const POOL = EnPool.build(ALL_SPOTS);

if (process.argv.includes('--pool')) {
  const qs = POOL.map((s) => s.wikidata).sort();
  fs.writeFileSync(r('data/en-pool.json'), JSON.stringify(qs) + '\n');
  console.log('data/en-pool.json：' + qs.length + '件');
  process.exit(0);
}

// 参拝のあとの一品(data/monzen.js)と、食べ物の写真(data/food-photos.js)
const MONZEN = require('../data/monzen.js');
const FOOD_PHOTOS = (() => { const c = { document: { currentScript: null, createElement: () => ({ style: {} }), head: { appendChild: () => {} } } }; c.window = c; vm.createContext(c); vm.runInContext(fs.readFileSync(r('data/food-photos.js'), 'utf8').replace(/^var (\w+)/mg, 'this.$1'), c); return c.FOOD_PHOTOS; })();
const { entryCard } = require('./entry_card.js');
const ENTRY_CARDS = JSON.parse(fs.readFileSync(r('data/en-entry-cards.json'), 'utf8'));
const BITE_OF = {};
MONZEN.items.forEach((m) => m.q.forEach((q) => { BITE_OF[q] = m; }));
// --bite-preview <フォルダ>:一品のあるスポットだけ、確認用ページとして書き出す(本番の en/spots は変えない)
const BITE_PREVIEW = (() => { const i = process.argv.indexOf('--bite-preview'); return i > 0 ? process.argv[i + 1] : ''; })();
const BITE_ON = !!BITE_PREVIEW || !!MONZEN.live;
function bitePhoto(m, root) {
  if (!m.photo) return null;
  if (m.photo.startsWith('fp:')) { const f = FOOD_PHOTOS[m.photo.slice(3)]; return f ? { src: (f[0].indexOf('assets/') === 0 ? root : '') + f[0], page: f[1], artist: f[2], license: f[3], ai: !!f[4] } : null; }
  const f = MONZEN.photos[m.photo];
  return f ? { src: root + f.f + '-480.jpg', webp: root + f.f + '-480.webp', page: f.page, artist: f.artist, license: f.license, ai: !!f.ai } : null;
}
function biteSection(m, root) {
  const ph = bitePhoto(m, root);
  const maps = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(m.shop_ja);
  return `<section class="en-spot-sec ed-bite" id="bite">
      <h2>After your visit: one local bite</h2>
      <div class="ed-bite-card">
        ${ph ? `<span class="ed-bite-pic"><picture>${ph.webp ? `<source type="image/webp" srcset="${esc(ph.webp)}">` : ''}<img src="${esc(ph.src)}" alt="${esc(m.en)}${ph.ai ? ' (AI illustration)' : ''}" width="240" height="180" loading="lazy" decoding="async"></picture>${ph.ai ? '<i class="ed-ai-badge">AI illustration</i>' : ''}</span>` : ''}
        <div>
          <h3>${esc(m.en)} <span lang="ja">${esc(m.ja)}</span></h3>
          <p>${esc(m.note)}</p>
          <p class="ed-bite-shop"><b>${esc(m.shop_en)}</b> <span lang="ja">${esc(m.shop_ja)}</span>${m.since ? ` · since ${m.since}` : ''}<br>${esc(m.where)}</p>
          <p><a class="btn-sub en-btn" href="${maps}" target="_blank" rel="noopener">Find the shop on Google Maps</a></p>
          <p class="small">${m.src.length ? `Checked in ${MONZEN.checked.slice(0, 7).replace('-', '/')} that the shop still sells it (${m.src.map((u, i) => `<a href="${esc(u)}" target="_blank" rel="noopener">source${m.src.length > 1 ? ' ' + (i + 1) : ''}</a>`).join(', ')}). Opening days change — please check before you go.` : 'Please check with the shop before your visit for availability and opening days.'}${ph && ph.ai ? ` Picture: an AI illustration of a typical ${esc(m.en.split(' (')[0].toLowerCase())}, not a photo of this shop.` : ph ? ` Photo (a typical ${esc(m.en.split(' (')[0].toLowerCase())}, not necessarily this shop's): <a href="${esc(ph.page)}" target="_blank" rel="noopener">${esc(ph.artist)}</a>, ${esc(ph.license)}, Wikimedia Commons.` : ''}</p>
        </div>
      </div>
    </section>`;
}
// ---------- 近くのお店(2026-11-29〜、data/nearby.js) ----------
const NEARBY = fs.existsSync(r('data/nearby.js')) ? require(r('data/nearby.js')) : { spots: {} };
const NEAR_PREVIEW = (() => { const i = process.argv.indexOf('--nearby-preview'); return i > 0 ? process.argv[i + 1] : ''; })();
const NEAR_ON = !!NEAR_PREVIEW || !!NEARBY.live;
const KIND_EN = { cafe: 'Café', sweets: 'Sweets', meal: 'Meal', souvenir: 'Souvenirs', experience: 'Experience' };
function nearbySection(list) {
  const cards = list.map((n) => {
    const maps = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(n.ja);
    const facts = Object.values(n.facts || {});
    const pics = (n.pics || []).map((ph) => `<figure class="ed-near-pic${ph.ai ? ' is-ai' : ''}"><picture><source srcset="../../${ph.f}.webp" type="image/webp"><img src="../../${ph.f}.jpg" width="${ph.w}" height="${ph.h}" loading="lazy" alt="${esc(ph.ai ? 'AI-made image of a typical ' + (KIND_EN[n.kind] || '').toLowerCase() + ' item' : n.en)}"></picture>${ph.ai ? '<i class="ed-ai-badge">AI image</i>' : ''}<figcaption>${ph.ai ? 'AI-made image for mood — not the shop\'s actual item' : `${ph.cap ? esc(ph.cap) + '. ' : ''}Photo: <a href="${esc(ph.page)}" target="_blank" rel="noopener">${esc(ph.artist)}</a>, ${esc(ph.license)}`}</figcaption></figure>`).join('');
    const sv = n.geo ? `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${n.geo[0]},${n.geo[1]}` : '';
    return `<li class="ed-near">
          ${pics ? `<div class="ed-near-pics">${pics}</div>` : ''}
          <p class="ed-near-kind">${esc(KIND_EN[n.kind] || n.kind)} · about ${n.walk} min walk</p>
          <h3>${esc(n.en)}${n.ja !== n.en ? ` <span lang="ja">${esc(n.ja)}</span>` : ''}</h3>
          <p>${esc(n.note_en)}</p>
          ${facts.length ? `<ul class="ed-near-facts">${facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
          <p class="ed-near-btns"><a class="btn-sub en-btn" href="${esc(n.url)}" target="_blank" rel="noopener">Official site</a> <a class="btn-sub en-btn" href="${maps}" target="_blank" rel="noopener">Map</a>${sv ? ` <a class="btn-sub en-btn" href="${sv}" target="_blank" rel="noopener">Storefront (Street View)</a>` : ''}</p>
        </li>`;
  }).join('\n        ');
  return `<section class="en-spot-sec ed-nearby" id="nearby">
      <h2>Near here: places to eat, drink and shop</h2>
      <ul class="ed-near-list">
        ${cards}
      </ul>
      <p class="small">Checked against the shops' own sites or shop-approved listings in ${String(NEARBY.checked || '').slice(0, 7).replace('-', '/')}. Hours, prices and menus change — please see the official site before you go. Walking times are rough. No paid listings and no ranking.</p>
    </section>`;
}
const reviewed = require("../data/en-reviewed.json");
const WIKI = fs.existsSync(r('data/en-wiki.json')) ? JSON.parse(fs.readFileSync(r('data/en-wiki.json'), 'utf8')) : {};

// ---------- 小さな道具 ----------
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const JP = /[぀-ヿ㐀-鿿]/;
function enName(s) {
  const q = s.wikidata;
  if (EN.names[q]) return EN.names[q];
  const w = WIKI[q];
  return w && w.n && !JP.test(w.n) ? w.n : '';
}
function slugify(t) {
  return t.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70) || 'spot';
}
const REGION_OF = {};
[['Hokkaido & Tohoku', '01-07'], ['Tokyo & Kanto', '08-14'], ['Central Japan', '15-23'], ['Kansai', '24-30'], ['Chugoku & Shikoku', '31-39'], ['Kyushu & Okinawa', '40-47']]
  .forEach(([name, range]) => { const [a, b] = range.split('-').map(Number); for (let i = a; i <= b; i++) REGION_OF[String(i).padStart(2, '0')] = name; });
const HERITAGE = [[/世界遺産/, 'Part of a UNESCO World Heritage Site'], [/国宝/, 'Home to a designated National Treasure'], [/重要文化財/, 'Home to a designated Important Cultural Property'],
  [/特別史跡|特別名勝/, 'Special Historic Site / Special Place of Scenic Beauty'], [/史跡|名勝/, 'Historic Site / Place of Scenic Beauty'], [/天然記念物/, 'Natural Monument of Japan']];
function heritageEn(h) { for (const [re, t] of HERITAGE) if (re.test(h || '')) return t; return ''; }
const cat = (s) => EN.sites[s.wikidata]?.kind || EN.categories[s.category] || s.category;
const pref = (s) => EN.prefectures[s.prefecture_code] || '';
function article(word) { return /^[aeiou]/i.test(word) ? 'an' : 'a'; }
function fmtMin(m) {
  if (m < 60) return 'about ' + Math.max(5, Math.round(m / 5) * 5) + ' min';
  const rr = Math.round(m / 10) * 10, h = Math.floor(rr / 60), mm = rr % 60;
  return 'about ' + h + ' h' + (mm ? ' ' + mm + ' min' : '');
}

// ---------- ページにするスポットと URL ----------
const pages = [];
const used = {};
POOL.slice().sort((a, b) => (b.fame - a.fame) || (a.wikidata < b.wikidata ? -1 : 1)).forEach((s) => {
  const name = enName(s);
  if (!name) return;
  let slug = slugify(name);
  if (used[slug]) slug = slugify(name + ' ' + pref(s));
  let n = 2; const base = slug;
  while (used[slug]) slug = base + '-' + (n++);
  used[slug] = true;
  pages.push({ s, name: EN.sites[s.wikidata]?.name || name, slug });
});
// 同じ英語の題名になる同名の寺社は、市の名前を足して区別する(PSJ-LINK-866。品質テスト係 2026-12-30:
// 手で直した題名が毎週の作り直しで消えて、同じ題名に戻っていたため、作る側で足す)。英語の市名が無い市は日本語のまま。
const CITY_EN = { '大阪市': 'Osaka City', '茨木市': 'Ibaraki City', '綾部市': 'Ayabe', '長岡京市': 'Nagaokakyo', '大仙市': 'Daisen', '秋田市': 'Akita City' };
const baseTitle = (p) => `${p.name} (${p.s.name}) – ${pref(p.s)}`;
const titleCount = {};
pages.forEach((p) => { titleCount[baseTitle(p)] = (titleCount[baseTitle(p)] || 0) + 1; });
pages.forEach((p) => {
  const muni = String(p.s.municipality || '').trim();
  const place = titleCount[baseTitle(p)] > 1 && muni ? (CITY_EN[muni] || muni) + ', ' : '';
  p.title = `${p.name} (${p.s.name}) – ${place}${pref(p.s)} | Japan Power Spot Journey`;
});
const bySlugQ = {};
pages.forEach((p) => { bySlugQ[p.s.wikidata] = p; });

// コースに含まれるスポット
const coursesOf = {};
(MODEL_COURSES || []).forEach((c) => c.stops.forEach((st) => { (coursesOf[st.q] = coursesOf[st.q] || []).push(c); }));

// いちばん近い「訪日客が泊まる都市」と、公共交通での目安時間
const transit = APP_CONFIG.travelModes.transit;
function nearestCities(s) {
  return EN.cities.map((c) => ({ c, km: D.distanceKm(c.lat, c.lon, s.lat, s.lon) }))
    .sort((a, b) => a.km - b.km).filter((x, i, a) => a.findIndex((y) => y.c.label.split(' (')[0] === x.c.label.split(' (')[0]) === i).slice(0, 2)
    .map((x) => ({ label: x.c.label, km: x.km, min: D.estimateMinutes(x.km, transit) }));
}

function nearby(s) {
  return pages.filter((p) => p.s !== s).map((p) => ({ p, km: D.distanceKm(s.lat, s.lon, p.s.lat, p.s.lon) }))
    .filter((x) => x.km <= 15).sort((a, b) => (b.p.s.fame - a.p.s.fame) || (a.km - b.km)).slice(0, 6);
}

// ---------- 共通の部品 ----------
function head({ title, desc, url, img, extra }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-CX2WH9VGQ5"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-CX2WH9VGQ5');</script>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>${url===SITE+'en/spots/'?'\n<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@type':'CollectionPage',name:title,url,inLanguage:'en'}).replace(/</g,'\\u003c')+'</script>':''}
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#4B2D7E">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Japan Power Spot Journey">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${img || SITE + 'en/img/hero-spring-1200.jpg'}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../../assets/img/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="../../apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&display=swap">
<link rel="stylesheet" href="../../assets/css/style.css">
<link rel="stylesheet" href="../en.css">
<link rel="stylesheet" href="../../assets/css/edition.css">
<link rel="manifest" href="../../manifest.webmanifest">
${extra || ''}</head>
<body class="en en-page ed">
<header class="ed-bar">
  <a class="ed-brand" href="../"><img src="../../assets/img/flower-of-life-icon.svg" width="34" height="34" alt=""><span><b>Japan Power <i>Spot</i> Journey</b><small>by Akki, the Higher-Dimensional Negotiator</small></span></a>
  <nav class="ed-nav"><a href="../cities/">Cities</a><a href="./">All spots</a><a href="../guide/">Shrine and temple etiquette</a><a href="../my-list/">My list <span class="en-count" data-mylist-count></span></a></nav>
</header>
`;
}
const FOOT = `<footer class="en-foot">
  <p class="ed-langs"><a href="../../" hreflang="ja" lang="ja">日本語</a> · <a href="../" hreflang="en" lang="en" aria-current="page">English</a> · <a href="../../zh/" hreflang="zh-Hant" lang="zh-Hant">繁體中文</a> · <a href="../../ko/" hreflang="ko" lang="ko">한국어</a> · <a href="../../fr/" hreflang="fr" lang="fr">Français</a> · <a href="../../es/" hreflang="es" lang="es">Español</a></p>
  <p>Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> · Place data: OpenStreetMap, Wikidata · Descriptions: Wikipedia (CC BY-SA 4.0) · Photos: Wikimedia Commons</p>
  <p>Japan Power Spot Journey / <a href="../../" lang="ja">開運パワースポット巡り</a> · Run by Akki, the Higher-Dimensional Negotiator, Tokyo · <a href="https://www.instagram.com/japan_psj/" target="_blank" rel="noopener">Instagram @japan_psj</a></p>
</footer>
`;

// 参拝グルメ(psj-food):店を確かめてある聖地のページだけに入口を入れる。ほかのページでは何も読まない。
const FOOD = fs.existsSync(r('data/food-shops/index.json')) ? JSON.parse(fs.readFileSync(r('data/food-shops/index.json'), 'utf8')) : { spots: {}, prefs: {} };
const FOOD_PARTS = ['spot-page', 'near', 'edition', 'settings', 'screen', 'screen-labels', 'labels', 'catalog', 'map', 'session', 'storage'];
// 最初の店はHTMLに書いておく。部品が届く前・動かない時にも見える
const FOOD_HTML = Object.keys(FOOD.spots).length ? JSON.parse(require('child_process').execFileSync(process.execPath, [r('scripts/food_static.mjs')], { encoding: 'utf8', maxBuffer: 1 << 26 })) : {};
function foodHead(s) {
  const spot = FOOD.spots[s.id];
  if (!spot) return '';
  // 一覧と県の店も head から取り始める(near.mjs の fetch と同じ条件にしておくと、二重に取らない)
  return ['index.json', FOOD.prefs[spot.pref].file].map((f) => `<link rel="preload" as="fetch" crossorigin href="../../data/food-shops/${esc(f)}">\n`).join('') +
    '<link rel="stylesheet" data-pf href="../../assets/css/psj-food.css">\n' +
    FOOD_PARTS.map((m) => `<link rel="modulepreload" href="../../assets/js/psj-food/${m}.mjs">`).join('\n') +
    `\n<script type="module" async src="../../assets/js/psj-food/spot-page.mjs" data-food="${esc(s.id)}" data-file="${esc(FOOD.prefs[spot.pref].file)}"></script>\n`;
}

// ---------- スポットのページ ----------
// Some distinct spot pages share the same first sentence in the source text.
const sharedSummary = new Set([
  "fujisan-sacred-place-and-source-of-artistic-inspiration",
  "ise-jingu-inner-shrine-naiku",
  "ise-jingu-outer-shrine-geku",
  "kasuga-shrine-osaka-2",
  "kasuga-shrine-osaka",
  "komyo-ji-temple-kyoto-2",
  "komyo-ji-temple-kyoto",
  "kotai-jingu",
  "mount-fuji",
  "myoshin-ji-temple",
  "niukawakami-shrine-shimosha",
  "niukawakami-shrine",
  "torin-in"
]);
function spotPage(p) {
  const { s, name, slug } = p;
  const url = SITE + 'en/spots/' + slug + '.html';
  const original = WIKI[s.wikidata] || {};
  // Leave the original extract in en-wiki.json. Credit adapted excerpts in place.
  const { noRoute, mountain } = EN.sites[s.wikidata] || {};
  const correction = reviewed[s.wikidata];
  const w = {...original, x: correction || original.x && original.x.replace(/\s+/g, ' ').trim()};
  const bless = noRoute ? [] : (s.wishesInferred || []).map((k) => EN.wishes[k]).filter(Boolean);
  const feats = noRoute ? [] : (s.wishes || []).filter((k) => (s.wishesInferred || []).indexOf(k) === -1 && EN.wishes[k] && ['神社', '寺院'].indexOf(k) === -1).map((k) => EN.wishes[k]);
  const her = heritageEn(s.heritage);
  const cities = nearestCities(s);
  const c = cat(s);
  const where = (s.prefecture_code === '13' ? 'Tokyo' : pref(s) + ' Prefecture');
  const cl = /^(Buddhist|Shinto)/.test(c) ? c : c.toLowerCase();
  let intro = `${name} is ${article(cl)} ${cl} in ${where}, Japan.`;
  if (bless.length) intro += ` It is traditionally visited for ${bless.slice(0, 3).join(', ').toLowerCase()}.`;
  const editorial = ({
    'myoman-ji-temple': 'Myōman-ji is a Buddhist temple in Kyoto, Japan.',
    'togetsukyo-bridge': 'Togetsukyo Bridge spans the Katsura River in Arashiyama, western Kyoto.'
  })[slug];
  if (editorial) intro = editorial;
  const desc = noRoute ? correction : editorial ? editorial + " Explore possible dates using Nine Star Ki." : (sharedSummary.has(slug)
    ? p.title.split(' | ')[0] + '. View the location, nearby places and visitor information for this site in ' + where + '.'
    : (w.x ? w.x.split(/(?<=\.)\s/)[0] + ' ' : intro + ' ') + `Explore possible dates using Nine Star Ki.`);
  const title = p.title;
  const ld = {
    '@context': 'https://schema.org', '@type': 'TouristAttraction', name, alternateName: s.name, url,
    description: (editorial || w.x || intro).slice(0, 300),
    geo: { '@type': 'GeoCoordinates', latitude: s.lat, longitude: s.lon },
    address: { '@type': 'PostalAddress', addressRegion: pref(s), addressCountry: 'JP' },
    sameAs: ['https://www.wikidata.org/wiki/' + s.wikidata].concat(w.u ? [w.u] : []).concat(s.verified && s.verified.official ? [s.verified.official] : [])
  };
  if (noRoute) { delete ld.geo; ld['@type'] = 'Place'; }
  const crumbs = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Japan Power Spot Journey', item: SITE + 'en/' },
    { '@type': 'ListItem', position: 2, name: 'All spots', item: SITE + 'en/spots/' },
    { '@type': 'ListItem', position: 3, name, item: url }] };
  const near = nearby(s);
  const courses = coursesOf[s.wikidata] || [];
  const data = noRoute ? { q: s.wikidata, n: name, j: s.name, s: slug, restricted: true } : { q: s.wikidata, n: name, j: s.name, lat: s.lat, lon: s.lon, s: slug, c: s.category, p: s.prefecture_code };
  const gmaps = 'https://www.google.com/maps/search/?api=1&query=' + s.lat + ',' + s.lon;

  return head({ title, desc, url, extra: foodHead(s) + `<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin="">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>
<script type="application/ld+json">${JSON.stringify(crumbs).replace(/</g, "\\u003c")}</script>
` }) + `<main class="en-spot">
  <p class="en-crumbs"><a href="../">Home</a> › <a href="./#${slugify(REGION_OF[s.prefecture_code] || '')}">${esc(REGION_OF[s.prefecture_code] || '')}</a> › ${esc(pref(s))}</p>
  <article class="panel">
    <div class="en-spot-head">
      <div>
        <h1 class="en-spot-title">${esc(name)}</h1>
        <p class="en-jp" lang="ja">${esc(s.name)}</p>
        <p class="en-meta">${esc(c)} · ${esc(pref(s))}${s.verified ? ' · <span class="en-ok">✓ Checked on the official website</span>' : ''}</p>
      </div>
${noRoute ? '' : '      <div id="save-slot"></div>'}
    </div>
${noRoute ? '' : '    <div id="photo-slot" class="en-spot-photo"></div>'}
${ENTRY_CARDS[s.wikidata] ? '    ' + entryCard(ENTRY_CARDS[s.wikidata]) : ''}    <section class="en-spot-sec">
      <h2>About</h2>
      ${correction && !original.u ? `<p>${esc(correction)}</p>` : editorial && w.x ? '<p>'+esc(editorial)+'</p>' : ''}${w.x && (!correction || original.u) ? `<p>${esc(w.x)}</p><p class="small">From <a href="${esc(w.u)}" target="_blank" rel="noopener">Wikipedia</a>, licensed under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>.${correction ? " Adapted for factual accuracy and visitor safety." : original.x !== w.x ? " Spacing adjusted." : ""}</p>` : correction ? '' : `<p>${esc(intro)}</p>`}
      ${bless.length ? `<p><b>Traditionally visited for:</b></p><div class="en-tags">${bless.map((b) => `<span class="en-tag">${esc(b)}</span>`).join('')}</div>` : ''}
      ${feats.length ? `<p><b>What you'll find:</b> ${esc(feats.join(', '))}</p>` : ''}
      ${her ? `<p><b>Heritage:</b> ${esc(her)}</p>` : ''}
      <p class="small">These associations reflect local traditions. They do not guarantee a particular outcome.</p>
    </section>
${BITE_ON && BITE_OF[s.wikidata] ? '    ' + biteSection(BITE_OF[s.wikidata], '../../') + '\n' : ''}${NEAR_ON && NEARBY.spots[s.wikidata] ? '    ' + nearbySection(NEARBY.spots[s.wikidata]) + '\n' : ''}    ${noRoute ? '' : `<section class="en-spot-sec">
      <h2>Getting there</h2>
      ${mountain ? '<p>Allow extra time for hiking. Check trail closures and conditions before setting out.</p>' : `<ul>${cities.map((x) => `<li>From ${esc(x.label)}: ${fmtMin(x.min)} by train &amp; bus (${Math.round(x.km)} km, rough estimate)</li>`).join('')}</ul>`}
      ${s.verified && s.verified.official ? `<p><a href="${esc(s.verified.official)}" target="_blank" rel="noopener">Official website</a> (Japanese) — please check opening hours before you go.</p>` : ''}
      <p><a class="btn-sub en-btn" href="${gmaps}" target="_blank" rel="noopener">Open in Google Maps</a></p>
      <div id="spot-map" class="en-spot-map" aria-label="Map of ${esc(name)}"></div>
    </section>
    ${FOOD_HTML[s.id] || ''}<section class="en-spot-sec en-lucky" id="lucky">
      <h2>Suggested dates based on Nine Star Ki</h2>
      <p>Nine Star Ki is a Japanese tradition that considers the direction of travel. Enter your date of birth and where you’re staying to explore suggested dates over the next three months.</p>
      <div class="en-lucky-form">
        <label>Birthday <input type="date" id="lk-bday" min="1900-01-01"></label>
        <label>Staying in <select id="lk-city"></select></label>
        <button type="button" class="btn-main en-btn" id="lk-go">Show my lucky days</button>
      </div>
      <div id="lk-out" role="status" aria-live="polite"></div>
    </section>
    ${courses.length ? `<section class="en-spot-sec"><h2>Model routes with this place</h2><ul>${courses.map((c2) => `<li><a href="../cities/">${esc((EN.courses[c2.id] || [c2.title])[0])}</a></li>`).join('')}</ul></section>` : ''}
    ${near.length ? `<section class="en-spot-sec"><h2>Nearby sacred sites</h2><ul class="en-near">${near.map((x) => `<li><a href="${x.p.slug}.html">${esc(x.p.name)}</a> <span class="small">${esc(cat(x.p.s))} · ${x.km.toFixed(1)} km</span></li>`).join('')}</ul></section>` : ''}
`}    <p class="en-cta"><a class="btn-main en-btn" href="../finder/">Explore more sacred sites</a></p>
  </article>
</main>
${FOOT}<script>var SPOT = ${JSON.stringify(data).replace(/</g, "\\u003c")};</script>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossorigin=""></script>
<script src="../../assets/js/config.js"></script>
<script src="../../assets/js/jst-date.js"></script>
<script src="../../data/solar-terms.js"></script>
<script src="../../assets/js/kyusei.js"></script>
<script src="../../assets/js/diagnosis.js"></script>
<script src="../../assets/js/photos.js"></script>
<script src="../i18n-en.js"></script>
<script src="../mylist.js"></script>
${noRoute ? '' : '<script src="../spot.js"></script>'}
<script src="../../assets/js/pwa.js" defer></script>
</body>
</html>
`;
}

// ---------- 一覧ページ ----------
function indexPage() {
  const url = SITE + 'en/spots/';
  const regions = {};
  pages.forEach((p) => {
    const rg = REGION_OF[p.s.prefecture_code] || 'Other';
    ((regions[rg] = regions[rg] || {})[p.s.prefecture_code] = regions[rg][p.s.prefecture_code] || []).push(p);
  });
  const order = ['Tokyo & Kanto', 'Kansai', 'Central Japan', 'Hokkaido & Tohoku', 'Chugoku & Shikoku', 'Kyushu & Okinawa'];
  const body = order.filter((rg) => regions[rg]).map((rg) => `<section class="panel" id="${slugify(rg)}"><h2>${esc(rg)}</h2>` +
    Object.keys(regions[rg]).sort().map((pc) => `<h3>${esc(EN.prefectures[pc])}</h3><ul class="en-index-list">` +
      regions[rg][pc].map((p) => `<li><a href="${p.slug}.html">${esc(p.name)}</a> <span class="small">${esc(cat(p.s))}</span></li>`).join('') + '</ul>').join('') + '</section>').join('\n');
  return head({ title: 'All power spots in Japan – shrines, temples & sacred nature | Japan Power Spot Journey',
    desc: `${pages.length} famous shrines, temples, sacred trees, waterfalls and mountains across Japan, with traditional blessings, access and your lucky days to visit.`, url }) +
    `<main class="ed-main ed-tool en-index">
  <section class="panel"><h1 class="en-spot-title">All power spots</h1>
  <p>${pages.length} well-known shrines, temples and sacred places across Japan. Pages may include traditional associations, travel estimates and suggested dates.</p>
  <p class="en-jump">${order.filter((rg) => regions[rg]).map((rg) => `<a href="#${slugify(rg)}">${esc(rg)}</a>`).join(' · ')}</p></section>
${body}
</main>
${FOOT}<script src="../mylist.js"></script>
<script>(function(){var n=MyList.read().length;document.querySelectorAll('[data-mylist-count]').forEach(function(e){e.textContent=n?'('+n+')':'';});})();</script>
<script src="../../assets/js/pwa.js" defer></script>
</body>
</html>
`;
}

// ---------- 書き出し ----------
if (NEAR_PREVIEW) {
  const pd = r(path.join(NEAR_PREVIEW, 'spots'));
  fs.mkdirSync(pd, { recursive: true });
  const list = pages.filter((p) => NEARBY.spots[p.s.wikidata]);
  list.forEach((p) => {
    const h = spotPage(p)
      .replace(/(href|src)="\.\.\/(?!\.\.\/)/g, '$1="../../en/')
      .replace(/<link rel="canonical"[^>]*>/, '<meta name="robots" content="noindex,nofollow">')
      .replace('<main class="en-spot">', '<p class="ed-preview">Preview: "near here" shops (not public yet) · <a href="../../en/spots/' + p.slug + '.html">current page</a></p>\n<main class="en-spot">');
    fs.writeFileSync(path.join(pd, p.slug + '.html'), h);
  });
  console.log('確認用:' + NEAR_PREVIEW + '/spots に ' + list.length + 'ページ');
  process.exit(0);
}
if (BITE_PREVIEW) {
  const pd = r(path.join(BITE_PREVIEW, 'spots'));
  fs.mkdirSync(pd, { recursive: true });
  const list = pages.filter((p) => BITE_OF[p.s.wikidata]);
  list.forEach((p) => {
    let h = spotPage(p)
      .replace(/(href|src)="\.\.\/(?!\.\.\/)/g, '$1="../../en/')
      .replace(/<link rel="canonical"[^>]*>/, '<meta name="robots" content="noindex,nofollow">')
      .replace('<main class="en-spot">', '<p class="ed-preview">Preview: "one local bite" for each spot (not public yet) · <a href="../../en/spots/' + p.slug + '.html">current page</a></p>\n<main class="en-spot">');
    fs.writeFileSync(path.join(pd, p.slug + '.html'), h);
  });
  console.log('確認用:' + BITE_PREVIEW + '/spots に ' + list.length + 'ページ(' + list.map((p) => p.slug).join(', ') + ')');
  process.exit(0);
}
const dir = r('en/spots');
fs.mkdirSync(dir, { recursive: true });
const keep = new Set(['index.html']);
pages.forEach((p) => { fs.writeFileSync(path.join(dir, p.slug + '.html'), spotPage(p)); keep.add(p.slug + '.html'); });
fs.writeFileSync(path.join(dir, 'index.html'), indexPage());
fs.readdirSync(dir).forEach((f) => { if (f.endsWith('.html') && !keep.has(f)) fs.unlinkSync(path.join(dir, f)); });

// 英語名とページの対応（診断画面で使う）
const labels = {};
pages.forEach((p) => { const w = WIKI[p.s.wikidata] || {}; labels[p.s.wikidata] = [p.name, p.slug, w.w || '']; });
fs.writeFileSync(r('data/en-labels.js'), '/* 英語版：英語名・スポットページ・英語版Wikipediaの記事名（自動生成：scripts/build_en_pages.js） */\nvar EN_LABELS = ' + JSON.stringify(labels) + ';\nif (typeof module !== \'undefined\') module.exports = EN_LABELS;\n');

// sitemap
const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
// 新しい英語版のページ(scripts/build_edition.js、2026-11-28〜)
// 新しい版を公開している言語(data/editions/<言語>.json の live が true)のページ
const EDITION_URLS = fs.readdirSync(r('data/editions')).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(fs.readFileSync(r('data/editions/' + f), 'utf8')))
  .filter((ed) => ed.live).flatMap((ed) => [ed.lang + '/cities/', ed.lang + '/guide/', ed.lang + '/finder/', ed.lang + '/plan/']
    .concat(ed.cities.filter((c) => ed.buildCities.indexOf(c.key) !== -1).map((c) => ed.lang + '/cities/' + c.slug + '/')))
  .map((u) => [SITE + u, 'weekly']);
// 特集一覧に掲載した記事だけを登録。下書きのHTMLは列挙しない。
// The en-pages job already uses Python 3. Parse attributes, never markup in comments.
const articles = JSON.parse(require('child_process').execFileSync('python3',
  [r('scripts/season_links.py'), r('season/index.html')], {encoding:'utf8'}));
if (!articles.length) throw new Error('特集一覧のリンクを確認してください');
const seasonUrls = [[SITE + 'season/', 'weekly']];
for (const name of articles) {
  const html = fs.readFileSync(r('season/' + name), 'utf8');
  if (!/<meta\b[^>]*\bnoindex\b/i.test(html)) seasonUrls.push([SITE + 'season/' + name, 'monthly']);
}
const urls = [[SITE, 'daily'], [SITE + 'onsen/', 'monthly'], [SITE + 'privacy/', 'monthly'], [SITE + 'en/', 'weekly']].concat(seasonUrls, EDITION_URLS, [ [SITE + 'zh/', 'weekly'], [SITE + 'ko/', 'weekly'], [SITE + 'fr/', 'weekly'], [SITE + 'es/', 'weekly'], [SITE + 'en/spots/', 'weekly']]).concat(
  ['', 'en/', 'zh/', 'ko/', 'fr/', 'es/'].flatMap((l) => ['food', 'gourmet', 'gourmet-guide', 'gourmet-shrine', 'ranking'].map((g) => [SITE + l + g + '.html', 'monthly'])),
  pages.map((p) => [SITE + 'en/spots/' + p.slug + '.html', 'monthly']));
fs.writeFileSync(r('sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map(([u, f]) => `  <url>\n    <loc>${u}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${f}</changefreq>\n  </url>`).join('\n') + '\n</urlset>\n');

console.log('英語版：対象 ' + POOL.length + '件 / ページ ' + pages.length + '件（Wikipediaの要約つき ' + pages.filter((p) => (WIKI[p.s.wikidata] || {}).x).length + '件）');
