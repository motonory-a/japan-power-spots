// node tests/yearfix969.cjs (Playwright + Chromium). Use the real home page, no network.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');
const root = path.resolve(__dirname, '..');
const eve = Date.parse('2026-12-31T23:50:00+09:00');
const midnight = eve + 600000;
const label = '1月1日（金）';
async function snapshot(p) {
  return p.evaluate(() => {
    const text = css => document.querySelector(css)?.textContent;
    return {
      date: text('.door-cap-date') || text('.door-date'),
      spot: text('#daily-spot-body .card-daily h3'),
      door: text('.door-spot'),
      saved: localStorage.getItem('jps.door.v1'),
      mission: localStorage.getItem('jps.mission.v1'),
      checked: document.querySelector('#door-content input')?.checked
    };
  });
}
async function check(browser,timezoneId,trigger) {
  const errors=[];
  const p=await browser.newPage({timezoneId, viewport:{width:390,height:844}, isMobile:true,
    hasTouch:true, serviceWorkers:'block', reducedMotion:trigger==='animation'?'no-preference':'reduce'});
  try {
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(8000);
    await p.route('**/*',r=>{
      const u=new URL(r.request().url());
      const file=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':u.pathname));
      if(u.origin==='https://local.test' && file.startsWith(root+path.sep) &&
          /\.(html|css|js)$/.test(file) && fs.existsSync(file))return r.fulfill({path:file});
      return r.abort();
    });
    await p.clock.install({time:new Date(eve-60000)});
    await p.clock.pauseAt(new Date(eve));
    await p.goto('https://local.test/');
    const before=await snapshot(p);
    assert.match(before.date,/12月31日（木）/);
    assert(before.spot);
    const open=()=>p.evaluate(()=>document.getElementById('door-open').click());
    if(trigger==='animation'){
      await p.clock.fastForward(599500);
      await open();
      await p.clock.fastForward(1600);
    }else if(trigger==='timer'){
      await open();
      assert.equal(JSON.parse((await snapshot(p)).saved).date,'2026-12-31');
      await p.clock.fastForward(600000);
    }else{
      // A suspended page may not have received the timer callback before the tap.
      await p.clock.setSystemTime(new Date(midnight));
      if(trigger!=='tap')await p.evaluate(name=>
        (name==='visibilitychange'?document:window).dispatchEvent(new Event(name)),trigger);
    }
    const updated=await snapshot(p);
    if(trigger==='animation')await p.emulateMedia({reducedMotion:'reduce'});
    if(await p.locator('#door-open').count())await open();
    const result=await snapshot(p);
    const saved=JSON.parse(result.saved);
    assert.equal(saved?.date,'2027-01-01',trigger+' '+JSON.stringify([updated.date,result.date,saved?.date]));
    if(trigger!=='tap')assert.equal(updated.date,label);
    assert.equal(result.date,label+'の扉');
    assert.notEqual(result.spot,before.spot);
    assert.equal(result.door,result.spot);
    await p.evaluate(()=>document.querySelector('#door-content input').click());
    const done=await snapshot(p);
    assert(done.checked);
    await p.clock.fastForward(9*3600000);
    await p.evaluate(()=>{document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('pageshow'));});
    assert.deepEqual(await snapshot(p),done,'same day, 09:00 JST');
    await p.reload();
    assert.deepEqual(await snapshot(p),done,'same day after reload');
    await p.clock.fastForward(15*3600000);
    assert.equal((await snapshot(p)).date,'1月2日（土）','next midnight');
    assert.deepEqual(errors,[]);
  } finally {await p.close()}
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  let failed=0;
  try {
    for(const tz of ['Asia/Tokyo','Pacific/Honolulu']){
      for(const trigger of ['visibilitychange','pageshow','focus','tap','timer','animation']){
        try{await check(browser,tz,trigger);console.log('OK',tz,trigger)}
        catch(e){failed++;console.error('FAIL',tz,trigger,e.message.slice(0,190))}
      }
    }
    assert.equal(failed,0);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
