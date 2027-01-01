// 神社とお寺の作法(Etiquette)カードのテスト(2026-12-20)
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { sources, intro, cards } = require("../etiquette");
const labels = require("../labels");
const langs = Object.keys(labels);

test("all topics are covered", () => {
  assert.deepEqual(
    cards.map((c) => c.id),
    ["torii", "temizu", "offering", "prayer", "temple", "photos", "goshuin"],
  );
});

test("every card is in every language with the same steps", () => {
  for (const lang of langs) {
    assert.equal(intro[lang].length, 2, lang);
    for (const line of intro[lang]) assert.ok(line.trim(), lang);
  }
  for (const c of cards) {
    assert.deepEqual(
      Object.keys(c).filter((k) => k !== "id" && k !== "sources"),
      langs,
      c.id,
    );
    const n = c.en.steps.length;
    assert.ok(n >= 3 && n <= 4, c.id);
    for (const lang of langs) {
      assert.ok(c[lang].title.trim(), c.id + lang);
      assert.equal(c[lang].steps.length, n, c.id + " " + lang);
      for (const step of c[lang].steps) assert.ok(step.trim(), c.id + lang);
    }
    // 英語以外が英語のまま残っていない
    for (const lang of langs.filter((l) => l !== "en"))
      assert.notEqual(c[lang].title, c.en.title, c.id + lang);
  }
});

test("culture, not religion, and customs differ", () => {
  assert.match(intro.en[0], /cultural guide, not a religious requirement/);
  assert.match(intro.en[1], /differ/);
  assert.match(
    cards.find((c) => c.id === "prayer").en.steps[3],
    /Izumo Taisha/,
  );
});

test("sources are recorded in data and README", () => {
  const readme = fs.readFileSync(__dirname + "/../README.md", "utf8");
  const used = new Set(cards.flatMap((c) => c.sources));
  for (const c of cards) {
    assert.ok(c.sources.length, c.id);
    for (const id of c.sources) assert.ok(sources[id], c.id + " " + id);
  }
  for (const [id, s] of Object.entries(sources)) {
    assert.ok(used.has(id), "使っていない出典 " + id);
    assert.match(
      s.url,
      /^https:\/\/(www\.)?(jinjahoncho\.or\.jp|japan\.travel|mlit\.go\.jp)\//,
    );
    assert.match(s.checked, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(s.publisher && s.title);
    assert.ok(readme.includes(s.url), "README に出典がない " + s.url);
  }
});

// 改良の候補24(2027-01-01):スポットのページから作法のページを1タップで開ける。戻ると元のスポットに戻る(push で重ねる)
test("spot page links to the etiquette guide in one tap", () => {
  const app = fs.readFileSync(require("node:path").join(__dirname, "..", "App.js"), "utf8");
  const detail = app.slice(app.indexOf('case "detail":'), app.indexOf('case "guide":'));
  assert.match(detail, /push\("guide"\)/);
  assert.match(detail, /\{t\.guide\} ›/);
  for (const lang of langs) assert.ok(labels[lang].guide, lang);
});
