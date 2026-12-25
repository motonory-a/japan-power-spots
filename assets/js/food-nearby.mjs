// Importing this module performs no network or storage access.
// One compressed prefecture per explicit open. Only the last request is retained.
let cached;
const radius = 900;
function metres(lat, lon, y, x) {
  const rad = Math.PI / 180;
  const h = Math.sin((lat-y)*rad/2)**2 +
    Math.cos(lat*rad)*Math.cos(y*rad)*Math.sin((lon-x)*rad/2)**2;
  return 12742000*Math.asin(Math.sqrt(h));
}

async function read(pref) {
  const url = new URL('../../data/food-nearby/'+pref+'.json.gz',import.meta.url);
  const response = await fetch(url);
  if (!response.ok) throw new Error('food data: '+response.status);
  const bytes = new Uint8Array(await response.arrayBuffer());
  // A host may already have decoded Content-Encoding:gzip.
  const body = bytes[0] === 31 && bytes[1] === 139
    ? await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json()
    : JSON.parse(new TextDecoder().decode(bytes));
  if (body.version !== 1 || body.pref !== pref || body.status !== 'check' ||
      !Array.isArray(body.spots) || !Array.isArray(body.shops)) throw new Error('invalid food shard');
  return body;
}

export async function nearbyFood(code, spotId) {
  const pref = String(code).padStart(2,'0');
  if (!/^(0[1-9]|[1-3][0-9]|4[0-7])$/.test(pref)) throw new RangeError('prefecture');
  if (cached?.pref !== pref) {
    const promise = read(pref);
    cached = {pref,promise};
    promise.catch(()=>{ if (cached?.promise === promise) cached = undefined; });
  }
  const data = await cached.promise;
  const spot = data.spots.find(s=>s[0] === spotId);
  const result = {pref, spot_id:spotId, covered:!!spot, shops:[], credit:data.credit,
    source:data.source, license:data.license, checked:data.checked, osm_date:data.osm_date};
  if (!spot) return result;
  for (const [osm,name,k,y,x,cuisine,hours,url,wc,chain] of data.shops) {
    const lat = y/1e6, lon = x/1e6;
    const distance = metres(spot[2],spot[3],lat,lon);
    if (distance > radius) continue;
    const type = {n:'node',w:'way',r:'relation'}[osm[0]];
    result.shops.push({spot_id:spotId,spot:spot[1],pref,osm,name,kind:data.kinds[k],lat,lon,
      straight_m:Math.round(distance),walk_min:null,cuisine:cuisine??null,hours:hours??null,
      website_candidate:url??null,wheelchair:['no','yes','limited'][wc]??null,
      chain:chain === 1 ? true : null,status:'check',checked:data.checked,
      source:'https://www.openstreetmap.org/'+type+'/'+osm.slice(1)});
  }
  result.shops.sort((a,b)=>Number(a.chain)-Number(b.chain)||a.straight_m-b.straight_m||a.osm.localeCompare(b.osm));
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
