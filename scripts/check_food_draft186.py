"""Check 50 selected Japanese drafts against the #77 baseline without writing distribution files."""
import json, tempfile, shutil, sys, unicodedata, re
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_food_shops as build

def key(s):
    return s['spot_id'], s['name']

def norm(v):
    return re.sub(r'\s+', '', unicodedata.normalize('NFKC',v)).casefold()

def main():
    source = Path(build.SRC)
    current = {key(r):r for r in build.build(include_selected=False)[1]}
    drafts = []
    for part in ['01-25','26-50']:
        data = [json.loads(line) for line in (source/'drafts'/'a186'/(part+'.jsonl')).read_text().splitlines()]
        assert len(data) == 25
        drafts.extend(data)
    assert len(current) == 420
    assert [s['research_no'] for s in drafts] == [545,563,606,616,623,630,664,668,690,702,703,713,747,752,753,754,766,770,773,778,780,783,786,789,797,798,801,802,804,810,811,814,815,819,838,839,845,846,890,930,938,949,950,957,964,972,975,977,983,994]
    assert not {942,963} & {s['research_no'] for s in drafts}
    names = {norm(s['name']) for s in current.values()}
    for s in drafts:
        assert s['status']=='candidate' and norm(s['name']) not in names, s['name']
        assert not {'price','hours','closed','walk_min','days'} & s.keys()
        assert all('|' not in u and u.startswith('https://') for u in s['source'])
        names.add(norm(s['name']))
    # Only in the disposable input tree. Simulate the original batch separately.
    with tempfile.TemporaryDirectory() as tmp:
        copy = Path(tmp)/'food_shops'
        shutil.copytree(source,copy)
        build.SRC = str(copy)
        (copy/'A186.jsonl').write_text(''.join(json.dumps(dict(s,status='ok'),ensure_ascii=False)+'\n' for s in drafts))
        _, rows, _ = build.build(include_selected=False)
        preview = {key(s):s for s in rows}
        assert len(rows)==len(preview)==470
        assert all(preview[k]==r for k,r in current.items())
        assert all(preview[key(s)]['why']==s['why'] for s in drafts)
        print('420 unchanged + 25 + 25 = 470, simulation only')
if __name__ == '__main__':
    main()
