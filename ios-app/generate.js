const fs = require("node:fs");
const { load } = require("cheerio");
const monzen = require("../data/monzen");
const read = (path) => fs.readFileSync("../" + path, "utf8");
const clean = (node) => node.text().replace(/\s+/g, " ").trim();
const map = (nodes, fn) => nodes.toArray().map(fn);
const spots = {},
  editions = {};
const pages = new Map();
for (const file of fs.readdirSync("../en/spots")) {
  if (!file.endsWith(".html")) continue;
  const raw = read("en/spots/" + file);
  const match = raw.match(/var SPOT = (.*?);<\/script>/);
  if (!match) continue;
  const { q, n, j, lat, lon, s, c, p } = JSON.parse(match[1]);
  pages.set(q, {
    category: c,
    pref: p,
    name: n,
    ja: j,
    coords: [lat, lon],
    file: s + ".html",
  });
}
for (const lang of ["en", "ko", "zh", "fr", "es"]) {
  const english = require("node:vm").runInNewContext(
    read("en/i18n-en.js") + ";EN",
  );
  const { categories, prefectures = english.prefectures } =
    lang === "en" ? english : require("../scripts/i18n/" + lang).data;
  const guide = load(read(lang + "/guide/index.html"));
  const manners = map(guide(".en-manner"), (el) => ({
    title: clean(guide("h3", el)).replace(/^\S+ /, ""),
    steps: map(guide("li", el), (li) => clean(guide(li))),
  }));
  const bites = {};
  for (const m of monzen.items) {
    const { name, shop, note, where } =
      lang === "en" ? { ...m, name: m.en, shop: m.shop_en } : m.t[lang];
    for (const id of m.q)
      bites[id] = { name, shop, note, where, ja: m.shop_ja };
  }
  const index = load(read(lang + "/cities/index.html"));
  const cities = map(index(".ed-city"), (el) => {
    const slug = index("a", el).attr("href");
    const $ = load(read(lang + "/cities/" + slug + "index.html"));
    const groups = map($(".ed-spots"), (ul) => ({
      title: clean($(ul).siblings("h2")),
      hint: clean($(ul).siblings(".ed-sub")),
      entries: map($(".ed-spot", ul), (li) => ({
        id: $(li).attr("data-q"),
        info: map($(".ed-chip", li), (c) => clean($(c))).join(" · "),
      })),
    }));
    const routes = map($(".ed-route"), (r) => ({
      title: clean($("h3", r)),
      note: clean($("p", r).first()),
      ids: map($(".ed-steps a", r), (a) => $(a).attr("data-label")),
    }));
    return {
      localBites: map($(".ed-bitecard [data-label]"), (a) =>
        $(a).attr("data-label"),
      ),
      slug,
      name: clean(index(".ed-city-name", el)),
      tag: clean(index(".ed-city-tag", el)),
      groups,
      routes,
    };
  });
  const ids = new Set([
    ...Object.keys(bites),
    ...cities.flatMap((c) => [
      ...c.groups.flatMap((g) => g.entries.map((e) => e.id)),
      ...c.routes.flatMap((r) => r.ids),
    ]),
  ]);
  for (const id of ids) {
    if (!pages.has(id)) throw Error(lang + " " + id);
    spots[id] = pages.get(id);
  }
  const spotBase =
    lang === "en"
      ? "spots/"
      : JSON.parse(read(lang + "/i18n.js").match(/var o = (.*);/)[1]).spotBase;
  editions[lang] = {
    spotBase,
    categories,
    prefectures: { ...english.prefectures, ...prefectures },
    cities,
    manners,
    bites,
    ids: [...ids],
  };
  console.log(
    lang,
    cities.length,
    ids.size,
    manners.map((m) => m.title),
    cities[0].groups.map((g) => g.title),
  );
}
fs.writeFileSync(
  "content.json",
  JSON.stringify({ spots, editions }, null, 1) + "\n",
);
