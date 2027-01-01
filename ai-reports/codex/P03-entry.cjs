const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
  for(const [key,folder] of [['en','en'],['ko','ko'],['zh-Hant','zh'],['fr','fr'],['es','es'],['zh-Hans','en']]){
   const p=await b.newPage({locale:key,viewport:{width:360,height:740},isMobile:true,hasTouch:true});
   await p.route('**/*',r=>{
    const u=new URL(r.request().url());
    if(u.origin!=='https://local.test')return r.abort();
    if(u.pathname==='/app/')return r.fulfill({path:'app/index.html'});
    if(u.pathname==='/'+folder+'/')return r.fulfill({path:folder+'/index.html'});
    return r.abort();
   });
   await p.goto('https://local.test/app/');
   if(key==='zh-Hans'){console.log('zh-Hans default',await p.locator('button.on').getAttribute('lang'));await p.close();continue}
   const chosen=p.locator('button.on');
   assert.equal(await chosen.getAttribute('lang'),key);
   await chosen.tap();await p.waitForURL('https://local.test/'+folder+'/');
   assert.equal(await p.evaluate(()=>localStorage.psjLang),key);
   await p.goto('https://local.test/app/');await p.waitForURL('https://local.test/'+folder+'/');
   const city=fs.readFileSync(folder+'/cities/tokyo/index.html','utf8'),guide=fs.readFileSync(folder+'/guide/index.html','utf8');
   const routes=(city.match(/class="ed-go" href="https:\/\/www.google.com\/maps\/dir\//g)||[]).length;
   const places=(city.match(/class="ed-near"/g)||[]).length;
   const examples=(city.match(/class="ed-route"/g)||[]).length;
   console.log(key,routes,places,examples,guide.length);
   assert(routes&&places&&examples&&guide.length>2000);
   await p.close()
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
