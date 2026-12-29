import {reading,yearJST,target,turn,wrap,shrines} from './bearing.mjs';
const $=id=>document.getElementById(id);
const start=$('start'),find=$('find'),stop=$('stop'),out=$('results');
let active=false,ready=false,token=0,timer,prev=null,recent=[],busy=false,absolute=false;
function updateYear(){
  const y=yearJST(Date.now());
  const yearLabel=(y===2026?'来年・':y===2027?'今年・':'')+'2027年の恵方'+(y>2027?'（過去の記録）':'');
  if($('year').textContent!==yearLabel)$('year').textContent=yearLabel;
  if(y>2027){
    if(active)reset('2027年の記録です','現在の年の測定には使えません。');
    start.hidden=true;
  }
}
function draw(degrees){
  $('hand').style.transform='rotate('+turn(target,degrees)+'deg)';
  $('ring').style.transform='rotate('+(-degrees)+'deg)';
  $('ring').style.setProperty('--inverse',degrees+'deg');
}
function live(ok){
  document.querySelector('main').classList.toggle('live',ok);
  const state=ok?'測定中・方角は目安です':'目標方角のみ・未測定';
  if($('state').textContent!==state)$('state').textContent=state;
  find.disabled=!ready||busy;
  $('note').hidden=!ready;
}
function message(label,help){
  if($('turn').textContent!==label)$('turn').textContent=label;
  if($('help').textContent!==help)$('help').textContent=help;
}
function reset(label,help){
  clearTimeout(timer);token++;
  for(const type of ['deviceorientation','deviceorientationabsolute'])removeEventListener(type,sample);
  active=ready=busy=absolute=false;recent=[];prev=null;
  draw(0); message(label,help);
  start.hidden=start.disabled=false;
  stop.hidden=true;live(false);
  out.replaceChildren();
  $('north').textContent='上が真北の見本です。位置情報は神社検索時だけ使います。';
}
function denied(){reset('センサーの許可がありません','許可がないため、方角の目安だけを表示します。')}
function missing(){reset('向きを測れません','この端末では向きを測れません。方角の目安を表示します。')}
function low(){
  ready=false;recent=[];prev=null;live(false);
  message('方角が不安定です','方角が不安定です。磁石や金属から離れてください。');
  $('north').textContent='測定を中断しています。上が真北の見本です。';
  draw(0);
}
function sample(e){
  updateYear();
  if(!active || (absolute && e.type!=='deviceorientationabsolute'))return;
  const v=reading(e,window.screen.orientation?.angle??window.orientation??0);
  if(v===null){if(recent.length && e.absolute)low();return}
  if(e.type==='deviceorientationabsolute')absolute=true;
  clearTimeout(timer);timer=setTimeout(missing,5000);
  const west=$('west');
  if(!Number.isFinite(v)||!west.validity.valid){low();return}
  const heading=wrap(v-(west.valueAsNumber||0));
  if(prev!==null && Math.abs(turn(heading,prev))>25){low();return}
  recent=[...recent.slice(-3),heading];
  prev=heading;
  draw(heading);
  ready=recent.length===4&&recent.every(h=>Math.abs(turn(h,heading))<=4);
  const north=west.value?'西偏を引いた真北の目安です。':'磁北基準の目安です。真北とはずれがあります。';
  if($('north').textContent!==north)$('north').textContent=north;
  const delta=turn(target,heading);
  const steady=ready;ready=steady && Math.abs(delta)<=5;live(true);
  const label=!steady?'ゆっくり回してください':Math.abs(delta)<=5?'恵方の目安です':delta>0?'もう少し右へ':'もう少し左へ';
  message(label,'スマホを水平に持って、ゆっくり回す。歩きながらの操作は危険です。');
}
start.onclick=async()=>{
  updateYear();
  if(active||start.hidden)return;
  const id=++token;
  active=true;start.disabled=true;stop.hidden=false;
  message('方位センサーの確認','向きを調べるため、センサーの使用を許可してください。');
  const Sensor=window.DeviceOrientationEvent;
  if(!window.isSecureContext||!Sensor){missing();return}
  try{
    if(typeof Sensor.requestPermission==='function'){
      const ok=await Sensor.requestPermission(true);
      if(id!==token)return;
      if(ok!=='granted'){denied();return}
    }else if(document.permissionsPolicy?.allowsFeature('magnetometer')===false||
             document.featurePolicy?.allowsFeature('magnetometer')===false){denied();return}
    else if(navigator.permissions?.query){
      // An unavailable permission name is common. It is different from explicit denial.
      const states=await Promise.allSettled(['accelerometer','gyroscope','magnetometer']
        .map(name=>navigator.permissions.query({name})));
      if(token!==id)return;
      if(states.some(s=>s.value?.state==='denied')){denied();return}
    }
  }catch{if(id===token)denied();return}
  start.hidden=true;
  message('測定中です','安全な場所で立ち止まり、スマホを水平に。');
  timer=setTimeout(missing,5000);
  for(const type of ['deviceorientationabsolute','deviceorientation'])addEventListener(type,sample);
};
let loaded;
function loadData(){
  if(!loaded)loaded=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='../data/spots-osm.js';
    script.onload=()=>resolve(window.SPOTS_OSM);
    script.onerror=()=>{loaded=null;reject()};
    document.head.appendChild(script);
  });
  return loaded;
}
find.onclick=async()=>{
  updateYear();
  if(!ready||busy)return;
  const id=token;
  busy=find.disabled=true;
  out.textContent='現在地を確認しています…';
  try{
    const {coords}=await new Promise((resolve,reject)=>navigator.geolocation.getCurrentPosition(resolve,reject,
      {maximumAge:0,timeout:12000,enableHighAccuracy:false}));
    if(id!==token)return;
    const {latitude,longitude,accuracy}=coords;
    if(![latitude,longitude,accuracy].every(Number.isFinite)||accuracy<0||accuracy>500){
      out.textContent='位置の精度が足りません。安全な場所でお試しください。';return;
    }
    const rows=await loadData();
    if(id!==token)return;
    const places=shrines(rows,latitude,longitude,accuracy);
    out.textContent=places.length?'現在地から真北基準で恵方の範囲（左右7.5度・直線50km以内）':'収録範囲の50km以内で、方角を確認できる神社はありません。';
    const list=document.createElement('ol');
    for(const place of places){
      const item=document.createElement('li');
      item.textContent=place.name+'　約'+place.km.toFixed(1)+'km　'+Math.round(place.heading)+'°';
      list.append(item);
    }
    if(places.length)out.append(list);
  }catch(err){
    if(id===token)out.textContent=err?.code===1?'位置情報の許可がないため検索しません。':'検索できませんでした。通信と位置情報の設定を確認してください。';
  }finally{if(id===token){busy=false;find.disabled=!ready}}
};
stop.onclick=()=>reset('測定を止めました','安全な場所で立ち止まり、スマホを水平に。');
$('west').oninput=()=>{if(active)low()};
window.addEventListener('pagehide',()=>stop.onclick());
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)stop.onclick();updateYear()});
$('angle').textContent=target+'°';
draw(0);updateYear();setInterval(updateYear,1000);
if(!window.DeviceOrientationEvent||!window.isSecureContext){missing();updateYear()}
