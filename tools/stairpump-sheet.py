"""DEEP16 pipeline 2 (generated art): the art desk's hand-off of 2026-12-27 for art-wanted 155, unpacked at deep16/_src/ART-155-STAIR-WHEEL-VIZARD/ (gitignored).

    python -I tools/stairpump-sheet.py            (`check` also writes dev/visions/stairpump-check.png)

-> deep16/art/stairpump_p1  the pump on the drowned stair: the wheel's eight frames and its pinned one, the bellows (closed, half, open), the pipe and its corner turned over (they are
                            drawn for a run down-right, the passage's goes down-left), the ring of filings whole and scuffed, turned half round so that the gap is on the landing's side.
                            The scuffed ring's own native cell came empty: it is cut from the desk's source page
-> deep16/art/vizard_p1     the man in the carnival mask: five views of two frames, the other three mirrored; the white flecks beside the mask in three of them taken off
Pieces are x,y,w,h,ax,ay, the anchor the point of the piece that stands on the spot js/stairplay.js names.
"""
import os, sys
import importlib.util
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
spec = importlib.util.spec_from_file_location('hwraid', os.path.join(ROOT, 'tools', 'hwraid-sheet.py')); HR = importlib.util.module_from_spec(spec); spec.loader.exec_module(HR)
HD, IP, pix = HR.HD, HR.IP, HR.pix
ASK, FROM = 'ART-155-STAIR-WHEEL-VIZARD', 'STAIR-WHEEL-VIZARD-155'
FOOT = (41, 67)                # the middle between the wheel's two posts, on the floor


def read(n, least=0):
    im = HR.hard(HR.src(ASK, '%02d' % n))
    if least:
        lab, k = ndimage.label(im[..., 3] > 0, np.ones((3, 3))); sz = ndimage.sum(im[..., 3] > 0, lab, range(1, k + 1))
        for i in range(k):
            if sz[i] < least: im[lab == i + 1] = 0
    return im


def scuffed():
    p = os.path.join(pix.SRC, ASK, 'z', 'art-wanted-155', 'source', 'fittings.png'); a = np.array(Image.open(p).convert('RGBA'))[560:800, 1340:1774]
    a[a[..., 3] < 128] = 0; ys, xs = np.nonzero(a[..., 3]); im = Image.fromarray(a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]).resize((128, 64), Image.BOX); g = np.array(im)
    on = g[..., 3] >= 110; out = np.zeros_like(g); out[on, :3] = pix.snap(g[..., :3].astype(np.float32) / 255.0)[on]; out[on, 3] = 255
    return out


def main():
    items = [('turn', HR.by(read(i, 40), *FOOT)) for i in range(1, 9)] + [('pinned', HR.by(read(9, 40), *FOOT))]
    items += [(nm, HR.by(read(i, 20), 23, 38)) for nm, i in (('bellows_0', 10), ('bellows_1', 11), ('bellows_2', 12))]
    items += [('pipe', HR.by(read(13)[:, ::-1].copy(), 19, 12)), ('corner', HR.by(read(14)[:, ::-1].copy(), 3, 14))]     # (the corner by its elbow)
    items += [('ring', HR.by(read(15)[::-1, ::-1].copy(), 64, 32)), ('ring_gap', HR.by(scuffed()[::-1, ::-1].copy(), 64, 32))]
    HR.sheet('stairpump_p1', items, 'The pump on the drowned stair (tools/stairpump-sheet.py, art-wanted 155). x,y,w,h,ax,ay by the point that stands on the spot; `turn` eight frames of one turn.', FROM, 384)
    W, H, AX, AY = 24, 56, 12, 53; v = [read(i, 25) for i in range(17, 27)]; px = np.zeros((H * 8, W * 2, 4), np.uint8)
    for row, (k, flip) in enumerate(((0, 0), (1, 1), (2, 1), (3, 1), (4, 0), (3, 0), (2, 0), (1, 0))):       # S SW W NW N NE E SE
        for f in range(2):
            im = v[k * 2 + f]; ys, xs = np.nonzero(im[..., 3]); im = im[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; im = im[:, ::-1] if flip else im
            feet = np.nonzero(im[-6:, :, 3].any(0))[0]; x = AX - int(round((feet.min() + feet.max()) / 2.0)); x = max(0, min(W - im.shape[1], x)); y = AY - im.shape[0]
            px[row * H + y:row * H + AY, W * f + x:W * f + x + im.shape[1]] = im
    HD.save('vizard_p1', px, {'fw': W, 'fh': H, 'ax': AX, 'ay': AY, 'top': 48, 'name': 'A man in a vizard', 'anims': {'idle': {'y': 0, 'fw': W, 'fh': H, 'ax': AX, 'ay': AY, 'frames': 2, 'fps': 1}},
            'source': 'drawn by the art desk (2026-12-27, %s cutter handoff), cut by tools/stairpump-sheet.py; SW W NW mirrored' % FROM})
    if sys.argv[1:] == ['check']: IP.check(items, fn='stairpump-check.png')


if __name__ == '__main__':
    main()
