import {reading,yearJST,target,turn,wrap,shrines} from './bearing.mjs';
const $=id=>document.getElementById(id);
const start=$('start'),find=$('find'),stop=$('stop'),out=$('results');
let active=false,ready=false,token=0,timer,prev=null,recent=[],busy=false,absolute=false;
import {labels,languages} from './labels.mjs';
const selected=new URLSearchParams(location.search).get('lang')||navigator.language;
const lang=languages.includes(selected)?selected:languages.find(x=>selected.split('-')[0]===x.split('-')[0])||'ja';
const t=k=>labels[k][languages.indexOf(lang)];
document.documentElement.lang=$('lang').value=lang;
$('lang').onchange=()=>location.replace('?lang='+encodeURIComponent($('lang').value));
for(const [el,k] of Object.entries({find:'find',use:'loc',confirm:'confirm',stop:'stop',westLabel:'west',refLabel:'base'}))$(el).textContent=t(k);
document.querySelectorAll('#base option').forEach((el,i)=>el.textContent=t(['unknown','tn','mn'][i]));
document.querySelectorAll('#ring b').forEach((el,i)=>el.textContent=t('dirs')[i]);
document.title=document.querySelector('h1').textContent=t('title');
document.querySelector('h2').textContent=t('heading');
function updateYear(){
  const y=yearJST(Date.now());
  const yearLabel=(y===2026?t('before'):y===2027?t('current'):y>2027?t('after'):'')+t('year');
  if($('year').textContent!==yearLabel)$('year').textContent=yearLabel;
  if(y>2027){
    if(active)reset('goal','static');
    start.hidden=true; find.disabled=true;
  }
}
function draw(degrees){
  $('hand').style.transform='rotate('+turn(target,degrees)+'deg)';
  $('ring').style.transform='rotate('+(-degrees)+'deg)';
  $('ring').style.setProperty('--inverse',degrees+'deg');
}
function live(ok){
  document.querySelector('main').classList.toggle('live',ok);
  const state=t(ok?'measuring':'idle');
  if($('state').textContent!==state)$('state').textContent=state;
  find.disabled=!ready||busy;
  if(!ready)$('note').hidden=true;
}
function message(label,help){
  if($('turn').textContent!==t(label))$('turn').textContent=t(label);
  if($('help').textContent!==t(help))$('help').textContent=t(help);
  document.querySelector('main').dataset.phase=help;
}
function reset(label,help){
  clearTimeout(timer);token++;
  for(const type of ['deviceorientation','deviceorientationabsolute'])removeEventListener(type,sample);
  active=ready=busy=absolute=false;recent=[];prev=null;
  draw(0);message(label,help);
  start.hidden=help==='static';
  start.disabled=false;
  start.textContent=t(help==='deny'?'retry':'start');
  stop.hidden=true;live(false);
  out.replaceChildren();
  $('north').textContent=t('ref');
}
function denied(){reset('goal','deny')}
function missing(){reset('goal','static')}
function low(help='low'){
  ready=false;recent=[];prev=null;live(false);
  message(help==='low'?'unstable':'goal',help);
  $('north').textContent=help==='mag'?t('west'):t('ref');
  draw(0);
}
function sample(e){
  updateYear();
  if(!active || (absolute && e.type!=='deviceorientationabsolute'))return;
  const v=reading(e,window.screen.orientation?.angle??window.orientation??0);
  if(v===null){if(recent.length&&(e.absolute||e.type==="deviceorientationabsolute"))low();return}
  if(e.type==='deviceorientationabsolute')absolute=true;
  clearTimeout(timer);timer=setTimeout(missing,5000);
  const west=$('west');
  // OrientationEvent.absolute does not guarantee the reference is geographical north.
  const base=$('base').value;
  if(!Number.isFinite(v)){low();return}
  if(!base){low('ref');return}
  if(base==='mag' && (!west.validity.valid || !Number.isFinite(west.valueAsNumber))){low('mag');return}
  const heading=wrap(v-(base==='mag'?west.valueAsNumber:0));
  if(prev!==null && Math.abs(turn(heading,prev))>25){low();return}
  recent=[...recent.slice(-3),heading];
  prev=heading;
  const steady=recent.length===4 && recent.every(h=>Math.abs(turn(h,heading))<=4);
  if(!steady){
    ready=false;live(false);draw(0);message('wait','open');return;
  }
  draw(heading);
  const north=t(base==='mag'?'corrected':'true');
  if($('north').textContent!==north)$('north').textContent=north;
  const delta=turn(target,heading);
  ready=Math.abs(delta)<=5;live(true);
  message(ready?'matched':delta>0?'right':'left',ready?'match':'open');
}
start.onclick=async()=>{
  updateYear();
  if(active||start.hidden)return;
  const id=++token;
  active=true;start.disabled=true;stop.hidden=false;
  start.textContent=t('ask');
  const Sensor=window.DeviceOrientationEvent;
  if(!window.isSecureContext||!Sensor){missing();return}
  try{
    if(typeof Sensor.requestPermission==='function'){
      message('permission','allow');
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
  message('wait','open');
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
find.onclick=()=>{
  updateYear();
  if(!ready||busy)return;
  $('note').hidden=false;
  $('confirm').focus();
};
$('confirm').onclick=async()=>{
  if($('note').hidden)return;
  $('note').hidden=true;
  updateYear();
  if(!ready||busy)return;
  const id=token;
  busy=find.disabled=true;
  out.textContent=t('getting');
  try{
    const {coords}=await new Promise((resolve,reject)=>navigator.geolocation.getCurrentPosition(resolve,reject,
      {maximumAge:0,timeout:12000,enableHighAccuracy:false}));
    if(id!==token)return;
    const {latitude,longitude,accuracy}=coords;
    if(![latitude,longitude,accuracy].every(Number.isFinite)||accuracy<0||accuracy>500){
      out.textContent=t('failed');return;
    }
    const rows=await loadData();
    if(id!==token)return;
    const places=shrines(rows,latitude,longitude,accuracy);
    out.textContent=t(places.length?'near':'empty');
    const list=document.createElement('ol');
    for(const place of places){
      const item=document.createElement('li');
      item.textContent=place.name+'　約'+place.km.toFixed(1)+'km　'+Math.round(place.heading)+'°';
      list.append(item);
    }
    if(places.length)out.append(list);
  }catch(err){
    if(id===token)out.textContent=t('failed');
  }finally{if(id===token){busy=false;find.disabled=!ready}}
};
stop.onclick=()=>reset('ready','open');
$('base').onchange=()=>{
  $('correction').hidden=$('base').value!=='mag';
  $('west').value='';
  if(active)low('ref');
};
$('west').oninput=()=>{if(active)low()};
window.addEventListener('pagehide',()=>stop.onclick());
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)stop.onclick();updateYear()});
$('angle').textContent=target+'°';
reset('ready','open');updateYear();setInterval(updateYear,1000);
if(!window.DeviceOrientationEvent||!window.isSecureContext){missing();updateYear()}
