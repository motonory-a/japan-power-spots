"""Wikimedia Commons entries before the catalog's illustration overrides."""
import hashlib
import urllib.parse

from food_photos_src import P
from gourmet_src import NEW


def commons_photo(key):
    # Keep the same priority as the catalog when a dish occurs in both sources.
    filename, author, license_name = P[key] if key in P else NEW[key]
    name = filename.replace(' ', '_')
    digest = hashlib.md5(name.encode('utf-8')).hexdigest()
    escaped = urllib.parse.quote(name)
    base = 'https://upload.wikimedia.org/wikipedia/commons/thumb/'
    thumbnail = f'{base}{digest[0]}/{digest[:2]}/{escaped}/250px-{escaped}'
    return [thumbnail, 'https://commons.wikimedia.org/wiki/File:' + escaped, author, license_name]


def commons_photos():
    return {key: commons_photo(key) for key in {**P, **NEW}}
