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
    notes=p.get('visitNotes')
    if notes:
        assert len(notes)==6 and all(notes)
        extra=translations[key(row)]
        for loc,note in zip(extra['world'].values(),notes[1:]):
            loc['note']=note
        if p['no']==890:
            extra['hours']=notes[0]
        else:
            extra['visit']=notes[0]
            extra['days_source']=[p['url']]
        if 'closedDates' in p:
            assert p['no']==770
            extra['days']={day:[0] for day in p['closedDates']}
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
        assert not {'walk_min','price'}&r.keys()
        for field in ['days','hours','visit','days_source']:
            assert r.get(field)==v.get(field)
    by_no={x['research_no']:seen[key(x)] for x in inputs}
    assert '유자코쇼' in by_no[630]['world']['ko']['intro']
    assert '加賀麩' in by_no[690]['world']['ko']['intro']
    assert '肥後よかモン市場' in by_no[930]['world']['zh']['intro']
    assert by_no[664]['why'].startswith('宮城の野菜')
    assert '土日祝10:30' in by_no[890]['hours']
    assert by_no[770]['days']=={d:[0] for d in ('2026-12-31','2027-01-01','2027-01-02','2027-01-03')}
    assert '要確認' in by_no[786]['visit'] and 'days' not in by_no[786]
    assert all(loc.get('note') for i in [770,786,890] for loc in by_no[i]['world'].values())
print('420 unchanged + 55 verified, 5 translations each, edition',idx['edition'])
