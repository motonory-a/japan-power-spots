# 監修用のコマ一覧(ig/review/w67 と同じ形):1本につき 1・3・4コマ目、1枚に6本(2列×3段)
# 使い方: python3 tools/review_sheet.py <出力フォルダ> r-*.mp4 ...  → s00.jpg, s01.jpg ...
import sys, os, subprocess, io
from PIL import Image, ImageDraw
outdir, fs = sys.argv[1], sys.argv[2:]
T = [1.2, 5.55, 7.65]; tw, th, lab = 150, 266, 17; gap = 20
os.makedirs(outdir, exist_ok=True)
def frame(f, t):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', f, '-frames:v', '1', '-vf', f'scale={tw}:{th}',
                        '-f', 'image2pipe', '-vcodec', 'png', '-'], capture_output=True, check=True).stdout
    return Image.open(io.BytesIO(b)).convert('RGB')
for p in range(0, len(fs), 6):
    S = Image.new('RGB', (tw * 6 + gap * 2, (th + lab) * 3), 'white'); d = ImageDraw.Draw(S)
    for i, f in enumerate(fs[p:p + 6]):
        x0 = (i % 2) * (tw * 3 + gap); y0 = (i // 2) * (th + lab)
        for c, t in enumerate(T): S.paste(frame(f, t), (x0 + c * tw, y0))
        d.text((x0 + 2, y0 + th + 2), os.path.basename(f), fill='black')
    S.save(os.path.join(outdir, f's{p // 6:02d}.jpg'), quality=85)
print((len(fs) + 5) // 6, 'pages')
