# w7 リールを作る。python3 build.py [lang ...]
# 12/11 の指示:写真は縦いっぱい・大事な文字は右端15%と下20%に置かない → 文字の中心を少し左(x=490)、幅860、ハンドルは上
import sys, os
sys.path.insert(0, '/home/claude/japan-power-spots/ig/reels'); sys.path.insert(0, '/home/claude/japan-power-spots/ig/w7')
from PIL import Image, ImageDraw, ImageFont
import hook, content as C
OUT = '/home/claude/japan-power-spots/ig/w7/out/'
HANDLE = {'en': '@japan_psj', 'zh': '@japan_psj_tw', 'ko': '@japan_psj_kr', 'fr': '@japan_psj_fr', 'es': '@japan_psj_es', 'jp': '@japan_psj_jp', 'st': '@nigihayahi03'}
IDX = {'zh': 3, 'ko': 1}
W, H = hook.W, hook.H; CX, MAXW = 490, 860

def overlay(big, small, handle, first):
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for y in range(0, 900):
        a = int(165 * (1 - y / 900)); d.line([(0, y), (W, y)], fill=(10, 6, 20, a))
    y = 300 if first else 330
    if big:
        size = 100 if first else 84
        for ln in hook._wrap(d, big, hook.SERIF, size, MAXW):
            f = hook._fit(d, ln, hook.SERIF, size, MAXW)
            d.text((CX, y), ln, font=f, fill=(255, 255, 255), anchor='mt', stroke_width=7, stroke_fill=hook.PLUM); y += int(f.size * 1.28)
    if small:
        y += 18
        for ln in hook._wrap(d, small, hook.SANS, 50, MAXW):
            f = hook._fit(d, ln, hook.SANS, 50, MAXW)
            d.text((CX, y), ln, font=f, fill=hook.GOLD, anchor='mt', stroke_width=5, stroke_fill=hook.PLUM); y += int(f.size * 1.35)
    d.text((CX, 190), handle, font=hook._font(hook.SANS, 36), fill=(255, 255, 255), anchor='mt', stroke_width=4, stroke_fill=hook.PLUM)
    return im
# hook.overlay = overlay  (12/17 共通の LAYOUT=2 に統一。安全域は hook 側で守る)

def build(lang, day):
    theme = C.PLAN[lang][day]
    if theme in C.CAROUSEL: return None
    shots = [dict(s) for s in C.R[(lang, theme)]]
    for i, s in enumerate(shots): s['dur'] = 2.4 if i == 0 else 2.1
    idx = IDX.get(lang, 0)
    hook._font = lambda p, s: ImageFont.truetype(p, s, index=idx)
    out = OUT + f'r-{C.DATES[day]}-{lang}.mp4'
    if not os.path.exists(out) or os.environ.get('FORCE'):
        hook.make(out, shots, HANDLE[lang])
    return out

if __name__ == '__main__':
    C.prep()
    for lang in sys.argv[1:] or list(C.PLAN):
        for day in C.PLAN[lang]:
            print(build(lang, day), flush=True)
