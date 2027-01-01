const fs=require('node:fs'),vm=require('node:vm'),a=require('node:assert/strict');
const read=p=>fs.readFileSync(p,'utf8');
const ctx=vm.createContext({});
for(const path of ['assets/js/jst-date.js','data/curated-info.js'])vm.runInContext(read(path),ctx);
const spots=ctx.CURATED_INFO;
for(const [id,key,day,old,next] of [
 ['Q3511694','fee','2027-01-01','700円','1,000円'],
 ['Q715632','hours','2027-01-15','18:00','西大門は17:00'],
 ['Q945913','fee','2027-04-16','1,000円','1,500円']
]){
 for(const delta of [-86400000,-1,0,86400000]){
  ctx.now=Date.parse(day+'T00:00:00+09:00')+delta;
  vm.runInContext('Date.now=()=>now',ctx);
  const val=spots[id][key];
  a(val.includes(delta<0?old:next)&&!val.includes(delta<0?next:old),id+' '+val);
 }
}
for(const [id,field,value] of [
 ['Q2882839','fee','合計5,000円'],['Q3791906','address','高瀬291'],['Q500368','official','shizuokasengen.net'],
 ['Q135732','official','ooagatajinja.or.jp'],['Q64969614','address','二見町江575'],['Q3077393','address','浄谷町2094'],
 ['Q1351209','fee','ご確認'],['Q705035','hours','7:00'],['Q3012169','address','宮島町210'],
 ['Q3012126','address','居内28'],['Q63208','hours','8:30'],['Q704686','hours','5:30'],
 ['Q3109955','address','若狭（'],['Q11442589','hours','一般公開を休止']
])a(spots[id][field].includes(value),id);
// Check the actual decoded row, even when the preview uses column dictionaries.
for(const path of ['data/spots-osm.js','assets/js/home-preview.js','en/finder/visitor-rows.js']){
 const source={};
 vm.runInNewContext(read(path),source,{filename:path});
 const matches=source.SPOTS_OSM.filter(row=>row[0]==='n2279235857');
 a.equal(matches.length,1,path);
 a.deepEqual(Array.from(matches[0].slice(1,5)),['丹生官省符神社','神社','30','九度山町'],path);
}
for(const [file,n] of [['en/index.html',193],['onsen/index.html',62]]){
 const page=read(file),block=page.split('<!-- guides432 -->')[1].split('<!-- end432 -->')[0];
 a(!/nonomiya\.com/i.test(page));
 a.equal(block.match(/<li>/g).length,n);
 a.equal(block.match(/<li>.*href="https?:\/\//g).length,n);
}
console.log('PASS 12 JST boundaries, 15 other corrections and two directories');
a.equal(spots.Q704686.hours,'通常 神門 5:30〜17:30、幣殿 6:00〜17:30');
a.match(read('onsen/index.html'),/金沢ゆめのゆ.*5cm以内.*kanazawa\/information\/.*例外の記載はありません/);
a(read('en/index.html').includes(read('data/editions/official-guides-en.html')));
