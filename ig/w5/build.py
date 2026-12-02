# w5 (2026-12-14〜20) のリールを作る。python3 build.py [lang ...]
import sys, os
sys.path.insert(0, '/home/claude/japan-power-spots/ig/reels'); sys.path.insert(0, '/home/claude/japan-power-spots/ig/w5')
from PIL import ImageFont
import hook, content as C
OUT = '/home/claude/japan-power-spots/ig/w5/out/'
HANDLE = {'en': '@japan_psj', 'zh': '@japan_psj_tw', 'ko': '@japan_psj_kr', 'fr': '@japan_psj_fr', 'es': '@japan_psj_es', 'jp': '@japan_psj_jp', 'st': '@nigihayahi03'}
IDX = {'zh': 3, 'ko': 1}

def build(lang, day):
    theme = C.PLAN[lang][day]
    shots = [dict(s) for s in C.R[(lang, theme)]]
    for i, s in enumerate(shots):
        s['dur'] = 2.4 if i == 0 else 2.1
        if s['src'].endswith('.mp4'):
            s['t'] = min(s['t'], 13.95 - s['dur'])   # 元動画は14.08秒
    if lang in ('jp', 'st', 'zh'):
        for s_ in shots:
            b = s_['big']
            if '\n' not in b and len(b) > 10:
                cut = [i + 1 for i, ch in enumerate(b) if ch in '、，。' and 3 <= i + 1 <= len(b) - 3]
                if not cut:
                    cut = [i for i, ch in enumerate(b) if ch in '「（' and 3 <= i <= len(b) - 3]
                k = min(cut, key=lambda i: abs(i - len(b) / 2)) if cut else len(b) // 2
                s_['big'] = b[:k] + '\n' + b[k:]
    idx = IDX.get(lang, 0)
    hook._font = lambda p, s: ImageFont.truetype(p, s, index=idx)
    out = OUT + f'r-{C.DATES[day]}-{lang}.mp4'
    if not os.path.exists(out) or os.environ.get('FORCE'):
        hook.make(out, shots, HANDLE[lang])
    return out

if __name__ == '__main__':
    langs = sys.argv[1:] or list(C.PLAN)
    for lang in langs:
        for day in C.PLAN[lang]:
            print(build(lang, day), flush=True)
