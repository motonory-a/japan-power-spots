const a=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const t={};t.window=t;
const read=f=>fs.readFileSync(f,'utf8');
for(const n of ['ranking','gourmet'])vm.runInNewContext(read('data/'+n+'.js'),t);
a.deepEqual(Object.keys(t.GOURMET_RANK).filter(p=>t.GOURMET_RANK[p].length===4),['群馬県','山梨県','山口県']);
a.equal(Object.values(t.GOURMET_RANK).flat().length,232);
for(const [k,v] of Object.entries(t.GOURMET_RANK))for(const n of v)a(t.GOURMET[k].some(x=>x[0]===n),k);
const langs=['','en/','zh/','ko/','fr/','es/'];
for(const [i,dir] of langs.entries()){
 const page=n=>read('season/'+dir+'2027-'+n+'.html');
 a(page('09').includes('12:00'));
 a((page('11').match(/14:30|14時30分/g)||[]).length>=2);
 a(page('14').includes('自動車祈祷殿広場'));
 a.match(read(dir+'ranking.html'),[/最大5品/,/up to five/,/最多介紹5/,/최대 5/,/jusqu’à 5/,/hasta 5/][i]);
 const guide=read(dir+'gourmet.html');
 a.doesNotMatch(guide,/g-total/);
 a.match(guide,/<p class="g-lead">[^<]*(?:イメージ|AI|IA)/);
 if(i>1)a(guide.includes('data/gourmet-'+dir.slice(0,-1)+'.js'));
}
console.log('6 languages, 232 ranking entries');
