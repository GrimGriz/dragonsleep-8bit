"""KNAVES AND BLADES: the card table's pot, silver, joker and burning ace (deep16-art-wanted.md section 158), cut from the art desk's 26 frames into one sheet,
deep16/art/kb_table.png, and its frame map deep16/cards-art.js.

    python tools/kbcut-sheet.py [zip or folder of frames] [--method sharp|area|nearest] [--proof <dir>]

The source is ART-158-POT-SILVER-JOKER-CUTTER.zip (default: deep16/_src/Fresh/, outside git). The sheet is cut at TWICE the size it is shown at (the page's portraits
are also kept bigger than shown, and a phone's screen is 2x or 3x). Every group is cropped by one box for all its frames, so the pot keeps its foot, the coin its
centre, both jokers and all six aces their placement. Alpha is hard. --method: sharp (box average, premultiplied, then a light unsharp: what ships), area (without the unsharp:
softer, the coin's ring and the outline fade), nearest (for the comparison: it breaks the ring). --proof writes the frames at shown size and at 10x on the felt into <dir> and writes nothing in the repo."""
import io, os, sys, zipfile
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ZIP = os.path.join(ROOT, 'deep16', '_src', 'Fresh', 'ART-158-POT-SILVER-JOKER-CUTTER.zip')
SHEET = os.path.join(ROOT, 'deep16', 'art', 'kb_table.png')
MAP = os.path.join(ROOT, 'deep16', 'cards-art.js')
SCALE = 2  # sheet pixels for one CSS pixel

# group: (frames as name -> source file, crop box on the source canvas or None for the union of the group, CSS px per source px, anchor on the source canvas)
GROUPS = [
    ('pot', [('pot_empty', 'pot-01'), ('pot_small', 'pot-02'), ('pot_large', 'pot-03'), ('pot_heaped', 'pot-04'),
             ('pot_tip1', 'pot-05'), ('pot_tip2', 'pot-06'), ('pot_tip3', 'pot-07'), ('pot_tip4', 'pot-08')], 98 / 232, (152, 239)),   # the bowl 98 wide; its foot
    ('coin', [('coin%d' % n, 'spin-0%d' % n) for n in range(1, 7)], 22 / 246, (150, 150)),                                          # the coin 22 across; its centre
    ('five', [('five', 'five')], 25 / 199, (178, 359)),      # the stacks, the handful and the purse: the foot
    ('ten', [('ten', 'ten')], 25 / 207, (161, 359)),
    ('handful', [('handful', 'handful')], 42 / 417, (244, 352)),
    ('purse', [('purse', 'purse')], 32 / 332, (201, 365)),
    ('joker', [('joker_awake', 'joker-awake'), ('joker_asleep', 'joker-asleep')], 84 / 328, None),  # a card 84 wide, the widest the page draws; top left
    ('ace', [('ace%d' % n, 'ace-0%d' % n) for n in range(1, 7)], 24 / 157, (102, 303)),           # the card's body 24 wide; the foot of the card
]


def load(src):
    if os.path.isdir(src):
        return lambda n: Image.open(os.path.join(src, n + '.png')).convert('RGBA')
    z = zipfile.ZipFile(src)
    return lambda n: Image.open(io.BytesIO(z.read('frames/' + n + '.png'))).convert('RGBA')


def despeck(im):
    """Take out a pixel with no opaque neighbour, all eight ways round."""
    a = im.getchannel('A').load()
    w, h = im.size
    lone = [(x, y) for y in range(h) for x in range(w) if a[x, y] and not any(
        a[i, j] for i in range(max(0, x - 1), min(w, x + 2)) for j in range(max(0, y - 1), min(h, y + 2)) if (i, j) != (x, y))]
    px = im.load()
    for p in lone:
        px[p] = (0, 0, 0, 0)
    return im


def shrink(im, size, method, cover):
    if method == 'nearest':
        out = im.resize(size, Image.NEAREST)
    else:
        out = im.convert('RGBa').resize(size, Image.BOX).convert('RGBA')
        if method == 'sharp':
            alpha = out.getchannel('A')
            out = out.filter(ImageFilter.UnsharpMask(radius=0.8, percent=80, threshold=2))
            out.putalpha(alpha)
    out.putalpha(out.getchannel('A').point(lambda v: 255 if v >= cover else 0))
    clear = Image.new('RGBA', size, (0, 0, 0, 0))
    clear.paste(out, (0, 0), out.getchannel('A'))
    return despeck(clear)


def cut(src, method):
    get = load(src)
    frames = []  # (group, name, image, ax, ay)
    for group, names, css, anchor in GROUPS:
        ims = [get(f) for _, f in names]
        boxes = [i.getchannel('A').point(lambda v: 255 if v >= 128 else 0).getbbox() for i in ims]
        box = (min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes), max(b[3] for b in boxes))
        f = css * SCALE
        size = (round((box[2] - box[0]) * f), round((box[3] - box[1]) * f))
        ax, ay = (0, 0) if anchor is None else (round((anchor[0] - box[0]) * f), round((anchor[1] - box[1]) * f))
        for (name, file), im in zip(names, ims):
            cover = 80 if file in ('ace-05', 'ace-06') else 128  # the last sparks are a few source pixels each: half cover loses them
            frames.append((group, name, shrink(im.crop(box), size, method, cover), ax, ay))
    return frames


def pack(frames, width=940, gap=2):
    """Rows, a group starting a new row only when it does not fit."""
    x = y = tall = 0
    at = []
    for _, _, im, _, _ in frames:
        if x + im.width > width:
            x, y, tall = 0, y + tall + gap, 0
        at.append((x, y))
        x += im.width + gap
        tall = max(tall, im.height)
    sheet = Image.new('RGBA', (max(p[0] + f[2].width for p, f in zip(at, frames)), y + tall), (0, 0, 0, 0))
    for p, f in zip(at, frames):
        sheet.paste(f[2], p)
    return sheet, at


def write_map(frames, sheet, at):
    head = """/* KNAVES AND BLADES: where each picture of the card table stands on art/kb_table.png. WRITTEN BY tools/kbcut-sheet.py (art 158): change that, not this.
   Each frame is [x, y, w, h, ax, ay] in sheet pixels; draw it at 1/scale of that. (ax, ay) is the point to pin: the bowl's foot, the coin's centre, the foot of a
   stack, the handful, the purse and the burning card; the jokers are pinned by their top left. One group's frames are one size with one anchor, so they swap in place.
   pot: empty, small, large, heaped; tip1 to tip4 play when it is taken, then empty. coin1 to coin6 loop. ace1 to ace6 play once, then gone.
   ribbon: the joker's plain foot, as shares of the frame's height, for the word (top, bottom). */
'use strict';
"""
    lines = ['    %s: [%d, %d, %d, %d, %d, %d],' % (f[1], p[0], p[1], f[2].width, f[2].height, f[3], f[4]) for p, f in zip(at, frames)]
    body = ("window.KBART = {\n  src: 'art/kb_table.png', scale: %d, sheet: [%d, %d], ribbon: [0.80, 0.97],\n  frames: {\n" % (SCALE, sheet.width, sheet.height)
            + '\n'.join(lines).rstrip(',') + '\n  }\n};\n')
    with open(MAP, 'w', encoding='utf-8', newline='\n') as fh:
        fh.write(head + body)


def proof(frames, out):
    os.makedirs(out, exist_ok=True)
    felt = (36, 86, 58, 255)
    # shown size: a browser on a 1x screen gets the sheet halved
    shown = [(f[1], f[2].convert('RGBa').resize((max(1, f[2].width // SCALE), max(1, f[2].height // SCALE)), Image.BOX).convert('RGBA')) for f in frames]
    for label, ims, k in (('shown', shown, 1), ('sheet', [(f[1], f[2]) for f in frames], 1)):
        x, y, tall, at = 8, 8, 0, []
        for _, im in ims:
            if x + im.width > 1000:
                x, y, tall = 8, y + tall + 20, 0
            at.append((x, y))
            x += im.width + 10
            tall = max(tall, im.height)
        c = Image.new('RGBA', (1008, y + tall + 22), felt)
        d = ImageDraw.Draw(c)
        for (name, im), p in zip(ims, at):
            c.alpha_composite(im, p)
            d.text((p[0], p[1] + im.height + 3), name.replace('joker_', 'j.').replace('pot_', ''), fill=(244, 234, 212, 255))
        c.save(os.path.join(out, label + '.png'))
    for f in frames:
        im = f[2]
        c = Image.new('RGBA', im.size, felt)
        c.alpha_composite(im)
        c.resize((im.width * 10, im.height * 10), Image.NEAREST).save(os.path.join(out, 'x10-' + f[1] + '.png'))


def main():
    args = sys.argv[1:]
    opt = {}
    for k in ('--method', '--proof'):
        if k in args:
            i = args.index(k)
            opt[k] = args[i + 1]
            del args[i:i + 2]
    frames = cut(args[0] if args else ZIP, opt.get('--method', 'sharp'))
    if '--proof' in opt:
        proof(frames, opt['--proof'])
        return
    sheet, at = pack(frames)
    # one palette of 255 and the clear: the sheet is a third the bytes, and alpha is already all or nothing
    pal = sheet.convert('RGB').quantize(255, method=Image.MEDIANCUT, dither=Image.NONE)
    colours = pal.getpalette()[:255 * 3]
    pal.putpalette(colours + [0] * (768 - len(colours)))
    pal.paste(255, (0, 0), sheet.getchannel('A').point(lambda v: 255 if v < 128 else 0))
    pal.save(SHEET, optimize=True, transparency=255)
    write_map(frames, sheet, at)
    print('ok: %s %dx%d, %d bytes, %d frames' % (os.path.relpath(SHEET, ROOT), sheet.width, sheet.height, os.path.getsize(SHEET), len(frames)))


main()
