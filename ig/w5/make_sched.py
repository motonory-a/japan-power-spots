# w5 の予約データ(Metricool createScheduledPost 用)を作る → w5/sched.json
import json, sys
sys.path.insert(0, '/home/claude/japan-power-spots/ig/w5')
import content as C, captions as K
RAW = 'https://raw.githubusercontent.com/motonory-a/japan-power-spots/main/ig/w5/out/'
BRAND = {'en': '8007581', 'zh': '8008367', 'ko': '8023628', 'fr': '8023857', 'es': '8050134', 'jp': '8050350', 'st': '7861854'}
COLLAB = {('jp', 'D'), ('jp', 'B'), ('jp', 'A')}   # 本人の写真・動画の回は共同投稿に
out = []
def info(date, time, text, media, ig):
    return json.dumps({'autoPublish': True, 'draft': False, 'providers': [{'network': 'instagram'}],
                       'publicationDate': {'dateTime': f'2026-{date}T{time}:00', 'timezone': 'Asia/Tokyo'},
                       'text': text, 'media': [media], 'mediaAltText': [], 'firstCommentText': '', 'shortener': False,
                       'smartLinkData': {'ids': []}, 'descendants': [], 'hasNotReadNotes': False, 'instagramData': ig}, ensure_ascii=False)
for lang, plan in C.PLAN.items():
    for day, theme in plan.items():
        date = C.DATES[day]; time = C.TIME_X.get((lang, day), C.TIME[lang])
        ig = {'type': 'REEL', 'showReelOnFeed': True, 'isAiGenerated': False}
        if (lang, theme) in COLLAB:
            ig['collaborators'] = [{'username': 'nigihayahi03', 'deleted': False}]
        f = f'r-{date}-{lang}.mp4'
        out.append({'lang': lang, 'blogId': BRAND[lang], 'date': f'2026-{date}T{time}:00+09:00', 'kind': 'REEL', 'theme': theme,
                    'file': f, 'text': K.CAP[(lang, theme)], 'info': info(date, time, K.CAP[(lang, theme)], RAW + f, ig)})
for s in json.load(open('/home/claude/japan-power-spots/ig/w5/stories.json')):
    ig = {'type': 'STORY', 'isAiGenerated': False}
    i = json.loads(info(s['date'], '12:30', '', RAW + s['file'], ig)); del i['text']
    out.append({'lang': s['lang'], 'blogId': BRAND[s['lang']], 'date': f"2026-{s['date']}T12:30:00+09:00", 'kind': 'STORY',
                'file': s['file'], 'info': json.dumps(i, ensure_ascii=False)})
out.sort(key=lambda o: (o['date'], o['lang']))
json.dump(out, open('/home/claude/japan-power-spots/ig/w5/sched.json', 'w'), ensure_ascii=False, indent=1)
print(len(out), sum(o['kind'] == 'REEL' for o in out))
