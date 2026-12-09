"""DEEP16: the giant spider's bite while it clings to a wall face -- art-wanted 118's `clingbite` row, laid under the `cling` row of giantspider_p1 (12-09, the cutter seat cut119-1208).

    python tools/clingbite.py [sheet ...]        (giantspider_p1 with none; the one sheet that has such a strip)

The art desk's GIANTSPIDER-P1-WALL-BITE-118 (Fresh, sorted to deep16/_src/section-118-spider-cling/giantspider-wallbite/ with the zip beside it; its FRAME-MAP.md): one strip, 8 frames
of 120 x 108 (the sheet's own cell), hard alpha, the spider on the cliff's LOWER-LEFT face, the head up it -- frame 0 and 7 the hold, 1 the windup with the jaws open, 2 the launch, 3
the CONTACT (jaws closed), 4 the early recoil, 5 the retract and regrip, 6 the settle -- and the strip flipped cell by cell for the lower-right face (`..._mirror.png`, kept as delivered:
it is each cell flipped, frame order kept). The Web keeps its engine projectile; the bite plays once and the spider goes back to the cling's still hold.

The cut. As tools/clingrow.py lays the cling: NE (5) the strip as drawn, NW (3) the mirror file, `drawn` [3, 5] (sprites.js S.ONEVIEW `clingbite`), under the sheet's last row (the cling),
its own `fh`; every row above byte for byte. The anchor is the cling row's own (the art desk: "use the wall Cling placement offsets", the placement centre (60, 54) and the cling's
foot), so the figure does not jump when the bite starts or ends; `release` 3, the contact frame the desk proposes; the attack row's fps (12). A recut of the cling row (tools/clingrow.py)
lays this row again after it (it calls add() here for the sheet that has one).
"""
import importlib.util, json, os, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_px = importlib.util.spec_from_file_location('pixelate', os.path.join(ROOT, 'tools', 'pixelate.py'))
PX = importlib.util.module_from_spec(_px); _px.loader.exec_module(PX)
SRC = os.path.join(PX.SRC, 'section-118-spider-cling', 'giantspider-wallbite')
STRIPS = {'giantspider_p1': ('giantspider_p1_wall_bite.png', 'giantspider_p1_wall_bite_mirror.png')}
NW, NE = 3, 5
NOTE = 'clingbite (art-wanted 118, 12-09)'


def add(sheet, quiet=False):
    png, js = [os.path.join(ROOT, 'deep16', 'art', sheet + e) for e in ('.png', '.json')]
    im = np.asarray(Image.open(png).convert('RGBA')); meta = json.load(open(js, encoding='utf-8'))
    cl = meta['anims']['cling']                      # (the bite is the cling's: laid under it)
    old = meta['anims'].pop('clingbite', None)
    if old:                                          # (laid before: the sheet cut back to what was above it)
        im = im[:old['y']]
    assert im.shape[0] == cl['y'] + 8 * cl['fh'], (sheet, im.shape, cl)
    a = np.asarray(Image.open(os.path.join(SRC, STRIPS[sheet][0])).convert('RGBA'))
    m = np.asarray(Image.open(os.path.join(SRC, STRIPS[sheet][1])).convert('RGBA'))
    fh, sw = cl['fh'], 8 * cl['fw']
    assert a.shape == (fh, sw, 4) and m.shape == a.shape, (a.shape, m.shape, fh, sw)
    assert set(np.unique(a[..., 3])) <= {0, 255}, 'alpha is not hard'
    blk = np.zeros((8 * fh, im.shape[1], 4), np.uint8)
    blk[NE * fh:(NE + 1) * fh, :sw] = a
    blk[NW * fh:(NW + 1) * fh, :sw] = m
    y = im.shape[0]
    Image.fromarray(np.concatenate([im, blk], 0), 'RGBA').save(png, optimize=True)
    att = meta['anims'].get('attack', {})
    meta['anims']['clingbite'] = dict(y=y, fw=cl['fw'], fh=fh, ax=cl['ax'], ay=cl['ay'], frames=8, fps=att.get('fps', 12), release=3, drawn=[NW, NE])
    note = (NOTE + ": the Bite on the wall, 8 frames played once (hold, windup, launch, CONTACT on frame 3 = release, recoil, regrip, settle, hold); NE as drawn (a lower-left face) and NW the "
            "art desk's mirror file (a lower-right); laid as delivered at the cling's own anchor -- tools/clingbite.py")
    meta['hold'] = [s for s in meta.get('hold', []) if not s.startswith(NOTE)] + [note]
    with open(js, 'w', encoding='utf-8', newline='\n') as f_:
        json.dump(meta, f_, indent=1)
    if not quiet:
        print('%s clingbite: %dx%d cell, anchor %d,%d, laid at y %d' % (sheet, cl['fw'], fh, cl['ax'], cl['ay'], y))
    return meta['anims']['clingbite']


if __name__ == '__main__':
    for s in [a for a in sys.argv[1:] if a in STRIPS] or list(STRIPS):
        add(s)
