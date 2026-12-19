"""DEEP16 pipeline 2 (generated art): the panther, the SRD 5.1's Medium beast (CR 1/4) -> deep16/art/panther_p1, all eight facings.

    python tools/panther-sheet.py

(2026-12-19, the cutter seat cut-1219, started by the lanes desk; art-wanted 136.) The art desk's PANTHER-P1-136-CUTTER-HANDOFF, extracted from Fresh to
deep16/_src/panther/ (the zip stays in Fresh): five drawn views (HEAD 1 SE, 2 the rear NE, 3 S, 4 E, 5 N) as native/PANTHER-P1-136-HEAD-n-<view>-NATIVE.png, 72 x 64
transparent cells in row order, the anchor cell-local (36, 54). FRAME-MAP.csv names every frame's cell (205 of them). This cut takes the art desk's cells as they are and
only snaps each pixel to the house's 64 colours, through tools/spider-sheet.py's from_cells (shared with the death dog's cutter).

Rows: idle 4; walk 8; attack 6 (the Claw, `release` 3 -- printed frame 4, the art desk's suggested contact); bite 6 (release 3); pounce 6 (the two-paw leap; `release` 3,
the desk's frame 4 "the reach", its frame 5 the landing); flinch 4; hurt 6 (the Fall, its last frame held); prone 1. SW W NW mirrored from SE E NE about the anchor.
"""
import csv, importlib.util, os
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_sp = importlib.util.spec_from_file_location('spidersheet', os.path.join(ROOT, 'tools', 'spider-sheet.py'))
sp = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(sp)

NAME = 'panther_p1'
CW, CH, AX, AY = 72, 64, 36, 54
ROWS = [('idle', 6, 4), ('walk', 10, 8), ('attack', 12, 6), ('bite', 12, 6), ('pounce', 10, 6), ('flinch', 12, 4), ('hurt', 8, 6), ('prone', 4, 1)]
SOURCE = ('drawn by the art desk (PANTHER-P1-136, 2026-12: the panther, five views), its native 72 x 64 cells snapped to the 64 by tools/panther-sheet.py (12-19, cut-1219); '
          'SW W NW mirrored -- the SRD 5.1 Panther: deep16/data/foes.js panther')


def main():
    F = sp.src_folder('panther'); pages, cells = {}, {}
    for r in csv.DictReader(open(os.path.join(F, 'FRAME-MAP.csv'), encoding='utf-8-sig')):
        fn = os.path.join(F, 'native', r['native_file'])
        if fn not in pages:
            pages[fn] = np.asarray(Image.open(fn).convert('RGBA'))
        x, y, w, h = int(r['native_x']), int(r['native_y']), int(r['cell_width']), int(r['cell_height'])
        assert (w, h) == (CW, CH) and int(r['paw_baseline_y']) == AY and int(r['ground_x']) == AX, r
        cells[(sp.FACE[r['facing']], r['engine_row'], int(r['runtime_index']))] = sp.snap(pages[fn][y:y + h, x:x + w])
    assert len(cells) == 205, len(cells)
    sp.from_cells(NAME, 'Panther', cells, ROWS, CW, CH, AX, AY, {'attack': 3, 'bite': 3, 'pounce': 3}, set(), SOURCE)


if __name__ == '__main__':
    main()
