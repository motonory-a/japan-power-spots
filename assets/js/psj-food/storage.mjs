import { catalog, everywhere, normalize } from './catalog.mjs';

export const savedKey = 'psj.food.saved.v1';
export function savedShops(storage) {
  function read() {
    const entries = JSON.parse(storage.getItem(savedKey) ?? '[]');
    if (!Array.isArray(entries)) throw new Error('Unreadable saved shops');
    const items = entries.map(entry => normalize(entry, entry?.pref));
    if (items.some(item => !item)) throw new Error('Unreadable saved shop');
    return items;
  }
  const write = rows => rows.length ? storage.setItem(savedKey, JSON.stringify(rows)) : storage.removeItem(savedKey);
  return {
    read,
    replace(rows) { write([...new Map(rows.map(r => [r.key, normalize(r, r.pref)])).values()]); },
    toggle(shop) {
      const rows = read();
      const found = rows.some(r => r.key === shop.key);
      const next = found ? rows.filter(r => r.key !== shop.key) : [...rows, normalize(shop, shop.pref)];
      write(next);
      return next;
    }
  };
}

// The manifest is build-time data, never a path composed from user input.
// One selected prefecture per request. No background country-wide download.
export function prefectures(files, {
  base = import.meta.url, fetcher = globalThis.fetch, online = () => navigator.onLine,
  getCache = () => caches.open('pilgrimage-food-v1'), timeout = 8000,
  readResponse = response => response.json(), decode = data => data, version = '',
  showFirst = false // true なら控えの書き込みを待たずに返す(失敗した時は onUncached で知らせる)
  , onUncached = () => {}
} = {}) {
  const urls = new Map(Object.entries(files).map(([pref, path]) => {
    const url = new URL(path, base);
    if (url.origin !== new URL(base).origin || !/^https?:$/.test(url.protocol) ||
        url.username || url.password || url.search || url.hash) throw new Error('Invalid prefecture URL');
    // 版は URL に付ける。版が違えば控えも(sw.js の分も)別物になり、古い中身を読まない。
    if (version) url.search = '?r=' + encodeURIComponent(version);
    return [pref, url.href];
  }));
  const pending = new Map();
  async function read(pref, url) {
    let cache;
    const opening = (async () => getCache())().catch(() => undefined); // Online-only mode.
    if (!showFirst) cache = await opening;
    async function parse(response) {
      if (!response?.ok || response.redirected) throw new Error('Bad response');
      const decoded = decode(await readResponse(response), pref);
      const coverage = decoded?.coverage instanceof Map ? decoded.coverage : null;
      const rows = coverage ? decoded.rows : decoded;
      // A disconnected service worker can return the home page in place of JSON.
      if (!Array.isArray(rows) || rows.some(row => !normalize(row, pref))) {
        throw new Error('Invalid shop or prefecture');
      }
      return {rows,coverage};
    }
    // 途中の置き場から古い版が返った時は、もう1回だけ取り直す。
    for (let turn = 0, again = true; again && turn < 2 && online(); turn++) {
      again = false;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeout);
      try {
        const response = await fetcher(url, {signal:controller.signal, credentials:'omit', cache:'no-store'});
        const copy = (cache || showFirst) && response.clone();
        const parsed = await parse(response);
        if (showFirst) {
          opening.then(c => c ? c.put(url,copy) : onUncached()).catch(onUncached);
          return {...parsed, fallback:false, cached:true};
        }
        let cached = false;
        if (cache) {
          try { await cache.put(url, copy); cached = true; } catch { /* Quota full. */ }
        }
        return { ...parsed, fallback:false, cached };
      } catch (error) { again = error?.stale === true; /* Fall through to the last validated copy. */ }
      finally { clearTimeout(timer); }
    }
    cache ||= await opening;
    if (cache) {
      try { return {...await parse(await cache.match(url)), fallback:true, cached:true}; }
      catch { /* No usable local data. */ }
    }
    throw new Error('Shop data unavailable');
  }
  return {
    names:[...urls.keys()],
    load(pref) {
      if (!urls.has(pref)) return Promise.reject(new Error('Unknown prefecture'));
      if (!pending.has(pref)) {
        pending.set(pref, read(pref, urls.get(pref)).finally(() => pending.delete(pref)));
      }
      return pending.get(pref);
    }
  };
}

// 質の層。県ごとのファイルは今までどおり1つずつ、全国を選んだ時だけ残りも読む。
// ファイルの中に書いてある版が一覧(index)より古い物・版の無い物は、控えでも通信でも使わない。
function stale() { return Object.assign(new Error('Old shop edition'),{stale:true}); }
export function shopRegions(index, options = {}) {
  const decode = data => {
    if (!Number.isInteger(data?.edition) || data.edition < index.edition || !Array.isArray(data.shops)) throw stale();
    return data.shops;
  };
  const inner = prefectures(Object.fromEntries(Object.entries(index.prefs).map(([p,v]) => [p,v.file])), {...options, decode});
  return {
    names:inner.names,
    async load(pref) {
      if (pref !== everywhere) return inner.load(pref);
      const all = await Promise.allSettled(inner.names.map(inner.load));
      const got = all.filter(r => r.status === 'fulfilled').map(r => r.value);
      if (!got.length) throw new Error('Shop data unavailable');
      return {rows:got.flatMap(r => r.rows), coverage:null, partial:got.length < all.length,
        fallback:got.some(r => r.fallback), cached:got.every(r => r.cached)};
    }
  };
}

export function savedCatalog(rows, dishes) {
  return [...new Set(rows.map(r => r.pref))].flatMap(pref =>
    catalog(rows.filter(r => r.pref === pref), pref, dishes));
}
