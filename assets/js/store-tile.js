// Only the English home page includes this script.
(() => {
  const script=document.currentScript;
  if(!/^en(-|$)/i.test(document.documentElement.lang))return;
  const ua=navigator.userAgent;
  const ios=/iPhone|iPad/.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
  const os=ua.match(/OS (\d+)[_.](\d+)/);
  if(ios && os && (+os[1]<16 || (+os[1]===16 && +os[2]<4))) return;
  if(!ios && !/Android/i.test(ua))return;
  const lang="en";
  const icon=new URL("../img/icon/",script.src).href;
  const link=ios?"https://apps.apple.com/us/app/id6848507736":
    "https://play.google.com/store/apps/details?id=jp.co.ryuride.powerspots";
  const tile=document.createElement("aside");
  tile.className="store-tile";
  tile.innerHTML=`<img class="store-icon" alt="" width="64" height="64" src="${icon}psj.jpg">
    <div><strong>Japan Power Spot Journey</strong>Explore shrines and temples</div>
    <a class="store-link" href="${link}" target="_blank" rel="noopener noreferrer">
      <span>Explore app</span>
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
