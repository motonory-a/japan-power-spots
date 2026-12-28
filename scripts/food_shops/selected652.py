"""Reviewed additions to the original 475. No other draft files are loaded."""
from datetime import date
from pathlib import Path
import json
from .approved450 import key, norm

LANGS = ('en', 'zh', 'ko', 'fr', 'es')


def append_652(src, approved, locales):
    records = (Path(src) / 'drafts/gurume652.jsonl').read_text(encoding='utf-8').splitlines()
    ids = {r['research_no'] for r in approved}
    names = {norm(r['name']) for r in approved}
    urls = {r['url'] for r in approved}
    assert len(records) == 25
    for line in records:
        r = json.loads(line)
        assert r['research_no'] not in ids and norm(r['name']) not in names and r['url'] not in urls
        ids.add(r['research_no'])
        names.add(norm(r['name']))
        urls.add(r['url'])
        assert r['hours'] and r['source'][0] == r['url'] and len(r['source']) >= 2
        assert len(r['translations']) == 5 and all(0 < len(t) <= 90 for t in r['translations'])
        world = {lang: {'intro': intro} for lang, intro in zip(LANGS, r['translations'])}
        extra = dict(reading=r['reading'], world=world)
        if not r['reading']:
            assert '読みは未確認' in r['notes'][0]
        if 'notes' in r:
            assert len(r['notes']) == 6 and all(r['notes'])
            extra['visit'] = r['notes'][0]
            for locale, note in zip(world.values(), r['notes'][1:]):
                locale['note'] = note
        if 'days' in r:
            assert len(r['source']) >= 3
            for d, value in r['days'].items():
                assert date.fromisoformat(d) and (value == [0] or
                    (len(value) == 2 and value[0] == 1 and value[1]))
            extra.update(days=r['days'], days_source=[r['source'][2], r['url']])
        approved.append(r)
        locales[key(r)] = extra
