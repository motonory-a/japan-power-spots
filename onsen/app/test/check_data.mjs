// 3つの層(A 土台・B 公式・C 報告)の点検(scripts/check_data.mjs の決まり)を、テストとして確かめる。 node test/check_data.mjs
import fs from "fs";
import { spawnSync } from "child_process";
import { p, imp, checker } from "./_root.mjs";
const { check, done } = checker();
const { validate, loadAll, STATUSES } = await imp(p("scripts/check_data.mjs"));
const { KINDS, KEEP_TAGS, kindOf, excluded, keepTags } = await imp(p("scripts/osm_lib.mjs"));
const all = loadAll();
const r = validate(all);
check("データの点検(scripts/check_data.mjs)に問題がない", r.errors.length === 0);
for (const e of r.errors.slice(0, 40)) console.log("NG  " + e);
const { A, B, C } = all;
const P = A.places, E = B.entries;
check(`土台(A)がある(${P.length} 件)`, P.length >= 50);
check(`公式の情報(B)は50件以上(今 ${E.length} 件)`, E.length >= 50);
check("B の全件に公式の出典URL(https)と最終確認日がある", E.every((f) => /^https:\/\//.test(f.source) && /^\d{4}-\d{2}-\d{2}$/.test(f.checked)));
check("B のタトゥーの扱いが5種類(OK/隠せばOK/貸切/NG/未確認)のどれか", E.every((f) => STATUSES.includes(f.tattoo)));
check("「未確認」が含まれている(確かめられないものを無理に埋めていない)", E.some((f) => f.tattoo === "unverified"));
check("B の説明が日英そろっている", E.every((f) => f.note_en && f.note_ja));
const ids = new Set(P.map((x) => x.id));
check("B と C は施設番号だけで A につながる(番号が全部 A にある)", E.every((f) => ids.has(f.place)) && Object.keys(C.facilities).every((k) => ids.has(k)));

// 層B が OSM 由来でないこと(代表の決定 ②)
check("B に derived_from_osm: false がある", B.derived_from_osm === false);
check("B の出典に OSM(openstreetmap)が無い", !Object.keys(B.sources).some((h) => /openstreetmap|osm\.org/i.test(h)) && E.every((f) => !/openstreetmap|osm\.org/i.test(f.source)));
check("B に OSM の項目(osm・tags・lat・lon・name_*)が無い", E.every((f) => !Object.keys(f).some((k) => /^(osm|also_osm|tags|lat|lon|name_ja|name_en|address_ja)$/.test(k))));
const build = fs.readFileSync(p("scripts/build_layers.mjs"), "utf8");
check("層を作るプログラムが OSM の値を B・C に書き込まない(B・C はそのまま写すだけ)", /"src\/data\/official\.json": official/.test(build) && /"src\/data\/reports\.json": reports/.test(build) && !/official\.entries\s*(=|\.push)/.test(build) && !/reports\.facilities\s*(\[|=)/.test(build));
check("OSM から取り出す項目にタトゥーが無い(項目のしぼり込み)", !KEEP_TAGS.test("tattoo") && !KEEP_TAGS.test("tattoo:allowed") && Object.keys(keepTags({ tattoo: "yes", "tattoo:allowed": "no", name: "x" })).join() === "name");
check("土台(A)とアプリ用の土台にタトゥーの情報が無い", !/tattoo/i.test(JSON.stringify(A)) && !/tattoo/i.test(JSON.stringify(all.app.places)));
check("C に derived_from_osm: false と「受付で確認せずに入った報告は数えない」決まりがある", C.derived_from_osm === false && C.rules.count_only_asked_at_desk === true);

// OSM の扱い(代表の決定 ⑧:足湯は入れる・野湯は入れない)
check("種類に足湯(foot_bath)がある", KINDS.includes("foot_bath") && kindOf({ amenity: "public_bath", "bath:type": "foot_bath" })[0] === "foot_bath" && kindOf({ amenity: "public_bath", name: "駅前の足湯" })[0] === "foot_bath");
check("野湯・源泉(natural=hot_spring だけのもの)は入れない", excluded({ natural: "hot_spring", name: "野湯" }) === "spring" && kindOf({ natural: "hot_spring" })[0] === null);
check("閉店・廃業(disused:/abandoned:/disused=yes)と一般の人が入れないもの(access=private)は入れない", excluded({ "disused:amenity": "public_bath" }) === "closed" && excluded({ amenity: "public_bath", disused: "yes" }) === "closed" && excluded({ amenity: "public_bath", access: "private" }) === "private" && excluded({ amenity: "public_bath" }) === null);
check("宿は温泉の印(bath:type=onsen)があるものだけ入れる", kindOf({ tourism: "hotel", "bath:type": "onsen" })[0] === "lodging_onsen" && kindOf({ tourism: "hotel" })[0] === null);
check("温泉・銭湯・スーパー銭湯・砂湯の種類分け", kindOf({ amenity: "public_bath", "bath:type": "onsen" })[0] === "onsen" && kindOf({ amenity: "public_bath", "bath:type": "sento" })[0] === "sento" && kindOf({ amenity: "public_bath", "bath:type": "super_sento" })[0] === "super_sento" && kindOf({ amenity: "public_bath", "bath:sand_bath": "yes" })[0] === "sand_bath");
check("種類の分からない公衆浴場は「入浴施設」", kindOf({ amenity: "public_bath", name: "やまびこ" })[0] === "bath");

// ODbL の表示(設計書 1-3)
check("土台(A)に ODbL と OSM の出典の表示がある", A.license === "ODbL-1.0" && A.attribution === "© OpenStreetMap contributors" && /openstreetmap\.org\/copyright/.test(A.attribution_url));
const readme = fs.readFileSync(p("../data/README.md"), "utf8");
check("data/README.md に出典・ODbL・B と C は OSM 由来でないことが書いてある", /© OpenStreetMap contributors/.test(readme) && /ODbL/.test(readme) && /openstreetmap\.org\/copyright/.test(readme) && /OSM から1件も取らない|OSM 由来ではない/.test(readme));
// 作り直しても同じ(置いてあるデータが手で書き換えられていない)
const rb = spawnSync(process.execPath, ["--no-warnings", p("scripts/build_layers.mjs"), "--check"], { encoding: "utf8", env: process.env });
check("置いてあるデータは、作り直した結果と同じ(build_layers.mjs --check)", rb.status === 0, "\n" + rb.stdout + rb.stderr);
console.log("件数:", JSON.stringify(r.summary));
done();
