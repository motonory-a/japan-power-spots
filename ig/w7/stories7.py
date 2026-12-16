# w7 ストーリーズ(12:30、7日×7アカウント)。予告=今夜の投稿の1コマ目と同じ話題の写真/二択=写っている場所の名前
import sys, json, importlib.util as U
sys.path.insert(0, '/home/claude/japan-power-spots/ig/w7')
sp = U.spec_from_file_location('st4', '/home/claude/japan-power-spots/ig/w4/stories.py'); ST = U.module_from_spec(sp); sp.loader.exec_module(ST)
import content as C
sp = U.spec_from_file_location('cc7', '/home/claude/japan-power-spots/ig/w7/ccontent.py'); CC = U.module_from_spec(sp); sp.loader.exec_module(CC)
N = C.N; OUT = '/home/claude/japan-power-spots/ig/w7/out/'
NAME = {
 'SJ': {'jp': '浅草寺', 'en': 'Senso-ji', 'zh': '淺草寺', 'ko': '센소지', 'fr': 'Sensō-ji', 'es': 'Senso-ji'},
 'IS': {'jp': '伊勢神宮', 'en': 'Ise Jingu', 'zh': '伊勢神宮', 'ko': '이세 신궁', 'fr': 'Ise-jingū', 'es': 'Ise Jingu'},
 'HK': {'jp': '箱根神社', 'en': 'Hakone Shrine', 'zh': '箱根神社', 'ko': '하코네 신사', 'fr': 'Hakone-jinja', 'es': 'Santuario de Hakone'},
 'KS': {'jp': '鹿島神宮', 'en': 'Kashima Jingu', 'zh': '鹿島神宮', 'ko': '가시마 신궁', 'fr': 'Kashima-jingū', 'es': 'Kashima Jingu'},
}
Q = {'jp': '初詣に行くなら、どっち？', 'en': 'First prayer of 2027: which one?', 'zh': '新年參拜，你選哪個？', 'ko': '새해 참배, 어디로?',
     'fr': 'Pour le Nouvel An, lequel ?', 'es': 'Para Año Nuevo, ¿cuál?'}
Q2 = {'jp': '行くなら、どっち？', 'en': 'Which would you visit?', 'zh': '想去哪一個？', 'ko': '간다면 어디로?', 'fr': 'Vous iriez où ?', 'es': '¿Cuál visitarías?'}
# 二択の写真(言語ごとに別のカット)
TUE = {'en': ('K06', .7, 'I10', .5), 'zh': ('K01', .5, 'I12', .5), 'ko': ('K05', .75, 'I83', .5), 'fr': ('K07', .5, 'I16', .5),
       'es': ('K02', .5, 'I79', .5), 'jp': ('K04', .55, 'I84', .5)}
SUN = {'en': ('H14', .4, 'P1', .5), 'zh': ('H13', .3, 'P2', .5), 'ko': ('H55', .5, 'P3', .5), 'fr': ('H23', .5, 'P4', .5),
       'es': ('H16', .5, 'P5', .5), 'jp': ('H13', .7, 'P1', .3)}
PRE_BG = {'D': 'FCG', 'B': {'en': 'K04M', 'zh': 'K02M', 'ko': 'K04M', 'fr': 'K02M', 'es': 'K04M', 'jp': 'K02M'},
          'T14': 'SZ1', 'T15': 'HD1'}
DCARD = {'en': 'FCN', 'zh': 'FCV', 'ko': 'FCGR', 'fr': 'FCP', 'es': 'FCO', 'jp': 'FCG'}
def src(k): return C.S + 'n-' + k + '.jpg'
posts = []
for di, day in enumerate(C.DAYS):
    for lang in ['jp', 'st', 'en', 'zh', 'ko', 'fr', 'es']:
        theme = C.PLAN[lang].get(day); when = C.TIME[lang]
        if lang != 'st' and day == 'tue':
            a, ax, b, bx = TUE[lang]
            im = ST.s_q(lang, Q[lang], NAME['SJ'][lang], src(a), NAME['IS'][lang], src(b), ax, bx); theme = 'Q'
        elif lang != 'st' and day == 'sun':
            a, ax, b, bx = SUN[lang]
            im = ST.s_q(lang, Q2[lang], NAME['HK'][lang], src(a), NAME['KS'][lang], src(b), ax, bx); theme = 'Q'
        elif lang == 'st' and day == 'sun':
            im = ST.s_guide('st', src('HD2')); theme = 'G'
        elif theme in C.CAROUSEL:
            c = {'D': CC.D, 'B': CC.B}.get(theme)
            title = c[lang]['title'] if c else {'T14': CC.T14, 'T15': CC.T15}[theme]['label'] + '\n' + {'T14': CC.T14, 'T15': CC.T15}[theme]['title']
            bg = PRE_BG[theme]; bg = bg[lang] if isinstance(bg, dict) else (DCARD[lang] if theme == 'D' else bg)
            im = ST.s_pre(lang, src(bg), title, when, 0.5)
        else:
            s0 = C.R[(lang, theme)][0]
            im = ST.s_pre(lang, s0['src'], s0['big'], when, s0.get('x', 0.5))
        f = f's-{C.DATES[day]}-{lang}.jpg'; im.save(OUT + f, quality=90)
        posts.append({'lang': lang, 'date': C.DATES[day], 'year': C.YEAR[day], 'time': '12:30', 'type': 'STORY', 'file': f, 'theme': theme})
json.dump(posts, open('/home/claude/japan-power-spots/ig/w7/stories.json', 'w'), ensure_ascii=False, indent=1)
print(len(posts))
