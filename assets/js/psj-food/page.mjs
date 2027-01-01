// food.html(独立ページ)の入口。#spot=ID なら「近くで食べる」、無ければ「参拝グルメを探す」。
// 検索の言葉や選んだ店は URL に出さない。
import settings from './settings.mjs';
import {mountScreen} from './screen.mjs';
import {screenWords} from './screen-labels.mjs';
import {shopIndex} from './near.mjs';

const siteRoot = new URL('../../../',import.meta.url);
const root = document.getElementById('food');
const memo = 'psj.food.view.v1';
const fallback = root.querySelector('a.pf-back');
let screen, shown;
const firstShops = new Promise(done => { shown = done; });

async function show(restoring) {
  screen?.unmount();
  screen = null;
  const hash = new URLSearchParams(location.hash.slice(1));
  const id = hash.get('spot'), dish = hash.get('dish') || '';
  try {
    const index = await shopIndex();
    const spot = id && index.spots[id] && {id, ...index.spots[id]};
    let restore = null;
    if (restoring) try {
      const kept = JSON.parse(sessionStorage.getItem(memo));
      if (kept?.url === location.pathname + location.hash) restore = kept.state;
    } catch { /* 控えが無ければ最初から。 */ }
    screen = mountScreen(root,{mode:spot ? 'near' : 'find', spot, dish, index, siteRoot, settings, restore, onView:v => { if (!v.loading) shown(); }});
  } catch {
    const t = screenWords(document.documentElement.dataset.glang);
    const again = document.createElement('button');
    again.className = 'pf-wide'; again.type = 'button'; again.textContent = t.retry;
    again.onclick = () => show(restoring);
    const text = document.createElement('p');
    text.setAttribute('role','status'); text.className = 'pf-status'; text.textContent = navigator.onLine ? t.error : t.offline;
    root.className = 'pf';
    root.replaceChildren(text,again);
    if (fallback) root.append(fallback);
  }
}
addEventListener('hashchange',() => show(false));
addEventListener('pagehide',() => {
  try {
    const state = screen?.state();
    if (state) sessionStorage.setItem(memo,JSON.stringify({url:location.pathname + location.hash,state}));
  } catch { /* 控えられなくても画面は使える。 */ }
});
const kind = performance.getEntriesByType('navigation')[0]?.type;
await show(kind === 'reload' || kind === 'back_forward');

// 一度開けば、次は圏外でも開けるように。最初の1回は sw.js が動き出す前に読んだ部品を、もう一度通しておく。
// 最初の店が出るまでは待ち、画面の読み込みとぶつけない。
firstShops.then(() => new Promise(done => setTimeout(done,1500))).then(() => navigator.serviceWorker?.ready).then(async ready => {
  if (!ready) return;
  if (!navigator.serviceWorker.controller) await new Promise(done => navigator.serviceWorker.addEventListener('controllerchange',done,{once:true}));
  const own = performance.getEntriesByType('resource').map(r => r.name).filter(u => u.startsWith(siteRoot.href) && /\.(mjs|js|css|svg|webp|json)$/.test(new URL(u).pathname));
  await Promise.allSettled([location.href.split('#')[0],...new Set(own)].map(u => fetch(u,{cache:'force-cache'})));
}).catch(() => {});
