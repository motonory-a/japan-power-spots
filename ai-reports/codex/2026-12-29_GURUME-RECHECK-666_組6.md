# GURUME-RECHECK-666 組6

## 要点
公開データ 251〜300（50店）。主資料を読めた店 50。新たな閉店・移転を確定した店0。時刻の断定を止める店0。未確認を営業継続とみなさない。

258や265〜272は午前午後を補正。複数の店舗や年末表で共通の時刻が出る場合は支店まで確定できない。営業時間の上書きは見送る。

## 直す前／直した後
公開値は変更なし。main 3ba6286 の data/food-shops 県別2桁ファイル順、配列順。2026-12-29 JST。掲載の公式・施設等のURL本文で店名を正規化し、閉店、移転、休業の文脈と時刻・曜日を調べた。予約、店への連絡はなし。

## Claudeに確認してほしいこと
「名」は店名または括弧前の表記を検出。「値あり」は掲載の数値時刻または休みの曜日語が資料中にそろうことだけを示す。別支店・期間・例外の判定は未確認。「補」は別資料で補足。「個別」は日付や例外等の要読解。「要確認」は値を再現できないか不足。「未掲載」は hours / closed 欄なし。全店の臨時カレンダーや営業実態は未確認。店名照合不足・取得不可は採用前に再確認。

|No|店・出典|店名|公開時間|照合|公開の休み|照合|閉店・移転|
|--:|---|---|---|---|---|---|---|
|251|[京懐石 美濃吉 竹茂楼](https://jrwest-hotels.jp/granvia-kyoto/restaurant/takeshigero/) [補1](https://jrwest-hotels.jp/granvia-kyoto/event/1132/)|名|11:30～15:00（LO14:00）、17:00～22:00（LO20:00）|値あり|—|未掲載|新規確証なし|
|252|[天婦羅処 京林泉](https://jrwest-hotels.jp/granvia-kyoto/restaurant/kyorinsen/) [補1](https://jrwest-hotels.jp/granvia-kyoto/event/1132/)|名|11:30～15:00（LO14:00）、17:00～22:00（LO21:00）。祝日以外の月曜と祝日翌日の火曜は休み|値あり|—|未掲載|新規確証なし|
|253|[鉄板焼 五山望](https://jrwest-hotels.jp/granvia-kyoto/restaurant/gozan/) [補1](https://jrwest-hotels.jp/granvia-kyoto/event/1132/)|名|11:30～15:30（LO14:30）、17:30～22:00（LO21:00）|値あり|—|未掲載|新規確証なし|
|254|[Vermillion - cafe.](https://www.vermillioncafe.com/) |名|8:30～15:00（LO14:30、ブランチLO13:30）|値あり|定休日なし|値あり|新規確証なし|
|255|[Vermillion - espresso bar & info.](https://www.vermillioncafe.com/) |名|7:30～14:00（LO13:30）|値あり|定休日なし|値あり|新規確証なし|
|256|[伊藤久右衛門 伏見稲荷店](https://www.itohkyuemon.co.jp/corporate/shop/fushimi/) |表記要照合|10:00～18:00|値あり|1月1・2日ほか不定休|値あり|未確認|
|257|[和食 浮橋](https://jrwest-hotels.jp/granvia-kyoto/restaurant/ukihashi/) [補1](https://jrwest-hotels.jp/granvia-kyoto/event/1132/)|名|7:00～10:30、11:30～15:00、17:00～22:00|値あり|—|未掲載|新規確証なし|
|258|[薬力亭](https://www.yakuriki.jp/) |名|8:00～17:00、年中無休|値あり|—|未掲載|新規確証なし|
|259|[クロスフィールド ウィズ テラスラウンジ](https://miraiza.jp/news) |名|12/29・30と1/2・3は11:00〜17:00|値あり|12/31・1/1|個別|新規確証なし|
|260|[ザ コナモンバル 利休](https://miraiza.jp/news) |名|9:00〜18:00|値あり|—|未掲載|新規確証なし|
|261|[タリーズコーヒー 大阪城天守閣前店](https://miraiza.jp/news) |名|9:00〜18:00|値あり|—|未掲載|新規確証なし|
|262|[ラズベリー ウィズ ムーンバー](https://miraiza.jp/news) |名|—|未掲載|12/31・1/1|個別|新規確証なし|
|263|[大阪城本陣](https://miraiza.jp/news) |名|9:00〜17:30|値あり|—|未掲載|新規確証なし|
|264|[Taco chan](https://shiokake-yokocho.com/) |名|平日12～15時・18～21時、土日祝12～21時|値あり|水・木|個別|新規確証なし|
|265|[éo（エ・オ）（あべのハルカス近鉄本店）](https://abenoharukas.d-kintetsu.co.jp/restaurant/11/index.html) [補1](https://abenoharukas.d-kintetsu.co.jp/business-hours/)|名|11:00～15:30、17:30～22:00（LO14時・20時）|値あり|—|未掲載|新規確証なし|
|266|[ごまちゃんのプリン](https://shiokake-yokocho.com/) |名|11:00～19:00|値あり|水・木|個別|新規確証なし|
|267|[すし 古径（あべのハルカス近鉄本店）](https://abenoharukas.d-kintetsu.co.jp/restaurant/13/index.html) [補1](https://abenoharukas.d-kintetsu.co.jp/business-hours/)|名|平日11～15時・17～22時、土日祝11～22時|値あり|—|未掲載|新規確証なし|
|268|[ちあキッチンsweets](https://shiokake-yokocho.com/) |名|10～17時、土曜は18～21時も営業|値あり|水・木|個別|新規確証なし|
|269|[中華 ミーマオマオ](https://shiokake-yokocho.com/) |名|11:30～21:00|値あり|水・木|個別|新規確証なし|
|270|[大阪 竹葉亭（あべのハルカス近鉄本店）](https://abenoharukas.d-kintetsu.co.jp/restaurant/15/index.html) |名|11～22時（LO20:30）|値あり|—|未掲載|新規確証なし|
|271|[花外楼（あべのハルカス近鉄本店）](https://abenoharukas.d-kintetsu.co.jp/restaurant/14/index.html) [補1](https://abenoharukas.d-kintetsu.co.jp/business-hours/)|名|11～15時、17～22時（LO14時・21時）|値あり|—|未掲載|新規確証なし|
|272|[鉄板焼＆ワイン En（あべのハルカス近鉄本店）](https://abenoharukas.d-kintetsu.co.jp/restaurant/16/index.html) [補1](https://abenoharukas.d-kintetsu.co.jp/business-hours/)|名|11:00～15:30、17:00～22:00（LO15時・21時）|値あり|—|未掲載|新規確証なし|
|273|[一銭屋本家 大阪天満宮店](https://www.tenjin123.com/shops/%e4%b8%80%e9%8a%ad%e5%b1%8b%e6%9c%ac%e5%ae%b6%e3%80%80%e5%a4%a7%e9%98%aa%e5%a4%a9%e6%ba%80%e5%ae%ae%e5%ba%97/) [補1](https://www.tenjin123.com/illust-map/)|名|—|未掲載|—|未掲載|新規確証なし|
|274|[中村屋 (コロッケ)](https://www.tenjin123.com/shops/%e4%b8%ad%e6%9d%91%e5%b1%8b/) [補1](https://www.tenjin123.com/illust-map/)|名|—|未掲載|日曜・祝日|値あり|新規確証なし|
|275|[寿司常](https://www.tenjin123.com/shops/%e5%af%bf%e5%8f%b8%e5%b8%b8/) [補1](https://www.tenjin123.com/illust-map/)|名|—|未掲載|—|未掲載|新規確証なし|
|276|[餃子の王将 南森町店](https://www.tenjin123.com/shops/%e9%a4%83%e5%ad%90%e3%81%ae%e7%8e%8b%e5%b0%86%e3%80%80%e5%8d%97%e6%a3%ae%e7%94%ba%e5%ba%97/) [補1](https://www.tenjin123.com/illust-map/)|名|—|未掲載|—|未掲載|新規確証なし|
|277|[ＣＡＦＥ大阪茶会](https://www.tenjin123.com/shops/%EF%BD%83%EF%BD%81%EF%BD%86%EF%BD%85%E5%A4%A7%E9%98%AA%E8%8C%B6%E4%BC%9A/) |名|—|未掲載|—|未掲載|新規確証なし|
|278|[ゴンチャロフ](https://www.jrw-urban.co.jp/plico-kobe/shopguide/27) [補1](https://www.jrw-urban.co.jp/plico-kobe/shopguide?search=category)|名|10:00〜20:00|値あり|年末年始の休業 1/1|個別|新規確証なし|
|279|[スターバックスコーヒー](https://www.jrw-urban.co.jp/plico-kobe/shopguide/40) [補1](https://www.jrw-urban.co.jp/plico-kobe/shopguide?search=category)|名|—|未掲載|年末年始の休業 1/1|個別|新規確証なし|
|280|[ヴィ・ド・フランス レーヴ・ド・パリ](https://www.jrw-urban.co.jp/plico-kobe/shopguide/16) [補1](https://www.jrw-urban.co.jp/plico-kobe/shopguide?search=category)|名|7:00〜22:00|値あり|年末年始の休業 1/1|個別|新規確証なし|
|281|[手作り家庭料理の店 咲菜](https://www.jrw-urban.co.jp/plico-kobe/shopguide/20) [補1](https://www.jrw-urban.co.jp/plico-kobe/shopguide?search=category)|名|10:00〜21:00|値あり|年末年始の休業 1/1|個別|新規確証なし|
|282|[菓匠 千鳥屋宗家](https://www.jrw-urban.co.jp/plico-kobe/shopguide/29) [補1](https://www.jrw-urban.co.jp/plico-kobe/shopguide?search=category)|名|10:00〜20:00|値あり|年末年始の休業 1/1|個別|新規確証なし|
|283|[加古川かつめし亭](https://www.jrw-urban.co.jp/piole-himeji/shopguide/508) [補1](https://www.jrw-urban.co.jp/piole-himeji/restaurant)|名|—|未掲載|—|未掲載|新規確証なし|
|284|[姫路の地酒と姫路おでん本舗](https://www.jrw-urban.co.jp/piole-himeji/shopguide/516) [補1](https://www.jrw-urban.co.jp/piole-himeji/restaurant)|名|—|未掲載|—|未掲載|新規確証なし|
|285|[姫路名物・まねきのえきそば](https://www.jrw-urban.co.jp/piole-himeji/shopguide/515) [補1](https://www.jrw-urban.co.jp/piole-himeji/restaurant)|名|11:00～20:00|値あり|—|未掲載|新規確証なし|
|286|[姫路玉子焼き](https://www.jrw-urban.co.jp/piole-himeji/shopguide/514) [補1](https://www.jrw-urban.co.jp/piole-himeji/restaurant)|名|—|未掲載|—|未掲載|新規確証なし|
|287|[海鮮どんぶり本舗 力丸](https://www.jrw-urban.co.jp/piole-himeji/shopguide/517) [補1](https://www.jrw-urban.co.jp/piole-himeji/restaurant)|名|—|未掲載|—|未掲載|新規確証なし|
|288|[R-Baker](https://www.ebista.com/shoplist/detail/000979.html) [補1](https://www.ebista.com/shoplist/) [補2](https://www.ebista.com/banner/docs/65b53f2c79bc47e2d5f4b5933adefa431c50ae3a.pdf)|名|8:00〜22:00|値あり|—|未掲載|新規確証なし|
|289|[good siphon coffee](https://www.ebista.com/shoplist/detail/000925.html) [補1](https://www.ebista.com/shoplist/) [補2](https://www.ebista.com/banner/docs/65b53f2c79bc47e2d5f4b5933adefa431c50ae3a.pdf)|名|10:00〜21:00|値あり|—|未掲載|新規確証なし|
|290|[大起水産 まぐろダイニング](https://www.ebista.com/shoplist/detail/000981.html) [補1](https://www.ebista.com/shoplist/) [補2](https://www.ebista.com/banner/docs/65b53f2c79bc47e2d5f4b5933adefa431c50ae3a.pdf)|名|11:00〜22:00|値あり|—|未掲載|新規確証なし|
|291|[梅の花の定食や うめまめ](https://www.ebista.com/shoplist/detail/006523.html) [補1](https://www.ebista.com/shoplist/) [補2](https://www.ebista.com/banner/docs/65b53f2c79bc47e2d5f4b5933adefa431c50ae3a.pdf)|名|11:00〜22:00|値あり|—|未掲載|新規確証なし|
|292|[煮干しらーめん 玉五郎](https://www.ebista.com/shoplist/detail/001296.html) [補1](https://www.ebista.com/shoplist/) [補2](https://www.ebista.com/banner/docs/65b53f2c79bc47e2d5f4b5933adefa431c50ae3a.pdf)|名|11:00〜22:00|値あり|—|未掲載|新規確証なし|
|293|[KOBE YAKITORI STAND 野乃鳥](https://ekizo.hankyu.co.jp/) |名|—|未掲載|—|未掲載|新規確証なし|
|294|[THE BAKE](https://ekizo.hankyu.co.jp/) |名|—|未掲載|—|未掲載|新規確証なし|
|295|[da pai dang 105](https://ekizo.hankyu.co.jp/) |名|—|未掲載|—|未掲載|新規確証なし|
|296|[お好み焼 清十郎](https://ekizo.hankyu.co.jp/) |名|—|未掲載|—|未掲載|新規確証なし|
|297|[クンテープ](https://ekizo.hankyu.co.jp/) |名|—|未掲載|—|未掲載|新規確証なし|
|298|[天極堂 近鉄奈良駅店](https://www.kudzu.co.jp/shop.htm#5) |名|—|未掲載|—|未掲載|新規確証なし|
|299|[春日荷茶屋](https://www.kasugataisha.or.jp/ninaijyaya/) |名|10:30～16:30（LO16:00）|値あり|2026年12月は1・8・15・22・29日|個別|新規確証なし|
|300|[うめもり 橿原神宮前駅店](https://kintetsu-rs.com/wp-content/uploads/a7b7df861c9466b477f3679ab04a4890.pdf) |名|8:30～20:30（土日祝8時から）|値あり|—|未掲載|新規確証なし|
