"""DEEP16 pipeline 2 (generated art): the art desk's hand-off of 2026-12-27 for art-wanted 153, unpacked at deep16/_src/ART-153-THIRD-LAMP-AFTER/ (gitignored).

    python -I tools/hwafter-sheet.py            (`check` also writes dev/visions/hwafter-check.png)

-> deep16/art/lamp3after_p1    the drow in their row (two squares along y), the season's stores put back (the same), the neck's new wall a square at a time (two courses of the crew's
                               masonry, its drawn slope of one in three brought to the floor's one in two), the trough and trowel, the iron door shut and open
-> deep16/art/hwgeircloak_p1   Geir under the garrison's cloak, a lamp at his head: a figure's sheet of one view, as hwgeir_p1
-> deep16/art/hwgeirlitter_p1  the same on the litter, the hammer on him
-> deep16/art/hwlitter_p1      the litter carried down-left (the drawn down-right walk, turned over), both bearers in the one figure, six frames, by the front bearer's feet
-> deep16/art/hwlitterb_p1     the second litter: no hammer on it (the words lay one on the first alone), the cloth drawn on over where it lay
The walk up-right (native 10 to 15) is not cut: nobody carries north.
"""
import os, sys
import importlib.util
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
spec = importlib.util.spec_from_file_location('hwraid', os.path.join(ROOT, 'tools', 'hwraid-sheet.py')); HR = importlib.util.module_from_spec(spec); spec.loader.exec_module(HR)
HD, IP = HR.HD, HR.IP
ASK, FROM = 'ART-153-THIRD-LAMP-AFTER', 'THIRD-LAMP-153'
read = lambda n: HR.hard(HR.src(ASK, n))


def crop(im):
    ys, xs = np.nonzero(im[..., 3]); return im[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy()


def over(dst, im, x, y):
    for r in range(im.shape[0]):
        for c in range(im.shape[1]):
            if im[r, c, 3] and 0 <= y + r < dst.shape[0] and 0 <= x + c < dst.shape[1]: dst[y + r, x + c] = im[r, c]


def wall():
    """the masonry's own course apart from the trough and trowel, on the floor's slope, and one square of it two courses high"""
    m = crop(read('19-masonry')); h, w = m.shape[:2]; w2 = np.zeros((h + 20, w, 4), np.uint8); low = np.zeros((h, w), bool)
    for x in range(w):
        ys = np.nonzero(m[:, x, 3])[0]; stop = ys[0]
        while stop + 1 < h and m[stop + 1, x, 3]: stop += 1
        stop = min(stop, int(16 + x * .33)); low[stop + 1:, x] = True
        d = int(round(x * .17)); w2[ys[0] + d:stop + 1 + d, x] = m[ys[0]:stop + 1, x]
    kit = m.copy(); kit[~low] = 0; kit[:, 38:] = 0       # (and not the wall's own foot line past the trowel)
    out = []
    for x0 in (0, w - 32):
        s = w2[:, x0:x0 + 32]; foot = [np.nonzero(s[:, x, 3])[0].max() for x in range(32)]; base = int(round(np.median([foot[x] - x / 2.0 for x in range(32)])))
        c = np.zeros((64, 32, 4), np.uint8)
        for up in (0, 12): over(c, s, 0, 40 - base - up)       # (the wall's foot at row 40 on its left edge)
        out.append(c)
    return out, crop(kit)


def plain(im, box, head, tail):
    """the hammer off the cloth: each pixel of it taken from the cloth straight above or below, whichever is nearer and clear"""
    out = im.copy(); (hx, hy), (tx, ty) = head, tail; L = float((tx - hx) ** 2 + (ty - hy) ** 2)
    def on(x, y):
        k = max(-.1, min(1.12, ((x - hx) * (tx - hx) + (y - hy) * (ty - hy)) / L)); px, py = hx + k * (tx - hx), hy + k * (ty - hy)
        return (x - px) ** 2 + (y - py) ** 2 <= (7.5 if k < .3 else 4.0) ** 2
    for y in range(box[1], box[3]):
        for x in range(box[0], box[2]):
            if not on(x, y): continue
            for d in range(1, 16):
                q = [(x, y + s * d) for s in (1, -1) if not on(x, y + s * d) and im[y + s * d, x, 3] and im[y + s * d, x, :3].sum() > 90]
                if q: out[y, x] = im[q[0][1], q[0][0]]; break
    return out


def shift(a, b, box):
    """how far the hammer has moved from frame a to b"""
    x0, y0, x1, y1 = box; t = a[y0:y1, x0:x1, :3].astype(int)
    return min(((np.abs(b[y0 + dy:y1 + dy, x0 + dx:x1 + dx, :3].astype(int) - t).sum(), dx, dy) for dx in range(-5, 6) for dy in range(-5, 6)))[1:]


def fig(name, title, im, ax, ay, top):
    h, w = im.shape[:2]
    HD.save(name, im, {'fw': w, 'fh': h, 'ax': ax, 'ay': ay, 'top': top, 'name': title, 'anims': {k: {'y': 0, 'fw': w, 'fh': h, 'ax': ax, 'ay': ay, 'frames': 1, 'fps': 1, 'drawn': [0]} for k in ('idle', 'prone')},
            'source': 'drawn by the art desk (2026-12-27, %s cutter handoff), cut by tools/hwafter-sheet.py' % FROM})


def main():
    (w0, w1), kit = wall()
    items = [('drow_row', HR.low(crop(read('02-drow')), 8, 0, (1, 2))), ('stores_back', HR.low(crop(read('16-stores')), 6, 0, (1, 2))),
             ('stone_a', HR.by(w0, 16, 40 - 12)), ('stone_b', HR.by(w1, 16, 40 - 12)), ('kit', HR.low(kit, 6)),
             ('door_shut', HR.low(crop(read('17-gate-shut')), 6)), ('door_open', HR.low(crop(read('18-gate-open')), 6))]
    HR.sheet('lamp3after_p1', items, 'Third Lamp after the raid, and the neck walled (tools/hwafter-sheet.py, art-wanted 153). x,y,w,h,ax,ay by the top vertex of the piece\'s first square.', FROM)
    c = crop(read('01-cloak')); fig('hwgeircloak_p1', 'Geir Silversands, under a cloak', c, c.shape[1] // 2, 21, 18)
    l = crop(read('03-litter-rest')); fig('hwgeirlitter_p1', 'Geir Silversands, on the litter', l, 40, 36, 30)
    fr = [read('%02d-carry-SE-%d' % (4 + i, i + 1)) for i in range(6)]; box = (47, 50, 79, 72)
    for name, title, ham in (('hwlitter_p1', 'Two bearers and Geir', True), ('hwlitterb_p1', 'Two bearers and the lad from the south hall', False)):
        px = np.zeros((92, 104 * 6, 4), np.uint8)
        for i, f in enumerate(fr):
            if not ham: dx, dy = shift(fr[0], f, box); f = plain(f, (box[0] + dx, box[1] + dy, box[2] + dx, box[3] + dy), (54 + dx, 56 + dy), (74 + dx, 67 + dy))
            px[:, 104 * i:104 * (i + 1)] = f[22:114, 14:118][:, ::-1]
        an = {'y': 0, 'fw': 104, 'fh': 92, 'ax': 20, 'ay': 85, 'fps': 9, 'drawn': [0]}
        HD.save(name, px, {'fw': 104, 'fh': 92, 'ax': 20, 'ay': 85, 'top': 46, 'name': title, 'anims': {'idle': dict(an, frames=1), 'walk': dict(an, frames=6)},
                'source': 'drawn by the art desk (2026-12-27, %s cutter handoff), cut by tools/hwafter-sheet.py' % FROM})
    if sys.argv[1:] == ['check']: IP.check(items, fn='hwafter-check.png')


if __name__ == '__main__':
    main()
