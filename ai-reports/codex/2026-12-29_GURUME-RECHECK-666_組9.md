# GURUME-RECHECK-666 組9

## 要点
公開データ 401〜450（50店）。主資料を読めた店 50。新たな閉店・移転を確定した店0。時刻の断定を止める店1。未確認を営業継続とみなさない。

446 本まぐろ鷹島宮崎店。個店ページの最終注文20:00と施設の12/16付年末年始表の通常欄20:30が相違。20:30の断定を止める。修正案「11:00〜21:00。最終注文は公式案内が異なるため来店前に確認」。12/31は18時まで、元日は休館。427・428も最終注文時刻は再確認。

[施設の年末年始表](https://amu-miyazaki.pictona.jp/scc-admin/asset/amumiyazaki/000002/000002/96726d1c.pdf)

## 直す前／直した後
公開値は変更なし。main 3ba6286 の data/food-shops 県別2桁ファイル順、配列順。2026-12-29 JST。掲載の公式・施設等のURL本文で店名を正規化し、閉店、移転、休業の文脈と時刻・曜日を調べた。予約、店への連絡はなし。

## Claudeに確認してほしいこと
「名」は店名または括弧前の表記を検出。「値あり」は掲載の数値時刻または休みの曜日語が資料中にそろうことだけを示す。別支店・期間・例外の判定は未確認。「補」は別資料で補足。「個別」は日付や例外等の要読解。「要確認」は値を再現できないか不足。「未掲載」は hours / closed 欄なし。全店の臨時カレンダーや営業実態は未確認。店名照合不足・取得不可は採用前に再確認。

|No|店・出典|店名|公開時間|照合|公開の休み|照合|閉店・移転|
|--:|---|---|---|---|---|---|---|
|401|[博多まっかな苺](https://www.jrhakatacity.com/floor/detail/?cd=000337) |名|—|未掲載|—|未掲載|新規確証なし|
|402|[博多川端どさんこ](https://www.jrhakatacity.com/floor/detail/?cd=000357) |名|—|未掲載|—|未掲載|新規確証なし|
|403|[博多鉄なべ 無限餃子](https://www.jrhakatacity.com/floor/detail/?cd=000238) |名|—|未掲載|—|未掲載|新規確証なし|
|404|[名島亭](https://www.jrhakatacity.com/floor/detail/?cd=000358) |名|—|未掲載|—|未掲載|新規確証なし|
|405|[西新 初喜](https://www.jrhakatacity.com/floor/detail/?cd=000229) |名|—|未掲載|—|未掲載|新規確証なし|
|406|[鈴懸](https://www.jrhakatacity.com/floor/detail/?cd=000345) |名|—|未掲載|—|未掲載|新規確証なし|
|407|[100時間カレー](https://www.izumi.jp/tenpo/saga/shop/food/100hourscurry) |名|10:00～21:00（LO20:30）。施設の休み・時間変更に準ずる|値あり|—|未掲載|新規確証なし|
|408|[しゃぶ葉](https://www.izumi.jp/tenpo/saga/shop) |名|—|未掲載|—|未掲載|新規確証なし|
|409|[キョーワズ珈琲](https://www.saga-tamaya.co.jp/floor/) |名|—|未掲載|—|未掲載|新規確証なし|
|410|[パオ クレープ ミルク](https://www.izumi.jp/tenpo/saga/shop/food/paocrepemilk) |名|—|未掲載|—|未掲載|新規確証なし|
|411|[北島 白山本店](https://shop.marubolo.com/view/page/shop) |表記要照合|12/28～1/3の営業日は17時閉店。1/2は11時開店（対象年の明記なし）|値あり|日曜・元日|値あり|未確認|
|412|[村岡屋 本店](https://www.muraokaya.co.jp/shoplist/index.html) [補1](https://www.muraokaya.co.jp/news/important/20260511.html)|表記要照合|9:30～18:30|値あり|—|未掲載|未確認|
|413|[牛角焼肉食堂](https://www.izumi.jp/tenpo/saga/shop/food/gyukakuyakinikushokudou) |名|—|未掲載|—|未掲載|新規確証なし|
|414|[麺場 田所商店](https://www.izumi.jp/tenpo/saga/shop/food/tadokorosyouten) |名|—|未掲載|—|未掲載|新規確証なし|
|415|[九州味噌物語 マルニ味噌らーめん](https://www.amu-n.co.jp/floor/detail/?cd=000381) [補1](https://www.amu-n.co.jp/gourmetguide/)|名|—|未掲載|—|未掲載|新規確証なし|
|416|[和カフェ ツムギ](https://www.amu-n.co.jp/floor/detail/?cd=000423) [補1](https://www.amu-n.co.jp/gourmetguide/)|名|—|未掲載|—|未掲載|新規確証なし|
|417|[寿司 若竹丸](https://www.amu-n.co.jp/floor/detail/?cd=000422) [補1](https://www.amu-n.co.jp/gourmetguide/)|名|店内11～20時、持ち帰り10～20時|値あり|—|未掲載|新規確証なし|
|418|[長崎かんぼこ 喜味冨](https://www.amu-n.co.jp/floor/detail/?cd=000230) [補1](https://www.amu-n.co.jp/gourmetguide/)|名|—|未掲載|—|未掲載|新規確証なし|
|419|[～長崎和牛が美味しい店～ 大阪屋](https://www.amu-n.co.jp/floor/detail/?cd=000234) [補1](https://www.amu-n.co.jp/gourmetguide/)|名|—|未掲載|—|未掲載|新規確証なし|
|420|[ちゃんぽん 蘇州林](https://www.amu-n.co.jp/floor/detail/?cd=000245) |名|—|未掲載|—|未掲載|新規確証なし|
|421|[サン　ウミノ](https://www.amu-n.co.jp/floor/detail/?cd=000214) |名|—|未掲載|—|未掲載|新規確証なし|
|422|[五島うどん　だしぼんず](https://www.amu-n.co.jp/floor/detail/?cd=000243) |名|—|未掲載|—|未掲載|新規確証なし|
|423|[長崎中華　紫瑠璃](https://www.amu-n.co.jp/floor/detail/?cd=000383) |名|—|未掲載|—|未掲載|新規確証なし|
|424|[お菓子の香梅](https://www.jrkumamotocity.com/floor/detail/?cd=000236) |名|—|未掲載|—|未掲載|新規確証なし|
|425|[三笠うどん](https://www.jrkumamotocity.com/floor/detail/?cd=000169) [補1](https://www.jrkumamotocity.com/gourmetguide/)|名|10:00～20:00|値あり|—|未掲載|新規確証なし|
|426|[天外天](https://www.jrkumamotocity.com/floor/detail/?cd=000249) |名|—|未掲載|—|未掲載|新規確証なし|
|427|[天草ヒーロー鮨 牛深丸](https://www.jrkumamotocity.com/floor/detail/?cd=000223) [補1](https://www.jrkumamotocity.com/gourmetguide/)|名|10:00～22:00（LO21:30）、定休日なし|要確認21:30|—|未掲載|新規確証なし|
|428|[海鮮家 福伸](https://www.jrkumamotocity.com/floor/detail/?cd=000190) [補1](https://www.jrkumamotocity.com/gourmetguide/)|名|平日11:00～15:00（LO14:30）、17:00～22:00（LO21:30）。土日祝11:00～22:00（LO21:30）|要確認14:30・21:30|—|未掲載|新規確証なし|
|429|[豚肉料理ぼたん](https://www.jrkumamotocity.com/floor/detail/?cd=000171) [補1](https://www.jrkumamotocity.com/gourmetguide/)|名|—|未掲載|—|未掲載|新規確証なし|
|430|[阿蘇はなびし](https://www.jrkumamotocity.com/floor/detail/?cd=000167) [補1](https://www.jrkumamotocity.com/gourmetguide/)|名|—|未掲載|—|未掲載|新規確証なし|
|431|[おおいた酒飯屋 仁太](https://www.jroitacity.jp/floor/detail/?cd=000090) [補1](https://www.jroitacity.jp/gourmetguide/)|名|—|未掲載|—|未掲載|新規確証なし|
|432|[ジョイフル 大分大手町店](https://www.joyfull.co.jp/shop/259) |表記要照合|通常24時間|値あり|—|未掲載|未確認|
|433|[壷中の天地](https://www.cocyu-ten.com/) |名|17～22時、土日祝の営業日は11:30～14:30も営業|値あり|不定休|値あり|新規確証なし|
|434|[蕎麦ととろろ とろ麦](https://www.jroitacity.jp/floor/detail/?cd=000206) [補1](https://www.jroitacity.jp/gourmetguide/)|名|11:00～21:00。休みは施設に準ずる|値あり|—|未掲載|新規確証なし|
|435|[親子丼と鶏料理 鶏山賊](https://www.jroitacity.jp/floor/detail/?cd=000160) [補1](https://www.jroitacity.jp/gourmetguide/)|名|10:00～20:00。休みは施設に準ずる|値あり|—|未掲載|新規確証なし|
|436|[豊後酒場](https://www.jroitacity.jp/floor/detail/?cd=000076) [補1](https://www.jroitacity.jp/gourmetguide/)|名|—|未掲載|—|未掲載|新規確証なし|
|437|[郷土料理処 こつこつ庵](https://k2k2an.com/) |表記要照合|11:30～14:30、17:00～22:30（料理LO21:30）|値あり|—|未掲載|未確認|
|438|[鶏そば 萬吉 駅中本店](https://www.jroitacity.jp/floor/detail/?cd=000210) [補1](https://www.jroitacity.jp/gourmetguide/)|名|—|未掲載|—|未掲載|新規確証なし|
|439|[豊後茶屋](https://www.jroitacity.jp/floor/detail/?cd=000238) |名|平日11:00〜22:00、土日祝10:30〜22:00（ラストオーダー21:00）|値あり|—|未掲載|新規確証なし|
|440|[THE SANTEL](https://miyazaki-ac.jp/floor-map/) |名|11:00〜21:00|値あり|—|未掲載|新規確証なし|
|441|[The Snooup](https://www.amu-miyazaki.com/floor/detail/?cd=000042) [補1](https://www.amu-miyazaki.com/gourmetguide/)|名|11:00～21:00（LO20:30）|値あり|—|未掲載|新規確証なし|
|442|[お箸処 北諸](https://www.amu-miyazaki.com/floor/detail/?cd=000040) [補1](https://www.amu-miyazaki.com/gourmetguide/)|名|11:00～21:00（LO20:30）|値あり|—|未掲載|新規確証なし|
|443|[ぴあアート](https://www.miyazaki-archive.jp/bijutsu/tour/origami.html) |名|—|未掲載|—|未掲載|新規確証なし|
|444|[三角茶屋 豊吉うどん](https://www.amu-miyazaki.com/floor/detail/?cd=000088) [補1](https://www.amu-miyazaki.com/gourmetguide/)|名|7:00～21:00|値あり|—|未掲載|新規確証なし|
|445|[九州味噌物語 マル㊁味噌らーめん](https://www.amu-miyazaki.com/floor/detail/?cd=000069) [補1](https://www.amu-miyazaki.com/gourmetguide/)|名|11:00～21:00（LO20:30）|値あり|—|未掲載|新規確証なし|
|446|[本まぐろ鷹島宮崎店](https://www.amu-miyazaki.com/floor/detail/?cd=000139) [補1](https://www.amu-miyazaki.com/gourmetguide/)|名|11:00～21:00（LO20:30）|LO相違|—|未掲載|新規確証なし|
|447|[薩摩蒸氣屋 宮崎神宮東店](https://www.jokiya.co.jp/shops/015.html) |表記要照合|販売9～18時、茶房10～17時（LO16:30）|値あり|茶房は水曜|値あり|未確認|
|448|[宮崎地鶏屋　嵐坊](https://www.amu-miyazaki.com/floor/detail/?cd=000070) |名|—|未掲載|—|未掲載|新規確証なし|
|449|[炎の舞らくい](https://www.amu-miyazaki.com/floor/detail/?cd=000071) |名|—|未掲載|—|未掲載|新規確証なし|
|450|[そば茶屋 吹上庵](https://www.jrkagoshimacity.com/gourmetguide/) |名|—|未掲載|—|未掲載|新規確証なし|
