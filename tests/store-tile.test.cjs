// node --test tests/store-tile.test.cjs. No store or analytics requests.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const read = path => fs.readFileSync(require("node:path").join(__dirname,"..",path),"utf8");
for (const lang of ["ja","en"]) {
  test(lang+" includes exactly one integration",()=>{
    const html = read(lang==="ja"?"index.html":"en/index.html");
    for(const name of ["store-tile.js","store-tile.css"]) assert.equal(html.split(name).length,2);
    assert.match(html,/G-CX2WH9VGQ5/);
  });
  for (const [ua,store] of [
    ["Android 15","play.google.com"],["iPhone OS 16_3",null],
    ["iPhone OS 16_4","apps.apple.com"],["iPhone OS 18_0","apps.apple.com"],
    ["iPad CPU OS 17_3","apps.apple.com"],["MacIntel touch","apps.apple.com"],["Desktop",null]
  ]) test(lang+" "+ua,()=>{
    const tiles=[],events=[],link={};
    const document={
      documentElement:{lang},createElement:()=>({querySelector:()=>link}),
      currentScript:{src:"https://local.invalid/assets/js/store-tile.js",before:t=>tiles.push(t)}
    };
    vm.runInNewContext(read("assets/js/store-tile.js"),{
      document,URL,navigator:{userAgent:ua,platform:"MacIntel",maxTouchPoints:ua.endsWith("touch")?5:0},
      gtag:(...args)=>events.push(args),performance:{now:()=>100}
    });
    const expected=lang==="ja"&&store==="apps.apple.com"?null:store;
    assert.equal(tiles.length,expected?1:0);
    if(!expected)return;
    const href=new URL(tiles[0].innerHTML.match(/href="([^"]+)"/)[1]);
    assert.equal(href.hostname,expected);
    assert.equal(expected==="play.google.com"?href.searchParams.get("id"):href.pathname,
      expected==="play.google.com"?"jp.co.ryuride.powerspots":"/us/app/id6848507736");
    let blocked=0;
    for(let i=0;i<2;i++)link.onclick({preventDefault:()=>blocked++});
    assert.equal(blocked,1);
    assert.equal(events.length,1);
    assert.equal(events[0][1],"app_card_click");
    assert.equal(events[0][2].language,lang);
  });
}
