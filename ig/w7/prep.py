# w7 素材の下ごしらえ(浅草寺の夜:人の顔が大きく写らないよう切り出す)
from PIL import Image, ImageOps, ImageEnhance
L = '/home/claude/japan-power-spots/ig/own/lib/'; S = '/home/claude/japan-power-spots/ig/w7/src/'
BOX = {
 'K01': ('asakusa-night-01.jpg', None),
 'K02': ('asakusa-night-02.jpg', (250, 250, 1800, 1150)),
 'K02M': ('asakusa-night-02.jpg', (1300, 720, 2016, 1120)),
 'K03': ('asakusa-night-03.jpg', (0, 0, 2016, 1140)),
 'K04': ('asakusa-night-04.jpg', (0, 0, 2016, 1050)),
 'K04M': ('asakusa-night-04.jpg', (0, 700, 760, 1120)),
 'K05': ('asakusa-night-05.jpg', (0, 0, 1512, 1430)),
 'K06': ('asakusa-night-06.jpg', (0, 0, 2016, 1110)),
 'K07': ('asakusa-night-07.jpg', None),
}
if __name__ == '__main__':
    for k, (f, b) in BOX.items():
        im = ImageOps.exif_transpose(Image.open(L + f)).convert('RGB')
        if b: im = im.crop(b)
        im = ImageEnhance.Brightness(im).enhance(1.12)
        im.save(S + f'n-{k}.jpg', quality=94); print(k, im.size)
