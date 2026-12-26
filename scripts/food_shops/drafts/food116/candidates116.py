"""Recreate and audit FOOD-ADD-116. This file has no publication path."""
from pathlib import Path
import argparse, collections, json, re
from html.parser import HTMLParser
from urllib.parse import urlsplit

HERE = Path(__file__).resolve().parent
DATA = HERE / 'candidates.jsonl'
SOURCES = json.loads((HERE/'sources.json').read_text())
CALENDAR = {'www.toranomonhills.com':('虎ノ門', '12/28 12/29 12/30 12/31 1/1 1/2 1/3'),
            'www.azabudai-hills.com':('麻布台', '12/31 1/1 1/4'),
            'kintetsu-rs.com':('近鉄', '12/30 12/31 1/1 1/2 1/3 1/4')}

def require(condition, message):
    if not condition:
        raise ValueError(message)

class Plain(HTMLParser):
    def __init__(self):
        super().__init__()
        self.content, self.links = [], []
    def handle_data(self,s):
        self.content.append(s)
    def handle_starttag(self,tag,attrs):
        if tag=='a':
            self.links.append(dict(attrs)['href'])

def extract(directory):
    for src in SOURCES:
        doc=(directory/src['file']).read_text(encoding='utf-8-sig')
        require('候補地は仮' in doc,src)
        for block in re.split(r'^## ',doc,flags=re.M)[1:]:
            lines=[line.strip() for line in block.strip().splitlines()]
            number,name=lines[0].split('　',1)
            area,place=lines[1].split('｜',1)
            require(lines[2].startswith('通常　') and lines[3].startswith('定休　'),number)
            normal,holiday=re.findall(r'\]\((https://[^)]+)\)',lines[4])
            region=CALENDAR[urlsplit(normal).hostname][0]
            hours=Plain()
            hours.feed(lines[2][3:])
            hours.close()
            days={}
            for row in lines[8:]:
                _,k,v,_=row.split('|')
                key=k if k=='備考' else ('2026-12-' if k.startswith('12/') else '2027-01-')+k.split('/')[1].zfill(2)
                require(key not in days and v,number)
                days[key]=v
            yield dict(survey=int(number),batch=src['file'],name=name,area=region,
                       candidate=area,location=place,spot_id=None,status='仮',visible=False,
                       hours=''.join(hours.content),closed=lines[3][3:],sources=[normal,holiday],
                       extra_links=hours.links,note=days.pop('備考',''),special=days)

def verify(rows):
    require([r['survey'] for r in rows]==list(range(368,601)),'sequence')
    counts=collections.Counter()
    for r in rows:
        n=r['survey']
        require(r['status']=='仮' and r['visible'] is False and r['spot_id'] is None,n)
        require(all(r[k].strip() for k in ['name','candidate','location','hours','closed']),n)
        require(not re.search(r'<\w',json.dumps(r,ensure_ascii=False)),n)
        src=next(x for x in SOURCES if x['first']<=n<=x['last'])
        require(r['batch']==src['file'] and len(r['sources'])==2,n)
        normal,holiday=map(urlsplit,r['sources'])
        region,dates=CALENDAR[normal.hostname]
        require(normal.hostname==holiday.hostname and region==r['area'],n)
        require(all(urlsplit(url).scheme=='https' for url in r['sources']+r['extra_links']),n)
        expected = [('2026-12-' if d.startswith('12/') else '2027-01-')
                    + d.split('/')[1].zfill(2) for d in dates.split()]
        require(list(r['special']) == expected, n)
        require(all(v.strip() for v in r['special'].values()),n)
        counts[region]+=1
    require(counts=={'虎ノ門':104,'麻布台':21,'近鉄':108},counts)
    print(dict(counts),len(rows),'hidden;',sum(len(x['special']) for x in rows),'dates')

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--source',type=Path,help='folder of the 12 original Markdown reports')
    args=parser.parse_args()
    saved=[json.loads(s) for s in DATA.read_text().splitlines()]
    verify(saved)
    if args.source:
        require(list(extract(args.source))==saved,'source differs')
        print('All fields match the twelve originals.')
