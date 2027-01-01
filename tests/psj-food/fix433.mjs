// Pass the extracted candidate directory, never the live data directory.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {normalize,closedOn} from '../../assets/js/psj-food/catalog.mjs';
const dir=process.argv[2]+'/data/food-shops/';
const read=name=>JSON.parse(fs.readFileSync(dir+name,'utf8'));
const index=read('index.json');
const rows=Object.values(index.prefs).flatMap(p=>read(p.file).shops);
assert.equal(rows.length,index.count);
assert.ok([475,507,514,539,600].includes(rows.length));
const shop=name=>{
 const hits=rows.filter(x=>x.name===name);
 assert.equal(hits.length,1,name);
 return normalize(hits[0],hits[0].pref,'2026-12-27');
};
const y=shop('やいろ亭'),k=shop('かどや 道後駅前店'),o=shop('豊後茶屋');
for(const day of ['2026-12-31','2027-01-01','2027-01-02','2027-01-03']){
 assert(closedOn(y,day));
 assert.equal(closedOn(k,day),day==='2027-01-01');
}
assert(!closedOn(y,'2027-01-04'));
assert.match(k.visit,/月曜.*未確認/);
assert.deepEqual(Object.keys(k.days),['2027-01-01']);
assert.match(y.visit,/年末年始/);
assert.match(o.hours,/平日11:00.*土日祝10:30.*21:00/);
for(const lang of ['en','zh','ko','fr','es']){
 assert(k.world[lang].note&&y.world[lang].note);
 assert(!o.world[lang].note);
 for(const t of ['11:00','10:30','22:00','21:00'])assert(o.world[lang].regularNote.includes(t));
}
console.log('PASS',rows.length,'shops, holiday status and hours in six languages');
