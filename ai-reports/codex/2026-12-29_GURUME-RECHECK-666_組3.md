# GURUME-RECHECK-666 組3

## 要点
公開データ 101〜150（50店）。主資料を読めた店 50。新たな閉店・移転を確定した店0。時刻の断定を止める店0。未確認を営業継続とみなさない。

103 舟和の閉店は高田馬場で、浅草店ではない。147 江の島カフェは冬季平日11〜17時、土日祝11〜18時、定休なし。同ページの休業中は吉祥ラーメン。112〜116の一覧は店単位での再照合が必要。

## 直す前／直した後
公開値は変更なし。main 3ba6286 の data/food-shops 県別2桁ファイル順、配列順。2026-12-29 JST。掲載の公式・施設等のURL本文で店名を正規化し、閉店、移転、休業の文脈と時刻・曜日を調べた。予約、店への連絡はなし。

## Claudeに確認してほしいこと
「名」は店名または括弧前の表記を検出。「値あり」は掲載の数値時刻または休みの曜日語が資料中にそろうことだけを示す。別支店・期間・例外の判定は未確認。「補」は別資料で補足。「個別」は日付や例外等の要読解。「要確認」は値を再現できないか不足。「未掲載」は hours / closed 欄なし。全店の臨時カレンダーや営業実態は未確認。店名照合不足・取得不可は採用前に再確認。

|No|店・出典|店名|公開時間|照合|公開の休み|照合|閉店・移転|
|--:|---|---|---|---|---|---|---|
|101|[生麺専門 鎌倉パスタ](https://mitten-foris.jp/shop/gourmet/shoplist01.jsp) |名|11:00〜22:00|値あり|—|未掲載|新規確証なし|
|102|[餃子の王様 龍吟](https://mitten-foris.jp/shop/gourmet/shoplist01.jsp) |名|11:00〜22:00|値あり|—|未掲載|新規確証なし|
|103|[ふなわかふぇ 浅草店](https://www.funawa.jp/fr/129) [補1](https://www.funawa.jp/fr/76)|名|10:00～19:00（LO18:40）|値あり|無休|値あり|他店|
|104|[浅草今半 国際通り本店](https://www.asakusaimahan.co.jp/kokusai) |表記要照合|11:30～21:30（14:30～16:00案内休止、最終入店19:00、LO20:30）。12/29～1/3は11:30～20:30（最終入店18:30、LO19:30）|値あり|2027年1月6日終日休業|個別|未確認|
|105|[浅草梅園 浅草本店](https://www.asakusa-umezono.co.jp/) |表記要照合|平日10:00～17:00、土日祝10:00～18:00（通常LO各30分前）、12/31・1/4～5は10:00～18:00、1/1～3は10:00～19:00|値あり|月2回水曜不定休。2027年1月6・20日は甘味処休み、売店のみ営業|値あり|未確認|
|106|[甘味処 西山](https://www.asakusa-nishiyama.com/ja/) |名|平日12:00～18:00、土日祝12:00～19:00（LO各30分前）|値あり|水曜ほか不定休|値あり|新規確証なし|
|107|[舟和 浅草本店](https://www.funawa.jp/fr/129) |表記要照合|1階売店10:00～19:00、2027/1/1～3・9～10は10:00～20:00|値あり|売店無休|値あり|未確認|
|108|[CAFÉ 杜のテラス](https://www.meijikinenkan.gr.jp/forestterrace/facility/moricafe.html) [補1](https://www.meijikinenkan.gr.jp/forestterrace/) [補2](https://www.meijikinenkan.gr.jp/forestterrace/news/2026/12/post-95.html)|名|9:00～閉門（LO閉門30分前）。12/31休業、1/1～6は9時から（年末年始は2026年末～翌年）|値あり|2026/12/31休業|個別|新規確証なし|
|109|[CAFÉ 杜のテラス2nd](https://www.meijikinenkan.gr.jp/forestterrace/facility/moricafe2.html) [補1](https://www.meijikinenkan.gr.jp/forestterrace/) [補2](https://www.meijikinenkan.gr.jp/forestterrace/news/2026/12/post-95.html)|名|9:00～閉門（LO閉門30分前）。12/31正午から終夜、1/2～6は9時から（年末年始は2026年末～翌年）|値あり|—|未掲載|新規確証なし|
|110|[NOODLE ＆ RICE BOWL](https://www.meijikinenkan.gr.jp/forestterrace/facility/nodlerice.html) [補1](https://www.meijikinenkan.gr.jp/forestterrace/) [補2](https://www.meijikinenkan.gr.jp/forestterrace/news/2026/12/post-95.html)|名|10:00～閉門（LO閉門30分前）。12/31正午から終夜、1/2～6は10時から（年末年始は2026年末～翌年）|値あり|—|未掲載|新規確証なし|
|111|[レストラン よよぎ](https://www.meijikinenkan.gr.jp/forestterrace/facility/yoyogi.html) [補1](https://www.meijikinenkan.gr.jp/forestterrace/) [補2](https://www.meijikinenkan.gr.jp/forestterrace/news/2026/12/post-95.html)|名|11:00～閉門（LO閉門30分前）。12/31は16時まで、1/1～6は11時から（年末年始は2026年末～翌年）|補・値あり|—|未掲載|新規確証なし|
|112|[うなぎの中庄](https://www.toranomonhills.com/topics/202612/openinghours_2026.html) [補1](https://www.toranomonhills.com/assets/files/topics/openinghours_2026.pdf)|表記要照合|—|未掲載|—|未掲載|未確認|
|113|[中華バル サワダ](https://www.toranomonhills.com/topics/202612/openinghours_2026.html) [補1](https://www.toranomonhills.com/assets/files/topics/openinghours_2026.pdf)|表記要照合|—|未掲載|—|未掲載|未確認|
|114|[信州そばきり みよ田](https://www.toranomonhills.com/topics/202612/openinghours_2026.html) [補1](https://www.toranomonhills.com/assets/files/topics/openinghours_2026.pdf)|表記要照合|—|未掲載|—|未掲載|未確認|
|115|[創作うどんとおでん居酒屋 あんぷく](https://www.toranomonhills.com/topics/202612/openinghours_2026.html) [補1](https://www.toranomonhills.com/assets/files/topics/openinghours_2026.pdf)|表記要照合|—|未掲載|—|未掲載|未確認|
|116|[餃子マニア](https://www.toranomonhills.com/topics/202612/openinghours_2026.html) [補1](https://www.toranomonhills.com/assets/files/topics/openinghours_2026.pdf)|表記要照合|—|未掲載|—|未掲載|未確認|
|117|[オールデイダイニング「ORIGAMI」](https://www.tokyuhotels.co.jp/capitol-h/eat/index.html) [補1](https://www.tokyuhotels.co.jp/capitol-h/information/157483/index.html)|名|—|未掲載|—|未掲載|新規確証なし|
|118|[ペストリーブティック「ORIGAMI」](https://www.tokyuhotels.co.jp/capitol-h/eat/index.html) [補1](https://www.tokyuhotels.co.jp/capitol-h/information/157483/index.html)|名|—|未掲載|—|未掲載|新規確証なし|
|119|[ラウンジ「ORIGAMI」](https://www.tokyuhotels.co.jp/capitol-h/eat/index.html) [補1](https://www.tokyuhotels.co.jp/capitol-h/information/157483/index.html)|名|—|未掲載|—|未掲載|新規確証なし|
|120|[中国料理「星ヶ岡」](https://www.tokyuhotels.co.jp/capitol-h/eat/index.html) [補1](https://www.tokyuhotels.co.jp/capitol-h/information/157483/index.html)|名|—|未掲載|—|未掲載|新規確証なし|
|121|[日本料理「水簾」](https://www.tokyuhotels.co.jp/capitol-h/eat/index.html) [補1](https://www.tokyuhotels.co.jp/capitol-h/information/157483/index.html)|名|—|未掲載|—|未掲載|新規確証なし|
|122|[お好みダイニング カトレヤ](https://www.matsuzakaya.co.jp/ueno/restaurant/katoreya.html) [補1](https://www.matsuzakaya.co.jp/ueno/restaurant/) [補2](https://www.matsuzakaya.co.jp/ueno/news/15175.html)|名|—|未掲載|年末年始の休業 1/1・2|個別|新規確証なし|
|123|[カフェコムサ](https://www.matsuzakaya.co.jp/ueno/restaurant/cafe-commeca.html) [補1](https://www.matsuzakaya.co.jp/ueno/restaurant/)|名|—|未掲載|年末年始の休業 1/1・2|個別|新規確証なし|
|124|[上野公園前 あんみつ みはし](https://www.matsuzakaya.co.jp/ueno/restaurant/post_2.html) [補1](https://www.matsuzakaya.co.jp/ueno/restaurant/)|名|—|未掲載|年末年始の休業 1/1・2|個別|新規確証なし|
|125|[洋食 銀サロン](https://www.matsuzakaya.co.jp/ueno/restaurant/ginsaron.html) [補1](https://www.matsuzakaya.co.jp/ueno/restaurant/) [補2](https://www.matsuzakaya.co.jp/ueno/news/15175.html)|名|—|未掲載|年末年始の休業 1/1・2|個別|新規確証なし|
|126|[銀座 天一（イートイン）](https://www.matsuzakaya.co.jp/ueno/restaurant/ginza_tenichi.html) [補1](https://www.matsuzakaya.co.jp/ueno/restaurant/)|名|—|未掲載|年末年始の休業 1/1・2|個別|新規確証なし|
|127|[ティーサロン ピカケ](https://www.princehotels.co.jp/tokyo/restaurant/pikake/) [補1](https://www.princehotels.co.jp/file.jsp?id=341631) [補2](https://www.princehotels.co.jp/file.jsp?id=531941)|名|12月9:00～18:00|値あり|—|未掲載|新規確証なし|
|128|[Single O Kanda Awaji](https://www.waterras-mall.com/shop/index.jsp?bf=1&fmt=6&shopid=127) [補1](https://www.waterras-mall.com/shop/pdfimage.jsp?id=19)|名|通常8:00〜19:00|値あり|年末年始の休業 12/29〜1/2|個別|新規確証なし|
|129|[オッティモ キッチン](https://www.waterras-mall.com/shop/index.jsp?bf=1&fmt=6&shopid=101) [補1](https://www.waterras-mall.com/shop/pdfimage.jsp?id=19)|名|—|未掲載|年末年始の休業 12/30〜1/2|個別|新規確証なし|
|130|[梅蘭](https://www.waterras-mall.com/shop/index.jsp?bf=1&fmt=6&shopid=111) [補1](https://www.waterras-mall.com/shop/pdfimage.jsp?id=19)|名|—|未掲載|年末年始の休業 1/1|個別|新規確証なし|
|131|[炭火焼干物食堂 越後屋三十郎](https://www.waterras-mall.com/shop/index.jsp?bf=1&fmt=6&shopid=102) [補1](https://www.waterras-mall.com/shop/pdfimage.jsp?id=19)|名|—|未掲載|年末年始の休業 12/29〜1/3|個別|新規確証なし|
|132|[虎子担々](https://www.waterras-mall.com/shop/index.jsp?bf=1&fmt=6&shopid=130) [補1](https://www.waterras-mall.com/shop/pdfimage.jsp?id=19)|名|—|未掲載|年末年始の休業 12/30〜1/3|個別|新規確証なし|
|133|[ユラユラ](https://asakusayokocho.com/shops01) [補1](https://asakusayokocho.com/coming-soon)|名|12:00〜23:00|値あり|—|未掲載|新規確証なし|
|134|[浅草すし](https://asakusayokocho.com/shops02) [補1](https://asakusayokocho.com/coming-soon)|名|11:30〜22:00|値あり|不定休|値あり|新規確証なし|
|135|[神豚](https://asakusayokocho.com/shops03) [補1](https://asakusayokocho.com/coming-soon)|名|12:00〜23:00|値あり|—|未掲載|新規確証なし|
|136|[雷もんじゃ](https://asakusayokocho.com/shops04) [補1](https://asakusayokocho.com/coming-soon)|名|11:00〜22:00|値あり|—|未掲載|新規確証なし|
|137|[鰻串 いづも](https://asakusayokocho.com/shops06) |名|11:00〜22:00|値あり|—|未掲載|新規確証なし|
|138|[スイーツ＆ベーカリー 粋](https://www.rph.co.jp/restaurants/iki/) [補1](https://www.rph.co.jp/restaurants/) [補2](https://www.rph.co.jp/information/i0986bpo7/) [補3](https://www.rph.co.jp/about/access/)|名|—|未掲載|—|未掲載|新規確証なし|
|139|[ロビーラウンジ フォンテーヌ](https://www.rph.co.jp/restaurants/fontaine/) [補1](https://www.rph.co.jp/restaurants/) [補2](https://www.rph.co.jp/information/i0986bpo7/) [補3](https://www.rph.co.jp/about/access/)|名|—|未掲載|—|未掲載|新規確証なし|
|140|[中国料理 桂花苑](https://www.rph.co.jp/restaurants/kei_ka_en/) [補1](https://www.rph.co.jp/restaurants/) [補2](https://www.rph.co.jp/information/i0986bpo7/) [補3](https://www.rph.co.jp/about/access/)|名|12/31〜1/3は11:30〜15:00、17:00〜21:30|値あり|—|未掲載|新規確証なし|
|141|[日本料理 源氏香](https://www.rph.co.jp/restaurants/genjikoh/) [補1](https://www.rph.co.jp/restaurants/) [補2](https://www.rph.co.jp/information/i0986bpo7/) [補3](https://www.rph.co.jp/about/access/)|名|12/31〜1/3は11:30〜15:00、17:00〜21:30|補・値あり|—|未掲載|新規確証なし|
|142|[鉄板焼 すみだ](https://www.rph.co.jp/restaurants/sumida/) [補1](https://www.rph.co.jp/restaurants/) [補2](https://www.rph.co.jp/information/i0986bpo7/) [補3](https://www.rph.co.jp/about/access/)|名|12/31〜1/3は11:30〜15:00、17:00〜21:30|補・値あり|—|未掲載|新規確証なし|
|143|[LONCAFE](https://enoshima-seacandle.com/facilities/loncafe/) [補1](https://enoshima-seacandle.com/opening-hours/)|名|—|未掲載|—|未掲載|新規確証なし|
|144|[TODAI KITCHEN DELI&TEA](https://enoshima-seacandle.com/facilities/todai-kitchen-deli-tea/) |名|10:00～19:00 LO|値あり|—|未掲載|新規確証なし|
|145|[しらす問屋 とびっちょ 江の島弁財天仲見世通り店](https://tobiccho.com/shops/benzaiten) |名|11:00～21:00（平日LO20:00、土日祝LO20:30）|値あり|無休、荒天時休業あり|値あり|新規確証なし|
|146|[しらす問屋 とびっちょ 江の島本店](https://tobiccho.com/shops/tobiccho) |名|11:00～21:00（平日LO20:00、土日祝LO20:30）|値あり|無休、荒天時休業あり|値あり|新規確証なし|
|147|[江の島カフェ](https://enospa.net/dining/) [補1](https://enospa.net/news/141/) [補2](https://enospa.net/_wp/wp-content/uploads/2026/12/261204_newyear.pdf)|名|10～3月 平日11～17時、土日祝11～18時。4～9月は各1時間延長|冬季一致|定休日なし|定休なし|他店|
|148|[おむすび権米衛 アトレ川崎店](https://www.atre.co.jp/kawasaki/news/7971/) |表記要照合|6:00～21:00（店内7:00から）|要確認6:00・21:00・7:00|—|未掲載|未確認|
|149|[こめらく 海鮮ごはんと和のスープ。アトレ川崎店](https://www.atre.co.jp/kawasaki/shop/8674/) |表記要照合|8:00～21:00|値あり|—|未掲載|未確認|
|150|[そばじ アトレ川崎店](https://www.atre.co.jp/kawasaki/shop/6822/) |表記要照合|7:00～23:00（料理LO22:15）|値あり|—|未掲載|未確認|
