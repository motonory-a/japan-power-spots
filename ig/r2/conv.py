# 2026-12-02 「フィードは全部リール」(アッキー決定 12/02 08:08)に合わせ、
# 予約済みの画像投稿(1枚・カルーセル)を、同じ画像と文字のままリールに作り直す。
#  - 1枚画像:3カット約10秒(全体→写真に寄る→文字に寄る)。0秒目から明るく、題名が見える。
#  - カルーセル:1枚ずつ約2.2秒でゆっくり寄る(合計15秒以内)。「Swipe →」の文字は消す。
# 使い方: python3 conv.py jobs.json   (jobs: [{"out":..., "files":[...], "text":"top|bottom"}])
import json, os, re, subprocess, sys
from PIL import Image

W, H = 1080, 1920
BG = (250, 247, 241)
FPS = 30
SC = 0.94             # 画像を94%に縮めて左右に余白(寄っても文字・枠が切れない)
CW, CH = round(1080 * SC), round(1350 * SC)
CX0, CARD_Y = (W - CW) // 2, 190   # 下のキャプション表示に文字がかからない位置


def canvas(path, erase_swipe=False):
    im = Image.open(path).convert('RGB')
    if im.size != (1080, 1350):
        im = im.resize((1080, int(im.height * 1080 / im.width)), Image.LANCZOS)
    if erase_swipe:
        # 右下の「Swipe →」(各言語)を、その近くの地の色で塗りつぶす
        c = im.getpixel((W - 420, im.height - 70))
        im.paste(c, (W - 400, im.height - 100, W - 42, im.height - 34))
    cv = Image.new('RGB', (W, H), BG)
    cv.paste(im.resize((CW, CH), Image.LANCZOS), (CX0, CARD_Y))
    return cv


def zoom(cv, z, cx, cy):
    w, h = W / z, H / z
    x0 = min(max(cx - w / 2, 0), W - w)
    y0 = min(max(cy - h / 2, 0), H - h)
    return cv.resize((W, H), Image.BILINEAR, box=(x0, y0, x0 + w, y0 + h))


def render(out, segs):
    """segs: [(canvas, dur, z0, z1, cx, cy)]"""
    total = sum(s[1] for s in segs)
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}',
                          '-r', str(FPS), '-i', '-', '-f', 'lavfi', '-t', f'{total:.2f}', '-i', 'anullsrc=r=44100:cl=stereo',
                          '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21', '-pix_fmt', 'yuv420p',
                          '-c:a', 'aac', '-shortest', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    for cv, dur, z0, z1, cx, cy in segs:
        n = int(round(dur * FPS))
        for i in range(n):
            t = i / max(n - 1, 1)
            t = t * t * (3 - 2 * t)  # なめらかに
            p.stdin.write(zoom(cv, z0 + (z1 - z0) * t, cx, cy).tobytes())
    p.stdin.close(); p.wait()
    assert p.returncode == 0, out


def fullbleed(path, x=0.5, y=0.5):
    im = Image.open(path).convert('RGB')
    from PIL import ImageOps
    im = ImageOps.exif_transpose(im)
    s = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    cx = int((im.width - W) * x); cy = int((im.height - H) * y)
    return im.crop((cx, cy, cx + W, cy + H))


def single(out, path, src=None, x=0.5, y=0.5):
    """全体(題名が見える)→ 元の写真を全面で → 全体 の3カット、約10秒"""
    cv = canvas(path)
    segs = [(cv, 3.5, 1.00, 1.04, W / 2, CARD_Y + CH / 2)]
    if src:
        segs.append((fullbleed(src, x, y), 3.0, 1.00, 1.06, W / 2, H / 2))
    segs.append((cv, 3.5 if src else 5.0, 1.04, 1.00, W / 2, CARD_Y + CH / 2))
    render(out, segs)


def carousel(out, paths):
    n = len(paths)
    durs = [2.6] + [2.2] * (n - 2) + [1.8]
    while sum(durs) > 15.0:
        durs = [round(d - 0.1, 2) if 0 < i < n - 1 else d for i, d in enumerate(durs)]
    segs = []
    for i, (pth, d) in enumerate(zip(paths, durs)):
        name = os.path.basename(pth)
        cv = canvas(pth, erase_swipe=bool(re.search(r'-c\d\.jpg$', name) or name.startswith('c-')))
        segs.append((cv, d, 1.00, 1.04, W / 2, CARD_Y + CH / 2))
    render(out, segs)


if __name__ == '__main__':
    jobs = json.load(open(sys.argv[1]))
    for j in jobs:
        if os.path.exists(j['out']) and not os.environ.get('FORCE'):
            continue
        if len(j['files']) == 1:
            single(j['out'], j['files'][0], j.get('src'), j.get('x', 0.5), j.get('y', 0.5))
        else:
            carousel(j['out'], j['files'])
        print('ok', j['out'], flush=True)
