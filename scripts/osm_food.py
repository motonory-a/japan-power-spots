"""OSM extract companion. Read the same Geofabrik Japan PBF locally, no API."""
import collections
import gzip
import json
import sys
import subprocess
from pathlib import Path
import osmium as osm

KINDS = {
    'amenity': {'restaurant':'meal','fast_food':'meal','food_court':'meal','cafe':'cafe',
                'ice_cream':'sweets','biergarten':'meal','pub':'meal','izakaya':'meal'},
    'shop': {'alcohol':'sake','sake':'sake','bakery':'bakery','pastry':'sweets','confectionery':'sweets','chocolate':'sweets',
             'ice_cream':'sweets','deli':'meal','coffee':'cafe','tea':'cafe','wagashi':'sweets'},
    'craft': {'brewery':'sake','sake_brewery':'sake'},
    'industrial': {'brewery':'sake'},
    'highway': {'services':'market','rest_area':'market'},
    'amenity:ja': {'michi_no_eki':'market'},
    'michi_no_eki': {'yes':'market'},
}
for state in ('disused','abandoned','demolished','closed'):
    for key in ('amenity','shop'):
        KINDS[state+':'+key] = KINDS[key]
KEEP = set(('name name:ja level branch start_date name:en alt_name brand brand:ja brand:wikidata cuisine opening_hours wheelchair website '
            'contact:website access disused abandoned demolished construction closed vacant end_date '
            'removed opening_date temporarily_closed closed:amenity closed:shop demolished:shop demolished:amenity disused:amenity disused:shop was:shop was:amenity '
            'abandoned:amenity abandoned:shop description note brewery:product product brewery').split())
def shops(path, out):
    spots = json.loads(subprocess.check_output(['node','scripts/food_spots.cjs'],
                                              cwd=Path(__file__).resolve().parents[1]))
    # Coarse 0.02 degree buckets. 900m is <0.012 degrees anywhere in Japan.
    cells = {(int(lat*50)+i,int(lon*50)+j) for _,_,_,lat,lon,_ in spots
             for i in (-1,0,1) for j in (-1,0,1)}
    def read(entities):
        return osm.FileProcessor(osm.io.File(path,'pbf'), entities)
    def candidates(entities):
        return read(entities).with_filter(osm.filter.TagFilter(*[(k,v) for k,d in KINDS.items() for v in d]))
    def data(obj):
        tags = dict(obj.tags)
        name = (tags.get('name:ja') or tags.get('name') or '').strip()
        if not name:
            return
        kind = next(d[tags[k]] for k,d in KINDS.items() if tags.get(k) in d)
        if kind=='market' and '道の駅' not in name and tags.get('michi_no_eki')!='yes' and tags.get('amenity:ja')!='michi_no_eki':
            return
        if kind=='sake' and tags.get('shop')=='alcohol' and not any(x in name for x in ['酒造','酒蔵','銘醸']):
            return
        if kind=='sake' and not any(s in name+' '+tags.get('product','') for s in ['酒造','酒蔵','清酒','醸造','sake','銘醸']):
            return
        return [obj.type_str()+str(obj.id),kind,{k:v for k,v in tags.items() if k in KEEP}]
    # Keep geometry references for matching ways only. No national location index.
    relations, outer, ways, stores = {}, set(), {}, {}
    for r in candidates(osm.osm.RELATION):
        item=data(r)
        if item and r.tags.get('type')=='multipolygon':
            ids=[m.ref for m in r.members if m.type=='w' and m.role in ('','outer')]
            relations[r.id]=(item,ids)
            outer.update(ids)
    for w in candidates(osm.osm.WAY):
        item=data(w)
        if item and w.is_closed():
            ways[w.id]=[n.ref for n in w.nodes]
            stores[w.id]=item
    if outer:
        for w in read(osm.osm.WAY).with_filter(osm.filter.IdFilter(list(outer))):
            ways[w.id]=[n.ref for n in w.nodes]
    print('ways',len(stores),'relations',len(relations),flush=True)
    coords={}
    ids=set(v for line in ways.values() for v in line)
    for n in read(osm.osm.NODE).with_filter(osm.filter.IdFilter(list(ids))):
        coords[n.id]=(n.location.lat,n.location.lon)
    print('vertices',len(coords),flush=True)
    counts=collections.Counter()
    def emit(item,lat,lon):
        if (int(lat*50),int(lon*50)) not in cells:
            return
        counts[item[1]]+=1
        # Only retain a closure indicator from free text; never export notes.
        t=item[2]
        memo=(t.pop('description','')+' '+t.pop('note','')).lower()
        t['_flag']=any(x in memo for x in ('閉店','廃業','移転','閉業','permanently closed','demolished','閉鎖','休業','閉館','営業終了','shut down','no longer exists','out of business','permanent closure'))
        out.write(json.dumps([*item,lat,lon],ensure_ascii=False)+'\n')
    def center(item,refs):
        if not refs or not all(n in coords for n in refs):
            return
        ys,xs=zip(*(coords[n] for n in refs))
        if max(ys)-min(ys)<.01 and max(xs)-min(xs)<.012:
            emit(item,(max(ys)+min(ys))/2,(max(xs)+min(xs))/2)
    for k,item in stores.items():
        center(item,ways[k])
    for item,parts in relations.values():
        if all(k in ways for k in parts):
            center(item,[n for k in parts for n in ways[k]])
    for n in candidates(osm.osm.NODE):
        item=data(n)
        if item:
            emit(item,n.location.lat,n.location.lon)
    print(counts,flush=True)

if __name__=='__main__':
    with gzip.open(sys.argv[2],'wt',encoding='utf8',compresslevel=2) as out:
        shops(sys.argv[1],out)
