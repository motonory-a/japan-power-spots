# Onsen Ready のデータ(3つの層)

リュウライド株式会社の iPhone アプリ「Onsen Ready」(温泉えらびと入り方)のデータです。設計書(2026-12-20)の「3つの層」に分けて置いています。

## a/ 土台(層A)… 公開・ODbL

温泉・銭湯・足湯などの **名前・場所・種類・住所・ウェブサイト**。タトゥーの情報は入っていません。

- `places_a.json` … 公開する土台のデータ(施設番号 `OR000001` …)
- `additions.json` … 当社が公式のページをもとに足した施設
- `overrides.json` … OSM の施設を当社が直した所(英語名・公式の住所など)
- `hidden.json` … 閉店などで隠した施設(消さずに残す)
- `id_registry.json` … OSM の番号と施設番号の台帳(番号は使い回さない)
- `dedupe_log.json` … 重複をまとめた記録

このデータは OpenStreetMap のデータを含みます。

**© OpenStreetMap contributors**(https://www.openstreetmap.org/copyright)

`a/` のデータベースは、当社が足したり直したりした分を含めて、**Open Database License(ODbL)1.0** で提供します:https://opendatacommons.org/licenses/odbl/1-0/

This basic database (`a/`, `osm/`) contains data from OpenStreetMap, © OpenStreetMap contributors, and is made available under the Open Database License (ODbL) 1.0, including our additions and corrections.

## osm/ … OSM から取り出したもの(ODbL)

- `extract.json` … Overpass API で都道府県ごとに取り出した結果(使う項目だけ。タトゥー・営業時間・料金は取らない)
- `counts.json` … 実測した件数(種類別・都道府県別)

取り出しは GitHub Actions(`.github/workflows/onsen-osm.yml`)で、1都道府県ずつ、間をあけて行います。

## b/ 公式のタトゥー情報(層B)… 当社のデータ・OSM 由来ではない

`official.json`。施設・運営会社・市町村・公式観光サイトの公式ページで確かめたものだけ。**OSM から1件も取らない**決まりです。土台とは施設番号(`place`)だけでつないでいます。ODbL の対象ではありません。

## c/ 入った人の報告の集計(層C)… 当社のデータ・OSM 由来ではない

`reports.json`。運営が確認した報告を、件数と月だけにしたもの。1件ずつの文章は入れません。「受付で確認せずに入った」報告は、入れた件数に数えません。ODbL の対象ではありません。

## 作り直し・点検

```
cd onsen/app
node scripts/build_layers.mjs   # 層をそろえて、アプリ用のデータ(app/src/data/)を作り直す(通信なし)
node scripts/check_data.mjs     # 点検
```

削除・訂正のご依頼:info@ryuride.co.jp
