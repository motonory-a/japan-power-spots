# 空きスペース検査(2026-12-17 アッキー指摘「空きの空間ばかり」の再発防止)
# 使い方: python3 space_check.py r-*.mp4 (画像 .jpg/.png も可)
# 各コマを横20帯に分け、模様のない帯(色のばらつきが小さい)が45%を超えたら不合格。終了コード1。
import sys, subprocess, tempfile, os
from PIL import Image, ImageStat
LIMIT = 0.45; BANDS = 20; FLAT = 12.0
def frames(f):
    if not f.endswith('.mp4'): return [Image.open(f).convert('L')]
    tmp = tempfile.mkdtemp(); out = []
    dur = float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout or 8)
    t = 0.6
    while t < dur - 0.2:
        p = f'{tmp}/{t:.1f}.png'
        subprocess.run(['ffmpeg','-v','error','-y','-ss',str(t),'-i',f,'-frames:v','1','-vf','scale=270:480',p],check=True)
        out.append(Image.open(p).convert('L')); t += 2.1
    return out
bad = 0
for f in sys.argv[1:]:
    worst = 0
    for im in frames(f):
        w, h = im.size; bh = h // BANDS
        flat = sum(ImageStat.Stat(im.crop((0, i*bh, w, (i+1)*bh))).stddev[0] < FLAT for i in range(BANDS))
        worst = max(worst, flat / BANDS)
    ok = worst <= LIMIT; bad += not ok
    print(('OK  ' if ok else 'NG  ') + f'空き{worst:.0%}  ' + os.path.basename(f))
sys.exit(1 if bad else 0)
