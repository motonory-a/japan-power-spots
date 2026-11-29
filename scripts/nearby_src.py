# 近くのお店(インバウンド向け)の元データ(2026-11-29〜)
# キー:スポットの Wikidata。1軒ずつ公式サイト(または運営会社の公式ページ)で確かめたことだけを書く。
# 営業時間・値段は書かない(変わるため)。「最新は公式サイトで」とリンクする。評価・順位は付けない。
# kind: cafe / sweets / meal / souvenir / experience
# facts: 公式で確かめた旅行者向けの情報(en_menu / cards / veg / reserve)。わからないものは書かない。
CHECKED = '2026-11-29'
N = {
 'Q714828': [  # 伏見稲荷大社
  dict(ja='Vermillion - espresso bar & info.', osm='Vermillion|ヴァーミリオン', pics=['nr-vermillion'], en='Vermillion – espresso bar & info.', kind='cafe', walk=3,
       note_en='A Melbourne-style espresso bar named after the vermilion torii, run by a family whose tea house has stood on Inari mountain for over a century.',
       url='https://www.vermillioncafe.com/', facts={}, src=['https://www.vermillioncafe.com/access', 'https://www.vermillioncafe.com/yakuriki']),
  dict(ja='Vermillion - cafe.', osm='Vermillion|ヴァーミリオン', pics=['nr-vermillion-cafe'], en='Vermillion – cafe.', kind='cafe', walk=7,
       note_en='The bigger sister café: espresso, matcha latte and brunch plates made with Kyoto ingredients.',
       url='https://www.vermillioncafe.com/cafe', facts={'veg': 'Vegetarian and vegan dishes on the menu'}, src=['https://www.vermillioncafe.com/cafe']),
 ],
 'Q615183': [  # 浅草寺
  dict(ja='舟和 本店', osm='舟和', pics=['nr-funawa', 'nr-funawa-yokan'], en='Funawa (main shop)', kind='sweets', walk=5,
       note_en='The shop that created imo-yokan, a sweet-potato confection, in 1902. Buy it downstairs or sit in the tea room upstairs.',
       url='https://funawa.jp/', facts={}, src=['https://funawa.jp/fr/1', 'https://funawa.jp/fr/129']),
  dict(ja='浅草今半 国際通り本店', osm='今半', pics=['nr-imahan', 'nr-imahan-don'], en='Asakusa Imahan (Kokusai-dori main restaurant)', kind='meal', walk=12,
       note_en='Sukiyaki of Japanese Black beef, served since 1895. A splurge — the lunch bowls are the easier way in.',
       url='https://www.asakusaimahan.co.jp/kokusai', facts={'cards': 'Credit cards accepted', 'reserve': 'Reservations by phone'}, src=['https://www.asakusaimahan.co.jp/kokusai', 'https://www.asakusaimahan.co.jp/company/']),
 ],
 'Q221716': [  # 清水寺
  dict(ja='七味家本舗 清水本店', osm='七味家', pics=['nr-shichimiya2', 'nr-shichimi'], en='Shichimiya Honpo (Kiyomizu main shop)', kind='souvenir', walk=5,
       note_en='Shichimi (seven-spice chili) blended here since around 1655, at the corner where Sannenzaka meets Kiyomizu-zaka. A light, easy souvenir.',
       url='https://www.shichimiya.co.jp/', facts={}, src=['https://www.shichimiya.co.jp/company', 'https://www.shichimiya.co.jp/store']),
  dict(ja='% ARABICA 京都東山', osm='[Aa]rabica|アラビカ', pics=['nr-arabica', 'nr-arabica-latte'], en='% Arabica Kyoto Higashiyama', kind='cafe', walk=12,
       note_en="One of the first two shops of the Kyoto-born coffee brand, in the Higashiyama old town around the temple.",
       url='https://arabica.coffee/locations/japan/kyoto/', facts={}, src=['https://arabica.coffee/locations/japan/kyoto/']),
 ],
}
