// 見た目の決まり(DESIGN.md)のテスト(2026-12-21)
// DESIGN.md があり、コードで使っている色番号がすべて DESIGN.md の colors に書いてあることを確かめる。
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const design = fs.readFileSync(path.join(root, "DESIGN.md"), "utf8");
const front = (design.match(/^---\n([\s\S]*?)\n---\n/) || [])[1] || "";

// 色番号を探して小文字の6桁(または8桁)にそろえる。#abc は #aabbcc として比べる
const HEX = /#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3})\b/gi;
const colorsIn = (text) =>
  [...text.matchAll(HEX)].map(([, h]) =>
    (
      "#" + (h.length === 3 ? [...h].map((c) => c + c).join("") : h)
    ).toLowerCase(),
  );

// front matter の colors: の中身(次の段落の見出しまで)
const listed = new Set(
  colorsIn((front.match(/^colors:\n((?:[ \t]+.*\n?)*)/m) || [])[1] || ""),
);

// 調べるのはアプリのコード(画面に出る色がある所)。テスト・部品(node_modules)・データ生成の結果は除く
const sources = [
  ...fs.readdirSync(root).filter((f) => f.endsWith(".js")),
  "app.json",
];

test("DESIGN.md has front matter with colors, typography, rounded and spacing", () => {
  assert.ok(front, "DESIGN.md の先頭に --- で囲んだ front matter がない");
  for (const key of ["colors", "typography", "rounded", "spacing"])
    assert.match(front, new RegExp(`^${key}:`, "m"), key);
  assert.ok(listed.size > 0, "colors に色番号がない");
});

test("color finder works (#abc = #aabbcc, upper case, 8 digits)", () => {
  assert.deepEqual(colorsIn('a "#ABC" b "#173D38" c "#11223344" d "#12345"'), [
    "#aabbcc",
    "#173d38",
    "#11223344",
  ]);
});

test("every color used in the app code is written in DESIGN.md", () => {
  const missing = [];
  for (const f of sources)
    for (const c of colorsIn(fs.readFileSync(path.join(root, f), "utf8")))
      if (!listed.has(c)) missing.push(`${c}(${f})`);
  assert.deepEqual(
    missing,
    [],
    "DESIGN.md の colors に無い色がコードにある。先に DESIGN.md に足すこと",
  );
});
