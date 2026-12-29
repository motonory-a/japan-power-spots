# 年始9記事　公開判定表
対象は01〜08と16。07・08は節分と初午の予告。★は公開前日と開催前日の両方に末尾の主催者・自治体の公式案内を開く。左の番号はseason/2027-番号.html。空欄のまま確定扱いしない。

|番号|前日の再確認|担当・確認日時（日本時間）・URL・判定|
|---|---|---|
|01|★成田山の開門と交通、住吉の駐車料金、大阪のとんど受付|未|
|02|★谷中の開帳期間、日本橋の色紙・宝船・御朱印、向島の無料範囲|未|
|03|★三社の授与時間、西宮の抽選締切と福笹初穂料|未|
|04|★太宰府の授与と神事の時差、亀戸の授与開始・初穂料・品切れ|未|
|05|★大磯の火入れ・雨天変更・持込期限、港の駐車料金|未|
|06|★八剱神社の観察発表と湖畔規制。氷上に誘導しない。観測は未確定|未|
|07|★各寺の豆まきと申込料、池上の行列・交通規制|未|
|08|★伏見の祭典、王子の凧市の時刻・初穂料、豊川の受付|未|
|16|★各社の開花・混雑規制・授与時間と御朱印代。開花日を断定しない|未|

## 公開担当用
1. #63 1794075 の9本と本差分を候補にする。#64 5d5e669 は後続11本。両枝の9本文は一致するが、#64側の一覧とサイトマップは全20本用。年始だけの公開では混ぜない。全件時は一覧もサイトマップも全20本用を使う。
2. ★の根拠が取れなければ前年と当年を分け、当年の断定を外す。中止や安全上の不明点があれば対象記事は保留し、一覧・関連記事・サイトマップも同時に調整する。本文修正時はFAQの構造化データ・検索説明・一覧も照合する。
3. python3 tests/january9.py を実行。公開前の先端を控え、代表承認後だけ通常のPages公開手順で反映。トップ→特集一覧→9記事→各関連2本と地図をスマホで確認。サイトマップと正規URLの応答、検索除外の有無を再確認。
4. 誤りが見つかったら公開担当が本差分を戻す。記事自体の撤回は依存する追加分から逆に戻し、一覧・トップ・サイトマップを同じ公開前版に合わせる。再配布後、キャッシュのある端末でも誤案内が残らないことを確認。

## 年始9本の確認は2回のみ
1. 12/27実施済み。12/30朝は下の出典を開き直し、更新日・対象年・臨時のお知らせと、上の表の未確認項目を照合。各URL末尾の確認欄にJST、差分、担当を記入。PDFは紙面で時刻・申込期限と見物条件を区別する。前年記事・取得失敗は未確認とし、推測で補わない。
2. 変更が確認できた場合だけ scripts/season77/番号.txt の6列と各言語の本文・FAQ・説明を合わせる。python3 tests/january9.py と node tests/season77.cjs で関連リンク・数字・幅360/393・文字100/130%を検査。下書きで独立点検へ。自動公開や毎日の予約なし。

|番号と出典順|公式ページ|12/27|12/30朝|
|---|---|---|---|
|01a|[公式](https://www.naritasan.or.jp/lp_special/qa/)|取得済み|未|
|01b|[公式](https://www.naritasan.or.jp/lp_special/event_info/)|取得済み|未|
|01c|[公式](https://sumiyoshitaisha.net/newyear/)|取得済み|未|
|01d|[公式](https://osakatemmangu.or.jp/4442)|取得済み|未|
|02a|[公式](https://t-navi.city.taito.lg.jp/spot/1082)|取得済み|未|
|02b|[公式](https://www.nihonbashi-shichifukujin.gr.jp/)|取得済み|未|
|02c|[公式](https://www.suitengu.or.jp/post/hatsumode)|取得済み|未|
|02d|[公式](https://www.tokyo-walkingmap.metro.tokyo.lg.jp/map/detail/289)|取得済み|未|
|03a|[公式](https://www.imamiya-ebisu.jp/archives/2726)|取得済み|未|
|03b|[公式](https://www.imamiya-ebisu.jp/archives/4457)|取得済み|未|
|03c|[公式](https://nishinomiya-ebisu.com/event/mutsuki/)|取得済み|未|
|03d|[公式](https://nishinomiya-ebisu.jp/tookaebisu/item.html)|取得済み|未|
|03e|[公式](https://www.kyoto-ebisu.jp/)|取得済み|未|
|03f|[公式](https://www.kyoto-ebisu.jp/tooka.html)|取得済み|未|
|04a|[公式](https://www.city.taito.lg.jp/event/kanko/usokaenosinzi.html)|取得済み|未|
|04b|[公式](https://www.dazaifutenmangu.or.jp/omatsuri/usokae-onisube)|取得済み|未|
|04c|[公式](https://osakatemmangu.or.jp/4442)|取得済み|未|
|04d|[公式](https://osakatemmangu.or.jp/saijireki)|取得済み|未|
|05a|[公式](https://www.town.oiso.kanagawa.jp/isotabi/meguru/pagedate/14419.html)|取得済み|未|
|05b|[公式](https://www.town.oiso.kanagawa.jp/soshiki/kyoiku/shogaigakushu/tanto/syogai_gakusyu/culture/18534.html)|取得済み|未|
|05c|[公式](https://kodaira-shinmeigu.jp/furufuda.html)|取得済み|未|
|06a|[公式](https://www.pref.nagano.lg.jp/suwachi/suwachi-shokan/kanko/omiwatari.html)|取得済み|未|
|06b|[公式](https://www.city.suwa.lg.jp/site/enjoy/36684.html)|取得済み|未|
|07a|[公式](https://www.zojoji.or.jp/pdf/r9_mamemaki_form.pdf)|取得済み|未|
|07b|[公式](https://honmonji.jp/news/img/schedule/setsubun.pdf)|取得済み|未|
|07c|[公式](https://honmonji.jp/news/schedule.html)|取得済み|未|
|07d|[公式](https://www.senso-ji.jp/annual_event/05.html)|取得済み|未|
|07e|[公式](https://www.naritasan.or.jp/lp_special/access/)|取得済み|未|
|08a|[公式](https://inari.jp/rite/%E5%88%9D%E5%8D%88%E5%A4%A7%E7%A5%AD/)|取得済み|未|
|08b|[公式](https://kanko.city.kita.lg.jp/event/593-2/)|取得済み|未|
|08c|[公式](https://toyokawainari-tokyo.jp/wp/?p=1530)|取得済み|未|
|16a|[公式](https://shinagawa-kanko.or.jp/spot/ebarajinja/)|取得済み|未|
|16b|[公式](https://www.sakura.jingu.net/news.html)|取得済み|未|
|16c|[公式](https://www.sakura.jingu.net/access.html)|取得済み|未|
|16d|[公式](https://t-navi.city.taito.lg.jp/spot/1018)|取得済み|未|
