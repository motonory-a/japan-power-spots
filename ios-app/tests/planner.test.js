// 巡る順番づくり(Trip Planner)のテスト(2026-12-20)
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { spots, editions, planner } = require("../content.json");
const P = require("../planner");
const labels = require("../labels");

const en = editions.en;
// 5言語の都市(言語版ごとに都市が違うので、slug で重なりを除く)
const allCities = [
  ...new Map(
    Object.values(editions).flatMap((d) => d.cities.map((c) => [c.slug, c])),
  ).values(),
];
const base = (city) => planner.bases[city.slug];
// 1日ぶんの分数を、移動+見学+戻りから計算し直す
const recount = (day) =>
  day.stops.reduce((m, s) => m + s.minutes + P.VISIT, 0) + day.back.minutes;

function check(city, length, wishes) {
  const r = P.plan({ city, base: base(city), spots, length, wishes });
  const spec = P.LENGTHS[length];
  const inCity = new Set(P.candidates(city));
  const seen = new Set();
  assert.ok(r.days.length <= spec.days, city.slug + length);
  for (const day of r.days) {
    assert.ok(day.stops.length >= 1 && day.stops.length <= spec.cap);
    assert.ok(day.minutes <= spec.budget, city.slug + length + day.minutes);
    assert.equal(day.minutes, recount(day));
    for (const s of day.stops) {
      assert.ok(inCity.has(s.id), "エリア外 " + s.id);
      assert.ok(!seen.has(s.id), "重複 " + s.id);
      seen.add(s.id);
      assert.equal(s.minutes % 5, 0);
      if (wishes.length) {
        const has = spots[s.id].wishes;
        assert.ok(has.length, "データなしを当てはめた " + s.id);
        assert.ok(
          wishes.some((w) => has.includes(w)),
          s.id,
        );
      }
    }
  }
  if (wishes.length)
    assert.equal(
      r.noData,
      P.candidates(city).filter((q) => !spots[q].wishes.length).length,
    );
  else assert.equal(r.noData, 0);
  return r;
}

test("every city, length and wish keeps days, the daily limit and the area", () => {
  assert.ok(allCities.length >= 16);
  for (const city of allCities) {
    const choices = P.wishesFor(city, spots, planner.wishKeys);
    for (const length of Object.keys(P.LENGTHS)) {
      const r = check(city, length, []);
      assert.ok(r.days.length >= 1, city.slug + length);
      for (const w of choices) check(city, length, [w]);
      check(city, length, choices.slice(0, 2));
    }
  }
});

test("half day and day limits", () => {
  assert.deepEqual(P.LENGTHS.half, { budget: 240, cap: 3, days: 1 });
  for (const k of ["d1", "d2", "d3"]) {
    assert.equal(P.LENGTHS[k].budget, 480);
    assert.equal(P.LENGTHS[k].cap, 5);
  }
  assert.deepEqual(
    Object.values(P.LENGTHS).map((l) => l.days),
    [1, 1, 2, 3],
  );
});

test("same input gives the same result", () => {
  for (const city of allCities)
    for (const length of Object.keys(P.LENGTHS)) {
      const input = () => ({
        city,
        base: base(city),
        spots,
        length,
        wishes: P.wishesFor(city, spots, planner.wishKeys).slice(0, 1),
      });
      assert.deepEqual(P.plan(input()), P.plan(input()));
    }
  // 言語が違っても都市が同じなら同じ順番
  const a = P.plan({
    city: en.cities[1],
    base: base(en.cities[1]),
    spots,
    length: "d2",
  });
  const b = P.plan({
    city: editions.fr.cities[1],
    base: base(en.cities[1]),
    spots,
    length: "d2",
  });
  assert.deepEqual(a, b);
});

test("places without wish data are left out, not forced", () => {
  const ids = P.candidates(en.cities[0]).slice(0, 4);
  const bare = Object.fromEntries(
    ids.map((q) => [q, { ...spots[q], wishes: [] }]),
  );
  const city = {
    slug: "test/",
    groups: [{ entries: ids.map((id) => ({ id })) }],
  };
  const r = P.plan({
    city,
    base: base(en.cities[0]),
    spots: bare,
    length: "d1",
    wishes: ["金運"],
  });
  assert.deepEqual(r.days, []);
  assert.equal(r.noData, 4);
  assert.deepEqual(P.wishesFor(city, bare, planner.wishKeys), []);
  // 願い事を選ばなければ、データがなくても回れる
  const any = P.plan({
    city,
    base: base(en.cities[0]),
    spots: bare,
    length: "d1",
  });
  assert.equal(any.days[0].stops.length, 4);
  // 合うスポットがない願い事:空の結果(画面は「合う場所がない」を出す)
  const none = P.plan({
    city: en.cities[0],
    base: base(en.cities[0]),
    spots,
    length: "half",
    wishes: ["存在しない願い"],
  });
  assert.deepEqual(none.days, []);
  assert.throws(() =>
    P.plan({
      city: en.cities[0],
      base: base(en.cities[0]),
      spots,
      length: "d9",
    }),
  );
  assert.throws(() => P.plan({ city: en.cities[0], spots, length: "d1" }));
});

test("travel time estimates", () => {
  const kyoto = planner.bases["kyoto/"];
  const near = P.leg(kyoto, [kyoto[0] + 0.005, kyoto[1]]);
  assert.equal(near.mode, "walk");
  const far = P.leg(kyoto, planner.bases["osaka/"]);
  assert.equal(far.mode, "train");
  assert.ok(far.minutes > near.minutes && far.minutes < 120);
  assert.ok(P.leg(kyoto, planner.bases["tokyo/"]).minutes > far.minutes);
});

test("wish data and city starting points", () => {
  assert.equal(planner.wishKeys.length, 14);
  for (const s of Object.values(spots))
    for (const w of s.wishes) assert.ok(planner.wishKeys.includes(w), w);
  for (const [lang, d] of Object.entries(editions)) {
    for (const k of planner.wishKeys) assert.ok(d.wishes[k]?.trim(), lang + k);
    for (const c of d.cities) {
      const [lat, lon] = planner.bases[c.slug];
      assert.ok(lat > 20 && lat < 46 && lon > 122 && lon < 155, c.slug);
      // 起点は「市内と周辺」のいちばん近いスポットから 10km 以内
      const near = Math.min(
        ...c.groups[0].entries.map((e) => P.km([lat, lon], spots[e.id].coords)),
      );
      assert.ok(near < 10, c.slug);
    }
  }
});

test("planner labels in every language", () => {
  for (const [lang, t] of Object.entries(labels)) {
    for (const k of ["nDays", "day"]) assert.match(t[k], /\{n\}/, lang + k);
    for (const k of ["walk", "train"]) assert.match(t[k], /\{m\}/, lang + k);
    assert.match(t.planReturn, /\{city\}/);
    assert.match(t.noData, /\{n\}/);
    assert.match(t.left, /\{n\}/);
  }
});
