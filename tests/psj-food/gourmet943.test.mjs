import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {closedOn,normalize} from '../../assets/js/psj-food/catalog.mjs';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const idx=JSON.parse(read('data/food-shops/index.json'));
const catalog=Object.values(idx.prefs).flatMap(p=>JSON.parse(read('data/food-shops/'+p.file)).shops);
const original=['a186/01-25','a186/26-50','b231/selected'].flatMap(p=>
  read('scripts/food_shops/drafts/'+p+'.jsonl').trim().split('\n').map(JSON.parse));
const targets=[668,754,766,780,783,786,789,810,811,839,890,949,950,957,994,995];
for(const no of targets)test('941 営業と注意 '+no,()=>{
  const src=original.find(x=>x.research_no===no);
  const found=catalog.filter(s=>s.name===src.name && s.spot_id===src.spot_id);
  assert.equal(found.length,1);
  const s=normalize(found[0],src.pref,'2026-12-30');
  assert.equal(s.url,src.url);
  const langs=['en','zh','ko','fr','es'];
  assert(langs.every(l=>s.world[l].intro));
  const notes=[s.visit,...langs.map(l=>s.world[l].note)];
  if(no===786){
    assert.deepEqual(Object.keys(s.days),['2027-01-01']);
    assert(closedOn(s,'2027-01-01'));
    for(const d of ['04','11','12','18','25'])assert(!Object.hasOwn(s.days,'2027-01-'+d));
    assert(s.days_source.some(u=>u.startsWith('https://www.kadoya-taimeshi.com/')));
    for(const [i,word] of ['未確認','unconfirmed','尚未確認','미확인','non confirmée','sin confirmar'].entries())
      assert(notes[i].includes(word));
  }
  if(no===789)assert.equal(s.tip,'道後湯之町');
  if([810,811].includes(no))assert(closedOn(s,'2027-01-24'));
  if(no===839)assert(closedOn(s,'2027-01-12'));
  if([754,766,780,783].includes(no)){
    assert(closedOn(s,'2027-01-01'));
    for(const day of ['12-28','12-29','12-30','12-31','01-01','01-02','01-03'])
      assert(s.days[(day.startsWith('01')?'2027-':'2026-')+day]);
  }
  if([668,766,780,783].includes(no))
    assert(notes.every(t=>t.includes(no===780?'14:00':'15:00') && t.includes('17:00')));
  if(no===754)assert.match(s.visit,/不定休.*火曜.*木曜/);
  if([890,949,950,957,994,995].includes(no))assert(closedOn(s,'2027-01-01'));
  if([890,994,995].includes(no))assert.deepEqual(s.days['2026-12-31'],[1,no===890?'11:00–20:00':'11:00–15:00']);
  if(no===995)assert.deepEqual(s.days['2027-01-02'],[1,'11:00–22:00']);
});
