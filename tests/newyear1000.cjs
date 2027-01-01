// node tests/newyear1000.cjs from repository root. Playwright/Chromium; local files only.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const spots=require('../data/curated-info.js').CURATED_INFO;
const last={Q287165:3,Q696362:2,Q687168:6,Q710786:4,Q703633:7,Q712824:31,Q700448:5,
 Q460367:1,Q11633343:6,Q705949:5,Q714742:3,Q701927:31,Q715632:3,Q704686:7,
 Q704622:11,Q133753:3,Q710086:3,Q631373:7,Q403338:3,Q385793:3};
const jan=d=>'2027-01-'+String(d).padStart(2,'0');
const langs=['ja','en','zh','ko','fr','es','zh-cn'];
const hours=s=>s.match(/\d+:\d+/g)||[];
const schedule=(id,d,lang='ja')=>spots[id].newYear2027.text(lang,jan(d));
assert.deepEqual(Object.keys(spots).filter(k=>spots[k].newYear2027).sort(),Object.keys(last).sort());
for(const [id,end] of Object.entries(last)){
 const item=spots[id].newYear2027;
 for(const lang of langs){
  assert.equal(item.text(lang,'2026-12-31'),item.text(lang));
  for(let d=1;d<=12;d++){
   const v=schedule(id,d,lang);
   assert.equal(!!v,d<=end,id+' '+lang+' '+d);
   assert.deepEqual(hours(v),hours(schedule(id,d)));
   assert(!/[{}]/.test(v));
  }
  assert.equal(item.text(lang,'2027-02-01'),'');
 }
}
assert(!schedule('Q703633',6).includes('18:30'));
assert(!schedule('Q704622',4).includes('22:00'));
assert.equal(hours(schedule('Q700448',3)).length,6);
assert.equal(hours(schedule('Q696362',2)).length,3);
assert.match(schedule('Q710786',4),/12月31日.*1月4日/);
assert.match(schedule('Q701927',11),/1月9日.*1月11日.*1月12日/);
assert.match(schedule('Q712824',11),/1月6日以降/);
assert.match(schedule('Q460367',1),/08:00.*08:00/);
assert(!spots.Q704622.notesOn(jan(4)).includes('18時30分'));
assert.match(spots.Q704622.notesOn(jan(11)),/4〜11日8時〜17時/);
assert.match(spots.Q704622.notesOn(jan(12)),/重要文化財。$/);
assert(!spots.Q94760.hoursOn(jan(2)).includes('8:30～17:00'),'三が日に通常の時刻を出さない');
console.log('20 schedules × 7 languages × Jan 1–12, Dec 31 and Feb 1');
(async()=>{
 // Check every dated exception, including unknown days. An absent row must never mean closed.
 const {normalize,closedOn,pickupOn,limitedOn}=await import('../assets/js/psj-food/catalog.mjs');
 const shops=file=>JSON.parse(fs.readFileSync('data/food-shops/'+file,'utf8'));
 const index=shops('index.json');
 let count=0,known=0;
 for(const [pref,group] of Object.entries(index.prefs)){
  for(const raw of shops(group.file).shops){
   for(let d=1;d<=11;d++){
    const date=jan(d), row=normalize(raw,pref,date), code=raw.days?.[date]?.[0];
    assert(row);
    assert.equal(closedOn(row,date),code===0);
    assert.equal(pickupOn(row,date),code===3);
    assert.equal(limitedOn(row,date),code===4);
    count++;
    if(code!=null)known++;
   }
  }
 }
 assert.equal(count,index.count*11);
 console.log('Shop-days',count,'with a dated entry',known);
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
  const p=await browser.newPage({timezoneId:'Pacific/Honolulu',viewport:{width:360,height:800},serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>{
   const u=new URL(r.request().url()),f=path.resolve('.'+u.pathname);
   if(u.hostname!=='local.invalid'||!f.startsWith(process.cwd()+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return r.abort();
   return r.fulfill({path:f});
  });
  p.setDefaultTimeout(3500);
  await p.clock.install();
  const setDay=async d=>{
   await p.clock.setFixedTime(new Date(jan(d)+'T00:00:00+09:00'));
   await p.evaluate(()=>window.dispatchEvent(new Event('pageshow')));
  };
  await p.setContent('<dialog id="spot-detail"></dialog>');
  for(const f of ['assets/js/jst-date.js','data/curated-info.js','assets/js/detail.js'])await p.addScriptTag({path:f});
  await p.evaluate(()=>SpotDetail.init({routeUrl:()=>'#'}));
  for(const [id,end] of Object.entries(last)){
   await setDay(1);
   await p.evaluate(id=>SpotDetail.open({id,name:id,verified:CURATED_INFO[id],prefecture:'',category:''}),id);
   for(let d=1;d<=12;d++){
    await setDay(d);
    const [note,link,open]=await p.evaluate(()=>{
     const n=document.querySelector('[data-year-info]');
     return [n?.firstChild.textContent.trim()||'',n?.querySelector('a')?.getAttribute('href'),document.querySelector('dialog').open];
    });
    assert.equal(note,schedule(id,d));
    assert(open);
    if(d<=end)assert.equal(link,spots[id].newYear2027.url);
   }
  }
  console.log('Japanese dialogs 20 × 12');
  const other=[
   ['Q696641',1,'陽明門','久能山'],
   ['Q385141',1,'大晦日','創建'],['Q385141',3,'2・3日18時30分','土日祝'],
   ['Q385141',5,'4・5日17時30分','土日祝'],
   ['Q4333366',1,'23:40','16:45'],
   ['Q94760',1,'元日19:00','1月3日20:00'],['Q94760',3,'6:00～18:00、奥社9:00～17:30','授与所'],['Q94760',4,'授与所7:00～17:00','授与所8:00～17:00'],['Q94760',10,'特別時間','授与所8:30～17:00']
  ];
  for(const [id,end,expires,keep] of other){
   await setDay(end);
   await p.evaluate(id=>SpotDetail.open({id,name:id,verified:CURATED_INFO[id],prefecture:'',category:''}),id);
   const read=()=>p.locator('.detail-info dl').textContent();
   assert((await read()).includes(expires),id+' before '+end);
   await setDay(end+1);
   const after=await read();
   assert(!after.includes(expires) && after.includes(keep),id+' after '+end+' '+after);
  }
  console.log('4 stand-alone notices, 7 boundaries PASS');
  await setDay(1);
  await p.goto('https://local.invalid/index.html');
  await p.evaluate(()=>{
   const set=(id,v)=>{const el=document.getElementById(id);el.value=v;el.dispatchEvent(new Event('change'))};
   set('bd-y','1990');set('bd-m','1');set('bd-d','1');set('home','東京都');
   document.querySelector('#diagnose').click();
  });
  await p.waitForSelector('#kigaku-panel h3',{state:'attached',timeout:15000});
  await p.evaluate(()=>{document.querySelector('#bd-y').value='19'});
  for(let d=2;d<=11;d++){
   await setDay(d);
   assert((await p.textContent('#kigaku-panel h3')).includes('2027年1月'+d+'日時点'));
   assert.equal(await p.inputValue('#bd-y'),'19');
   assert.equal(await p.getAttribute('#summary [data-ranked-on]','data-ranked-on'),jan(1));
  }
  assert.deepEqual(errors,[]);
  console.log('Japanese reading Jan 1-11 PASS');
  for(const lang of ['en','es','fr','ko','zh','zh-cn-next']){
   const base='https://local.invalid/'+lang+'/';
   await p.clock.setFixedTime(new Date('2026-12-31T23:59:59+09:00'));
   await p.goto(base+'finder/index.html');
   assert.deepEqual(errors,[]);
   assert.equal(await p.getAttribute('#trip-date','min'),'2026-12-31');
   await p.evaluate(()=>{
    const year=document.querySelector('.bd-year');
    year.value='2027';year.dispatchEvent(new Event('input'));
    document.querySelector('#trip-date').value='2027-01-17';
   });
   assert.equal(await p.getAttribute('.bd-year','aria-invalid'),'true');
   for(let d=1;d<=11;d++){
    await setDay(d);
    assert.equal(await p.getAttribute('#trip-date','min'),jan(d));
    assert.equal(await p.inputValue('#trip-date'),'2027-01-17');
    assert.equal(await p.getAttribute('#birthday','max'),jan(d));
    assert.equal(await p.getAttribute('.bd-year','aria-invalid'),'false');
   }
   // Run the real ranking with a fixed origin, then edit the form without submitting it.
   await setDay(1);
   await p.evaluate(()=>{
    function choose(el,v){el.value=v;el.dispatchEvent(new Event('change'))}
    const city=document.querySelector('#city');
    choose(city,city.options[1].value);
    const y=document.querySelector('.bd-year');
    y.value='1990';y.dispatchEvent(new Event('input'));
    document.querySelectorAll('.bd-row select').forEach(x=>choose(x,'1'));
    document.querySelector('#trip-date').value='';
    document.querySelector('#finder-form').dispatchEvent(new Event('submit',{cancelable:true}));
   });
   await p.waitForSelector('#result-cards .en-card',{state:'attached'});
   await p.evaluate(()=>{
    window.previous=document.querySelector('.en-card');
    document.querySelector('#trip-date').value='2027-01-20';
   });
   await setDay(8);
   assert.equal(await p.inputValue('#trip-date'),'2027-01-20');
   assert.equal(await p.getAttribute('[data-day-stamp]','data-day-stamp'),jan(1));
   assert(await p.evaluate(()=>previous===document.querySelector('.en-card')));
   await p.goto(base+'plan/index.html');
   assert.deepEqual(errors,[]);
   await setDay(12);
   assert.equal(await p.getAttribute('#plan-bday','max'),jan(12));
   assert.equal(await p.locator('.en-leg-from').first().getAttribute('min'),jan(12));
   console.log(lang,'finder + plan PASS');
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
