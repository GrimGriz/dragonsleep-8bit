"""DEEP16 pipeline 2 (generated art): the highway's leg two, the bridge's stone face -- art-wanted section 141 paste 2, the art desk's
HWBRIDGE-P1-141-CUTTER-HANDOFF (2026-12-19) -> deep16/art/hwbridge_p1.png/.json, one stock sheet of four 64 x 192 cells (the road seat bridge-1219, 2026-12-19).

    python -I tools/hwbridge-sheet.py [dir holding the unpacked zip]     (writes the sheet)
    python -I tools/hwbridge-sheet.py check [dir]                        (the checks below)
    python -I tools/hwbridge-sheet.py lay <out png> [dir]                (a test lay: the art desk's span-pier-span, and the whole face as the floor lays it)

The zip is a cutter handoff (CUTTER-MAP.md, HWBRIDGE-P1-141-NATIVE-ATLAS.png, native/01..04, the placement picture, sources/), unpacked to a scratch folder
(default deep16/_src/hwbridge, gitignored). The map gives each cell's crop in the atlas:
  arch_span         8, 8   the open arch between two piers ("All intervening squares")
  pier             88, 8   the solid pier
  arch_span_cracked 168, 8 the arch with a notch broken out of its coping ("Optional one-for-one substitution at a span position")
  deck_end        248, 8   the abutment, solid stone
Each 64 x 192, the east face of a deck that runs along the grid's y: the deck's edge from its lower-left end at (0, 32) in the cell to (64, 0) on the next cell's
boundary, so ONE CELL IS TWO SQUARES of the face (a square of the face is 32 px across and rises 16), and the footing is 160 px under the edge -- twenty feet at
the grid's 20 px a 2.5 ft step. The cells are NOT trimmed: the cell is the registration (anchor 0,32, the edge's lower-left end), and the two halves of it are laid
on two squares. Cut at the map's crop, checked equal to native/<n>.png, hard alpha, on the 64 colours (snapped where not, counted), nothing outside the face's
own shape (above the deck's edge or under the footing line).
STOCK, laid by js/highway2.js (HW.BRIDGE_ART) on hw_causeway's east face, x 23, y 9 to 40.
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
NAME = 'hwbridge_p1'
DEF = os.environ.get('HWBRIDGE_SRC', os.path.join(ROOT, 'deep16', '_src', 'hwbridge'))
STEM = 'HWBRIDGE-P1-141'
CW, CH, EDGE, DROP = 64, 192, 32, 160
AVOID = ('accent', 'stone', 'leather')   # (the dressed stone is cold: its lighter greys went to the warm accent grey, flecks of beige on the face -- kept on the silver ramp)
CELLS = [('arch_span', (8, 8), '01-arch-span.png'), ('pier', (88, 8), '02-pier.png'),
         ('arch_span_cracked', (168, 8), '03-cracked-arch-span.png'), ('deck_end', (248, 8), '04-deck-end.png')]
# the face as the floor lays it (js/highway2.js HW.BRIDGE_ART.hw_causeway, the map's cadence): sixteen cells from the abutment at y 9, each two squares
LAY = ['deck_end', 'arch_span', 'pier', 'arch_span', 'pier', 'arch_span', 'pier', 'arch_span', 'pier', 'arch_span_cracked', 'pier', 'arch_span', 'pier', 'arch_span', 'pier', 'deck_end']
NOTE = ('The highway\'s leg two, the bridge\'s stone face (tools/hwbridge-sheet.py, art-wanted 141 paste 2, the art desk\'s HWBRIDGE-P1-141-CUTTER-HANDOFF, 2026-12-19): '
        'four cells, each a box x,y,w,h,ax,ay, 64 x 192 and not trimmed. A cell is the EAST face of a deck running along the grid\'s y, two squares of it: the deck\'s '
        'edge from the cell\'s (0,32) -- the anchor, the edge\'s lower-left end -- to (64,0); the footing 160 px under the edge (twenty feet). Lay toward the screen\'s '
        'upper right by (+64,-32). arch_span: the open arch, clear through. pier: solid. arch_span_cracked: the arch with a notch out of its coping, a one-for-one '
        'swap for a span. deck_end: the abutment. Sorting and what shows through the arches are the engine\'s (js/highway2.js HW.BRIDGE_ART).')


def face_mask():
    """the face's own shape in a cell: under the deck's edge, over the footing line"""
    m = np.zeros((CH, CW), bool)
    for x in range(CW):
        top = EDGE - x // 2   # (the edge rises a px every two: the floor's own face, js/iso.js `ytop`)
        m[max(0, top):top + DROP, x] = True
    return m


def cut(src):
    at = np.array(Image.open(os.path.join(src, STEM + '-NATIVE-ATLAS.png')).convert('RGBA'))
    items, rep, used = [], [], np.zeros(at.shape[:2], bool)
    fm = face_mask()
    for nm, (x, y), nat in CELLS:
        used[y:y + CH, x:x + CW] = True
        img = at[y:y + CH, x:x + CW].copy(); bad = []
        a = img[..., 3]; solid = a > 0
        if ((a > 0) & (a < 255)).any(): bad.append('soft alpha')
        n = np.array(Image.open(os.path.join(src, 'native', nat)).convert('RGBA'))
        if n.shape != img.shape or not ((n[..., 3] > 0) == solid).all() or not (n[solid] == img[solid]).all(): bad.append('differs from native/' + nat)
        off = sum(1 for p in map(tuple, img[solid][:, :3]) if p not in PALSET)
        sn = pix.snap(img[..., :3].astype(np.float32) / 255.0, avoid=AVOID)
        g = np.zeros_like(img); g[solid, :3] = sn[solid]; g[solid, 3] = 255
        moved = int((solid & (g[..., :3] != img[..., :3]).any(-1)).sum())
        out = int((solid & ~fm).sum())          # (drawn outside the face's own shape)
        clear = int((~solid & fm).sum())        # (clear inside it: the arch, the notch)
        items.append((nm, dict(g=g, ax=0, ay=EDGE, foot=[1, 2])))
        rep.append((nm, off, moved, out, clear, bad))
    stray = int(((at[..., 3] > 0) & ~used).sum())
    return items, rep, stray


def write(src):
    items, rep, stray = cut(src)
    sheet, tiles = IP.pack(items, width=260)
    Image.fromarray(sheet, 'RGBA').save(os.path.join(pix.ART, NAME + '.png'), optimize=True)
    meta = {'_note': NOTE, 'image': 'art/%s.png' % NAME, 'fw': CW, 'fh': CH, 'ax': 0, 'ay': EDGE, 'prop': True, 'anims': {}, 'tiles': tiles,
            'cells': {nm: {'foot': [1, 2], 'drop': DROP} for nm, _, _ in CELLS}, 'lay': LAY,
            'source': 'generated by the art desk (2026-12-19, HWBRIDGE-P1-141-CUTTER-HANDOFF), cut by tools/hwbridge-sheet.py'}
    with open(os.path.join(pix.ART, NAME + '.json'), 'w', encoding='utf-8') as fh: json.dump(meta, fh, indent=1)
    print('%s: %d cells, %d x %d; stray solid px outside the cells: %d' % (NAME, len(items), sheet.shape[1], sheet.shape[0], stray))
    for nm, off, moved, out, clear, bad in rep:
        print('  %-18s off-palette %d  snap-moved %d  outside the face %d  clear inside it %d %s' % (nm, off, moved, out, clear, ('FAIL ' + '; '.join(bad)) if bad else ''))
    return items, rep, stray


def check(src):
    items, rep, stray = write(src)
    fails = []
    if stray: fails.append('%d solid px outside the cells' % stray)
    for nm, off, moved, out, clear, bad in rep:
        if bad: fails.append(nm + ': ' + '; '.join(bad))
        if nm in ('pier', 'deck_end') and clear > 700: fails.append('%s is not solid (%d clear px in the face)' % (nm, clear))
        if nm.startswith('arch') and clear < 2000: fails.append('%s has no opening (%d clear px)' % (nm, clear))
    print('CHECK', 'GREEN' if not fails else 'RED: ' + '; '.join(fails))
    return not fails


def lay(out, src):
    items, rep, stray = cut(src); cells = dict(items)
    n = len(LAY); W = 64 * n + 40; H = 32 * n + CH + 40
    cv = Image.new('RGBA', (W, H), (10, 8, 14, 255))
    for i, nm in enumerate(LAY):   # (i from the abutment at y 9: the first cell is the upper right)
        g = Image.fromarray(cells[nm]['g'], 'RGBA'); cv.alpha_composite(g, (20 + 64 * (n - 1 - i), 20 + 32 * i))
    cv.save(out); print('lay:', out)


def main():
    args = sys.argv[1:]
    if args and args[0] == 'check': sys.exit(0 if check(args[1] if len(args) > 1 else DEF) else 1)
    if args and args[0] == 'lay': lay(args[1], args[2] if len(args) > 2 else DEF); return
    write(args[0] if args else DEF)


if __name__ == '__main__':
    main()
