"""TEXT-PACK-08 検収。引数なしは和文のみ。引数に5言語JSONLのディレクトリを指定すると全件照合（公開ファイルへの書き込みなし）。"""
import csv
import json
from collections import defaultdict
from pathlib import Path
from urllib.parse import urldefrag

ROOT = Path(__file__).resolve().parents[1]
LANGS = ('en', 'zh-Hant', 'ko', 'fr', 'es')
EXCLUDED = {319, 338, 339, 340, 342}
HELD = {79, 141}


def require(test, message):
    if not test:
        raise ValueError(message)


def identity(spot, name):
    return spot.replace('osm-wd:', 'wd-'), name


def catalog():
    folder = ROOT / 'scripts/food_shops'
    numbers = {}
    with (folder / 'numbers.csv').open(encoding='utf8') as f:
        for r in csv.DictReader(f):
            n = int(r['no'])
            k = identity(r['spot_id'], r['name'])
            require(n not in numbers.values() and n not in EXCLUDED and k not in numbers, r)
            numbers[k] = n
    shops = {}
    from food_shops.approved450 import selected
    from food_shops.selected727 import append_727
    accepted, locales = selected(folder)
    append_727(folder, accepted, locales)
    additions = {identity(r['spot_id'], r['name']) for r in accepted}
    require(len(additions) == 55 + 32 + 7 + 25 + 61, '追加店の数・重複')
    addresses = defaultdict(list)
    names = set()
    for file in sorted((ROOT / 'data/food-shops').glob('??.json')):
        for s in json.loads(file.read_text())['shops']:
            ident = identity(s['spot_id'], s['name'])
            if ident in additions:
                additions.remove(ident)
                continue  # The original pack checks 422 numbered records only.
            require(ident in numbers, '未知または重複した店')
            n = numbers[ident]
            url = urldefrag(s['url']).url.rstrip('/')
            require(n not in shops and (url, s['name']) not in names, n)
            names.add((url, s['name']))
            addresses[url].append(n)
            shops[n] = s
    require(not additions, "追加180店の欠落")
    require(set(numbers.values()) - shops.keys() == HELD, '保留2件の配布禁止')
    # 旧形式の翻訳検査でも保留行の照合は必要。配布用データには戻さない。
    for source in folder.glob('PSJ*.jsonl'):
        for raw in source.read_text().splitlines():
            s = json.loads(raw)
            n = numbers.get(identity(s['spot_id'], s['name']))
            if n in HELD:
                from build_food_shops import is_far, kept
                s["far"] = is_far(s, set(kept("far.json", [])))
                shops[n] = s
    require(len(numbers) == len(shops) == 422, '番号と店舗数')
    require(sum(n <= 300 for n in shops) == 290, '既存の店')
    pending = {65,120,126,127}
    missing = {n for n,s in shops.items() if n <= 300 and not s.get('hours')}
    require(pending <= missing and len(missing - pending) == 91, '旧保留と追加確認4店')
    shared = [sorted(v) for v in addresses.values() if len(v) > 1]
    print('店', len(shops), '聖地', len({s['spot_id'] for s in shops.values()}),
          '公式URL', len(addresses), '共有', len(shared), '組', sorted(shared))
    return shops


def read_pack(folder, shops):
    """(番号, 言語)で受け取る。hold も検査し、利用候補からは外す。"""
    candidates = {}
    original = {n for n in shops if n <= 300}
    expected = None
    for lang in LANGS:
        seen = set()
        intros = set()
        for line, raw in enumerate((folder / (lang + '.jsonl')).read_text().splitlines(), 1):
            r = json.loads(raw)
            n = r['no']
            where = f'{lang} 行{line} 番号{n}'
            require(type(n) is int and n in shops and n not in seen and r['lang'] == lang, where)
            seen.add(n)
            s = shops[n]
            require(identity(r['spot_id'], r['name_ja']) == identity(s['spot_id'], s['name'])
                    and r['url'] == s['url'] and r['far'] is bool(s.get('far')), where)
            fields = r['fields']
            require(isinstance(fields, dict) and {'intro', 'dish', 'description'} <= set(fields) <= {
                'intro', 'dish', 'description', 'name', 'name_basis', 'name_gloss', 'note'
            }, where)
            for value in fields.values():
                require(isinstance(value, str) and value.strip() and '<' not in value
                        and '://' not in value, where)
            intro = fields['intro'].strip()
            require(len(intro) <= 90 and intro not in intros, where)
            intros.add(intro)
            require(r['review'] in ('candidate', 'hold') and (n not in HELD or r['review'] == 'hold'), where)
            if r['review'] == 'candidate':
                candidates[n, lang] = fields
        if expected is None:
            expected = seen
        require(seen == expected and (seen == original or seen == shops.keys()), lang + ' 番号集合')
    return candidates


if __name__ == '__main__':
    import argparse
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path, nargs='?')
    args = parser.parse_args()
    data = catalog()
    if args.folder:
        print('保留を除く候補', len(read_pack(args.folder, data)))
