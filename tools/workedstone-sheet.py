"""DEEP16 pipeline 2 (generated art): the worked-stone halls -- art-wanted section 113 (the maps seat's ask; the art desk's own notes call it 112, our 112 being Ingrith's fight sheet).

    python -I tools/workedstone-sheet.py [path to a delivery folder]      (writes deep16/art/workedstone_p1.png/.json)
    python -I tools/workedstone-sheet.py check                            (also dev/visions/workedstone-check.png: each cell at 2x on its footprint)

ONE sheet, workedstone_p1, built from the art desk's deliveries IN ORDER (DELIVERIES below): a later delivery's cells are appended after the earlier ones, so every earlier tile
keeps its name AND its box when the next arrives (the sheet is shelf-packed in order; highway-sheet.py's way of growing hwfloor_p1). A cell a later delivery shows again under the
same name is compared to the one already cut and NOT cut twice (the earlier cell stays).
  1. page 1's CHECKPOINT (WORKED-STONE-HALLS-X-CHECKPOINT, sorted to deep16/_src/worked-stone-113/checkpoint-1203/, approved by him art-desk side before it reached us, cut 12-03):
     wall_84_x_plain_1    WALL-84-X-PLAIN-1: a dressed wall's X face, 32 occupied columns each exactly 84 px (one projected edge wide, a clean parallelogram, no capstone);
     stub_09_x_plain_1    STUB-09-X-PLAIN-1: the near-side stub, a whole 1 x 1 square: the 64 x 32 top diamond shifted up 9 px (its top vertex at (36,85)), 62 occupied columns,
                          each with 9 px of face below the cap.
  2. THE FULL HANDOFF (WORKED-STONE-HALLS-CUTTER-HANDOFF, deep16/_src/worked-stone-113/full-1203/, cut 12-03 evening): two atlases cut by their cell maps (a cell's `rect` on its
     atlas). PAGE-1: 30 cells -- walls 84 px (three plain variants and the outer and inner corners, each of X and Y), ten feature walls (a doorway, a sealed door, a rune panel, a
     burial niche, a lamp bracket, each of X and Y) and ten 9 px stubs (three plain variants and corners, each of X and Y); its two checkpoint cells are the same pixels as the
     checkpoint's and are kept as cut. PAGE-2: 28 cells -- step faces 10 px, terrace faces 20 and 40 px (each: a plain face of X and of Y and the folded corners), a dressed pillar
     (60 px) and a broken one (29), the pool's coping (7 px: X, Y, outer, inner), a balustrade (22 px full and 9 px low, X and Y). Page 2's steps and terraces are the vertical FACE
     only: the walkable tread is the highway paving laid at the raised height (the art desk's note), engine work for the maps lane.
Every cell is the CAVE KIT's cell (cavewall_p1, tools/caves-sheet.py): 72 x 132, the anchor (36,94) the top vertex of the 1 x 1 ground square, and the names are the cave kit's where
the cave kit has the piece (js/caveart.js lays walls and stubs by wall_84_<x|y>_plain_<1-3>, <x|y>_outer_corner, _inner_corner, stub_09_<x|y>_plain_<1-3>, corners) -- a map can be
laid with them by a map key, not by new code; the rest are named by the cell id (wall_84_x_doorway, step_10_x_plain, terrace_40_y_inner_corner, pillar_60, coping_x, balustrade_x_full).
A tile's name is the cell id in lower case, '-' to '_'. Each cell is VERIFIED: its stated size, hard alpha, every opaque pixel ON the 64 colours (snapped to them after, the moved
count printed), the anchor, no touching its cell's edge, and its own shape by its profile -- a wall, step or terrace face the same height in EVERY occupied column (its rise: 84, 10,
20 or 40 px), straight faces 32 columns (X: 36..67, Y: 4..35) and the folded corners 64 (4..67); the coping's and the balustrade's rise their tallest column and the same spans; a stub's
62 columns under a cap whose top vertex is (36,85); a pillar's rise its tallest column, its foot on row 117 (the base point's baseline 118) and centred. The loose lamp-bracket
drawing (deep16/_src/worked-stone-113/illustrations/) is the source of the lamp-bracket cells and is not cut itself. STOCK: laid on no map (the four worked-stone maps are the maps
lane's item 7); laying wants caveart.js told to take its wall pieces from this sheet.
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
# the deliveries in order (a folder under deep16/_src; its *CELL-MAP.json files in name order): a later one is appended here, never inserted before an earlier
DELIVERIES = [os.path.join('worked-stone-113', 'checkpoint-1203', 'handoff'), os.path.join('worked-stone-113', 'full-1203', 'handoff')]
NOTE = ('The worked-stone halls (tools/workedstone-sheet.py; art-wanted section 113, the maps seat\'s ask -- the art desk\'s notes call it 112; the page 1 checkpoint cut 2026-12-03, the full '
        'handoff cut that evening): cells on 72 x 132, each a box x,y,w,h and its anchor ax,ay = (36,94), the top vertex of its 1 x 1 ground square -- the CAVE KIT\'s cell and, where the '
        'cave kit has the piece, its names (cavewall_p1), the names js/caveart.js lays walls and stubs by. The first two cells, wall_84_x_plain_1 (a dressed wall\'s X face, 32 occupied '
        'columns of exactly 84 px, a clean parallelogram, no capstone; the engine\'s far wall is 84 x D.hscale and stacks the module again above it, darkened) and stub_09_x_plain_1 (the '
        'near stub, the whole square, its 64 x 32 top diamond up 9 px, top vertex 36,85, 9 px of face), are the checkpoint\'s. Then page 1: wall_84_<x|y>_plain_1..3, _outer_corner, '
        '_inner_corner, the feature walls wall_84_<x|y>_doorway, _sealed_door, _rune_panel, _burial_niche, _lamp_bracket, the stubs stub_09_<x|y>_plain_1..3 and corners; page 2: '
        'step_10_*, terrace_20_*, terrace_40_* (the vertical FACE only: lay the highway paving at the raised height as the tread), pillar_60, pillar_broken (one square, foot baseline '
        'y 118), coping_x/_y/_outer_corner/_inner_corner (7 px, the water laid independently behind), balustrade_x_full/_y_full (22 px) and _low (9 px). `cells` names each one\'s id, axis, '
        'profile and rise (base_point or top_vertex where it has one). Stock, laid on no map.')


def tname(cid):
    return cid.lower().replace('-', '_')


def snap_cell(img):
    solid = img[..., 3] > 0
    sn = pix.snap(img[..., :3].astype(np.float32) / 255.0)
    g = np.zeros_like(img); g[solid, :3] = sn[solid]; g[solid, 3] = 255
    return g, int((solid & (g[..., :3] != img[..., :3]).any(-1)).sum())


def verify(cid, c, img):
    """the cell's faults (a list of strings): size, anchor, alpha, palette, edge, then its shape by its profile"""
    bad = []
    h, w = img.shape[:2]
    if (w, h) != CELL: bad.append('size %dx%d' % (w, h))
    if tuple(c['ground_anchor']) != ANCHOR: bad.append('anchor %s' % (c['ground_anchor'],))
    a = img[..., 3]
    if ((a > 0) & (a < 255)).any(): bad.append('soft alpha (%d px)' % int(((a > 0) & (a < 255)).sum()))
    solid = a > 0
    if not solid.any():
        return bad + ['empty']
    o = sum(1 for p in map(tuple, img[solid][:, :3]) if p not in PALSET)
    if o: bad.append('%d px off the palette' % o)
    ys, xs = np.where(solid)
    if ys[0] == 0 or xs.min() == 0 or xs.max() == w - 1 or ys[-1] == h - 1: bad.append('touches its cell\'s edge')
    cols = np.where(solid.any(0))[0]; hs = solid.sum(0)[cols]
    kind, prof, rise = cid.split('-')[0], c['profile'], c['rise']
    if prof in ('X', 'Y', 'FRONT', 'BACK'):
        span = {'X': (36, 67), 'Y': (4, 35), 'FRONT': (4, 67), 'BACK': (4, 67)}[prof]
        if (int(cols.min()), int(cols.max())) != span or len(cols) != span[1] - span[0] + 1:
            bad.append('columns %d..%d (%d occupied), not %d..%d' % (cols.min(), cols.max(), len(cols), span[0], span[1]))
        if kind in ('WALL', 'STEP', 'TERRACE'):          # a face: every occupied column exactly its rise tall
            if not (hs == rise).all(): bad.append('a column not %d px tall (%d..%d)' % (rise, hs.min(), hs.max()))
        elif int(hs.max()) != rise:                      # coping, balustrade: its tallest column is its rise
            bad.append('tallest column %d px, not %d' % (hs.max(), rise))
    elif prof.startswith('FULL-DIAMOND'):                # a stub: the whole square, the cap's top vertex at (36,85), 62 columns, 9 px of face under the cap
        top = np.where(solid[int(ys.min())])[0]
        if int(ys.min()) != c['top_vertex'][1] or (int(top.min()), int(top.max())) != (c['top_vertex'][0] - 1, c['top_vertex'][0]):
            bad.append('cap vertex at row %d, columns %d..%d' % (int(ys.min()), top.min(), top.max()))
        if len(cols) != 62: bad.append('%d occupied columns, not 62' % len(cols))
    elif prof == 'PILLAR':                               # one square, centred at x 36, the foot baseline y 118 (the last solid row 117), its rise the tallest column
        if int(hs.max()) != rise: bad.append('tallest column %d px, not %d' % (hs.max(), rise))
        if int(ys.max()) != c['base_point'][1] - 1: bad.append('foot on row %d, not %d' % (int(ys.max()), c['base_point'][1] - 1))
        if abs((int(xs.min()) + int(xs.max())) / 2.0 + 0.5 - c['base_point'][0]) > 1: bad.append('off centre (columns %d..%d)' % (xs.min(), xs.max()))
    else:
        bad.append('profile %s unknown' % prof)
    return bad


def cells_of(folder):
    """a delivery's cells in its maps' order: [(cell id, its map entry, its image as RGBA)] -- by `path` (the checkpoint's own files) or by `rect` on the map's atlas"""
    out = []
    for fn in sorted(f for f in os.listdir(folder) if f.upper().endswith('CELL-MAP.JSON')):
        cm = json.load(open(os.path.join(folder, fn), encoding='utf-8'))
        atlas = np.array(Image.open(os.path.join(folder, cm['atlas'])).convert('RGBA')) if 'atlas' in cm else None
        for cid, c in cm['cells'].items():
            if 'path' in c: img = np.array(Image.open(os.path.join(folder, c['path'])).convert('RGBA'))
            else:
                x, y, w, h = c['rect']; img = atlas[y:y + h, x:x + w].copy()
            out.append((cid, c, img))
    return out


def cut(folder, have):
    """one delivery: the NEW cells' (name, piece) items, their `cells` entries, faults, notes, off-palette and moved counts, and the ids already cut (compared, kept as they were)"""
    items, cells, fails, notes, off, moved, kept = [], {}, [], [], 0, 0, []
    for cid, c, img in cells_of(folder):
        nm = tname(cid)
        bad = verify(cid, c, img)
        g, mv = snap_cell(img)
        if nm in have:                                   # already cut by an earlier delivery: the same pixels? kept as cut either way
            diff = int((have[nm][..., :4] != g[..., :4]).any(-1).sum())
            kept.append('%s (%d px differ from the one already cut)' % (cid, diff))
            if diff: fails.append('%s: differs from the cell already cut by %d px (the earlier one is kept)' % (cid, diff))
            continue
        solid = img[..., 3] > 0
        off += sum(1 for p in map(tuple, img[solid][:, :3]) if p not in PALSET) if solid.any() else 0
        moved += mv
        if bad: fails.append('%s: %s' % (cid, '; '.join(bad)))
        have[nm] = g
        items.append((nm, dict(g=g, ax=ANCHOR[0], ay=ANCHOR[1], foot=[1, 1])))
        cells[nm] = {k: c[k] for k in ('axis', 'profile', 'rise', 'baseline_origin', 'top_vertex', 'base_point') if k in c}
        cells[nm]['id'] = cid
        if c['profile'].startswith('FULL-DIAMOND'):
            solid = g[..., 3] > 0; ys, xs = np.where(solid); cols = np.where(solid.any(0))[0]; hs = solid.sum(0)[cols]
            notes.append('%s: rows %d..%d, %d columns, column heights %d..%d (the 9 px face under a cap 32 tall at its widest)' % (cid, ys.min(), ys.max(), len(cols), hs.min(), hs.max()))
    return items, cells, fails, notes, off, moved, kept


def main():
    args = [a for a in sys.argv[1:] if a != 'check']
    folders = [args[0]] if args else [os.path.join(pix.SRC, d) for d in DELIVERIES]
    items, cells, fails, notes, off, moved, have, kept = [], {}, [], [], 0, 0, {}, []
    for f in folders:
        r = cut(f, have); items += r[0]; cells.update(r[1]); fails += r[2]; notes += r[3]; off += r[4]; moved += r[5]; kept += r[6]
    sheet, tiles = IP.pack(items, width=1024)
    Image.fromarray(sheet, 'RGBA').save(os.path.join(pix.ART, NAME + '.png'), optimize=True)
    meta = {'_note': NOTE, 'image': 'art/%s.png' % NAME, 'fw': CELL[0], 'fh': CELL[1], 'ax': ANCHOR[0], 'ay': ANCHOR[1], 'prop': True, 'anims': {}, 'tiles': tiles, 'cells': cells,
            'source': 'generated by the art desk (2026-12-03: WORKED-STONE-HALLS-X-CHECKPOINT, deep16/_src/worked-stone-113/checkpoint-1203, then WORKED-STONE-HALLS-CUTTER-HANDOFF, '
                      'deep16/_src/worked-stone-113/full-1203; art-wanted section 113), cut by tools/workedstone-sheet.py'}
    with open(os.path.join(pix.ART, NAME + '.json'), 'w', encoding='utf-8') as fh:
        json.dump(meta, fh, indent=1)
    print('%s: %d cells, %d VERIFIED, %d px off the palette, %d moved by the snap; %d x %d' % (NAME, len(cells), len(cells) - len([f for f in fails if not f.endswith('is kept)')]), off, moved, sheet.shape[1], sheet.shape[0]))
    for f in fails: print('  FAIL', f)
    for k in kept: print('  kept', k)
    for n_ in notes: print('  note', n_)
    if 'check' in sys.argv[1:]: IP.check(items, 'workedstone-check.png')


if __name__ == '__main__':
    main()
