# w6 ストーリーズ(12:30、7日×7アカウント)。w4/stories.py の型。二択の言葉=写っている場所の名前
import sys, json, importlib.util as U
sys.path.insert(0, '/home/claude/japan-power-spots/ig/w6')
sp = U.spec_from_file_location('st4', '/home/claude/japan-power-spots/ig/w4/stories.py'); ST = U.module_from_spec(sp); sp.loader.exec_module(ST)
import content as C, ccontent as CC
N = C.N; OUT = '/home/claude/japan-power-spots/ig/w6/out/'
NAME = {
 'A': {'jp': '明治神宮', 'en': 'Meiji Jingu', 'zh': '明治神宮', 'ko': '메이지 신궁', 'fr': 'Meiji-jingū', 'es': 'Meiji Jingu'},
 'C': {'jp': '伊佐爾波神社', 'en': 'Isaniwa Shrine', 'zh': '伊佐爾波神社', 'ko': '이사니와 신사', 'fr': 'Isaniwa-jinja', 'es': 'Santuario Isaniwa'},
 'D': {'jp': '轟神社', 'en': 'Todoroki Shrine', 'zh': '轟神社', 'ko': '도도로키 신사', 'fr': 'Todoroki-jinja', 'es': 'Santuario Todoroki'},
 'E': {'en': 'Kotohira-gu', 'zh': '金刀比羅宮', 'ko': '고토히라구', 'fr': 'Kotohira-gū', 'es': 'Kotohira-gu'},
 'G': {'jp': '洲崎神社', 'en': 'Susaki Shrine', 'zh': '洲崎神社', 'ko': '스사키 신사', 'fr': 'Susaki-jinja', 'es': 'Santuario Susaki'},
}
IMG = {'A': ['M02', 'M92'], 'C': ['I38T', 'I38B'], 'D': ['T08', 'T04'], 'E': ['K38', 'K25'], 'G': ['S55', 'S56']}
FXQ = {'K25': 1.0}
Q = {'jp': '行くなら、どっち？', 'en': 'Which would you visit?', 'zh': '想去哪一個？', 'ko': '간다면 어디로?', 'fr': 'Vous iriez où ?', 'es': '¿Cuál visitarías?'}
PLACES = ['A', 'C', 'D', 'E', 'G']
TEASE_BG = {'B': 'R59', 'F': 'M92', 'H': 'N11', 'LV': 'LV1', 'SD': 'T08', 'T12': 'SZ3', 'CR': 'CR1', 'AZ': 'AZ1', 'SG': 'S38', 'T13': 'GM1'}
TITLE = {'T12': '天然石の豆知識 No.12\n玉のサイズで、印象はどう変わる？', 'T13': '天然石の豆知識 No.13\nブレスレットのゴム、最後に替えたのはいつ？'}
posts = []
for di, day in enumerate(C.DAYS):
    for li, lang in enumerate(['jp', 'st', 'en', 'zh', 'ko', 'fr', 'es']):
        plan = C.PLAN[lang]; theme = plan[day]; when = C.TIME[lang]
        if theme in PLACES and lang != 'st' and di % 2 == 0:
            nxt = [plan[d] for d in C.DAYS[di + 1:] + C.DAYS[:di]]
            other = next(t for t in nxt if t in PLACES and t != theme)
            ia = IMG[theme][li % 2]; ib = IMG[other][(li + 1) % 2]
            im = ST.s_q(lang, Q[lang], NAME[theme][lang], N[ia], NAME[other][lang], N[ib], FXQ.get(ia, 0.5), FXQ.get(ib, 0.5))
        else:
            if theme in ('B', 'F'):
                title = (CC.B if theme == 'B' else CC.F)[lang]['title']; bg = TEASE_BG[theme]
            elif theme in TITLE:
                title = TITLE[theme]; bg = TEASE_BG[theme]
            else:
                s0 = C.R[(lang, theme)][0]; title = s0['big']; bg = TEASE_BG.get(theme) or s0['src'].split('n-')[-1][:-4]
            im = ST.s_pre(lang, N[bg], title, when, FXQ.get(bg, 0.5))
        f = f's-{C.DATES[day]}-{lang}.jpg'; im.save(OUT + f, quality=90)
        posts.append({'lang': lang, 'date': C.DATES[day], 'time': '12:30', 'type': 'STORY', 'file': f, 'theme': theme})
json.dump(posts, open('/home/claude/japan-power-spots/ig/w6/stories.json', 'w'), ensure_ascii=False, indent=1)
print(len(posts))
