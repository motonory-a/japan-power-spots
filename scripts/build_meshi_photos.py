# めし娘(motonory-a/meshimusume369)の料理の絵を、パワスポのご当地グルメに取り込む(2026-12-16 代表の決定)
# 使い方: python3 scripts/build_meshi_photos.py ../meshimusume369
#   1) 同じ都道府県で同じ料理を対応づけ、scripts/meshi_photos_map.json に書く
#   2) 絵を小さくして assets/img/food/meshi/m<番号>.webp に置く
# このあと python3 scripts/build_food_photos.py を流すと、対応した料理は Wikimedia の写真の代わりにこの絵になる。
# めし娘の絵は AI で作ったイメージなので、画面には必ず「イメージ」と出す(food-photos.js の 5番目の値 1)。
import json, os, re, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..')
MESHI = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, '..', 'meshimusume369'))
sys.path.insert(0, HERE)
from gourmet_src import G

# 名前が似ていても別の料理なので使わないもの(都道府県, パワスポの料理名)
EXCLUDE = {('青森県', 'けの汁'), ('埼玉県', 'フライ'), ('静岡県', 'わさび漬け'), ('長崎県', '角煮'), ('愛媛県', '鯛めし')}

def norm(s): return re.sub(r'[・ 　の]', '', s)

meshi = json.loads(re.sub(r'^window\.MESHI=', '', open(os.path.join(MESHI, 'data/meshi.js'), encoding='utf-8').read().strip().rstrip(';')))
mp = {}
for pref, dishes in G.items():
    for d in dishes:
        name = d[0]
        if (pref, name) in EXCLUDE or name in mp: continue
        n = norm(name)
        cand = [m for m in meshi if m['pref'] == pref and (norm(m['dish']) == n or n in norm(m['dish']) or norm(m['dish']) in n)]
        if not cand: continue
        best = next((m for m in cand if norm(m['dish']) == n), cand[0])
        src = os.path.join(MESHI, 'img/dish', f"{best['n']}.webp")
        if os.path.exists(src): mp[name] = best['n']

out_dir = os.path.join(ROOT, 'assets/img/food/meshi'); os.makedirs(out_dir, exist_ok=True)
for name, n in mp.items():
    dst = os.path.join(out_dir, f'm{n}.webp'); src = os.path.join(MESHI, 'img/dish', f'{n}.webp')
    if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src): continue
    im = Image.open(src).convert('RGB'); im.thumbnail((480, 360)); im.save(dst, 'WEBP', quality=78, method=6)
json.dump(dict(sorted(mp.items(), key=lambda x: x[1])), open(os.path.join(HERE, 'meshi_photos_map.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(len(mp), 'dishes use めし娘 pictures')
