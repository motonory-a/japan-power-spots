const {chromium}=require('playwright')
const root=require('node:path').resolve(__dirname,'../../..')
const route=require('./route.cjs')
async function run(browser,u,width){
 const page=await browser.newPage({viewport:{width,height:u.height||830},locale:u.lang||'en-GB',
  hasTouch:!!u.touch,deviceScaleFactor:u.dpi||1,colorScheme:u.dark?'dark':'light',
  contrast:u.contrast,reducedMotion:u.calm?'reduce':'no-preference',serviceWorkers:'block'})
 const row={profileId:u.id,seed:width,checks:[],errors:[],success:false}
 page.on('pageerror',e=>row.errors.push(e.message))
 page.setDefaultTimeout(5000)
 await route(page,root)
 async function inspect(stage){
  if(u.zoom)await page.addStyleTag({content:'body{font-size:'+16*u.zoom+'px!important} body *{font-size:inherit!important}'})
  row.checks.push(await page.evaluate(stage=>{
   const jp=document.body.innerText.match(/[ぁ-んァ-ヺ一-龯]+/g)||[]
   return {stage,overflow:document.documentElement.scrollWidth-innerWidth,jp:[...new Set(jp)].slice(0,10)}
  },stage))
 }
 async function press(selector){
  row.step=selector
  await page.waitForTimeout(u.delay||0)
  await page.locator(selector).first()[u.touch?'tap':'click']()
 }
 try{
  await page.goto('https://local.invalid/en/')
  if(u.reload)await page.reload()
  await inspect('home')
  await press('a[href="finder/"]')
  await page.waitForSelector('#city option:nth-child(2)',{state:'attached'})
  await inspect('finder')
  await page.selectOption('#city',{index:1})
  if(u.offline)await page.context().setOffline(true)
  await press('.en-submit')
  await page.waitForSelector('#result-cards article')
  await inspect('results')
  if(u.offline)await page.context().setOffline(false)
  if(u.backs){
   for(let i=0;i<u.backs;i++)await page.goBack()
   if(!await page.locator('a[href="plan/"]').count())await page.goForward()
  }else await press('a[href="../"]')
  await page.waitForURL('**/en/')
  await press('a[href="plan/"]')
  await page.waitForURL('**/en/plan/')
  await inspect('plan')
  await page.locator('.en-leg-from').first().fill(new Date(Date.now()+3*86400000).toISOString().slice(0,10))
  await press('#plan-form .en-submit')
  await page.waitForSelector('#plan-out .en-day-item')
  await inspect('itinerary')
  row.success=true
 }catch(e){row.errors.push(e.message.slice(0,180))}
 finally{await page.context().close()}
 console.log(JSON.stringify(row))
 if(!row.success||row.errors.length||row.checks.some(c=>c.overflow>0))process.exitCode=1
}
;(async()=>{
 const browser=await chromium.launch({args:['--blink-settings=imagesEnabled=false'],executablePath:process.env.CHROME})
 try{
  for(const u of require('./users.json'))for(const width of [320,390,768,1280])await run(browser,u,width)
 }finally{await browser.close()}
})()
