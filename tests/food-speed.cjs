const {chromium}=require('playwright'),fs=require('node:fs'),http=require('node:http'),zlib=require('node:zlib');
const root=process.argv[2]||'.';
const srv=http.createServer((r,s)=>{
 if(r.url==='/'){s.setHeader('Content-Type','text/html');return s.end('<meta name="viewport" content="width=device-width"><div id="credit"></div><div id="list"></div>')}
 if(!/^\/(assets\/js\/food-(nearby|matches)\.mjs|data\/food-nearby\/\d\d(\/(osm-[nwr]|wd-Q)\d+)?\.json\.gz)$/.test(r.url)){s.writeHead(404);return s.end()}
 s.setHeader('Content-Type',r.url.endsWith('mjs')?'text/javascript':'application/gzip');
 s.setHeader('Cache-Control','no-store');s.end(fs.readFileSync(root+r.url));
});
srv.listen(0,'127.0.0.1',async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || (fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)});
try{
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 const dev=await p.context().newCDPSession(p);
 await dev.send('Network.enable');await dev.send('Network.setCacheDisabled',{cacheDisabled:true});
 await dev.send('Emulation.setCPUThrottlingRate',{rate:4});
 await dev.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:93750});
 await p.goto('http://127.0.0.1:'+srv.address().port+'/');
 await p.evaluate(async()=>window.f=await import('/assets/js/food-nearby.mjs'));
 const runs=[];
 const codes=process.argv[3]?process.argv.slice(3):Array.from({length:47},(_,i)=>('0'+(i+1)).slice(-2));
 for(const code of codes){
 const a=JSON.parse(zlib.gunzipSync(fs.readFileSync(root+'/data/food-nearby/'+code+'.json.gz')));
 const sid=a.spots.map(([id,_,y,x])=>[id,a.shops.filter(r=>Math.hypot((r[3]/1e6-y)*111,(r[4]/1e6-x)*90)<.9).length]).sort((a,b)=>b[1]-a[1])[0][0];
 const ms=await p.evaluate(async([code,sid])=>{
 const start=performance.now(),v=await window.f.nearbyFood(code,sid);
 window.f.foodAttribution(document.querySelector('#credit'),v);
 if(document.querySelectorAll('#credit a').length!==2) throw Error('missing credit');
 document.querySelector('#list').replaceChildren(...v.shops.slice(0,20).map(x=>{const d=document.createElement('div');d.textContent=x.name+' '+x.straight_m+'m';return d}));
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));return Math.round(performance.now()-start)
 },[code,sid]);runs.push(ms);console.log(code,sid,ms)
 }
 console.log('max',Math.max(...runs),'p50',runs.sort((a,b)=>a-b)[Math.floor(runs.length/2)])
 if(Math.max(...runs)>2000) process.exitCode=1;
}finally{await browser.close();srv.close()}
})
