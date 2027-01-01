import json
import unittest
from candidates116 import DATA, verify


class CalendarTest(unittest.TestCase):
    def test_wrong_year(self):
        for day in ['2026-12-28', '2027-01-01']:
            with self.subTest(day=day):
                rows = [json.loads(line) for line in DATA.read_text().splitlines()]
                row = next(row for row in rows if day in row['special'])
                wrong = str(int(day[:4]) - 1) + day[4:]
                row['special'] = {wrong if k == day else k: v for k, v in row['special'].items()}
                with self.assertRaises(ValueError):
                    verify(rows)


if __name__ == '__main__':
    unittest.main()
