# w6 リールを作る。python3 build.py [lang ...]
import sys, os
sys.path.insert(0, '/home/claude/japan-power-spots/ig/reels'); sys.path.insert(0, '/home/claude/japan-power-spots/ig/w6')
from PIL import ImageFont
import hook, content as C
OUT = '/home/claude/japan-power-spots/ig/w6/out/'
HANDLE = {'en': '@japan_psj', 'zh': '@japan_psj_tw', 'ko': '@japan_psj_kr', 'fr': '@japan_psj_fr', 'es': '@japan_psj_es', 'jp': '@japan_psj_jp', 'st': '@nigihayahi03'}
IDX = {'zh': 3, 'ko': 1}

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
    for lang in sys.argv[1:] or list(C.PLAN):
        for day in C.PLAN[lang]:
            print(build(lang, day), flush=True)
