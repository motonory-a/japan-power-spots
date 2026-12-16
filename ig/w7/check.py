# リールの各コマを1枚ずつ取り出して一覧にする: python3 check.py out.jpg r-*.mp4
import sys, subprocess, tempfile
from PIL import Image, ImageDraw
out, fs = sys.argv[1], sys.argv[2:]
T = [1.3, 3.5, 5.6, 7.7]; w, h = 216, 384
S = Image.new('RGB', (len(T) * w, len(fs) * (h + 18)), 'white'); d = ImageDraw.Draw(S)
tmp = tempfile.mkdtemp()
for r, f in enumerate(fs):
    for c, t in enumerate(T):
        p = f'{tmp}/{r}_{c}.jpg'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t), '-i', f, '-frames:v', '1', p], check=True)
        im = Image.open(p); im.thumbnail((w, h)); S.paste(im, (c * w, r * (h + 18)))
    d.text((3, r * (h + 18) + h + 2), f.split('/')[-1], fill='black')
S.save(out, quality=85)
