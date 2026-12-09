# -*- coding: utf-8 -*-
"""旅行会社・ガイド向け紹介ページ(6言語)。確認用:partners-next/<言語>/index.html
使い方: python3 scripts/build_partners.py [出力フォルダ名(既定 partners-next)]"""
import html, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from partners_data import T, PLAY
import qrcode
from PIL import Image

OUT = sys.argv[1] if len(sys.argv) > 1 else 'partners-next'
ROOT = os.path.join(os.path.dirname(__file__), '..')
LANGS = [('en', 'English'), ('ko', '한국어'), ('zh', '繁體中文'), ('fr', 'Français'), ('es', 'Español'), ('ja', '日本語')]
MAT = {'ja': 'en'}  # 無料資料のリンク先言語
e = html.escape
base = os.path.join(ROOT, OUT)
os.makedirs(os.path.join(base, 'img'), exist_ok=True)

# QR(ストアのページ)
qrcode.make(PLAY, box_size=10, border=2).save(os.path.join(base, 'img', 'qr-play.png'))
# 画面写真を小さくしてコピー
for sh in sorted({t['shots'] for t in T.values()}):
    for n in ['1-home', '3-bites', '4-nearby']:
        src = os.path.join(ROOT, 'store', 'shots', sh, n + '.png')
        im = Image.open(src).convert('RGB')
        im.thumbnail((360, 640))
        im.save(os.path.join(base, 'img', f'{sh}-{n}.webp'), quality=82)

CSS = """
*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;background:#fbf6ee;color:#241a33;line-height:1.6}
main{max-width:760px;margin:0 auto;padding:16px 18px 64px}
.langs{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 12px}
.langs a{font-size:13px;padding:4px 10px;border-radius:999px;border:1px solid #dccfbd;color:#4a2a8a;text-decoration:none;background:#fff}
.langs a[aria-current]{background:#4a2a8a;color:#fff;border-color:#4a2a8a}
.kick{font-size:14px;color:#7a6c86;margin:8px 0 0}h1{font-size:28px;line-height:1.3;margin:4px 0 8px}
h2{font-size:19px;margin:30px 0 8px}
.get{display:flex;gap:16px;align-items:center;flex-wrap:wrap;background:#fff;border:1px solid #e6dccd;border-radius:16px;padding:14px}
.get img{width:120px;height:120px}.btn{display:inline-block;background:#241a33;color:#fff;padding:10px 16px;border-radius:10px;text-decoration:none;font-weight:600}
.small{font-size:13px;color:#5c5068}
.shots{display:flex;gap:10px;overflow-x:auto;padding:4px 0}.shots img{width:170px;border-radius:14px;border:1px solid #e6dccd;flex:0 0 auto}
ul{padding-left:20px}li{margin:4px 0}
.free a{display:block;background:#fff;border:1px solid #e6dccd;border-radius:12px;padding:12px 14px;margin:8px 0;color:#4a2a8a;text-decoration:none;font-weight:600}
form{background:#fff;border:1px solid #e6dccd;border-radius:16px;padding:14px;display:grid;gap:8px}
label{font-size:14px}input[type=text],input[type=email]{width:100%;padding:8px 10px;border:1px solid #dccfbd;border-radius:8px;font:inherit}
.ck{display:flex;gap:8px;align-items:flex-start}button[disabled]{opacity:.5;padding:10px 16px;border-radius:10px;border:0;background:#241a33;color:#fff;font:inherit}
"""

def page(code):
    t = T[code]
    langs = ''.join(f'<a href="../{c}/"{" aria-current=\"page\"" if c == code else ""}>{e(n)}</a>' for c, n in LANGS)
    shots = ''.join(f'<img src="../img/{t["shots"]}-{n}.webp" alt="" loading="lazy">' for n in ['1-home', '3-bites', '4-nearby'])
    ml = MAT.get(code, code)
    free = ''.join(f'<a href="../../{p}-next/{ml}/">{e(n)} ›</a>' for n, p in t['free'])
    li = lambda xs: ''.join(f'<li>{e(x)}</li>' for x in xs)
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
<nav class="langs" aria-label="Language">{langs}</nav>
<p class="kick">{e(t['title'])}</p>
<h1>{e(t['h1'])}</h1>
<p>{e(t['lead'])}</p>
<div class="get"><img src="../img/qr-play.png" alt=""><div><a class="btn" href="{PLAY}">{e(t['play'])}</a><p class="small">{e(t['qr'])}<br>{e(t['soon'])}</p></div></div>
<div class="shots">{shots}</div>
<h2>{e(t['what_h'])}</h2><ul>{li(t['what'])}</ul>
<h2>{e(t['free_h'])}</h2><div class="free">{free}</div><p class="small">{e(t['free_note'])}</p>
<h2>{e(t['use_h'])}</h2><ul>{li(t['use'])}</ul>
<h2>{e(t['logo_h'])}</h2><p>{e(t['logo'])}</p>
<h2>{e(t['count_h'])}</h2><p>{e(t['count'])}</p>
<h2>{e(t['news_h'])}</h2><p>{e(t['news'])}</p>
<form onsubmit="return false">
<label>{e(t['f_company'])}<input type="text" disabled></label>
<label>{e(t['f_email'])}<input type="email" disabled></label>
<label>{e(t['f_country'])}<input type="text" disabled></label>
<label>{e(t['f_lang'])}<input type="text" disabled></label>
<label class="ck"><input type="checkbox" disabled><span>{e(t['f_agree'])}</span></label>
<button disabled>{e(t['f_send'])}</button><p class="small">{e(t['f_soon'])}</p>
</form>
<h2>{e(t['contact_h'])}</h2><p>{e(t['contact'])}<br><a href="mailto:akimoto@ryuride.co.jp">akimoto@ryuride.co.jp</a></p>
<p class="small"><a href="../../privacy/">Privacy Policy</a></p>
</main>
<script src="../../assets/js/pwa.js" defer></script>
</body></html>
"""

for code, _ in LANGS:
    p = os.path.join(base, code)
    os.makedirs(p, exist_ok=True)
    open(os.path.join(p, 'index.html'), 'w', encoding='utf-8').write(page(code))
    print('wrote', os.path.join(OUT, code, 'index.html'))
