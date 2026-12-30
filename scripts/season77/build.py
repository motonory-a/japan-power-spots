"""Generate the January edition offline. Each .txt row is ja|en|zh-Hant|ko|fr|es.
An @ line is a shared bilingual place heading. See tests/season77.cjs for checks.
"""
import json
import re
from html import escape
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[1] / 'season'
URL = 'https://motonory-a.github.io/japan-power-spots/season/'
LANGS = {'ja': '日本語', 'en': 'English', 'zh-Hant': '繁體中文',
         'ko': '한국어', 'fr': 'Français', 'es': 'Español'}
FOLDERS = dict(zip(LANGS, ['', 'en/', 'zh/', 'ko/', 'fr/', 'es/']))
CATALOG = json.loads((HERE / 'links.json').read_text(encoding='utf-8'))


def read_rows(file):
    for line in (HERE / (file + '.txt')).read_text(encoding='utf-8').splitlines():
        yield line.split('|')


def translate(row, lang):
    if row[0].startswith('@') and len(row) == 1:
        return row[0][1:]
    if len(row) != len(LANGS) or not all(row):
        raise ValueError(row)
    return row[list(LANGS).index(lang)]


def path(lang, number):
    if number:
        return FOLDERS[lang] + f'2027-{number}.html'
    return FOLDERS[lang] + ('index.html' if FOLDERS[lang] else '')


def items(pairs, cls):
    return f'<ul class="{cls}">' + ''.join(
        f'<li><a href="{escape(url)}">{escape(label)}</a></li>'
        for url, label in pairs) + '</ul>'


def render(lang, num, articles, ui):
    prefix = '../' if FOLDERS[lang] else ''
    root = prefix + '../'
    canonical = URL + path(lang, num)
    alt, switch = [], []
    for code, name in LANGS.items():
        target = path(code, num)
        alt.append(f'<link rel="alternate" hreflang="{code}" href="{URL}{target}">')
        current = ' aria-current="page"' if code == lang else ''
        switch.append(f'<a href="{prefix + target or "./"}" lang="{code}"{current}>{name}</a>')

    schema = ''
    if num:
        title, intro, *body = articles[num]
        if len(body) != 12:
            raise ValueError(num)
        meta = CATALOG[num]
        sections = [f'<aside><b>{ui["check"]}</b>{ui[num]}</aside>']
        for h, p in zip(body[:6:2], body[1:6:2]):
            sections.append(f'<h2>{escape(h)}</h2>\n<p>{escape(p)}</p>')
        sections.append(f'<h2>{ui["faq"]}</h2>')
        questions = []
        for q, a in zip(body[6::2], body[7::2]):
            sections.append(f'<details><summary>{escape(q)}</summary><p>{escape(a)}</p></details>')
            questions.append({'@type': 'Question', 'name': q,
                              'acceptedAnswer': {'@type': 'Answer', 'text': a}})
        faq = {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': questions}
        schema = '<script type="application/ld+json">' + json.dumps(faq, ensure_ascii=False) + '</script>'
        for key, pairs in [
            ('refs', meta['sources'].items()),
            ('spots', [(root + k, v) for k, v in meta['spots'].items()]),
            ('related', [(f'2027-{n}.html', articles[n][0]) for n in meta['related']]),
        ]:
            sections.extend([f'<h2>{ui[key]}</h2>', items(pairs, key)])
        badge = ui['series'] + '　/　' + str(list(articles).index(num) + 1).zfill(2)
    else:
        title, intro = ui['series'], ui['intro']
        ld = {'@context':'https://schema.org','@type':'CollectionPage','name':title+' 2027 | '+ui['site'],'inLanguage':lang,'url':canonical}
        schema = '<script type="application/ld+json">' + json.dumps(ld,ensure_ascii=False).replace('<',r'\u003c') + '</script>'
        badge = ui['site']
        sections = ['<ol>']
        for i, (n, row) in enumerate(articles.items(), 1):
            sections.append(f'<li><a href="2027-{n}.html"><span>{i:02}</span>{escape(row[0])}</a></li>')
        sections.append('</ol>')
        sections.append(f'<aside><b>{ui["setsubun"]}</b>{ui["rites"]}</aside>')
    title, intro = escape(title), escape(intro)
    home = root + FOLDERS[lang]
    nav = f'<a href="{home}">{ui["site"]}</a><a href="./">{ui["back"]}</a>'
    newline = '\n'
    return f"""<!doctype html>
<html lang="{lang}">
<head>
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-CX2WH9VGQ5"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}gtag('js',new Date());gtag('config','G-CX2WH9VGQ5');</script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} 2027 | {ui["site"]}</title>
<meta name="description" content="{intro}">
<link rel="canonical" href="{canonical}">
{newline.join(alt)}
<meta property="og:title" content="{title} 2027">
<meta property="og:description" content="{intro}">
<meta property="og:url" content="{canonical}">
<meta property="og:type" content="{'article' if num else 'website'}">
<link rel="manifest" href="{root}manifest.webmanifest">
<link rel="stylesheet" href="{prefix}season.css">
{schema}
</head>
<body>
<header><nav>{nav}</nav></header>
<nav class="languages" aria-label="{ui['language']}">{''.join(switch)}</nav>
<main><article>
<p class="label">2027　{badge}</p>
<h1>{title}</h1>
<p>{intro}</p>
{newline.join(sections)}
</article></main>
<footer><nav>{nav}</nav></footer>
<script src="{root}assets/js/pwa.js" defer></script>
</body></html>
"""


if __name__ == '__main__':
    # Never drop another edition from a shared index by rerunning this generator.
    for folder in FOLDERS.values():
        index = OUT / folder / 'index.html'
        if index.exists():
            previous = set(re.findall(r'\d{4}-\d{2}\.html', index.read_text(encoding='utf-8')))
            extra = previous - {f'2027-{n}.html' for n in CATALOG}
            if extra:
                raise SystemExit(f'Preserve additional articles in {index} before rebuilding: {extra}')
    for language in LANGS:
        texts = {n: [translate(row, language) for row in read_rows(n)] for n in CATALOG}
        labels = {k: escape(translate(row, language)) for k, *row in read_rows('labels')}
        for number in ['', *texts]:
            dest = OUT / (path(language, number) or 'index.html')
            dest.parent.mkdir(exist_ok=True)
            dest.write_text(render(language, number, texts, labels), encoding='utf-8')
