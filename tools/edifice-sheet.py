"""DEEP16 pipeline 2 (generated art): the Edifice's roof -- the art desk's DEEP16-EDIFICE-CUTTER-HANDOFF, the FULL delivery (art-wanted section 110, paste 5),
2026-12-03, sorted to deep16/_src/edifice-110/full-1203/handoff/ (the progress checkpoint of 12-02, which this holds whole, stays in checkpoint-1202/, never cut).

    python -I tools/edifice-sheet.py [path to the delivery's production/ folder]   (writes deep16/art/edificefloor_p1, edificeroof_p1 .png/.json)
    python -I tools/edifice-sheet.py check        (also: the 56 checkpoint cels preserved pixel for pixel, the art desk's closed-rim preview rebuilt from the cut, and
                                                    dev/visions/edifice-check-<sheet>.png: each tile on its footprint)
    python -I tools/edifice-sheet.py lay <out.png> (a test lay: the closed rim roof with its merlons and the glass over the orchard, the basin with its fall, the front lip's
                                                    spill and the vault door; four frames, a .gif and a -f1.png beside it)

Two sheets, one a page, each cel cut from the 1X page at its EDIFICE-PAGE-N-CELL-MAP.json `1x` rectangle (the illustrated pages and the previews were read, not cut):
  edificefloor_p1  page 1: 80 floor diamonds, 64 x 32, anchor the TOP VERTEX (32,0) as hwfloor_p1's, the same diamond (the corrected 2/62/62/2 coverage, 1,024 px): GLASS-GRASS
                   (4), GLASS-CROWN-T/R/B/L (16: four complete 2 x 2 canopies, one V number across a crown's four quadrants; X then Y: T L / R B), GLASS-CHANNEL-X/Y (8,
                   along the matching axis), RIM-PLAIN (4, dressed granite), RIM-EDGE-UL/UR/LR/LL (16, granite on that screen side), RIM-OUT-T/R/B/L (16, granite fills
                   that corner), RIM-IN-T/R/B/L (16, glass fills that corner); four variants a family. A TILE is one still: its name the cell's label in lower case,
                   '-' to '_' (glass_crown_t_v1, rim_edge_ul_v3). The glass is 15 ft over the orchard; actors stand on the roof render layer.
  edificeroof_p1   page 2: 19 cels, 72 x 132 anchor (36,94) the top vertex of the 1 x 1 ground square (the caves' and the water's props) except INTAKE-POOL 144 x 116
                   anchor (72,35), the rear vertex of its 2 x 2 footprint: MERLON-X/Y/CORNER and VAULT-DOOR-SHUT (stills), MERLON-STUB-X/Y/CORNER (stills: the near side,
                   a 9 px rise, cap vertex (36,85)), and three loops of four frames -- INTAKE-POOL 160 ms, MOUNTAIN-FALL 140 ms (an X face, 32 screen columns of 84 px
                   rise, base contact (52,102)), FRONT-LIP-SPILL 170 ms (a Y-facing front lip). A tile is a loop, as the water's: the row's name in lower case (merlon_x,
                   mountain_fall), its frames' boxes in play order; `fps` each loop's rate, `cells` its role, footprint and contact.
The checkpoint's 56 cels keep their names and are the same pixels (the README says so; `check` proves it). Every cel is VERIFIED: the stated size, hard alpha, every
opaque pixel ON the 64 colours (snapped after, counted), a floor the diamond with its 1,024 pixels (and the same mask as hwfloor_p1's ROAD-X1), nothing at a prop cell's
edge. Laid on no map: stock.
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
INSIDE = np.abs(xs + 0.5 - 32) / 32.0 + np.abs(ys + 0.5 - 16) / 16.0 <= 1.0 + 1e-6      # (the highway's diamond, as caves-sheet.py and water-sheet.py)
FULL = os.path.join('edifice-110', 'full-1203', 'handoff')
CHECKPOINT = os.path.join('edifice-110', 'checkpoint-1202', 'handoff')
PAGES = [('edificefloor_p1', 1, 'EDIFICE-PAGE-1-1X.png', 'floor'), ('edificeroof_p1', 2, 'EDIFICE-PAGE-2-1X.png', 'roof')]
NOTES = {
    'floor': 'The Edifice\'s roof, the floor (tools/edifice-sheet.py, the art desk\'s DEEP16-EDIFICE-CUTTER-HANDOFF page 1, art-wanted section 110 paste 5, 2026-12-03): 80 floor diamonds, 64 x 32, anchor the top vertex (32,0), the highway\'s phase (= hwfloor_p1, cavefloor_p1, waterfloor_p1); a tile is one still, four variants a family. GLASS-GRASS ordinary glass over orchard grass; GLASS-CROWN-T/R/B/L four complete 2 x 2 canopies (V1 apple, V2 pear, V3 and V4 the two more), one V number across the four quadrants, laid by x then y: T L over R B (i = x runs lower-right, j = y lower-left); GLASS-CHANNEL-X/Y along the matching axis in a contiguous run, the iron crossing above the water; RIM-PLAIN dressed granite; RIM-EDGE-UL/UR/LR/LL granite on that screen side; RIM-OUT-T/R/B/L granite fills that corner (a glass island\'s ring); RIM-IN-T/R/B/L glass fills that corner (a glass pocket\'s ring in granite). The art desk\'s closed rim (a 9 x 9 roof: granite ring, glass inside, one crown) is rebuilt from these tiles by `tools/edifice-sheet.py check`. The glass is 15 ft over orchard grade, the canopy about 10 ft above grade: actors stand on the roof layer. Depth, walkability and placement are the map\'s.',
    'roof': 'The Edifice\'s roof, the edge and the water (tools/edifice-sheet.py, DEEP16-EDIFICE-CUTTER-HANDOFF page 2, 2026-12-03): a tile is a loop (or a still), its frames\' boxes in play order, `fps` the loop\'s rate, `cells` its role, footprint, anchor and contact. 72 x 132, anchor (36,94) the top vertex of the 1 x 1 ground square: MERLON-X, MERLON-Y, MERLON-CORNER (the full far or normal roof edge), VAULT-DOOR-SHUT (an X face, planks, braces and a gold ring), MERLON-STUB-X/Y/CORNER (the NEAR side: a 9 px rise, cap vertex (36,85), the face adds 9 px to the cap\'s occupied columns), MOUNTAIN-FALL (140 ms, an X face, 32 screen columns of 84 px rise, base contact (52,102)), FRONT-LIP-SPILL (170 ms, a Y-facing front lip, a flat granite coping, the water falls below the roof edge). INTAKE-POOL is 144 x 116, anchor (72,35) the rear vertex of its 2 x 2 footprint (160 ms; its nominal waterfall impact (72,49) in the cell): place the fall behind it so the fall\'s base contact meets the impact. One shared clock a family. Depth sort, playback and placement are the map\'s.'}


# THE BASIN'S LAYERS (2026-12-08): INTAKE-POOL is one piece, so a fall drawn behind it vanishes behind its far coping and its water (the 12-03 lay), and drawn over it
# stands in front of its near coping. Cut in three by the cell's own geometry (read off the pixels: the outer top vertex (71,25), the far coping rows 25..30 and its
# inner wall 31..35, the water from 36 to the near coping's inner edge (71,88), the near coping's inner edge (16,60) -> (71,88) -> (126,60)):
POOL_YS, POOL_XS = np.mgrid[0:116, 0:144]
POOL_FRONT = POOL_YS >= 88 - np.abs(POOL_XS - 71) / 2.0                              # the near coping and its outer face
POOL_WATER = (POOL_YS >= 37 + np.abs(POOL_XS - 71) / 2.0) & ~POOL_FRONT               # the water's open surface, inside the far walls and the near coping
POOL_FOAM_BOX = (np.abs(POOL_XS - 72) < 22) & (POOL_YS > 30) & (POOL_YS < 62)        # round the delivered impact (72,49)
FALL_CONTACT = (93, 50)      # where MOUNTAIN-FALL's base contact (52,102) goes on the basin's cell: AGAINST THE RIGHT LEDGE (12-08 later, Griz on the first try:
                             # "moving the drip is good in the basin, but it seems 'left justified' instead of 'right justified' or right-ledge justified"): the fall
                             # is an X face, its foot parallel to the back-right coping, so it stands three pixels in front of that ledge's foot with its right end by
                             # the right corner, every one of its 32 columns on water (mode=mapart1208 check 2). (The first try, (70,55), stood it at the left.)
SPLASH_SHIFT = (FALL_CONTACT[0] - 72 + 2, FALL_CONTACT[1] - 49 + 2)                 # the splash and its rings go with the fall: the delivered water's pattern
                             # moved by this much, the water it leaves the plain surface colour
POOL_ROLES = {'back': 'the basin behind the fall: the far coping, its inner walls and the water (draw first)',
              'foam': 'the splash round the impact, drawn over the fall\'s foot (draw after the fall)',
              'front': 'the near coping and its outer face (draw last, over the fall and anyone standing in the basin\'s back half)'}


WATER_RGB = (26, 92, 128)      # the delivered basin's plain surface colour (its commonest water pixel)


RING_RGB = {(99, 110, 130), (138, 150, 170), (184, 195, 212), (238, 234, 220), (216, 212, 196), (90, 130, 204), (168, 232, 255)}   # the splash's and its rings' colours
RING_NEAR = np.hypot((POOL_XS - 72) / 2.0, POOL_YS - 49) <= 24                       # (measured: those colours sit within this of the impact; the water's own specks farther)


def moved_water(g):
    """the basin's frame with the splash and its rings moved by SPLASH_SHIFT to the fall's new foot: their pixels lifted (the plain surface colour left), then laid
    again moved, where they land on water; the water's own specks stay where they were drawn"""
    o = g.copy(); dx, dy = SPLASH_SHIFT
    ring = POOL_WATER & RING_NEAR & np.array([[tuple(int(v) for v in p[:3]) in RING_RGB for p in r] for r in g])
    o[ring] = list(WATER_RGB) + [255]
    ys, xs = np.where(ring); ty, tx = ys + dy, xs + dx
    ok = (ty >= 0) & (tx >= 0) & (ty < 116) & (tx < 144)
    ys, xs, ty, tx = ys[ok], xs[ok], ty[ok], tx[ok]
    on = POOL_WATER[ty, tx]
    o[ty[on], tx[on]] = g[ys[on], xs[on]]
    return o


def pool_layer(g, part):
    if part == 'front':
        o = g.copy(); o[~POOL_FRONT] = 0; return o
    o = moved_water(g)
    if part == 'back': o[POOL_FRONT] = 0
    else:
        box = np.roll(np.roll(POOL_FOAM_BOX, SPLASH_SHIFT[1], 0), SPLASH_SHIFT[0], 1)
        m = box & POOL_WATER & (o[..., 3] > 0) & (o[..., :3].astype(int).sum(-1) >= 600)
        o[~m] = 0
    return o


def tname(cid):
    return cid.lower().replace('-', '_')


def cut(src, page, png, kind):
    cmap = json.load(open(os.path.join(src, 'EDIFICE-PAGE-%d-CELL-MAP.json' % page), encoding='utf-8'))
    pg = np.array(Image.open(os.path.join(src, png)).convert('RGBA'))
    fails, notes, off, moved, n = [], [], 0, 0, 0
    items, cells, fps = [], {}, {}
    graphs = {}
    for cid, c in cmap['1x'].items():
        x, y, w, h = c['rect_xywh']; img = pg[y:y + h, x:x + w].copy(); bad = []; n += 1
        want = (64, 32) if kind == 'floor' else ((144, 116) if c['group'] == 'INTAKE-POOL' else (72, 132))
        if (w, h) != want: bad.append('size %dx%d' % (w, h))
        a = img[..., 3]
        if ((a > 0) & (a < 255)).any(): bad.append('soft alpha (%d px)' % int(((a > 0) & (a < 255)).sum()))
        solid = a > 0
        o = sum(1 for p in map(tuple, img[solid][:, :3]) if p not in PALSET); off += o
        if o: bad.append('%d px off the palette' % o)
        if not solid.any(): bad.append('empty')
        elif kind == 'floor':
            if int(solid.sum()) != 1024: bad.append('%d opaque px, not 1024' % int(solid.sum()))
            if int((solid != INSIDE).sum()): bad.append('mask differs from the highway diamond at %d px' % int((solid != INSIDE).sum()))
            if tuple(c['anchor_px']) != (32, 0): bad.append('anchor %s' % (c['anchor_px'],))
        else:
            yy, xx = np.where(solid)
            if yy[0] == 0 or xx[0] == 0 or xx[-1] == w - 1 or yy[-1] == h - 1: bad.append('touches its cell\'s edge')
            g_ = c['group']
            if g_ == 'MOUNTAIN-FALL':
                hs = solid.sum(0); occ = hs[hs > 0]
                graphs.setdefault(g_, []).append((len(occ), int(occ.min()), int(occ.max())))
            if g_.startswith('MERLON-STUB'):      # the near side: the cap's top vertex at (36,85) (a 2 px row, 35..36), the cap 32 tall, then the 9 px face
                top = np.where(solid[int(yy.min())])[0]; cols = np.where(solid.any(0))[0]
                if int(yy.min()) != 85 or (int(top.min()), int(top.max())) != (35, 36): bad_ = 'top row %d at columns %d..%d, not the cap vertex (36,85)' % (int(yy.min()), top.min(), top.max())
                else: bad_ = None
                if bad_: fails.append('%s: %s' % (cid, bad_))
                graphs.setdefault(g_, []).append((int(yy.min()), int(yy.max()), int(cols.min()), int(cols.max())))
        if bad: fails.append('%s: %s' % (cid, '; '.join(bad)))
        sn = pix.snap(img[..., :3].astype(np.float32) / 255.0)
        g = np.zeros_like(img); g[solid, :3] = sn[solid]; g[solid, 3] = 255
        moved += int((solid & (g[..., :3] != img[..., :3]).any(-1)).sum())
        if kind == 'floor':
            nm = tname(cid)
            items.append((nm, dict(g=g, ax=32, ay=0, foot=[1, 1])))
            fam, v = cid.rsplit('-V', 1)
            cells[nm] = {'id': cid, 'family': fam, 'variant': int(v), 'foot': [1, 1]}
        else:
            graphs.setdefault('frames', {}).setdefault(c['group'], {})[c['frame_index']] = (g, c)
    if kind == 'roof':
        extra = []      # (the basin's layers, packed after every delivered cel so the delivered tiles keep their boxes)
        for gid, fr in graphs.pop('frames').items():
            L = cmap['rows'][gid]; order = L['frame_order']
            if sorted(fr) != list(range(len(order))): fails.append('%s: frames %s' % (gid, sorted(fr)))
            nm = tname(gid); ax, ay = L['anchor_px']
            for i in order: items.append((nm, dict(g=fr[i - 1][0], ax=int(ax), ay=int(ay), foot=list(L['footprint_squares']))))
            meta = {'id': gid, 'frames': len(order), 'playback_ms': L['frame_ms'], 'footprint_squares': L['footprint_squares']}
            for k in ('role', 'facing', 'rise_px', 'cap_vertex_px', 'preview_impact_px', 'visible_width_px', 'contact_px'):
                if k in L and L[k] is not None: meta[k] = L[k]
            cells[nm] = meta
            if L['frame_ms']: fps[nm] = round(1000.0 / L['frame_ms'], 3)
            if gid == 'INTAKE-POOL':      # the basin in three layers, so the fall lands IN it (2026-12-08, Griz on the 12-03 lay: "the waterfall into that basin
                # would need a layer or something, I shouldn't see that lip, makes it look like the fall lands behind it not into it"): BACK (the far coping, its inner
                # walls and the water), the fall, FOAM (the splash's light pixels round the impact, over the fall's foot), FRONT (the near coping and its outer face)
                for part in ('back', 'foam', 'front'):
                    pn = nm + '_' + part
                    for i in order: extra.append((pn, dict(g=pool_layer(fr[i - 1][0], part), ax=int(ax), ay=int(ay), foot=list(L['footprint_squares']))))
                    cells[pn] = dict(meta, id=gid + '-' + part.upper(), role=POOL_ROLES[part], layer_order=['intake_pool_back', 'mountain_fall', 'intake_pool_foam', 'intake_pool_front'],
                                     fall_contact_px=list(FALL_CONTACT))
                    fps[pn] = fps[nm]
        items.extend(extra)
        for g_, v in graphs.items():
            if g_ == 'MOUNTAIN-FALL':
                for k, (ncol, lo, hi) in enumerate(v):
                    if (ncol, lo, hi) != (32, 84, 84): notes.append('MOUNTAIN-FALL-F%d: %d occupied columns, %d to %d px tall (asked 32 columns of 84)' % (k + 1, ncol, lo, hi))
                if all(t == (32, 84, 84) for t in v): notes.append('MOUNTAIN-FALL: %d frames, every one 32 occupied columns of exactly 84 px, as asked' % len(v))
            else:
                notes.append('%s: opaque rows %d..%d, columns %d..%d (the cap\'s top vertex at (36,85) as asked; the cap 32 tall and the 9 px face end the rows at 126)' % ((g_,) + v[0]))
    return items, cells, fps, fails, notes, off, moved, n


def main():
    args = [a for a in sys.argv[1:] if a not in ('check', 'lay') and not a.endswith('.png')]
    src = args[0] if args else os.path.join(pix.SRC, FULL, 'production')
    for name, page, png, kind in PAGES:
        items, cells, fps, fails, notes, off, moved, n = cut(src, page, png, kind)
        sheet, tiles = IP.pack(items, width=1024)
        Image.fromarray(sheet, 'RGBA').save(os.path.join(pix.ART, name + '.png'), optimize=True)
        fw, fh = {'floor': (64, 64), 'roof': (72, 132)}[kind]
        meta = {'_note': NOTES[kind], 'image': 'art/%s.png' % name, 'fw': fw, 'fh': fh, 'ax': fw // 2, 'ay': 48 if kind == 'floor' else 94, 'prop': True, 'anims': {},
                'fps': fps, 'tiles': tiles, 'cells': cells,
                'source': 'generated by the art desk (2026-12-03, DEEP16-EDIFICE-CUTTER-HANDOFF: deep16/_src/edifice-110/full-1203/handoff), cut by tools/edifice-sheet.py'}
        with open(os.path.join(pix.ART, name + '.json'), 'w', encoding='utf-8') as fh_:
            json.dump(meta, fh_, indent=1)
        print('%s: %d tiles, %d cels, %d VERIFIED, %d px off the palette, %d moved by the snap; %d x %d' % (name, len(cells), n, n - len(fails), off, moved, sheet.shape[1], sheet.shape[0]))
        for f in fails: print('  FAIL', f)
        for n_ in notes: print('  note', n_)
        if kind == 'floor':
            hw = json.load(open(os.path.join(pix.ART, 'hwfloor_p1.json'), encoding='utf-8'))['tiles']['road_x1'].split(' ')[0].split(',')
            hx, hy, hw_, hh = [int(v) for v in hw[:4]]
            hs = np.array(Image.open(os.path.join(pix.ART, 'hwfloor_p1.png')).convert('RGBA'))[hy:hy + hh, hx:hx + hw_, 3] > 0
            print('  highway ROAD-X1 mask == every Edifice floor mask:', all(((p['g'][..., 3] > 0) == hs).all() for n_, p in items))
        if 'check' in sys.argv[1:]: IP.check([it for i, it in enumerate(items) if i % 4 == 0], 'edifice-check-%s.png' % name)
    if 'check' in sys.argv[1:]:
        checkpoint(src); rim(os.path.dirname(src))
    if 'lay' in sys.argv[1:]:
        out = [a for a in sys.argv[1:] if a.endswith('.png')]
        lay(out[0] if out else os.path.join(ROOT, 'dev', 'visions', 'edifice-lay.png'), src)


def checkpoint(src):
    """the README's claim, measured: every one of the checkpoint's 56 cels is the same pixels in the full delivery (visible RGB and alpha), by name"""
    ck = os.path.join(pix.SRC, CHECKPOINT, 'production')
    tot = same = 0; diffs = []
    for pg in (1, 2):
        F = json.load(open(os.path.join(src, 'EDIFICE-PAGE-%d-CELL-MAP.json' % pg), encoding='utf-8'))['1x']; C = json.load(open(os.path.join(ck, 'EDIFICE-PAGE-%d-CELL-MAP.json' % pg), encoding='utf-8'))['1x']
        fi = np.array(Image.open(os.path.join(src, 'EDIFICE-PAGE-%d-1X.png' % pg)).convert('RGBA')); ci = np.array(Image.open(os.path.join(ck, 'EDIFICE-PAGE-%d-1X.png' % pg)).convert('RGBA'))
        for n, c in C.items():
            tot += 1
            if n not in F: diffs.append('%s: not in the full delivery' % n); continue
            x, y, w, h = c['rect_xywh']; a = ci[y:y + h, x:x + w]; x, y, w, h = F[n]['rect_xywh']; b = fi[y:y + h, x:x + w]
            vis = (a[..., 3] > 0) | (b[..., 3] > 0)
            d = int(((a[..., 3] != b[..., 3]) | (vis & (a[..., :3] != b[..., :3]).any(-1))).sum()) if a.shape == b.shape else -1
            if d == 0: same += 1
            else: diffs.append('%s: %d px differ' % (n, d))
    print('checkpoint cels preserved pixel for pixel: %d of %d' % (same, tot))
    for d in diffs: print('  DIFF', d)


def _tiles(name):
    m = json.load(open(os.path.join(pix.ART, name + '.json'), encoding='utf-8')); sh = np.array(Image.open(os.path.join(pix.ART, name + '.png')).convert('RGBA'))
    T = {}
    for n, b in m['tiles'].items():
        bb = [int(v) for v in b.split(' ')[0].split(',')]; T[n] = sh[bb[1]:bb[1] + bb[3], bb[0]:bb[0] + bb[2]]
    return T


def rim(root):
    """the art desk's closed rim (preview/EDIFICE-CLOSED-RIM-1X.png, layout in EDIFICE-CLOSED-RIM-LAYOUT.json: 9 x 9, every one of the 12 transitions) rebuilt from the cut:
    the layout's origin found by search, each diamond compared pixel for pixel; a hero stands on the preview, so the differing pixels must all lie in one small box"""
    T = _tiles('edificefloor_p1')
    lay_ = json.load(open(os.path.join(root, 'preview', 'EDIFICE-CLOSED-RIM-LAYOUT.json'), encoding='utf-8'))['tiles']      # [i][j], x then y
    pv = np.array(Image.open(os.path.join(root, 'preview', 'EDIFICE-CLOSED-RIM-1X.png')).convert('RGBA'))
    N = len(lay_); best = None
    t0 = T[tname(lay_[0][0])]
    for oy in range(0, 40):
        for ox in range(0, 40):
            x, y = ox + 32 * (N - 1), oy
            if y + 32 > pv.shape[0] or x + 64 > pv.shape[1]: continue
            if np.array_equal(pv[y:y + 32, x:x + 64][INSIDE][:, :3], t0[INSIDE][:, :3]): best = (ox, oy); break
        if best: break
    if not best: print('closed rim: no origin found'); return
    ox, oy = best
    n, box = _rebuild(pv, T, N, ox, oy, lambda i, j: tname(lay_[i][j]))
    used = sorted({tname(lay_[i][j]).rsplit('_v', 1)[0] for i in range(N) for j in range(N)})
    print('closed rim: %d x %d layout at origin (%d,%d), %d families used; %d px differ from the art desk\'s preview, all inside a %s box (the hero standing on it)' % (N, N, ox, oy, len(used), n, '%d x %d' % box[2:] if box else 'no'))
    # the other floor previews, laid by the rules the art desk's own cells show (grass variant 1 + (i + j) % 4; a channel along its axis through the middle; a crown at
    # (1,1) T, (1,2) L, (2,1) R, (2,2) B with one V): the channels have no hero and must be exact; the crowns and the four-pane have one standing on them
    def grass(i, j): return 'glass_grass_v%d' % (1 + (i + j) % 4)
    cases = [('EDIFICE-CHANNEL-X-1X.png', 5, (8, 12), lambda i, j: 'glass_channel_x_v%d' % (1 + i % 4) if j == 2 else grass(i, j), True),
             ('EDIFICE-CHANNEL-Y-1X.png', 5, (8, 12), lambda i, j: 'glass_channel_y_v%d' % (1 + j % 4) if i == 2 else grass(i, j), True)]
    for v in (1, 2, 3, 4):
        q = {(1, 1): 't', (1, 2): 'l', (2, 1): 'r', (2, 2): 'b'}
        cases.append(('EDIFICE-CROWN-V%d-NATIVE.png' % v, 4, (8, 12), (lambda v: lambda i, j: 'glass_crown_%s_v%d' % (q[(i, j)], v) if (i, j) in q else grass(i, j))(v), False))
    cases.append(('EDIFICE-FOUR-PANE-APPROVED-1X.png', 4, (16, 16), lambda i, j: {(1, 1): 'glass_crown_t_v1', (1, 2): 'glass_crown_l_v1', (2, 1): 'glass_crown_r_v1', (2, 2): 'glass_crown_b_v1'}.get((i, j), 'glass_grass_v1'), False))
    for f, N_, (ox_, oy_), fn, exact in cases:
        p = os.path.join(root, 'preview', f)
        if not os.path.exists(p): continue
        n, box = _rebuild(np.array(Image.open(p).convert('RGBA')), T, N_, ox_, oy_, fn)
        print('%s: %d x %d from the cut, %s' % (f, N_, N_, ('error %d px' % n) if exact else ('%d px differ, %s' % (n, 'all inside a %d x %d box (the hero standing on it)' % box[2:] if box else 'none'))))


def _rebuild(pv, T, N, ox, oy, name_at):
    """compose an N x N iso block of floor tiles (name_at(i, j)) over the preview's own pixels at origin (ox, oy) and count the pixels that differ from the preview, and the box they lie in"""
    rebuilt = pv.copy()
    for i in range(N):
        for j in range(N):
            x, y = ox + 32 * (N - 1) + (i - j) * 32, oy + (i + j) * 16
            reg = rebuilt[y:y + 32, x:x + 64]; reg[INSIDE] = T[name_at(i, j)][INSIDE]
    d = (pv != rebuilt).any(-1); n = int(d.sum())
    yy, xx = np.where(d)
    return n, ((int(xx.min()), int(yy.min()), int(xx.max() - xx.min() + 1), int(yy.max() - yy.min() + 1)) if n else None)


def lay(out, src):
    """a test lay, four frames: the art desk's closed rim roof (9 x 9: granite ring, glass over the orchard, a crown) with the roof edge's merlons on the far edges and
    their stubs on the near, the vault door in the far wall; beside it the intake basin with the mountain fall registered to its impact point and, on a plain apron, the
    front lip's spill. 2x; frame 1 alone as -f1.png and the four as a .gif"""
    T = _tiles('edificefloor_p1')
    rm = json.load(open(os.path.join(pix.ART, 'edificeroof_p1.json'), encoding='utf-8')); rim_ = Image.open(os.path.join(pix.ART, 'edificeroof_p1.png')).convert('RGBA')
    def R(t, f=0):
        bs = rm['tiles'][t].split(' '); b = [int(v) for v in bs[f % len(bs)].split(',')]
        return rim_.crop((b[0], b[1], b[0] + b[2], b[1] + b[3])), b[4], b[5]
    def F(n):
        a = Image.fromarray(T[n]); return a
    L = json.load(open(os.path.join(os.path.dirname(src), 'preview', 'EDIFICE-CLOSED-RIM-LAYOUT.json'), encoding='utf-8'))['tiles']
    N = 9; OX, OY = 32 * N + 24, 200
    def scr(i, j): return OX + (i - j) * 32, OY + (i + j) * 16
    frames = []
    for f in range(4):
        cv = Image.new('RGBA', (64 * N + 48, 32 * N + 330), (20, 18, 24, 255))
        # floor
        for s in range(2 * N):
            for i in range(N):
                j = s - i
                if 0 <= j < N:
                    x, y = scr(i, j); cv.alpha_composite(F(tname(L[i][j])), (x - 32, y))
        # props, back to front: the far edges' merlons (X along j = 0, Y along i = 0, the corner), the vault door at (4,0), then the near stubs
        props = []
        for i in range(1, N):
            props.append((i + 0, 'merlon_x' if i != 4 else 'vault_door_shut', i, 0))
        for j in range(1, N):
            props.append((0 + j, 'merlon_y', 0, j))
        props.append((0, 'merlon_corner', 0, 0))
        for i in range(0, N - 1):
            props.append((i + N - 1, 'merlon_stub_x', i, N - 1))
        for j in range(0, N - 1):
            props.append((j + N - 1, 'merlon_stub_y', N - 1, j))
        props.append((2 * N - 2, 'merlon_stub_corner', N - 1, N - 1))
        for _, nm, i, j in sorted(props, key=lambda p: (p[0], p[2])):
            im, ax, ay = R(nm, f); x, y = scr(i, j); cv.alpha_composite(im, (x - ax, y - ay))
        # the basin, its fall registered to the impact, the spill on its own lip
        px, py = 40, 32 * N + 40
        fall, fax, fay = R('mountain_fall', f); fc = rm['cells']['mountain_fall'].get('contact_px') or [52, 102]
        cv.alpha_composite(R('intake_pool_back', f)[0], (px, py))
        cv.alpha_composite(fall, (px + FALL_CONTACT[0] - fc[0], py + FALL_CONTACT[1] - fc[1]))
        cv.alpha_composite(R('intake_pool_foam', f)[0], (px, py)); cv.alpha_composite(R('intake_pool_front', f)[0], (px, py))
        # (12-03 drew the fall behind the whole basin, as the art desk's EDIFICE-FALL-AND-INTAKE-1X.gif has it: the basin's far coping and water covered the fall's
        # foot and it read as landing behind the lip. 12-08: the basin's back, the fall with its base contact on the splash (FALL_CONTACT), the foam, the near coping)
        sx, sy = px + 190, py + 50
        for k in range(3):
            x, y = sx + k * 32, sy + k * 16
            cv.alpha_composite(F('rim_plain_v%d' % (1 + k)), (x - 32, y))
        sp, sax, say = R('front_lip_spill', f); cv.alpha_composite(sp, (sx + 32 - sax, sy + 16 - say))
        frames.append(cv)
    sheet = Image.new('RGBA', (frames[0].width * 2, frames[0].height * 2), (0, 0, 0, 255))
    for k, fr in enumerate(frames): sheet.paste(fr, ((k % 2) * fr.width, (k // 2) * fr.height))
    os.makedirs(os.path.dirname(out), exist_ok=True); sheet.save(out)
    frames[0].save(out.replace('.png', '-f1.png'))
    g = [fr.convert('RGB') for fr in frames]; g[0].save(out.replace('.png', '.gif'), save_all=True, append_images=g[1:], duration=160, loop=0, disposal=2)
    print('lay:', out)


if __name__ == '__main__':
    main()
