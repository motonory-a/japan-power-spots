#!/usr/bin/env python3
"""scripts/nearby_src.py から data/nearby.js を作る。
写真:pics の nr-… は ig/src/<名>.jpg(Commons、.json に作者とライセンス)か ig/ai/<名>.jpg(AIのイメージ画像)。
assets/img/nearby/ に 640px の jpg と webp を置く。位置は data/nearby-geo.json(nearby_geo.py が作る)。"""
import json, os, sys
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'scripts'))
from nearby_src import N, CHECKED, LIVE
from nearby_i18n import TX, FACTS, UI
OUT = os.path.join(ROOT, 'assets/img/nearby'); os.makedirs(OUT, exist_ok=True)
gp = os.path.join(ROOT, 'data/nearby-geo.json')
GEO = json.load(open(gp, encoding='utf-8')) if os.path.exists(gp) else {}
CAP = {'nr-shichimiya2': 'Old postcard of the shop',
       'nr-mitarashi': 'Typical mitarashi dango, not from this shop',
       'nr-yakigaki': 'Grilled oysters on Miyajima, not necessarily this shop',
       'nr-fujiiya': "Fujiiya's momiji manju"}
def pic(k):
    src = os.path.join(ROOT, 'ig/src', k + '.jpg'); ai = os.path.join(ROOT, 'ig/ai', k + '.jpg')
    if os.path.exists(src):
        info = json.load(open(src[:-4] + '.json', encoding='utf-8')); f = src
        d = {'artist': info['artist'][:60], 'license': info['license'], 'page': info['page']}
    elif os.path.exists(ai):
        f = ai; d = {'ai': True}
    else:
        print('写真なし', k); return None
    im = Image.open(f).convert('RGB'); im.thumbnail((640, 640))
    im.save(os.path.join(OUT, k + '.jpg'), quality=82, optimize=True)
    im.save(os.path.join(OUT, k + '.webp'), quality=78)
    if k in CAP: d['cap'] = CAP[k]
    d.update(f='assets/img/nearby/' + k, w=im.width, h=im.height)
    return d
spots = {}
for q, shops in N.items():
    L = []
    for s in shops:
        s = dict(s); s.pop('osm', None)
        s['pics'] = [p for p in (pic(k) for k in s.get('pics', [])) if p]
        if s['ja'] in GEO: s['geo'] = GEO[s['ja']][:2]
        tx = TX.get(s['ja'])
        if tx:
            s['t'] = {l: {'name': v[0], 'note': v[1], 'facts': [FACTS.get(f, {}).get(l, f) for f in (s.get('facts') or {}).values()]} for l, v in tx.items()}
        else:
            print('訳なし', s['ja'])
        L.append(s)
    spots[q] = L
data = {'checked': CHECKED, 'live': LIVE, 'ui': UI, 'spots': spots}
open(os.path.join(ROOT, 'data/nearby.js'), 'w', encoding='utf-8').write(
    '// 近くのお店(scripts/build_nearby.py が scripts/nearby_src.py から作る)\nvar NEARBY = ' + json.dumps(data, ensure_ascii=False) + ';\nif (typeof module !== "undefined") module.exports = NEARBY;\n')
print('ok', sum(len(v) for v in spots.values()), '軒')
