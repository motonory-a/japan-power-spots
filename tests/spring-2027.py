"""Run from the repository root with Playwright and Chromium."""
import shutil
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 for width in (360,393):
  p=b.new_page(viewport={'width':width,'height':800},timezone_id='America/Los_Angeles',service_workers='block')
  def route(r):
   u=urlsplit(r.request.url)
   f=u.path[1:] or 'index.html'
   if u.hostname!='local.test' or f not in ('index.html','assets/css/style.css','assets/js/spring-2027.js'):return r.abort()
   return r.fulfill(path=Path(f))
  p.route('**/*',route)
  p.clock.install(time='2027-02-03T14:59:57Z')
  p.clock.pause_at('2027-02-03T14:59:59Z')
  p.goto('https://local.test/')
  events=p.locator('#spring-2027 article')
  assert events.count()==39
  assert not p.locator('#spring-2027 a[href*="obitokedera"]').count()
  assert '堂内での法要。屋外の節分護摩は中止' in p.locator('[data-event="34"]').text_content()
  p.locator('#spring-2027 details').evaluate_all('ds=>ds.forEach(d=>d.open=true)')
  assert sorted(map(int,events.evaluate_all('ls=>ls.map(e=>e.dataset.event)')))==[n for n in range(1,41) if n!=33]
  assert events.evaluate_all("""ls=>ls.every(e=>{
    let a=e.querySelector('a'),r=a.getBoundingClientRect();
    return a.protocol==='https:' && r.width>0 && r.left>=0 && r.right<=innerWidth && r.height>=44
  })""")
  p.clock.run_for(1200)
  assert events.count()==10
  for when,n in [('02-05',8),('02-08',6),('02-22',6),('02-26',5),('03-11',3),('03-19',2),('04-05',1),('04-11',1),('04-12',0)]:
   p.clock.set_fixed_time('2027-'+when+'T00:00:00+09:00')
   p.evaluate('window.dispatchEvent(new Event("pageshow"))')
   assert events.count()==n,(when,events.count())
   if when=='02-22': assert '天神市' not in p.inner_text('#spring-2027')
  assert p.locator('#spring-2027').is_hidden()
  print(width,'all 39, 10 changes OK')
  p.close()
