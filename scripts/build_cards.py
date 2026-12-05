# -*- coding: utf-8 -*-
"""指さしカード(5言語)を作る。確認用:cards-next/<言語>/index.html
使い方: python3 scripts/build_cards.py [出力フォルダ名(既定 cards-next)]"""
import html, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from cards_data import PHRASES, TX

OUT = sys.argv[1] if len(sys.argv) > 1 else 'cards-next'
ROOT = os.path.join(os.path.dirname(__file__), '..')
LANGS = [('en', 'English'), ('ko', '한국어'), ('zh', '繁體中文'), ('fr', 'Français'), ('es', 'Español')]
e = html.escape

CSS = """
*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;background:#fbf6ee;color:#241a33;line-height:1.5}
main{max-width:640px;margin:0 auto;padding:16px 16px 72px}
.top{display:flex;justify-content:space-between;align-items:center;font-size:14px}.top a{color:#4a2a8a;text-decoration:none}
.langs{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 4px}
.langs a{font-size:13px;padding:4px 10px;border-radius:999px;border:1px solid #dccfbd;color:#4a2a8a;text-decoration:none;background:#fff}
.langs a[aria-current]{background:#4a2a8a;color:#fff;border-color:#4a2a8a}
h1{font-size:24px;margin:14px 0 4px}.lead{margin:0 0 12px;color:#5c5068}
.grid{display:grid;gap:10px}
button.card{all:unset;display:block;background:#fff;border:1px solid #e6dccd;border-radius:14px;padding:14px 16px;cursor:pointer}
button.card:focus-visible{outline:3px solid #4a2a8a}
.card .m{font-size:16px;font-weight:600}.card .j{font-size:15px;color:#5c5068;margin-top:2px}
#big{position:fixed;inset:0;background:#fff;display:none;flex-direction:column;justify-content:center;align-items:center;padding:24px;text-align:center;z-index:50}
#big.on{display:flex}
#big .hint{font-size:16px;color:#7a6c86;margin-bottom:18px}
#big .j{font-size:clamp(34px,10vw,64px);font-weight:700;line-height:1.35;word-break:keep-all;overflow-wrap:anywhere}
#big .r{font-size:16px;color:#5c5068;margin-top:16px}#big .m{font-size:17px;margin-top:6px}
#big .x{margin-top:28px;font-size:16px;padding:10px 22px;border-radius:999px;border:1px solid #dccfbd;background:#fbf6ee}
"""

def page(code):
    t = TX[code]
    langs = ''.join(
        f'<a href="../{c}/" hreflang="{TX[c]["html"]}"{" aria-current=\"page\"" if c == code else ""}>{e(n)}</a>'
        for c, n in LANGS)
    cards = ''.join(
        f'<button class="card" data-id="{pid}" data-j="{e(j)}" data-r="{e(r)}" data-m="{e(t["m"][pid])}">'
        f'<div class="m">{e(t["m"][pid])}</div><div class="j" lang="ja">{e(j)}</div></button>\n'
        for pid, j, r in PHRASES)
    return f"""<!doctype html>
<html lang="{t['html']}"><head>
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-CX2WH9VGQ5"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}gtag('js',new Date());gtag('config','G-CX2WH9VGQ5');</script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<link rel="manifest" href="../../manifest.webmanifest">
<title>{e(t['title'])} | Japan Power Spot Journey</title>
<style>{CSS}</style>
</head><body>
<main>
<div class="top"><a href="../../{code}/guide/">‹ {e(t['back'])}</a><span>Japan Power Spot Journey</span></div>
<nav class="langs" aria-label="Language">{langs}</nav>
<h1>{e(t['title'])}</h1>
<p class="lead">{e(t['lead'])}</p>
<div class="grid">
{cards}</div>
</main>
<div id="big" role="dialog" aria-modal="true" aria-label="{e(t['title'])}">
  <div class="hint" lang="ja">この画面をご覧ください</div>
  <div class="j" lang="ja"></div><div class="r"></div><div class="m"></div>
  <button class="x" type="button">{e(t['close'])}</button>
</div>
<script>
(function(){{var big=document.getElementById('big'),last=null;
function open(b){{last=b;big.querySelector('.j').textContent=b.dataset.j;big.querySelector('.r').textContent=b.dataset.r;big.querySelector('.m').textContent=b.dataset.m;big.classList.add('on');big.querySelector('.x').focus();if(window.gtag)gtag('event','card_show',{{card:b.dataset.id,lang:'{code}'}});}}
function close(){{big.classList.remove('on');if(last)last.focus();}}
document.querySelectorAll('button.card').forEach(function(b){{b.addEventListener('click',function(){{open(b);}});}});
big.addEventListener('click',close);document.addEventListener('keydown',function(ev){{if(ev.key==='Escape')close();}});}})();
</script>
<script src="../../assets/js/pwa.js" defer></script>
</body></html>
"""

for code, _ in LANGS:
    p = os.path.join(ROOT, OUT, code)
    os.makedirs(p, exist_ok=True)
    open(os.path.join(p, 'index.html'), 'w', encoding='utf-8').write(page(code))
    print('wrote', os.path.join(OUT, code, 'index.html'))
