import {catalog, everywhere, fold, search, webLink} from './catalog.mjs';
import {savedCatalog, savedShops} from './storage.mjs';

const events = {detail:'food_shop_open', map:'food_shop_map', official:'food_shop_official'};

// Pure data for either design. Rows, text, coordinates and IDs never go to analytics.
export function createSession({regions, dishes = new Map(), storage, online = () => navigator.onLine,
  track = name => globalThis.track?.(name), change = () => {}, emptyMap = false, also = () => [],
  verify = false}) { // verify=true なら、保存した店を今の店データと照らしてから見せる
  const saved = savedShops(storage);
  let favorites = [], storageError = false;
  // 公式リンクが変わると鍵も変わるので、同じ店かどうかは県・聖地・店名で見る。
  const same = s => JSON.stringify([s.pref,s.spot_id || s.spot,s.id || fold(s.name)]);
  const fresh = new Map(); // 県 → 今の版の店
  function renew() {
    if (!verify) return;
    let changed = false;
    const next = favorites.map(f => {
      const now = fresh.get(f.pref)?.get(same(f));
      if (!now) return f;
      const {search:_, ...row} = now;
      if (JSON.stringify(row) === JSON.stringify(f)) return f;
      changed = true;
      return row;
    });
    if (!changed) return;
    favorites = next;
    try { saved.replace(next); } catch { /* 書けなくても、見せるのは今の店。 */ }
  }
  function learn(rows) {
    if (!verify) return;
    const byPref = new Map();
    for (const s of rows) byPref.set(s.pref,(byPref.get(s.pref) || new Map()).set(same(s),s));
    for (const [p,list] of byPref) fresh.set(p,list);
    renew();
  }
  const savedRows = () => verify ? favorites.map(f => fresh.get(f.pref)?.get(same(f))).filter(Boolean) : savedCatalog(favorites,dishes);
  const checkedPref = p => fresh.has(p) || !regions.names.includes(p);
  // 今の版に無い店(掲載を休んでいる)と、今の版を読めず確かめられない店。どちらも店の案内は出さない。
  const lost = known => verify ? favorites.filter(f => checkedPref(f.pref) === known && !fresh.get(f.pref)?.has(same(f))).map(({key,name}) => ({key,name})) : [];
  let checking = 0, savedCopy = false;
  async function checkSaved() {
    if (!verify) return;
    const prefs = [...new Set(favorites.map(f => f.pref))].filter(p => !checkedPref(p));
    if (!prefs.length) return;
    checking++;
    emit();
    await Promise.allSettled(prefs.map(async p => {
      const got = await regions.load(p);
      savedCopy ||= got.fallback;
      learn(catalog(got.rows,p,dishes));
    }));
    checking--;
    if (state.scope === 'saved' && state.view === 'list') state.rows = savedRows();
    emit();
  }
  function refresh() {
    try { favorites = saved.read(); storageError = false; }
    catch { storageError = true; }
    renew();
  }
  refresh();
  let generation = 0;
  const start = () => ({view:'list', scope:'browse', filters:{}, rows:[], selected:null,
    loading:false, error:false, fallback:false, cached:null});
  let state = start();
  const history = [];
  const forward = [];
  const emit = () => change(snapshot());
  function snapshot() {
    const rows = search(state.rows, state.filters);
    // 画面が別の見出しで足して見せる店。一覧に見えている店(rows と also)だけを開ける。
    const extra = also(state.rows, state.filters).filter(s => !rows.includes(s));
    const inSaved = state.scope === 'saved';
    return {...state, rows, also:extra, gone:inSaved ? lost(true) : [], unsure:inSaved && !checking ? lost(false) : [],
      checking:inSaved && checking > 0, savedCopy, catalog:state.rows, saved:new Set(favorites.map(s => s.key)), storageError,
      offline:!online(), canBack:history.length > 0, depth:history.length,
      pins:[...rows,...extra].filter(s => s.lat != null).map(({key,name,lat,lon}) => ({key,name,lat,lon}))};
  }
  function event(type) {
    if (online()) try { track(events[type]); } catch { /* Analytics is optional. */ }
  }
  function push(next) {
    forward.length = 0;
    history.push(state);
    state = {...state, ...next};
    emit();
  }
  function back() {
    if (!history.length) return false;
    generation++;
    forward.push(state);
    state = history.pop();
    if (state.scope === 'saved' && state.view === 'list') state.rows = savedRows();
    emit();
    return true;
  }
  async function select(pref, filters = {}) {
    const request = ++generation;
    state = {...start(), filters:{...filters, pref}, loading:true};
    emit();
    try {
      const result = await regions.load(pref);
      if (request !== generation) return;
      const rows = pref === everywhere ? savedCatalog(result.rows, dishes) : catalog(result.rows, pref, dishes);
      learn(rows);
      state = {...state, rows, loading:false,
        fallback:result.fallback, cached:result.cached, coverage:result.coverage, partial:result.partial};
    } catch {
      if (request !== generation) return;
      state = {...state, error:true, loading:false};
    }
    emit();
  }
  function listing(filters = {}) {
    generation++;
    history.length = forward.length = 0;
    if (filters.pref) return select(filters.pref, filters);
    if (filters.dish) {
      const prefs = regions.names.filter(p => dishes.get(filters.dish)?.prefs.has(p));
      if (prefs.length === 1) return select(prefs[0], filters);
    }
    state = {...start(), filters};
    emit();
  }
  function open(view, key) {
    if (state.loading || !['map','detail','saved'].includes(view)) return false;
    if (view === 'saved') {
      if (state.scope === 'saved') return false;
      refresh();
      push({...start(), scope:'saved', rows:savedRows()});
      checkSaved();
      return true;
    }
    const now = snapshot(), rows = [...now.rows,...now.also], {pins} = now;
    const selected = key ? rows.find(s => s.key === key) : null;
    if (key && !selected || view === 'detail' && !selected ||
        view === 'map' && (!pins.length && !(emptyMap && rows.length) || key && selected.lat == null)) return false;
    if (state.view === view && state.selected === selected) return false;
    // Going back to the map/detail that launched us must not inflate the stack or GA counts.
    const last = history.at(-1);
    if (last?.view === view && last.selected === selected) return back();
    push({view,selected});
    event(view);
    return true;
  }
  return {
    snapshot, listing, open, back,
    forward() {
      if (!forward.length) return false;
      generation++;
      history.push(state);
      state = forward.pop();
      emit();
      return true;
    },
    refresh() {
      refresh();
      if (state.scope === 'saved' && state.view === 'list') { state.rows = savedRows(); if (online()) checkSaved(); }
      emit();
    },
    close() { generation++; history.length = forward.length = 0; },
    filter(patch) {
      if (state.view !== 'list') return;
      forward.length = 0;
      const filters = {...state.filters, ...patch};
      if (state.scope !== 'saved' && filters.pref !== state.filters.pref) {
        delete filters.spot_id;
        delete filters.spot;
        if (filters.pref) return select(filters.pref, filters);
    if (filters.dish) {
      const prefs = regions.names.filter(p => dishes.get(filters.dish)?.prefs.has(p));
      if (prefs.length === 1) return select(prefs[0], filters);
    }
        generation++;
        state = {...start(), filters};
      } else state = {...state, filters};
      emit();
    },
    retry() { return select(state.filters.pref, state.filters); },
    // 一覧のしおりからは店の鍵を渡す。
    toggle(key) {
      const shop = key ? state.rows.find(s => s.key === key) || favorites.find(s => s.key === key) : state.view === 'detail' ? state.selected : null;
      if (!shop) return;
      try { favorites = saved.toggle(shop); storageError = false; }
      catch { storageError = true; }
      if (state.scope === 'saved' && state.view === 'list') state.rows = savedRows();
      emit();
    },
    official() {
      if (state.view !== 'detail' || !online()) return null;
      const url = webLink(state.selected.url);
      if (url) event('official');
      return url;
    }
  };
}
