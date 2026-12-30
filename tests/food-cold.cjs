// Cold, no page navigation in the timer. node tests/food-cold.cjs [worktree]
const {chromium}=require('playwright'),fs=require('node:fs'),http=require('node:http');
const root=process.argv[2]||'.';
const srv=http.createServer((r,s)=>{
 if(r.url==='/'){s.setHeader('Content-Type','text/html;charset=utf-8');return s.end('<meta name="viewport" content="width=device-width"><div id="credit"></div><div id="list"></div>')}
 if(!/^\/(assets\/js\/food-[a-z-]+\.mjs|data\/food-nearby\/(13\/)?[a-zA-Z0-9-]+\.json\.gz)$/.test(r.url)){s.writeHead(404);return s.end()}
 s.setHeader('Content-Type',r.url.endsWith('mjs')?'text/javascript':'application/gzip');
 s.setHeader('Cache-Control','no-store');s.end(fs.readFileSync(root+r.url));
});
srv.listen(0,'127.0.0.1',async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium'});
 try{
  for(const width of [360,393])for(let round=1;round<=10;round++){
   const p=await browser.newPage({viewport:{width,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});
   const dev=await p.context().newCDPSession(p);
   await dev.send('Network.enable');
   await dev.send('Network.setCacheDisabled',{cacheDisabled:true});
   await dev.send('Emulation.setCPUThrottlingRate',{rate:4});
   await dev.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:93750});
   await p.goto('http://127.0.0.1:'+srv.address().port+'/');
   const row=await p.evaluate(async()=>{
    const t0=performance.now(),f=await import('/assets/js/food-nearby.mjs');
    const start=performance.now(),load=()=>f.nearbyFood('13','osm-w516751953'),v=await load();
    f.foodAttribution(document.querySelector('#credit'),v);
    document.querySelector('#list').replaceChildren(...v.shops.map(x=>{const d=document.createElement('div');d.textContent=x.name+' '+x.straight_m+'m';return d}));
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    const end=performance.now();
    await load();
    const req=performance.getEntriesByType('resource').filter(e=>e.name.endsWith('.gz'));
    if(req.length!==1||v.shops.length!==20||document.querySelectorAll('#credit a').length!==2||
       document.documentElement.scrollWidth>innerWidth)throw Error('invalid render');
    return [Math.round(end-start),Math.round(end-t0),req[0].encodedBodySize,v.total];
   });
   console.log(width,round,...row);
   if(row[1]>2000)process.exitCode=1;
   await p.close();
  }
 }finally{await browser.close();srv.close()}
});
