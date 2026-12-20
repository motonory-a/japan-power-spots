// アプリのコードの書き方の誤り(構文・読み込み先の間違い)を esbuild で確かめる。 node test/check_syntax.mjs
import fs from "fs";
import path from "path";
import { buildSync } from "esbuild";
import { p, base, checker } from "./_root.mjs";
const { check, done } = checker();
const files = ["App.js", "index.js"].map((f) => p(f));
const walk = (d) => { for (const f of fs.readdirSync(d)) { const x = path.join(d, f); if (fs.statSync(x).isDirectory()) walk(x); else if (f.endsWith(".js")) files.push(x); } };
walk(p("src"));
for (const f of files) {
  const name = path.relative(base(""), f);
  try {
    const r = buildSync({
      entryPoints: [f], bundle: true, write: false, format: "esm", platform: "neutral",
      jsx: "automatic", loader: { ".js": "jsx", ".png": "empty", ".json": "json" }, logLevel: "silent",
      external: ["react", "react/*", "react-native", "expo", "expo-*", "react-native-*"],
    });
    check(`${name} の構文に誤りがない`, r.errors.length === 0);
  } catch (e) { check(`${name} の構文に誤りがない`, false, "\n" + (e.errors || []).map((x) => `    ${x.location?.file}:${x.location?.line} ${x.text}`).join("\n")); }
}
check("JSON(app.json・eas.json・package.json・locales)が読める", ["app.json", "eas.json", "package.json", ...fs.readdirSync(p("locales")).map((f) => "locales/" + f)].every((f) => { try { JSON.parse(fs.readFileSync(p(f), "utf8")); return true; } catch { return false; } }));
done();
