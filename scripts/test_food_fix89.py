"""日別優先・通常欄・5言語の時刻と確認表示の再発防止。"""
from pathlib import Path
import csv
import json
import re

root = Path(__file__).resolve().parents[1]
source = root / 'scripts/food_shops'
with (source/'numbers.csv').open(encoding='utf8') as f:
    numbers = {(r['spot_id'], r['name']): int(r['no']) for r in csv.DictReader(f)}
shops = {numbers[s['spot_id'],s['name']]:s for p in (root/'data/food-shops').glob('??.json')
         for s in json.loads(p.read_text(encoding='utf8'))['shops'] if (s['spot_id'],s['name']) in numbers}
assert len(shops) == 420
assert '店に確認' in shops[164]['hours'] and '21:30' not in shops[164]['hours']
assert shops[279]['hours']=='11:00～21:00'
assert shops[279]['days']['2026-12-30']==[1,'11:00–21:00']
assert shops[296]['hours'] == '9:00～18:00'
assert shops[296]['days']['2026-12-30'][1] == '9:30–18:00'
assert '22:00' in shops[297]['hours'] and '店に確認' in shops[297]['hours']
for d in ['2026-12-30','2026-12-31','2027-01-04']:
    assert d not in shops[297]['days']
for day in range(1,4):
    assert shops[297]['days'][f'2027-01-0{day}']==[1,'11:00–17:00']
assert '日祝7:00～20:00' in shops[298]['hours']
assert all(v[1].startswith('8:00') for v in shops[298]['days'].values())
assert shops[300]['hours']=='8:00～19:00'
assert 'hours' not in shops[412]
for day in (2,3):
    assert f'2027-01-0{day}' not in shops[412]['days']
for day in range(4,8):
    assert shops[412]['days'][f'2027-01-0{day}']==[2]
for n in (164,279,296,297,298,300,412):
    locales=shops[n]['world']
    assert shops[n]['review']['refs']
    if n in (279,412):
        assert all('hours89' not in loc for loc in locales.values())
        continue
    times=lambda lang:re.findall(r'\d+:\d{2}',locales[lang]['hours89'])
    assert times('en') and all(times(lang)==times('en') for lang in ['zh','ko','fr','es'])
print('7 stores / 5 localizations OK')
