"""Build ODbL-only prefecture shards. Never mix editorial copy into the OSM export."""
import argparse
import datetime
import collections
import gzip
import json
import math
import re
import subprocess
import unicodedata
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
CHECKED = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).date().isoformat()
LIMIT = 300_000
CREDIT = '© OpenStreetMap contributors · ODbL 1.0'
KIND = ['meal','cafe','sweets','bakery','sake','market']
CLOSED = re.compile(r'閉店|閉業|休業|廃業|移転|営業終了|閉鎖|改装中|開店予定|閉館|営業休止|取り壊し|営業停止|長期休|移設|閉業|旧店舗|オープン予定|解体済|開業予定|閉業|閉庵|休店|廃店|廃止|closed|vacant|disused|abandoned|demolished|permanently|under construction|coming soon',re.I)
PHONE = re.compile(r'(?:\+81|0)[\d() .ー‐‑−–—-]{8,}|[\w.-]+@[\w.-]+')
BLOCK = re.compile(r'gurunavi|gnavi|tabelog|hotpepper|retty|google|goo\.gl|g\.co$|maps\.app|yahoo|instagram|facebook|twitter|x\.com$|ameblo|ameba|mapion|g\.page|plaza\.rakuten|goo\.ne\.jp|livedoor|itp\.ne\.jp|navitime|hitosara|hatena|fc2|yelp|ozmall|blog|tripadvisor|ekiten|jalan|line\.me|bit\.ly|wikipedia|foursquare|ubereats|demae-can|wixsite|linktr|wordpress',re.I)
CHAINS = '''磯丸水産 小諸そば しんぱち食堂 壱角家 世界の山ちゃん すしざんまい 鳴門鯛焼本舗 上等カレー 串カツ田中 とらふぐ亭 テング酒場 や台ずし 牛繁 かに道楽 塚田農場 山内農場 一軒め酒場 日乃屋カレー ホリーズカフェ 情熱ホルモン サンマルクカフェ スターバックス Starbucks タリーズ Tullys ドトール Doutor サンマルクカフェ マクドナルド McDonalds モスバーガー バーガーキング ケンタッキー KFC ロッテリア フレッシュネスバーガー サブウェイ Subway ミスタードーナツ クリスピークリームドーナツ サーティワンアイスクリーム すき家 吉野家 松屋 松のや なか卯 天丼てんや 丸亀製麺 はなまるうどん かっぱ寿司 スシロー くら寿司 はま寿司 ココ壱番屋 CoCo壱番屋 餃子の王将 大阪王将 ガスト サイゼリヤ デニーズ ロイヤルホスト バーミヤン やよい軒 大戸屋 コメダ珈琲 珈琲所コメダ 星乃珈琲 ベローチェ カフェベローチェ エクセルシオール プロント PRONTO 鳥貴族 日高屋 ほっともっと ピザハット ドミノピザ 不二家 シャトレーゼ 銀だこ 築地銀だこ 牛角 一蘭 一風堂 リンガーハット びっくりドンキー ジョイフル ココス しゃぶ葉 スタバ'''.split()

def norm(v):
    return re.sub(r'[\W_]+','',unicodedata.normalize('NFKC',v).casefold())

PREFIX = tuple(norm(v) for v in CHAINS)

def distance(a,b,c,d):
    h = math.sin(math.radians(a-c)/2)**2 + math.cos(math.radians(a))*math.cos(math.radians(c))*math.sin(math.radians(b-d)/2)**2
    return 12742000*math.asin(math.sqrt(h))

def url(value):
    if not value or len(value)>160 or PHONE.search(value) or re.search(r'[\s\\?#@;<>]',value):
        return None
    try:
        u=urlsplit(value)
        if u.scheme not in ('https','http') or not re.fullmatch(r'[a-z0-9.-]+\.[a-z]{2,}',u.netloc,re.I) or BLOCK.search(u.netloc):
            return None
        return value
    except ValueError:
        return None

def clean(s,limit):
    if not s or len(s)>limit or PHONE.search(unicodedata.normalize('NFKC',s)) or re.search(r'[<>@\x00-\x1f]|https?://',s):
        return None
    return s.strip() or None

def closed(t):
    return (t.get('_flag') or t.get('access') in ('no','private','employees')
            or any(t.get(k,'no').lower() not in ('no','false','0','') for k in
                   'temporarily_closed closed:amenity closed:shop demolished:shop closed removed disused abandoned demolished construction vacant end_date disused:amenity disused:shop abandoned:amenity abandoned:shop demolished:amenity'.split())
            or (t.get('opening_date','')[:10] > CHECKED and re.match(r'^\d{4}',t.get('opening_date','')))
            or CLOSED.search(unicodedata.normalize('NFKC',' '.join(t.get(k,'') for k in ['name','name:ja','opening_hours'])))
            or t.get('opening_hours','').strip().lower() in ('off','24/7 off','no'))

def unpack(raw):
    oid,kind,t,lat,lon=raw
    name=clean(t.get('name:ja') or t.get('name'),80)
    if not name or re.search('キッチンカー|店主|代表者|自宅兼|個人宅|ぐるなび|食べログ|ホットペッパー',name) or not norm(name) or name in ('レストラン','食堂','喫茶店','カフェ','パン屋','居酒屋','喫茶室','レストハウス','売店','名称不明','不明','飲食店','道の駅'):
        return
    brand=norm(t.get('brand:ja') or t.get('brand',''))
    wc={'yes':1,'limited':2,'no':0}.get(t.get('wheelchair'))
    row=[oid,name,KIND.index(kind),round(lat*1e6),round(lon*1e6),clean(t.get('cuisine'),80),
         clean(t.get('opening_hours'),150),url(t.get('website') or t.get('contact:website')),wc]
    return row,brand

def enc(obj):
    return json.dumps(obj,ensure_ascii=False,separators=(',',':')).encode()

def nearby(spots,raw,stats):
    grid=collections.defaultdict(list)
    for spot in spots:
        for i in (-1,0,1):
            for j in (-1,0,1):
                grid[int(spot[3]*50)+i,int(spot[4]*50)+j].append(spot)
    brands=collections.Counter()
    candidates=[]
    excluded=set()
    for item in raw:
        stats['raw']+=1
        if closed(item[2]):
            stats['excluded']+=1
            name=norm(item[2].get('name:ja') or item[2].get('name',''))
            excluded.add((name,round(item[3],4),round(item[4],4)))
            continue
        parsed=unpack(item)
        if not parsed:
            stats['invalid']+=1
            continue
        row,brand=parsed
        if brand: brands[brand]+=1
        lat,lon=row[3]/1e6,row[4]/1e6
        links=[]
        for sid,_,pref,y,x,_ in grid.get((int(lat*50),int(lon*50)),()):
            dist=distance(lat,lon,y,x)
            if dist<=900: links.append((dist,pref,sid))
        if links:
            candidates.append((row,brand,links))
    # Prefer the more informative record when a POI is mapped on both node and building.
    candidates.sort(key=lambda x:(-sum(v is not None for v in x[0][5:]),x[0][0]))
    seen=collections.defaultdict(list)
    found={}
    for row,brand,links in candidates:
        oid,name=row[:2]
        key=norm(name)
        lat,lon=row[3]/1e6,row[4]/1e6
        if (key,round(lat,4),round(lon,4)) in excluded:
            stats['excluded_duplicate']+=1
            continue
        if oid in found or any(distance(lat,lon,y,x)<=(160 if row[2]==5 else 35) for y,x in seen[key]):
            stats['duplicate']+=1
            continue
        seen[key].append((lat,lon))
        known=key.startswith(PREFIX)
        if key.startswith('松屋') and key!='松屋' and not key.endswith('店'):
            known=False
        chain=known or brand in PREFIX or brands[brand]>=4
        if chain: row.append(1)
        while row[-1] is None: row.pop()
        found[oid]=(row,links)
    return found

def load_spots():
    return json.loads(subprocess.check_output(['node','scripts/food_spots.cjs'],cwd=ROOT))

def build(spots,raw):
    stats=collections.Counter()
    with gzip.open(raw,'rt',encoding='utf8') as stream:
        found=nearby(spots,map(json.loads,stream),stats)
    return found,stats

def editorial(spots):
    # Same source and geo corrections as scripts/build_nearby.py, without its image build.
    from nearby_src import N
    geo=json.loads((ROOT/'data/nearby-geo.json').read_text())
    known=[]
    centers={s[5]:s[3:5] for s in spots}
    for q,shops in N.items():
        for shop in shops:
            pt=geo.get(shop['ja'])
            if not pt and q not in centers: continue
            names={norm(x) for x in [shop['ja'],shop.get('osm'),shop.get('en'),pt[2] if pt else None] if x}
            known.append((names,pt[:2] if pt else centers[q],bool(pt)))
    return known

def exclude_editorial(found,spots,stats):
    for names,(y,x),has_geo in editorial(spots):
        for oid,(row,_) in list(found.items()):
            lat,lon=row[3]/1e6,row[4]/1e6
            if abs(lat-y)>.01 or abs(lon-x)>.014: continue
            meters=distance(y,x,lat,lon)
            key=norm(row[1])
            if (key in names and meters<=(55 if has_geo else 900)) or (
                has_geo and meters<=20 and any(k in key or key in k for k in names if len(k)>=2)):
                del found[oid]
                stats['editorial']+=1

def expand(row):
    oid,name,k,y,x,c,h,u,w,ch=(row+[None]*5)[:10]
    return dict(osm=oid,name=name,kind=KIND[k],lat=y/1e6,lon=x/1e6,cuisine=c,hours=h,
                website_candidate=u,wheelchair={0:'no',1:'yes',2:'limited'}.get(w),chain=True if ch else None,
                source='https://www.openstreetmap.org/'+{'n':'node','w':'way','r':'relation'}[oid[0]]+'/'+oid[1:],
                status='check',walk_min=None)

def sample(spots,found,date):
    output={'license':CREDIT,'source':'https://www.openstreetmap.org/copyright','osm_file':date,
            'checked':CHECKED,'note':'OSM照合日。公式の営業・移転・営業時間は要確認。距離は直線。','areas':[]}
    for group,indices in [('伊勢',[0,1]),('浅草',[2]),('京都東山',[3,4]),('太宰府',[5]),('出雲',[6])]:
        area={'area':group,'spots':[]}
        for i in indices:
            sid,name,pref,y,x,q=spots[i]
            shops=[dict(expand(row),straight_m=round(d)) for row,links in found.values() for d,_,spot in links if spot==sid]
            shops.sort(key=lambda a:(bool(a['chain']),a['straight_m'],a['osm']))
            area['spots'].append(dict(spot_id=sid,spot=name,pref=pref,lat=y,lon=x,shops=shops))
            print(sid,name,len(shops),sum(bool(s['chain']) for s in shops),[s['name'] for s in shops[:6]])
        output['areas'].append(area)
    return output

def packed(pref,points,items,date):
    # Geographic ordering improves compression. Keep each shop only once per shard.
    items=sorted(items,key=lambda r:(r[3]//2500,r[4]//2500,r[3],r[0]))
    return gzip.compress(enc(dict(version=1,pref=pref,osm_date=date,checked=CHECKED,
                    credit=CREDIT,license='https://opendatacommons.org/licenses/odbl/1-0/',
                    source='https://www.openstreetmap.org/copyright',status='check',
                    kinds=KIND,spots=points,shops=items)),compresslevel=9,mtime=0)

def shard(pref,points,found,date):
    rows={}
    queues=collections.defaultdict(list)
    for oid,(row,links) in found.items():
        for d,p,sid in links:
            if p!=pref: continue
            rows[oid]=row
            queues[sid].append((len(row)==10,d,oid))
    blob=packed(pref,points,rows.values(),date)
    if len(blob)<=LIMIT:
        return blob,set(rows),0
    # Round-robin so dense stations do not crowd out smaller shrines.
    ordered={}
    # Keep the five pilot areas intact across handoff to the UI team.
    for sid,_,_,_ in points:
        if sid in {'osm-w555110597','osm-w688114973','osm-w173154847','osm-w336641107',
                   'osm-w328903218','osm-w1353165321','osm-w52958212'}:
            ordered.update((oid,None) for _,_,oid in queues[sid])
    for values in queues.values(): values.sort()
    for i in range(max(map(len,queues.values()))):
        for sid,_,_,_ in points:
            if i<len(queues[sid]): ordered[queues[sid][i][2]]=None
    ids=list(ordered)
    low,high=0,len(ids)
    best=None
    while low+1<high:
        mid=(low+high)//2
        test=packed(pref,points,[rows[i] for i in ids[:mid]],date)
        if len(test)<=LIMIT:
            low,best=mid,test
        else:
            high=mid
    if best is None: raise ValueError('cannot fit shard '+pref)
    return best,set(ids[:low]),len(ids)-low

def generate(raw,out,date):
    spots=load_spots()
    found,stats=build(spots,raw)
    exclude_editorial(found,spots,stats)
    out.mkdir(exist_ok=True,parents=True)
    counts=collections.Counter()
    chosen=set()
    report=[]
    for p in sorted({s[2] for s in spots}):
        points=[[sid,n,y,x] for sid,n,pref,y,x,_ in spots if pref==p]
        data,ids,cut=shard(p,points,found,date)
        assert len(data)<=LIMIT
        (out/(p+'.json.gz')).write_bytes(data)
        chosen.update(ids)
        for oid in ids:
            for _,pref,sid in found[oid][1]:
                if pref==p:counts[sid]+=1
        report.append([p,len(points),sum(counts[s[0]]>0 for s in points),len(ids),cut,len(data)])
    result=dict(stats=dict(stats),before_cap=len(found),unique=len(chosen),spots=len(spots),covered=len(counts),
                links=sum(counts.values()),chains=sum(len(found[i][0])==10 for i in chosen),
                kinds=dict(collections.Counter(KIND[found[i][0][2]] for i in chosen)),
                rows=report,empty=[[sid,name,p] for sid,name,p,*_ in spots if not counts[sid]])
    print(json.dumps(result,ensure_ascii=False))

if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('raw',type=Path)
    ap.add_argument('--out',type=Path,default=ROOT/'data/food-nearby')
    ap.add_argument('--date',required=True,help='Geofabrik file date YYYY-MM-DD')
    ap.add_argument('--pilot',type=Path,help='write the seven-point reference sample only')
    ap.add_argument('--checked',default=CHECKED,help='map review date YYYY-MM-DD')
    args=ap.parse_args()
    CHECKED=datetime.date.fromisoformat(args.checked).isoformat()
    if datetime.date.fromisoformat(args.date)>datetime.date.fromisoformat(CHECKED): ap.error('future source date')
    if args.pilot:
        points=load_spots()[:7]
        selected,stats=build(points,args.raw)
        exclude_editorial(selected,points,stats)
        args.pilot.write_bytes(enc(sample(points,selected,args.date)))
    else:
        generate(args.raw,args.out,args.date)
