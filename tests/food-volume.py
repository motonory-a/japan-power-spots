"""python3 -B tests/food-volume.py"""
from pathlib import Path
import collections
import sys
import json
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
import build_food_nearby as b

def fixture(oid,lat=35,name='架空の喫茶',**kw):
    return [oid,'cafe',dict(name=name,**kw),lat,135]

def unit():
    points=[['a','test','01',35,135,''],['b','test','01',35.001,135,'']]
    raw=[fixture('n1'),fixture('w2',35.00001,wheelchair='limited'),fixture('n3',35.010),
         fixture('n4',35.00809),fixture('n5',35.00810,name='別の店'),
         fixture('n6',name='スターバックス テスト店'),fixture('n7',name='仮の店（閉店）'),
         fixture('n8',name='別の店',**{'disused:shop':'cafe'}),fixture('n9',name='仮名',access='private'),
         fixture('n10',name='試験店',_flag=True),fixture('n11',name='試験店',end_date='2020'),
         fixture('n12',name='移転先はこちら'),fixture('n13',name='名前 ０９０ー１２３４ー５６７８')]
    found=b.nearby(points,raw,collections.Counter())
    assert set(found)=={'w2','n4','n5','n6'},found.keys()
    assert [s for d,p,s in found['n5'][1]]==['b']
    assert len(found['n4'][1])==2
    assert b.expand(found['w2'][0])['wheelchair']=='limited'
    assert b.expand(found['n6'][0])['chain']
    assert b.expand(found['n4'][0])['chain'] is None
    for v in ['javascript:void(0)','https://maps.google.com/a','https://x.test/?q=1',
              'https://x.test@a.test/','https://retty.me/','https://foo.gnavi.co.jp/',
              'https://tabelog.com','https://example.test/09011112222']:
        assert b.url(v) is None,v
    assert b.url('https://example.test/menu')=='https://example.test/menu'
    for host in ('gorp.jp','shop.GORP.JP','a.b.gorp.jp.','owst.jp','x.tablecheck.com','foo.supleks.jp'):
        assert b.url('https://'+host+'/menu') is None
    assert b.url('https://notgorp.jp/menu')
    for delta in (0,.00006,-.00006,.0001):
        first=fixture('n100',lat=35.000049,disused='yes')
        second=fixture('w101',lat=35.000049+delta)
        assert not b.nearby(points,[first,second],collections.Counter())
    assert len(b.nearby(points,[first,fixture('n2',lat=35.00035)],collections.Counter()))==1
    for attr in ['level','branch']:
        pair=[fixture('n100',**{attr:'1'}),fixture('n200',**{attr:'2'})]
        assert len(b.nearby(points,pair,collections.Counter()))==2
        pair[0][2]['disused']='yes'
        assert set(b.nearby(points,pair,collections.Counter()))=={'n200'}
    assert not b.closed(dict(opening_hours='Tu-Su 10:00-18:00; Mo closed'))
    print('fixtures passed')

def release():
    import gzip,math
    root=b.ROOT/'data/food-nearby'
    files=sorted(root.glob('*.json.gz'))
    assert [f.name for f in files]==[f'{i:02}.json.gz' for i in range(1,48)]
    selected={s[0]:s[1:5] for s in b.load_spots()}
    by_id={}
    counts=collections.Counter()
    for f in files:
        assert f.stat().st_size<=b.LIMIT
        shard=json.loads(gzip.decompress(f.read_bytes()))
        assert shard['pref']==f.name[:2] and shard['status']=='check' and shard['credit']==b.CREDIT
        assert shard['shops'] and shard['kinds']==b.KIND
        for sid,name,y,x in shard['spots']:
            assert selected.pop(sid)==[name,shard['pref'],y,x]
        for row in shard['shops']:
            store=b.expand(row)
            lat,lon=store['lat'],store['lon']
            assert by_id.setdefault(row[0],row)==row
            assert 20<=lat<=46 and 122<=lon<=154 and not b.CLOSED.search(store['name'])
            assert store['website_candidate']==b.url(store['website_candidate'])
            assert 5<=len(row)<=11 and store['name']==b.clean(store['name'],80)
            assert store['walk_min'] is None and store['status']=='check'
            hits=0
            for sid,_,y,x in shard['spots']:
                if abs(y-lat)>.01 or abs(x-lon)>.014:continue
                a,c,d=map(math.radians,(y,lat,x-lon))
                meters=6371000*math.acos(min(1,math.sin(a)*math.sin(c)+math.cos(a)*math.cos(c)*math.cos(d)))
                if meters<=900:
                    hits+=1
                    counts[sid]+=1
            assert hits>0
    assert not selected and len(by_id)>=30000
    blank=json.loads((b.ROOT/'tests/food-blank.json').read_text())
    assert len(set(blank))==192
    # 1p has an independent relocation warning. Never restore it for a URL test.
    assert set(blank)-by_id.keys()=={'n7518225442'}
    assert not any(b.expand(row)['website_candidate'] for row in by_id.values())
    review=json.loads((b.ROOT/'tests/food-recheck.json').read_text())
    assert set(review['media'].values())-by_id.keys()=={'n3591609128'} # 5e
    assert not set(by_id).intersection(b.REVIEW_HOLD)
    assert all(i in by_id for i in ('w103997824','w347727785','n3735576224','n4994365435','n3889963757'))
    assert b.expand(by_id['n14456898507'])['hours'] is None

    assert not set(by_id).intersection(('n5333270433','n8913920618','n13824677462'))
    pairs=json.loads((b.ROOT/'scripts/food-review.json').read_text())
    assert len(pairs)==92
    for a,_,other,_,keep,_ in pairs:
        if keep:assert {a,other}.intersection(by_id)=={keep}
    assert len(b.PAIR_ROWS)==170
    for ref,a,_,_,other,_,_,_,keep,_ in b.PAIR_ROWS:
        assert {a,other}.intersection(by_id)==({keep} if keep!='both' else {a,other}),ref
    print('independent distances:',len(counts),sum(counts.values()),len(by_id))

if __name__=='__main__':
    unit()
    release()
