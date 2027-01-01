"""FIX-PACK-20. Check named products, dates and cautions in the approved translations."""
import pathlib,json,re
root=pathlib.Path(__file__).resolve().parents[1]
def read(folder):
 out={}
 for p in folder.glob('*.jsonl'):
  for x in map(json.loads,p.open()):
   key=x['no'],x['lang']
   assert key not in out
   out[key]=x
 return out
terms={
81:['gelato|冰淇淋|젤라토|helado','alcohol|alcool|酒精|술','children|兒童|어린이|enfant|menores','driver|駕駛|운전자|conducteur|conductores'],
312:['mixed juice|綜合果汁|믹스 주스|jus de fruits mélangés|zumo mixto','milk|乳|우유|lait|leche','orange|柳橙|오렌지|naranja','banana|香蕉|바나나|banane|plátano','apple|蘋果|사과|pomme|manzana'],
368:['돼지고기'],393:['螃蟹天婦羅','螃蟹刺身'],
311:['29','31','breakfast|早餐|아침|déjeuner|desayuno','2027'],314:['2027','6','7','dinner|晚間|저녁|dîner|cenas'],
326:['26','2027','suspended|暫停|중단|suspendue|suspende'],
75:['dress|服裝|복장|vestimentaire|vestimenta','booking|訂位|예약|réservation|reserva']}
for n in (16,17,19,349):terms[n]=['special menu|特別菜單|특별 메뉴|menu spécial|menú especial','2027','30' if n==349 else '31']
def text(x):return ' '.join(x['fields'].get(k,'') for k in ['intro','dish','description','note'])
def ok(x):return all(re.search(q,text(x),re.I) for q in terms[x['no']])

rows=read(root/'scripts/food_shops/world')
for n in terms:
    langs={368:['ko'],393:['zh-Hant']}.get(n,['en','fr','es','ko','zh-Hant'])
    for lang in langs:
        assert ok(rows[n,lang]), (n,lang)
print('FIX-PACK-20 OK')
