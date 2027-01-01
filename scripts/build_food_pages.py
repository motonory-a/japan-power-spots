"""参拝グルメのページ food.html を6言語分作る。 python3 scripts/build_food_pages.py [--check]"""
import os, sys
from html import escape as e

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SITE = 'https://motonory-a.github.io/japan-power-spots/'
# code: (html の lang, 題, 説明, サイト名, og の地域, 自分の呼び名, JavaScript が動かない時の案内)
L = {
    'ja': ('ja', '参拝グルメを探す｜聖地の近くで食べる店', 'お参りの前後に寄れるお店を、料理から、県や聖地から探せます。公式の案内で1店ずつ確かめ、確かめた日と公式へのリンクを添えました。', '開運パワースポット巡り', 'ja_JP', '日本語', 'この画面を見るには、ブラウザーの JavaScript を使えるようにしてください。名物は「ご当地グルメ図鑑」でも見られます。'),
    'en': ('en', 'Food near Japan’s sacred sites | Search by dish or sacred site', 'Find places to eat before or after visiting a shrine or temple, by dish, prefecture or site. Each place was checked against official information, with the date and a link.', 'Japan Power Spot Journey', 'en_US', 'English', 'Please turn on JavaScript to use this page.'),
    'zh': ('zh-Hant', '參拜美食搜尋｜聖地附近的店家', '從料理、縣市或聖地，尋找參拜前後可順道前往的店。每家店都以官方資訊確認，並附上確認日期與官方連結。', '日本能量景點之旅', 'zh_TW', '中文', '請開啟瀏覽器的 JavaScript 以使用此頁面。'),
    'ko': ('ko', '참배길 먹거리 찾기｜성지 근처 가게', '음식, 지역, 성지로 참배 전후에 들르기 좋은 가게를 찾을 수 있습니다. 공식 안내로 한 곳씩 확인하고 확인한 날짜와 공식 링크를 함께 실었습니다.', '일본 파워스폿 여행', 'ko_KR', '한국어', '이 페이지를 보려면 JavaScript를 켜 주세요.'),
    'fr': ('fr', 'Où manger près des lieux sacrés du Japon', 'Trouvez où manger avant ou après la visite d’un sanctuaire ou d’un temple : par plat, préfecture ou lieu. Chaque adresse est vérifiée auprès de sources officielles, avec date et lien.', 'Japan Power Spot Journey', 'fr_FR', 'Français', 'Activez JavaScript pour utiliser cette page.'),
    'es': ('es', 'Dónde comer cerca de los lugares sagrados de Japón', 'Encuentra dónde comer antes o después de visitar un santuario o templo: por plato, prefectura o lugar. Cada local se verificó con información oficial, con fecha y enlace.', 'Japan Power Spot Journey', 'es_ES', 'Español', 'Activa JavaScript para usar esta página.'),
}


# 画面の部品。先に一度に取らせて、順番待ちをなくす
MODULES = ['page', 'near', 'edition', 'settings', 'screen', 'screen-labels', 'labels', 'catalog', 'map', 'session', 'storage']
# 部品が届く前から出す上の帯(screen.mjs と同じ形)
SHELL = {'ja': ('パワスポ巡り', '読み込み中'), 'en': ('Power Spot Journey', 'Loading'), 'zh': ('能量景點之旅', '載入中'), 'ko': ('파워스폿 여행', '불러오는 중'),
         'fr': ('Power Spot Journey', 'Chargement'), 'es': ('Power Spot Journey', 'Cargando')}


def url(c):
    return SITE + ('' if c == 'ja' else c + '/') + 'food.html'


def page(code):
    lang, title, desc, site, loc, _, nojs = L[code]
    import json
    ld = json.dumps({'@context':'https://schema.org','@type':'WebPage','name':title+'｜'+site,'inLanguage':lang,'url':url(code)},ensure_ascii=False).replace('<',r'\u003c')
    up = '' if code == 'ja' else '../'
    alternates = '\n'.join(f'<link rel="alternate" hreflang="{L[c][0]}" href="{url(c)}">' for c in L)
    guide = {'ja':'ご当地グルメ図鑑へ','en':'Local Food Guide','ko':'일본 지역 음식 도감','fr':'Guide de la cuisine locale','es':'Guía de comida local','zh':'回到日本在地美食圖鑑'}[code]
    langs = ''.join(f'<a href="{up}{"" if c == "ja" else c + "/"}food.html" lang="{L[c][0]}" hreflang="{L[c][0]}">{L[c][5]}</a>' for c in L if c != code)
    head = '\n'.join(f'<link rel="modulepreload" href="{up}assets/js/psj-food/{m}.mjs">' for m in MODULES)
    brand, loading = SHELL[code]
    extra = f'\n<script defer src="{up}data/gourmet-{code}.js?v=3.23.0"></script>' if code in ('zh', 'ko', 'fr', 'es') else ''
    return f'''<!DOCTYPE html>
<html lang="{lang}" data-glang="{code}">
<head>
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-CX2WH9VGQ5"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}gtag('js',new Date());gtag('config','G-CX2WH9VGQ5');</script>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{e(title)}｜{e(site)}</title>
<script type="application/ld+json">{ld}</script>
<meta name="description" content="{e(desc)}">
<meta name="theme-color" content="#4B2D7E">
<link rel="canonical" href="{url(code)}">
{alternates}
<link rel="alternate" hreflang="x-default" href="{url('en')}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="{e(site)}">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{url(code)}">
<meta property="og:image" content="{SITE}assets/img/hero-1200.jpg">
<meta property="og:locale" content="{loc}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{up}assets/img/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="{up}apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@600;700&display=swap">
<link rel="stylesheet" href="{up}assets/css/psj-food.css">
{head}
<link rel="manifest" href="{up}manifest.webmanifest">
</head>
<body class="pf-page">
<div id="food" class="pf"><header class="pf-head"><span></span><a class="pf-brand" href="./">{e(brand)}</a><span></span></header><p class="pf-wait">{e(loading)}<br><a class="pf-back" href="gourmet.html">{e(guide)}</a></p><noscript><p class="pf-status">{e(nojs)}</p></noscript></div>
<nav class="pf-langs" aria-label="Language">{langs}</nav>
<script defer src="{up}assets/js/config.js?v=3.23.0"></script>
<script defer src="{up}assets/js/analytics.js?v=3.23.0"></script>
<script defer src="{up}data/gourmet.js?v=3.23.0"></script>{extra}
<script type="module" src="{up}assets/js/psj-food/page.mjs"></script>
<script src="{up}assets/js/pwa.js" defer></script>
</body>
</html>
'''


old = []
for code in L:
    path = os.path.join(ROOT, '' if code == 'ja' else code, 'food.html')
    text = page(code)
    if not os.path.exists(path) or open(path, encoding='utf-8').read() != text:
        old.append(path)
        if '--check' not in sys.argv:
            os.makedirs(os.path.dirname(path), exist_ok=True)
            with open(path, 'w', encoding='utf-8') as f:
                f.write(text)
if '--check' in sys.argv and old:
    sys.exit('古いページ: ' + ' '.join(old))
print('food.html 6言語', '最新' if not old else f'{len(old)}枚を更新')
