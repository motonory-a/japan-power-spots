// 英語の聖地ページの入口。最初の店はHTMLに書いてあり(scripts/food_static.mjs)、ここで動く画面に入れ替える。
// このページの札は scripts/build_en_pages.js が、店のある聖地だけに入れる。
import {mountNear} from './near.mjs';

const tag = document.querySelector('script[data-food]');
const find = () => document.getElementById('food-near');
// head で先に動き始めるので、置き場所がまだ読めていないことがある。
const placed = new Promise(done => {
  if (find()?.nextElementSibling) return done();
  const watch = new MutationObserver(() => { if (find()?.nextElementSibling) { watch.disconnect(); done(); } });
  watch.observe(document.documentElement,{childList:true,subtree:true});
  addEventListener('DOMContentLoaded',() => { watch.disconnect(); done(); },{once:true});
});
// 読み込めない時は、書いてある店と公式リンクをそのまま残す。
mountNear(find,{spot:{id:tag.dataset.food}, file:tag.dataset.file, language:'en', placed}).catch(() => {});
