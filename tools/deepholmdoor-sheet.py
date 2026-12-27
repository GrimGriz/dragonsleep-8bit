"""DEEP16 pipeline 2 (generated art): Deepholm's door -- the art desk's DEEPHOLM-DOOR-CUTTER-HANDOFF (art-wanted section 108, paste 4), sorted to deep16/_src/deepholm-door/handoff/.

    python -I tools/deepholmdoor-sheet.py [path to the unpacked delivery]       (writes deep16/art/deepholmdoor_p1.png/.json)
    python -I tools/deepholmdoor-sheet.py check                                 (also dev/visions/deepholmdoor-check.png: each piece at 2x on its footprint)

One sheet, deepholmdoor_p1: Dagny's wide window (art-wanted 143: toll_grille_wide_empty, _writes1, _writes2, _up, _down, _shut) and the nine native cells of CELL-MAP.csv's 1x rows (cells/<label>.png, each also checked against its rectangle of the native reference sheet
DEEPHOLM-PROPS-NATIVE-1X.png): DOOR-CLOSED and DOOR-OPEN (3 x 1 along X, 165 x 220, the two states at the SAME anchor and identical outside the opening), TOLL-GRILLE-LEFT,
TOLL-GRILLE-RIGHT and TARIFF-BOARD (one-square X wall modules, 66 x 166), WEIGH-STATION-X / -Y (2 x 1 / 1 x 2) and BENCH-X / -Y (2 x 1 / 1 x 2). Each piece's anchor is the
map's `anchor_x, anchor_y`, local to its cell: the ground registration the notes name (the door's left jamb at floor level; a wall module's left front corner at floor
level; a furniture piece the start of its long ground edge). `cells` records footprint and axis. STOCK ONLY: the door's traversal (the state switch, the wall that stays solid,
the toe points on the step), its depth sorting and placement, the clerk behind the grille (an aperture mask or a separate bars layer is the engine's) are built by no one here.
Each cell is VERIFIED: the stated size, hard alpha, every opaque pixel ON the 64-colour palette (the count off it is printed; snapped to it after), the file equal to the sheet's
rectangle, and the two door states identical outside the opening (the differing pixels counted). A piece's name is the label in lower case, '-' to '_'.
"""
import csv, os, sys, json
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
NAME = 'deepholmdoor_p1'
# art-wanted 143, back whole 2026-12-27: one window two squares wide, six states in a row of 88 x 176, its front ground edge from (8,134) in each (the hand-off's map/cells.json)
WIDE = os.path.join(pix.SRC, 'ART-143-DAGNY-GRILLE', 'art-wanted-143', 'DAGNY-143-TOLL-GRILLE.png')
WIDE_NAMES = ['empty', 'writes1', 'writes2', 'up', 'down', 'shut']


def main():
    args = [a for a in sys.argv[1:] if a != 'check']
    src = args[0] if args else os.path.join(pix.SRC, 'deepholm-door', 'handoff')
    rows = [r for r in csv.DictReader(open(os.path.join(src, 'CELL-MAP.csv'), encoding='utf-8-sig')) if r['scale'] == '1']
    sheet_png = np.array(Image.open(os.path.join(src, 'DEEPHOLM-PROPS-NATIVE-1X.png')).convert('RGBA'))
    items, cells, fails, imgs, off, moved = [], {}, [], {}, 0, 0
    for r in rows:
        lab = r['label']; w, h = int(r['width']), int(r['height']); x, y = int(r['x']), int(r['y']); bad = []
        img = np.array(Image.open(os.path.join(src, r['native_file'])).convert('RGBA'))
        if img.shape[1::-1] != (w, h): bad.append('size %dx%d, map says %dx%d' % (img.shape[1], img.shape[0], w, h))
        if not (sheet_png[y:y + h, x:x + w] == img).all(): bad.append('the cell file differs from its rectangle of the native sheet at %d px' % int((sheet_png[y:y + h, x:x + w] != img).any(-1).sum()))
        a = img[..., 3]
        if ((a > 0) & (a < 255)).any(): bad.append('soft alpha (%d px)' % int(((a > 0) & (a < 255)).sum()))
        solid = a > 0
        o = sum(1 for p in map(tuple, img[solid][:, :3]) if p not in PALSET); off += o
        if o: bad.append('%d px off the palette' % o)
        if bad: fails.append('%s: %s' % (lab, '; '.join(bad)))
        sn = pix.snap(img[..., :3].astype(np.float32) / 255.0)
        g = np.zeros_like(img); g[solid, :3] = sn[solid]; g[solid, 3] = 255
        moved += int((solid & (g[..., :3] != img[..., :3]).any(-1)).sum())
        nm = lab.lower().replace('-', '_'); imgs[nm] = g
        fp = [int(v) for v in r['footprint'].replace('×', 'x').split('x')]
        items.append((nm, dict(g=g, ax=int(r['anchor_x']), ay=int(r['anchor_y']), foot=fp)))
        cells[nm] = {'id': lab, 'foot': fp, 'axis': r['axis'], 'anchor': [int(r['anchor_x']), int(r['anchor_y'])]}
    wide = np.array(Image.open(WIDE).convert('RGBA'))
    for i, st in enumerate(WIDE_NAMES):
        img = wide[:, i * 88:i * 88 + 88]; solid = img[..., 3] > 0; nm = 'toll_grille_wide_' + st
        if (solid & (img[..., 3] < 255)).any(): fails.append(nm + ': soft alpha')
        g = np.zeros_like(img); g[solid, :3] = pix.snap(img[..., :3].astype(np.float32) / 255.0)[solid]; g[solid, 3] = 255
        items.append((nm, dict(g=g, ax=8, ay=134, foot=[2, 1]))); cells[nm] = {'id': 'DAGNY-143 ' + st, 'foot': [2, 1], 'axis': 'x', 'anchor': [8, 134]}
    sheet, tiles = IP.pack(items, width=512)
    Image.fromarray(sheet, 'RGBA').save(os.path.join(pix.ART, NAME + '.png'), optimize=True)
    meta = {'_note': 'Deepholm\'s door (tools/deepholmdoor-sheet.py, the art desk\'s DEEPHOLM-DOOR-CUTTER-HANDOFF, art-wanted section 108 paste 4, 2026-12-02): nine native cells, each a box x,y,w,h and its anchor ax,ay (local to the cell: the door\'s left jamb at floor level, a wall module\'s left front corner at floor level, a furniture piece the start of its long ground edge). DOOR-CLOSED and DOOR-OPEN stand at the same anchor, 3 x 1 along X, and differ only inside the opening. X runs lower-right, Y lower-left. Stock: no traversal, sorting or placement.',
            'image': 'art/%s.png' % NAME, 'fw': 165, 'fh': 220, 'ax': 40, 'ay': 146, 'prop': True, 'anims': {}, 'tiles': tiles, 'cells': cells,
            'source': 'generated by the art desk (2026-12-02, DEEPHOLM-DOOR-CUTTER-HANDOFF: deep16/_src/deepholm-door), cut by tools/deepholmdoor-sheet.py'}
    with open(os.path.join(pix.ART, NAME + '.json'), 'w', encoding='utf-8') as fh_:
        json.dump(meta, fh_, indent=1)
    d = int((imgs['door_closed'] != imgs['door_open']).any(-1).sum()); tot = imgs['door_closed'].shape[0] * imgs['door_closed'].shape[1]
    print('%s: %d cells, %d VERIFIED, %d px off the palette, %d moved by the snap; %d x %d' % (NAME, len(items), len(items) - len(fails), off, moved, sheet.shape[1], sheet.shape[0]))
    print('  the two door states differ at %d of %d px (%.0f%%)' % (d, tot, 100.0 * d / tot))
    for f in fails: print('  FAIL', f)
    if 'check' in sys.argv[1:]: IP.check(items, 'deepholmdoor-check.png')


if __name__ == '__main__':
    main()
