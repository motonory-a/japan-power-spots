"""FOOD-SWEEP-30 重点4店と日付優先・配布全店を検査する。"""
import csv
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
src = root / 'scripts/food_shops'
data = root / 'data/food-shops'
names = {(r['spot_id'], r['name']): int(r['no']) for r in csv.DictReader((src/'numbers.csv').open())}
shops = {names[s['spot_id'], s['name']]: s for p in data.glob('??.json') for s in json.loads(p.read_text())['shops'] if (s['spot_id'],s['name']) in names}
assert shops.keys() == set(names.values()) - {79, 141}
assert len(shops) == 420
for num, name, message in csv.reader((src/'visit.csv').open()):
    if int(num) in (94,126,127,412):
        assert 'visit' not in shops[int(num)] and shops[int(num)]['review']
        continue
    assert shops[int(num)]['name'] == name and shops[int(num)]['visit'] == message
changes = {}
for patch in ['lang74','clarify92']:
    for line in (src/'reviews'/(patch+'.jsonl')).read_text().splitlines():
        row = json.loads(line)
        if patch == 'lang74':
            _,lang,key = row['path'].split('.')
        else:
            lang,key = row['lang'],row['field']
        k = row['no'],lang,key
        start,previous = changes.get(k,(row['before'],row['before']))
        assert previous == row['before'], k
        changes[k] = start,row['after']
for (n,lang,key),(_,after) in changes.items():
    dest = shops[n] if lang=='ja' else shops[n]['world'][lang]
    assert dest[key] == after,(n,lang,key)
for path in (src/'world').glob('*.jsonl'):
    for line in path.read_text().splitlines():
        row = json.loads(line)
        n = row['no']
        if n not in shops:
            assert row['review'] == 'hold'
            continue
        dest = shops[n]['world'][row['lang'].replace('zh-Hant', 'zh')]
        for key in ('intro', 'description', 'dish', 'note'):
            if key in row['fields']:
                if n==94 and key=='description':
                    text=dest[key]
                    assert text!=row['fields'][key] and '16500' in ''.join(c for c in text if c.isdigit()) and '10' in text
                    continue
                if (n in (94,126,127,412) and key=='note') or (n==126 and key=='description'):
                    assert key not in dest and 'regularNote' not in dest
                    continue
                start,expected = changes.get((n,row['lang'].replace('zh-Hant','zh'),key), (row['fields'][key],row['fields'][key]))
                assert row['fields'][key] == start and expected == dest.get(key, dest.get('regularNote')), (n,path,key)

def check(n, words):
    for lang, need in zip(('ja','en','zh','ko','fr','es'), words, strict=True):
        s = shops[n]
        text = s['visit'] if lang == 'ja' else ' '.join(s['world'][lang].values())
        for word in need.split():
            assert word.casefold() in text.casefold(), (n, lang, word)

check(313, ['小麦 卵 乳 牛肉 大豆 鶏肉 豚肉 りんご', 'wheat egg milk beef soy chicken pork apple',
            '小麥 蛋 乳 牛肉 大豆 雞肉 豬肉 蘋果', '밀 달걀 우유 소고기 대두 닭고기 돼지고기 사과',
            'blé œuf lait bœuf soja poulet porc pomme', 'trigo huevo leche ternera soja pollo cerdo manzana'])
for n in (30,292):
    check(n, ['男性 袖なし サンダル','Men sleeveless sandals','男士 無袖 涼鞋','남성 민소매 샌들',
              'hommes manches sandales','hombres mangas sandalias'])
check(292, ['夕食 小学校 単品','dinner primary carte','晚餐 小學 單點','저녁 초등학교 단품',
            'dîner primaire carte','cena primaria carta'])
check(30, ['おせち 特別 7:00 10:00','osechi special 07:00 10:00','御節 特別 7:00 10:00',
           '오세치 특별 7:00 10:00','osechi spécial 7 10','osechi especial 7:00 10:00'])
check(109, ['通常 予約不可','No bookings somen','素麵 不接受預約','소면 예약할 없어요','Pas réservation somen','No reservas somen'])
assert shops[94]['review']['ask'] and 'visit' not in shops[94] and not shops[94].get('days')
for d in range(1,5):
    code, message = shops[30]['days'][f'2027-01-0{d}']
    assert code == 4 and '7:00–10:00' in message and ('おせち' if d < 3 else '正月特別メニュー') in message
print('FOOD-SWEEP-30 OK')
