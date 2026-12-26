// node scripts/food-priority.mjs > priority.csv   (no external requests)
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {nearbyFood,localSignals,held} from '../assets/js/food-nearby.mjs';
import {matches} from '../assets/js/food-matches.mjs';
globalThis.fetch=url=>new Response(readFileSync(url));
const candidates=new Map();
for(let i=1;i<=47;i++){
  const code=String(i).padStart(2,'0');
  const shard=JSON.parse(gunzipSync(readFileSync('data/food-nearby/'+code+'.json.gz')));
  for(const [sid] of shard.spots){
    const result=await nearbyFood(code,sid,{all:true});
    for(const s of result.shops){
      if(s.chain || matches.has(s.osm) || held.has(s.osm)) continue;
      const prev=candidates.get(s.osm);
      if(prev && prev.straight_m<=s.straight_m) continue;
      candidates.set(s.osm,{...s,prefName:shard.terms[0],...localSignals(s,shard.terms,+shard.checked.slice(0,4))});
    }
  }
}
const top=[...candidates.values()].sort((a,b)=>b.score-a.score||a.straight_m-b.straight_m||a.osm.localeCompare(b.osm)).slice(0,500);
if(top.length!==500) throw Error('not enough shops');
function quote(x){
  const str=String(x??'');
  return '"'+(/^\s*[=+@-]/.test(str)?"'":'')+str.replaceAll('"','""')+'"';
}
process.stdout.write('\ufeff順位,聖地の県,聖地,地点ID,店名,分類,直線m,合計,名物語,名物点,地名点,屋号点,分類点,年数点,地図開始年,判定,地図ID,地図,地図照合日,出典\r\n');
top.forEach((s,i)=>{
  const p=s.points;
  const row=[i+1,s.prefName,s.spot,s.spot_id,s.name,s.kind_label,s.straight_m,s.score,s.match,
    p.dish,p.area,p.tradition,p.kind,p.age,s.since,'要公式確認',s.osm,s.source,s.checked,
    '© OpenStreetMap contributors · ODbL 1.0 https://www.openstreetmap.org/copyright'];
  process.stdout.write(row.map(quote).join(',')+'\r\n');
});
