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
    add_reviews(shops, keys)
    apply_visit_translations(shops, keys)
    apply_clarifications(shops, keys)
    for line in (ROOT / 'regular89.psv').read_text(encoding='utf-8').splitlines():
        no, *labels = line.split('|')
        require(len(labels) == 5 and all(labels), no)
        for code, label in zip(('en','zh','ko','fr','es'), labels):
            shops[keys[int(no)]]['world'][code]['hours89'] = label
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

def add_reviews(shops, keys):
    """2026-12-26。日付や支店を特定できない条件を通常営業に流用しない。"""
    import re
    from urllib.parse import urlsplit
    seen = set()
    for line in (ROOT / 'reviews' / 'review70.jsonl').read_text(encoding='utf-8').splitlines():
        review = json.loads(line)
        n = review['id']
        require(n not in seen and n not in HELD and keys[n][1] == review['name'], n)
        seen.add(n)
        shop = shops[keys[n]]
        refs = review['refs']
        require(not review['facts'] or refs, n)
        for u in refs:
            p = urlsplit(u)
            require(p.scheme in ('http','https') and p.hostname and not p.username and
                    not re.search(r'(?:^|\.)(?:gnavi\.co\.jp|gorp\.jp|tabelog\.com|hotpepper\.jp)$',p.hostname), n)
        # Reuse the same source list for all six locales.
        shop['review'] = {'facts':review['facts'], 'refs':list(dict.fromkeys(refs))}
        # 203は富山大和の2026年末の全館休業表と、つな八富山店の元日欄が一致。
        # 曜日がずれた店舗PDFから開店・閉店時刻は補わない。
        if n in (94, 318, 412):
            if n in (94,318):
                shop.pop('days', None)
                shop.pop('days_source', None)
            else:
                for day in ('2027-01-02','2027-01-03'):
                    shop.get('days', {}).pop(day, None)
        if n == 279:
            # 注文締切は店と館で異なるので共通する営業時間に限る。
            shop['hours'] = '11:00～21:00'
        if n in (65,120,126,127,412):
            shop.pop('hours', None)
            shop.pop('reserve_url', None)
        if n in (65,126,127,412):
            shop.pop('tip', None)
            shop.pop('tip_full', None)
        if n in (126,127):
            for key in ('lat','lon','walk_min','straight_m','walk_from'):
                shop.pop(key, None)
        if n in (94,126,127,412):
            shop.pop('visit', None)
            for local in shop['world'].values():
                local.pop('note', None)
                local.pop('regularNote', None)
        if n in (157,158) and review['facts']:
            shop['closed'] = '水曜'
        if n == 126:
            shop['why'] = '季節の天ぷらと手打ちそば。所在地・営業は店に確認。'
            for local in shop['world'].values():
                local.pop('description',None)
        if n == 412:
            shop['why'] = '豊国神社の参拝後に。年始の営業時間は店に確認。'
        if n in (364,365,413,251) and review['facts']:
            shop['closed'] = {413:'日曜・祝日',251:'火曜'}.get(n,'水曜')
        if n in (164,297,94,120,126,127,203,207,318,411,412,65,315,47,231):
            shop['review']['ask'] = True
        if n == 94:
            # The source picture has no year. Replace both note and description.
            labels = {
                'en':'Reserve kaiseki by phone at least 3 days ahead. Weekend and holiday lunches: only the ¥16,500 tax-inclusive kaiseki course can be booked, plus 10% service. This does not apply to hitsumabushi. Confirm New Year dates.',
                'zh':'懷石料理須至少提前3天電話預約。週末及假日午餐僅可預約含稅16,500日圓的懷石套餐，另加10%服務費。鰻魚飯三吃不適用。年末年初日期請洽店家。',
                'ko':'가이세키는 최소 3일 전 전화 예약. 주말과 공휴일 점심 예약은 세금 포함 16,500엔 코스만 가능하며 서비스료 10% 별도. 히쓰마부시는 제외. 연말연시 일정은 매장에 확인하세요.',
                'fr':'Kaiseki sur réservation téléphonique au moins 3 jours avant. Le week-end et les jours fériés à midi, seul le menu à 16 500 ¥ TTC est réservable, plus 10 % de service. Hors hitsumabushi. Confirmez les dates du Nouvel An.',
                'es':'Reserva el kaiseki por teléfono con al menos 3 días de antelación. Al mediodía en fines de semana y festivos solo se reserva el menú de 16.500 ¥ con impuestos, más el 10 % de servicio. No se aplica al hitsumabushi. Confirma las fechas de Año Nuevo.'
            }
            for code, local in shop['world'].items():
                local['description'] = labels[code]


def apply_visit_translations(shops, keys):
    """FOOD-LANG-74 は日本語版の保留・訂正を適用した後で照合する。"""
    import re
    seen = set()
    for line in (ROOT / 'reviews' / 'lang74.jsonl').read_text(encoding='utf-8').splitlines():
        row = json.loads(line)
        n = row['no']
        root, lang, field = row['path'].split('.')
        label = (n, row['path'])
        require(label not in seen and root == 'world' and lang in ('en', 'zh', 'ko', 'fr', 'es')
                and field in ('description', 'note'), label)
        seen.add(label)
        require(keys[n] == (row['spot_id'], row['name_ja']) and n not in HELD, label)
        shop = shops[keys[n]]
        local = shop['world'][lang]
        before, after = row['before'], row['after']
        require(isinstance(before, str) and isinstance(after, str) and after.strip()
                and '://' not in after and not re.search(r'<[a-zA-Z/]', after), label)
        current = local.get(field, '')
        # 再実行は何もしない。新しい原稿との競合なら生成前に止める。
        if current == after:
            continue
        require(current == before, (label, 'before differs'))
        if re.search(r'\d:\d\d', after):
            # 通常時刻のある補足だけ年末年始は詳細の折りたたみへ移す。
            # 250、296の英語は旧案内を置換する差分なので旧文を戻さない。
            prefix = before if after.startswith(before) else after.partition(' Regular hours')[0]
            require(shop.get('review') and after.startswith(prefix) and prefix != after, label)
            local['holiday' + field.title()] = prefix
        local[field] = after


def apply_clarifications(shops, keys):
    """元の納品ファイルを保ち、照合済みの欄だけを最終案に替える。"""
    seen = set()
    for line in (ROOT / 'reviews' / 'clarify92.jsonl').read_text(encoding='utf-8').splitlines():
        row = json.loads(line)
        n, lang, field = row['no'], row['lang'], row['field']
        label = (n, lang, field)
        require(label not in seen and keys[n] == (row['spot_id'], row['name']), label)
        seen.add(label)
        shop = shops[keys[n]]
        require(field == 'tip' if lang == 'ja' else field in ('note', 'description'), label)
        dest = shop if lang == 'ja' else shop['world'][lang]
        text = row['after']
        require(text.strip() and '://' not in text and '<' not in text, label)
        require(dest.get(field) in (row['before'], text), (label, 'before differs'))
        prefix = dest.get('holiday' + field.title(), '')
        require(text.startswith(prefix), (label, 'holiday prefix'))
        dest[field] = text
