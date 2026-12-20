# Omikuji Lens(おみくじレンズ)

リュウライド株式会社の世界向け iPhone アプリ。訪日客が引いたおみくじを撮ると、自分の言葉(英・韓・繁中・簡中・仏・西・日)で「何が書いてあるか」「吉凶の位置」「結ぶか持ち帰るか」が分かる。**当社は占わない**(紙に書いてあることを訳して説明するだけ)。

設計書:Googleドライブ AI共有/00_報告「2026-12-20_世界アプリ設計書_①Omikuji_Lens.md」

## 置き場所

| フォルダ | 中身 |
|---|---|
| `app/` | アプリ(Expo SDK 58)。`App.js`、`src/i18n.js`(画面の文言7言語)、`src/dict.js`(電波なしで使う辞書)、`src/purchases.js`(買い切り。鍵は空) |
| `server/` | 写真を AI(Claude Haiku 5.5)に渡す中継サーバー(Cloudflare Workers)。写真は保存しない |
| `app/locales/` | iPhone の許可の説明文(カメラ・写真)の7言語。Expo の `locales` で言語ごとに入る |
| `legal/` | プライバシーポリシー(7言語)と利用規約(GitHub Pages で公開される) |

## テスト

```
cd omikuji-lens/app && npm ci && npm test
```

アイコン・翻訳の抜け・許可の説明文の7言語・プライバシーポリシーの7言語(30日で削除・問い合わせ先)・占いの言い切りの禁止・構文・同意の決まり・サーバー(上限・鍵なし・写真を保存しない)と、「わざと壊したら不合格になるか」をまとめて確かめる。本物のAIは呼ばない。

## 総合担当が行うこと(このフォルダの作業では行っていない)

1. 記録置き場(KV)を作り、`server/wrangler.toml` の id を書き換える
2. 鍵の登録:`npx wrangler secret put ANTHROPIC_API_KEY`、`npx wrangler secret put REVENUECAT_SECRET`
3. サーバーの公開:`cd server && npx wrangler deploy`、出た住所を `app/src/config.js` の `API_URL` に入れる
4. RevenueCat の公開キー(appl_…)を `app/src/purchases.js` の `RC_KEYS.ios` に入れる
5. App Store Connect で買い切り商品 `omikuji_trip_pass`(3.99ドル/600円)、RevenueCat で権利 `trip_pass`
6. EAS のビルド・提出
