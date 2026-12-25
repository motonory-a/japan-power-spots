# 参拝グルメを画面につなぐ手順

代表が案を選ぶまで、既存ページ、CSS、地図、計測のタグ、サービスワーカーは変更しない。今回の変更だけでは入口は表示されず、店データの転送も発生しない。

## 接続する人へ

1. Codex②と編集担当が整えた公開用ファイルのうち、点検済みの県だけを `files` に登録する。値はサイトのルートからの相対パス。全国をまとめて読まず、選んだ県だけを読む。目標の1県300 KB以下は配布物が揃った時に測る。
2. 既存の `data/gourmet.js` と、言語に応じて `data/gourmet-{zh,ko,fr,es}.js` のうち1本を先に読む。日本語・英語は本体にある。既存の `data-glang` に合わせた6言語で、zhは繁体字。店の紹介や営業時間は提供された原文を表示し、訳を捏造しない。
3. 次の例はサイト直下のモジュールから呼ぶ場合。サブディレクトリ配信でも `siteRoot` にサイト直下のURLを渡す。独立画面は `initial: {}`、聖地の画面は下の例、料理の入口は `initial: {dish:'伊勢うどん'}`。料理の対象県が1つなら自動で取得し、複数なら利用者が選ぶ。県を選ぶ前の検索は手元の料理名から候補を出す。店名・聖地名の全文検索は選んだ県または保存した店が対象。
4. 画面を閉じる時に `unmount()` を呼ぶ。既存ページで戻る操作を管理している場合は `history:false` のままにする。別デザインでは `session.mjs` の `createSession` の `change` で同じ状態を受け取って描画できる。

```js
import {prefectures} from './assets/js/psj-food/storage.mjs';
import {mountFood} from './assets/js/psj-food/mount.mjs';
import {showPins} from './assets/js/psj-food/map.mjs';

const regions = prefectures(files, {base:siteRoot});
const unmount = mountFood(container, {
  regions,
  initial: {pref:spot.pref, spot:spot.name, spot_id:String(spot.id ?? '')},
  history:false,
  drawMap(canvas,pins,select) {
    // 高さ・既存の背景地図・帰属表示は採用案の側で設定する。
    const map = makeSiteMap(canvas);
    const detach = showPins(window.L,map,pins,select);
    return () => { detach(); map.remove(); };
  }
});
```

`files`、`siteRoot`、`spot`、`container`、`makeSiteMap` は組み込み先から渡す。独立画面の `history:true` は検索語をURLに置かず、同じタブで操作した時だけ履歴から一覧・表示件数・スクロール位置を復元する。再読み込み後に検索履歴を復元しない。

## 公開用データの約束

- 既定は計画書の店オブジェクトを県ごとのJSON配列で渡す。1行1件の原稿は公開前に配列にまとめる。異なるJSON形式なら `prefectures(files,{base:siteRoot, decode:(json,pref)=>...})` で同じ行に変換する。必須は `pref`（県名と一致）、`spot`、`name`、`kind`、`status`。種類は meal / cafe / sweets / bakery / sake / market / souvenir。状態は ok / check。閉店・移転・非公開の行は配布前に除く。全店がなくなった県は空配列を返す。
- `spot_id` は文字列。両側にIDがあればID、欠ける時だけ聖地名の完全一致を使う。同じ店でも聖地が違えば徒歩時間を分ける。店の `id` は任意の安定した文字列。ない場合は正規化した店名と座標、座標なしの場合は店名と公式URLで識別する。重複は確認日が新しい行を採る。地図用と紹介用を突き合わせる時は先に編集側で内容を統合する。
- `dish` は既存の名物の日本語名の配列。別表記は料理の担当が対応を確認する。文字検索は店名、かな、ローマ字、聖地、県、料理名と訳が対象。複数語も複数条件もすべて一致した店を表示する。徒歩は5・10・15分以内、朝・昼・おやつ・夜、5種類の利用条件は記録のあるものだけを使う。営業中を自動判定しない。
- `chain` は false、未確認、trueの順に分ける。未確認を地元の店と決めない。`source` はURL配列。OSM由来なら `osm:true` を付け、© OpenStreetMap contributors と [ODbLの案内](https://www.openstreetmap.org/copyright)を残す。地図の座標は緯度と経度の両方が必要。背景地図がなくても店別のリンクを使える。
- `checked` は日本の日付で YYYY-MM-DD。欠落・不正・未来・2年以上経過で要確認とする。確認日と公式の更新日は別なので、公式が2年以上更新されていない場合は編集側で `status:"check"` を付ける。価格は公式に記載があり、確認したページを出典に含めること。画面でも公式URLと出典のホストが一致し、要確認でもOSMでもない時だけ出す。写真、予約、店主名、電話、住所、口コミ、点数は表示しない。配布ファイルは端末にも残るため、公開不可の情報は元データから除く。
- 県ファイルは同一配信元のみ。初回読込不能と該当0件は区別する。8秒で中断し、検証済みの控えがあれば保存時の情報と明示する。既存のサービスワーカーも通信失敗時に過去の応答を返すため、必ず確認日を併記する。未訪問の画面や未取得の県の利用は保証しない。
- 県別の控えは Cache Storage の `pilgrimage-food-v1`。訪問したページが読み込める場合、圏外でも検索と保存ができる。地図画像は保存しない。圏外は座標を表示する。保存した店は端末の `psj.food.saved.v1` に残り、削除するまで保存時の情報を使う。端末間同期はしない。容量不足時は保存成功の表示を出さない。
- 既存の `track` に `food_shop_open`（詳細に進む）、`food_shop_map`（地図に進む）、`food_shop_official`（公式を押す）だけを渡す。アクセス先の読込成功数ではない。検索語、位置、店、IDは渡さない。戻る・進む・圏外・再描画で再送しない。公開前にGA側の自動の外部リンク計測設定も確認する。

## 再検査

```sh
node --test tests/psj-food/*.test.mjs
node tests/psj-food/browser.mjs
for suite in tests/run-*.js; do node "$suite" || exit 1; done
```

ブラウザ検査は既存のPlaywright環境を使う。必要に応じて `CHROMIUM_PATH` を指定する。実際のピン操作も検査する場合は `LEAFLET_DIR` に手元の leaflet.js と leaflet.css のあるディレクトリを指定する。検査用サーバーはループバックのみ。地図画像・公式サイト・本物のGAへ接続しない。

採用案を反映したら実データで5地域の出典、距離、営業状況、表示速度と容量を点検し、実機で戻る・圏外・復帰を確認する。見本の店は試験専用。公開データに流用しない。
