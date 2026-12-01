#!/usr/bin/env python3
"""Google Play のストア用スクリーンショットを5言語で撮る(GitHub Actions の store-shots.yml で動かす)。
出力:store/shots/<言語>/<番号>-<名前>.png(1080×1920、縦9:16)。公開中のサイトを撮る。"""
import os, sys
from playwright.sync_api import sync_playwright
BASE = 'https://motonory-a.github.io/japan-power-spots/'
LANGS = {'en': 'en', 'ko': 'ko', 'zh-Hant': 'zh', 'fr': 'fr', 'es': 'es'}
SHOTS = [  # (名前, パス, スクロール先のセレクタ)
    ('home', '', None),
    ('kyoto', 'cities/kyoto/', None),
    ('bites', '', '.ed-bites, #bites'),
    ('nearby', 'cities/kyoto/', '.ed-nearby'),
    ('finder', 'finder/', None),
]
out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'store', 'shots')
with sync_playwright() as p:
    b = p.chromium.launch()
    for code, d in LANGS.items():
        ctx = b.new_context(viewport={'width': 412, 'height': 732}, device_scale_factor=1080 / 412, locale=code, is_mobile=True, has_touch=True)
        pg = ctx.new_page()
        os.makedirs(os.path.join(out, code), exist_ok=True)
        for i, (name, path, sel) in enumerate(SHOTS, 1):
            pg.goto(BASE + d + '/' + path, wait_until='networkidle')
            pg.wait_for_timeout(2500)
            pg.add_style_tag(content='.psj-share,.psj-qr,.psj-toast{display:none!important}')
            if sel:
                # 画像の読み込みで位置がずれるので、2回合わせる(見出しが上の帯の下に来るように)
                for _ in range(2):
                    pg.evaluate("s => { const e = document.querySelector(s); if (e) window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 64); }", sel)
                    pg.wait_for_timeout(1500)
            f = os.path.join(out, code, '%d-%s.png' % (i, name))
            pg.screenshot(path=f)
            print('ok', f)
        ctx.close()
    b.close()
