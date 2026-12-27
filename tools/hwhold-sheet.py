"""DEEP16 pipeline 2 (generated art): the art desk's three hand-offs of 2026-12-27's afternoon, unpacked under deep16/_src/ (gitignored).

    python -I tools/hwhold-sheet.py          writes all four sheets
    python -I tools/hwhold-sheet.py check    also dev/visions/hwhold-check.png: the hold's pieces on their squares, the anchor marked

-> deep16/art/drowhold_p1  art-wanted 146 (ART-146-DROW-HOLD): the silk walls, the slit one, two bedrolls, the shaft's lip with its lines, the line hauled up. Boxes x,y,w,h,ax,ay,
                           the anchor the TOP vertex of the piece's square: a wall's post stands on it (the sheet hangs along the square's back edge, as web_sheet_x and _y do), a
                           bedroll and the coil lie in the middle of theirs. The desk drew the slit wall one way: `silk_door_y` is its mirror, as its two whole walls are each
                           other's; so are the bedrolls along y. Its walls drop about 25 px in a square and the grid's drop 16: each column is slid up to the grid's slope.
                           The lips' black is cut out of them: they lie on the shaft's own squares, which are black already; their blue stone is brought to the cave floor's
                           grey. `lip_y` is `lip_x` turned over: the desk's own (shaft-dl) was squashed from a cut-off drawing and does not fill its square
-> deep16/art/sif_p1       art-wanted 154's addendum (ART-154-SIF/world): Sif walking, the desk's own 72 x 64 cells, sole at 36,50; SW W NW mirrored (RULED 10-14).
                           The south-east idle's first frame is the approved checkpoint, darker and wider than the three after it: it would flicker, so the third stands in its place
-> deep16/art/pt_reginald  art-wanted 157 (ART-157-REGINALD-VAIR): the cheat, `idle` 6, four looks, `work` 6 (he smooths his cuff; on the fourth a card's corner shows)
-> deep16/art/pt_vair      the same: Galton Vair, `work` 6 (he lifts his cards, looks, lays them down)"""
import os, sys, json
import importlib.util
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def _load(name, path):
    spec = importlib.util.spec_from_file_location(name, path); mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    return mod
IP = _load('innprops', os.path.join(ROOT, 'tools', 'innprops-sheet.py'))
pix = IP.pix
HOLD = os.path.join(pix.SRC, 'ART-146-DROW-HOLD', 'native')
WORLD = os.path.join(pix.SRC, 'ART-154-SIF', 'world', 'atlases')
FACES = os.path.join(pix.SRC, 'ART-157-REGINALD-VAIR', 'native')
FACING = [('S', 0), ('SE', 1), ('E', 1), ('NE', 1), ('N', 0), ('NE', 0), ('E', 0), ('SE', 0)]   # S SW W NW N NE E SE: the drawn view, and whether it is turned over
LOOKS = ['attentive', 'welcoming', 'skeptical', 'concerned']


def native(fn, soft=128):
    """a desk's native cell on the 64 colours, its alpha cut hard, the specks beside the drawing dropped"""
    im = np.array(Image.open(fn).convert('RGBA')); on = im[..., 3] >= soft
    lab, n = ndimage.label(on, np.ones((3, 3)))
    if n > 1:
        size = ndimage.sum(on, lab, range(1, n + 1)); on = np.isin(lab, [i + 1 for i in range(n) if size[i] >= 24])
    out = np.zeros_like(im); out[on, :3] = pix.snap(im[..., :3].astype(np.float32) / 255.0)[on]; out[on, 3] = 255
    return out


def trim(im, vx, vy):
    ys, xs = np.nonzero(im[..., 3]); x0, y0 = int(xs.min()), int(ys.min())
    return dict(g=im[y0:int(ys.max()) + 1, x0:int(xs.max()) + 1], ax=vx - x0, ay=vy - y0, foot=[1, 1])


def hold():
    out = []; flip = lambda a: a[:, ::-1].copy()
    def wall(nm, im):                                     # (its far post's foot on the square's top vertex: the higher of the two)
        a = im[..., 3] > 0; left = np.nonzero(a[:, :8].any(1))[0].max(); right = np.nonzero(a[:, -8:].any(1))[0].max()
        w = im.shape[1]; over = abs(int(right) - int(left)) - 16; low = np.zeros((im.shape[0] + 1, w, 4), np.uint8); low[:-1] = im
        for x in range(w):                                # (the slope, brought to the grid's)
            k = int(round(over * min(1, max(0, ((x if left < right else w - 1 - x) - 3) / 30.0)))); low[:, x] = np.concatenate([low[k:, x], np.zeros((k, 4), np.uint8)])
        im = low; a = im[..., 3] > 0; left = np.nonzero(a[:, :8].any(1))[0].max(); right = np.nonzero(a[:, -8:].any(1))[0].max()
        near = slice(0, 8) if left < right else slice(im.shape[1] - 8, im.shape[1]); foot = int(min(left, right)); xs = np.nonzero(a[foot - 20:foot, near].any(0))[0]
        out.append((nm, trim(im, int(round((xs.min() + xs.max()) / 2.0)) + near.start, foot - 1)))
    dr, dl, door = (native(os.path.join(HOLD, f + '.png')) for f in ('wall-dr', 'wall-dl', 'door-dr'))
    wall('silk_x', dr); wall('silk_y', dl); wall('silk_door_x', door); wall('silk_door_y', flip(door))
    def flat(nm, im):                                     # (lying in the middle of its square: 16 px under the top vertex)
        ys, xs = np.nonzero(im[..., 3]); out.append((nm, trim(im, int(round((xs.min() + xs.max()) / 2.0)), int(round((ys.min() + ys.max()) / 2.0)) - 16)))
    for k in 'ab':
        b = native(os.path.join(HOLD, 'bedroll-%s.png' % k)); flat('bedroll_%s_x' % k, b); flat('bedroll_%s_y' % k, flip(b))
    flat('coil', native(os.path.join(HOLD, 'coil.png')))
    raw = np.array(Image.open(os.path.join(HOLD, 'shaft-dr.png')).convert('RGBA')); c = raw[..., :3].astype(np.float32); stone = (c[..., 2] - c[..., 0] > 12) & (raw[..., 3] >= 128)
    lum = c.mean(-1); c[stone] = np.array([110, 106, 102], np.float32) * (lum[stone] / np.median(lum[stone]))[:, None]
    lip = np.zeros_like(raw); on = (raw[..., 3] >= 128) & (raw[..., :3].max(-1) >= 26); lip[on, :3] = pix.snap(np.clip(c, 0, 255) / 255.0)[on]; lip[on, 3] = 255
    out.append(('lip_x', trim(lip, 32, 0))); out.append(('lip_y', trim(flip(lip), 32, 0)))
    return out


def save(name, px, meta):
    Image.fromarray(px, 'RGBA').save(os.path.join(pix.ART, name + '.png'), optimize=True)
    with open(os.path.join(pix.ART, name + '.json'), 'w', encoding='utf-8') as fh: json.dump(dict(image='art/%s.png' % name, **meta), fh, indent=1)
    print('%s: %d x %d' % (name, px.shape[1], px.shape[0]))


def sif():
    blocks, anims, y = [], {}, 0
    for act, n, fps in (('idle', 4, 4), ('walk', 8, 9)):
        block = np.zeros((8 * 64, 8 * 72, 4), np.uint8)
        for r, (view, turn) in enumerate(FACING):
            a = native(os.path.join(WORLD, '%s-%s.png' % (view, act)))
            for f in range(n):
                g = 2 if (act, view, f) == ('idle', 'SE', 0) else f; c = a[:, g * 72:g * 72 + 72]
                if turn: c = np.concatenate([c[:, :0:-1], c[:, :1]], 1)   # (turned over about x = 36, her anchor)
                if np.nonzero(c[..., 3])[0].max() != 50: raise SystemExit('154: %s %s %d off the sole line' % (view, act, f + 1))
                block[r * 64:r * 64 + 64, f * 72:f * 72 + 72] = c
        blocks.append(block); anims[act] = {'y': y, 'fw': 72, 'fh': 64, 'ax': 36, 'ay': 50, 'frames': n, 'fps': fps}; y += 512
    save('sif_p1', np.concatenate(blocks, 0), {'fw': 72, 'fh': 64, 'ax': 36, 'ay': 50, 'top': 38, 'name': 'Sif', 'anims': anims,
         'source': 'drawn by the art desk (2026-12-27, SIF-154-WORLD cutter handoff: five views), cut by tools/hwhold-sheet.py; SW W NW mirrored'})


def face(who, name, door):
    FW, FH = 225, 160
    get = lambda page, i: native(os.path.join(FACES, '%s-%s-%d.png' % (who, page, i)))
    rows = [('idle', [get('IDLE', i) for i in range(1, 7)], 3)] + [(l, [get('LOOKS', i + 1)], 1) for i, l in enumerate(LOOKS)] + [('work', [get('WORK', i) for i in range(1, 7)], 4)]
    a = rows[0][1][0][..., 3] > 0; xs = np.nonzero(a[-12:].any(0))[0]; ax, ay = int(round((xs.min() + xs.max()) / 2.0)), 157
    px = np.zeros((FH * len(rows), FW * 6, 4), np.uint8); anims = {}
    for r, (nm, fs, fps) in enumerate(rows):
        for i, f in enumerate(fs): px[r * FH:r * FH + FH, i * FW:i * FW + FW] = f
        anims[nm] = {'y': r * FH, 'fw': FW, 'fh': FH, 'ax': ax, 'ay': ay, 'frames': len(fs), 'fps': fps, 'ledge': [False] * len(fs)}
    save(name, px, {'fw': FW, 'fh': FH, 'ax': ax, 'ay': ay, 'top': ay, 'portrait': True, 'anims': anims, 'art': 'ART-WANTED-157', 'door': door,
         'source': 'generated by the art desk (2026-12-27, REGINALD-VAIR-157 cutter handoff), cut by tools/hwhold-sheet.py'})


def main():
    items = hold(); sheet, tiles = IP.pack(items, width=256)
    save('drowhold_p1', sheet, {'_note': 'The drow\'s hold (tools/hwhold-sheet.py, art-wanted 146, the art desk, 2026-12-27). Each box is x,y,w,h,ax,ay, the anchor the top vertex of the piece\'s square. '
         'silk_x and silk_door_x hang along the square\'s back edge going down-right, silk_y and silk_door_y going down-left; bedroll_*, coil and lip_* lie flat; lip_x is a shaft\'s south edge, lip_y its east.',
         'fw': 64, 'fh': 32, 'ax': 32, 'ay': 0, 'prop': True, 'anims': {}, 'tiles': tiles, 'cells': {nm: {'foot': p['foot']} for nm, p in items},
         'source': 'generated by the art desk (2026-12-27, DROW-HOLD-146 cutter handoff), cut by tools/hwhold-sheet.py'})
    sif(); face('REGINALD', 'pt_reginald', 'hex:felt0'); face('VAIR', 'pt_vair', 'hex:vairseat')
    if sys.argv[1:] == ['check']: IP.check(items, fn='hwhold-check.png')


if __name__ == '__main__':
    main()
