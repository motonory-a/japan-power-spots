# w6 カルーセル:B 祓岩(写真)/ F 年末年始カレンダー(文字だけ・オリジナルの図)/ st No.12・No.13
import json, importlib.util as U, sys
sys.path.insert(0, '/home/claude/japan-power-spots/ig/w4')
sp = U.spec_from_file_location('c4', '/home/claude/japan-power-spots/ig/w4/carousel.py'); K = U.module_from_spec(sp); sp.loader.exec_module(K)
sp = U.spec_from_file_location('c6', '/home/claude/japan-power-spots/ig/w6/ccontent.py'); C6 = U.module_from_spec(sp); sp.loader.exec_module(C6)
sys.path.insert(0, '/home/claude/japan-power-spots/ig/w6'); import content as C
from PIL import Image, ImageDraw
K.OUT = '/home/claude/japan-power-spots/ig/w6/out/'
N = C.N
W, H = K.W, K.H

def cover_cal(lang, label, title, sub, accent):
    K.LANG = lang
    im = Image.new('RGB', (W, H), K.CREAM); d = ImageDraw.Draw(im)
    d.rectangle((36, 36, W - 36, H - 36), outline=accent, width=4)
    # 日めくりカレンダーの図(オリジナル)
    cx, top = W // 2, 130
    d.rounded_rectangle((cx - 170, top + 40, cx + 170, top + 400), radius=26, fill=(255, 255, 255), outline=K.NAVY, width=6)
    d.rounded_rectangle((cx - 170, top + 40, cx + 170, top + 130), radius=26, fill=accent)
    d.rectangle((cx - 170, top + 100, cx + 170, top + 130), fill=accent)
    for dx in (-90, 90):
        d.rounded_rectangle((cx + dx - 12, top, cx + dx + 12, top + 80), radius=10, fill=K.NAVY)
    d.text((cx, top + 265), '1', font=K.F(K.SERIF, 210), fill=K.NAVY, anchor='mm')
    # 門松の小さな図(竹3本)
    bx = cx + 230
    for i, hgt in enumerate((210, 260, 180)):
        x = bx + i * 34
        d.polygon([(x, top + 400), (x + 26, top + 400), (x + 26, top + 400 - hgt), (x, top + 400 - hgt + 22)], fill=(64, 120, 72))
    y = 600; d.text((W // 2, y), label, font=K.F(K.SANSB, 30), fill=accent, anchor='mt')
    f, ls = K.fitblock(d, title, K.SERIF, 92, W - 160, 330, 1.25, 50)
    y += 70
    for ln in ls: d.text((W // 2, y), ln, font=f, fill=K.NAVY, anchor='mt'); y += int(f.size * 1.25)
    fs, ss = K.fitblock(d, sub, K.SANS, 36, W - 180, 110, 1.35, 28)
    y += 30
    for ln in ss: d.text((W // 2, y), ln, font=fs, fill=K.INK, anchor='mt'); y += int(fs.size * 1.35)
    K.footer(d, lang)
    return im

def build():
    res = {}
    day_of = lambda lang, t: next(d for d, x in C.PLAN[lang].items() if x == t)
    # F カレンダー(言語ごとに枠の色を変える)
    ACC = {'en': K.VERM, 'zh': (176, 40, 52), 'ko': (32, 92, 140), 'fr': (120, 64, 140), 'es': (196, 110, 20), 'jp': (40, 110, 80)}
    for lang, c in C6.F.items():
        day = C.DATES[day_of(lang, 'F')]
        K.LANG = lang
        res[f'{day}-{lang}'] = K.run(day, lang, lambda c=c, lang=lang: cover_cal(lang, c['label'], c['title'], c['sub'], ACC[lang]),
            [lambda i=i, h=h, b=b, c=c, lang=lang: K.slide(lang, i, len(c['items']), h, b, None, c['label']) for i, (h, b) in enumerate(c['items'], 1)],
            save=c['save'])
    # B 祓岩(表紙の切り出し・帯の組み合わせを言語ごとに変える)
    CV = {'en': ('R59', 0.35), 'zh': ('R59', 0.60), 'ko': ('R59', 0.75), 'fr': ('R59', 0.45), 'es': ('R59', 0.20), 'jp': ('R59', 0.52)}
    BANDS = {
     'en': [('R59', .5, .3), ('R58', .5, .4), ('R59', .5, .55), ('R59', .5, .8), ('R58', .5, .7)],
     'zh': [('R58', .5, .3), ('R59', .5, .4), ('R58', .5, .8), ('R59', .5, .9), ('R58', .5, .6)],
     'ko': [('R59', .5, .2), ('R58', .5, .55), ('R59', .5, .45), ('R59', .5, .65), ('R58', .5, .25)],
     'fr': [('R59', .5, .6), ('R58', .5, .45), ('R59', .5, .25), ('R59', .5, .75), ('R58', .5, .3)],
     'es': [('R59', .5, .45), ('R58', .5, .2), ('R58', .5, .5), ('R59', .5, .85), ('R59', .5, .15)],
     'jp': [('R58', .5, .5), ('R59', .5, .3), ('R59', .5, .5), ('R59', .5, .78), ('R58', .5, .35)],
    }
    for lang, c in C6.B.items():
        day = C.DATES[day_of(lang, 'B')]; k, fy = CV[lang]; bd = BANDS[lang]
        K.LANG = lang
        res[f'{day}-{lang}'] = K.run(day, lang, lambda c=c, lang=lang, k=k, fy=fy: K.cover_photo(lang, N[k], c['label'], c['title'], c['sub'], fy=fy),
            [lambda i=i, h=h, b=b, c=c, lang=lang, x=bd[i - 1]: K.slide(lang, i, 5, h, b, N[x[0]], c['label'], x[1], x[2]) for i, (h, b) in enumerate(c['items'], 1)],
            save=c['save'], save_band=N[k])
    # st No.12(サイズ)/ No.13(ゴム)
    for t, c, cov, bands in [('T12', C6.T12, 'SZ3', ['SZ1', 'SZ2', 'SZ3', 'SZ4', 'SZ2']), ('T13', C6.T13, 'GM1', ['GM2', 'GM3', 'GM4', 'GM2', 'GM1'])]:
        day = C.DATES[day_of('st', t)]
        K.LANG = 'st'
        res[f'{day}-st'] = K.run(day, 'st', lambda c=c, cov=cov: K.cover_photo('st', N[cov], c['label'], c['title'], c['sub'], fy=0.5),
            [lambda i=i, h=h, b=b, c=c, bs=bands: K.slide('st', i, 5, h, b, N[bs[i - 1]], c['label'], 0.5, 0.5) for i, (h, b) in enumerate(c['items'], 1)],
            save=c['save'], save_band=N[cov])
    json.dump(res, open('/home/claude/japan-power-spots/ig/w6/carousels.json', 'w'), ensure_ascii=False, indent=1)
    print(len(res), sum(len(v) for v in res.values()))

if __name__ == '__main__':
    build()
