#!/usr/bin/env python3
"""簡体字版のもとファイルを、繁體中文版から作る(2026-11-30〜)。
  python3 scripts/make_zh_cn.py      ※ pip install opencc-python-reimplemented が要る(手元で動かす)
作るもの:
  data/editions/zh-cn.json   見せ方の設定(繁體中文版を簡体字に。中国本土向けの差分は ZHCN_OVERRIDE)
  scripts/i18n/zh-cn.js      画面の文言
  zh-cn/i18n.js              ブラウザ用の文言(ページが読む)
  data/gourmet-zh-cn.js      料理名
  data/zh-cn-extra.js        参拝のあとの一品・近くのお店の簡体字訳(build_edition.js が重ねる)
変換は OpenCC の tw2sp(台湾の言い回し→大陸の言い回し)。そのあと FIX で個別に直す。
繁體中文版の訳を直したら、これを動かし直す。中国本土向けに足した文言は ZHCN_OVERRIDE に書く(変換で消えない)。
"""
import json, os, re, subprocess
from opencc import OpenCC
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
cc = OpenCC('tw2sp')
FIX = [  # 変換後の個別の直し(大陸での言い方)
    ('新版繁体中文预览', '新版简体中文预览'),
    ('的繁体中文版', '的简体中文版'),
]
def cv(s):
    s = cc.convert(s)
    for a, b in FIX: s = s.replace(a, b)
    return s
def walk(o):
    if isinstance(o, str):
        return o if re.match(r'^(https?:|Q\d+$|[a-z0-9_\-/.]+$)', o) else cv(o)
    if isinstance(o, list): return [walk(x) for x in o]
    if isinstance(o, dict): return {k: walk(v) for k, v in o.items()}
    return o
P = lambda p: os.path.join(ROOT, p)

# 中国本土向けに足す・変える文言(繁體中文版にはないもの)
ZHCN_OVERRIDE = {
    '_note': '简体字版の設定(アッキー決定 2026-11-30:中国本土への宣伝はしない。日本に来ている中国語の旅行者・シンガポール・マレーシアなど向けに簡体字のページだけ作る)。scripts/make_zh_cn.py が zh.json から作る。直接直さず、make_zh_cn.py の ZHCN_OVERRIDE を直す。',
    'lang': 'zh-cn', 'live': False, 'locale': 'zh_CN',
    'siteName': '日本能量景点之旅',
    'amap': False,  # True にすると道順・地図を高德地图で開く(中国本土向けの仕組み。2026-11-30 中国本土向けをやめたので切ってある)
}
T_OVERRIDE = {
    'amapGo': '高德地图导航', 'amapMap': '高德地图', 'gmapAlt': 'Google 地图',
}

# 1) 見せ方の設定
zh = json.load(open(P('data/editions/zh.json'), encoding='utf-8'))
cn = walk(zh)
cn.update(ZHCN_OVERRIDE)
cn['t'].update(T_OVERRIDE)
json.dump(cn, open(P('data/editions/zh-cn.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

# 2) 画面の文言(i18n)
src = open(P('scripts/i18n/zh.js'), encoding='utf-8').read()
out = cv(src)
out = out.replace("htmlLang: 'zh-Hant'", "htmlLang: 'zh-CN'").replace("ogLocale: 'zh_TW'", "ogLocale: 'zh_CN'")
out = out.replace("locale: 'zh-TW'", "locale: 'zh-CN'").replace("wdLangs: ['zh-tw', 'zh-hant', 'zh-hk', 'zh']", "wdLangs: ['zh-cn', 'zh-hans', 'zh-sg', 'zh']")
out = '/* 自動生成:scripts/make_zh_cn.py(scripts/i18n/zh.js を簡体字に)。直接直さない */\n' + out.split('\n', 1)[1]
open(P('scripts/i18n/zh-cn.js'), 'w', encoding='utf-8').write(out)
# ブラウザ用(zh/i18n.js と同じ形)
br = cv(open(P('zh/i18n.js'), encoding='utf-8').read())
br = br.replace('"lang":"zh"', '"lang":"zh-cn"').replace('"locale":"zh-TW"', '"locale":"zh-CN"').replace('"wdLangs":["zh-tw","zh-hant","zh-hk","zh"]', '"wdLangs":["zh-cn","zh-hans","zh-sg","zh"]')
br = br.replace('scripts/i18n/zh.js', 'scripts/make_zh_cn.py')
os.makedirs(P('zh-cn'), exist_ok=True)
open(P('zh-cn/i18n.js'), 'w', encoding='utf-8').write(br)

# ひな形(作り直す前のトップ。診断・旅程などの欄をここから取る)
tp = cv(open(P('scripts/i18n/base-zh-index.html'), encoding='utf-8').read()).replace('<html lang="zh-Hant">', '<html lang="zh-CN">')
open(P('scripts/i18n/base-zh-cn-index.html'), 'w', encoding='utf-8').write(tp)

# 3) 料理名
open(P('data/gourmet-zh-cn.js'), 'w', encoding='utf-8').write(cv(open(P('data/gourmet-zh.js'), encoding='utf-8').read()))

# 4) 参拝のあとの一品・近くのお店
js = lambda p: json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(require(process.argv[1])))', P(p)]))
mz = js('data/monzen.js'); nb = js('data/nearby.js')
extra = {
    'monzen': {m['ja']: walk(m['t']['zh']) for m in mz['items'] if 'zh' in (m.get('t') or {})},
    'nearby': {s['ja']: walk(s['t']['zh']) for L in nb['spots'].values() for s in L if 'zh' in (s.get('t') or {})},
    'nearbyUI': walk(nb.get('ui', {}).get('zh', {})),
}
extra['nearbyUI'].setdefault('caps', {})
open(P('data/zh-cn-extra.js'), 'w', encoding='utf-8').write(
    '/* 自動生成:scripts/make_zh_cn.py。参拝のあとの一品(monzen、キーは ja)・近くのお店(nearby、キーは店名)の簡体字 */\nvar ZHCN_EXTRA = ' + json.dumps(extra, ensure_ascii=False) + ';\nif (typeof module !== "undefined") module.exports = ZHCN_EXTRA;\n')
print('ok: edition, i18n, gourmet, extra(monzen %d, nearby %d)' % (len(extra['monzen']), len(extra['nearby'])))
