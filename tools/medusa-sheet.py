"""DEEP16 pipeline 2 (generated art): the medusa, the SRD 5.1's Medium monstrosity (CR 6) -> deep16/art/medusa_p1, all eight facings.

    python tools/medusa-sheet.py

(2026-12-19, the cutter seat cut-1219, started by the lanes desk; art-wanted 137.) The art desk's MEDUSA-P1-137-CUTTER-HANDOFF, extracted from Fresh to
deep16/_src/medusa/ (the zip stays in Fresh): five drawn views (SE, NE, S, E, N) as native/MEDUSA-P1-137-<view>-1X.png, 576 x 864 transparent review sheets of 72 x 96 cells,
the anchor cell-local (36, 75). FRAME-MAP.csv names every frame's cell (235 of them). This cut takes the art desk's cells as they are and only snaps each pixel to the house's
64 colours, through tools/spider-sheet.py's from_cells.

Rows: idle 4; walk 8; attack 6 (the Shortsword, `release` 3: the thrust); snakes 6 (the Snake Hair, release 3: the strike's full reach); longbow 6 (release 3: the arrow leaves);
gaze 6 (release 3: the petrification cue); flinch 4; hurt 6 (the Fall, its last frame the still terminal pose); prone 1. SW W NW mirrored from SE E NE about the anchor.
"""
import csv, importlib.util, os
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_sp = importlib.util.spec_from_file_location('spidersheet', os.path.join(ROOT, 'tools', 'spider-sheet.py'))
sp = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(sp)

NAME = 'medusa_p1'
CW, CH, AX, AY = 72, 96, 36, 75
ROWS = [('idle', 6, 4), ('walk', 10, 8), ('attack', 12, 6), ('snakes', 12, 6), ('longbow', 12, 6), ('gaze', 8, 6), ('flinch', 12, 4), ('hurt', 8, 6), ('prone', 4, 1)]
SOURCE = ('drawn by the art desk (MEDUSA-P1-137, 2026-12: the medusa, five views), its native 72 x 96 cells snapped to the 64 by tools/medusa-sheet.py (12-19, cut-1219); '
          'SW W NW mirrored -- the SRD 5.1 Medusa: deep16/data/foes.js medusa')


def main():
    F = sp.src_folder('medusa'); pages, cells = {}, {}
    for r in csv.DictReader(open(os.path.join(F, 'FRAME-MAP.csv'), encoding='utf-8-sig')):
        fn = os.path.join(F, 'native', 'MEDUSA-P1-137-%s-1X.png' % r['facing'])
        if fn not in pages:
            pages[fn] = np.asarray(Image.open(fn).convert('RGBA'))
        x, y, w, h = int(r['native_x']), int(r['native_y']), int(r['cell_width']), int(r['cell_height'])
        assert (w, h) == (CW, CH) and int(r['anchor_x']) == AX and int(r['anchor_y']) == AY, r
        cells[(sp.FACE[r['facing']], r['runtime_row'], int(r['runtime_index']))] = sp.snap(pages[fn][y:y + h, x:x + w])
    assert len(cells) == 235, len(cells)
    sp.from_cells(NAME, 'Medusa', cells, ROWS, CW, CH, AX, AY, {'attack': 3, 'snakes': 3, 'longbow': 3, 'gaze': 3}, set(), SOURCE)


if __name__ == '__main__':
    main()
