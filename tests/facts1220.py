from pathlib import Path
import json,re,html
reviews=json.loads(Path('data/en-reviewed.json').read_text())
seen=set()
for p in Path('en/spots').glob('*.html'):
    if p.name=='index.html':continue
    s=p.read_text()
    assert 'G-CX2WH9VGQ5' in s
    spot=json.loads(re.search('var SPOT = (.*?);</script>',s)[1])
    q=spot['q']
    if q in reviews:
        assert reviews[q] in html.unescape(s),p
        seen.add(q)
    if spot.get('restricted'):
        for bad in ['Getting there','Open in Google Maps','id="lucky"','src="../spot.js"']:
            assert bad not in s,p
    if q in ['Q1964765','Q39231']:
        assert 'Allow extra time for hiking' in s and 'by train &amp; bus' not in s
    assert not any(x in s for x in ['last erupted in 1170','rank A volcano','was served as a guardian shrine shrine'])
assert set(reviews)==seen
for p in Path('en/cities').glob('*/index.html'):
    s=p.read_text()
    assert 'Routes you can walk in a day' not in s and 'every shop still sells it' not in s
    assert 'Menu has English' not in s if p.parent.name=='nara' else True
print(len(seen),'reviewed descriptions')
