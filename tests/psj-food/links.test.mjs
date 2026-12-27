import {test} from 'node:test';
import assert from 'node:assert/strict';
import {inspect} from '../../scripts/check_food_links.mjs';
const shop = {name:'お茶処 花結び', spot_id:'x', url:'https://shop.example.jp/page/229'};
const reply = (status,body,url = shop.url,type = 'text/html') => async () => {
  const r = new Response(body,{status,headers:{'content-type':type}});
  Object.defineProperty(r,'url',{value:url}); return r;
};
const page = '<title>お茶処 花結び</title><p>' + 'ご案内 '.repeat(50) + '</p>';
test('正常なページは合格',async () => assert.equal((await inspect(shop,reply(200,page))).level,'ok'));
test('500は、店名と本文が返っても不合格',async () => {
  const r = await inspect(shop,reply(500,page)); assert.equal(r.level,'NG'); assert.match(r.notes[0],/500/);
});
test('200でも中身がエラーなら不合格',async () => {
  assert.equal((await inspect(shop,reply(200,'<title>花結び</title>このサイトで重大なエラーが発生しました。'))).level,'NG');
  assert.equal((await inspect(shop,reply(200,'<title>ページが見つかりません | 花結び</title>'))).level,'NG');
});
test('別サイトへの転送・つながらないは不合格、トップへの転送と店名なしは要確認',async () => {
  assert.equal((await inspect(shop,reply(200,page,'https://other.example.com/'))).level,'NG');
  assert.equal((await inspect(shop,async () => { throw new TypeError('x'); })).level,'NG');
  assert.equal((await inspect(shop,reply(200,page,'https://www.shop.example.jp/'))).level,'要確認');
  assert.equal((await inspect(shop,reply(200,'<title>別の店 本店</title>' + 'あ'.repeat(99)))).level,'要確認');
  assert.equal((await inspect(shop,reply(200,'%PDF',shop.url,'application/pdf'))).level,'要確認');
});
