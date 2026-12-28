# GURUME-RECHECK-666 組1

## 要点
公開データ 1〜50（50店）。主資料を読めた店 50。新たな閉店・移転を確定した店0。時刻の断定を止める店0。未確認を営業継続とみなさない。

札幌ステラプレイスは公式PDFの6階で5店を確認。時間の裏付けには使わない。3は北大の別告知で12/28〜1/4の休館。15の水曜休は当面の扱い。24は定休日なし。41〜45の午前午後を24時間換算。

## 直す前／直した後
公開値は変更なし。main 3ba6286 の data/food-shops 県別2桁ファイル順、配列順。2026-12-29 JST。掲載の公式・施設等のURL本文で店名を正規化し、閉店、移転、休業の文脈と時刻・曜日を調べた。予約、店への連絡はなし。

## Claudeに確認してほしいこと
「名」は店名または括弧前の表記を検出。「値あり」は掲載の数値時刻または休みの曜日語が資料中にそろうことだけを示す。別支店・期間・例外の判定は未確認。「補」は別資料で補足。「個別」は日付や例外等の要読解。「要確認」は値を再現できないか不足。「未掲載」は hours / closed 欄なし。全店の臨時カレンダーや営業実態は未確認。店名照合不足・取得不可は採用前に再確認。

|No|店・出典|店名|公開時間|照合|公開の休み|照合|閉店・移転|
|--:|---|---|---|---|---|---|---|
|1|[カフェdeごはん](https://cafedegohan.com/) |名|平日モーニング7:45～11時、昼11～14時|値あり|—|未掲載|新規確証なし|
|2|[スープカレーとカレーの店 天馬](https://www.stellarplace.net/assets/pdf/stellarplace-floor-map-20261210.pdf) |6階図|—|未掲載|—|未掲載|新規確証なし|
|3|[ミュージアムカフェ ぽらす](https://www.museum.hokudai.ac.jp/outline/service/)  [別告知](https://www.museum.hokudai.ac.jp/topics/22538/)|名|開館時間に準ずる|館に準拠|12/28〜1/4休館|12/28〜1/4休館|新規確証なし|
|4|[一夜干しと海鮮丼 できたて屋](https://www.stellarplace.net/assets/pdf/stellarplace-floor-map-20261210.pdf) |6階図|—|未掲載|—|未掲載|新規確証なし|
|5|[北海道大学オリジナルショップ](https://u-hokkaido.com/) |表記要照合|平日7:45～20時、土日祝8:30～20時|値あり|—|未掲載|未確認|
|6|[回転寿司 根室花まる](https://www.stellarplace.net/assets/pdf/stellarplace-floor-map-20261210.pdf) |6階図|—|未掲載|—|未掲載|新規確証なし|
|7|[天ぷらとそば 八雲](https://www.stellarplace.net/assets/pdf/stellarplace-floor-map-20261210.pdf) |6階図|—|未掲載|—|未掲載|新規確証なし|
|8|[網焼き十勝豚丼いっぴん](https://www.stellarplace.net/assets/pdf/stellarplace-floor-map-20261210.pdf) |6階図|—|未掲載|—|未掲載|新規確証なし|
|9|[二条かに市場 マルダイ水産](https://nijomarket.com/store/) |名|—|未掲載|—|未掲載|新規確証なし|
|10|[小熊商店](https://nijomarket.com/store/) |名|—|未掲載|—|未掲載|新規確証なし|
|11|[竹江寿司](https://nijomarket.com/store/) |名|—|未掲載|—|未掲載|新規確証なし|
|12|[第一海鮮丸](https://nijomarket.com/store/) |名|—|未掲載|—|未掲載|新規確証なし|
|13|[蟹工船](https://nijomarket.com/store/) |名|—|未掲載|—|未掲載|新規確証なし|
|14|[中国料理 吉慶](https://lovina-abc.com/and_shop/kittyun/) [補1](https://lovina-abc.com/floorguide/)|名|昼11～15時、喫茶15～17時、夜17～21時|値あり|—|未掲載|新規確証なし|
|15|[立喰いそば処 津軽](https://lovina-abc.com/shop/soba-tsugaru/) [補1](https://lovina-abc.com/floorguide/)|名|7:00～20:00|値あり|水曜|値あり|新規確証なし|
|16|[長尾中華そば](https://lovina-abc.com/shop/nagao-chukasoba/) [補1](https://lovina-abc.com/floorguide/)|名|7:00～21:00（LO20:45）|値あり|水曜|値あり|新規確証なし|
|17|[青森食堂](https://lovina-abc.com/shop/aomorishokudo/) [補1](https://lovina-abc.com/floorguide/)|名|11:00～21:00|値あり|—|未掲載|新規確証なし|
|18|[龍麺](https://lovina-abc.com/and_shop/ryumen/) [補1](https://lovina-abc.com/floorguide/)|名|10:30～21:00（LO20:00）|値あり|—|未掲載|新規確証なし|
|19|[とんかつ むら八（トンカツ ムラハチ）](https://www.fesan-jp.com/shop/shop90.html) |名|—|未掲載|—|未掲載|新規確証なし|
|20|[小吃店（ショウスウテン）](https://www.fesan-jp.com/shop/shop155.html) |名|—|未掲載|—|未掲載|新規確証なし|
|21|[白龍（パイロン）](https://www.fesan-jp.com/shop/shop199.html) |名|—|未掲載|—|未掲載|新規確証なし|
|22|[BURGER MARU](https://morioka-buscenter.jp/tenantshop/greatburger/) |名|平日9～18時、土日祝10～16時|値あり|水曜・盆・年末年始、12/30〜1/3|値あり|新規確証なし|
|23|[KEY'S CAFÉ](https://fesan-jp.com/shop/shop314.html) |名|8:00～20:30（LO20:00）|値あり|—|未掲載|新規確証なし|
|24|[そば処南部 バスセンター店](https://morioka-buscenter.jp/tenantshop/sobananbu/) |名|平日10:30～17:00、土日祝10:30～15:00|値あり|通常定休なし|定休なし|新規確証なし|
|25|[やぶ屋](https://fesan-jp.com/shop/shop83.html) |名|11:00～21:30（LO21:00）|値あり|—|未掲載|新規確証なし|
|26|[フレスキッシマ](https://fesan-jp.com/shop/shop89.html) |名|11:00～21:30（LO21:00）|値あり|—|未掲載|新規確証なし|
|27|[大同苑](https://fesan-jp.com/shop/shop197.html) |名|11:00～21:30（LO21:00）|値あり|—|未掲載|新規確証なし|
|28|[柳家](https://fesan-jp.com/shop/shop152.html) |名|11:00～21:30（LO21:00）|値あり|—|未掲載|新規確証なし|
|29|[福田パン 中ノ橋店](https://morioka-buscenter.jp/tenantshop/fukudapan/) |名|8:00～16:00|値あり|木曜、盆、12/31〜1/3|値あり|新規確証なし|
|30|[奥州ろばた センダイエキ天海](https://www.s-pal.jp/sendai/floormap/%e5%a5%a5%e5%b7%9e%e3%82%8d%e3%81%b0%e3%81%9f-%e3%82%bb%e3%83%b3%e3%83%80%e3%82%a4%e3%82%a8%e3%82%ad%e5%a4%a9%e6%b5%b7/) |名|—|未掲載|—|未掲載|新規確証なし|
|31|[旨み牛たん青葉亭](https://www.s-pal.jp/sendai/floormap/%e6%97%a8%e3%81%bf%e7%89%9b%e3%81%9f%e3%82%93%e9%9d%92%e8%91%89%e4%ba%ad/) |名|—|未掲載|—|未掲載|新規確証なし|
|32|[焼肉仔虎 みちのく吟撰牛一頭買い](https://www.s-pal.jp/sendai/floormap/%e7%84%bc%e8%82%89%e4%bb%94%e8%99%8e-%e3%81%bf%e3%81%a1%e3%81%ae%e3%81%8f%e5%90%9f%e6%92%b0%e7%89%9b%e4%b8%80%e9%a0%ad%e8%b2%b7%e3%81%84/) |名|—|未掲載|—|未掲載|新規確証なし|
|33|[そば処 寿松庵](https://www.s-pal.jp/sendai/floormap/%e3%81%9d%e3%81%b0%e5%87%a6-%e5%af%bf%e6%9d%be%e5%ba%b5/) [補1](https://www.s-pal.jp/sendai/restaurant/)|名|11:00～22:00（LO21:30）|値あり|—|未掲載|新規確証なし|
|34|[みのりカフェ](https://www.s-pal.jp/sendai/floormap/%e3%81%bf%e3%81%ae%e3%82%8a%e3%82%ab%e3%83%95%e3%82%a7/) [補1](https://www.s-pal.jp/sendai/restaurant/)|名|7:30～21:00|値あり|—|未掲載|新規確証なし|
|35|[アンパンマン＆ペコズキッチン](https://www.sendai-anpanman.jp/eat/foods/qa04b8ydzcrv2og8.html) |名|—|未掲載|—|未掲載|新規確証なし|
|36|[イタガキ フルーツラウンジ](https://www.s-pal.jp/sendai/floormap/%e3%82%a4%e3%82%bf%e3%82%ac%e3%82%ad-%e3%83%95%e3%83%ab%e3%83%bc%e3%83%84%e3%83%a9%e3%82%a6%e3%83%b3%e3%82%b8/) [補1](https://www.s-pal.jp/sendai/restaurant/)|名|10:00～20:00（金土祝前日は21時まで）|値あり|—|未掲載|新規確証なし|
|37|[サンパステル](https://www.sendai-sunplaza.com/restaurant/) |名|昼11:30～14:30（LO14:00）|値あり|—|未掲載|新規確証なし|
|38|[フルーツ島のジュース屋さん](https://www.sendai-anpanman.jp/eat/foods/ac4sqmczyljc88wf.html) |名|—|未掲載|—|未掲載|新規確証なし|
|39|[伊達の牛たん本舗](https://www.s-pal.jp/sendai/floormap/%e4%bc%8a%e9%81%94%e3%81%ae%e7%89%9b%e3%81%9f%e3%82%93%e6%9c%ac%e8%88%97/) [補1](https://www.s-pal.jp/sendai/restaurant/)|名|11:00～22:00（LO21:30）|値あり|—|未掲載|新規確証なし|
|40|[塩竈 すし哲](https://www.s-pal.jp/sendai/floormap/%e5%a1%a9%e7%ab%88%e3%80%80%e3%81%99%e3%81%97%e5%93%b2/) [補1](https://www.s-pal.jp/sendai/restaurant/)|名|11:00～22:00|値あり|—|未掲載|新規確証なし|
|41|[ザ・ラウンジ](https://www.anacpakita.jp/restaurant/thelounge/) [補1](https://www.anacpakita.jp/offers/restaurant-newyear2627/)|名|10:00～22:00（LO21:30）|値あり|—|未掲載|新規確証なし|
|42|[スカイグリルブッフェレストラン空桜-SORA-](https://www.anacpakita.jp/restaurant/sora/) [補1](https://www.anacpakita.jp/offers/restaurant-newyear2627/)|名|朝6:30～10:30（最終入店10:00）、昼は平日12:00～15:00・土日祝11:30～15:00、夜は平日17:30～21:30・土日祝17:00～21:30。単品LOは朝10:00・昼14:00・夜20:30|値あり|—|未掲載|新規確証なし|
|43|[ダイニングレストラン ザ・キャッスル](https://www.castle-hotel.jp/dining/the-castle/) [補1](https://www.castle-hotel.jp/dining/)|名|7:00～17:00。朝7:00～10:00（LO9:30）、昼11:00～15:00（LO14:30）、ほかは喫茶。夕食は3日前までの予約制で17:00から（LO20:00）|値あり|—|未掲載|新規確証なし|
|44|[中国料理 花梨](https://www.anacpakita.jp/restaurant/karin/) [補1](https://www.anacpakita.jp/offers/restaurant-newyear2627/)|名|昼11:30～15:00（LO14:30）、夜17:30～21:30（コースLO19:30、ほか20:30）。日曜夜17:30～20:30（コースLO18:30、ほか19:30）。2027年1月8日以降は同月13・18～20・25～27日休|値あり|—|未掲載|新規確証なし|
|45|[鉄板焼き空桜-SORA-](https://www.anacpakita.jp/restaurant/teppanyaki/) [補1](https://www.anacpakita.jp/offers/restaurant-newyear2627/)|名|昼は平日12:00～15:00・土日祝11:30～15:00（LO14:00）、夜17:30～21:30（コースLO19:30、ほか20:30）|値あり|—|未掲載|新規確証なし|
|46|[そば処 三津屋](https://www.s-pal.jp/yamagata/floormap/%e3%81%9d%e3%81%b0%e5%87%a6%e4%b8%89%e6%b4%a5%e5%b1%8b/) [補1](https://www.s-pal.jp/yamagata/restaurant/) [補2](https://www.s-pal.jp/yamagata/)|名|11:00～19:30|値あり|—|未掲載|新規確証なし|
|47|[そば処 庄司屋 御殿堰七日町店](https://www.shojiya.jp/) |表記要照合|平日11:00〜15:30・17:00〜21:30、土日祝11:00〜21:30|値あり|不定休。2027/1/1・6・7休み、2・3日は夜休み|値あり|未確認|
|48|[カプリチョーザ](https://www.s-pal.jp/yamagata/floormap/%e3%82%ab%e3%83%97%e3%83%aa%e3%83%81%e3%83%a7%e3%83%bc%e3%82%b6/) [補1](https://www.s-pal.jp/yamagata/restaurant/)|名|11:00～20:30（日曜20時まで）|値あり|—|未掲載|新規確証なし|
|49|[タリーズコーヒー&ティー](https://www.s-pal.jp/yamagata/floormap/%e3%82%bf%e3%83%aa%e3%83%bc%e3%82%ba%e3%82%b3%e3%83%bc%e3%83%92%e3%83%bc%e3%83%86%e3%82%a3%e3%83%bc/) [補1](https://www.s-pal.jp/yamagata/restaurant/)|名|7:00～20:00|値あり|—|未掲載|新規確証なし|
|50|[ハタケスタイル](https://www.s-pal.jp/yamagata/floormap/%e3%83%8f%e3%82%bf%e3%82%b1%e3%82%b9%e3%82%bf%e3%82%a4%e3%83%ab/?doing_wp_cron=1798215101.5429270267486572265625) [補1](https://www.s-pal.jp/yamagata/restaurant/)|名|10:00～19:30|値あり|—|未掲載|新規確証なし|
