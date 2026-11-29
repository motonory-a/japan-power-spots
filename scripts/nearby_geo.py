#!/usr/bin/env python3
"""近くのお店の位置(緯度経度)を OpenStreetMap(Overpass)で調べ、data/nearby-geo.json に保存する。
GitHub Actions(nearby-geo.yml)で動かす。位置はストリートビューのボタンに使う。
各お店の osm= に店名の正規表現を書き、スポットから1.5km以内で探す。見つからなければ書かない。"""
import json, os, re, sys, urllib.parse, urllib.request
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'scripts'))
from nearby_src import N
t = open(os.path.join(ROOT, 'data/spots-osm.js'), encoding='utf-8').read()
out_p = os.path.join(ROOT, 'data/nearby-geo.json')
out = json.load(open(out_p)) if os.path.exists(out_p) else {}
UA = {'User-Agent': 'JapanPowerSpotJourney/1.0 (https://motonory-a.github.io/japan-power-spots/)'}
for q, shops in N.items():
    m = re.search(r'([\d.]+),([\d.]+),"[^"]*","[^"]*","[^"]*","[^"]*","' + q + '"', t)
    if not m: print('no spot', q); continue
    lat, lon = m.group(1), m.group(2)
    for s in shops:
        if s['ja'] in out or not s.get('osm'): continue
        ql = '[out:json][timeout:25];nwr(around:1500,%s,%s)["name"~"%s"];out center 5;' % (lat, lon, s['osm'])
        req = urllib.request.Request('https://overpass-api.de/api/interpreter', data=urllib.parse.urlencode({'data': ql}).encode(), headers=UA)
        try:
            els = json.loads(urllib.request.urlopen(req, timeout=60).read()).get('elements', [])
        except Exception as e:
            print('fail', s['ja'], e); continue
        if not els: print('none', s['ja']); continue
        e = els[0]; c = e.get('center') or e
        out[s['ja']] = [round(c['lat'], 6), round(c['lon'], 6), e.get('tags', {}).get('name', '')]
        print('ok', s['ja'], out[s['ja']], len(els))
json.dump(out, open(out_p, 'w'), ensure_ascii=False, indent=1)
