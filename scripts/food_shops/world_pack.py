"""TEXT-PACK-12_1/2 の各5ファイルを差し替え、build_food_shops.py で再作成。"""
import csv
import json
from pathlib import Path

ROOT = Path(__file__).parent
HELD = {79, 141}


def require(ok, label):
    if not ok:
        raise ValueError(f'TEXT-PACK-12: {label}')


def apply(shops):
    folder = ROOT / 'world'
    keys = {}
    with (ROOT / 'numbers.csv').open() as f:
        for row in csv.DictReader(f):
            n = int(row['no'])
            k = row['spot_id'], row['name']
            require(n not in keys and k in shops and k not in keys.values(), row)
            keys[n] = k
    require(len(keys) == 422 and not set(keys) & {319,338,339,340,342}, '件数・除外番号')
    with (folder / 'reading.csv').open() as f:
        for num, name, reading in csv.reader(f):
            key = keys[int(num)]
            require(int(num) > 300 and name == key[1] and reading.strip(), num)
            shops[key]['reading'] = reading
    for pos, lang in enumerate(('en', 'zh-Hant', 'ko', 'fr', 'es')):
        seen = set()
        for part in (1, 2):
            path = folder / f'TEXT-PACK-12_{part}_{lang}.jsonl'
            for line in path.read_text().splitlines():
                row = json.loads(line)
                n = row['no']
                label = f'{path.name} #{n}'
                require(type(n) is int and n in keys and n not in seen and
                        (n <= 300) == (part == 1) and row['lang'] == lang, label)
                seen.add(n)
                key = keys[n]
                shop = shops[key]
                require((row['spot_id'].replace('osm-wd:', 'wd-'), row['name_ja']) == key
                        and row['url'] == shop['url'], label)
                require(row['review'] == ('hold' if n in HELD else 'candidate'), label)
                if n in HELD:
                    continue
                fields = row['fields']
                needed = ['intro', 'note'] if part == 2 else ['intro', 'description', 'dish']
                if lang == 'en' and part == 1:
                    needed.extend(['note', 'name'])
                    shop['reading'] = fields['name']
                for k in needed:
                    value = fields[k]
                    require(isinstance(value, str) and value.strip() and '<' not in value
                            and '://' not in value, label)
                require(len(fields['intro']) <= 90 and shop.get('reading'), label)
                code = 'zh' if lang == 'zh-Hant' else lang
                shop.setdefault('world', {})[code] = {k: fields[k] for k in needed if k != 'name'}
                local = shop['world'][code]
                if n in HOLIDAY:
                    local['holidayIntro'] = HOLIDAY[n][pos]
                if n in {55, 66, 160, 169, 205} and code == 'en':
                    local['regularNote'] = local.pop('note')
        require(seen == keys.keys(), lang)
    # 利用条件の時刻は通常営業時間とは別。年末年始にも表示する。
    with (ROOT / 'visit.csv').open(encoding='utf-8') as f:
        for num, name, notice in csv.reader(f):
            shop = shops[keys[int(num)]]
            require(shop['name'] == name and notice and 'visit' not in shop, num)
            shop['visit'] = notice
    for n in HELD:
        del shops[keys[n]]

# 日別表が優先される期間の短い見出し。通常の時刻は期間外だけにする。
HOLIDAY = {
    55: ('Kawasaki · Omusubi', 'Kawasaki · 日式飯糰', 'Kawasaki · 오무스비', 'Kawasaki · Omusubi', 'Kawasaki · Omusubi'),
    370: ('Tantan noodles', '擔擔麵', '탄탄멘', 'Nouilles tantan', 'Fideos tantan'),
    376: ('Gyoza on 9F', '9樓的餃子店', '9층 교자 가게', 'Gyozas au niveau 9F', 'Gyozas en 9F'),
    377: ('Yakiniku', '日式燒肉', '야키니쿠', 'Yakiniku', 'Yakiniku'),
    390: ('Pasta and dessert', '義大利麵和甜點', '파스타와 디저트', 'Pâtes et dessert', 'Pasta y postre'),
    391: ('Buffet', '自助餐', '뷔페', 'Buffet', 'Bufé'),
    392: ('Chinese food on 8F', '8樓中餐廳', '8층 중식당', 'Cuisine chinoise au niveau 8F', 'Cocina china en 8F'),
    427: ('Breakfast bread at Kobe Station', '神戶站早餐麵包', '고베역 아침 빵', 'Pain pour le petit déjeuner à la gare de Kobe', 'Pan para desayunar en la estación de Kobe'),
    429: ('Coffee on 2F of Ebista Nishinomiya', '西宮Ebista 2樓咖啡', '에비스타 니시노미야 2층 커피', 'Café au niveau 2F d’Ebista Nishinomiya', 'Café en 2F de Ebista Nishinomiya'),
}
