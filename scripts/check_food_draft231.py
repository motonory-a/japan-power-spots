"""Non-shipping preview, run python3 scripts/check_food_draft231.py."""
import csv
import json
from pathlib import Path
import shutil
import tempfile
import build_food_shops as build
from check_food_draft186 import key, norm

src=Path(build.SRC)
batch=src/'drafts'/'b231'
checked=[]
for f in sorted(batch.glob('*.csv')):
    with f.open() as rows:
        chunk=list(csv.DictReader(rows))
        assert len(chunk)==26
        checked.extend(chunk)
assert len({int(s['調査番号']) for s in checked})==len(checked)==156
selected=[json.loads(s) for s in (batch/'selected.jsonl').read_text().splitlines()]
assert [s['research_no'] for s in selected]==[int(s['調査番号']) for s in checked if s['判断']=='下書き']==[699,782,794,807,995]
drafts=[json.loads(s) for f in sorted((src/'drafts'/'a186').glob('*.jsonl')) for s in f.read_text().splitlines()]
assert drafts[1]['name']=='赤福 宇治山田駅売店'
assert all(len(s['source'])>=2 and s['tip'] for s in drafts[:2])
drafts+=selected
assert len({s['research_no'] for s in drafts}-{932,942,963})==len(drafts)==55
original={key(r):r for f in Path(build.OUT).glob('??.json') for r in json.loads(f.read_text())['shops']}
names={norm(r['name']) for r in original.values()}
for d in drafts:
    assert norm(d['name']) not in names and d['status']=='candidate'
    names.add(norm(d['name']))
    assert not {'price','hours','closed','walk_min','days'} & d.keys()
with tempfile.TemporaryDirectory() as tmp:
    copy=Path(tmp)/'food_shops'
    shutil.copytree(src,copy)
    build.SRC=str(copy)
    (copy/'simulated.jsonl').write_text(''.join(json.dumps(dict(r,status='ok'))+'\n' for r in drafts))
    _,rows,_=build.build()
    preview={key(r):r for r in rows}
    assert len(preview)==len(original)+55==475
    assert all(r==preview[k] for k,r in original.items())
    assert all(preview[key(r)]['why']==r['why'] for r in drafts)
    print('156 reviewed, 420 unchanged + 50 + 5 in memory')
