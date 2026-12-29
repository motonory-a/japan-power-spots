"""参拝グルメの店データ(質の層)を作る。

  python3 scripts/build_food_shops.py --import <届いたフォルダ>   … 取り込み+作り直し
  python3 scripts/build_food_shops.py                              … 作り直しだけ
  python3 scripts/build_food_shops.py --check                      … 今のファイルが最新か見るだけ

<届いたフォルダ> に置く物(どれも無ければ飛ばす):
  *.jsonl     1行1店・計画書の29キー。同じファイル名は差し替え、新しい名前は追加。
              --replace を付けると、前に取り込んだ jsonl を全部消してから入れる(版が丸ごと替わった時)。
              status が ok の行だけを scripts/food_shops/ に写す(check の行はリポジトリに入れない)。
  *確認表.csv 「動線」(前の版は「移動の扱い」)が別行程の店を「足をのばして」に分ける。
  *徒歩.csv   聖地から店への徒歩の分の起点。ここに起点のある店だけ分を出す(駅からの分は使わない)。
  *日別.csv   年末年始の日ごとの営業(通番・spot_id・店名・日付・状態・時刻・出典・確認日)。scripts/food_shops/days/ に写す。
              同じ店・同じ日は、名前の順で後のファイルが勝つ(99_ は、店の休み欄などで分かっている分の補い)。
  *運用331.csv GPTの絵と名物の対応。「種類の例」の品だけ絵を出し、「料理名と短文を優先」の品は絵なしにする。
  *.zip/png   GPTの料理の絵(PSJ-FOOD-ART-01)。zip の中の png/NN.png を小さな webp に直して置く(描き変えない)。
出る物: data/food-shops/index.json と NN.json(県ごと)、assets/img/food/art/NN.webp
"""
import argparse, csv, datetime, glob, hashlib, io, json, os, re, subprocess, sys, zipfile
from urllib.parse import urlsplit

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SRC = os.path.join(ROOT, 'scripts/food_shops')
OUT = os.path.join(ROOT, 'data/food-shops')
EDITION = os.path.join(ROOT, 'assets/js/psj-food/edition.mjs')
ART = os.path.join(ROOT, 'assets/img/food/art')
KINDS = {'meal', 'cafe', 'sweets', 'bakery', 'sake', 'market', 'souvenir'}
TIMES = ['morning', 'lunch', 'snack', 'dinner']
FLAGS = ['solo', 'kids', 'wheelchair', 'veg', 'english_menu', 'chain']
# 口コミ・予約サイト・地図サービスは根拠にも行き先にも使わない
BANNED = re.compile(r'(^|\.)(tabelog|hotpepper|gnavi|retty|ikyu|ozmall|toreta|tablecheck|tripadvisor|yelp|ameblo|instagram|facebook)\.|(^|\.)google\.|(^|\.)goo\.gl$')
PREFS = ['北海道', '青森県', '岩手県', '宮城県', '秋田県', '山形県', '福島県', '茨城県', '栃木県', '群馬県', '埼玉県', '千葉県', '東京都', '神奈川県',
         '新潟県', '富山県', '石川県', '福井県', '山梨県', '長野県', '岐阜県', '静岡県', '愛知県', '三重県', '滋賀県', '京都府', '大阪府', '兵庫県', '奈良県',
         '和歌山県', '鳥取県', '島根県', '岡山県', '広島県', '山口県', '徳島県', '香川県', '愛媛県', '高知県', '福岡県', '佐賀県', '長崎県', '熊本県', '大分県',
         '宮崎県', '鹿児島県', '沖縄県']


# 飲食のほかの使い方。画面では店の種類の代わりに出す
USES = {'持ち帰り': 'takeout', '物販': 'goods', '夜のバー': 'bar'}
STATES = {'営業': 'open', '通常営業': 'open', '通常': 'open', '特別営業': 'open', '短縮': 'open', '短縮営業': 'open', '時間変更': 'open', '販売のみ': 'open', '一部営業': 'open',
          '短縮予定': 'plan', '短縮の予定': 'plan', '営業予定': 'plan',
          '館の予定': 'hall', '施設の予定': 'hall', '施設の予定・個店は未確認': 'hall', '館の予定・店は未確認': 'hall', '館のみ確認': 'hall',
          '受渡のみ': 'pickup', '予約受渡のみ': 'pickup', '予約品の受け渡しのみ': 'pickup',
          '休業': 'closed', '休み': 'closed', '休館': 'closed', '定休': 'closed', '定休日': 'closed', '未確認': '', '公式で未確認': '', '不明': '', '公式で確認': '', '': ''}

# 時刻の言葉から分かる、店の営業時刻ではない行。館・区画・階だけの時刻と、予約品の受け渡しだけの日
HALL = re.compile(r'区画|館の|館基本|館通常|館短縮|全館枠|モール枠|変更店一覧の対象外|階(?:の)?(?:基本枠|通常枠|枠|物販)|（\d+階）|レストラン枠|うまいもん処|（道の駅）|フードコート')
PICKUP = re.compile(r'受(?:け)?(?:渡し?|取り?)(?:のみ|だけ)')
# 営業でも、昼の食事には使えない日(夜の図だけ・前夜からの分だけ・売店だけ・朝食だけ)
LIMITED = re.compile(r'営業図(?:に)?掲載|終夜分のみ|(?:販売|売店|物販|朝食)(?:のみ|だけ)|昼夜は別途確認|日中(?:は)?未確認')
DAY_CODE = {'closed': 0, 'open': 1, 'plan': 1, 'hall': 2, 'pickup': 3, 'limited': 4}

# 営業の時刻と読める言葉(「2時間」「一時間後」は除く)。年末年始の期間中は、これを含む文を画面に出さない
CLOCK = re.compile(r'\d{1,2}\s*[:：]\s*\d{2}|(?:\d{1,2}|[一二三四五六七八九十]+)\s*時(?!間)')


def without_clock(text):
    return ''.join(t for t in re.findall(r'[^。]+。?', text) if not CLOCK.search(t)).strip()


def day_state(r):
    """日別の1行の扱い。知らない言葉は KeyError。未確認は ''。"""
    state, hours = STATES[(r.get('状態') or '').strip()], (r.get('時刻') or '').strip()
    if state == 'closed':
        return state
    if state in ('open', 'plan') and PICKUP.search(hours):
        return 'pickup'
    # 状態が未確認でも、館の予定だけは分かっている行は「館の予定」として残す
    if HALL.search(hours) or state == 'hall':
        return 'hall'
    return 'limited' if state == 'open' and (LIMITED.search(hours) or (r.get('状態') or '').strip() == '販売のみ') else state


def day_key(r):
    m = re.fullmatch(r'(\d{4})-(\d{1,2})-(\d{1,2})', (r.get('日付') or '').strip().replace('/', '-'))
    day = '%s-%02d-%02d' % (m[1], int(m[2]), int(m[3])) if m else ''
    return re.sub(r'^osm-wd:', 'wd-', (r.get('spot_id') or '').strip()), (r.get('店名') or '').strip(), day


def read_days(shops, today):
    """日別表。知らない言葉・無い店・正しくない日付は止める(休みを営業と読み違えないため)。"""
    days, errors = {}, []
    names = {k: s for k, s in shops.items()}
    # 99_ の補いは必ず最後(名前の順だけだと、数字は英字の表より先になって負ける)
    for path in sorted(glob.glob(os.path.join(SRC, 'days/*.csv')), key=lambda p: (os.path.basename(p).startswith('99_'), p)):
        seen = {}
        for n, r in enumerate(read_csv(path), 2):
            at = f'{os.path.basename(path)}:{n} {r.get("店名")}'
            key = (re.sub(r'^osm-wd:', 'wd-', (r.get('spot_id') or '').strip()), (r.get('店名') or '').strip())
            day, state = (r.get('日付') or '').strip().replace('/', '-'), (r.get('状態') or '').strip()
            m = re.fullmatch(r'(\d{4})-(\d{1,2})-(\d{1,2})', day)
            try:
                day = datetime.date(*map(int, m.groups())).isoformat()
            except (AttributeError, ValueError):
                errors.append(f'{at}: 日付が正しくない「{day}」'); continue
            if state not in STATES:
                errors.append(f'{at}: 状態の言葉が分からない「{state}」'); continue
            row = {'state': day_state(r), 'hours': (r.get('時刻') or '').strip(), 'source': (r.get('出典URL') or r.get('出典') or '').strip().split(' ')[0].split('｜')[0], 'checked': (r.get('確認日') or '').strip()}
            if state in ('販売のみ',) and '販売' not in row['hours']:
                row['hours'] = (row['hours'] + '（販売のみ）').strip()
            if row['state'] == 'plan' and not row['hours'].startswith('予定'):
                row['hours'] = ('予定 ' + row['hours']).strip()
            if row['state'] not in ('open', 'plan', 'limited'):
                row['hours'] = ''  # 館の時刻や受け渡しの時刻を、店の営業時刻として出さない
            if row['state'] and not re.match(r'https?://', row['source']):
                errors.append(f'{at}: 出典が無い'); continue
            if seen.get((key, day), row) != row:
                errors.append(f'{at}: 同じ日に違う行がある'); continue
            seen[(key, day)] = row
            if key not in names:
                continue  # 出していない店
            if row['state']:
                days.setdefault(key, {})[day] = row
            else:
                days.get(key, {}).pop(day, None)  # 後の表で「未確認」に戻った日
    return days, errors


def read_csv(path):
    with open(path, encoding='utf-8-sig') as f:
        return list(csv.DictReader(f))


def kept(name, default):
    path = os.path.join(SRC, name)
    return json.load(open(path, encoding='utf-8')) if os.path.exists(path) else default


def lines(path):
    with open(path, encoding='utf-8-sig') as f:
        for n, line in enumerate(f, 1):
            if line.strip():
                yield n, json.loads(line)


def save_art(name, data):
    from PIL import Image
    os.makedirs(ART, exist_ok=True)
    img = Image.open(io.BytesIO(data)).convert('RGBA')
    img.thumbnail((360, 360), Image.LANCZOS)
    img.save(os.path.join(ART, os.path.splitext(os.path.basename(name))[0] + '.webp'), quality=86, method=4)



def replace_days(name, table):
    """新しい日別表にある店・日を、前の表から除く(未確認に戻った日を、前の表の行で生き返らせない)。99_ の補いは残し、違いだけ知らせる。"""
    new = {day_key(r): r for r in table}
    for path in sorted(glob.glob(os.path.join(SRC, 'days/*.csv'))):
        old = read_csv(path)
        if os.path.basename(path).startswith('99_'):
            for r in old:
                n = new.get(day_key(r))
                if n and (n.get('状態') or '').strip() in STATES and (day_state(n) != day_state(r) or n.get('時刻') != r.get('時刻')):
                    print(f'補いと違う {"/".join(day_key(r)[1:])}: 補い「{r["状態"]} {r["時刻"]}」/ 新しい表「{n["状態"]} {n["時刻"]}」。補いを使う(要らなければ {os.path.basename(path)} の行を消す)')
        elif re.sub(r'\d+', '#', os.path.basename(path), count=1) == re.sub(r'\d+', '#', name, count=1) and os.path.basename(path) != name:
            # 同じ表の新しい号(NEWYEAR-04 → 05)は丸ごと替える。前の号の営業を1行も残さない
            os.remove(path)
            print(f'前の日別 {os.path.basename(path)}: {len(old)}行を全部はずした(新しい表に無い {sum(day_key(r) not in new for r in old)}行も)')
        elif os.path.basename(path) != name:
            rest = [r for r in old if day_key(r) not in new]
            if rest:
                with open(path, 'w', encoding='utf-8', newline='') as g:
                    w = csv.DictWriter(g, list(old[0]), lineterminator='\n')
                    w.writeheader()
                    w.writerows(rest)
            else:
                os.remove(path)
            print(f'前の日別 {os.path.basename(path)}: {len(old) - len(rest)}行を新しい表に替え、{len(rest)}行を残した')


def take_in(folder, replace=False):
    os.makedirs(SRC, exist_ok=True)
    if replace:
        for path in glob.glob(os.path.join(SRC, '*.jsonl')) + [os.path.join(SRC, n) for n in ('far.json', 'walk.json', 'gone.json', 'use.json')]:
            if os.path.exists(path):
                os.remove(path)
    far, walk, gone, use = kept('far.json', []), kept('walk.json', {}), kept('gone.json', {}), kept('use.json', {})
    for path in sorted(glob.glob(os.path.join(folder, '*.jsonl'))):
        rows = [r for _, r in lines(path)]
        ok = [r for r in rows if r.get('status') == 'ok' and r['name'] not in RULES['hold']]
        with open(os.path.join(SRC, os.path.basename(path)), 'w', encoding='utf-8') as f:
            f.writelines(json.dumps(r, ensure_ascii=False) + '\n' for r in ok)
        print(f'取り込み {os.path.basename(path)}: {len(rows)}店のうち {len(ok)}店(要確認・点検で保留の {len(rows) - len(ok)}店は入れない)')
    # 店名だけだと別の県の同名店と混ざるので、聖地IDと店名の組で覚える
    for path in glob.glob(os.path.join(folder, '*確認表.csv')):
        table = read_csv(path)
        here = {re.sub(r'^osm-wd:', 'wd-', r.get('spot_id') or r.get('サイトID')) + '|' + r['店名']: r.get('動線') or r.get('移動の扱い') or r.get('位置の根拠') or '' for r in table}
        far = sorted((set(far) - set(here)) | {k for k, v in here.items() if '別行程' in v or '足をのばして' in v})
        for r in table:
            key = re.sub(r'^osm-wd:', 'wd-', r.get('spot_id') or r.get('サイトID')) + '|'
            # 旧店名のある行は差し替え。前の店は出さない(QUALITY-03 の形)
            if r.get('旧店名') and r['旧店名'] != r['店名']:
                gone[key + r['旧店名']] = r['店名']
            if USES.get(r.get('利用区分')):
                use[key + r['店名']] = USES[r['利用区分']]
    for path in glob.glob(os.path.join(folder, '*徒歩.csv')):
        for r in read_csv(path):
            if r.get('取扱') == 'walk_min':  # 駅などからの表(別起点)には、この列が無い
                walk[r['店名'] + '|' + r['参拝先']] = r['起点']
    for name, value in (('far.json', far), ('walk.json', walk), ('gone.json', gone), ('use.json', use)):
        with open(os.path.join(SRC, name), 'w', encoding='utf-8') as f:
            f.write(json.dumps(value, ensure_ascii=False, indent=1, sort_keys=True) + '\n')
    for path in glob.glob(os.path.join(folder, '*日別.csv')):
        os.makedirs(os.path.join(SRC, 'days'), exist_ok=True)
        table = read_csv(path)
        keep = [r for r in table if (r.get('状態') or '').strip() not in STATES or day_state(r)]  # 未確認の行は写さない(書かれていない日=未確認)
        replace_days(os.path.basename(path), table)
        with open(os.path.join(SRC, 'days', os.path.basename(path)), 'w', encoding='utf-8', newline='') as g:
            w = csv.DictWriter(g, list(table[0]), lineterminator='\n')
            w.writeheader()
            w.writerows(keep)
        print(f'日別 {os.path.basename(path)}: {len(table)}行のうち、営業・休みの {len(keep)}行')
    pictures = {}
    for path in glob.glob(os.path.join(folder, '*.zip')):
        with zipfile.ZipFile(path) as z:
            for name in z.namelist():
                base = os.path.basename(name)
                if re.fullmatch(r'\d\d\.png', base):
                    pictures[base] = z.read(name)
    for path in glob.glob(os.path.join(folder, '[0-9][0-9].png')):
        with open(path, 'rb') as f:
            pictures[os.path.basename(path)] = f.read()
    for path in glob.glob(os.path.join(folder, '*運用331.csv')):
        with open(path, 'rb') as f, open(os.path.join(SRC, 'art.csv'), 'wb') as g:
            g.write(f.read())
    # 使ってよい品の絵だけを置く(使わない絵で容量を増やさない)
    wanted = {r['候補画像'] for r in art_rows() if art_allowed(r)}
    for name in sorted(set(pictures) & wanted):
        save_art(name, pictures[name])
    if pictures:
        print(f'絵 {len(pictures)}枚のうち、使ってよい品に合う {len(set(pictures) & wanted)}枚を置いた')


RULES = json.load(open(os.path.join(SRC, 'rules.json'), encoding='utf-8'))


def art_rows():
    path = os.path.join(SRC, 'art.csv')
    if not os.path.exists(path):
        return []
    with open(path, encoding='utf-8-sig') as f:
        return list(csv.DictReader(f))


def art_allowed(r):
    return r['画面での扱い'] == '種類の例'


def condition(r):
    if r['name'] in RULES['condition']:
        return RULES['condition'][r['name']]
    text = ' '.join(str(r.get(k) or '') for k in ('why', 'tip', 'hours'))
    n = re.search(r'(\d+)\s*(?:人|名)以上', text)
    if n or re.search(r'団体(?:の事前)?(?:予約)?(?:のみ|限定|だけ)|予約団体のみ', text):
        return {'type': 'group', **({'min': int(n[1])} if n else {})}
    if re.search(r'宿泊者(?:のみ|限定|だけ|専用)', text):
        return {'type': 'guest'}
    if re.search(r'(?:完全予約制|要予約のみ|予約が必要|事前予約制)', text):
        return {'type': 'reserve'}
    return None


def walk_from(r, walk):
    # 起点は徒歩の表にある物だけ。聖地の名前が頭にあれば省いて短くする
    start = walk.get(r['name'] + '|' + r['spot'], '')
    if start == r['spot']:
        return start + 'から'
    start = re.sub('^' + re.escape(r['spot']) + '[・、]?', '', start)
    return start if not start or 'から' in start else start + 'から'


def is_far(r, listed):
    text = ' '.join(str(r.get(k) or '') for k in ('why', 'tip'))
    return r['spot_id'] + '|' + r['name'] in listed or r['name'] in RULES['far'] or '徒歩圏外' in text or str(r.get('tip') or '').startswith('足をのばして')


def build(*, include_selected=True):
    extra_locales = {}
    today = (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=9)).date().isoformat()
    errors, shops = [], {}
    listed, walk, gone, use = set(kept('far.json', [])), kept('walk.json', {}), kept('gone.json', {}), kept('use.json', {})
    sources = [(path, lines(path)) for path in sorted(glob.glob(os.path.join(SRC, '*.jsonl')))]
    if include_selected:
        from food_shops.approved450 import selected
        accepted, extra_locales = selected(SRC)
        from food_shops.selected727 import append_727
        append_727(SRC, accepted, extra_locales)
        sources.append(('approved450', enumerate((dict(r,status='ok') for r in accepted), 1)))
    for path, records in sources:
        for n, r in records:
            at = f'{os.path.basename(path)}:{n} {r.get("name")}'
            if r.get('status') != 'ok':
                continue
            # サイトのIDは Wikidata 由来だけ wd-Q…。osm-wd:Q… と書かれた原稿をそろえる
            r['spot_id'] = re.sub(r'^osm-wd:', 'wd-', r.get('spot_id') or '')
            if r['name'] in RULES['hold']:
                print(f'保留 {at}: {RULES["hold"][r["name"]]}'); continue
            if r['spot_id'] + '|' + r['name'] in gone:
                continue
            bad = [k for k in ('spot', 'spot_id', 'pref', 'name', 'why', 'url', 'checked') if not r.get(k)]
            if bad:
                errors.append(f'{at}: 空の欄 {bad}'); continue
            if r['pref'] not in PREFS or r.get('kind') not in KINDS:
                errors.append(f'{at}: 県か種類が決まりと違う'); continue
            if not re.fullmatch(r'\d{4}-\d\d-\d\d', r['checked']) or r['checked'] > today:
                errors.append(f'{at}: 確かめた日が正しくない'); continue
            better = RULES['url'].get(r['spot_id'] + '|' + r['name'])
            if better:
                # http の出典も、開けると確かめた https に直す
                r['source'] = [better if u.split('://')[-1] == better.split('://')[-1] else u for u in r.get('source') or []]
                r['source'], r['url'] = [better, *r['source']], better
            links = [r['url'], *(r.get('source') or []), *([r['reserve_url']] if r.get('reserve_url') else [])]
            hosts = [urlsplit(u) for u in links]
            if not r.get('source') or any(h.scheme not in ('http', 'https') or BANNED.search(h.hostname or '') for h in hosts):
                errors.append(f'{at}: 出典が無い、または使わない決まりのサイト'); continue
            key = (r['spot_id'], r['name'])
            if key in shops and shops[key]['checked'] >= r['checked']:
                print(f'重なり {at}: 先の行を使う'); continue
            row = {k: r[k] for k in ('spot', 'spot_id', 'pref', 'name', 'name_kana', 'name_romaji', 'kind', 'why', 'tip', 'hours', 'closed', 'price',
                                     'reserve_url', 'url', 'checked', 'status', 'since', *FLAGS) if r.get(k) not in (None, '', [])}
            row['source'] = list(dict.fromkeys(r['source']))
            row['dish'] = r.get('dish') or []
            row['time'] = [t for t in TIMES if t in (r.get('time') or [])]
            if isinstance(r.get('walk_min'), int):
                start = walk_from(r, walk)
                if start:
                    row['walk_min'], row['walk_from'] = r['walk_min'], start
                else:
                    print(f'徒歩の分を出さない {at}: どこからの{r["walk_min"]}分か分からない')
            if isinstance(r.get('lat'), (int, float)) and isinstance(r.get('lon'), (int, float)) and r['lat'] and r['lon']:
                row['lat'], row['lon'] = r['lat'], r['lon']
            if is_far(r, listed):
                row['far'] = True
                row.pop('walk_min', None)
                # 画面の見出しで分けて出すので、頭の目印は消す
                row['tip'] = re.sub(r'^足をのばして[｜。]\s*', '', row.get('tip', ''))
            if r['name'] in RULES['periods']:
                row['periods'] = RULES['periods'][r['name']]
            if r['spot_id'] + '|' + r['name'] in use:
                row['use'] = use[r['spot_id'] + '|' + r['name']]
            for k in ('why', 'tip', 'closed'):
                # 時刻のある文を分ける。k は時刻なし(いつ出してもよい)、k_full は元の全文(期間の外だけで出す)
                if CLOCK.search(row.get(k, '')):
                    row[k + '_full'], row[k] = row[k], without_clock(row[k])
            if r['name'] in RULES['ask_hours']:
                row.pop('hours', None); row.pop('closed', None)  # 通常の営業の根拠が古い・合わない店は、公式の案内へ
            if r['name'] in RULES['no_art']:
                row['no_art'] = True
            if condition(r):
                row['condition'] = condition(r)
            shops[key] = row
    days, bad_days = read_days(shops, today)
    errors += bad_days
    for key, table in days.items():
        # 日付 → [0]休み / [1, 時刻]営業 / [2]館の予定だけ / [3]予約品の受け渡しだけ / [4, 時刻と断り]夜・売店・朝食だけなど。出典は店ごとにまとめる
        shops[key]['days'] = {d: [DAY_CODE[v['state']], *([v['hours']] if v['hours'] else [])] for d, v in sorted(table.items())}
        shops[key]['days_source'] = list(dict.fromkeys(re.sub(r'\?doing_wp_cron=[\d.]+$', '', v['source']) for v in table.values()))
    from food_shops.world_pack import apply
    apply(shops)
    for ident, translation in (extra_locales or {}).items():
        if 'days' in translation:
            # Retain other verified dates and their sources alongside the four closures.
            base = shops[ident]
            translation = {**translation, 'days': {**base.get('days', {}), **translation['days']},
                           'days_source': list(dict.fromkeys(base.get('days_source', []) + translation['days_source']))}
        shops[ident].update(translation)
    rows = sorted(shops.values(), key=lambda r: (PREFS.index(r['pref']), r['spot_id'], r['name']))
    asked = sorted({r['spot_id'] for r in rows})
    spots = json.loads(subprocess.run(['node', os.path.join(ROOT, 'scripts/food_shop_spots.cjs')], input=json.dumps(asked), capture_output=True, text=True, check=True).stdout)
    for r in rows:
        s = spots.get(r['spot_id'])
        if not s or s['pref'] != r['pref']:
            errors.append(f'{r["name"]}: 聖地 {r["spot_id"]} がサイトに無い、または県が違う')
    for r in rows:
        s = spots.get(r['spot_id']) or {}
        names = [n for n in (s.get('name'), *(s.get('en') or [])[:1]) if n and n != r['spot']]  # サイトの呼び名・英語名でも探せるように
        if names:
            r['spot_names'] = names
    if errors:
        sys.exit('止めました。直してから作り直してください。\n' + '\n'.join(errors))

    files = {}
    for pref in PREFS:
        part = [r for r in rows if r['pref'] == pref]
        if part:
            files[f'{PREFS.index(pref) + 1:02d}.json'] = part
    art = {}
    used = {(r['pref'], d) for r in rows for d in r['dish']}
    for a in art_rows():
        name = a['候補画像'][:2] + '.webp'
        if art_allowed(a) and os.path.exists(os.path.join(ART, name)):
            art.setdefault(a['県'], {})[a['名物']] = name
    index = {
        'checked': max((r['checked'] for r in rows), default=None), 'count': len(rows),
        'prefs': {p[0]['pref']: {'file': f, 'count': len(p)} for f, p in files.items()},
        'spots': {i: {'name': spots[i]['name'], 'pref': spots[i]['pref'], 'lat': spots[i]['lat'], 'lon': spots[i]['lon'], 'q': spots[i]['q'],
                      'en': spots[i]['en'][0] if spots[i]['en'] else '', 'count': sum(r['spot_id'] == i for r in rows)} for i in asked},
        # 店のある名物の英語名。英語の聖地ページで図鑑のデータを読まずに済ませる
        'dish_en': {d: spots['_dishes'][d] for d in sorted({d for _, d in used}) if spots['_dishes'].get(d)},
        # 県 → 店のある名物(店の多い順)
        'dishes': {p: sorted({d for q, d in used if q == p}, key=lambda d: (-sum(d in r['dish'] and r['pref'] == p for r in rows), d))
                   for p in PREFS if any(q == p for q, _ in used)},
        'art': {p: a for p, a in art.items() if any(r['pref'] == p for r in rows)},
    }
    body = {f: '[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in p) + '\n]' for f, p in files.items()}
    # 配布の版。中身が変わるたびに1つ増える番号で、画面は自分の版より古い店データ・控えを使わない(外した店を戻さないため)
    digest = hashlib.sha256(json.dumps([body, index], ensure_ascii=False, sort_keys=True).encode()).hexdigest()[:12]
    path = os.path.join(OUT, 'index.json')
    old = json.load(open(path, encoding='utf-8')) if os.path.exists(path) else {}
    edition = old.get('edition', 0) + (old.get('digest') != digest)
    index = {'edition': edition, 'digest': digest, **index}
    out = {f: '{"edition":%d,"shops":%s}\n' % (edition, text) for f, text in body.items()}
    out['index.json'] = json.dumps(index, ensure_ascii=False, separators=(',', ':')) + '\n'
    return out, rows, '// scripts/build_food_shops.py が書く。店データの配布の版(手で直さない)。\nexport default %d;\n' % edition


def main():
    a = argparse.ArgumentParser(description='参拝グルメの店データを作る')
    a.add_argument('--import', dest='folder')
    a.add_argument('--replace', action='store_true')
    a.add_argument('--check', action='store_true')
    a = a.parse_args()
    if a.folder:
        take_in(a.folder, a.replace)
    out, rows, edition = build()
    now = {os.path.basename(p): open(p, encoding='utf-8').read() for p in glob.glob(os.path.join(OUT, '*.json'))}
    if a.check and not a.folder:  # --import と一緒なら、取り込んで作り直した所まで行う(取り込みの間違いは build が止める)
        sys.exit(0 if now == out and os.path.exists(EDITION) and open(EDITION, encoding='utf-8').read() == edition else 'data/food-shops が古いです。python3 scripts/build_food_shops.py を実行してください')
    os.makedirs(OUT, exist_ok=True)
    for f in set(now) - set(out):
        os.remove(os.path.join(OUT, f))
    for f, text in out.items():
        with open(os.path.join(OUT, f), 'w', encoding='utf-8') as h:
            h.write(text)
    with open(EDITION, 'w', encoding='utf-8') as h:
        h.write(edition)
    print(f'{len(rows)}店 / {len({r["spot_id"] for r in rows})}聖地 / {len(out) - 1}都道府県 / 足をのばして {sum("far" in r for r in rows)}店 / '
          f'条件つき {sum("condition" in r for r in rows)}店 / 徒歩の分あり {sum("walk_min" in r for r in rows)}店 / 位置あり {sum("lat" in r for r in rows)}店 / 日別あり {sum("days" in r for r in rows)}店')


if __name__ == '__main__':
    main()
