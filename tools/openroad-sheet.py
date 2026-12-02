"""DEEP16 pipeline 2 (generated art): the open road -- the art desk's OPEN-ROAD-110 handoff (art-wanted section 110, paste 1), sorted to deep16/_src/open-road-110/.

    python -I tools/openroad-sheet.py [path to the unpacked delivery]

Two sheets in deep16/art/:
  roadfloor_p1  page 1, the ground: 92 floor diamonds (dirt road, ruts and their turns, grass, rough grass, bare earth, verge sides and corners), four variants a
                family, cut by the native_atlas rectangles of OPEN-ROAD-PAGE-1-CELL-MAP.json. Shape as hwfloor_p1: a floor's anchor the top vertex (32,0).
  roadside_p1   page 2, the roadside: 72 sprites on a 72 x 96 canvas (bank, hedge, wall, fence, milestone; each in X and Y, full and LOW), cut by its native_atlas
                rectangles. EVERY cell's anchor is (36,52): the TOP VERTEX of its 1 x 1 ground square, the art desk's own `cell_anchor_px` -- the prop convention of
                skstone_p1/skcart_p1 (a prop's anchor is the top vertex of its footprint), not the wall modules' "face's foot at its run-start": these pieces are
                registered to their square (a straight piece sits on the far half for a full one, the near half for a LOW one -- the art carries that, the map names it
                in `cells`), so the engine places one by its tile and the sprite stands where it was drawn.
Each cell is VERIFIED: the page's own pixels at the rectangle, the stated size, hard alpha, every opaque pixel ON the 64-colour palette (the count off it is printed;
snapped to it after, as the other cutters do), a floor the diamond with no pixel outside it. A tile's name is the cell id in lower case, '-' to '_'.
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
SRC = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(ROOT))) if '.claude' in ROOT.split(os.sep) else ROOT, 'deep16', '_src')
if not os.path.isdir(os.path.join(SRC, 'open-road-110')): SRC = pix.SRC
PALSET = {tuple(int(v) for v in c) for c in pix.PAL_RGB}
ys, xs = np.mgrid[0:32, 0:64]
# THE DIAMOND THIS ART USES is phased one pixel off the Solskaft/highway floors' (rows 2,6,..62,62,..2 wide, centred on x 31.5-32): its rows are 1,5,..61,63,59,..3 wide,
# the top vertex a single pixel at x 32 and the widest row (63) the 17th. It tiles with itself with no hole and no overlap (checked laid 8 x 8) but NOT edge to edge with
# the others (a 1-pixel hole or overlap along a boundary where the two meet): reported, not corrected -- a re-phase is the art desk's or a later cut's.
INSIDE = np.zeros((32, 64), bool)
for _r in range(32):
    _w = 1 + 4 * _r if _r < 16 else 63 - 4 * (_r - 16)
    _x0 = 32 - 2 * _r if _r < 16 else 1 + 2 * (_r - 16)
    INSIDE[_r, _x0:_x0 + _w] = True


def tname(cid):
    return cid.lower().replace('-', '_')


def cut(src, page, png, floor):
    cm = json.load(open(os.path.join(src, 'production', 'OPEN-ROAD-PAGE-%d-CELL-MAP.json' % page), encoding='utf-8'))
    pg = np.array(Image.open(os.path.join(src, 'production', png)).convert('RGBA'))
    items, cells, fails, off, moved = [], {}, [], 0, 0
    for cid, c in cm['native_atlas'].items():
        x, y, w, h = c['rect']
        img = pg[y:y + h, x:x + w].copy(); bad = []
        if floor and (w, h) != (64, 32): bad.append('size %dx%d' % (w, h))
        if not floor and (w, h) != (72, 96): bad.append('size %dx%d' % (w, h))
        a = img[..., 3]
        if ((a > 0) & (a < 255)).any(): bad.append('soft alpha (%d px)' % int(((a > 0) & (a < 255)).sum()))
        solid = a > 0
        o = sum(1 for p in map(tuple, img[solid][:, :3]) if p not in PALSET); off += o
        if o: bad.append('%d px off the palette' % o)
        if floor:
            n = int(solid.sum())
            if int((solid & ~INSIDE).sum()): bad.append('%d px outside the diamond' % int((solid & ~INSIDE).sum()))
            if n != 1024: bad.append('%d opaque px, not 1024' % n)
        if bad: fails.append('%s: %s' % (cid, '; '.join(bad)))
        sn = pix.snap(img[..., :3].astype(np.float32) / 255.0)
        g = np.zeros_like(img); g[solid, :3] = sn[solid]; g[solid, 3] = 255
        moved += int((solid & (g[..., :3] != img[..., :3]).any(-1)).sum())
        nm = tname(cid)
        if floor: ax, ay = 32, 0; meta = {'page': 'PAGE-1-GROUND', 'id': cid, 'foot': [1, 1], 'wall': None}
        else:
            ax, ay = c['cell_anchor_px']
            meta = {'page': 'PAGE-2-ROADSIDE', 'id': cid, 'foot': c.get('footprint_world_squares', [1, 1]), 'facing': c.get('facing'), 'low': c.get('variant') == 'near-low',
                    'profile': c.get('profile'), 'baseline_origin': c.get('baseline_origin_px'), 'rise_px': c.get('max_rise_px'), 'wall': c.get('nominal_max_rise_px')}
        items.append((nm, dict(g=g, ax=int(ax), ay=int(ay), foot=list(meta['foot']))))
        cells[nm] = meta
    return items, cells, fails, off, moved


def main():
    args = [a for a in sys.argv[1:] if a != 'check']
    src = args[0] if args else os.path.join(SRC, 'open-road-110')
    for name, page, png, floor, fw, fh, note in [
            ('roadfloor_p1', 1, 'OPEN-ROAD-PAGE-1-GROUND-1X.png', True, 64, 64,
             'The open road\'s ground (tools/openroad-sheet.py, the art desk\'s OPEN-ROAD-110 page 1, art-wanted section 110, 2026-12-02): 92 floor diamonds, each a box x,y,w,h and its anchor ax,ay (the top vertex, 32,0); four variants a family. X runs lower-right, Y lower-left; RUTS-TURN-<point> joins the two sides touching that vertex; VERGE-EDGE-<side> is grass on that side; VERGE-OUT-<point> a grass corner there; VERGE-IN-<point> an earth corner there.'),
            ('roadside_p1', 2, 'OPEN-ROAD-PAGE-2-ROADSIDE-1X.png', False, 72, 96,
             'The open road\'s roadside (tools/openroad-sheet.py, OPEN-ROAD-110 page 2, 2026-12-02): 72 sprites on 72 x 96, each a box x,y,w,h and its anchor ax,ay = (36,52), the top vertex of its 1 x 1 square; bank, hedge, wall, fence, milestone, each X and Y, full and LOW (the near side). `cells` names facing, low, profile, baseline origin and rise.')]:
        items, cells, fails, off, moved = cut(src, page, png, floor)
        sheet, tiles = IP.pack(items, width=1024)
        Image.fromarray(sheet, 'RGBA').save(os.path.join(pix.ART, name + '.png'), optimize=True)
        meta = {'_note': note, 'image': 'art/%s.png' % name, 'fw': fw, 'fh': fh, 'ax': fw // 2, 'ay': 48 if floor else 52, 'prop': True, 'anims': {}, 'tiles': tiles,
                'cells': cells, 'source': 'generated by the art desk (2026-12-02, OPEN-ROAD-110-CUTTER-HANDOFF: deep16/_src/open-road-110), cut by tools/openroad-sheet.py'}
        with open(os.path.join(pix.ART, name + '.json'), 'w', encoding='utf-8') as fh_:
            json.dump(meta, fh_, indent=1)
        print('%s: %d cells, %d VERIFIED, %d px off the palette, %d moved by the snap; %d x %d' % (name, len(items), len(items) - len(fails), off, moved, sheet.shape[1], sheet.shape[0]))
        for f in fails: print('  FAIL', f)
        if 'check' in sys.argv[1:]: IP.check(items, 'openroad-check-%s.png' % name)


if __name__ == '__main__':
    main()
