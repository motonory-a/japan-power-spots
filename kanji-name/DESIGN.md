---
version: alpha
name: Zen Name
description: 名前を漢字にする iPhone アプリ「Zen Name」(kanji-name/app/)の見た目の決まり。生成りの和紙色の地(#F7F1E3)に朱(#B7282E)、白いカードを砂色の線(#E2D6BF)で囲む。漢字だけは筆文字風のフォント(Yuji Syuku から切り出した YujiSyukuKanjiName)で大きく見せ、ほかはシステム標準の書体。名前のカードは掛け軸風・はんこ風の6つの柄(色だけの図形)。影は使わない。値はすべて app/App.js・app/src/card/Card.js・app/src/config.js・app/app.json から読み取った今の実装の値。
colors:
  primary: "#b7282e"
  canvas: "#f7f1e3"
  ink: "#1e1a17"
  sub: "#6b5e4b"
  gold: "#c9a227"
  hairline: "#e2d6bf"
  surface: "#ffffff"
  on-primary: "#ffffff"
  notice-bg: "#fff4d6"
  card-scroll-paper: "#f5eedf"
  card-scroll-frame: "#7a5a3a"
  card-scroll-rod: "#3b2a1e"
  card-indigo-paper: "#f1f2f6"
  card-indigo-frame: "#1f2b4d"
  card-indigo-rod: "#11182b"
  card-indigo-ink: "#14182a"
  card-sakura-paper: "#fff5f7"
  card-sakura-frame: "#d97a93"
  card-sakura-rod: "#7a3346"
  card-sakura-ink: "#3a1e26"
  card-sakura-seal: "#c2185b"
typography:
  kanji-display:
    fontFamily: "YujiSyukuKanjiName (筆文字風。Yuji Syuku の切り出し)"
    fontSize: 48px
    fontWeight: 400
    lineHeight: normal
    letterSpacing: 4px
  kanji-part:
    fontFamily: "YujiSyukuKanjiName"
    fontSize: 34px
    fontWeight: 400
    lineHeight: normal
  card-kanji:
    fontFamily: "YujiSyukuKanjiName"
    fontSize: "字数に合わせて計算(掛け軸は最大 64・横書き最大 60、はんこは 200÷字の並び−4)"
    fontWeight: 400
    lineHeight: "大きさ×1.15(掛け軸の縦書き)/ ×1.1(はんこ)"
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
  input:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 18px
    fontWeight: 400
    lineHeight: normal
  card-seal-small:
    fontFamily: "YujiSyukuKanjiName"
    fontSize: 18px
    fontWeight: 400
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
  part-meaning:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 16px
    fontWeight: 700
    lineHeight: normal
  card-name:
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
  subtitle:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 15px
    fontWeight: 600
    lineHeight: normal
  chip:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 15px
    fontWeight: 400
    lineHeight: normal
  label:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 14px
    fontWeight: 600
    lineHeight: normal
  link:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 14px
    fontWeight: 400
    lineHeight: normal
  note:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 19px
  card-romaji:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 12px
    fontWeight: 400
    lineHeight: normal
rounded:
  seal-small: 4px
  card-art: 6px
  rod: 7px
  input: 10px
  md: 12px
  seal-box: 18px
  pill: 20px
spacing:
  xxs: 4px
  xs: 6px
  sm: 8px
  row-gap: 10px
  md: 12px
  btn-y: 14px
  lg: 16px
  page: 20px
  card-art: 22px
  seal-padding: 24px
  page-bottom: 48px
components:
  button-main:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button-main}"
    rounded: "{rounded.md}"
    padding: 14px 16px
  button-sub:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    typography: "{typography.button-sub}"
    rounded: "{rounded.md}"
    border: "1px {colors.primary}"
    padding: 14px 16px
  button-disabled:
    opacity: 0.4
  text-input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.input}"
    rounded: "{rounded.input}"
    border: "1px {colors.hairline}"
    padding: 12px 14px
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.md}"
    border: "1px {colors.hairline}"
    padding: 16px
    gap: 8px
  notice:
    backgroundColor: "{colors.notice-bg}"
    rounded: "{rounded.md}"
    border: "1px {colors.gold}"
    padding: 14px
    gap: 8px
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    typography: "{typography.chip}"
    rounded: "{rounded.pill}"
    border: "1px {colors.primary}"
    padding: 8px 14px
  chip-selected:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
  kanji-part-row:
    borderTop: "1px {colors.hairline}"
    padding: 8px 0 0
    gap: 12px
  name-card:
    width: 300px
    height: 450px
    rounded: "{rounded.card-art}"
  footer-link:
    textColor: "{colors.sub}"
    typography: "{typography.link}"
    gap: 20px
---

# Zen Name の見た目の決まり(DESIGN.md)

この文書は、AI がアプリの画面を作る・直すときに守る「見た目の決まり」です。値は推測ではなく、今のコード(`app/App.js` の色の定数 `C` と `StyleSheet`、`app/src/card/Card.js`、`app/src/config.js` のカードの柄 `CARD_STYLES`、`app/app.json`)から読み取りました。新しい色・文字の大きさ・角の丸みを使うときは、先にこの文書に書き足してください(`app/test/check_design.mjs` が、コードの色がこの文書に全部あるかを確かめます)。

## 1. 雰囲気(Visual Theme)

- 生成りの和紙色の地(`#F7F1E3`)に朱(`#B7282E`)。姉妹アプリ Omikuji Lens と同じ「神社の色」の組み合わせ。
- 主役は漢字。漢字だけは筆文字風のフォント(YujiSyukuKanjiName)で大きく(48)見せ、説明はシステム標準の書体で静かに。
- 説明は白いカードを砂色の細い線(`#E2D6BF`)で囲む。お知らせは淡い黄色に金の枠。
- 名前のカード(保存・共有する画像)は、掛け軸風(scroll)とはんこ風(seal)の2つの形に、6つの柄の色。絵の素材は使わず、色の四角と丸だけで描く。
- 影もグラデーションも使わない。起動画面は朱一色の地(`app.json` の `splash.backgroundColor: #B7282E`)。状態表示の文字は濃い色。

## 2. 色(Color Palette & Roles)

| 役割 | 色番号 | 使う場所 |
|---|---|---|
| primary(朱) | `#B7282E` | アプリ名・h3・部分の漢字・主ボタンの地・副ボタンとチップの枠と文字・読み込み中の印・起動画面の地。カードの印(はんこ)の色にも使う |
| canvas(地) | `#F7F1E3` | 画面全体の地。はんこ風カード(seal)の紙 |
| ink(文字) | `#1E1A17` | 見出し・本文・大きな漢字・入力文字。掛け軸の字、gold 柄の地、ink 柄の枠と字 |
| sub(控えめな文字) | `#6B5E4B` | 副題・ラベル・注記・下のリンク |
| gold(金) | `#C9A227` | お知らせの枠線。gold 柄カードの枠・字・印 |
| hairline(線) | `#E2D6BF` | カード・入力欄の枠線、漢字の部分ごとの区切り線 |
| surface / on-primary(白) | `#FFFFFF` | カード・入力欄・副ボタン・チップの地、朱の上の文字、カードの小さな印の字、ink 柄カードの地 |
| notice-bg | `#FFF4D6` | お知らせの地 |

### その他の色(個別用途:名前のカードの柄 `CARD_STYLES`)

カードの柄の中だけで使う色です。画面の部品には使わないこと。上の表の色(朱・地・文字・金・白)もカードで使う。

| 柄 | 紙(bg) | 枠(frame) | 軸(rod) | 字(ink) | 印(seal) | 無料 |
|---|---|---|---|---|---|---|
| scroll(掛け軸) | `#F5EEDF` | `#7A5A3A` | `#3B2A1E` | `#1E1A17` | `#B7282E` | 無料 |
| seal(はんこ・朱) | `#F7F1E3` | `#B7282E` | — | `#B7282E` | `#B7282E` | 無料 |
| indigo(藍の掛け軸) | `#F1F2F6` | `#1F2B4D` | `#11182B` | `#14182A` | `#B7282E` | 買い切り |
| gold(金のはんこ) | `#1E1A17` | `#C9A227` | — | `#C9A227` | `#C9A227` | 買い切り |
| sakura(桜の掛け軸) | `#FFF5F7` | `#D97A93` | `#7A3346` | `#3A1E26` | `#C2185B` | 買い切り |
| ink(墨のはんこ) | `#FFFFFF` | `#1E1A17` | — | `#1E1A17` | `#1E1A17` | 買い切り |

## 3. 文字(Typography)

書体は2つだけ。
- 漢字: **YujiSyukuKanjiName**(筆文字風。Google Fonts の Yuji Syuku から、アプリで使う字だけを切り出したもの。SIL Open Font License 1.1。`app/assets/fonts/YujiSyuku-KanjiName.ttf`)。漢字以外には使わない。
- それ以外: システム標準(iOS: SF Pro / 日本語はヒラギノ角ゴシック)。

| 段階 | 書体 | 大きさ | 太さ | 行の高さ | 色 | 使う場所 |
|---|---|---|---|---|---|---|
| kanji-display | 筆文字 | 48 | 標準 | 標準 | ink | 案の漢字(字間 4) |
| kanji-part | 筆文字 | 34 | 標準 | 標準 | primary | 1字ずつの説明の漢字(幅 44) |
| card-kanji | 筆文字 | 字数で計算(最大 64) | 標準 | 大きさ×1.15 / ×1.1 | 柄の字の色 | 名前のカード |
| title | システム | 30 | 800 | 標準 | primary | アプリ名(上に 8) |
| h1 | システム | 24 | 800 | 標準 | ink | 見出し |
| h2 / input | システム | 18 | 700 / 400 | 標準 | ink | 小見出し(上に 4)/ 入力欄 |
| card-seal-small | 筆文字 | 18 | 標準 | 標準 | 白 | カードの小さな印の字 |
| button-main | システム | 17 | 700 | 標準 | 白 | 主ボタン |
| h3 / part-meaning / card-name | システム | 16 | 700 | 標準 | primary / ink / 柄の字の色 | 小見出し / 字の意味 / カードの名前 |
| body | システム | 16 | 400 | 24 | ink | 本文 |
| button-sub | システム | 16 | 600 | 標準 | primary | 副ボタン |
| subtitle | システム | 15 | 600 | 標準 | sub | 副題(上に −4 で題に寄せる) |
| chip | システム | 15 | 400 | 標準 | primary(選んだら白) | チップ |
| label / link | システム | 14 | 600 / 400 | 標準 | sub | ラベル / 下のリンク(下線) |
| note | システム | 13 | 400 | 19 | sub | 注記 |
| card-romaji | システム | 12 | 400 | 標準 | 柄の字の色(不透明度 0.8) | カードのローマ字 |

## 4. 余白の段階(Spacing)

使っている値: 4・6・8・10・12・14・16・18・20・22・24・48(読み込み中だけ上に 80)。

- 画面(page): 内側 20、下 48、部品どうしの間 12。
- カード: 内側 16、中の間 8。お知らせ: 内側 14、中の間 8。
- ボタン: 上下 14・左右 16。ボタンの並び: 間 10、折り返す。
- 入力欄: 上下 12・左右 14。チップ: 上下 8・左右 14、並びの間 8。
- 漢字の部分の行: 上の線から 8、字と説明の間 12。
- 下のリンク: 間 20、上に 8。
- 名前のカードの中: 紙の左右 22・上下 6、紙の内側 上下 18・左右 12、軸の左右 4、はんこ風の内側 24、名前の上 22。

## 5. 角の丸み(Rounded)

| 段階 | 値 | 使う場所 |
|---|---|---|
| md | 12 | カード・お知らせ・ボタン(3か所。一番多い) |
| input | 10 | 入力欄 |
| pill | 20 | チップ |
| card-art | 6 | 名前のカードの外形 |
| rod / seal-small / seal-box | 7 / 4 / 18 | カードの軸の両端 / 小さな印 / はんこの枠 |

## 6. 影(Elevation)

影は使わない(`shadow*`・`elevation` はコードに一つもない)。重なりは白い面と 1px の線で表す。押せないボタンは不透明度 0.4。

## 7. 部品(Components)

- **ボタン**: 主(main)は朱の地に白い文字 17・700、副(sub)は白い地に朱の 1px 枠と朱の文字 16・600。角 12、上下 14・左右 16、横に並べて伸ばす(flexGrow)。
- **入力欄**: 白い地・1px `#E2D6BF` の枠・角 10・上下 12 左右 14・文字 18。名前と読み(音)の2か所。
- **カード**: 白・角 12・1px 線・内側 16・中の間 8。
- **お知らせ(notice)**: `#FFF4D6` の地・1px 金の枠・角 12・内側 14。
- **チップ**: 白い地・朱の 1px 枠・角 20・上下 8 左右 14・朱の文字 15。選んだものは朱の地に白い文字。買い切りの柄は先頭に「🔒 」。
- **漢字の部分の行**: 上に 1px 線、左に朱の漢字(34・筆文字)、右に意味(16・700)と説明。
- **名前のカード**: 300×450・角 6。掛け軸風は枠の色の地に、上下の軸(高さ 14・角 7)、中に紙、下に小さな印(30×30・角 4)と名前・ローマ字。はんこ風は紙の色の地に 236×236 の枠(太さ 10・角 18)、その下に名前とローマ字。保存する画像はこの比率のまま大きく書き出す。
- **下のリンク**: sub 色・14・下線、中央寄せ・間 20。
- 無いもの: タブ・切り替えスイッチ・写真の表示。

## 8. 写真とアイコンの使い方

- 写真・絵の素材は使わない。名前のカードも色の四角と丸、筆文字だけで描く。
- 画面の中のアイコンは「🔒」(買い切りの柄)だけ。
- アプリのアイコンと起動画面の絵は `app/scripts/make_icon.mjs` が作る。

## 9. やってはいけないこと(Don'ts)

- この文書に無い色を足さない(足すときは先にここへ書く)。特に、ありきたりの紫〜青のグラデーション、ネオン色を入れない。
- カードの柄の色(その他の色)を画面のボタン・文字に流用しない。新しい柄を足すときは、先にここの表に1行足す。
- 筆文字のフォントを漢字以外(英語・説明文・ボタン)に使わない。フォントに入っていない字は表示できないので、辞書に字を足したらフォントも作り直す(`scripts/make_font.py`)。
- 金(`#C9A227`)を画面の文字や大きな面に使わない(お知らせの枠と gold 柄のカードだけ)。
- 影・ぼかし・グラデーション・角 999 のまん丸ボタンを足さない。
- スカスカにしない: 画面の内側は 20、部品の間は 12 を超えて広げない。
- 文字の大きさを表(3節)に無い値にしない。本文は 16、注記は 13 より小さくしない(カードのローマ字 12 は例外)。

## 10. 食い違いと採用した値(Known Gaps)

- 文字の色(ink)は `#1E1A17`。姉妹アプリ Omikuji Lens は `#222222`、公開している `legal/` のページも `#222`。アプリの中ではすべて `#1E1A17` なのでそれを採用(統一するならどちらかに寄せる判断が要る)。
- 白は `C` に入っておらず、App.js では `"#fff"`、Card.js では `"#FFFFFF"`、config.js でも `"#FFFFFF"` と書き方がばらばら(同じ色として数える)。`#FFF4D6` も `C` の外に直書き。
- 角の丸み: 画面では 12 が3か所(カード・お知らせ・ボタン)で標準。入力欄だけ 10、チップは 20。カードの絵の中の 4・6・7・18 は絵の形なので別扱い。
- ボタンの上下の余白は 14(Omikuji Lens は 15)、チップの文字は 15(Omikuji Lens は 16)、ラベルは 14・600(Omikuji Lens は 13・400)。姉妹アプリと少しずつ違う。
- 元になるウェブサイトは無い。`legal/` のページは朱 `#B7282E`・紙 `#F7F1E3` は同じで、文字だけ `#222`(上記)。
