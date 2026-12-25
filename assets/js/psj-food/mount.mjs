// Optional semantic controls for integration tests and either future layout.
// No page, stylesheet, tracking script, or production entry point is installed here.
import {dishIndex, fold, prefectureNames, kinds, times, needs} from './catalog.mjs';
import {messages} from './labels.mjs';
import {credit, copyright, mapLink} from './map.mjs';
import {createSession} from './session.mjs';

function element(tag, text) {
  const node = document.createElement(tag);
  // Skip analytics.js text heuristics (e.g. "Saved places" counts as a saved shrine).
  // These controls use the explicit session events instead.
  if (tag === 'button' || tag === 'a') node.dataset.track = 'none';
  if (text != null) node.textContent = text;
  return node;
}
function button(text, action) {
  const node = element('button', text);
  node.type = 'button';
  node.addEventListener('click', action);
  return node;
}
function anchor(text, href) {
  const node = element('a', text);
  node.href = href;
  node.target = '_blank';
  node.rel = 'noopener noreferrer';
  node.referrerPolicy = 'no-referrer';
  return node;
}

export function mountFood(root, {
  regions, initial = {}, language = document.documentElement.dataset.glang || document.documentElement.lang,
  gourmet = window.GOURMET, translated = window.GOURMET_T, history = false,
  drawMap, track, storage, online
}) {
  const t = messages(language);
  const prefLabel = p => language.startsWith('ja') || !prefectureNames[p] ? p : prefectureNames[p] + ' · ' + p;
  const dishes = dishIndex(gourmet, translated);
  const dishLabel = name => {
    if (language.startsWith('ja')) return name;
    return translated?.[name]?.[0] || [...(dishes.get(name)?.names || [])][1] || name;
  };
  try { storage ??= window.localStorage; } catch { /* Session reports blocked storage. */ }
  const session = createSession({regions, dishes, storage, track, online, change:render});
  const sessionId = Math.random().toString(36).slice(2);
  const positions = new Map();
  let limit = 30, detach, pending = false;

  // Only depth + opaque instance token go into history. Never put searches in URLs.
  function route(depth) {
    return {...window.history.state, food:{id:sessionId, depth}};
  }
  function pop(e) {
    pending = false;
    const stamp = e.state?.food;
    if (stamp?.id !== sessionId) return;
    const depth = session.snapshot().depth;
    for (let i = depth; i > stamp.depth; i--) if (!session.back()) break;
    for (let i = depth; i < stamp.depth; i++) if (!session.forward()) break;
    restore(stamp.depth);
  }
  function restore(depth) {
    const pos = positions.get(depth);
    if (!pos) return;
    limit = pos.limit;
    render(session.snapshot());
    window.scrollTo(0, pos.top);
    root.querySelectorAll('button')[pos.button]?.focus({preventScroll:true});
  }
  function remember(depth) {
    positions.set(depth, {top:window.scrollY, limit,
      button:[...root.querySelectorAll('button')].indexOf(document.activeElement)});
  }
  function go(view, key) {
    if (pending) return;
    const depth = session.snapshot().depth;
    remember(depth);
    if (!session.open(view,key)) return;
    const next = session.snapshot().depth;
    if (next < depth) {
      if (history) { pending = true; window.history.back(); }
      restore(next);
      return;
    }
    if (history) window.history.pushState(route(next), '');
    root.querySelector('h2')?.focus();
  }
  function back() {
    if (pending) return;
    const depth = session.snapshot().depth;
    remember(depth);
    if (history && window.history.state?.food?.id === sessionId) {
      pending = true;
      window.history.back();
    } else if (session.back()) restore(depth-1);
  }

  function controls(view, box) {
    const f = view.filters;
    function update(patch) {
      limit = 30;
      session.filter({query:query.value, ...patch});
    }
    function select(key, options, apply = value => update({[key]:value})) {
      const label = element('label', t[key]);
      const node = element('select');
      node.name = key;
      node.add(new Option(t.all,''));
      for (const [value,text] of options) node.add(new Option(text,value));
      node.value = f[key] || '';
      node.onchange = () => apply(node.value);
      label.append(node);
      box.append(label);
    }
    const query = element('input');
    query.name = 'query';
    query.type = 'search';
    query.maxLength = 120;
    query.value = f.query || '';
    query.setAttribute('aria-label', t.search);
    query.placeholder = t.search;
    // Submit explicitly to avoid replacing the active IME input on every keystroke.
    const form = element('form');
    form.onsubmit = e => { e.preventDefault(); update({query:query.value}); };
    const submit = element('button', t.search);
    form.append(query, submit);
    box.append(form);
    if (view.scope === 'browse') {
      const names = regions.names.filter(p => !f.dish || !dishes.has(f.dish) ||
        dishes.get(f.dish).prefs.has(p) || p === f.pref);
      select('pref',names.map(p => [p,prefLabel(p)]));
      // Offer local dish matches before downloading any shop files.
      if (!f.pref && f.query && !f.dish) {
        const term = fold(f.query);
        for (const [name,entry] of dishes) {
          if (!term || ![...entry.names].some(n => fold(n).includes(term))) continue;
          for (const pref of names) if (entry.prefs.has(pref)) {
            box.append(button(dishLabel(name) + ' · ' + prefLabel(pref),
              () => update({pref, dish:name, query:''})));
          }
        }
      }
      const spots = view.coverage || new Map(view.catalog.map(s => [s.spot_id || s.spot, s.spot]));
      if (f.pref && spots.size) {
        select('spot', spots, value => {
          const spot = spots.get(value);
          update({spot, spot_id:spot && value !== spot ? value : ''});
        });
        box.querySelector('[name=spot]').value = f.spot_id || f.spot || '';
      }
    }
    const options = new Set(view.catalog.flatMap(s => s.dish));
    if (view.scope === 'browse') {
      for (const [name,entry] of dishes) {
        if (f.pref ? entry.prefs.has(f.pref) : regions.names.some(p => entry.prefs.has(p))) options.add(name);
      }
    }
    if (f.dish) options.add(f.dish);
    select('dish', [...options].map(d => [d,dishLabel(d)]), dish => {
      const matches = regions.names.filter(p => dishes.get(dish)?.prefs.has(p));
      if (!f.pref && view.scope === 'browse' && matches.length === 1) update({dish,pref:matches[0]});
      else update({dish});
    });
    for (const [key,values] of [['kind',kinds],['time',times]]) select(key,values.map(v => [v,t[v]]));
    const walkOptions = [5,10,15].map(n => [n,String(n)]);
    select('walk',walkOptions,value => update({minutes:value ? Number(value) : null}));
    box.querySelector('[name=walk]').value = f.minutes || '';
    for (const flag of needs) {
      const label = element('label');
      const check = element('input');
      check.name = flag;
      check.type = 'checkbox';
      check.checked = f.flags?.includes(flag) || false;
      check.onchange = () => update({flags:needs.filter(n => box.querySelector('[name='+n+']').checked)});
      label.append(check,t[flag]);
      box.append(label);
    }
  }

  function details(box, view) {
    const s = view.selected;
    box.append(element('p',s.spot + ' · ' + t[s.kind]), element('p',s.dish.map(dishLabel).join(' / ')));
    for (const value of [s.cuisine, s.why, s.tip]) if (value) box.append(element('p',value));
    for (const [key,value] of [['straight',s.straight_m],['walk',s.walk_min],['hours',s.hours],['closed',s.closed],
      ['price',s.price],[s.osm ? 'mapDate' : 'checked',s.checked || t.unknown]]) {
      if (value !== null && value !== '') box.append(element('p',t[key] + ' · ' + value));
    }
    const features = [...s.time, ...needs.filter(k => s[k])];
    if (features.length) box.append(element('p',features.map(k => t[k]).join(' · ')));
    if (s.status === 'check') box.append(element('strong',t.check));
    box.append(button(view.saved.has(s.key) ? t.remove : t.save, () => session.toggle()));
    if (s.lat == null) box.append(element('span',t.noPin));
    else box.append(button(t.map, () => go('map',s.key)));
    if (s.url && !view.offline) box.append(button(t.official, () => {
      const url = session.official();
      if (url) window.open(url,'_blank','noopener,noreferrer');
    }));
    if (!view.offline) for (const [i,url] of s.source.entries()) {
      box.append(anchor(t.source + ' ' + (i+1),url));
    }
  }

  function results(box, view) {
    const {rows,filters} = view;
    if (view.scope === 'browse' && !view.loading) box.append(button(t.saved, () => go('saved')));
    controls(view,box);
    const status = element('p');
    status.setAttribute('role','status');
    const outside = view.coverage && (filters.spot_id ? !view.coverage.has(filters.spot_id) :
      filters.spot && ![...view.coverage.values()].includes(filters.spot));
    const empty = outside ? t.outside : view.coverage ? t.noMapMatch : t.none;
    status.textContent = view.loading ? t.loading : view.error ? t.error :
      view.scope === 'browse' && !filters.pref ? t.select : rows.length ? String(rows.length) : empty;
    box.append(status);
    if (view.error || view.fallback) box.append(button(t.retry, () => session.retry()));
    if (view.pins.length) box.append(button(t.map, () => go('map')));
    let previous;
    for (const s of rows.slice(0,limit)) {
      if (previous !== s.chain) {
        box.append(element('h3',s.chain === null ? t.other : s.chain ? t.rest : t.local));
        previous = s.chain;
      }
      const item = element('article');
      item.append(button(s.name, () => go('detail',s.key)), element('p',s.spot + ' · ' + t[s.kind]));
      if (s.straight_m != null) item.append(element('p',t.straight + ' · ' + s.straight_m));
      if (s.cuisine) item.append(element('p',s.cuisine));
      if (s.walk_min != null) item.append(element('span',t.walk + ' · ' + s.walk_min));
      if (s.time.length) item.append(element('p',s.time.map(k => t[k]).join(' · ')));
      if (s.dish.length) item.append(element('p',s.dish.map(dishLabel).join(' / ')));
      if (s.why) item.append(element('p',s.why));
      item.append(element('p',(s.osm ? t.mapDate : t.checked) + ' · ' + (s.checked || t.unknown) +
        (s.status === 'check' ? ' · ' + t.check : '')));
      box.append(item);
    }
    if (rows.length > limit) box.append(button(t.more, () => { limit += 30; render(view); }));
  }

  function render(view) {
    const draft = root.querySelector('[name=query]');
    const focus = root.contains(document.activeElement) && document.activeElement.name;
    detach?.();
    detach = null;
    const box = element('section');
    const heading = element('h2',view.view === 'detail' ? view.selected.name : view.view === 'map' ?
      t.map : view.scope === 'saved' ? t.saved : initial.spot || initial.spot_id ? t.nearby : t.title);
    heading.tabIndex = -1;
    box.append(heading);
    if (view.canBack) box.append(button(t.back,back));
    if (view.storageError) box.append(element('p',t.failed));
    if (view.offline) box.append(element('p',t.offline));
    if (view.fallback || view.scope === 'saved') box.append(element('p',t.copy));
    if (view.cached === false) box.append(element('p',t.noCache));
    const hasOsm = view.selected ? view.selected.osm : view.coverage || view.rows.some(s => s.osm);
    if (hasOsm || view.view === 'map') {
      box.append(view.offline ? element('span',credit) : anchor(credit,copyright));
      if (!view.offline) box.append(' · ',anchor('ODbL 1.0','https://opendatacommons.org/licenses/odbl/1-0/'));
      if (hasOsm) box.append(element('p',t.mapCheck));
    }
    if (view.view === 'detail') details(box,view);
    else if (view.view === 'list') results(box,view);
    root.replaceChildren(box);
    if (view.view === 'map') {
      const pins = view.pins.filter(p => !view.selected || p.key === view.selected.key);
      if (!view.offline && drawMap) {
        const canvas = element('div');
        canvas.dataset.foodMap = '';
        box.append(canvas);
        try { detach = drawMap(canvas,pins,key => go('detail',key)); }
        catch { canvas.remove(); } // Text links remain usable if Leaflet is unavailable.
      }
      for (const pin of pins) {
        const line = element('p');
        line.append(button(pin.name, () => go('detail',pin.key)));
        line.append(view.offline ? ' ' + pin.lat + ', ' + pin.lon : anchor(t.map,mapLink(pin)));
        box.append(line);
      }
    }
    if (focus === 'query' && draft && box.querySelector('[name=query]')) {
      box.querySelector('[name=query]').value = draft.value;
    }
    if (focus) box.querySelector('[name=' + focus + ']')?.focus({preventScroll:true});
  }

  const scrollMode = window.history.scrollRestoration;
  if (history) {
    window.history.scrollRestoration = 'manual';
    window.history.replaceState(route(0),'');
    window.addEventListener('popstate',pop);
  }
  const refresh = () => session.refresh();
  window.addEventListener('online',refresh);
  window.addEventListener('offline',refresh);
  window.addEventListener('storage',refresh);
  session.listing(initial);
  return () => {
    session.close();
    if (history) window.history.scrollRestoration = scrollMode;
    detach?.();
    window.removeEventListener('online',refresh);
    window.removeEventListener('offline',refresh);
    window.removeEventListener('storage',refresh);
    window.removeEventListener('popstate',pop);
    root.replaceChildren();
  };
}
