// 2027 丁未 → 壬, one of the 24 compass sectors west of north.
export const sector=360/24;
export const target=360-sector;
export const wrap=a=>(a%360+360)%360;
export const turn=(to,from)=>wrap(to-from+180)-180;
export const yearJST=ms=>new Date(ms+9*3600000).getUTCFullYear();
export function reading(e,rotation){
  const native=Number.isFinite(e.webkitCompassHeading);
  if(!native && (!e.absolute || !Number.isFinite(e.alpha)))return null;
  if(!Number.isFinite(e.beta)||!Number.isFinite(e.gamma)||
     Math.abs(e.beta)>25||Math.abs(e.gamma)>25||
     (native && (e.webkitCompassHeading<0 || e.webkitCompassHeading>360 ||
       (Number.isFinite(e.webkitCompassAccuracy)&&(e.webkitCompassAccuracy<0||e.webkitCompassAccuracy>15)))))return NaN;
  return wrap((native?e.webkitCompassHeading:360-e.alpha)+rotation);
}
const rad=Math.PI/180;
export function shrines(rows,lat,lon,accuracy){
  const phi=lat*rad;
  return rows.flatMap(([,name,kind,,,a,b])=>{
    if(kind!=='神社'||!Number.isFinite(a)||!Number.isFinite(b))return [];
    const dl=(b-lon)*rad, p=a*rad;
    const y=Math.sin(dl)*Math.cos(p);
    const x=Math.cos(phi)*Math.sin(p)-Math.sin(phi)*Math.cos(p)*Math.cos(dl);
    const heading=wrap(Math.atan2(y,x)/rad);
    const km=6371*2*Math.asin(Math.sqrt(Math.sin((p-phi)/2)**2+
      Math.cos(phi)*Math.cos(p)*Math.sin(dl/2)**2));
    // Do not pick a near point whose bearing is uncertain given the reported accuracy.
    if(km>50||km*1000<=accuracy||Math.abs(turn(heading,target))+Math.asin(accuracy/(km*1000))/rad>sector/2)return [];
    return [{name,km,heading}];
  }).sort((a,b)=>a.km-b.km).slice(0,5);
}
