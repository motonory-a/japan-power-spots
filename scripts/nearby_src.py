# 近くのお店(インバウンド向け)の元データ(2026-11-29〜)
# キー:スポットの Wikidata。1軒ずつ公式サイト(または運営会社の公式ページ)で確かめたことだけを書く。
# 営業時間・値段は書かない(変わるため)。「最新は公式サイトで」とリンクする。評価・順位は付けない。
# kind: cafe / sweets / meal / souvenir / experience
# facts: 公式で確かめた旅行者向けの情報(en_menu / cards / veg / reserve)。わからないものは書かない。
CHECKED = '2026-11-29'
LIVE = True  # 2026-11-29 アッキーOKで本番に出した
N = {
 'Q714828': [  # 伏見稲荷大社
  dict(ja='Vermillion - espresso bar & info.', osm='', pics=['nr-vermillion'], en='Vermillion – espresso bar & info.', kind='cafe', walk=3,
       note_en='A Melbourne-style espresso bar named after the vermilion torii, run by a family whose tea house has stood on Inari mountain for over a century.',
       url='https://www.vermillioncafe.com/', facts={}, src=['https://www.vermillioncafe.com/access', 'https://www.vermillioncafe.com/yakuriki']),
  dict(ja='Vermillion - cafe.', osm='', pics=['nr-vermillion-cafe'], en='Vermillion – cafe.', kind='cafe', walk=7,
       note_en='The bigger sister café: espresso, matcha latte and brunch plates made with Kyoto ingredients.',
       url='https://www.vermillioncafe.com/cafe', facts={'veg': 'Vegetarian and vegan dishes on the menu'}, src=['https://www.vermillioncafe.com/cafe']),
  dict(ja='祢ざめ家', en='Nezameya', kind='meal', walk=2, osm='祢ざめ家',
       note_en='An eatery at the shrine approach said to date from 1540 — the name is credited to Toyotomi Hideyoshi. Known for inari sushi, grilled eel and quail skewers.',
       url='http://nezameya.com/', facts={'cards': 'Cash only'}, pics=['nr-nezameya', 'nr-inari-sushi'], src=['https://www.gltjp.com/ja/directory/item/14674/']),
 ],
 'Q615183': [  # 浅草寺
  dict(ja='舟和 本店', osm='舟和.*本店', pics=['nr-funawa', 'nr-funawa-yokan'], en='Funawa (main shop)', kind='sweets', walk=5,
       note_en='The shop that created imo-yokan, a sweet-potato confection, in 1902. Buy it downstairs or sit in the tea room upstairs.',
       url='https://funawa.jp/', facts={}, src=['https://funawa.jp/fr/1', 'https://funawa.jp/fr/129']),
  dict(ja='浅草今半 国際通り本店', osm='今半', pics=['nr-imahan', 'nr-imahan-don'], en='Asakusa Imahan (Kokusai-dori main restaurant)', kind='meal', walk=12,
       note_en='Sukiyaki of Japanese Black beef, served since 1895. A splurge — the lunch bowls are the easier way in.',
       url='https://www.asakusaimahan.co.jp/kokusai', facts={'cards': 'Credit cards accepted', 'reserve': 'Reservations by phone'}, src=['https://www.asakusaimahan.co.jp/kokusai', 'https://www.asakusaimahan.co.jp/company/']),
  dict(ja='梅園 浅草本店', en='Umezono (Asakusa main shop)', kind='sweets', walk=4, osm='梅園',
       note_en="A sweets house since 1854 that began as a tea stall in a corner of one of Senso-ji's sub-temples. Its signature is awa-zenzai: warm millet mochi under smooth red bean paste.",
       url='https://www.instagram.com/asakusa_umezono1854/', facts={}, pics=['nr-umezono', 'nr-awazenzai'], src=['https://www.asakusa-umezono.co.jp/']),
 ],
 'Q221716': [  # 清水寺
  dict(ja='七味家本舗 清水本店', osm='七味家', pics=['nr-shichimiya2', 'nr-shichimi'], en='Shichimiya Honpo (Kiyomizu main shop)', kind='souvenir', walk=5,
       note_en='Shichimi (seven-spice chili) blended here since around 1655, at the corner where Sannenzaka meets Kiyomizu-zaka. A light, easy souvenir.',
       url='https://www.shichimiya.co.jp/', facts={}, src=['https://www.shichimiya.co.jp/company', 'https://www.shichimiya.co.jp/store']),
  dict(ja='% ARABICA 京都東山', osm='[Aa]rabica|アラビカ', pics=['nr-arabica', 'nr-arabica-latte'], en='% Arabica Kyoto Higashiyama', kind='cafe', walk=12,
       note_en="One of the first two shops of the Kyoto-born coffee brand, in the Higashiyama old town around the temple.",
       url='https://arabica.com/en/location/arabica-kyoto-higashiyama/', facts={}, src=['https://arabica.com/en/location/arabica-kyoto-higashiyama/']),
  dict(ja='梅園 清水店', en='Umezono (Kiyomizu shop)', kind='sweets', walk=6, osm='梅園',
       note_en='A Kyoto sweets house founded in 1927, on Sannenzaka. Best known for mitarashi dango — small rice dumplings in a sweet soy glaze. Tables and tatami seating.',
       url='https://umezono-kyoto.com/', facts={'cards': 'Credit cards accepted'}, pics=['nr-umezono-kyoto', 'nr-mitarashi'], src=['https://www.gltjp.com/en/directory/item/14517/']),
 ],
 'Q11581011': [  # 伊勢神宮 内宮(皇大神宮)
  dict(ja='赤福 本店', en='Akafuku (main shop)', kind='sweets', walk=8, osm='赤福',
       note_en='Makers of akafuku mochi since 1707: soft rice cake under red bean paste, its three ridges said to mirror the Isuzu River. The main shop, rebuilt in 1877, opens early for morning worshippers.',
       url='https://www.akafuku.co.jp/', facts={}, pics=['nr-akafuku', 'nr-akafuku-mochi'], src=['https://www.iseshima-kanko.jp/en/en-gourmet/1366', 'https://www.akafuku.co.jp/']),
  dict(ja='すし久', en='Sushikyu', kind='meal', walk=8, osm='すし久',
       note_en='A sushi shop opened in the 1830s that later became a ryokan; the restored building looks out over the Isuzu River. The dish to try is tekone-zushi, marinated bonito on vinegared rice.',
       url='https://www.okageyokocho.co.jp/', facts={'cards': 'Credit cards accepted'}, pics=['nr-sushikyu', 'nr-tekone'], src=['https://www.gltjp.com/ja/directory/item/14167/', 'https://iseshima-kanko.jp/en/en-gourmet/1842']),
 ],
 'Q191763': [  # 厳島神社
  dict(ja='藤い屋 宮島本店', en='Fujiiya (Miyajima main shop)', kind='sweets', walk=5, osm='藤い屋',
       note_en='A long-running momiji manju maker — maple-leaf cakes filled with red bean paste. You can sit down and eat them freshly baked.',
       url='https://www.fujiiya.co.jp/', facts={}, pics=['nr-fujiiya'], src=['https://www.city.hiroshima.lg.jp/hiroshima-brand/tokusan/1026502/1026507/1014699.html']),
  dict(ja='牡蠣屋', en='Kakiya', kind='meal', walk=5, osm='牡蠣屋',
       note_en='An oyster specialist on the main shopping street. Oysters from Jigozen, just across the water, are grilled over a fierce flame at the door; there is wine too.',
       url='https://www.kaki-ya.jp/', facts={'cards': 'Cash only'}, pics=['nr-kakiya', 'nr-yakigaki'], src=['https://www.gltjp.com/ja/directory/item/11424/']),
 ],
 'Q710786': [  # 太宰府天満宮
  dict(ja='かさの家', en='Kasanoya', kind='sweets', walk=4, osm='かさの家',
       note_en='Started in 1922 as an inn on the approach, selling umegae-mochi — a grilled rice cake with red bean filling, stamped with a plum blossom. There is a tea room for matcha too.',
       url='http://www.kasanoya.com/', facts={}, pics=['nr-kasanoya', 'nr-umegae'], src=['https://www.crossroadfukuoka.jp/spot/10574']),
  dict(ja='スターバックス コーヒー 太宰府天満宮表参道店', en='Starbucks Coffee Dazaifu Tenmangu Omotesando', kind='cafe', walk=5, osm='スターバックス',
       note_en='A 2011 shop by architect Kengo Kuma, built from some 2,000 interlocking wooden sticks that run from the street to a small garden at the back.',
       url='https://www.starbucks.co.jp/store/concept/dazaifu/', facts={'veg': 'Plant-based items available'}, pics=['nr-starbucks-dazaifu'], src=['https://www.gltjp.com/zh-hans/directory/item/13309/']),
 ],
 'Q287165': [  # 明治神宮
  dict(ja='CAFÉ 杜のテラス', en='Café Mori no Terrace', kind='cafe', walk=10, osm='杜のテラス',
       note_en="A café inside the shrine grounds by the south entrance. Part of its woodwork comes from trees that fell naturally in the shrine's forest, and the chair backs name the kind of wood.",
       url='https://www.meijijingu.or.jp/', facts={}, pics=['nr-morinoterrace', 'nr-mori-cafe'], src=['https://www.mlit.go.jp/tagengo-db/H30-00538.html']),
  dict(ja='フォレストテラス明治神宮', en='Forest Terrace Meiji Jingu', kind='meal', walk=5, osm='フォレストテラス',
       note_en='Restaurants, a rest area and souvenir shops run within the shrine grounds, along the south approach.',
       url='https://www.meijijingu.or.jp/', facts={}, pics=['nr-forestterrace'], src=['https://www.mlit.go.jp/tagengo-db/H30-00538.html']),
 ],
 'Q460367': [  # 東大寺
  dict(ja='吉野本葛 天極堂 奈良本店', en='Tenkyokudo (Nara main shop)', kind='meal', walk=8, osm='天極堂',
       note_en="Run by a kudzu-starch maker founded in 1870, on the site of Todai-ji's old west gate. Kudzu noodles, sesame tofu and kuzumochi — a gentle, very Nara meal.",
       url='https://www.kudzu.co.jp/', facts={'cards': 'Credit cards accepted'}, pics=['nr-tenkyokudo', 'nr-kuzumochi'], src=['https://www.gltjp.com/ja/directory/item/11856/']),
  dict(ja='工場跡事務室', en='Kojoato Jimushitsu', kind='cafe', walk=15, osm='工場跡事務室',
       note_en='A café in the office of an old lactic-drink factory, a registered cultural property. Yamato tea drinks and a weekend morning set.',
       url='https://www.kojoato.jp/', facts={'en_menu': 'Menu has English', 'cards': 'Cash only'}, pics=['nr-kojoato', 'nr-yamatocha'], src=['https://www.gltjp.com/zh-hant/directory/item/13122/']),
 ],
}
