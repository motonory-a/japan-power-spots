const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { load } = require("cheerio");
const { spots, editions } = require("../content.json");
const labels = require("../labels");
const links = require("../links");
function page(href) {
  const u = new URL(href);
  assert.equal(u.origin, "https://motonory-a.github.io");
  assert.ok(u.pathname.startsWith("/japan-power-spots/"));
  const file =
    "../" +
    u.pathname.slice("/japan-power-spots/".length) +
    (u.pathname.endsWith("/") ? "index.html" : "");
  const html = fs.readFileSync(file, "utf8");
  if (u.hash) assert.ok(html.includes('id="' + u.hash.slice(1) + '"'), href);
  return html;
}
function filled(...items) {
  for (const value of items)
    assert.ok(typeof value === "string" && value.trim(), JSON.stringify(items));
}
test("privacy and supported languages", () => {
  page(links.privacy);
  assert.deepEqual(Object.keys(editions), ["en", "ko", "zh", "fr", "es"]);
});
// Apple審査対応(2026-12-19):ポリシーのページに iPhone版の説明があること(英語+アプリの5言語+日本語)
test("privacy page describes the iPhone app in every language", () => {
  const $ = load(fs.readFileSync("../privacy/index.html", "utf8"));
  assert.match($(".date").text(), /iPhone app/);
  const want = { en: "iPhone app", ko: "iPhone 앱", zh: "iPhone App", fr: "Application iPhone", es: "App para iPhone", ja: "iPhoneアプリ" };
  for (const [id, word] of Object.entries(want)) {
    const text = $("#" + id).text();
    assert.ok(text.includes(word), id);
    assert.ok(/Google Analytics|Google 애널리틱스|Googleアナリティクス/.test(text), id);
  }
});
for (const [lang, d] of Object.entries(editions)) {
  test(lang + " screens", () => {
    for (const k of Object.keys(labels.en)) filled(labels[lang][k]);
    assert.equal(d.manners.length, 3);
    for (const m of d.manners) {
      assert.ok(m.steps.length >= 3);
      filled(m.title, ...m.steps);
    }
    assert.equal(d.cities.length, 10);
    for (const c of d.cities) {
      filled(c.name, c.tag);
      assert.equal(c.groups.length, 2);
      for (const g of c.groups) {
        filled(g.title);
        assert.ok(g.entries.length);
        for (const e of g.entries) {
          filled(e.info);
          assert.ok(d.ids.includes(e.id));
        }
      }
      for (const r of c.routes) {
        filled(r.title, r.note);
        assert.ok(r.ids.length);
        for (const id of r.ids) assert.ok(d.ids.includes(id));
      }
      for (const id of c.localBites) assert.ok(d.bites[id]);
    }
    for (const s of Object.values(spots))
      filled(s.name, s.ja, d.categories[s.category], d.prefectures[s.pref]);
    assert.equal(Object.keys(d.bites).length, 34);
    for (const b of Object.values(d.bites))
      filled(b.name, b.shop, b.where, b.note, b.ja);
  });
  test(
    lang + " city coverage, detail pages, bite anchors and destinations",
    () => {
      for (const c of d.cities) {
        const $ = load(page(links.cityURL(lang, c.slug)));
        assert.deepEqual(
          c.groups.flatMap((g) => g.entries.map((e) => e.id)),
          $(".ed-spot")
            .toArray()
            .map((el) => $(el).attr("data-q")),
        );
      }
      for (const id of d.ids) {
        const s = spots[id];
        const html = page(links.detailURL(lang, s, !!d.bites[id]));
        assert.ok(html.includes('"q":"' + id + '"'), id);
        const [lat, lon] = s.coords;
        assert.ok(lat > 20 && lat < 46 && lon > 122 && lon < 155);
        for (const fn of [links.apple, links.google])
          assert.equal(
            new URL(fn(s)).searchParams.get("daddr"),
            s.coords.join(","),
          );
      }
    },
  );
}
