import {matches} from './food-matches.mjs';
// Importing this module performs no network or storage access.
// Cache only the current prefecture. Tokyo is fetched by spot.
let cached;
const radius = 900;
function metres(lat, lon, y, x) {
  const rad = Math.PI / 180;
  const h = Math.sin((lat-y)*rad/2)**2 +
    Math.cos(lat*rad)*Math.cos(y*rad)*Math.sin((lon-x)*rad/2)**2;
  return 12742000*Math.asin(Math.sqrt(h));
}

async function read(pref,key) {
  const url = new URL('../../data/food-nearby/'+key+'.json.gz',import.meta.url);
  const response = await fetch(url);
  if (response.status===404 && key!==pref) return read(pref,pref);
  if (!response.ok) throw new Error('food data: '+response.status);
  const bytes = new Uint8Array(await response.arrayBuffer());
  // A host may already have decoded Content-Encoding:gzip.
  const body = bytes[0] === 31 && bytes[1] === 139
    ? await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json()
    : JSON.parse(new TextDecoder().decode(bytes));
  if (body.version !== 1 || body.screened !== 2 || body.pref !== pref || body.status !== 'check' ||
      !Array.isArray(body.spots) || !Array.isArray(body.shops)) throw new Error('invalid food shard');
  if (key!==pref && (body.spots.length!==1 || '13/'+body.spots[0][0]!==key))
    throw Error('wrong Tokyo shard');
  return body;
}

export async function nearbyFood(code, spotId, {all=false, editorial=[], locale="ja"}={}) {
  const pref = String(code).padStart(2,'0');
  if (!/^(0[1-9]|[1-3][0-9]|4[0-7])$/.test(pref)) throw new RangeError('prefecture');
  const key=pref==='13' && /^(osm-[nwr]\d+|wd-Q\d+)$/.test(spotId) ? '13/'+spotId : pref;
  if(cached?.pref!==pref)cached={pref,requests:new Map()};
  const requests=cached.requests;
  if(!requests.has(key)){
    const promise=read(pref,key);
    requests.set(key,promise);
    promise.catch(()=>requests.delete(key));
  }
  const data=await requests.get(key);
  const spot = data.spots.find(s=>s[0] === spotId);
  const result = {pref, spot_id:spotId, covered:!!spot, shops:[], credit:data.credit,
    source:data.source, license:data.license, checked:data.checked, osm_date:data.osm_date};
  if (!spot) return {...result,total:0,available:0};
  result.total=0;
  for (const [osm,name,k,y,x,cuisine,hours,url,wc,chain,since] of data.shops) {
    const lat = y/1e6, lon = x/1e6;
    if (Math.abs(lat-spot[2])>.009 || Math.abs(lon-spot[3])>.013) continue;
    const distance = metres(spot[2],spot[3],lat,lon);
    if (distance > radius) continue;
    result.total++;
    if(held.has(osm))continue;
    const type = {n:'node',w:'way',r:'relation'}[osm[0]];
    result.shops.push({spot_id:spotId,spot:spot[1],pref,osm,name,kind:data.kinds[k],lat,lon,since:since??null,
      straight_m:Math.round(distance),walk_min:null,cuisine:cuisine??null,hours:hours??null,
      website_candidate:null,wheelchair:['no','yes','limited'][wc]??null,
      chain:chain === 1 ? true : null,status:'check',checked:data.checked,
      source:'https://www.openstreetmap.org/'+type+'/'+osm.slice(1)});
  }
  result.shops = preferEditorial(result.shops,editorial);

  result.available=result.shops.length;
  if (!all) result.shops=shortlist(result.shops,data.terms,Number(data.checked.slice(0,4)));
  else result.shops.sort((a,b)=>Number(a.chain)-Number(b.chain)||a.straight_m-b.straight_m||a.osm.localeCompare(b.osm));
  for (const s of result.shops) s.kind_label=foodKind(s.kind,locale);
  return result;
}

// Call once per result view. Use textContent for all untrusted OSM values.
export function foodAttribution(container, result) {
  const link = document.createElement('a');
  link.href = 'https://www.openstreetmap.org/copyright';
  link.textContent = '© OpenStreetMap contributors';
  const terms = document.createElement('a');
  terms.href = 'https://opendatacommons.org/licenses/odbl/1-0/';
  terms.textContent = 'ODbL 1.0';
  container.replaceChildren(link,' · ',terms,
    ' ／ 地図照合 '+result.checked+'。直線距離です。営業状況・移転・時間は要確認。');
}
// Locale follows the existing site codes. Use the same six stable kind IDs.
const kinds=['meal','cafe','sweets','bakery','sake','market'];
const labels={
  ja:['食事','喫茶・お茶','菓子','パン','酒蔵・酒販','道の駅'],
  en:['Meals','Cafés & tea','Sweets','Bakeries','Breweries & sake shops','Roadside stations'],
  'zh-cn':['餐饮','咖啡与茶','甜点','面包店','酒藏与酒铺','公路休息站'],
  zh:['餐飲','咖啡與茶','甜點','麵包店','酒藏與酒舖','道路休息站'],
  es:['Comidas','Cafés y té','Dulces','Panaderías','Bodegas y tiendas de sake','Áreas de descanso'],
  ko:['식사','카페·차','과자','빵집','양조장·주류점','도로 휴게소'],
  fr:['Repas','Cafés et thé','Confiseries','Boulangeries','Brasseries et boutiques de saké','Aires routières']
};
export function foodKind(kind, locale='ja'){
  const code=locale.toLowerCase().replace('_','-');
  const lang=/^zh-(cn|hans)/.test(code)?'zh-cn':code.split('-')[0];
  return (labels[lang]||labels.en)[kinds.indexOf(kind)]??null;
}
const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[\s・、ー]/g,'');
export function localSignals(shop, terms, year) {
  const name=normalize(shop.name);
  const area=terms[0].replace(/[都府県]$/,'');
  const match=terms.slice(1).find(t=>normalize(t).length>=2 && name.includes(normalize(t)));
  const points={
    dish:match?50:0,
    area:name.includes(normalize(area))?12:0,
    tradition:/郷土|名物|門前|本舗|老舗|元祖|銘菓|地酒|手打|参道|地産/.test(name)?18:0,
    kind:({sake:8,sweets:6,market:5,meal:4,bakery:3,cafe:2})[shop.kind]??0,
    age:shop.since>0 && shop.since<=year ? Math.min(12,Math.floor((year-shop.since)/10)*2):0
  };
  return {score:Object.values(points).reduce((a,b)=>a+b,0),match:match??null,points};
}
export const held=new Set(['n7278459965','w103997786','n5509694424']); // Unclear spelling and parking feature, pending review.
export function shortlist(shops,terms,year){
  // Keep chains separate; take at most 20 nearby candidates, then order by distance band.
  const close=shops.filter(s=>!held.has(s.osm)).sort((a,b)=>Number(a.chain)-Number(b.chain)||a.straight_m-b.straight_m||a.osm.localeCompare(b.osm)).slice(0,20);
  return close.map(s=>({...s,local:localSignals(s,terms,year)})).sort((a,b)=>
    Number(a.chain)-Number(b.chain)||Math.floor(a.straight_m/150)-Math.floor(b.straight_m/150)||
    b.local.score-a.local.score||a.straight_m-b.straight_m||a.osm.localeCompare(b.osm));
}

// One result per map feature. The editorial source never replaces map provenance.
export function preferEditorial(shops, editorial=[]){
  return shops.map(shop=>{
    const link=matches.get(shop.osm);
    if(!link || link[1]!==shop.spot_id || link[2]!==shop.name) return shop;
    const [row,,map_name,name,eligible,dish,year]=link;
    const linked={...shop,editorial_row:row};
    if(!eligible) return linked;
    const current=editorial.find(x=>x.spot_id===shop.spot_id && x.name===name);
    if(current && current.status!=='ok') return linked;
    return {...linked,map_name,name,editorial_checked:'2026-12-26',
      dish:current ? current.dish : dish, since:(current ? current.since : year)??shop.since};
  });
}
