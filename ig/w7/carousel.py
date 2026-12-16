# w7 カルーセル:D 正月飾り(文字だけ・オリジナルの図)/ B おみくじ(表紙は浅草寺のみくじ所)/ st No.14・No.15
import json, importlib.util as U, sys
sys.path.insert(0, '/home/claude/japan-power-spots/ig/w4')
sp = U.spec_from_file_location('c4', '/home/claude/japan-power-spots/ig/w4/carousel.py'); K = U.module_from_spec(sp); sp.loader.exec_module(K)
sys.path.insert(0, '/home/claude/japan-power-spots/ig/w7'); import content as C
sp = U.spec_from_file_location('cc7', '/home/claude/japan-power-spots/ig/w7/ccontent.py'); CC = U.module_from_spec(sp); sp.loader.exec_module(CC)
from PIL import Image, ImageDraw
K.OUT = '/home/claude/japan-power-spots/ig/w7/out/'
N = C.N; W, H = K.W, K.H

def cover_deco(lang, label, title, sub, accent):
    K.LANG = lang
    im = Image.new('RGB', (W, H), K.CREAM); d = ImageDraw.Draw(im)
    d.rectangle((36, 36, W - 36, H - 36), outline=accent, width=4)
    base = 520
    # 門松(左):竹3本と松
    for i, hgt in enumerate((300, 360, 260)):
        x = 170 + i * 46
        d.polygon([(x, base), (x + 36, base), (x + 36, base - hgt), (x, base - hgt + 30)], fill=(64, 120, 72))
    d.ellipse((140, base - 90, 330, base - 10), fill=(40, 90, 50)); d.rectangle((150, base - 30, 320, base + 20), fill=(150, 110, 60))
    # 鏡餅(中央)
    cx = W // 2 + 20
    d.rectangle((cx - 120, base - 10, cx + 120, base + 20), fill=(214, 58, 40))
    d.ellipse((cx - 130, base - 120, cx + 130, base), fill=(255, 255, 255), outline=(200, 196, 186), width=3)
    d.ellipse((cx - 95, base - 200, cx + 95, base - 100), fill=(255, 255, 255), outline=(200, 196, 186), width=3)
    d.ellipse((cx - 30, base - 250, cx + 30, base - 190), fill=(244, 160, 40))
    # しめ飾り(右)
    rx = W - 230
    d.arc((rx - 110, base - 330, rx + 110, base - 150), 200, 340, fill=(190, 160, 90), width=16)
    for i in range(4):
        d.polygon([(rx - 60 + i * 40, base - 230), (rx - 40 + i * 40, base - 230), (rx - 50 + i * 40, base - 150), (rx - 70 + i * 40, base - 170)], fill=(255, 255, 255), outline=(170, 170, 170))
    y = 600; d.text((W // 2, y), label, font=K.F(K.SANSB, 30), fill=accent, anchor='mt')
    f, ls = K.fitblock(d, title, K.SERIF, 88, W - 160, 330, 1.25, 50)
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
    ACC = {'en': K.VERM, 'zh': (176, 40, 52), 'ko': (32, 92, 140), 'fr': (120, 64, 140), 'es': (196, 110, 20), 'jp': (40, 110, 80)}
    for lang, c in CC.D.items():
        day = C.DATES[day_of(lang, 'D')]; K.LANG = lang
        res[f'{day}-{lang}'] = K.run(day, lang, lambda c=c, lang=lang: cover_deco(lang, c['label'], c['title'], c['sub'], ACC[lang]),
            [lambda i=i, h=h, b=b, c=c, lang=lang: K.slide(lang, i, len(c['items']), h, b, None, c['label']) for i, (h, b) in enumerate(c['items'], 1)],
            save=c['save'])
    CV = {'en': ('K02M', .5), 'zh': ('K04M', .5), 'ko': ('K02M', .2), 'fr': ('K04M', .2), 'es': ('K02M', .85), 'jp': ('K04M', .8)}
    for lang, c in CC.B.items():
        day = C.DATES[day_of(lang, 'B')]; k, fx = CV[lang]; K.LANG = lang
        res[f'{day}-{lang}'] = K.run(day, lang, lambda c=c, lang=lang, k=k, fx=fx: K.cover_photo(lang, N[k], c['label'], c['title'], c['sub'], fx=fx, fy=0.5),
            [lambda i=i, h=h, b=b, c=c, lang=lang: K.slide(lang, i, len(c['items']), h, b, None, c['label']) for i, (h, b) in enumerate(c['items'], 1)],
            save=c['save'])
    for t, c, cov, bands in [('T14', CC.T14, 'SZ1', ['SZ2', 'SZ1', 'SZ2', 'SZ1', 'SZ2']), ('T15', CC.T15, 'HD1', ['HD2', 'LZ3', 'HD3', 'HD4', 'HD1'])]:
        day = C.DATES[day_of('st', t)]; K.LANG = 'st'
        res[f'{day}-st'] = K.run(day, 'st', lambda c=c, cov=cov: K.cover_photo('st', N[cov], c['label'], c['title'], c['sub'], fy=0.5),
            [lambda i=i, h=h, b=b, c=c, bs=bands: K.slide('st', i, 5, h, b, N[bs[i - 1]], c['label'], 0.5, 0.5) for i, (h, b) in enumerate(c['items'], 1)],
            save=c['save'], save_band=N[cov])
    json.dump(res, open('/home/claude/japan-power-spots/ig/w7/carousels.json', 'w'), ensure_ascii=False, indent=1)
    print(len(res), sum(len(v) for v in res.values()))

if __name__ == '__main__':
    build()
