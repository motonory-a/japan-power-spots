# GURUME-RECHECK-666 組7

## 要点
公開データ 301〜350（50店）。主資料を読めた店 45。新たな閉店・移転を確定した店0。時刻の断定を止める店0。未確認を営業継続とみなさない。

308 釜飯ならやは11:30〜16:00、LO15:30、金曜休。319・322は各店の水曜休を確認。338は約30年前の旧業態の閉店。314・316・318・336・339は主URL取得不可。

## 直す前／直した後
公開値は変更なし。main 3ba6286 の data/food-shops 県別2桁ファイル順、配列順。2026-12-29 JST。掲載の公式・施設等のURL本文で店名を正規化し、閉店、移転、休業の文脈と時刻・曜日を調べた。予約、店への連絡はなし。

## Claudeに確認してほしいこと
「名」は店名または括弧前の表記を検出。「値あり」は掲載の数値時刻または休みの曜日語が資料中にそろうことだけを示す。別支店・期間・例外の判定は未確認。「補」は別資料で補足。「個別」は日付や例外等の要読解。「要確認」は値を再現できないか不足。「未掲載」は hours / closed 欄なし。全店の臨時カレンダーや営業実態は未確認。店名照合不足・取得不可は採用前に再確認。

|No|店・出典|店名|公開時間|照合|公開の休み|照合|閉店・移転|
|--:|---|---|---|---|---|---|---|
|301|[ドトール橿原神宮前駅店](https://kintetsu-rs.com/wp-content/uploads/a7b7df861c9466b477f3679ab04a4890.pdf) |名|7:00～20:00（日祝19時まで）|値あり|—|未掲載|新規確証なし|
|302|[リトルマーメイド橿原神宮前駅店](https://kintetsu-rs.com/wp-content/uploads/a7b7df861c9466b477f3679ab04a4890.pdf) |名|7:00～21:30|値あり|—|未掲載|新規確証なし|
|303|[新ゐざさ 橿原神宮前駅店](https://www.izasa.co.jp/blog/news/nenmatsu-5134/) |表記要照合|9:00～19:00|値あり|—|未掲載|未確認|
|304|[粉もん屋八 橿原神宮前駅店](https://kintetsu-rs.com/wp-content/uploads/a7b7df861c9466b477f3679ab04a4890.pdf) |名|11:00～23:00|値あり|—|未掲載|新規確証なし|
|305|[Nara Halal Restaurant ＆ RAMEN](https://www.yume-kaze.com/shop/nara-halal/) |名|11:00～19:00（LO18:30、季節・天候で変動）|値あり|季節・天候で変動|個別|新規確証なし|
|306|[まほろば大仏プリン本舗（東大寺門前 夢風ひろば）](https://www.yume-kaze.com/shop/daibutsu-pudding/) |名|平日10:00～17:00、土日祝10:00～18:00|値あり|不定休|値あり|新規確証なし|
|307|[ゐざさ（東大寺門前 夢風ひろば）](https://www.yume-kaze.com/shop/izasa/) |名|物販10:00～17:00、飲食11:00～17:00（LO16:00）|値あり|不定休|値あり|新規確証なし|
|308|[釜飯 ならや](https://www.yume-kaze.com/shop/naraya/) |名|11:30～16:00（LO15:30）|11:30～16:00|金曜|金曜|新規確証なし|
|309|[ゐざさ 近鉄大和八木駅売店](https://www.izasa.co.jp/shop/) |表記要照合|9:00～18:00、年中無休|値あり|—|未掲載|未確認|
|310|[三輪そうめん 勇製麺](https://miwasoumen.co.jp/shop/) [補1](https://miwasoumen.co.jp/news/31914/)|名|9:00～17:00|値あり|—|未掲載|新規確証なし|
|311|[三輪山本 お食事処](https://www.miwayama.co.jp/dining/) |名|食事受付11:00～15:00（LO）|値あり|本社売店・食事処は2026年12月24日～2027年1月3日休業|個別|新規確証なし|
|312|[今西酒造 三輪伝承蔵](https://imanishisyuzou.com/miwadenshou/) |表記要照合|—|未掲載|—|未掲載|未確認|
|313|[池利 三輪素麺茶屋 千寿亭](https://www.ikeri.co.jp/senjyutei/) |表記要照合|11:00～16:00（LO15:00）|値あり|第2・4木曜と金曜、2026/12/24～2027/1/1休業|値あり|未確認|
|314|[一の橋天風](https://www.ichinohashi.co.jp/) |取得不可403|—|未掲載|—|未掲載|未確認|
|315|[光海珈琲](https://kohmi-kk.com/) |名|—|未掲載|不定休|値あり|新規確証なし|
|316|[天風てらす](https://www.ichinohashi.co.jp/terrace.html) |取得不可403|11～16時（昼は14時まで）|要確認11:00・16:00・14:00|火曜|要確認火|未確認|
|317|[花菱](https://www.hanabishi-web.jp/) [補1](https://www.hanabishi-web.jp/news/2026/12/21/3355/) [補2](https://www.hanabishi-web.jp/access/)|名|11:00～18:00、18時以降は要予約|要確認11:00・18:00|不定休。2026/12/30～2027/1/5、1/20・28・29休業予定|要確認不定休|新規確証なし|
|318|[角濱ごまとうふ総本舗 本店](https://www.gomatohu.com/company.html) |取得不可403|8～17時|要確認8:00・17:00|年末年始|個別|未確認|
|319|[珍重庵 熊野速玉大社 もうで餅販売所](https://chinchoan.com/shop-list/hayatama/) |表記要照合|—|未掲載|水曜|水曜|未確認|
|320|[茶房珍重庵 那智山店](https://chinchoan.com/shop-list/nachisan/) |名|10:00～15:00頃|値あり|不定休|値あり|新規確証なし|
|321|[那智黒亭 みむろ](https://nachikan.jp/restaurant/5223/) [補1](https://nachikan.jp/restaurant/)|名|8:30～16:30|値あり|不定休|値あり|新規確証なし|
|322|[茶房珍重庵 本宮店](https://chinchoan.com/shop-list/hongu/) [補1](https://chinchoan.com/info/%e8%87%a8%e6%99%82%e4%bc%91%e6%a5%ad%e3%81%ae%e3%81%8a%e7%9f%a5%e3%82%89%e3%81%9b/)|名|9:00～16:00|値あり|水曜（臨時変更あり）|水曜|新規確証なし|
|323|[とんこつ・牛骨ラーメン 龍瞳](https://www.shamine.jp/tottori/shop/detail.php?id=647) [補1](https://www.shamine.jp/tottori/search/category.php?category=%E3%82%AB%E3%83%95%E3%82%A7%E3%83%BB%E3%83%AC%E3%82%B9%E3%83%88%E3%83%A9%E3%83%B3)|名|—|未掲載|—|未掲載|新規確証なし|
|324|[カレーとアジアンフード コサジイチ](https://www.shamine.jp/tottori/shop/detail.php?id=649) [補1](https://www.shamine.jp/tottori/search/category.php?category=%E3%82%AB%E3%83%95%E3%82%A7%E3%83%BB%E3%83%AC%E3%82%B9%E3%83%88%E3%83%A9%E3%83%B3)|名|—|未掲載|—|未掲載|新規確証なし|
|325|[焼肉牛王](https://www.shamine.jp/tottori/shop/detail.php?id=645) [補1](https://www.shamine.jp/tottori/search/category.php?category=%E3%82%AB%E3%83%95%E3%82%A7%E3%83%BB%E3%83%AC%E3%82%B9%E3%83%88%E3%83%A9%E3%83%B3)|名|—|未掲載|—|未掲載|新規確証なし|
|326|[砂丘そば](https://www.shamine.jp/tottori/shop/detail.php?id=651) [補1](https://www.shamine.jp/tottori/search/category.php?category=%E3%82%AB%E3%83%95%E3%82%A7%E3%83%BB%E3%83%AC%E3%82%B9%E3%83%88%E3%83%A9%E3%83%B3)|名|—|未掲載|—|未掲載|新規確証なし|
|327|[藁焼き 龍馬](https://www.shamine.jp/tottori/shop/detail.php?id=648) [補1](https://www.shamine.jp/tottori/search/category.php?category=%E3%82%AB%E3%83%95%E3%82%A7%E3%83%BB%E3%83%AC%E3%82%B9%E3%83%88%E3%83%A9%E3%83%B3)|名|—|未掲載|—|未掲載|新規確証なし|
|328|[そば処 田中屋](https://soba-tanakaya.jp/) [補1](https://www.izumo-kankou.gr.jp/spot/gurumet/2117)|名|平日11:00～16:00、土日祝10:30～16:00（売り切れ終了）|値あり|木曜、12/31は予約品受け渡しのみ|値あり|新規確証なし|
|329|[俵屋菓舗 神門店](https://tawarayakaho.com/) [補1](https://www.izumo-kankou.gr.jp/spot/gurumet/205)|表記要照合|9:00～17:00|値あり|年中無休|値あり|未確認|
|330|[大社門前いづも屋](https://www.izumo-kankou.gr.jp/spot/gurumet/71) |名|10:00～17:00|値あり|火曜ほか不定休|値あり|新規確証なし|
|331|[アフタヌーンティー・ティールーム](https://www.tenmaya.co.jp/okayama/rest.php) |名|10:00～19:30（LO19:00）|値あり|—|未掲載|新規確証なし|
|332|[カフェ モロゾフ](https://www.tenmaya.co.jp/okayama/rest.php) |名|10:00～19:30（LO19:00）|値あり|—|未掲載|新規確証なし|
|333|[ファミリーレストラン](https://www.tenmaya.co.jp/okayama/rest.php) |名|10:00～17:00（食事LO16:15）|値あり|—|未掲載|新規確証なし|
|334|[ランチレストラン プチアンジュ](https://www.tenmaya.co.jp/okayama/rest.php) |名|11:00～15:00（LO14:30）|値あり|—|未掲載|新規確証なし|
|335|[奥出雲そば処 一福 別庵](https://www.tenmaya.co.jp/okayama/rest.php) |名|10:00～19:30（LO19:00）|値あり|—|未掲載|新規確証なし|
|336|[にしき堂 宮島店](https://www.nisikido.co.jp/shop/) |取得不可503|10:00～18:00|要確認10:00・18:00|年中無休|要確認無休|未確認|
|337|[伊都岐珈琲](https://itsuki-miyajima.com/shop/itsuki_coffee/) |名|9:00～19:00（LO18:45）|要確認9:00・19:00・18:45|なし|個別|新規確証なし|
|338|[勝谷菓子パン舗](https://katsutanipan.jp/) |名|10:00～17:00|値あり|木曜|値あり|旧業態|
|339|[広島風お好み焼 くらわんか](https://kurawanka.web.fc2.com/) |取得不可503|11:00～16:00|要確認11:00・16:00|水曜（祝日営業、5・8・11月無休）|要確認無休|未確認|
|340|[牡蠣屋](https://www.kaki-ya.jp/) [補1](https://www.kaki-ya.jp/foof)|名|10:00～売り切れまで|要確認10:00|不定休|要確認不定休|新規確証なし|
|341|[かめや](https://www.seamall.jp/shopguide/bf-kameya/) [補1](https://www.seamall.jp/shopguide/genre/gourmet/)|名|—|未掲載|—|未掲載|新規確証なし|
|342|[シナボン・シアトルズベストコーヒー](https://www.seamall.jp/shopguide/1f-cinnabon/) [補1](https://www.seamall.jp/shopguide/genre/gourmet/)|名|—|未掲載|—|未掲載|新規確証なし|
|343|[中国料理 龍鳳閣](https://www.seamall.jp/shopguide/4f-ryuuhoukaku/) [補1](https://www.seamall.jp/shopguide/genre/gourmet/)|名|—|未掲載|—|未掲載|新規確証なし|
|344|[洋メシ おむらいす亭](https://www.seamall.jp/shopguide/1f-omuraisutei/) [補1](https://www.seamall.jp/shopguide/genre/gourmet/)|名|10:00～20:00（LO19:15）|要確認10:00・20:00・19:15|—|未掲載|新規確証なし|
|345|[秀光](https://www.seamall.jp/shopguide/1f-hidemitsu/) [補1](https://www.seamall.jp/shopguide/genre/gourmet/)|名|—|未掲載|—|未掲載|新規確証なし|
|346|[うどん居酒屋ころく](https://clementplaza.com/shop/detail/154) [補1](https://clementplaza.com/shop/search/?c=104)|名|—|未掲載|—|未掲載|新規確証なし|
|347|[すし酒場 一鐡](https://clementplaza.com/shop/detail/115) [補1](https://clementplaza.com/shop/search/?c=104)|名|—|未掲載|—|未掲載|新規確証なし|
|348|[インド料理MASALA](https://clementplaza.com/shop/detail/111) [補1](https://clementplaza.com/shop/search/?c=104)|名|—|未掲載|—|未掲載|新規確証なし|
|349|[中国料理 味仙](https://clementplaza.com/shop/detail/113) [補1](https://clementplaza.com/shop/search/?c=104)|名|—|未掲載|—|未掲載|新規確証なし|
|350|[焼鳥酒蔵 よい鳥](https://clementplaza.com/shop/detail/114) [補1](https://clementplaza.com/shop/search/?c=104)|名|—|未掲載|—|未掲載|新規確証なし|
