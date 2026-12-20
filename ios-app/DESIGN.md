---
version: alpha
name: Japan Power Spot Journey
description: 訪日客向け iPhone アプリ「Japan Power Spot Journey」(ios-app/)の見た目の決まり。生成りの紙のような地(#fffaf1)に、深い松の緑(#173d38)の文字と、朱(#a53b23)の小見出し・番号・矢印。書体はシステム標準、影は使わず、線と淡い面の色で区切る。値はすべて App.js・Art.js から読み取った今の実装の値。
colors:
  ink: "#173d38"
  accent: "#a53b23"
  canvas: "#fffaf1"
  body: "#40594f"
  placeholder: "#52685f"
  border: "#b8c3b7"
  hairline: "#e1dacc"
  surface-card: "#f5ecdc"
  surface-pressed: "#f4ebdc"
  on-primary: "#fffaf1"
  art-sky: "#f4e4cb"
  art-sun: "#dc6445"
  art-mountain-far: "#cebfa3"
  art-snow: "#fff9ed"
  art-hill: "#799389"
  art-forest: "#315b54"
  art-foreground: "#193d3c"
  art-torii: "#c64c2c"
  art-torii-top: "#212f32"
  art-steps: "#e7bd81"
typography:
  display:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 32px
    fontWeight: 700
    lineHeight: normal
    letterSpacing: -0.8px
  arrow:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 25px
    fontWeight: 400
    lineHeight: normal
  item-name:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 20px
    fontWeight: 600
    lineHeight: normal
  section:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 19px
    fontWeight: 700
    lineHeight: normal
  brand:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 17px
    fontWeight: 700
    lineHeight: normal
  input:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 17px
    fontWeight: 400
    lineHeight: normal
  body:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
  button:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 16px
    fontWeight: 600
    lineHeight: normal
  number:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
  kicker:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 15px
    fontWeight: 600
    lineHeight: normal
  tab-label:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 13px
    fontWeight: 600
    lineHeight: normal
rounded:
  md: 12px
  lg: 16px
spacing:
  xxs: 4px
  tab-gap: 5px
  xs: 6px
  sm: 8px
  button-y: 10px
  md: 12px
  row-y: 14px
  lg: 16px
  page: 18px
  page-bottom: 36px
components:
  button:
    backgroundColor: transparent
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    border: "1px {colors.border}"
    padding: 10px 12px
    height: 44px
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    border: "1px {colors.border}"
    padding: 10px 12px
    height: 44px
  chip:
    note: "button と同じ。選んだものは button-primary にして先頭に ✓"
  list-row:
    backgroundColor: transparent
    pressedBackgroundColor: "{colors.surface-pressed}"
    textColor: "{colors.ink}"
    typography: "{typography.item-name}"
    padding: 14px 0
    borderBottom: "1px {colors.hairline}"
  card:
    backgroundColor: "{colors.surface-card}"
    rounded: "{rounded.lg}"
    padding: 16px
    gap: 12px
  search-input:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    placeholderColor: "{colors.placeholder}"
    typography: "{typography.input}"
    rounded: "{rounded.md}"
    padding: 12px
  tab-bar:
    borderTop: "1px {colors.hairline}"
    activeColor: "{colors.accent}"
    inactiveColor: "{colors.ink}"
    typography: "{typography.tab-label}"
    padding: 10px 0
    iconSize: 22px
  header:
    padding: 8px 16px
    gap: 8px
---

> 注意: dot(ChatGPT)が新しい画面デザインと『デザインの決まり』を作成中(2026-12-22 18時ごろ届く予定。Googleドライブ「AI共有/00_報告」の「2026-12-21_パワスポアプリ_デザイン」)。届いたらこの文書を更新すること。いまは現在のデザインを書いている。

# Japan Power Spot Journey の見た目の決まり(DESIGN.md)

この文書は、AI がアプリの画面を作る・直すときに守る「見た目の決まり」です。値は推測ではなく、今のコード(`App.js` の `StyleSheet` と色の定数、`Art.js` の絵)から読み取りました。新しい色・文字の大きさ・角の丸みを使うときは、先にこの文書に書き足してください(`tests/design.test.js` が、コードの色がこの文書に全部あるかを確かめます)。

## 1. 雰囲気(Visual Theme)

- 生成りの和紙のような明るい地(`#fffaf1`)に、深い松の緑(`#173d38`)の文字。差し色は朱(`#a53b23`)だけで、小見出し・番号・矢印「›」・選んでいるタブに使う。
- 飾りは少なく、線(1px)と淡い面(`#f5ecdc`)で区切る。影は使わない。
- 「都市」タブの一番上にだけ、山・朝日・鳥居の絵(`Art.js` の `Landscape`、高さ 126)を角丸 16 で置く。
- 画面は明るい表示だけ(`app.json` の `userInterfaceStyle: "light"`)。状態表示の文字は濃い色(`dark-content`)。

## 2. 色(Color Palette & Roles)

| 役割 | 色番号 | 使う場所 |
|---|---|---|
| ink(文字の基本・主ボタン) | `#173d38` | 大見出し・項目名・ロゴ文字・入力文字、主ボタンの地、選んでいないタブ、読み込み中の印 |
| accent(朱) | `#a53b23` | 小見出し(section)・番号・矢印「›」・kicker(小さな前置き)・選んでいるタブ |
| canvas(地) | `#fffaf1` | 画面全体の地。主ボタンの文字(on-primary)も同じ色 |
| body(本文) | `#40594f` | 本文・説明文 |
| placeholder | `#52685f` | 検索欄の薄い案内文字 |
| border | `#b8c3b7` | ボタンの枠線 |
| hairline | `#e1dacc` | 一覧の区切り線、タブ列の上の線 |
| surface-card | `#f5ecdc` | カード・検索欄の地 |
| surface-pressed | `#f4ebdc` | 一覧の行を押している間の地 |

### その他の色(個別用途:都市タブの絵 `Art.js`)

絵の中だけで使う色です。画面の部品には使わないこと。

| 役割 | 色番号 |
|---|---|
| 空 | `#f4e4cb` |
| 朝日 | `#dc6445` |
| 遠くの山 | `#cebfa3` |
| 山の雪 | `#fff9ed` |
| 丘 | `#799389` |
| 森 | `#315b54` |
| 手前の木々 | `#193d3c` |
| 鳥居 | `#c64c2c` |
| 鳥居の笠木(一番上の横木) | `#212f32` |
| 石段の線 | `#e7bd81` |

## 3. 文字(Typography)

書体はシステム標準(iOS: SF Pro / 日本語はヒラギノ角ゴシック)。独自のフォントは入れていない。

| 段階 | 大きさ | 太さ | 行の高さ | 色 | 使う場所 |
|---|---|---|---|---|---|
| display | 32 | 700 | 標準 | ink | 画面の大見出し(字間 -0.8、上に 6 あける) |
| arrow | 25 | 400 | 標準 | accent | 行の右端の「›」 |
| item-name | 20 | 600 | 標準 | ink | 一覧の項目名・カードの名前 |
| section | 19 | 700 | 標準 | accent | 小見出し(上下 10 あける) |
| brand | 17 | 700 | 標準 | ink | 左上のアプリ名 |
| input | 17 | 400 | 標準 | ink | 検索欄 |
| body | 16 | 400 | 24 | body | 本文 |
| button | 16 | 600 | 標準 | ink(主ボタンは canvas) | ボタン・チップ |
| number | 16 | 600 | 24 | accent | 一覧の番号「01」、手順の番号 |
| kicker | 15 | 600 | 標準 | accent | カードの前置き・補足 |
| tab-label | 13 | 600 | 標準 | ink / accent | 下のタブの文字 |

## 4. 余白の段階(Spacing)

使っている値: 4・5・6・8・10・12・14・16・18・36。

- 画面の中身: 左右と上下 18、上だけ 8、下 36。部品どうしの間は 12(一番多い)。
- 上の帯(header): 左右 16・上下 8・間 8。
- ボタン: 左右 12・上下 10、高さ 44 以上(指で押しやすい大きさ)。
- 一覧の行: 上下 14、番号と名前の間 12、名前と説明の間 4。
- カード: 内側 16、中の間 12。検索欄: 内側 12。
- チップの並び: 間 8。下のタブ: 上下 10、絵と文字の間 5。

## 5. 角の丸み(Rounded)

| 段階 | 値 | 使う場所 |
|---|---|---|
| md | 12 | ボタン・チップ・検索欄 |
| lg | 16 | カード・都市タブの絵 |

まん丸(999)や 4・8 などの小さい丸みは使っていない。

## 6. 影(Elevation)

影は使わない(`shadow*`・`elevation` はコードに一つもない)。区切りは 1px の線(`#b8c3b7` / `#e1dacc`)と面の色(`#f5ecdc`)で表す。押している間はボタンを薄く(不透明度 0.6)、行は地を `#f4ebdc` にする。

## 7. 部品(Components)

- **ボタン**: 地は透明、枠線 1px `#b8c3b7`、角 12、高さ 44 以上、文字 16・600・ink。主ボタン(primary)は地 ink・文字 canvas(枠線は普通のボタンと同じ 1px `#b8c3b7` のまま残る)。文字の後ろに「›」を付けて進む先を示すことが多い。
- **チップ(選択肢)**: ボタン部品をそのまま並べる(間 8、折り返す)。選んだものは主ボタンの見た目にして、先頭に「✓ 」。
- **カード**: 地 `#f5ecdc`・角 16・内側 16・中の間 12。枠線と影なし。
- **一覧の行**: 番号(朱)/名前+説明/右端の「›」(朱)。下に 1px `#e1dacc` の線。
- **タブ**: 画面の下に 4つ(都市・スポット・保存・案内)。線の絵(22×22、線の太さ 1.8)と 13 の文字。選んでいるものは朱、ほかは ink。上に 1px `#e1dacc` の線。
- **入力欄**: 検索欄だけ。地 `#f5ecdc`・角 12・内側 12・文字 17・枠線なし。
- **上の帯**: 左にアプリ名(戻れるときは「‹ 戻る」ボタン)、右に言語ボタン「⌄」。
- 無いもの: 切り替えスイッチ・下から出る板(モーダル)・通知の帯(エラーはボタン部品で「×」付きで出す)。

## 8. 写真とアイコンの使い方

- 写真は使わない。絵は都市タブの `Landscape`(SVG の図形だけ)1枚。
- アイコンは `Art.js` の線の絵 4つ(都市・スポット・保存・案内)。塗りつぶしなし、線の太さ 1.8、角は丸め。色はタブの状態の色(ink / accent)。
- 「›」「‹」「⌄」「×」「✓」は文字で表す(絵にしない)。
- アプリのアイコンと起動画面は `app.json` に指定がない(Expo の標準のまま)。

## 9. やってはいけないこと(Don'ts)

- この文書に無い色を足さない(足すときは先にここへ書く)。特に、ありきたりの紫〜青のグラデーションや、ウェブサイトの紫(`#3F2A5E` など)をアプリに持ち込まない(サイトとの統一は dot の新デザインが届いてから決める)。
- 朱(`#a53b23`)を大きな面や主ボタンの地に使わない。朱は小見出し・番号・矢印・選んでいるタブだけ。
- 影・ぼかし・グラデーションを足さない。
- スカスカにしない: 部品の間は 12、画面の左右は 18 を超えて広げない。逆に 44 より低いボタンも作らない。
- 文字の大きさを表(3節)に無い値にしない。本文は 16 より小さくしない(タブの 13 と kicker の 15 は例外)。
- 絵の色(その他の色)をボタンや文字に流用しない。
- 写真・絵文字・飾りのイラストを画面に増やさない。

## 10. 食い違いと採用した値(Known Gaps)

アプリの中の食い違い:
- 押している行の地 `#f4ebdc` とカードの地 `#f5ecdc` はほぼ同じ色だが別の番号。どちらも1か所ずつで多数派が決められないため、両方そのまま載せた(まとめるなら `#f5ecdc` に寄せるのが自然)。
- 絵の雪 `#fff9ed` は地 `#fffaf1` とほぼ同じ、手前の木々 `#193d3c` は ink `#173d38` とほぼ同じ、鳥居の朱 `#c64c2c` は accent `#a53b23` より明るい。絵の中だけの色として別に載せた。
- 角の丸みは 12(2か所)と 16(2か所)が同数。役割が違う(12=ボタン・入力、16=カード・絵)ので両方を段階として採用。
- 文字の色は見出しが ink、本文が body(`#40594f`)と2段。行の高さを決めているのは本文と番号(24)だけで、ほかは標準のまま。

ウェブサイト(リポジトリ直下 `assets/css/style.css`、https://motonory-a.github.io/japan-power-spots/)との違い:
- 色の方向がまったく違う。サイトは「夜明けの紫の空・桜・金」で、文字 `#3F2A5E`(すみれの深紫)、リンク `#62409C`、金の線 `#D2AE68`、主ボタンは紫のグラデーション(`#5A35A0`→`#8549B8`→`#A9549F`)、地 `#F8F3FB`(淡い藤色)。アプリは緑の文字と朱の差し色、生成りの地。共通の色番号は無い(サイトの「凶」`#A8382B` がアプリの朱 `#a53b23` に近いだけ)。
- 書体: サイトは見出しが明朝(しっぽり明朝)、本文がゴシック(ヒラギノ角ゴ ほか)。アプリはすべてシステム標準のゴシック。
- 角の丸み: サイトはまん丸(999、20か所)と 12(17か所)が多く、パネルは 18。アプリは 12 と 16 だけ。
- 影: サイトは紫がかった淡い影(例 `0 4px 22px rgba(98,64,156,.07)`)を使う。アプリは影なし。
- 本文: サイトは 16px・行の高さ 1.75(=28)、アプリは 16・行の高さ 24。
- 今回は「今のアプリの値」を採用した。サイトに合わせるかどうかは、dot の新デザインが届いてから決める(冒頭の注意)。
