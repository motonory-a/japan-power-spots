"""Offline checks from the repository root. Also works after the spring additions."""
from pathlib import Path
import re
from xml.etree import ElementTree

root = 'https://motonory-a.github.io/japan-power-spots/season/'
urls = [node.text for node in ElementTree.parse('sitemap.xml').findall('.//{*}loc')]
assert urls.count(root) == 1 and 'season/' in Path('index.html').read_text()
index = Path('season/index.html').read_text()
names = {f'2027-{i:02}.html' for i in [*range(1, 9), 16]}
descriptions = set()
for name in names:
    article = Path('season', name).read_text()
    assert urls.count(root + name) == 1 and f'href="{name}"' in index, name
    assert f'rel="canonical" href="{root + name}"' in article, name
    assert 'G-CX2WH9VGQ5' in article and 'noindex' not in article, name
    desc = re.findall(r'<meta (?:name="description"|property="og:description") content="([^"]+)"', article)
    assert len(desc) == 2 and desc[0] == desc[1] and desc[0] not in descriptions, name
    descriptions.add(desc[0])
    links = set(re.findall(r'href="(2027-\d+.html)"', article))
    assert len(links) >= 2 and links <= names - {name}, name
print('9 articles, 18 related links, 10 sitemap entries OK')
