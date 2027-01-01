import { p, imp } from "./_root.mjs";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const {visibleCatalog}=await imp(p("src/status.js"));
const {matches,visitDates,mapPage}=await imp(p("src/placeFilter.js"));
const {FREE_REGIONS}=await imp(p("src/config.js"));
const all=JSON.parse(readFileSync(p("src/data/facilities.json")));
for(const showNg of [true,false]){
  const data=visibleCatalog(all,showNg);
  for(const paid of [true,false]){
    const list=matches(data,"",false,[],id=>paid||FREE_REGIONS.includes(id));
    assert.equal(list.length,paid?(showNg?221:176):(showNg?16:13));
    const {pages}=mapPage(list,0);
    const result=[];
    for(let page=0;page<pages;page++){
      const {items,current}=mapPage(list,page);
      assert.equal(page,current);
      assert.ok(items.length>0 && items.length<=12);
      result.push(...items);
    }
    assert.deepEqual(result,list);
    assert.equal(mapPage(list,100).current,pages-1);
    assert.deepEqual(mapPage([],3).items,[]);
    console.log("OK  地図一覧",paid,showNg,list.length);
  }
}
for(const f of all.facilities){
  const {price,hours}=visitDates(f.visit.asOf);
  for(const d of [price,hours]){
    assert.match(d.date,/^2026-\d\d-\d\d$/);
    assert.ok(f.visit.asOf.includes(d.date));
  }
}
console.log("OK  料金と時間の出典日442件");
const at=n=>visitDates(all.facilities.find(f=>f.visit.row===n).visit.asOf);
assert.deepEqual(at(99).hours, {date:'2026-12-29', copy:false});
assert.deepEqual(at(99).price, {date:'2026-12-26', copy:true});
assert.equal(all.facilities.find(f=>f.visit.row===99).visit.access,'dayPaused');
assert.equal(at(27).price.date,"2026-12-25");
assert.equal(at(27).hours.date,"2026-12-26");
assert.equal(at(1).hours.copy,false);
assert.equal(at(1).price.copy,true);
assert.equal(at(40).hours.date,"2026-12-26");
assert.equal(visitDates("日付不明の写し(2026-12-27に確認)").price.undated,true);
console.log("OK  写し・日付不明・別日の出典を区別");
