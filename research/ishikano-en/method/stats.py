import json,collections,csv,sys
sys.path.insert(0,'.')
from cats import NEG,POS
R=json.load(open('raw/classified.json'))
FP={'N01':(2,20),'N02':(1,9),'N03':(5,20),'N04':(1,20),'N05':(3,20),'N06':(6,20),'N07':(1,8),'N08':(5,20),'N09':(4,20),'N10':(7,20),'N11':(0,7),'N12':(6,20),'N13':(3,20),'N14':(1,20),'N15':(2,7),'N16':(9,20),'N17':(4,20),'N18':(3,20),'N19':(6,20),'N20':(5,20),'N21':(3,20),
'P01':(3,20),'P02':(4,20),'P03':(4,20),'P04':(9,20),'P05':(2,20),'P06':(3,5),'P07':(6,20),'P08':(6,20),'P09':(1,20),'P10':(3,9),'P11':(4,20)}
apps=['Replika','Character.AI','Nomi','Kindroid','zeta','EMOCHI World','Swerve','Dippy']
A={a:[r for r in R if r['app']==a] for a in apps}
rows=[]
for kind,C,base in (('neg',NEG,'low'),('pos',POS,'high')):
  for c,n,p in C:
    fp,s=FP[c]; row={'kind':'不満' if kind=='neg' else '良い点','code':c,'category':n}
    tot=0;totb=0
    for a in apps:
      L=A[a]; b=[r for r in L if (r['rating']<=3 if kind=='neg' else r['rating']>=4)]
      k=sum(1 for r in b if c in r[kind]); tot+=k; totb+=len(b)
      row[f'{a}_件数']=k; row[f'{a}_割合%']=round(100*k/len(b),1) if b else 0
    row['合計_件数']=tot; row['合計_割合%']=round(100*tot/totb,1)
    row['目視_外れ']=f'{fp}/{s}'; row['外れ率%']=round(100*fp/s)
    row['補正後_推定件数']=round(tot*(1-fp/s))
    rows.append(row)
# base rows
meta=[{'kind':'基本','code':'BASE1','category':'直近12か月のレビュー数'},{'kind':'基本','code':'BASE2','category':'★平均(直近12か月の書き込みレビュー)'},{'kind':'基本','code':'BASE3','category':'★1〜3の件数(不満の分母)'},{'kind':'基本','code':'BASE4','category':'★4〜5の件数(良い点の分母)'}]
for a in apps:
  L=A[a]
  meta[0][f'{a}_件数']=len(L); meta[1][f'{a}_件数']=round(sum(r['rating'] for r in L)/len(L),2)
  meta[2][f'{a}_件数']=sum(r['rating']<=3 for r in L); meta[3][f'{a}_件数']=sum(r['rating']>=4 for r in L)
meta[0]['合計_件数']=len(R); meta[1]['合計_件数']=round(sum(r['rating'] for r in R)/len(R),2)
meta[2]['合計_件数']=sum(r['rating']<=3 for r in R); meta[3]['合計_件数']=sum(r['rating']>=4 for r in R)
cols=['kind','code','category']+[f'{a}_{x}' for a in apps for x in ('件数','割合%')]+['合計_件数','合計_割合%','目視_外れ','外れ率%','補正後_推定件数']
with open('reviews_summary.csv','w',newline='',encoding='utf-8-sig') as f:
  w=csv.DictWriter(f,cols); w.writeheader(); [w.writerow(m) for m in meta]; [w.writerow(r) for r in rows]
# print compact
for r in sorted([x for x in rows if x['kind']=='不満'],key=lambda x:-x['補正後_推定件数']): print(r['code'],r['category'],r['合計_件数'],r['合計_割合%'],r['補正後_推定件数'],' '.join(f"{a[:4]}{r[a+'_割合%']}" for a in apps))
print()
for r in sorted([x for x in rows if x['kind']!='不満'],key=lambda x:-x['補正後_推定件数']): print(r['code'],r['category'],r['合計_件数'],r['合計_割合%'],r['補正後_推定件数'],' '.join(f"{a[:4]}{r[a+'_割合%']}" for a in apps))
# rating dist
for a in apps: print(a,collections.Counter(r['rating'] for r in A[a]))
# trend: last 3 months vs previous, share of low reviews
print('\nTREND (share of ★1-3, early=2025-12-19..2026-09-18, late=2026-09-19..)')
early=[r for r in R if r['date']<'2026-09-19' and r['rating']<=3]; late=[r for r in R if r['date']>='2026-09-19' and r['rating']<=3]
print(len(early),len(late))
for c,n,p in NEG:
  e=sum(c in r['neg'] for r in early)/len(early)*100; l=sum(c in r['neg'] for r in late)/len(late)*100
  print(c,n,round(e,1),round(l,1),round(l/e,2) if e else '-')
# monthly per app for big ones
print('\nMONTHLY count of reviews and key cats')
for a in apps:
  m=collections.defaultdict(collections.Counter)
  for r in A[a]:
    k=r['date'][:7]; m[k]['n']+=1
    for c in r['neg']: m[k][c]+=1
  print(a,' '.join(f"{k}:{m[k]['n']}/N09={m[k]['N09']}/N08={m[k]['N08']}/N03={m[k]['N03']}/N14={m[k]['N14']}" for k in sorted(m)))
