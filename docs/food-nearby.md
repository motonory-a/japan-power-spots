# 参拝の近くで食べる　地図候補の受け渡し

この差分はデータと読込部品まで。掲載の判断は総合担当、画面はCodex③。既存の本番画面・自動公開・解析タグに変更はない。

## 画面側

```js
import { nearbyFood, foodAttribution } from './assets/js/food-nearby.mjs';
// 「近くで食べる」を開いた時だけ呼ぶ。spot は日本語版 ALL_SPOTS の1件。
const result = await nearbyFood(spot.prefecture_code, spot.id);
foodAttribution(creditElement, result);
```

- import時は通信なし。最後の県だけメモリに保持。同県の同時要求は1回。取得失敗時は次の操作で再試行。圏外の永続保存は画面担当。gzipの自動展開がない配信先ではブラウザのDecompressionStreamを使う。
- covered は対象1,000地点に入るか。falseなら対象外。trueでもshopsが空なら「地図で確認できる候補はありません」。店が存在しないとは断定しない。通信失敗は別の案内にする。
- shopsは同じ県ファイルの店舗から直線900m以内を抽出。チェーン推定を後ろに分け、近い順に最大20件、各群の150m帯内では地元料理の候補点が高い順。直線距離はメートル表示。徒歩時間と営業中の判定は出さない。境界では聖地の県に格納し、店の行政所在地は断定しない。複数地点の検索結果を合わせる時はosmで一意にする。
- statusは全件check。checkedは地図照合日。地図の照合と公式の確認は別。紹介優先時は map_name に地図の原表記を残す。website_candidate はOSMのURL候補に限る。公式ページと確認するまで公開リンクに使わない。販売・予約、店への連絡、写真、評価、電話番号、住所、価格の情報なし。文字列は未信頼入力としてtextContentで描画する。
- wheelchairはyes/no/limited/null。chainは推定trueか不明null。独立店・名物の保証なし。和菓子等を扱う小売と飲食可能な店の区別、肉・魚の使用、子ども連れ、英語対応等は個店確認が必要。質の層で同じ店を確認した場合はそちらを優先する。評価順にはしない。

## データの作り方

リポジトリ直下、Python 3.11以上、osmium 4.4.0、Node 20以上。osm-extract と同じGeofabrik日本全体のPBFをローカルに置く。2026-12-24版のMD5は 872ab04a85fa98ee4e5efc1e48a5666c。元ファイルや中間抽出物をコミットしない。

```sh
python3 -B scripts/osm_food.py /tmp/japan-261224.osm.pbf /tmp/shops.jsonl.gz
python3 -B scripts/build_food_nearby.py /tmp/shops.jsonl.gz --date 2026-12-24 --pilot /tmp/pilot.json
python3 -B scripts/build_food_nearby.py /tmp/shops.jsonl.gz --date 2026-12-24 > /tmp/food-report.json
python3 -B tests/food-volume.py
node tests/food-volume.mjs
```

更新時は --date にPBFの版の日付を入れる。--checked は照合日を再現するときだけ指定。聖地の座標、除外、1月のリンクが変わったらPBF抽出からやり直す。

1. 日本語版のdata.jsで除外・補正を適用。5地域7地点と1月特集9本の地図リンクを優先し、各県の上位4地点を確保。残りは親を持たない地点を既存のfame、言語数、IDの順で1,000まで。アクセス数順ではない。
2. 名前のある飲食、喫茶、菓子、パン、酒蔵、道の駅の候補をノード・閉じた建物・複合ポリゴンから抽出。面は外接枠中心。極端に大きな面は除外。閉店・移転等の印、非公開、代表者情報等を除外し、正規化名一致かつ35m以内（道の駅は160m以内）で重複を抑える。build_nearby.pyと同じnearby_srcとnearby-geoを参照。既存の紹介文や写真は派生データに転記しない。
3. チェーン推定は名称辞書とbrandの出現数による。別支店・別表記・同名店、位置精度、掲載後の営業変更は未確定。店主名の欄やメモは出力しない。
4. 県単位で1ファイル。配信ファイル上限300,000バイト。超過時は先に見本の5地域を確保し、各聖地ごとにチェーン推定以外から距離順で一巡ごとに1店を追加し、上限まで圧縮する。格納サイズと展開後サイズは異なる。

## 形式とライセンス

data/food-nearby/NN.json.gz はUTF-8のJSON。spots は [サイトID, 聖地名, 緯度, 経度]。shops は [OSM種別つきID, 店名, kindsの添字, 緯度×100万, 経度×100万, cuisine, opening_hours, URL候補, 車いす(0不可/1可/2一部), チェーン推定1, start_dateの年]。末尾の空欄は省略。IDの先頭はn=node、w=way、r=relation。

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) ／ [Geofabrik Japan](https://download.geofabrik.de/asia/japan.html) のデータを抽出・分類・加工。派生データはODbL 1.0で提供。Wikidata由来の聖地情報はCC0。公開時は地図・一覧で出典とライセンスを常時見える位置に表示し、加工データも入手可能にする。

## FIX-01 の差分

- 除外媒体はホストの完全一致とサブドメインで判定し、URLだけを空欄にする。閉業印のある同名点から12m以内は実距離で隔離。階・支店・ブランドの識別子の相違、新しい入居年が分かる場合は分離。通常の曜日別の休みは閉業扱いにしない。scripts/food-review.json は点検表順に左右のIDと原名、保持ID（nullなら両方）、理由。更新で名前が変わるか距離が35mを超えたら統合を見送る。
- nearbyFood の第3引数は {locale, all, editorial}。locale は ja/en/zh/ko/fr/es、中国語は zh-cn にも対応。全件検索には all:true を指定し、非表示保留の held を除く。total は絞り込み前の地図件数。通常表示では表記不明と駐車場の2件を保留。
- 紹介原稿は県データの外。food-matches.mjs の地点・地図ID・原名を照合して editorial_row を付ける。紹介一覧と合わせるときは同じ行を二重に描画しない。19件は紹介名と判明した料理・創業年を優先する。更新原稿を editorial に渡す場合は地点と店名の一致した行が ok 以外なら優先しない。差し替え時は対応表も再点検。未対応の原稿に座標・徒歩分を補わない。
- terms は県名と data/gourmet.js の県別料理名。店名の料理名一致50、県名12、郷土・手打等の屋号の語18、種類2〜8、年数10年ごと2（上限12）。地図の開始年は創業の保証なし。地域性を調べる順で、評判の評価には使わない。
- node scripts/food-priority.mjs > priority.csv で全件からチェーン推定、原稿対応済み、保留を除き各IDを最寄りの聖地に寄せ、点数降順、同点は距離順で500件。表示20件の外も対象。外部通信なし。
- Playwright と Chromium で node tests/food-speed.cjs 。モジュール準備後に県取得から先頭20件までと出典の描画を2フレーム待つ。ローカル配信、幅390、CPU4倍減速、下り1.6Mbps、遅延150ms、キャッシュなし。実端末・本番全画面の保証は含まない。
