"""Static regression for public URLs. Run with Python and lxml at the repository root."""
from pathlib import Path as P
import re,json,collections as C,datetime as dt,unicodedata as uni,subprocess as sp
from urllib.parse import urlsplit,urljoin,unquote
from lxml import html,etree
allfiles=set(sp.check_output(['git','ls-tree','-r','--name-only','HEAD']).decode().splitlines())
site='https://motonory-a.github.io/japan-power-spots/'
def rel(u):
 if not u.startswith(site):return None
 x=unquote(urlsplit(u).path[len('/japan-power-spots/'):])
 if not x or x.endswith('/'):x+='index.html'
 if x not in allfiles and x+'/index.html' in allfiles:x+='/index.html'
 if x not in allfiles and x+'.html' in allfiles:x+='.html'
 return x
index=set(rel(x.text) for x in etree.parse('sitemap.xml').findall('.//{*}loc'))
def strip(x):return ' '.join(uni.normalize('NFKC',x).split())
pages={};urls=[];ext=set();dates=[]
for f in sorted(k for k in allfiles if k.endswith('.html') and P(k).exists()):
 s=P(f).read_text();page=html.fromstring(s);title=strip(page.findtext('.//title',''))
 pages[f]=(title,set(page.xpath('//@id|//a/@name')))
 base=urljoin(site+f,next(iter(page.xpath('//base/@href')),''))
 for e in page.xpath('//*[@href or @src or @srcset or @action or @poster]'):
  for key in ('href','src','action','poster','srcset'):
   if key not in e.attrib or e.tag=='base':continue
   values=[e.get(key)]
   if key=='srcset':values=[z.strip().split()[0] for z in values[0].split(',') if z.strip()]
   for val in values:
    if re.match(r'^(?:data|mailto|tel|javascript|blob):|^#$',val) or '${' in val:continue
    url=urljoin(base,val.strip())
    dst=rel(url)
    if dst is not None:urls.append((f,e.sourceline,dst,unquote(urlsplit(url).fragment),e.tag,key))
    elif url.startswith('http'):ext.add(url)
 for e in page.xpath('//script|//style|//template|//noscript'):e.drop_tree()
 text=strip(' '.join(page.itertext()))
 for hit in re.finditer(r'(?<![0-9])(20[0-2]\d)\s*[年./-]\s*(\d{1,2})\s*[月./-]\s*(\d{1,2})日?',text):
  try:d=dt.date(*map(int,hit.groups()))
  except:continue
  if d<dt.date(2026,12,29):dates.append((f,str(d),text[max(0,hit.start()-14):hit.end()+16]))
public=set(f for f in index if f in pages)
for i in range(20):
 old=len(public);public.update(d for f,l,d,h,t,k in urls if f in public and d in pages)
 if len(public)==old:break
assert not index-set(pages), 'Check the checkout and missing sitemap pages'
assert not index-allfiles
names=C.defaultdict(list)
for f in sorted(public):
    title=pages[f][0]
    if title:names[title].append(f)
conflicts=[g for g in names.values() if len(g)>1]
assert not conflicts, conflicts
osm=P('data/spots-osm.js').read_text()
dishes=P('data/gourmet.js').read_text()
bad=[]
for f,line,d,h,tag,k in urls:
    if f not in public:continue
    if d not in allfiles or (d.endswith(".html") and d not in pages):bad.append((f,line,d));continue
    if not h or d not in pages or h in pages[d][1]:continue
    if d=='index.html' and h.startswith('spot=osm-') and json.dumps(h[9:]) in osm:continue
    if d.endswith('gourmet.html') and h.startswith('d=') and json.dumps(h.split('&')[0][2:],ensure_ascii=False) in dishes:continue
    bad.append((f,line,d))
assert not bad,bad[:10]
past=[r for r in dates if r[0] in public]
print('Past date mentions (review, do not automatically overwrite):',len(past),'pages:',len(set(r[0] for r in past)))
print('pages',len(public),'references',sum(u[0] in public for u in urls),'broken',len(bad),'duplicate titles',len(conflicts))
