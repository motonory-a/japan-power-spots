import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {localDay} from '../../assets/js/psj-food/screen-labels.mjs';
function shop(pref,name) {
  const data=JSON.parse(readFileSync(new URL('../../data/food-shops/'+pref+'.json',import.meta.url)));
  const rows=data.shops.filter(s=>s.name.includes(name));
  assert.equal(rows.length,1);return rows[0];
}
test('竹茂楼は昼夜の注文締切と閉店を区別し、年始の注意を残す',()=>{
  const s=shop('26','竹茂楼');
  for(const day of ['01','02','03']){
    const [state,text]=s.days['2027-01-'+day];
    assert.equal(state,1);
    assert.match(text,/昼11:30～15時（注文14:00）、夜17～22時（注文20:00）。年始は一品料理なし/);
    for(const lang of ['en','zh','ko','fr','es'])assert.match(localDay(text,lang),/14:00.*20:00/);
  }
});
test('注文の例外を日付や店舗の境界を越えて写さない',()=>{
  const s=shop('13','うなぎの中庄');
  assert.match(s.days['2026-12-29'][1],/注文22:00/);
  assert.match(s.days['2026-12-30'][1],/注文20:00/);
  assert.deepEqual(s.days['2027-01-01'],[0]);
  assert.match(shop('04','みのりカフェ').hours,/20:00.*20:30/);
  assert.doesNotMatch(shop('04','みのりカフェ').days['2026-12-31'][1],/20:00|20:30/);
  assert.equal(shop('45','本まぐろ鷹島').hours,'11:00～21:00');
});
