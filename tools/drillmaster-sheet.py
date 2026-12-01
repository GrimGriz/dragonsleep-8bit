"""DEEP16 pipeline 2 (generated art): Sólskaft's drillmaster in his town kit, the combat variant with the capped quarterstaff -> drillmaster_p1 (a NEW sheet).

    python tools/drillmaster-sheet.py                (writes deep16/art/drillmaster_p1.png/.json)
    python tools/drillmaster-sheet.py check          (also deep16/art-src/drillmaster-staff-combat/drillmaster_p1-review.png)

The art desk's DRILLMASTER-STAFF-COMBAT package (11-28), sorted to deep16/_src/drillmaster-staff-combat/ (CUTTER-NOTES.md, FRAME-MAP.json, the pages in sources/): the
dwarf in chain mail and a steel helmet, a capped quarterstaff in both hands (the notes: "Assign a distinct combat sheet when integrating"; the legacy combat atlas
drillsergeant_p0 depicts the other kit, the swords); five views (S, SE, E, rear NE, N) x Idle 4, Walk 8, Attack 6 (the two-hand staff sweep), Hurt 4 and Jumpattack 8
(a two-handed jumping chop, the `jumpattack` row, proposed). The sheet name is the cutter's: drillmaster_p1 (the world id is `drillmaster`; drillsergeant_p0 and _p1 are taken).
Cut as tools/crewman-sheet.py cuts (tools/fresh1201.py reads the frame map -- windows_json: each page is a grid of equal cells, `source_boxes_xyxy`, taken in the frame
order `playback_frames` -- and tools/vivian-sheet.py cuts); SW W NW mirror SE E NE (RULED 10-14; the sleeve chevrons flip with the mirrors, the notes say). The cell is the
cutter's 64 high, the soles on row 61.

The choices:
  tall 36    the figure inside its outline (+2 rows = 38): the notes' previews use "38 px dwarf standing height as the visual reference", the same as drillsergeant_p1's top 38.
  match      walk, attack, hurt and jumpattack pages hold no idle: each page scaled so its frame 1 stands as tall as the view's idle frame 1.
  hurt       a standing stagger (no frame lies down): centred by the torso like any upright frame.
  jumpattack airborne drawings stand on the sole line like any frame: their height over the floor is not kept (tried a page ground line from the grounded frames, with_ground below, left unused -- it broke the frames; on deep16-dream-polish.md).
  trim       the windows are whole cells of the page (543 px wide): a neighbour's edge reaching in at a side goes.
  bgtol 12   the matte's tight navy; the dark chain mail and boots lie within the cutter's 30 of it.
  release 3  attack and jumpattack, printed 4 (zero-based 3), "proposed contact for both".
"""
import importlib.util, os, sys

_sp = importlib.util.spec_from_file_location('fresh1201', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fresh1201.py'))
F = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(F)
VS = F.VS
F.install_clean()

DELIVERY = os.path.join(VS.pix.SRC, 'drillmaster-staff-combat')


def with_ground(ws):
    """jumpattack: a window's 8th element, the ground line's y on the page, so an airborne drawing keeps its height over the floor (the notes: "preserve vertical travel of airborne
    drawings"): the median lowest row of the figure in the page's grounded frames (zero-based 0, 1, 6, 7: the guard, the crouch and the landing), the same line for all eight"""
    import numpy as np
    from PIL import Image
    out, cache, lows = [], {}, {}
    for w in ws:
        d, view, row, i, fn, box = w
        if row != 'jumpattack' or i not in (0, 1, 6, 7):
            continue
        if fn not in cache:
            cache[fn] = np.asarray(Image.open(os.path.join(d, fn)).convert('RGB')).astype(np.float32)
        x0, y0, x1, y1 = box
        m = VS.figure(cache[fn][y0:y1, x0:x1], True, None, 12)
        lows.setdefault(fn, []).append(y0 + np.where(m.any(1))[0][-1])
    for w in ws:
        d, view, row, i, fn, box = w
        out.append(w + (None, int(round(float(np.median(lows[fn]))))) if row == 'jumpattack' else w)
    return out

VS.LOOKS['drillmaster_p1'] = dict(
    src='drillmaster-staff-combat', windows=F.windows_json(DELIVERY), trim=True, bgtol=12, tall=36, name='Drill-sergeant (staff)',
    rows=[('idle', 6, 4), ('walk', 10, 8), ('attack', 12, 6), ('hurt', 10, 4), ('jumpattack', 12, 8)],
    match={'walk': ('idle', 0), 'attack': ('idle', 0), 'hurt': ('idle', 0), 'jumpattack': ('idle', 0)},
    ground=set(), release={'attack': 3, 'jumpattack': 3},
    hold=['walk: the adjacent extensions at 8-1 make a brief hold in the diagonals and profile; E and rear NE foreshorten the boot overlap -- check the in-engine speed against the 100 ms review timing (the art desk\'s notes)',
          'attack: a two-hand staff sweep, contact printed 4 (zero-based 3); jumpattack: frame 3 is the airborne anticipation, contact printed 4; in N the top end still projects high on 4 and the landing is clearer on 5 -- check the contact before locking that facing',
          'jumpattack is an additional proposed animation key; no rules or damage changes come with the art (the art desk\'s note); the sleeve chevrons flip in the SW W NW mirrors'],
    source='drawn by the art desk (DRILLMASTER-STAFF-COMBAT, 11-28: Solskaft\'s drillmaster in his town kit, chain mail, steel helmet and capped quarterstaff -- idle, walk, staff sweep, hurt, '
           'jumping chop), cut by tools/drillmaster-sheet.py over tools/vivian-sheet.py; SW W NW mirrored')

if __name__ == '__main__':
    VS.cut('drillmaster_p1')
