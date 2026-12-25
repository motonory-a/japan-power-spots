"""Regenerate in isolation so no tracked pages or publication dates are changed."""
from pathlib import Path
from tempfile import TemporaryDirectory
from shutil import copytree, copy2
from subprocess import run
from collections import Counter
from xml.etree import ElementTree as ET

root = Path(__file__).resolve().parents[1]
base = 'https://motonory-a.github.io/japan-power-spots/season/'
expected = Counter([base] + [base + f'2027-{n:02}.html' for n in (*range(1, 9), 16)])

def urls(path):
    return Counter(x.text for x in ET.parse(path).findall('.//{*}loc'))

with TemporaryDirectory() as tmp:
    work = Path(tmp)
    for name in ['scripts', 'data', 'assets/js', 'season']:
        copytree(root/name, work/name)
    (work/'en').mkdir()
    for name in ['i18n-en.js', 'pool-en.js']:
        copy2(root/'en'/name, work/'en'/name)
    old = urls(root/'sitemap.xml')
    for i in range(1, 4):
        run(['node', 'scripts/build_en_pages.js'], cwd=work, check=True)
        current = urls(work/'sitemap.xml')
        actual = Counter({u:n for u,n in current.items() if u.startswith(base)})
        assert not expected - actual and all(n == 1 for n in actual.values()), (i, actual)
        assert not old - current, (i, old-current)
        if i > 1:
            assert current == previous
        previous = current
        print(i, 'season', sum(actual.values()), 'all', sum(current.values()))
