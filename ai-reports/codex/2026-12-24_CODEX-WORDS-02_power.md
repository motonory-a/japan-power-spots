## 要点
- CODEX-WORDS-02 「直す」5件。main a020d74 が土台。
- 削除対象と共用端末での見え方、分類の根拠と参拝時間が未確認の場合の案内を明記。
- 英語・繁体字は母語の人の確認がまだです。

## 直す前/直した後
|ID|ファイル|元の文・表示例|変更案・表示例|
|---|---|---|---|
|S42|index.html|この人を削除|この人の入力を消す|
|S43|index.html|ほかの端末や人からは見えません|この端末を共用する人には見えることがあります|
|S44|index.html|ご利益は、祭神・本尊や名称からの一般的な推定です。|ご利益の分類は、お祭りしている神様やご本尊、名称をもとにした目安です。|
|S45|index.html|一緒に行く人の生年月日を入れると、全員にとって方位の良い聖地を選びます。|同行者の生年月日も入れると、みんなの方位を考えて候補を選びます。|
|S54|assets/js/detail.js|公式サイトに記載が見当たりませんでした。お出かけ前に公式サイトでご確認ください。|参拝時間は未確認です。お出かけ前に寺社へご確認ください。|

## Claudeに確認してほしいこと
保存した入力の削除対象と、未確認時の寺社への問い合わせ案内をご確認ください。写真は仮の保存項目を表示。

## 検査
Chromium の幅320・393で修正前後の代表画面を比較し、変更後の検査対象に横のはみ出しなし。実機未確認。
対象文の未特定は0件。回数や点数が変わる文は生成箇所で照合。取り込み・公開・ストア文変更・有料追加なし。

## 画面比較

|場面・幅|直す前|直した後|
|---|---|---|
|input 320|![input 320 before](2026-12-24_CODEX-WORDS-02_power/input-320-before.png)|![input 320 after](2026-12-24_CODEX-WORDS-02_power/input-320-after.png)|
|input 393|![input 393 before](2026-12-24_CODEX-WORDS-02_power/input-393-before.png)|![input 393 after](2026-12-24_CODEX-WORDS-02_power/input-393-after.png)|
|shared 320|![shared 320 before](2026-12-24_CODEX-WORDS-02_power/shared-320-before.png)|![shared 320 after](2026-12-24_CODEX-WORDS-02_power/shared-320-after.png)|
|shared 393|![shared 393 before](2026-12-24_CODEX-WORDS-02_power/shared-393-before.png)|![shared 393 after](2026-12-24_CODEX-WORDS-02_power/shared-393-after.png)|
