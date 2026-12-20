"""DEEP16 pipeline 2 (generated art): the gorgon, the SRD 5.1's Large monstrosity (CR 5) -> deep16/art/gorgon_p1, all eight facings.

    python tools/gorgon-sheet.py            (writes deep16/art/gorgon_p1.png/.json)
    python tools/gorgon-sheet.py check      (also dev/visions/gorgon/<view>.png: every row of a view at 2x on the navy, the foot line and the anchor marked)

(2026-12-19, the cutter seat cut2-1219, started by the lanes desk of 12-19 on his "Start the cutter"; art-wanted 138.) The art desk's GORGON-P1-138-CUTTER-HANDOFF,
extracted from Fresh to deep16/_src/gorgon/ (the zip stays in Fresh for the desk): 45 ImageGen pages on magenta, one action of one view a page (HEAD 1 SE, 2 NE,
3 S, 4 E, 5 N), and FRAME-MAP.csv giving each of the 235 frames its source rectangle and a `review_scale` -- the desk's per-page scale to the game, each page
normalised so the standing body is about 54 px tall beside the owlbear and Ingrith (approved-checkpoint/GORGON-P1-138-PLACEMENT-1X.png) -- and review-1x/, the
desk's own 1x of every page: 150 x 121 cells four to a row on a flat backdrop, a white frame number low left in each, the iron remapped to the house's silver and
outline ramps and the vapour to moss. No native cells.

THE CUT (12-19): every frame from its review-1x cell -- keyed off the flat backdrop, the frame number dropped, snapped to the 64 with hard alpha. Not from the
sources: those are drawn on magenta with the vapour see-through over it (a first cut that keyed them turned the vapour pink and tan), and the SE Idle page is a
brown iron where the rest are blue-grey; the desk's remap had already settled both.

THE CUT'S OWN CALLS (the handoff: "Normalize with a common scale within each action. Use the approved SE Idle and the comparator sprites to establish the game
size", and "Avoid recentering nose reach or vapour"):
  * SCALE_FIX: four pages read off-size against their view at the desk's scale, measured by the body's area without the vapour -- the head-down Charge in SE and
    S (the desk set its height to about 49: 0.83 and 0.77 of the Idle by area's root) and the Prone in N and NE (1.35 and 1.14 of their own Fall's last frame).
    Those four are cut from the sources at review_scale x the factor by tools/vivian-sheet.py's to1x (box mean, the 64 in Lab, the house outline ring), then
    each pixel given the colour at the same brightness rank in the desk's own review frame (recolour) -- its remap carried across, never a colour of the cut's own.
    A little softer than the rest: deep16-dream-polish.md.
  * The foot: the lowest pixel of the body's own piece (the largest, its vapour and loose wisps left out), so the Breath's plume below the muzzle never lifts it.
  * x: the body's own centre averaged over the row's frames, one shift for the whole row -- a lunge or a gore stays a lunge, never re-centred frame by frame.
  * The cell: 136 x 80, anchor (68, 74), two pixels clear of every frame (read 12-19: the frames use x 14-145 and y 24-99 of a 160 x 112 trial cell).
  * Mirror: SW W NW from SE E NE about the anchor, as the house's.

Rows: idle 4; walk 8; attack 6 (the Gore, `release` 3: the horns' hook); hooves 6 (release 3: both forehooves down); charge 6 (a looping gallop, head down);
breath 6 (release 3: the plume's peak -- the Petrifying Breath); flinch 4; hurt 6 (the Fall, its last frame still); prone 1 (on its side, alive).
"""
import csv, importlib.util, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def _load(name, path):
    spec = importlib.util.spec_from_file_location(name, path); mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    return mod
sp = _load('spidersheet', os.path.join(ROOT, 'tools', 'spider-sheet.py'))
VS = _load('vivian_sheet', os.path.join(ROOT, 'tools', 'vivian-sheet.py'))

NAME = 'gorgon_p1'
CW, CH, AX, AY = 136, 80, 68, 74
ROWS = [('idle', 5, 4), ('walk', 10, 8), ('attack', 10, 6), ('hooves', 9, 6), ('charge', 12, 6), ('breath', 7, 6), ('flinch', 10, 4), ('hurt', 7, 6), ('prone', 4, 1)]
RELEASE = {'attack': 3, 'hooves': 3, 'breath': 3}
SCALE_FIX = {('SE', 'charge'): 1.20, ('S', 'charge'): 1.30, ('N', 'prone'): 0.72, ('NE', 'prone'): 0.88}
SOURCE = ('drawn by the art desk (GORGON-P1-138, 2026-12: the gorgon, five views, 45 ImageGen pages on magenta), its review-1x frames snapped to the 64 (four pages '
          're-scaled from the sources, SCALE_FIX) by tools/gorgon-sheet.py (12-19, cut2-1219); SW W NW mirrored -- the SRD 5.1 Gorgon: deep16/data/foes.js gorgon')
AVOID = ['violet']                      # (the magenta's fringe never snaps to a purple; the red eyes and the green vapour keep their ramps)


def vapour(o):
    r, g, b = (o[..., i].astype(np.int16) for i in range(3))
    return (o[..., 3] > 0) & (g > r + 12) & (g > b + 12)


RW, RH, PER = 150, 121, 4               # (the desk's review-1x pages: 150 x 121 cells, four to a row, the frame number low left in each)


def review_cell(F, r):
    fn = os.path.join(F, 'review-1x', 'GORGON-P1-138-HEAD-%s-PAGE-%02d-%s-%s-1X.png' % (r['head'], int(r['page']), r['facing'], r['action']))
    a = np.asarray(Image.open(fn).convert('RGB')).astype(np.int16)
    bg = a[0, 0]
    i = int(r['runtime_index']); c = a[(i // PER) * RH:(i // PER + 1) * RH, (i % PER) * RW:(i % PER + 1) * RW]
    m = np.abs(c - bg).sum(-1) > 6
    lab, n = ndimage.label(m, structure=np.ones((3, 3)))
    for j, s in enumerate(ndimage.find_objects(lab)):          # (the frame number: a piece wholly in the cell's low left corner)
        if s[1].stop <= 24 and s[0].start >= RH - 30:
            m[lab == j + 1] = False
    ys, xs = np.where(m)
    o = np.zeros((ys.max() - ys.min() + 1, xs.max() - xs.min() + 1, 4), np.uint8)
    sub = c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; ms = m[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    o[ms, :3] = sub[ms]; o[ms, 3] = 255
    return sp.snap(o)


def from_source(F, r, k, pages):
    fn = os.path.join(F, r['source'])
    if fn not in pages:
        pages[fn] = np.asarray(Image.open(fn).convert('RGB')).astype(np.float32)
    x, y, w, h = (int(r[q]) for q in 'xywh')
    win = pages[fn][max(0, y - 4):y + h + 4, max(0, x - 4):x + w + 4]
    m = VS.figure(win)
    ys, xs = np.where(m); sl = (slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1))
    return VS.to1x(win[sl], m[sl], k, AVOID)


def lum(px):
    return px[:, 0].astype(np.float32) * .299 + px[:, 1] * .587 + px[:, 2] * .114


def recolour(o, d):
    """a SCALE_FIX frame: the source cut larger, then its pixels given the desk's own review frame's colours by luminance rank (the n-th darkest of the
    cut takes the colour at the same quantile of the desk's frame) -- the desk's iron-to-silver remap carried across, never a colour of the cut's own"""
    on = o[..., 3] > 0; dp = d[d[..., 3] > 0][:, :3]
    dp = dp[np.argsort(lum(dp), kind='stable')]
    rk = np.argsort(np.argsort(lum(o[on][:, :3]), kind='stable'), kind='stable')
    o = o.copy(); o[on, :3] = dp[(rk * len(dp)) // max(1, on.sum())]
    return o


def frames():
    F = sp.src_folder('gorgon'); out, pages, byp = {}, {}, {}
    rows = list(csv.DictReader(open(os.path.join(F, 'FRAME-MAP.csv'), encoding='utf-8-sig')))
    for r in rows:
        byp.setdefault((r['facing'], r['runtime_row']), []).append(r)
    for (fc, row), rs in byp.items():
        fix = SCALE_FIX.get((fc, row))
        for r in rs:
            o = recolour(from_source(F, r, float(r['review_scale']) * fix, pages), review_cell(F, r)) if fix else review_cell(F, r)
            lab, n = ndimage.label(o[..., 3] > 0, structure=np.ones((3, 3)))
            big = lab == (1 + int(np.argmax(ndimage.sum(o[..., 3] > 0, lab, range(1, n + 1)))))
            body = big & ~vapour(o)                               # (the foot and the centre: the body's own piece, its vapour and loose wisps left out)
            by, bx = np.where(body)
            out[(fc, row, int(r['runtime_index']))] = (o, int(by.max()), float(bx.mean()))
    assert len(out) == 235, len(out)
    return out


def place(fr):
    cells, clip = {}, []
    for fc in sp.FACE:
        for row, _, n in ROWS:
            cx = np.mean([fr[(fc, row, i)][2] for i in range(n)])            # (one x for the row: its frames' body centres averaged)
            for i in range(n):
                o, foot, _ = fr[(fc, row, i)]
                dx, dy = int(round(AX - cx)), AY - foot
                cell = np.zeros((CH, CW, 4), np.uint8)
                sy0, sx0 = max(0, -dy), max(0, -dx)
                hh, ww = min(o.shape[0] - sy0, CH - max(0, dy)), min(o.shape[1] - sx0, CW - max(0, dx))
                if sy0 or sx0 or hh < o.shape[0] or ww < o.shape[1]:
                    clip.append('%s %s %d' % (fc, row, i + 1))
                sub = o[sy0:sy0 + hh, sx0:sx0 + ww]
                cell[max(0, dy):max(0, dy) + hh, max(0, dx):max(0, dx) + ww] = sub
                cells[(sp.FACE[fc], row, i)] = cell
    return cells, clip


def check(cells):
    d = os.path.join(ROOT, 'dev', 'visions', 'gorgon'); os.makedirs(d, exist_ok=True)
    for fc, f in list(sp.FACE.items()) + [('SW', 1), ('W', 2), ('NW', 3)]:
        cv = np.zeros((len(ROWS) * CH, 8 * CW, 3), np.uint8); cv[...] = (14, 22, 52)
        for j, (row, _, n) in enumerate(ROWS):
            cv[j * CH + AY, :] = (90, 70, 50)
            for i in range(n):
                c = cells[(f, row, i)]; al = c[..., 3:4] / 255.0
                blk = cv[j * CH:(j + 1) * CH, i * CW:(i + 1) * CW]
                blk[AY - 2:AY + 3, AX] = (200, 60, 60)
                blk[...] = (c[..., :3] * al + blk * (1 - al)).astype(np.uint8)
        Image.fromarray(cv).resize((cv.shape[1] * 2, cv.shape[0] * 2), Image.NEAREST).save(os.path.join(d, '%s.png' % fc))
    print('  dev/visions/gorgon/<view>.png')


def main(chk=False):
    cells, clip = place(frames())
    if clip:
        print('  CLIPPED at the cell:', ', '.join(clip))
    sheet, _ = sp.from_cells(NAME, 'Gorgon', dict(cells), ROWS, CW, CH, AX, AY, RELEASE, set(), SOURCE)
    if chk:
        full = {}
        for f in range(8):
            for row, _, n in ROWS:
                for i in range(n):
                    j = [r for r, _, _ in ROWS].index(row)
                    full[(f, row, i)] = sheet[j * 8 * CH + f * CH:j * 8 * CH + (f + 1) * CH, i * CW:(i + 1) * CW]
        check(full)


if __name__ == '__main__':
    main('check' in sys.argv[1:])
