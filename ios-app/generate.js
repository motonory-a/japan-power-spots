const fs = require("node:fs");
const { load } = require("cheerio");
const monzen = require("../data/monzen");
const read = (path) => fs.readFileSync("../" + path, "utf8");
const clean = (node) => node.text().replace(/\s+/g, " ").trim();
const map = (nodes, fn) => nodes.toArray().map(fn);
const spots = {},
  editions = {};
// 巡る順番づくり(2026-12-20)用:サイトと同じ共通データを読み、ご利益(推定)と都市の起点を取る
const vm = require("node:vm");
const shared = { console };
shared.window = shared;
shared.globalThis = shared;
vm.createContext(shared);
for (const f of [
  "assets/js/config.js",
  "data/spots-demo.js",
  "data/spots-osm.js",
  "data/curated-info.js",
  "data/known-benefits.js",
  "assets/js/data.js",
  "en/i18n-en.js",
  "en/pool-en.js",
  "data/food-photos.js",
])
  vm.runInContext(
    read(f)
      .replace(/^var (\w+)/gm, "this.$1")
      .replace(/^const (\w+)/gm, "this.$1"),
    shared,
    { filename: f },
  );
// ご利益はサイトの「推定のご利益」(名称・祭神・data/known-benefits.js)のうち、ご利益の項目だけ
const wishKeys = shared.WISH_OPTIONS.filter((o) => o.group === "ご利益").map(
  (o) => o.key,
);
const inferred = {};
for (const s of shared.EnPool.build(shared.ALL_SPOTS))
  if (s.wikidata)
    inferred[s.wikidata] = (s.wishesInferred || []).filter((w) =>
      wishKeys.includes(w),
    );
// 都市は言語版ごとに違う(韓国語版の札幌など)ので、5言語の都市をすべて見る
const cityKeys = ["en", "ko", "zh", "fr", "es"].flatMap(
  (l) => JSON.parse(read("data/editions/" + l + ".json")).cities,
);
const bases = {};
// 座標はサイト(scripts/build_edition.js)と同じく en/i18n-en.js の cities を優先し、なければ言語版の lat・lon
for (const c of cityKeys) {
  const e = shared.EN.cities.find((x) => x.key === c.key) || c;
  if (typeof e.lat !== "number" || typeof e.lon !== "number")
    throw Error("base " + c.key);
  const slug = c.slug + "/"; // 都市の slug は cities の href と同じ「tokyo/」の形
  if (bases[slug] && bases[slug].join() !== [e.lat, e.lon].join())
    throw Error("base differs " + slug);
  bases[slug] = [e.lat, e.lon];
}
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
    wishes: inferred[q] || [],
  });
}
// 料理の写真(2026-12-22):サイト(Android 版)が各名物に使っている写真と同じものを、アプリに入れる。
// 写真は assets/bites/ に写し、出典(元のページ・撮影者・ライセンス)か「AI の絵」かを content.json に残す。
// 選び方はサイトの scripts/build_edition.js の bitePhotoSrc と同じ
const bitePhotos = {};
const biteFiles = {};
for (const m of monzen.items) {
  if (!m.photo) continue;
  const fp = m.photo.startsWith("fp:");
  const p = fp ? shared.FOOD_PHOTOS[m.photo.slice(3)] : monzen.photos[m.photo];
  if (!p) throw Error("photo " + m.photo);
  const src = fp ? p[0].split("?")[0] : p.f + "-480.jpg";
  if (!src.startsWith("assets/"))
    throw Error("photo is not in the repo " + src);
  const ext = src.slice(src.lastIndexOf("."));
  const key = fp
    ? "fp-" + src.slice(src.lastIndexOf("/") + 1, -ext.length)
    : m.photo;
  const ai = fp ? !!p[4] : !!p.ai;
  const credit = fp
    ? { page: p[1], artist: p[2], license: p[3] }
    : { page: p.page, artist: p.artist, license: p.license };
  if (!ai && !(credit.page && credit.artist && credit.license))
    throw Error("photo credit " + m.photo);
  bitePhotos[key] = ai ? { ai: true } : credit;
  biteFiles[key] = key + ext;
  m.photoKey = key;
  fs.mkdirSync("assets/bites", { recursive: true });
  fs.copyFileSync("../" + src, "assets/bites/" + key + ext);
}
for (const f of fs.readdirSync("assets/bites"))
  if (!Object.values(biteFiles).includes(f)) fs.rmSync("assets/bites/" + f);
// 画像は require で1つずつ名前を書かないとアプリに入らないので、一覧のファイルを作る
const biteDir = "./assets/bites/";
fs.writeFileSync(
  "bitePhotos.js",
  "// 自動生成(generate.js)。手で直さない\nexport default {\n" +
    Object.keys(biteFiles)
      .sort()
      .map((k) => `  "${k}": require("${biteDir}${biteFiles[k]}"),\n`)
      .join("") +
    "};\n",
);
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
      bites[id] = {
        name,
        shop,
        note,
        where,
        ja: m.shop_ja,
        ...(m.photoKey && { photo: m.photoKey }),
      };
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
  const wishLabels =
    lang === "en"
      ? english.wishes
      : require("../scripts/i18n/" + lang).data.wishes;
  // トップの見出し・説明・3つの入口の文字(2026-12-22):Android 版(サイトの各言語のトップ)と同じ文
  const top = load(read(lang + "/index.html"));
  const lines = (node) =>
    load(
      node
        .html()
        .replace(/<svg[\s\S]*?<\/svg>/g, "")
        .replace(/<br\s*\/?>/g, "|"),
    )
      .text()
      .split("|")
      .map((l) => l.replace(/\s+/g, " ").trim())
      .join("\n");
  const home = {
    title: lines(top(".ed-hero-text h1").first()),
    lead: clean(top(".ed-hero-text p").first()),
    doors: map(top(".ed-hero .ed-door"), (a) => lines(top("span", a))),
  };
  if (!home.title || !home.lead || home.doors.length !== 3)
    throw Error("home " + lang);
  editions[lang] = {
    home,
    spotBase,
    wishes: Object.fromEntries(wishKeys.map((k) => [k, wishLabels[k]])),
    categories,
    prefectures: { ...english.prefectures, ...prefectures },
    cities,
    manners,
    bites,
    // 写真の出典の書き方(サイトと同じ文。{a}=撮影者、{l}=ライセンス)
    photoCredit: (lang === "en"
      ? english
      : require("../scripts/i18n/" + lang).data
    ).ui.photoCredit,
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
  JSON.stringify(
    { spots, editions, planner: { wishKeys, bases }, bitePhotos },
    null,
    1,
  ) + "\n",
);
