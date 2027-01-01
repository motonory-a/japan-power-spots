/*
 * 入力内容の保存（ニックネームごと）
 *  ・保存先はこの端末のブラウザの中（localStorage）だけ。サーバーへは送らない。
 *  ・保存する項目：ニックネーム・生年月日・都道府県・住所の文字・くわしい出発地（緯度経度）・願い・交通手段・所要時間・一緒に行く人（関係と生年月日）
 *  ・ブラウザの設定で保存できない場合は、何もしない（画面の機能はそのまま使える）。
 */
(function (root) {
  'use strict';

  var KEY = 'jps.profiles.v1';
  var $ = function (id) { return document.getElementById(id); };
  var store = null;

  function load() {
    try {
      var raw = root.localStorage.getItem(KEY);
      var d = raw ? JSON.parse(raw) : null;
      return d && Array.isArray(d.list) ? d : { list: [], lastId: null };
    } catch (e) { return null; }
  }
  function save(d) {
    try { root.localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch (e) { return false; }
  }
  function available() {
    try { var k = KEY + '.test'; root.localStorage.setItem(k, '1'); root.localStorage.removeItem(k); return true; } catch (e) { return false; }
  }
  function newId() { return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  function el(tag, text) { var e = document.createElement(tag); if (text != null) e.textContent = text; return e; }

  function renderSelect(selectedId) {
    var sel = $('profile-select');
    sel.replaceChildren();
    var o0 = el('option', '新しく入力する'); o0.value = ''; sel.append(o0);
    store.list.slice().sort(function (a, b) { return (b.updatedAt || 0) - (a.updatedAt || 0); }).forEach(function (p) {
      var o = el('option', p.nickname + '（' + p.birthday.replace(/-/g, '/') + '）');
      o.value = p.id;
      sel.append(o);
    });
    sel.value = selectedId || '';
    $('profile-delete').hidden = !sel.value;
    $('again').hidden = !sel.value;
    $('profile-box').classList.toggle('has-profiles', store.list.length > 0);
    $('profile-clear-all').hidden = store.list.length === 0;
  }

  function setChecked(name, values) {
    document.querySelectorAll('input[name=' + name + ']').forEach(function (c) { c.checked = values.indexOf(c.value) !== -1; });
    var any = document.querySelector('input[name=wish]');
    if (any) any.dispatchEvent(new Event('change', { bubbles: true }));
  }

  // 保存した内容を入力欄に入れる
  function apply(p) {
    $('nickname').value = p.nickname || '';
    $('birthday').value = p.birthday || '';
    if (root.BirthdayInput) root.BirthdayInput.sync();
    $('home').value = p.home || '';
    $('home').dispatchEvent(new Event('change'));
    $('address').value = p.address || '';
    if (p.origin && root.OriginPicker) root.OriginPicker.restore(p.origin); else if (root.OriginPicker) root.OriginPicker.clear();
    if (p.wishes) setChecked('wish', p.wishes);
    if (p.mode) { var r = document.querySelector('input[name=mode][value="' + p.mode + '"]'); if (r) r.checked = true; }
    if (p.limit != null) $('time-limit').value = p.limit;
    if (root.Companions) root.Companions.set(p.companions || []);
  }

  function clearForm() {
    $('nickname').value = '';
    $('birthday').value = '';
    if (root.BirthdayInput) root.BirthdayInput.sync();
    $('home').value = '';
    $('home').dispatchEvent(new Event('change'));
    $('address').value = '';
    if (root.OriginPicker) root.OriginPicker.clear();
    setChecked('wish', []);
    if (root.Companions) root.Companions.set([]);
  }

  function msg(text) {
    var m = $('profile-msg');
    m.textContent = text || '';
    m.hidden = !text;
  }

  // 診断ボタンを押したときに呼ぶ
  function remember() {
    if (!store || !$('save-input').checked) return;
    var origin = root.OriginPicker ? root.OriginPicker.current() : null;
    var nick = $('nickname').value.trim() || 'わたし';
    var p = {
      nickname: nick,
      birthday: $('birthday').value,
      home: $('home').value,
      address: $('address').value.trim(),
      origin: origin && origin.precise ? { lat: origin.lat, lon: origin.lon, label: origin.label, source: origin.source } : null,
      wishes: Array.from(document.querySelectorAll('input[name=wish]:checked')).map(function (c) { return c.value; }),
      mode: (document.querySelector('input[name=mode]:checked') || {}).value || 'transit',
      limit: $('time-limit').value,
      companions: root.Companions ? root.Companions.get() : [],
      updatedAt: Date.now()
    };
    // 同じニックネームがあれば上書き
    var cur = store.list.find(function (x) { return x.nickname === nick; });
    if (cur) { p.id = cur.id; Object.assign(cur, p); } else { p.id = newId(); store.list.push(p); }
    store.lastId = p.id;
    if (save(store)) {
      $('undo-remove').hidden = true;
      $('nickname').value = nick;
      renderSelect(p.id);
      msg('「' + nick + '」として、この端末に保存しました。');
    }
  }

  function init() {
    if (!available()) { $('profile-box').hidden = true; $('save-row').hidden = true; return; }
    store = load() || { list: [], lastId: null };
    var last = store.list.find(function (x) { return x.id === store.lastId; });
    renderSelect(last ? last.id : '');
    if (last) { apply(last); msg('前回の入力（' + last.nickname + '）を読み込みました。'); }

    $('profile-select').addEventListener('change', function () {
      var p = store.list.find(function (x) { return x.id === $('profile-select').value; });
      if (p) { apply(p); store.lastId = p.id; save(store); msg('「' + p.nickname + '」の内容を読み込みました。'); }
      else { clearForm(); msg(''); }
      $('profile-delete').hidden = !p;
      $('again').hidden = !p;
    });
    var previous, after;
    function removeSaved(next, label) {
      if (!root.confirm(label + 'を削除しますか？')) return false;
      if (!save(next)) { msg('削除できませんでした。'); return false; }
      previous = store;
      store = next;
      after = JSON.stringify(next.list);
      $('undo-remove').hidden = false;
      return true;
    }
    $('undo-remove').addEventListener('click', function () {
      var fresh = load();
      if (!previous || !fresh || JSON.stringify(fresh.list) !== after || !save(previous)) {
        msg('保存内容をご確認ください。元に戻せませんでした。'); return;
      }
      store = previous;
      previous = null;
      renderSelect(store.lastId);
      var restored = store.list.find(function (x) { return x.id === store.lastId; });
      if (restored) apply(restored);
      $('undo-remove').hidden = true;
      msg('削除を取り消しました。');
    });
    $('profile-delete').addEventListener('click', function () {
      var id = $('profile-select').value;
      var p = store.list.find(function (x) { return x.id === id; });
      if (!p) return;
      if (!removeSaved({ list: store.list.filter(function (x) { return x.id !== id; }), lastId: null }, '「' + p.nickname + '」の入力1件')) return;
      clearForm();
      renderSelect('');
      msg('「' + p.nickname + '」を削除しました。');
    });
    $('profile-clear-all').addEventListener('click', function () {
      if (!removeSaved({ list: [], lastId: null }, '保存した全' + store.list.length + '件（' + store.list.map(function (x) { return x.nickname; }).join('、') + '）')) return;
      clearForm();
      renderSelect('');
      msg('この端末に保存した内容をすべて消しました。');
    });
  }

  // 保存した人の一覧（一緒に行く人を選ぶときに使う）
  function list() {
    var d = store || load();
    return d ? d.list.map(function (p) { return { nickname: p.nickname, birthday: p.birthday }; }) : [];
  }

  root.Profiles = { init: init, remember: remember, list: list, KEY: KEY };
})(this);
