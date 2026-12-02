"""DEEP16 pipeline 2 (generated art): the caves -- the art desk's CAVES-CUTTER-HANDOFFb (art-wanted section 110, paste 2), sorted to deep16/_src/caves/handoff/.

    python -I tools/caves-sheet.py [path to the unpacked delivery]      (writes deep16/art/cavefloor_p1, cavewall_p1, cavescenery_p1 .png/.json)
    python -I tools/caves-sheet.py check                                (also dev/visions/caves-check-<sheet>.png: each piece at 2x on its footprint)

Three sheets, one a page, each cell cut from the 1X page at its CAVES-PAGE-N-CELL-MAP.json `1x` rectangle (the 4X atlases and previews were read, not cut):
  cavefloor_p1    page 1: 64 floor diamonds of 16 families x 4 variants (CAVE-FLOOR the approved limestone, SLATE-FLOOR, SANDY-FLOOR, ROUGH-GROUND, DROP-EDGE-UL/UR/LR/LL,
                  DROP-OUT-T/R/B/L, DROP-IN-T/R/B/L). A floor's anchor is the diamond's TOP VERTEX (32,0) as hwfloor_p1's. THE DIAMOND IS THE HIGHWAY'S PHASE (the revision of
                  12-02: rows 2, 6 ... 62, 62 ... 2 wide -- NOT the open road's 1, 5 ... 63), so a cave floor and the highway's meet with no hole and no overlap; every mask is checked
                  against hwfloor_p1's own ROAD-X, pixel for pixel. The void of a DROP tile is opaque #0a0810, in the tile.
  cavewall_p1     page 2: 44 modules on 72 x 132: WALL-84 (10), STUB-09 (10, a full square of rock, the exposed top whole with 9 px of face below its front edge), LEDGE-20 (12) and
                  LEDGE-40 (12), each with three straights, two corners and one ramp a facing. EVERY cell's anchor is its `ground_anchor` (36,94): the TOP VERTEX of the 1 x 1 ground
                  square, the prop convention of roadside_p1/skstone_p1; the cell map's baseline origin, profile (X, Y, FRONT, BACK) and rise go in `cells`.
  cavescenery_p1  page 3: 14 stills on 72 x 104, anchor (36,72), the top vertex of the square: four stalagmites, two stalactites (ceiling-mounted), two cocoons, six web overlays.
Each cell is VERIFIED: the page's own pixels at the rectangle, the stated size, hard alpha, every opaque pixel ON the 64-colour palette (the count off it is printed; snapped to it
after, as the other cutters do), a floor the diamond with its 1,024 pixels, a stub's cap whole. Laid on no map: stock. A tile's name is the cell id in lower case, '-' to '_'.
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
ys, xs = np.mgrid[0:32, 0:64]
INSIDE = np.abs(xs + 0.5 - 32) / 32.0 + np.abs(ys + 0.5 - 16) / 16.0 <= 1.0 + 1e-6      # (the highway's diamond: highway-sheet.py's own mask)
PAGES = [('cavefloor_p1', 1, 'CAVES-PAGE-1-FLOORS-1X.png', 'floor'), ('cavewall_p1', 2, 'CAVES-PAGE-2-WALLS-AND-LEDGES-1X.png', 'wall'),
         ('cavescenery_p1', 3, 'CAVES-PAGE-3-SCENERY-1X.png', 'scenery')]
NOTES = {
    'floor': 'The caves\' floors (tools/caves-sheet.py, the art desk\'s CAVES-CUTTER-HANDOFFb page 1, art-wanted section 110 paste 2, 2026-12-02): 64 floor diamonds on the HIGHWAY\'s phase, each a box x,y,w,h and its anchor ax,ay (the top vertex, 32,0); four variants a family. X runs lower-right, Y lower-left; DROP-EDGE-<UL|UR|LR|LL> is rock on that grey side and void opposite; DROP-OUT-<point> rock at that screen corner; DROP-IN-<point> void at that corner. The void is opaque #0a0810. Walkability is the map\'s, not the mask\'s.',
    'wall': 'The caves\' rock walls, stubs and ledges (tools/caves-sheet.py, CAVES-CUTTER-HANDOFFb page 2, 2026-12-02): 44 modules on 72 x 132, each a box x,y,w,h and its anchor ax,ay = (36,94), the top vertex of its 1 x 1 ground square. `cells` names axis, rise, profile (X, Y, FRONT apex nearest the viewer, BACK apex farthest) and baseline origin. WALL-84 84 px faces; STUB-09 the full square of rock with its whole top and 9 px of face (the near-side stub); LEDGE-20 and LEDGE-40 the 20 and 40 px shelf faces and one ramp a facing.',
    'scenery': 'The caves\' scenery (tools/caves-sheet.py, CAVES-CUTTER-HANDOFFb page 3, 2026-12-02): 14 stills on 72 x 104, each a box x,y,w,h and its anchor ax,ay = (36,72), the top vertex of its square: stalagmites (ground), stalactites (ceiling mount), the cocoon whole and torn (same box), webs (sheet X/Y, floor, wall X/Y, burnt). `cells` names each piece\'s placement.'}


def tname(cid):
    return cid.lower().replace('-', '_')


def cut(src, page, png, kind):
    cm = json.load(open(os.path.join(src, 'production', 'CAVES-PAGE-%d-CELL-MAP.json' % page), encoding='utf-8'))['1x']
    pg = np.array(Image.open(os.path.join(src, 'production', png)).convert('RGBA'))
    items, cells, fails, notes, off, moved = [], {}, [], [], 0, 0
    for cid, c in cm.items():
        x, y, w, h = c['rect_xywh']
        img = pg[y:y + h, x:x + w].copy(); bad = []
        want = {'floor': (64, 32), 'wall': (72, 132), 'scenery': (72, 104)}[kind]
        if (w, h) != want: bad.append('size %dx%d' % (w, h))
        a = img[..., 3]
        if ((a > 0) & (a < 255)).any(): bad.append('soft alpha (%d px)' % int(((a > 0) & (a < 255)).sum()))
        solid = a > 0
        o = sum(1 for p in map(tuple, img[solid][:, :3]) if p not in PALSET); off += o
        if o: bad.append('%d px off the palette' % o)
        if kind == 'floor':
            if int((solid & ~INSIDE).sum()): bad.append('%d px outside the diamond' % int((solid & ~INSIDE).sum()))
            if int((solid != INSIDE).sum()): bad.append('mask differs from the highway diamond at %d px' % int((solid != INSIDE).sum()))
            if int(solid.sum()) != 1024: bad.append('%d opaque px, not 1024' % int(solid.sum()))
            ax, ay = 32, 0
        else:
            ax, ay = c['ground_anchor']
            if kind == 'wall' and cid.startswith('STUB-09'):
                top = solid[85:117, 4:68]                                   # (the cap's diamond: top vertex (36,85), 9 px above the ground anchor)
                miss = int((INSIDE & ~top).sum())
                if miss: bad.append('cap not whole: %d px of the exposed top transparent' % miss)
                cols = solid[85:, :]
                face = []
                for cx in range(4, 68):
                    col = np.where(INSIDE[:, cx - 4])[0]
                    if len(col):
                        below = 85 + col.max() + 1                           # (the cap's front edge in this column)
                        run = 0
                        while below + run < solid.shape[0] and solid[below + run, cx]: run += 1
                        face.append(run)
                if face and (min(face) != 9 or max(face) != 9): notes.append('%s: face under the front edge %d to %d px' % (cid, min(face), max(face)))
        if bad: fails.append('%s: %s' % (cid, '; '.join(bad)))
        sn = pix.snap(img[..., :3].astype(np.float32) / 255.0)
        g = np.zeros_like(img); g[solid, :3] = sn[solid]; g[solid, 3] = 255
        moved += int((solid & (g[..., :3] != img[..., :3]).any(-1)).sum())
        nm = tname(cid)
        meta = {'page': 'PAGE-%d' % page, 'id': cid, 'foot': c.get('footprint_squares', [1, 1])}
        for k in ('axis', 'rise_px', 'profile', 'baseline_origin', 'placement', 'art_rect'):
            if k in c: meta[k] = c[k]
        items.append((nm, dict(g=g, ax=int(ax), ay=int(ay), foot=list(meta['foot']))))
        cells[nm] = meta
    return items, cells, fails, notes, off, moved


def main():
    args = [a for a in sys.argv[1:] if a != 'check']
    src = args[0] if args else os.path.join(pix.SRC, 'caves', 'handoff')
    ref = None
    for name, page, png, kind in PAGES:
        items, cells, fails, notes, off, moved = cut(src, page, png, kind)
        sheet, tiles = IP.pack(items, width=1024)
        Image.fromarray(sheet, 'RGBA').save(os.path.join(pix.ART, name + '.png'), optimize=True)
        fw, fh = {'floor': (64, 64), 'wall': (72, 132), 'scenery': (72, 104)}[kind]
        meta = {'_note': NOTES[kind], 'image': 'art/%s.png' % name, 'fw': fw, 'fh': fh, 'ax': fw // 2, 'ay': 48 if kind == 'floor' else items[0][1]['ay'], 'prop': True, 'anims': {},
                'tiles': tiles, 'cells': cells,
                'source': 'generated by the art desk (2026-12-02, CAVES-CUTTER-HANDOFFb: deep16/_src/caves/handoff), cut by tools/caves-sheet.py'}
        with open(os.path.join(pix.ART, name + '.json'), 'w', encoding='utf-8') as fh_:
            json.dump(meta, fh_, indent=1)
        print('%s: %d cells, %d VERIFIED, %d px off the palette, %d moved by the snap; %d x %d' % (name, len(items), len(items) - len(fails), off, moved, sheet.shape[1], sheet.shape[0]))
        for f in fails: print('  FAIL', f)
        for n_ in notes: print('  note', n_)
        if kind == 'floor':   # the highway reference: hwfloor_p1's road_x1 mask, pixel for pixel
            hw = json.load(open(os.path.join(pix.ART, 'hwfloor_p1.json'), encoding='utf-8'))['tiles']['road_x1'].split(',')
            hx, hy, hw_, hh = [int(v) for v in hw[:4]]
            hs = np.array(Image.open(os.path.join(pix.ART, 'hwfloor_p1.png')).convert('RGBA'))[hy:hy + hh, hx:hx + hw_, 3] > 0
            print('  highway ROAD-X1 mask == every cave floor mask:', all(((p['g'][..., 3] > 0) == hs).all() for n_, p in items))
        if 'check' in sys.argv[1:]: IP.check(items, 'caves-check-%s.png' % name)


if __name__ == '__main__':
    main()
