import concurrent.futures as C,subprocess
from urllib.parse import urlparse as P
UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0 Safari/537.36'
def go(l):
    u,f=l.split('\t')
    for k in range(2):
        r=subprocess.run(['curl','-sL','-m','25','--max-redirs','8','-A',UA,'-H','Accept-Language: ja,en;q=0.8','-o','/dev/null','-w','%{http_code} %{url_effective} %{errormsg}','--',u],capture_output=True,text=True).stdout
        if r[:1]=='2':break
    return r[:3],u,f,r[4:220]
L=[l for l in open('tools-tmp/ext.tsv').read().split('\n') if l]
R=list(C.ThreadPoolExecutor(16).map(go,L))
print('OK',sum(r[0][:1]=='2' for r in R),'of',len(R))
for r in sorted(R):
    if r[0][:1]!='2':print('NG\t'+'\t'.join(r))
for r in R:
    e=r[3].split(' ')[0]
    if r[0][:1]=='2' and len(P(r[1]).path)>1 and len(P(e).path)<=1:print('TOP\t'+'\t'.join(r))
