'use strict';
const {chromium}=require('playwright');
const path=require('node:path');
const fs=require('node:fs');
const root=path.resolve(__dirname,'../..');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
  for(const width of [360,393]) for(const scale of [1,1.3]){
   const page=await browser.newPage({viewport:{width,height:800},isMobile:true});
   await page.route('**/*',r=>{
    const u=new URL(r.request().url()),file=path.resolve(root,'.'+u.pathname);
    if(u.origin!=='https://test.invalid'||!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile())return r.abort();
    return r.fulfill({path:file});
   });
   await page.goto('https://test.invalid/es/index.html');
   if(scale>1) await page.evaluate(n=>{
    const sizes=[...document.body.querySelectorAll('*')].map(e=>[e,parseFloat(getComputedStyle(e).fontSize)]);
    sizes.forEach(([e,size])=>e.style.fontSize=size*n+'px');
   },scale);
   await page.waitForTimeout(300);
   const result=await page.evaluate(()=>({
    extra:document.documentElement.scrollWidth-document.documentElement.clientWidth,
    elements:[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>document.documentElement.clientWidth+1).slice(0,6).map(e=>[e.className,e.innerText?.slice(0,25),e.getBoundingClientRect().right])
   }));
   console.log(width,scale,result);
   if(process.env.SHOTS)await page.screenshot({fullPage:false,path:path.join(process.env.SHOTS,'es-'+width+'-'+scale+'.png')});
   if(result.extra!==0)process.exitCode=1;
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
