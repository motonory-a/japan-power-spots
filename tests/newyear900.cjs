const a=require('node:assert/strict'), {CURATED_INFO:t}=require('../data/curated-info.js');
const ids=Object.keys(t).filter(id=>t[id].newYear2027);
a.equal(ids.length,17);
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
a.match(t.Q701927.newYear2027.text('ja'),/本社.*1月9日–1月11日 08:00–15:50/);
a.match(t.Q701927.hours,/9:00～16:00/);
a.equal(t.Q687168.newYear2027.text('en'),t.Q11633343.newYear2027.text('en'));
a.match(t.Q710086.newYear2027.text('en'),/last admission.*20:20.*19:20.*18:20/);
console.log('17 sites, 7 locale keys, times match');
