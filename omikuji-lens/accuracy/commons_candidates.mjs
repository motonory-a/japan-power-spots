// Wikimedia Commons から「パブリックドメイン / CC0」のおみくじの写真の候補を一覧にする(写真そのものは取ってこない)。
//   node commons_candidates.mjs               … 候補の一覧 commons_candidates.csv を作る
//   node commons_candidates.mjs --download    … 一覧の写真(長い辺1568pxの縮小版)を downloads/ に取ってくる(代表の許可を取ってから)
// 取ってきた写真は python3 photos.py prepare downloads --source "Wikimedia Commons" --license "<一覧のライセンス>" で整える。
// CC BY など「名前の表示が要る」ものは、社内テストに使うだけでも作者名を cases.csv に残す。ここでは PD / CC0 だけを選ぶ。
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { toCsv, parseCsv } from "./score.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const UA = "OmikujiLensAccuracyTest/1.0 (internal test script)";
const API = "https://commons.wikimedia.org/w/api.php";
const CATS = ["Category:Omikuji", "Category:Omikuji in Japan", "Category:Tied omikuji"];

// ライセンスが PD / CC0 か(Commons の extmetadata の License / LicenseShortName で判断)
export function freeLicense(meta = {}) {
  const lic = String(meta.License?.value || "").toLowerCase();
  const short = String(meta.LicenseShortName?.value || "").toLowerCase();
  return lic === "cc0" || lic.startsWith("pd") || short.includes("public domain") || short === "cc0" || short.startsWith("cc0 ");
}
const strip = (s) => String(s || "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim().slice(0, 120);
export function toCandidates(json) {
  return Object.values(json?.query?.pages || {}).flatMap((pg) => {
    const ii = pg.imageinfo?.[0]; if (!ii || !freeLicense(ii.extmetadata)) return [];
    if (!/^image\/(jpeg|png|webp)$/.test(ii.mime || "")) return [];
    return [{ title: pg.title, url: ii.thumburl || ii.url, page: ii.descriptionurl, license: strip(ii.extmetadata?.LicenseShortName?.value), author: strip(ii.extmetadata?.Artist?.value) }];
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const out = path.join(HERE, "commons_candidates.csv");
  if (process.argv.includes("--download")) {
    const list = parseCsv(fs.readFileSync(out, "utf8")); fs.mkdirSync(path.join(HERE, "downloads"), { recursive: true });
    for (const c of list) {
      const name = c.title.replace(/^File:/, "").replace(/[^\w.-]+/g, "_");
      const r = await fetch(c.url, { headers: { "user-agent": UA } });
      if (r.ok) fs.writeFileSync(path.join(HERE, "downloads", name), Buffer.from(await r.arrayBuffer()));
      console.log(r.ok ? "取得" : "失敗", name);
    }
  } else {
    const all = [];
    for (const cat of CATS) {
      const q = new URLSearchParams({ action: "query", format: "json", generator: "categorymembers", gcmtitle: cat, gcmtype: "file", gcmlimit: "200", prop: "imageinfo", iiprop: "url|mime|extmetadata", iiurlwidth: "1568" });
      const r = await fetch(`${API}?${q}`, { headers: { "user-agent": UA } });
      if (r.ok) all.push(...toCandidates(await r.json()));
    }
    const uniq = [...new Map(all.map((c) => [c.title, c])).values()];
    fs.writeFileSync(out, toCsv(uniq, ["title", "url", "page", "license", "author"]));
    console.log(`PD / CC0 の候補 ${uniq.length} 枚 → ${out}(写真はまだ取ってきていません)`);
  }
}
