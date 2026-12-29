"""Static inventory. Run from repository root with Python 3 and lxml."""
from collections import Counter, defaultdict
from pathlib import Path
from urllib.parse import urljoin, urlsplit, unquote
from lxml import html
import json, subprocess, re, sys, csv
from datetime import date

out = Path(sys.argv[1])
out.mkdir(exist_ok=True, parents=True)
files = set(subprocess.check_output(['git','ls-files','-z']).decode().split('\0')[:-1])
pages = sorted(p for p in files if p.endswith('.html'))
root = 'https://motonory-a.github.io/japan-power-spots/'
languages = {'en':'en','zh':'zh-Hant','ko':'ko','fr':'fr','es':'es'}
rows, refs, anchors, links = [], defaultdict(set), {}, []
external = defaultdict(set)
counts = Counter()
def flag(p,k,v):
    rows.append((k,p,str(v).strip()))
    counts[k]+=1
for p in pages:
    tree=html.fromstring(Path(p).read_text())
    if p.startswith('google') and 'verification' in tree.text_content():continue
    lang=tree.get('lang','')
    expect=languages.get(p.split('/')[0])
    if not lang or expect and lang!=expect:flag(p,'lang',lang)
    alt=tree.xpath('//link[@hreflang]/@hreflang')
    if alt:
        missing=set(['ja',*languages.values()])-set(alt)
        if missing:flag(p,'hreflang',','.join(sorted(missing)))
    anchors[p]=set(tree.xpath('//*[@id]/@id|//a/@name'))
    heads=tree.xpath('//*[self::h1 or self::h2 or self::h3 or self::h4 or self::h5 or self::h6]')
    levels=[int(h.tag[1]) for h in heads]
    if levels.count(1)!=1:flag(p,'h1',levels.count(1))
    if any(b>a+1 for a,b in zip(levels,levels[1:])):flag(p,'skip',','.join(map(str,levels[:20])))
    for h in heads:
        if not h.text_content().strip() and not h.xpath('.//img[@alt]|@aria-label'):flag(p,'empty',h.get('id') or h.tag)
    scripts=tree.xpath('//script/@src')
    # Also collect localized dates for review. Do not interpret historical dates as errors.
    for el in tree.xpath('//script|//style|//template'):el.drop_tree()
    text=' '.join(tree.text_content().split())
    for value in sorted(set(re.findall(r'(?<!\d)20(?:0\d|1\d|2[0-6])(?:年(?:\d{1,2}月(?:\d{1,2}日)?)?|[-./]\d{1,2}[-./]\d{1,2})(?!\d)',text))):
        nums=list(map(int,re.findall(r'\d+',value)))
        try:
            if date(*(nums+[12,31][len(nums)-1:]))>=date(2026,12,25):continue
        except ValueError:pass
        i=text.find(value)
        flag(p,'date',text[max(0,i-18):i+len(value)+28])
    month=r'(?:January|February|March|April|May|June|July|August|September|October|November|December|janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)'
    for m in re.finditer(month+r' (?:[0-9]{1,2},? |de )?20(?:0[0-9]|1[0-9]|2[0-6])\b|20(?:0[0-9]|1[0-9]|2[0-6])년(?: *[0-9]+월)?',text,re.I):
        flag(p,'date-review',text[max(0,m.start()-18):m.end()+28])
    urls=scripts+tree.xpath('//@href|//img/@src|//source/@src|//video/@poster')
    for group in tree.xpath('//@srcset'):
        urls.extend(part.strip().split()[0] for part in group.split(',') if part.strip())
    for u in set(urls):
        if not u or u.startswith(('data:','tel:','mailto:','javascript:')):continue
        url=urljoin(root+p,u)
        if not url.startswith(root):
            if url.startswith('http'):external[url.split('#')[0]].add(p)
            continue
        path=unquote(urlsplit(url).path[len('/japan-power-spots/'):])
        if not path or path.endswith('/'):path+='index.html'
        if path not in files and path+'/index.html' in files:path+='/index.html'
        refs[path].add(p)
        if path not in files:flag(p,'missing',u)
        elif '#' in u and urlsplit(url).fragment:links.append((p,path,unquote(urlsplit(url).fragment)))
# Gourmet pages resolve #d via JS and data/gourmet.js rather than static IDs.
food=json.loads(Path('data/gourmet.js').read_text().split('var GOURMET = ',1)[1].strip().rstrip(';'))
dishes={dish[0] for group in food.values() for dish in group}
for p,path,frag in links:
    if path.endswith('gourmet.html') and frag.startswith('d=') and frag[2:] in dishes:
        continue
    if path in anchors and frag not in anchors[path]:flag(p,'fragment',path+'#'+frag)
for p in sorted(files):
    if p.lower().endswith(('.png','.jpg','.jpeg','.webp','.avif','.gif','.svg')) and not p.startswith(('ios-app/','store/')):
        size=Path(p).stat().st_size
        if size>512000:flag(p,'heavy',str(size)+' bytes / '+str(len(refs[p]))+' pages')
for filename,values in [('issues',sorted(rows)),('external',[(url,len(src),min(src)) for url,src in sorted(external.items())])]:
    with (out/(filename+'.tsv')).open('w') as f:
        csv.writer(f,delimiter='\t',lineterminator='\n').writerows(values)
print(len(pages),len(refs),len(external),counts)
