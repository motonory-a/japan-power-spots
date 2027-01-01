"""Only the checked subset. The hold list is outside the input directory."""
from datetime import date
import json
from pathlib import Path
from urllib.parse import unquote

from .approved450 import key, norm


def append_727(src, approved, locales):
    # Review lists are never globbed. Only the explicitly selected batches enter the catalog.
    rows = [json.loads(line) for batch in ('selected727', 'selected773', 'selected1105', 'selected1123')
            for line in (Path(src) / 'drafts' / (batch + '.jsonl')).read_text(encoding='utf-8').splitlines()]
    names = {norm(r['name']) for r in approved}
    urls = {unquote(r['url']).rstrip('/') for r in approved}
    for r in rows:
        name, url = norm(r['name']), unquote(r['url']).rstrip('/')
        if name in names or url in urls or key(r) in locales:
            raise ValueError('727 duplicate: ' + r['name'])
        names.add(name)
        urls.add(url)
        if r['status'] != 'ok' or not r.get('closed') or '未確認' in r['closed']:
            raise ValueError('727 regular closure: ' + name)
        if set(r['world']) != {'en', 'zh', 'ko', 'fr', 'es'} or not all(
                v.get('intro') for v in r['world'].values()):
            raise ValueError('727 language: ' + name)
        for day, value in r.get('days', {}).items():
            date.fromisoformat(day)
            if not r.get('days_source') or not (value == [0] or
                    (len(value) == 2 and value[0] == 1 and value[1])):
                raise ValueError('727 date: ' + name)
        locales[key(r)] = {k: r[k] for k in ('world', 'reading', 'visit', 'days', 'days_source') if r.get(k)}
        approved.append(r)
