# めし娘の「地元で評判の名店10選」(meshimusume369/data/meiten.js)を、パワスポのグルメ図鑑の料理に付ける(2026-12-16 代表の決定)
# 使い方: python3 scripts/build_meshi_shops.py ../meshimusume369   (先に build_meshi_photos.py で対応表を作っておく)
# 名店10選は順位なし。実在・営業中を公式・自治体・観光協会のページで確かめた店だけが載っている(めし娘側の決まり)。
# open の日より前は表示しない(画面側で日付を見る)。
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..')
MESHI = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, '..', 'meshimusume369'))
src = os.path.join(MESHI, 'data/meiten.js')
meiten = json.loads(subprocess.run(['node', '-e', 'global.window={};require(process.argv[1]);process.stdout.write(JSON.stringify(window.MEITEN||{}))', src],
                                   capture_output=True, text=True, check=True).stdout)
mp = json.load(open(os.path.join(HERE, 'meshi_photos_map.json'), encoding='utf-8'))
by_n = {str(n): name for name, n in mp.items()}
out = {}
for n, m in meiten.items():
    name = by_n.get(str(n))
    if not name or not m.get('shops'): continue
    out[name] = {k: m[k] for k in ('open', 'asof', 'src', 'lead', 'shops') if k in m}
with open(os.path.join(ROOT, 'data/meshi-shops.js'), 'w', encoding='utf-8') as fp:
    fp.write('/* 自動生成：scripts/build_meshi_shops.py(元データ めし娘 data/meiten.js)\n   料理名 → 地元で評判の名店(順位なし)。open の日から表示 */\n')
    fp.write('window.MESHI_SHOPS = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(out), 'dishes with local shops')
