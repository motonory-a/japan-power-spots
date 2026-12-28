# GURUME-RECHECK-666 組2

## 要点
公開データ 51〜100（50店）。主資料を読めた店 50。新たな閉店・移転を確定した店0。時刻の断定を止める店0。未確認を営業継続とみなさない。

79 小教院の「12月は閉店の場合あり」は臨時。公開欄にも注意がある。87は売切れ終了。53は火曜を確認、通常時間の確定は保留。日光の冬季4店は画像等の再確認が必要。

## 直す前／直した後
公開値は変更なし。main 3ba6286 の data/food-shops 県別2桁ファイル順、配列順。2026-12-29 JST。掲載の公式・施設等のURL本文で店名を正規化し、閉店、移転、休業の文脈と時刻・曜日を調べた。予約、店への連絡はなし。

## Claudeに確認してほしいこと
「名」は店名または括弧前の表記を検出。「値あり」は掲載の数値時刻または休みの曜日語が資料中にそろうことだけを示す。別支店・期間・例外の判定は未確認。「補」は別資料で補足。「個別」は日付や例外等の要読解。「要確認」は値を再現できないか不足。「未掲載」は hours / closed 欄なし。全店の臨時カレンダーや営業実態は未確認。店名照合不足・取得不可は採用前に再確認。

|No|店・出典|店名|公開時間|照合|公開の休み|照合|閉店・移転|
|--:|---|---|---|---|---|---|---|
|51|[ヴィ･ド･フランス](https://www.s-pal.jp/yamagata/floormap/%e3%83%b4%e3%82%a3%ef%bd%a5%e3%83%89%ef%bd%a5%e3%83%95%e3%83%a9%e3%83%b3%e3%82%b9/) [補1](https://www.s-pal.jp/yamagata/restaurant/)|名|7:30～19:30|値あり|—|未掲載|新規確証なし|
|52|[地酒と和食 三十三間堂](https://washington-hotels.jp/yamagata-nanokamachi/restaurant/) |名|平日昼11:30〜14:00|値あり|昼は土日祝休み、夜は日祝休み|個別|新規確証なし|
|53|[御菓子司 山田家](https://www.fukimame.com/) |名|9:00〜18:00|要確認9:00・18:00|通常火曜|値あり|新規確証なし|
|54|[とんかつ和幸](https://www.s-pal.jp/koriyama/floormap/%e3%81%a8%e3%82%93%e3%81%8b%e3%81%a4%e5%92%8c%e5%b9%b8/) [補1](https://www.s-pal.jp/koriyama/restaurant/?doing_wp_cron=1798213653.2850298881530761718750)|名|11:00～21:30|値あり|—|未掲載|新規確証なし|
|55|[もりっしゅ](https://www.s-pal.jp/koriyama/floormap/%e3%82%82%e3%82%8a%e3%81%a3%e3%81%97%e3%82%85/) [補1](https://www.s-pal.jp/koriyama/restaurant/?doing_wp_cron=1798213653.2850298881530761718750)|名|11:00～20:30（LO20:00）|値あり|—|未掲載|新規確証なし|
|56|[デザート王国](https://www.s-pal.jp/koriyama/floormap/%e3%83%87%e3%82%b6%e3%83%bc%e3%83%88%e7%8e%8b%e5%9b%bd/) [補1](https://www.s-pal.jp/koriyama/restaurant/?doing_wp_cron=1798213653.2850298881530761718750)|名|8:30～20:00（LO19:30）|値あり|—|未掲載|新規確証なし|
|57|[湖穂里](https://www.s-pal.jp/koriyama/floormap/%e6%b9%96%e7%a9%82%e9%87%8c/) [補1](https://www.s-pal.jp/koriyama/restaurant/?doing_wp_cron=1798213653.2850298881530761718750)|名|11:00～21:00（LO20:30）|値あり|—|未掲載|新規確証なし|
|58|[蔵小町](https://www.s-pal.jp/koriyama/floormap/%e8%94%b5%e5%b0%8f%e7%94%ba/) [補1](https://www.s-pal.jp/koriyama/restaurant/?doing_wp_cron=1798213653.2850298881530761718750)|名|11:00～20:00（LO19:30）|値あり|—|未掲載|新規確証なし|
|59|[回転寿司みさき](https://www.excel-mito.com/shop/gourmet/shoplist01.jsp#shop_203) [補1](https://www.excel-mito.com/shop/gourmet/)|名|—|未掲載|—|未掲載|新規確証なし|
|60|[大香港厨房](https://www.excel-mito.com/shop/gourmet/shoplist01.jsp#shop_278) [補1](https://www.excel-mito.com/shop/gourmet/)|名|—|未掲載|—|未掲載|新規確証なし|
|61|[新潟十日町 魚沼食堂](https://www.excel-mito.com/shop/gourmet/shoplist01.jsp#shop_274) [補1](https://www.excel-mito.com/shop/gourmet/)|名|—|未掲載|—|未掲載|新規確証なし|
|62|[蕎麦処 まち庵](https://www.excel-mito.com/shop/gourmet/shoplist01.jsp#shop_308) [補1](https://www.excel-mito.com/shop/gourmet/)|名|—|未掲載|—|未掲載|新規確証なし|
|63|[鎌倉パスタ](https://www.excel-mito.com/shop/gourmet/shoplist01.jsp#shop_390) [補1](https://www.excel-mito.com/shop/gourmet/)|名|—|未掲載|—|未掲載|新規確証なし|
|64|[カフェレストラン ふじもと](https://www.meiji-yakata.com/ja/fujimoto/) [補1](https://www.meiji-yakata.com/information/nikkosogyo/2341/)|名|2027/3/31まで 月木11:30～17:00、金土日11:30～19:00。1/8以降の1月休業日 12・13・19・20・25～28日|要確認11:30・17:00・19:00|—|未掲載|新規確証なし|
|65|[ステーキハウス みはし](https://www.meiji-yakata.com/ja/mihashi/) [補1](https://www.meiji-yakata.com/information/nikkosogyo/2341/)|名|2027/3/31まで 月火水金11:30～17:00、土日11:30～19:30。1/8以降の1月休業日 8・14・15・21・22・25～28日|要確認11:30・17:00・19:30|—|未掲載|新規確証なし|
|66|[日光金谷ホテル メインダイニングルーム](https://www.kanayahotel.co.jp/nkh/restaurant/dining/) |表記要照合|朝7:30～9:30、昼11:30～14:30、夜18～20時（終了は各LO）|値あり|—|未掲載|未確認|
|67|[西洋料理 明治の館](https://www.meiji-yakata.com/ja/meiji/) [補1](https://www.meiji-yakata.com/information/nikkosogyo/2341/)|名|2027/3/31まで 全曜日11:30～19:30|要確認11:30・19:30|—|未掲載|新規確証なし|
|68|[霧降高原 山のレストラン](https://www.meiji-yakata.com/ja/kirifuri/) [補1](https://www.meiji-yakata.com/information/nikkosogyo/2341/)|名|2027/3/31まで 月木11:00～16:30、金土日11:00～19:00。1/8以降の1月休業日 12・13・19・20・25～29日|要確認11:00・16:30・19:00|—|未掲載|新規確証なし|
|69|[なかじゅう亭](https://www.opa-club.com/takasaki/shop/2200) [補1](https://www.opa-club.com/takasaki/search?category=3)|名|—|未掲載|—|未掲載|新規確証なし|
|70|[ウドンのな](https://www.opa-club.com/takasaki/shop/4919) [補1](https://www.opa-club.com/takasaki/search?category=3)|名|—|未掲載|—|未掲載|新規確証なし|
|71|[カフェ 高崎じまん](https://www.opa-club.com/takasaki/shop/2203) [補1](https://www.opa-club.com/takasaki/search?category=3)|名|—|未掲載|—|未掲載|新規確証なし|
|72|[サブリナ パスタ＆クラムチャウダー](https://www.opa-club.com/takasaki/shop/2195) [補1](https://www.opa-club.com/takasaki/search?category=3)|名|—|未掲載|—|未掲載|新規確証なし|
|73|[フラゴラ](https://www.opa-club.com/takasaki/shop/6847) [補1](https://www.opa-club.com/takasaki/search?category=3)|名|—|未掲載|—|未掲載|新規確証なし|
|74|[セタリア](https://www.seibu-leisure.co.jp/matsuri/utage/index.html) [補1](https://www.seibu-leisure.co.jp/matsuri/info/44807/index.html) [補2](https://www.seibu-leisure.co.jp/matsuri/serviceguide/index.html)|名|10時開店|値あり|—|未掲載|新規確証なし|
|75|[塩そば専門店 麺屋ギャオス 秩父店](https://gyaos-ramen.com/shop/chichibu/) |名|11:00～14:30（LO14:00）、金土のみ17:30～22:30（LO22:00）|値あり|臨時休業あり。2026年12月31日休業|個別|新規確証なし|
|76|[手打ちそば 武蔵屋](https://www.chichibu-musashiya.co.jp/) [補1](https://www.chichibuji.gr.jp/spot/spot-syousai25/) [補2](https://www.chichibu-musashiya.co.jp/news/2020/06/268/)|名|平日11:00～16:00、土日祝11:00～15:00|値あり|火曜、臨時休業あり|値あり|新規確証なし|
|77|[田舎屋](https://www.chichibuji.gr.jp/spot/spot-syousai119/) |名|11:00～21:00（LO20:30）|値あり|不定休|値あり|新規確証なし|
|78|[秩父ガネーシャ（Cafe&Bar CHICHIBU GANESHA）](https://rajmohan-chichibu-ganesh.jp/) [補1](https://rajmohan-chichibu-ganesh.jp/access/) [補2](https://rajmohan-chichibu-ganesh.jp/menu-display/) [補3](https://www.chichibuji.gr.jp/spot/spot-syousai36/)|名|15:00～24:00（変更の場合あり）|値あり|不定休|値あり|新規確証なし|
|79|[小教院](https://www.mitsuminejinja.or.jp/kounkaku/shoukyouin/) |名|9:00～17:00（店内LO・持ち帰り16:30）|値あり|2/3・4/8貸切。十五夜・十三夜は午前のみ、12月休業の場合あり|12月臨休あり|12月臨時|
|80|[秩父そば 武蔵野うどん](https://www.seibu-leisure.co.jp/matsuri/utage/index.html) [補1](https://www.seibu-leisure.co.jp/matsuri/info/44807/index.html)|表記要照合|平日11:00～18:30、土日祝11:00～19:30|値あり|—|未掲載|未確認|
|81|[秩父祭拉麺](https://www.seibu-leisure.co.jp/matsuri/utage/index.html) [補1](https://www.seibu-leisure.co.jp/matsuri/info/44807/index.html)|表記要照合|平日11:00～18:30、土日祝11:00～19:30|値あり|—|未掲載|未確認|
|82|[道の駅 大滝温泉 お食事処郷路館](https://www.michinoeki-network.jp/otaki/) |表記要照合|食堂11:00～16:00、売店10:00～16:00|値あり|木曜|値あり|未確認|
|83|[なごみの米屋 總本店](https://nagomi-yoneya.co.jp/souhonten/) |名|通常8:00～18:00（年末年始変更）|値あり|—|未掲載|新規確証なし|
|84|[なごみの米屋 門前店](https://nagomi-yoneya.co.jp/monzenten/) |名|9:00～18:00（年始変更）|値あり|—|未掲載|新規確証なし|
|85|[上町菊屋](https://kamicho-kikuya.com/) |名|月～土11:00～21:00（LO20:00）、日11:00～18:00（LO17:00）|値あり|なし|個別|新規確証なし|
|86|[夢香台 駿河屋](https://unagi-surugayamukodai.jp/) |名|平日11:00～21:00、土日祝10:00～21:00（LO20:00）|値あり|不定休|値あり|新規確証なし|
|87|[日本料理 菊屋](https://kikuyanarita.jp/) |名|10:00～21:00（LO20:00、早まる場合あり）|値あり|なし|個別|売切れ|
|88|[ダイニング・カフェ「ベルテンポ」](https://edmont.metropolitan.jp/restaurant/list/beltempo/index.html) [補1](https://edmont.metropolitan.jp/access/index.html) [補2](https://edmont.metropolitan.jp/info/yearendnewyear.html)|名|—|未掲載|—|未掲載|新規確証なし|
|89|[パティスリー エドモント](https://edmont.metropolitan.jp/restaurant/index.html) [補1](https://edmont.metropolitan.jp/access/index.html) [補2](https://edmont.metropolitan.jp/info/yearendnewyear.html)|名|12/28〜1/4は8〜19時（ケーキは10時から）|補・値あり|—|未掲載|新規確証なし|
|90|[日本料理「平川」](https://edmont.metropolitan.jp/restaurant/list/hirakawa/index.html) [補1](https://edmont.metropolitan.jp/access/index.html) [補2](https://edmont.metropolitan.jp/info/yearendnewyear.html)|名|—|未掲載|—|未掲載|新規確証なし|
|91|[鉄板焼「山彦」](https://edmont.metropolitan.jp/restaurant/list/yamahiko/index.html) [補1](https://edmont.metropolitan.jp/access/index.html) [補2](https://edmont.metropolitan.jp/info/yearendnewyear.html)|名|—|未掲載|水曜|値あり|新規確証なし|
|92|[鮨「海彦」](https://edmont.metropolitan.jp/restaurant/index.html) [補1](https://edmont.metropolitan.jp/access/index.html) [補2](https://edmont.metropolitan.jp/info/yearendnewyear.html)|名|—|未掲載|水曜|値あり|新規確証なし|
|93|[VIEW & DINING THE SKY](https://www.newotani.co.jp/tokyo/restaurant/sky/) [補1](https://www.newotani.co.jp/tokyo/restaurant/) [補2](https://www.newotani.co.jp/tokyo/access/)|名|—|未掲載|—|未掲載|新規確証なし|
|94|[ガーデンラウンジ](https://www.newotani.co.jp/tokyo/restaurant/gardenlounge/) [補1](https://www.newotani.co.jp/tokyo/restaurant/) [補2](https://www.newotani.co.jp/tokyo/access/)|名|—|未掲載|—|未掲載|新規確証なし|
|95|[パティスリーSATSUKI](https://www.newotani.co.jp/tokyo/restaurant/p-satsuki/) [補1](https://www.newotani.co.jp/tokyo/restaurant/) [補2](https://www.newotani.co.jp/tokyo/access/)|名|—|未掲載|—|未掲載|新規確証なし|
|96|[大観苑](https://www.newotani.co.jp/tokyo/restaurant/taikanen/) [補1](https://www.newotani.co.jp/tokyo/restaurant/) [補2](https://www.newotani.co.jp/tokyo/access/)|名|—|未掲載|—|未掲載|新規確証なし|
|97|[鉄板焼 石心亭](https://www.newotani.co.jp/tokyo/restaurant/sekishin/) |名|—|未掲載|—|未掲載|新規確証なし|
|98|[くら寿司](https://mitten-foris.jp/shop/gourmet/shoplist01.jsp) [補1](https://mitten-foris.jp/shop/access.jsp)|名|—|未掲載|—|未掲載|新規確証なし|
|99|[叙々苑](https://mitten-foris.jp/shop/gourmet/shoplist01.jsp) |名|11:00〜22:00|値あり|—|未掲載|新規確証なし|
|100|[牛カツ 京都勝牛](https://mitten-foris.jp/shop/gourmet/shoplist01.jsp) |名|11:00〜22:00|値あり|—|未掲載|新規確証なし|
