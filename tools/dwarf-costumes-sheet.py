"""DEEP16 pipeline 2 (generated art): the generic dwarf in three road costumes, walking -- the lamp-keeper, the station cook and the Third Lamp survivor -> folkdwarf_lampkeeper_p1,
folkdwarf_cook_p1, folkdwarf_survivor_p1, each in all eight facings. STOCK: laid on no map, worn by no one (12-02, the Fresh cutter of 1202).

    python tools/dwarf-costumes-sheet.py             (writes deep16/art/folkdwarf_{lampkeeper,cook,survivor}_p1.png/.json)
    python tools/dwarf-costumes-sheet.py check       (also the review sheets: every row of every drawn view at 3x, deep16/art-src/dwarf-costumes/)
    python tools/dwarf-costumes-sheet.py cook        (one look)

Asked in art-wanted section 109 paste 1 (12-02, the lanes desk, Griz: "might as well, generic dwarf and costume like we did for human NPCs"); the art desk's
SECTION-109-GENERIC-DWARF-COSTUMES-CUTTER-HANDOFF, sorted out of Fresh to deep16/_src/dwarf-costumes/handoff/: per costume five views (HEAD 01 S, 02 SE, 03 E, 04 the rear
NE, 05 N), PAGE 01 Idle 4 and PAGE 02 Walk 8, on a navy matte; its FRAME-MAP.json (`town`) gives each frame a `crop_guide_xyxy` (source px, right and bottom
exclusive) and its `costume`. The portraits are tools/portrait-sheet.py's (pt_dwarf rows lampkeeper, cook, survivor).

The cut is tools/folkdwarf-town-sheet.py's, which is tools/vivian-sheet.py's: the guide grown a little, then drawn tight round the largest piece and the pieces near it
(a printed number below or the page's IDLE label at the left falls away; the ladle, the spoon and the blanket are the figure's own and stay), the idle page by its idle's
median to TALL 38 (the installed folkdwarf_p1's: 40 px drawn with the outline, the sole line at y=62 exclusive, the notes), the walk page matched to its view's idle frame 1,
SW W NW the mirrors of SE E NE (RULED 10-14), boxed down, snapped to the 64 (fire left out, the reds of the lamp-keeper's tunic kept), outlined. The ladle is planted in
Idle as drawn; reflected, a carried tool visually changes hands (the notes).
"""
import importlib.util, json, os, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_sp = importlib.util.spec_from_file_location('folkdwarf_town_sheet', os.path.join(ROOT, 'tools', 'folkdwarf-town-sheet.py'))
FD = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(FD)
VS = FD.VS

SRC = 'dwarf-costumes/handoff'
FOLDER = os.path.join(VS.pix.SRC, SRC)
VIEW = {'S': 'S', 'SE': 'SE', 'E': 'E', 'NE': 'NE', 'N': 'N'}
ROW = {'Idle': 'idle', 'Walk': 'walk'}
PAD = 14
COSTUMES = [('LAMP-KEEPER', 'folkdwarf_lampkeeper_p1', 'the lamp-keeper', 'one long iron ladle, the scoop planted in Idle'),
            ('STATION-COOK', 'folkdwarf_cook_p1', 'the station cook', 'one wooden spoon'),
            ('THIRD-LAMP-SURVIVOR', 'folkdwarf_survivor_p1', 'the Third Lamp survivor', 'a blanket held closed in Idle, empty hands')]
_pages = {}


def page(fn):
    if fn not in _pages:
        _pages[fn] = np.asarray(Image.open(os.path.join(FOLDER, fn)).convert('RGB')).astype(np.float32)
    return _pages[fn]


def windows(costume):
    fm = json.load(open(os.path.join(FOLDER, 'FRAME-MAP.json'), encoding='utf-8'))
    out = []
    for pg in fm['town']:
        if pg['costume'] != costume:
            continue
        row = ROW[pg['action']]
        W, H = pg['source_size']
        nums = [f['number'] for f in pg['frames']]
        assert nums == list(range(1, len(nums) + 1)), (pg['source'], nums)
        assert len(nums) == {'idle': 4, 'walk': 8}[row], (pg['source'], len(nums))
        for f in pg['frames']:
            x0, y0, x1, y1 = f['crop_guide_xyxy']
            cell = (max(0, x0 - PAD), max(0, y0 - PAD), min(W, x1 + PAD), min(H, y1 + PAD))
            out.append(('', VIEW[pg['facing']], row, f['number'] - 1, pg['source'], FD.tight(page(pg['source']), cell)))
    return out


for costume, name, who, tool in COSTUMES:
    VS.LOOKS[name] = dict(
        src=SRC, windows=windows(costume) if os.path.isdir(FOLDER) else [], tall=38, avoid=['fire'], name='Dwarf (%s)' % who.replace('the ', '', 1),
        rows=[('idle', 4, 4), ('walk', 9, 8)], match={'walk': ('idle', 0)},
        hold=['walk gaits, the art desk\'s own notes: the SE walks redrawn but the two diagonal contacts still alike at 1x; the E walk\'s far leg hard to follow through the passing poses '
              '(cook, survivor); the rear NE lead change subtle at frames 1 and 5 (NW the same) -- verify in playback',
              'survivor: shorter steps and a longer stance on half the cycle suggest the limp (subtle at 1x); the preview timing is a suggestion, the frame map\'s, not wired'],
        source='drawn by the art desk (SECTION-109-GENERIC-DWARF-COSTUMES, 12-02: art-wanted section 109 paste 1, %s -- %s), cut by tools/dwarf-costumes-sheet.py over '
               'tools/folkdwarf-town-sheet.py and tools/vivian-sheet.py; SW W NW mirrored; stock, laid on no map' % (who, tool))

if __name__ == '__main__':
    names = [a for a in sys.argv[1:] if a in {c[1] for c in COSTUMES} or a in {c[1].split('_')[1] for c in COSTUMES}]
    names = [n if n.startswith('folkdwarf_') else 'folkdwarf_%s_p1' % n for n in names]
    for lk in names or [c[1] for c in COSTUMES]:
        VS.cut(lk)
