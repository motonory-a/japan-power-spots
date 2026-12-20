# 筆文字風のフォント(Yuji Syuku、SIL Open Font License 1.1)から、アプリで使う字だけを切り出す。
# 使い方: python3 scripts/make_font.py <YujiSyuku-Regular.ttf のパス>
#   元のフォント: https://github.com/google/fonts/tree/main/ofl/yujisyuku (Copyright 2021 The Yuji Project Authors)
#   予約フォント名(Reserved Font Name)は無いので、切り出した物も同じ名前の系統で配ってよい(OFL 1.1)。
#   ライセンス全文: legal/fonts/OFL-YujiSyuku.txt
# 入れる字: 辞書(src/data/kanji.js)の全漢字 + ひらがな + カタカナ + 英数字・記号。辞書を直したら、作り直すこと
#   (テスト check_font.mjs が「辞書の全漢字がフォントに入っているか」を確かめる)。
import os, re, sys
from fontTools import subset
from fontTools.ttLib import TTFont

here = os.path.dirname(os.path.abspath(__file__))
app = os.path.dirname(here)
src = sys.argv[1] if len(sys.argv) > 1 else None
if not src:
    print("使い方: python3 scripts/make_font.py <YujiSyuku-Regular.ttf>"); sys.exit(1)
dict_js = open(os.path.join(app, "src/data/kanji.js"), encoding="utf-8").read()
kanji = sorted(set(re.findall(r'"k":"(.)"', dict_js)))
chars = set(kanji)
chars |= {chr(c) for c in range(0x3041, 0x3097)}  # ひらがな
chars |= {chr(c) for c in range(0x30A1, 0x30F7)}  # カタカナ
chars |= set("ー・「」、。　")
chars |= {chr(c) for c in range(0x20, 0x7F)}  # 英数字・記号
opts = subset.Options()
opts.name_IDs = ["*"]; opts.name_languages = ["*"]; opts.notdef_outline = True
opts.layout_features = ["*"]; opts.hinting = False; opts.desubroutinize = True
font = TTFont(src)
sub = subset.Subsetter(opts)
sub.populate(text="".join(sorted(chars)))
sub.subset(font)
dst = os.path.join(app, "assets/fonts/YujiSyuku-KanjiName.ttf")
font.save(dst)
print(f"書き出し: 漢字 {len(kanji)} 字 + かな・英数字 → {dst} ({os.path.getsize(dst)//1024} KB)")
