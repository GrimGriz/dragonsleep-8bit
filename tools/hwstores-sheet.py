"""DEEP16 pipeline 2 (generated art): the lamp stations' stores -- art-wanted section 125, the art desk's GUDRUN-125-PAGE-1-CHANDLERY and
GUDRUN-125-PAGE-2-BONDED-STORE-AND-RUG (2026-12-10) -> deep16/art/hwstores_p1.png/.json, one stock sheet of 25 named pieces.

    python -I tools/hwstores-sheet.py [dir holding the two unpacked zips: chandlery/ and bonded/]   (writes the sheet)
    python -I tools/hwstores-sheet.py lay <dir>        (test lays: each cell on a floor diamond at 1x and 3x, into <dir>)

The two zips are cutter handoffs (CELL-MAP.csv, ATLAS-1X.png, CELLS-1X/, CUTTER-NOTES.md), unpacked to a scratch folder: chandlery/ = Second Lamp's
chandlery, 18 cells of 96 x 92, anchor (48,56) the TOP vertex of the 1 x 1 square (world steps X +32,+16 and Y -32,+16): SHELF-X-1/2 and SHELF-Y-1/2 (the
stock shelf, wall edge X / Y), STUB-X-1/2 and STUB-Y-1/2 (the knee-low cut of each, same anchor), ROPE-COIL, OIL-FLASKS-3, TORCH-BUNDLE, HOODED-LANTERN,
DRIED-HERBS (counter overlays: the anchor on the counter's working surface), TALLOW-FULL, TALLOW-DEPLETED (one square), WHEELS-LEAN-X, WHEELS-LEAN-Y, WHEEL-FLAT
(one square each); bonded/ = Third Lamp's bonded store and the goblins' rug, 7 cells of 160 x 128, anchor (80,52) the top vertex of the origin square:
BONDED-CRATE-LOW, -TALL (1 x 1), BONDED-STACK-X (2 x 1 down-right), BONDED-STACK-Y (1 x 2 down-left), RUG-CLOSED, RUG-HALF-ASIDE, RUG-HOLE-ALONE (one shared 2 x 2
registration -- the hole's opaque pixels equal in the exposed states and covered by the closed rug). A tile's name is the cell's in lower case, '-' to '_'.
Each cell is cut from the atlas at the CELL-MAP's rectangle (checked equal to CELLS-1X/<name>.png), snapped to the 64 colours, hard alpha, trimmed to its
opaque box with its anchor moved by the trim. STOCK: laid nowhere (Second and Third Lamp are not built; the rug is the breach camp's).
"""
import os, sys, csv, json
import importlib.util
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def _load(name, path):
    spec = importlib.util.spec_from_file_location(name, path); mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    return mod
IP = _load('innprops', os.path.join(ROOT, 'tools', 'innprops-sheet.py'))
pix = IP.pix
PALSET = {tuple(int(v) for v in c) for c in pix.PAL_RGB}
NAME = 'hwstores_p1'
DEF = os.environ.get('HWSTORES_SRC', os.path.join(os.environ.get('TEMP', '.'), 'hwstores-src'))
FOOT = {'BONDED-STACK-X': (2, 1), 'BONDED-STACK-Y': (1, 2), 'RUG-CLOSED': (2, 2), 'RUG-HALF-ASIDE': (2, 2), 'RUG-HOLE-ALONE': (2, 2)}
NOTE = ('Second and Third Lamp\'s stores and the goblins\' rug (tools/hwstores-sheet.py, art-wanted 125 pastes 1-2, the art desk\'s GUDRUN-125 chandlery and bonded-store zips, 2026-12-10): '
        '25 stock pieces, each a box x,y,w,h,ax,ay trimmed to its opaque pixels with the anchor moved to match. The anchor is the TOP vertex of the piece\'s first square '
        '(world steps X +32,+16, Y -32,+16). Chandlery (was 96 x 92, anchor 48,56): shelf_x_1/2 and shelf_y_1/2 (stock shelf, wall edge X / Y, 1 square), stub_x_1/2 and stub_y_1/2 '
        '(the same knee-low), counter overlays rope_coil, oil_flasks_3, torch_bundle, hooded_lantern, dried_herbs (the anchor on the counter\'s working surface), tallow_full / '
        'tallow_depleted, wheels_lean_x / wheels_lean_y / wheel_flat (1 square). Bonded store (was 160 x 128, anchor 80,52): bonded_crate_low / _tall (1 square), bonded_stack_x '
        '(2 x 1 down-right), bonded_stack_y (1 x 2 down-left; each crate front carries the lead seal and the burned chevron-and-dot bond mark). The rug: rug_closed, rug_half_aside, '
        'rug_hole_alone share one 2 x 2 registration, one anchor -- the hole is covered by the closed rug and equal in the exposed states. Lighting and passability are the engine\'s.')


def cut(src):
    items, cells, rep = [], {}, []
    for sub in ('chandlery', 'bonded'):
        d = os.path.join(src, sub)
        rows = list(csv.DictReader(open(os.path.join(d, 'CELL-MAP.csv'), encoding='utf-8-sig')))
        at = np.array(Image.open(os.path.join(d, 'ATLAS-1X.png')).convert('RGBA'))
        for r in rows:
            nm = r['cell']; x, y, w, h = (int(r[k]) for k in ('atlas_x', 'atlas_y', 'width', 'height'))
            img = at[y:y + h, x:x + w].copy(); bad = []
            cf = np.array(Image.open(os.path.join(d, r['cell_png'])).convert('RGBA'))
            oa, ob = img[..., 3] > 0, cf[..., 3] > 0
            if not (img.shape == cf.shape and (oa == ob).all() and (img[..., :3][oa] == cf[..., :3][oa]).all()): bad.append('atlas differs from its CELLS-1X png')
            a = img[..., 3]; solid = a > 0
            if ((a > 0) & (a < 255)).any(): bad.append('soft alpha')
            off = sum(1 for p in map(tuple, img[solid][:, :3]) if p not in PALSET)
            sn = pix.snap(img[..., :3].astype(np.float32) / 255.0)
            g = np.zeros_like(img); g[solid, :3] = sn[solid]; g[solid, 3] = 255
            moved = int((solid & (g[..., :3] != img[..., :3]).any(-1)).sum())
            ys, xs = np.nonzero(solid); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
            g = g[y0:y1, x0:x1]
            # see-through inside a piece: an enclosed transparent pocket (a hole in the drawing), not the rug's own hole (that is drawn dark)
            sol = g[..., 3] > 0
            filled = ndimage.binary_fill_holes(sol); pocket = int((filled & ~sol).sum())
            if pocket:   # a clear pixel inside the drawing is filled from its nearest opaque neighbour (counted in the report)
                idx = ndimage.distance_transform_edt(~sol, return_distances=False, return_indices=True)
                hole = filled & ~sol; g[hole] = g[idx[0][hole], idx[1][hole]]; g[hole, 3] = 255
            lab, n = ndimage.label(sol, structure=np.ones((3, 3)))
            ax, ay = int(r['anchor_x']) - int(x0), int(r['anchor_y']) - int(y0)
            t = nm.lower().replace('-', '_')
            items.append((t, dict(g=g, ax=ax, ay=ay, foot=list(FOOT.get(nm, (1, 1))))))
            cells[t] = {'id': nm, 'foot': list(FOOT.get(nm, (1, 1))), 'was': [w, h, int(r['anchor_x']), int(r['anchor_y'])], 'use': r['footprint']}
            rep.append((t, g.shape[1], g.shape[0], ax, ay, off, moved, pocket, n, bad))
    return items, cells, rep


def main():
    args = [a for a in sys.argv[1:] if a != 'lay']
    lay_dir = None
    if 'lay' in sys.argv[1:]: lay_dir = args.pop() if args else os.path.join(ROOT, 'dev', 'visions')
    src = args[0] if args else DEF
    items, cells, rep = cut(src)
    sheet, tiles = IP.pack(items, width=512)
    Image.fromarray(sheet, 'RGBA').save(os.path.join(pix.ART, NAME + '.png'), optimize=True)
    meta = {'_note': NOTE, 'image': 'art/%s.png' % NAME, 'fw': 96, 'fh': 92, 'ax': 48, 'ay': 56, 'prop': True, 'anims': {}, 'tiles': tiles, 'cells': cells,
            'source': 'generated by the art desk (2026-12-10, GUDRUN-125-PAGE-1-CHANDLERY and PAGE-2-BONDED-STORE-AND-RUG), cut by tools/hwstores-sheet.py'}
    with open(os.path.join(pix.ART, NAME + '.json'), 'w', encoding='utf-8') as fh: json.dump(meta, fh, indent=1)
    print('%s: %d cells, %d x %d' % (NAME, len(items), sheet.shape[1], sheet.shape[0]))
    for t, w, h, ax, ay, off, moved, pocket, n, bad in rep:
        print('  %-18s %3d x %3d  anchor %3d,%3d  off-palette %d  snap-moved %d  enclosed-clear %d  blobs %d %s' % (t, w, h, ax, ay, off, moved, pocket, n, ('FAIL ' + '; '.join(bad)) if bad else ''))
    if lay_dir: lay(lay_dir)


def lay(out_dir):
    os.makedirs(out_dir, exist_ok=True)
    m = json.load(open(os.path.join(pix.ART, NAME + '.json'), encoding='utf-8')); im = Image.open(os.path.join(pix.ART, NAME + '.png')).convert('RGBA')
    cells = []
    for t, s in m['tiles'].items():
        b = [int(v) for v in s.split(' ')[0].split(',')]
        crop = im.crop((b[0], b[1], b[0] + b[2], b[1] + b[3])); fa, fb = m['cells'][t]['foot']
        W = max(b[2], 32 * (fa + fb)) + 80; H = b[3] + 80
        cv = Image.new('RGBA', (W, H), (92, 88, 84, 255)); d = ImageDraw.Draw(cv)
        ox, oy = 40 + b[4] + (W - 80 - b[2]) // 2 * 0 + 32 * fb * 0, 40 + b[5]
        ox = W // 2 + (fb - fa) * 0  # origin square's top vertex (the anchor), centred; a (fa x fb) block spreads to both sides
        ox = 40 + max(b[4], 32 * fb)
        for i in range(fa):
            for j in range(fb):
                tx, ty = ox + (i - j) * 32, oy + (i + j) * 16
                d.polygon([(tx, ty), (tx + 32, ty + 16), (tx, ty + 32), (tx - 32, ty + 16)], outline=(230, 220, 120, 255), fill=(110, 104, 98, 255))
        cv.alpha_composite(crop, (ox - b[4], oy - b[5]))
        d.line([(ox - 3, oy), (ox + 3, oy)], fill=(255, 60, 60, 255))
        cells.append((t, cv))
    for scale, fn in ((1, 'hwstores-lay-1x.png'), (3, 'hwstores-lay-3x.png')):
        W = 1500 if scale == 1 else 1800; x = y = rowh = 0; pos = []
        for t, c in cells:
            c2 = c.resize((c.width * scale, c.height * scale), Image.NEAREST)
            if x + c2.width > W: x, y, rowh = 0, y + rowh + 4, 0
            pos.append((c2, x, y, t)); x += c2.width + 4; rowh = max(rowh, c2.height)
        out = Image.new('RGBA', (W, y + rowh), (30, 30, 30, 255)); dd = ImageDraw.Draw(out)
        for c2, px, py, t in pos: out.alpha_composite(c2, (px, py)); dd.text((px + 3, py + 2), t, fill=(255, 255, 255, 255))
        out.save(os.path.join(out_dir, fn))
    print('lay:', out_dir)


if __name__ == '__main__':
    main()
