# w5 (2026-12-14〜20) すべてリール(アッキー決定 12/02「フィードは全部リール」・トライアルリールは使わない)
# 事実と出典は ig/w5/sources.md。写真は本人撮影(own)を優先、Commonsは冬至の回だけ。
S = '/home/claude/japan-power-spots/ig/w5/src/'
HZ = '/home/claude/japan-power-spots/ig/own/hanazono-torinoichi-pan.mp4'   # 8秒より後ろだけ使う(0〜8秒は12/1で使用済み)

def P(k, x=0.5): return {'src': S + k + '.jpg', 'x': x}
def V(t, x): return {'src': HZ, 't': t, 'x': x}
def CARD(c): return {'src': S + 'card-' + c + '.jpg', 'x': 0.5}

DATES = {'mon': '12-14', 'tue': '12-15', 'wed': '12-16', 'thu': '12-17', 'fri': '12-18', 'sat': '12-19', 'sun': '12-20'}
# 曜日ごとのテーマ(同じ日の各言語で別の写真・別の話題になるように組んだ)
PLAN = {
 'zh': {'mon': 'C', 'tue': 'A', 'wed': 'B', 'thu': 'I', 'fri': 'G', 'sat': 'D', 'sun': 'E'},
 'ko': {'mon': 'A', 'tue': 'B', 'wed': 'D', 'thu': 'G', 'fri': 'E', 'sat': 'C', 'sun': 'I'},
 'fr': {'mon': 'D', 'tue': 'G', 'wed': 'I', 'thu': 'E', 'fri': 'C', 'sat': 'A', 'sun': 'B'},
 'es': {'mon': 'I', 'tue': 'E', 'wed': 'G', 'thu': 'C', 'fri': 'A', 'sat': 'B', 'sun': 'D'},
 'en': {'wed': 'A', 'thu': 'B', 'fri': 'D', 'sat': 'E', 'sun': 'C'},          # 月・火は別のチャットが予約済み(雷電稲荷・原宿)
 'jp': {'wed': 'F', 'thu': 'D', 'fri': 'B', 'sat': 'G', 'sun': 'A'},
 'st': {'mon': 'S1', 'tue': 'S2', 'wed': 'F', 'thu': 'S3', 'fri': 'S4', 'sat': 'S5', 'sun': 'S6'},
}
TIME = {'en': '22:00', 'zh': '20:00', 'ko': '20:30', 'fr': '18:00', 'es': '18:30', 'jp': '21:30', 'st': '21:00'}
TIME_X = {('jp', 'wed'): '07:30', ('st', 'wed'): '07:00'}   # 天赦日は当日の朝に

# ---------- リールのコマ(言語ごとに写真の順番・切り出しを変える) ----------
# 各コマ: dict(src..., big, small)
R = {}
def r(lang, theme, shots): R[(lang, theme)] = shots
def sh(base, big='', small=''): d = dict(base); d['big'] = big; d['small'] = small; return d

# A 花園神社の酉の市(今年の様子・来年は11月の酉の日)
r('ko', 'A', [sh(V(8.2, 0.30), '일본의 연말 행운 시장?', '도쿄 신주쿠, 하나조노 신사'),
              sh(V(10.2, 0.42), '‘도리노이치(酉の市)’', '11월 ‘닭의 날’에만 열려요'),
              sh(V(12.0, 0.28), '복을 긁어모으는 ‘구마데’', '대나무 갈퀴 모양의 행운 장식'),
              sh(V(9.2, 0.18), '올해 11월의 모습', '내년 11월에 가 보세요')])
r('zh', 'A', [sh(V(10.0, 0.20), '新宿的「酉之市」看過嗎？', '花園神社・今年11月'),
              sh(V(8.4, 0.40), '只在11月的「酉日」舉行', '神社裡擠滿了攤位'),
              sh(V(12.2, 0.36), '招財的「熊手」', '把福氣「耙」進來'),
              sh(V(11.0, 0.24), '明年11月，一起去吧', '影片：嚮導 Akki')])
r('fr', 'A', [sh(V(12.0, 0.22), 'Une foire porte-bonheur à Tokyo ?', 'Sanctuaire Hanazono, Shinjuku'),
              sh(V(9.0, 0.34), 'Le Tori-no-Ichi', 'Seulement les « jours du Coq » de novembre'),
              sh(V(10.6, 0.26), 'On y achète un kumade', 'un râteau pour « ramasser » la chance'),
              sh(V(8.0, 0.44), 'Novembre 2026', 'Filmé par notre guide Akki')])
r('en', 'A', [sh(V(9.4, 0.38), 'A lucky-rake fair in Tokyo?', 'Hanazono Shrine, Shinjuku'),
              sh(V(11.4, 0.20), 'Tori-no-Ichi', "Only on November's Rooster days"),
              sh(V(8.0, 0.26), 'Buy a kumade rake', 'to "rake in" luck for the new year'),
              sh(V(12.6, 0.32), 'This November', 'Filmed by our guide Akki')])
r('jp', 'A', [sh(V(11.0, 0.42), '今年の酉の市、行けましたか？', '新宿・花園神社'),
              sh(V(8.6, 0.24), '11月の「酉の日」だけの市', '境内にずらりと露店'),
              sh(V(12.4, 0.40), '福をかき込む「熊手」', '商売繁盛の縁起物'),
              sh(V(10.0, 0.30), '来年は\n11月の酉の日に', '動画：アッキー（今年11月）')])

# B 花園神社の境内社「芸能浅間神社」
r('zh', 'B', [sh(P('g7935', 0.55), '新宿有座「藝能之神」？', '花園神社境內'),
              sh(P('g7937', 0.40), '「芸能浅間神社」', '供奉木花之佐久夜毘賣'),
              sh(P('g7937', 0.75), '建在小小的「富士塚」上', '很多藝人來這裡參拜'),
              sh(P('g7935', 0.30), '新宿三丁目站\nE2出口附近', '照片：嚮導 Akki')])
r('ko', 'B', [sh(P('g7937', 0.65), '연예인들이 찾는 신사?', '도쿄 신주쿠'),
              sh(P('g7935', 0.50), '‘게이노 센겐 신사(芸能浅間神社)’', '하나조노 신사 경내'),
              sh(P('g7937', 0.25), '작은 ‘후지즈카’ 위에', '고노하나사쿠야히메를 모셔요'),
              sh(P('g7935', 0.70), '신주쿠산초메역 근처', '사진: 가이드 Akki')])
r('fr', 'B', [sh(P('g7935', 0.40), 'Le sanctuaire des artistes ?', 'Shinjuku, Tokyo'),
              sh(P('g7937', 0.55), 'Geinō Sengen-jinja', 'dans l’enceinte du sanctuaire Hanazono'),
              sh(P('g7937', 0.85), 'Sur un petit « Fuji » de pierres', 'dédié à Konohanasakuya-hime'),
              sh(P('g7935', 0.62), 'Des artistes viennent y prier', 'Photos : notre guide Akki')])
r('es', 'B', [sh(P('g7937', 0.50), '¿Un santuario para artistas?', 'Shinjuku, Tokio'),
              sh(P('g7935', 0.45), 'Geino Sengen-jinja', 'dentro del santuario Hanazono'),
              sh(P('g7937', 0.15), 'Sobre un pequeño «monte Fuji»', 'de piedras volcánicas'),
              sh(P('g7935', 0.75), 'Muchos artistas vienen a rezar', 'Fotos: nuestro guía Akki')])
r('en', 'B', [sh(P('g7935', 0.48), 'A shrine for entertainers?', 'Shinjuku, Tokyo'),
              sh(P('g7937', 0.60), 'Geino Sengen Shrine', 'inside Hanazono Shrine'),
              sh(P('g7937', 0.30), 'On a tiny "Mt. Fuji" mound', 'for Konohanasakuya-hime'),
              sh(P('g7935', 0.20), 'Performers come to pray here', 'Photos: our guide Akki')])
r('jp', 'B', [sh(P('g7937', 0.45), '芸能人が\nお参りする神社？', '新宿・花園神社の境内'),
              sh(P('g7935', 0.52), '「芸能浅間神社」', '芸能の神さまとして信仰'),
              sh(P('g7937', 0.80), '小さな富士塚の上に', '木花之佐久夜毘売をまつる'),
              sh(P('g7935', 0.35), '新宿三丁目駅からすぐ', '写真：アッキー')])

# C 千葉神社(妙見本宮・八方除)
r('zh', 'C', [sh(P('c6698', 0.20), '星星的神明在千葉？', '嚮導 Akki 參拜'),
              sh(P('c6695', 0.50), '「千葉神社」', '妙見大人的本宮'),
              sh(P('c6698', 0.45), '以「厄除開運・八方除」\n聞名', '妙見是星星的神明'),
              sh(P('c6701', 0.35), 'JR千葉站\n步行約10分鐘', '照片：Akki（2024年11月）')])
r('ko', 'C', [sh(P('c6695', 0.50), '별의 신을 모신 신사?', '지바현 지바시'),
              sh(P('c6701', 0.20), '‘지바 신사(千葉神社)’', '가이드 Akki가 다녀왔어요'),
              sh(P('c6701', 0.60), '‘묘켄’ 님의 본궁', '액막이・팔방 액막이로 유명'),
              sh(P('c6698', 0.30), 'JR 지바역에서 걸어서 약 10분', '사진: Akki (2024년 11월)')])
r('fr', 'C', [sh(P('c6698', 0.55), 'Un sanctuaire des étoiles ?', 'Chiba, près de Tokyo'),
              sh(P('c6695', 0.45), 'Chiba-jinja', 'sanctuaire principal de Myōken'),
              sh(P('c6698', 0.85), 'Myōken, divinité des étoiles', 'contre le malheur, dans toutes les directions'),
              sh(P('c6701', 0.50), '10 min à pied de la gare JR de Chiba', 'Photos : notre guide Akki')])
r('es', 'C', [sh(P('c6701', 0.40), '¿Un santuario de las estrellas?', 'Chiba, cerca de Tokio'),
              sh(P('c6698', 0.50), 'Chiba-jinja', 'el santuario principal de Myoken'),
              sh(P('c6695', 0.55), 'Myoken, deidad de las estrellas', 'protección «en las ocho direcciones»'),
              sh(P('c6695', 0.25), 'A 10 min a pie de la estación JR Chiba', 'Fotos: nuestro guía Akki')])
r('en', 'C', [sh(P('c6695', 0.52), 'A shrine for the star god?', 'Chiba, near Tokyo'),
              sh(P('c6701', 0.45), 'Chiba Shrine', 'head shrine of Myoken'),
              sh(P('c6698', 0.60), 'Known for protection', '"from all eight directions"'),
              sh(P('c6701', 0.80), '10 min walk from JR Chiba Station', 'Photos: our guide Akki')])

# D 穴八幡宮の一陽来復御守(冬至〜節分)
r('fr', 'D', [sh(P('a8389', 0.50), 'Une amulette qu’on colle au mur ?', 'Anahachiman-gū, Waseda (Tokyo)'),
              sh(P('a8394', 0.38), '« Ichiyō Raifuku »', 'donnée du solstice d’hiver à Setsubun'),
              sh(CARD('verm'), 'Solstice 2026 : 22 décembre', 'début de la distribution'),
              sh(P('a8389', 0.25), 'À coller pile à minuit', 'au solstice, au 31 décembre ou à Setsubun')])
r('ko', 'D', [sh(P('a8394', 0.38), '벽에 붙이는 부적?', '도쿄 와세다, 아나하치만구'),
              sh(P('a8389', 0.40), '‘이치요라이후쿠(一陽来復)’', '동지부터 세쓰분까지만 받을 수 있어요'),
              sh(CARD('plum'), '2026년 동지는 12월 22일', '이날부터 시작'),
              sh(P('a8389', 0.70), '밤 12시 정각에 붙여요', '동지・섣달그믐・세쓰분 중 하루')])
r('zh', 'D', [sh(P('a8389', 0.62), '要貼在牆上的御守？', '東京・早稻田 穴八幡宮'),
              sh(CARD('gold'), '「一陽來復」御守', '只在冬至到節分之間頒發'),
              sh(P('a8394', 0.38), '2026年冬至：12月22日', '從這天開始'),
              sh(P('a8389', 0.30), '要在半夜12點整貼上', '冬至、除夕或節分的那一刻')])
r('es', 'D', [sh(CARD('ochre'), '¿Un amuleto que se pega en la pared?', 'Anahachimangu, Waseda (Tokio)'),
              sh(P('a8389', 0.55), 'Ichiyo Raifuku', 'solo del solsticio de invierno a Setsubun'),
              sh(P('a8394', 0.38), 'Solsticio 2026: 22 de diciembre', 'empieza ese día'),
              sh(P('a8389', 0.35), 'Se pega justo a medianoche', 'en el solsticio, Nochevieja o Setsubun')])
r('en', 'D', [sh(P('a8394', 0.38), 'An amulet you stick on the wall?', 'Anahachimangu, Waseda, Tokyo'),
              sh(P('a8389', 0.45), '"Ichiyo Raifuku"', 'only from the winter solstice to Setsubun'),
              sh(CARD('navy'), 'Winter solstice 2026: Dec 22', 'the day it starts'),
              sh(P('a8389', 0.68), 'Put it up at exactly midnight', 'on the solstice, Dec 31 or Setsubun')])
r('jp', 'D', [sh(P('a8389', 0.48), '冬至からしか、いただけないお守り', '早稲田・穴八幡宮'),
              sh(CARD('verm'), '「一陽来復御守」', '冬至から節分までの頒布'),
              sh(P('a8389', 0.22), '今年の冬至は12月22日', '国立天文台の暦より'),
              sh(P('a8389', 0.78), 'お祀りは夜中の12時ちょうど', '冬至・大晦日・節分のいずれか')])

# E 吉備津彦神社(桃太郎のモデル・朝日の宮)。朝日の文字は朝日の写った写真に、本人の写真は顔が切れない位置で
r('zh', 'E', [sh(P('k7297', 0.50), '桃太郎是真有其人？', '岡山・吉備津彥神社'),
              sh(P('k7280', 0.30), '供奉吉備津彥命', '據說是桃太郎的原型'),
              sh(P('k7280', 0.55), '又稱「朝日之宮」', '夏至的朝陽從鳥居正面升起'),
              sh(P('k7304', 0.98), 'JR備前一宮站\n步行約3分鐘', '嚮導 Akki 參拜（2024年12月）')])
r('ko', 'E', [sh(P('k7280', 0.45), '모모타로의 모델이 모셔진 신사?', '오카야마, 기비쓰히코 신사'),
              sh(P('k7297', 0.55), '기비쓰히코노미코토', '모모타로 이야기의 모델이라고 해요'),
              sh(P('k7280', 0.62), '‘아사히노미야(아침 해의 궁)’', '하짓날 아침 해가 도리이 정면에서'),
              sh(P('k7304', 0.98), 'JR 비젠이치노미야역에서 약 3분', '가이드 Akki (2024년 12월)')])
r('fr', 'E', [sh(P('k7297', 0.45), 'Momotarō a-t-il existé ?', 'Kibitsuhiko-jinja, Okayama'),
              sh(P('k7297', 0.70), 'Dédié à Kibitsuhiko-no-Mikoto', 'qui aurait inspiré le conte de Momotarō'),
              sh(P('k7280', 0.50), 'Le « sanctuaire du soleil levant »', 'au solstice d’été, le soleil se lève face au torii'),
              sh(P('k7304', 0.98), '3 min de la gare JR Bizen-Ichinomiya', 'Notre guide Akki, décembre 2024')])
r('es', 'E', [sh(P('k7280', 0.40), '¿Momotaro existió de verdad?', 'Santuario Kibitsuhiko, Okayama'),
              sh(P('k7297', 0.40), 'Dedicado a Kibitsuhiko-no-Mikoto', 'el héroe que inspiró el cuento'),
              sh(P('k7280', 0.68), '«Santuario del sol naciente»', 'en el solsticio de verano, el sol sale frente al torii'),
              sh(P('k7304', 0.98), 'A 3 min de la estación JR Bizen-Ichinomiya', 'Nuestro guía Akki, diciembre de 2024')])
r('en', 'E', [sh(P('k7280', 0.50), 'Was Momotaro real?', 'Kibitsuhiko Shrine, Okayama'),
              sh(P('k7297', 0.48), 'It enshrines Kibitsuhiko', 'said to be the model for Momotaro'),
              sh(P('k7280', 0.35), 'Called "the Shrine of the Morning Sun"', 'the summer-solstice sun rises in front of the torii'),
              sh(P('k7304', 0.98), '3 min from JR Bizen-Ichinomiya Station', 'Our guide Akki, December 2024')])

# G 冬至(12/22)のゆず湯・かぼちゃ
r('fr', 'G', [sh(P('yz3', 0.50), 'Un bain aux agrumes ?', 'le solstice d’hiver au Japon'),
              sh(P('yz5', 0.50), 'Le yuzu', 'on en met dans le bain : le « yuzu-yu »'),
              sh(P('kb1', 0.50), 'Et on mange du potiron', 'le kabocha'),
              sh(CARD('green'), 'Solstice 2026 : mardi 22 décembre', 'pour passer l’hiver en bonne santé')])
r('es', 'G', [sh(P('yz5', 0.45), '¿Un baño con cítricos?', 'el solsticio de invierno en Japón'),
              sh(P('yz3', 0.40), 'Yuzu-yu', 'yuzu flotando en el baño'),
              sh(P('kb1', 0.40), 'Y se come calabaza', 'kabocha'),
              sh(CARD('ochre'), 'Solsticio 2026: martes 22 de diciembre', 'para pasar el invierno con salud')])
r('ko', 'G', [sh(P('kb1', 0.55), '일본의 동짓날 음식은?', '한국은 팥죽, 일본은…'),
              sh(P('kb1', 0.30), '단호박 ‘가보차’', '동짓날에 먹는 풍습'),
              sh(P('yz3', 0.55), '그리고 유자탕 ‘유즈유’', '욕조에 유자를 띄워요'),
              sh(CARD('green'), '2026년 동지: 12월 22일(화)', '건강하게 겨울을 나기를')])
r('zh', 'G', [sh(P('yz3', 0.60), '日本人冬至泡什麼澡？', '答案是…'),
              sh(P('yz5', 0.55), '柚子！「柚子湯」', '把柚子放進浴缸'),
              sh(P('kb1', 0.60), '還要吃南瓜', '冬至的習俗'),
              sh(CARD('gold'), '2026年冬至：12月22日（二）', '祝你健康過冬')])
r('jp', 'G', [sh(P('yz5', 0.55), '冬至の準備、できていますか？', '今年は12月22日（火）'),
              sh(P('yz3', 0.48), 'ゆず湯', 'お風呂にゆずを浮かべて'),
              sh(P('kb1', 0.45), 'かぼちゃを食べる', '冬を元気に過ごせるように'),
              sh(CARD('green'), '「一陽来復」', '冬至は、陽がよみがえる日')])

# I 初詣の基本(文字だけのリール。言語ごとに色を変える)
r('zh', 'I', [sh(CARD('verm'), '第一次在日本「初詣」？', '新年第一次參拜，先看這幾點'),
              sh(CARD('verm'), '① 鳥居前輕輕一鞠躬', '參道中央是神明走的路，走兩側'),
              sh(CARD('verm'), '② 在手水舍\n洗手、漱口', '先左手，再右手'),
              sh(CARD('verm'), '③ 神社：\n二拜二拍手一拜', '寺院：雙手合十，不拍手'),
              sh(CARD('verm'), '④ 元旦前三天人最多', '清晨或幾天後去比較輕鬆')])
r('ko', 'I', [sh(CARD('navy'), '일본에서 새해 첫 참배?', '‘하쓰모데’ 전에 꼭 알아둘 것'),
              sh(CARD('navy'), '① 도리이 앞에서 가볍게 인사', '참배길 가운데는 신의 길, 가장자리로'),
              sh(CARD('navy'), '② 데미즈야에서 손과 입을 헹궈요', '왼손 → 오른손 순서'),
              sh(CARD('navy'), '③ 신사: 두 번 절, 두 번 박수, 한 번 절', '절: 합장만, 박수는 치지 않아요'),
              sh(CARD('navy'), '④ 1월 1~3일이 가장 붐벼요', '이른 아침이나 며칠 뒤가 여유로워요')])
r('fr', 'I', [sh(CARD('plum'), 'Votre premier Hatsumōde ?', 'les règles de la 1re visite de l’année'),
              sh(CARD('plum'), '1. Saluez devant le torii', 'le centre de l’allée est pour les kami'),
              sh(CARD('plum'), '2. Purifiez mains et bouche', 'au temizuya : main gauche, puis droite'),
              sh(CARD('plum'), '3. Sanctuaire : 2 saluts, 2 claps, 1 salut', 'temple : mains jointes, sans frapper'),
              sh(CARD('plum'), '4. Foule du 1er au 3 janvier', 'allez-y tôt le matin ou plus tard')])
r('es', 'I', [sh(CARD('green'), '¿Tu primer Hatsumode en Japón?', 'claves para la primera visita del año'),
              sh(CARD('green'), '1. Inclínate ante el torii', 'el centro del camino es para los kami'),
              sh(CARD('green'), '2. Purifica manos y boca', 'en el temizuya: izquierda y luego derecha'),
              sh(CARD('green'), '3. Santuario: 2 reverencias, 2 palmadas, 1 reverencia', 'templo: manos juntas, sin aplaudir'),
              sh(CARD('green'), '4. Del 1 al 3 de enero hay mucha gente', 've temprano o unos días después')])

# F 天赦日(2026年最後・一粒万倍日と重なる)
r('jp', 'F', [sh(CARD('gold'), '今日は、今年最後の天赦日', '12月16日（水）'),
              sh(CARD('gold'), '暦の上で最上の吉日', 'とされる日'),
              sh(CARD('gold'), 'しかも一粒万倍日と重なる日', '始めたことが大きく実るとされます'),
              sh(CARD('gold'), '今日、何を始めますか？', 'コメントで教えてね')])
r('st', 'F', [sh(P('cb6259', 0.40), '今日は今年最後の天赦日', '12月16日（水）'),
              sh(CARD('plum'), '一粒万倍日とも重なる日', '始めたことが大きく実るとされます'),
              sh(P('s0893', 0.50), '新しい石を迎えるのにも', '良い日と言われています'),
              sh(CARD('plum'), 'あなたは今日、何を始めますか？', '高次元ネゴシエイター アッキー')])

# 天然石(st)
r('st', 'S1', [sh(P('cb6259', 0.50), '水晶玉、置いてみませんか？', '天然石のある暮らし'),
               sh(P('cb6259', 0.30), 'のぞきこむと、景色が逆さまに', '透明な石ならではの楽しみ'),
               sh(P('cb6259', 0.70), '水晶は浄化の石とも', '言われています'),
               sh(P('cb6259', 0.45), 'あなたなら、どこに置きますか？', '玄関・机・枕もと')])
r('st', 'S2', [sh(P('s0893', 0.50), '天然石の豆知識\nNo.10', '満月と天然石'),
               sh(CARD('navy'), '今年最後の満月は12月24日', '日本時間 午前10時28分'),
               sh(P('s0893', 0.30), '前の晩から窓辺に置いて「月光浴」', '石をリセットする方法と言われています'),
               sh(P('s0893', 0.70), '日差しに弱い石にも', 'やさしい方法です')])
r('st', 'S3', [sh(P('b9688', 0.50), '水色の石と、\n斑点の石', 'この組み合わせ、好きですか？'),
               sh(P('b9688', 0.25), 'ひとつだけ入れた水色が', '全体をぱっと明るくします'),
               sh(P('b9688', 0.75), '斑点模様は', '一粒ずつ、表情がちがいます'),
               sh(P('b9688', 0.50), 'あなたに合う石は？', '魂の系統鑑定（無料）で')])
r('st', 'S4', [sh(P('s5777', 0.50), '透明な水晶に、やさしいピンク', '冬に身につけたい色'),
               sh(P('s5777', 0.85), '龍を彫った玉もひとつ', 'ひとつ入るだけで、表情が変わります'),
               sh(P('s5777', 0.75), '迷ったら、まずは透明な水晶から', 'どの色とも合わせやすい石'),
               sh(P('s5777', 0.50), 'あなたに合う石は？', '魂の系統鑑定（無料）で')])
r('st', 'S5', [sh(P('s1712', 0.50), '天然石の豆知識\nNo.11', '誕生石と「魂の系統」、どう違う？'),
               sh(CARD('plum'), '誕生石', '生まれた「月」で決まる石'),
               sh(CARD('plum'), '魂の系統鑑定', '生年月日から、全94種の系統で'),
               sh(P('s1712', 0.30), '同じ月生まれでも、合う石はちがう', 'あなたの石は、プロフィールのリンクから')])
r('st', 'S6', [sh(P('s2883', 0.50), 'ブレスレットのサイズ、どう選ぶ？', '買う前に、ひと手間'),
               sh(P('s2883', 0.30), 'まず手首に\nメジャーを巻いて測る', 'きつすぎないように'),
               sh(P('s2883', 0.70), '同じ長さでも、玉が大きいと', '内側がきつく感じやすくなります'),
               sh(P('s2883', 0.50), '迷ったら、お店に手首のサイズを伝えて', '相談してみてくださいね')])

r('es', 'A', [sh(V(12.8, 0.30), '¿Una feria de la suerte en Tokio?', 'Santuario Hanazono, Shinjuku'),
              sh(V(8.8, 0.22), 'El Tori-no-Ichi', 'solo los «días del Gallo» de noviembre'),
              sh(V(11.2, 0.44), 'Se compra un kumade', 'un rastrillo para «recoger» la suerte'),
              sh(V(9.8, 0.34), 'Noviembre de 2026', 'Vídeo: nuestro guía Akki')])

# ---------- 12/17 空きスペース対策(アッキー指摘「空きの空間ばかり」)----------
# 無地のカード(card-*)の背景をやめ、すべて写真にする。tools/space_check.py で検査。
def _fix(lang, theme, i, base):
    s = R[(lang, theme)][i]; R[(lang, theme)][i] = sh(base, s['big'], s['small'])
for i, (k, x) in enumerate([('iz2051', 0.5), ('iz2020', 0.5), ('c6695', 0.5), ('c6698', 0.5), ('iz2036', 0.35)]):
    _fix('zh', 'I', i, P(k, x))
for i, (k, x) in enumerate([('iw7354', 0.5), ('iw7353', 0.5), ('c6701', 0.4), ('c6694', 0.3), ('iw7350', 0.5)]):
    _fix('ko', 'I', i, P(k, x))
_fix('jp', 'D', 1, P('a8394', 0.40)); _fix('en', 'D', 2, P('a8394', 0.70)); _fix('zh', 'D', 1, P('a8394', 0.62))
_fix('es', 'D', 0, P('a8394', 0.55)); _fix('ko', 'G', 3, P('yz5', 0.50)); _fix('zh', 'G', 3, P('kb1', 0.30))
_fix('jp', 'G', 3, P('kb1', 0.70)); _fix('st', 'S5', 1, P('s5777', 0.50)); _fix('st', 'S5', 2, P('s2883', 0.50))

# ---------- 12/17 dot(ChatGPT)監修の指摘を反映 ----------
def PZ(k, x=0.5, z=1.6): d = P(k, x); d['z'] = z; return d
_fix('zh', 'I', 1, P('rt6997', 0.5))                     # 鳥居の話 → 鳥居の写真
_fix('ko', 'I', 1, P('iw7354', 0.5)); _fix('ko', 'I', 0, P('rt6995', 0.5)); _fix('ko', 'I', 3, P('c6698', 0.5))  # 鳥居・顔の写り込みを外す
_fix('ko', 'G', 1, PZ('kb1', 0.5, 1.7))                  # 同じかぼちゃ → 寄りで変化
for lang, th, idx in [('jp', 'D', [0, 1, 2, 3]), ('en', 'D', [0, 1, 2, 3]), ('zh', 'D', [0, 1, 2, 3]), ('es', 'D', [0, 1, 2, 3])]:
    plan = [P('a8389', 0.5), P('a8394', 0.5), PZ('a8389', 0.7, 1.8), PZ('a8394', 0.85, 1.6)]
    for i in idx: _fix(lang, th, i, plan[i])
_fix('jp', 'G', 3, PZ('yz5', 0.4, 1.6)); _fix('zh', 'G', 2, PZ('kb1', 0.6, 1.6))

# 手水舎の本人写真がないため、写真を暗くして背景として扱う(dot再監修 12/17)
R[('zh', 'I')][2]['dim'] = 0.5; R[('ko', 'I')][2]['dim'] = 0.5
