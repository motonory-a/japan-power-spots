# GURUME-RECHECK-666 組5

## 要点
公開データ 201〜250（50店）。主資料を読めた店 47。新たな閉店・移転を確定した店0。時刻の断定を止める店0。未確認を営業継続とみなさない。

201 萩月庵千ひろの移転は2021年4月で今回の新規移転には数えない。206 横町カフェは1/6・13・20・27休み。224〜226は公式の直接取得が403で未確認。

## 直す前／直した後
公開値は変更なし。main 3ba6286 の data/food-shops 県別2桁ファイル順、配列順。2026-12-29 JST。掲載の公式・施設等のURL本文で店名を正規化し、閉店、移転、休業の文脈と時刻・曜日を調べた。予約、店への連絡はなし。

## Claudeに確認してほしいこと
「名」は店名または括弧前の表記を検出。「値あり」は掲載の数値時刻または休みの曜日語が資料中にそろうことだけを示す。別支店・期間・例外の判定は未確認。「補」は別資料で補足。「個別」は日付や例外等の要読解。「要確認」は値を再現できないか不足。「未掲載」は hours / closed 欄なし。全店の臨時カレンダーや営業実態は未確認。店名照合不足・取得不可は採用前に再確認。

|No|店・出典|店名|公開時間|照合|公開の休み|照合|閉店・移転|
|--:|---|---|---|---|---|---|---|
|201|[萩月庵千ひろ](https://shimosuwaonsen.jp/food/2078/) [補1](https://shimosuwaonsen.jp/wp-content/uploads/2026/12/26-27-unasoba-list.pdf)|名|—|未掲載|水曜|値あり|2021年移転|
|202|[いろは堂 善光寺仲見世店](https://irohado.com/pages/nakamise) |名|平日9:00～16:00、土日祝9:00～17:00|値あり|12～3月は水曜、ほか不定休|値あり|新規確証なし|
|203|[ナカジマ会館](https://www.eki-midori.com/nagano/shop-list/restaurant/) [補1](https://www.eki-midori.com/m_info/nagano/2026/12/18614.php)|名|7:00～20:00|値あり|—|未掲載|新規確証なし|
|204|[信州蕎麦の草笛 MIDORI長野店](https://www.eki-midori.com/nagano/shop-list/restaurant/) |表記要照合|11:00～22:00（変更あり）|値あり|—|未掲載|未確認|
|205|[八幡屋礒五郎 本店](https://www.yawataya.co.jp/store/honten.php) |名|9:00～18:30|値あり|無休|値あり|新規確証なし|
|206|[横町カフェ](https://www.yawataya.co.jp/store/yokomachi.php) [補1](https://www.yawataya.co.jp/news/2026/12/year-end-holidays-2027.php)|名|10～17時（LO16:30）|値あり|2027年1月は水曜臨時休業|1月水曜休|新規確証なし|
|207|[蕎麦屋みのり 秋宮前店](https://shimosuwaonsen.jp/food/14598/) |名|—|未掲載|月・火曜、祝日営業|値あり|新規確証なし|
|208|[諏訪御湖鶴酒造場 蔵元直営ショップ](https://www.mikotsuru.com/company/) [補1](https://shimosuwaonsen.jp/food/4668/)|表記要照合|10:00～16:30（試飲LO16:00）、2027/1/1～3は9:00～14:00販売のみ|要確認14:00|水曜（一部例外）、2026/12/30～31、2027/1/4～6|値あり|未確認|
|209|[ERICK SOUTH](https://www.active-g.co.jp/shopguide/detail/index_cd-000028.html) [補1](https://www.active-g.co.jp/shopguide/category/index_category-gourmet.html)|名|11:00～15:00（LO14:30）、17:00～21:00（LO20:30）。休みは施設に準ずる|値あり|—|未掲載|新規確証なし|
|210|[ラーメンれんげ](https://www.active-g.co.jp/shopguide/detail/index_cd-000025.html) [補1](https://www.active-g.co.jp/shopguide/category/index_category-gourmet.html)|名|—|未掲載|—|未掲載|新規確証なし|
|211|[円相くらうど](https://www.active-g.co.jp/shopguide/detail/index_cd-000029.html) [補1](https://www.active-g.co.jp/shopguide/category/index_category-gourmet.html)|名|11:00～15:00（LO14:30）、17:00～22:30（LO22:00）。奇数月の第3火曜休|値あり|—|未掲載|新規確証なし|
|212|[回転寿司 魚喜](https://www.active-g.co.jp/shopguide/detail/index_cd-000032.html) [補1](https://www.active-g.co.jp/shopguide/category/index_category-gourmet.html)|名|—|未掲載|—|未掲載|新規確証なし|
|213|[鶏焼き肉食堂 カシワヤ](https://www.active-g.co.jp/shopguide/detail/index_cd-000024.html) [補1](https://www.active-g.co.jp/shopguide/category/index_category-gourmet.html)|名|—|未掲載|—|未掲載|新規確証なし|
|214|[FUJIBOKU](https://fujinomiya.gr.jp/guide/4691/) |名|11:00～22:00（LO20:00）|値あり|水曜・第3火曜|値あり|新規確証なし|
|215|[お座敷お好焼き・鉄板焼 じねん坊](https://www.teppan-jinenbou.com/) [補1](https://fujinomiya.gr.jp/guide/109/)|表記要照合|11:00～14:00（LO13:20）、17:00～21:00（LO20:20）|値あり|水曜・第1・3火曜ほか変則休業。2026/12/29～31、2027/1/4～6休業|値あり|未確認|
|216|[富士宮やきそばアンテナショップ](https://fujinomiya.gr.jp/guide/198/) |名|10:00～16:30 LO|値あり|なし|個別|新規確証なし|
|217|[富士山神田川楽座](https://kandagawarakuza.com/) [補1](https://fujinomiya.gr.jp/guide/2326/)|名|10:00～17:00|値あり|火・水曜|値あり|新規確証なし|
|218|[虹屋ミミ](https://fujinomiya.gr.jp/guide/146/) |名|11:00～15:00、16:30～19:00|値あり|火曜ほか不定休|値あり|新規確証なし|
|219|[あつた蓬莱軒 本店（陣屋）](https://www.houraiken.com/honten/index.html) [補1](https://www.houraiken.com/access.html)|名|11:30～14:00 LO、16:30～20:30 LO|補・値あり|水曜・第2・4木曜、祝日営業・振替あり|要確認水・木|新規確証なし|
|220|[あつた蓬莱軒 神宮店](https://www.houraiken.com/jingu/index.html) [補1](https://www.houraiken.com/access.html)|名|11:30～14:30 LO、16:30～20:30 LO|補・値あり|火曜・第2・4月曜、祝日営業・振替あり|要確認火・月|新規確証なし|
|221|[きよめ餅総本家 本家](https://kiyome.net/company/) |表記要照合|8:30～18:00|値あり|年中無休|値あり|未確認|
|222|[宮きしめん 神宮店](https://www.miyakishimen.co.jp/jingu/) [補1](https://www.miyakishimen.co.jp/news/?id=1524554716-077558)|名|9:00～16:30 LO（年末年始特別営業あり）|値あり|年中無休|値あり|新規確証なし|
|223|[宮きしめん 神宮東店](https://www.miyakishimen.co.jp/jinguhigashi/) |名|11:00～20:30（LO20:00）|値あり|年中無休|値あり|新規確証なし|
|224|[ふくすけ](https://okageyokocho.com/tenpo/fukusuke/) |取得不可403|10:00～17:00（季節変動、LO16:30）|要確認10:00・17:00・16:30|—|未掲載|未確認|
|225|[五十鈴川カフェ](https://okageyokocho.com/tenpo/isuzu_cafe/) |取得不可403|9:30～17:00（季節変動、LO16:30）|要確認9:30・17:00・16:30|—|未掲載|未確認|
|226|[海老丸](https://okageyokocho.com/tenpo/ebimaru/) |取得不可403|平日11:00～17:00、土日祝10:30～17:00（季節変動、LO16:30）|要確認11:00・17:00・10:30・16:30|—|未掲載|未確認|
|227|[ダンデライオン・チョコレート 伊勢外宮店](https://dandelionchocolate.jp/pages/shop-ise) |表記要照合|平日10:00～17:00、土日祝・毎月1日9:00～17:00（年末年始変動）|値あり|—|未掲載|未確認|
|228|[赤福 外宮前店](https://www.akafuku.co.jp/store/5370/) |表記要照合|9:00～17:00（繁忙期変更あり）|値あり|無休|値あり|未確認|
|229|[赤福 宇治山田駅売店](https://www.akafuku.co.jp/store/3001/) |表記要照合|—|未掲載|—|未掲載|未確認|
|230|[手打蕎麦 鶴屋喜八](https://www.tsurukisoba.com/) [補1](https://www.tsurukisoba.com/info/1314/)|名|通常11:00～16:00（LO15:30）、12/30・1/2～4は17:00まで、12/31は19:00まで（各LO30分前）|補・値あり|2027年元日ほか公式指定日|個別|新規確証なし|
|231|[比叡山峰道レストラン](https://www.hieizan.co.jp/gourmet/minemichi/) |名|10:00～17:00（LO16:30）|値あり|2026/12/17～2027/2/25の木曜（2/11除く）と12/30・31|値あり|新規確証なし|
|232|[比叡茶寮 叡山亭](https://www.hieizan.co.jp/gourmet/tea/) [補1](https://www.hieizan.co.jp/topics/2184/)|名|9:00～16:30|値あり|—|未掲載|新規確証なし|
|233|[比叡茶寮 根本中堂前店](https://www.hieizan.co.jp/gourmet/tea_tyubai/) [補1](https://www.hieizan.co.jp/topics/2184/)|名|9:00～16:30（売店17:00まで）|値あり|—|未掲載|新規確証なし|
|234|[MAIKOHaaan!!!BURGER](https://www.kyoto-nishiki.or.jp/stores/maikohaaanburger/) |名|10:00〜20:00|値あり|不定休|値あり|新規確証なし|
|235|[京丹波](https://www.kyoto-nishiki.or.jp/stores/kyotanba/) |名|9:30〜20:00（季節変動）|値あり|—|未掲載|新規確証なし|
|236|[寿司と天ぷら錦市場いし屋](https://www.kyoto-nishiki.or.jp/stores/sushitempura-nishiki-ishiya/) |名|—|未掲載|—|未掲載|新規確証なし|
|237|[斗米庵](https://www.kyoto-nishiki.or.jp/stores/tobeian/) |名|11:00〜16:00、18:00〜22:00|値あり|月曜・第1第3火曜ほか|月・第1/3火ほか|新規確証なし|
|238|[錦・幸福堂](https://www.kyoto-nishiki.or.jp/stores/kofukudo/) |名|10:00〜17:00（季節変動）|値あり|水曜|値あり|新規確証なし|
|239|[井筒八ッ橋本舗 祇園本店](https://www.yatsuhashi.co.jp/shop/shop01.html) |名|10:30～18:30（12/30～1/3は18:00まで）|値あり|年中無休|値あり|新規確証なし|
|240|[伊藤久右衛門 清水産寧坂店](https://www.itohkyuemon.co.jp/corporate/shop/sanneizaka/) |名|10:00～18:00（カフェLO17:30）|値あり|1/1・2ほか不定休|値あり|新規確証なし|
|241|[伊藤久右衛門 祇園四条店茶房](https://www.itohkyuemon.co.jp/corporate/shop/gion/) |名|10:30～18:30（茶房LO18:00）|値あり|1/1・2ほか不定休|値あり|新規確証なし|
|242|[鍵善良房 四条本店](https://www.kagizen.co.jp/pages/shops-honten) |表記要照合|販売9:30～18:00、喫茶10:00～18:00（LO17:30）|値あり|月曜（祝休日は翌平日）|値あり|未確認|
|243|[井筒八ッ橋本舗 清水店](https://www.yatsuhashi.co.jp/shop/index.html) |表記要照合|平日9:30～17:30、土日祝9:00～18:00（年末年始変更）|値あり|年中無休|値あり|未確認|
|244|[カフェ レックコート](https://www.hotel.kyoto/okura/restaurant/lec-court/) [補1](https://www.hotel.kyoto/okura/restaurant/) [補2](https://www.hotel.kyoto/okura/access/) [補3](https://www.hotel.kyoto/okura/)|名|—|未掲載|—|未掲載|新規確証なし|
|245|[トップラウンジ オリゾンテ](https://www.hotel.kyoto/okura/restaurant/orizzonte/) [補1](https://www.hotel.kyoto/okura/restaurant/) [補2](https://www.hotel.kyoto/okura/access/) [補3](https://www.hotel.kyoto/okura/)|名|—|未掲載|—|未掲載|新規確証なし|
|246|[中国料理 桃李](https://www.hotel.kyoto/okura/restaurant/tohlee/) [補1](https://www.hotel.kyoto/okura/restaurant/) [補2](https://www.hotel.kyoto/okura/access/) [補3](https://www.hotel.kyoto/okura/)|名|—|未掲載|—|未掲載|新規確証なし|
|247|[京料理 入舟](https://www.hotel.kyoto/okura/restaurant/irifune/) [補1](https://www.hotel.kyoto/okura/restaurant/) [補2](https://www.hotel.kyoto/okura/access/) [補3](https://www.hotel.kyoto/okura/)|名|—|未掲載|—|未掲載|新規確証なし|
|248|[鉄板焼 ときわ](https://www.hotel.kyoto/okura/restaurant/tokiwa/) [補1](https://www.hotel.kyoto/okura/restaurant/) [補2](https://www.hotel.kyoto/okura/access/) [補3](https://www.hotel.kyoto/okura/)|名|—|未掲載|—|未掲載|新規確証なし|
|249|[カフェレストラン ル・タン](https://jrwest-hotels.jp/granvia-kyoto/restaurant/letemps/) [補1](https://jrwest-hotels.jp/granvia-kyoto/event/1132/)|名|月～木6:30～15:00（LO14:30）、17:30～22:00（LO21:00）。金～日・祝6:30～22:00（LO21:00）|値あり|—|未掲載|新規確証なし|
|250|[ロビーラウンジ グランジュール](https://jrwest-hotels.jp/granvia-kyoto/restaurant/grandjour/) [補1](https://jrwest-hotels.jp/granvia-kyoto/event/1132/)|名|9:00～20:00（LO19:30）|値あり|—|未掲載|新規確証なし|
