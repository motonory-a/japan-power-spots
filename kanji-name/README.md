# Zen Name — Your Name in Japanese Kanji

アプリ名「Zen Name」・副題「Your Name in Japanese Kanji」(代表の決定 2026-12-20)。名前は全言語で Zen Name のまま、副題は各言語に訳す(画面は `app/src/i18n.js` の `subtitle`、ストアは `store/listing.md`)。

リュウライド株式会社の海外向け iPhone アプリ。外国の人が名前(英字)を入れると、音が近く意味の良い漢字の当て字を3案出し、1字ずつの意味・読み・組み合わせの意味を英語で説明する。掛け軸風・はんこ風のカード画像にして保存・共有できる。

- **AIは使わない**。アプリの中の辞書だけで動く(電波なしで動く・費用0円)。名前は端末の外に出さない。
- 名前の音の分け方はカタカナ経由(例 Michael → マイケル → 舞希瑠 など)。
- 画面の文言は7言語(英・日・西・仏・繁中・韓・独)。漢字の意味の説明は英語。
- 無料:3案・カードの柄2つ(掛け軸・はんこ)。買い切り(2.99ドル、`jp.co.ryuride.kanjiname.full`):最大10案・柄すべて(6つ)。
- bundleId `jp.co.ryuride.kanjiname`。RevenueCat の鍵は入れていない(空のあいだは「購入の準備中」と出る)。

## 置き場所

| 場所 | 中身 |
|---|---|
| `app/` | アプリ(Expo SDK 58)。`App.js`・`src/i18n.js`(7言語)・`src/config.js`・`src/purchases.js`・`src/card/Card.js`(カード) |
| `app/src/engine/` | 名前→カタカナ→漢字の仕組み。`names.js`(よくある名前401件のカタカナ)・`phonics.js`(辞書に無い名前を綴りから推しはかる)・`kana.js`・`generate.js`(当てはめと点数)・`explain.js`(英語の説明) |
| `data/kanji_source.txt` | **漢字の辞書の元の表(人が書く)**。字・読み・英語の意味・テーマ・重み・性別の傾向 |
| `app/src/data/kanji.js` | 上の表から自動で作るファイル(手で直さない)。`node app/scripts/build_dict.mjs` |
| `data/ref/kanjidic2_subset.json` | 照合用の KANJIDIC2(常用・人名用の2,999字)。テストと辞書づくりだけで使い、アプリには入れない(CC BY-SA 4.0) |
| `app/assets/fonts/` | 筆文字風フォント Yuji Syuku(OFL)から、辞書の漢字・かな・英数字だけを切り出したもの |
| `store/listing.md` | App Store の文言の下書き(7言語・まだ提出しない) |
| `legal/` | プライバシーポリシー(7言語・何も集めない)・利用規約(英日)・フォントのライセンス全文・`THIRD_PARTY.md` |

## 辞書を直すとき

1. `data/kanji_source.txt` を直す(読みは KANJIDIC2 にある読みだけ。無い読みを書くと止まる)
2. `cd app && node scripts/build_dict.mjs`
3. 新しい漢字を足したら、フォントも作り直す:`python3 scripts/make_font.py <YujiSyuku-Regular.ttf>`(元は Google Fonts の yujisyuku)
4. `npm test`

## テスト

```
cd kanji-name/app && npm ci && npm test
```

辞書(常用・人名用だけ・悪い字なし・読みと意味は辞書どおり)/ 158件の名前×4つの雰囲気で必ず3案・全部が実在の字と意味 / カタカナの全124音で3案 / 言い切りの禁止(7言語・説明文全部)/ 7言語の文言 / app.json・アイコン / 許可の説明文の7言語 / プライバシーポリシー・問い合わせ先 / フォントに全漢字 / 鍵なし・通信なし / ストア文言の下書き(7言語・名前・副題・文字数)/ 古い仮の名前が kanji-name/ のどこにも残っていないか / 構文 / 本番ビルド前の点検 / わざと壊して不合格になるか(35通り)。

- 画面を作る・直すときは DESIGN.md(kanji-name/DESIGN.md)に従う。新しい色・文字の大きさ・角の丸みを使うときは、先に DESIGN.md に足す(`app/test/check_design.mjs` がコードの色を DESIGN.md と照らし合わせる)。

## 公開までに要るもの

- アプリの名前は決定済み(Zen Name。2026-12-20)。名前が仮のあいだの「本番ビルドを止める」仕組みは外した
- 完全版の値段は 2.99ドルで決定(App Store Connect の価格の設定で選ぶ)
- 本番のアイコン・ストア画像(dot に注文。今は単色の図形の仮)
- EAS のプロジェクト番号、RevenueCat の公開キー、App Store Connect の商品登録(本番ビルドは、これらが無いと `scripts/check_release.mjs` が止める)
