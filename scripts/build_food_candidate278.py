"""Build one isolated distribution bundle from the integrated sources. Never write the public tree."""
from pathlib import Path
from zipfile import ZipInfo, ZipFile, ZIP_DEFLATED
import argparse, datetime, io, json, re
import build_food_shops as build
from check_food_draft186 import key,norm

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--check', action='store_true', help='test the bundle without writing a ZIP')
args = parser.parse_args()
if not __debug__:
    parser.error("Run without -O so all verification checks are enabled")
root=Path(build.ROOT)
src=Path(build.SRC)
from food_shops.approved450 import selected
inputs,translations=selected(src)
assert len(inputs) == len(translations) == 55
original = set(translations)
# The curated files add 32 shops (727), 7 shops (773) 25 shops (1105) and 61 shops (1123).
if (src / 'selected727.py').is_file():
    from food_shops.selected727 import append_727
    append_727(src, inputs, translations)
    assert len(inputs) == len(translations) == 55 + 32 + 7 + 25 + 61
prior={key(r):r for r in build.build(include_selected=False)[1]}
assert len(prior)==420
assert not {norm(r['name']) for r in inputs} & {norm(r['name']) for r in prior.values()}
out,shops,edition=build.build()
expected = set(prior) | set(translations)
source_rows = {key(r): r for r in inputs}
assert len(shops) == len(expected) == 420 + len(inputs)
today = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).date().isoformat()
calendar, errors = build.read_days({key(r): r for r in shops}, today)
assert not errors, errors

def check_calendar(k, row, extra):
    # Read the holiday table independently of the ZIP. Overrides only affect their own dates.
    table = calendar.get(k, {})
    states = {d: [build.DAY_CODE[v['state']]] + ([v['hours']] if v['hours'] else [])
              for d, v in table.items()}
    sources = [re.sub(r'\?doing_wp_cron=[\d.]+$', '', v['source']) for v in table.values()]
    states.update(extra.get('days', {}))
    sources.extend(extra.get('days_source', []))
    assert row.get('days') == (states or None), (k, 'days')
    assert row.get('days_source') == (list(dict.fromkeys(sources)) or None), (k, 'days_source')

bundle=root/'ai-reports/codex/FOOD-932-278.zip'
buffer = io.BytesIO()
with ZipFile(buffer,'w') as z:
    for name,data in sorted(out.items()):
        z.writestr(ZipInfo('data/food-shops/'+name),data,compress_type=ZIP_DEFLATED)
    z.writestr(ZipInfo('assets/js/psj-food/edition.mjs'),edition)
with ZipFile(buffer) as z:
    assert not z.testzip()
    idx=json.loads(z.read('data/food-shops/index.json'))
    assert idx['count']==len(expected)
    seen={}
    for f in idx['prefs'].values():
        part=json.loads(z.read('data/food-shops/'+f['file']))
        assert part['edition']==idx['edition']
        for shop in part['shops']:
            assert key(shop) not in seen
            seen[key(shop)]=shop
    assert set(seen)==expected and all(seen[k]==v for k,v in prior.items())
    for k,v in translations.items():
        r=seen[k]
        assert r['world'] == v['world'] and r.get('reading') == v.get('reading')
        assert r.get('visit') == v.get('visit')
        if k in original:
            assert not {'walk_min','price'} & r.keys()
            assert r.get('hours') == v.get('hours')
        else:
            assert r.get('hours') == source_rows[k]['hours']
        check_calendar(k, r, v)
    by_no={x['research_no']:seen[key(x)] for x in inputs[:55]}
    assert '유자코쇼' in by_no[630]['world']['ko']['intro']
    assert '加賀麩' in by_no[690]['world']['ko']['intro']
    assert '肥後よかモン市場' in by_no[930]['world']['zh']['intro']
    assert by_no[664]['why'].startswith('宮城の野菜')
    assert '土日祝10:30' in by_no[890]['hours']
    assert all(by_no[770]['days'][d] == [0] for d in ('2026-12-31','2027-01-01','2027-01-02','2027-01-03'))
    assert '未確認' in by_no[786]['visit'] and by_no[786]['days']=={'2027-01-01':[0]}
    assert sum(sum(day <= '2027-01-03' for day in by_no[i]['days']) for i in (747,752,753,754,766,770,773,778,780,782,783))==77
    for i in (810,811): assert by_no[i]['days']['2027-01-24']==[0]
    assert by_no[839]['days']['2027-01-12']==[0]
    for i in (890,949,950,957,994,995): assert by_no[i]['days']['2027-01-01']==[0]
    for i in (890,994,995): assert by_no[i]['days']['2026-12-31']==[1,'11:00–20:00' if i==890 else '11:00–15:00']
    assert by_no[995]['days']['2027-01-02']==[1,'11:00–22:00']
    assert by_no[789]['tip']=='道後湯之町'
    for i,start in [(668,'15:00'),(766,'15:00'),(780,'14:00'),(783,'15:00')]:
        assert all(start in text and '17:00' in text for text in [by_no[i]['visit'],*[v['note'] for v in by_no[i]['world'].values()]])
    assert all(v['note'] for v in by_no[754]['world'].values())
    assert all(loc.get('regularNote' if i==890 else 'note') for i in [770,786,890] for loc in by_no[i]['world'].values())
if not args.check:
    bundle.parent.mkdir(exist_ok=True,parents=True)
    bundle.write_bytes(buffer.getvalue())
print(f'420 unchanged + {len(inputs)} verified, 5 translations each, edition',idx['edition'])
