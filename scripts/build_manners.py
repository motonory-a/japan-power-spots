# -*- coding: utf-8 -*-
"""参拝マナーガイド(5言語)を作る。確認用:manners-next/<言語>/index.html
使い方: python3 scripts/build_manners.py [出力フォルダ名(既定 manners-next)]"""
import html, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from manners_data import DATA

OUT = sys.argv[1] if len(sys.argv) > 1 else 'manners-next'
ROOT = os.path.join(os.path.dirname(__file__), '..')
LANGS = [('en', 'English'), ('ko', '한국어'), ('zh', '繁體中文'), ('fr', 'Français'), ('es', 'Español')]
e = html.escape

CSS = """
*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;background:#fbf6ee;color:#241a33;line-height:1.6}
main{max-width:640px;margin:0 auto;padding:16px 16px 56px}
.top{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:14px}
.top a{color:#4a2a8a;text-decoration:none}
.langs{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 4px}
.langs a{font-size:13px;padding:4px 10px;border-radius:999px;border:1px solid #dccfbd;color:#4a2a8a;text-decoration:none;background:#fff}
.langs a[aria-current]{background:#4a2a8a;color:#fff;border-color:#4a2a8a}
h1{font-size:24px;margin:14px 0 4px}.lead{margin:0 0 14px;color:#5c5068}
details{background:#fff;border:1px solid #e6dccd;border-radius:14px;margin:10px 0;overflow:hidden}
summary{list-style:none;cursor:pointer;padding:14px 16px;display:flex;gap:12px;align-items:center;min-height:56px}
summary::-webkit-details-marker{display:none}
.ic{font-size:26px;line-height:1;flex:0 0 auto}
.st b{display:block;font-size:17px}.st span{font-size:14px;color:#5c5068}
summary::after{content:"+";margin-left:auto;font-size:22px;color:#a0937f}
details[open] summary::after{content:"−"}
ol{margin:0;padding:0 18px 16px 44px}ol li{margin:6px 0}
.note{margin-top:18px;padding:12px 14px;border-radius:12px;background:#f2ecf9;font-size:14px}
"""

def page(code):
    d = DATA[code]
    langs = ''.join(
        f'<a href="../{c}/" hreflang="{DATA[c]["html"]}"{" aria-current=\"page\"" if c == code else ""}>{e(n)}</a>'
        for c, n in LANGS)
    cards = ''
    for i, (ic, h, sub, steps) in enumerate(d['sections']):
        lis = ''.join(f'<li>{e(s)}</li>' for s in steps)
        cards += (f'<details id="s{i+1}"><summary><span class="ic" aria-hidden="true">{ic}</span>'
                  f'<span class="st"><b>{e(h)}</b><span>{e(sub)}</span></span></summary><ol>{lis}</ol></details>\n')
    back = '../../' + (code if code != 'en' else 'en') + '/guide/'
    return f"""<!doctype html>
<html lang="{d['html']}"><head>
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-CX2WH9VGQ5"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}gtag('js',new Date());gtag('config','G-CX2WH9VGQ5');</script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<link rel="manifest" href="../../manifest.webmanifest">
<title>{e(d['title'])} | Japan Power Spot Journey</title>
<style>{CSS}</style>
</head><body>
<main>
<div class="top"><a href="{back}">‹ {e(d['back'])}</a><span>Japan Power Spot Journey</span></div>
<nav class="langs" aria-label="Language">{langs}</nav>
<h1>{e(d['title'])}</h1>
<p class="lead">{e(d['lead'])}</p>
{cards}<p class="note">{e(d['note'])}</p>
</main>
<script>document.querySelectorAll('details').forEach(function(x){{x.addEventListener('toggle',function(){{if(x.open&&window.gtag)gtag('event','manners_open',{{section:x.id,lang:'{code}'}});}});}});</script>
<script src="../../assets/js/pwa.js" defer></script>
</body></html>
"""

for code, _ in LANGS:
    p = os.path.join(ROOT, OUT, code)
    os.makedirs(p, exist_ok=True)
    open(os.path.join(p, 'index.html'), 'w', encoding='utf-8').write(page(code))
    print('wrote', os.path.join(OUT, code, 'index.html'))
