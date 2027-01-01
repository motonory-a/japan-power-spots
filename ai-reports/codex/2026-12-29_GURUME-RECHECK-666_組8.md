# GURUME-RECHECK-666 組8

## 要点
公開データ 351〜400（50店）。主資料を読めた店 50。新たな閉店・移転を確定した店0。時刻の断定を止める店0。未確認を営業継続とみなさない。

352 つるだやは観光協会の無休表記、391は公式の毎月第4月曜（祝日翌日）、8/15〜17を確認。384・386は休日要確認。

## 直す前／直した後
公開値は変更なし。main 3ba6286 の data/food-shops 県別2桁ファイル順、配列順。2026-12-29 JST。掲載の公式・施設等のURL本文で店名を正規化し、閉店、移転、休業の文脈と時刻・曜日を調べた。予約、店への連絡はなし。

## Claudeに確認してほしいこと
「名」は店名または括弧前の表記を検出。「値あり」は掲載の数値時刻または休みの曜日語が資料中にそろうことだけを示す。別支店・期間・例外の判定は未確認。「補」は別資料で補足。「個別」は日付や例外等の要読解。「要確認」は値を再現できないか不足。「未掲載」は hours / closed 欄なし。全店の臨時カレンダーや営業実態は未確認。店名照合不足・取得不可は採用前に再確認。

|No|店・出典|店名|公開時間|照合|公開の休み|照合|閉店・移転|
|--:|---|---|---|---|---|---|---|
|351|[しょうゆ豆本舗参道店](https://www.kotohirakankou.jp/spot/eat/entry-91.html) |名|—|未掲載|なし|個別|新規確証なし|
|352|[つるだや](https://turudaya.jp/access) [補1](https://www.kotohirakankou.jp/spot/eat/entry-100.html)|名|—|未掲載|年中無休|無休|新規確証なし|
|353|[てんてこ舞](https://www.nakanoya.net/?service_category=tentekomai) [補1](https://www.kotohirakankou.jp/spot/eat/entry-101.html)|名|平日10:00～15:30、土日祝9:30～16:00|値あり|なし（臨時休業あり）|個別|新規確証なし|
|354|[神椿](https://kamitsubaki.com/) [補1](https://kamitsubaki.com/news/post-1330/) [補2](https://kamitsubaki.com/menu/)|名|カフェ10:00～17:00（食事LO16:00、ほかLO16:30）。火曜休（祝日・年末年始を除く）|値あり|—|未掲載|新規確証なし|
|355|[讃岐名物骨付鳥 田中屋](https://honetsukidori-tanakaya.com/) [補1](https://www.kotohirakankou.jp/spot/eat/entry-88.html)|表記要照合|11:00～15:00（LO14:30）、17:00～24:00（LO23:00）|値あり|年中無休|値あり|未確認|
|356|[すし処 魚伊](https://www.iyotetsu-takashimaya.co.jp/restaurant-cafe/shop-list/uoi.php) [補1](https://www.iyotetsu-takashimaya.co.jp/restaurant-cafe/)|名|—|未掲載|—|未掲載|新規確証なし|
|357|[フレッシュジュース ロシータ](https://www.iyotetsu-takashimaya.co.jp/restaurant-cafe/shop-list/rosita.php) [補1](https://www.iyotetsu-takashimaya.co.jp/restaurant-cafe/)|名|—|未掲載|—|未掲載|新規確証なし|
|358|[ベリーベリースープフジグラン松山店](https://matsuyama-fuji.com/archives/tenant/123) |名|9:00～21:00（LO20:30）|値あり|—|未掲載|新規確証なし|
|359|[不二家フジグラン松山店](https://matsuyama-fuji.com/archives/tenant/439) |名|9:00～21:00|値あり|—|未掲載|新規確証なし|
|360|[伊予の本格うどん 名代つるちゃん](https://www.iyotetsu-takashimaya.co.jp/restaurant-cafe/shop-list/tsuruchan.php) [補1](https://www.iyotetsu-takashimaya.co.jp/restaurant-cafe/)|名|—|未掲載|—|未掲載|新規確証なし|
|361|[名代 そば吉](https://www.iyotetsu-takashimaya.co.jp/restaurant-cafe/shop-list/sobakichi.php) [補1](https://www.iyotetsu-takashimaya.co.jp/restaurant-cafe/)|名|—|未掲載|—|未掲載|新規確証なし|
|362|[築地銀だこフジグラン松山店](https://matsuyama-fuji.com/archives/tenant/408) |名|10:00～21:00|値あり|—|未掲載|新規確証なし|
|363|[郷土和食 銀次郎](https://www.iyotetsu-takashimaya.co.jp/restaurant-cafe/shop-list/ginjirou.php) [補1](https://www.iyotetsu-takashimaya.co.jp/restaurant-cafe/)|名|—|未掲載|—|未掲載|新規確証なし|
|364|[かどや 道後駅前店](https://www.dogo.or.jp/eat/kadoya/) |名|—|未掲載|—|未掲載|新規確証なし|
|365|[サムライダイニング 炉 -IRORI-](https://www.dogo.or.jp/eat/irori/) |名|—|未掲載|—|未掲載|新規確証なし|
|366|[六時屋 道後店 ＆ 道後もなかCafé](https://www.dogo.or.jp/eat/rokujiya/) |名|—|未掲載|—|未掲載|新規確証なし|
|367|[松山鯛めし 秋嘉 道後店](https://www.dogo.or.jp/eat/akiyoshi/) |名|—|未掲載|—|未掲載|新規確証なし|
|368|[道後の町屋](https://www.dogo.or.jp/eat/machiya/) |名|—|未掲載|—|未掲載|新規確証なし|
|369|[eel farm(イールファーム）](https://hirome.co.jp/shop-details.php?id=56) |名|—|未掲載|—|未掲載|新規確証なし|
|370|[こうて屋](https://hirome.co.jp/shop-details.php?id=52) |名|—|未掲載|—|未掲載|新規確証なし|
|371|[はちきん](https://hirome.co.jp/shop-details.php?id=65) |名|—|未掲載|—|未掲載|新規確証なし|
|372|[ひろめで安兵衛](https://hirome.co.jp/shop-details.php?id=39) |名|—|未掲載|—|未掲載|新規確証なし|
|373|[ひろめの奥 鰻祭](https://hirome.co.jp/shop.html) [補1](https://hirome.co.jp/notice.php)|名|—|未掲載|—|未掲載|新規確証なし|
|374|[ひろめ家](https://hirome.co.jp/shop-details.php?id=50) |名|—|未掲載|—|未掲載|新規確証なし|
|375|[やいろ亭](https://hirome.co.jp/shop-details.php?id=36) |名|—|未掲載|—|未掲載|新規確証なし|
|376|[インド家庭料理GAUTAMA](https://hirome.co.jp/shop.html) [補1](https://hirome.co.jp/notice.php)|名|—|未掲載|—|未掲載|新規確証なし|
|377|[司食堂](https://hirome.co.jp/shop-details.php?id=17) |名|—|未掲載|—|未掲載|新規確証なし|
|378|[土佐あかうしとワイン プティ・ヴェール](https://hirome.co.jp/shop-details.php?id=53) |名|—|未掲載|—|未掲載|新規確証なし|
|379|[悠楽](https://hirome.co.jp/shop-details.php?id=18) |名|—|未掲載|—|未掲載|新規確証なし|
|380|[日曜市のいも天 ひろめ市場店](https://hirome.co.jp/shop-details.php?id=60) |名|—|未掲載|—|未掲載|新規確証なし|
|381|[明神丸](https://hirome.co.jp/shop-details.php?id=14) |名|—|未掲載|—|未掲載|新規確証なし|
|382|[須崎鍋焼きラーメン寺田家](https://hirome.co.jp/shop.html) [補1](https://hirome.co.jp/notice.php)|名|—|未掲載|—|未掲載|新規確証なし|
|383|[鯛めしの森光](https://hirome.co.jp/shop.html) [補1](https://hirome.co.jp/notice.php)|名|—|未掲載|—|未掲載|新規確証なし|
|384|[鰹処ぼっちり](https://hirome.co.jp/shop.html) [補1](https://hirome.co.jp/notice.php)|名|—|未掲載|火曜|要確認火|新規確証なし|
|385|[KANOYA shokudou&chaya](https://dazaifu.org/introduce/shop332/) |名|11:00～17:00|値あり|不定休|値あり|新規確証なし|
|386|[中神茶屋](https://www.nakagamichaya.com/access) [補1](https://dazaifu.org/introduce/shop337/)|名|10:00～16:00|補・値あり|不定休|要確認不定休|新規確証なし|
|387|[小山田茶店](https://www.umegaemochi.net/companyoutline.htm) [補1](https://dazaifu.org/introduce/shop336/)|名|9:00～15:00|値あり|なし|個別|新規確証なし|
|388|[松島茶店](https://dazaifu.org/introduce/shop355/) |名|9:00～17:00|値あり|不定休|値あり|新規確証なし|
|389|[茶房きくち](https://dazaifu.org/introduce/shop801/) |名|平日9:00～17:00、土日祝9:00～17:30|値あり|木曜|値あり|新規確証なし|
|390|[むなかた茶愉](https://munakata-chayu.com/) |名|—|未掲載|—|未掲載|新規確証なし|
|391|[道の駅むなかた おふくろ食堂はまゆう](https://www.michinoekimunakata.co.jp/pages/8/)  [別告知](https://www.michinoekimunakata.co.jp/pages/15/)|表記要照合|11:00～15:30（LO15:00）|値あり|第4月曜（祝日なら翌日）、8/15～17、12/31～1/5|第4月ほか|未確認|
|392|[道の駅むなかた 宗像や](https://www.michinoekimunakata.co.jp/pages/19/) |表記要照合|9:00～17:00（早じまいあり）|値あり|第4月曜（祝日なら翌日）、8/15～17、12/31～1/5|値あり|未確認|
|393|[道の駅むなかた 物産直売所](https://www.michinoekimunakata.co.jp/pages/7/) |表記要照合|9:00～17:00|値あり|第4月曜（祝日なら翌日）、8/15～17、12/31～1/5|値あり|未確認|
|394|[道の駅むなかた 米粉パン工房 姫の穂](https://www.michinoekimunakata.co.jp/pages/18/) |表記要照合|9:00～17:00（売り切れ終了）|値あり|第4月曜（祝日なら翌日）、8/15～17、12/31～1/5|値あり|未確認|
|395|[あまおう苺加工販売所 伊都きんぐ](https://canalcity.co.jp/shop/detail/opa-0020?tenant_cd=opa-0020) [補1](https://canalcity.co.jp/shopsearch/gourmet) [補2](https://canalcity.co.jp/information/detail/66)|名|10:00〜21:30|値あり|—|未掲載|新規確証なし|
|396|[博多の味やまや(明太フランス専門店)/FLA-LAB](https://canalcity.co.jp/shop/detail/opashop0092?tenant_cd=opashop0092) [補1](https://canalcity.co.jp/shopsearch/gourmet)|名|10:00〜21:00|値あり|—|未掲載|新規確証なし|
|397|[博多もつ鍋 一慶](https://canalcity.co.jp/shop/detail/10601301?tenant_cd=10601301) [補1](https://canalcity.co.jp/shopsearch/gourmet) [補2](https://canalcity.co.jp/information/detail/66)|名|11:00〜23:00、元日は22時まで|値あり|—|未掲載|新規確証なし|
|398|[海鮮屋 はじめの一歩](https://canalcity.co.jp/shop/detail/10600203?tenant_cd=10600203) [補1](https://canalcity.co.jp/shopsearch/gourmet)|名|平日・土祝11〜14時、17〜23時。日11〜23時|値あり|2027/1/4臨時休業。通常の定休日は未確認|個別|新規確証なし|
|399|[能古うどん製造所](https://canalcity.co.jp/shop/detail/10500602?tenant_cd=10500602) [補1](https://canalcity.co.jp/shopsearch/gourmet)|名|11:00〜23:00|値あり|—|未掲載|新規確証なし|
|400|[かしわ屋源次郎](https://www.jrhakatacity.com/floor/detail/?cd=000215) |名|—|未掲載|—|未掲載|新規確証なし|
