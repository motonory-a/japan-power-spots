// Run from repository root. Chromium, local HTML/CSS/JS only. No live requests.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const {chromium}=require("playwright");
const root=process.cwd(),privacy="omikuji-lens/legal/privacy.html";
const files=["es","es-hero"].flatMap(dir=>fs.readdirSync(dir,{recursive:true}).filter(f=>path.basename(f)==="index.html").sort().map(f=>dir+"/"+f));
assert.equal(files.length,32);
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
  const page=await b.newPage({viewport:{width:360,height:800},serviceWorkers:"block"});
  const css=new Set();
  await page.route("**/*",r=>{
   const u=new URL(r.request().url()),file=path.resolve(root,"."+u.pathname);
   if(u.origin!=="https://example.test"||!file.startsWith(root+path.sep))return r.abort();
   if(r.request().resourceType()==="stylesheet"&&!fs.existsSync(file))css.add(file);
   if(!fs.existsSync(file)||!fs.statSync(file).isFile())return r.abort();
   return r.fulfill({path:file});
  });
  let bad=0,total=0;
  console.log("file\twidth\tscroll\tbrandNavOverlap\toutside");
  for(const file of [...files,privacy]){
   await page.goto("https://example.test/"+file,{waitUntil:"load"});
   if(file===privacy)assert.equal(await page.locator("section[lang]").count(),7);
   else assert.equal(await page.locator(".ed-es .ed-brand b").count(),1);
   for(const width of [360,393,320,521,768,1280]){
    await page.setViewportSize({width,height:800});
    const [scroll,overlap,outside]=await page.evaluate(()=>{
     const brand=document.querySelector(".ed-brand span")?.getBoundingClientRect();
     const nav=document.querySelector(".ed-nav")?.getBoundingClientRect();
     const over=brand&&nav?.width&&brand.right>nav.left+0.5;
     const outside=[...document.querySelectorAll(brand?".ed-brand b,.ed-brand small":"section a")].some(a=>{
       const range=document.createRange();range.selectNodeContents(a);
       return [...range.getClientRects()].some(r=>r.right>innerWidth+.5||r.left<-.5);
     });
     return [document.documentElement.scrollWidth,Number(!!over),Number(outside)];
    });
    total++;if(scroll>width||overlap||outside)bad++;
    console.log([file,width,scroll,overlap,outside].join("\t"));
   }
  }
  assert.deepEqual([...css],[]);
  console.error({total,bad});
  if(!process.env.BASELINE)assert.equal(bad,0);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
