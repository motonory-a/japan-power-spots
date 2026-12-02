# w5 ストーリーズ(12:30、7日×7アカウント)。w4/stories.py の型(写真全面+白いカード)を使う
import sys, json
sys.path.insert(0, '/home/claude/japan-power-spots/ig/w4'); sys.path.insert(0, '/home/claude/japan-power-spots/ig/w5')
import importlib.util as _u
_sp = _u.spec_from_file_location('st4', '/home/claude/japan-power-spots/ig/w4/stories.py'); ST = _u.module_from_spec(_sp); _sp.loader.exec_module(ST)
import content as C
S = C.S; OUT = '/home/claude/japan-power-spots/ig/w5/out/'
NAME = {
 'A': {'jp': '花園神社の酉の市', 'en': 'Tori-no-Ichi fair', 'zh': '花園神社酉之市', 'ko': '도리노이치', 'fr': 'Le Tori-no-Ichi', 'es': 'El Tori-no-Ichi'},
 'B': {'jp': '芸能浅間神社', 'en': 'Geino Sengen Shrine', 'zh': '芸能淺間神社', 'ko': '게이노 센겐 신사', 'fr': 'Geinō Sengen-jinja', 'es': 'Geino Sengen-jinja'},
 'C': {'jp': '千葉神社', 'en': 'Chiba Shrine', 'zh': '千葉神社', 'ko': '지바 신사', 'fr': 'Chiba-jinja', 'es': 'Chiba-jinja'},
 'E': {'jp': '吉備津彦神社', 'en': 'Kibitsuhiko Shrine', 'zh': '吉備津彥神社', 'ko': '기비쓰히코 신사', 'fr': 'Kibitsuhiko-jinja', 'es': 'Santuario Kibitsuhiko'},
}
IMG = {'A': [S + 'hz-9.0.jpg', S + 'hz-11.6.jpg', S + 'hz-13.0.jpg'], 'B': [S + 'g7935.jpg', S + 'g7937.jpg'],
       'C': [S + 'c6695.jpg', S + 'c6698.jpg', S + 'c6701.jpg'], 'E': [S + 'k7280.jpg', S + 'k7297.jpg']}
Q = {'jp': '行くなら、どっち？', 'en': 'Which would you visit?', 'zh': '想去哪一個？', 'ko': '간다면 어디로?', 'fr': 'Vous iriez où ?', 'es': '¿Cuál visitarías?'}
QG = {'jp': 'どっち派？', 'en': 'Which would you try?', 'zh': '你選哪個？', 'ko': '어느 쪽이 좋아요?', 'fr': 'Vous choisiriez quoi ?', 'es': '¿Cuál prefieres?'}
GN = {'jp': ('ゆず湯', 'かぼちゃ'), 'en': ('Yuzu bath', 'Kabocha'), 'zh': ('柚子湯', '南瓜'), 'ko': ('유자탕', '단호박'),
      'fr': ('Bain au yuzu', 'Potiron kabocha'), 'es': ('Baño de yuzu', 'Calabaza kabocha')}
PLACES = ['A', 'B', 'C', 'E']
DAYS = list(C.DATES)

def teaser_title(lang, theme):
    return C.R[(lang, theme)][0]['big']

def bg(lang, theme, k=0):
    shots = C.R[(lang, theme)]
    s = shots[min(k, len(shots) - 1)]
    if s['src'].endswith('.mp4'):
        return IMG['A'][k % 3]
    return s['src']

posts = []
for di, day in enumerate(DAYS):
    for lang in ['jp', 'st', 'en', 'zh', 'ko', 'fr', 'es']:
        plan = C.PLAN[lang]
        theme = plan.get(day)
        when = C.TIME_X.get((lang, day), C.TIME[lang])
        if theme is None:                      # en・jp の月火は他のチャットの予約分。予告は出さず案内だけ
            im = ST.s_guide(lang, IMG['C'][di % 3] if lang == 'en' else IMG['B'][di % 2], 0.5)
        elif lang == 'st' and day == 'sun':
            im = ST.s_guide('st', S + 's2883.jpg', 0.5)
        elif theme == 'G':
            a, b = GN[lang]
            im = ST.s_q(lang, QG[lang], a, S + 'yz3.jpg', b, S + 'kb1.jpg', 0.5, 0.5)
        elif theme in PLACES and lang != 'st':
            # もう一方は、その言語の明日の話題(場所)か、今週出た別の場所
            nxt = [plan.get(d) for d in DAYS[di + 1:] + DAYS[:di]]
            other = next(t for t in nxt if t in PLACES and t != theme)
            im = ST.s_q(lang, Q[lang], NAME[theme][lang], IMG[theme][di % len(IMG[theme])],
                        NAME[other][lang], IMG[other][(di + 1) % len(IMG[other])], 0.5, 0.5)
            im2 = None
        elif theme == 'F':   # 天赦日は朝7時台に投稿済み。昼のストーリーズは「今朝の投稿」の案内に
            ST.PRE[lang] = '{t}'; ST.PREF[lang] = '今朝の投稿もチェックしてね ↑'
            im = ST.s_pre(lang, bg(lang, theme, 0), '今年最後の天赦日。\n今日、何を始めますか？', '本日 12月16日（水）', 0.5)
            ST.PRE[lang] = '今夜{t} 公開'; ST.PREF[lang] = '続きは今夜の投稿で ↓'
        else:
            title = teaser_title(lang, theme)
            im = ST.s_pre(lang, bg(lang, theme, 1 if lang != 'st' else 0), title, when, 0.5)
        f = f's-{C.DATES[day]}-{lang}.jpg'; im.save(OUT + f, quality=90)
        posts.append({'lang': lang, 'date': C.DATES[day], 'time': '12:30', 'type': 'STORY', 'file': f})
json.dump(posts, open('/home/claude/japan-power-spots/ig/w5/stories.json', 'w'), ensure_ascii=False, indent=1)
print(len(posts))
