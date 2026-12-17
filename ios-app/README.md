# Japan Power Spot Journey

リュウライド株式会社の iPhone 向けアプリ。Expo SDK 58 を使い、Web は画面テストに使用します。

## 開発

Node.js 24 で確認しました。ios-app で `npm ci` 後に `npm start`。macOS と Xcode のある環境では i キーで iOS シミュレータを選べます。

- `node generate.js` で親ディレクトリの各言語版 cities・guide・i18n、英語版スポット、data/monzen.js から content.json を再生成します。生成物もコミットしてください。
- `npm test` で掲載範囲、表示文言、リンク先のファイル、#bite、地図の目的地を照合します。
- `npx expo export --platform all` で iOS と Web をローカルでバンドルします。
- `python3 -m http.server 8135 --bind 127.0.0.1 -d dist` を起動し、別端末で `CHROMIUM_PATH=/usr/bin/chromium node tests/screens.js` を実行します。Chromium のパスは環境に合わせてください。SCREENSHOTS に既存ディレクトリを指定すると英語版の3画面を保存します。

## データの扱い

お気に入りは Wikidata ID、言語設定は言語コードとして AsyncStorage に保存します。位置情報・通知・アカウントは使いません。地図とウェブは操作時に外部で開きます。都市の掲載範囲は各言語版に合わせ、スポットの固有名詞は英語と日本語を併記します。都道府県の訳がない場合は英語版の表記を使います。スポット詳細の外部リンクは各言語の spotBase を基準にします。

[Expo SDK 58 のエントリーポイント](https://docs.expo.dev/versions/v58.0.0/sdk/expo/)・[言語設定](https://docs.expo.dev/versions/v58.0.0/sdk/localization/)・[アプリ設定](https://docs.expo.dev/versions/v58.0.0/config/app/)を参照。地名・位置データはウェブ版と同じく Wikidata、[OpenStreetMap contributors](https://www.openstreetmap.org/copyright) によります。
