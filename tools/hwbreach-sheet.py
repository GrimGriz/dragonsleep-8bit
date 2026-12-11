"""DEEP16 pipeline 2 (generated art): the highway's leg two, the fresh breach -- art-wanted section 126, the art desk's FRESH-BREACH-126-CUTTER-HANDOFF
(2026-12-10) -> deep16/art/hwbreach_p1.png/.json, one stock sheet of 11 named pieces (the cutter cut-breach-1211, 2026-12-11).

    python -I tools/hwbreach-sheet.py [dir holding the unpacked zip]     (writes the sheet)
    python -I tools/hwbreach-sheet.py check [dir]                        (the checks below, and dev/visions/hwbreach-check.png)
    python -I tools/hwbreach-sheet.py lay <out dir> [dir]                (test lays: each cell on its footprint's diamonds at 1x and 3x, and the marks on their seals)

The zip is a cutter handoff (FRESH-BREACH-126-ATLAS-1X.png, FRESH-BREACH-126-CELL-MAP.csv, CUTTER-NOTES.md, PREVIEWS/, SOURCE/), unpacked to a scratch folder
(default deep16/_src/FRESH-BREACH-126, gitignored). Eleven 128 x 112 cells on a 512 x 336 page; the map gives each cell's rectangle and the uppermost vertex of
its footprint in the cell. A tile's name is the cell's in lower case, '-' to '_':
  paving_lightly_cracked, paving_corner_lifted, paving_two_slabs_heaved, paving_rubble_square_edge -- the made road's paving heaved from below, each a flat 64 x 32
    diamond laid in place of a whole road tile (its top vertex at (64, 62) in the cell; the masks checked equal to hwfloor_p1's road_y1): anchor 32,0 after the trim,
    as hwfloor_p1's own;
  burrow_mouth_x (2 x 1 along x: a wall running lower-right, its face to the lower-left) and burrow_mouth_y (1 x 2 along y: a wall running lower-left, its face to the
    lower-right) -- the hole, its torn lip and its spoil, anchored at the top vertex of the run's first (uppermost) square, the wall round it the cave's;
  spoil_heap_with_paving, spoil_heap_low -- one square each, a low heap;
  old_marks_x, old_marks_y -- the worn ring of older runes round Rekknar's seal, drawn over hwseal_p1's seal_whole_x / seal_whole_y: each anchored where that seal's
    own anchor falls (the square's rear vertex), so the two drawn at one point stand registered. The registration is the art desk's fit as drawn in
    PREVIEWS/REKKNAR-SEAL-FIT-1X.png (checked pixel-exact below): the seal cell's origin at (62, 22) in the X cell and (27, 22) in the Y cell, so the marks' anchor is
    (62, 62) for X and (65, 62) for Y -- not the map's (64, 62), which is the footprint's vertex, two and one px off the seal's own;
  washing_slab -- one square: the slab, the bucket, the scrub board and the two cloths.
Each cell is cut at its map rectangle, checked hard-alpha and on the 64 colours (snapped where not), trimmed to its opaque box with its anchor moved by the trim.
STOCK, laid by js/highway2.js (HW.BREACH_ART): the paving, the mouth, the heaps and the marks on the fresh breach (hw_delve), the slab at Second Lamp's trough.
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
NAME = 'hwbreach_p1'
DEF = os.environ.get('HWBREACH_SRC', os.path.join(ROOT, 'deep16', '_src', 'FRESH-BREACH-126'))
STEM = 'FRESH-BREACH-126'
FOOT = {'BURROW-MOUTH-X': (2, 1), 'BURROW-MOUTH-Y': (1, 2)}
# the marks' anchors: the seal's own anchor carried into the cell by the art desk's fit (the module's head)
SEAL_AT = {'OLD-MARKS-X': (62, 22, 'seal_whole_x'), 'OLD-MARKS-Y': (27, 22, 'seal_whole_y')}
NOTE = ('The highway\'s leg two, the fresh breach (tools/hwbreach-sheet.py, art-wanted 126, the art desk\'s FRESH-BREACH-126-CUTTER-HANDOFF, 2026-12-10; cut 2026-12-11): '
        '11 pieces, each a box x,y,w,h,ax,ay trimmed to its opaque pixels with the anchor moved to match. The anchor is the TOP vertex of the piece\'s first square '
        '(world steps X +32,+16, Y -32,+16). paving_lightly_cracked, paving_corner_lifted, paving_two_slabs_heaved, paving_rubble_square_edge: flat 64 x 32 diamonds, '
        'anchor 32,0 as hwfloor_p1\'s, laid in place of a whole road tile. burrow_mouth_x (2 x 1 along x, the face to the lower-left) and burrow_mouth_y (1 x 2 along y, '
        'the face to the lower-right): the hole, its torn lip and its loose spoil on a two-square wall run, anchored at the run\'s uppermost square; the wall round it is the '
        'cave\'s. spoil_heap_with_paving, spoil_heap_low: one square, low. old_marks_x / old_marks_y: drawn over hwseal_p1 seal_whole_x / seal_whole_y at the same point '
        '(the seal\'s anchor, the square\'s rear vertex), the middle left clear for the seal. washing_slab: one square. Sorting, light and passability are the engine\'s '
        '(js/highway2.js HW.BREACH_ART).')


def cut(src):
    rows = list(csv.DictReader(open(os.path.join(src, STEM + '-CELL-MAP.csv'), encoding='utf-8-sig')))
    at = np.array(Image.open(os.path.join(src, STEM + '-ATLAS-1X.png')).convert('RGBA'))
    items, cells, rep, used = [], {}, [], np.zeros(at.shape[:2], bool)
    for r in rows:
        nm = r['cell']; x, y, w, h = (int(r[k]) for k in ('atlas_x', 'atlas_y', 'width', 'height'))
        used[y:y + h, x:x + w] = True
        img = at[y:y + h, x:x + w].copy(); bad = []
        a = img[..., 3]; solid = a > 0
        if ((a > 0) & (a < 255)).any(): bad.append('soft alpha')
        off = sum(1 for p in map(tuple, img[solid][:, :3]) if p not in PALSET)
        sn = pix.snap(img[..., :3].astype(np.float32) / 255.0)
        g = np.zeros_like(img); g[solid, :3] = sn[solid]; g[solid, 3] = 255
        moved = int((solid & (g[..., :3] != img[..., :3]).any(-1)).sum())
        ys, xs = np.nonzero(solid); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        if nm.startswith('PAVING'):   # (a floor diamond: its whole 64 x 32 box from the top vertex, as hwfloor_p1's, not trimmed -- the road's own tiles keep their clear corners)
            vx0, vy0 = int(r['uppermost_vertex_x']), int(r['uppermost_vertex_y'])
            if not (x0 >= vx0 - 32 and x1 <= vx0 + 32 and y0 >= vy0 and y1 <= vy0 + 32): bad.append('paving outside its diamond')
            y0, y1, x0, x1 = vy0, vy0 + 32, vx0 - 32, vx0 + 32
        g = g[y0:y1, x0:x1]
        sol = g[..., 3] > 0
        filled = ndimage.binary_fill_holes(sol); pocket = int((filled & ~sol).sum())
        if nm.startswith('OLD-MARKS'): pocket = 0   # (the ring's middle is clear by design: the seal shows through it)
        elif pocket:   # a clear pixel inside the drawing is filled from its nearest opaque neighbour (counted in the report)
            idx = ndimage.distance_transform_edt(~sol, return_distances=False, return_indices=True)
            hole = filled & ~sol; g[hole] = g[idx[0][hole], idx[1][hole]]; g[hole, 3] = 255
        lab, n = ndimage.label(g[..., 3] > 0, structure=np.ones((3, 3)))
        vx, vy = int(r['uppermost_vertex_x']), int(r['uppermost_vertex_y'])
        if nm in SEAL_AT:
            so = SEAL_AT[nm]; vx, vy = so[0] + (0 if nm.endswith('X') else 38), so[1] + 40   # (the seal's anchor: X 0,40 / Y 38,40 in its own cell)
        ax, ay = vx - int(x0), vy - int(y0)
        t = nm.lower().replace('-', '_')
        foot = list(FOOT.get(nm, (1, 1)))
        items.append((t, dict(g=g, ax=ax, ay=ay, foot=foot)))
        cells[t] = {'id': nm, 'foot': foot, 'was': [w, h, int(r['uppermost_vertex_x']), int(r['uppermost_vertex_y'])], 'use': r['footprint']}
        if nm in SEAL_AT: cells[t]['over'] = SEAL_AT[nm][2]
        rep.append((t, g.shape[1], g.shape[0], ax, ay, off, moved, pocket, n, bad))
    stray = int(((at[..., 3] > 0) & ~used).sum())
    return items, cells, rep, stray


def write(src):
    items, cells, rep, stray = cut(src)
    sheet, tiles = IP.pack(items, width=512)
    Image.fromarray(sheet, 'RGBA').save(os.path.join(pix.ART, NAME + '.png'), optimize=True)
    meta = {'_note': NOTE, 'image': 'art/%s.png' % NAME, 'fw': 128, 'fh': 112, 'ax': 64, 'ay': 62, 'prop': True, 'anims': {}, 'tiles': tiles, 'cells': cells,
            'source': 'generated by the art desk (2026-12-10, FRESH-BREACH-126-CUTTER-HANDOFF), cut by tools/hwbreach-sheet.py'}
    with open(os.path.join(pix.ART, NAME + '.json'), 'w', encoding='utf-8') as fh: json.dump(meta, fh, indent=1)
    print('%s: %d cells, %d x %d; stray solid px outside the cells: %d' % (NAME, len(items), sheet.shape[1], sheet.shape[0], stray))
    for t, w, h, ax, ay, off, moved, pocket, n, bad in rep:
        print('  %-26s %3d x %3d  anchor %3d,%3d  off-palette %d  snap-moved %d  enclosed-clear %d  blobs %d %s' % (t, w, h, ax, ay, off, moved, pocket, n, ('FAIL ' + '; '.join(bad)) if bad else ''))
    return items, rep, stray


def box(meta, t):
    return [int(v) for v in meta['tiles'][t].split(' ')[0].split(',')]


def check(src):
    """the checks: the sheet as written, the paving's masks against the road's, the marks registered as the art desk's fit, nothing soft or off the colours"""
    items, rep, stray = write(src)
    fails = []
    if stray: fails.append('%d solid px outside the cells' % stray)
    for t, w, h, ax, ay, off, moved, pocket, n, bad in rep:
        if bad: fails.append(t + ': ' + '; '.join(bad))
    meta = json.load(open(os.path.join(pix.ART, NAME + '.json'), encoding='utf-8'))
    sh = np.array(Image.open(os.path.join(pix.ART, NAME + '.png')).convert('RGBA'))
    fl = json.load(open(os.path.join(pix.ART, 'hwfloor_p1.json'), encoding='utf-8')); fim = np.array(Image.open(os.path.join(pix.ART, 'hwfloor_p1.png')).convert('RGBA'))
    rb = box(fl, 'road_y1'); road = fim[rb[1]:rb[1] + rb[3], rb[0]:rb[0] + rb[2], 3] > 0
    for t in ('paving_lightly_cracked', 'paving_corner_lifted', 'paving_two_slabs_heaved', 'paving_rubble_square_edge'):
        b = box(meta, t); m = sh[b[1]:b[1] + b[3], b[0]:b[0] + b[2], 3] > 0
        ok = b[2] == rb[2] and b[3] == rb[3] and (b[4], b[5]) == (rb[4], rb[5]) and (m == road).all()
        print('  paving %-26s %s' % (t, 'mask = road_y1, anchor %d,%d' % (b[4], b[5]) if ok else 'MASK DIFFERS'))
        if not ok: fails.append(t + ' mask/anchor differs from road_y1')
    # the marks on their seals, composed at the anchors, against the art desk's fit (PREVIEWS/REKKNAR-SEAL-FIT-1X.png): X marks panel at seal origin (78,13), Y at (214,13)
    se = json.load(open(os.path.join(pix.ART, 'hwseal_p1.json'), encoding='utf-8')); sim = np.array(Image.open(os.path.join(pix.ART, 'hwseal_p1.png')).convert('RGBA'))
    fit = np.array(Image.open(os.path.join(src, 'PREVIEWS', 'REKKNAR-SEAL-FIT-1X.png')).convert('RGBA'))
    for t, seal, org in (('old_marks_x', 'seal_whole_x', (78, 13)), ('old_marks_y', 'seal_whole_y', (214, 13))):
        sb = box(se, seal); mb = box(meta, t)
        px, py = org[0] + sb[4], org[1] + sb[5]           # (the shared anchor in the preview)
        cv = fit.copy(); cv[org[1]:org[1] + sb[3], org[0]:org[0] + sb[2]] = np.where(sim[sb[1]:sb[1] + sb[3], sb[0]:sb[0] + sb[2], 3:] > 0, sim[sb[1]:sb[1] + sb[3], sb[0]:sb[0] + sb[2]], fit[org[1]:org[1] + sb[3], org[0]:org[0] + sb[2]])
        mk = sh[mb[1]:mb[1] + mb[3], mb[0]:mb[0] + mb[2]]; x0, y0 = px - mb[4], py - mb[5]
        reg = cv[y0:y0 + mb[3], x0:x0 + mb[2]]; a = mk[..., 3] > 0; reg[a] = mk[a]
        region = (slice(max(0, y0 - 2), min(fit.shape[0], max(y0 + mb[3], org[1] + sb[3]) + 2)), slice(max(0, min(x0, org[0]) - 2), min(fit.shape[1], max(x0 + mb[2], org[0] + sb[2]) + 2)))
        same = int((cv[region][..., :3] == fit[region][..., :3]).all(-1).sum()); tot = cv[region].shape[0] * cv[region].shape[1]
        print('  %s over %s at its anchor: %d of %d px as the art desk\'s fit' % (t, seal, same, tot))
        if same != tot: fails.append(t + ' not registered as the fit (%d px differ)' % (tot - same))
    # the picture: every piece at 2x on its footprint's diamonds
    IP.check(items, fn='hwbreach-check.png') if hasattr(IP, 'check') else None
    print('CHECK', 'GREEN' if not fails else 'RED: ' + '; '.join(fails))
    return not fails


def lay(out_dir, src):
    os.makedirs(out_dir, exist_ok=True)
    m = json.load(open(os.path.join(pix.ART, NAME + '.json'), encoding='utf-8')); im = Image.open(os.path.join(pix.ART, NAME + '.png')).convert('RGBA')
    se = json.load(open(os.path.join(pix.ART, 'hwseal_p1.json'), encoding='utf-8')); sim = Image.open(os.path.join(pix.ART, 'hwseal_p1.png')).convert('RGBA')
    cells = []
    for t in m['tiles']:
        b = box(m, t); crop = im.crop((b[0], b[1], b[0] + b[2], b[1] + b[3])); fa, fb = m['cells'][t]['foot']
        W = max(b[2], 32 * (fa + fb)) + 100; H = b[3] + 100
        cv = Image.new('RGBA', (W, H), (92, 88, 84, 255)); d = ImageDraw.Draw(cv)
        ox, oy = 50 + max(b[4], 32 * fb), 50 + b[5]
        for i in range(fa):
            for j in range(fb):
                tx, ty = ox + (i - j) * 32, oy + (i + j) * 16
                d.polygon([(tx, ty), (tx + 32, ty + 16), (tx, ty + 32), (tx - 32, ty + 16)], outline=(230, 220, 120, 255), fill=(110, 104, 98, 255))
        over = m['cells'][t].get('over')
        if over:   # (the seal under its marks, at the same anchor)
            sb = box(se, over); cv.alpha_composite(sim.crop((sb[0], sb[1], sb[0] + sb[2], sb[1] + sb[3])), (ox - sb[4], oy - sb[5]))
        cv.alpha_composite(crop, (ox - b[4], oy - b[5]))
        d.line([(ox - 3, oy), (ox + 3, oy)], fill=(255, 60, 60, 255))
        cells.append((t, cv))
    for scale, fn in ((1, 'hwbreach-lay-1x.png'), (3, 'hwbreach-lay-3x.png')):
        W = 1400 if scale == 1 else 1800; x = y = rowh = 0; pos = []
        for t, c in cells:
            c2 = c.resize((c.width * scale, c.height * scale), Image.NEAREST)
            if x + c2.width > W: x, y, rowh = 0, y + rowh + 4, 0
            pos.append((c2, x, y, t)); x += c2.width + 4; rowh = max(rowh, c2.height)
        out = Image.new('RGBA', (W, y + rowh), (30, 30, 30, 255)); dd = ImageDraw.Draw(out)
        for c2, px, py, t in pos: out.alpha_composite(c2, (px, py)); dd.text((px + 3, py + 2), t, fill=(255, 255, 255, 255))
        out.save(os.path.join(out_dir, fn))
    print('lay:', out_dir)


def main():
    args = sys.argv[1:]
    if args and args[0] == 'check':
        sys.exit(0 if check(args[1] if len(args) > 1 else DEF) else 1)
    if args and args[0] == 'lay':
        lay(args[1], args[2] if len(args) > 2 else DEF); return
    write(args[0] if args else DEF)


if __name__ == '__main__':
    main()
