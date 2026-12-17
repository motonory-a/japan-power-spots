# 初夢のリール 2コマ目の図版(6言語共通・文字なし)。12/17 dot再監修「富士・鷹・茄子を同じくらいの大きさに」
# 本人撮影の富士・鷹・茄子の写真が無いので、オリジナルのイラスト。3つを同じ大きさの札に1つずつ、上から 1・2・3。
# 文字は入れない(数字のみ)。下20%と右15%は操作ボタンに隠れるので、札は x≈490 を中心・y 560〜1540 に置く。
import math
from PIL import Image, ImageDraw, ImageFont
S = '/home/claude/japan-power-spots/ig/w7/src/'
K = 2; W, H = 1080 * K, 1920 * K
im = Image.new('RGB', (W, H), (20, 28, 64)); d = ImageDraw.Draw(im)

# 背景:青海波(模様があるので無地の空きにならない)
R0 = 70 * K
for row in range(-1, H // (R0 // 2) + 2):
    cy = row * R0 // 2; off = (row % 2) * R0
    for cx in range(-R0, W + R0, 2 * R0):
        for i, rr in enumerate(range(R0, 0, -R0 // 5)):
            col = (34, 46, 98) if i % 2 == 0 else (24, 33, 74)
            d.ellipse((cx + off - rr, cy - rr, cx + off + rr, cy + rr), fill=col, outline=(58, 74, 136), width=2 * K)

CX = 490 * K; TW, TH = 700 * K, 300 * K; GAP = 30 * K; TOP = 575 * K
FONT = ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc', 120 * K, index=0)


def tile(n, y0):
    x0 = CX - TW // 2
    d.rounded_rectangle((x0, y0, x0 + TW, y0 + TH), radius=36 * K, fill=(250, 244, 230), outline=(214, 170, 90), width=8 * K)
    d.ellipse((x0 + 40 * K, y0 + 70 * K, x0 + 200 * K, y0 + 230 * K), fill=(196, 48, 44))
    d.text((x0 + 120 * K, y0 + 150 * K), str(n), font=FONT, fill=(255, 255, 255), anchor='mm')
    return x0 + 470 * K, y0 + TH // 2          # 絵の中心(どれも 260×260 の枠に収める)


# 1 富士
cx, cy = tile(1, TOP); s = 130 * K
d.ellipse((cx + 40 * K, cy - s, cx + 130 * K, cy - s + 90 * K), fill=(240, 120, 60))                 # 朝日
d.polygon([(cx - s, cy + s), (cx - 40 * K, cy - s + 30 * K), (cx + 40 * K, cy - s + 30 * K), (cx + s, cy + s)], fill=(46, 84, 150))
d.polygon([(cx - 75 * K, cy - 40 * K), (cx - 40 * K, cy - s + 30 * K), (cx + 40 * K, cy - s + 30 * K), (cx + 75 * K, cy - 40 * K),
           (cx + 45 * K, cy - 55 * K), (cx + 20 * K, cy - 35 * K), (cx - 5 * K, cy - 58 * K), (cx - 30 * K, cy - 38 * K), (cx - 55 * K, cy - 55 * K)],
          fill=(255, 255, 255))

# 2 鷹(翼を広げた姿)
cx, cy = tile(2, TOP + TH + GAP); B = (110, 70, 40); Dk = (70, 44, 26)
d.polygon([(cx - 15 * K, cy - 10 * K), (cx - 130 * K, cy - 95 * K), (cx - 120 * K, cy - 60 * K), (cx - 128 * K, cy - 40 * K),
           (cx - 110 * K, cy - 20 * K), (cx - 115 * K, cy + 5 * K), (cx - 20 * K, cy + 25 * K)], fill=B)      # 左の翼
d.polygon([(cx + 15 * K, cy - 10 * K), (cx + 130 * K, cy - 95 * K), (cx + 120 * K, cy - 60 * K), (cx + 128 * K, cy - 40 * K),
           (cx + 110 * K, cy - 20 * K), (cx + 115 * K, cy + 5 * K), (cx + 20 * K, cy + 25 * K)], fill=B)      # 右の翼
d.ellipse((cx - 32 * K, cy - 40 * K, cx + 32 * K, cy + 70 * K), fill=Dk)                                        # 胴
d.polygon([(cx - 30 * K, cy + 55 * K), (cx + 30 * K, cy + 55 * K), (cx + 45 * K, cy + 125 * K), (cx - 45 * K, cy + 125 * K)], fill=B)  # 尾
d.ellipse((cx - 28 * K, cy - 88 * K, cx + 28 * K, cy - 30 * K), fill=(245, 240, 225))                          # 頭
d.polygon([(cx - 8 * K, cy - 55 * K), (cx + 8 * K, cy - 55 * K), (cx, cy - 30 * K)], fill=(230, 170, 40))      # くちばし
d.ellipse((cx - 16 * K, cy - 72 * K, cx - 6 * K, cy - 62 * K), fill=(20, 20, 20)); d.ellipse((cx + 6 * K, cy - 72 * K, cx + 16 * K, cy - 62 * K), fill=(20, 20, 20))

# 3 茄子(ななめに大きく)
cx, cy = tile(3, TOP + 2 * (TH + GAP))
egg = Image.new('RGBA', (300 * K, 300 * K), (0, 0, 0, 0)); e = ImageDraw.Draw(egg)
e.ellipse((80 * K, 20 * K, 220 * K, 290 * K), fill=(92, 40, 120))
e.ellipse((105 * K, 60 * K, 135 * K, 200 * K), fill=(140, 90, 170))                                               # つや
e.polygon([(95 * K, 40 * K), (150 * K, 10 * K), (205 * K, 40 * K), (175 * K, 70 * K), (150 * K, 45 * K), (125 * K, 70 * K)], fill=(60, 130, 60))  # へた
e.rectangle((143 * K, 0, 157 * K, 22 * K), fill=(60, 130, 60))
egg = egg.rotate(-35, resample=Image.BICUBIC, expand=True); egg = egg.resize((int(egg.width * 1.15), int(egg.height * 1.15)), Image.LANCZOS)
im.paste(egg, (cx - egg.width // 2, cy - egg.height // 2), egg)

im.resize((1080, 1920), Image.LANCZOS).save(S + 'n-HATSU3.jpg', quality=92)
print('ok')
