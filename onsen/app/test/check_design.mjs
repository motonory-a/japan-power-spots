// 見た目の決まり(DESIGN.md)の点検。 node test/check_design.mjs
// DESIGN.md(onsen/DESIGN.md)があり、画面のコードで使っている色番号がすべて DESIGN.md の colors に書いてあるかを確かめる。
// 新しい色を使うときは、先に DESIGN.md に足すこと。
import fs from "fs";
import path from "path";
import { p, base, checker } from "./_root.mjs";
const { check, done } = checker();

// 色番号を探して小文字の6桁(または8桁)にそろえる。#abc は #aabbcc として比べる
const HEX = /#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3})\b/gi;
const colorsIn = (text) => [...text.matchAll(HEX)].map(([, h]) => ("#" + (h.length === 3 ? [...h].map((c) => c + c).join("") : h)).toLowerCase());
check("色番号の探し方が正しい(#abc=#aabbcc・大文字・8桁、5桁は色ではない)", JSON.stringify(colorsIn('"#ABC" "#0F5E63" "#11223344" "#12345"')) === JSON.stringify(["#aabbcc", "#0f5e63", "#11223344"]));

const file = base("DESIGN.md");
check("DESIGN.md がある(onsen/DESIGN.md)", fs.existsSync(file));
const design = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
const front = (design.match(/^---\n([\s\S]*?)\n---\n/) || [])[1] || "";
check("DESIGN.md の先頭に --- で囲んだ決まり(front matter)がある", !!front);
for (const key of ["colors", "typography", "rounded", "spacing"]) check(`front matter に ${key} がある`, new RegExp(`^${key}:`, "m").test(front));
const listed = new Set(colorsIn((front.match(/^colors:\n((?:[ \t]+.*\n?)*)/m) || [])[1] || ""));
check("colors に色番号が書いてある", listed.size > 0);

// 調べるのは画面のコード(App.js・index.js・src/ の中・app.json)。テスト・scripts(データ点検などの道具)・node_modules は除く
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const sources = [p("App.js"), p("index.js"), p("app.json"), ...walk(p("src")).filter((f) => /\.(js|json)$/.test(f))];
const missing = [];
for (const f of sources) for (const c of colorsIn(fs.readFileSync(f, "utf8"))) if (!listed.has(c)) missing.push(`${c}(${path.relative(p(""), f)})`);
check(`コードの色がすべて DESIGN.md にある(調べたファイル ${sources.length})`, missing.length === 0, "\n    DESIGN.md に無い色: " + [...new Set(missing)].join(", "));
// 文字と押せる高さが個別に戻っても検出する。
const app = fs.readFileSync(p("App.js"), "utf8");
function tabSize(section, token, style, prop, minimum) {
  const spec = front.match(new RegExp('^  ' + section + ':\\n((?:    .*\\n)*)', 'm'))?.[1] || "";
  const expected = Number(spec.match(new RegExp(token + ': (\\d+)px'))?.[1]);
  const block = app.match(new RegExp('^  ' + style + ': *\\{([^}]*)\\}', 'm'))?.[1] || "";
  const actual = Number(block.match(new RegExp(prop + ': *(\\d+)\\b'))?.[1]);
  check('下部タブ ' + prop + ' が ' + minimum + ' 以上で DESIGN.md と一致', actual >= minimum && actual === expected);
}
tabSize("tab", "fontSize", "tabText", "fontSize", 12);
tabSize("tab-bar", "minHeight", "tab", "minHeight", 44);
done();
