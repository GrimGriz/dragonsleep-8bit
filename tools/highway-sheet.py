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
`layouts` (12-03) rebuilds the art desk's closed 7 x 7 preview layouts from the cut and prints `error N px` (`layouts -v` prints each grid of tile names).
Since 12-03 the follow-up's REVISION (highway-108/followup-1203/handoff) is the default: the 48 PAVE-ROAD cells all independently drawn, 372 tiles, names and places kept.
Since 12-02 evening 312 tiles: page 4 adds the CAVE-WATER and EDGE-WATER outer and inner corners and the made road against raw cavern (PAVE-RAW-EDGE, -OUT, -IN).
`check` also writes the shore and land-join test lay (an island and a pocket in water for the cavern, the dressed granite and the made road; the made road against
raw cavern) to the path given after `lay`, default dev/visions/highway-shore-lay.png.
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
         'PAGE-3-NEW-TRANSITIONS': 'pages/HIGHWAY-PAGE-3-NEW-TRANSITIONS-1X.png',   # (page 3, the revision's 84 transitions, 12-02)
         'PAGE-4-SHORELINE-AND-LAND-JOINS': 'pages/HIGHWAY-PAGE-4-SHORELINE-AND-LAND-JOINS-1X.png',   # (page 4, the shoreline completion's 112, 12-02 evening)
         'PAGE-5-PAVE-TO-ROAD': 'pages/HIGHWAY-PAGE-5-PAVE-TO-ROAD-1X.png',   # (page 5, the follow-up's 48: the made road against the dressed road, 12-02 night)
         'PAGE-6-PAVE-TO-ROAD-LIP-OPTIONAL': 'pages/HIGHWAY-PAGE-6-PAVE-TO-ROAD-LIP-OPTIONAL-1X.png'}   # (page 6, its optional thin worked lip, 12, its own map)
LIPMAP = 'OPTIONAL-LIP-CELL-MAP.csv'
DEFAULT = os.path.join('highway-108', 'followup-1203', 'handoff')   # cut by default since 12-03: the FOLLOW-UP's REVISION (the same zip name; the 12-02 copy is superseded/followup-1202d):
# pages 1-4 and 6 byte-identical, page 5's 48 PAVE-ROAD cells re-drawn (the eleven mirrored variant-2 cells now their own drawings), the other 324 cells unchanged.
# Cut by default since 12-02 night: the FOLLOW-UP (HIGHWAY-108-FLOOR-FOLLOW-UP-CUTTER-HANDOFF) --
# the shoreline completion's 312 at their places with the water of DROP, COR, PAVE-EDGE, PAVE-OUT and PAVE-IN (80 cells) recoloured to open WATER in place, then
# page 5's 48 PAVE-ROAD-EDGE/OUT/IN and page 6's 12 PAVE-ROAD-LIP-* appended (360 + 12 = 372). Before it, the shoreline completion
# (highway-108/shoreline-1202/handoff, 12-02 evening, HIGHWAY-108-SHORELINE-CUTTER-HANDOFF):
# pages 1 and 2 byte-identical to revision-1202/, page 3 the same but for the 32 CAVE-WATER and EDGE-WATER sides' water recoloured to the WATER tile's, page 4 new.
# Its CELL-MAP.csv keeps the revision's 200 rows in their order, so every earlier tile keeps its name AND its place on the sheet; page 4's 112 are appended after them.
# The revision itself is highway-108/revision-1202/, the first delivery highway-108/.

# which side of the cell each family's edge lies on (the cutter notes): EDGE-<side> the screen side where raw cavern meets dressed floor; OUT-<pt> the dressed
# quadrant at that point; IN-<pt> the raw quadrant at that point; DROP-<side> the exposed water side; COR-<pt> where two exposed sides meet
FAMILY = {'PAVE-ROAD-LIP-EDGE': 'made road, dressed road on the named side, the thin worked lip (optional)', 'PAVE-ROAD-LIP-OUT': 'made road point at the named corner, the lip (optional)',
          'PAVE-ROAD-LIP-IN': 'dressed road quadrant at the named point, the lip (optional)', 'PAVE-ROAD-EDGE': 'made road, dressed road on the named side',
          'PAVE-ROAD-OUT': 'made road quadrant at the named point, dressed road round it', 'PAVE-ROAD-IN': 'made road with the dressed road quadrant at the named point',
          'PAVE-RAW-EDGE':'made road, raw cavern on the named side', 'PAVE-RAW-OUT': 'made road quadrant at the named point, raw cavern round it',
          'PAVE-RAW-IN': 'made road with the raw cavern quadrant at the named point', 'CAVE-WATER-OUT': 'raw cavern point at the named corner, water round it',
          'CAVE-WATER-IN': 'raw cavern with the water quadrant at the named point', 'EDGE-WATER-OUT': 'dressed granite point at the named corner, water round it',
          'EDGE-WATER-IN': 'dressed granite with the water quadrant at the named point',
          'PAVE-EDGE': 'made road, water exposed on the named side', 'PAVE-OUT': 'made road quadrant at the named point, water round it',
          'PAVE-IN': 'made road with the water quadrant at the named point', 'CAVE-WATER': 'raw cavern, water on the named side',
          'EDGE-WATER': 'dressed granite, water on the named side', 'JOIN-Y': 'carved (negative Y, upper-right) to paved (positive Y, lower-left)',
          'ROAD': 'dressed road, X toward lower-right / Y toward lower-left', 'EDGE': 'raw cavern on the named screen side', 'OUT': 'dressed quadrant at the named point',
          'IN': 'raw quadrant at the named point', 'RAW': 'raw cavern', 'BLOCK': 'causeway block', 'DROP': 'water exposed on the named side',
          'COR': 'water exposed on the two sides meeting at the named point', 'WATER': 'black water', 'PAVE': 'made road', 'JOIN': 'carved (negative X) to paved (positive X)'}


def tname(label):
    return label.lower().replace('-', '_')


def main():
    args = [a for a in sys.argv[1:] if a not in ('check', 'lay', 'layouts', '-v') and not a.endswith('.png')]
    src = args[0] if args else os.path.join(SRC, DEFAULT)
    rows = [r for r in csv.DictReader(open(os.path.join(src, 'CELL-MAP.csv'), encoding='utf-8')) if r['scale'] == '1']
    if os.path.exists(os.path.join(src, LIPMAP)):
        rows += list(csv.DictReader(open(os.path.join(src, LIPMAP), encoding='utf-8')))
    imgs = {p: np.array(Image.open(os.path.join(src, f)).convert('RGBA')) for p, f in PAGES.items() if os.path.exists(os.path.join(src, f))}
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
                     'tile\'s page, id and what its edge is (X runs lower-right, Y lower-left; EDGE side = screen side of the raw cavern, OUT/IN point = the quadrant, DROP side = exposed water, COR point = where two sides meet). '
                     'SHORELINE COMPLETION (12-02 evening): 312 tiles; the 200 before keep their names and places; appended CAVE-WATER-OUT/IN, EDGE-WATER-OUT/IN and PAVE-RAW-EDGE/OUT/IN. '
                     'A ring round water or round raw cavern, i runs lower-right and j lower-left: an ISLAND (land inside) top corner <fam>-OUT-B, right OUT-L, bottom OUT-T, left OUT-R,'
                     'its edges the side tiles named by the side the water is on (min j UR, max i LR, max j LL, min i UL); a POCKET (water inside) top corner <fam>-IN-B, right IN-L, bottom IN-T, left IN-R, '
                     'its edges the side tiles named by the side the water is on (min j LL, max i UL, max j UR, min i LR). The art desk\'s eight ring previews rebuild pixel for pixel from these tiles; the test lay: the-lab/highway-art/.',
            'image': 'art/%s.png' % NAME, 'fw': 64, 'fh': 64, 'ax': 32, 'ay': 48, 'prop': True, 'anims': {}, 'tiles': tiles, 'cells': cells,
            'source': 'generated by the art desk (2026-12-02, HIGHWAY-108-FLOOR-CUTTER-HANDOFF: deep16/_src/highway-108), cut by tools/highway-sheet.py'}
    with open(os.path.join(pix.ART, NAME + '.json'), 'w', encoding='utf-8') as fh:
        json.dump(meta, fh, indent=1)
    print('%d cells, %d VERIFIED, %d px moved to the palette; %s: %d x %d, %d tiles' % (len(rows), len(rows) - len(fails), moved, NAME, sheet.shape[1], sheet.shape[0], len(tiles)))
    for f in fails: print('  FAIL', f)
    if 'check' in sys.argv[1:]: IP.check(items, 'highway-check.png')
    if 'lay' in sys.argv[1:]:
        outs = [a for a in sys.argv[1:] if a.endswith('.png')]
        lay(outs[0] if outs else os.path.join(ROOT, 'dev', 'visions', 'highway-shore-lay.png'))
    if 'layouts' in sys.argv[1:]: layouts(src)


def lay(out):
    """islands and pockets, the shoreline completion's proof: for CAVE (raw cavern), EDGE (dressed granite) at WATER, PAVE at WATER and PAVE at RAW,
    a 3x3 island of the land in the other and a 3x3 pocket of the other in the land, on a field of each, 2x"""
    m = json.load(open(os.path.join(pix.ART, NAME + '.json'), encoding='utf-8'))
    sh = Image.open(os.path.join(pix.ART, NAME + '.png')).convert('RGBA')
    def tile(t):
        b = [int(v) for v in m['tiles'][t].split(',')]
        return sh.crop((b[0], b[1], b[0] + b[2], b[1] + b[3]))
    # (land, other, side family, corner family): a side tile is named by the side the OTHER material is on, a corner by the land's point (OUT) / the other's point (IN)
    SETS = [('raw', 'water', 'cave_water', 'cave_water'), ('road_x', 'water', 'edge_water', 'edge_water'),
            ('pave_x', 'water', 'pave_edge', 'pave'), ('pave_x', 'raw', 'pave_raw_edge', 'pave_raw'), ('pave_x', 'road_x', 'pave_road_edge', 'pave_road')]
    def ring(i, j, n, land_inside, side, corner, v):
        lo, hi = 0, n - 1
        if land_inside:   # an island: the other material is outside
            C = {(lo, lo): 'out_b', (hi, lo): 'out_l', (hi, hi): 'out_t', (lo, hi): 'out_r'}
            S = {'j0': 'ur', 'i1': 'lr', 'j1': 'll', 'i0': 'ul'}
        else:              # a pocket: the other material is inside
            C = {(lo, lo): 'in_b', (hi, lo): 'in_l', (hi, hi): 'in_t', (lo, hi): 'in_r'}
            S = {'j0': 'll', 'i1': 'ul', 'j1': 'ur', 'i0': 'lr'}
        if (i, j) in C: return '%s_%s%d' % (corner, C[(i, j)], v)
        k = 'j0' if j == lo else 'i1' if i == hi else 'j1' if j == hi else 'i0' if i == lo else None
        return '%s_%s%d' % (side, S[k], v) if k else None
    N, P = 7, 4
    panels = []
    for land, other, side, corner in SETS:
        for land_inside in (True, False):
            field, inner = (other, land) if land_inside else (land, other)
            cv = Image.new('RGBA', (64 * N + 16, 32 * N + 16), (20, 18, 24, 255))
            for s_ in range(2 * N):
                for i in range(N):
                    j = s_ - i
                    if not 0 <= j < N: continue
                    v = 1 + (i * 3 + j * 5) % 4
                    t = None
                    if 2 <= i < 2 + P and 2 <= j < 2 + P:
                        t = ring(i - 2, j - 2, P, land_inside, side, corner, v) or '%s%d' % (inner, v)
                    else:
                        t = '%s%d' % (field, v)
                    if t not in m['tiles']: t = '%s%d' % ({'raw': 'raw', 'water': 'water'}.get(field, field), 1)
                    x, y = 8 + 32 * N - 32 + (i - j) * 32, 8 + (i + j) * 16
                    cv.alpha_composite(tile(t), (x, y))
            panels.append((('%s %s %s' % (land, 'island in' if land_inside else 'with a pocket of', other)), cv))
    from PIL import ImageDraw
    W, H = panels[0][1].width, panels[0][1].height + 14
    outim = Image.new('RGBA', (W * 2, H * ((len(panels) + 1) // 2)), (0, 0, 0, 255)); d = ImageDraw.Draw(outim)   # (12-03: was H * 4, which dropped the fifth set -- the PAVE-ROAD joins -- from every lay made since 12-02 night)
    for k, (cap, cv) in enumerate(panels):
        x, y = (k % 2) * W, (k // 2) * H
        outim.alpha_composite(cv, (x, y + 14)); d.text((x + 4, y + 1), cap, fill=(255, 255, 255, 255))
    os.makedirs(os.path.dirname(out), exist_ok=True)
    outim.resize((outim.width * 2, outim.height * 2), Image.NEAREST).save(out)
    print('lay:', out)


def layouts(src):
    """the art desk's closed layouts, REBUILT from the cut (12-03): each previews/*.png of a delivery that is a 7 x 7 iso block of 49 whole diamonds (448 x 224) --
    the paved island in the road, the road pocket in paving, their lip counterparts, the paved island on water, the water pocket in paving -- is read cell by cell,
    each diamond matched pixel for pixel (inside the diamond; RGB) to the tile of hwfloor_p1 that equals it, then the block is composed again from the cut's tiles and
    compared with the preview (RGBA). Prints each block's grid of tile names and `error N px`; a cell no tile equals is a MISS. Exits 1 on any miss or any error."""
    import glob
    m = json.load(open(os.path.join(pix.ART, NAME + '.json'), encoding='utf-8'))
    sh = np.array(Image.open(os.path.join(pix.ART, NAME + '.png')).convert('RGBA'))
    tiles = {}
    for n, b in m['tiles'].items():
        x, y, w, h = [int(v) for v in b.split(',')[:4]]; tiles[n] = sh[y:y + h, x:x + w]
    ys, xs = np.mgrid[0:32, 0:64]
    inside = np.abs(xs + 0.5 - 32) / 32.0 + np.abs(ys + 0.5 - 16) / 16.0 <= 1.0 + 1e-6
    bad = 0
    for f in sorted(glob.glob(os.path.join(src, 'previews', '*.png'))):
        pv = np.array(Image.open(f).convert('RGBA'))
        if pv.shape[:2] != (224, 448): continue
        rebuilt = np.zeros_like(pv); grid, miss = [], 0
        for i in range(7):
            row = []
            for j in range(7):
                x, y = 192 + (i - j) * 32, (i + j) * 16
                cell = pv[y:y + 32, x:x + 64]
                hit = [n for n, t in tiles.items() if np.array_equal(t[inside][:, :3], cell[inside][:, :3]) and (cell[inside][:, 3] == 255).all()]
                if not hit: miss += 1; row.append('MISS'); continue
                row.append(hit[0] + ('+%d' % (len(hit) - 1) if len(hit) > 1 else ''))
                t = tiles[hit[0]]; reg = rebuilt[y:y + 32, x:x + 64]; reg[inside] = t[inside]
            grid.append(row)
        seen = (pv[..., 3] > 0) | (rebuilt[..., 3] > 0)
        err = int(((pv[..., 3] != rebuilt[..., 3]) | (seen & (pv[..., :3] != rebuilt[..., :3]).any(-1))).sum())
        print('%s: %d of 49 cells matched, %d miss, error %d px' % (os.path.basename(f), 49 - miss, miss, err))
        bad += miss + (1 if err else 0)
        if '-v' in sys.argv[1:]: print('   ' + '\n   '.join(' '.join(r) for r in grid))
    print('layouts:', 'ALL REBUILD, no error' if not bad else '%d PROBLEMS' % bad)
    if bad: sys.exit(1)


if __name__ == '__main__':
    main()
