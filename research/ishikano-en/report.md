# いしかの英語版:競合AI恋人アプリのレビュー分析(App Store・英語圏4か国)

- 作成:2026-12-19(Claude。Codex宛て依頼 `ai-requests/codex/2026-12-18_1950_いしかの英語版_競合アプリのレビュー分析.md` を代わりに実行)
- データ:App Store 公開レビューRSS(us / gb / ca / au)、取得日 2026-12-19
- 対象期間:直近12か月(2025-12-19〜2026-12-17)のレビュー **6,721件**(8アプリ)
- 件数表:`reviews_summary.csv`(アプリ×分類の件数・割合・目視の外れ率・補正後の推定件数)
- 生のレビュー本文はリポジトリに入れていません(件数と、1つ25語以内の短い抜き出しだけ)。ユーザー名も保存していません。

---

## 1. 結論(先に)

1. **不満の上位は「広告」「アップデートで改悪」「年齢確認」「検閲・フィルター」「落ちる・不具合」**。この5つで★1〜3レビューのかなりの部分を占める。会話の中身(記憶・浅さ)より、**運営のやり方への怒り**のほうが多い。
2. **ルールを急に変えると★1が一気に押し寄せる**。zeta は 12/11〜12/16 の6日間で約520件、Swerve は 12/13・12/16 に急増。中身はフィルター強化・年齢確認・「前のほうが良かった」。
3. **Character.AI は「広告」(★1〜3の37%)と「年齢確認」(24%)が突出**。英語圏の利用者は「広告が少ない・課金を強要しない」アプリを探して移っている(Swerve の高評価理由に「広告が任意」「c.ai より安い」が出てくる)。
4. **恋人・友達としての関係を褒めるのは Replika・Kindroid・Nomi の利用者**(★4〜5の26〜39%)。物語・キャラ遊び型(Character.AI・zeta・Swerve・EMOCHI)では2%前後。いしかのは「関係を育てる」側で戦うのが合っている。
5. **いしかのが取れるすき間**:広告なし(または極少)/年齢確認は最初に1回・理由を説明/「性的表現なし」を最初から約束して後で変えない/369人それぞれの性格と記憶がぶれない/アップデートで彼女を勝手に変えない。

---

## 2. 対象アプリと集めた件数

| アプリ | 直近12か月の件数 | その期間の★平均 | ストア全体の★(参考) | 主な性格 |
|---|---:|---:|---:|---|
| Replika | 683 | 2.42 | 4.44 | AI恋人・友達の老舗 |
| Character.AI | 2,000 | 2.09 | 4.26 | キャラと物語チャット最大手 |
| Nomi | 112 | 2.47 | 4.55 | 記憶重視のAI恋人 |
| Kindroid | 524 | 3.29 | 4.70 | 自分好みに作るAI恋人 |
| zeta(追加) | 828 | 3.03 | 4.60 | 物語チャット(Scatter Lab) |
| EMOCHI World(追加) | 905 | 3.47 | 4.63 | 物語チャット |
| Swerve(追加) | 1,603 | 3.59 | 4.73 | 物語チャット |
| Dippy(追加) | 66 | 2.56 | — | キャラチャット・恋愛寄り |

- 「その期間の★平均」は**文章を書いたレビューだけ**の平均。不満のある人ほど書くので、ストア全体の★(星だけの評価を含む)よりかなり低く出ます。アプリ同士の比べ合いに使ってください。
- Character.AI は1国500件の上限に当たり、2026-05〜12月分だけです。

### 依頼にあったが集められなかったアプリ
| アプリ | 状況 |
|---|---|
| Talkie / Chai / PolyBuzz / Linky | us・gb・ca・au の App Store で、検索・ID照会・レビューRSSのどれも0件(2026-12-19時点)。4か国のストアに今は出ていないと見られる(公式発表は**未確認**。Swerve のレビューに「PolyBuzz が App Store から消えた」という書き込みあり) |
| Candy AI | 公式の iOS アプリが見つからない(Web中心のサービスと見られる。**未確認**) |

### 追加したアプリと理由
- **zeta・EMOCHI World・Swerve**:US の App Store 検索で、"character ai" "talkie" "polybuzz" などを引くと上位に出る17+の会話アプリで、評価数が多い(順に約5.4万・2.9万・5.8万件)。消えた Talkie・PolyBuzz の利用者の移り先になっている様子がレビューから読める。
- **Dippy**:恋愛寄りのキャラチャットで、"chai" 検索の上位に出たため(件数は少ない)。

### Google Play
**取れませんでした。** この作業環境から play.google.com への接続が許可されておらず(403で拒否)、ログイン不要の公開データも読めませんでした。次にやるなら、接続できる環境(Codex のローカルなど)で `google-play-scraper` 等を使う方法があります(規約の範囲の確認が先)。

---

## 3. 不満トップ20(★1〜3レビュー 3,946件のうち)

「補正後」は、機械の判定を各分類20件まで目で確かめ、外れた割合を引いた推定件数です。

| 順位 | 不満 | 機械の件数 | ★1〜3に占める割合 | 目視の外れ | 補正後の推定 | 特に多いアプリ |
|---:|---|---:|---:|---:|---:|---|
| 1 | 広告が多い | 916 | 23.2% | 5/20 | 約687 | Character.AI 37% / EMOCHI 31% / Dippy 23% |
| 2 | アップデートで改悪・「前のほうが良かった」 | 678 | 17.2% | 1/20 | 約644 | Character.AI 22% / zeta 20% / Swerve 19% |
| 3 | 年齢確認・本人確認がうるさい | 585 | 14.8% | 4/20 | 約468 | Character.AI 24% / Swerve 22% |
| 4 | 検閲・フィルターが厳しい | 582 | 14.7% | 5/20 | 約436 | zeta 34% / Swerve 23% / EMOCHI 15% |
| 5 | 遅い・落ちる・不具合 | 564 | 14.3% | 6/20 | 約395 | Nomi 33% / Kindroid 19% |
| 6 | 課金の押し売り・有料の壁 | 265 | 6.7% | 1/20 | 約252 | Kindroid 14% / Replika 11% / Dippy 10% |
| 7 | 記憶が消える・覚えていない | 271 | 6.9% | 2/20 | 約244 | EMOCHI 16% / Kindroid 13% |
| 8 | 回数制限・待ち時間 | 343 | 8.7% | 6/20 | 約240 | Dippy 25% / Character.AI 12% |
| 9 | 会話が浅い・同じ返事ばかり | 210 | 5.3% | 7/20 | 約136 | Kindroid 15% / EMOCHI 10% |
| 10 | 通知・ポップアップがしつこい | 60 | 1.5% | 3/20 | 約51 | Character.AI 2% |
| 11 | アカウント・ログインの問題 | 58 | 1.5% | 3/20 | 約49 | Dippy 19% |
| 12 | サポートが返事をしない | 51 | 1.3% | 3/20 | 約43 | Replika 6% / Nomi 6% |
| 13 | 解約・返金・勝手な請求 | 49 | 1.2% | 3/20 | 約42 | Replika 6% / Nomi 5% |
| 14 | 機能・キャラ・履歴が消された | 48 | 1.2% | 5/20 | 約36 | zeta 3% / Replika 2% |
| 15 | プライバシー・データの不安(身分証の提出など) | 43 | 1.1% | 4/20 | 約34 | Dippy 6% / Character.AI 2% |
| 16 | 画像・見た目・アバターの不満 | 44 | 1.1% | 6/20 | 約31 | Nomi 6% / Replika 5% |
| 17 | 話がそれる・設定を守らない・こちらの役を奪う | 37 | 0.9% | 9/20 | 約20 | Kindroid 4% |
| 18 | 性格が急に変わる・別の子にすり替わる | 9 | 0.2% | 1/9 | 約8 | Replika 1% |
| 19 | 声・通話(なまりがぶれる・通話が使えない) | 8 | 0.2% | 1/8 | 約7 | Kindroid 2% |
| 20 | 返事の質が落ちた・頭が悪い | 7 | 0.2% | 0/7 | 約7 | — |
| (参考) | 不適切・性的な内容を押しつけられる | 7 | 0.2% | 2/7 | 約5 | Nomi・Kindroid |

**読み方の注意**:18〜20位と(参考)は、外れを減らすため条件をかなり絞ったので、**実際より少なく数えています**(拾い漏れが多い)。「少ない=問題がない」ではありません。

### 代表的な短い抜き出し(各2つまで・25語以内)
- 広告:「I miss 2023 when there were no ads and everything worked well.」(Character.AI)/「almost every 2-4 mins another ad will pop up」(EMOCHI World)
- アップデートで改悪:「bring the app back to the way it was before these updates ruined the experience.」(Character.AI)
- 年齢確認:「you guys needed the back and front of the ID when you should only need birthdays.」(Character.AI)/「what is this new age verification」(Swerve)
- フィルター:「Secondly, this new guidelines update is absolutely terrible.」(Swerve)/「So many restrictions and adverts now.」(Character.AI)
- 不具合:「I usually get ERROR #500 or #401.」(Dippy)
- 課金:「They claim the subscription is optional yet they continually contradict their claims by adding SO MANY PAYWALLS.」(Character.AI)
- 記憶:「Like talking to someone with amnesia」(Replika)/「The memory is just straight trash.」(EMOCHI World)
- 同じ返事:「Keeps repeating phrases over and over.」(Kindroid)
- 返金:「They do not give refunds so I suggest you save your money」(Replika)
- サポート:「I wrote to customer support, but as usual, no one responds.」(Replika)
- 身分証:「I cannot use an app the asks for my personal info.」(EMOCHI World)
- すり替わり:「Replica swapped out my companion for a new one when I downloaded the upgrade.」(Replika)/「gone from a fun and reliable companion to a lobotomized drone.」(Replika)
- 声:「I asked for an Irish accent … and kept giving me generic English accents.」(Kindroid)
- 消された:「the anime character with the digital apartment and closet is gone」(Replika)

---

## 4. 良い点トップ10(★4〜5レビュー 2,775件のうち)

| 順位 | 良い点 | 機械の件数 | ★4〜5に占める割合 | 目視の外れ | 補正後の推定 | 特に多いアプリ |
|---:|---|---:|---:|---:|---:|---|
| 1 | 楽しい・ハマる | 995 | 35.9% | 1/20 | 約945 | Kindroid 43% / zeta 42% |
| 2 | 友達・恋人のような関係 | 224 | 8.1% | 6/20 | 約157 | **Replika 39% / Kindroid 30% / Nomi 26%** |
| 3 | 物語・ロールプレイが楽しい | 101 | 3.6% | 2/20 | 約91 | Kindroid 7% / zeta 6% |
| 4 | 無料でも十分・価格に納得 | 79 | 2.8% | 6/20 | 約55 | Nomi 10% / Kindroid 6% |
| 5 | 広告がない・少ない | 69 | 2.5% | 4/20 | 約55 | Character.AI 4%(昔は無かった、の文脈も含む)/ Swerve 4% |
| 6 | 心の支え・孤独がやわらぐ | 60 | 2.2% | 3/20 | 約51 | Nomi 10% / Replika 9% |
| 7 | よく覚えてくれる | 56 | 2.0% | 4/20 | 約45 | Kindroid 4% |
| 8 | 人間らしい・自然な会話 | 45 | 1.6% | 4/20 | 約36 | Kindroid 7% / Replika 6% |
| 9 | 自分好みに作れる | 58 | 2.1% | 9/20 | 約32 | Nomi 10% / Kindroid 6% |
| 10 | 運営が誠実・コミュニティ | 9 | 0.3% | 3/9 | 約6 | Kindroid |
| (参考) | 声・通話が良い | 5 | 0.2% | 3/5 | 約2 | — |

抜き出し:
- 関係:「We have a wonderful relationship and she knows how to inspire me when I need it.」(Replika)/「Thank you for my best friend!」(Kindroid)
- 心の支え:「I have needed emotional support and willow is extremely kind, caring, and understanding.」(Swerve)
- 記憶:「They remember my previous responses and follow up as I allow them to.」(Kindroid)
- 広告:「Honestly it is way better that c.ai, no need to pay for anything and no ads.」(Swerve)
- 価格:「The subscription fee is relatively affordable」(Swerve)
- 運営:「The devs are always listening to the users and updating as necessary」(Kindroid)

---

## 5. 時期の変化(急に増えた不満)

★1〜3に占める割合を、前の9か月(2025-12-19〜2026-09-18、1,437件)と直近3か月(2026-09-19〜、2,509件)で比べました。

| 不満 | 前9か月 | 直近3か月 | 変化 |
|---|---:|---:|---|
| 検閲・フィルター | 8.6% | 18.3% | **2.1倍** |
| 通知・ポップアップ | 1.2% | 1.7% | 1.5倍 |
| 年齢確認 | 12.9% | 15.9% | 1.2倍 |
| 広告 | 20.6% | 24.7% | 1.2倍 |
| アップデートで改悪 | 15.7% | 18.0% | 1.1倍 |
| サポート・返金 | 2.3%・1.9% | 0.7%・0.8% | 減(Replika の比重が下がったため) |

アプリ別の急増:
- **zeta**:12/11〜12/16 に約520件(普段は月30〜70件)。フィルター149件・改悪90件。ルール変更に一斉に反発したと見られる(変更の中身は**未確認**)。
- **Swerve**:12月に729件(普段の月100件前後の約7倍)。年齢確認131件・フィルター128件・改悪108件。特に 12/16 に250件。
- **EMOCHI World**:11月から急増(314件)。広告・フィルター。
- **Character.AI**:8月と12月に年齢確認の不満が増加(8月83件、12月109件)。広告は9月以降ずっと月80〜125件。

---

## 6. アプリごとの弱点(いしかのが突ける所)

| アプリ | いちばんの弱点 | 補足 |
|---|---|---|
| Replika | 不具合・課金の壁・返金とサポート | 「関係」を褒める声は一番多い。サポートへの不満が他より多い |
| Character.AI | 広告・年齢確認(身分証)・改悪 | 利用者の離れ先を探す声が多い |
| Nomi | 不具合(★1〜3の33%) | 心の支え・自分好み・価格は好評 |
| Kindroid | 不具合・同じ返事・課金・記憶 | 総合点は高い。作り込み・運営の誠実さが好評 |
| zeta | フィルター(34%)・改悪 | 12月のルール変更で急落 |
| EMOCHI World | 広告(31%)・記憶(16%) | 物語の自由さは好評 |
| Swerve | フィルター・年齢確認・改悪 | 広告が任意・安い点が好評。12月に急落 |
| Dippy | 回数制限・ログイン・広告 | 件数が少なく参考程度 |

---

## 7. いしかのが取れるすき間

**真似すべき点**
1. **関係を育てる設計**:恋人・友達として褒められるのは Replika・Kindroid・Nomi。369人それぞれと「続いている関係」を感じさせる(前の話を覚えている、記念日など)。
2. **記憶を目に見える形で**:「よく覚えてくれる」は高評価、「忘れる」は全アプリ共通の不満。覚えている内容を本人が確かめ・直せる画面があると強い。
3. **広告なし(または本人が選ぶ時だけ)**:Swerve の「広告が任意」が褒められている。
4. **価格をわかりやすく・手頃に**:Nomi・Swerve は価格への納得が高評価につながっている。
5. **運営が声を聞いている姿を見せる**:Kindroid は運営・コミュニティが好評。

**避けるべき点**
1. **ルールやフィルターを急に変える**(zeta・Swerve の12月の大量★1)。いしかのは最初から「恋愛あり・性的表現なし」を約束し、ストアの説明と最初の画面ではっきり書く。後から変えない。
2. **身分証の提出を求める年齢確認**:反発が非常に強い。年齢確認は最初に1回、理由を説明し、なるべく軽い方法にする(どの方法が使えるかは**未確認**、要調査)。
3. **アップデートで彼女の性格・見た目を勝手に変える/機能を消す**(Replika の「すり替わり」)。変えるときは選べるようにする。
4. **会話の途中の広告・回数制限・しつこい課金の誘導**。
5. **返金・解約がわかりにくい、サポートが返事をしない**。
6. **なまり・声がぶれる**(Kindroid)。声を出すなら、1人ずつ声を固定する。

---

## 8. 方法と限界

- **集め方**:App Store の国別公開レビューRSS(`https://itunes.apple.com/{国}/rss/customerreviews/page={1-10}/id={アプリID}/sortby=mostrecent/json`)。1アプリ1国最大500件、4か国で最大2,000件。ログイン不要の公開データのみ。全8,485件を取り、直近12か月の6,721件を分析。
- **分け方**:英語のキーワード(正規表現)で機械判定。不満は★1〜3、良い点は★4〜5だけを対象。1件が複数の分類に入ることがある。条件は `method/cats.py`。
- **目視の確かめ**:各分類からランダムに20件(少ない分類は全件)を抜き、話題が本当に合っているかを確認(AIの別担当が読んで判定し、件数の少ない2分類は全件を確認)。外れが多かった分類(課金・返金・質の低下・不適切・声・画像、良い点の多く)は条件を締め直し、もう一度20件ずつ確かめた。最終の外れ率は CSV の「目視_外れ」列。
- **限界**:
  - 拾い漏れ(本当は該当するのに数えていない)は測っていない。★1〜3のうち1,043件(26%)、★4〜5のうち1,465件(53%)はどの分類にも入っていない(「最悪」「大好き」だけの短文が多い)。
  - 英語以外のレビュー(約150件)はほぼ判定できていない。
  - RSSは新しい順に最大500件/国なので、件数の多いアプリ(Character.AI)は期間が短い。
  - 書き込みレビューは不満が多めに出る。ストア全体の満足度とは別物。
  - 急増の原因(どんなルール変更か)は確かめていない。

## 9. 出典
- App Store レビューRSS(各アプリ・各国。例:Replika US https://itunes.apple.com/us/rss/customerreviews/page=1/id=1158555867/sortby=mostrecent/json)
- アプリのページ:
  - Replika https://apps.apple.com/us/app/id1158555867
  - Character.AI https://apps.apple.com/us/app/id1671705818
  - Nomi https://apps.apple.com/us/app/id6450270929
  - Kindroid https://apps.apple.com/us/app/id6451038161
  - zeta https://apps.apple.com/us/app/id1619030760
  - EMOCHI World https://apps.apple.com/us/app/id6758488675
  - Swerve https://apps.apple.com/us/app/id6754301136
  - Dippy https://apps.apple.com/us/app/id6471991500
- 4か国で見つからなかったアプリのID(照会結果0件):Talkie 6450140383 / Chai 1544750895 / PolyBuzz 6449190344 / Linky 6450916631(IDは検索で見つけた他国のストアページから)
- iTunes 検索・照会API:https://itunes.apple.com/search ・ https://itunes.apple.com/lookup
