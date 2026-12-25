// 店データの spot_id が今のサイトの聖地にあるか確かめ、名前・位置を渡す(build_food_shops.py から呼ぶ)
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const want = new Set(JSON.parse(fs.readFileSync(0, 'utf8')));
const c = { console }; c.window = c; c.globalThis = c; vm.createContext(c);
const run = f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), c, { filename: f });
['assets/js/config.js', 'data/spots-demo.js', 'data/spots-osm.js', 'data/curated-info.js', 'data/known-benefits.js', 'data/exclude.js', 'assets/js/data.js', 'data/en-labels.js', 'data/gourmet.js'].forEach(run);
// サイトが後から読む追加の聖地も、同じ手順(data.js の addRows。除外の決まりも同じ)で足す
for (const f of (c.SPOTS_OSM_META || {}).extraParts || []) run(f);
const out = {};
for (const s of c.ALL_SPOTS) if (want.has(s.id)) out[s.id] = { name: s.name, pref: s.prefecture, lat: s.lat, lon: s.lon, q: s.wikidata || '', en: (c.EN_LABELS && c.EN_LABELS[s.wikidata]) || '' };
out._dishes = {};
for (const list of Object.values(c.GOURMET)) for (const [name, en] of list) out._dishes[name] = en;
process.stdout.write(JSON.stringify(out));
