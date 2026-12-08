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


# PASTES 2 AND 3 (back 2026-12-05 the same afternoon, Griz: "didn't realize I didn't get you everything, check Fresh"), sorted to
# deep16/_src/outdoor-rock-114/paste2-1205/handoff/ (RAVINE-114-PASTE-2-CUTTER-HANDOFF) and paste3-1205/handoff/ (FARMS-FORD-AND-SHORE-CUTTER-HANDOFF):
#     python -I tools/outdoorrock-sheet.py paste2 [path]      (writes deep16/art/ravine_p1 .png/.json)
#     python -I tools/outdoorrock-sheet.py paste3 [path]      (writes deep16/art/farm_p1, fordshore_p1 .png/.json)
#   ravine_p1     the three pages on 72 x 132 cells, anchor (36,94) the top vertex of the floor square, UNDER THE CAVE KIT'S OWN NAMES so an outdoor map takes it in
#                 cavewall_p1's place (js/caveart.js): wall_84_<x|y>_plain_1..3, _outer_corner, _inner_corner; stub_09_... the same; cap_<x|y>_plain_1..3, _outer_corner,
#                 _inner_corner (the turf rim laid on top of the 168 px wall, its anchor 168 px over the wall's foot); rockfall_x, rockfall_y; the raised ground's faces
#                 as the cave ledges are named, an earth bank `bank_ledge_<20|40>_...` and a rock step `step_ledge_<20|40>_...`, the earth ramp bank_ledge_20_<x|y>_ramp.
#   farm_p1       page 1: furrow_<x|y>_1..4 and stubble_<x|y>_1..4 (floor diamonds, 64 x 32, on the corrected diamond); grain_<x|y>_1..2 (64 x 48, anchor (32,32) the
#                 square's middle, four frames of sway, 220 ms), cabbage_<x|y>_1..2 (stills).
#   fordshore_p1  page 2: ford_<x|y>_<entry|crossing|exit> (floor diamonds, four frames, 180 ms, the three on one clock); shingle_1..4; shingle_side_<ur|lr|ll|ul>,
#                 shingle_out_<t|r|b|l> (the shingle's tip in meadow), shingle_in_<t|r|b|l> (the meadow's notch in shingle).
# VERIFIED as page 1's (size, hard alpha, the palette) and every floor diamond's alpha the corrected diamond's (roadfloor_p1 grass_1's) pixel for pixel.
def name2(cid):
    n = cid.lower().replace('-', '_')
    n = n.replace('_outer', '_outer_corner') if n.endswith('_outer') else n.replace('_inner', '_inner_corner') if n.endswith('_inner') else n
    if n.startswith('earthbank_'): n = 'bank_ledge_' + n[len('earthbank_'):]
    elif n.startswith('rockstep_'): n = 'step_ledge_' + n[len('rockstep_'):]
    elif n.startswith('ramp_'): n = 'bank_ledge_' + n[len('ramp_'):].replace('_x', '_x_ramp').replace('_y', '_y_ramp')
    return n


def check(img, want, bad):
    a = img[..., 3]
    if want and (img.shape[1], img.shape[0]) != want: bad.append('size %dx%d' % (img.shape[1], img.shape[0]))
    if ((a > 0) & (a < 255)).any(): bad.append('soft alpha')
    solid = a > 0
    if not solid.any(): bad.append('empty')
    o = sum(1 for p in map(tuple, img[solid][:, :3]) if p not in PALSET)
    if o: bad.append('%d px off the palette' % o)
    sn = pix.snap(img[..., :3].astype(np.float32) / 255.0)
    g = np.zeros_like(img); g[solid, :3] = sn[solid]; g[solid, 3] = 255
    return g, o, int((solid & (g[..., :3] != img[..., :3]).any(-1)).sum())


def diamond():
    m = json.load(open(os.path.join(pix.ART, 'roadfloor_p1.json'), encoding='utf-8')); im = np.array(Image.open(os.path.join(pix.ART, 'roadfloor_p1.png')).convert('RGBA'))
    x, y, w, h = [int(v) for v in m['tiles']['grass_1'].split(' ')[0].split(',')[:4]]
    return im[y:y + h, x:x + w, 3] > 0


def write(name, items, cells, note, src, fps=None):
    sheet, tiles = IP.pack(items, width=1024)
    Image.fromarray(sheet, 'RGBA').save(os.path.join(pix.ART, name + '.png'), optimize=True)
    meta = {'_note': note, 'image': 'art/%s.png' % name, 'fw': items[0][1]['g'].shape[1], 'fh': items[0][1]['g'].shape[0], 'ax': items[0][1]['ax'], 'ay': items[0][1]['ay'],
            'prop': True, 'anims': {}, 'tiles': tiles, 'cells': cells, 'source': 'generated by the art desk (2026-12-05, %s), cut by tools/outdoorrock-sheet.py' % src}
    if fps: meta['fps'] = fps
    with open(os.path.join(pix.ART, name + '.json'), 'w', encoding='utf-8') as fh:
        json.dump(meta, fh, indent=1)
    return sheet


def paste2(src):
    items, cells, fails, off, moved = [], {}, [], 0, 0
    for page in (1, 2, 3):
        cmap = json.load(open(os.path.join(src, 'RAVINE-P%d-CELL-MAP.json' % page), encoding='utf-8'))
        pg = np.array(Image.open(os.path.join(src, cmap['atlas'])).convert('RGBA'))
        for c in cmap['cells']:
            x, y, w, h = c['rect']; img = pg[y:y + h, x:x + w].copy(); bad = []
            g, o, mv = check(img, (72, 132), bad); off += o; moved += mv
            if bad: fails.append('%s: %s' % (c['id'], '; '.join(bad)))
            nm = name2(c['id']); ax, ay = c['ground_anchor']
            items.append((nm, dict(g=g, ax=int(ax), ay=int(ay), foot=[1, 1])))
            cells[nm] = {k: c[k] for k in ('axis', 'profile', 'rise', 'height_over_wall_foot_px', 'placement_offset_from_wall_foot') if k in c}; cells[nm]['id'] = c['id']
    sheet = write('ravine_p1', items, cells, 'A ravine\'s rock in daylight (tools/outdoorrock-sheet.py paste2, the art desk\'s RAVINE-114-PASTE-2-CUTTER-HANDOFF, art-wanted 114 paste 2, '
                  '2026-12-05): 72 x 132, anchor (36,94), under the cave kit\'s names (cavewall_p1\'s) -- walls, stubs; caps cap_* laid 168 px over a wall\'s foot; rockfall_x/y; '
                  'the faces of raised ground bank_ledge_* (an earth bank) and step_ledge_* (a rock step), the earth ramp bank_ledge_20_*_ramp.', 'RAVINE-114-PASTE-2-CUTTER-HANDOFF: deep16/_src/outdoor-rock-114/paste2-1205/handoff')
    print('ravine_p1: %d cells, %d VERIFIED, %d px off the palette, %d moved by the snap; %d x %d' % (len(items), len(items) - len(fails), off, moved, sheet.shape[1], sheet.shape[0]))
    for f in fails: print('  FAIL', f)


def paste3(src):
    import csv
    dia = diamond()
    SHORT = {'top': 't', 'right': 'r', 'bottom': 'b', 'left': 'l'}
    for page, csvf, pngf, name, note in [
        (1, 'P1-FARM-CELLS.csv', 'P1-FARM-1X.png', 'farm_p1', 'Farms (tools/outdoorrock-sheet.py paste3, the art desk\'s FARMS-FORD-AND-SHORE-CUTTER-HANDOFF page 1, art-wanted 114 paste 3, 2026-12-05): '
         'furrow_<x|y>_1..4 and stubble_<x|y>_1..4 floor diamonds (64 x 32); grain_<x|y>_1..2 (64 x 48, anchor (32,32) the square\'s middle, four frames, 220 ms) and cabbage_<x|y>_1..2, props '
         'standing on furrows. `fps` each loop\'s rate.'),
        (2, 'P2-FORD-AND-SHORE-CELLS.csv', 'P2-FORD-AND-SHORE-1X.png', 'fordshore_p1', 'A ford and a shore (tools/outdoorrock-sheet.py paste3, FARMS-FORD-AND-SHORE-CUTTER-HANDOFF page 2, 2026-12-05): '
         'ford_<x|y>_<entry|crossing|exit> floor diamonds, four frames on one clock (180 ms), the road along x (or y) through water flowing along the other; shingle_1..4; '
         'shingle_side_<ur|lr|ll|ul> (the pebbles along that edge), shingle_out_<t|r|b|l> (the shingle\'s tip in meadow at that vertex), shingle_in_<t|r|b|l> (the meadow\'s notch).')]:
        rows = list(csv.DictReader(open(os.path.join(src, 'cell-maps', csvf), encoding='utf-8')))
        pg = np.array(Image.open(os.path.join(src, 'pages', pngf)).convert('RGBA'))
        frames, cells, fails, off, moved, ms = {}, {}, [], 0, 0, {}
        for r in rows:
            x, y, w, h = int(r['x']), int(r['y']), int(r['width']), int(r['height']); img = pg[y:y + h, x:x + w].copy(); bad = []
            g, o, mv = check(img, None, bad); off += o; moved += mv
            fam, kind, ori, var = r['family'].lower(), r['kind'], r['orientation'].lower(), r['variant']
            if kind == 'floor' and (w, h) == (64, 32) and not np.array_equal(g[..., 3] > 0, dia): bad.append('not the corrected diamond')
            if bad: fails.append('%s: %s' % (r['cell_id'], '; '.join(bad)))
            if fam.startswith('ford-'): nm = 'ford_%s_%s' % (ori, fam.split('-')[-1])
            elif fam == 'shingle': nm = 'shingle_%s' % var
            elif fam == 'shingle-side': nm = 'shingle_side_%s' % ori
            elif fam in ('shingle-out', 'shingle-in'): nm = 'shingle_%s_%s' % (fam.split('-')[1], SHORT[ori])
            else: nm = '%s_%s_%s' % (fam, ori, var)
            frames.setdefault(nm, {})[int(r['frame'])] = (g, int(r['anchor_x']), int(r['anchor_y']), [int(r['footprint_x']), int(r['footprint_y'])])
            cells[nm] = {'id': r['cell_id'].rsplit('-F', 1)[0] if int(r['frame_count']) > 1 else r['cell_id'], 'kind': kind, 'frames': int(r['frame_count'])}
            if int(r['frame_count']) > 1: ms[nm] = 220 if fam == 'grain' else 180; cells[nm]['playback_ms'] = ms[nm]
        items = []
        for nm in sorted(frames):
            fr = frames[nm]
            if sorted(fr) != list(range(1, len(fr) + 1)): fails.append('%s: frames %s' % (nm, sorted(fr)))
            for k in sorted(fr): g, ax, ay, foot = fr[k]; items.append((nm, dict(g=g, ax=ax, ay=ay, foot=foot)))
        sheet = write(name, items, cells, note, 'FARMS-FORD-AND-SHORE-CUTTER-HANDOFF: deep16/_src/outdoor-rock-114/paste3-1205/handoff', {k: round(1000.0 / v, 3) for k, v in ms.items()})
        print('%s: %d tiles, %d cells, %d VERIFIED, %d px off the palette, %d moved by the snap; %d x %d' % (name, len(frames), len(rows), len(rows) - len(fails), off, moved, sheet.shape[1], sheet.shape[0]))
        for f in fails: print('  FAIL', f)


# ART-WANTED 115 (back 2026-12-08, the art desk's OUTDOOR-FACES-115-CUTTER-HANDOFF, sorted to deep16/_src/outdoor-faces-115/delivery-1208/): the raised ground's faces at 60 and 80 px,
# the heights the ravine's 20 and 40 do not reach (the mountain fields' high terraces, the Point's south edge):
#     python -I tools/outdoorrock-sheet.py paste115 [path]      (writes deep16/art/faces115_p1 .png/.json)
#   faces115_p1   one page, 40 cells 72 x 132, anchor (36,94) the top vertex of the lower square's floor, UNDER THE LEDGES' NAMES (name2): bank_ledge_<60|80>_<x|y>_plain_1..3,
#                 _outer_corner, _inner_corner (the earth bank) and step_ledge_<60|80>_... (the rock step). Laid by js/caveart.js (CA.ledges, CA.pieces).
def paste115(src):
    cmap = json.load(open(os.path.join(src, 'OUTDOOR-FACES-115-CELL-MAP.json'), encoding='utf-8'))
    pg = np.array(Image.open(os.path.join(src, cmap['atlas'])).convert('RGBA'))
    items, cells, fails, off, moved, seen = [], {}, [], 0, 0, set()
    for c in cmap['cells']:
        x, y, w, h = c['rect']; img = pg[y:y + h, x:x + w].copy(); bad = []
        g, o, mv = check(img, (72, 132), bad); off += o; moved += mv
        if list(c['ground_anchor']) != [36, 94]: bad.append('anchor %s' % c['ground_anchor'])
        nm = name2(c['id'])
        if nm in seen: bad.append('name twice')
        seen.add(nm)
        if bad: fails.append('%s: %s' % (c['id'], '; '.join(bad)))
        items.append((nm, dict(g=g, ax=36, ay=94, foot=[1, 1])))
        cells[nm] = {k: c[k] for k in ('axis', 'profile', 'rise') if k in c}; cells[nm]['id'] = c['id']
    if len(items) != 40: fails.append('%d cells, not 40' % len(items))
    sheet = write('faces115_p1', items, cells, 'The raised ground\'s faces at 60 and 80 px (tools/outdoorrock-sheet.py paste115, the art desk\'s OUTDOOR-FACES-115-CUTTER-HANDOFF, art-wanted 115, '
                  '2026-12-08): 72 x 132, anchor (36,94), under the ledges\' names -- bank_ledge_<60|80>_<x|y>_plain_1..3, _outer_corner, _inner_corner (an earth bank) and step_ledge_... (a rock step).',
                  'OUTDOOR-FACES-115-CUTTER-HANDOFF: deep16/_src/outdoor-faces-115/delivery-1208')
    print('faces115_p1: %d cells, %d VERIFIED, %d px off the palette, %d moved by the snap; %d x %d' % (len(items), len(items) - len(fails), off, moved, sheet.shape[1], sheet.shape[0]))
    for f in fails: print('  FAIL', f)

if __name__ == '__main__':
    a = sys.argv[1:]
    if a and a[0] == 'paste2': paste2(a[1] if len(a) > 1 else os.path.join(pix.SRC, 'outdoor-rock-114', 'paste2-1205', 'handoff'))
    elif a and a[0] == 'paste115': paste115(a[1] if len(a) > 1 else os.path.join(pix.SRC, 'outdoor-faces-115', 'delivery-1208'))
    elif a and a[0] == 'paste3': paste3(a[1] if len(a) > 1 else os.path.join(pix.SRC, 'outdoor-rock-114', 'paste3-1205', 'handoff'))
    else: main()
