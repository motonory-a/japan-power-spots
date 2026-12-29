/* 口コミ用:どのページでも「シェア」と「QRコード」を出す(2026-11-29)
 *  ・シェア:スマホの共有画面(LINE・WhatsApp・カカオ・WeChatなど)。使えない端末はリンクのコピー
 *  ・QR:そのページのQRを大きく表示(隣の人に見せて渡す)
 *  ・リンクには ?utm_source=share&utm_medium=friend を付け、アナリティクスでシェアから来た人がわかる
 *  pwa.js が読み込む。文言はページの言語(html lang)で選ぶ */
(function () {
  'use strict';
  if (window.__psjShare) return; window.__psjShare = 1;
  var lang = (document.documentElement.lang || 'en').toLowerCase();
  var k = /^zh/.test(lang) ? 'zh' : (['ja', 'ko', 'fr', 'es'].indexOf(lang.split('-')[0]) >= 0 ? lang.split('-')[0] : 'en');
  var T = {
    en: { share: 'Share', qr: 'QR code', msg: 'Found this for our Japan trip — the shrine and the snack to try after:', copied: 'Link copied', close: 'Close', qrHelp: 'Let your friend scan this with their camera.' },
    ko: { share: '공유', qr: 'QR 코드', msg: '일본 여행 때 가 보자! 신사랑 참배 후에 먹을 명물:', copied: '링크를 복사했어요', close: '닫기', qrHelp: '친구 휴대폰 카메라로 이 코드를 찍게 해 주세요.' },
    zh: { share: '分享', qr: 'QR碼', msg: '日本旅行一起去這裡吧!神社和參拜後必吃的名產:', copied: '已複製連結', close: '關閉', qrHelp: '請朋友用手機相機掃描這個碼。' },
    fr: { share: 'Partager', qr: 'QR code', msg: 'Trouvé pour notre voyage au Japon : le sanctuaire et la douceur à goûter après :', copied: 'Lien copié', close: 'Fermer', qrHelp: "Demandez à votre ami de le scanner avec l'appareil photo." },
    es: { share: 'Compartir', qr: 'Código QR', msg: 'Para nuestro viaje a Japón: el santuario y el bocado que hay que probar después:', copied: 'Enlace copiado', close: 'Cerrar', qrHelp: 'Pide a tu amigo que lo escanee con la cámara.' },
    ja: { share: 'シェア', qr: 'QRコード', msg: '開運パワースポット巡りで見つけたよ:', copied: 'リンクをコピーしました', close: '閉じる', qrHelp: '友だちのスマホのカメラで読み取ってもらってください。' }
  }[k];
  if (k === 'ja' || /\/(app|share)\/(index\.html)?$/.test(location.pathname)) return;
  var root = (document.currentScript && document.currentScript.src || '').replace(/assets\/js\/share-float\.js.*$/, '');
  function ga(n, p) { try { if (typeof gtag === 'function') gtag('event', n, p || {}); } catch (e) {} }
  function link() {
    var u = new URL(location.href);
    ['source', 'utm_source', 'utm_medium', 'utm_campaign'].forEach(function (x) { u.searchParams.delete(x); });
    u.hash = '';
    u.searchParams.set('utm_source', 'share'); u.searchParams.set('utm_medium', 'friend');
    return u.toString();
  }
  function title() { return (document.querySelector('h1') || {}).textContent || document.title; }
  var css = document.createElement('style');
  css.textContent = '.psj-share{position:fixed;right:12px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:900;display:flex;gap:8px;transition:opacity .25s,transform .25s}.psj-share.off{opacity:0;transform:translateY(16px);pointer-events:none}' +
    '.psj-share button{font:600 14px/1 system-ui,-apple-system,sans-serif;border:0;border-radius:999px;padding:11px 14px;background:#4B2D7E;color:#fff;box-shadow:0 3px 12px rgba(0,0,0,.25);display:flex;align-items:center;gap:6px;cursor:pointer}' +
    '.psj-share button.q{background:#fff;color:#4B2D7E}.psj-share svg{width:18px;height:18px}' +
    '.psj-qr{position:fixed;inset:0;z-index:1000;background:rgba(20,10,40,.72);display:flex;align-items:center;justify-content:center;padding:20px}' +
    '.psj-qr div{background:#fff;color:#222;border-radius:18px;padding:20px;max-width:340px;width:100%;text-align:center;font-family:system-ui,sans-serif}' +
    '.psj-qr img{width:100%;max-width:280px;image-rendering:pixelated}.psj-qr p{margin:10px 0;font-size:14px}.psj-qr b{display:block;font-size:15px;margin-bottom:6px}' +
    '.psj-qr button{margin-top:6px;border:0;border-radius:999px;padding:10px 22px;background:#4B2D7E;color:#fff;font-weight:700;font-size:15px}' +
    '.psj-toast{position:fixed;left:50%;bottom:80px;transform:translateX(-50%);background:#222;color:#fff;padding:9px 16px;border-radius:999px;z-index:1001;font:14px system-ui,sans-serif}' +
    'body{padding-bottom:64px}@media print{.psj-share{display:none}}';
  document.head.appendChild(css);
  var bar = document.createElement('div'); bar.className = 'psj-share';
  var ICON_S = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>';
  var ICON_Q = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM20 14v7M14 20h3"/></svg>';
  bar.innerHTML = '<button type="button" class="q" aria-label="' + T.qr + '">' + ICON_Q + '<span>' + T.qr + '</span></button><button type="button" class="s">' + ICON_S + '<span>' + T.share + '</span></button>';
  function toast(t) { var d = document.createElement('div'); d.className = 'psj-toast'; d.textContent = t; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2200); }
  bar.querySelector('.s').onclick = function () {
    var u = link(), text = T.msg + ' ' + title().trim();
    ga('share_click', { page_path: location.pathname, language: k });
    if (navigator.share) { navigator.share({ title: document.title, text: text, url: u }).then(function () { ga('share_done', { page_path: location.pathname }); }).catch(function () {}); return; }
    var full = text + '\n' + u;
    (navigator.clipboard ? navigator.clipboard.writeText(full) : Promise.reject()).then(function () { toast(T.copied); }, function () { window.prompt(T.share, full); });
  };
  function loadQR(cb) {
    if (window.qrcode) return cb();
    var s = document.createElement('script'); s.src = root + 'assets/js/vendor/qrcode.js'; s.onload = cb; document.head.appendChild(s);
  }
  bar.querySelector('.q').onclick = function () {
    ga('share_qr', { page_path: location.pathname, language: k });
    loadQR(function () {
      var q = window.qrcode(0, 'M'); q.addData(link()); q.make();
      var w = document.createElement('div'); w.className = 'psj-qr'; w.setAttribute('role', 'dialog');
      w.innerHTML = '<div><b></b><img alt="QR"><p></p><button type="button"></button></div>';
      w.querySelector('b').textContent = title().trim().slice(0, 60);
      w.querySelector('img').src = q.createDataURL(8, 2);
      w.querySelector('p').textContent = T.qrHelp;
      w.querySelector('button').textContent = T.close;
      w.onclick = function (e) { if (e.target === w || e.target.tagName === 'BUTTON') w.remove(); };
      document.body.appendChild(w);
    });
  };
  // 最初の画面(大きな画像と入口のボタン)にかぶらないよう、少し下に進んでから出す
  var hero;
  function vis() {
    var small = hero && matchMedia('(max-width:700px)').matches;
    // A tall heading can push the last entry below the old 320px scroll threshold.
    bar.classList.toggle('off', (window.scrollY || 0) < 320 ||
      (small && hero.getBoundingClientRect().bottom > bar.getBoundingClientRect().top));
  }
  function mount() {
    hero = document.querySelector('[data-home-flow] .ed-hero');
    document.body.appendChild(bar); vis(); addEventListener('scroll', vis, { passive: true });
    if (hero) {
      addEventListener('resize', vis);
      if (window.ResizeObserver) new ResizeObserver(vis).observe(hero);
    }
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
