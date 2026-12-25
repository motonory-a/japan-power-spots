// スポット検索の「県名・地域名」のテスト(2026-12-25 改良の候補13)
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { spots, editions } = require("../content.json");
const R = require("../regions");

const words = (q) => R.prefWords(spots[q].pref, editions.en.prefectures[spots[q].pref]).toLowerCase();
const find = (term) => Object.keys(spots).filter((q) => words(q).includes(term.toLowerCase()));

test("47都道府県の日本語名と地方がそろっている", () => {
  for (let n = 1; n <= 47; n++) {
    const code = String(n).padStart(2, "0");
    assert.ok(R.JA_PREFS[code], code + " の日本語名");
    assert.ok(R.regionWords(code), code + " の地方");
  }
});

test("掲載スポットの県はすべて日本語名と地方を持つ", () => {
  for (const [q, a] of Object.entries(spots)) {
    assert.ok(R.JA_PREFS[a.pref], q + " の県 " + a.pref);
    assert.ok(R.regionWords(a.pref), q + " の地方");
  }
});

test("地方名・日本語の県名・英語の県名で探せる", () => {
  const ise = "Q687168"; // 伊勢神宮 内宮(三重)
  assert.equal(spots[ise].pref, "24");
  for (const term of ["Kansai", "関西", "近畿", "간사이", "三重", "三重県", "Mie"]) {
    assert.ok(find(term).includes(ise), term + " で伊勢神宮が出る");
  }
  assert.ok(!find("Kanto").includes(ise), "関東では出ない");
  const kyoto = find("京都");
  assert.ok(kyoto.length > 0 && kyoto.every((q) => spots[q].pref === "26"), "京都 は京都府だけ(東京都が混ざらない)");
  const tokyo = find("東京");
  assert.ok(tokyo.length > 0 && tokyo.every((q) => spots[q].pref === "13"), "東京 は東京都だけ");
});

test("画面の検索がこの言葉を使っている", () => {
  const app = fs.readFileSync(path.join(__dirname, "..", "App.js"), "utf8");
  assert.match(app, /import \{ prefWords \} from "\.\/regions"/);
  assert.match(app, /prefWords\(spots\[q\]\.pref, editions\.en\.prefectures\[spots\[q\]\.pref\]\)/);
});
