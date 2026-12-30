"""python3 scripts/check-home284.py [base-ref]. Local fixtures only."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlsplit
import shutil,sys,subprocess,json,hashlib
base=sys.argv[1] if len(sys.argv)>1 else 'e012e0b'
ui='assets/js/edition/ui.js'
fixture="""window.observed=0;window.SpotPhotos.lookup=async ids=>{
  observed++;
  return Object.fromEntries(ids.map(q=>[q,{thumb:'https://images.test/'+q+'.svg',page:'https://credits.test/'+q,artist:'Test',license:'CC'}]))
};"""
def old(f):return subprocess.check_output(['git','show',base+':'+f])
def digest(s):return hashlib.sha256(s).hexdigest()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 for lang in sys.argv[2:] or ['en','zh','ko','fr','es','zh-cn-next']:
  index=lang+'/index.html'
  source={index:old(index),ui:old(ui),'assets/css/edition.css':old('assets/css/edition.css')}
  assert source[index].split(b'</script>')[0]==Path(index).read_bytes().split(b'</script>')[0]
  for width in [360,393]:
   result=[]
   for after in [False,True]:
    hits={};errors=[];photos=set()
    p=b.new_page(viewport={'width':width,'height':800},service_workers='block')
    p.on('pageerror',lambda e:errors.append(str(e)))
    def route(r):
     u=urlsplit(r.request.url)
     if u.hostname=='images.test':
      photos.add(u.path)
      return r.fulfill(body='<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"></svg>',content_type='image/svg+xml')
     if u.hostname!='test.invalid':return r.abort()
     f=u.path[1:]
     if not Path(f).is_file():errors.append(f);return r.abort()
     d=source[f] if not after and f in source else Path(f).read_bytes()
     hits[f]=len(d)
     if f==ui:d=fixture.encode()+d
     return r.fulfill(path=f,body=d)
    p.route('**/*',route)
    p.goto('https://test.invalid/'+index)
    p.wait_for_timeout(420)
    total=sum(hits.values())
    screen=digest(p.screenshot())
    result.extend([total,len(photos)])
    text=p.evaluate("() => [...document.links].filter(a=>!a.closest('[data-credits]')).map(a=>[a.href,a.textContent])")
    if not after:previous=(screen,text)
    else:
     assert total<2000000 and total<result[0] and len(photos)<result[1],result
     assert previous[1]==text
     if (lang,width)!=('es',360):assert previous[0]==screen,(lang,width,'view')
     p.evaluate("""async()=>{for(const x of document.querySelectorAll('[data-q],.ed-bitecard-img')){
      x.scrollIntoView({block:'center'});await new Promise(r=>setTimeout(r,45))
     }}""")
     p.wait_for_function("document.querySelectorAll('.ed-bitecard-img img').length===12 && [...document.querySelectorAll('.ed-bitecard-img img')].every(i=>i.naturalWidth>0)",timeout=3500)
     p.wait_for_function("observed===1 && [...document.querySelectorAll('[data-q]')].every(e=>e.style.getPropertyValue('--bg')||e.querySelector('.ed-loaded'))",timeout=3500)
     assert p.locator('[data-credits] a').count()>0
     assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert not errors,errors
    p.close()
   print(lang,width,*result,flush=True)
 b.close()
