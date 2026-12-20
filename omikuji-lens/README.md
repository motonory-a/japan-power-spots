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
| `accuracy/` | 「50枚の写真で精度を試す」道具(写真づくり・下見・採点・記録)。本番はお金がかかるので許可を取ってから |

## テスト

```
cd omikuji-lens/app && npm ci && npm test
```

アイコン・翻訳の抜け・許可の説明文の7言語・プライバシーポリシーの7言語(30日で削除・問い合わせ先)・占いの言い切りの禁止・構文・同意の決まり・サーバー(上限・鍵なし・写真を保存しない)と、「わざと壊したら不合格になるか」をまとめて確かめる。本物のAIは呼ばない。

## 公開の手順(代表と総合担当が行うこと)

`server/DEPLOY.md` にまとめた(鍵の作成・登録、サーバーの公開、1日の費用の上限の計算)。

- 回数の記録係は Durable Object(無料プランで使える SQLite 方式)。KV は使わない(無料だと1日1,000回しか書けず、1日300回ほどで止まるため)
- 中継サーバーの住所は `app/src/config.js` の `API_URL` の1か所だけ。差し替えは `node scripts/set_api_url.mjs https://...`
- 本番ビルドは、住所・RevenueCat の公開キー・EAS のプロジェクト番号が空だと自動で止まる(`app/scripts/check_release.mjs`)

## アプリのビルド(EAS)で、まだ足りないもの

| # | 足りないもの | どこ | 誰が |
|---|---|---|---|
| 1 | EAS のプロジェクト番号(`extra.eas.projectId`)| `npx eas init` で app.json に入る。Expo の `ryuride` アカウントが要る | 総合担当 |
| 2 | 中継サーバーの住所 | `app/src/config.js`(公開後に `set_api_url.mjs`)| 総合担当 |
| 3 | RevenueCat の公開キー(appl_…)| `app/src/purchases.js` の `RC_KEYS.ios` | 総合担当 |
| 4 | App Store Connect のアプリ登録と、買い切り商品 `omikuji_trip_pass`(3.99ドル)| App Store Connect | 代表(Apple のアカウント)|
| 5 | 提出の設定(`submit.production.ios` の `ascAppId`・`appleTeamId`)| `app/eas.json`。#4 のあとで番号が決まる | 総合担当 |
| 6 | Apple の配信用証明書・プロファイル | `eas build` のとき EAS が作る(Apple へのログインが要る)| 代表がログイン |
| 7 | プライバシーの申告(App Privacy:写真を送るが保存しない・追跡なし)| App Store Connect | 総合担当 |
| 8 | ストア用の画面写真・説明文(7言語)| App Store Connect | 総合担当 |
| 9 | 必要な理由のある機能の申告(Privacy Manifest)| Expo と各部品が自動で入れる分で足りるか、最初のビルドの後に Apple から来る警告メールで確認 | 総合担当 |

済んでいるもの:アプリ名・bundleId(`jp.co.ryuride.omikujilens`)・アイコン(1024×1024・透明なし・白い四角でない)・起動画面・カメラと写真の説明文(7言語)・暗号化の申告・番号の自動の繰り上げ(`autoIncrement`)・プライバシーポリシー(7言語)。
