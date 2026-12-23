---
version: alpha
name: Onsen Ready
description: 訪日客向けの温泉えらびと入り方の iPhone アプリ「Onsen Ready」(onsen/app/)の見た目の決まり。明るい生成りの地(#F6F3EC)に、湯の色を思わせる深い青緑(#0F5E63)を主色に使い、白いカードを砂色の線(#DCD6C8)で囲む。タトゥーの扱いは5つの決まった色で示す。書体はシステム標準、影は使わない。値はすべて app/App.js(色の定数 C と StyleSheet)・app/src/status.js・app/app.json から読み取った今の実装の値。
colors:
  primary: "#0f5e63"
  canvas: "#f6f3ec"
  ink: "#1d2321"
  sub: "#5c6461"
  hairline: "#dcd6c8"
  surface: "#ffffff"
  on-primary: "#ffffff"
  warn-text: "#7a4b00"
  warn-bg: "#fff4dd"
  notice-bg: "#e8f1f0"
  status-ok: "#2e7d32"
  status-cover: "#b26a00"
  status-private: "#5e35b1"
  status-ng: "#c62828"
  status-unverified: "#616161"
typography:
  card-ja:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 26px
    fontWeight: 700
    lineHeight: 38px
  h1:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 24px
    fontWeight: 700
    lineHeight: normal
  h2:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 19px
    fontWeight: 700
    lineHeight: normal
  lead:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 17px
    fontWeight: 400
    lineHeight: 25px
  h3:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 16px
    fontWeight: 700
    lineHeight: normal
  row-title:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 16px
    fontWeight: 600
    lineHeight: normal
  ja-name:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 16px
    fontWeight: 400
    lineHeight: normal
  body:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
  button-main:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 15px
    fontWeight: 700
    lineHeight: normal
  button-sub:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 15px
    fontWeight: 600
    lineHeight: normal
  chip:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 14px
    fontWeight: 400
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
  label:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 13px
    fontWeight: 700
    lineHeight: normal
  badge:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 13px
    fontWeight: 700
    lineHeight: normal
  tab:
    fontFamily: "System (iOS: SF Pro / ヒラギノ角ゴシック)"
    fontSize: 12px
    fontWeight: 400
    lineHeight: normal
rounded:
  sm: 8px
  button: 10px
  md: 12px
  badge: 14px
  step: 15px
  chip: 16px
spacing:
  xxs: 3px
  xs: 4px
  sm: 5px
  md: 6px
  base: 8px
  lg: 10px
  xl: 12px
  card: 14px
  section: 16px
  page: 20px
  page-bottom: 40px
components:
  button-main:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button-main}"
    rounded: "{rounded.button}"
    padding: 12px 16px
    margin: 5px 0
  button-sub:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    typography: "{typography.button-sub}"
    rounded: "{rounded.button}"
    border: "1px {colors.primary}"
    padding: 12px 16px
  button-disabled:
    opacity: 0.4
  list-row:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.row-title}"
    rounded: "{rounded.md}"
    border: "1px {colors.hairline}"
    padding: 14px
    margin: 5px 0
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.md}"
    border: "1px {colors.hairline}"
    padding: 14px
    margin: 8px 0
  notice:
    backgroundColor: "{colors.notice-bg}"
    rounded: "{rounded.md}"
    padding: 14px
    margin: 12px 0
  warning:
    backgroundColor: "{colors.warn-bg}"
    textColor: "{colors.warn-text}"
    typography: "{typography.note}"
    rounded: "{rounded.sm}"
    padding: 10px
  tattoo-badge:
    backgroundColor: transparent
    border: "1.5px (状態の色)"
    typography: "{typography.badge}"
    rounded: "{rounded.badge}"
    padding: 4px 10px
  chip:
    backgroundColor: transparent
    textColor: "{colors.primary}"
    typography: "{typography.chip}"
    rounded: "{rounded.chip}"
    border: "1px {colors.primary}"
    padding: 6px 12px
  chip-selected:
    backgroundColor: "{colors.primary}"
  step-number:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.step}"
    size: 30px
  tab-bar:
    backgroundColor: "{colors.surface}"
    borderTop: "1px {colors.hairline}"
    textColor: "{colors.sub}"
    activeTextColor: "{colors.primary}"
    typography: "{typography.tab}"
    minHeight: 44px
    padding: 10px 0
---

# Onsen Ready の見た目の決まり(DESIGN.md)

この文書は、AI がアプリの画面を作る・直すときに守る「見た目の決まり」です。値は推測ではなく、今のコード(`app/App.js` の色の定数 `C` と `StyleSheet`、`app/src/status.js`、`app/app.json`)から読み取りました。新しい色・文字の大きさ・角の丸みを使うときは、先にこの文書に書き足してください(`app/test/check_design.mjs` が、コードの色がこの文書に全部あるかを確かめます)。

## 1. 雰囲気(Visual Theme)

- 明るい生成りの地(`#F6F3EC`)に、湯の色を思わせる深い青緑(`#0F5E63`)。青緑は主ボタン・チップ・手順の番号・リンク・選んでいるタブだけに使う。
- 施設・カードは白い面を砂色の 1px の線(`#DCD6C8`)で囲む。影は使わない。
- 情報を正しく伝えることが最優先(タトゥーの扱い・医療の助言ではない旨)。注意書きは淡い黄の帯、案内は淡い青緑の帯で目立たせる。
- タトゥーの扱いは5つの決まった色と記号(✓ ◐ ◐ ✕ ?)の枠つきバッジで示す。「未確認」を OK に見せない(灰色)。
- 起動画面は地と同じ生成り(`app.json` の `splash.backgroundColor: #F6F3EC`)。状態表示の文字は濃い色。

## 2. 色(Color Palette & Roles)

| 役割 | 色番号 | 使う場所 |
|---|---|---|
| primary(青緑) | `#0F5E63` | 主ボタンの地、副ボタン・チップの枠と文字、手順の番号の丸、リンク、選んでいるタブの文字 |
| canvas(地) | `#F6F3EC` | 画面全体の地・起動画面の地 |
| ink(文字) | `#1D2321` | 見出し・本文・施設名・受付カードの日本語 |
| sub(控えめな文字) | `#5C6461` | 日本語の施設名・注記・ラベル・🔒の説明・選んでいないタブ |
| hairline(線) | `#DCD6C8` | 行・カードの枠線、タブ列の上の線 |
| surface / on-primary(白) | `#FFFFFF` | 行・カード・副ボタン・タブ列の地、青緑の上の文字 |
| warn-text | `#7A4B00` | 注意書き(情報が変わることがある・医療の助言ではない)の文字 |
| warn-bg | `#FFF4DD` | 注意書きの地 |
| notice-bg | `#E8F1F0` | 案内の帯(notice)の地 |

### タトゥーの扱いの色(`app/src/status.js`)

バッジの枠と文字の色。この5つ以外の意味に使わないこと。

| 状態 | 色番号 | 記号 |
|---|---|---|
| OK(status-ok) | `#2E7D32` | ✓ |
| カバーシールでOK(status-cover) | `#B26A00` | ◐ |
| 貸切風呂ならOK(status-private) | `#5E35B1` | ◐ |
| NG(status-ng) | `#C62828` | ✕ |
| 未確認(status-unverified) | `#616161` | ? |

### その他の色(個別用途)

無し。画面のコードで使っている色は上の 14色だけ。

## 3. 文字(Typography)

書体はシステム標準(iOS: SF Pro / 日本語はヒラギノ角ゴシック)。独自のフォントは入れていない。

| 段階 | 大きさ | 太さ | 行の高さ | 色 | 使う場所 |
|---|---|---|---|---|---|
| card-ja | 26 | 700 | 38 | ink | 受付カードの日本語(店の人が読む) |
| h1 | 24 | 700 | 標準 | ink | 画面の見出し(上下 10) |
| h2 | 19 | 700 | 標準 | ink | 小見出し(上 16・下 8) |
| lead | 17 | 400 | 25 | ink | 最初の画面の説明文 |
| h3 | 16 | 700 | 標準 | ink | 小さな見出し(上 10・下 4) |
| row-title | 16 | 600 | 標準 | ink | 一覧の施設名 |
| ja-name | 16 | 400 | 標準 | sub | 日本語の施設名 |
| body | 15 | 400 | 22 | ink | 本文 |
| button-main / button-sub | 15 | 700 / 600 | 標準 | 白 / primary | ボタン |
| chip / link | 14 | 400 | 標準 | primary | チップ、リンク(下線) |
| note | 13 | 400 | 19 | sub | 注記(注意書きの帯も同じ大きさ) |
| label / badge | 13 | 700 | 標準 | sub / 状態の色 | ラベル、タトゥーのバッジ |
| tab | 12 | 400(選んだら 700) | 標準 | sub(選んだら primary) | 下のタブ(5つ) |

## 4. 余白の段階(Spacing)

使っている値: 3・4・5・6・8・10・12・14・16・20・40。このアプリは部品の間を `gap` ではなく上下の `margin` で空ける。

- 画面(page): 内側 20、下 40。
- 行・カード・お知らせ: 内側 14。行は上下 5、カードは上下 8、お知らせは上下 12 あける。
- ボタン: 上下 12・左右 16、上下に 5 あける。
- チップ: 上下 6・左右 12、まわりに 4。
- 注意書きの帯: 内側 10、上下 8。
- 手順: 番号の丸(30×30)と文字の間 10、手順どうし上下 6。
- タブ: 上下 10。リンク: 右に 16、上下 4。

## 5. 角の丸み(Rounded)

| 段階 | 値 | 使う場所 |
|---|---|---|
| sm | 8 | 注意書きの帯 |
| button | 10 | ボタン |
| md | 12 | 行・カード・お知らせ(3か所。一番多い) |
| badge | 14 | タトゥーのバッジ |
| step | 15 | 手順の番号(30×30 の丸) |
| chip | 16 | チップ |

## 6. 影(Elevation)

影は使わない(`shadow*`・`elevation` はコードに一つもない)。重なりは白い面と 1px の線で表す。押せないボタンは不透明度 0.4。

## 7. 部品(Components)

- **ボタン**: 主(main)は青緑の地に白い文字 15・700、副(sub)は白い地に青緑の 1px 枠と青緑の文字 15・600。角 10、上下 12・左右 16。
- **一覧の行**: 白・角 12・1px 線・内側 14。施設名(16・600)、鍵のかかった地域には「🔒」と説明(13・sub)。
- **カード**: 白・角 12・1px 線・内側 14。受付カードは日本語を 26 の大きな字で。
- **お知らせ(notice)**: `#E8F1F0` の地・角 12・内側 14、枠線なし。
- **注意書き(warn)**: `#FFF4DD` の地に `#7A4B00` の文字 13、角 8・内側 10。
- **タトゥーのバッジ**: 地は透明、枠 1.5 と文字を状態の色に。角 14、上下 4・左右 10。
- **チップ**: 青緑の 1px 枠・角 16・文字 14。選んだものは青緑の地(文字は白)。
- **手順の番号**: 30×30 の青緑の丸に白い数字(太字)。
- **タブ**: 画面の下に 5つ(施設・カード・作法・泉質・設定)。白い地、上に 1px 線、文字だけ(12)、高さは最低44。選んでいるものは青緑の太字。
- **リンク**: 青緑・14・下線。
- 無いもの: 入力欄(文字を打つ欄)・切り替えスイッチ・画像の表示。

## 8. 写真とアイコンの使い方

- 写真は使わない(施設データにも写真を入れない決まり)。
- 画面の中のアイコンは文字の記号だけ(✓ ◐ ✕ ? と 🔒)。絵のアイコンは無い。
- アプリのアイコンと起動画面の絵は dot(ChatGPT)が作るのを待っている(今は `app.json` にアイコンの指定なし)。

## 9. やってはいけないこと(Don'ts)

- この文書に無い色を足さない(足すときは先にここへ書く)。特に、ありきたりの紫〜青のグラデーションや、温泉らしさを出すための赤・ピンクの湯気の絵を入れない。
- タトゥーの状態の色を、ほかの意味(ボタン・飾り)に使わない。紫 `#5E35B1` は「貸切風呂ならOK」専用。
- 「未確認」を緑や青緑で見せない(必ず灰色 `#616161` と「?」)。
- 注意書きの帯(黄)を飾りに使わない。医療・情報の注意だけ。
- 影・ぼかし・グラデーション・角 999 のまん丸ボタンを足さない。
- スカスカにしない: 画面の内側は 20 を超えて広げない。行・カードの内側は 14。
- 文字の大きさを表(3節)に無い値にしない。本文は 15、注記は 13 より小さくしない(タブの 12 だけ例外)。

## 10. 食い違いと採用した値(Known Gaps)

- ボタンの角は 10、行・カード・お知らせの角は 12。12 が3か所で多数派なので標準(md)は 12。ボタンの 10 は1か所だけの値だが、今の見た目を変えないため段階 `button` として残した。姉妹アプリ(Omikuji Lens・Zen Name)のボタンは 12。
- 丸みの値が 8・10・12・14・15・16 と細かく分かれている(14 と 16 はバッジとチップ、15 は丸)。新しく作る部品は 8・12・16 のどれかに寄せるのが望ましい。
- 部品の間を `margin` で空けていて、姉妹アプリ(`gap: 12`)と作りが違う。値も 3・4・5・6 と細かい。
- 文字の大きさが姉妹アプリより一回り小さい(本文 15・ボタン 15。Omikuji Lens・Zen Name は本文 16・主ボタン 17)。
- 白は `C.white` として定数に入っている(このアプリでは直書きの白は無い)。`#7A4B00`・`#FFF4DD`・`#E8F1F0` は `C` の外に直接書いてある。
- 元になるウェブサイトは無い。公開している `legal/` のページは同じ青緑 `#0F5E63`・地 `#F6F3EC`・文字 `#1D2321` を使う。違いは区切り線の `#ccc` だけ(アプリの線は `#DCD6C8`)。
