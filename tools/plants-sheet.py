"""DEEP16 pipeline 2 (generated art): plants in a breeze -- the art desk's DEEP16-PLANTS-CUTTER-HANDOFF (art-wanted section 110, paste 4), sorted to
deep16/_src/plants-110/handoff/.

    python -I tools/plants-sheet.py [path to the unpacked delivery]      (writes deep16/art/planttree_p1, plantlow_p1 .png/.json)
    python -I tools/plants-sheet.py lay <out.png>                       (a test lay: every plant on the open road's grass, the oak's crown faded; four frames)

Two sheets, one a page, each cel cut from the 1X page at its PLANTS-PAGE-N-CELL-MAP.json `1x` rectangle (the 4X pages and the previews were read, not cut):
  planttree_p1  page 1: 176 x 208, anchor (88,171) the TOP VERTEX of the one-square footprint (root contact 88,187): OAK, YOUNG-OAK, PINE, DEAD-TREE, each as
                -WHOLE (draw it alone), -TRUNK and -CROWN (draw the trunk, then the crown at the same place and frame, the crown faded when a figure stands behind:
                the art desk's preview fades it to 28%); STUMP, one still.
  plantlow_p1   page 2: 72 x 72, anchor (36,38) the top vertex (root 36,54): GRASS-TUFT-A/B/C, REEDS-CATTAIL, REEDS-PLUME, BUSH, BERRY-BUSH, FERNS; CAVE-MUSHROOMS, a still.
A TILE IS A LOOP, as the water's: the row's name in lower case, '-' to '_' (oak_whole, reeds_cattail), its frames' boxes in play order; `fps` each row's rate, `cells`
its part, height and contact. VERIFIED: hard alpha, every pixel on the 64 colours (snapped after, counted), nothing touching its cell's edge. Laid on no map: stock.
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
PAGES = [('planttree_p1', 1, (176, 208)), ('plantlow_p1', 2, (72, 72))]
NOTES = {
    'planttree_p1': 'Trees in a breeze (tools/plants-sheet.py, the art desk\'s DEEP16-PLANTS-CUTTER-HANDOFF page 1, art-wanted 110 paste 4, 2026-12-02): a tile is a loop, its frames\' boxes in play '
                    'order, 176 x 208, anchor (88,171) the top vertex of the one-square footprint. <tree>_whole alone; or <tree>_trunk then <tree>_crown at the same place and frame, '
                    'the crown faded on an overlap trigger (the art desk\'s test: 28%). oak, young_oak, pine, dead_tree; stump_whole a still. `fps` each loop\'s rate.',
    'plantlow_p1': 'Low plants in a breeze (tools/plants-sheet.py, DEEP16-PLANTS-CUTTER-HANDOFF page 2, 2026-12-02): a tile is a loop, 72 x 72, anchor (36,38) the top vertex of the square '
                   '(root 36,54): grass_tuft_a/b/c, reeds_cattail, reeds_plume (at a wet bank: the root nudged -3,-2 toward the land), bush, berry_bush, ferns; cave_mushrooms a still.'}


def cut(src, page, want):
    cmap = json.load(open(os.path.join(src, 'production', 'PLANTS-PAGE-%d-CELL-MAP.json' % page), encoding='utf-8'))
    pg = np.array(Image.open(os.path.join(src, 'production', 'PLANTS-PAGE-%d-1X.png' % page)).convert('RGBA'))
    frames, fails, off, moved, n = {}, [], 0, 0, 0
    for cid, c in cmap['1x'].items():
        x, y, w, h = c['rect_xywh']; img = pg[y:y + h, x:x + w].copy(); bad = []; n += 1
        if (w, h) != want: bad.append('size %dx%d' % (w, h))
        a = img[..., 3]
        if ((a > 0) & (a < 255)).any(): bad.append('soft alpha')
        solid = a > 0
        if not solid.any(): bad.append('empty')
        else:
            ys, xs = np.where(solid)
            if ys[0] == 0 or xs[0] == 0 or xs[-1] == w - 1 or ys[-1] == h - 1: bad.append('touches its cell\'s edge')
        o = sum(1 for p in map(tuple, img[solid][:, :3]) if p not in PALSET); off += o
        if o: bad.append('%d px off the palette' % o)
        if bad: fails.append('%s: %s' % (cid, '; '.join(bad)))
        sn = pix.snap(img[..., :3].astype(np.float32) / 255.0)
        g = np.zeros_like(img); g[solid, :3] = sn[solid]; g[solid, 3] = 255
        moved += int((solid & (g[..., :3] != img[..., :3]).any(-1)).sum())
        frames.setdefault(c['row'], {})[c['frame_index']] = g
    items, cells, fps = [], {}, {}
    for rid, L in cmap['rows'].items():
        fr = frames[rid]; order = L.get('frame_order') or [1]
        if sorted(fr) != list(range(len(order))): fails.append('%s: frames %s' % (rid, sorted(fr)))
        nm = rid.lower().replace('-', '_'); ax, ay = L['anchor_px']
        for i in order: items.append((nm, dict(g=fr[i - 1], ax=int(ax), ay=int(ay), foot=list(L.get('footprint_squares', [1, 1])))))
        ms = L.get('frame_duration_ms')
        cells[nm] = {k: L[k] for k in ('part', 'ground_contact_px', 'footprint_squares') if k in L}
        cells[nm].update(id=rid, frames=len(order), playback_ms=ms)
        if ms: fps[nm] = round(1000.0 / ms, 3)
    return items, cells, fps, fails, off, moved, n


def main():
    args = [a for a in sys.argv[1:] if a != 'lay' and not a.endswith('.png')]
    src = args[0] if args else os.path.join(pix.SRC, 'plants-110', 'handoff')
    for name, page, want in PAGES:
        items, cells, fps, fails, off, moved, n = cut(src, page, want)
        sheet, tiles = IP.pack(items, width=2048 if page == 1 else 1024)
        Image.fromarray(sheet, 'RGBA').save(os.path.join(pix.ART, name + '.png'), optimize=True)
        meta = {'_note': NOTES[name], 'image': 'art/%s.png' % name, 'fw': want[0], 'fh': want[1], 'ax': items[0][1]['ax'], 'ay': items[0][1]['ay'], 'prop': True, 'anims': {},
                'fps': fps, 'tiles': tiles, 'cells': cells,
                'source': 'generated by the art desk (2026-12-02, DEEP16-PLANTS-CUTTER-HANDOFF: deep16/_src/plants-110/handoff), cut by tools/plants-sheet.py'}
        with open(os.path.join(pix.ART, name + '.json'), 'w', encoding='utf-8') as fh:
            json.dump(meta, fh, indent=1)
        print('%s: %d loops, %d cels, %d VERIFIED, %d px off the palette, %d moved by the snap; %d x %d' % (name, len(cells), n, n - len(fails), off, moved, sheet.shape[1], sheet.shape[0]))
        for f in fails: print('  FAIL', f)
    if 'lay' in sys.argv[1:]:
        outs = [a for a in sys.argv[1:] if a.endswith('.png')]
        lay(outs[0] if outs else os.path.join(ROOT, 'dev', 'visions', 'plants-lay.png'))


def lay(out):
    def L(n):
        m = json.load(open(os.path.join(pix.ART, n + '.json'), encoding='utf-8')); im = Image.open(os.path.join(pix.ART, n + '.png')).convert('RGBA')
        def get(t, f=0):
            bs = m['tiles'][t].split(' '); b = [int(v) for v in bs[f % len(bs)].split(',')]
            return im.crop((b[0], b[1], b[0] + b[2], b[1] + b[3])), b[4], b[5]
        return get, m
    G, _ = L('roadfloor_p1'); T, tm = L('planttree_p1'); P, pm = L('plantlow_p1')
    N = 10; ox, oy = 32 * N + 40, 200
    trees = [('oak_whole', 2, 2), ('young_oak_whole', 5, 2), ('pine_whole', 8, 2), ('dead_tree_whole', 2, 6), ('stump_whole', 5, 5)]
    faded = ('oak', 8, 6)
    lows = [n for n in pm['tiles']]
    frames = []
    for f in range(4):
        cv = Image.new('RGBA', (64 * N + 80, 32 * N + 260), (20, 18, 24, 255))
        for s in range(2 * N):
            for i in range(N):
                j = s - i
                if 0 <= j < N:
                    t, ax, ay = G('grass_%d' % (1 + (i * 3 + j) % 4)); cv.alpha_composite(t, (ox + (i - j) * 32 - ax, oy + (i + j) * 16 - ay))
        things = [(i + j, 'T', nm, i, j) for nm, i, j in trees] + [(faded[1] + faded[2], 'F', faded[0], faded[1], faded[2])]
        things += [(i + 1 + (k % 3) * 3 + 0.5, 'P', nm, 1 + (k % 3) * 3, 8 - k // 3) for k, nm in enumerate(lows) for i in [0]]
        for _, kind, nm, i, j in sorted(things):
            x, y = ox + (i - j) * 32, oy + (i + j) * 16
            if kind == 'F':
                tr, ax, ay = T(nm + '_trunk', f); cv.alpha_composite(tr, (x - ax, y - ay))
                cr, ax, ay = T(nm + '_crown', f); a = np.array(cr); a[..., 3] = (a[..., 3] * 0.28).astype(np.uint8)
                cv.alpha_composite(Image.fromarray(a), (x - ax, y - ay))
            else:
                im, ax, ay = (T if kind == 'T' else P)(nm, f); cv.alpha_composite(im, (x - ax, y - ay))
        frames.append(cv)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    frames[0].resize((frames[0].width * 2, frames[0].height * 2), Image.NEAREST).save(out)
    g = [fr.convert('RGB') for fr in frames]; g[0].save(out.replace('.png', '.gif'), save_all=True, append_images=g[1:], duration=300, loop=0)
    print('lay:', out)


if __name__ == '__main__':
    main()
