// 聖地のページの中に「近くで食べる」を出す入口。店の無い聖地では何も出さず、画面の部品も読まない。
import settings from './settings.mjs';

const siteRoot = new URL('../../../',import.meta.url);
let pending;
// 圏外では前に読んだ控えを使う(店の県ファイルと同じ入れ物)。
export function shopIndex() {
  pending ||= (async () => {
    const url = new URL('data/food-shops/index.json',siteRoot).href;
    let cache;
    try { cache = await caches.open('pilgrimage-food-v1'); } catch { /* 控えなしで動く。 */ }
    const parse = async r => {
      if (!r?.ok) throw new Error('index');
      const data = await r.json();
      if (!data.spots || !data.prefs || !data.dishes || !data.art) throw new Error('index');
      return data;
    };
    try {
      const response = await fetch(url,{credentials:'omit',cache:'no-cache'});
      const copy = response.clone();
      const data = await parse(response);
      try { await cache?.put(url,copy); } catch { /* 容量不足。 */ }
      return data;
    } catch (error) {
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
function script(path) {
  return new Promise((done,fail) => {
    const s = document.createElement('script');
    s.src = new URL(path,siteRoot).href; s.onload = done; s.onerror = fail;
    document.head.append(s);
  });
}

let current = null, turn = 0;
export function leaveNear() {
  turn++;
  const depth = current?.depth() || 0;
  current?.unmount();
  current = null;
  return depth;
}
// spot は {id,name,pref} か、英語版の {q(Wikidata)}。
export async function mountNear(root, {spot, scroller = null, language}) {
  leaveNear();
  const mine = turn;
  const index = await shopIndex();
  const id = spot.id || Object.keys(index.spots).find(k => spot.q && index.spots[k].q === spot.q);
  const known = index.spots[id];
  if (!known && !(settings.mapCandidates && spot.id) || mine !== turn) return false;
  // 見た目・料理名・画面を、順番待ちせずに一度に取る。
  const [{mountScreen}] = await Promise.all([import('./screen.mjs'), style(),
    window.GOURMET ? null : script('data/gourmet.js').catch(() => {})]);
  if (mine !== turn || !root.isConnected) return false;
  root.hidden = false;
  current = mountScreen(root,{mode:'near', spot:{id, name:known?.name || spot.name, pref:known?.pref || spot.pref}, index, siteRoot, settings, language, scroller, embedded:true});
  return true;
}
