"""DEEP16 pipeline 2 (generated art): the highway to Deepholm's floor -- the art desk's redraw of art-wanted section 108, paste 1 (HIGHWAY-108-FLOOR-CUTTER-HANDOFF,
2026-12-02), sorted to deep16/_src/highway-108/. The first try (two script-drawn pages) was refused and sits in its superseded/.

    python -I tools/highway-sheet.py [path to the unpacked delivery]      (`check` also writes dev/visions/highway-check.png: every cell on the floor's grey)

CELL-MAP.csv names every cell's crop (zero-based top-left, 64 x 32 at scale 1). Each of the native cells is VERIFIED before it goes on the sheet:
  - it is the page's own pixels at that crop, 64 x 32, its alpha hard (0 or 255);
  - it is the full diamond: exactly 1,024 opaque pixels (the README's count), every one inside the 2:1 diamond;
then snapped to the game's 64 colours (tools/pixelate.py snap; the count of pixels it moved is printed).

One sheet, deep16/art/hwfloor_p1 (.png and .json), shaped as skcart_p1's: `tiles` name -> "x,y,w,h,ax,ay" with the anchor the diamond's TOP vertex (32,0), the
Solskaft floors' own; `cells` names each tile's page, id and what the cutter notes say of its side. A tile's name is its label in lower case, '-' to '_'
(ROAD-X1 -> road_x1, EDGE-UR3 -> edge_ur3). Floors only, no walls: nothing here rises above the diamond.
"""
import os, sys, csv, json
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
if not os.path.isdir(os.path.join(SRC, 'highway-108')): SRC = pix.SRC
NAME = 'hwfloor_p1'
PAGES = {'PAGE-1-CARVED-ROAD': 'pages/HIGHWAY-PAGE-1-CARVED-ROAD-1X.png', 'PAGE-2-BLACK-WATER-AND-MADE-ROAD': 'pages/HIGHWAY-PAGE-2-BLACK-WATER-AND-MADE-ROAD-1X.png',
         'PAGE-3-NEW-TRANSITIONS': 'pages/HIGHWAY-PAGE-3-NEW-TRANSITIONS-1X.png'}   # (page 3, the revision's 84 transitions, 12-02)
DEFAULT = os.path.join('highway-108', 'revision-1202')   # cut by default: the revision (the 116 names redrawn + 84 new); the first delivery is highway-108/ itself

# which side of the cell each family's edge lies on (the cutter notes): EDGE-<side> the screen side where raw cavern meets dressed floor; OUT-<pt> the dressed
# quadrant at that point; IN-<pt> the raw quadrant at that point; DROP-<side> the exposed water side; COR-<pt> where two exposed sides meet
FAMILY = {'PAVE-EDGE': 'made road, water exposed on the named side', 'PAVE-OUT': 'made road quadrant at the named point, water round it',
          'PAVE-IN': 'made road with the water quadrant at the named point', 'CAVE-WATER': 'raw cavern, water on the named side',
          'EDGE-WATER': 'dressed granite, water on the named side', 'JOIN-Y': 'carved (negative Y, upper-right) to paved (positive Y, lower-left)',
          'ROAD': 'dressed road, X toward lower-right / Y toward lower-left', 'EDGE': 'raw cavern on the named screen side', 'OUT': 'dressed quadrant at the named point',
          'IN': 'raw quadrant at the named point', 'RAW': 'raw cavern', 'BLOCK': 'causeway block', 'DROP': 'water exposed on the named side',
          'COR': 'water exposed on the two sides meeting at the named point', 'WATER': 'black water', 'PAVE': 'made road', 'JOIN': 'carved (negative X) to paved (positive X)'}


def tname(label):
    return label.lower().replace('-', '_')


def main():
    args = [a for a in sys.argv[1:] if a != 'check']
    src = args[0] if args else os.path.join(SRC, DEFAULT)
    rows = [r for r in csv.DictReader(open(os.path.join(src, 'CELL-MAP.csv'), encoding='utf-8')) if r['scale'] == '1']
    imgs = {p: np.array(Image.open(os.path.join(src, f)).convert('RGBA')) for p, f in PAGES.items()}
    ys, xs = np.mgrid[0:32, 0:64]
    inside = np.abs(xs + 0.5 - 32) / 32.0 + np.abs(ys + 0.5 - 16) / 16.0 <= 1.0 + 1e-6
    items, cells, fails, moved, seen = [], {}, [], 0, set()
    for r in rows:
        x, y, w, h = int(r['x']), int(r['y']), int(r['width']), int(r['height'])
        img = imgs[r['page']][y:y + h, x:x + w].copy(); lab = r['label']; bad = []
        if (w, h) != (64, 32): bad.append('size %dx%d' % (w, h))
        a = img[..., 3]
        if ((a > 0) & (a < 255)).any(): bad.append('soft alpha (%d px)' % int(((a > 0) & (a < 255)).sum()))
        n = int((a > 0).sum())
        if n != 1024: bad.append('%d opaque px, not 1024' % n)
        out = int(((a > 0) & ~inside).sum()); hole = int(((a == 0) & inside).sum())
        if out: bad.append('%d px outside the diamond' % out)
        if hole: bad.append('%d transparent px inside the diamond' % hole)
        if bad: fails.append('%s: %s' % (lab, '; '.join(bad)))
        nm = tname(lab)
        assert nm not in seen, nm; seen.add(nm)
        sn = pix.snap(img[..., :3].astype(np.float32) / 255.0)
        solid = a >= 128
        g = np.zeros_like(img); g[solid, :3] = sn[solid]; g[solid, 3] = 255
        moved += int((solid & (g[..., :3] != img[..., :3]).any(-1)).sum())
        items.append((nm, dict(g=g, ax=32, ay=0, foot=[1, 1])))
        base = ''.join(c for c in lab if not c.isdigit())
        fam = next((k for k in sorted(FAMILY, key=len, reverse=True) if base == k or base.startswith(k + '-')), base.split('-')[0])
        cells[nm] = {'page': r['page'], 'id': lab, 'foot': [1, 1], 'facing': FAMILY.get(fam, ''), 'wall': None, 'geometry': None, 'variant': lab[-1]}
    sheet, tiles = IP.pack(items, width=1024)
    Image.fromarray(sheet, 'RGBA').save(os.path.join(pix.ART, NAME + '.png'), optimize=True)
    meta = {'_note': 'The highway to Deepholm\'s floor (tools/highway-sheet.py, the art desk\'s HIGHWAY-108-FLOOR redraw, art-wanted section 108 paste 1, 2026-12-02, revised): 200 '
                     'floor diamonds, each a box x,y,w,h and its anchor ax,ay (the top vertex, 32,0, as Solskaft\'s floors); four variants a family; `cells` names each '
                     'tile\'s page, id and what its edge is (X runs lower-right, Y lower-left; EDGE side = screen side of the raw cavern, OUT/IN point = the quadrant, DROP side = exposed water, COR point = where two sides meet).',
            'image': 'art/%s.png' % NAME, 'fw': 64, 'fh': 64, 'ax': 32, 'ay': 48, 'prop': True, 'anims': {}, 'tiles': tiles, 'cells': cells,
            'source': 'generated by the art desk (2026-12-02, HIGHWAY-108-FLOOR-CUTTER-HANDOFF: deep16/_src/highway-108), cut by tools/highway-sheet.py'}
    with open(os.path.join(pix.ART, NAME + '.json'), 'w', encoding='utf-8') as fh:
        json.dump(meta, fh, indent=1)
    print('%d cells, %d VERIFIED, %d px moved to the palette; %s: %d x %d, %d tiles' % (len(rows), len(rows) - len(fails), moved, NAME, sheet.shape[1], sheet.shape[0], len(tiles)))
    for f in fails: print('  FAIL', f)
    if 'check' in sys.argv[1:]: IP.check(items, 'highway-check.png')


if __name__ == '__main__':
    main()
