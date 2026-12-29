import assert from "node:assert/strict";
import { p, imp } from "./_root.mjs";
const { validate, loadData } = await imp(p("scripts/check_data.mjs"));
const { visibleCatalog } = await imp(p("src/status.js"));
const { matches, validIds } = await imp(p("src/placeFilter.js"));
const { LANGS, T } = await imp(p("src/i18n.js"));
const d = loadData();
const ids = d.facilities.map(f => f.id);
const at = n => d.facilities.find(f => f.visit.row === n);
assert.deepEqual(d.facilities.map(f => f.visit.row), Array.from({length:221}, (_,i) => i+1));
assert.equal(d.facilities.slice(41).filter(f => f.address_from === "municipality").length, 180);
for (const [key,n] of Object.entries({ok:85,cover:66,conditional:18,private_only:7,ng:45})) {
  assert.equal(d.facilities.filter(f => f.tattoo === key).length, n);
}
for (const f of d.facilities) {
  for (const lang of LANGS) assert.ok(T[lang][f.visit.access]);
  assert.ok(f.visit.asOf.includes(f.checked));
}
console.log("OK  41件の更新・180件の追加・7言語の見出し");
for (const show of [true, false]) {
  const view = visibleCatalog({...d, facilities: [...d.facilities, {tattoo:"unverified"}, {}]}, show);
  assert.equal(view.facilities.length, show ? 221 : 176);
  assert.ok(view.regions.every(r => view.facilities.some(f => f.region === r.id)));
  assert.deepEqual(validIds(d,ids),ids);
  for (const f of d.facilities) {
    const visible = show || f.tattoo !== "ng";
    assert.equal(view.facilities.includes(f),visible);
    for (const savedOnly of [true,false]) {
      assert.equal(matches(view,f.name_ja,savedOnly,ids,()=>true).includes(f),visible);
    }
  }
  console.log("OK  地域・検索・保存と表示の切替 " + view.facilities.length);
}
for (const n of [1,51,98,131,158,176]) assert.equal(at(n).visit.access, "packageVisit");
for (const n of [19,22]) assert.equal(at(n).visit.access, "winterPrivate");
for (const n of [5,99,104,209]) assert.equal(at(n).visit.access, "dayPaused");
assert.equal(at(182).visit.access,"closedNow");
assert.equal(at(4).visit.access,"janPause");
assert.equal(at(3).visit.access,"guestsOnly");
assert.equal(at(11).tattoo,"conditional");
assert.equal(at(219).tattoo,"ng");
assert.equal(at(40).tattoo,"ok");
assert.deepEqual([at(27).source,at(27).visit.source],Array(2).fill("https://www.spaworld.co.jp/info/ryokin/"));
console.log("OK  例外・休業・施設別条件・リンク");
for (const patch of [{hours:""}, {source:"https://invalid.example"}, {access:"maybe"}]) {
  const f = {...at(1), visit:{...at(1).visit,...patch}};
  assert.ok(validate({...d, facilities:[f]}).errors.length);
}
console.log("OK  時間なし・不正な出典・区分違いで停止");
