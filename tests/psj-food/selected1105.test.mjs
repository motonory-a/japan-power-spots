import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalize,closedOn} from '../../assets/js/psj-food/catalog.mjs';
import {mapLink} from '../../assets/js/psj-food/map.mjs';
import {languages} from '../../assets/js/psj-food/labels.mjs';
const read = path => readFileSync(new URL('../../'+path,import.meta.url),'utf8');
const index = JSON.parse(read('data/food-shops/index.json'));
const rows = Object.values(index.prefs).flatMap(p => JSON.parse(read('data/food-shops/'+p.file)).shops);
const input = read('scripts/food_shops/drafts/selected1105.jsonl').trim().split('\n').map(JSON.parse);
const times = text => text.match(/\d{1,2}:\d{2}/g);
const fold = name => name.normalize('NFKC').replace(/\s/g,'').toLowerCase();

// 店ごとの照合点。緯度経度は確認済みの値を千分の一度に丸める。
const expected = {
  G011:['ふもとや 本店',38.312,140.437],
  G013:['えんどう 本店',38.311,140.435],
  G017:['icho cafe(いちょうカフェ)',38.078,140.138],
  G035:['お食事処 鈴章',35.967,140.628],
  G047:['日光まるひで食堂 本店',36.755,139.596],
  G048:['あさやレストハウス',36.753,139.605],
  G058:['ベーカリーカフェ レンガ',36.420,139.347],
  G074:['御菓子司 角八本店',35.376,140.362],
  G079:['岩立本店',35.884,140.526],
  G124:['門前そば 藤木庵',36.657,138.188],
  G125:['十割そば 大善',36.655,138.188],
  G151:['和カフェ兎月園',35.120,138.915],
  G157:['熱海 本家ときわぎ',35.097,139.073],
  G180:['へんばや商店 おはらい町店',34.464,136.723],
  G183:['お伊勢参りcafé 参道TERRACE',34.491,136.709],
  G212:['出雲大社神門通り店 福乃和',35.396,132.686],
  G223:['彩雲堂 松江本店',35.464,133.056],
  G224:['風流堂 寺町本店',35.465,133.057],
  G226:['一力堂 京店本店',35.469,133.055],
  G240:['倉敷うどん ぶっかけふるいち 仲店',34.601,133.767],
  G257:['あなごめし ふじたや',34.294,132.319],
  G269:['萩城下町ビール MURATA',34.413,131.394],
  G294:['森からし蓮根 城彩苑「桜の小路」店',32.804,130.704],
  G300:['あか牛丼専門店 ごとう屋 門前町店',32.948,131.117],
  G301:['阿蘇とり宮',32.949,131.116],
};
test('1105 採用した25店だけを1度ずつ収録',()=>{
  assert.deepEqual(input.map(s=>s.duet).sort(),Object.keys(expected).sort());
  assert.equal(new Set(input.map(s=>s.url)).size,25);
  assert.equal(new Set(input.map(s=>[s.lat,s.lon].join())).size,25);
});
for (const src of input) test('1105 店・地図・6言語 '+src.duet,()=>{
  const [name,lat,lon] = expected[src.duet];
  const hits = rows.filter(s=>fold(s.name)===fold(name));
  assert.equal(hits.length,1);
  const s = normalize(hits[0],src.pref,'2027-01-01');
  assert.equal(s.status,'ok');
  assert.equal(s.spot_id,src.spot_id);
  const site = index.spots[s.spot_id];
  assert.equal(site.pref,src.pref);
  assert.equal(site.name,src.spot);
  assert.equal(s.tip,src.tip);
  assert.match(s.tip,/[市郡].*\d/);
  assert.equal(s.url,src.url);
  assert(s.source.includes(s.url) && s.url.startsWith('https://'));
  assert(src.position_source===s.url || /^https:\/\/www\.openstreetmap\.org\/(node|way)\/\d+$/.test(src.position_source));
  const url = new URL(mapLink(s));
  assert.equal(url.hostname,'www.openstreetmap.org');
  for (const [key,value,ref] of [['mlat',s.lat,lat],['mlon',s.lon,lon]]) {
    assert.equal(Number(url.searchParams.get(key)),value);
    assert(Math.abs(value-ref)<=0.000501);
  }
  const meters = 111195*Math.hypot(s.lat-site.lat,(s.lon-site.lon)*Math.cos(site.lat*Math.PI/180));
  assert(meters>10 && meters<1000,name+' '+meters);
  assert.equal(s.walk_min,null);
  assert.equal(s.hours,src.hours);
  assert.equal(s.closed,src.closed);
  assert.equal(s.why,src.why);
  for(const lang of languages.filter(k=>k!=='ja')){
    const local=s.world[lang];
    assert(local.intro && local.regularNote);
    assert.deepEqual(times(local.hours89),times(s.hours));
    assert(!/[ぁ-んァ-ン]/.test(local.intro+local.regularNote+local.hours89));
  }
});
test('1105 特別日程と未確認日の区別',()=>{
  const get = no => rows.find(s=>s.name===expected[no][0]);
  for(const day of ['2026-12-29','2026-12-30','2026-12-31','2027-01-01','2027-01-02'])
    assert(closedOn(get('G058'),day));
  for(let d=1;d<=5;d++) assert.deepEqual(get('G074').days['2027-01-0'+d],[1,'9:00–14:00']);
  for(const d of ['06','07']) assert(closedOn(get('G074'),'2027-01-'+d));
  for(const d of ['15','22','28','29']) assert(!Object.hasOwn(get('G074').days,'2027-01-'+d));
  for(const d of ['01','14','21','28']) assert(closedOn(get('G223'),'2027-01-'+d));
  assert(closedOn(get('G224'),'2027-01-01'));
  const nikko=get('G047');
  assert.deepEqual(nikko.days_source,['https://nikko-maruhide.com/info/7029891']);
  for(const d of ['01','02','03']) assert(!nikko.days['2027-01-'+d]); // 予約不可は休業ではない
  for(const d of ['06','12','13']) assert(closedOn(nikko,'2027-01-'+d));
  assert.deepEqual(nikko.days['2027-01-05'],[1,'火曜の特別営業']);
  assert.deepEqual(get('G223').days['2027-01-07'],[1,'営業・時刻未確認']);
});

test('1123 公式の日付と曜日が食い違う期間は確認を促す。別店舗を示さない',()=>{
  const kak=rows.find(s=>s.name===expected.G074[0]);
  assert.match(kak.closed,/2027年1月後半.*店に確認/);
  for(const lang of ['en','zh','ko','fr','es']) assert.match(kak.world[lang].regularNote,/2027/);
  for(const [id,site,addr,host] of [
    ['G151','osm-w311253277','三島市本町2-1','www.togetsuen.co.jp'],
    ['G224','osm-w317671247','松江市寺町151','www.furyudo.jp'],
    ['G300','osm-w412025724','阿蘇市一の宮町宮地3075-1','asogotoya.jp']
  ]){
    const r=rows.find(s=>s.name===expected[id][0]);
    assert.deepEqual([r.spot_id,r.tip,new URL(r.url).hostname],[site,addr,host]);
  }
});
test('1123 公式確認61店、未検証の位置・徒歩分は足さない',()=>{
  const batch=readFileSync('scripts/food_shops/drafts/selected1123.jsonl','utf8').trim().split('\n').map(JSON.parse);
  assert.equal(rows.length,600);
  assert.equal(batch.length,61);
  const held=Object.keys(JSON.parse(read('scripts/food_shops/rules.json')).hold).map(fold);
  for(const q of batch) assert.ok(!held.some(name=>fold(q.name).includes(name)),q.name+' は保留名に該当。別店か要確認');
  assert.equal(new Set(batch.map(x=>x.url)).size,61);
  for(const q of batch){
    const hits=rows.filter(r=>r.url===q.url);
    assert.equal(hits.length,1,q.name);
    const s=hits[0];
    assert.deepEqual([s.name,s.spot_id,s.tip,s.hours,s.closed],[q.name,q.spot_id,q.tip,q.hours,q.closed]);
    assert.equal(index.spots[q.spot_id].name,q.spot);
    assert(!s.lat&&!s.lon&&!s.walk_min);
    for(const lang of ['en','zh','ko','fr','es']){
      const v=s.world[lang];
      assert(v.intro&&v.regularNote&&v.hours89);
      assert.deepEqual(v.hours89.match(/\d+:\d+/g),q.hours.match(/\d+:\d+/g),q.name);
    }
  }
});
