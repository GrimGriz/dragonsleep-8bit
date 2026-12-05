"""DEEP16 pipeline 2 (generated art): the road fields' outdoor rock -- the art desk's OUTDOOR-ROCK-114-CUTTER-HANDOFF (art-wanted section 114, paste 1: boulders and
scree), sorted to deep16/_src/outdoor-rock-114/paste1-1205/handoff/.

    python -I tools/outdoorrock-sheet.py [path to the unpacked delivery]      (writes deep16/art/outdoorrock_p1, scree_p1 .png/.json)

Two sheets, one a page, each cell cut from the 1X page at its OUTDOOR-ROCK-PAGE-N-CELL-MAP.json `1x` rectangle (the 4X pages, the previews and the illustrations
were read, not cut):
  outdoorrock_p1  page 1: 176 x 224, anchor (88,171) the TOP VERTEX of the footprint's back square (the trees' kit): GRANITE-1..3, SLATE-1..2, MOSSY-1..2, SPLIT-1
                  (1 x 1, about 56 px), SHELF-GRANITE-X/Y and SHELF-SLATE-X/Y (2 x 1 along x, 1 x 2 along y, about 40 px), each as -WHOLE (draw it alone), -BASE
                  and -TOP (draw the base, then the top at the same place, the top faded when a figure stands behind: the art desk's preview 28%; the two make the
                  whole exactly) and -LOW (a near-side hump, 9 px at most). Names in lower case, '-' to '_' (granite_1_whole, shelf_slate_y_top).
  scree_p1        page 2: 64 x 32, anchor (32,0) the top vertex of the square: SCREE-GRASS-1..4, SCREE-EARTH-1..4, SCREE-SLATE-1..2 -- flat overlays, the ground
                  showing between the stones.
`cells` keeps each cell's footprint, layer, group, axis and rise from the cell map. VERIFIED: the size, hard alpha, every pixel on the 64 colours (snapped after,
counted), a standing rock not touching its cell's edge; base and top together equal the whole. Laid by deep16/js/outdoorrock.js on THE WORLD's road fields.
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
PAGES = [('outdoorrock_p1', 1, 'BOULDERS', (176, 224), True), ('scree_p1', 2, 'SCREE', (64, 32), False)]
NOTES = {
    'outdoorrock_p1': 'Boulders and rock shelves in the open (tools/outdoorrock-sheet.py, the art desk\'s OUTDOOR-ROCK-114-CUTTER-HANDOFF page 1, art-wanted 114 paste 1, 2026-12-05): '
                      '176 x 224, anchor (88,171) the top vertex of the footprint\'s back square. granite_1..3, slate_1..2, mossy_1..2, split_1 (1 x 1), shelf_granite_x/y, '
                      'shelf_slate_x/y (2 x 1, 1 x 2), each _whole, _base, _top (the base then the top, the top faded when one stands behind), _low (a near-side hump).',
    'scree_p1': 'Scree, flat overlays (tools/outdoorrock-sheet.py, OUTDOOR-ROCK-114-CUTTER-HANDOFF page 2, 2026-12-05): 64 x 32, anchor (32,0) the top vertex of the square: '
                'scree_grass_1..4 (on grass), scree_earth_1..4 (on bare earth or road), scree_slate_1..2 (on dark slate).'}


def cut(src, page, word, want, standing):
    cmap = json.load(open(os.path.join(src, 'production', 'OUTDOOR-ROCK-PAGE-%d-CELL-MAP.json' % page), encoding='utf-8'))['1x']
    pg = np.array(Image.open(os.path.join(src, 'production', 'OUTDOOR-ROCK-PAGE-%d-%s-1X.png' % (page, word))).convert('RGBA'))
    items, cells, fails, off, moved, got = [], {}, [], 0, 0, {}
    for cid in sorted(cmap['cells']):
        c = cmap['cells'][cid]; x, y, w, h = c['rect']; img = pg[y:y + h, x:x + w].copy(); bad = []
        if (w, h) != want: bad.append('size %dx%d' % (w, h))
        a = img[..., 3]
        if ((a > 0) & (a < 255)).any(): bad.append('soft alpha')
        solid = a > 0
        if not solid.any(): bad.append('empty')
        elif standing:
            ys, xs = np.where(solid)
            if ys.min() == 0 or xs.min() == 0 or xs.max() == w - 1 or ys.max() == h - 1: bad.append('touches its cell\'s edge')
        o = sum(1 for p in map(tuple, img[solid][:, :3]) if p not in PALSET); off += o
        if o: bad.append('%d px off the palette' % o)
        sn = pix.snap(img[..., :3].astype(np.float32) / 255.0)
        g = np.zeros_like(img); g[solid, :3] = sn[solid]; g[solid, 3] = 255
        moved += int((solid & (g[..., :3] != img[..., :3]).any(-1)).sum())
        if bad: fails.append('%s: %s' % (cid, '; '.join(bad)))
        nm = cid.lower().replace('-', '_'); ax, ay = c['ground_anchor']; got[cid] = g
        items.append((nm, dict(g=g, ax=int(ax), ay=int(ay), foot=list(c.get('footprint_squares', [1, 1])))))
        cells[nm] = {k: c[k] for k in ('footprint_squares', 'layer', 'group', 'world_axis', 'nominal_rise_px', 'max_measured_rise_px', 'ground_contact', 'terrain', 'opaque_px') if k in c}
        cells[nm]['id'] = cid
    # the base and the top make the whole, pixel for pixel (the art desk's word, checked)
    for cid, c in cmap['cells'].items():
        if c.get('layer') != 'whole': continue
        m = c.get('matching_cells') or {}; b, t = got.get(m.get('base')), got.get(m.get('top'))
        if b is None or t is None: fails.append('%s: no base or top' % cid); continue
        comp = b.copy(); tm = t[..., 3] > 0; comp[tm] = t[tm]
        if not np.array_equal(comp[..., 3] > 0, got[cid][..., 3] > 0) or (comp[got[cid][..., 3] > 0] != got[cid][got[cid][..., 3] > 0]).any(): fails.append('%s: base + top != whole' % cid)
    return items, cells, fails, off, moved


def main():
    args = [a for a in sys.argv[1:]]
    src = args[0] if args else os.path.join(pix.SRC, 'outdoor-rock-114', 'paste1-1205', 'handoff')
    for name, page, word, want, standing in PAGES:
        items, cells, fails, off, moved = cut(src, page, word, want, standing)
        sheet, tiles = IP.pack(items, width=2048 if standing else 512)
        Image.fromarray(sheet, 'RGBA').save(os.path.join(pix.ART, name + '.png'), optimize=True)
        meta = {'_note': NOTES[name], 'image': 'art/%s.png' % name, 'fw': want[0], 'fh': want[1], 'ax': items[0][1]['ax'], 'ay': items[0][1]['ay'], 'prop': True, 'anims': {},
                'tiles': tiles, 'cells': cells,
                'source': 'generated by the art desk (2026-12-05, OUTDOOR-ROCK-114-CUTTER-HANDOFF: deep16/_src/outdoor-rock-114/paste1-1205/handoff), cut by tools/outdoorrock-sheet.py'}
        with open(os.path.join(pix.ART, name + '.json'), 'w', encoding='utf-8') as fh:
            json.dump(meta, fh, indent=1)
        print('%s: %d cells, %d VERIFIED, %d px off the palette, %d moved by the snap; %d x %d' % (name, len(items), len(items) - len(fails), off, moved, sheet.shape[1], sheet.shape[0]))
        for f in fails: print('  FAIL', f)


if __name__ == '__main__':
    main()
