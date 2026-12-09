"""DEEP16 pipeline 2 (generated art): the Drider on the art desk's pages -> drider_p1 (a Large creature, a 2 x 2 footprint).

    python tools/drider-sheet.py                (writes deep16/art/drider_p1.png/.json)
    python tools/drider-sheet.py check          (also deep16/art-src/drider/drider_p1-review.png)

The art desk's DRIDER-P1 package (11-28), sorted to deep16/_src/drider/ (CUTTER-NOTES.md, FRAME-MAP.json, the pages in SOURCES/): the drow upper body (charcoal face and hands,
violet hood and mantle, brown harness, a silver blade in the right hand, a bow in the left) on a graphite-chitin eight-legged body; five views (S, SE, E, rear NE, N) x Idle 4,
Walk 8, Longsword 6 (`longsword`), Bite 6 (`bite`), Longbow 8 (`longbow`) and Faerie Fire 8 (`cast`). Cut as tools/crewman-sheet.py cuts (tools/fresh1201.py reads the frame map --
windows_json: each page is a grid of equal windows, `source_window_xyxy` -- and tools/vivian-sheet.py cuts); SW W NW mirror SE E NE (RULED 10-14). The installed sheet's
`attack` row (8 frames at 12 fps, the engine's fallback: "Retain an `attack` fallback as needed for other callers") is kept as a second cut of the Longsword page, release 3.

The cell is the installed 126 x 144 and the json's ay is the installed anchor 116 -- the footprint centre ("preserve the footprint centre as the unit origin"). The notes: the crown,
blade tip, nearest toe and abdomen centre "are unsuitable as fixed registration points", and the installed idle's lowest toe stands 7 to 22 rows under the anchor by facing; the cutter
puts every frame's lowest row on one line, so the line is 14 rows under the anchor (row 130 of the cell) -- the mean of the installed lowest rows; the horizontal centre is the cutter's
(the middle of the figure's upper 55%, the humanoid torso: "keep the humanoid waist forward of the spider body center").

The choices:
  absscale   the desk's own scale for each page (its `diagnostic_preview_scale`: each page is drawn at its own size and the desk fitted every one to the cell), not the cutter's
             crown-to-sole height rule, which has no meaning for a spider whose height changes with the camera.
  bgtol 12   the matte's tight navy; the graphite chitin lies within the cutter's 30 of it.
  trim       the windows are whole cells of the page.
  release    longsword 3 (printed 4, blade contact), bite 3 (printed 4, mouth contact), longbow 4 (printed 5, the arrow's release), cast 4 (printed 5, the bloom), attack 3.
"""
import importlib.util, json, os, sys

_sp = importlib.util.spec_from_file_location('fresh1201', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fresh1201.py'))
F = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(F)
VS = F.VS
F.install_clean()

DELIVERY = os.path.join(VS.pix.SRC, 'drider')
CELL_H, ANCHOR_Y, ANCHOR_X, FOOT = 144, 116, 63, 130
VS.FH, VS.AY = CELL_H, FOOT

WINDOWS = F.windows_json(DELIVERY)
WINDOWS += [(d, v, 'attack', i, fn, box) for (d, v, r, i, fn, box) in WINDOWS if r == 'longsword']      # (the fallback row: the Longsword page cut a second time)
ABS = {}
for p in json.load(open(os.path.join(DELIVERY, 'FRAME-MAP.json'), encoding='utf-8'))['pages']:
    ABS[(DELIVERY, p['source'])] = p['frames'][0]['diagnostic_preview_scale']

VS.LOOKS['drider_p1'] = dict(
    src='drider', windows=WINDOWS, trim=True, bgtol=12, tall=57, name='Drider', fw=126, absscale=ABS,
    rows=[('idle', 6, 4), ('walk', 10, 8), ('attack', 12, 6), ('longsword', 12, 6), ('bite', 12, 6), ('longbow', 12, 8), ('cast', 10, 8)],
    release={'attack': 3, 'longsword': 3, 'bite': 3, 'longbow': 4, 'cast': 4},
    hold=['walk: the far-side overlaps in E and rear NE make a per-leg trace uncertain, SE keeps a far toe merging in parts of the cycle; S changes the leading front foot at 1 and 5 (the art desk\'s notes)',
          'registration: every frame\'s lowest toe on one line (row 130 of the 144 cell, the anchor 116 as installed); the installed sheet let that line move with the facing by 7 to 22 rows',
          'longbow: the S upper bow tip (frames 2-5) and the N longsword tip (frame 3) sit close to the source window edges (the art desk\'s note); longbow release printed 5 (zero-based 4)',
          'the `attack` row is the Longsword page cut a second time, the engine\'s fallback; Faerie Fire plays `attack` until wiring points it at `cast`, the bloom on printed 5 (zero-based 4)'],
    source='drawn by the art desk (DRIDER-P1, 11-28: the Drider, drow upper body and graphite-chitin spider body -- idle, walk, longsword, bite, longbow, Faerie Fire), cut by '
           'tools/drider-sheet.py over tools/vivian-sheet.py; SW W NW mirrored')

if __name__ == '__main__':
    _cl = importlib.util.spec_from_file_location('clingrow', os.path.join(F.ROOT, 'tools', 'clingrow.py')); CLING = importlib.util.module_from_spec(_cl); _cl.loader.exec_module(CLING)  # (`cling`: the cling row alone, laid on the sheet as it stands -- tools/clingrow.py, art-wanted 118, 12-08; a sheet cut again gets it laid again)
    if sys.argv[1:] == ['cling']:
        CLING.add('drider_p1'); sys.exit()
    VS.cut('drider_p1')
    p = os.path.join(F.ROOT, 'deep16', 'art', 'drider_p1.json')       # (the json's anchor is the footprint centre, the cell's row 116, not the feet line the cutter used)
    meta = json.load(open(p, encoding='utf-8')); meta['ay'] = ANCHOR_Y; meta['ax'] = ANCHOR_X
    for a in meta['anims'].values():
        a['ay'] = ANCHOR_Y; a['ax'] = ANCHOR_X
    with open(p, 'w', encoding='utf-8', newline='\n') as f_:
        json.dump(meta, f_, indent=1)
