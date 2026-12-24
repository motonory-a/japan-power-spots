# CODEX-GROWTH-01 パワスポ巡りの日英トップにアプリ案内

## 要点
- 日本語と英語に各1枚。英語の再生成にも対応。App Store（6848507736）とGoogle Play（jp.co.ryuride.powerspots）の日本・米国向け表示を確認。日本語からは日本のApp Store、英語からは米国のApp Storeへ。Google Playは端末のストアに従います。
- PCと判別できる旧iOS（16.4未満）は非表示。Web版のホーム画面追加案内は別機能として維持。

## 直す前/直した後
案内カードは日英各0→1、リンクは端末別に1つ。app_card_click を追加。

## Claudeに確認してほしいこと
日英の表示と実機での配信先を確認。取り消しはこのPRのみrevertし、生成元も一緒に戻してください。

## 検査
5言語を別の場所で再生成しトップと関連画面の一致を確認。 iOS・Android相当で幅320/390/1280の横はみ出し0、画像読込、連打時の計測1回、PC非表示を確認。公式アイコン・バッジを使用。実機インストール、全地域の配信、GA受信は未確認。
土台は main（a020d74）。取り込み、公開、有料追加なし。

## 画面比較（幅390、Chromiumで端末を模擬）

![ja-before](2026-12-24_GROWTH-01_power/ja-before.png)

![ja-ios](2026-12-24_GROWTH-01_power/ja-ios.png)

![ja-android](2026-12-24_GROWTH-01_power/ja-android.png)

![en-before](2026-12-24_GROWTH-01_power/en-before.png)

![en-ios](2026-12-24_GROWTH-01_power/en-ios.png)

![en-android](2026-12-24_GROWTH-01_power/en-android.png)
