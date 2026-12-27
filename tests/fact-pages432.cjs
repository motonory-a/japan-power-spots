const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
 for(const path of ['en','onsen'])for(const width of [360,1024]){
  const page=await b.newPage({viewport:{width,height:800},serviceWorkers:'block'});
  await page.route('**/*',r=>{
   const u=new URL(r.request().url()),file=u.pathname.slice(1);
   return u.hostname==='local.test'&&fs.existsSync(file)&&fs.statSync(file).isFile()?r.fulfill({path:file}):r.abort();
  });
  await page.goto('https://local.test/'+path+'/index.html');
  const section=page.locator(path==='en'?'#official-guides':'#day-visit');
  await section.locator('summary').first().click();
  assert(await section.locator('li a').first().isVisible());
  const overflow=await section.evaluate(s=>{
    s.querySelectorAll('details').forEach(d=>d.open=true);
    return s.scrollWidth-s.clientWidth;
  });
  assert(overflow<2,path+' '+width+' overflow '+overflow);
  console.log('PASS',path,width);
  await page.close();
 }
 }finally{await b.close()}
})()
