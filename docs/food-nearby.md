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
- shopsは同じ県ファイルの店舗から直線900m以内を抽出。チェーン推定は後ろ、各群で近い順。直線距離はメートル表示。徒歩時間と営業中の判定は出さない。境界では聖地の県に格納し、店の行政所在地は断定しない。複数地点の検索結果を合わせる時はosmで一意にする。
- statusは全件check。checkedは地図照合日。店名・料理・営業時間はOSM原表記で、公式を確認した日付ではない。website_candidate はOSMのURL候補に限る。公式ページと確認するまで公開リンクに使わない。販売・予約、店への連絡、写真、評価、電話番号、住所、価格の情報なし。文字列は未信頼入力としてtextContentで描画する。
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

data/food-nearby/NN.json.gz はUTF-8のJSON。spots は [サイトID, 聖地名, 緯度, 経度]。shops は [OSM種別つきID, 店名, kindsの添字, 緯度×100万, 経度×100万, cuisine, opening_hours, URL候補, 車いす(0不可/1可/2一部), チェーン推定1]。末尾の空欄は省略。IDの先頭はn=node、w=way、r=relation。

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) ／ [Geofabrik Japan](https://download.geofabrik.de/asia/japan.html) のデータを抽出・分類・加工。派生データはODbL 1.0で提供。Wikidata由来の聖地情報はCC0。公開時は地図・一覧で出典とライセンスを常時見える位置に表示し、加工データも入手可能にする。
