# 「50枚の写真で精度を試す」テストの準備

AIを本当に呼ぶ本番のテストは、お金がかかるので **代表の許可を取ってから** 行う(50枚で最大 約0.065ドル=約10円)。
ここにある道具は、下見・写真づくり・採点まで、お金をかけずに動く。

## 1. 写真を集める(著作権の問題が無いものだけ)

おすすめの内訳(合計50枚)

| 種類 | 枚数 | 集め方 |
|---|---|---|
| 合成のおみくじ(答えつき) | 25 | `python3 photos.py synth --count 25 --font <Noto Serif CJK のフォント>` |
| 自分で撮ったおみくじ | 15 | 代表・総合担当が神社で引いたものを撮る。`python3 photos.py prepare 撮った写真のフォルダ` |
| Wikimedia Commons(PD / CC0 だけ) | 5 | `node commons_candidates.mjs` で候補の一覧 → 中身を見て選ぶ → `--download`(許可を取ってから) → `photos.py prepare downloads --source "Wikimedia Commons" --license "CC0"` |
| おみくじでない写真(わざと) | 5 | 自分で撮ったレシート・お守り・絵馬・看板など。`expect_is_omikuji` を false にする |

- フォント:Noto Serif CJK / Noto Sans CJK(SIL OFL。無料・商用可)。Linux なら `/usr/share/fonts/opentype/noto/` にあることが多い。
- 自分で撮るときは、明るい所・斜め・暗い所・しわ・一部が隠れたもの、を混ぜる(実際の訪日客の撮り方に近づける)。
- 写真は `photos/` に入り、**リポジトリには入らない**(`.gitignore`)。
- `photos.py prepare` はアプリと同じく、長い辺1568px・JPEG(画質70)にして、位置情報などの付属情報(Exif)を落とす。

## 2. 答えを書く(cases.csv)

| 欄 | 中身 |
|---|---|
| file | photos/ の中の写真の名前 |
| source / license / author | どこから来たか・著作権の扱い(自作 / CC0 / Public domain)・作者 |
| lang | 何語で訳させるか(en, ko, zh-Hant, zh-Hans, fr, es, ja) |
| expect_is_omikuji | true / false |
| expect_fortune_key | 吉凶(daikichi, kichi, chukichi, shokichi, hankichi, suekichi, suekokichi, hei, kyo, shokyo, hankyo, suekyo, daikyo) |
| expect_number | 番号(例 第二十三番) |
| expect_sections | 紙にある項目を ; でつなぐ(wish;love;travel など) |

合成の写真は答えが自動で入る。自分で撮った写真は手で入れる。

## 3. 下見(お金はかからない)

```
node run_eval.mjs
```
答えの表と写真を点検し、最大の費用を出す。AIは呼ばない。

## 4. 本番(代表の許可を取ってから。お金がかかる)

```
ANTHROPIC_API_KEY=sk-ant-... node run_eval.mjs --live --yes-spend
```
- 2つの合図(`--live` と `--yes-spend`)と鍵がそろわないと動かない。一度に60枚まで。
- サーバーと同じ指示文・同じ整え方・同じ「占いの言い切り」の点検を使う。
- 結果は `results/日時.csv`(1枚ごと)と `results/日時.md`(まとめ:おみくじかの判定・吉凶・番号・項目の拾い漏れ・言い切り・費用)に残る。写真の中身は記録しない。

## 合格の目安(案)

- 吉凶が合う:90%以上
- 番号が合う:80%以上
- おみくじでない写真を「違う」と言える:100%
- 占いの言い切りが混ざる:0回
