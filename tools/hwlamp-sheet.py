"""DEEP16 pipeline 2 (generated art): First Lamp's station fittings -- art-wanted 124 (the lamp-bay seat's one page of eight fittings) and art-wanted 125 paste 1
(the lamp stations, the rest: the tallow store, the cistern, the overflow drain, the grate hauled aside, the wall of names, the litter laid down). The art desk's
FIRST-LAMP-124-CUTTER-HANDOFF, FIRST-LAMP-125-PAGE-1-CUTTER-HANDOFF and FIRST-LAMP-125-PAGE-2-CUTTER-HANDOFF (2026-12-10, in Fresh), copied to
deep16/_src/FIRST-LAMP-124-125/ (124, 125-p1, 125-p2). The cutter cut-lamp-1210, started by the lanes desk of 12-10 on his "Lamp props in Fresh."

    python -I tools/hwlamp-sheet.py           (cuts the three pages into deep16/art/hwlamp_p1 .png/.json; prints every cell's size and anchor)
    python -I tools/hwlamp-sheet.py check     (also writes dev/visions/hwlamp-check.png: every cell on its footprint's diamonds, its anchor marked)

Each page is a native-pixel atlas and a markdown table of its cells: name, pixel rectangle (x, y, w, h), the LOCAL vertex (the uppermost ground-footprint point in
the cell's own px) and the footprint. The vertex IS the anchor in the one convention (the top vertex of the footprint's first square on the ground; X steps
(+32,+16), Y steps (-32,+16)). Each cell is cut at its rectangle, its alpha made hard (128 and over solid), snapped to the 64 colours, trimmed to what is solid,
and its anchor moved by the trim. Checked per cell: no soft alpha, nothing off the palette, no pixel solid outside its own rectangle's content (a background
would show as a filled border), no see-through hole inside a piece (a transparent region walled in by solid pixels; reported, not judged -- a grate's bars are
the one place one is meant), and each cell's own bounding box inside its rectangle. Tile names are the art desk's own, '-' none, lower case.

Footprints: '1x1' / '1 tile' / '1 wall edge' -> [1,1]; '2x1 (arrow lower-right)' or '2 tiles along X' -> [2,1]; '2x1 (arrow lower-left)' or 'along Y' -> [1,2].
STOCK ONLY: laid on no floor (the lamp-bay seat lays it).
"""
import os, re, sys, json
import importlib.util
import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def _load(name, path):
    spec = importlib.util.spec_from_file_location(name, path); mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    return mod
IP = _load('innprops', os.path.join(ROOT, 'tools', 'innprops-sheet.py'))
pix = IP.pix
# (deep16/_src is not in git and every worktree shares the main checkout's: read it there)
SRC = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(ROOT))) if '.claude' in ROOT.split(os.sep) else ROOT, 'deep16', '_src')
if not os.path.isdir(os.path.join(SRC, 'FIRST-LAMP-124-125')): SRC = pix.SRC
BASE = os.path.join(SRC, 'FIRST-LAMP-124-125')
PAGES = [('124', 'FIRST-LAMP-124-CELL-MAP.md', 'FIRST-LAMP-124-FITTINGS-PAGE-1.png'),
         ('125-p1', 'FIRST-LAMP-125-PAGE-1-CUTTER-NOTES.md', 'FIRST-LAMP-125-PAGE-1.png'),
         ('125-p2', 'FIRST-LAMP-125-PAGE-2-CUTTER-NOTES.md', 'FIRST-LAMP-125-PAGE-2.png')]
SOLID = 128
PALSET = {tuple(int(v) for v in c) for c in pix.PAL_RGB}
ROW = re.compile(r'^\|\s*`([a-z0-9_]+)`\s*\|\s*\((\d+),\s*(\d+),\s*(\d+),\s*(\d+)\)\s*\|\s*\((\d+),\s*(\d+)\)\s*\|\s*\((\d+),\s*(\d+)\)\s*\|\s*(.+?)\s*\|\s*$')


def foot(s):
    s = s.replace('×', 'x')
    if 'along Y' in s or '↙' in s: return [1, 2]
    if 'along X' in s or '↘' in s or re.match(r'2x1', s): return [2, 1]
    return [1, 1]


def rows(md):
    out = []
    for ln in open(md, encoding='utf-8'):
        m = ROW.match(ln.strip())
        if m:
            nm, x, y, w, h, lx, ly, px, py, fp = m.groups()
            out.append(dict(name=nm, box=(int(x), int(y), int(w), int(h)), vertex=(int(lx), int(ly)), foot=foot(fp), foot_text=fp))
    return out


def enclosed_holes(solid):
    """transparent pixels that no path of transparent pixels (4-connected) joins to the outside of the cell's bbox"""
    h, w = solid.shape
    pad = np.ones((h + 2, w + 2), bool); pad[1:-1, 1:-1] = ~solid
    seen = np.zeros_like(pad); stack = [(0, 0)]; seen[0, 0] = True
    while stack:
        y, x = stack.pop()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            yy, xx = y + dy, x + dx
            if 0 <= yy < h + 2 and 0 <= xx < w + 2 and pad[yy, xx] and not seen[yy, xx]:
                seen[yy, xx] = True; stack.append((yy, xx))
    return int((pad & ~seen).sum())


def main():
    items, cells, fails, notes, report = [], {}, [], [], []
    soft = moved = 0
    for page, md, png in PAGES:
        rs = rows(os.path.join(BASE, page, md))
        at = np.array(Image.open(os.path.join(BASE, page, png)).convert('RGBA'))
        covered = np.zeros(at.shape[:2], bool)
        for r in rs:
            x, y, w, h = r['box']
            covered[y:y + h, x:x + w] = True
            cell = at[y:y + h, x:x + w]
            a = cell[..., 3]
            s = int(((a > 0) & (a < 255)).sum()); soft += s
            solid = a >= SOLID
            if not solid.any(): fails.append('%s: nothing solid' % r['name']); continue
            sn = pix.snap(cell[..., :3].astype(np.float32) / 255.0)
            out = np.zeros_like(cell); out[solid, :3] = sn[solid]; out[solid, 3] = 255
            mv = int((solid & (out[..., :3] != cell[..., :3]).any(-1)).sum()); moved += mv
            ys, xs = np.where(solid); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
            if x0 == 0 or y0 == 0 or x1 == w or y1 == h: notes.append('%s: solid touches its rectangle\'s edge (%d,%d,%d,%d of %dx%d)' % (r['name'], x0, y0, x1, y1, w, h))
            holes = enclosed_holes(solid[y0:y1, x0:x1])
            if holes: notes.append('%s: %d see-through px walled inside the piece' % (r['name'], holes))
            vx, vy = r['vertex']
            if not (0 <= vx < w and 0 <= vy < h): fails.append('%s: vertex outside its cell' % r['name']); continue
            nm = r['name']
            items.append((nm, dict(g=out[y0:y1, x0:x1].copy(), ax=int(vx - x0), ay=int(vy - y0), foot=r['foot'])))
            cells[nm] = {'page': page, 'foot': r['foot'], 'cell': [w, h], 'vertex': [vx, vy], 'footprint': r['foot_text']}
        # anything solid on the page outside every cell is a stray
        stray = int(((at[..., 3] >= SOLID) & ~covered).sum())
        report.append('%s: %d cells, %d stray solid px outside every cell' % (page, len(rs), stray))
        if stray: fails.append('%s: %d stray px' % (page, stray))
    sheet, tiles = IP.pack(items, width=512)
    Image.fromarray(sheet, 'RGBA').save(os.path.join(pix.ART, 'hwlamp_p1.png'), optimize=True)
    meta = {'_note': 'First Lamp\'s station fittings (tools/hwlamp-sheet.py, the art desk\'s answers to art-wanted 124 and art-wanted 125 paste 1, 2026-12-10): each cell a box x,y,w,h '
                     'and its anchor ax,ay -- the top (uppermost) vertex of its footprint\'s first square on the ground (X steps +32,+16; Y steps -32,+16). `cells` names the page '
                     '(124 / 125-p1 / 125-p2), footprint [x, y] and the map\'s own footprint words. Loops: lamp_flue_smoke_1..4 (180 ms), wall_spout_basin_x/y_1..4 (120 ms), '
                     'cot_sleeper_x/y_1..2 (720 ms), cistern_x/y_seep_1..4, overflow_drain_1..4. Stock only: laid on no floor.',
            'image': 'art/hwlamp_p1.png', 'fw': 112, 'fh': 84, 'ax': 55, 'ay': 40, 'prop': True, 'anims': {}, 'tiles': tiles, 'cells': cells,
            'loops': {'lamp_flue_smoke': ['lamp_flue_smoke_%d' % i for i in range(1, 5)],
                      'wall_spout_basin_x': ['wall_spout_basin_x_%d' % i for i in range(1, 5)],
                      'wall_spout_basin_y': ['wall_spout_basin_y_%d' % i for i in range(1, 5)],
                      'cot_sleeper_x': ['cot_sleeper_x_1', 'cot_sleeper_x_2'], 'cot_sleeper_y': ['cot_sleeper_y_1', 'cot_sleeper_y_2'],
                      'cistern_x_seep': ['cistern_x_seep_%d' % i for i in range(1, 5)], 'cistern_y_seep': ['cistern_y_seep_%d' % i for i in range(1, 5)],
                      'overflow_drain': ['overflow_drain_%d' % i for i in range(1, 5)]},
            'source': 'generated by the art desk (2026-12-10, art-wanted 124 and 125: deep16/_src/FIRST-LAMP-124-125), cut by tools/hwlamp-sheet.py'}
    with open(os.path.join(pix.ART, 'hwlamp_p1.json'), 'w', encoding='utf-8') as fh:
        json.dump(meta, fh, indent=1)
    print('\n'.join(report))
    print('hwlamp_p1: %d cells, %d x %d; %d soft-alpha px made hard, %d px moved to the palette' % (len(items), sheet.shape[1], sheet.shape[0], soft, moved))
    for nm, p in items:
        print('  %-26s %3d x %3d  anchor %3d,%3d  foot %s' % (nm, p['g'].shape[1], p['g'].shape[0], p['ax'], p['ay'], p['foot']))
    for n in notes: print('  NOTE', n)
    for f in fails: print('  FAIL', f)
    if 'check' in sys.argv[1:]: IP.check(items, 'hwlamp-check.png')


if __name__ == '__main__':
    main()
