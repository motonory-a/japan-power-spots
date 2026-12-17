# w6 (2026-12-21〜27) リール5本+カルーセル2本(パワスポ6アカウント)、天然石 st はリール5本+カルーセル2本
# 方針:フィードは全部リール+カルーセル週1〜2本(12/02・12/03決定)。トライアルリールなし。1枚画像なし。
# 写真はすべてアッキー本人の撮影(own)とオリジナルの図。Commons写真は使っていない。事実と出典は w6/sources.md
import os
from PIL import Image, ImageOps
IG = '/home/claude/japan-power-spots/ig/'
L = IG + 'own/lib/'; STL = IG + 'stones/lib/'; S = IG + 'w6/src/'; W5 = IG + 'w5/src/'

# 元写真の向きをそろえて w6/src にコピー(hook.py は EXIF の回転を見ないため)
SRC = {
 'M92': S + 'm7692.jpg', 'M02': S + 'm7702.jpg', 'M83': S + 'm7683.jpg',          # 明治神宮(人の顔が写らない上側だけ)
 'I32': L + 'dogo-7132.jpg', 'I38': L + 'dogo-7138.jpg', 'I39': L + 'dogo-7139.jpg',  # 伊佐爾波神社(39は本人の顔→海外のみ)
 'R58': L + 'dogo-7158.jpg', 'R59': L + 'dogo-7159.jpg', 'R66': L + 'dogo-7166.jpg',  # 椿神社 祓岩
 'T41': L + 'tokushima-2025-8641.jpg', 'T23': L + 'tokushima-2025-8623.jpg', 'T08': L + 'tokushima-2025-8608.jpg',
 'T04': L + 'tokushima-2025-8604.jpg', 'T01': L + 'tokushima-2025-8601.jpg', 'T18': L + 'tokushima-2025-8618.jpg',
 'T12': L + 'tokushima-2025-8612.jpg', 'T10': L + 'tokushima-2025-8610.jpg', 'T92': L + 'tokushima-2025-8592.jpg',
 'T05': L + 'tokushima-2025-8605.jpg', 'T98': L + 'tokushima-2025-8598.jpg',
 'K38': L + 'kotohira-okusha-5838.jpg', 'K25': L + 'kotohira-okusha-5825.jpg', 'K70': L + 'kotohira-okusha-5870.jpg',
 'S38': L + 'seaside-shrine-0038.jpg', 'S52': L + 'seaside-shrine-0052.jpg', 'S55': L + 'seaside-shrine-0055.jpg',
 'S56': L + 'seaside-shrine-0056.jpg', 'S58': L + 'seaside-shrine-0058.jpg', 'S54': L + 'seaside-shrine-0054.jpg',
 'N10': L + 'newyear-2025-7910.jpg', 'N11': L + 'newyear-2025-7911.jpg',
 'LV1': STL + 'IMG_6829.jpg', 'LV2': STL + 'IMG_6830.jpg',
 'CR1': STL + 'IMG_6798.jpg', 'CR2': STL + 'IMG_0892.jpg',
 'AZ1': STL + 'IMG_6812.jpg', 'AZ2': STL + 'IMG_6805.jpg', 'AZ3': STL + 'IMG_6810.jpg',
 'SZ1': STL + 'IMG_2228.jpg', 'SZ2': STL + 'IMG_6798.jpg', 'SZ3': STL + 'IMG_2259.jpg', 'SZ4': STL + 'IMG_9899.jpg',
 'GM1': STL + 'IMG_0852.jpg', 'GM2': STL + 'IMG_5148.jpg', 'GM3': STL + 'IMG_6770.jpg', 'GM4': STL + 'IMG_2887.jpg',
 'CV': W5 + 'card-verm.jpg', 'CP': W5 + 'card-plum.jpg', 'CG': W5 + 'card-gold.jpg', 'CO': W5 + 'card-ochre.jpg',
 'CN': W5 + 'card-navy.jpg', 'CGR': W5 + 'card-green.jpg',
}


def prep():
    out = {}
    for k, p in SRC.items():
        dst = S + 'n-' + k + '.jpg'
        if not os.path.exists(dst):
            ImageOps.exif_transpose(Image.open(p)).convert('RGB').save(dst, quality=94)
        out[k] = dst
    return out


N = {k: S + 'n-' + k + '.jpg' for k in list(SRC) + ['I38T', 'I38B', 'I38R', 'I32S', 'I32L']}
def P(k, x=0.5): return {'src': N[k], 'x': x}
def sh(base, big='', small=''): d = dict(base); d['big'] = big; d['small'] = small; return d

DATES = {'mon': '12-21', 'tue': '12-22', 'wed': '12-23', 'thu': '12-24', 'fri': '12-25', 'sat': '12-26', 'sun': '12-27'}
DAYS = list(DATES)
# A 明治神宮の年越し / B 椿神社の祓岩(カルーセル) / C 伊佐爾波神社 / D 轟神社 / E 金刀比羅宮の奥社(海外のみ)
# F 年末年始カレンダー(カルーセル・文字だけ) / G 洲崎神社 / H 初日の出(jpのみ)
# st: LV 溶岩石 / SD 轟神社 / T12 豆知識No.12(カルーセル) / CR 水晶 / AZ アマゾナイト / SG 洲崎神社 / T13 豆知識No.13(カルーセル)
ORDER = ['A', 'B', 'C', 'D', 'E', 'F', 'G']
PLAN = {}
for i, lang in enumerate(['en', 'zh', 'ko', 'fr', 'es']):
    PLAN[lang] = {DAYS[d]: ORDER[(d + i) % 7] for d in range(7)}
PLAN['jp'] = {DAYS[d]: ['A', 'B', 'C', 'D', 'H', 'F', 'G'][(d + 5) % 7] for d in range(7)}
PLAN['st'] = dict(zip(DAYS, ['LV', 'SD', 'T12', 'CR', 'AZ', 'SG', 'T13']))
CAROUSEL = {'B', 'F', 'T12', 'T13'}
TIME = {'en': '22:00', 'zh': '20:00', 'ko': '20:30', 'fr': '18:00', 'es': '18:30', 'jp': '21:30', 'st': '21:00'}

R = {}
def r(lang, theme, shots): R[(lang, theme)] = shots

# ---------- A 明治神宮の年越し(2025年12月31日の夜、アッキー撮影) ----------
r('en', 'A', [sh(P('M02', 0.30), 'Meiji Jingu on New Year’s Eve?', 'Tokyo, the night of Dec 31, 2025'),
              sh(P('M92', 0.50), 'Crowds at the main hall', 'for hatsumode, the first prayer of the year'),
              sh(P('M92', 0.90), 'Open all night on Dec 31', 'millions visit from Dec 31 to Jan 3'),
              sh(P('M02', 0.85), 'Save it for New Year in Tokyo', '1 min walk from JR Harajuku Station')])
r('zh', 'A', [sh(P('M92', 0.30), '跨年夜的明治神宮，\n是這樣的？', '東京・2025年12月31日夜'),
              sh(P('M02', 0.65), '正殿前擠滿了人', '為了新年第一次參拜「初詣」'),
              sh(P('M02', 0.15), '12月31日可以通宵參拜', '12/31〜1/3 有數百萬人參拜'),
              sh(P('M92', 0.85), '先收藏，跨年時用得到', 'JR原宿站步行1分鐘')])
r('ko', 'A', [sh(P('M02', 0.70), '12월 31일 밤, 메이지 신궁은?', '도쿄, 2025년 마지막 밤'),
              sh(P('M92', 0.62), '본전 앞은 사람들로 가득', '새해 첫 참배 ‘하쓰모데’'),
              sh(P('M02', 0.30), '12월 31일은 밤새 참배 가능', '12/31~1/3 수백만 명이 찾아요'),
              sh(P('M92', 0.15), '저장해 두고 도쿄 새해 여행에', 'JR 하라주쿠역에서 도보 1분')])
r('fr', 'A', [sh(P('M02', 0.55), 'Le Meiji-jingū le soir du 31 ?', 'Tokyo, nuit du 31 décembre 2025'),
              sh(P('M92', 0.40), 'La foule devant le sanctuaire', 'pour hatsumōde, la première prière de l’année'),
              sh(P('M92', 0.85), 'Ouvert toute la nuit le 31', 'des millions de visiteurs du 31/12 au 3/1'),
              sh(P('M02', 0.10), 'Enregistrez pour le Nouvel An', 'à 1 min de la gare JR Harajuku')])
r('es', 'A', [sh(P('M92', 0.70), '¿Así es el Meiji Jingu el 31 por la noche?', 'Tokio, 31 de diciembre de 2025'),
              sh(P('M02', 0.25), 'Gente ante el santuario', 'para el hatsumode, la primera visita del año'),
              sh(P('M92', 0.20), 'Abierto toda la noche el 31', 'millones de visitas del 31/12 al 3/1'),
              sh(P('M02', 0.80), 'Guárdalo para Año Nuevo en Tokio', 'a 1 min de la estación JR Harajuku')])
r('jp', 'A', [sh(P('M02', 0.40), '大晦日の夜の明治神宮、\nこうなります', 'アッキーが撮った2025年の年越し'),
              sh(P('M92', 0.55), '拝殿の前は、\n初詣の人でいっぱい', '東京・原宿'),
              sh(P('M92', 0.95), '大晦日は夜通し\nお参りできる', '東京の観光公式サイトより'),
              sh(P('M02', 0.90), '保存して、\n年越しの予定に', '原宿駅から歩いて1分')])

# ---------- C 伊佐爾波神社(愛媛・松山、2024年12月) ----------
r('en', 'C', [sh(P('I38T', 0.50), 'A 350-year-old red shrine by Dogo Onsen?', 'Isaniwa Shrine, Matsuyama'),
              sh(P('I32', 0.20), 'Rebuilt in 1667', 'a National Important Cultural Property'),
              sh(P('I38B', 0.50), 'Modeled on Kyoto’s Iwashimizu Hachimangu', 'in the Hachiman-zukuri style'),
              sh(P('I38R', 0.50), 'Save it for Matsuyama', '5–8 min walk from Dogo Onsen tram stop')])
r('zh', 'C', [sh(P('I38B', 0.50), '道後溫泉旁，\n有座350多年的朱紅神社？', '愛媛・松山 伊佐爾波神社'),
              sh(P('I32L', 0.50), '現在的社殿於1667年重建', '日本國家重要文化財'),
              sh(P('I38T', 0.50), '仿照京都石清水八幡宮', '「八幡造」的建築樣式'),
              sh(P('I38R', 0.50), '先收藏，去松山時用', '道後溫泉站步行5〜8分鐘')])
r('ko', 'C', [sh(P('I38', 0.50), '도고 온천 옆, 350년 넘은 붉은 신사?', '에히메 마쓰야마, 이사니와 신사'),
              sh(P('I32', 0.80), '지금의 사전은 1667년에 재건', '일본 국가 중요문화재'),
              sh(P('I38B', 0.50), '교토 이와시미즈하치만구를 본뜬', '‘하치만즈쿠리’ 양식'),
              sh(P('I32L', 0.50), '저장해 두고 마쓰야마 여행에', '도고온천역에서 도보 5~8분')])
r('fr', 'C', [sh(P('I38B', 0.50), 'Un sanctuaire rouge de 350 ans à Dōgo ?', 'Isaniwa-jinja, Matsuyama'),
              sh(P('I32', 0.50), 'Reconstruit en 1667', 'Bien culturel important du Japon'),
              sh(P('I38T', 0.50), 'Inspiré d’Iwashimizu Hachiman-gū', 'à Kyoto, style hachiman-zukuri'),
              sh(P('I38R', 0.50), 'Enregistrez pour Matsuyama', 'à 5–8 min du tram Dōgo Onsen')])
r('es', 'C', [sh(P('I38', 0.30), '¿Un santuario rojo de 350 años en Dogo?', 'Santuario Isaniwa, Matsuyama'),
              sh(P('I32L', 0.50), 'Reconstruido en 1667', 'Bien Cultural Importante de Japón'),
              sh(P('I38R', 0.50), 'Inspirado en Iwashimizu Hachimangu', 'de Kioto, estilo hachiman-zukuri'),
              sh(P('I38T', 0.50), 'Guárdalo para Matsuyama', 'a 5–8 min del tranvía Dogo Onsen')])
r('jp', 'C', [sh(P('I38T', 0.50), '道後温泉のそばに、\n朱塗りの神社', '愛媛・松山 伊佐爾波神社'),
              sh(P('I32', 0.30), '今の社殿は\n1667年の建て替え', '国の重要文化財'),
              sh(P('I38B', 0.50), '京都・石清水八幡宮を\n模した「八幡造」', ''),
              sh(P('I38', 0.60), '保存して、\n道後温泉の旅に', '道後温泉駅から歩いて5〜8分')])

# ---------- D 轟神社(徳島・海陽町、2025年2月)。滝の名前は書かない(推定のため) ----------
r('en', 'D', [sh(P('T41', 0.50), 'A waterfall deep in the forest', 'Kaiyo, Tokushima'),
              sh(P('T08', 0.40), 'Todoroki Shrine', 'founded in 1591, says the shrine’s sign'),
              sh(P('T18', 0.75), 'Every November, the mikoshi', 'goes into the waterfall at the festival'),
              sh(P('T01', 0.50), 'Save it for a Shikoku trip', 'Photos: our guide Akki, Feb 2025')])
r('zh', 'D', [sh(P('T04', 0.50), '石階盡頭的神社？', '德島・海陽町'),
              sh(P('T18', 0.80), '「轟神社」', '神社看板：創建於1591年'),
              sh(P('T41', 0.40), '每年11月的例大祭', '神轎會進入瀑布'),
              sh(P('T12', 0.50), '先收藏，去四國時用', '照片：嚮導 Akki（2025年2月）')])
r('ko', 'D', [sh(P('T41', 0.30), '숲속 깊은 곳의 폭포?', '도쿠시마 가이요초'),
              sh(P('T01', 0.40), '‘도도로키 신사(轟神社)’', '안내판: 1591년 창건'),
              sh(P('T18', 0.20), '매년 11월 예대제에는', '가마(미코시)가 폭포로 들어가요'),
              sh(P('T08', 0.60), '저장해 두고 시코쿠 여행에', '사진: 가이드 Akki (2025년 2월)')])
r('fr', 'D', [sh(P('T08', 0.55), 'Un torii rouge sous les cèdres ?', 'Kaiyō, Tokushima'),
              sh(P('T18', 0.50), 'Todoroki-jinja', 'fondé en 1591, selon le panneau'),
              sh(P('T41', 0.60), 'En novembre, le palanquin', 'entre dans la cascade lors de la fête'),
              sh(P('T92', 0.50), 'Enregistrez pour Shikoku', 'Photos : notre guide Akki, février 2025')])
r('es', 'D', [sh(P('T12', 0.45), '¿Un santuario en la montaña?', 'Kaiyo, Tokushima'),
              sh(P('T18', 0.30), 'Santuario Todoroki', 'fundado en 1591, según su cartel'),
              sh(P('T41', 0.70), 'Cada noviembre, el mikoshi', 'entra en la cascada durante la fiesta'),
              sh(P('T04', 0.50), 'Guárdalo para Shikoku', 'Fotos: nuestro guía Akki, febrero de 2025')])
r('jp', 'D', [sh(P('T41', 0.45), '神社の奥に、\nこんな滝', '徳島・海陽町 轟神社'),
              sh(P('T18', 0.65), '創建は1591年', '神社の看板より'),
              sh(P('T18', 0.15), '例大祭では\n神輿が滝に入る', '11月第2日曜日'),
              sh(P('T04', 0.50), '保存して、\n四国の旅に', '写真：アッキー（2025年2月）')])

# ---------- E 金刀比羅宮の奥社(海外のみ。本人の顔が写るため) ----------
r('en', 'E', [sh(P('K38', 0.50), 'Would you climb 1,368 stone steps?', 'Kotohira-gu (Konpira-san), Kagawa'),
              sh(P('K25', 1.00), '785 steps to the main shrine', '1,368 to the inner shrine, Okusha'),
              sh(P('K70', 0.50), 'Itoku-no-iwa', 'the cliff behind the inner shrine'),
              sh(P('K38', 0.20), 'Save it for your Kagawa trip', 'Photos: our guide Akki')])
r('zh', 'E', [sh(P('K25', 1.00), '1368級石階，\n你爬得上去嗎？', '香川・金刀比羅宮'),
              sh(P('K38', 0.40), '到本宮785級', '到奧社共1368級'),
              sh(P('K70', 0.35), '奧社後方的斷崖「威德巖」', '奧社的看板'),
              sh(P('K38', 0.80), '先收藏，去香川時用', '照片：嚮導 Akki')])
r('ko', 'E', [sh(P('K38', 0.35), '돌계단 1,368단, 올라갈 수 있나요?', '가가와, 고토히라구(곤피라상)'),
              sh(P('K70', 0.60), '오쿠샤 뒤의 절벽 ‘이토쿠노이와’', '안내판'),
              sh(P('K25', 1.00), '본궁까지 785단', '오쿠샤까지 1,368단'),
              sh(P('K38', 0.70), '저장해 두고 가가와 여행에', '사진: 가이드 Akki')])
r('fr', 'E', [sh(P('K25', 1.00), 'Monteriez-vous 1 368 marches ?', 'Kotohira-gū (Konpira-san), Kagawa'),
              sh(P('K38', 0.55), '785 marches jusqu’au sanctuaire principal', '1 368 jusqu’à l’Okusha'),
              sh(P('K70', 0.65), 'Itoku-no-iwa', 'la falaise derrière l’Okusha'),
              sh(P('K38', 0.30), 'Enregistrez pour Kagawa', 'Photos : notre guide Akki')])
r('es', 'E', [sh(P('K38', 0.65), '¿Subirías 1.368 escalones?', 'Kotohira-gu (Konpira-san), Kagawa'),
              sh(P('K70', 0.40), 'Itoku-no-iwa', 'el acantilado tras el santuario interior'),
              sh(P('K25', 1.00), '785 escalones al santuario principal', '1.368 hasta el Okusha'),
              sh(P('K38', 0.30), 'Guárdalo para Kagawa', 'Fotos: nuestro guía Akki')])

# ---------- G 洲崎神社(千葉・館山) ----------
r('en', 'G', [sh(P('S52', 0.50), 'A torii at the edge of the sea?', 'Susaki, Tateyama, Chiba'),
              sh(P('S55', 0.45), 'Susaki Shrine', 'near the tip of the Boso Peninsula'),
              sh(P('S58', 0.50), 'Facing the mouth of Tokyo Bay', 'across the water: Yokosuka'),
              sh(P('S56', 0.55), 'Save it for a Chiba trip', 'Photos: our guide Akki')])
r('zh', 'G', [sh(P('S58', 0.45), '面向大海的神社？', '千葉・館山 洲崎'),
              sh(P('S56', 0.50), '「洲崎神社」', '房總半島的西南端'),
              sh(P('S52', 0.35), '面對東京灣的入口', '對岸就是橫須賀'),
              sh(P('S55', 0.60), '先收藏，去千葉時用', '照片：嚮導 Akki')])
r('ko', 'G', [sh(P('S56', 0.40), '바다를 바라보는 도리이?', '지바 다테야마, 스노사키'),
              sh(P('S52', 0.60), '‘스사키 신사(洲崎神社)’', '보소반도 남서쪽 끝'),
              sh(P('S55', 0.30), '도쿄만 입구를 마주 보고', '바다 건너편은 요코스카'),
              sh(P('S58', 0.60), '저장해 두고 지바 여행에', '사진: 가이드 Akki')])
r('fr', 'G', [sh(P('S55', 0.55), 'Un torii face à l’océan ?', 'Susaki, Tateyama (Chiba)'),
              sh(P('S58', 0.35), 'Sanctuaire Susaki', 'au bout de la péninsule de Bōsō'),
              sh(P('S56', 0.30), 'Face à l’entrée de la baie de Tokyo', 'en face : Yokosuka'),
              sh(P('S52', 0.65), 'Enregistrez pour Chiba', 'Photos : notre guide Akki')])
r('es', 'G', [sh(P('S52', 0.25), '¿Un torii al borde del mar?', 'Susaki, Tateyama (Chiba)'),
              sh(P('S55', 0.70), 'Santuario Susaki', 'en el extremo de la península de Boso'),
              sh(P('S58', 0.65), 'Frente a la entrada de la bahía de Tokio', 'al otro lado: Yokosuka'),
              sh(P('S56', 0.70), 'Guárdalo para Chiba', 'Fotos: nuestro guía Akki')])
r('jp', 'G', [sh(P('S56', 0.60), '海をのぞむ、\n白い鳥居', '千葉・館山 洲崎神社'),
              sh(P('S58', 0.55), '東京湾の入り口に\n面した場所', '対岸は神奈川・横須賀'),
              sh(P('S52', 0.45), '海辺に立つ鳥居', ''),
              sh(P('S55', 0.40), '保存して、\n房総の旅に', '写真：アッキー')])

# ---------- H 初日の出(jp のみ) ----------
r('jp', 'H', [sh(P('N11', 0.50), '2025年の元日、\nアッキーが見た夜明け', '東京スカイツリーと初日の出前の空'),
              sh(P('N10', 0.50), '2027年の東京の日の出は\n6時50分', '国立天文台の暦より'),
              sh(P('N11', 0.15), '見るなら、\n東の空がひらけた場所で', '日の出の少し前から'),
              sh(P('N10', 0.40), '保存して、\n元日の朝に', 'あなたは初日の出、見る派？')])

# ---------- st(天然石・アッキー本人のアカウント) ----------
r('st', 'LV', [sh(P('LV1', 0.50), '小さな穴がいっぱいの、\n黒い石', ''),
               sh(P('LV2', 0.50), '溶岩石', '火山の溶岩が冷えて固まった石'),
               sh(P('LV1', 0.20), '穴が多いので、\n見た目より軽い', ''),
               sh(P('LV2', 0.80), '保存して、\n石選びのときに', '魂の系統鑑定はプロフィールから')])
r('st', 'SD', [sh(P('T98', 0.50), '徳島の山あいの\n神社へ', '2025年2月'),
               sh(P('T08', 0.60), '大きな杉と、\n朱い鳥居', '轟神社（徳島・海陽町）'),
               sh(P('T10', 0.50), '龍の手水', ''),
               sh(P('T92', 0.45), '保存して、\n四国の旅に', '')])
r('st', 'CR', [sh(P('CR1', 0.50), 'クリスマスイブに、\n透明な石を', ''),
               sh(P('CR2', 0.50), '水晶', '日本では4月の誕生石のひとつ'),
               sh(P('CR1', 0.25), 'どんな色の服にも\n合わせやすい', ''),
               sh(P('CR2', 0.80), '保存して、\n石選びのときに', '魂の系統鑑定はプロフィールから')])
r('st', 'AZ', [sh(P('AZ1', 0.50), '青緑に、\n白いすじ模様', ''),
               sh(P('AZ2', 0.50), 'アマゾナイト', '長石の仲間'),
               sh(P('AZ3', 0.50), '名前はアマゾン川に\nちなむと言われます', ''),
               sh(P('AZ1', 0.80), '保存して、\n石選びのときに', '魂の系統鑑定はプロフィールから')])
r('st', 'SG', [sh(P('S38', 0.50), '海の向こうは、\n横須賀', '千葉・館山の洲崎'),
               sh(P('S55', 0.55), '洲崎神社の鳥居', ''),
               sh(P('S54', 0.50), '鳥居の前の石', ''),
               sh(P('S58', 0.40), '保存して、\n房総の旅に', '')])

# 12/17 dot監修: 白い余白が広い天然石リールは寄りで見せる(石を画面いっぱいに)
for _k, _zs in ((('st', 'CR'), (1.9, 2.1, 1.8, 1.7)), (('st', 'AZ'), (1.8, 2.0, 1.9, 1.7))):
    for _s, _z in zip(R[_k], _zs):
        _s['z'] = _z
        _s['y'] = 0.95
for _s in R[('st', 'LV')]:
    _s['z'] = 1.5
    _s['y'] = 0.9
for _s in R[('st', 'AZ')][1:3]:
    _s['y'] = 0.55
