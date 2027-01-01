"""Run from repository root: python3 tests/verify1233.py"""
import json
import re
from pathlib import Path

pages = set()
for code in ('ja','en','es','fr','ko','zh'):
    base = Path('' if code == 'ja' else code)
    season = Path('season') / base
    articles = set(season.glob('*.html'))
    assert len(articles) == 21, season
    group = articles | {base / name for name in ('index.html','food.html','gourmet.html','gourmet-guide.html','gourmet-shrine.html','ranking.html')}
    if code == 'ja':
        group |= {Path(name) / 'index.html' for name in ('onsen','privacy','ehou')}
    else:
        cities = set((base / 'cities').glob('*/index.html'))
        assert len(cities) == 10
        group |= cities | {base / name / 'index.html' for name in ('cities','guide','my-list','finder','plan')}
        words = json.loads((Path('data/editions') / (code+'.json')).read_text())['t']
        assert words['miyajimaFerry'] in (base / 'cities/hiroshima-miyajima/index.html').read_text()
        assert all(words['cityCount'] in city.read_text() for city in cities)
    assert len(group) == (30 if code=='ja' else 42)
    pages |= group
    assert '<a class="pf-back" href="gourmet.html">' in (base/'food.html').read_text()
for path in pages:
    page=path.read_text()
    assert 'G-CX2WH9VGQ5' in page and '<title>' in page, path
    for block in re.findall(r'<script type="application/ld\+json">(.*?)</script>',page,re.S):
        json.loads(block)
assert '診断の「一 願いごと」' in Path('index.html').read_text()
assert Path('privacy/index.html').read_text().count('GSI') == 6
baths=Path('onsen/index.html').read_text()
for group,count,name in [('要確認 (1)',1,'金沢ゆめのゆ'),('条件つき (3)',3,'ゆっこ盛岡'),('日帰り入浴終了（1件）',1,'八丁の湯'),('休館・日帰り入浴休止中（3件）',3,'さとの湯')]:
    section=baths.split('<summary>'+group+'</summary>')[1].split('</details>')[0]
    assert section.count('<li')==count and name in section
assert all(tag in Path('ko/cities/kyoto/index.html').read_text() for tag in ['銀閣寺·은각사','金閣寺·금각사'])
assert not any(re.search(r'Comida local en [一-龥]',p.read_text()) for p in Path('es/cities').glob('*/index.html'))
print(len(pages),'static pages OK')
