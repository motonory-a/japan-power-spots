# 参拝グルメを画面につなぐ手順

## 公開する画面と店データの作り直し(2026-12-26 代表が決めた A・B)

- 画面は `food.html`(6言語。最初は「料理から」、「県・聖地から」に切りかえ)と、聖地のページの「近くで食べる」。`food.html#spot=聖地ID` でも開ける。本体は `assets/js/psj-food/screen.mjs`、見た目は `assets/css/psj-food.css`。`mount.mjs` は前からある試験用の画面で、公開ページでは使わない。
- 店が届いたら、jsonl・確認表.csv・徒歩.csv・日別.csv・絵のzip・運用331.csv を1つのフォルダに置いて次を実行する。確認表に「旧店名」がある行は差し替えになり、前の店は出なくなる(QUALITY-03 の形)。同じ名前のファイルは差し替え、新しい名前は追加。版が丸ごと替わった時だけ `--replace` を付ける。

```sh
python3 scripts/build_food_shops.py --import 届いたフォルダ
node scripts/build_en_pages.js          # 英語の聖地ページに書いてある店も作り直す
node scripts/check_food_links.mjs       # 公式ページの異常(500・エラーの文・別サイトへの転送)を見る。外へつながる所で
node --test tests/psj-food/*.test.mjs && node tests/psj-food/screen.mjs && node tests/psj-food/check74.mjs && node tests/psj-food/allshops.mjs
```

- 出るのは `status: ok` で、`scripts/food_shops/rules.json` の `hold`(点検で直しを待つ店)に無い店だけ。徒歩の分は徒歩.csv に聖地からの起点がある店だけ。料理の絵は運用331.csv の「種類の例」だけで、「料理名と短文を優先」の品は絵なし。
- 年末年始は `scripts/food_shops/days/*.csv`(店・日ごとの営業/休み)と `settings.mjs` の `holiday` で決まる。期間の前から営業時間より上に案内を出し、期間中は通常の時刻を出さない。書かれていない日は「公式の案内で確認」。時刻が館・区画・階のものしか無い行は「館の予定。店は公式で確認」と出して時刻は出さない。予約品の受け渡しだけの日は「今日は予約品の受け渡しだけ」に、夜の図だけ・売店だけ・朝食だけなどの日は「今日は時間や使い方が限られます」に分け、昼の一覧の食べられる店には並べない(どれも `build_food_shops.py` が時刻の言葉から見分ける)。新しい日別表を `--import` すると、同じ名前で号だけ違う表(NEWYEAR-04→05)は丸ごと替わり、別の名前の表は、書いてある店・日だけ替わる。手で足す分は `days/99_補い.csv`(最後に読むので勝つ。新しい表と違う時は取り込みの時に知らせる)。今日が休みの店は「今日はお休み」に分け、時間帯の候補に入れない。日付は端末の場所に関係なく日本時間。期限のある営業時間(平日の中休みなど)は `rules.json` の `periods`。
- 店データには配布の版(`edition`。中身が変わると1つ増える番号)があり、`assets/js/psj-food/edition.mjs` にも同じ番号が書かれる(`build_food_shops.py` が書く。3つは必ず一緒に出す)。画面は自分の版より古い店データを、通信でも控えでも使わない。お気に入りは消さず、今の店データと照らして出す。今の版に無い店は「掲載を休んでいます」と解除だけ。
- 紹介・補足・定休日の文に時刻があると、作る時にその文を分ける(`tip` は時刻なし、`tip_full` は全文)。期間中は時刻なしの方だけ出す。
- `tests/psj-food/allshops.mjs` は全店を機械で回す。「期間中、日別表に無い時刻がどこにも出ない」「外した店がどの経路からも出ない」を見る。`hold` に店を足したら、この試験の `where` に聖地を足す。
- 題や説明文は `scripts/build_food_pages.py` で直して作り直す。
- 地図の候補(#72)は `assets/js/psj-food/settings.mjs` の `mapCandidates` で切ってある。`data/food-nearby/` を入れてから true にすると、紹介とは別の折りたたみで出る。受け入れる版は `mapEdition` で決め、合わない控えは使わず消す(除いた店が古い控えから戻らないように)。お気に入りは消さない。地図のデータを入れ替えたら `mapEdition` も必ず直す。東京は `13/聖地ID.json.gz` を使う。
- 計測は `food_view`(見た。`screen` は near / find)→ `food_shop_open`(店を押した)→ `food_shop_map` / `food_shop_official`(公式へ)。混ぜずに別々に数える。

以下は部品(検索・保存・地図・量の層)の約束。

(部品だけを作った時の記録)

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

## 量の層 #72 との接続確認

#72 のデータがある環境では、上の例の regions を次に替える。画面側の処理はそのまま使える。#72 からファイルを複製したり、他の枝へ取り込んだりする必要はない。

```js
import {volumeRegions} from './assets/js/psj-food/volume.mjs';
const regions = volumeRegions();
```

- 第1版の県コード順で、聖地の都道府県名を指定する。配信先は data/food-nearby/NN.json.gz。gzip自動展開あり・なしに対応。未展開のデータにはブラウザの DecompressionStream が必要。#72 の簡易読込部品と同時に呼ばず、画面側が保存・再試行を一括して扱う。
- 聖地との直線距離900m以内を対象とし、複数の聖地に結び付いた候補は、条件一致後、同じOSM IDで最も近い1件を表示する。各聖地を選べばその起点で選び直す。地図にない聖地、調査済みで候補0件、通信失敗を区別する。広い境内では起点が実際に歩く場所とずれる。徒歩分数の推定は行わない。
- 店舗候補はすべて要確認。確認日は地図照合日。店名・種類・料理の原表記・営業時間・位置と出典を使い、URL候補は使わない。車いすは明示的に可の時だけ絞り込みに含め、一部可・不明は含めない。店の独立性は推定せず、チェーン推定の候補を後ろに分ける。
- 今回は量の層と編集用の形式をそれぞれ読み込める。紹介文付きの実ファイルが届いたら掲載前にIDと出典を照合し、同じ店なら編集側を優先する。OSM由来のデータには [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) と [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) の表示を残し、派生ファイルを入手できるようにする。
- 照合した先端は 45156901a744f6f403cea394669913a7c4e9a780。47県、地図候補38,068件、聖地との組66,871件。別の作業場所のデータを直接渡せる。公開する前に、店舗が多い地域での地図描画と実端末のメモリも確認する。

```sh
node tests/psj-food/volume.mjs "$FOOD_VOLUME_DIR"
FOOD_VOLUME_DIR="$FOOD_VOLUME_DIR" LEAFLET_DIR="$LEAFLET_DIR" node tests/psj-food/browser.mjs
```

FOOD_VOLUME_DIR は #72 の data/food-nearby ディレクトリ。点検用のブラウザはこのディレクトリ内の県ファイルだけをローカルで配信する。
