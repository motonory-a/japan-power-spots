# w7 (2026-12-28〜2027-01-03) 年末年始の週。リール4本(月・水・金・土)+カルーセル2本(火・木)、ストーリーズ毎日
# 方針:フィードは全部リール+カルーセル週1〜2本(12/02・12/03決定)。トライアルリールなし。1枚画像なし。Commons写真なし。
# 写真はすべてアッキー本人の撮影(own)とオリジナルの文字カード。事実と出典は w7/sources.md
import os
from PIL import Image, ImageOps
IG = '/home/claude/japan-power-spots/ig/'
L = IG + 'own/lib/'; O = IG + 'own/'; STL = IG + 'stones/lib/'; S = IG + 'w7/src/'; W5 = IG + 'w5/src/'

SRC = {
 'I12': L + 'ise-dawn-6412.jpg', 'I10': L + 'ise-dawn-6410.jpg', 'I16': L + 'ise-dawn-6416.jpg',
 'I83': L + 'ise-dawn-6383.jpg', 'I84': L + 'ise-dawn-6384.jpg', 'I79': L + 'ise-dawn-6379.jpg',
 'H13': L + 'hakone-9113.jpg', 'H14': L + 'hakone-9114.jpg', 'H16': L + 'hakone-9116.jpg',
 'H55': L + 'hakone-9155.jpg', 'H23': L + 'hakone-9123.jpg',
 'Z94': L + 'izumo-1994.jpg', 'Z12': L + 'izumo-2012.jpg',   # 本人の顔 → 海外のみ
 'P1': O + 'kashima-pond-01.jpg', 'P2': O + 'kashima-pond-02.jpg', 'P3': O + 'kashima-pond-03.jpg',
 'P4': O + 'kashima-pond-04.jpg', 'P5': O + 'kashima-pond-05.jpg',
 'SU': L + 'seaside-shrine-0056.jpg',
 'LZ1': STL + 'IMG_8555.jpg', 'LZ2': STL + 'IMG_0886.jpg', 'LZ3': STL + 'IMG_9865.jpg',
 'RT1': STL + 'IMG_3257.jpg', 'RT2': STL + 'IMG_4349.jpg',
 'AM1': STL + 'IMG_6762.jpg',
 'SZ1': STL + 'IMG_2886.jpg', 'SZ2': STL + 'IMG_6187.jpg',
 'HD1': STL + 'IMG_5770.jpg', 'HD2': STL + 'IMG_9832.jpg', 'HD3': STL + 'IMG_5717.jpg', 'HD4': STL + 'IMG_6795.jpg',
 'CV': W5 + 'card-verm.jpg', 'CP': W5 + 'card-plum.jpg', 'CG': W5 + 'card-gold.jpg', 'CO': W5 + 'card-ochre.jpg',
 'CN': W5 + 'card-navy.jpg', 'CGR': W5 + 'card-green.jpg',
}
ASA = ['K01', 'K02', 'K02M', 'K03', 'K04', 'K04M', 'K05', 'K06', 'K07']   # prep.py が作る浅草寺の切り出し


def prep():
    for k, p in SRC.items():
        dst = S + 'n-' + k + '.jpg'
        if not os.path.exists(dst):
            ImageOps.exif_transpose(Image.open(p)).convert('RGB').save(dst, quality=94)


N = {k: S + 'n-' + k + '.jpg' for k in list(SRC) + ASA}
def P(k, x=0.5): return {'src': N[k], 'x': x}
def sh(base, big='', small=''): d = dict(base); d['big'] = big; d['small'] = small; return d

DATES = {'mon': '12-28', 'tue': '12-29', 'wed': '12-30', 'thu': '12-31', 'fri': '01-01', 'sat': '01-02', 'sun': '01-03'}
YEAR = {'mon': 2026, 'tue': 2026, 'wed': 2026, 'thu': 2026, 'fri': 2027, 'sat': 2027, 'sun': 2027}
DAYS = list(DATES)
# A 浅草寺の夜 / D 正月飾りの意味(カルーセル・文字) / C 2027年に行きたい神社4選 / B おみくじの読み方(カルーセル)
# I 初夢(文字カードのリール) / J 浅草寺のおみくじ
PS = {'mon': 'A', 'tue': 'D', 'wed': 'C', 'thu': 'B', 'fri': 'I', 'sat': 'J'}
PLAN = {lang: dict(PS) for lang in ['en', 'zh', 'ko', 'fr', 'es', 'jp']}
PLAN['st'] = {'mon': 'LZ', 'tue': 'T14', 'wed': 'RT', 'thu': 'T15', 'fri': 'AM', 'sat': 'SK'}
CAROUSEL = {'B', 'D', 'T14', 'T15'}
TIME = {'en': '22:00', 'zh': '20:00', 'ko': '20:30', 'fr': '18:00', 'es': '18:30', 'jp': '21:30', 'st': '21:00'}

R = {}
def r(lang, theme, shots): R[(lang, theme)] = shots

# ---------- A 浅草寺の夜(アッキー撮影。人の顔が写らないよう上側を切り出し) ----------
r('en', 'A', [sh(P('K07', .5), 'Tokyo’s oldest temple, after dark', 'Senso-ji, Asakusa'),
              sh(P('K03', .18), 'Giant straw sandals on the gate', 'hung there to ward off evil'),
              sh(P('K05', .78), 'A five-story pagoda, about 53 m', 'lit up at night'),
              sh(P('K01', .5), 'Save it for New Year in Tokyo', 'founded in 628, says the temple')])
r('zh', 'A', [sh(P('K05', .72), '東京最古老的寺院，\n夜晚是這樣', '淺草・淺草寺'),
              sh(P('K03', .82), '山門掛著巨大的草鞋', '據說是用來驅邪'),
              sh(P('K07', .5), '五重塔約53公尺', '夜晚點燈'),
              sh(P('K02', .45), '先收藏，\n過年去東京時用', '創建於628年')])
r('ko', 'A', [sh(P('K06', .72), '도쿄에서 가장 오래된 절, 밤에는?', '아사쿠사 센소지'),
              sh(P('K06', .02), '문에 걸린 거대한 짚신', '나쁜 기운을 막는다고 해요'),
              sh(P('K05', .75), '높이 약 53m의 오층탑', '밤에는 조명이 켜져요'),
              sh(P('K04', .55), '저장해 두고 도쿄 새해 여행에', '628년 창건')])
r('fr', 'A', [sh(P('K01', .5), 'Le plus vieux temple de Tokyo, la nuit', 'Sensō-ji, Asakusa'),
              sh(P('K03', .22), 'Des sandales géantes sur la porte', 'pour éloigner le mal'),
              sh(P('K06', .7), 'Une pagode de 5 étages, ~53 m', 'illuminée le soir'),
              sh(P('K07', .55), 'Enregistrez pour le Nouvel An', 'fondé en 628 selon le temple')])
r('es', 'A', [sh(P('K01', .3), '¿El templo más antiguo de Tokio, de noche?', 'Senso-ji, Asakusa'),
              sh(P('K03', .78), 'Sandalias gigantes en la puerta', 'para alejar el mal'),
              sh(P('K07', .45), 'Una pagoda de 5 pisos, unos 53 m', 'iluminada por la noche'),
              sh(P('K02', .55), 'Guárdalo para Año Nuevo en Tokio', 'fundado en 628, según el templo')])
r('jp', 'A', [sh(P('K02', .5), '夜の浅草寺、\nこうなります', '東京・浅草'),
              sh(P('K03', .2), '宝蔵門の大わらじ', '魔除けとして奉納されたもの'),
              sh(P('K05', .76), '五重塔は\n高さ約53m', '夜はライトアップ'),
              sh(P('K01', .6), '保存して、\n初詣の予定に', '都内最古のお寺（628年創建）')])

# ---------- C 2027年に行きたい神社4選(アッキーがこれまでに撮った写真) ----------
r('en', 'C', [sh(P('I12'), '4 shrines to visit in 2027', '1 · Ise Jingu, Mie'),
              sh(P('H13', .3), '2 · Hakone Shrine', 'Kanagawa, by Lake Ashi'),
              sh(P('Z94', .55), '3 · Izumo Taisha', 'Shimane, famous for good ties'),
              sh(P('P2'), '4 · Kashima Jingu', 'Ibaraki · Save it for 2027')])
r('zh', 'C', [sh(P('I10'), '2027年想去的\n4座神社', '1・伊勢神宮（三重）'),
              sh(P('H55'), '2・箱根神社', '神奈川・蘆之湖畔'),
              sh(P('Z12', .3), '3・出雲大社', '島根・以結緣聞名'),
              sh(P('P4'), '4・鹿島神宮', '茨城・先收藏起來')])
r('ko', 'C', [sh(P('I16'), '2027년에 가고 싶은 신사 4곳', '1 · 이세 신궁 (미에)'),
              sh(P('H16', .5), '2 · 하코네 신사', '가나가와, 아시노코 호숫가'),
              sh(P('Z94', .2), '3 · 이즈모 대사', '시마네, 인연의 신사'),
              sh(P('P1'), '4 · 가시마 신궁', '이바라키 · 저장해 두세요')])
r('fr', 'C', [sh(P('I83'), '4 sanctuaires à voir en 2027', '1 · Ise-jingū, Mie'),
              sh(P('H14', .4), '2 · Hakone-jinja', 'Kanagawa, au bord du lac Ashi'),
              sh(P('Z12', .75), '3 · Izumo-taisha', 'Shimane, pour les liens et l’amour'),
              sh(P('P5'), '4 · Kashima-jingū', 'Ibaraki · Enregistrez pour 2027')])
r('es', 'C', [sh(P('I84'), '4 santuarios para visitar en 2027', '1 · Ise Jingu, Mie'),
              sh(P('H13', .8), '2 · Santuario de Hakone', 'Kanagawa, junto al lago Ashi'),
              sh(P('Z94', .85), '3 · Izumo Taisha', 'Shimane, famoso por unir destinos'),
              sh(P('P3'), '4 · Kashima Jingu', 'Ibaraki · Guárdalo para 2027')])
r('jp', 'C', [sh(P('I79'), '2027年に行きたい\n神社4選', '1 伊勢神宮（三重）'),
              sh(P('H23', .5), '2 箱根神社', '神奈川・芦ノ湖のほとり'),
              sh(P('SU', .5), '3 洲崎神社', '千葉・館山 東京湾の入り口'),
              sh(P('P2', .15), '4 鹿島神宮', '茨城・御手洗池')])

# ---------- I 初夢(文字カード。言語ごとに色を変える) ----------
def CARD(k): return {'src': S + 'n-F' + k + '.jpg', 'x': 0.5}
r('en', 'I', [sh(CARD('CN'), 'Tonight’s dream\nsets your year?', 'Hatsuyume: the first dream of the year'),
              sh(CARD('CN'), 'Usually the night of Jan 1', 'into the morning of Jan 2'),
              sh(CARD('CN'), '1 Fuji, 2 hawk, 3 eggplant', 'the luckiest things to dream about'),
              sh(CARD('CN'), 'Why these three?', 'one theory: specialties of Suruga, where Tokugawa Ieyasu lived')])
r('zh', 'I', [sh(CARD('CV'), '今晚的夢，\n決定你的一年？', '日本的「初夢」'),
              sh(CARD('CV'), '一般是1月1日的夜晚', '到1月2日早上做的夢'),
              sh(CARD('CV'), '一富士、二鷹、三茄子', '夢到就是好兆頭'),
              sh(CARD('CV'), '為什麼是這三個？', '一說：德川家康所在的駿河國的名物')])
r('ko', 'I', [sh(CARD('CGR'), '오늘 밤 꿈이 한 해를 정한다?', '일본의 ‘하쓰유메’'),
              sh(CARD('CGR'), '보통 1월 1일 밤부터', '1월 2일 아침까지 꾸는 꿈'),
              sh(CARD('CGR'), '1 후지산, 2 매, 3 가지', '꿈에 나오면 길하다고 해요'),
              sh(CARD('CGR'), '왜 이 세 가지일까?', '한 설: 도쿠가와 이에야스가 있던 스루가의 명물')])
r('fr', 'I', [sh(CARD('CP'), 'Le rêve de cette nuit\ndécide de votre année ?', 'Hatsuyume, le premier rêve de l’année'),
              sh(CARD('CP'), 'En général, la nuit du 1er janvier', 'jusqu’au matin du 2'),
              sh(CARD('CP'), '1 le Fuji, 2 un faucon, 3 une aubergine', 'les rêves les plus heureux'),
              sh(CARD('CP'), 'Pourquoi ces trois-là ?', 'une théorie : les spécialités de Suruga, où vivait Tokugawa Ieyasu')])
r('es', 'I', [sh(CARD('CO'), '¿El sueño de esta noche\ndecide tu año?', 'Hatsuyume, el primer sueño del año'),
              sh(CARD('CO'), 'Suele ser la noche del 1 de enero', 'hasta la mañana del 2'),
              sh(CARD('CO'), '1 el Fuji, 2 un halcón, 3 una berenjena', 'los sueños de más suerte'),
              sh(CARD('CO'), '¿Por qué estos tres?', 'una teoría: productos famosos de Suruga, donde vivió Tokugawa Ieyasu')])
r('jp', 'I', [sh(CARD('CG'), '今夜の夢で、\n一年が決まる？', '初夢の話'),
              sh(CARD('CG'), '初夢は、元日の夜から\n2日の朝に見る夢', '今はこれが一般的'),
              sh(CARD('CG'), '一富士・二鷹・\n三茄子', '見ると縁起がいいとされる夢'),
              sh(CARD('CG'), 'なぜこの3つ？', '有力なのは、\n家康がいた駿河国の名物という説')])

# ---------- J 浅草寺のおみくじ ----------
r('en', 'J', [sh(P('K02M', .5), '30% of fortunes here are “bad luck”?', 'the omikuji of Senso-ji, Asakusa'),
              sh(P('K04M', .4), 'It follows the old “Kannon 100” set', '30 of the 100 slips are kyō, bad luck'),
              sh(P('K01', .5), 'At a temple, no clapping', 'just press your palms together'),
              sh(P('K07', .5), 'Would you dare to draw one?', 'Save it for Asakusa')])
r('zh', 'J', [sh(P('K04M', .5), '這裡的籤，\n3成是「凶」？', '淺草・淺草寺的神籤'),
              sh(P('K02M', .75), '沿用傳統的「觀音百籤」', '100支籤裡有30支是凶'),
              sh(P('K02', .5), '在寺院參拜不拍手', '雙手合十即可'),
              sh(P('K05', .75), '你敢抽嗎？', '先收藏，去淺草時用')])
r('ko', 'J', [sh(P('K02M', .7), '여기 오미쿠지는 30%가 ‘흉’?', '아사쿠사 센소지의 오미쿠지'),
              sh(P('K04M', .6), '옛 ‘관음백첨’을 그대로 따라요', '100개 중 30개가 흉'),
              sh(P('K01', .3), '절에서는 박수를 치지 않아요', '손을 모아 합장만'),
              sh(P('K06', .7), '뽑아 볼 용기 있나요?', '저장해 두고 아사쿠사 여행에')])
r('fr', 'J', [sh(P('K04M', .3), '30 % de « malchance »\nà ce temple ?', 'les omikuji du Sensō-ji, Asakusa'),
              sh(P('K02M', .6), 'Il suit l’ancien jeu « Kannon 100 »', '30 papiers sur 100 sont kyō, malchance'),
              sh(P('K02', .4), 'Au temple, on ne frappe pas des mains', 'on joint simplement les paumes'),
              sh(P('K05', .7), 'Oseriez-vous tirer le vôtre ?', 'Enregistrez pour Asakusa')])
r('es', 'J', [sh(P('K02M', .4), '¿Aquí el 30 % sale “mala suerte”?', 'los omikuji del Senso-ji, Asakusa'),
              sh(P('K04M', .45), 'Sigue el antiguo “Kannon 100”', '30 de los 100 papeles son kyō, mala suerte'),
              sh(P('K01', .65), 'En un templo no se aplaude', 'solo se juntan las manos'),
              sh(P('K06', .72), '¿Te atreverías a sacar uno?', 'Guárdalo para Asakusa')])
r('jp', 'J', [sh(P('K04M', .55), '浅草寺のおみくじ、\n凶が3割？', '東京・浅草'),
              sh(P('K02M', .5), '昔ながらの\n「観音百籤」', '100本のうち30本が凶'),
              sh(P('K02', .55), 'お寺では、\n拍手を打たない', '手を合わせて、静かにお参り'),
              sh(P('K07', .5), 'あなたは、\n引いてみる？', '保存して、浅草に行く日に')])

# ---------- st(天然石・アッキー本人のアカウント) ----------
r('st', 'LZ', [sh(P('LZ1', .5), '深い青の石', ''),
               sh(P('LZ3', .5), 'ラピスラズリ', '12月の誕生石のひとつ'),
               sh(P('LZ2', .5), '透明な水晶と\n合わせると、青が映える', ''),
               sh(P('LZ1', .2), '保存して、\n石選びのときに', '魂の系統鑑定はプロフィールから')])
r('st', 'RT', [sh(P('RT1', .5), '水晶の中に、\n金色の針', ''),
               sh(P('RT2', .5), 'ルチルクォーツ', '針のように見えるのはルチルという鉱物'),
               sh(P('RT1', .15), '一つひとつ、\n針の入り方がちがう', ''),
               sh(P('RT2', .85), '保存して、\n石選びのときに', '魂の系統鑑定はプロフィールから')])
r('st', 'AM', [sh(P('AM1', .5), '新しい年に、\n紫の石を', ''),
               sh(P('AM1', .15), 'アメジスト', '2月の誕生石'),
               sh(P('AM1', .85), '水晶の仲間', '紫色の水晶です'),
               sh(P('AM1', .5), '保存して、\n石選びのときに', '魂の系統鑑定はプロフィールから')])
r('st', 'SK', [sh(P('K06', .7), '夜の浅草寺へ', '東京・浅草'),
               sh(P('K03', .8), '宝蔵門の大わらじ', ''),
               sh(P('K07', .5), 'ライトアップされた\n五重塔', ''),
               sh(P('K01', .45), '保存して、\n浅草に行く日に', '')])

# ---------- 12/17 空きスペース対策(初夢の回:同じ絵の4回くり返しをやめ、伊勢の夜明けの写真と組み合わせる)----------
_SRC = '/home/claude/japan-power-spots/ig/w7/src/'
for _l in ['en', 'zh', 'ko', 'fr', 'es', 'jp']:
    _v = R[(_l, 'I')]
    _ill = _v[0]['src']
    _new = [{'src': _SRC + 'isd6383.jpg', 'x': 0.55}, {'src': _SRC + 'isd6412.jpg', 'x': 0.5},
            {'src': _ill, 'x': 0.45, 'z': 1.9, 'y': 0.8}, {'src': _SRC + 'isd6416.jpg', 'x': 0.5}]
    for _i, _s in enumerate(_v):
        _n = dict(_new[_i]); _n['big'] = _s['big']; _n['small'] = _s['small']; _v[_i] = _n

# 12/17 dot監修: 白い余白が広い紫の石のリールは寄りで見せる
for _s, _z in zip(R[('st', 'AM')], (1.9, 1.8, 2.0, 1.7)):
    _s['z'] = _z
    _s['y'] = 0.95
for _s, (_x, _y, _z) in zip(R[('st', 'AM')], ((.1, .55, 2.2), (.9, .5, 2.2), (.5, .88, 2.0), (.1, .55, 2.0))):
    _s['x'], _s['y'], _s['z'] = _x, _y, _z
R[('st', 'AM')][2].update(x=.92, y=.55, z=2.2)
# ---------- 12/17 dot監修(合格10本・要修正53本)の修正 = w67b ----------
# 伊勢は明るい写真(灯りの鳥居・夜明けを明るく)/出雲は顔が下端で切れない社殿だけの切り出し/日本語版の3番も出雲大社にそろえる
# おみくじは売場と札を大きく、「凶は約3割と言われる」/初夢は見出しを変更(富士・鷹・茄子の本人写真が無いので絵のまま=写真なし)
import sys as _sys; _sys.path.insert(0, IG + 'reels'); import crops as _crops
_A = L + 'asakusa-night-'
X = {
 'ISA': (L + 'ise-dawn-6379.jpg', (240, 177, 700), 1.25), 'ISB': (L + 'ise-dawn-6379.jpg', (190, 150, 800), 1.25),
 'ISD': (L + 'ise-dawn-6379.jpg', (300, 330, 580), 1.25),
 'D12': (L + 'ise-dawn-6412.jpg', (150, 150, 800), 2.2), 'D16': (L + 'ise-dawn-6416.jpg', (150, 150, 800), 2.2),
 'D10': (L + 'ise-dawn-6410.jpg', (150, 150, 800), 2.2),
 'ZA': (L + 'izumo-1994.jpg', (180, 240, 540), 1.0), 'ZB': (L + 'izumo-2012.jpg', (500, 280, 500), 1.0),
 'ZC': (L + 'izumo-2036.jpg', (100, 560, 420), 1.0), 'ZD': (L + 'izumo-2012.jpg', (430, 150, 580), 1.0),
 'ZE': (L + 'izumo-2012.jpg', (550, 330, 450), 1.0), 'ZF': (L + 'izumo-1994.jpg', (100, 130, 600), 1.0),
 'K07L': (_A + '07.jpg', None, 1.7),
 'OM2': (_A + '02.jpg', (1520, 560, 496), 1.3), 'OM5': (_A + '02.jpg', (1600, 640, 416), 1.3),
 'OM3': (_A + '04.jpg', (0, 580, 500), 1.3), 'OM4': (_A + '04.jpg', (150, 650, 450), 1.3),
 'OM6': (_A + '04.jpg', (60, 700, 420), 1.3), 'OM7': (_A + '04.jpg', (250, 600, 480), 1.3),
 'AMa': (STL + 'IMG_6762.jpg', (0, 350, 480), 1.0), 'AMb': (STL + 'IMG_6762.jpg', (850, 300, 479), 1.0),
 'AMc': (IG + 'stones/lib/IMG_9858.jpg', (300, 0, 569), 1.0), 'AMd': (IG + 'stones/lib/IMG_9858.jpg', (700, 0, 569), 1.0),
}
XP = _crops.build(X, S)
def Q(k, x=0.5): return {'src': XP[k], 'x': x}
_K06L = _crops.prep(S + 'x-K06L.jpg', S + 'n-K06.jpg', None, 1.6)

# A 浅草寺の夜
R[('en', 'A')][0] = sh(Q('K07L'), 'Tokyo’s oldest temple, after dark', 'Senso-ji, Asakusa')      # 合格。0秒目を少し明るく
R[('zh', 'A')][0] = sh(Q('K07L'), '東京最古老的寺院，\n夜晚是這樣', '淺草・淺草寺')
R[('zh', 'A')][2] = sh({'src': _K06L, 'x': .7}, '五重塔約53公尺', '夜晚點燈')
R[('ko', 'A')][3] = sh(P('K01', .5), '저장해 두고 도쿄 새해 여행에', '628년 창건')
R[('ko', 'A')][0] = sh({'src': _K06L, 'x': .72}, R[('ko', 'A')][0]['big'], R[('ko', 'A')][0]['small'])
R[('st', 'SK')][0] = sh({'src': _K06L, 'x': .7}, '夜の浅草寺へ', '東京・浅草')                    # 合格。0秒目を少し明るく

# C 2027年に行きたい神社4選
for _l, _i, _z in [('en', 'ISA', 'ZB'), ('es', 'D12', 'ZD'), ('fr', 'D16', 'ZC'), ('jp', 'ISD', 'ZF'), ('ko', 'D10', 'ZA'), ('zh', 'ISB', 'ZE')]:
    _v = R[(_l, 'C')]
    _v[0] = sh(Q(_i), _v[0]['big'], _v[0]['small'])
    _v[2] = sh(Q(_z), _v[2]['big'], _v[2]['small'])
R[('jp', 'C')][2] = sh(Q('ZF'), '3 出雲大社', '島根・縁結びで知られる')
R[('ko', 'C')][1] = sh(P('H14', .8), '2 · 하코네 신사', '가나가와, 아시노코 호숫가')   # 本人の顔が下端で切れる写真をやめる

# I 初夢(見出しを「何を見ると縁起がいい?」に。「一年が決まる」は使わない)
for _l, _t in [('en', 'Which dreams\nare considered\nlucky in Japan?'), ('es', '¿Qué sueños se\nconsideran de buen\naugurio en Japón?'),
               ('fr', 'Quels rêves sont\nde bon augure\nau Japon ?'), ('jp', '初夢、何を見ると\n縁起がいい？'),
               ('ko', '일본에서 길몽으로\n여기는 새해 첫 꿈은?'), ('zh', '日本人認為\n哪些初夢最吉利？')]:
    R[(_l, 'I')][0]['big'] = _t
R[('jp', 'I')][0]['small'] = '昔からの言い伝え'

# J 浅草寺のおみくじ(売場と札を大きく。凶は「約3割と言われる」)
_J = {'en': ('OM2', 'About 30% of the\nomikuji are said\nto be “bad luck”?', 'about 30 of the 100 slips are said to be kyō'),
      'es': ('OM5', '¿Se dice que un 30 %\nde los omikuji son\nde mala suerte?', 'se dice que unos 30 de 100 son kyō'),
      'fr': ('OM3', 'Environ 30 % des\nomikuji annonceraient\nde la malchance ?', 'environ 30 papiers sur 100 seraient kyō'),
      'jp': ('OM4', '浅草寺のおみくじ、\n凶は約3割と言われる', '100本のうち約30本が凶とされる'),
      'ko': ('OM6', '여기 오미쿠지는\n약 30%가 ‘흉’이라고?', '100개 중 약 30개가 흉이라고 해요'),
      'zh': ('OM7', '據說約三成的籤\n是「凶」？', '據說100支籤裡約有30支是凶')}
for _l, (_k, _b, _s2) in _J.items():
    _v = R[(_l, 'J')]
    _v[0] = sh(Q(_k), _b, _v[0]['small'])
    _v[1] = sh(_v[1], _v[1]['big'], _s2)

# st アメジスト(粒・色・透明感をアップで)
r('st', 'AM', [sh(Q('AMa'), '新しい年に、\n紫の石を', ''),
               sh(Q('AMb'), 'アメジスト', '2月の誕生石'),
               sh(Q('AMc'), '水晶の仲間', '紫色の水晶です'),
               sh(Q('AMd'), '保存して、\n石選びのときに', '魂の系統鑑定はプロフィールから')])

# ---------- 12/17 dot再監修(w67c) ----------
# 初夢2コマ目:富士・鷹・茄子を同じ大きさの札に(6言語共通の図版 w7/fuji2.py)。補足の帯は札に重なるので出さない
for _l in ['en', 'zh', 'ko', 'fr', 'es', 'jp']:
    _s = R[(_l, 'I')][2]
    R[(_l, 'I')][2] = {'src': S + 'n-HATSU3.jpg', 'x': 0.5, 'big': _s['big'], 'small': ''}
# アメジスト1コマ目:石の列を画面の中央に大きく
R[('st', 'AM')][0] = sh({'src': _crops.prep(S + 'x-AMe.jpg', STL + 'IMG_6762.jpg', (110, 330, 350)), 'x': 0.5}, '新しい年に、\n紫の石を', '')
R[('zh', 'I')][2]['big'] = '一富士、\n二鷹、三茄子'
