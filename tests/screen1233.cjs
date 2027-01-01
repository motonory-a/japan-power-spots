// CHROMIUM=/path/to/chromium node tests/screen1233.cjs
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 let count=0;
 try{
  for(const width of [320,390]){
   const p=await browser.newPage({viewport:{width,height:844},serviceWorkers:'block'});
   p.setDefaultTimeout(3800);
   let mode;
   await p.route('**/*',r=>{
    const u=new URL(r.request().url()),file=path.resolve('.'+decodeURIComponent(u.pathname));
    if(u.host!=='local.test'||!file.startsWith(process.cwd()+'/')||!fs.existsSync(file)||!fs.statSync(file).isFile()) return r.abort();
    if(mode==='broken-script' && file.endsWith('/page.mjs'))return r.abort();
    if(mode==='broken-index' && file.endsWith('/food-shops/index.json'))return r.abort();
    return r.fulfill({path:file, ...(file.endsWith('.mjs')?{contentType:'text/javascript'}:{})});
   });
   for(const base of ['/','/en/','/es/','/fr/','/ko/','/zh/']){
    for(mode of ['broken-script','broken-index','normal']){
     const root='https://local.test'+base;
     if(mode==='broken-index')await p.evaluate(()=>caches.delete('pilgrimage-food-v1'));
     console.log(width,base,mode);
     await p.goto(root+'food.html',{waitUntil:'load'});
     if(mode==='normal'){
      await p.locator('#food .pf-title').first().waitFor();
      assert.equal(await p.locator('a.pf-back[href="gourmet.html"]').count(),0);
     }else{
      if(mode==='broken-index')await p.locator('#food button.pf-wide').first().waitFor();
      const link=p.locator('#food a.pf-back[href="gourmet.html"]');
      assert(await link.isVisible());
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await link.click();
      await p.waitForURL(root+'gourmet.html');
      assert((await p.title()).length>0);
     }
     count++;
    }
   }
   await p.close();
  }
 }finally{await browser.close()}
 console.log(count,'OK');
})().catch(e=>{console.error(e);process.exitCode=1});
