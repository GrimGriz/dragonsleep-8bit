"""DEEP16 pipeline 2 (generated art): Sólskaft's falls-works, the redraw of 2026-12-21 (the cutter seat works-1222) -- his "I started a redraw of all those fall water works in
that other (not the little cistern) room - what came through before ceiling is in Fresh". Eight loose sheets with alpha, no cell map and no anchors, sorted from Fresh to
deep16/_src/SOLSKAFT-FALLS-WORKS-1222/ -> deep16/art/skfalls_p1 (names prefixed w1222_, so they never meet 139's w139_ or 117's).

    python -I tools/sk1222-sheet.py            cut and write the sheet
    python -I tools/sk1222-sheet.py check      also dev/visions/sk1222-check.png: every cell on its footprint's diamonds, its anchor marked
    python -I tools/sk1222-sheet.py turn       only measure the wheels: the steps of their spokes in the order the game plays them

Each piece is one entry of PIECES: its page and grid, each frame's own drift on the page (measured on its still parts: the legs, the masonry) taken out, ONE crop, ONE scale and
ONE anchor for the whole loop, so nothing jitters. `pin` ties a point of the drawing to a place over the footprint (squares from its rear vertex, px up): the anchor follows from
it. A drawing at 30 degrees is brought to the grid's 2:1 by its own sy. Then alpha made hard, the 64 colours (tools/pixelate.py snap), trimmed.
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
SRC = os.path.join(pix.SRC, 'SOLSKAFT-FALLS-WORKS-1222')  # (deep16/_src is not in git: the main checkout's, as pixelate.py finds it)
SHEET, HW, HH = 'skfalls_p1', 32, 16
WEST, EAST, RAGNA = 'Wet wooden waterwheel animation sheet', 'Reversible mine hoist wheel sprite sheet', 'Copper Waterwheel Stamp Mill Sprite Sheet'
TROUGH, CATCH = 'Four-frame dwarven water trough sprite sheet', 'Dwarven Catch Basin Twin Cascade Sprite Sheet'
SLW, SLE, DRY = 'Four-phase running flume sprite sheet', 'East Sluice Four-Frame Sprite Sheet', 'Six Dry Dwarven Mine Machines'
TRZ = 134  # the head trough's water, px over the floor

# page, grid (cols, rows), n frames, box in a cell (l t r b), s (sx, sy), pin ((src x, y), (squares x, y, px up)), foot; drift: each frame's own offset on the page;
# tone, calm, like_west, bay, fall: see cut()
PIECES = [
    ('west_wheel', dict(page=WEST, grid=(4, 2), n=8, box=(40, 15, 410, 415), s=(.395, .395), pin=((222, 340), (1.5, 1.55, 0)), foot=(3, 3),
                        drift=[(0, 0), (0, 0), (0, 0), (1, 0), (0, 0), (0, 0), (0, 0), (1, 0)])),
    ('east_wheel', dict(page=EAST, grid=(4, 2), n=8, box=(15, 15, 425, 432), s=(.38, .38), pin=((209, 352), (1.5, 1.4, 0)), foot=(3, 3), like_west=True,
                        drift=[(0, 0), (0, 0), (0, 0), (1, 0), (0, -1), (0, -1), (0, -1), (1, -1)])),
    ('ragna_wheel', dict(page=RAGNA, grid=(4, 2), n=8, box=(22, 12, 432, 410), s=(.42, .42), pin=((319, 342), (1.68, 1.5, 0)), foot=(2, 3),
                         drift=[(0, 0), (-1, 0), (0, 0), (0, 0), (0, 0), (-1, 0), (0, 0), (0, 0)])),
    ('head_trough', dict(page=TROUGH, grid=(2, 2), n=4, box=(130, 15, 640, 455), s=(.18, .156), pin=((388, 222), (.5, .5, TRZ)), foot=(1, 1), tone=(.76, .80, .86), calm=(.62, 1.25))),
    ('catch', dict(page=CATCH, grid=(2, 2), n=4, box=(195, 0, 615, 505), s=(.29, .29), pin=((405, 210), (1, .5, TRZ)), foot=(2, 1),
                   fall=dict(rows=(338, 425), cols=(352, 422), foot=470, lands=(1.0, 1.55)))),
    ('sluice_west_open', dict(page=SLW, grid=(2, 2), n=4, box=(115, 8, 665, 505), s=(.27, .245), pin=((560, 235), (1.5, .5, TRZ)), foot=(2, 1),
                              bay=((425, 330), .5, (90, -52)), calm=(.72, 1))),
    ('sluice_east_open', dict(page=SLE, grid=(2, 2), n=4, box=(150, 5, 605, 500), s=(.27, .245), pin=((480, 245), (1.5, .5, TRZ)), foot=(2, 1))),
    # the dry page: each machine at its running one's own size (its drawing is bigger on the page), pinned by the same point of its frame
    ('west_wheel_stopped', dict(page=DRY, box=(30, 50, 480, 480), s=(.326, .326), pin=((261, 384), (1.5, 1.55, 0)), foot=(3, 3))),
    ('east_wheel_stopped', dict(page=DRY, box=(515, 40, 1000, 485), s=(.355, .355), pin=((738, 381), (1.5, 1.4, 0)), foot=(3, 3))),
    ('ragna_wheel_stopped', dict(page=DRY, box=(1030, 10, 1530, 500), s=(.34, .34), pin=((1383, 418), (1.68, 1.5, 0)), foot=(2, 3))),
    ('sluice_west_shut', dict(page=DRY, box=(40, 515, 475, 1020), s=(.184, .167), pin=((340, 826), (1.5, .5, TRZ)), foot=(2, 1))),
    ('sluice_east_shut', dict(page=DRY, box=(555, 515, 985, 1020), s=(.229, .208), pin=((859, 820), (1.5, .5, TRZ)), foot=(2, 1))),
    ('stone_pit_dry', dict(page=DRY, box=(1060, 630, 1500, 910), s=(.39, .39), pin=((1235, 684), (0, 0, 0)), foot=(3, 2))),
]

# THE ORDER EACH LOOP PLAYS (frame numbers as the pages have them; `turn` measures it). The west wheel turns down its loaded side; its page's frame 8 stands on frame 1 again, so
# 1 to 8 hitched once a round: 3 to 8 close on themselves, spokes and buckets both, two spokes on. The hoist and Ragna's wheel are drawn turning against their water (the hoist's
# loaded side going up, the foot of Ragna's going up the race): both play backward. The trough's glint runs east; the run west of the catch plays it backward.
LOOPS = {'west_wheel': [3, 4, 5, 6, 7, 8], 'east_wheel': [8, 7, 6, 5, 4, 3, 2, 1], 'ragna_wheel': [8, 7, 6, 5, 4, 3, 2, 1], 'head_trough': [1, 2, 3, 4],
         'head_trough_west': [4, 3, 2, 1], 'catch': [1, 2, 3, 4], 'sluice_west_open': [1, 2, 3, 4], 'sluice_east_open': [1, 2, 3, 4]}
HUBS = {'west_wheel': (264, 182), 'east_wheel': (232, 188), 'ragna_wheel': (200, 198)}  # (each wheel's hub on its page, for `turn`)


def names(nm, n):
    return ['w1222_%s_%02d' % (nm, i + 1) for i in range(n)] if n > 1 else ['w1222_' + nm]


def project(x, y, z=0):
    return (x - y) * HW, (x + y) * HH - z


def scaled(cell, sx, sy):
    """down by an area filter on premultiplied colour, so an edge never goes dark or light"""
    w, h = max(1, round(cell.shape[1] * sx)), max(1, round(cell.shape[0] * sy))
    a = cell.astype(np.float32) / 255.0; a[..., :3] *= a[..., 3:]
    out = np.stack([np.asarray(Image.fromarray(a[..., k]).resize((w, h), Image.HAMMING)) for k in range(4)], -1)
    return np.concatenate([np.clip(out[..., :3] / np.maximum(out[..., 3:], 1e-4), 0, 1), np.clip(out[..., 3:], 0, 1)], -1)


def without_bay(cell, at, slope, by):
    """a chute one bay too long for its wheel: past the line through `at` the drawing `by` further on stands in its place (the bays repeat, strap for strap)"""
    h, w = cell.shape[:2]; yy, xx = np.mgrid[0:h, 0:w]; past = (yy - at[1]) > slope * (xx - at[0]); sy, sx = yy - by[1], xx - by[0]
    ok = (sy >= 0) & (sy < h) & (sx >= 0) & (sx < w); out = cell.copy(); out[past] = 0; m = past & ok; out[m] = cell[sy[m], sx[m]]
    return out


def longer(cell, y0, y1, c0, c1, add):
    """a fall drawn too short for its height: its own rows y0..y1 (the columns c0..c1 alone) run again, `add` px of them, each join faded over 14 px"""
    if add <= 0: return cell
    F = 14; col = cell[:, c0:c1].astype(np.float32); parts = [col[:y1].copy()]; seg = col[y0 - F:y1]; need = add
    while need > 0:
        n = min(need, y1 - y0); s = seg[(y1 - y0) - n:]; t = np.linspace(0, 1, F)[:, None, None]
        parts[-1][-F:] = parts[-1][-F:] * (1 - t) + s[:F] * t; parts.append(s[F:].copy()); need -= n
    col = np.concatenate(parts + [col[y1:]], 0).round().clip(0, 255).astype(np.uint8)
    out = np.zeros((cell.shape[0] + add,) + cell.shape[1:], np.uint8)
    out[:y1] = cell[:y1]; out[y1 + add:] = cell[y1:]; out[:, c0:c1] = col  # (the masonry beside the fall, and its splash, as drawn)
    return out


def cut(P):
    img = np.array(Image.open(os.path.join(SRC, P['page'] + '.png')).convert('RGBA'))
    (c, r), (l, t, rr, b), (sx, sy) = P.get('grid', (1, 1)), P['box'], P['s']; pw, ph = img.shape[1] / c, img.shape[0] / r
    (px, py), at = P['pin']; ox, oy = project(*at); ax, ay = (px - l) * sx - ox, (py - t) * sy - oy
    out = []
    for i in range(P.get('n', 1)):
        dx, dy = P['drift'][i] if 'drift' in P else (0, 0); X, Y = round((i % c) * pw) + dx, round((i // c) * ph) + dy
        cell = np.zeros((b - t, rr - l, 4), np.uint8); y0, x0, y1, x1 = max(0, Y + t), max(0, X + l), min(img.shape[0], Y + b), min(img.shape[1], X + rr)
        cell[y0 - Y - t:y1 - Y - t, x0 - X - l:x1 - X - l] = img[y0:y1, x0:x1]
        if 'fall' in P:  # (the drawn splash, at the foot of its fall, brought down to the ground the spill lands on)
            F = P['fall']; want = ay + project(*F['lands'])[1]
            cell = longer(cell, F['rows'][0] - t, F['rows'][1] - t, F['cols'][0] - l, F['cols'][1] - l, round(want / sy - (F['foot'] - t)))
        if 'bay' in P:
            (bx, by), sl, d = P['bay']; cell = without_bay(cell, (bx - l, by - t), sl, d)
        g = scaled(cell, sx, sy); solid = g[..., 3] >= .5; rgb = g[..., :3]
        blue = rgb[..., 2:] - rgb[..., :1]; wet = np.clip((blue - .06) * 5, 0, 1); m = rgb.mean(-1, keepdims=True); sat, lit = P.get('calm', (1, 1))
        rgb = rgb * np.array(P.get('tone', 1), np.float32) * (1 - wet) + (m + (rgb - m) * sat) * lit * wet  # (tone: the masonry's shade; calm: its water brought to the catch's blue)
        if P.get('like_west'):  # (the hoist's page is a shade hotter than the west wheel's, its water cyan, its timber orange: brought to its neighbour's)
            timber = (m + (rgb - m) * .78) * np.array([.92, .98, .88], np.float32); water = (m + (rgb - m) * .62) * np.array([1, .94, 1], np.float32); rgb = timber * (1 - wet) + water * wet
        rgb = pix.snap(np.clip(rgb, 0, 1).astype(np.float32)); o = np.zeros(solid.shape + (4,), np.uint8); o[solid, :3] = rgb[solid]; o[solid, 3] = 255
        ys, xs = np.where(solid); y0, y1, x0, x1 = int(ys.min()), int(ys.max()) + 1, int(xs.min()), int(xs.max()) + 1
        out.append(dict(g=o[y0:y1, x0:x1].copy(), ax=int(round(ax)) - x0, ay=int(round(ay)) - y0, foot=P['foot']))
    return out


def cells():
    return [pair for nm, P in PIECES for pair in zip(names(nm, P.get('n', 1)), cut(P))]


def turn(report):
    """each wheel's spokes measured: the angle of each frame (the spokes' own harmonic round the hub), the steps in the order played -- all one way, or it fails"""
    th, fails, pieces = np.linspace(0, 2 * np.pi, 360, endpoint=False), [], dict(PIECES)
    for nm, (cx, cy) in HUBS.items():
        P = pieces[nm]; a = np.array(Image.open(os.path.join(SRC, P['page'] + '.png')).convert('RGB')).astype(np.float32).sum(-1); ph = []
        for i in range(8):
            X, Y, h = round((i % 4) * a.shape[1] / 4) + P['drift'][i][0], round((i // 4) * a.shape[0] / 2) + P['drift'][i][1], 0
            for R in (55, 70, 85):
                u = a[(Y + cy - R * .148 * np.cos(th) - R * np.sin(th)).astype(int), (X + cx + R * .74 * np.cos(th)).astype(int)]
                h = h + ((u - u.mean()) * np.exp(-8j * th)).mean() / u.std()
            ph.append(-np.angle(h) / (2 * np.pi))
        o = [k - 1 for k in LOOPS[nm]]; want = -1 if nm == 'ragna_wheel' else 1  # (the lift wheels go down their loaded side, Ragna's foot goes down its race: the other way round)
        st = [((want * (ph[o[(k + 1) % len(o)]] - ph[o[k]]) + .15) % 1) - .15 for k in range(len(o))]  # (a step past .85 of a spoke is a step back)
        report.append('%s, played %s: its steps in spokes %s, a round of the loop %.2f' % (nm, LOOPS[nm], ' '.join('%.2f' % v for v in st), sum(st)))
        if min(st) < .05 or max(st) > .5: fails.append('%s: a step stands still or goes back' % nm)
    return fails


def main():
    report = []; fails = turn(report)
    if 'turn' in sys.argv[1:]:
        print('\n'.join(report + ['FAIL ' + f for f in fails])); return
    items = cells(); got = dict(items); sheet, tiles = IP.pack(items, width=1024)
    Image.fromarray(sheet, 'RGBA').save(os.path.join(pix.ART, SHEET + '.png'), optimize=True); meta = {}
    for nm, P in PIECES:
        ns = names(nm, P.get('n', 1))
        for k in ns: meta[k] = {'page': P['page'], 'foot': list(P['foot']), 'datum': 'rear/top footprint vertex at floor z=0'}
        report.append('%s: %d cell(s), up to %d x %d px, foot %d x %d' % (nm, len(ns), max(got[k]['g'].shape[1] for k in ns), max(got[k]['g'].shape[0] for k in ns), *P['foot']))
    loops = {'w1222_' + k: ['w1222_%s_%02d' % (k.replace('trough_west', 'trough'), i) for i in v] for k, v in LOOPS.items()}
    out = {'_note': 'Sólskaft\'s falls-works, the redraw of 2026-12-21 (tools/sk1222-sheet.py): the two lift wheels on 3 x 3, Ragna\'s wheel and its stamps on 2 x 3, the head trough '
                    'at %d px, its catch, the two sluices, and the dry page; each box x,y,w,h and its anchor ax,ay -- the top vertex of its footprint\'s first square on the ground. '
                    '`loops` is the order each plays.' % TRZ,
           'image': 'art/%s.png' % SHEET, 'fw': 64, 'fh': 64, 'ax': 32, 'ay': 48, 'prop': True, 'anims': {}, 'tiles': tiles, 'cells': meta, 'loops': loops,
           'source': 'generated by the art desk (2026-12-21, the redraw of the falls-works: deep16/_src/SOLSKAFT-FALLS-WORKS-1222), cut by tools/sk1222-sheet.py'}
    with open(os.path.join(pix.ART, SHEET + '.json'), 'w', encoding='utf-8') as fh: json.dump(out, fh, indent=1)
    report.append('  -> %s: %d x %d, %d tiles' % (SHEET, sheet.shape[1], sheet.shape[0], len(tiles)))
    if 'check' in sys.argv[1:]: IP.check(items, 'sk1222-check.png')
    print('\n'.join(report + ['FAIL ' + f for f in fails] + ['ALL: ' + ('RED' if fails else 'GREEN')]))


if __name__ == '__main__':
    main()
