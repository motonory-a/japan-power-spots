// 巡る順番づくり(Trip Planner, 2026-12-20)
// 日数・都市・願い事から、アプリ内のスポットを回る順番を作る。AI・通信は使わない(費用0円・オフライン)。
// 移動は直線距離から出す「おおよその目安」。受付時間・休みは扱わない(画面で公式サイトの確認を案内する)。
// 同じ入力なら必ず同じ結果になるよう、乱数・現在時刻は使わない。

// 旅の長さ:1日に使える分(移動+見学)、1日に回る数の上限、日数
const LENGTHS = {
  half: { budget: 240, cap: 3, days: 1 },
  d1: { budget: 480, cap: 5, days: 1 },
  d2: { budget: 480, cap: 5, days: 2 },
  d3: { budget: 480, cap: 5, days: 3 },
};
const VISIT = 60; // 1か所の見学の目安(分)
const DETOUR = 1.3; // 直線距離 → 道のりの目安(サイトの config.js と同じ)
const WALK_KM = 1.5; // これより近ければ徒歩
const WALK_KMH = 4;
const LOCAL_KMH = 30; // 電車・バス(近距離)
const LONG_KMH = 130; // 電車(遠距離、40km より先)
const LOCAL_KM = 40;
const WAIT = 15; // 駅まで・乗り換え・待ち時間の目安(分)

function km([lat1, lon1], [lat2, lon2]) {
  const r = Math.PI / 180;
  const a =
    Math.sin(((lat2 - lat1) * r) / 2) ** 2 +
    Math.cos(lat1 * r) *
      Math.cos(lat2 * r) *
      Math.sin(((lon2 - lon1) * r) / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
const up5 = (m) => Math.max(5, Math.ceil(m / 5) * 5);
function leg(from, to) {
  const straight = km(from, to);
  const road = straight * DETOUR;
  if (road <= WALK_KM)
    return { mode: "walk", minutes: up5((road / WALK_KMH) * 60), km: straight };
  const ride =
    road <= LOCAL_KM
      ? (road / LOCAL_KMH) * 60
      : (LOCAL_KM / LOCAL_KMH) * 60 + ((road - LOCAL_KM) / LONG_KMH) * 60;
  return { mode: "train", minutes: up5(WAIT + ride), km: straight };
}
// 都市の候補:その都市の「市内と周辺」「日帰り」に載っているスポット(載っている順、重なりなし)
function candidates(city) {
  return [...new Set(city.groups.flatMap((g) => g.entries.map((e) => e.id)))];
}
// その都市で選べる願い事(ご利益のデータがあるものだけ。順番は wishKeys のとおり)
function wishesFor(city, spots, wishKeys) {
  const found = new Set(candidates(city).flatMap((q) => spots[q].wishes || []));
  return wishKeys.filter((k) => found.has(k));
}
// plan({ city, base:[lat,lon], spots, length:'half'|'d1'|'d2'|'d3', wishes:[...] })
function plan({ city, base, spots, length, wishes = [] }) {
  const spec = LENGTHS[length];
  if (!spec || !city || !base) throw Error("plan: bad input");
  const all = candidates(city);
  let noData = 0;
  const pool = [];
  for (const id of all) {
    const has = spots[id].wishes || [];
    if (!wishes.length) {
      pool.push({ id, score: 0 });
      continue;
    }
    // ご利益のデータがないスポットは、願い事に無理に当てはめない
    if (!has.length) {
      noData++;
      continue;
    }
    const score = wishes.filter((w) => has.includes(w)).length;
    if (score) pool.push({ id, score });
  }
  const days = [];
  for (let d = 0; d < spec.days && pool.length; d++) {
    let at = base,
      used = 0;
    const stops = [];
    while (stops.length < spec.cap) {
      let best = null;
      for (const c of pool) {
        const go = leg(at, spots[c.id].coords);
        const home = leg(spots[c.id].coords, base);
        if (used + go.minutes + VISIT + home.minutes > spec.budget) continue;
        // 近いところを先に。願い事に多く合うところを少し優先(1つにつき20分ぶん)
        const cost = go.minutes - 20 * c.score;
        if (
          !best ||
          cost < best.cost ||
          (cost === best.cost && c.id < best.c.id)
        )
          best = { c, go, cost };
      }
      if (!best) break;
      pool.splice(pool.indexOf(best.c), 1);
      stops.push({ id: best.c.id, ...best.go });
      used += best.go.minutes + VISIT;
      at = spots[best.c.id].coords;
    }
    if (!stops.length) break;
    const back = leg(at, base);
    days.push({ stops, back, minutes: used + back.minutes });
  }
  return { days, left: pool.length, noData };
}
module.exports = { LENGTHS, VISIT, leg, km, candidates, wishesFor, plan };
