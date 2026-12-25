"""python3 scripts/test_food_pack.py。実際の翻訳を保存せず番号だけで試す。"""
import json
import tempfile
import unittest
from pathlib import Path
from check_food_pack import catalog, read_pack, HELD, LANGS


class Pack(unittest.TestCase):
    def test_input(self):
        shops = catalog()
        with tempfile.TemporaryDirectory() as d:
            folder = Path(d)
            for lang in LANGS:
                rows = []
                for n, shop in sorted(shops.items()):
                    if n > 300:
                        continue
                    fields = dict.fromkeys(('intro', 'dish', 'description', 'name', 'name_basis',
                                            'name_gloss', 'note'), str(n))
                    rows.append(dict(no=n, lang=lang, spot_id=shop['spot_id'], name_ja=shop['name'],
                                     url=shop['url'], far=bool(shop.get('far')), fields=fields,
                                     review='hold' if n in HELD else 'candidate'))
                file = folder / (lang + '.jsonl')
                file.write_text(''.join(json.dumps(r) + '\n' for r in rows))
            self.assertEqual(288 * 5, len(read_pack(folder, shops)))
            for change in [dict(no=2), dict(no=319), dict(spot_id='?'), dict(name_ja='?'),
                           dict(url='?'), dict(lang='?'), dict(fields={}),
                           dict(fields=dict(rows[0]['fields'], intro=' '))]:
                with self.subTest(change=change), self.assertRaises(ValueError):
                    file.write_text(json.dumps({**rows[0], **change}) + '\n' +
                                    ''.join(json.dumps(r) + '\n' for r in rows[1:]))
                    read_pack(folder, shops)
            with self.assertRaises(ValueError):
                file.write_text(''.join(json.dumps(r) + '\n' for r in rows[1:]))
                read_pack(folder, shops)
            with self.assertRaises(ValueError):
                file.write_text(''.join(json.dumps(dict(r, review='candidate')) + '\n' for r in rows))
                read_pack(folder, shops)


if __name__ == '__main__':
    unittest.main()
