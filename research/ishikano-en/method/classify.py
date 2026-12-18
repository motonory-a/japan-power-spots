import json,re,collections,csv,sys,random
sys.path.insert(0,'.')
from cats import NEG,POS
R=[json.loads(l) for l in open('raw/reviews.jsonl')]
CUT='2025-12-19'
R=[r for r in R if r['date']>=CUT]
for r in R:
  t=(r['title']+' . '+r['text']).lower().replace('’',"'")
  r['neg']=[c for c,n,p in NEG if r['rating']<=3 and re.search(p,t)]
  r['pos']=[c for c,n,p in POS if r['rating']>=4 and re.search(p,t)]
json.dump(R,open('raw/classified.json','w'))
apps=list(dict.fromkeys(r['app'] for r in R))
print('total12m',len(R))
for a in apps:
  L=[r for r in R if r['app']==a]; lo=[r for r in L if r['rating']<=3]; hi=[r for r in L if r['rating']>=4]
  print(a,len(L),'low',len(lo),'high',len(hi),'avg',round(sum(r['rating'] for r in L)/len(L),2),'unclassified_low',sum(1 for r in lo if not r['neg']))
tot=collections.Counter(c for r in R for c in r['neg']+r['pos'])
for c,n,p in NEG+POS: print(c,n,tot[c])
