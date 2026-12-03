"""DEEP16 pipeline 2 (generated art): water that moves -- the art desk's DEEP16-WATER-CUTTER-HANDOFF (art-wanted section 110, paste 3), sorted to deep16/_src/water/handoff/.

    python -I tools/water-sheet.py [path to the unpacked delivery]      (writes deep16/art/waterfloor_p1, waterfall_p1 .png/.json)
    python -I tools/water-sheet.py check                                (also dev/visions/water-check-<sheet>.png: each loop's first frame at 2x on its footprint)
    python -I tools/water-sheet.py lay <out.png>                        (a test lay: a pool with its shore, a stream, a fall with its splash, a spout, a trickle, a drip; four frames)

Two sheets, one a page, each cell cut from the 1X page at its WATER-PAGE-N-CELL-MAP.json `1x` rectangle (the 4X atlases, the illustrated sources and the previews were read, not cut):
  waterfloor_p1  page 1: 68 loops of four frames (272 cels) on the floor diamond, 64 x 32, anchor the TOP VERTEX (32,0) as hwfloor_p1's and cavefloor_p1's: SHALLOW (the
                 approved loop is V1), DEEP, CAVE-POOL, STREAM-X (flows screen lower-right), STREAM-Y (lower-left), SHORE-UL/UR/LR/LL (rock on that screen side),
                 SHORE-OUT-T/R/B/L (rock fills that corner), SHORE-IN-T/R/B/L (water fills that corner); four variants a family. Every mask is checked against
                 hwfloor_p1's ROAD-X, pixel for pixel (the caves' diamond), so water meets the caves' and the highway's floors with no hole and no overlap.
  waterfall_p1   page 2: 9 loops of four frames (36 cels) on 72 x 132, anchor (36,94) the top vertex of the 1 x 1 ground square (cavewall_p1's convention): FALL-X/Y
                 (replaces a cave wall section; every occupied column 84 px), FALL-SPLASH-X/Y (overlay in front, the fall's clock), SPOUT-X/Y (a standing prop: wall,
                 mouth, arc and basin), TRICKLE-X/Y (overlay on an 84 px face), DRIP-RINGS (pool surface overlay, any facing).
A TILE IS A LOOP: its name is the loop id in lower case, '-' to '_' (shallow_v1, fall_splash_x), and its value holds the four frames' boxes in play order, as the inn's
flames do (innprops_p1 inn_flameC); `fps` names each loop's rate and `cells` its playback_ms, family, variant, facing, layer and contact. All adjacent squares of one
family play on one shared clock, no per-square offset; a fall and its splash share a clock. Laid on no map: stock.
Each cel is VERIFIED: the page's own pixels at the rectangle, the stated size, hard alpha, every opaque pixel ON the 64-colour palette (snapped after, counted),
a floor the diamond with its 1,024 pixels, a FALL's occupied columns 84 px tall.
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
INSIDE = np.abs(xs + 0.5 - 32) / 32.0 + np.abs(ys + 0.5 - 16) / 16.0 <= 1.0 + 1e-6      # (the highway's diamond, as caves-sheet.py)
PAGES = [('waterfloor_p1', 1, 'WATER-PAGE-1-1X.png', 'floor'), ('waterfall_p1', 2, 'WATER-PAGE-2-1X.png', 'fall')]
NOTES = {
    'floor': 'Water that moves, the floor (tools/water-sheet.py, the art desk\'s DEEP16-WATER-CUTTER-HANDOFF page 1, art-wanted section 110 paste 3, 2026-12-02): 68 loops on the floor diamond, the HIGHWAY\'s phase (= cavefloor_p1). A tile is a LOOP: four boxes x,y,w,h,ax,ay in play order (1-2-3-4-1), anchor the top vertex (32,0); `fps` its rate, `cells` its family, variant and playback_ms. One shared clock for a family, no per-square offset. STREAM-X flows screen lower-right, STREAM-Y lower-left: lay them along the matching grid vector. SHORE-<UL|UR|LR|LL> rock on that screen side; SHORE-OUT-<T|R|B|L> rock fills that corner; SHORE-IN-<T|R|B|L> water fills that corner; the rock holds still, the water moves. A POND\'s ring (the art desk\'s SHORE-POCKET-3X3, matched cel for cel; i runs screen lower-right, j lower-left): the top corner (min i, min j) SHORE-IN-B, the right corner (max i, min j) SHORE-IN-L, the bottom (max i, max j) SHORE-IN-T, the left (min i, max j) SHORE-IN-R; the edges min j SHORE-UR, max i SHORE-LR, max j SHORE-LL, min i SHORE-UL. An ISLAND\'s ring (SHORE-ISLAND-3X3) is the same places with OUT for IN: top OUT-B, right OUT-L, bottom OUT-T, left OUT-R, edges min j LL, max i UL, max j UR, min i LR. No shallow-to-deep edge is drawn. Depth, traversal and sound are the map\'s.',
    'fall': 'Water that moves, falling (tools/water-sheet.py, DEEP16-WATER-CUTTER-HANDOFF page 2, 2026-12-02): 9 loops on 72 x 132, four boxes a tile in play order, anchor (36,94) the top vertex of the ground square (= cavewall_p1). `cells` names facing, layer, contact (native px in the cell) and rise. FALL-X/Y replaces a cave wall section (84 px); FALL-SPLASH-X/Y is drawn above wall and floor on the FALL\'s own clock; SPOUT-X/Y a standing prop; TRICKLE-X/Y lays over an 84 px face from the wall\'s origin; DRIP-RINGS a pool-surface overlay (the drop meets the water on frame 2).'}


def tname(cid):
    return cid.lower().replace('-', '_')


EARTH = os.path.join('water', 'earth-shore-1202', 'handoff')   # (the earth shore, asked again in the return of 12-02g: DEEP16-EARTH-SHORE-CUTTER-HANDOFF)


def cut(src, page, png, kind, cmapfile=None):
    cmap = json.load(open(os.path.join(src, 'production', cmapfile or 'WATER-PAGE-%d-CELL-MAP.json' % page), encoding='utf-8'))
    cm, loops = cmap['1x'], cmap['loops']
    pg = np.array(Image.open(os.path.join(src, 'production', png)).convert('RGBA'))
    want = {'floor': (64, 32), 'fall': (72, 132)}[kind]
    frames = {}; fails, notes, off, moved, n = [], [], 0, 0, 0
    for cid, c in cm.items():
        x, y, w, h = c['rect_xywh']
        img = pg[y:y + h, x:x + w].copy(); bad = []; n += 1
        if (w, h) != want: bad.append('size %dx%d' % (w, h))
        a = img[..., 3]
        if ((a > 0) & (a < 255)).any(): bad.append('soft alpha (%d px)' % int(((a > 0) & (a < 255)).sum()))
        solid = a > 0
        o = sum(1 for p in map(tuple, img[solid][:, :3]) if p not in PALSET); off += o
        if o: bad.append('%d px off the palette' % o)
        if not solid.any(): bad.append('empty')
        if kind == 'floor':
            if int((solid != INSIDE).sum()): bad.append('mask differs from the highway diamond at %d px' % int((solid != INSIDE).sum()))
        elif c['loop'].startswith('FALL-') and not c['loop'].startswith('FALL-SPLASH'):
            hs = solid.sum(0); occ = hs[hs > 0]
            if len(occ) and (occ.min() != 84 or occ.max() != 84): notes.append('%s: occupied columns %d to %d px tall (%d columns)' % (cid, occ.min(), occ.max(), len(occ)))
        if bad: fails.append('%s: %s' % (cid, '; '.join(bad)))
        sn = pix.snap(img[..., :3].astype(np.float32) / 255.0)
        g = np.zeros_like(img); g[solid, :3] = sn[solid]; g[solid, 3] = 255
        moved += int((solid & (g[..., :3] != img[..., :3]).any(-1)).sum())
        frames.setdefault(c['loop'], {})[c['frame_index']] = g
    items, cells, fps = [], {}, {}
    for lid, L in loops.items():
        fr = frames.get(lid, {})
        if sorted(fr) != [0, 1, 2, 3]: fails.append('%s: frames %s' % (lid, sorted(fr)))
        ax, ay = L['anchor_px']; nm = tname(lid)
        for i in L['frame_order']:                                     # (1-based play order)
            items.append((nm, dict(g=fr[i - 1], ax=int(ax), ay=int(ay), foot=list(L.get('footprint_squares', [1, 1])))))
        ms = L.get('playback_ms', L.get('frame_duration_ms'))           # (the earth shore's map says frame_duration_ms)
        meta = {'page': 'PAGE-%d' % page if not cmapfile else 'EARTH-SHORE', 'id': lid, 'frames': len(L['frame_order']), 'playback_ms': ms}
        for k in ('family', 'variant', 'facing', 'layer', 'contact_px', 'contact_reference', 'rise_px', 'visible_wall_width_px', 'shore_type', 'screen_direction'):
            if k in L and L[k] is not None: meta[k] = L[k]
        cells[nm] = meta; fps[nm] = round(1000.0 / ms, 3)
    return items, cells, fps, fails, notes, off, moved, n


def main():
    args = [a for a in sys.argv[1:] if a not in ('check', 'lay') and not a.endswith('.png')]
    src = args[0] if args else os.path.join(pix.SRC, 'water', 'handoff')
    for name, page, png, kind in PAGES:
        items, cells, fps, fails, notes, off, moved, n = cut(src, page, png, kind)
        if kind == 'floor' and os.path.isdir(os.path.join(pix.SRC, EARTH)):   # (APPENDED after page 1's 68: their names and places kept)
            r = cut(os.path.join(pix.SRC, EARTH), 1, 'SHORE-EARTH-1X.png', 'floor', 'SHORE-EARTH-CELL-MAP.json')
            items += r[0]; cells.update(r[1]); fps.update(r[2]); fails += r[3]; notes += r[4]; off += r[5]; moved += r[6]; n += r[7]
        sheet, tiles = IP.pack(items, width=1024)
        Image.fromarray(sheet, 'RGBA').save(os.path.join(pix.ART, name + '.png'), optimize=True)
        fw, fh = {'floor': (64, 64), 'fall': (72, 132)}[kind]
        meta = {'_note': NOTES[kind], 'image': 'art/%s.png' % name, 'fw': fw, 'fh': fh, 'ax': fw // 2, 'ay': 48 if kind == 'floor' else 94, 'prop': True, 'anims': {},
                'fps': fps, 'tiles': tiles, 'cells': cells,
                'source': 'generated by the art desk (2026-12-02, DEEP16-WATER-CUTTER-HANDOFF: deep16/_src/water/handoff), cut by tools/water-sheet.py'}
        with open(os.path.join(pix.ART, name + '.json'), 'w', encoding='utf-8') as fh_:
            json.dump(meta, fh_, indent=1)
        print('%s: %d loops, %d cels, %d VERIFIED, %d px off the palette, %d moved by the snap; %d x %d' % (name, len(cells), n, n - len(fails), off, moved, sheet.shape[1], sheet.shape[0]))
        for f in fails: print('  FAIL', f)
        for n_ in notes: print('  note', n_)
        if kind == 'floor':
            hw = json.load(open(os.path.join(pix.ART, 'hwfloor_p1.json'), encoding='utf-8'))['tiles']['road_x1'].split(' ')[0].split(',')
            hx, hy, hw_, hh = [int(v) for v in hw[:4]]
            hs = np.array(Image.open(os.path.join(pix.ART, 'hwfloor_p1.png')).convert('RGBA'))[hy:hy + hh, hx:hx + hw_, 3] > 0
            print('  highway ROAD-X1 mask == every water floor mask:', all(((p['g'][..., 3] > 0) == hs).all() for n_, p in items))
            sv1 = os.path.join(src, 'previews', 'page-1', 'SHALLOW-WATER-3X3-LOOP-1X.gif')
            if os.path.exists(sv1): print('  (the approved SHALLOW-V1 loop preview is %s)' % os.path.relpath(sv1, src))
        if 'check' in sys.argv[1:]: IP.check([it for i, it in enumerate(items) if i % 4 == 0], 'water-check-%s.png' % name)
    if 'lay' in sys.argv[1:]:
        out = [a for a in sys.argv[1:] if a.endswith('.png')]
        lay(out[0] if out else os.path.join(ROOT, 'dev', 'visions', 'water-lay.png'))


def lay(out):
    """a test lay on the cave floor: a 5x5 pool (DEEP in the middle, SHALLOW ring, the shore round it), a STREAM-X run, a fall with its splash on a wall,
    a spout, a trickle and a drip -- four frames side by side, 2x"""
    def load(name):
        m = json.load(open(os.path.join(pix.ART, name + '.json'), encoding='utf-8'))
        im = Image.open(os.path.join(pix.ART, name + '.png')).convert('RGBA')
        def get(t, f=0):
            b = [int(v) for v in m['tiles'][t].split(' ')[f].split(',')]
            return im.crop((b[0], b[1], b[0] + b[2], b[1] + b[3])), b[4], b[5]
        return get
    W, F, C, Wl = load('waterfloor_p1'), load('waterfall_p1'), load('cavefloor_p1'), load('cavewall_p1')
    N = 12; OX, OY = 32 * N + 40, 160
    def scr(i, j): return OX + (i - j) * 32, OY + (i + j) * 16
    # the pool: squares (2..6, 2..6), the shore its ring
    def floor_at(i, j):
        if 3 <= i <= 5 and 3 <= j <= 5: return ('w', 'deep_v%d' % (1 + (i + j) % 4)) if (i, j) == (4, 4) else ('w', 'shallow_v%d' % (1 + (i * 3 + j) % 4))
        if 2 <= i <= 6 and 2 <= j <= 6:
            lo_i, hi_i, lo_j, hi_j = i == 2, i == 6, j == 2, j == 6     # (the art desk's SHORE-POCKET-3X3, matched cel for cel: a pond's ring)
            if lo_i and lo_j: return ('w', 'shore_in_b_v1')
            if hi_i and lo_j: return ('w', 'shore_in_l_v1')
            if hi_i and hi_j: return ('w', 'shore_in_t_v1')
            if lo_i and hi_j: return ('w', 'shore_in_r_v1')
            if lo_j: return ('w', 'shore_ur_v%d' % (1 + i % 4))
            if hi_i: return ('w', 'shore_lr_v%d' % (1 + j % 4))
            if hi_j: return ('w', 'shore_ll_v%d' % (1 + i % 4))
            return ('w', 'shore_ul_v%d' % (1 + j % 4))
        if j == 9 and 1 <= i <= 10: return ('w', 'stream_x_v%d' % (1 + i % 4))
        return ('c', 'cave_floor_%d' % (1 + (i * 7 + j * 3) % 4))
    frames = []
    for f in range(4):
        cv = Image.new('RGBA', (64 * N + 80, 32 * N + 300), (20, 18, 24, 255))
        for s in range(2 * N):
            for i in range(N):
                j = s - i
                if not 0 <= j < N: continue
                kind, t = floor_at(i, j)
                try: im, ax, ay = (W(t, f) if kind == 'w' else C(t, 0))
                except KeyError: continue
                x, y = scr(i, j); cv.alpha_composite(im, (x - ax, y - ay))
        for t, (i, j) in (('trickle_x', (9, 1)), ('fall_x', (9, 3)), ('fall_splash_x', (9, 3)), ('spout_y', (1, 7)), ('drip_rings', (4, 4))):
            im, ax, ay = F(t, f); x, y = scr(i, j); cv.alpha_composite(im, (x - ax, y - ay))
        frames.append(cv)
    sheet = Image.new('RGBA', (frames[0].width * 2, frames[0].height * 2), (0, 0, 0, 255))
    for k, fr in enumerate(frames): sheet.paste(fr, ((k % 2) * fr.width, (k // 2) * fr.height))
    os.makedirs(os.path.dirname(out), exist_ok=True); sheet.save(out)
    frames[0].save(out.replace('.png', '-f1.png'))
    g = [fr.convert('RGB') for fr in frames]; g[0].save(out.replace('.png', '.gif'), save_all=True, append_images=g[1:], duration=240, loop=0, disposal=2)
    print('lay:', out)


if __name__ == '__main__':
    main()
