// 地図に出す印を決める(件数が多くても重くならないように)。
//  - 見えている範囲の施設だけを使う。
//  - 公式で確かめた施設は1件ずつ大きく(色つき)。それ以外は、近いものをまとめて「数」の印にする(画面をます目に分けて数える)。
//  - 1回に出す印は MAX_MARKERS まで。超えるときは、ます目を粗くしてまとめ直す。
export const MAX_MARKERS = 150;
export const JAPAN = { latitude: 36.2, longitude: 137.8, latitudeDelta: 16, longitudeDelta: 16 };

export const inRegion = (p, r, pad = 0.1) =>
  Math.abs(p.lat - r.latitude) <= r.latitudeDelta * (0.5 + pad) && Math.abs(p.lon - r.longitude) <= r.longitudeDelta * (0.5 + pad);

// points: { id, lat, lon, verified } の配列。返り値: [{ type: "place", id, lat, lon, verified } | { type: "group", key, lat, lon, count, ids? }]
export function markersFor(points, region, { max = MAX_MARKERS, cells = 7 } = {}) {
  const vis = points.filter((p) => typeof p.lat === "number" && typeof p.lon === "number" && inRegion(p, region));
  const verified = vis.filter((p) => p.verified);
  const rest = vis.filter((p) => !p.verified);
  // 公式確認済みが多すぎるときは、それも数の印にまとめる
  const singlesV = verified.length <= Math.floor(max / 2) ? verified : [];
  const pool = singlesV.length ? rest : vis;
  for (let n = cells; n >= 1; n--) {
    const room = max - singlesV.length;
    const out = group(pool, region, n);
    if (out.length <= room || n === 1) return [...singlesV.map((p) => ({ type: "place", id: p.id, lat: p.lat, lon: p.lon, verified: true })), ...out.slice(0, room)];
  }
  return [];
}
function group(list, region, n) {
  const w = region.longitudeDelta / n, h = region.latitudeDelta / n;
  const cells = new Map();
  for (const p of list) {
    const k = `${Math.floor(p.lat / h)}:${Math.floor(p.lon / w)}`;
    if (!cells.has(k)) cells.set(k, []);
    cells.get(k).push(p);
  }
  const out = [];
  for (const [k, ps] of cells) {
    if (ps.length === 1) { const p = ps[0]; out.push({ type: "place", id: p.id, lat: p.lat, lon: p.lon, verified: !!p.verified }); continue; }
    const lat = ps.reduce((a, p) => a + p.lat, 0) / ps.length, lon = ps.reduce((a, p) => a + p.lon, 0) / ps.length;
    out.push({ type: "group", key: k, lat, lon, count: ps.length });
  }
  return out.sort((a, b) => (b.count || 1) - (a.count || 1));
}
// まとめた印を押したら、その場所へ寄る(範囲を 1/3 にする)
export const zoomInto = (m, region) => ({ latitude: m.lat, longitude: m.lon, latitudeDelta: region.latitudeDelta / 3, longitudeDelta: region.longitudeDelta / 3 });
