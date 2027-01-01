# gourmet.html（日本語）から en/zh/ko/fr/es の gourmet.html を作る
import os, re
root = os.path.join(os.path.dirname(__file__), '..')
src = open(os.path.join(root, 'gourmet.html'), encoding='utf-8').read()
L = {
 'en': ('en', 'Local Food Guide', 'Explore local dishes from all 47 prefectures with photos and AI illustrations.', 'Local Food Guide', 'Explore local dishes from all 47 prefectures with photos and AI illustrations.', '← Japan Power Spot Journey', 'Dish photos come from Wikimedia Commons, except those marked “AI image”, which are AI-generated illustrations. Tap a photo to see it larger, with the photographer and license (or a note that it is an illustration).', 'Seasons and opening hours can change. Please check before you go.', 'Japan Power Spot Journey', 'en_US'),
 'zh': ('zh-Hant', '日本在地美食圖鑑', '透過照片和 AI 示意圖，探索日本47個都道府縣的名產。', '日本在地美食圖鑑', '透過照片和 AI 示意圖，探索日本47個都道府縣的名產。', '← 日本能量景點之旅', '料理照片來自 Wikimedia Commons；標有「AI image」的是用AI製作的示意圖。點選照片可放大，並顯示攝影者與授權（或示意圖說明）。', '產季與店家營業時間可能變動，出發前請先確認。', '日本能量景點之旅', 'zh_TW'),
 'ko': ('ko', '일본 지역 음식 도감', '사진과 AI 이미지로 47개 도도부현의 명물을 살펴보세요.', '일본 지역 음식 도감', '사진과 AI 이미지로 47개 도도부현의 명물을 살펴보세요.', '← 일본 파워스폿 여행', '요리 사진은 Wikimedia Commons의 것이며, 「AI image」 표시가 있는 것은 AI로 만든 이미지입니다. 사진을 누르면 크게 보이며 촬영자와 라이선스(또는 이미지라는 안내)가 나옵니다.', '제철 시기나 가게 영업시간은 바뀔 수 있어요. 가기 전에 확인해 주세요.', '일본 파워스폿 여행', 'ko_KR'),
 'fr': ('fr', 'Guide de la cuisine locale', 'Découvrez les spécialités des 47 préfectures en photos et illustrations générées par IA.', 'Guide de la cuisine locale', 'Découvrez les spécialités des 47 préfectures en photos et illustrations générées par IA.', '← Japan Power Spot Journey', 'Les photos viennent de Wikimedia Commons, sauf celles marquées « AI image », qui sont des illustrations créées par IA. Touchez une photo pour l’agrandir : l’auteur et la licence (ou la mention d’illustration) s’affichent.', 'Les saisons et horaires peuvent changer. Vérifiez avant de partir.', 'Japan Power Spot Journey', 'fr_FR'),
 'es': ('es', 'Guía de comida local', 'Explora las especialidades de las 47 prefecturas con fotos e ilustraciones generadas por IA.', 'Guía de comida local', 'Explora las especialidades de las 47 prefecturas con fotos e ilustraciones generadas por IA.', '← Japan Power Spot Journey', 'Las fotos son de Wikimedia Commons, salvo las marcadas «AI image», que son ilustraciones hechas con IA. Toca una foto para verla grande, con el autor y la licencia (o el aviso de ilustración).', 'Las temporadas y horarios pueden cambiar. Compruébalo antes de ir.', 'Japan Power Spot Journey', 'es_ES'),
}
FOOD = {'en': 'Places to eat near sacred sites', 'zh': '參拜美食搜尋（聖地附近的店家）', 'ko': '참배길 먹거리 찾기(성지 근처 가게)', 'fr': 'Où manger près des lieux sacrés', 'es': 'Dónde comer cerca de los lugares sagrados'}  # 参拝グルメ(food.html)への入口
for code, (hl, title, desc, h1, lead, back, f1, f2, site, loc) in L.items():
    s = src.replace('href="manifest.webmanifest"', 'href="../manifest.webmanifest"')
    s = s.replace('<html lang="ja" data-glang="ja" data-spots="./">', f'<html lang="{hl}" data-glang="{code}" data-spots="./">')
    s = re.sub(r'<title>.*?</title>', f'<title>{title}</title>', s)
    s = re.sub(r'<meta name="description" content=".*?">', f'<meta name="description" content="{desc}">', s)
    s = s.replace('https://motonory-a.github.io/japan-power-spots/gourmet.html">\n<link rel="alternate" hreflang="ja"', f'https://motonory-a.github.io/japan-power-spots/{code}/gourmet.html">\n<link rel="alternate" hreflang="ja"', 1)
    s = re.sub(r'<meta property="og:title" content=".*?">', f'<meta property="og:title" content="{h1}">', s)
    s = re.sub(r'<meta property="og:description" content=".*?">', f'<meta property="og:description" content="{desc}">', s)
    s = s.replace('<meta property="og:url" content="https://motonory-a.github.io/japan-power-spots/gourmet.html">', f'<meta property="og:url" content="https://motonory-a.github.io/japan-power-spots/{code}/gourmet.html">')
    s = s.replace('content="開運パワースポット巡り">', f'content="{site}">').replace('ja_JP', loc)
    s = s.replace('href="assets/', 'href="../assets/').replace('src="assets/', 'src="../assets/').replace('src="data/', 'src="../data/').replace('href="apple-touch-icon.png"', 'href="../apple-touch-icon.png"')
    langs = '<a href="../gourmet.html" lang="ja">日本語</a>' + ''.join(f'<a href="../{c}/gourmet.html">{n}</a>' for c, n in [('en', 'English'), ('zh', '中文'), ('ko', '한국어'), ('fr', 'FR'), ('es', 'ES')] if c != code)
    s = re.sub(r'<span class="g-langs">.*?</span>', f'<span class="g-langs">{langs}</span>', s)
    s = s.replace('<a href="./">← 開運パワースポット巡り</a>', f'<a href="./">{back}</a>')
    s = s.replace('<h1>ご当地グルメ図鑑</h1>', f'<h1>{h1}</h1>')
    s = re.sub(r'<p class="g-lead">.*?</p>', f'<p class="g-lead">{lead}</p>', s, flags=re.S)
    s = re.sub(r'<a class="g-go" href="food.html">.*?</a>', '<a class="g-go" href="food.html">' + FOOD[code] + '</a>', s)
    s = re.sub(r'<footer class="g-foot">.*?</footer>', f'<footer class="g-foot">\n  <p>{f1}</p>\n  <p>{f2}</p>\n  <p><a href="./">{site}</a> · Akki</p>\n</footer>', s, flags=re.S)
    if code != 'en':
        s = re.sub(r'<script src="../data/gourmet\.js(\?[^"]*)?"></script>', lambda match:
                   match[0] + f'\n<script src="../data/gourmet-{code}.js{match[1] or ""}"></script>', s)
    import json
    data = json.dumps({'@context':'https://schema.org','@type':'WebPage','name':title,'inLanguage':hl,'url':f'https://motonory-a.github.io/japan-power-spots/{code}/gourmet.html'},ensure_ascii=False).replace('<',r'\u003c')
    s = re.sub(r'<script type="application/ld\+json">.*?</script>',lambda _: '<script type="application/ld+json">'+data+'</script>',s,count=1)
    os.makedirs(os.path.join(root, code), exist_ok=True)
    open(os.path.join(root, code, 'gourmet.html'), 'w', encoding='utf-8').write(s)
    print(code, 'ok')
