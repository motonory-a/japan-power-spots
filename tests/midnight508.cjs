// Local Chromium, with the production dialog, date utility and curated records.
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const changes = [
  ['Q3511694','2027-01-01','700円','1,000円'],
  ['Q715632','2027-01-15','18:00','西大門は17:00'],
  ['Q945913','2027-04-16','1,000円','1,500円']
];
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  let checks=0;
  try {
    for(const timezoneId of ['Asia/Tokyo','America/Los_Angeles','Pacific/Auckland']){
      const p=await browser.newPage({timezoneId, viewport:{width:360,height:640}});
      await p.route('**/*',r=>r.abort());
      await p.clock.install();
      await p.setContent('<dialog id="spot-detail" style="height:180px;overflow:auto"></dialog>');
      for(const path of ['assets/js/jst-date.js','data/curated-info.js','assets/js/detail.js']) await p.addScriptTag({path});
      await p.evaluate(()=>{
        SpotDetail.init({routeUrl:()=>'#'});
        window.showSpot=id=>SpotDetail.open({id,name:id,verified:CURATED_INFO[id],prefecture:'',category:''});
      });
      for(const [id,day,old,next] of changes) {
        const boundary=Date.parse(day+'T00:00:00+09:00');
        for(const event of ['visibilitychange','pageshow','focus','timer']){
          await p.clock.setFixedTime(new Date(boundary-1));
          await p.evaluate(id=>{
            showSpot(id);
            const dialog=document.querySelector('dialog');
            dialog.scrollTop=32;
            window.keep=[dialog.firstChild,dialog.scrollTop,document.activeElement];
          },id);
          const read=()=>p.locator('.detail-info dl').textContent();
          assert((await read()).includes(old),id+' before');
          await p.clock.setFixedTime(new Date(boundary));
          if(event==='timer')await p.clock.runFor(10);
          else await p.evaluate(name=>(name==='visibilitychange'?document:window).dispatchEvent(new Event(name)),event);
          const txt=await read();
          assert(txt.includes(next)&&!txt.includes(old),[id,timezoneId,event,txt].join(' '));
          assert(await p.evaluate(()=>{
            const d=document.querySelector('dialog');
            return d.open&&keep[0]===d.firstChild&&keep[1]===d.scrollTop&&keep[2]===document.activeElement;
          }));
          checks++;
        }
      }
      await p.evaluate(()=>SpotDetail.close());
      await p.clock.runFor(100);
      assert.equal(await p.locator('dialog[open]').count(),0);
      await p.close();
    }
    console.log('PASS',checks,'JST transitions and 3 close checks');
  } finally { await browser.close(); }
})();
