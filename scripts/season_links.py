"""Read only published article anchors, using Python's standard HTML parser."""
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import sys

class SeasonLinks(HTMLParser):
    def __init__(self):
        super().__init__()
        self.names = {}
        self.locales = {}
        self.inert = 0

    def handle_starttag(self, tag, attrs):
        if tag in ('template','textarea','title'):
            self.inert += 1
        if tag != 'a' or self.inert:
            return
        href = next((v for k,v in attrs if k == 'href'), None)
        match = re.fullmatch(r'(?:\./)?([0-9]{4}-[0-9]{2}\.html)', (href or '').strip())
        index = re.fullmatch(r'(en|zh|ko|fr|es)/index\.html', href or '')
        if index:
            self.locales[index[1]] = None
        if match:
            self.names[match[1]] = None

    def handle_endtag(self, tag):
        if tag in ('template','textarea','title') and self.inert:
            self.inert -= 1

def parse(html):
    parser = SeasonLinks()
    parser.feed(html)
    parser.close()
    return parser


def links(html):
    return list(parse(html).names)


def published(index):
    source = parse(index.read_text(encoding='utf-8'))
    names = list(source.names)
    for locale in source.locales:
        folder = index.parent / locale
        local = links((folder / 'index.html').read_text(encoding='utf-8'))
        names.append(f'{locale}/index.html')
        # A translation is public only when both listings include the article.
        names.extend(f'{locale}/{name}' for name in local if name in source.names)
    return names


if __name__ == '__main__':
    print(json.dumps(published(Path(sys.argv[1]))))
