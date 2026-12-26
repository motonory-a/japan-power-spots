import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
const read=file=>readFileSync(new URL('../../'+file,import.meta.url),'utf8');
const records=read('scripts/food_shops/reviews/clarify92.jsonl').trim().split('\n').map(JSON.parse);
const shops=readdirSync(new URL('../../data/food-shops/',import.meta.url))
  .filter(x=>/^\d\d\.json$/.test(x)).flatMap(x=>JSON.parse(read('data/food-shops/'+x)).shops);
test('FOOD-LANG-92 店と翻訳を取り違えず、正月の折りたたみでも文が欠けない',()=>{
  const byNumber=new Map();
  for(const row of records){
    const cur=shops.filter(s=>s.spot_id===row.spot_id && s.name===row.name);
    assert.equal(cur.length,1,row.name);
    const s=cur[0], view=row.lang==='ja'?s:s.world[row.lang];
    assert.equal(view[row.field],row.after,row.name+' '+row.lang);
    if(view.holidayNote) assert(view.note.startsWith(view.holidayNote));
    byNumber.set(row.no,s);
  }
  assert.equal(byNumber.size,12);
  assert.deepEqual(byNumber.get(16).days['2026-12-31'],[0]);
  assert.match(byNumber.get(16).tip,/12月31日休業/);
  for(const [i,k] of ['en','zh','ko','fr','es'].entries()){
    const text=n=>byNumber.get(n).world[k].note;
    assert(text(118).includes(['3 days or fewer','3天或更短','3일 이하','3 jours ou moins','3 días o menos'][i]));
    for(const n of [349,350]){
      const note=text(n).slice(byNumber.get(n).world[k].holidayNote.length);
      assert(note.includes('17:00'));
      assert(note.includes(['30 minutes have passed','滿30分鐘','30분이 지날 때까지','30 minutes se sont écoulées','han pasado 30 minutos'][i]));
      if(n===349){
        const price=note.replace(/[, .]/g,'');
        assert(price.includes('5000') && price.includes('15000') && !price.includes('100%'));
      }else assert.match(note,/100\s*%/);
    }
    for(const n of [35,120,132,219,374,404])
      assert(records.some(r=>r.no===n && r.lang===k && r.field==='note' && r.after!==r.before));
  }
});
