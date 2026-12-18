import json,time,urllib.request,sys,os
APPS={"Replika":1158555867,"Character.AI":1671705818,"Nomi":6450270929,"Kindroid":6451038161,
"zeta":1619030760,"EMOCHI World":6758488675,"Swerve":6754301136,"Dippy":6471991500}
out=open('raw/reviews.jsonl','w')
for name,i in APPS.items():
  for c in ['us','gb','ca','au']:
    for p in range(1,11):
      url=f"https://itunes.apple.com/{c}/rss/customerreviews/page={p}/id={i}/sortby=mostrecent/json"
      for t in range(4):
        try:
          d=json.load(urllib.request.urlopen(url,timeout=30)); break
        except Exception as e:
          time.sleep(10*(t+1)); d=None
      if not d: print('fail',name,c,p,flush=True); break
      e=d['feed'].get('entry',[]); e=e if isinstance(e,list) else [e]
      e=[x for x in e if 'im:rating' in x]
      if not e: break
      for x in e:
        out.write(json.dumps({"app":name,"country":c,"id":x['id']['label'],"date":x['updated']['label'][:10],
          "rating":int(x['im:rating']['label']),"version":x.get('im:version',{}).get('label',''),
          "title":x['title']['label'],"text":x['content']['label']})+"\n")
      time.sleep(1.5)
    print(name,c,'done p',p,flush=True)
