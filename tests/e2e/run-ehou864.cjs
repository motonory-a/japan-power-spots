const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const {languages,labels}=await import('../../ehou/labels.mjs');
 const root=path.resolve(__dirname,'../..'),b=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
 for(const [i,lang] of languages.entries()){
 const p=await b.newPage({viewport:{width:320,height:844}});
 await p.route('**/*',r=>{
  const u=new URL(r.request().url()),f=path.resolve(root,'.'+u.pathname);
  return u.host==='local.invalid'&&f.startsWith(root+path.sep)&&fs.statSync(f,{throwIfNoEntry:false})?.isFile()?r.fulfill({path:f}):r.abort()
 });
 await p.addInitScript(()=>{
  Date.now=()=>Date.parse('2027-01-01T00:00:00Z');
  for(const type of ["deviceorientation","deviceorientationabsolute"])addEventListener(type,e=>{if(e.isTrusted)e.stopImmediatePropagation()},true);
  Object.defineProperty(window,'DeviceOrientationEvent',{value:{requestPermission:()=>new Promise(resolve=>window.confirmSensor=resolve)}});
  window.fire=()=>{for(let i=0;i<6;i++)dispatchEvent(Object.assign(new Event('deviceorientationabsolute'),{absolute:true,alpha:15,beta:0,gamma:0}))};
 });
 await p.goto('https://local.invalid/ehou/index.html?lang='+lang);
 async function check(k){
  assert.equal(await p.textContent('#help'),labels[k][i]);assert.equal(await p.textContent('#find'),labels.find[i]);
  for(const w of [320,390]){
   await p.setViewportSize({width:w,height:844});
   for(const size of [100,130]){
    const box=await p.evaluate(n=>{
     document.documentElement.style.fontSize=n+'%';scrollTo(0,0);
     const rect=sel=>document.querySelector(sel).getBoundingClientRect();
     return [document.documentElement.scrollWidth,rect('.dial').width,rect('.actions').y,rect('#find').width,rect('#find').height,rect('#help').height,rect('#turn').y,rect('.dial').y+rect('.dial').height/2];
    },size);
    assert(box[0]<=w,JSON.stringify([lang,k,w,size,box]));
    assert.equal(box[3],w-36);assert(box[4]>=54);
    if(size===100){
     if(i===0)console.log(k,w,box.map(Math.round).join(','));
     assert(Math.abs(box[1]-(w===320?250:288))<1);
     if(i===0)assert(Math.abs(box[2]-694)<3);
    }
   }
   await p.evaluate(()=>document.documentElement.style.fontSize='100%');
  }
 }
 await check('open');await p.click('#start');await check('allow');
 await p.evaluate(()=>confirmSensor('denied'));await check('deny');
 await p.click('#start');await p.evaluate(()=>confirmSensor('granted'));
 await p.selectOption('#base','true');await p.evaluate(()=>fire());await check('match');
 await p.evaluate(()=>{fire();window.sampleTimer=setInterval(fire,80)});await p.click('#find',{timeout:2500});assert.equal(await p.innerText('#use'),labels.loc[i]);
 await p.evaluate(()=>clearInterval(window.sampleTimer));await p.click('#stop');await p.evaluate(()=>Object.defineProperty(window.DeviceOrientationEvent,'requestPermission',{value:()=>Promise.resolve('granted')}));
 await p.clock.install({time:new Date('2027-01-01T00:00:00Z')});await p.click('#start');await p.clock.fastForward(5100);await check('static');
 console.log('PASS',lang);await p.close();
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
