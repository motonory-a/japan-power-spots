"""Selected 50 + 5 only. Never import other draft rows."""
from pathlib import Path
import json,re,unicodedata

def key(s):
    return s['spot_id'],s['name']

def norm(v):
    return re.sub(r'\s+', '', unicodedata.normalize('NFKC',v)).casefold()

def selected(src):
    src=Path(src)
    folder=src/'drafts'
    rows=lambda p:[json.loads(l) for l in p.read_text().splitlines()]
    proof=rows(folder/'proof278-1.jsonl')+rows(folder/'proof278-2.jsonl')
    inputs=[r for p in sorted(folder.glob('a186/*.jsonl')) for r in rows(p)]
    inputs+=rows(folder/'b231/selected.jsonl')
    assert len(proof)==len(inputs)==len({s['research_no'] for s in inputs})==55
    assert not {932,942,963}&{s['research_no'] for s in inputs}
    names=set()
    translations={}
    for row,p in zip(inputs,proof):
        assert (row['research_no'],row['name'],row['url'],row['checked'])==(p['no'],p['name'],p['url'],p['checked'])
        assert re.search(r'\d{1,2}(:\d\d|時)',p['evidence']) and row['status']=='candidate'
        assert norm(row['name']) not in names and '岡田珈琲' not in row['name']
        names.add(norm(row['name']))
        assert len(p['translations'])==5 and (p['reading'] or (p['no'] in (949,975) and '読みは未確認' in p['visitNotes'][0])) and all(0<len(t)<=90 for t in p['translations'])
        translations[key(row)]=dict(reading=p['reading'], world={k:{'intro':v} for k,v in zip(['en','zh','ko','fr','es'],p['translations'])})
        notes=p.get('visitNotes')
        if notes:
            assert len(notes)==6 and all(notes)
            extra=translations[key(row)]
            for loc,note in zip(extra['world'].values(),notes[1:]):
                loc['regularNote' if p['no']==890 else 'note']=note
            if p['no']==890:
                extra['hours']=notes[0]
            else:
                extra['visit']=notes[0]
        if p.get('calendar651'):
            from datetime import date
            extra=translations[key(row)]
            for day, v in p['calendar651'].items():
                date.fromisoformat(day)
                assert v==[0] or (len(v)==2 and v[0]==1 and v[1])
            extra['days']=p['calendar651']
            extra['days_source']=list(dict.fromkeys([p['url'],p.get('calendarSource',p['url'])]))
    return inputs,translations
