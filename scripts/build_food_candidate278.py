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
    assert len(p['translations'])==5 and (p['reading'] or p['no'] in {949,975}) and all(0<len(t)<=90 for t in p['translations'])
    translations[key(row)]=dict(reading=p['reading'], world={k:{'intro':v} for k,v in zip(['en','zh','ko','fr','es'],p['translations'])})
    extra=translations[key(row)]
    notes=p.get('notes651')
    if notes:
        assert len(notes)==6 and all(notes)
        extra['visit']=notes[0]
        for locale, note in zip(extra['world'].values(), notes[1:]):
            locale['note']=note
    if p['no'] in (949,975):
        assert not p['reading'] and notes and '読みは未確認' in notes[0]
    if p.get('calendar651'):
        extra['days']=p['calendar651']
        extra['days_source']=list(dict.fromkeys([p['url'],p.get('calendarSource',p['url'])]))
    if p['no'] in (766,780,782,783,786,789,794,797,801,802,804,807,810,811,798):
        extra['closed']=notes[0]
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
        assert not {'hours','walk_min','price'}&r.keys()
        assert all(r.get(field)==value for field,value in v.items())
    # Regression checks for FOOD-CHECK-628. The holiday table takes precedence over normal closures.
    by_no={p['no']:seen[key(row)] for row,p in zip(inputs,proof)}
    market=[s for s in by_no.values() if 'hirome.co.jp' in s['url']]
    assert len(market)==11 and all(s['days']['2027-01-01']==[0] for s in market)
    assert all(by_no[770]['days'][d]==[0] for d in ['2026-12-31','2027-01-02','2027-01-03'])
    assert by_no[780]['days']['2026-12-29'][0]==1
    assert by_no[804]['days']['2027-01-10']==[0] and '2027-01-11' not in by_no[804]['days']
    assert '2027-01-11' not in by_no[786]['days'] and by_no[786]['days']['2027-01-12']==[0]
    assert '12〜15' in by_no[798]['visit'] and '肥後よかモン市場1F' in by_no[938]['tip']
    assert '밀기울' not in by_no[690]['world']['ko']['intro']
    assert sum(s.get('checked')=='2026-12-29' for s in by_no.values())==26
print('420 unchanged + 55 verified, 5 translations each, edition',idx['edition'])
