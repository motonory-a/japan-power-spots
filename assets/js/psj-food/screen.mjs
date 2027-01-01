import { localDay } from './screen-labels.mjs';
// 代表が決めた画面。聖地の「近くで食べる」(near)と「参拝グルメを探す」(find)を同じ部品で描く。
// 状態・検索・保存・計測は session.mjs にまかせ、ここは表示と戻る操作だけを受け持つ。
import {closedOn, dishIndex, everywhere, fold, jstDate, kinds, limitedOn, needs, pickupOn, prefectureNames, search, times, untimed, weekdayOn} from './catalog.mjs';
import {screenWords} from './screen-labels.mjs';
import {credit, copyright, mapLink, showPins} from './map.mjs';
import {createSession} from './session.mjs';
import {shopRegions} from './storage.mjs';

const PAGE = 20;
const icons = {
  back:'<path d="M15 5l-7 7 7 7"/>', next:'<path d="M9 5l7 7-7 7"/>', down:'<path d="M5 9l7 7 7-7"/>',
  mark:'<path d="M6 3.5h12v17l-6-4.6-6 4.6z"/>', search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',
  gate:'<path d="M2 4.5c6 1.4 14 1.4 20 0M4 9.5h16M7 5.5V21M17 5.5V21M12 5.6v3.9"/>',
  walk:'<circle cx="13.5" cy="4" r="1.8"/><path d="M12.5 8l-1.8 5.4 3.3 3.1 1.3 5M10.7 13.4L9 17.5 5.5 21M12.5 8L8.6 10l-1 3.4M12.5 8l2.7 3.6 3.3 1"/>',
  car:'<path d="M3 16.5v-4l2.2-5.3h13.6l2.2 5.3v4zM3.5 12.5h17M6 16.5v2.5M18 16.5v2.5"/>',
  pin:'<path d="M12 21.5s-6.8-6.3-6.8-11.3a6.8 6.8 0 0113.6 0c0 5-6.8 11.3-6.8 11.3z"/><circle cx="12" cy="10" r="2.4"/>',
  filter:'<path d="M3 8h9M18 8h3M3 16h3M12 16h9"/><circle cx="15" cy="8" r="2.6"/><circle cx="9" cy="16" r="2.6"/>',
  map:'<path d="M3 6l6-2.5L15 6l6-2.5v14.8L15 21l-6-2.7L3 21zM9 3.5v14.8M15 6v15"/>',
  check:'<path d="M6 12.5l4 4 8-9"/>', people:'<circle cx="8.5" cy="8" r="3.2"/><path d="M2.5 20c0-4 2.6-6.4 6-6.4s6 2.4 6 6.4M15.5 5.2a3.2 3.2 0 010 5.6M17.5 14c2.4.8 4 2.8 4 6"/>'
};
function icon(name) {
  const box = document.createElement('span');
  box.className = 'pf-i pf-i-' + name;
  box.setAttribute('aria-hidden','true');
  box.innerHTML = '<svg viewBox="0 0 24 24" focusable="false">' + icons[name] + '</svg>'; // 上の決まった絵だけ
  return box;
}
// 店の文字はいつも文字として入れる(HTML として読ませない)。
function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k,v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k === 'on') for (const [name,fn] of Object.entries(v)) node.addEventListener(name,fn);
    else if (k === 'key') node.dataset.key = v;
    else node.setAttribute(k, v === true ? '' : v);
  }
  if (tag === 'button' && !props.type) node.type = 'button';
  // analytics.js が言葉から操作を推しはかるのを止め、session の3種類だけを数える。
  if (tag === 'button' || tag === 'a' || tag === 'summary') node.dataset.track = 'none';
  node.append(...children.flat(Infinity).filter(c => c != null && c !== false && c !== ''));
  return node;
}
const outside = {target:'_blank', rel:'noopener noreferrer', referrerpolicy:'no-referrer'};

// 数えるのは4段階だけ:見た(food_view)→ 店を押した → 地図 → 公式へ。店名・検索語・場所は送らない。
// 英語の聖地ページのように analytics.js の無いページでは、head のタグへ直接わたす。
function report(name, params) {
  if (window.track) return params ? window.track(name,params) : window.track(name);
  if (typeof window.gtag === 'function' && !/^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(location.hostname)) window.gtag('event',name,params || {});
}

let leaflet;
function loadLeaflet() {
  if (window.L) return Promise.resolve(window.L);
  leaflet ||= new Promise((done,fail) => {
    const url = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet';
    const css = h('link',{rel:'stylesheet', href:url+'.css', integrity:'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=', crossorigin:''});
    const js = h('script',{src:url+'.js', integrity:'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=', crossorigin:''});
    js.onload = () => window.L ? done(window.L) : fail(new Error('map'));
    js.onerror = () => { leaflet = null; js.remove(); fail(new Error('map')); };
    document.head.append(css,js);
  });
  return leaflet;
}

export function mountScreen(root, {
  mode = 'find', spot = null, dish = '', index, siteRoot, embedded = false, restore = null,
  language = document.documentElement.dataset.glang || document.documentElement.lang,
  gourmet = window.GOURMET, translated = window.GOURMET_T, settings = {},
  regions = null, fetcher, scroller = null, track = report,
  tiles = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', storage, online, onView = () => {}
}) {
  const t = screenWords(language);
  const ja = t.code === 'ja';
  const dishes = dishIndex(gourmet,translated);
  try { storage ??= window.localStorage; } catch { /* 保存できない時は session が知らせる。 */ }
  const H = n => 'h' + (n + (embedded ? 2 : 0));
  const langRoot = new URL(ja ? './' : t.code + '/', siteRoot);
  const id = Math.random().toString(36).slice(2);
  const positions = new Map();
  let activeMap = null;
  let limit = PAGE, panel = false, detach = null, alive = true, pending = false, drawn = null, before = null;
  let pictured = false;
  let ready = mode !== 'near', saveList = null;
  const osm = new Map();

  const dishLabel = name => ja ? name : translated?.[name]?.[0] || [...(dishes.get(name)?.names || [])][1] || index.dish_en?.[name] || name;
  const prefLabel = p => p === everywhere ? t.japan : ja ? p : prefectureNames[p] || p;
  const spotLabel = (sid,fallback) => {
    const s = index.spots[sid];
    return !s ? fallback : ja || t.code === 'zh' ? s.name : s.en || s.name;
  };
  const picture = (pref,name) => index.art[pref]?.[name];
  const original = ja ? {} : {lang:'ja'};
  const date = d => d ? d.replaceAll('-','.') : t.unknown;

  let uncached = false;
  regions ||= shopRegions(index,{base:new URL('data/food-shops/',siteRoot), fetcher, showFirst:true,
    onUncached:() => { uncached = true; if (alive) render(view()); }});
  const session = createSession({regions, dishes, storage, track, online, emptyMap:true, also:untimed, verify:true, change:render});
  const view = () => session.snapshot();
  // 店が読めて、見出しが画面に入った時に1回だけ「見た」とする(読み直し・戻るでは数えない)。
  let watching = restore ? null : new IntersectionObserver(entries => {
    if (!watching || !entries.some(e => e.isIntersecting)) return;
    watching.disconnect(); watching = null;
    if (navigator.onLine) try { track('food_view',{screen:mode}); } catch { /* 計測が止まっても使える。 */ }
  });

  // ---- 戻る・進む・位置 ----
  const top = () => scroller ? scroller.scrollTop : window.scrollY;
  const moveTo = y => scroller ? scroller.scrollTo(0,y) : window.scrollTo(0,y);
  const start = () => scroller ? Math.max(0,root.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 8) : 0;
  const stamp = depth => ({...window.history.state, food:{id,depth}});
  function remember(depth) {
    // Keep the viewport in this screen's history only, never in storage or analytics.
    const viewport = activeMap && {center:activeMap.getCenter(),zoom:activeMap.getZoom()};
    positions.set(depth,{top:top(), limit, panel, viewport, key:document.activeElement?.dataset?.key});
  }
  function goBackTo(depth) {
    const pos = positions.get(depth);
    if (!pos) return;
    ({limit,panel} = pos);
    render(view(),pos.viewport);
    if (pos.key) root.querySelector('[data-key="' + CSS.escape(pos.key) + '"]')?.focus({preventScroll:true});
    moveTo(pos.top);
  }
  function pop(e) {
    pending = false;
    const to = e.state?.food;
    if (to?.id !== id) return;
    const from = view().depth;
    if (from === to.depth) return;
    remember(from);
    for (let i = from; i > to.depth; i--) session.back();
    for (let i = from; i < to.depth; i++) session.forward();
    goBackTo(to.depth);
  }
  function go(name,key) {
    if (pending) return;
    const depth = view().depth;
    remember(depth);
    if (!session.open(name,key)) return;
    const next = view().depth;
    if (next < depth) { pending = true; window.history.back(); goBackTo(next); return; }
    window.history.pushState(stamp(next),'');
    limit = PAGE;
    moveTo(start());
    root.querySelector('[data-title]')?.focus({preventScroll:true});
  }
  function back() {
    if (pending) return;
    if (!view().depth) return;
    pending = true;
    window.history.back();
  }
  function filter(patch) { limit = PAGE; session.filter(patch); }

  // ---- 日ごとの営業 ----
  const holiday = settings.holiday || {from:'',until:''};
  const inHoliday = (day = jstDate()) => day >= holiday.from && day <= holiday.until;
  // 期間中は、時刻の入った文を除いた方を出す。
  const words = (s,k) => !inHoliday() && s[k + '_full'] || s[k];
  const md = d => Number(d.slice(5,7)) + '/' + Number(d.slice(8));
  const next = d => new Date(Date.parse(d) + 86400000).toISOString().slice(0,10);
  // 続いた同じ内容の日を「1/2〜1/3」にまとめる。
  function runs(list) {
    const joined = [];
    for (const [d,text] of list) {
      const last = joined.at(-1);
      if (last && last.text === text && next(last.to) === d) last.to = d;
      else joined.push({from:d,to:d,text});
    }
    return joined.map(r => [r.from === r.to ? md(r.from) : md(r.from) + '〜' + md(r.to),r.text]);
  }
  const ahead = (s,today) => Object.entries(s.days).filter(([d]) => d >= today).sort();
  function restLine(s) {
    const today = jstDate();
    if (closedOn(s,today)) return h('p',{class:'pf-rest'},t.restToday);
    if (pickupOn(s,today)) return h('p',{class:'pf-rest'},t.pickupToday);
    const now = s.days[today];
    if (now?.[0] === 1 && now[1] === '火曜の特別営業') return h('p',{class:'pf-rest'},md(today) + ' ',localDay(now[1],t.code));
    if (now?.[0] === 2) return h('p',{class:'pf-rest'},t.hall);
    // 一部しか分かっていない日・予定の日は、一覧でも断りを出す。
    if (now && (now[0] === 4 || /未確認|のみ|予定|注文/.test(now[1]))) return h('p',{class:'pf-rest'},md(today) + ' ',h('span',{},localDay(now[1],t.code)));
    const on = code => runs(ahead(s,today).filter(([,v]) => v[0] === code).map(([d]) => [d,''])).map(r => r[0]).join('・');
    const off = [[t.resting,on(0)],[t.pickup,on(3)]].filter(([,days]) => days).map(x => x.join(' ')).join(' / ');
    return off ? h('p',{class:'pf-rest'},off) : '';
  }
  const dayText = v => v[0] === 1 || v[0] === 4 ? localDay(v[1],t.code) || t.openAsk : [t.resting,,t.hall,t.pickup][v[0]];
  function newYear(s) {
    const today = jstDate();
    const dates = ahead(s,today);
    const known = dates.filter(([d]) => d >= holiday.from && d <= holiday.until);
    const later = dates.filter(([d]) => d > holiday.until);
    const lateNotice = later.length ? h('div',{class:'pf-later'},
      runs(later.map(([d,v]) => [d,dayText(v)])).map(([day,text]) =>
        h('p',{class:'pf-rest'},day + ' ' + text))) : '';
    const credit = s.days_source.length && !view().offline ? h('p',{class:'pf-credit'},
      s.days_source.map((u,i) => h('a',{href:u,...outside},t.srcNews + (i ? ' ' + (i + 1) : '')))) : '';
    if (today > holiday.until) return [
      closedOn(s,today) ? h('p',{class:'pf-rest'},t.restToday) : '',
      lateNotice, later.length ? credit : ''
    ];
    let missing = false;
    for (let d = today > holiday.from ? today : holiday.from; d <= holiday.until; d = next(d)) if (!s.days[d]) missing = true;
    return [h('div',{class:'pf-newyear'},h('b',{},t.fill('newYear',{a:md(holiday.from),b:md(holiday.until)})),
      closedOn(s,today) ? h('p',{class:'pf-rest'},t.restToday) : '',
      known.length ? h('ul',{},runs(known.map(([d,v]) => [d,dayText(v)])).map(([d,text]) =>
        h('li',{},h('span',{},d),h('span',{},text)))) : '',
      missing ? h('p',{},known.length ? t.otherDays : t.newYearAsk) : '',
      credit), lateNotice];
  }

  // ---- 店のカード ----
  function conditionText(s) {
    if (!s.condition) return '';
    return s.condition.type === 'group' && s.condition.min ? t.fill('groupMin',{n:s.condition.min}) : t[s.condition.type];
  }
  function way(s) {
    if (s.far) return h('p',{class:'pf-way'},icon('car'),t.farRow);
    if (s.walk_min != null) return h('p',{class:'pf-way'},icon('walk'),t.fill('walkN',{n:s.walk_min}),s.walk_from ? h('span',{class:'pf-from',...original},s.walk_from) : '');
    return h('p',{class:'pf-way pf-way-none'},icon('pin'),t.place);
  }
  function art(s,name,cls) {
    const file = name && !s.no_art && picture(s.pref,name);
    if (!file) return null;
    const first = !pictured; pictured = true; // 長い一覧でも、最初の絵のそばでイメージと分かるように
    const img = h('img',{src:new URL('assets/img/food/art/' + file,siteRoot).href, alt:'', width:360, height:360, loading:'lazy', decoding:'async'});
    const box = h('div',{class:'pf-art ' + (cls || ''), 'data-tone':tone(name)},img,first ? h('small',{class:'pf-image'},t.image) : '');
    img.onerror = () => box.remove(); // 絵が無くても料理名と文で成り立つ
    return box;
  }
  function tone(name) {
    const fixed = {伊勢うどん:0,手こね寿司:1,赤福餅:2,松阪牛:3}[name];
    return fixed ?? [...name].reduce((n,c) => n + c.codePointAt(0),0) % 4;
  }
  function saveButton(s,v) {
    const on = v.saved.has(s.key);
    return h('button',{class:'pf-save', key:'save:' + s.key, 'aria-pressed':String(on), 'aria-label':(on ? t.remove : t.save) + ' · ' + s.name,
      on:{click:() => session.toggle(s.key)}},icon('mark'));
  }
  function foot(s,label) {
    return h('div',{class:'pf-foot'},
      h('span',{class:'pf-date'},t.checked + ' ' + date(s.checked), s.status === 'check' ? h('b',{},' · ' + t.check) : ''),
      h('button',{class:'pf-more', key:'open:' + s.key, 'aria-label':label + ' · ' + s.name, on:{click:() => go('detail',s.key)}},label,icon('next')));
  }
  // 説明と食材の注意は同じカードに置く。店名と営業上の原文は残す。
  function introduction(s) {
    const local = s.world?.[t.code];
    if (!local) return [
      ja && s.visit ? h('p',{class:'pf-food-note'},s.visit) : '',
      s.why && h('p',{class:'pf-why',...original},words(s,'why')),
      !ja && t.original ? h('p',{class:'pf-note'},t.original) : ''
    ];
    const intro = inHoliday() && local.holidayIntro || local.intro;
    const note = inHoliday() ? local.holidayNote ?? local.note : local.note || local.regularNote;
    const description = inHoliday() ? local.holidayDescription ?? local.description : local.description;
    return h('div',{class:'pf-world'},
      h('p',{class:'pf-shop',lang:'ja-Latn'},s.reading),
      h('p',{class:'pf-why'},intro),
      description ? h('p',{class:'pf-food-info'},description) : '',
      note ? h('p',{class:'pf-food-note'},note) : '');
  }
  function card(s,v,style) {
    const chosen = v.filters.dish && s.dish.includes(v.filters.dish) ? v.filters.dish : s.dish[0];
    const badge = s.condition && h('p',{class:'pf-cond'},icon('people'),conditionText(s));
    const why = introduction(s);
    if (style === 'dish') return h('article',{class:'pf-card pf-card-dish'},
      h('p',{class:'pf-site'},icon('gate'),spotLabel(s.spot_id,s.spot)), h(H(3),{class:'pf-name',...original},s.name), saveButton(s,v),
      way(s),restLine(s),badge,why,foot(s,t.open));
    const title = chosen ? dishLabel(chosen) : s.name;
    const head = h('div',{class:'pf-text'}, style === 'near' ? way(s) : '',
      h(H(3),{class:'pf-name', lang:chosen ? null : original.lang},title),
      h('p',{class:'pf-shop'}, chosen ? h('span',original,s.name) : t[s.use || s.kind], v.scope === 'saved' || v.filters.pref === everywhere || (style === 'find' && !v.filters.spot_id) ?
        h('span',{class:'pf-at'},spotLabel(s.spot_id,s.spot)) : ''),
      style === 'near' ? '' : way(s));
    return h('article',{class:'pf-card pf-card-' + style},h('div',{class:'pf-top'},art(s,chosen),head),saveButton(s,v),restLine(s),badge,why,
      foot(s,style === 'near' ? t.open : t.detail));
  }
  const heading = (text,n,note) => h('div',{class:'pf-group'},h(H(2),{},text, n != null ? h('span',{class:'pf-n'},t.shops(n)) : ''),note ? h('p',{},note) : '');

  // 地元の名物 → ほか → 休める店 → 足をのばして → 条件つき → 時間帯の記録が無い店 → 今日は夜・売店・朝食だけなど → 今日は受け渡しだけ → 今日は休み。混ぜない。
  const away = s => closedOn(s) || pickupOn(s) || limitedOn(s);
  function groups(all,unknown = []) {
    const rows = all.filter(s => !away(s)), both = [...all,...unknown];
    const open = rows.filter(s => !s.far && !s.condition);
    return [
      ['famous',open.filter(s => s.dish.length)],
      ['others',open.filter(s => !s.dish.length && s.chain !== true)],
      ['chains',open.filter(s => !s.dish.length && s.chain === true)],
      ['far',rows.filter(s => s.far && !s.condition)],
      ['limited',rows.filter(s => s.condition)],
      ['timeless',unknown.filter(s => !away(s))],
      ['limitedToday',both.filter(s => limitedOn(s))],
      ['pickupToday',both.filter(s => pickupOn(s))],
      ['restToday',both.filter(s => closedOn(s))]
    ].filter(([,list]) => list.length);
  }
  function list(box,v,sections,style) {
    let left = limit;
    for (const [title,rows,note,quiet] of sections) {
      if (left <= 0) break;
      if (!quiet) box.append(heading(title,rows.length,note));
      for (const s of rows.slice(0,left)) box.append(card(s,v,style));
      left -= rows.length;
    }
    if (left < 0) box.append(h('button',{class:'pf-wide', key:'more', on:{click:() => { limit += PAGE; render(view()); }}},t.more));
  }

  // ---- 条件・地図のボタン ----
  function tools(v) {
    const n = (v.filters.flags?.length || 0) + (v.filters.kind ? 1 : 0) + (v.filters.minutes ? 1 : 0);
    return h('div',{class:'pf-tools'},
      h('button',{class:'pf-pill' + (n ? ' on' : ''), key:'filter', 'aria-expanded':String(panel), on:{click:() => { panel = !panel; render(view()); }}},icon('filter'),t.filter,n ? h('b',{},String(n)) : ''),
      h('button',{class:'pf-pill', key:'map', disabled:!v.rows.length && !v.also.length, on:{click:() => go('map')}},icon('map'),t.map));
  }
  function filters(v) {
    const f = v.filters, flags = f.flags || [];
    const base = search(v.catalog,{...f, flags:[], kind:'', minutes:null});
    const box = h('div',{class:'pf-panel', role:'group', 'aria-label':t.filter});
    for (const flag of needs) {
      const n = base.filter(s => s[flag] === true).length;
      const input = h('input',{type:'checkbox', name:flag, key:'f:' + flag, on:{change:e => filter({flags:needs.filter(x => x === flag ? e.target.checked : flags.includes(x))})}});
      input.checked = flags.includes(flag);
      input.disabled = !n && !input.checked;
      box.append(h('label',{class:'pf-check'},input,h('span',{},t[flag]),h('small',{},t.shops(n))));
    }
    box.append(choose(t.kind,'kind',[['',t.all],...kinds.filter(k => base.some(s => s.kind === k)).map(k => [k,t[k]])],f.kind || '',value => filter({kind:value})));
    if (base.some(s => s.walk_min != null)) box.append(choose(t.walk,'minutes',[['',t.all],...[5,10,15].map(n => [n,String(n)])],f.minutes || '',value => filter({minutes:value ? Number(value) : null})));
    box.append(h('p',{class:'pf-note'},t.filterNote));
    if (flags.length || f.kind || f.minutes) box.append(h('button',{class:'pf-text-button', key:'clear', on:{click:() => filter({flags:[],kind:'',minutes:null})}},t.clearFilter));
    return box;
  }
  // 見本の行の形のまま、選ぶ操作は端末の選択欄にまかせる。
  function choose(label,name,options,value,apply,cls = 'pf-row') {
    const input = h('select',{name, key:'s:' + name, 'aria-label':label, on:{change:e => apply(e.target.value)}},options.map(([v,text]) => h('option',{value:v},text)));
    input.value = value;
    const shown = input.selectedOptions[0]?.textContent || '';
    return h('div',{class:'pf-choose ' + cls}, cls === 'pf-row' ? h('span',{class:'pf-label','aria-hidden':'true'},label) : '',
      h('span',{class:'pf-value','aria-hidden':'true'},shown), icon('down'), input);
  }

  // ---- 近くで食べる(画面A) ----
  function near(box,v) {
    const pref = index.spots[spot.id]?.pref || spot.pref;
    box.append(h('p',{class:'pf-place'},icon('gate'),prefLabel(pref) + '　' + spotLabel(spot.id,spot.name)),
      h(H(1),{class:'pf-title', 'data-title':'', tabindex:-1},h('span',{},t.nearby)), h('p',{class:'pf-sub'},t.nearSub));
    const f = v.filters;
    box.append(h('div',{class:'pf-seg', role:'group', 'aria-label':t.time},times.map(k => h('button',{key:'t:' + k, 'aria-pressed':String(f.time === k),
      on:{click:() => filter({time:f.time === k ? '' : k})}},t[k]))));
    const all = search(v.catalog,{...f,time:''});
    const unknown = v.also, sections = groups(v.rows,unknown);
    const first = sections[0];
    box.append(h('div',{class:'pf-bar'},h(H(2),{role:'status'}, v.loading ? t.loading : !first ? t.shops(0) : t[first[0]],first ? h('span',{class:'pf-n'},t.shops(first[1].length)) : ''),tools(v)));
    if (panel) box.append(filters(v));
    messagesFor(box,v);
    const shown = sections.map(([k,rows],i) => [t[k],rows,k === 'far' ? t.farNote : '',i === 0]);
    if (first?.[0] === 'far') box.append(h('p',{class:'pf-note'},t.farNote));
    list(box,v,shown,'near');
    const rest = all.length - v.rows.length - unknown.length;
    if (f.time && rest > 0 && !v.loading) box.append(h('p',{class:'pf-note'},t.fill('hidden',{n:rest}),' ',h('button',{class:'pf-text-button', key:'alltimes', on:{click:() => filter({time:''})}},t.showAll)));
    candidates(box,spot.id,pref,v);
    box.append(h('a',{class:'pf-cta', href:new URL('food.html',langRoot).href, key:'find'},t.title,icon('next')));
  }

  // ---- 参拝グルメを探す(画面B → A) ----
  function find(box,v) {
    const f = v.filters, by = f.by || 'dish';
    box.append(h(H(1),{class:'pf-title pf-title-gold', 'data-title':'', tabindex:-1},h('span',{},t.title)));
    const input = h('input',{type:'search', name:'query', key:'query', maxlength:120, placeholder:t.hint, 'aria-label':t.hint, enterkeyhint:'search', autocomplete:'off'});
    input.value = f.query || '';
    box.append(h('form',{class:'pf-search', role:'search', on:{submit:e => { e.preventDefault(); ask(input.value.trim()); }}},
      h('button',{type:'submit','aria-label':t.go,key:'go'},icon('search')),input));
    if (f.query) { found(box,v); return; }
    box.append(h('div',{class:'pf-seg pf-seg-2', role:'group', 'aria-label':t.way},[['spot',t.bySpot],['dish',t.byDish]].map(([k,text]) =>
      h('button',{key:'by:' + k, 'aria-pressed':String(by === k), on:{click:() => by !== k && filter({by:k, dish:'', spot:'', spot_id:''})}},text))));
    if (by === 'dish') byDish(box,v); else bySpot(box,v);
  }
  const prefOptions = text => [everywhere,...regions.names].map(p => [p,text(p)]);
  function byDish(box,v) {
    const f = v.filters, p = f.pref;
    const here = p === everywhere ? Object.entries(index.dishes).flatMap(([q,names]) => names.map(n => [q,n])) : (index.dishes[p] || []).map(n => [p,n]);
    const more = p !== everywhere && here.length && here.length < 4 ? (gourmet?.[p] || []).map(d => d[0]).filter(n => !index.dishes[p].includes(n))
      .sort((a,b) => Number(!!picture(p,b)) - Number(!!picture(p,a))).slice(0,4 - here.length) : [];
    // 店のある名物が無い県は、名物の札を出さず、その県の店をそのまま見せる。
    const pick = choose(t.pref,'pref',prefOptions(q => t.fill(q !== everywhere && !index.dishes[q] ? 'shopsOf' : 'dishesOf',{p:prefLabel(q)})),p,pref => filter({pref,dish:''}),'pf-pick');
    if (here.length) box.append(pick,h('div',{class:'pf-tiles'},here.map(([q,n]) => {
      const pic = art({pref:q},n);
      return h('button',{class:'pf-tile', 'data-tone':tone(n), key:'d:' + n, 'aria-pressed':String(f.dish === n), on:{click:() => filter({dish:f.dish === n ? '' : n})}},
        f.dish === n ? icon('check') : '', pic, h('span',{},dishLabel(n)));
    }), more.map(n => h('a',{class:'pf-tile', 'data-tone':tone(n), key:'g:' + n, href:new URL('gourmet.html#d=' + encodeURIComponent(n),langRoot).href, 'aria-label':dishLabel(n) + ' · ' + t.pending + ' · ' + t.guide},
      art({pref:p},n),h('span',{},dishLabel(n)),h('small',{},t.pending)))));
    const title = f.dish ? t.fill('dishShops',{d:dishLabel(f.dish)}) : !here.length ? pick : t.fill('shopsOf',{p:prefLabel(p)});
    shops(box,v,title,'dish');
    if (f.dish) box.append(h('button',{class:'pf-wide', key:'all', on:{click:() => filter({dish:''})}},t.fill('allShops',{p:prefLabel(p)})));
  }
  function bySpot(box,v) {
    const f = v.filters;
    const spots = Object.entries(index.spots).filter(([,s]) => f.pref === everywhere || s.pref === f.pref);
    box.append(h('div',{class:'pf-rows'},
      choose(t.pref,'pref',prefOptions(prefLabel),f.pref,pref => filter({pref,spot:'',spot_id:''})),
      choose(t.spot,'spot',[['',t.all],...spots.map(([k,s]) => [k,spotLabel(k,s.name)])],f.spot_id || '',spot_id => filter({spot_id,spot:index.spots[spot_id]?.name || ''}))));
    const order = choose(t.order,'order',[['near',t.near],['name',t.byName]],f.order || 'near',value => filter({order:value}),'pf-pick');
    shops(box,v,order,'find',t.walkNote);
    if (f.spot_id) candidates(box,f.spot_id,index.spots[f.spot_id].pref,v);
  }
  function shops(box,v,title,style,note) {
    let rows = v.rows;
    if (v.filters.order === 'name') rows = [...rows].sort((a,b) => (a.name_kana || a.name).localeCompare(b.name_kana || b.name,'ja'));
    box.append(h('div',{class:'pf-bar'},typeof title === 'string' ? h(H(2),{},title) : title,tools(v)));
    if (note) box.append(h('p',{class:'pf-note'},note));
    if (panel) box.append(filters(v));
    messagesFor(box,v,true);
    const aside = ['far','limited','limitedToday','pickupToday','restToday'], g = groups(rows), main = g.filter(([k]) => !aside.includes(k));
    const sections = [];
    if (main.length) sections.push(['',v.filters.order === 'name' ? rows.filter(s => !s.far && !s.condition && !away(s)) : main.flatMap(([,list]) => list),'',true]);
    for (const [k,list] of g) if (aside.includes(k)) sections.push([t[k],list,k === 'far' ? t.farNote : '']);
    list(box,v,sections,style);
  }
  function ask(query) {
    const f = view().filters;
    if (!query) { if (f.query) stopAsking(); return; }
    if (!f.query) before = {...f};
    filter({query, pref:everywhere, dish:'', spot:'', spot_id:'', by:f.by});
  }
  function stopAsking() {
    const f = before || {pref:first()};
    before = null;
    filter({query:'', pref:f.pref, dish:f.dish || '', by:f.by});
    if (f.spot_id) filter({spot_id:f.spot_id, spot:f.spot});
  }
  function found(box,v) {
    shops(box,v,t.fill('found',{q:v.filters.query}),'find');
    box.append(h('button',{class:'pf-wide', key:'stop', on:{click:stopAsking}},t.stop));
    if (!v.rows.length && !v.loading) box.append(h('a',{class:'pf-text-button', key:'guide', href:new URL('gourmet.html',langRoot).href},t.guide));
  }

  function messagesFor(box,v,count) {
    const some = v.rows.length || v.also.length;
    const text = v.loading ? t.loading : v.error ? t.error : !some ? t.none : count ? t.shops(v.rows.length) : '';
    box.append(h('p',{class:'pf-status' + (!v.loading && !v.error && some ? ' pf-hide' : ''), role:'status'},text));
    if (v.partial) box.append(h('p',{class:'pf-note'},t.partial));
    if (v.error || v.fallback || v.partial) box.append(h('button',{class:'pf-wide', key:'retry', on:{click:() => session.retry()}},t.retry));
  }

  // ---- 地図に載っているだけの店(紹介とは別。初めは設定で切ってある) ----
  function candidates(box,sid,pref,v) {
    if (!settings.mapCandidates) return;
    if (!osm.has(sid)) {
      const inside = h('div',{});
      const details = h('details',{class:'pf-osm', on:{toggle:() => details.open && !details.dataset.done && fill()}},h('summary',{key:'osm'},t.osmTitle,icon('down')),inside);
      async function fill() {
        details.dataset.done = '1';
        inside.replaceChildren(h('p',{role:'status'},t.loading));
        try {
          const {loadSpot} = await import('./volume.mjs');
          const {rows, fallback} = await loadSpot(pref,sid,{base:new URL('data/food-nearby/',siteRoot)});
          // 紹介した店の名前は、読み終わった今の一覧で見る(読み込みの順番で重なりが出ないように)。
          const known = view().catalog.filter(s => s.spot_id === sid).map(s => fold(s.name));
          // 紹介した店と同じ名前は出さない(紹介のほうが確かなため)。
          const found = rows.filter(s => s.spot_id === sid && !known.some(n => fold(s.name).includes(n) || n.includes(fold(s.name))))
            .sort((a,b) => Number(a.chain === true) - Number(b.chain === true) || a.straight_m - b.straight_m);
          let n = 20;
          const draw = () => {
            inside.replaceChildren(h('p',{},t.osmNote),fallback ? h('p',{},t.copy) : '',
              h('ul',{},found.slice(0,n).map(s => h('li',{},h('a',{href:s.source[0],...outside,...original},s.name),h('span',{},t[s.kind] + ' · ' + t.fill('metres',{n:s.straight_m}))))),
              found.length > n ? h('button',{class:'pf-text-button', on:{click:() => { n += 20; draw(); }}},t.more) : '',
              found.length ? '' : h('p',{},t.noMapMatch), attribution());
          };
          draw();
        } catch {
          delete details.dataset.done;
          inside.replaceChildren(h('p',{role:'status'},t.osmStale),h('button',{class:'pf-text-button', on:{click:fill}},t.retry));
        }
      }
      osm.set(sid,details);
    }
    box.append(osm.get(sid));
  }
  const attribution = () => h('p',{class:'pf-credit'},h('a',{href:copyright,...outside},credit.split(' · ')[0]),' · ',h('a',{href:'https://opendatacommons.org/licenses/odbl/1-0/',...outside},'ODbL 1.0'));

  // ---- 店のくわしい画面 ----
  // 同じサイト名が並ばないよう、何の案内かで呼び分ける。
  function sourceName(s,i) {
    const name = u => u === s.url ? t.srcShop : s.days_source.includes(u) || /news|info|blog|topics|\.pdf|nenmatsu/i.test(u) ? t.srcNews : new URL(u).hostname;
    const label = name(s.source[i]), same = s.source.slice(0,i).filter(u => name(u) === label).length;
    return label + (same ? ' ' + (same + 1) : '');
  }
  function detail(box,v) {
    const today = jstDate(), off = closedOn(v.selected,today), inside = inHoliday(today), dated = v.selected.periods.filter(p => p.to >= today && (p.on !== 'weekday' || weekdayOn(today,p.not)));
    const s = v.selected, picked = !s.no_art && s.dish.find(d => picture(s.pref,d));
    box.append(h('div',{class:'pf-card pf-detail'},
      h('p',{class:'pf-site'},icon('gate'),prefLabel(s.pref) + '　' + spotLabel(s.spot_id,s.spot)),
      h(H(1),{class:'pf-name', 'data-title':'', tabindex:-1,...original},s.name), saveButton(s,v),
      h('p',{class:'pf-shop'},[t[s.use || s.kind],...s.dish.map(dishLabel)].join(' · ')),
      picked ? [art(s,picked,'pf-art-wide'),h('p',{class:'pf-credit'},t.pictures)] : '',
      way(s), s.far ? h('p',{class:'pf-note'},t.farNote + (ja || t.code === 'zh' ? '。' : '. ') + t.place) : '',
      s.condition ? h('p',{class:'pf-cond'},icon('people'),conditionText(s)) : '',
      introduction(s),
      words(s,'tip') ? h('div',{class:'pf-tip'},h('b',{},t.tip),h('p',original,words(s,'tip'))) : '',
      newYear(s),
      holdNotice(s,t.code),
      visitReview(s,t.code,v.offline,inside),
      h('dl',{},[...(off || inside ? [] : dated).map(p => [t.fill(p.on === 'weekday' ? 'weekdays' : 'everyday',{a:md(p.from),b:md(p.to)}),p.hours,1]),
        [dated.some(p => p.on === 'weekday' && p.from <= today) ? t.weekend : today <= holiday.until || dated.length ? t.usualHours : t.hours,off || inside || !s.hours ? '' : s.world?.[t.code]?.hours89 || s.hours,!s.world?.[t.code]?.hours89],[t.closed,words(s,'closed'),1],[t.price,s.price && s.price + '（' + date(s.checked) + '）',1],[t.since,s.since],
        ['',[...needs.filter(k => s[k])].map(k => t[k]).join(' · ')],[t.checked,date(s.checked) + (s.status === 'check' ? ' · ' + t.check : '')]]
        .filter(([,x]) => x).map(([k,x,jp]) => [h('dt',{},k || t.filter),h('dd',jp ? original : {},String(x))])),
      h('p',{class:'pf-notice'},t.change),
      s.url && !v.offline ? h('a',{class:'pf-cta', key:'official', href:s.url,...outside, on:{click:() => session.official()}},t.officialGo,icon('next')) : '',
      s.reserve_url && !v.offline ? h('a',{class:'pf-wide', href:s.reserve_url,...outside},t.booking) : '',
      s.lat != null ? h('button',{class:'pf-wide', key:'pin', on:{click:() => go('map',s.key)}},t.map) : '',
      h('p',{class:'pf-credit'},t.source + '：',s.source.map((u,i) => [i ? ' · ' : '', v.offline ? new URL(u).hostname : h('a',{href:u,...outside},sourceName(s,i))]))));
    if (mode === 'find' && ja) box.append(h('a',{class:'pf-wide', href:new URL('./#spot=' + encodeURIComponent(s.spot_id),siteRoot).href},t.spotPage));
  }

  // ---- 地図。位置を確かめた店だけ点にし、聖地は聖地として示す ----
  function map(box,v,viewport) {
    const pins = v.pins.filter(p => !v.selected || p.key === v.selected.key);
    const rows = v.selected ? [v.selected] : [...v.rows,...v.also];
    const sites = [...new Set(rows.map(s => s.spot_id))].filter(k => index.spots[k]).map(k => ({key:'',name:spotLabel(k),lat:index.spots[k].lat,lon:index.spots[k].lon}));
    box.append(h(H(1),{class:'pf-title', 'data-title':'', tabindex:-1},h('span',{},t.map)));
    if (!v.offline) {
      const canvas = h('div',{class:'pf-map','data-food-map':'', role:'region', 'aria-label':t.map});
      box.append(canvas);
      const token = drawn = {};
      loadLeaflet().then(L => {
        if (!alive || drawn !== token || !canvas.isConnected) return;
        const m = L.map(canvas,{scrollWheelZoom:false});
        L.tileLayer(tiles,{maxZoom:18, attribution:'&copy; <a href="' + copyright + '">OpenStreetMap</a> contributors'}).addTo(m);
        for (const s of sites) L.circleMarker([s.lat,s.lon],{radius:9,color:'#fff',weight:2,fillColor:'#62409C',fillOpacity:1}).bindTooltip(h('span',{},s.name)).addTo(m);
        const off = pins.length ? showPins(L,m,pins,key => go('detail',key)) : () => {};
        const all = [...pins,...sites].map(p => [p.lat,p.lon]);
        if (viewport) m.setView(viewport.center,viewport.zoom,{animate:false,reset:true});
        else if (all.length) m.fitBounds(all,{maxZoom:15,padding:[30,30],animate:false});
        if (all.length) activeMap = m;
        detach = () => { activeMap = null; off(); m.remove(); };
      }).catch(() => canvas.remove());
    }
    box.append(h('p',{class:'pf-note'},pins.length ? t.mapBoth : t.mapSpot,' · ',v.offline ? credit : h('a',{href:copyright,...outside},credit)));
    if (rows.some(s => s.lat == null)) box.append(h('p',{class:'pf-notice'},pins.length ? t.mapSome : t.mapNone));
    box.append(h('ul',{class:'pf-places'},rows.map(s => h('li',{},h('button',{key:'m:' + s.key, on:{click:() => go('detail',s.key)}},h('span',original,s.name),h('small',{},spotLabel(s.spot_id,s.spot)),icon('next')),
      s.lat != null ? v.offline ? h('small',{},s.lat + ', ' + s.lon) : h('a',{href:mapLink(s),...outside},t.map) : ''))));
  }

  function saved(box,v) {
    box.append(h(H(1),{class:'pf-title', 'data-title':'', tabindex:-1},h('span',{},t.saved)),v.offline || v.savedCopy ? h('p',{class:'pf-sub'},t.copy) : '',
      v.checking ? h('p',{class:'pf-status', role:'status'},t.loading) : '');
    if (!v.rows.length && !v.gone.length && !v.unsure.length && !v.checking) box.append(h('p',{class:'pf-status', role:'status'},t.none));
    list(box,v,[['',v.rows,'',true]],'find');
    // 外した店・確かめられない店は、名前と解除だけ。店の案内やリンクは出さない。
    for (const [rows,text] of [[v.gone,t.suspended],[v.unsure,t.unsure]]) for (const s of rows)
      box.append(h('div',{class:'pf-card pf-away'},h('p',{class:'pf-shop',...original},s.name),h('p',{class:'pf-note'},text),
        h('button',{class:'pf-wide', key:'drop:' + s.key, 'aria-label':t.remove + ' · ' + s.name, on:{click:() => session.toggle(s.key)}},t.remove)));
  }

  let day = jstDate();
  function render(v,viewport) {
    if (!alive) return;
    day = jstDate();
    if (!ready && !v.loading && v.catalog.length) {
      // 最初は昼。昼の店が無い聖地では、時間で絞らずに見せる。
      ready = true;
      if (v.catalog.some(s => s.time.includes('lunch'))) { session.filter({time:'lunch'}); return; }
    }
    const active = root.contains(document.activeElement) ? document.activeElement : null;
    const key = active?.dataset.key;
    pictured = false;
    const draft = root.querySelector('[name=query]')?.value;
    detach?.(); detach = null; drawn = null;
    const main = embedded ? h('section',{class:'pf-main','aria-label':t.nearby}) : h('main',{class:'pf-main'});
    if (embedded) {
      if (v.canBack) main.append(h('button',{class:'pf-text-button pf-backrow', key:'back', on:{click:back}},icon('back'),t.back));
    }
    if (v.storageError) main.append(h('p',{class:'pf-status', role:'status'},t.failed));
    if (v.offline) main.append(h('p',{class:'pf-status', role:'status'},t.offline));
    if (v.fallback) main.append(h('p',{class:'pf-status'},t.copy));
    if (v.cached === false || uncached) main.append(h('p',{class:'pf-status'},t.noCache));
    if (v.view === 'detail') detail(main,v);
    else if (v.view === 'map') map(main,v,viewport);
    else if (v.scope === 'saved') saved(main,v);
    else if (mode === 'near') near(main,v);
    else find(main,v);
    main.append(h('div',{class:'pf-end'}, v.view === 'detail' || v.view === 'map' ? '' : [h('p',{},t.pictures),h('p',{},t.change)], h('p',{},t.noAds)));
    const head = embedded ? '' : h('header',{class:'pf-head'},
      v.canBack ? h('button',{class:'pf-back', key:'back','aria-label':t.back, on:{click:back}},icon('back')) :
        h('a',{class:'pf-back', key:'back','aria-label':t.back, href:mode === 'near' ? new URL('food.html',langRoot).href : langRoot.href},icon('back')),
      h('a',{class:'pf-brand', href:langRoot.href, key:'home'},t.site),
      h('button',{class:'pf-saved', key:'saved','aria-label':t.saved, 'aria-pressed':String(v.scope === 'saved'), on:{click:() => v.scope !== 'saved' && go('saved')}},icon('mark'),h('span',{},t.savedShort)));
    root.classList.add('pf');
    root.classList.toggle('pf-embedded',embedded);
    root.replaceChildren(...[head,main].filter(Boolean));
    if (key) root.querySelector('[data-key="' + CSS.escape(key) + '"]')?.focus({preventScroll:true});
    // 打ちかけの検索は、保存などで描き直しても消さない。
    if (key === 'query' && draft != null) root.querySelector('[name=query]').value = draft;
    if (v.view === 'list' && v.scope === 'browse') saveList = {filters:v.filters, before};
    if (watching) { watching.disconnect(); const seen = (v.rows.length || v.also.length) && root.querySelector('[data-title]'); if (seen) watching.observe(seen); }
    onView(v);
  }

  function first() {
    return regions.names.includes(settings.firstPrefecture) ? settings.firstPrefecture : regions.names[0];
  }
  const mine = ['popstate',pop];
  const oldScroll = window.history.scrollRestoration;
  if (!embedded) window.history.scrollRestoration = 'manual';
  window.history.replaceState(stamp(0),'');
  window.addEventListener(...mine);
  const refresh = () => session.refresh();
  for (const e of ['online','offline','storage']) window.addEventListener(e,refresh);
  // 日本の0時をまたいだ時と、画面に戻った時に、日付が変わっていれば出し直す。
  const newDay = () => { if (alive && document.visibilityState !== 'hidden' && jstDate() !== day) refresh(); };
  const wakes = [[document,'visibilitychange'],[window,'pageshow'],[window,'focus']];
  for (const [on,e] of wakes) on.addEventListener(e,newDay);
  let midnight;
  const arm = () => { midnight = setTimeout(() => { newDay(); arm(); },86400000 - (Date.now() + 32400000) % 86400000 + 500); };
  arm();
  let loading;
  if (mode === 'near') {
    if (restore) ready = true;
    loading = session.listing({pref:index.spots[spot.id]?.pref || spot.pref, spot_id:spot.id, spot:spot.name, time:restore?.filters.time || ''});
  } else if (restore?.filters?.pref) {
    before = restore.before || null;
    loading = session.listing(restore.filters);
  } else {
    const from = dish && Object.keys(index.dishes).find(p => index.dishes[p].includes(dish));
    const pref = from || first();
    loading = session.listing({by:'dish', pref, dish:from ? dish : index.dishes[pref]?.[0] || ''});
  }
  if (restore) Promise.resolve(loading).then(() => { if (alive) { limit = restore.limit || PAGE; panel = !!restore.panel; render(view()); moveTo(restore.top || 0); } });

  return {
    depth:() => view().depth,
    // 読み直し・別ページから戻った時のための控え。一覧の条件と位置だけ。
    state() {
      const v = view(), list = positions.get(0);
      if (v.view !== 'list' || v.scope !== 'browse') return list && saveList ? {...saveList, top:list.top, limit:list.limit, panel:list.panel} : null;
      return {filters:v.filters, before, top:top(), limit, panel};
    },
    unmount() {
      alive = false;
      watching?.disconnect(); watching = null;
      session.close(); detach?.();
      if (!embedded) window.history.scrollRestoration = oldScroll;
      window.removeEventListener(...mine);
      for (const e of ['online','offline','storage']) window.removeEventListener(e,refresh);
      for (const [on,e] of wakes) on.removeEventListener(e,newDay);
      clearTimeout(midnight);
      root.replaceChildren();
    }
  };
}

// Shared facts are the shop-specific Japanese notes. Keep times and days in one source.
const reviewWords = {
  ja: ['ご来店前に','材料・アレルギー','予約','お子さま','服装','営業・設備','年末年始','記載のない条件は店に確認','店に確認','水曜定休','日曜・祝日休み', '火曜定休', '水・木曜定休', '水・日曜定休'],
  en: ['Before visiting · details in Japanese','Ingredients & allergies','Reservations','Children','Dress code','Hours & facilities','New Year','Ask the shop about unlisted conditions','Check with the shop','Closed Wednesdays','Closed Sundays and public holidays', 'Closed Tuesdays', 'Closed Wednesdays and Thursdays', 'Closed Wednesdays and Sundays'],
  zh: ['到店前須知（日文）','食材與過敏原','預約','兒童','服裝','營業與設施','年末年初','未列事項請向店家確認','請向店家確認','週三公休','週日及國定假日公休', '週二公休', '週三、四公休', '週三、日公休'],
  ko: ['방문 전 안내 (일본어)','재료 및 알레르기','예약','어린이','복장','영업 및 시설','연말연시','미기재 사항은 매장에 문의','매장에 문의','수요일 휴무','일요일·공휴일 휴무', '화요일 휴무', '수·목요일 휴무', '수·일요일 휴무'],
  fr: ['Avant la visite · détails en japonais','Ingrédients et allergies','Réservation','Enfants','Tenue','Horaires et services','Nouvel An','Pour les conditions non précisées, contactez le commerce','À confirmer auprès du commerce','Fermé le mercredi','Fermé le dimanche et les jours fériés', 'Fermé le mardi', 'Fermé le mercredi et le jeudi', 'Fermé le mercredi et le dimanche'],
  es: ['Antes de ir · detalles en japonés','Ingredientes y alergias','Reservas','Niños','Vestimenta','Horario y servicios','Año Nuevo','Consulta al local sobre las condiciones no indicadas','Consulta al local','Cierra los miércoles','Cierra domingos y festivos', 'Cierra los martes', 'Cierra miércoles y jueves', 'Cierra miércoles y domingos']
};
const visitCaution = {
  en:'For holiday hours, use the daily schedule above. Other visit details',
  zh:'年末年初營業時間請以上方每日公告為準。其他到店須知',
  ko:'연말연시 영업시간은 위의 날짜별 안내를 확인하세요. 기타 방문 안내',
  fr:'Pour les fêtes, consultez les horaires par jour ci-dessus. Autres informations',
  es:'En estas fiestas, consulte los horarios por día de arriba. Otros detalles'
};
function visitReview(s, code, offline, inside) {
  if (!s.review) return '';
  const words = reviewWords[code] || reviewWords.ja;
  const {facts,refs} = s.review;
  const keys = ['food','booking','kids','dress','visit','dates'];
  const box = h('details',{class:'pf-tip','data-review':''});
  const summary = h('summary', {style:'padding-block:12px;cursor:pointer'},words[0]);
  box.append(summary);
  const weekday = {'水曜':9,'日曜・祝日':10,'火曜':11,'水・木':12,'水・日':13}[s.closed];
  if (weekday) box.append(h('p',{},words[weekday]));
  box.append(h('p',{},words[Object.keys(facts).length && !s.review.ask ? 7 : 8]));
  box.addEventListener('toggle', () => {
    if (!box.open || box.querySelector('dl')) return;
    const local = inside && s.world?.[code];
    if (local) {
      for (const field of ['note','description']) {
        const prefix = field === 'note' ? local.holidayNote : local.holidayDescription;
        if (prefix == null) continue;
        box.append(h('p',{},h('strong',{},visitCaution[code])),
          h('p',{class:'pf-visit-extra'},local[field].slice(prefix.length).trim()));
      }
    }
    // Regular times are shown separately, never in the holiday schedule.
    const hours = s.world?.[code]?.hours89;
    if (hours && (!s.hours || (s.review.ask && !s.world[code].holidayNote)))
      box.append(h('p',{}, s.hours ? screenWords(code).usualHours + ' ' : '', hours));
    box.append(h('dl',{},keys.filter(k => facts[k]).map(k => [
      h('dt',{},words[keys.indexOf(k)+1]),h('dd',{lang:'ja'},facts[k])
    ])));
    if (!offline) box.append(h('p',{class:'pf-credit'}, refs.map((u,i) =>
      [i ? ' · ' : '', h('a',{href:u,...outside,style:'overflow-wrap:anywhere'},new URL(u).hostname + ' ('+(i+1)+')')])));
  });
  return box;
}
function holdNotice(s,code) {
  if (!s.review?.ask) return '';
  return h('p',{class:'pf-notice'},({
    ja:'営業時間・休業日・予約条件の未確定部分は店に確認',
    en:'Confirm uncertain hours, closures and booking conditions with the shop.',
    zh:'營業時間、公休日及預約條件如有疑問，請向店家確認。',
    ko:'영업시간, 휴무일 및 예약 조건은 매장에 확인하세요.',
    fr:'Confirmez les horaires, fermetures et réservations auprès du commerce.',
    es:'Confirma horarios, cierres y condiciones de reserva con el local.'
  })[code]);
}
