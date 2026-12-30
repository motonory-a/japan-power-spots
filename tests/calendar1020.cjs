// node tests/calendar1020.cjs from the repository root. Clock is fixed, no external requests.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const notes=[
 ['Q112152942','2027-02-13','令和9年は2月12日','重要無形民俗文化財'],
 ['Q11675284','2027-02-27','工事で通行止め','通行状況'],
 ['Q3511694','2027-03-01','見学は三重塔で折り返し','見学経路']
];
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
  for(const timezoneId of ['Asia/Tokyo','Pacific/Honolulu']){
   const p=await b.newPage({timezoneId,viewport:{width:320,height:780},serviceWorkers:'block'});
   p.setDefaultTimeout(3500);
   await p.route('**/*',r=>{
    const u=new URL(r.request().url()),f=path.resolve('.'+u.pathname);
    return u.host==='local.invalid' && f.startsWith(process.cwd()+'/') && fs.existsSync(f) && fs.statSync(f).isFile()
     ?r.fulfill({path:f}):r.abort();
   });
   await p.clock.install();
   const midnight=day=>Date.parse(day+'T00:00:00+09:00');
   const set=t=>p.clock.setFixedTime(new Date(t));
   await p.setContent('<dialog id="spot-detail"></dialog><section id="spring-2027"><div class="spring-events"></div></section>');
   for(const path of ['assets/js/jst-date.js','data/curated-info.js','assets/js/detail.js','assets/js/spring-2027.js'])await p.addScriptTag({path});
   await p.evaluate(()=>SpotDetail.init({routeUrl:()=>'#'}));
   for(const [id,date,old,next] of notes){
    for(const timer of [true,false]){
     const cut=midnight(date);
     await set(cut-1);
     await p.evaluate(id=>SpotDetail.open({id,name:id,verified:CURATED_INFO[id],prefecture:'',category:''}),id);
     const read=()=>p.locator('.detail-info dl').textContent();
     assert((await read()).includes(old),id+' before');
     await set(cut);
     if(timer)await p.clock.runFor(60);
     else await p.evaluate(()=>window.dispatchEvent(new Event('pageshow')));
     const text=await read();
     assert(!text.includes(old)&&text.includes(next),id+' after');
     assert(!text.includes('通行再開')&&!text.includes('工事終了'));
     assert.equal(await p.locator('dialog[open]').count(),1);
     await p.evaluate(()=>SpotDetail.close());
    }
   }
   const events=JSON.parse(fs.readFileSync('assets/js/spring-2027.js','utf8').replace(/^\s*\/\/.*$/gm,'').split('const rows = ')[1].split(';\n')[0].replace(/,\s*\]$/,']'));
   for(let d=11;d<=60;d++){
    const iso=new Date(Date.UTC(2027,0,d)).toISOString().slice(0,10);
    await set(midnight(iso));
    const actual=await p.evaluate(()=>{
     window.dispatchEvent(new Event('pageshow'));
     return [...document.querySelectorAll('[data-event]')].map(el=>Number(el.dataset.event));
    });
    assert.deepEqual(actual.sort(),events.filter(e=>e[4]>=iso).map(e=>e[0]).sort(),iso);
   }
   const cut=midnight('2027-01-15'); // 14日は10:00再開の案内を残す
   await set(cut-1);
   await p.goto('https://local.invalid/onsen/index.html');
   const bath=p.locator('[data-bath="39"]');
   await bath.evaluate(e=>e.closest('details').open=true);
   const read=()=>bath.innerText();
   assert((await read()).includes('1月13日'));
   await set(cut);
   await p.clock.runFor(80);
   assert(!(await read()).includes('1月13日'));
   assert((await read()).includes('3,850円'));
   assert.equal(await bath.locator('a').count(),3);
   await set(cut-1);
   await p.evaluate(()=>window.dispatchEvent(new Event('pageshow')));
   assert((await read()).includes('1月13日'));
   await set(cut);
   await p.evaluate(()=>window.dispatchEvent(new Event('focus')));
   assert(!(await read()).includes('1月13日'));
   await p.reload();
   assert(!(await read()).includes('1月13日'));
   await p.close();
   console.log(timezoneId,notes.length,'notes ×2, bath,',events.length,'events ×50 days PASS');
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
