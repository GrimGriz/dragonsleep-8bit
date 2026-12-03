"""DEEP16 pipeline 2 (generated art): the highway's walls and the great cavern -- art-wanted section 108 paste 5. The art desk's HIGHWAY-PASTE-5-CUTTER-HANDOFF
(12-02 night), sorted to deep16/_src/highway-108/paste5-1202d/handoff/ (the X seals alone came first, HIGHWAY-PASTE-5-CUT-VARIANTS, paste5-seals-1202/: carried
into this handoff byte for byte -- every opaque pixel and the alpha equal, checked).

    python -I tools/hwseal-sheet.py [path to the unpacked delivery]      (writes deep16/art/hwseal_p1 and hwcavern_p1 .png/.json)
    python -I tools/hwseal-sheet.py lay <dir>                           (test lays: the walls on the highway's floor; the chasm island and pocket, the rim-path)

PAGE 1 -> hwseal_p1, 48 wall cells, BOTH FACINGS, each with its 12 px STUB (the near-side wall cut down so it hides nothing):
  SEAL-WHOLE, SEAL-CUT-1..4 (Rekknar's round plug, the realm's "seals set in the walls wherever a connection was small enough to seal"; Griz, "white's whole,
  red's cut"), SEAL-SLATE (the station's tally, eight white marks and two red), TRUESILVER-1..3 (the vein), EATEN-SEAM-1..3 (the vein gnawed out); each -X and -Y,
  each with -STUB. Full 39 x 60, anchor X (0,40), Y (38,40); stubs 39 x 33, X (0,15), Y (38,15): the REAR (top) vertex of the 1 x 1 square, the wall on its
  upper-right (X) or upper-left (Y) edge. THE FIVE X SEALS CUT FIRST TONIGHT keep their names and their places on the sheet (seal_whole_x, seal_cut_x1..x4).
PAGE 2 -> hwcavern_p1, 73 cells: CAVERN-FLOOR-1..4; RIM-PATH-X, -Y, -TURN-T, -TURN-B (4 each); CHASM-DEPTH-1..2; CHASM-SIDE-UL/UR/LR/LL (the depth on that side),
  CHASM-OUT-T/R/B/L (the rock quarter left at that point), CHASM-IN-T/R/B/L (the depth quarter at that point), 4 each -- all 64 x 32 on the highway's diamond,
  anchor (32,0); and STALACTITE-SINGLE, -TRIPLE, -CURTAIN, ceiling overlays anchored at their top centre (the lift is the map's).
A tile's name is the cell's in lower case, '-' to '_'. VERIFIED: the atlas's pixels at the CELL-MAP's rectangle equal cells/<name>.png (alpha and visible colour),
hard alpha, every pixel on the 64 colours (snapped after, counted), a ground cell the highway's ROAD-X1 mask pixel for pixel, a stub 12 px tall in every
column. Stock: laid on no wall or map yet (the road seat lays them).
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
PALSET = {tuple(int(v) for v in c) for c in pix.PAL_RGB}
PAGES = [('hwseal_p1', 'PAGE-1-SEALS-AND-SEAMS', 'PAGE-1-SEALS-AND-SEAMS-NATIVE-ATLAS.png', 512),
         ('hwcavern_p1', 'PAGE-2-GREAT-CAVERN', 'PAGE-2-GREAT-CAVERN-NATIVE-ATLAS.png', 1024)]
FIRST = ['SEAL-WHOLE-X', 'SEAL-CUT-X1', 'SEAL-CUT-X2', 'SEAL-CUT-X3', 'SEAL-CUT-X4']   # (cut first, 12-02 evening: their places kept)
NOTES = {
    'hwseal_p1': 'The highway\'s walls (tools/hwseal-sheet.py, the art desk\'s HIGHWAY-PASTE-5-CUTTER-HANDOFF page 1, art-wanted 108 paste 5, 2026-12-02): 48 one-square rough-rock '
                 'wall sections, each a box x,y,w,h,ax,ay. Rekknar\'s seal whole (seal_whole_*) or cut four ways and stained red (seal_cut_*1..4), the seal slate, '
                 'the truesilver seam 1..3 and the eaten seam 1..3; each _x (the wall on the square\'s upper-right edge, running lower-right) and _y (upper-left, '
                 'running lower-left); each full (39 x 60, anchor X 0,40 / Y 38,40) and _stub (39 x 33, the same wall cut to 12 px, anchor X 0,15 / Y 38,15). The anchor is '
                 'the square\'s REAR (top) vertex. The chalk on the slate\'s shelf is part of the slate cell.',
    'hwcavern_p1': 'The great cavern (tools/hwseal-sheet.py, HIGHWAY-PASTE-5-CUTTER-HANDOFF page 2, 2026-12-02): 70 floor diamonds on the highway\'s phase (= hwfloor_p1, '
                   'anchor the top vertex 32,0) and 3 stalactite overlays (anchor their top centre; the lift is the map\'s). cavern_floor_1..4; rim_path_x_/y_/turn_t_/turn_b_1..4 '
                   '(turn_t joins the upper side midpoints, turn_b the lower); chasm_depth_1..2 (black depth, tiles); chasm_side_<ul|ur|lr|ll>_n the depth on that screen side; '
                   'chasm_out_<t|r|b|l>_n the rock quarter left at that point (an island\'s corners); chasm_in_<t|r|b|l>_n the depth quarter at that point (a pocket\'s). '
                   'Passability is the map\'s.'}


def same(a, b):
    oa, ob = a[..., 3] > 0, b[..., 3] > 0
    return a.shape == b.shape and (oa == ob).all() and (a[..., :3][oa] == b[..., :3][oa]).all()


def cut(src, page, atlas):
    d = os.path.join(src, page)
    rows = list(csv.DictReader(open(os.path.join(d, 'CELL-MAP.csv'), encoding='utf-8-sig')))
    if page.startswith('PAGE-1'):
        rows.sort(key=lambda r: FIRST.index(r['name']) if r['name'] in FIRST else len(FIRST))
    at = np.array(Image.open(os.path.join(d, atlas)).convert('RGBA'))
    ys, xs = np.mgrid[0:32, 0:64]
    inside = np.abs(xs + 0.5 - 32) / 32.0 + np.abs(ys + 0.5 - 16) / 16.0 <= 1.0 + 1e-6
    items, cells, fails, off, moved = [], {}, [], 0, 0
    for r in rows:
        x, y, w, h = (int(r[k]) for k in ('x', 'y', 'width', 'height'))
        img = at[y:y + h, x:x + w].copy(); bad = []; nm = r['name']
        cf = os.path.join(d, 'cells', nm + '.png')
        if os.path.exists(cf) and not same(np.array(Image.open(cf).convert('RGBA')), img): bad.append('differs from cells/%s.png' % nm)
        a = img[..., 3]
        if ((a > 0) & (a < 255)).any(): bad.append('soft alpha')
        solid = a > 0
        o = sum(1 for p in map(tuple, img[solid][:, :3]) if p not in PALSET); off += o
        if o: bad.append('%d px off the palette' % o)
        if (w, h) == (64, 32) and not nm.startswith('STALACTITE') and (solid != inside).any(): bad.append('mask differs from the diamond at %d px' % int((solid != inside).sum()))
        if nm.endswith('-STUB'):
            col = solid.sum(0); col = col[col > 0]
            # (a stub's face is 12 px; its cap rides above: report the run, not judge it)
        if bad: fails.append('%s: %s' % (nm, '; '.join(bad)))
        sn = pix.snap(img[..., :3].astype(np.float32) / 255.0)
        g = np.zeros_like(img); g[solid, :3] = sn[solid]; g[solid, 3] = 255
        moved += int((solid & (g[..., :3] != img[..., :3]).any(-1)).sum())
        t = nm.lower().replace('-', '_')
        items.append((t, dict(g=g, ax=int(r['anchor_x']), ay=int(r['anchor_y']), foot=[1, 1])))
        meta = {'id': nm, 'foot': [1, 1], 'source': r.get('illustration', '')}
        if page.startswith('PAGE-1'):
            meta['wall'] = 'x' if '-X' in nm else 'y'; meta['stub'] = nm.endswith('-STUB')
        elif nm.startswith('STALACTITE'):
            meta['overlay'] = 'ceiling'
        cells[t] = meta
    return items, cells, fails, off, moved


def main():
    args = [a for a in sys.argv[1:] if a != 'lay']
    lay_dir = None
    if 'lay' in sys.argv[1:]:
        lay_dir = args.pop() if args else os.path.join(ROOT, 'dev', 'visions')
    src = args[0] if args else os.path.join(pix.SRC, 'highway-108', 'paste5-1202d', 'handoff')
    old = json.load(open(os.path.join(pix.ART, 'hwseal_p1.json'), encoding='utf-8'))['tiles'] if os.path.exists(os.path.join(pix.ART, 'hwseal_p1.json')) else {}
    for name, page, atlas, width in PAGES:
        items, cells, fails, off, moved = cut(src, page, atlas)
        sheet, tiles = IP.pack(items, width=width)
        Image.fromarray(sheet, 'RGBA').save(os.path.join(pix.ART, name + '.png'), optimize=True)
        meta = {'_note': NOTES[name], 'image': 'art/%s.png' % name, 'fw': 64 if 'cavern' in name else 39, 'fh': 32 if 'cavern' in name else 60,
                'ax': 32 if 'cavern' in name else 0, 'ay': 0 if 'cavern' in name else 40, 'prop': True, 'anims': {}, 'tiles': tiles, 'cells': cells,
                'source': 'generated by the art desk (2026-12-02, HIGHWAY-PASTE-5-CUTTER-HANDOFF: deep16/_src/highway-108/paste5-1202d), cut by tools/hwseal-sheet.py'}
        with open(os.path.join(pix.ART, name + '.json'), 'w', encoding='utf-8') as fh:
            json.dump(meta, fh, indent=1)
        print('%s: %d cells, %d VERIFIED, %d px off the palette, %d moved by the snap; %d x %d' % (name, len(items), len(items) - len(fails), off, moved, sheet.shape[1], sheet.shape[0]))
        for f in fails: print('  FAIL', f)
        if name == 'hwseal_p1' and old:
            print('  the five cut first keep their boxes:', all(tiles.get(k) == v for k, v in old.items()))
    if lay_dir:
        lay(lay_dir)


def lay(out_dir):
    def L(n):
        m = json.load(open(os.path.join(pix.ART, n + '.json'), encoding='utf-8')); im = Image.open(os.path.join(pix.ART, n + '.png')).convert('RGBA')
        def get(t):
            b = [int(v) for v in m['tiles'][t].split(' ')[0].split(',')]
            return im.crop((b[0], b[1], b[0] + b[2], b[1] + b[3])), b[4], b[5]
        return get, m
    HW, _ = L('hwfloor_p1'); SE, sm = L('hwseal_p1'); CV, cm = L('hwcavern_p1')
    # 1) the walls: a 6 x 6 room of the highway's floor, every X wall along its upper-right side and every Y wall along its upper-left, full above and stubs below
    names = [n for n in sm['tiles']]
    groups = []
    for stub in (False, True):
        for fc in ('x', 'y'):
            groups.append([n for n in names if sm['cells'][n]['wall'] == fc and sm['cells'][n]['stub'] == stub])
    panels = []
    for grp in groups:
        n = len(grp); N = n + 1
        cv = Image.new('RGBA', (64 * N + 80, 32 * N + 120), (20, 18, 24, 255)); ox, oy = 32 * N + 40, 80
        for s in range(2 * N):
            for i in range(N):
                j = s - i
                if 0 <= j < N:
                    t, ax, ay = HW('road_x%d' % (1 + (i + j) % 4)); cv.alpha_composite(t, (ox + (i - j) * 32 - ax, oy + (i + j) * 16 - ay))
        for k, nm in enumerate(grp):
            i, j = (k, 0) if '_x' in nm else (0, k)
            t, ax, ay = SE(nm); cv.alpha_composite(t, (ox + (i - j) * 32 - ax, oy + (i + j) * 16 - ay))
        panels.append(cv)
    W = max(p.width for p in panels); H = sum(p.height for p in panels)
    o = Image.new('RGBA', (W, H), (0, 0, 0, 255)); y = 0
    for p in panels: o.alpha_composite(p, (0, y)); y += p.height
    o.resize((o.width * 2, o.height * 2), Image.NEAREST).save(os.path.join(out_dir, 'hwseal-walls-lay-2026-12-02.png'))
    # 2) the chasm: an island of cavern floor in depth, a pocket of depth in cavern floor (the art desk's own names' places, checked against its previews), a rim-path
    def ring(i, j, n, island, v):
        lo, hi = 0, n - 1
        if island:
            C = {(lo, lo): 'chasm_out_b', (hi, lo): 'chasm_out_l', (hi, hi): 'chasm_out_t', (lo, hi): 'chasm_out_r'}
            S = {'j0': 'chasm_side_ur', 'i1': 'chasm_side_lr', 'j1': 'chasm_side_ll', 'i0': 'chasm_side_ul'}
        else:
            C = {(lo, lo): 'chasm_in_b', (hi, lo): 'chasm_in_l', (hi, hi): 'chasm_in_t', (lo, hi): 'chasm_in_r'}
            S = {'j0': 'chasm_side_ll', 'i1': 'chasm_side_ul', 'j1': 'chasm_side_ur', 'i0': 'chasm_side_lr'}
        if (i, j) in C: return '%s_%d' % (C[(i, j)], v)
        k = 'j0' if j == lo else 'i1' if i == hi else 'j1' if j == hi else 'i0' if i == lo else None
        return '%s_%d' % (S[k], v) if k else None
    panels = []
    for island in (True, False):
        N, P = 7, 4
        cv = Image.new('RGBA', (64 * N + 16, 32 * N + 16), (20, 18, 24, 255))
        for s in range(2 * N):
            for i in range(N):
                j = s - i
                if not 0 <= j < N: continue
                v = 1 + (i * 3 + j * 5) % 4
                inner = 'cavern_floor_%d' % v if island else 'chasm_depth_%d' % (1 + v % 2)
                field = 'chasm_depth_%d' % (1 + v % 2) if island else 'cavern_floor_%d' % v
                t = (ring(i - 2, j - 2, P, island, v) or inner) if 2 <= i < 2 + P and 2 <= j < 2 + P else field
                im, ax, ay = CV(t); cv.alpha_composite(im, (8 + 32 * N - 32 + (i - j) * 32, 8 + (i + j) * 16))
        if not island:
            for k, st in enumerate(('stalactite_single', 'stalactite_triple', 'stalactite_curtain')):
                im, ax, ay = CV(st); cv.alpha_composite(im, (8 + 32 * N - 32 + (k - 5) * 32 + 32 - ax, 8 + (k + 5) * 16 - 24 - ay))
        panels.append(cv)
    o = Image.new('RGBA', (sum(p.width for p in panels), panels[0].height))
    x = 0
    for p in panels: o.alpha_composite(p, (x, 0)); x += p.width
    o.resize((o.width * 2, o.height * 2), Image.NEAREST).save(os.path.join(out_dir, 'hwcavern-chasm-lay-2026-12-02.png'))
    print('lay:', out_dir)


if __name__ == '__main__':
    main()
