// Only the two language home pages include this script.
(() => {
  const script=document.currentScript;
  const en=document.documentElement.lang.startsWith("en");
  const ua=navigator.userAgent;
  const ios=/iPhone|iPad/.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
  const os=ua.match(/OS (\d+)[_.](\d+)/);
  if(ios && os && (+os[1]<16 || (+os[1]===16 && +os[2]<4))) return;
  if(!ios && !/Android/i.test(ua))return;
  // iPhone版は英・韓・中・仏・西の5言語だけで日本語がない。日本語トップの iPhone には出さない。
  if(ios && !en)return;
  const lang=en?"en":"ja";
  const icon=new URL("../img/icon/",script.src).href;
  const link=ios?"https://apps.apple.com/us/app/id6848507736":
    "https://play.google.com/store/apps/details?id=jp.co.ryuride.powerspots";
  const tile=document.createElement("aside");
  tile.className="store-tile";
  tile.innerHTML=`<img class="store-icon" alt="" width="64" height="64" src="${icon}psj.jpg">
    <div><strong>${en?"Japan Power Spot Journey":"開運パワースポット巡り"}</strong>${en?"Explore shrines and temples":"神社・お寺を探す"}</div>
    <a class="store-link" href="${link}" target="_blank" rel="noopener noreferrer">
      <span>${en?"Explore app":"アプリを見る"}</span>
      <img alt="${ios?"App Store":"Google Play"}" src="${icon}${ios?"apple-"+lang+".svg":"play-"+lang+".png"}">
    </a>`;
  let last=-Infinity;
  tile.querySelector("a").onclick=e=>{
    if(performance.now()-last<800){e.preventDefault();return}
    last=performance.now();
    if(typeof gtag==="function")gtag("event","app_card_click",{app:"psj",language:lang,store:ios?"apple":"google"});
  };
  script.before(tile);
})();
