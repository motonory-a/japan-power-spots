# data/food-photos.js を作る（写真のURLは Commons の規則で組み立てる）
import hashlib, json, os, sys, urllib.parse
sys.path.insert(0, os.path.dirname(__file__))
from food_photos_src import P
from gourmet_src import G, NEW
P = {**P, **{k: v for k, v in NEW.items() if k not in P}}
SMALL = set()  # 元画像が小さく縮小版がないもの
def url(name, w=250):
    n = name.replace(' ', '_'); h = hashlib.md5(n.encode('utf-8')).hexdigest(); q = urllib.parse.quote(n)
    base = 'https://upload.wikimedia.org/wikipedia/commons/'
    return base + f'{h[0]}/{h[:2]}/{q}' if n in SMALL else base + f'thumb/{h[0]}/{h[:2]}/{q}/{w}px-{q}'
out = {k: [url(f), 'https://commons.wikimedia.org/wiki/File:' + urllib.parse.quote(f.replace(' ', '_')), a, l] for k, (f, a, l) in P.items()}
root = os.path.join(os.path.dirname(__file__), '..')
# めし娘の料理の絵(AIで作ったイメージ)があれば、そちらを使う。5番目の値 1 = イメージ(画面に「イメージ」と出す)
_mp = os.path.join(os.path.dirname(__file__), 'meshi_photos_map.json')
MESHI = json.load(open(_mp, encoding='utf-8')) if os.path.exists(_mp) else {}
for k, n in MESHI.items():
    _f = os.path.join(root, f'assets/img/food/meshi/m{n}.webp')
    if not os.path.exists(_f): continue
    _v = hashlib.md5(open(_f, 'rb').read()).hexdigest()[:8]  # 絵を作り直したら URL も変わり、古い絵が残らない
    out[k] = [f'assets/img/food/meshi/m{n}.webp?v={_v}', 'https://motonory-a.github.io/meshimusume369/', 'めし娘 (Ryuride)', 'AI', 1]
# パワスポ専用に描いた料理の絵(scripts/build_psj_dish_photos.py が作る)。めし娘の絵より優先。これも「イメージ」札つき
_pp = os.path.join(os.path.dirname(__file__), 'psj_photos_map.json')
PSJ = json.load(open(_pp, encoding='utf-8')) if os.path.exists(_pp) else {}
for k, n in PSJ.items():
    _f = os.path.join(root, f'assets/img/food/psj/p{n}.webp')
    if not os.path.exists(_f): continue
    _v = hashlib.md5(open(_f, 'rb').read()).hexdigest()[:8]
    out[k] = [f'assets/img/food/psj/p{n}.webp?v={_v}', 'https://motonory-a.github.io/japan-power-spots/', 'Japan Power Spot Journey (Ryuride)', 'AI', 1]
JS_AFTER = r'''
/* 画像の場所はこのファイルの位置から決める(github.io でも独自ドメインでも、どの階層のページでも同じに動く) */
(function () {
  if (typeof document === 'undefined') return;  // Nodeで読むとき(ページ作成)は何もしない
  var s = document.currentScript && document.currentScript.src, b = s ? s.replace(/data\/food-photos\.js.*$/, '') : '';
  for (var k in FOOD_PHOTOS) { var p = FOOD_PHOTOS[k]; if (p[0].indexOf('assets/') === 0) p[0] = b + p[0]; }
  var st = document.createElement('style');
  st.textContent = '.img-badge{position:absolute;top:6px;right:6px;z-index:2;background:rgba(0,0,0,.55);color:#fff;font-size:10px;line-height:1;padding:3px 6px;border-radius:9px;pointer-events:none;font-weight:600;letter-spacing:.02em}';
  document.head.appendChild(st);
  // AIのイメージ画像に付ける小さな札。lang が日本語なら「イメージ」
  window.foodImgBadge = function (p, lang) {
    if (!p || !p[4]) return null;
    var e = document.createElement('span'); e.className = 'img-badge';
    e.textContent = (!lang || lang === 'ja') ? 'イメージ' : 'AI image'; return e;
  };
})();
'''
with open(os.path.join(root, 'data/food-photos.js'), 'w', encoding='utf-8') as fp:
    fp.write('/* 自動生成：scripts/build_food_photos.py（元データ scripts/food_photos_src.py と scripts/meshi_photos_map.json）\n   食べ物の名前 → [写真URL, 出典ページ, 撮影者, ライセンス, (1=AIのイメージ画像)]（Wikimedia Commons / めし娘） */\n')
    fp.write('var FOOD_PHOTOS = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
    fp.write(JS_AFTER)
print(len(out), 'photos')
# ご当地グルメ図鑑
with open(os.path.join(root, 'data/gourmet.js'), 'w', encoding='utf-8') as fp:
    fp.write('/* 自動生成：scripts/build_food_photos.py（元データ scripts/gourmet_src.py）\n   都道府県 → [[日本語, English, 説明, description], ...] */\n')
    fp.write('var GOURMET = ' + json.dumps({k: [list(x) for x in v] for k, v in G.items()}, ensure_ascii=False, separators=(',', ':')) + ';\n')
n = sum(len(v) for v in G.values()); w = sum(1 for v in G.values() for x in v if x[0] in out)
print(n, 'dishes,', w, 'with photos; missing:', [x[0] for v in G.values() for x in v if x[0] not in out])

# 料理名と説明の訳（中国語・韓国語・フランス語・スペイン語）
import importlib
for lg in ['zh', 'ko', 'fr', 'es']:
    T = importlib.import_module('gourmet_i18n_' + lg).T
    names = [x[0] for v in G.values() for x in v]
    miss = [n for n in names if n not in T]
    if miss: raise SystemExit(lg + ' missing: ' + ', '.join(miss))
    with open(os.path.join(root, 'data/gourmet-' + lg + '.js'), 'w', encoding='utf-8') as fp:
        fp.write('/* 自動生成：scripts/build_food_photos.py（訳は scripts/gourmet_i18n_' + lg + '.py） */\n')
        fp.write('var GOURMET_T = ' + json.dumps({n: list(T[n]) for n in names}, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print(lg, 'ok')
