"""DEEP16 pipeline 2 (generated art): Sólskaft's falls-works, the third drawing (the art desk's FALLS-WORKS-GRID-CUTTER-HANDOFF of 2026-12-26, his redraw of the 12-21 set to the
installed grid; unpacked to deep16/_src/SOLSKAFT-FALLS-WORKS-1227/) -> deep16/art/skfalls_p1, in place of the 12-21 redraw (its cutter, tools/sk1222-sheet.py, is in git before this one).

    python -I tools/sk1227-sheet.py          (`check` also writes dev/visions/sk1227-check.png)

All 45 cells of art-wanted 139's own slots, 256 x 352, each anchored at the rear vertex of its footprint, (112, 256); every frame of a wheel's loop fills one box to the pixel. Names:
the desk's own in lower case, prefixed w1227_ (139's, on skworks_p1, are w139_). What the cutter does to them, besides the 64 colours:
  - Ragna's wheel came with the race baked under it. Her loop plays backward (below) and its water would have run uphill: the race's own pixels are taken out, the floor's tiles run on under it
  - the hoist's page is hotter than its neighbour's, its water cyan and its timber yellow: brought to the west wheel's
  - the straight troughs' and the sluices' stone is paler than the catch's, one granite: brought down to it
LOOPS: the west wheel turns with its water, but its frame 1 stands on frame 2 and its 8 runs past both: 2 to 7. The hoist's and Ragna's frames go round against their water: backward.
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
SRC = os.path.join(pix.SRC, 'SOLSKAFT-FALLS-WORKS-1227')
PAGES = ['PAGE-1-WHEELS', 'PAGE-2-RAISED-TROUGH', 'PAGE-3-RAGNA']
BACK = [8, 7, 6, 5, 4, 3, 2, 1]
PLAY = {'overshot_wheel': [2, 3, 4, 5, 6, 7], 'hoist_wheel': BACK, 'ragna_wheel': BACK, 'head_trough_straight_x': [1, 2, 3, 4], 'head_trough_catch_x': [1, 2, 3, 4],
        'sluice_west_open': [1, 2, 3, 4], 'sluice_east_open': [1, 2, 3, 4]}


def race(n):
    """the three race tiles as the desk laid them under Ragna's wheel, on her cell"""
    out = np.zeros((352, 256, 4), np.uint8); t = np.array(Image.open(os.path.join(SRC, 'reference', '117-RACE-Y-V2-%02d.png' % n)).convert('RGBA')); h, w = t.shape[:2]; on = t[..., 3] >= 128
    for x, y in ((80, 256), (48, 272), (16, 288)): out[y:y + h, x:x + w][on] = t[on]
    return out


def main():
    items, cells, took = [], {}, 0
    for page in PAGES:
        img = np.array(Image.open(os.path.join(SRC, page + '.png')).convert('RGBA')); cmap = json.load(open(os.path.join(SRC, page + '-CELLS.json'), encoding='utf-8'))
        for c in cmap['cells']:
            x, y, w, h = c['cell_xywh']; a = img[y:y + h, x:x + w].copy(); ax, ay = c['anchor_in_cell_xy']; nm = c['id'].lower().replace('-', '_'); solid = a[..., 3] >= 128
            if nm.startswith('ragna'):
                r = race(1 if nm.endswith('stopped') else (int(nm[-1]) - 1) % 4 + 1); same = solid & (r[..., 3] > 0) & (np.abs(a[..., :3].astype(int) - r[..., :3]).max(-1) <= 2)
                solid &= ~same; took += int(same.sum())
            rgb = a[..., :3].astype(np.float32) / 255.0; m = rgb.mean(-1, keepdims=True); wet = np.clip((rgb[..., 2:] - rgb[..., :1] - .06) * 5, 0, 1)
            if nm.startswith('hoist') and 'stopped' not in nm:
                rgb = (m + (rgb - m) * .80) * np.array([.93, .97, .92], np.float32) * (1 - wet) + (m + (rgb - m) * .55) * np.array([1, .95, .98], np.float32) * wet
            if nm.startswith('head_trough_straight') or nm.startswith('sluice'):   # (stone has hardly any colour: the timber and the water are left as they are)
                grey = np.clip(1 - (np.abs(rgb[..., :1] - rgb[..., 2:]) - .10) * 8, 0, 1); rgb = rgb * (1 - grey) + rgb * np.array([.78, .80, .84], np.float32) * grey
            sn = pix.snap(np.clip(rgb, 0, 1).astype(np.float32)); o = np.zeros_like(a); o[solid, :3] = sn[solid]; o[solid, 3] = 255
            ys, xs = np.nonzero(solid); x0, x1, y0, y1 = int(xs.min()), int(xs.max()) + 1, int(ys.min()), int(ys.max()) + 1; k = 'w1227_' + nm
            items.append((k, dict(g=o[y0:y1, x0:x1].copy(), ax=ax - x0, ay=ay - y0, foot=list(c['footprint_x_y'])))); cells[k] = {'page': page, 'foot': c['footprint_x_y'], 'datum': cmap['anchor_datum']}
    if len(items) != 45: raise SystemExit('%d cells of 45' % len(items))
    loops = {'w1227_' + k: ['w1227_%s_%02d' % (k, i) for i in v] for k, v in PLAY.items()}; loops['w1227_head_trough_straight_x_west'] = loops['w1227_head_trough_straight_x'][::-1]
    sheet, tiles = IP.pack(items, width=1024); Image.fromarray(sheet, 'RGBA').save(os.path.join(pix.ART, 'skfalls_p1.png'), optimize=True)
    with open(os.path.join(pix.ART, 'skfalls_p1.json'), 'w', encoding='utf-8') as fh:
        json.dump({'_note': "Sólskaft's falls-works to the installed grid (tools/sk1227-sheet.py, the art desk, 2026-12-26): the lift wheels in their pits and Ragna's wheel, 2 x 3 each, the head trough at "
                   "140 px, its catch, the two sluices, each running and stopped; each box x,y,w,h and its anchor ax,ay -- the top vertex of its footprint's first square on the ground. `loops` is the order each plays.",
                   'image': 'art/skfalls_p1.png', 'fw': 64, 'fh': 64, 'ax': 32, 'ay': 48, 'prop': True, 'anims': {}, 'tiles': tiles, 'cells': cells, 'loops': loops,
                   'source': 'generated by the art desk (2026-12-26, FALLS-WORKS-GRID cutter handoff), cut by tools/sk1227-sheet.py'}, fh, indent=1)
    print('skfalls_p1: %d x %d, %d cells; %d px of the baked race taken out' % (sheet.shape[1], sheet.shape[0], len(tiles), took))
    if 'check' in sys.argv[1:]: IP.check(items, 'sk1227-check.png')


if __name__ == '__main__':
    main()
