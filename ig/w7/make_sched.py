# w6 の予約データ → sched.json(IG+FB を1件、Threads を別の1件、st と ストーリーズは IG のみ)
import json, sys, re
sys.path.insert(0, '/home/claude/japan-power-spots/ig/w7')
import content as C, captions as K
Y = lambda md: 2027 if md.startswith('01-') else 2026
RAW = 'https://raw.githubusercontent.com/motonory-a/japan-power-spots/main/ig/w7/out/'
BRAND = {'en': '8007581', 'zh': '8008367', 'ko': '8023628', 'fr': '8023857', 'es': '8050134', 'jp': '8050350', 'st': '7861854'}
COLLAB = {('jp', 'C')}
car = json.load(open('/home/claude/japan-power-spots/ig/w7/carousels.json'))
def base(date, time, text, media, extra):
    d = {'autoPublish': True, 'draft': False, 'publicationDate': {'dateTime': f'{Y(date)}-{date}T{time}:00', 'timezone': 'Asia/Tokyo'},
         'media': media, 'mediaAltText': [], 'firstCommentText': '', 'shortener': False, 'smartLinkData': {'ids': []},
         'descendants': [], 'hasNotReadNotes': False}
    if text is not None: d['text'] = text
    d.update(extra); return d
def threads_text(cap):
    lines = cap.split('\n'); tags = [l for l in lines if l.strip().startswith('#')]
    tag = tags[0].split()[0] if tags else ''
    q = next((l for l in lines if l.startswith('💬')), '')
    body = '\n'.join(l for l in lines if not l.strip().startswith('#') and not l.startswith('💬') and not l.startswith('📌')).strip()
    paras = [p for p in body.split('\n\n') if p.strip()]
    keep = [paras[0]]
    for p in paras[1:]:
        if 'link in bio' in p or '👉' in p or '案内人' in p or '━' in p: continue
        cand = '\n\n'.join(keep + [p, q, tag])
        if len(cand) <= 495: keep.append(p); continue
        if p.startswith('✔'): continue
        sents = re.split(r'(?<=[.!?])\s+|(?<=[。！？])', p); part = ''
        for se in sents:
            if not se: continue
            c2 = (part + (' ' if part and not re.search(r'[。！？]$', part) else '') + se)
            if len('\n\n'.join(keep + [c2, q, tag])) <= 495: part = c2
            else: break
        if part: keep.append(part)
    t = '\n\n'.join(keep + [q, tag]).strip()
    while len(t) > 500 and len(keep) > 1:
        keep.pop(); t = '\n\n'.join(keep + [q, tag]).strip()
    return t
out = []
for lang, plan in C.PLAN.items():
    for day, theme in plan.items():
        date = C.DATES[day]; time = C.TIME[lang]; cap = K.CAP[(lang, theme)]
        if theme in C.CAROUSEL:
            media = [RAW + f for f in car[f'{date}-{lang}']]; kind = 'CAROUSEL'
            ig = {'type': 'POST', 'isAiGenerated': False}; fb = {'type': 'POST'}
        else:
            media = [RAW + f'r-{date}-{lang}.mp4']; kind = 'REEL'
            ig = {'type': 'REEL', 'showReelOnFeed': True, 'isAiGenerated': False}; fb = {'type': 'REEL'}
        if (lang, theme) in COLLAB: ig['collaborators'] = [{'username': 'nigihayahi03', 'deleted': False}]
        if lang == 'st':
            info = base(date, time, cap, media, {'providers': [{'network': 'instagram'}], 'instagramData': ig})
        else:
            info = base(date, time, cap, media, {'providers': [{'network': 'instagram'}, {'network': 'facebook'}], 'instagramData': ig, 'facebookData': fb})
        out.append({'lang': lang, 'blogId': BRAND[lang], 'date': f'{Y(date)}-{date}T{time}:00+09:00', 'kind': kind, 'net': 'IG+FB' if lang != 'st' else 'IG', 'theme': theme, 'info': json.dumps(info, ensure_ascii=False)})
        if lang != 'st':
            t = threads_text(cap); assert len(t) <= 500, (lang, theme, len(t))
            info = base(date, time, t, media, {'providers': [{'network': 'threads'}], 'threadsData': {}})
            out.append({'lang': lang, 'blogId': BRAND[lang], 'date': f'{Y(date)}-{date}T{time}:00+09:00', 'kind': kind, 'net': 'TH', 'theme': theme, 'info': json.dumps(info, ensure_ascii=False)})
for s in json.load(open('/home/claude/japan-power-spots/ig/w7/stories.json')):
    info = base(s['date'], '12:30', None, [RAW + s['file']], {'providers': [{'network': 'instagram'}], 'instagramData': {'type': 'STORY', 'isAiGenerated': False}})
    out.append({'lang': s['lang'], 'blogId': BRAND[s['lang']], 'date': f"{Y(s['date'])}-{s['date']}T12:30:00+09:00", 'kind': 'STORY', 'net': 'IG', 'theme': s['theme'], 'info': json.dumps(info, ensure_ascii=False)})
out.sort(key=lambda o: (o['date'], o['lang'], o['net']))
for i, o in enumerate(out): o['i'] = i
json.dump(out, open('/home/claude/japan-power-spots/ig/w7/sched.json', 'w'), ensure_ascii=False, indent=1)
print(len(out), {k: sum(o['kind'] == k for o in out) for k in ('REEL', 'CAROUSEL', 'STORY')})
