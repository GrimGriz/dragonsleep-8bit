"""DEEP16 pipeline 2 (generated art): the vampire spawn, the SRD 5.1's Medium undead (CR 5) -> deep16/art/vampirespawn_p1, all eight facings and its wall cling.

    python tools/vampirespawn-sheet.py            (writes deep16/art/vampirespawn_p1.png/.json)
    python tools/vampirespawn-sheet.py check      (also the-lab/vampirespawn-122-<date>/: every row of every drawn view at 3x)

(2026-12-09, the cutter seat cut-spawn-1209, started by the lanes desk on Griz's "start cutters for the inbox (sonnets seem fine at it)"; the ask behind it,
his "do the request for all of them, as well as the requests for the ones not in the game" -- art-wanted 122.) The art desk's
VAMPIRESPAWN-P1-122-CUTTER-HANDOFF, claimed out of Fresh to deep16/_src/vampirespawn/ (the zip beside its unpacked folder): five drawn views (HEAD 1 SE, 2 the rear
NE, 3 S, 4 E, 5 N) of Idle 4, Walk 8, Claws 6, Grab 6, Bite 6, Burn 4, Flinch 4, Fall 6, Prone 1, and HEAD 6 a Wall Cling 8 on the lower-left wall face. Its
FRAME-MAP.csv names every frame's cell on the art desk's own 1x review sheets (native-review/<view>-1X.png: 72 x 64 cells, eight columns, the feet on pixel row 61,
hard alpha, already the house's 64 colours -- the approved SE Idle strip embedded pixel for pixel). This cut takes those native cells as they are (no key, no
scale: the pages are transparent and the art desk's own downscale) and only snaps each opaque pixel to the 64 (a no-op on colours already the 64's), the way
tools/spider-sheet.py (cut119-1208, on its own branch) does the spiders'.

Rows: idle 4; walk 8; attack 6 (the Claws, `release` 3: printed frame 4, the art desk's proposed contact); grab 6 (`release` 3: it seizes); bite 6 (`release` 3:
it starts in the hold); burn 4 (the sunlight smoke -- the engine supplies it); flinch 4; hurt 6 (Fall, the last frame collapsed); prone 1; cling 8, ONE VIEW (the drawn
lower-left wall face in NE's slot, its mirror, the lower-right face, in NW's: `drawn: [3, 5]`, the cling seat cut118's layout -- tools/clingrow.py on its own branch:
the anchor across at the cell's middle, down 1 + the lowest opaque row of any frame, the walk's fps; the cling WIRING is not here). SW W NW mirrored from SE E NE
about the anchor. The cell 72 x 64, the anchor 36,61 (across: the cell's middle, where the art desk centres the figure; down: the baseline row the feet stand on).
"""
import csv, importlib.util, json, os, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_sp = importlib.util.spec_from_file_location('pixelate', os.path.join(ROOT, 'tools', 'pixelate.py'))
pix = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(pix)


def src_folder(name):
    """deep16/_src/<name> -- in a worktree, the shared checkout's if this one has none (deep16/_src/ is not in git)"""
    f = os.path.join(ROOT, 'deep16', '_src', name)
    if not os.path.isdir(f) and '.claude' in ROOT.split(os.sep):
        f = os.path.join(ROOT.split(os.sep + '.claude' + os.sep)[0], 'deep16', '_src', name)
    return f


FACE = {'S': 0, 'SE': 7, 'E': 6, 'NE': 5, 'N': 4}
MIRROR = {1: 7, 2: 6, 3: 5}      # SW from SE, W from E, NW from NE
ONE = {'CLING': 5}               # the wall cling's drawn face: the cliff's lower-left, NE's slot; its mirror, the lower-right, NW's
ONE_MIRROR = {3: 5}


def flip(o, ax):
    """a cell mirrored about its anchor column (x -> 2*ax - 1 - x)"""
    w = o.shape[1]; f = np.zeros_like(o); sh = 2 * ax - w
    src = o[:, ::-1]
    if sh >= 0:
        f[:, sh:] = src[:, :w - sh]
    else:
        f[:, :w + sh] = src[:, -sh:]
    assert (src[..., 3] > 0).sum() == (f[..., 3] > 0).sum(), 'a mirrored cell lost pixels at its edge'
    return f


def snap(o):
    """every opaque pixel the nearest of the house's 64 colours; alpha hard"""
    o = o.copy(); op = o[..., 3] >= 128
    if op.any():
        o[op, :3] = pix.snap(o[op][None, :, :3].astype(np.float32) / 255)[0]
    o[..., 3] = np.where(op, 255, 0); o[~op, :3] = 0
    return o


NAME, FW, FH, AX, AY = 'vampirespawn_p1', 72, 64, 36, 61
# (engine row, fps, frames); the frame map's engine_row names are the same
ROWS = [('idle', 5, 4), ('walk', 10, 8), ('attack', 10, 6), ('grab', 10, 6), ('bite', 10, 6), ('burn', 6, 4), ('flinch', 12, 4), ('hurt', 8, 6),
        ('prone', 1, 1), ('cling', 10, 8)]
RELEASE = {'attack': 3, 'grab': 3, 'bite': 3}
ONE_ROWS = {'cling'}
SOURCE = ('drawn by the art desk (VAMPIRESPAWN-P1-122, 2026-12-08: the vampire spawn, five views and a wall cling), its native 1x cells snapped to the 64 by '
          'tools/vampirespawn-sheet.py; SW W NW mirrored; the cling one view (NE, its mirror NW) -- the SRD 5.1 Vampire Spawn: deep16/data/foes.js vampirespawn')


def build():
    F = src_folder('vampirespawn'); F = os.path.join(F, 'unpacked'); pages, cells = {}, {}
    for r in csv.DictReader(open(os.path.join(F, 'FRAME-MAP.csv'), encoding='utf-8-sig')):
        fn = os.path.join(F, *r['preview_file'].split('/'))
        if fn not in pages:
            pages[fn] = np.asarray(Image.open(fn).convert('RGBA'))
        x, y = int(r['preview_x']), int(r['preview_y'])
        f = ONE.get(r['facing'], FACE.get(r['facing']))
        c = snap(pages[fn][y:y + FH, x:x + FW])
        assert c.shape[:2] == (FH, FW) and (c[..., 3] > 0).any(), ('an empty cell', r['facing'], r['engine_row'], r['frame'])
        cells[(f, r['engine_row'], int(r['frame']) - 1)] = c
    assert len(cells) == 233, len(cells)
    return cells


def from_cells(cells):
    for (f, r, i) in list(cells):
        if r in ONE_ROWS:
            continue
        for mf, sf in MIRROR.items():
            if f == sf:
                cells[(mf, r, i)] = flip(cells[(f, r, i)], AX)
    for (f, r, i) in [c for c in list(cells) if c[1] in ONE_ROWS]:
        for mf, sf in ONE_MIRROR.items():
            if f == sf:
                cells[(mf, r, i)] = flip(cells[(f, r, i)], AX)
    W = max(n for (_, _, n) in ROWS) * FW; H = len(ROWS) * 8 * FH
    sheet = np.zeros((H, W, 4), np.uint8); anims, y, top = {}, 0, 0
    for (r, fps, n) in ROWS:
        drawn = sorted(set(f for (f, rr, i) in cells if rr == r))
        ayr = AY
        if r in ONE_ROWS:   # (the cling's base at the cling height, the body up the face: 1 + the lowest opaque row in any frame -- clingrow.py's)
            ayr = 1 + max(int(np.where((cells[(f, r, i)][..., 3] > 0).any(1))[0].max()) for f in drawn for i in range(n))
        for f in drawn:
            for i in range(n):
                c = cells[(f, r, i)]; sheet[y + f * FH:y + (f + 1) * FH, i * FW:(i + 1) * FW] = c
                ys = np.where((c[..., 3] > 0).any(1))[0]
                if len(ys) and r not in ONE_ROWS:
                    top = max(top, AY - ys[0])
        a = dict(y=y, fw=FW, fh=FH, ax=AX, ay=ayr, frames=n, fps=fps)
        if r in RELEASE:
            a['release'] = RELEASE[r]
        if r in ONE_ROWS:
            a['drawn'] = drawn
        anims[r] = a; y += 8 * FH
    Image.fromarray(sheet, 'RGBA').save(os.path.join(ROOT, 'deep16', 'art', NAME + '.png'), optimize=True)
    json.dump(dict(image='art/%s.png' % NAME, fw=FW, fh=FH, ax=AX, ay=AY, top=int(top), anims=anims, name='Vampire Spawn', source=SOURCE),
              open(os.path.join(ROOT, 'deep16', 'art', NAME + '.json'), 'w', encoding='utf-8', newline='\n'), indent=1)
    print('%s: %dx%d, rows %s, top %d' % (NAME, W, H, ', '.join('%s %d%s' % (r, a['frames'], ' drawn %s' % a['drawn'] if 'drawn' in a else '') for r, a in anims.items()), top))
    return sheet, anims


def review(sheet, anims, out):
    """every drawn view of every row at 3x on a mid-grey page, one image a row"""
    os.makedirs(out, exist_ok=True)
    for r, a in anims.items():
        for f in (a.get('drawn') or range(8)):
            strip = sheet[a['y'] + f * FH:a['y'] + (f + 1) * FH, :a['frames'] * FW]
            bg = np.full(strip.shape[:2] + (3,), 96, np.uint8); al = strip[..., 3:4] > 0
            im = np.where(al, strip[..., :3], bg)
            Image.fromarray(im).resize((im.shape[1] * 3, im.shape[0] * 3), Image.NEAREST).save(os.path.join(out, '%s-%d.png' % (r, f)))
    print('review stills in', out)


if __name__ == '__main__':
    sh, an = from_cells(build())
    if 'check' in sys.argv:
        review(sh, an, os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(ROOT)))) if False else ROOT.split(os.sep + 'dragonsleep-8bit')[0], 'the-lab', 'vampirespawn-122-2026-12-09'))
