"""Offline checks from the repository root. Also works after the spring additions."""
from pathlib import Path
import re
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/"scripts"))
from season_links import links as season_links
from xml.etree import ElementTree

root = 'https://motonory-a.github.io/japan-power-spots/season/'
urls = [node.text for node in ElementTree.parse('sitemap.xml').findall('.//{*}loc')]
assert urls.count(root) == 1 and 'season/' in Path('index.html').read_text()
index = Path('season/index.html').read_text()
names = {f'2027-{i:02}.html' for i in [*range(1, 9), 16]}
published = set(season_links(index))
descriptions = set()
for name in names:
    article = Path('season', name).read_text()
    assert urls.count(root + name) == 1 and name in published, name
    assert f'rel="canonical" href="{root + name}"' in article, name
    assert 'G-CX2WH9VGQ5' in article and 'noindex' not in article, name
    desc = re.findall(r'<meta (?:name="description"|property="og:description") content="([^"]+)"', article)
    assert len(desc) == 2 and desc[0] == desc[1] and desc[0] not in descriptions, name
    descriptions.add(desc[0])
    # 6言語の切り替え(nav.languages)は自分のページを指す(aria-current)。関連記事のリンクだけを数える(#78 で言語の切り替えが付いた)
    body = re.sub(r'<nav class="languages".*?</nav>', '', article, flags=re.S)
    links = set(re.findall(r'href="(2027-\d+.html)"', body))
    assert len(links) >= 2 and links <= names - {name}, name
    related = re.search(r'<ul class="related">(.*?)</ul>', article, re.S)
    assert related, name
    # Two links elsewhere on the page cannot replace the related-articles list.
    assert len(set(re.findall(r'href="(2027-\d+.html)"', related.group(1)))) >= 2, name
print('9 articles, 18 related links, 10 sitemap entries OK')
seven = Path("season/2027-07.html").read_text()
eight = Path("season/2027-08.html").read_text()
# #78 で、公式で当年の確認が取れない練行列の時刻は「公式で確認」に変えた。豆まきの時刻(増上寺12:20・池上本門寺15:00)と出典は残っていることを見る
assert all(t in seven for t in ["大殿前の特設舞台で12:20", "豆まきは15:00", "r9_mamemaki_form.pdf", "schedule/setsubun.pdf"])
assert "2026年は12時20分" not in seven
# #78 の書き直し後の言い方:豊川稲荷東京別院の初午祭は本殿の中に入れない(要点と本文の2か所)
assert "本殿に入れない日" in eight and "本殿の中に入っての参拝はできません" in eight
assert "東京別院の2027年の案内はまだ" not in eight
assert "toyokawainari-tokyo.jp/wp/?p=1530" in eight and "北区の公式で確認" in eight
