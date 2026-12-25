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
  *運用331.csv GPTの絵と名物の対応。「種類の例」の品だけ絵を出し、「料理名と短文を優先」の品は絵なしにする。
  *.zip/png   GPTの料理の絵(PSJ-FOOD-ART-01)。zip の中の png/NN.png を小さな webp に直して置く(描き変えない)。
出る物: data/food-shops/index.json と NN.json(県ごと)、assets/img/food/art/NN.webp
"""
import argparse, csv, datetime, glob, io, json, os, re, subprocess, sys, zipfile
from urllib.parse import urlsplit

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SRC = os.path.join(ROOT, 'scripts/food_shops')
OUT = os.path.join(ROOT, 'data/food-shops')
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


def take_in(folder, replace=False):
    os.makedirs(SRC, exist_ok=True)
    if replace:
        for path in glob.glob(os.path.join(SRC, '*.jsonl')) + [os.path.join(SRC, n) for n in ('far.json', 'walk.json')]:
            if os.path.exists(path):
                os.remove(path)
    far, walk = kept('far.json', []), kept('walk.json', {})
    for path in sorted(glob.glob(os.path.join(folder, '*.jsonl'))):
        rows = [r for _, r in lines(path)]
        ok = [r for r in rows if r.get('status') == 'ok' and r['name'] not in RULES['hold']]
        with open(os.path.join(SRC, os.path.basename(path)), 'w', encoding='utf-8') as f:
            f.writelines(json.dumps(r, ensure_ascii=False) + '\n' for r in ok)
        print(f'取り込み {os.path.basename(path)}: {len(rows)}店のうち {len(ok)}店(要確認・点検で保留の {len(rows) - len(ok)}店は入れない)')
    # 店名だけだと別の県の同名店と混ざるので、聖地IDと店名の組で覚える
    for path in glob.glob(os.path.join(folder, '*確認表.csv')):
        table = read_csv(path)
        here = {re.sub(r'^osm-wd:', 'wd-', r.get('spot_id') or r.get('サイトID')) + '|' + r['店名']: r.get('動線') or r.get('移動の扱い') or '' for r in table}
        far = sorted((set(far) - set(here)) | {k for k, v in here.items() if '別行程' in v or '足をのばして' in v})
    for path in glob.glob(os.path.join(folder, '*徒歩.csv')):
        for r in read_csv(path):
            if r['取扱'] == 'walk_min':
                walk[r['店名'] + '|' + r['参拝先']] = r['起点']
    for name, value in (('far.json', far), ('walk.json', walk)):
        with open(os.path.join(SRC, name), 'w', encoding='utf-8') as f:
            f.write(json.dumps(value, ensure_ascii=False, indent=1, sort_keys=True) + '\n')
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


def build():
    today = (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=9)).date().isoformat()
    errors, shops = [], {}
    listed, walk = set(kept('far.json', [])), kept('walk.json', {})
    for path in sorted(glob.glob(os.path.join(SRC, '*.jsonl'))):
        for n, r in lines(path):
            at = f'{os.path.basename(path)}:{n} {r.get("name")}'
            if r.get('status') != 'ok':
                continue
            # サイトのIDは Wikidata 由来だけ wd-Q…。osm-wd:Q… と書かれた原稿をそろえる
            r['spot_id'] = re.sub(r'^osm-wd:', 'wd-', r.get('spot_id') or '')
            if r['name'] in RULES['hold']:
                print(f'保留 {at}: {RULES["hold"][r["name"]]}'); continue
            bad = [k for k in ('spot', 'spot_id', 'pref', 'name', 'why', 'url', 'checked') if not r.get(k)]
            if bad:
                errors.append(f'{at}: 空の欄 {bad}'); continue
            if r['pref'] not in PREFS or r.get('kind') not in KINDS:
                errors.append(f'{at}: 県か種類が決まりと違う'); continue
            if not re.fullmatch(r'\d{4}-\d\d-\d\d', r['checked']) or r['checked'] > today:
                errors.append(f'{at}: 確かめた日が正しくない'); continue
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
            if r['name'] in RULES['no_art']:
                row['no_art'] = True
            if condition(r):
                row['condition'] = condition(r)
            shops[key] = row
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
        # 県 → 店のある名物(店の多い順)
        'dishes': {p: sorted({d for q, d in used if q == p}, key=lambda d: (-sum(d in r['dish'] and r['pref'] == p for r in rows), d))
                   for p in PREFS if any(q == p for q, _ in used)},
        'art': {p: a for p, a in art.items() if any(r['pref'] == p for r in rows)},
    }
    out = {f: '[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in p) + '\n]\n' for f, p in files.items()}
    out['index.json'] = json.dumps(index, ensure_ascii=False, separators=(',', ':')) + '\n'
    return out, rows


def main():
    a = argparse.ArgumentParser(description='参拝グルメの店データを作る')
    a.add_argument('--import', dest='folder')
    a.add_argument('--replace', action='store_true')
    a.add_argument('--check', action='store_true')
    a = a.parse_args()
    if a.folder:
        take_in(a.folder, a.replace)
    out, rows = build()
    now = {os.path.basename(p): open(p, encoding='utf-8').read() for p in glob.glob(os.path.join(OUT, '*.json'))}
    if a.check:
        sys.exit(0 if now == out else 'data/food-shops が古いです。python3 scripts/build_food_shops.py を実行してください')
    os.makedirs(OUT, exist_ok=True)
    for f in set(now) - set(out):
        os.remove(os.path.join(OUT, f))
    for f, text in out.items():
        with open(os.path.join(OUT, f), 'w', encoding='utf-8') as h:
            h.write(text)
    print(f'{len(rows)}店 / {len({r["spot_id"] for r in rows})}聖地 / {len(out) - 1}都道府県 / 足をのばして {sum("far" in r for r in rows)}店 / '
          f'条件つき {sum("condition" in r for r in rows)}店 / 徒歩の分あり {sum("walk_min" in r for r in rows)}店 / 位置あり {sum("lat" in r for r in rows)}店')


if __name__ == '__main__':
    main()
