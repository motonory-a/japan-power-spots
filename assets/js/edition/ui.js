/*
 * 新しい海外版の画面の小さな動き(2026-11-27)
 *  ・トップの大きな画像を季節で替える(3〜5月 春、6〜8月 夏、9〜11月 秋、12〜2月 冬)
 *  ・カード・都市のタイル・都市の見出しに、スポットの写真(Wikimedia Commons)を入れる。撮影者とライセンスはページの下にまとめて出す
 */
(function () {
  'use strict';
  // 季節の画像
  var pic = document.querySelector('[data-hero]');
  if (pic) {
    var m = new Date().getMonth() + 1;
    var season = m >= 3 && m <= 5 ? 'spring' : m >= 6 && m <= 8 ? 'summer' : m >= 9 && m <= 11 ? 'autumn' : 'winter';
    if (season !== 'autumn') {
      var img = pic.querySelector('img');
      Array.prototype.forEach.call(pic.querySelectorAll('source'), function (src) { src.srcset = src.srcset.split('autumn').join(season); });
      if (img) img.src = img.src.split('autumn').join(season);
    }
  }

  // 冬の絵(face8)は 12〜2月だけ。ほかの月は団子の絵(face1)に替える
  var wp = document.querySelector('[data-hero-winter]');
  if (wp) {
    var wm = new Date().getMonth() + 1;
    if (wm >= 3 && wm <= 11) {
      Array.prototype.forEach.call(wp.querySelectorAll('source'), function (src) { src.srcset = src.srcset.split('face8').join('face1'); });
      var wi = wp.querySelector('img');
      if (wi) { wi.src = wi.src.split('face8').join('face1'); wi.alt = 'A traveler smiling with freshly grilled mitarashi dango on a shrine approach'; }
    }
  }

  // 英語以外の版:スポットの名前をその言語の名前に替える(Wikidata のラベル。無いものは英語のまま)
  var lang = (document.documentElement.lang || 'en').toLowerCase();
  var wl = lang === 'zh-hant' ? 'zh-hant|zh-tw|zh' : lang === 'zh-cn' ? 'zh-cn|zh-hans|zh' : lang;
  var labelEls = lang === 'en' ? [] : Array.prototype.slice.call(document.querySelectorAll('[data-label]'));
  if (labelEls.length) {
    var ids = labelEls.map(function (e) { return e.getAttribute('data-label'); }).filter(function (q, i, a) { return a.indexOf(q) === i; });
    for (var i = 0; i < ids.length; i += 50) {
      (function (chunk) {
        fetch('https://www.wikidata.org/w/api.php?action=wbgetentities&props=labels&format=json&origin=*&languages=' + encodeURIComponent(wl) + '&ids=' + chunk.join('|'))
          .then(function (res) { return res.json(); })
          .then(function (d) {
            labelEls.forEach(function (e) {
              var en = d.entities && d.entities[e.getAttribute('data-label')];
              if (!en || !en.labels) return;
              var langs = wl.split('|');
              for (var k = 0; k < langs.length; k++) { if (en.labels[langs[k]]) { e.textContent = en.labels[langs[k]].value; break; } }
            });
          }).catch(function () {});
      })(ids.slice(i, i + 50));
    }
  }

  // 写真
  if (!window.SpotPhotos) return;
  var els = Array.prototype.slice.call(document.querySelectorAll('[data-q]')).filter(function (e) { return e.getAttribute('data-q'); });
  if (!els.length) return;
  // Keep the first screen free of photo requests. Preserve the credit list
  // and use the original eager path where observers are not supported.
  var pending = new WeakMap();
  var observer = typeof IntersectionObserver === 'function' && document.querySelector('.ed-hero')
    ? new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var node = entry.target, load = pending.get(node);
        observer.unobserve(node);
        pending.delete(node);
        if (load) load();
      });
    }, { rootMargin: '240px 0px' }) : null;
  function near(node, load) {
    if (!observer) return load();
    pending.set(node, load);
    observer.observe(node);
  }
  var started = false;
  function startPhotos() {
    if (started) return;
    started = true;
    if (observer) observer.disconnect();
    var qs = els.map(function (e) { return e.getAttribute('data-q'); });
    window.SpotPhotos.lookup(qs).then(function (res) {
      var used = {};
      // 読み込みが終わってから入れる(途中で上だけ見える・白く欠けるのを防ぐ)
      function show(src, done, fallback) {
        var im = new Image();
        im.onload = function () { done('url("' + src.replace(/"/g, '%22') + '")'); };
        im.onerror = function () { if (fallback && fallback !== src) show(fallback, done); };
        im.src = src;
      }
      els.forEach(function (e) {
        var info = res[e.getAttribute('data-q')];
        if (!info) return;
        near(e, function () {
          var slot = e.querySelector('.ed-thumb');
          if (slot) {
            // カードの小さな写真は 330px の縮小版(軽い)。出せなければ元の大きさ
            show(info.thumb.replace(/\/\d+px-/, '/330px-'), function (u) { slot.style.backgroundImage = u; slot.classList.add('ed-loaded'); }, info.thumb);
          } else {
            show(info.thumb, function (u) { e.style.setProperty('--bg', u); });
          }
        });
        used[info.page] = info;
      });
      var box = document.querySelector('[data-credits]');
      var list = Object.keys(used);
      if (!box || !list.length) return;
      box.append(({ ko: '사진', 'zh-hant': '照片', 'zh-cn': '照片', fr: 'Photos', es: 'Fotos' }[lang] || 'Photos') + ' (Wikimedia Commons): ');
      list.forEach(function (page, i) {
        var a = document.createElement('a');
        a.href = page; a.target = '_blank'; a.rel = 'noopener noreferrer';
        a.textContent = used[page].artist + ' (' + used[page].license + ')';
        if (i) box.append(' · ');
        box.append(a);
      });
      box.hidden = false;
    });
  }
  if (observer) els.forEach(function (e) { near(e, startPhotos); });
  else startPhotos();
})();
