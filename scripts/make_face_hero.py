#!/usr/bin/env python3
# 顔の見える旅行者のトップ画像を作る: python3 scripts/make_face_hero.py <元画像> <番号> [縦長の元画像]
# 横:1672x941 と 800x450(jpg・webp)、縦があれば 941x1672 と 640x1137
import sys, os
from PIL import Image
src, n = sys.argv[1], sys.argv[2]
out = os.path.join(os.path.dirname(__file__), '..', 'assets/img/edition/monzen')
im = Image.open(src).convert('RGB')
w, h = im.size
th = round(w * 941 / 1672)
top = max(0, min(h - th, round((h - th) * 0.35)))
wide = im.crop((0, top, w, top + th))
for W in (1672, 800):
    x = wide.resize((W, round(W * 941 / 1672)), Image.LANCZOS)
    x.save(f'{out}/face{n}-{W}.jpg', quality=84, optimize=True); x.save(f'{out}/face{n}-{W}.webp', quality=80)
if len(sys.argv) > 3:
    v = Image.open(sys.argv[3]).convert('RGB'); vw, vh = v.size
    tw = round(vh * 941 / 1672); left = max(0, (vw - tw) // 2)
    v = v.crop((left, 0, left + tw, vh))
    for W in (941, 640):
        x = v.resize((W, round(W * 1672 / 941)), Image.LANCZOS)
        x.save(f'{out}/face{n}-v-{W}.jpg', quality=84, optimize=True); x.save(f'{out}/face{n}-v-{W}.webp', quality=80)
print('ok', n)
