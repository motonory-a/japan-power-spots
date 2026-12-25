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
        self.inert = 0

    def handle_starttag(self, tag, attrs):
        if tag in ('template','textarea','title'):
            self.inert += 1
        if tag != 'a' or self.inert:
            return
        href = next((v for k,v in attrs if k == 'href'), None)
        match = re.fullmatch(r'(?:\./)?([0-9]{4}-[0-9]{2}\.html)', (href or '').strip())
        if match:
            self.names[match[1]] = None

    def handle_endtag(self, tag):
        if tag in ('template','textarea','title') and self.inert:
            self.inert -= 1

def links(html):
    parser = SeasonLinks()
    parser.feed(html)
    parser.close()
    return list(parser.names)

if __name__ == '__main__':
    print(json.dumps(links(Path(sys.argv[1]).read_text(encoding='utf-8'))))
