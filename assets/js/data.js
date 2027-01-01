/*
 * スポットデータの読み込み
 *   data/spots-osm.js（全国データ・配列形式）を、サイトで使う形に組み立てて ALL_SPOTS にする。
 *   data/spots-demo.js の手入力スポット（説明文など）は、同じ名前・近い位置のスポットに上書きで反映する。
 * 読み込み順：config.js → spots-demo.js → spots-osm.js → data.js
 */
(function (root) {
  'use strict';

  var PREFS = root.PREFECTURES || (typeof require !== 'undefined' ? require('../../data/spots-demo.js').PREFECTURES : []);

  function prefName(code) {
    for (var i = 0; i < PREFS.length; i++) if (PREFS[i][0] === code) return PREFS[i][1];
    return '';
  }

  var CAT_LABEL = { '神社': '神社', '寺院': '寺院', '滝': '滝', '山': '山', '湧水': '湧水', '温泉': '温泉',
    '巨木': '巨木・御神木', '岩・磐座': '岩・磐座', '洞窟': '洞窟', '絶景': '展望地', '湖': '湖・池', '祠': '祠' };

  function osmUrl(id) {
    var t = { n: 'node', w: 'way', r: 'relation' }[id.charAt(0)];
    return 'https://www.openstreetmap.org/' + t + '/' + id.slice(1);
  }

  function wikiUrl(w) {
    if (!w) return '';
    var i = w.indexOf(':');
    if (i < 0) return '';
    return 'https://' + w.slice(0, i) + '.wikipedia.org/wiki/' + encodeURIComponent(w.slice(i + 1).replace(/ /g, '_'));
  }

  // 名前に混ざったローマ字の読み・英語名を外す（v3.22.1）
  //   「杉山神社 (Sugiyama Shrine)」「Kotohira Shrine 琴平神社」「細岡展望台 Kushiro Marsh Hosooka Observatory」→ 日本語名だけに
  //   日本語が残らないとき（FUJIYAMAツインテラス など）はそのまま
  var JA = /[\u3040-\u30ff\u3400-\u9fff]/;
  function cleanName(n) {
    if (!n || !/[A-Za-z]{3,}/.test(n) || !JA.test(n)) return n;
    var t = n.replace(/\s*[(（][^()（）]*[A-Za-z][^()（）]*[)）]/g, '')
      .replace(/^[A-Za-z][A-Za-z\s.'’-]*\s+(?=[\u3040-\u30ff\u3400-\u9fff])/, '')
      .replace(/([\u3040-\u30ff\u3400-\u9fff」』])\s+[A-Za-z][A-Za-z\s.'’-]*$/, '$1').trim();
    return JA.test(t) ? t : n;
  }

  // 名称と別名、寺号、山の名を同じ欄に並べない。確認した地点だけを補正する。
  var worship = {
    w173154847: {names: ['聖観音菩薩'], text: 'ご本尊は聖観音菩薩です。'},
    w1363855538: {names: [], text: '堂ごとのご本尊は、お寺の公式案内でご確認ください。'},
    w1306168429: {names: ['市杵島姫命', '田心姫命', '湍津姫命'], text: 'おまつりしているのは、市杵島姫命・田心姫命・湍津姫命の三柱です。'}
  };

  function fromRow(r) {
    var obj = r[7] ? r[7].split('|') : [];
    var inferred = r[8] ? r[8].split('|') : [];
    var pref = prefName(r[3]);
    var fromWd = r[0].indexOf('wd:') === 0, fromBt = r[0].indexOf('bt:') === 0;
    var urls = fromWd ? ['https://www.wikidata.org/wiki/' + r[0].slice(3)] : (fromBt ? ['https://kyoju.biodic.go.jp/'] : [osmUrl(r[0])]);
    if (r[10]) urls.push(wikiUrl(r[10]));
    var deities = r[14] ? r[14].split('|') : [];
    var heritage = r[15] || '';
    var desc = pref + (r[4] ? r[4] : '') + 'にある' + (CAT_LABEL[r[2]] || r[2]) + '。';
    if (worship[r[0]]) {
      deities = worship[r[0]].names.slice();
      desc += worship[r[0]].text;
    } else if (deities.length) desc += (r[2] === '寺院' ? '本尊・ご本尊：' : '祭神：') + deities.join('・') + '。';
    if (r[17]) {
      var tr = r[17].split('|');
      desc = pref + (r[4] ? r[4] : '') + 'にある' + (tr[0] || '') + 'の巨木。' +
        (Number(tr[1]) ? '幹周 約' + (Number(tr[1]) / 100).toFixed(1) + 'm' : '') + (Number(tr[2]) ? '・樹高 約' + tr[2] + 'm' : '') +
        '（2000年の巨樹・巨木林調査による）。';
    }
    if (heritage) desc += heritage + '。';
    return {
      id: fromWd ? 'wd-' + r[0].slice(3) : (fromBt ? 'bt-' + r[0].slice(3) : 'osm-' + r[0]), source_ids: [fromWd || fromBt ? r[0] : 'osm:' + r[0]], name: cleanName(r[1]), aliases: cleanName(r[1]) !== r[1] ? [r[1]] : [], category: r[2],
      prefecture_code: r[3], prefecture: pref, municipality: r[4], lat: r[5], lon: r[6],
      geometry_type: 'point', parent_id: r[12] ? (r[12].indexOf('wd:') === 0 ? 'wd-' + r[12].slice(3) : 'osm-' + r[12]) : null,
      wishes: obj.concat(inferred), wishesInferred: inferred,
      themes: obj.concat(inferred).slice(0, 4),
      numbers: r[9].split('').map(Number),
      description: desc, deities: deities, heritage: heritage, sitelinks: r[16] || 0,
      source_urls: urls, wikipedia: r[10] || '', wikidata: r[11] || '',
      license: fromWd ? 'CC0（Wikidata）' : (fromBt ? '環境省生物多様性センター 巨樹・巨木林調査（政府標準利用規約）を加工' : 'ODbL 1.0（© OpenStreetMap contributors）'),
      verification_status: 'unverified', access_status: 'open', publication_status: 'public',
      updated_at: (root.SPOTS_OSM_META || {}).built || '', fame: r[13] || 0
    };
  }

  function dist(a, b) {
    var r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
    var x = Math.pow(Math.sin(dLat / 2), 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.pow(Math.sin(dLon / 2), 2);
    return 6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
  }

  // 手入力スポットを全国データに重ねる
  function mergeCurated(list, curated) {
    curated.forEach(function (c) {
      var hit = null;
      for (var i = 0; i < list.length; i++) {
        var s = list[i];
        if (s.prefecture === c.prefecture && (s.name === c.name || s.name.indexOf(c.name.split(' ')[0]) === 0) && dist(s, c) < 3) { hit = s; break; }
      }
      if (hit) {
        hit.description = c.description;
        hit.themes = c.themes.slice();
        var benefit = {};
        (root.WISH_OPTIONS || []).forEach(function (o) { if (o.group === 'ご利益') benefit[o.key] = true; });
        c.wishes.forEach(function (w) {
          if (hit.wishes.indexOf(w) === -1) hit.wishes.push(w);
          // ご利益の項目だけを「推定のご利益」に入れる（森林・御神木などは特徴）
          if (benefit[w] && hit.wishesInferred.indexOf(w) === -1) hit.wishesInferred.push(w);
        });
        hit.numbers = c.numbers.slice();
        if (c.access_note) hit.access_note = c.access_note;
        hit.curated = true;
      } else {
        var copy = Object.assign({}, c, { verification_status: 'unverified', wishesInferred: c.wishes.filter(function (w) { return ['神社', '寺院', '霊山', '滝', '登山', '自然', '森林', '浄化', '御神木・巨木', '湖・湧水', '絶景', '巡礼'].indexOf(w) === -1; }), fame: 80, curated: true });
        list.push(copy);
      }
    });
    return list;
  }

  // 公式サイトなどで確認した情報（data/curated-info.js）を、Wikidataの番号で結びつける
  // 有名スポットの一般に知られるご利益（data/known-benefits.js）を足す（v3.15）
  //   推定のご利益として扱い、数秘ナンバーもご利益に合わせて足す（scripts/build_spots.py の TAG_NUMBERS と同じ対応）
  var BENEFIT_NUMBERS = { '商売繁盛': [8], '金運': [8], '学業・合格': [7, 3], '勝負運': [1, 8], '厄除け': [4], '交通安全': [5],
    '恋愛・縁結び': [2, 6], '安産・子宝': [6], '芸事上達': [3], '健康祈願': [4], '美容': [3, 6] };
  function applyKnownBenefits(s) {
    var table = root.KNOWN_BENEFITS || (typeof globalThis !== 'undefined' ? globalThis.KNOWN_BENEFITS : null);
    var add = table && s.wikidata && table[s.wikidata];
    if (!add || s.knownBenefits) return s;
    s.knownBenefits = add.slice();
    add.forEach(function (w) {
      if (s.wishes.indexOf(w) === -1) s.wishes.push(w);
      if (s.wishesInferred.indexOf(w) === -1) s.wishesInferred.push(w);
      if (s.themes.length < 4 && s.themes.indexOf(w) === -1) s.themes.push(w);
      (BENEFIT_NUMBERS[w] || []).forEach(function (n) { if (s.numbers.indexOf(n) === -1 && s.numbers.length < 4) s.numbers.push(n); });
    });
    return s;
  }

  function applyVerified(s) {
    applyKnownBenefits(s);
    var table = root.CURATED_INFO || (typeof globalThis !== 'undefined' ? globalThis.CURATED_INFO : null);
    var info = table && s.wikidata && table[s.wikidata];
    if (!info) return s;
    s.verified = info;
    s.verification_status = 'verified';
    s.featured = true;
    return s;
  }

  // 一般の人が行けない場所（data/exclude.js）は候補に入れない
  function allowed(r) { var ex = root.SPOT_EXCLUDE; return !(ex && ex[r[0]]); }

  function build() {
    var rows = (root.SPOTS_OSM || []).filter(allowed);
    var list = rows.map(function (r) { var s = fromRow(r); s.tier = 1; return s; });
    if (!list.length) return (root.SPOTS || []).slice(); // 全国データがないときはデモデータ
    return mergeCurated(list, root.SPOTS || []).map(applyVerified);
  }

  /* ---------- 追加データ（後から読み込む） ---------- */
  var listeners = [], completed = new Set(), loadedParts = 0, extraPromise = null;

  // 追加データのファイルから呼ばれる。ALL_SPOTS に同じ配列のまま追加する
  function addRows(rows) {
    var all = root.ALL_SPOTS;
    var seen = root.__spotIds || (root.__spotIds = new Set(all.map(function (s) { return s.id; })));
    rows.forEach(function (r) {
      if (!allowed(r)) return;
      var s = fromRow(r);
      if (seen.has(s.id)) return;
      s.tier = 2;
      applyVerified(s);
      seen.add(s.id);
      all.push(s);
    });
  }

  function onExtraProgress(fn) { listeners.push(fn); }

  // 追加データを順番に読み込む。すべて終わると解決する Promise を返す
  // Replace the preview in place. Search, links and diagnosis share one request.
  function loadExtras() {
    if (!root.HOME_PREVIEW || root.HOME_PREVIEW.expanded) return loadParts();
    if (!root.HOME_PREVIEW.request) {
      root.HOME_PREVIEW.request = new Promise(function (resolve) {
        var script = document.createElement('script');
        script.src = 'data/spots-osm.js?v=3.23.0';
        script.onerror = function () {
          root.HOME_PREVIEW.request = null;
          listeners.forEach(function (f) { f(0, 1, true); });
          resolve({ loaded: 0, total: 1 });
        };
        script.onload = function () {
          if (root.SPOTS_OSM.length !== root.SPOTS_OSM_META.count) return script.onerror();
          root.HOME_PREVIEW.expanded = true;
          root.ALL_SPOTS.length = 0;
          build().forEach(function (s) { root.ALL_SPOTS.push(s); });
          loadParts().then(resolve);
        };
        document.body.appendChild(script);
      });
    }
    return root.HOME_PREVIEW.request;
  }

  function loadParts() {
    if (extraPromise) return extraPromise;
    var parts = ((root.SPOTS_OSM_META || {}).extraParts) || [];
    extraPromise = new Promise(function (resolve) {
      var i = 0;
      function next() {
        while (i < parts.length && completed.has(parts[i])) i++;
        if (i >= parts.length) {
          if (loadedParts < parts.length && root.HOME_PREVIEW) {
            root.HOME_PREVIEW.request = extraPromise = null;
            listeners.forEach(function (f) { f(loadedParts, parts.length, true); });
          }
          resolve({ loaded: loadedParts, total: parts.length }); return; }
        var sc = document.createElement('script');
        sc.src = parts[i++];
        sc.async = true;
        sc.onload = function () { completed.add(parts[i-1]); loadedParts++; listeners.forEach(function (f) { f(loadedParts, parts.length); }); next(); };
        sc.onerror = function () { listeners.forEach(function (f) { f(loadedParts, parts.length, true); }); next(); };
        document.body.appendChild(sc);
      }
      next();
    });
    return extraPromise;
  }

  var api = { build: build, fromRow: fromRow, mergeCurated: mergeCurated, applyVerified: applyVerified, applyKnownBenefits: applyKnownBenefits, wikiUrl: wikiUrl, osmUrl: osmUrl, CAT_LABEL: CAT_LABEL,
    addRows: addRows, loadExtras: loadExtras, onExtraProgress: onExtraProgress };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { root.SpotData = api; root.ALL_SPOTS = build(); }
})(this);
