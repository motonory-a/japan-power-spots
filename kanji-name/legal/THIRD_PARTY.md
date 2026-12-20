# 使っている外部の素材と、そのライセンス(Kanji Name Maker)

| 素材 | どこで使うか | ライセンス | 商用利用 | 記録 |
|---|---|---|---|---|
| フォント Yuji Syuku(Copyright 2021 The Yuji Project Authors) | アプリ(漢字の表示・カード画像)。`app/assets/fonts/YujiSyuku-KanjiName.ttf` は、辞書の漢字・かな・英数字だけを切り出したもの | SIL Open Font License 1.1 | 可(フォント単体の販売は不可。アプリに入れて配るのは可) | 全文 `legal/fonts/OFL-YujiSyuku.txt`。予約フォント名(Reserved Font Name)は無いので、切り出した物を配ってよい。フォントのファイルの中の著作権・ライセンスの欄は残している |
| KANJIDIC2(Electronic Dictionary Research and Development Group) | テストと辞書づくりの照合だけ(`data/ref/kanjidic2_subset.json`)。**アプリには入れない** | CC BY-SA 4.0 | 可(表示と同じライセンスでの共有が条件) | 取り出し元:npm の `kanjidic2-json@0.1.0`。このファイルは CC BY-SA 4.0 のまま。利用規約の Credits にも表示 |

- フォントの元:https://github.com/google/fonts/tree/main/ofl/yujisyuku (Google Fonts)
- 切り出し:`python3 app/scripts/make_font.py <YujiSyuku-Regular.ttf>`(辞書を直したら作り直す。テスト check_font が抜けを見つける)
- 漢字の意味の英語は、当社が書いたもの(KANJIDIC2 の文をそのまま写していない)。テストで KANJIDIC2 の意味と照らし合わせている
