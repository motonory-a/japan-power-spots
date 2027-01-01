const a=require('node:assert/strict'), {CURATED_INFO:t}=require('../data/curated-info.js');
// Official table, left column (amulets), not the prayer times on the right.
// Check each date independently: seven translations of the same bad range used to pass.
const dates = {
  ja: ['1月5日','1月6日'], en: ['Jan 5','Jan 6'], zh: ['1月5日','1月6日'],
  ko: ['1월 5일','1월 6일'], fr: ['5 janv.','6 janv.'], es: ['5 ene.','6 ene.'],
  'zh-cn': ['1月5日','1月6日']
};
for (const [lang, [fifth, sixth]] of Object.entries(dates)) {
  const slots = t.Q703633.newYear2027.text(lang).split(' / ');
  a.deepEqual(slots.filter(s => s.includes(fifth)), [fifth + ' 08:00–18:30'], 'Hikawa Jan 5 ' + lang);
  a.deepEqual(slots.filter(s => s.includes(sixth)), [sixth + ' 08:00–18:00'], 'Hikawa Jan 6 ' + lang);
}
const kibitsu = t.Q712824.newYear2027;
a.equal(kibitsu.url, 'https://kibitujinja.com/news/920.html');
a.match(kibitsu.text('ja'), /開門予定 12月31日 05:00–18:00.*23:00 → 1月1日 20:00.*1月2日–1月5日 06:00–20:00.*1月6日以降 06:00–18:00/);
const kamo = t.Q700448.newYear2027;
a.equal(kamo.url, 'https://www.kamigamojinja.jp/2026121213058/');
a.match(kamo.text('ja'), /二ノ鳥居 12月31日 05:30 → 1月1日 18:00.*1月2日–1月5日 05:30–17:00/);
a.match(kamo.text('ja'), /楼門 12月31日 08:00–17:00.*1月1日 00:00–17:30.*1月2日–1月5日 07:00–16:30/);
a.match(kamo.text('ja'), /中門 1月1日 00:00–17:00.*1月2日–1月5日 08:00–16:00/);
const todaiji = t.Q460367.newYear2027;
a.equal(todaiji.url, 'https://www.todaiji.or.jp/ritual-261204/');
a.match(todaiji.text('ja'), /大仏殿.*中門.*1月1日 00:00–08:00 無料.*08:00.*通常拝観（有料）/);
// No 2027 exception on the basis of undated notices.
for (const id of ['Q1303633','Q249139','Q11437230']) a.equal(t[id].newYear2027, undefined, id);
const ids=Object.keys(t).filter(id=>t[id].newYear2027);
a.equal(ids.length,20);
for(const id of ids){
  const h=t[id].newYear2027;
  a.match(h.url,/^https?:\/\//);
  for(const lang of ['en','ko','zh','fr','es','zh-cn']){
    a.deepEqual(h.text(lang).match(/\d+:\d+/g),h.text('ja').match(/\d+:\d+/g),id+' '+lang);
    a.doesNotMatch(h.text(lang),/[ぁ-ゟ゠-ヿ{}]/);
  }
}
a.match(t.Q704622.notes,/2日7時〜21時、3日7時〜20時、4〜11日8時〜17時30分。祈願：1日0時〜19時/);
a.equal(t.Q704686.hours,'通常 神門 5:30〜17:30、幣殿 6:00〜17:30');
a.match(t.Q704686.newYear2027.text('ja'),/1月1日 00:00–18:30.*05:30–18:30/);
// Nikko: schedule04, first row (worship), not the amulet desk below it.
const nikko = t.Q701927.newYear2027;
a.match(nikko.text('ja'), /本社参拝（中宮祠を除く）/);
for (const [lang, [fifth]] of Object.entries(dates)) {
  const jan = day => fifth.replace('5', String(day));
  a.deepEqual(nikko.text(lang).split(' / ').slice(-3), [
    jan(4) + '–' + jan(8) + ' 07:00–16:00',
    jan(9) + '–' + jan(11) + ' 07:00–16:00',
    jan(12) + '– 07:00–16:00'
  ], 'Nikko main shrine Jan 9–11 and adjacent dates ' + lang);
}
a.match(t.Q701927.hours,/9:00～16:00/);
a.equal(t.Q687168.newYear2027.text('en'),t.Q11633343.newYear2027.text('en'));
a.match(t.Q710086.newYear2027.text('en'),/last admission.*20:20.*19:20.*18:20/);
console.log('20 sites × 7 languages, Hikawa Jan 5 and Jan 6 separately, 3 additions and 3 exclusions');
