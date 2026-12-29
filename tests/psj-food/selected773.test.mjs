import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalize,closedOn} from '../../assets/js/psj-food/catalog.mjs';

const body = path => readFileSync(new URL('../../'+path,import.meta.url),'utf8');
const index = JSON.parse(body('data/food-shops/index.json'));
const rows = Object.values(index.prefs).flatMap(p => JSON.parse(body('data/food-shops/'+p.file)).shops);
const input = body('scripts/food_shops/drafts/selected773.jsonl').trim().split('\n').map(JSON.parse);
const branches = [
  ['利久のイタリアン　クッチーナ','corp.rikyu-gyutan.co.jp/shop/rikyu/123/','11:00–17:45'],
  ['博多もつ鍋おおやま','www.motu-ooyama.com/shop/miyazaki/','11:00–21:00'],
  ['もつ鍋　おおやま','www.motu-ooyama.com/shop/nagasaki/','11:00–15:00'],
  ['松澤蒲鉾店','www.mz-kama.jp/shop/'],
  ['味のくらや','www.ajinokuraya.co.jp/shop/','9:00–18:00'],
  ['カズノリ イケダ アンディヴィデュエル','www.kazunoriikeda.com/boutique/index.html'],
  ['久原本家 茅乃舎・椒房庵','www.kayanoya.com/shop/hakata-deitos/']
];
const fold = s => s.normalize('NFKC').replace(/\s/g,'');
test('773 選んだ7店だけを各1回。各支店の通常休の根拠と特別日の根拠を残す',()=>{
  assert.deepEqual(input.map(s=>s.name).sort(),branches.map(([name])=>name).sort());
  for(const [name,proof] of branches){
    const hits = rows.filter(s => fold(s.name) === fold(name));
    assert.equal(hits.length,1,name);
    const s = hits[0];
    assert(s.source.includes('https://'+proof),name);
    assert(s.days_source.length >= 2,name);
    assert.match(s.closed,/休館日|通常は定休日なし/);
    for(const lang of ['en','zh','ko','fr','es']){
      assert(s.world[lang].intro && s.world[lang].note,name+' '+lang);
    }
  }
});
test('773 店ごとの大晦日と元日、定休日なしの店の臨時休業。空欄は空欄のまま',()=>{
  for(const [name,proof,hours] of branches){
    const raw = rows.find(s=>s.name===name);
    const s = normalize(raw,raw.pref,'2026-12-31');
    assert.deepEqual(s.days['2026-12-31'],hours ? [1,hours] : undefined,name);
    if(proof.startsWith('www.kayanoya.')){
      assert.match(s.closed,/通常は定休日なし/);
      assert.equal(s.days['2027-01-01'],undefined);
      assert.equal(s.days['2027-02-16'],undefined);
      assert(closedOn(s,'2027-02-17'));
      assert.equal(s.days['2027-02-18'],undefined);
    } else {
      assert.match(s.closed,/休館日/);
      assert(closedOn(s,'2027-01-01'),name);
      for(const date of ['2027-01-02','2027-01-03']){
        const open = proof.startsWith('corp.rikyu-') ? (date.endsWith('02')?'11:00–19:15':'11:00–20:45') :
          proof.startsWith('www.ajinokuraya.') ? '9:00–20:00' : undefined;
        assert.deepEqual(s.days[date],open ? [1,open] : undefined,name);
      }
    }
  }
});
