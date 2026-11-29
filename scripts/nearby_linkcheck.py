#!/usr/bin/env python3
"""近くのお店の公式サイトのリンクを確かめる(週1回、nearby-linkcheck.yml)。
結果は data/nearby-linkcheck.json。つながらないものがあれば終了コード1(Actionsが失敗表示になる)。"""
import json, os, sys, urllib.request, datetime
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'scripts'))
from nearby_src import N
UA = {'User-Agent': 'Mozilla/5.0 (compatible; JapanPowerSpotJourney-linkcheck/1.0)'}
res, bad = {}, []
for shops in N.values():
    for s in shops:
        u = s['url']
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30) as r:
                code = r.status
        except urllib.error.HTTPError as e:
            code = e.code
        except Exception as e:
            code = str(e)[:80]
        res[s['ja']] = {'url': u, 'status': code}
        # 403/418/429/503 はロボット除けのことが多いので「要目視」に。404/410 とつながらないものを「切れ」とする
        if not isinstance(code, int) or code in (404, 410): bad.append(s['ja'])
        print(code, s['ja'], u)
json.dump({'checked': datetime.date.today().isoformat(), 'bad': bad, 'links': res},
          open(os.path.join(ROOT, 'data/nearby-linkcheck.json'), 'w'), ensure_ascii=False, indent=1)
sys.exit(1 if bad else 0)
