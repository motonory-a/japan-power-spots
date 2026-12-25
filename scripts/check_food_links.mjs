// 公式ページの検査。公開の前に、外へつながる所で回す。 node scripts/check_food_links.mjs [結果.json]
// 「200が返る」だけで合格にしない:異常な応答、中身がエラーの文、別のサイトや別の店への転送、店名が見つからない、を分けて出す。
// NG(公開を止める)=応答の異常・エラーの文・別サイトへの転送・つながらない。要確認=店名が無い・転送で店のページから外れた。
import {readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const plain = s => s.normalize('NFKC').toLowerCase().replace(/[\s・･'’\-‐–—~〜～()（）「」『』【】&＆,.。、!！]/g,'');
const host = u => new URL(u).hostname.replace(/^www\./,'');
const broken = /(internal server error|service unavailable|bad gateway|critical error on this website|重大なエラーが発生|データベース接続確立エラー|404 not found|ページが見つかりません|お探しのページは(見つかり|存在し)|this domain (is|may be) for sale|ドメインは(お名前|現在使われて))/i;

export async function inspect(shop, get = fetch) {
  const found = {name:shop.name, spot_id:shop.spot_id, url:shop.url, level:'ok', notes:[]};
  const say = (level,text) => { found.notes.push(text); if (level === 'NG' || found.level === 'ok') found.level = level; };
  let response, body = '';
  try {
    response = await get(shop.url,{redirect:'follow', signal:AbortSignal.timeout(20000), headers:{'user-agent':'Mozilla/5.0 (link check)','accept-language':'ja'}});
    body = /pdf|image/.test(response.headers.get('content-type') || '') ? null : await response.text();
  } catch (e) { say('NG','つながらない: ' + (e.cause?.code || e.name)); return found; }
  found.status = response.status;
  if (response.status !== 200) say('NG','応答 ' + response.status); // 本文に店名があっても合格にしない
  const end = response.url || shop.url;
  if (host(end) !== host(shop.url)) say('NG','別のサイトへ転送: ' + end);
  else if (new URL(end).pathname === '/' && new URL(shop.url).pathname !== '/') say('要確認','店のページでなくトップへ転送');
  if (body == null) { say('要確認','PDF・画像なので中身は人が見る'); return found; }
  const text = body.replace(/<(script|style)[\s\S]*?<\/\1>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&');
  const title = body.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || '';
  if (broken.test(title) || text.trim().length < 3000 && broken.test(text)) say('NG','中身がエラーの文');
  // 括弧書きと支店名を外した屋号でも探す
  const names = [shop.name, shop.name.replace(/[（(].*?[)）]/g,''), shop.name.split(/[ 　]/)[0], ...shop.name.split(/[ 　]/).filter(x => x.length > 2)];
  if (!names.some(n => plain(n).length > 1 && plain(text + title).includes(plain(n)))) say('要確認','店名が見つからない');
  return found;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = new URL('../data/food-shops/',import.meta.url);
  const shops = readdirSync(dir).filter(f => f !== 'index.json').flatMap(f => JSON.parse(readFileSync(new URL(f,dir))).shops);
  const queue = [...shops], results = [];
  await Promise.all(Array.from({length:6},async () => { while (queue.length) results.push(await inspect(queue.shift())); }));
  for (const level of ['NG','要確認']) for (const r of results.filter(r => r.level === level)) console.log(level,r.name,r.url,r.notes.join(' / '));
  const count = l => results.filter(r => r.level === l).length;
  console.log(`${results.length}店: 合格 ${count('ok')} / 要確認 ${count('要確認')} / NG ${count('NG')}`);
  if (process.argv[2]) writeFileSync(process.argv[2],JSON.stringify(results,null,1));
  process.exit(count('NG') ? 1 : 0);
}
