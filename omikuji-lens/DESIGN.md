---
version: alpha
name: Omikuji Lens
description: おみくじ・お守りを撮って自分の言葉で読める iPhone アプリ「Omikuji Lens」(omikuji-lens/app/)の見た目の決まり。生成りの和紙色の地(#F7F1E3)に、朱(#B7282E)のタイトル・主ボタン・選択肢、白いカードを細い砂色の線(#E2D6BF)で囲む。書体はシステム標準、影は使わない。値はすべて app/src/ui.js(画面の共通部品)と app/App.js・app/app.json から読み取った今の実装の値。
colors:
  primary: "#b7282e"
  canvas: "#f7f1e3"
  ink: "#222222"
  sub: "#6b5e4b"
  gold: "#c9a227"
  hairline: "#e2d6bf"
  surface-card: "#ffffff"
  on-primary: "#ffffff"
  notice-bg: "#fff4d6"
typography:
  display-number:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 56px
    fontWeight: 800
    lineHeight: normal
  title:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 30px
    fontWeight: 800
    lineHeight: normal
  h1:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 24px
    fontWeight: 800
    lineHeight: normal
  h2:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 18px
    fontWeight: 700
    lineHeight: normal
  rung-kanji:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 18px
    fontWeight: 700
    lineHeight: normal
  button-main:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 17px
    fontWeight: 700
    lineHeight: normal
  h3:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 16px
    fontWeight: 700
    lineHeight: normal
  body:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
  button-sub:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 16px
    fontWeight: 600
    lineHeight: normal
  chip:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 16px
    fontWeight: 400
    lineHeight: normal
  rung-name:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 14px
    fontWeight: 400
    lineHeight: normal
  link:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 14px
    fontWeight: 400
    lineHeight: normal
  label:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 13px
    fontWeight: 400
    lineHeight: normal
  note:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 19px
rounded:
  sm: 8px
  md: 12px
  pill: 20px
spacing:
  xxs: 4px
  xs: 6px
  sm: 8px
  rung-gap: 10px
  md: 12px
  card-notice: 14px
  btn-y: 15px
  lg: 16px
  page: 20px
  page-bottom: 48px
components:
  button-main:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button-main}"
    rounded: "{rounded.md}"
    padding: 15px 16px
  button-sub:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.primary}"
    typography: "{typography.button-sub}"
    rounded: "{rounded.md}"
    border: "1px {colors.primary}"
    padding: 15px 16px
  button-disabled:
    opacity: 0.4
  card:
    backgroundColor: "{colors.surface-card}"
    rounded: "{rounded.md}"
    border: "1px {colors.hairline}"
    padding: 16px
    gap: 6px
  notice:
    backgroundColor: "{colors.notice-bg}"
    rounded: "{rounded.md}"
    border: "1px {colors.gold}"
    padding: 14px
  chip:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.primary}"
    typography: "{typography.chip}"
    rounded: "{rounded.pill}"
    border: "1px {colors.primary}"
    padding: 8px 14px
  chip-selected:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
  fortune-ladder-row:
    rounded: "{rounded.sm}"
    padding: 6px 10px
    gap: 10px
    currentBackgroundColor: "{colors.primary}"
    currentTextColor: "{colors.on-primary}"
  footer-link:
    textColor: "{colors.sub}"
    typography: "{typography.link}"
    gap: 20px
---

# Omikuji Lens の見た目の決まり(DESIGN.md)

この文書は、AI がアプリの画面を作る・直すときに守る「見た目の決まり」です。値は推測ではなく、今のコード(`app/src/ui.js` の色の定数 `C` と `StyleSheet`、`app/App.js`、`app/src/OmamoriScreens.js`、`app/app.json`)から読み取りました。新しい色・文字の大きさ・角の丸みを使うときは、先にこの文書に書き足してください(`app/test/check_design.mjs` が、コードの色がこの文書に全部あるかを確かめます)。

## 1. 雰囲気(Visual Theme)

- 神社のおみくじ箱と紙を思わせる、生成りの和紙色の地(`#F7F1E3`)に、朱(`#B7282E`)。朱はアプリ名・吉凶の大きな字・主ボタン・選択肢の枠に使う「神社の色」。
- 内容は白いカードに入れて、砂色の細い線(`#E2D6BF`)で囲む。大事なお知らせは淡い黄色(`#FFF4D6`)に金(`#C9A227`)の枠。
- 影もグラデーションも使わない。平らで静か、文字が読みやすいことを優先。
- 起動画面は朱一色の地(`app.json` の `splash.backgroundColor: #B7282E`)に仮のアイコンの絵。

## 2. 色(Color Palette & Roles)

| 役割 | 色番号 | 使う場所 |
|---|---|---|
| primary(朱) | `#B7282E` | アプリ名(title)・吉凶の大きな字(big)・h3・主ボタンの地・副ボタンとチップの枠と文字・選んだ段の地・読み込み中の印・起動画面の地 |
| canvas(地) | `#F7F1E3` | 画面全体の地 |
| ink(文字) | `#222222` | 見出し(h1・h2)・本文・吉凶の段の漢字 |
| sub(控えめな文字) | `#6B5E4B` | ラベル・注記・段の名前・下のリンク |
| gold(金) | `#C9A227` | お知らせ(notice)の枠線だけ |
| hairline(線) | `#E2D6BF` | カードの枠線 |
| surface-card / on-primary(白) | `#FFFFFF` | カード・副ボタン・チップの地、朱の上の文字 |
| notice-bg | `#FFF4D6` | お知らせ(notice)の地 |

### その他の色(個別用途)

無し。画面のコードで使っている色は上の 8色だけ(白は `#fff` と書いた所も同じ色として数える)。アイコンの絵を作る `app/scripts/make_icon.mjs` は RGB の数で色を持つ(朱 183,40,46=`#B7282E`、紙 247,241,227=`#F7F1E3`、金 201,162,39=`#C9A227` など)。これは画面ではなくアイコン画像用なので照合の対象外。

## 3. 文字(Typography)

書体はシステム標準(iOS: SF Pro / 日本語はヒラギノ角ゴシック、ほかの言語もその言語の標準書体)。独自のフォントは入れていない。

| 段階 | 大きさ | 太さ | 行の高さ | 色 | 使う場所 |
|---|---|---|---|---|---|
| display-number(big) | 56 | 800 | 標準 | primary | 結果の吉凶の字(大吉 など)・お守りの種類の字 |
| title | 30 | 800 | 標準 | primary | アプリ名・画面の題(上に 8) |
| h1 | 24 | 800 | 標準 | ink | 見出し |
| h2 | 18 | 700 | 標準 | ink | 小見出し(上に 4) |
| rung-kanji | 18 | 700 | 標準 | ink(選んだ段は白) | 吉凶の段の漢字(幅 64) |
| button-main | 17 | 700 | 標準 | 白 | 主ボタン |
| h3 | 16 | 700 | 標準 | primary | カードの中の小見出し |
| body | 16 | 400 | 24 | ink | 本文 |
| button-sub | 16 | 600 | 標準 | primary | 副ボタン |
| chip | 16 | 400 | 標準 | primary(選んだら白) | チップ(吉凶・種類・言語を選ぶ) |
| rung-name / link | 14 | 400 | 標準 | sub | 段の名前、下のリンク(下線) |
| label | 13 | 400 | 標準 | sub | ラベル |
| note | 13 | 400 | 19 | sub | 注記 |

## 4. 余白の段階(Spacing)

使っている値: 4・6・8・10・12・14・15・16・20・48(読み込み中だけ上に 80)。

- 画面(page): 内側 20、下 48、部品どうしの間 12。
- カード: 内側 16、中の間 6。お知らせ: 内側 14。
- ボタン: 上下 15・左右 16。チップ: 上下 8・左右 14、並びの間 8。
- 吉凶の段(rung): 上下 6・左右 10、中の間 10。
- 下のリンク: 間 20、上に 8。

## 5. 角の丸み(Rounded)

| 段階 | 値 | 使う場所 |
|---|---|---|
| sm | 8 | 吉凶の段(rung) |
| md | 12 | カード・お知らせ・ボタン(3か所。一番多い) |
| pill | 20 | チップ |

## 6. 影(Elevation)

影は使わない(`shadow*`・`elevation` はコードに一つもない)。重なりは白い面と 1px の線で表す。押せないボタンは不透明度 0.4。

## 7. 部品(Components)

- **ボタン(Btn)**: 主(main)は朱の地に白い文字 17・700、副(sub)は白い地に朱の 1px 枠と朱の文字 16・600。どちらも角 12、上下 15・左右 16、横いっぱい。押せないときは不透明度 0.4。
- **カード**: 白・角 12・1px `#E2D6BF` の枠・内側 16・中の間 6。
- **お知らせ(notice)**: `#FFF4D6` の地・1px 金 `#C9A227` の枠・角 12・内側 14。
- **チップ**: 白い地・朱の 1px 枠・角 20・上下 8 左右 14・朱の文字 16。選んだものは朱の地に白い文字。
- **吉凶の段(Ladder / rung)**: 漢字(18・700、幅 64)と名前(14・sub)を横に並べた行。今の吉凶の段だけ朱の地・白い文字・角 8。
- **下のリンク**: プライバシーポリシーなど。sub 色・14・下線、中央寄せ・間 20。
- **読み込み中**: 朱の回る印(ActivityIndicator)。
- 無いもの: タブ・入力欄(文字を打つ欄)・切り替えスイッチ・画像の表示(撮った写真は画面に出さない)。

## 8. 写真とアイコンの使い方

- 画面に写真や絵は出さない。撮影・写真選びは iPhone の標準画面(ImagePicker)を使う。
- 画面の中のアイコンは無し。矢印は文字「→」で表す。
- アプリのアイコンと起動画面の絵は `app/scripts/make_icon.mjs` が作る仮の絵(朱の地におみくじの紙とレンズ)。本番のアイコンは dot(ChatGPT)に注文する決まり。

## 9. やってはいけないこと(Don'ts)

- この文書に無い色を足さない(足すときは先にここへ書く)。特に、ありきたりの紫〜青のグラデーション、ネオン色、黒い地(暗い表示)を入れない。
- 金(`#C9A227`)を文字や大きな面に使わない(お知らせの枠線だけ)。
- 朱を本文の文字色にしない(朱は題・吉凶・ボタン・選択肢・h3 だけ)。
- 影・ぼかし・グラデーション・角 999 のまん丸ボタンを足さない。角は 8・12・20 の3つだけ。
- スカスカにしない: 画面の内側は 20、部品の間は 12 を超えて広げない。
- 文字の大きさを表(3節)に無い値にしない。本文は 16、注記は 13 より小さくしない。
- 占いの言い切りに見える飾り(「必ず当たる」風の大きな装飾・キラキラの絵文字)を入れない。

## 10. 食い違いと採用した値(Known Gaps)

- 白は `C` に入っておらず、`"#fff"`(App.js・OmamoriScreens.js・ui.js で計10か所)と直接書いている。色の定数に入れるのが本来だが、ソースは変えない決まりのため、この文書で `surface-card` / `on-primary` として扱う。
- `#FFF4D6`(お知らせの地)も `C` の外に直接書いてある(1か所)。
- 角の丸み: 12 が 3か所(カード・お知らせ・ボタン)、8 が 1か所(段)、20 が 1か所(チップ)。標準は 12 を採用。
- 姉妹アプリ Zen Name(kanji-name)は同じ朱・紙・線・金を使うが、文字の色だけ `#1E1A17` で、こちらは `#222222`。どちらもそのまま(統一するならどちらかに寄せる判断が要る)。
- アイコン用の色(`make_icon.mjs`)には、画面に無い色(暗い朱 140,24,32、レンズの白 255,252,244 など)がある。アイコン画像だけの色として照合の対象から外した。
- 元になるウェブサイトは無い。公開している `legal/` のポリシーのページは、アプリと同じ朱 `#B7282E`・紙 `#F7F1E3`・文字 `#222` を使っていて食い違いは無い。
