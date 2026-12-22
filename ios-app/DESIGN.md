---
version: alpha
name: Japan Power Spot Journey
description: 訪日客向け iPhone アプリ「Japan Power Spot Journey」(ios-app/)の見た目の決まり。2026-12-21 に代表の指示で Android 版(サイトの英語版ほか5言語、assets/css/edition.css の .ed)と同じ見た目にそろえた。生成りの地(#FBF6EC)に深い紫(#2E1A55)の明朝風の見出し、紫の帯、金の線と金のボタン、白いカード。値は edition.css・style.css・en/en.css から読み取った。
colors:
  pu: "#4B2D7E"
  pu2: "#2E1A55"
  indigo: "#62409C"
  gold: "#C9A24B"
  gold2: "#E9CF86"
  gold-top: "#F3DC97"
  cream: "#FBF6EC"
  ink: "#2B1A4A"
  mut: "#6B6380"
  line: "#E6D7B4"
  white: "#FFFFFF"
  bar-end: "#6B3FA3"
  tile-from: "#7B56B5"
  tile-to: "#3A2366"
  tile-shade: "#1E0F3C"
  bar-button-fill: "#FFFFFF14"
  bar-button-border: "#FFFFFF59"
  chip-border: "#DCCFD8"
  input-border: "#D7C9E4"
  kicker: "#7A5AA8"
  photo-back: "#EFE4CF"
  ai-badge: "#0000009E"
typography:
  title:
    fontFamily: "Cormorant Garamond Bold(韓国語・中国語はシステム標準の太字)"
    fontSize: 34px
    lineHeight: 38px
  section:
    fontFamily: "Cormorant Garamond Bold"
    fontSize: 25px
    lineHeight: 29px
  tile-name:
    fontFamily: "Cormorant Garamond Bold"
    fontSize: 22px
    lineHeight: 24px
  card-title:
    fontFamily: "Cormorant Garamond Bold"
    fontSize: 21px
    lineHeight: 24px
  brand:
    fontFamily: "Cormorant Garamond Bold"
    fontSize: 20px
  item-name:
    fontFamily: "Cormorant Garamond Bold"
    fontSize: 19px
    lineHeight: 22px
  bite-name:
    fontFamily: "System"
    fontSize: 18px
    fontWeight: 700
  input:
    fontFamily: "System"
    fontSize: 16px
  body:
    fontFamily: "System"
    fontSize: 15px
    lineHeight: 23px
  button:
    fontFamily: "System"
    fontSize: 15px
    fontWeight: 700
  chip:
    fontFamily: "System"
    fontSize: 14px
    fontWeight: 400
  sub:
    fontFamily: "System"
    fontSize: 13px
    lineHeight: 19px
  tab-label:
    fontFamily: "System"
    fontSize: 13px
    fontWeight: 700
rounded:
  input: 10px
  tile: 10px
  card: 12px
  pill: 999px
spacing:
  xs: 2px
  sm: 8px
  md: 10px
  card: 12px
  page: 14px
  button-x: 16px
  hero-bottom: 20px
  page-bottom: 32px
components:
  header:
    background: "左から右へ {colors.pu2} → {colors.pu}(60%) → {colors.bar-end}"
    textColor: "{colors.white}(Spot だけ {colors.gold2})"
    padding: "上は安全領域+8、下 8、左右 12"
  button-gold:
    background: "上から下へ {colors.gold-top} → {colors.gold}"
    textColor: "{colors.pu2}"
    rounded: "{rounded.pill}"
    height: 44px
    shadow: "0 3px 12px rgba(0,0,0,.25)"
  button-purple:
    backgroundColor: "{colors.pu}"
    textColor: "{colors.white}"
    rounded: "{rounded.pill}"
  button-line:
    backgroundColor: "{colors.white}"
    textColor: "{colors.indigo}"
    border: "1px {colors.indigo}"
    rounded: "{rounded.pill}"
  chip:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    border: "1px {colors.chip-border}"
    rounded: "{rounded.pill}"
    selected: "地と枠 {colors.indigo}、文字 {colors.white}、先頭に ✓"
  card:
    backgroundColor: "{colors.white}"
    border: "1.5px {colors.line}"
    rounded: "{rounded.card}"
    padding: 14px
    shadow: "0 2px 10px rgba(75,45,126,.06)"
  list-row:
    backgroundColor: "{colors.white}"
    border: "1.5px {colors.line}(押している間は {colors.gold})"
    rounded: "{rounded.card}"
    padding: 12px
    shadow: "0 2px 8px rgba(75,45,126,.06)"
  city-tile:
    background: "斜めに {colors.tile-from} → {colors.tile-to}、その上に下へ向けて {colors.tile-shade} の影(30%から、濃さ 0→0.85)"
    border: "1.5px {colors.gold}"
    rounded: "{rounded.tile}"
    minHeight: 110px
  search-input:
    backgroundColor: "{colors.white}"
    border: "1px {colors.input-border}"
    rounded: "{rounded.input}"
    minHeight: 46px
  tab-bar:
    backgroundColor: "{colors.white}"
    borderTop: "1px {colors.line}"
    activeColor: "{colors.pu}"
    inactiveColor: "{colors.mut}"
---

> 2026-12-21 代表の指示「Apple アプリのデザインを Android アプリと同じに」で、全面的に書き直した。それまでの「生成りの地に緑の文字と朱の差し色」の決まりは廃止。
> dot(ChatGPT)が別に新しい画面デザインを作成中(2026-12-22 18時ごろ、Googleドライブ「AI共有/00_報告」に届く予定)。届いたら、Android 版(サイト)と iPhone 版のどちらにも当てるのかを代表に確かめてから、この文書を更新すること。

# Japan Power Spot Journey の見た目の決まり(DESIGN.md)

AI がアプリの画面を作る・直すときに守る決まりです。新しい色を使うときは、先にこの文書の colors に書き足してください(`tests/design.test.js` が、コードの色がこの文書に全部あるかを確かめます)。

## 0. お手本(Android 版とは何か)

- Android 版「Japan Power Spot Journey」(Google Play、パッケージ名 `jp.co.ryuride.powerspots`、2026-12-16 公開)は、ウェブサイトをそのまま全画面で開く作り(TWA)。入口は `app/index.html`(言語えらび)→ 各言語のサイト(`en/`・`ko/`・`zh/`・`fr/`・`es/`)。
- 確かめた根拠:`app/manifest.webmanifest` の `start_url` が `/japan-power-spots/app/?source=android`、motonory-a.github.io の `.well-known/assetlinks.json` に同じパッケージ名、`scripts/store_shots.py` が「Google Play のストア用スクリーンショット」としてサイトの画面を撮っている。
- つまり Android の画面 = サイトの画面。見た目の元は `assets/css/edition.css`(`.ed` で始まる決まり)、足りない所は `assets/css/style.css` と `en/en.css`。iPhone 版の値はここから取る。サイト側の値が変わったら、iPhone 版も合わせる。

## 1. 雰囲気

- 生成りの地(`#FBF6EC`)に、深い紫(`#2E1A55`)の明朝風(Cormorant Garamond)の見出し。上の帯は紫のぼかし。金(`#C9A24B`)は線と、一番大事なボタンだけ。
- 一覧やまとまりは、白い地に淡い金茶の枠(1.5px `#E6D7B4`)のカード。ごく薄い紫の影が付く。
- 画面の向きは明るい表示だけ。上の帯が濃いので、状態表示(時計など)の文字は白(`light-content`)。

## 2. 色

| 役割 | 色番号 | 使う場所 | Android 版の元 |
|---|---|---|---|
| pu(紫) | `#4B2D7E` | 項目名・矢印「›」・番号の丸・紫のボタン・選んでいるタブ | `--pu` |
| pu2(深い紫) | `#2E1A55` | 大見出し・小見出し・金のボタンの文字・上の帯の左端 | `--pu2` |
| indigo | `#62409C` | 線のボタン(枠と文字)・選んだ選択肢の地 | style.css `--indigo` |
| gold(金) | `#C9A24B` | 小見出しの線・都市タイルの枠・金のボタンの下側 | `--gold` |
| gold2 | `#E9CF86` | 上の帯の「Spot」 | `--gold2` |
| gold-top | `#F3DC97` | 金のボタンの上側 | `.ed-gold` |
| cream(地) | `#FBF6EC` | 画面全体の地 | `--cream` |
| ink(本文) | `#2B1A4A` | 本文・選択肢の文字・入力文字 | `--ink` |
| mut(補足) | `#6B6380` | 補足の文字・日本語名・選んでいないタブ・検索欄の薄い文字 | `--mut` |
| line | `#E6D7B4` | カード・一覧の行の枠、タブ列の上の線 | `.ed-spot a` |
| white | `#FFFFFF` | カード・行・線のボタン・タブ列の地、紫の上の文字 | |
| bar-end | `#6B3FA3` | 上の帯の右端 | `.ed-bar` |
| tile-from / tile-to | `#7B56B5` / `#3A2366` | 都市タイルの地(斜めのぼかし) | `.ed-city` の `--bg` |
| tile-shade | `#1E0F3C` | 都市タイルの下の影(文字を読みやすくする) | `rgba(30,15,60,.85)` |
| bar-button-fill / border | `#FFFFFF14` / `#FFFFFF59` | 上の帯の中のボタン(白 8% の地、白 35% の枠) | `app/index.html` の button |
| chip-border | `#DCCFD8` | 選んでいない選択肢の枠 | style.css `.chip span` |
| input-border | `#D7C9E4` | 検索欄の枠 | en.css `select` |
| kicker | `#7A5AA8` | カードの前置き(小さな紫の文字) | `.ed-near-kind` |
| photo-back | `#EFE4CF` | 料理の写真の下地(読み込み中に見える色) | `.ed-bitecard-img` |
| ai-badge | `#0000009E` | 「AI illustration」の札の地(黒 62%) | `.ed-ai-badge` |

## 3. 文字

見出しは Cormorant Garamond Bold(`@expo-google-fonts/cormorant-garamond` の 700Bold だけをアプリに入れている。Android 版と同じ書体)。読み込み前・読み込めないときは Georgia の太字。韓国語と中国語はこの書体に文字が無いので、その2言語の見出しはシステム標準の太字。本文はシステム標準(SF Pro / ヒラギノ)。

| 段階 | 大きさ | 行の高さ | 色 | 使う場所 | Android 版の元 |
|---|---|---|---|---|---|
| title | 34 | 38 | pu2(紫の上では白) | 画面の大見出し | `.ed-h1` 34 |
| section | 25 | 29 | pu2 | 小見出し(右に金の線) | `.ed-h2` 25 |
| tile-name | 22 | 24 | 白 | 都市タイルの名前 | `.ed-city-name` 22 |
| card-title | 21 | 24 | pu | カードの題(1日目・作法の題) | `.ed-route h3` 21 |
| brand | 20 | 標準 | 白+gold2 | 上の帯のアプリ名 | `.ed-brand b` 20 |
| item-name | 19 | 22 | pu | 一覧の項目名 | `.ed-spot-name` 19 |
| bite-name | 18(太字) | 標準 | pu | 名物の名前 | `.ed-bite-card h3` |
| input | 16 | 標準 | ink | 検索欄 | en.css 16 |
| body | 15 | 23 | ink | 本文 | `.ed-lead` 15・1.55 |
| shop | 15(太字) | 標準 | pu2 | 店の名前 | `.ed-food b` 15 |
| button | 15(太字) | 標準 | 形による | 金・紫のボタン(線のボタンは普通の太さ) | |
| chip / bar | 14 | 標準 | ink / 白 | 選択肢、上の帯のボタン | `.chip span` 14 |
| sub・note・kicker | 13 | 19(note は 18) | mut(kicker は `#7A5AA8`) | 補足・日本語名・前置き | `.ed-sub` 13 |
| tab-label | 13(太字) | 標準 | pu / mut | 下のタブ | |
| badge | 13(太字) | 標準 | 白 | 番号の丸 | |
| ai-badge | 11 | 標準 | 白 | 写真の上の「AI illustration」の札(ここだけ 13 より小さい。Android 版も 11) | `.ed-ai-badge` 11 |

Android 版で 13 より小さい文字(10〜12)は、iPhone では 13 に上げている(小さすぎて読みにくいため)。

## 4. 余白

- 画面の中身:左右と上 14、下 32。部品どうしの間 10。
- 上の帯:左右 12、上は安全領域+8、下 8。
- ボタン:左右 16・上下 10、高さ 44 以上。
- 一覧の行:内側 12、名前と補足の間 2。カード:内側 14、中の間 10。
- 選択肢の並び:間 8。都市タイル:2列、間 8、内側 10、高さ 110 以上。
- 都市ページの紫の見出し:内側 14、下だけ 20。

## 5. 角の丸み

| 値 | 使う場所 |
|---|---|
| 10 | 検索欄・都市タイル |
| 12 | カード・一覧の行 |
| 999(まん丸) | ボタン・選択肢・上の帯のボタン |
| 11(=丸) | 番号の丸(22×22) |

## 6. 影とぼかし

- カード・一覧の行に、ごく薄い紫の影(`0 2px 8〜10px rgba(75,45,126,.06)`)。金のボタンに `0 3px 12px rgba(0,0,0,.25)`。ほかには付けない。
- ぼかし(グラデーション)は `Art.js` の `Gradient` で描く。使うのは、上の帯・都市ページの見出し(左から右へ紫)、金のボタン(上から下へ金)、都市タイル(斜めの紫+下の影)、小見出しの線(金から透明)だけ。

## 7. 部品

- **上の帯**:紫のぼかし。左にアプリ名(「Spot」だけ明るい金)。戻れるときは「‹ 戻る」。右に言語ボタン「⌄」。どちらも白い文字の半透明のボタン。
- **金のボタン**(`primary`):その画面で一番大事な1つだけ(巡る順番づくりを開く・保存する)。
- **紫のボタン**(`tone="purple"`):地図アプリを開く(Android 版の「Route」と同じ役割)。
- **線のボタン**(何も付けない):それ以外。白い地に紫の枠と文字。
- **選択肢**(`Chips`):白い丸いボタン。選ぶと紫の地に白い文字、先頭に「✓ 」。
- **一覧の行**(`Row`):白いカード。番号の丸(あれば)/名前+補足/右端に紫の「›」。
- **カード**(`Card`):白い地・金茶の枠。題は card-title。作法の手順は番号の丸+本文。
- **都市タイル**:2列。紫のぼかしの地に金の枠、白い名前と一言。Android 版は都市ごとの写真を敷いているが、iPhone 版には都市の写真データが無いので、Android 版の「写真が無いときの地」(紫のぼかし)を使っている。
- **小見出し**(`Section`):右に金の細い線(金から透明へ)。
- **下のタブ**:白い地、上に 1px の線。選んでいるものは紫、ほかは補足の色。Android 版(サイト)には下のタブが無いが、iPhone の使い方に合わせて残している。
- **入力欄**:検索欄だけ。白い地・淡い紫の枠・角 10・高さ 46 以上。

## 8. 絵とアイコン

- 都市タブの一番上は、Android 版のトップと同じ作り(2026-12-22 代表の指定):雪の鳥居の前で温泉まんじゅうを割る旅行者の絵 `assets/hero.jpg`(冬の絵、2026-12-23 代表が選択。サイトの `assets/img/edition/monzen/face8-v-941.jpg` と同じファイル。3〜11月用の秋の絵は同じ場所の `face1-v-941.jpg`)を、上の帯と下のタブを除いた画面いっぱいに出す。下に濃い紫のぼかし、見出し、説明、3つの入口ボタン(都市の一覧へ移動/願いごと=巡る順番づくり/地域=スポット)。文字は `node generate.js` がサイトの各言語のトップから写す。
- 前の絵「杉林の朱鳥居」は 1.0.1 だけで使った。絵は AI 制作なので、都市タブの下に「Top image: AI-generated illustration…」のことわり書きを出す。サイトの韓・中・仏・西のトップは今も別の絵だが、アプリは5言語とも同じ絵。
- アプリのアイコンは `assets/icon.png`「朱の鳥居」(1024×1024、透過なし・角丸なし)。2026-12-21 に代表が選んだもの。Android 版のアイコンは紫の地に金の「フラワーオブライフ」(`assets/img/icon/`)で、別の絵。
- 料理の写真(2026-12-22 追加):名物 30品の写真を `assets/bites/` に入れてある(サイト=Android 版が使っているものと同じ。幅 480、全部で約 1.1MB)。通信はしない。出す場所は、スポットの画面の名物カードの一番上(横いっぱい・縦横 4:3・角 10)と、都市の「名物」一覧の行の左(96×72・角 8)。
  - 写真は `node generate.js` がサイトのデータ(`data/monzen.js`・`data/food-photos.js`)から写す。手で足さない。
  - 出典は Android 版と同じ扱い:Wikimedia Commons の写真は、カードの下に「Photo: 撮影者 / ライセンス (Wikimedia Commons)」を各言語で出し、押すと元のページを開く。AI が描いた絵(11枚)には、写真の左下に「AI illustration」の札(Android 版も全言語でこの英語のまま)。カードの下に、サイトと同じことわり書き(写真は「その料理の一例で、その店のものとは限らない」、絵は「AI が描いた絵で、店の写真ではない」)を小さく出す。
  - 写真・絵を Claude が選び直したり作ったりしない。差し替えるときはサイト側のデータを直してから `node generate.js`。
- タブの絵は `Art.js` の線の絵 4つ(線の太さ 1.8)。「›」「‹」「⌄」「×」「✓」「♥」は文字で表す。
- 起動画面は `app.json` に指定がない(Expo の標準のまま)。
- 画像を Claude だけで作らない・描き直さない(dot が作る決まり)。

## 9. iPhone の決まりで Android 版と変えている所

- 押す所は高さ 44 以上(Android 版の選択肢は約 40、「Route」ボタンはもっと小さい)。
- 文字は 13 以上。
- 上の帯は安全領域(時計や切り欠きの部分)まで紫を伸ばし、中身はその下から。下はホームバーの分をあける。
- 戻る操作は上の帯の「‹ 戻る」。下のタブで大きな区分を切り替える。
- 上の帯のロゴの絵と「by Akki, the Higher-Dimensional Negotiator」の一行は入れていない(文章は増やさない方針のため)。
- スポットの写真・都市の写真は無い(料理の写真は 2026-12-22 に入れた。8節)。

## 10. やってはいけないこと

- この文書に無い色を足さない(足すときは先に colors へ)。前の決まりの緑(`#173d38`)と朱(`#a53b23`)は使わない。
- 金を大きな面や本文の文字に使わない。金は線と金のボタンだけ。金のボタンは1画面に1つ(一覧の中のくり返しを除く)。
- スカスカにしない:部品の間は 10、画面の左右は 14 を超えて広げない。44 より低いボタンも作らない。
- 文字の大きさを表(3節)に無い値にしない。13 より小さくしない(写真の「AI illustration」の札の 11 だけ例外)。
- 書体を増やさない。Cormorant Garamond は 700Bold の1つだけ入れる(まとめて読み込むと約 10MB 増える。`tests/assets.test.js` が確かめる)。
- 絵やアイコンの色を拾ってボタンや文字に使わない。
