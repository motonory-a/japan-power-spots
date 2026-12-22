// アイコンとトップの絵のテスト(2026-12-21)
// Apple の決まり(アイコンは 1024×1024・透過なし・角丸なし)と、トップの絵の大きさ・枠の形を確かめる。
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const app = require("../app.json").expo;

// PNG の先頭(IHDR)から 幅・高さ・色の形式 を読む。透過は「色の形式 4/6」か tRNS で分かる
function png(file) {
  const d = fs.readFileSync(path.join(root, file));
  assert.equal(
    d.subarray(0, 8).toString("hex"),
    "89504e470d0a1a0a",
    file + " は PNG ではない",
  );
  assert.equal(d.subarray(12, 16).toString("latin1"), "IHDR", file);
  let alpha = [4, 6].includes(d[25]);
  for (let p = 8; p + 8 <= d.length;) {
    const len = d.readUInt32BE(p);
    const type = d.subarray(p + 4, p + 8).toString("latin1");
    if (type === "tRNS") alpha = true;
    if (type === "IDAT") break;
    p += 12 + len;
  }
  return {
    width: d.readUInt32BE(16),
    height: d.readUInt32BE(20),
    alpha,
    bytes: d.length,
  };
}

test("app icon is set, 1024x1024 PNG, no transparency (no pre-rounded corners)", () => {
  assert.equal(app.icon, "./assets/icon.png");
  // ios.icon を別に書くとそちらが優先されるので、書くなら同じ絵にする
  if (app.ios.icon) assert.equal(app.ios.icon, app.icon);
  const p = png(app.icon);
  assert.equal(p.width, 1024);
  assert.equal(p.height, 1024);
  // 透過が無い=四隅まで色で埋まっている(角丸に切り抜いた絵は透過が要る)
  assert.equal(p.alpha, false, "アイコンに透過がある(Apple は受け付けない)");
});

test("top picture is a 1440x504 PNG and Art.js shows it uncropped", () => {
  const p = png("assets/hero.png");
  assert.equal(p.width, 1440);
  assert.equal(p.height, 504);
  assert.ok(p.bytes < 3 * 1024 * 1024, "絵が 3MB を超えている");
  const art = fs.readFileSync(path.join(root, "Art.js"), "utf8");
  assert.match(art, /require\("\.\/assets\/hero\.png"\)/);
  assert.match(art, /resizeMode="cover"/);
  // 枠の縦横比が絵と同じ(=切れない)
  const m = art.match(/aspectRatio:\s*(\d+)\s*\/\s*(\d+)/);
  assert.ok(m, "Art.js に aspectRatio がない");
  assert.equal(Number(m[1]) / Number(m[2]), p.width / p.height);
  // 縦横比は外の枠に付け、画像は枠いっぱいにする
  // (画像そのものに付けると元の高さ 504 が勝って縦長になる。2026-12-21 に画面写真で見つけた)
  assert.match(art, /<View style=\{\{ width: "100%", aspectRatio:/);
  assert.match(art, /style=\{\{ width: "100%", height: "100%" \}\}/);
});

test("every picture required by the app code exists", () => {
  for (const f of fs.readdirSync(root).filter((f) => f.endsWith(".js")))
    for (const [, rel] of fs
      .readFileSync(path.join(root, f), "utf8")
      .matchAll(/require\("(\.\/assets\/[^"]+)"\)/g))
      assert.ok(fs.existsSync(path.join(root, rel)), `${rel}(${f})`);
});

test("only the one heading font (Cormorant Garamond 700 Bold) is bundled", () => {
  const appJs = fs.readFileSync(path.join(root, "App.js"), "utf8");
  // まとめの入口("@expo-google-fonts/cormorant-garamond")から読むと、使わない太さまで全部アプリに入る(約10MB)
  assert.doesNotMatch(appJs, /from "@expo-google-fonts\/cormorant-garamond"/);
  const fonts = [...appJs.matchAll(/from "(@expo-google-fonts\/[^"]+\.ttf)"/g)];
  assert.deepEqual(
    fonts.map((m) => m[1]),
    [
      "@expo-google-fonts/cormorant-garamond/700Bold/CormorantGaramond_700Bold.ttf",
    ],
  );
  assert.ok(fs.existsSync(path.join(root, "node_modules", fonts[0][1])));
});

// 料理の写真(2026-12-22):全部の名物に写真があり、出典か「AI の絵」の印が必ずあること
test("every local bite has a bundled photo with a credit or an AI mark", () => {
  const { editions, bitePhotos } = require("../content.json");
  const list = fs.readFileSync(path.join(root, "bitePhotos.js"), "utf8");
  const files = Object.fromEntries(
    [
      ...list.matchAll(/"([^"]+)": require\("\.\/(assets\/bites\/[^"]+)"\)/g),
    ].map((m) => [m[1], m[2]]),
  );
  assert.deepEqual(Object.keys(files).sort(), Object.keys(bitePhotos).sort());
  assert.deepEqual(
    fs.readdirSync(path.join(root, "assets/bites")).sort(),
    Object.values(files)
      .map((f) => path.basename(f))
      .sort(),
  );
  let total = 0;
  for (const [key, info] of Object.entries(bitePhotos)) {
    const size = fs.statSync(path.join(root, files[key])).size;
    assert.ok(size > 1000 && size < 150 * 1024, key + " " + size);
    total += size;
    if (info.ai) assert.deepEqual(info, { ai: true }, key);
    else {
      assert.match(
        info.page,
        /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/,
        key,
      );
      assert.ok(info.artist && info.license, key);
    }
  }
  // アプリが重くならないよう、料理の写真は全部で 2MB まで
  assert.ok(total < 2 * 1024 * 1024, "bite photos " + total);
  for (const [lang, d] of Object.entries(editions)) {
    assert.match(d.photoCredit, /\{a\}.*\{l\}/, lang);
    for (const [id, bite] of Object.entries(d.bites))
      assert.ok(bitePhotos[bite.photo], lang + " " + id);
  }
});
