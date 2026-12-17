# 2026-12-17 dot監修(w67b)用:本人写真から 9:16 の切り出し+暗部の持ち上げ
# box = (x0, y0, w) で、高さは w*16/9(縦長のリールにそのまま合う)。lift>1 で暗い所を明るく(ガンマ)。
import os
from PIL import Image, ImageOps


def prep(dst, src, box=None, lift=1.0, rot=0):
    im = ImageOps.exif_transpose(Image.open(src)).convert('RGB')
    if rot:
        im = im.rotate(rot, resample=Image.BICUBIC, expand=(rot % 90 == 0), fillcolor=(255, 255, 255))
    if box:
        x0, y0, w = box; h = round(w * 16 / 9)
        assert w <= im.width and h <= im.height, (src, box, im.size)
        x0 = max(0, min(x0, im.width - w)); y0 = max(0, min(y0, im.height - h))   # はみ出す分は内側へずらす
        im = im.crop((x0, y0, x0 + w, y0 + h))
    if lift != 1.0:
        lut = [min(255, round(255 * (i / 255) ** (1 / lift))) for i in range(256)]
        im = im.point(lut * 3)
    im.save(dst, quality=94)
    return dst


def build(table, outdir, prefix='x-'):
    """table = {key: (src, box, lift[, rot])} → {key: path}。毎回作り直す(数十枚なので数秒)"""
    out = {}
    for k, v in table.items():
        out[k] = prep(os.path.join(outdir, prefix + k + '.jpg'), *v)
    return out
