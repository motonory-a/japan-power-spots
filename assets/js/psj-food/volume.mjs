// Reader for the version-1 food-nearby shards. The province is that of the sacred site.
import {prefectureNames} from './catalog.mjs';
import {prefectures} from './storage.mjs';
import settings from './settings.mjs';

const edition = settings.mapEdition;
const cacheName = 'pilgrimage-food-map-v2';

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
  // 選別の版と配布の世代が、この画面の受け入れる物と同じ時だけ読む。
  if (['screened','osm_date','checked'].some(k => data[k] !== edition[k])) throw new Error('Unsupported food edition');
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

// ほかの版の地図の候補だけを消す。お気に入り(localStorage)と紹介した店の控えには触れない。
let swept;
async function getCache() {
  swept ||= (async () => {
    for (const name of await caches.keys()) {
      const cache = await caches.open(name);
      for (const request of await cache.keys()) {
        const url = new URL(request.url);
        if (url.pathname.includes('/data/food-nearby/') && url.search !== '?r=' + edition.release) await cache.delete(request);
      }
    }
  })().catch(() => {});
  await swept;
  return caches.open(cacheName);
}
function shards(files, options, decode = decodeVolume) {
  return prefectures(files,{
    base:new URL('../../../data/food-nearby/',import.meta.url), getCache, ...options,
    version:edition.release, readResponse:readShard, decode
  });
}
export function volumeRegions(options = {}) {
  return shards(Object.fromEntries([...codes].map(([p,code])=>[p,code+'.json.gz'])),options);
}
// 1つの聖地の分。東京だけは聖地ごとの小さいファイルを使い、無い・読めない時は県のファイルへ。
export async function loadSpot(pref, spot_id, options = {}) {
  if (pref === '東京都' && /^(osm-[nwr]\d+|wd-Q\d+)$/.test(spot_id)) {
    const single = (data,p) => {
      if (data.spots?.length !== 1 || data.spots[0][0] !== spot_id) throw new Error('Wrong site shard');
      return decodeVolume(data,p);
    };
    try { return await shards({[pref]:'13/' + spot_id + '.json.gz'},options,single).load(pref); }
    catch { /* 県のファイルで見る。 */ }
  }
  return volumeRegions(options).load(pref);
}
