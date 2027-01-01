"""Build ODbL-only prefecture shards. Never mix editorial copy into the OSM export."""
import argparse
from food_state import signals, aliases
import datetime
import collections
import gzip
import json
import math
import re
import subprocess
import unicodedata
from pathlib import Path
from functools import lru_cache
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

# Host-only test. Do not request aggregator pages, even to validate a URL.
MEDIA = frozenset("""favy.jp foodre.jp goope.jp jbplt.jp lit.link machipeta.site shop-pro.jp stores.jp thebase.in therestaurant.jp tumblr.com gorp.jp gnavi.co.jp gurunavi.com owst.jp hotpepper.jp tabelog.com retty.me
    ikyu.com tablecheck.com tablecheck.jp epark.jp epark.co.jp ozmall.co.jp toreta.in
    pocket-concierge.jp omakase.in omakaseje.com restaurant-board.com yoyaku.toreta.in
    kdash-yoyaku.com reserva.be airrsv.net select-type.com supleks.jp hitosara.com
    business.site jugem.jp google.co.jp google.com googleusercontent.com maps.app.goo.gl
    opentable.com opentable.jp foodist.co.jp autocreserve.com autoreserve.com
    paypaygourmet.yahoo.co.jp map.yahoo.co.jp tabelog.jp restoran.jp""".split())

def media_host(host):
    parts = host.lower().rstrip('.').split('.')
    return any('.'.join(parts[i:]) in MEDIA for i in range(len(parts)))

def url(value):
    if not value or len(value)>160 or PHONE.search(value) or re.search(r'[\s\\?#@;<>]',value):
        return None
    try:
        u=urlsplit(value)
        if media_host(u.hostname or '') or u.scheme not in ('https','http') or not re.fullmatch(r'[a-z0-9.-]+\.[a-z]{2,}',u.netloc,re.I) or BLOCK.search(u.netloc):
            return None
        return value
    except ValueError:
        return None

def clean(s,limit):
    if not s or len(s)>limit or PHONE.search(unicodedata.normalize('NFKC',s)) or re.search(r'[<>@\x00-\x1f]|https?://',s):
        return None
    return s.strip() or None

def closed(t):
    return (signals(t) or t.get('_flag') or t.get('access') in ('no','private','employees')
            or any(t.get(k,'no').lower() not in ('no','false','0','') for k in
                   'temporarily_closed closed:amenity closed:shop demolished:shop closed removed disused abandoned demolished construction vacant end_date disused:amenity disused:shop abandoned:amenity abandoned:shop demolished:amenity'.split())
            or (t.get('opening_date','')[:10] > CHECKED and re.match(r'^\d{4}',t.get('opening_date','')))
            or CLOSED.search(unicodedata.normalize('NFKC',' '.join(t.get(k,'') for k in ['name','name:ja'])))
            or t.get('opening_hours','').strip().lower() in ('off','24/7 off','no','closed','24/7 closed','permanently closed'))

def shutdown(t):
    # Temporary holidays, private access and construction do not establish closure.
    keys = ('closed','disused','removed','abandoned','demolished','end_date')
    return signals(t) in ('state','review','building') or any(
        t.get(k,'no').lower() not in ('no','0','false','') for k in t
        if k in keys or (k.split(':')[0] in keys and k.endswith((':amenity',':shop',':building')))) or bool(t.get('_flag')) or t.get('opening_hours','').lower()=='permanently closed' or bool(
        re.search('閉店|閉業|廃業|移転|permanently closed', t.get('name',''), re.I))

def separate(a,b):
    if any(a.get(k) and b.get(k) and norm(a[k])!=norm(b[k]) for k in ('branch','brand:wikidata')):
        return True
    if a.get('level') and b.get('level') and set(a['level'].split(';')).isdisjoint(b['level'].split(';')):
        return True
    return bool(a.get('start_date') and b.get('end_date') and
                re.fullmatch(r'\d{4}',a['start_date'][:4]) and a['start_date'][:4] > b['end_date'][:4])

def unpack(raw):
    oid,kind,t,lat,lon=raw
    name=clean(t.get('name:ja') or t.get('name'),80)
    if not name or re.search('キッチンカー|店主|代表者|自宅兼|個人宅|ぐるなび|食べログ|ホットペッパー',name) or not norm(name) or name in ('レストラン','食堂','喫茶店','カフェ','パン屋','居酒屋','喫茶室','レストハウス','売店','名称不明','不明','飲食店','道の駅'):
        return
    brand=norm(t.get('brand:ja') or t.get('brand',''))
    wc={'yes':1,'limited':2,'no':0}.get(t.get('wheelchair'))
    row=[oid,name,KIND.index(kind),round(lat*1e6),round(lon*1e6),clean(t.get('cuisine'),80),
         clean(t.get('opening_hours'),150),None,wc]  # No unverified links in releases.
    if row[6] and any(unicodedata.category(ch)=='Co' for ch in row[6]):
        row[6]=None
    return row,brand

def enc(obj):
    return json.dumps(obj,ensure_ascii=False,separators=(',',':')).encode()

REVIEW_HOLD=set(json.loads((ROOT/'scripts/food-hold.json').read_text()).values())
PAIR_ROWS=[line.split('\t') for line in (ROOT/'scripts/food-pairs.tsv').read_text().splitlines()[1:]]
# Do not backfill Tokyo with candidates outside the reviewed snapshot.
DEFERRED=set((ROOT/'scripts/food-deferred.txt').read_text().split())

def nearby(spots,raw,stats):
    grid=collections.defaultdict(list)
    for spot in spots:
        for i in (-1,0,1):
            for j in (-1,0,1):
                grid[int(spot[3]*50)+i,int(spot[4]*50)+j].append(spot)
    brands=collections.Counter()
    candidates=[]
    excluded=collections.defaultdict(list)
    meta={}
    for item in raw:
        stats['raw']+=1
        if closed(item[2]):
            stats['excluded']+=1
            if shutdown(item[2]):
                for name in set(map(norm,aliases(item[2]))):
                    if name:excluded[name].append((item[3],item[4],item[2]))
            continue
        if item[0] in REVIEW_HOLD:
            stats['pending']+=1
            continue
        parsed=unpack(item)
        if not parsed:
            stats['invalid']+=1
            continue
        row,brand=parsed
        meta[row[0]]=item[2]
        if brand: brands[brand]+=1
        lat,lon=row[3]/1e6,row[4]/1e6
        links=[]
        for sid,_,pref,y,x,_ in grid.get((int(lat*50),int(lon*50)),()):
            dist=distance(lat,lon,y,x)
            if dist<=900: links.append((dist,pref,sid))
        if links:
            candidates.append((row,brand,links))
    # Prefer the more informative record when a POI is mapped on both node and building.
    def priority(candidate):
        row=candidate[0]
        tags=meta[row[0]]
        # Removing a media URL must not change the representative map feature.
        present=bool(tags.get('website') or tags.get('contact:website'))
        return (-sum(v is not None for v in row[5:7]+row[8:])-present,row[0])
    candidates.sort(key=priority)
    seen=collections.defaultdict(list)
    found={}
    for row,brand,links in candidates:
        oid,name=row[:2]
        key=norm(name)
        lat,lon=row[3]/1e6,row[4]/1e6
        tags=meta[oid]
        if any(distance(lat,lon,y,x)<=12 and not separate(tags,old)
               for alias in set(map(norm,aliases(tags))) if alias for y,x,old in excluded.get(alias,())):
            stats['excluded_duplicate']+=1
            continue
        if oid in found or any(distance(lat,lon,y,x)<=(160 if row[2]==5 else 35) and not separate(tags,other) for y,x,other in seen[key]):
            stats['duplicate']+=1
            continue
        seen[key].append((lat,lon,tags))
        known=key.startswith(PREFIX)
        if key.startswith('松屋') and key!='松屋' and not key.endswith('店'):
            known=False
        chain=known or brand in PREFIX or brands[brand]>=4
        row.append(1 if chain else None)
        year=tags.get('start_date','')
        if re.fullmatch(r'[12]\d{3}(-\d{2}){0,2}',year) and 1000<=int(year[:4])<=int(CHECKED[:4]):
            row.append(int(year[:4]))
        while row[-1] is None: row.pop()
        found[oid]=(row,links)
    for a,name_a,b,name_b,keep,_ in json.loads((ROOT/'scripts/food-review.json').read_text()):
        if not keep or a not in found or b not in found: continue
        left,right=found[a][0],found[b][0]
        if left[1]!=name_a or right[1]!=name_b or separate(meta[a],meta[b]): continue
        if distance(left[3]/1e6,left[4]/1e6,right[3]/1e6,right[4]/1e6)>35: continue
        del found[b if keep==a else a]
        stats['reviewed_merge']+=1
    for ref,a,_,_,b,_,_,_,keep,why in PAIR_ROWS:
        if keep=='both' or why=='前回同定' or a not in found or b not in found:continue
        left,right=found[a][0],found[b][0]
        if separate(meta[a],meta[b]):continue
        if distance(left[3]/1e6,left[4]/1e6,right[3]/1e6,right[4]/1e6)>35:continue
        assert keep in (a,b),ref
        del found[b if keep==a else a]
        stats['pair_hold']+=1
    # Apply the snapshot boundary after choosing representatives, never promote
    # a second mapped copy merely because its first ID missed the size cut.
    for oid in DEFERRED.intersection(found):
        del found[oid]
        stats['deferred']+=1
    return found

def load_spots():
    return json.loads(subprocess.check_output(['node','scripts/food_spots.cjs'],cwd=ROOT))

def build(spots,raw):
    stats=collections.Counter()
    with gzip.open(raw,'rt',encoding='utf8') as stream:
        def reviewed():
            for line in stream:
                item=json.loads(line)
                if '_review' not in item[2]:
                    raise ValueError('Re-extract PBF: missing pre-filter state')
                yield item
        found=nearby(spots,reviewed(),stats)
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
    oid,name,k,y,x,c,h,u,w,ch,year=(row+[None]*6)[:11]
    return dict(osm=oid,name=name,kind=KIND[k],lat=y/1e6,lon=x/1e6,cuisine=c,hours=h,
                website_candidate=u,wheelchair={0:'no',1:'yes',2:'limited'}.get(w),chain=True if ch else None,
                source='https://www.openstreetmap.org/'+{'n':'node','w':'way','r':'relation'}[oid[0]]+'/'+oid[1:],
                status='check',walk_min=None,since=year)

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

@lru_cache(maxsize=1)
def area_names():
    return dict((s[0],s[1]) for s in json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./data/spots-demo').PREFECTURES))"],cwd=ROOT)))

@lru_cache(maxsize=47)
def terms(pref):
    src=(ROOT/'data/gourmet.js').read_text(encoding='utf8')
    dishes=json.JSONDecoder().raw_decode(src[src.index('{'):])[0]
    assert len(dishes)==47
    area=area_names()[pref]
    return [area]+[dish[0] for dish in dishes[area]]

def packed(pref,points,items,date):
    # Geographic ordering improves compression. Keep each shop only once per shard.
    items=sorted(items,key=lambda r:(r[3]//2500,r[4]//2500,r[3],r[0]))
    return gzip.compress(enc(dict(version=1,screened=2,pref=pref,osm_date=date,checked=CHECKED,
                    credit=CREDIT,license='https://opendatacommons.org/licenses/odbl/1-0/',
                    source='https://www.openstreetmap.org/copyright',status='check',
                    terms=terms(pref),kinds=KIND,spots=points,shops=items)),compresslevel=9,mtime=0)

def shard(pref,points,found,date):
    rows={}
    queues=collections.defaultdict(list)
    for oid,(row,links) in found.items():
        for d,p,sid in links:
            if p!=pref: continue
            rows[oid]=row
            queues[sid].append((bool(row[9:10] and row[9]),d,oid))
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
        if p=='13':
            folder=out/p
            folder.mkdir(exist_ok=True)
            for point in points:
                sid=point[0]
                local=[found[i][0] for i in ids if any(q==p and s==sid for _,q,s in found[i][1])]
                (folder/(sid+'.json.gz')).write_bytes(packed(p,[point],local,date))
        chosen.update(ids)
        for oid in ids:
            for _,pref,sid in found[oid][1]:
                if pref==p:counts[sid]+=1
        report.append([p,len(points),sum(counts[s[0]]>0 for s in points),len(ids),cut,len(data)])
    result=dict(stats=dict(stats),before_cap=len(found),unique=len(chosen),spots=len(spots),covered=len(counts),
                links=sum(counts.values()),chains=sum(bool(found[i][0][9:10] and found[i][0][9]) for i in chosen),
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
