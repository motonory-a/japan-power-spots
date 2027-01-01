import json,re
from pathlib import Path
types = {"Q3472342":"神社","Q3077344":"寺院","Q10943057":"寺院","Q11388300":"寺院","Q11545320":"寺院","Q3193694":"神社","Q11505052":"神社"}
links={}
files=list(Path("en").rglob("*.html"))
for f in files:
    page=f.read_text()
    if f.parent.name!="spots" or f.name=="index.html":continue
    spot=json.loads(re.search(r'var SPOT = (.*?);</script>',page)[1])
    if spot["q"] in types:
        category=types[spot["q"]]
        assert spot["c"]==category,f
        tag="Shinto shrine" if category=="神社" else "Buddhist temple"
        assert '<p class="en-meta">'+tag in page,f
        links[f.name]=tag
    assert "G-CX2WH9VGQ5" in page and "Inbe- Shrine" not in page
    for data in re.findall('<script type="application/ld\\+json">(.*?)</script>',page):
        json.loads(data)
assert len(links)==7
for f in Path('en/spots').glob('*.html'):
    page=f.read_text()
    for target,category in links.items():
        for item in re.findall('<li><a href="'+re.escape(target)+'".*?</li>',page):
            assert category in item,(target,f)
for slug,desc in [('myoman-ji-temple','Myōman-ji is a Buddhist temple'),('togetsukyo-bridge','Togetsukyo Bridge spans the Katsura River')]:
    page=Path('en/spots/'+slug+'.html').read_text()
    assert page.count(desc)>=4
print(len(files),'pages, 7 classifications')
