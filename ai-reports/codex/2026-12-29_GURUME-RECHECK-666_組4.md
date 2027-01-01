# GURUME-RECHECK-666 組4

## 要点
公開データ 151〜200（50店）。主資料を読めた店 50。新たな閉店・移転を確定した店0。時刻の断定を止める店0。未確認を営業継続とみなさない。

180 和田屋は申込欄の昼3枠・夜3枠を読み取り、掲載の予約枠と一致。プラン本文の昼12:30〜、夜17:30〜とは条件が違うため「予約枠」の語を残す。予約操作なし。

## 直す前／直した後
公開値は変更なし。main 3ba6286 の data/food-shops 県別2桁ファイル順、配列順。2026-12-29 JST。掲載の公式・施設等のURL本文で店名を正規化し、閉店、移転、休業の文脈と時刻・曜日を調べた。予約、店への連絡はなし。

## Claudeに確認してほしいこと
「名」は店名または括弧前の表記を検出。「値あり」は掲載の数値時刻または休みの曜日語が資料中にそろうことだけを示す。別支店・期間・例外の判定は未確認。「補」は別資料で補足。「個別」は日付や例外等の要読解。「要確認」は値を再現できないか不足。「未掲載」は hours / closed 欄なし。全店の臨時カレンダーや営業実態は未確認。店名照合不足・取得不可は採用前に再確認。

|No|店・出典|店名|公開時間|照合|公開の休み|照合|閉店・移転|
|--:|---|---|---|---|---|---|---|
|151|[コーヒーミルク アトレ川崎店](https://www.atre.co.jp/kawasaki/shop/6807/) |表記要照合|7:00～21:00|値あり|—|未掲載|未確認|
|152|[松屋総本店](https://www.tontoko.com/%E3%82%A2%E3%82%AF%E3%82%BB%E3%82%B9/) [補1](https://www.tontoko.com/2026/05/04/2025%e5%b9%b4%e3%82%82%e6%95%b0%e3%80%85%e3%81%ae%e5%8f%96%e6%9d%90%e3%81%ab%e3%81%94%e5%8d%94%e5%8a%9b%e3%81%95%e3%81%9b%e3%81%a6%e3%81%84%e3%81%9f%e3%81%a0%e3%81%8d%e3%81%be%e3%81%97%e3%81%9f/)|名|—|未掲載|—|未掲載|新規確証なし|
|153|[CAFE LEXCEL シァル鎌倉店](https://www.jryscc.co.jp/cial/kamakura/floorguide/detail.php?store_id=12) |表記要照合|7:00～21:00（LO20:30）|値あり|—|未掲載|未確認|
|154|[レ・ザンジュ シァル鎌倉店](https://www.jryscc.co.jp/cial/kamakura/floorguide/detail.php?store_id=35) |表記要照合|9:00～20:00|値あり|—|未掲載|未確認|
|155|[鎌倉こまち市場 風凛 シァル鎌倉店](https://www.jryscc.co.jp/cial/kamakura/floorguide/detail.php?store_id=11) |表記要照合|平日11:00～22:00、土日祝10:00～22:00|値あり|—|未掲載|未確認|
|156|[鎌倉まめや シァル鎌倉店](https://www.jryscc.co.jp/cial/kamakura/floorguide/detail.php?store_id=15) |表記要照合|9:00～20:00|値あり|—|未掲載|未確認|
|157|[鎌倉ウィッチ シァル鎌倉店](https://www.jryscc.co.jp/cial/kamakura/floorguide/detail.php?store_id=18) |表記要照合|9:00～20:00|値あり|—|未掲載|未確認|
|158|[フラワーカフェ ロザージュ](https://www.hakone-hoteldeyama.jp/restaurant/rosage/) |名|10:00～17:00（LO16:00）|値あり|無休、メンテナンス休業あり|値あり|新規確証なし|
|159|[山のホテル つつじの茶屋](https://www.hakone-hoteldeyama.jp/restaurant/tsutsuji/) |表記要照合|7:30～10:30、11:30～14:30、17:30～21:30（LO9:30、13:30、19:30）|値あり|水曜の昼休業|値あり|未確認|
|160|[山のホテル ラウンジ](https://www.hakone-hoteldeyama.jp/restaurant/lounge/) |表記要照合|9:30～18:00（LO17:30）、夜18:00～21:00|値あり|—|未掲載|未確認|
|161|[山のホテル ヴェル・ボワ](https://www.hakone-hoteldeyama.jp/restaurant/vertbois/) |表記要照合|7:30～10:30、11:30～14:30、17:30～21:30（LO9:30、13:30、19:30）|値あり|火曜の昼休業|値あり|未確認|
|162|[芦ノ湖テラス トラットリア・ピッツェリア](https://www.ashinoko-terrace.jp/trattoria-pizzeria) |表記要照合|土日祝のみ9:00～10:45、全日11:00～15:30、15:30～16:50、17:00～20:00（最終入店順に10:10、15:15、16:20、18:45）|要確認9:00・10:45・11:00・15:30・16:50・17:00・20:00・10:10・15:15・16:20・18:45|第2・4火曜ほか不定休、8月無休、2月施設休業あり|要確認不定休|未確認|
|163|[FARM TABLE SUZU](https://bandai-bp2.com/shop/farm-table-suzu/) [補1](https://www.bandai-bp.com/restaurant)|名|—|未掲載|—|未掲載|新規確証なし|
|164|[わたしの珈琲店](https://www.ryutopia.or.jp/information/facility/restaurant-shop/) |名|9:00～17:00（LO16:30）|値あり|—|未掲載|新規確証なし|
|165|[エクセルシオール カフェ](https://www.bandai-bp.com/shop/302) [補1](https://www.bandai-bp.com/restaurant)|名|—|未掲載|—|未掲載|新規確証なし|
|166|[カプリチョーザ](https://bandai-bp2.com/shop/capricciosa/) [補1](https://www.bandai-bp.com/restaurant)|名|11:00～21:00（LO20:30）、定休日なし|値あり|—|未掲載|新規確証なし|
|167|[ジラフクレープ](https://www.bandai-bp.com/shop/272) [補1](https://www.bandai-bp.com/restaurant)|名|—|未掲載|—|未掲載|新規確証なし|
|168|[フレッシュネスバーガー](https://bandai-bp2.com/shop/freshness-burger/) [補1](https://www.bandai-bp.com/restaurant)|名|—|未掲載|—|未掲載|新規確証なし|
|169|[ワッフル＆コーヒーRico](https://www.ryutopia.or.jp/information/facility/restaurant-shop/) |名|—|未掲載|—|未掲載|新規確証なし|
|170|[DAIJUTEI](https://www.daiwa-dp.co.jp/toyama/restaurant/) |名|11～15時、17～21時|値あり|—|未掲載|新規確証なし|
|171|[とんかつ らんたん](https://www.daiwa-dp.co.jp/toyama/restaurant/) |名|11～15時、17～21時|値あり|—|未掲載|新規確証なし|
|172|[天ぷら 新宿つな八](https://www.daiwa-dp.co.jp/toyama/restaurant/) |名|11～15時、17～21時|値あり|—|未掲載|新規確証なし|
|173|[新湊 浪花鮨](https://www.daiwa-dp.co.jp/toyama/restaurant/) |名|11:00～21:00（LO20:00）|値あり|—|未掲載|新規確証なし|
|174|[麺房 そばの里](https://www.daiwa-dp.co.jp/toyama/restaurant/) |名|11:00～21:00（LO20:00）|値あり|—|未掲載|新規確証なし|
|175|[SSTR CAFE](https://www.chirihama.co.jp/sstr-cafe/) |名|4～9月平日10:00～18:00、土日祝10:00～18:30、10～3月10:00～17:30（LO各30分前）|値あり|年中無休、荒天時短縮あり|値あり|新規確証なし|
|176|[浜焼き能登風土 千里浜店](https://www.chirihama.co.jp/) |名|11:00～16:00（LO15:30）|値あり|年中無休|値あり|新規確証なし|
|177|[道の駅のと千里浜 かわんちまーと](https://noto-chirihama.com/mart/) |表記要照合|9:00～17:00（12/31～1/3は15:00まで）|要確認15:00|2027年1月6・13・14・20・27日全館休業|個別|未確認|
|178|[道の駅のと千里浜 ファーマーズベーカリー](https://noto-chirihama.com/bakery/) |表記要照合|9:00～売り切れまで|値あり|2026/12/31～2027/1/3、1/6・13・14・20・27休業|個別|未確認|
|179|[いっぷく処 おはぎ屋](https://tsurugi.shoko.or.jp/kankou/spot/eat/139/) |名|9～16時（毎月1日は5時～）|要確認9:00・16:00・5:00|水曜日、1・2月不定休あり|要確認不定休|新規確証なし|
|180|[和田屋](https://tsurugi-wataya.co.jp/cuisine/) [補1](https://tsurugi-wataya.co.jp/cuisine/reservation/) [補2](https://tsurugi.shoko.or.jp/kankou/spot/eat/830/)|名|昼の予約枠11:30・12:00・12:30、夜17:30・18:00・18:30|予約枠一致|火曜|値あり|新規確証なし|
|181|[お味噌汁食堂  そらみそ](https://www.100bangai.co.jp/shop/detail.php?id=257) |名|—|未掲載|—|未掲載|新規確証なし|
|182|[らうめん 侍](https://www.100bangai.co.jp/shop/detail.php?id=405) |名|—|未掲載|—|未掲載|新規確証なし|
|183|[不室屋カフェ](https://www.100bangai.co.jp/shop/detail.php?id=391) |名|—|未掲載|—|未掲載|新規確証なし|
|184|[加賀白山そば](https://www.100bangai.co.jp/shop/detail.php?id=250) |名|—|未掲載|—|未掲載|新規確証なし|
|185|[季節料理・おでん　黒百合](https://www.100bangai.co.jp/shop/detail.php?id=346) |名|—|未掲載|—|未掲載|新規確証なし|
|186|[カフェ モロゾフ パスタ＆デザート](https://www.daiwa-dp.co.jp/kohrinbo/restaurant/) |名|11:00〜21:00|値あり|年末年始の休業 1/1|個別|新規確証なし|
|187|[ブッフェレストラン ザ ダイニング](https://www.daiwa-dp.co.jp/kohrinbo/restaurant/) [補1](https://www.daiwa-dp.co.jp/kohrinbo/)|名|11:00〜21:00|値あり|年末年始の休業 1/1|個別|新規確証なし|
|188|[原宿南国酒家香林坊店](https://www.daiwa-dp.co.jp/kohrinbo/restaurant/) |名|11:00〜21:00|値あり|年末年始の休業 1/1|個別|新規確証なし|
|189|[旬彩グリル香林](https://www.daiwa-dp.co.jp/kohrinbo/restaurant/) |名|11:00〜21:00|値あり|年末年始の休業 1/1|個別|新規確証なし|
|190|[銀座天一](https://www.daiwa-dp.co.jp/kohrinbo/restaurant/) |名|11:00〜21:00|値あり|年末年始の休業 1/1|個別|新規確証なし|
|191|[あみだそば福の井](https://www.happiring.com/file/floormap.pdf) |名|—|未掲載|—|未掲載|新規確証なし|
|192|[くずし割烹ぼんた](https://www.happiring.com/file/floormap.pdf) |名|—|未掲載|—|未掲載|新規確証なし|
|193|[ふくい駅前いちろくらーめん](https://www.happiring.com/file/floormap.pdf) |名|—|未掲載|—|未掲載|新規確証なし|
|194|[熟成とんかつ天膳](https://www.happiring.com/file/floormap.pdf) |名|—|未掲載|—|未掲載|新規確証なし|
|195|[越前がに・旬のお料理 らでん](https://www.happiring.com/file/floormap.pdf) |名|—|未掲載|—|未掲載|新規確証なし|
|196|[とんかつ新宿さぼてん](https://www.jrccd.co.jp/celeo/restaurant/kofu/) |名|—|未掲載|—|未掲載|新規確証なし|
|197|[サイゼリヤ](https://www.jrccd.co.jp/celeo/restaurant/kofu/) |名|—|未掲載|—|未掲載|新規確証なし|
|198|[仙場Jr](https://www.jrccd.co.jp/celeo/restaurant/kofu/) |名|—|未掲載|—|未掲載|新規確証なし|
|199|[郷土料理 信玄](https://www.jrccd.co.jp/celeo/restaurant/kofu/) |名|—|未掲載|—|未掲載|新規確証なし|
|200|[麺’ズ 冨士山](https://www.jrccd.co.jp/celeo/restaurant/kofu/) |名|—|未掲載|—|未掲載|新規確証なし|
