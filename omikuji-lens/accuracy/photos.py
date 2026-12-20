#!/usr/bin/env python3
"""Omikuji Lens 精度テスト用の写真づくり(お金はかからない。AIは呼ばない)。

使い方
  合成のおみくじを作る(答えつき。著作権の問題なし):
    python3 photos.py synth --count 30 --font /path/to/NotoSerifCJK-Regular.ttc
      → photos/synth_001.jpg … と cases.csv に答えを足す
  手元の写真(自分で撮った写真・Commons から取った写真)をアプリと同じ形に整える:
    python3 photos.py prepare 元のフォルダ
      → 長い辺 1568px・JPEG(画質70)・位置情報などの付属情報(Exif)なしにして photos/ に入れる
必要なもの: Pillow(pip install pillow)。フォントは Noto Serif CJK / Noto Sans CJK(SIL OFL、無料・商用可)。
"""
import argparse, csv, os, random, sys

HERE = os.path.dirname(os.path.abspath(__file__))
PHOTOS = os.path.join(HERE, "photos")
CASES = os.path.join(HERE, "cases.csv")
FIELDS = ["file", "source", "license", "author", "lang", "expect_is_omikuji", "expect_fortune_key", "expect_number", "expect_sections", "note"]

FORTUNES = {"daikichi": "大吉", "kichi": "吉", "chukichi": "中吉", "shokichi": "小吉", "hankichi": "半吉", "suekichi": "末吉",
            "suekokichi": "末小吉", "hei": "平", "kyo": "凶", "shokyo": "小凶", "hankyo": "半凶", "suekyo": "末凶", "daikyo": "大凶"}
SECTIONS = {"wish": "願望", "awaited": "待人", "lost": "失物", "travel": "旅行", "business": "商売", "study": "学問", "market": "相場",
            "dispute": "争事", "love": "恋愛", "moving": "転居", "birth": "出産", "illness": "病気", "marriage": "縁談", "direction": "方角"}
PHRASES = ["思うままなり", "遅けれど来る", "出づ 低き所", "控えよ", "利あり", "安心して励め", "待て", "人にまかせよ",
           "急がず進め", "障りなし", "東の方よし", "信心せよ", "落ち着いてよし", "さわぎ立てるな"]
POEMS = ["春風に ひらく花あり 道の辺に", "雲晴れて 月の光の さやけさよ", "山深く 分け入る道の 清水かな"]
KANJI = "〇一二三四五六七八九"


def kanji_num(n):
    if n < 10: return KANJI[n]
    t, o = divmod(n, 10)
    return ("" if t == 1 else KANJI[t]) + "十" + (KANJI[o] if o else "")


def read_cases():
    if not os.path.exists(CASES): return []
    with open(CASES, newline="", encoding="utf-8") as f: return list(csv.DictReader(f))


def write_cases(rows):
    with open(CASES, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=FIELDS); w.writeheader()
        for r in rows: w.writerow({k: r.get(k, "") for k in FIELDS})


def vertical(draw, x, y, text, font, step, fill):
    for ch in text:
        if ch == " ": y += step // 2; continue
        draw.text((x, y), ch, font=font, fill=fill); y += step
    return y


def synth(args):
    from PIL import Image, ImageDraw, ImageFont, ImageFilter
    rnd = random.Random(args.seed)
    os.makedirs(PHOTOS, exist_ok=True)
    rows = [r for r in read_cases() if not r["file"].startswith("synth_")]
    big, mid, small = (ImageFont.truetype(args.font, s) for s in (120, 64, 44))
    for i in range(1, args.count + 1):
        W, H = 1176, 1568
        paper = tuple(rnd.randint(235, 252) for _ in range(3))
        im = Image.new("RGB", (W, H), paper); d = ImageDraw.Draw(im)
        ink, red = (25, 25, 25), (180, 30, 40)
        d.rectangle([30, 30, W - 30, H - 30], outline=red, width=6)
        key = rnd.choice(list(FORTUNES)); no = rnd.randint(1, 99); number = f"第{kanji_num(no)}番"
        secs = rnd.sample(list(SECTIONS), rnd.randint(5, 9))
        x = W - 150
        vertical(d, x, 70, "おみくじ", mid, 72, red); x -= 110
        vertical(d, x, 70, number, mid, 72, ink); x -= 170
        vertical(d, x, 90, FORTUNES[key], big, 135, red); x -= 120
        vertical(d, x, 70, rnd.choice(POEMS), small, 50, ink); x -= 90
        used = []
        for s in secs:
            if x < 60: break
            vertical(d, x, 70, SECTIONS[s] + " " + rnd.choice(PHRASES), small, 50, ink); x -= 70; used.append(s)
        bg = Image.new("RGB", (W, H), tuple(rnd.randint(60, 140) for _ in range(3)))
        im = im.rotate(rnd.uniform(-6, 6), resample=Image.BICUBIC, expand=False, fillcolor=bg.getpixel((0, 0)))
        if rnd.random() < 0.5: im = im.filter(ImageFilter.GaussianBlur(rnd.uniform(0.4, 1.4)))
        name = f"synth_{i:03d}.jpg"
        im.save(os.path.join(PHOTOS, name), "JPEG", quality=70)
        rows.append({"file": name, "source": "合成(photos.py synth)", "license": "自作", "author": "Ryuride", "lang": rnd.choice(["en", "ko", "zh-Hant", "zh-Hans", "fr", "es", "ja"]),
                     "expect_is_omikuji": "true", "expect_fortune_key": key, "expect_number": number, "expect_sections": ";".join(used), "note": ""})
    write_cases(rows)
    print(f"OK  合成のおみくじを {args.count} 枚作りました → {PHOTOS}(答えは cases.csv)")


def prepare(args):
    from PIL import Image, ImageOps
    os.makedirs(PHOTOS, exist_ok=True)
    rows = read_cases(); have = {r["file"] for r in rows}; n = 0
    for f in sorted(os.listdir(args.src)):
        if not f.lower().endswith((".jpg", ".jpeg", ".png", ".webp", ".heic")): continue
        try: im = ImageOps.exif_transpose(Image.open(os.path.join(args.src, f))).convert("RGB")
        except Exception as e: print("飛ばした:", f, e); continue
        im.thumbnail((1568, 1568))
        name = os.path.splitext(f)[0] + ".jpg"
        im.save(os.path.join(PHOTOS, name), "JPEG", quality=70)  # 作り直すので Exif(位置情報など)は付かない
        if name not in have:
            rows.append({"file": name, "source": args.source, "license": args.license, "author": "", "lang": "en", "expect_is_omikuji": "true",
                         "expect_fortune_key": "", "expect_number": "", "expect_sections": "", "note": "答え(吉凶・番号・項目)を手で記入"})
        n += 1
    write_cases(rows)
    print(f"OK  {n} 枚を整えました。cases.csv の答えの欄を埋めてください。")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("synth"); s.add_argument("--count", type=int, default=30); s.add_argument("--font", required=True); s.add_argument("--seed", type=int, default=1220)
    q = sub.add_parser("prepare"); q.add_argument("src"); q.add_argument("--source", default="自分で撮影"); q.add_argument("--license", default="自作")
    a = ap.parse_args()
    synth(a) if a.cmd == "synth" else prepare(a)
