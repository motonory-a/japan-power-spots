"""Build one isolated distribution bundle against #77. Never write the public tree."""
from pathlib import Path
from zipfile import ZipInfo, ZipFile, ZIP_DEFLATED
import json, re, tempfile, shutil
import build_food_shops as build
from check_food_draft186 import key,norm

root=Path(build.ROOT)
src=Path(build.SRC)
folder=src/'drafts'
rows=lambda p:[json.loads(l) for l in p.read_text().splitlines()]
proof=rows(folder/'proof278-1.jsonl')+rows(folder/'proof278-2.jsonl')
inputs=[r for p in sorted(folder.glob('a186/*.jsonl')) for r in rows(p)]
inputs+=rows(folder/'b231/selected.jsonl')
assert len(proof)==len(inputs)==len({s['research_no'] for s in inputs})==55
assert not {932,942,963}&{s['research_no'] for s in inputs}
prior={key(r):r for f in Path(build.OUT).glob('??.json') for r in json.loads(f.read_text())['shops']}
assert len(prior)==420
names={norm(s['name']) for s in prior.values()}
translations={}
for row,p in zip(inputs,proof):
    assert (row['research_no'],row['name'],row['url'],row['checked'])==(p['no'],p['name'],p['url'],p['checked'])
    assert re.search(r'\d{1,2}(:\d\d|時)',p['evidence']) and row['status']=='candidate'
    assert norm(row['name']) not in names and '岡田珈琲' not in row['name']
    names.add(norm(row['name']))
    assert len(p['translations'])==5 and p['reading'] and all(0<len(t)<=90 for t in p['translations'])
    translations[key(row)]=dict(reading=p['reading'], world={k:{'intro':v} for k,v in zip(['en','zh','ko','fr','es'],p['translations'])})
with tempfile.TemporaryDirectory() as tmp:
    work=Path(tmp)/'food_shops'
    shutil.copytree(src,work)
    build.SRC=str(work)
    (work/'candidate.jsonl').write_text(''.join(json.dumps(dict(r,status='ok'))+'\n' for r in inputs))
    out,shops,edition=build.build(translations)
assert len(shops)==475
bundle=root/'ai-reports/codex/FOOD-932-278.zip'
bundle.parent.mkdir(exist_ok=True,parents=True)
with ZipFile(bundle,'w') as z:
    for name,data in sorted(out.items()):
        z.writestr(ZipInfo('data/food-shops/'+name),data,compress_type=ZIP_DEFLATED)
    z.writestr(ZipInfo('assets/js/psj-food/edition.mjs'),edition)
with ZipFile(bundle) as z:
    assert not z.testzip()
    idx=json.loads(z.read('data/food-shops/index.json'))
    assert idx['count']==475
    seen={}
    for f in idx['prefs'].values():
        part=json.loads(z.read('data/food-shops/'+f['file']))
        assert part['edition']==idx['edition']
        for shop in part['shops']: seen[key(shop)]=shop
    assert len(seen)==475 and all(seen[k]==v for k,v in prior.items())
    for k,v in translations.items():
        r=seen[k]
        assert r['world']==v['world'] and r['reading']==v['reading']
        assert not {'hours','walk_min','days','price'}&r.keys()
print('420 unchanged + 55 verified, 5 translations each, edition',idx['edition'])
