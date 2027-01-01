'use strict';
// Local pages and images only. Scale the computed font of every element once.
const {chromium}=require('playwright');
const fs=require('node:fs'), path=require('node:path');
const root=path.resolve(__dirname,'../..');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 const results=[];
 try{
  for(const width of [320,360,390,1280]){
   const page=await browser.newPage({viewport:{width,height:({320:568,360:640,390:844})[width]||900},isMobile:width<700});
   await page.route('**/*',r=>{
    const u=new URL(r.request().url()),file=path.resolve(root,'.'+u.pathname);
    if(u.origin!=='https://test.invalid'||!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile())return r.abort();
    return r.fulfill({path:file});
   });
   for(const lang of ['en','fr','zh','es','ja'])for(const scale of [1,1.3]){
    await page.goto('https://test.invalid/'+(lang==='ja'?'':lang+'/')+'index.html');
    const data=await page.evaluate(async factor=>{
     await document.fonts.ready;
     const all=selector=>[...document.querySelectorAll(selector)];
     const sizes=all('body *').map(e=>[e,parseFloat(getComputedStyle(e).fontSize)]);
     if(factor!==1)for(const [e,size] of sizes)e.style.fontSize=size*factor+'px';
     const rect=e=>e.getBoundingClientRect();
     const box=s=>rect(document.querySelector(s));
     const doors=all('.ed-door'), hero=all('.ed-hero')[0];
     const extra=document.documentElement.scrollWidth-innerWidth;
     if(!hero)return {extra,top:all('header,main,h1').slice(0,5).map(e=>rect(e).toJSON())};
     const pic=box('.ed-hero picture img'),title=box('.ed-hero h1'),p=box('.ed-hero-text p'),nav=box('.ed-doors');
     return {extra,gap:nav.top-p.bottom,headingGap:title.top-pic.bottom,
      h:pic.height,photo:document.querySelector('.ed-hero picture img').naturalWidth>0,
      title:title.toJSON(),nav:nav.toJSON(),links:doors.map(e=>[e.getAttribute('href'),e.innerText.replace(/\s/g,''),rect(e).toJSON()]),
      inside:doors.length===3 && doors.every((e,i)=>{
       const a=rect(e);return a.left>=0&&a.right<=innerWidth+0.1&&a.height>=44&&e.scrollWidth<=e.clientWidth+1&&
         doors.slice(i+1).every(o=>rect(o).left>=a.right||rect(o).top>=a.bottom);
      }),fit:all('.ed-brand,.ed-hero-text,.ed-door span').every(e=>e.scrollWidth<=e.clientWidth+1),
      ordered:box('.ed-bar').bottom<=pic.top+0.1 && title.bottom<=p.top && p.bottom<=nav.top};
    },scale);
    const target=width<700&&['en','fr','zh'].includes(lang);
    if(target){
     await page.waitForSelector('.psj-share',{state:'attached'});
     data.shareClear=await page.evaluate(async()=>{
      for(const top of [320,480,0]){
       window.scrollTo({top,behavior:'instant'});
       await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
       const share=document.querySelector('.psj-share');
       if(getComputedStyle(share).visibility!=='hidden' && share.getBoundingClientRect().top<document.querySelector('.ed-doors').getBoundingClientRect().bottom)return false;
      }
      return true;
     });
    }
    const ok=!target||(data.shareClear&&data.gap>=19.99&&data.headingGap>=0&&data.extra===0&&data.inside&&data.fit&&data.photo&&data.ordered&&
      (width>340?data.links.every(l=>l[2].top===data.links[0][2].top):data.links.every(l=>l[2].width>=width-25)));
    if(!ok)console.log('NG',lang,width,scale,data.gap,data.extra,data.headingGap,data.fit,data.inside,data.photo);
    if(target&&process.env.SHOTS&&scale>1)await page.screenshot({path:path.join(process.env.SHOTS,lang+width+'.png'),clip:{x:0,y:0,width,height:Math.ceil(data.nav.bottom)},captureBeyondViewport:true});
    results.push({width,lang,scale,target,ok,...data});
   }
   await page.close();
  }
  if(process.env.METRICS)fs.writeFileSync(process.env.METRICS,JSON.stringify(results));
  const bad=results.filter(r=>!r.ok).length;
  console.log('Mobile targets',results.filter(r=>r.target).length,'failed',bad);
  if(bad)process.exitCode=1;
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
