"""Draws Diana and the furniture for web/diana.js, in web/sprites/act-diana.png and act-room.png."""
import json
import numpy as np
from PIL import Image
import cats as C
import fun as F
import stage as S

# Two thirds of Curie. All white, with two dark patches between big pink ears, a notch in one ear and a ginger tail. In a 34 x 28 cell.
DARK, GINGER, GUM = '#51443b', '#c98f55', '#7a1f2b'
def kit(im, x, y, mood=''):
    """Her head."""
    ear = lambda side: lambda px, py: y - 10 <= py <= y - 1 and abs(px - (x + side * (4 + (y - py) * .22))) <= (py - y + 11) * .42
    notched = lambda px, py: ear(-1)(px, py) and not (py <= y - 8 and px >= x - 6)
    C.shape(im, [C.oval(x, y, 6.2, 5), notched, ear(1), *([C.oval(x, y + 3, 6.6, 6)] if mood == 'open' else [])], C.W,
            *((C.oval(x + s * 2.6, y - 4, 1.7, 1.7), DARK) for s in (-1, 1)), *((C.oval(x + s * 5.6, y - 3, 1.3, 1.2), GINGER) for s in (-1, 1)))
    C.dots(im, C.PINK, *((x + s * a, y - k) for s in (-1, 1) for a, k in ((5, 5), (5, 6), (6, 6), (6, 7), (5, 7))))
    if mood == 'evil':
        C.dots(im, C.RED, *((x + s * a, y + b) for s in (-1, 1) for a, b in ((2, 0), (3, 0), (3, -1)))); C.dots(im, C.INK, *((x + s * a, y + b) for s in (-1, 1) for a, b in ((1, -1), (2, -1), (3, -2), (4, -3))))
        C.dots(im, C.INK, *((x + k, y + 3 - (abs(k) == 3)) for k in range(-3, 4))); C.dots(im, C.W, (x - 2, y + 2), (x + 2, y + 2)); C.dots(im, '#d9686a', (x, y + 1)); return
    if mood == 'open':
        C.dots(im, C.INK, *((x + s * a, y + b) for s in (-1, 1) for a, b in ((3, -1), (3, -2), (2, -2), (4, -3))))
        C.shape(im, [C.oval(x, y + 4, 5, 4)], GUM, (C.oval(x, y + 7, 3, 2), '#f0709a')); C.dots(im, C.W, *((x + s * 2, y + 1 + r) for s in (-1, 1) for r in (0, 1))); return
    if mood == 'shut': C.dots(im, C.INK, *((x + s * k, y + (k == 3)) for s in (-1, 1) for k in (2, 3, 4)))
    elif mood == 'sly': C.dots(im, C.INK, *((x + s * k, y - 1) for s in (-1, 1) for k in (2, 3, 4)), (x - 3, y), (x + 2, y))
    else: C.dots(im, C.INK, *((x + s * 3 + a, y - b) for s in (-1, 1) for a in (0, -1 if s > 0 else 1) for b in (0, 1)))
    C.dots(im, '#d9686a', (x, y + 1)); C.dots(im, C.INK if mood == 'bite' else '#c9a58d', (x - 1, y + 2), (x + 1, y + 2))
    if mood == 'bite': C.dots(im, C.W, (x - 1, y + 3), (x + 1, y + 3)); C.dots(im, GUM, (x, y + 2), (x, y + 3))
def upright(mood='', tail=0, paw=None, fat=0, lick=False):
    """Sitting. paw is where the striking paw is."""
    im = Image.new('RGBA', (34, 28)); C.shape(im, [C.rope([(22, 25), (28, 25), (30, 20 - tail), (28 + tail, 15 - tail)], 1.6)], GINGER)
    C.shape(im, [C.oval(17, 20.5, 7 + fat, 6.4), C.oval(16, 15, 5, 5)], C.W)
    for x in (14, 18): C.shape(im, [C.rope([(x, 21), (x, 25.4)], 1.4)], C.W); C.dots(im, C.W, (x, 19), (x, 20))
    kit(im, 16, 10 + lick, mood)
    if paw: C.shape(im, [C.rope([(12, 19), paw], 1.6)], C.W)
    return im
def prowl(i, mood='', low=0, head=0, reach=None):
    """On four legs, facing left. low: how far down she is. head: how far down her nose is."""
    im = Image.new('RGBA', (34, 28)); up = i % 2; y = 17 + low
    C.shape(im, [C.rope([(26, y - 1), (31, y - 4 + low), (31 + (up if low else 0), y - (3 if low else 10))], 1.5)], GINGER)
    for n, x in enumerate((13, 16, 23, 26)): C.shape(im, [C.rope([(x, y + 2), (x + (1 if (n + i) % 2 else -1), 25.4 - ((n + i) % 2 and up))], 1.3)], C.W)
    C.shape(im, [C.oval(19.5, y, 9, 4.8)], C.W)
    if reach: C.shape(im, [C.rope([(13, y + 1), reach], 1.5)], C.W)
    kit(im, 9, 13 + low + head, mood); return im
def pounce():
    im = Image.new('RGBA', (34, 28)); C.shape(im, [C.rope([(26, 14), (32, 9)], 1.5)], GINGER)
    for a, b in (((12, 17), (3, 20)), ((25, 16), (31, 22))): C.shape(im, [C.rope([a, b], 1.5)], C.W)
    C.shape(im, [C.oval(19, 14, 9.4, 4.8)], C.W); kit(im, 9, 12, 'evil'); return im
DIANA = dict(
    sit=[upright(), upright(tail=1)], blink=[upright('shut')], sly=[upright('sly'), upright('sly', tail=1)], evil=[upright('evil'), upright('evil', tail=1)], open=[upright('open')], full=[upright('shut', fat=2.4), upright('shut', 1, fat=3)],
    lick=[upright('shut', paw=(13, 15), lick=True), upright('shut', paw=(14, 13), lick=True)], walk=[prowl(k) for k in range(4)], stalk=[prowl(k, 'sly', 3) for k in range(4)], sniff=[prowl(0, 'sly', 2, 3), prowl(0, 'shut', 2, 4)],
    bite=[prowl(0, 'bite', 2, 3), prowl(1, 'bite', 2, 2)], swipe=[upright('evil', paw=(6, 12)), upright('evil', paw=(6, 24))], push=[prowl(0, 'sly', reach=(3, 21)), prowl(0, 'sly', reach=(1, 21))], leap=[pounce()],
)

# The furniture, in a cell as big as Lil Bro's.
def room(*parts):
    """Each part is a list of shapes, a colour and any patches."""
    im = Image.new('RGBA', (46, 44))
    for shapes, colour, *patches in parts: C.shape(im, shapes, colour, *patches)
    return im
def tugged(i):
    """Lil Bro, held by the hair."""
    f = S.him(S.UP if i else S.OUT, 'shut', 'open')
    for x, up in ((17, 4), (21, 7), (25, 6), (28, 3)): F.rod(f, x, 13, x + 1 + i, 12 - up, '#3a3444', 1)
    return Image.fromarray(f.a.astype('uint8'), 'RGBA')
def rect(x0, y0, x1, y1): return lambda x, y: x0 <= x <= x1 and y0 <= y <= y1
def fan(i, x=23, y=24, fallen=False):
    im = room(*([] if fallen else [([rect(x - 1.5, y, x + 1.5, 41)], '#cfd8e6'), ([rect(x - 7, 40, x + 7, 43)], '#4c9be0')]), ([C.oval(x, y, 9.4, 9.4)], '#e9f4ff'))
    for k in range(3):
        a = (k * 120 + i * 40) * np.pi / 180; C.shape(im, [C.oval(x + 4 * np.cos(a), y + 4 * np.sin(a), 2.7, 2.7)], '#4c9be0', ink='#2f6fb0')
    C.dots(im, C.INK, (x, y), (x + 1, y), (x, y + 1), (x + 1, y + 1)); return im
def wreck():
    """What is left of the fan."""
    im = room(([rect(28, 39, 41, 42)], '#4c9be0'), ([C.rope([(20, 41), (29, 37)], 1.6)], '#cfd8e6'), ([C.oval(14, 36, 10, 7)], '#e9f4ff'), ([C.oval(12, 36, 3, 2.6)], '#4c9be0'), ([C.oval(40, 34, 3, 2.4)], '#4c9be0'))
    C.dots(im, C.INK, (16, 31), (17, 32), (16, 33), (18, 34), (17, 35), (19, 37)); return im
ROOM = dict(
    chair=[room(([rect(21, 34, 24, 41)], '#59627c'), ([rect(11, 41, 34, 43)], '#59627c'), ([rect(9, 2, 36, 32)], '#7f92d0', (rect(12, 5, 33, 9), '#a3b3e6')), ([rect(7, 31, 38, 35)], '#5a6ba6'))],
    desk=[room(([rect(4, 28, 7, 43)], '#a86c3a'), ([rect(38, 28, 41, 43)], '#a86c3a'), ([rect(0, 25, 45, 29)], '#e0a86c'))],
    fan=[fan(k) for k in range(3)], tip=[fan(0).rotate(40, center=(23, 42), resample=Image.Resampling.NEAREST)], drop=[fan(0, 23, 34, True)], wreck=[wreck()],
    blanket=[room(([C.oval(21.5, 34, 8.6, 13), rect(13, 34, 30, 43)], '#7a5cc4', (lambda x, y: (x + y) % 9 < 2, '#a68be0'), (rect(27, 0, 45, 45), '#fffaf0')))],
    tug=[tugged(0), tugged(1)], heap=[room(([C.oval(16, 40, 9, 5), C.oval(27, 41, 11, 4)], '#7a5cc4', (lambda x, y: (x + y) % 9 < 2, '#a68be0')))],
)
if __name__ == '__main__':
    acts = {'d': S.sheet(DIANA, 'diana', lambda i: i), 'f': S.sheet(ROOM, 'room', lambda i: i)}
    (C.WEB / 'acts-diana.js').write_text('// Made by art/diana.py: each pose, its first frame and how many it has.\nObject.assign(POSES, ' + json.dumps(acts) + ')\n', encoding='utf8', newline='\n')
