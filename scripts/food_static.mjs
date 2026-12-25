// 英語の聖地ページに最初から書いておく「近くで食べる」。build_en_pages.js から呼ぶ。
// 部品(screen.mjs)が動くと、同じ形・同じ順の画面に入れ替わる。時刻や「営業」は書かない(日によって変わるため)。
import {readFileSync} from 'node:fs';
import {catalog, search} from '../assets/js/psj-food/catalog.mjs';
import {screenWords} from '../assets/js/psj-food/screen-labels.mjs';

const read = f => JSON.parse(readFileSync(new URL('../data/food-shops/' + f,import.meta.url)));
const esc = s => String(s).replace(/[&<>"]/g,c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const index = read('index.json'), t = screenWords('en'), up = '../../';
const icon = d => `<span class="pf-i" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">${d}</svg></span>`;
const pin = icon('<path d="M12 21.5s-6.8-6.3-6.8-11.3a6.8 6.8 0 0113.6 0c0 5-6.8 11.3-6.8 11.3z"/><circle cx="12" cy="10" r="2.4"/>');
const next = icon('<path d="M9 5l7 7-7 7"/>');
const tone = name => ({伊勢うどん:0,手こね寿司:1,赤福餅:2,松阪牛:3})[name] ?? [...name].reduce((n,c) => n + c.codePointAt(0),0) % 4;

function card(s, first) {
  const dish = s.dish[0], file = !s.no_art && index.art[s.pref]?.[dish];
  const way = s.far ? t.farRow : s.walk_min != null ? t.fill('walkN',{n:s.walk_min}) : t.place;
  const cond = s.condition && (s.condition.type === 'group' && s.condition.min ? t.fill('groupMin',{n:s.condition.min}) : t[s.condition.type]);
  return `<article class="pf-card pf-card-near"><div class="pf-top">` +
    (file ? `<div class="pf-art" data-tone="${tone(dish)}"><img src="${up}assets/img/food/art/${file}" alt="" width="360" height="360" decoding="async">${first ? `<small class="pf-image">${esc(t.image)}</small>` : ''}</div>` : '') +
    `<div class="pf-text"><p class="pf-way${s.far || s.walk_min != null ? '' : ' pf-way-none'}">${pin}${esc(way)}</p>` +
    `<h4 class="pf-name"${dish ? '' : ' lang="ja"'}>${esc(dish ? index.dish_en[dish] || dish : s.name)}</h4>` +
    `<p class="pf-shop">${dish ? `<span lang="ja">${esc(s.name)}</span>` : esc(t[s.use || s.kind])}</p></div></div>` +
    (cond ? `<p class="pf-cond">${esc(cond)}</p>` : '') + `<p class="pf-why" lang="ja">${esc(s.why)}</p>` +
    `<div class="pf-foot"><span class="pf-date">${esc(t.checked)} ${s.checked.replaceAll('-','.')}</span>` +
    `<a class="pf-more" data-track="none" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${esc(t.official)}${next}</a></div></article>`;
}
function block(id) {
  const spot = index.spots[id], rows = catalog(read(index.prefs[spot.pref].file).shops,spot.pref);
  let list = search(rows,{spot_id:id,time:'lunch'});
  const time = list.length ? 'lunch' : '';
  if (!time) list = search(rows,{spot_id:id});
  const near = list.filter(s => !s.far && !s.condition);
  const groups = [['famous',near.filter(s => s.dish.length)],['others',near.filter(s => !s.dish.length && s.chain !== true)],
    ['chains',near.filter(s => !s.dish.length && s.chain === true)],['far',list.filter(s => s.far && !s.condition)],['limited',list.filter(s => s.condition)]].filter(g => g[1].length);
  const [title,shops] = groups[0];
  return `<div class="food-near pf pf-embedded pf-static" id="food-near"><section class="pf-main" aria-label="${esc(t.nearby)}">` +
    `<p class="pf-place">${esc(spot.en || spot.name)}</p><h3 class="pf-title"><span>${esc(t.nearby)}</span></h3><p class="pf-sub">${esc(t.nearSub)}</p>` +
    `<div class="pf-seg" aria-hidden="true">${['morning','lunch','snack','dinner'].map(k => `<button type="button" disabled aria-pressed="${k === time}">${esc(t[k])}</button>`).join('')}</div>` +
    `<div class="pf-bar"><h4>${esc(t[title])}<span class="pf-n">${esc(t.shops(shops.length))}</span></h4><div class="pf-tools" style="min-height:44px"></div></div>` +
    shops.slice(0,3).map((s,i) => card(s,i === shops.findIndex(x => !x.no_art && index.art[x.pref]?.[x.dish[0]]))).join('') +
    `<div class="pf-end"><p>${esc(t.pictures)}</p><p>${esc(t.change)}</p></div></section></div>`;
}
process.stdout.write(JSON.stringify(Object.fromEntries(Object.keys(index.spots).map(id => [id,block(id)]))));
