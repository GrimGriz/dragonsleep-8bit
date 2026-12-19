"""DEEP16 pipeline 2 (generated art): the death dog, the SRD 5.1's Medium monstrosity (CR 1) -> deep16/art/deathdog_p1, all eight facings.

    python tools/deathdog-sheet.py

(2026-12-19, the cutter seat cut-1219, started by the lanes desk; art-wanted 135.) The art desk's DEATHDOG-P1-135-CUTTER-HANDOFF, extracted from Fresh to
deep16/_src/deathdog/ (the zip stays in Fresh): five drawn views (HEAD 1 SE, 2 the rear NE, 3 S, 4 E, 5 N) as transparent RGBA sheets, 72 x 64 native cells, the lowest
paw contact registered at cell-local y = 54 (the pivot 36,54). FRAME-MAP.csv names every frame's rectangle on its sheet (145 of them, in sheet order). This cut takes
the art desk's cells as they are and only snaps each pixel to the house's 64 colours (tools/pixelate.py snap, through tools/spider-sheet.py's from_cells, which it shares).

Rows: idle 4; walk 8; attack 6 (the two-headed Bite, `release` 2: the art desk's "suggested contacts are printed frames 3 and 5, runtime indices 2 and 4" -- the engine's
one contact per row takes the first, the right neck's); flinch 4; hurt 6 (the Fall; its last drawing held for the motionless state); prone 1 (the live hound on its flank).
SW W NW mirrored from SE E NE about the anchor.
"""
import csv, importlib.util, os
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_sp = importlib.util.spec_from_file_location('spidersheet', os.path.join(ROOT, 'tools', 'spider-sheet.py'))
sp = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(sp)

NAME = 'deathdog_p1'
CW, CH, AX, AY = 72, 64, 36, 54
ROWS = [('idle', 6, 4), ('walk', 10, 8), ('attack', 12, 6), ('flinch', 12, 4), ('hurt', 8, 6), ('prone', 4, 1)]
SOURCE = ('drawn by the art desk (DEATHDOG-P1-135, 2026-12: the death dog, five views), its native 72 x 64 cells snapped to the 64 by tools/deathdog-sheet.py (12-19, cut-1219); '
          'SW W NW mirrored -- the SRD 5.1 Death Dog: deep16/data/foes.js deathdog')


def main():
    F = sp.src_folder('deathdog'); pages, cells = {}, {}
    for r in csv.DictReader(open(os.path.join(F, 'FRAME-MAP.csv'), encoding='utf-8-sig')):
        fn = os.path.join(F, r['sheet'])
        if fn not in pages:
            pages[fn] = np.asarray(Image.open(fn).convert('RGBA'))
        x, y, w, h = int(r['x']), int(r['y']), int(r['width']), int(r['height'])
        assert (w, h) == (CW, CH) and int(r['paw_baseline_y']) == AY, r
        cells[(sp.FACE[r['facing']], r['engine_row'], int(r['runtime_index']))] = sp.snap(pages[fn][y:y + h, x:x + w])
    assert len(cells) == 145, len(cells)
    sp.from_cells(NAME, 'Death Dog', cells, ROWS, CW, CH, AX, AY, {'attack': 2}, set(), SOURCE)


if __name__ == '__main__':
    main()
