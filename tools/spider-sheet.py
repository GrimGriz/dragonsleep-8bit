"""DEEP16 pipeline 2 (generated art): the spider, the SRD 5.1's Tiny beast (CR 0) -> deep16/art/spider_p1, all eight facings and its wall cling.

    python tools/spider-sheet.py

(2026-12-08, the cutter seat cut119-1208, started by the lanes desk on Griz's "we got some in Fresh in the interim"; the ask was his "do the request for all
of them, as well as the requests for the ones not in the game" -- art-wanted 119.) The art desk's SPIDER-P1-119-CUTTER-HANDOFF, claimed out of Fresh to
deep16/_src/spider/ (the zip beside it): five drawn views (HEAD 1 SE, 2 the rear NE, 3 S, 4 E, 5 N) of Idle 4, Walk 8, Bite 6, Flinch 4, Fall 6, and HEAD 6 a Wall
Cling 8 on the lower-left wall face. Its FRAME-MAP.csv names every frame's source window and its cell on the art desk's own native previews (previews/H*-1X.png:
32 x 32 cells, the pivot at 16,16 the tile's centre, the spider a 17 px spread against the 64 x 32 floor diamond -- the approved SE Idle pixel for pixel, the E
Fall from its replacement page). This cut takes those native cells as they are (the art desk's own downscale of its own sources -- at 17 px a thin leg is one
pixel, and a fresh Lanczos of the 198 px windows lost them) and only snaps each pixel to the house's 64 colours (tools/pixelate.py snap) -- the art desk's notes:
"Final Deep16 palette mapping, runtime registration, mirrored wall placement and engine playback remain for the cutter".

Rows: idle 4; walk 8; attack 6 (the Bite, `release` 3: printed frame 4 the contact, the art desk's); flinch 4; hurt 6 (Fall); cling 8, ONE VIEW -- the drawn lower-left
wall face in the NE slot and its mirror, the lower-right face, in the NW slot (`drawn: [3, 5]`, the cling seat cut118's layout: js/ui.js UI.clingAt turns a clinger to its face; js/sprites.js frameOf plays the nearest
drawn one); frame 1 the still hold, the head uphill. SW W NW mirrored from SE E NE, about the anchor. The cell 32 x 32, the anchor 16,16 (the art desk's pivot).

`from_cells` is shared with tools/spiderswarm-sheet.py (art-wanted 120).
"""
import csv, importlib.util, json, os
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_sp = importlib.util.spec_from_file_location('pixelate', os.path.join(ROOT, 'tools', 'pixelate.py'))
pix = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(pix)


def src_folder(name):
    """deep16/_src/<name> -- in a worktree, the shared checkout's (deep16/_src/ is not in git)"""
    f = os.path.join(ROOT, 'deep16', '_src', name)
    if not os.path.isdir(f) and '.claude' in ROOT.split(os.sep):
        f = os.path.join(ROOT.split(os.sep + '.claude' + os.sep)[0], 'deep16', '_src', name)
    return f


FACE = {'S': 0, 'SE': 7, 'E': 6, 'NE': 5, 'N': 4}
MIRROR = {1: 7, 2: 6, 3: 5}      # SW from SE, W from E, NW from NE
ONE = {'lower-left': 5}           # the wall cling's drawn face, the cliff's lower-left: NE's slot; its mirror, the lower-right, NW's (the cling seat cut118's layout,
ONE_MIRROR = {3: 5}               # tools/clingrow.py: js/ui.js UI.clingAt turns a clinger by D.spr.facingFor(face - foot) -- the lower-left face's top is foot+(0,-1), NE)


def flip(o, ax):
    """a cell mirrored about its anchor column (ax is the left edge of the anchor pixel's right half: x -> 2*ax - 1 - x)"""
    w = o.shape[1]; f = np.zeros_like(o); sh = 2 * ax - w        # (x' = 2ax-1-x = (w-1-x) + (2ax-w))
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


def from_cells(name, label, cells, rows, fw, fh, ax, ay, release, one_rows, source):
    """cells: {(facing 0-7 drawn, row, i): RGBA fw x fh}; rows: [(row, fps, frames)]; one_rows: rows drawn in one view -> write deep16/art/<name>.png/.json"""
    for (f, r, i) in list(cells):
        if r in one_rows:
            continue
        for mf, sf in MIRROR.items():
            if f == sf:
                cells[(mf, r, i)] = flip(cells[(f, r, i)], ax)
    for (f, r, i) in [c for c in list(cells) if c[1] in one_rows]:
        for mf, sf in ONE_MIRROR.items():
            if f == sf:
                cells[(mf, r, i)] = flip(cells[(f, r, i)], ax)
    W = max(n for (_, _, n) in rows) * fw; H = len(rows) * 8 * fh
    sheet = np.zeros((H, W, 4), np.uint8); anims, y, top = {}, 0, 0
    for (r, fps, n) in rows:
        drawn = sorted(set(f for (f, rr, i) in cells if rr == r))
        ayr = ay
        if r in one_rows:   # (the cling's base at the cling height, the body up the face: 1 + the lowest opaque row in any frame -- clingrow.py's)
            ayr = 1 + max(int(np.where((cells[(f, r, i)][..., 3] > 0).any(1))[0].max()) for f in drawn for i in range(n))
        for f in drawn:
            for i in range(n):
                c = cells[(f, r, i)]; sheet[y + f * fh:y + (f + 1) * fh, i * fw:(i + 1) * fw] = c
                ys = np.where((c[..., 3] > 0).any(1))[0]
                if len(ys) and r != 'cling':
                    top = max(top, ay - ys[0])
        a = dict(y=y, fw=fw, fh=fh, ax=ax, ay=ayr, frames=n, fps=fps)
        if r in release:
            a['release'] = release[r]
        if r in one_rows:
            a['drawn'] = drawn
        anims[r] = a; y += 8 * fh
    Image.fromarray(sheet, 'RGBA').save(os.path.join(ROOT, 'deep16', 'art', name + '.png'), optimize=True)
    json.dump(dict(image='art/%s.png' % name, fw=fw, fh=fh, ax=ax, ay=ay, top=int(top), anims=anims, name=label, source=source),
              open(os.path.join(ROOT, 'deep16', 'art', name + '.json'), 'w', encoding='utf-8', newline='\n'), indent=1)
    print('%s: %dx%d, rows %s, top %d' % (name, W, H, ', '.join('%s %d%s' % (r, a['frames'], ' drawn %s' % a['drawn'] if 'drawn' in a else '') for r, a in anims.items()), top))
    return sheet, anims


NAME, FW = 'spider_p1', 32
ROWS = [('idle', 6, 4), ('walk', 10, 8), ('attack', 10, 6), ('flinch', 12, 4), ('hurt', 8, 6), ('cling', 10, 8)]
ROWOF = {'idle': 'idle', 'walk': 'walk', 'bite': 'attack', 'flinch': 'flinch', 'hurt': 'hurt', 'cling': 'cling'}
SOURCE = ('drawn by the art desk (SPIDER-P1-119, 2026-12-08: the spider, five views and a wall cling), its native 1x cells snapped to the 64 by tools/spider-sheet.py; '
          'SW W NW mirrored; the cling one view (NE, its mirror NW) -- the SRD 5.1 Spider: deep16/data/foes.js spider')


def main():
    F = src_folder('spider'); pages, cells = {}, {}
    for r in csv.DictReader(open(os.path.join(F, 'FRAME-MAP.csv'), encoding='utf-8-sig')):
        fn = os.path.join(F, 'previews', r['native-preview'])
        if fn not in pages:
            pages[fn] = np.asarray(Image.open(fn).convert('RGBA'))
        x, y = int(r['native-x']), int(r['native-y']); f = ONE.get(r['facing'], FACE.get(r['facing']))
        cells[(f, ROWOF[r['runtime-row']], int(r['frame-1-based']) - 1)] = snap(pages[fn][y:y + FW, x:x + FW])
    assert len(cells) == 148, len(cells)
    from_cells(NAME, 'Spider', cells, ROWS, FW, FW, 16, 16, {'attack': 3}, {'cling'}, SOURCE)


if __name__ == '__main__':
    main()
