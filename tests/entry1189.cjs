const {chromium}=require("playwright"),fs=require("fs"),assert=require("node:assert/strict"),path=require("path");
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
 for(const width of [320,360,393]){
  const p=await browser.newPage({viewport:{width,height:758},serviceWorkers:"block"});
  p.setDefaultTimeout(4200);
  const errors=[];
  p.on("pageerror",e=>{errors.push(e.message);console.error(e.message.slice(0,120))});
  await p.route('**/*',r=>{
   const u=new URL(r.request().url()),f=path.resolve('.'+decodeURIComponent(u.pathname)+(u.pathname.endsWith('/')?'index.html':''));
   if(u.host!=='local.test'||!f.startsWith(process.cwd()+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile()) return r.abort();
   return r.fulfill({path:f});
  });
  const go=async(url='/')=>p.goto('https://local.test'+url,{waitUntil:'domcontentloaded'}),l=s=>p.locator(s).first(),click=s=>l(s).evaluate(b=>b.click());
  const measure=async s=>console.log(width,s,await p.evaluate(sel=>[document.body.scrollHeight,document.documentElement.scrollWidth,Math.ceil((document.querySelector(sel).getBoundingClientRect().top+scrollY)/758)],s));
  await go();
  await p.waitForFunction(()=>document.querySelector('#home').options.length>2);
  await measure('#diagnose');
  await p.fill('#bd-y','1992');await p.selectOption('#bd-m',{index:2});await p.selectOption('#bd-d',{index:29});
  await p.selectOption('#home',{label:"東京都"});
  await click('input[name=wish][value*="恋愛"]');
  await click('#diagnose');await l('#recommended .card').waitFor();
  await measure('#recommended .btn-detail');
  console.log(await l('#recommended').evaluate(b=>[b.querySelectorAll('article').length,b.querySelector('h3').innerText,b.querySelector('.actions a').offsetHeight]));
  if(process.env.BEFORE)continue;
  assert.equal(await p.evaluate(()=>localStorage.getItem('jps.profiles.v1')),null);
  assert.equal(await p.locator('#recommended article:visible').count(),1);
  await click('#compare-all');assert.equal(await p.locator('#recommended article:visible').count(),5);
  assert.match(await l('#recommended .wish-fit').innerText(),/願い/);
  assert.ok(await l('#recommended .actions a').evaluate(a=>a.offsetHeight>=44));
  assert.ok(await p.locator('.lang-link').evaluateAll(xs=>xs.every(x=>x.offsetHeight>=44&&x.offsetWidth>=44)));
  await click('#save-input');await click('#diagnose');await p.reload({waitUntil:'domcontentloaded'});
  await click('#again');await l('#recommended .card').waitFor();
  p.on('dialog',d=>d.accept());
  for(const btn of ['#profile-delete','#profile-clear-all']){
   await click(btn);assert.equal(await p.locator('#profile-select option').count(),1);
   await click('#undo-remove');assert.equal(await p.locator('#profile-select option').count(),2);
  }
  assert.deepEqual(errors,[]);
  await p.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
