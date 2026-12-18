# パワスポ専用の料理の絵(dot作、2×2の4品で1枚)を切り分けて取り込む(2026-12-18)
# 使い方: python3 scripts/build_psj_dish_photos.py <psj_dish_001-004.png などが入ったフォルダ>
#   1) scripts/psj_dish_orders.txt の対応表(番号→料理名)で、1枚を4品に切る(左上①右上②左下③右下④)
#   2) assets/img/food/psj/p<番号>.webp に置き、scripts/psj_photos_map.json(料理名→番号)を書く
# このあと python3 scripts/build_food_photos.py を流すと、その料理は「イメージ」札つきでこの絵になる。
# 絵は AI で作ったイメージなので、画面には必ず「イメージ」と出す(food-photos.js の 5番目の値 1)。
import glob, json, os, re, sys
from PIL import Image
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..')
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, '..', 'psj_dish')
sys.path.insert(0, HERE)
from gourmet_src import G

rows = [l.split('\t') for l in open(os.path.join(HERE, 'psj_dish_orders.txt'), encoding='utf-8').read().splitlines() if l and not l.startswith('#')]
names = {(p, x[0]) for p, v in G.items() for x in v}
bad = [r for r in rows if (r[1], r[2]) not in names]
if bad: raise SystemExit('対応表の料理名が gourmet_src.py にない: ' + repr(bad))
num = {int(n): d for n, p, d in rows}

def gutter(a, axis):
    # 真ん中あたりで一番白い線(すき間)の位置。見つからなければ真ん中
    m = a.mean(axis=axis); c = len(m) // 2
    seg = m[c - 80:c + 80]; i = int(seg.argmax())
    return c - 80 + i if seg[i] > 200 else c

out_dir = os.path.join(ROOT, 'assets/img/food/psj'); os.makedirs(out_dir, exist_ok=True)
mp = {}
for f in sorted(glob.glob(os.path.join(SRC, 'psj_dish_*.png'))):
    m = re.search(r'psj_dish_(\d+)-(\d+)\.png$', f)
    if not m: continue
    first = int(m.group(1))
    im = Image.open(f).convert('RGB'); a = np.asarray(im.convert('L')).astype(float)
    W, H = im.size; gx = gutter(a, 0); gy = gutter(a, 1); pad = 6
    boxes = [(0, 0, gx - pad, gy - pad), (gx + pad, 0, W, gy - pad), (0, gy + pad, gx - pad, H), (gx + pad, gy + pad, W, H)]
    for k, b in enumerate(boxes):
        n = first + k
        if n not in num: continue
        t = im.crop(b); t.thumbnail((480, 360)); t.save(os.path.join(out_dir, f'p{n}.webp'), 'WEBP', quality=78, method=6)
        mp[num[n]] = n
miss = [d for n, d in num.items() if d not in mp]
if miss: print('絵がまだない料理:', miss)
json.dump(dict(sorted(mp.items(), key=lambda x: x[1])), open(os.path.join(HERE, 'psj_photos_map.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(len(mp), 'dishes use パワスポの料理の絵')
