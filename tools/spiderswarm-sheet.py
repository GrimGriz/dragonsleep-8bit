"""DEEP16 pipeline 2 (generated art): the swarm of spiders, the SRD 5.1 Swarm of Insects' spiders variant (a Medium swarm of Tiny beasts)
-> deep16/art/spiderswarm_p1, all eight facings and its wall cling.

    python tools/spiderswarm-sheet.py

(2026-12-08, the cutter seat cut119-1208, started by the lanes desk on Griz's "we got some in Fresh in the interim"; the ask was his "do the request for all
of them, as well as the requests for the ones not in the game" -- art-wanted 120.) The art desk's SPIDERSWARM-P1-120-CUTTER-HANDOFF, claimed out of Fresh to
deep16/_src/swarmofspiders/ (the zip beside it): five drawn views (HEAD 1 SE, 2 the rear NE, 3 S, 4 E, 5 the rear N) of Idle 6, Walk 8, Bites 6, Flinch 4,
Fall 6 (its sixth frame empty on purpose: the swarm is gone), and HEAD 6 a Wall Cling 8 on the lower-left wall face. Its FRAME-MAP.csv names each frame's cell
on the art desk's own 1x sheets (1x/: 80 x 64 cells, the anchor 40,40 the tile's centre, already on the house's 64 colours, hard alpha) -- the SE Idle from the
approved checkpoint's strip, the Flinch from its redraw. This cut takes those cells as they are, through tools/spider-sheet.py's from_cells (the snap a no-op
on colours already the 64's), the art desk's own (its notes: "Use the installed insect-swarm layout to confirm runtime registration" -- the cell is the
insect swarm's 80 x 64).

Rows: idle 6; walk 8; attack 6 (the Bites, `release` 3: the mound's peak on printed frame 4, the art desk's proposed contact); flinch 4; hurt 6 (Fall, the last
frame empty); cling 8, ONE VIEW (NE's slot drawn, NW's its mirror: `drawn: [3, 5]`, as the spider's). SW W NW mirrored from SE E NE about the anchor.
"""
import csv, importlib.util, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_sp = importlib.util.spec_from_file_location('spidersheet', os.path.join(ROOT, 'tools', 'spider-sheet.py'))
SP = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(SP)
import numpy as np
from PIL import Image

NAME, FW, FH, AX, AY = 'spiderswarm_p1', 80, 64, 40, 40
ROWS = [('idle', 6, 6), ('walk', 10, 8), ('attack', 10, 6), ('flinch', 12, 4), ('hurt', 8, 6), ('cling', 10, 8)]
FACING = {'lower-left-wall': 'lower-left'}
SOURCE = ('drawn by the art desk (SPIDERSWARM-P1-120, 2026-12-08: the swarm of spiders, five views and a wall cling), its native 1x cells by '
          'tools/spiderswarm-sheet.py; SW W NW mirrored; the cling one view (NE, its mirror NW) -- the SRD 5.1 Swarm of Insects, its spiders: '
          'deep16/data/foes.js spiderswarm')


def main():
    F = SP.src_folder('swarmofspiders'); pages, cells = {}, {}
    for r in csv.DictReader(open(os.path.join(F, 'FRAME-MAP.csv'), encoding='utf-8-sig')):
        fn = os.path.join(F, *r['preview_png'].split('/'))
        if fn not in pages:
            pages[fn] = np.asarray(Image.open(fn).convert('RGBA'))
        assert (int(r['preview_width']), int(r['preview_height']), int(r['preview_anchor_x']), int(r['preview_anchor_y'])) == (FW, FH, AX, AY), r
        x, y = int(r['preview_x']), int(r['preview_y']); fc = FACING.get(r['facing'], r['facing'])
        f = SP.ONE.get(fc, SP.FACE.get(fc))
        c = SP.snap(pages[fn][y:y + FH, x:x + FW])
        assert (c[..., 3] > 0).any() or r['intentional_blank'] == '1', ('an empty cell', r['facing'], r['engine_row'], r['frame'])
        cells[(f, r['engine_row'], int(r['runtime_index']))] = c
    assert len(cells) == 158, len(cells)
    SP.from_cells(NAME, 'Swarm of Spiders', cells, ROWS, FW, FH, AX, AY, {'attack': 3}, {'cling'}, SOURCE)


if __name__ == '__main__':
    main()
