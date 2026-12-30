# w8 の予約データ → sched.json(dot納品 out/ を使う。IG+FB 1件・Threads 1件、st とストーリーズは IG のみ)
import json, re
RAW = 'https://raw.githubusercontent.com/motonory-a/japan-power-spots/main/ig/w8/out/'
BRAND = {'en': '8007581', 'zh': '8008367', 'ko': '8023628', 'fr': '8023857', 'es': '8050134', 'jp': '8050350', 'st': '7861854'}
TIME = {'en': '22:00', 'zh': '20:00', 'ko': '20:30', 'fr': '18:00', 'es': '18:30', 'jp': '21:30', 'st': '21:00'}
DAYS = {'0104': 'reel', '0105': 'car', '0106': 'reel', '0107': 'car', '0108': 'reel', '0109': 'reel'}
COLLAB = {('jp', '0104')}
TAGS = {
 'jp': {'0104': '案内人：高次元ネゴシエイター アッキー @nigihayahi03\n\n#由加神社本宮 #タコ神様 #岡山 #倉敷 #神社巡り',
        '0105': '#厄年 #厄除け #2027年 #神社巡り #開運', '0106': '#七草がゆ #人日の節句 #春の七草 #お正月 #開運',
        '0107': '#鏡開き #鏡餅 #お正月 #年中行事 #開運', '0108': '#十日戎 #今宮戎神社 #西宮神社 #福笹 #大阪観光',
        '0109': '案内人：高次元ネゴシエイター アッキー @nigihayahi03\n\n#報徳二宮神社 #二宮金次郎 #二宮尊徳 #日光 #今市'},
 'en': '#japantravel #japan #japaneseculture', 'zh': '#日本旅遊 #日本 #日本文化', 'ko': '#일본여행 #일본 #일본문화',
 'fr': '#voyagejapon #japon #culturejaponaise', 'es': '#viajarajapon #japon #culturajaponesa'}
def sections(path):
    t = open(path, encoding='utf-8').read()
    out = {}
    for b in re.split(r'^## ', t, flags=re.M)[1:]:
        head, body = b.split('\n', 1)
        md = head.strip()[5:7] + head.strip()[8:10]
        parts = re.split(r'^### Threads\s*$', body, flags=re.M)
        out[md] = (parts[0].strip(), parts[1].strip() if len(parts) > 1 else None)
    return out
thfe = {}
t = open('out/threads_fr_es.md', encoding='utf-8').read()
for d, l, txt in re.findall(r'## 1/(\d) (FR|ES).*?```text\n(.*?)```', t, re.S):
    thfe[(l.lower(), f'010{d}')] = txt.strip()
def base(md, time, text, media, extra):
    d = {'autoPublish': True, 'draft': False, 'publicationDate': {'dateTime': f'2027-01-{md[2:]}T{time}:00', 'timezone': 'Asia/Tokyo'},
         'media': media, 'mediaAltText': [], 'firstCommentText': '', 'shortener': False, 'smartLinkData': {'ids': []},
         'descendants': [], 'hasNotReadNotes': False}
    if text is not None: d['text'] = text
    d.update(extra); return d
out = []
for lang in BRAND:
    caps = sections(f'out/captions_{lang}.md')
    for md, kind in DAYS.items():
        cap, th = caps[md]
        if lang != 'st':
            tg = TAGS[lang][md] if lang == 'jp' else TAGS[lang]
            cap = cap + '\n\n' + tg
        if kind == 'car':
            media = [RAW + f'{md}_{lang}_c{i}.jpg' for i in range(1, 7)]
            ig = {'type': 'POST', 'isAiGenerated': False}; fb = {'type': 'POST'}; K = 'CAROUSEL'
        else:
            media = [RAW + f'{md}_{lang}_reel.mp4']
            ig = {'type': 'REEL', 'showReelOnFeed': True, 'isAiGenerated': False}; fb = {'type': 'REEL'}; K = 'REEL'
        if (lang, md) in COLLAB: ig['collaborators'] = [{'username': 'nigihayahi03', 'deleted': False}]
        time = TIME[lang]; date = f'2027-01-{md[2:]}T{time}:00+09:00'
        if lang == 'st':
            info = base(md, time, cap, media, {'providers': [{'network': 'instagram'}], 'instagramData': ig})
            out.append({'lang': lang, 'blogId': BRAND[lang], 'date': date, 'kind': K, 'net': 'IG', 'md': md, 'info': json.dumps(info, ensure_ascii=False)}); continue
        info = base(md, time, cap, media, {'providers': [{'network': 'instagram'}, {'network': 'facebook'}], 'instagramData': ig, 'facebookData': fb})
        out.append({'lang': lang, 'blogId': BRAND[lang], 'date': date, 'kind': K, 'net': 'IG+FB', 'md': md, 'info': json.dumps(info, ensure_ascii=False)})
        if lang in ('jp', 'en'): tt = th
        elif lang in ('fr', 'es'): tt = thfe[(lang, md)]
        else: tt = caps[md][0]
        assert tt and len(tt) <= 500, (lang, md, len(tt or ''))
        info = base(md, time, tt, media, {'providers': [{'network': 'threads'}], 'threadsData': {}})
        out.append({'lang': lang, 'blogId': BRAND[lang], 'date': date, 'kind': K, 'net': 'TH', 'md': md, 'info': json.dumps(info, ensure_ascii=False)})
    for md in ['0104', '0105', '0106', '0107', '0108', '0109', '0110']:
        info = base(md, '12:30', None, [RAW + f'{md}_{lang}_story.jpg'], {'providers': [{'network': 'instagram'}], 'instagramData': {'type': 'STORY', 'isAiGenerated': False}})
        out.append({'lang': lang, 'blogId': BRAND[lang], 'date': f'2027-01-{md[2:]}T12:30:00+09:00', 'kind': 'STORY', 'net': 'IG', 'md': md, 'info': json.dumps(info, ensure_ascii=False)})
for i, o in enumerate(out): o['i'] = i
json.dump(out, open('sched.json', 'w'), ensure_ascii=False, indent=0)
import collections; print(len(out), collections.Counter((o['lang']) for o in out))
