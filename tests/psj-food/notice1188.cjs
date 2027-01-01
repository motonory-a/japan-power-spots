// Local end-to-end checks of two official notices, no production traffic.
// Run from the repository root. An optional argument supplies an older data+JS overlay.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 let ok=0;
 for(const [i,lang] of ['ja','en','zh','ko','fr','es'].entries()){
  const p=await browser.newPage({viewport:{width:[320,360,393][i%3],height:780},serviceWorkers:'block'});
  p.setDefaultTimeout(5000);
  await p.route('**/*',route=>{
   const u=new URL(route.request().url()),path='.'+u.pathname;
   if(u.hostname!=='local.invalid'||/\.(webp|png|jpg)$/.test(path))return route.abort();
   const old=process.argv[2]&&process.argv[2]+u.pathname;
   const f=old&&fs.existsSync(old)?old:path;
   if(fs.existsSync(f)&&fs.statSync(f).isFile())return route.fulfill({path:f});
   return route.abort();
  });
  for(const [spot,shop,day] of [['388017091','まるひで','13'],['317671247','彩雲堂','02']]){
   await p.clock.setFixedTime(new Date('2027-01-'+day+'T12:00:00+09:00'));
   await p.goto('https://local.invalid/'+(i?lang+'/':'')+'food.html#spot=osm-w'+spot);
   const card=p.locator('.pf-card').filter({hasText:shop}).first();
   const button=card.locator('.pf-more');
   await button.waitFor();
   const text=await card.innerText();
   await button.click();
   const detail=p.locator('.pf-detail');
   const body=await detail.innerText();
   const closed=['今日はお休み','Closed today','今日公休','오늘 휴무','Fermé aujourd’hui','Cerrado hoy'][i];
   const early=await detail.locator('.pf-newyear').allInnerTexts();
   const later=await detail.locator('.pf-later').allInnerTexts();
   const pass=day==='13'?text.includes(closed)&&body.includes(closed)&&!/11:00[–-]16:00/.test(body):
    early.length>0&&['1/14','1/21','1/28'].every(x=>!early.join('').includes(x)&&later.join('').includes(x));
   if(pass)ok++;else console.log('check',lang,day,text.includes(closed),body.includes(closed),early.length,later.length);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await p.locator('[data-key=back]').click();
   await button.waitFor();
  }
  await p.close();
 }
 console.log(ok,'/12');
 assert.equal(ok,12);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
