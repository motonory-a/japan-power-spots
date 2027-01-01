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

test('同じ店名でも山形と新潟の注文時刻を混ぜない',()=>{
  assert.match(shop('06','カプリチョーザ').hours,/月～土.*19:30.*日.*19:00/);
  assert.doesNotMatch(shop('15','カプリチョーザ').hours,/19:30|19:00/);
});
test('ホテルの店舗・日付・部ごとの制限を保持する',()=>{
  const lunch=shop('13','オールデイダイニング「ORIGAMI」').days;
  const lounge=shop('13','ラウンジ「ORIGAMI」').days;
  assert.match(lunch['2026-12-30'][1],/14:30.*21:30/);
  assert.match(lunch['2026-12-31'][1],/14:30.*21:00/);
  assert.match(lounge['2026-12-31'][1],/23:00.*22:00/);
  const kyoto=shop('26','中国料理 桃李').days;
  for(const d of ['2026-12-31','2027-01-01','2027-01-02','2027-01-03']){
    const text=kyoto[d][1];
    assert.match(text,/12:30.*14:30.*18:15.*20:30/);
    assert.equal(text.includes('17時はコースのみ'),['2027-01-01','2027-01-02'].includes(d));
  }
});
test('川崎の年末年始の短縮営業日に通常日の締切を足さない',()=>{
  const days=shop('14','おむすび権米衛 アトレ川崎店').days;
  for(const d of ['2026-12-29','2026-12-30','2027-01-03','2027-01-04','2027-01-05']){
    assert.match(days[d][1],/20:45.*店内席7時から/);
  }
  for(const d of ['2026-12-31','2027-01-02'])assert.doesNotMatch(days[d][1],/20:45/);
  assert.deepEqual(days['2027-01-01'],[0]);
});
