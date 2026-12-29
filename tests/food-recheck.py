"""Synthetic state, building, URL, move and use cases. No network."""
import sys,collections,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
import build_food_nearby as b

def runpair(delta,old,new=None):
    def item(i,d,t):
        return [i,'meal',{'name':'架空屋',**t},35+d,135]
    return set(b.nearby([['s','test','01',35,135,'']],[item('n1',0,old),item('w2',delta,new or {})],collections.Counter()))

class Test(unittest.TestCase):
    def test_state(self):
        for t in ({'opening_hours':'閉店'},{'opening_hours':'“ 休 業 中 ”'},
                  {'status':'closed'},{'wheelchair:description':'閉業しています'},
                  {'fixme':'移転したか確認'},{'demolished:building':'yes'},
                  *({'building':v} for v in ['collapsed','construction','ruins'])):
            with self.subTest(t=t): self.assertTrue(b.closed(t))

    def test_normal(self):
        for v in ['Mo off','Mo closed','午後に閉店','水曜休業','毎週日曜日は休業','売切次第営業終了','午後5時に閉店','15:00閉店']:
            with self.subTest(v=v):
                self.assertFalse(b.closed(dict(opening_hours=v,note=v)))
        self.assertFalse(b.closed({'note':'Shutter may be closed before restaurant hours.'}))
        self.assertFalse(b.closed({'name':'グリーンプラネットカフェ'}))
        self.assertTrue(b.closed({'name':'架空茶屋;架空食堂'}))
        self.assertFalse(b.closed({'name':'毎日解体','was:amenity':'cafe','amenity':'cafe'}))

    def test_near(self):
        for t in [{'opening_hours':'24/7 closed'},{'name:ja':'架空屋（移転）'},{'disused':'yes'},{'status':'closed'}]:
            with self.subTest(t=t):
                self.assertFalse(runpair(.00006,t))
                self.assertFalse(runpair(.000107,t))
                self.assertEqual(runpair(.000109,t),{'w2'})
                self.assertEqual(runpair(.00006,dict(t,level='1'),dict(level='2')),{'w2'})
                self.assertEqual(runpair(.00006,dict(t,end_date='2023'),dict(start_date='2024')),{'w2'})

    def test_uses(self):
        for t in [{'amenity':'parking','shop':'deli'},{'name':'架空屋駐輪場'},
                  {'amenity':'social_facility','shop':'bakery'},{'name':'釣具店'},
                  {'building':'house'},{'shop':'photo','amenity':'cafe'}]:
            with self.subTest(t=t):self.assertTrue(b.closed(t))
        self.assertFalse(b.closed({'name':'架空屋 病院前店','amenity':'cafe'}))

    def test_url(self):
        for h in ('FaVy.JP','foodre.jp','a.b.FOODRE.JP.','x.favy.jp','lit.link','jbplt.jp'):
            with self.subTest(h=h): self.assertTrue(b.media_host(h))
        self.assertFalse(b.media_host('notfoodre.jp'))

if __name__=='__main__':unittest.main()
