// Reader for the version-1 food-nearby shards. The province is that of the sacred site.
import {prefectureNames} from './catalog.mjs';
import {prefectures} from './storage.mjs';

const codes = new Map(Object.keys(prefectureNames).map((p,i)=>[p,String(i+1).padStart(2,'0')]));
const types = {n:'node',w:'way',r:'relation'};

async function readShard(response) {
  const bytes = new Uint8Array(await response.arrayBuffer());
  // Some hosts have already decoded the gzip content encoding.
  if (bytes[0] !== 31 || bytes[1] !== 139) return JSON.parse(new TextDecoder().decode(bytes));
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).json();
}

function distance(a,b,y,x) {
  const rad = Math.PI/180;
  const h = Math.sin((a-y)*rad/2)**2 + Math.cos(a*rad)*Math.cos(y*rad)*Math.sin((b-x)*rad/2)**2;
  return 12742000*Math.asin(Math.sqrt(h));
}

export function decodeVolume(data,pref) {
  if (data.version !== 1 || data.pref !== codes.get(pref) || data.status !== 'check' ||
      !Array.isArray(data.kinds) || !Array.isArray(data.shops) || !Array.isArray(data.spots)) {
    throw new Error('Unsupported food shard');
  }
  const rows = [];
  const coverage = new Map();
  for (const [spot_id,spot,y,x] of data.spots) {
    if (!spot_id || !spot || !Number.isFinite(y) || !Number.isFinite(x)) throw new Error('Invalid site');
    coverage.set(spot_id,spot);
    // Reject obviously distant pairs before calculating the great-circle distance.
    for (const [id,name,k,latE6,lonE6,cuisine,hours,,wc,chain] of data.shops) {
      const lat = latE6/1e6, lon = lonE6/1e6;
      if (Math.abs(lat-y) > 0.009 || Math.abs(lon-x) > 0.013) continue;
      const m = distance(y,x,lat,lon);
      if (!Number.isFinite(m) || !/^[nwr]\d+$/.test(id)) throw new Error('Invalid map point');
      if (m > 900) continue;
      rows.push({
        pref,spot_id,spot,id,name,kind:data.kinds[k],lat,lon,straight_m:Math.round(m),
        osm:true, checked:data.checked, status:'check', hours, cuisine,
        chain:chain === 1 ? true : null, wheelchair:wc === 1 ? true : wc === 0 ? false : null,
        source:['https://www.openstreetmap.org/'+types[id[0]]+'/'+id.slice(1)]
      });
    }
  }
  return {rows,coverage};
}

// No imports from an unmerged branch. Activate only once its data directory is installed.
export function volumeRegions(options = {}) {
  const files = Object.fromEntries([...codes].map(([p,code])=>[p,code+'.json.gz']));
  return prefectures(files,{
    base:new URL('../../../data/food-nearby/',import.meta.url), ...options,
    readResponse:readShard, decode:decodeVolume
  });
}
