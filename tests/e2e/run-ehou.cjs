'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../..');
(async()=>{
 const b=await import('../../ehou/bearing.mjs');
 assert.equal(b.target,345);
 assert.equal(b.turn(345,315),30);assert.equal(b.turn(345,0),-15);assert.equal(b.turn(345,345),0);
 assert.equal(b.turn(1,359),2);
 assert.equal(b.reading({alpha:90,absolute:true,beta:0,gamma:0},90),0);
 assert.equal(b.reading({alpha:0,beta:0,gamma:0,absolute:false},0),null);
 assert.equal(b.yearJST(Date.parse('2026-12-31T14:59:59Z')),2026);
 assert.equal(b.yearJST(Date.parse('2026-12-31T15:00:00Z')),2027);
 const r=[['','A','神社',0,'',35.1,138.968],['','B','寺',0,'',35.1,138.968],['','C','神社',0,'',35,139.1]];
 assert.deepEqual(b.shrines(r,35,139,30).map(x=>x.name),['A']);
 assert.deepEqual(b.shrines(r,35,139,12000),[]);
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
 for(const mode of ['ios','no','android','pc','timeout','blocked','expired']){
  const page=await browser.newPage({viewport:{width:mode==='pc'?1080:mode==='ios'?390:320,height:844}});
  const errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
    const u=new URL(route.request().url()),file=path.resolve(root,'.'+u.pathname);
    requests.push(u.href);
    if(u.origin!=='https://test.invalid'||!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile())return route.abort();
    return route.fulfill({path:file});
  });
  await page.clock.install({time:new Date('2026-12-31T14:59:40Z')});
  await page.addInitScript(mode=>{
    // Keep live browser sensor availability events separate from the supplied fixture.
    for(const type of ['deviceorientationabsolute','deviceorientation'])window.addEventListener(type,e=>{if(e.isTrusted)e.stopImmediatePropagation()},true);
    window.calls=0;window.asks=0;window.sim='ok';
    const ios=['ios','no'].includes(mode);
    Object.defineProperty(window,'DeviceOrientationEvent',{value:mode==='pc'?undefined:ios?{requestPermission:async()=>{asks++;return mode==='no'?'denied':'granted'}}:{}});
    if(mode==='blocked')Object.defineProperty(document,'permissionsPolicy',{value:{allowsFeature:()=>false}});
    Object.defineProperty(navigator,'geolocation',{value:{getCurrentPosition(ok,no){
      calls++;if(sim==='no')return no({code:1});
      const coords={latitude:35.123456,longitude:139.123456,accuracy:sim==='bad'?1200:10};
      if(sim==='wait')window.done=()=>ok({coords});else ok({coords});
    }}});
    window.fire=(angle,acc=4,repeat=6)=>{
      for(let n=0;n<repeat;n++){
        const ev=new Event(ios?'deviceorientation':'deviceorientationabsolute');
        Object.assign(ev,{beta:0,gamma:0,absolute:!ios,alpha:360-angle});
        if(ios)Object.assign(ev,{webkitCompassHeading:angle,webkitCompassAccuracy:acc});
        window.dispatchEvent(ev);
      }
    };
  },mode);
  await page.goto('https://test.invalid/ehou/index.html?lang=ja');
  const label=()=>page.locator('#turn').textContent(), hidden=()=>page.locator('#find').isDisabled();
  const fire=a=>page.evaluate(a=>fire(a),a);
  assert.match(await page.locator('#year').textContent(),/来年/);
  assert.equal(await page.locator('#angle').textContent(),'345°');
  assert(await hidden());
  assert.equal(await page.evaluate(()=>calls),0);
  if(mode==='expired'){
    await page.clock.fastForward(22000);
    assert.match(await page.locator('#year').textContent(),/今年/);
    for(const at of ['2027-02-03T08:00:00Z','2027-02-04T01:46:00Z','2027-12-31T15:00:00Z']){
      await page.clock.setSystemTime(new Date(at));await page.clock.fastForward(1100);
      assert.equal(await page.locator('#angle').textContent(),'345°');
    }
    assert(await page.locator('#start').isHidden());assert.match(await page.locator('#year').textContent(),/過去/);
  }else{
    if(mode!=='pc')await page.click('#start');
    if(mode==='pc'||mode==='timeout'){
      if(mode==='timeout'){await page.waitForFunction(()=>document.getElementById('start').hidden);await page.clock.fastForward(5200)}
      assert.match(await page.innerText('#help'),/測れません/);
    }else if(mode==='no'||mode==='blocked'){
      assert.match(await page.innerText('#help'),/許可がない/);await fire(345);assert(await hidden());
    }else{
      await page.waitForFunction(()=>document.getElementById('start').hidden);
      assert.equal(await page.evaluate(()=>asks),mode==='ios'?1:0);
      await fire(345);assert(await hidden());
      await page.selectOption('#base','mag');await fire(345);assert(await hidden());
      await page.selectOption('#base','true');
      await fire(315);assert(await hidden());assert.match(await label(),/右/);
      await fire(0);assert.match(await label(),/左/);
      if(mode==='ios'){
        await page.evaluate(()=>fire(345,45));assert(await hidden());assert.match(await label(),/不安定/);
      }
      await page.evaluate(()=>[320,324,328,332,336].forEach(v=>fire(v,5,1)));
      assert(await hidden());await fire(345);assert.match(await label(),/恵方と一致/);
      assert.equal(await page.evaluate(()=>calls),0);
      assert(!requests.some(s=>s.includes('spots-osm')));
      const btn=await page.locator('#find').boundingBox();
      assert.equal(btn.height,54);assert.equal(btn.width,mode==='ios'?354:284);
      console.log(mode,'search button',btn);
      if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+mode+'.png',fullPage:true});
      for(const w of [320,360,390]){
        await page.setViewportSize({width:w,height:568});
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      }
      await page.selectOption('#base','mag');
      await page.evaluate(()=>{const i=document.getElementById('west');i.value='8';i.dispatchEvent(new Event('input'));fire(353)});
      assert.match(await page.locator('#north').innerText(),/西偏/);
      assert.match(await label(),/恵方と一致/);
      for(const [choice,re] of [['no',/許可/],['bad',/精度/],['ok',/真北基準|収録範囲/]]){
        const old=await page.evaluate(()=>calls);
        await page.evaluate(c=>window.sim=c,choice);await page.click('#find');
        assert.match(await page.innerText('#use'),/ときだけ/);
        assert.equal(await page.evaluate(()=>calls),old);
        await page.click('#confirm');
        await page.waitForFunction(()=>!document.querySelector('#find').disabled);
        assert.match(await page.locator('#results').innerText(),re);
      }
      await page.evaluate(()=>window.sim='wait');await page.click('#find');await page.click('#confirm');await page.click('#stop');
      await page.evaluate(()=>done());
      assert.equal(await page.locator('#results').textContent(),'');
      assert.equal(await page.evaluate(()=>calls),4);
      assert(!requests.some(x=>/35\.123456|139\.123456/.test(x)));
      assert.equal(await page.evaluate(()=>localStorage.length+sessionStorage.length),0);
    }
  }
  assert(await hidden());assert.deepEqual(errors,[]);console.log(mode,'OK');await page.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
