# Japan Power Spot Journey

リュウライド株式会社の iPhone 向けアプリ。Expo SDK 58 を使い、Web は画面テストに使用します。

## 開発

Node.js 24 で確認しました。ios-app で `npm ci` 後に `npm start`。macOS と Xcode のある環境では i キーで iOS シミュレータを選べます。

- 見た目は Android 版(=ウェブサイトの各言語版。`assets/css/edition.css`)と同じにそろえています(2026-12-21 代表の指示)。見出しの書体は Cormorant Garamond Bold(`expo-font` で読み込み)。
- 画面を作る・直すときは DESIGN.md(このフォルダ)に従う。新しい色・文字の大きさ・角の丸みを使うときは、先に DESIGN.md に足す(`tests/design.test.js` がコードの色を DESIGN.md と照らし合わせます)。
- `node generate.js` で親ディレクトリの各言語版 cities・guide・i18n、英語版スポット、data/monzen.js から content.json を再生成します。生成物もコミットしてください。
- 料理の写真(2026-12-22):`node generate.js` が、サイトが名物に使っている写真(`data/monzen.js`・`data/food-photos.js`)を `assets/bites/` に写し、一覧 `bitePhotos.js` と出典(content.json の `bitePhotos`)も作ります。これらもコミットしてください。写真はアプリに入れてあり、通信しません(プライバシーポリシーの「内容はすべてアプリに入っている」のとおり)。
- `npm test` で掲載範囲、表示文言、リンク先のファイル、#bite、地図の目的地を照合します。
- アイコンは `assets/icon.png`(1024×1024・透過なし・角丸なし、`app.json` の `icon`)、トップの絵は `assets/hero.jpg`(Android 版=サイトの `assets/img/edition/monzen/face8-v-941.jpg` と同じファイル。冬の絵、2026-12-23 代表が選択)。差し替えるときは同じ大きさ・同じファイル名で置きかえ、`npm test`(`tests/assets.test.js`)で大きさと形式を確かめます。アイコンは新しいビルドを App Store に出すまで、公開中のアプリには反映されません。
- `npx expo export --platform all` で iOS と Web をローカルでバンドルします。
- `python3 -m http.server 8135 --bind 127.0.0.1 -d dist` を起動し、別端末で `CHROMIUM_PATH=/usr/bin/chromium node tests/screens.js` を実行します。Chromium のパスは環境に合わせてください。SCREENSHOTS に既存ディレクトリを指定すると英語版の3画面を保存します。

## 巡る順番づくり(Trip Planner)と作法カード(Etiquette)(2026-12-20 追加)

- **巡る順番づくり**:都市の一覧の先頭(と各都市のページ)の「Plan a route by wish」から。旅の長さ(半日・1日・2日・3日)・都市(今の10都市)・願い事(その都市のスポットにデータがあるものだけ)を選ぶと、`planner.js` がその都市の「市内と周辺」「日帰り」のスポットから回る順番を作ります。AI・通信は使いません(費用0円・オフライン)。同じ入力なら必ず同じ結果です。
  - 計算:起点は各都市の駅など(サイトの en/i18n-en.js の cities と同じ座標)。移動は直線距離×1.3 を道のりとし、1.5km までは徒歩(時速4km)、それより先は電車・バス(待ち時間15分+時速30km、40km より先は時速130km)。1か所の見学は60分。1日に使えるのは半日240分・1日480分で、起点に戻る時間まで入れて収まるものだけ。1日に回る数は半日3か所・1日5か所まで。近いところから順に、願い事に多く合うところを少し優先します。
  - 願い事のデータ:サイトの「推定のご利益」(Wikidata の名称・祭神からの推定と data/known-benefits.js)のうち、ご利益の14項目だけを `node generate.js` が content.json の各スポットの `wishes` に入れます。データがないスポットは、願い事を選んだときには当てはめず、外した数を画面に出します。画面では「推定であり各所の確認済みではない」と出します。
  - 受付時間・休み・料金は扱わず、画面で「各公式サイトで確認」を出します。道順は今と同じく地図アプリ(Apple マップ・Google マップ)を外部で開きます。
- **作法カード**:「Etiquette」タブ。鳥居・手水・お賽銭・二拝二拍手一拝・お寺との違い・撮影マナー・御朱印の7枚を5言語で(`etiquette.js`)。冒頭に「宗教の強制ではなく文化の案内」「神社・お寺によって作法が違う」を出します。絵・写真は使っていません(画像は dot が作る決まり)。前の「参拝ガイド」3枚(サイトの guide ページから作る content.json の manners)は、サイトとそろえるためにデータとテストは残し、画面は作法カードに置きかえました。
- 作法カードの出典(2026-12-20 に確認。カードごとの出典は etiquette.js の sources):
  - 神社本庁「参拝方法」 https://www.jinjahoncho.or.jp/omairi/sanpai/ (手水・二拝二拍手一拝・神社による違い)
  - 神社本庁「参道について」 https://www.jinjahoncho.or.jp/omairi/sandou/ (参道の中央)
  - Jinja Honcho "Entering a Jinja" https://jinjahoncho.or.jp/en/shrines/index2.html (鳥居・お賽銭・鈴・手水)
  - 神社本庁「御朱印について」 https://www.jinjahoncho.or.jp/omairi/goshuin/ (参拝の証としての御朱印・御朱印帳)
  - JNTO "Shrine & Temple Visits: Best Practices" https://www.japan.travel/en/us/blog/shrine-temple-visits-best-practices/ (お寺では拍手しない・線香・靴・撮影・静かに)
  - 観光庁 多言語解説文データベース「出雲大社の宗教行事」 https://www.mlit.go.jp/tagengo-db/common/001558431.pdf (出雲大社の二礼四拍手一礼)
  - 観光庁 多言語解説文データベース「御朱印」 https://www.mlit.go.jp/tagengo-db/R2-01621.html (御朱印帳・決まった額の納め金)
- テスト:`tests/planner.test.js`(日数・1日の上限・エリア・同じ入力で同じ結果・データがないときの扱い)、`tests/etiquette.test.js`(各言語のそろい・出典の記録)。GitHub Actions の「iPhoneアプリ(ios-app)の自動テスト」が ios-app/ の変更で動きます。

## データの扱い

お気に入りは Wikidata ID、言語設定は言語コードとして AsyncStorage に保存します。位置情報・通知・アカウントは使いません。地図とウェブは操作時に外部で開きます。都市の掲載範囲は各言語版に合わせ、スポットの固有名詞は英語と日本語を併記します。都道府県の訳がない場合は英語版の表記を使います。スポット詳細の外部リンクは各言語の spotBase を基準にします。

[Expo SDK 58 のエントリーポイント](https://docs.expo.dev/versions/v58.0.0/sdk/expo/)・[言語設定](https://docs.expo.dev/versions/v58.0.0/sdk/localization/)・[アプリ設定](https://docs.expo.dev/versions/v58.0.0/config/app/)を参照。地名・位置データはウェブ版と同じく Wikidata、[OpenStreetMap contributors](https://www.openstreetmap.org/copyright) によります。
