// 聖地のページの中に「近くで食べる」を出す入口。店の無い聖地では何も出さず、画面の部品も読まない。
import edition from './edition.mjs';
import settings from './settings.mjs';

const siteRoot = new URL('../../../',import.meta.url);
let pending;
// 圏外では前に読んだ控えを使う(店の県ファイルと同じ入れ物)。
export function shopIndex() {
  pending ||= (async () => {
    const url = new URL('data/food-shops/index.json',siteRoot).href;
    // head の先読み(preload)を使えるよう、条件を付けずにすぐ取りに行く。
    const request = fetch(url);
    request.catch(() => {});
    const opening = (async () => caches.open('pilgrimage-food-v1'))().catch(() => undefined); // 無ければ控えなしで動く
    const parse = async r => {
      if (!r?.ok) throw new Error('index');
      const data = await r.json();
      // この画面より古い版の一覧には、外した店が残っていることがある。
      if (!(data.edition >= edition)) throw Object.assign(new Error('index'),{stale:true});
      if (!data.spots || !data.prefs || !data.dishes || !data.art) throw new Error('index');
      return data;
    };
    try {
      let response = await request, copy = response.clone(), data;
      try { data = await parse(response); }
      catch (error) {
        if (!error.stale) throw error;
        response = await fetch(url,{cache:'no-store'}); copy = response.clone();
        data = await parse(response);
      }
      opening.then(cache => cache?.put(url,copy)).catch(() => {}); // 控えは後から。表示を待たせない
      return data;
    } catch (error) {
      const cache = await opening;
      if (!cache) throw error;
      return parse(await cache.match(url));
    }
  })().catch(error => { pending = null; throw error; });
  return pending;
}

function style() {
  if (document.querySelector('link[data-pf]')) return;
  const css = document.createElement('link');
  css.rel = 'stylesheet'; css.dataset.pf = '';
  css.href = new URL('assets/css/psj-food.css',siteRoot).href;
  return new Promise(done => { css.onload = css.onerror = done; document.head.append(css); });
}
let current = null, turn = 0;
export function leaveNear() {
  turn++;
  const depth = current?.depth() || 0;
  current?.unmount();
  current = null;
  return depth;
}
// spot は {id,name,pref}。file(県の店のファイル名)を渡すと、一覧(index)を待たずに画面の部品と店を同時に取りに行く。
export async function mountNear(root, {spot, file, scroller = null, language, placed = null}) {
  leaveNear();
  const mine = turn;
  const parts = () => Promise.all([import('./screen.mjs'), style()]);
  let early, ready;
  if (file) {
    const url = new URL('data/food-shops/' + file,siteRoot).href;
    early = {url, response:fetch(url)};
    early.response.catch(() => {});
    ready = parts();
    ready.catch(() => {});
  }
  const index = await shopIndex();
  const id = spot.id;
  const known = index.spots[id];
  if (!known && !(settings.mapCandidates && spot.id) || mine !== turn) return false;
  const [{mountScreen}] = await (ready || parts());
  // 先に取り始めた店のファイルは1回だけ使い、読み直しの時は普通に取り直す。
  const fetcher = (url,options) => {
    const first = early?.url === url && early.response;
    early = null;
    return first || fetch(url,options);
  };
  await placed;
  if (typeof root === 'function') root = root();
  if (mine !== turn || !root?.isConnected) return false;
  root.classList.remove('pf-static');
  root.hidden = false;
  current = mountScreen(root,{mode:'near', spot:{id, name:known?.name || spot.name, pref:known?.pref || spot.pref}, index, siteRoot, settings, fetcher, language, scroller, embedded:true});
  return true;
}
