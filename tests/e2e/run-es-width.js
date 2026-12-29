'use strict';
const {chromium}=require('playwright');
const path=require('node:path');
const fs=require('node:fs');
const root=path.resolve(__dirname,'../..');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
  for(const width of [320,360,390,391,393,414,430]) for(const scale of [1,1.3]){
   const page=await browser.newPage({viewport:{width,height:width===320?568:800},isMobile:true});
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
   await page.waitForSelector('.ed-hero picture img');
   await page.evaluate(()=>document.fonts.ready);
   const result=await page.evaluate(()=>{
    const rect=s=>document.querySelector(s).getBoundingClientRect();
    const doors=[...document.querySelectorAll('.ed-door')];
    return {
     extra:document.documentElement.scrollWidth-document.documentElement.clientWidth,
     gap:rect('.ed-doors').top-rect('.ed-hero-text p').bottom,
     titleGap:rect('.ed-hero h1').top-rect('.ed-hero').top,
     inside:doors.length===3 && doors.every(el=>{
      const r=el.getBoundingClientRect();
      return r.left>=0 && r.right<=document.documentElement.clientWidth && el.scrollWidth<=el.clientWidth+1;
     })
    };
   });
   console.log(width,scale,result);
   if(process.env.SHOTS)await page.screenshot({fullPage:false,path:path.join(process.env.SHOTS,'es-'+width+'-'+scale+'.png')});
   if(result.extra!==0 || result.gap<0 || result.titleGap<0 || !result.inside)process.exitCode=1;
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
