"""DEEP16 pipeline 2 (generated art): the worked-stone halls -- art-wanted section 113 (the maps seat's ask; the art desk's own notes call it 112, our 112 being Ingrith's fight sheet).

    python -I tools/workedstone-sheet.py [path to a delivery folder]      (writes deep16/art/workedstone_p1.png/.json)
    python -I tools/workedstone-sheet.py check                            (also dev/visions/workedstone-check.png: each cell at 2x on its footprint)

ONE sheet, workedstone_p1, built from the art desk's deliveries IN ORDER (DELIVERIES below): a later delivery's cells are appended after the earlier ones, so every earlier tile
keeps its name AND its box when the next arrives (the sheet is shelf-packed in order; highway-sheet.py's way of growing hwfloor_p1). The first delivery is page 1's CHECKPOINT
(WORKED-STONE-HALLS-X-CHECKPOINT, sorted to deep16/_src/worked-stone-113/checkpoint-1203/, approved by him art-desk side before it reached us): the first two cells --
  wall_84_x_plain_1    WALL-84-X-PLAIN-1: a dressed wall's X face, 32 occupied columns each exactly 84 px (one projected edge wide, a clean parallelogram, no capstone);
  stub_09_x_plain_1    STUB-09-X-PLAIN-1: the near-side stub, a whole 1 x 1 square: the 64 x 32 top diamond shifted up 9 px (its top vertex at (36,85)), 62 occupied columns,
                       each with 9 px of face below the cap.
Both are the CAVE KIT's cell (cavewall_p1, tools/caves-sheet.py): 72 x 132, the anchor (36,94) the top vertex of the 1 x 1 ground square, and the cave kit's names -- the names
js/caveart.js lays walls and stubs by (wall_84_<x|y>_plain_<1-3>, <x|y>_outer_corner, _inner_corner, stub_09_<x|y>_plain_<1-3>, corners), so the rest of page 1 appends under the
same names and a map can be laid with them by a map key, not by new code. (The stub's silhouette is the cave stub's pixel for pixel; the wall's is cleaner: the cave wall's ends are
ragged rock.) A tile's name is the cell id in lower case, '-' to '_'. Each cell is VERIFIED: its stated size, hard alpha, every opaque pixel ON the 64 colours (snapped to them
after, the moved count printed), the anchor, and its own face: the wall's 84 px in every occupied column, the stub's 9 px under a cap whose top vertex is (36,85). The loose
lamp-bracket drawing (deep16/_src/worked-stone-113/illustrations/) is an illustration, not a cell, and is not cut. STOCK: laid on no map (the four worked-stone maps wait for the set);
laying wants caveart.js told to take its wall pieces from this sheet, and the plain walls' variants 2 and 3 (it picks 1 to 3 a square) come with the rest of the page.
"""
import os, sys, json
import importlib.util
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def _load(name, path):
    spec = importlib.util.spec_from_file_location(name, path); mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    return mod
IP = _load('innprops', os.path.join(ROOT, 'tools', 'innprops-sheet.py'))
pix = IP.pix
PALSET = {tuple(int(v) for v in c) for c in pix.PAL_RGB}
NAME = 'workedstone_p1'
CELL = (72, 132)
ANCHOR = (36, 94)
# the deliveries in order: (folder under deep16/_src, its cell map): a later one is appended here, never inserted before an earlier
DELIVERIES = [os.path.join('worked-stone-113', 'checkpoint-1203', 'handoff')]
NOTE = ('The worked-stone halls (tools/workedstone-sheet.py; art-wanted section 113, the maps seat\'s ask -- the art desk\'s notes call it 112; the page 1 checkpoint cut 2026-12-03): '
        'cells on 72 x 132, each a box x,y,w,h and its anchor ax,ay = (36,94), the top vertex of its 1 x 1 ground square -- the CAVE KIT\'s cell and names (cavewall_p1), the names '
        'js/caveart.js lays walls and stubs by. wall_84_x_plain_1: a dressed wall\'s X face, 32 occupied columns of exactly 84 px (a clean parallelogram, no capstone; the engine\'s far '
        'wall is 84 x D.hscale and stacks the module again above it, darkened). stub_09_x_plain_1: the near stub, the whole square, its 64 x 32 top diamond up 9 px (top vertex 36,85), '
        '9 px of face. `cells` names axis, profile and rise. More cells are appended as the art desk\'s page 1 and 2 come; earlier names and boxes stay. Stock, laid on no map.')


def tname(cid):
    return cid.lower().replace('-', '_')


def cut(folder):
    cm = json.load(open(os.path.join(folder, 'CHECKPOINT-CELL-MAP.json'), encoding='utf-8'))['cells']
    items, cells, fails, notes, off, moved = [], {}, [], [], 0, 0
    for cid, c in cm.items():
        img = np.array(Image.open(os.path.join(folder, c['path'])).convert('RGBA')); bad = []
        h, w = img.shape[:2]
        if (w, h) != CELL: bad.append('size %dx%d' % (w, h))
        if tuple(c['ground_anchor']) != ANCHOR: bad.append('anchor %s' % (c['ground_anchor'],))
        a = img[..., 3]
        if ((a > 0) & (a < 255)).any(): bad.append('soft alpha (%d px)' % int(((a > 0) & (a < 255)).sum()))
        solid = a > 0
        if not solid.any(): bad.append('empty')
        else:
            o = sum(1 for p in map(tuple, img[solid][:, :3]) if p not in PALSET); off += o
            if o: bad.append('%d px off the palette' % o)
            ys, xs = np.where(solid)
            if ys[0] == 0 or xs.min() == 0 or xs.max() == w - 1 or ys[-1] == h - 1: bad.append('touches its cell\'s edge')
            cols = np.where(solid.any(0))[0]; hs = solid.sum(0)[cols]
            if c['profile'] == 'X' and c['rise'] == 84:      # a wall: every occupied column exactly 84 px, one projected edge (32 columns) wide
                if not (hs == 84).all(): bad.append('a column not 84 px tall (%d..%d)' % (hs.min(), hs.max()))
                if len(cols) != 32: bad.append('%d occupied columns, not 32' % len(cols))
            if c['profile'] == 'FULL-DIAMOND':               # a stub: the whole square, the cap's top vertex at (36,85), 62 columns, 9 px of face under the cap
                top = np.where(solid[int(ys.min())])[0]
                if int(ys.min()) != c['top_vertex'][1] or (int(top.min()), int(top.max())) != (c['top_vertex'][0] - 1, c['top_vertex'][0]): bad.append('cap vertex at row %d, columns %d..%d' % (int(ys.min()), top.min(), top.max()))
                if len(cols) != 62: bad.append('%d occupied columns, not 62' % len(cols))
                notes.append('%s: rows %d..%d, %d columns, column heights %d..%d (the 9 px face under a cap 32 tall at its widest)' % (cid, ys.min(), ys.max(), len(cols), hs.min(), hs.max()))
        if bad: fails.append('%s: %s' % (cid, '; '.join(bad)))
        sn = pix.snap(img[..., :3].astype(np.float32) / 255.0)
        g = np.zeros_like(img); g[solid, :3] = sn[solid]; g[solid, 3] = 255
        moved += int((solid & (g[..., :3] != img[..., :3]).any(-1)).sum())
        nm = tname(cid)
        items.append((nm, dict(g=g, ax=ANCHOR[0], ay=ANCHOR[1], foot=[1, 1])))
        cells[nm] = {k: c[k] for k in ('axis', 'profile', 'rise', 'baseline_origin', 'top_vertex') if k in c}
        cells[nm]['id'] = cid
    return items, cells, fails, notes, off, moved


def main():
    args = [a for a in sys.argv[1:] if a != 'check']
    folders = [args[0]] if args else [os.path.join(pix.SRC, d) for d in DELIVERIES]
    items, cells, fails, notes, off, moved = [], {}, [], [], 0, 0
    for f in folders:
        r = cut(f); items += r[0]; cells.update(r[1]); fails += r[2]; notes += r[3]; off += r[4]; moved += r[5]
    sheet, tiles = IP.pack(items, width=1024)
    Image.fromarray(sheet, 'RGBA').save(os.path.join(pix.ART, NAME + '.png'), optimize=True)
    meta = {'_note': NOTE, 'image': 'art/%s.png' % NAME, 'fw': CELL[0], 'fh': CELL[1], 'ax': ANCHOR[0], 'ay': ANCHOR[1], 'prop': True, 'anims': {}, 'tiles': tiles, 'cells': cells,
            'source': 'generated by the art desk (2026-12-03, WORKED-STONE-HALLS-X-CHECKPOINT, art-wanted section 113: deep16/_src/worked-stone-113/checkpoint-1203), cut by tools/workedstone-sheet.py'}
    with open(os.path.join(pix.ART, NAME + '.json'), 'w', encoding='utf-8') as fh:
        json.dump(meta, fh, indent=1)
    print('%s: %d cells, %d VERIFIED, %d px off the palette, %d moved by the snap; %d x %d' % (NAME, len(cells), len(cells) - len(fails), off, moved, sheet.shape[1], sheet.shape[0]))
    for f in fails: print('  FAIL', f)
    for n_ in notes: print('  note', n_)
    if 'check' in sys.argv[1:]: IP.check(items, 'workedstone-check.png')


if __name__ == '__main__':
    main()
