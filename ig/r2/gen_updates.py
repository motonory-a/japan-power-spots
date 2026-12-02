# 予約済みの画像投稿→リール、トライアルリール→通常リール の差し替え用 info を作る(2026-12-02)
import json, os
IG = '/home/claude/japan-power-spots/ig/'
RAW = 'https://raw.githubusercontent.com/motonory-a/japan-power-spots/main/ig/'
TIME_TRIAL = {}
P = {}
for w in ['w3', 'w3x', 'w4']:
    for x in json.load(open(IG + w + '/posts.json')):
        if x['type'] == 'STORY':
            continue
        P.setdefault((x['lang'], x['date']), []).append((w, x))

def find(lang, date, kind):
    c = P[(lang, date)]
    if kind == 'trial':
        r = [t for t in c if t[1]['type'] == 'TRIAL_REEL']
    elif kind == 'am':
        r = [t for t in c if t[1]['time'] == '08:00']
    else:
        r = [t for t in c if t[1]['type'] in ('POST', 'CAROUSEL') and t[1]['time'] != '08:00']
    assert len(r) == 1, (lang, date, kind, r)
    return r[0]

# 12/3 のカルーセルはMetricool側で一言を足してあった。リール向けに直して入れる(「スワイプ」は外す)
CTA_1203 = {
    'en': '📌 Save it for your trip\n💬 Did you know this? Yes or no?',
    'zh': '📌 先收藏，出發前再看一次\n💬 你知道嗎？留言「知道」或「第一次聽說」',
    'ko': '📌 저장해 두고 여행 때 다시 보세요\n💬 알고 있었나요? 댓글로 알려 주세요',
    'fr': '📌 Enregistrez-le pour votre voyage\n💬 Vous le saviez ? Oui ou non ?',
    'es': '📌 Guárdalo para tu viaje\n💬 ¿Lo sabías? ¿Sí o no?',
    'jp': '📌 保存して、行くときに見返してね\n💬 知っていた人は「知ってた」、知らなかった人は「初耳」とコメントしてね',
}
COLLAB_KEEP = {('jp', '12-03'), ('jp', '12-05'), ('jp', '12-08'), ('jp', '12-10'), ('jp', '12-13')}
BRAND = {'en': '8007581', 'zh': '8008367', 'ko': '8023628', 'fr': '8023857', 'es': '8050134', 'jp': '8050350', 'st': '7861854'}

out = []
for ln in open(IG + 'r2/ids.txt'):
    if ln.startswith('#') or not ln.strip():
        continue
    lang, key, pid, uuid, act = ln.split()
    date = key[:5]
    if act == 'trial':
        w, x = find(lang, date, 'trial')
        media = RAW + f"{w}/out/{x['file']}"
        text = x['text']
        collab = lang == 'jp'
    else:
        am = key.endswith('-am')
        w, x = find(lang, date, 'am' if am else 'post')
        media = RAW + f"r2/out/v-{key}.mp4"
        assert os.path.exists(IG + f"r2/out/v-{key}.mp4") or True
        text = x['text']
        if date == '12-03' and not am and lang in CTA_1203:
            head, tags = text.rsplit('\n\n', 1)
            assert tags.startswith('#')
            if lang == 'ko':
                tags = tags.replace('#교토', '#미야지마')
            text = head + '\n\n' + CTA_1203[lang] + '\n\n' + tags
        collab = (lang, date) in COLLAB_KEEP
    t = x['time']
    ig = {'type': 'REEL', 'showReelOnFeed': True, 'isAiGenerated': False}
    if collab:
        ig['collaborators'] = [{'username': 'nigihayahi03', 'deleted': False}]
    info = {'autoPublish': True, 'draft': False, 'providers': [{'network': 'instagram'}],
            'publicationDate': {'dateTime': f'2026-{date}T{t}:00', 'timezone': 'Asia/Tokyo'},
            'text': text, 'media': [media], 'mediaAltText': [], 'firstCommentText': '', 'shortener': False,
            'smartLinkData': {'ids': []}, 'descendants': [], 'hasNotReadNotes': False, 'instagramData': ig}
    out.append({'lang': lang, 'key': key, 'id': pid, 'uuid': uuid, 'blogId': BRAND[lang], 'act': act,
                'date': f'2026-{date}T{t}:00+09:00', 'info': json.dumps(info, ensure_ascii=False)})
out.sort(key=lambda o: o['date'])
json.dump(out, open(IG + 'r2/updates.json', 'w'), ensure_ascii=False, indent=1)
print(len(out))
for o in out:
    print(o['date'], o['lang'], o['key'], o['act'])
