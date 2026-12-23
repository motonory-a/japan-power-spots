const path=require('node:path')
module.exports=async(page,root)=>{
 await page.route('**/*',r=>{
  const url=new URL(r.request().url())
  if(url.origin!=='https://local.invalid')return r.abort()
  let name=url.pathname
  if(name.endsWith('/'))name+='index.html'
  if(!/^\/(en|assets|data)\/[a-zA-Z0-9_./-]+\.(js|css|html)$/.test(name))return r.abort()
  return r.fulfill({path:path.join(root,name)}).catch(()=>r.abort())
 })
}
