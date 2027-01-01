// Use the same ids, exclusions and curated coordinates as the Japanese site.
const fs=require('node:fs'),vm=require('node:vm');
const ctx=vm.createContext({});
for(const path of ['data/spots-demo','data/spots-osm','data/exclude','data/curated-info','assets/js/data'])
  vm.runInContext(fs.readFileSync(path+'.js','utf8'),ctx);
const sample=['w555110597','w688114973','w173154847','w336641107','w328903218','w1353165321','w52958212'];
const ranked=ctx.ALL_SPOTS.filter(s=>!s.parent_id&&s.name&&s.lat&&s.lon&&s.publication_status==='public')
  .sort((a,b)=>b.fame-a.fame||b.sitelinks-a.sitelinks||a.id.localeCompare(b.id,'en'));
const chosen=new Map();
function take(s){
  if(!s)throw Error('unknown spot');
  chosen.set(s.id,[s.id,s.name,s.prefecture_code,s.lat,s.lon,s.wikidata||'']);
}
for(const id of sample)take(ranked.find(s=>s.id==='osm-'+id));
// January launch: keep the shrine links of the nine selected guides.
for(const no of ['01','02','03','04','05','06','07','08','16']){
  const html=fs.readFileSync('season/2027-'+no+'.html','utf8');
  for(const match of html.matchAll(/href="\.\.\/#spot=([^"]+)"/g)){
    const s=ctx.ALL_SPOTS.find(x=>x.id===match[1]);
    if(!s)throw Error('missing '+match[1]);
    take(s);
  }
}
for(let i=1;i<=47;i++){
  const rows=ranked.filter(s=>Number(s.prefecture_code)===i);
  rows.slice(0,4).forEach(take);
}
for(const s of ranked){if(chosen.size>=1000)break;take(s)}
if(chosen.size!==1000)throw Error('spot count');
console.log(JSON.stringify([...chosen.values()]));
