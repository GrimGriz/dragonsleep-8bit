"""DEEP16 pipeline 2 (generated art): the Visiting Barbarian's recostume on realistic proportions -> berserker_p1 (worn by the Berserker).

    python tools/berserker-sheet.py                (writes deep16/art/berserker_p1.png/.json)
    python tools/berserker-sheet.py check          (also deep16/art-src/berserker/berserker_p1-review.png)

The art desk's BERSERKER-P1 package (11-28), sorted to deep16/_src/berserker/ (CUTTER-NOTES.md, FRAME-MAP.csv, the 15 pages in SOURCES/): the ART-122 generic man in the
heavier adult build, slate plate, brown cloak and russet leather, the two-handed double-bit axe; five views (S, SE, E, rear NE, N) x Idle 4, Walk 8, Attack 8. Cut as
tools/crewman-sheet.py cuts (tools/fresh1201.py reads the frame map, tools/vivian-sheet.py cuts); SW W NW mirror SE E NE (RULED 10-14). Rows idle 6 fps x 4, walk 10 x 8,
attack 12 x 8, the 64-high cell, soles on row 61 (the old cell: 96x96, anchor (48,84), idle 8).

The choices:
  tall 48    the figure inside its outline (+2 rows = the folk man's 50); the notes: 50 px crown to sole, the axe out of the height.
  match      walk and attack pages hold no idle: each page scaled so its frame 1 (the first stride; the low guard, the axe low) stands as tall as the view's idle frame 1 --
             not the raised axe of the chamber.
  bgtol 12   the matte's tight navy; the dark plate, the brown cloak and the boots lie within the cutter's 30 of it.
  release 4  the chop lands on printed 5 (zero-based 4), the notes' "proposed visual contact" (js/battle.js reads it).
"""
import importlib.util, os, sys

_sp = importlib.util.spec_from_file_location('fresh1201', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fresh1201.py'))
F = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(F)
VS = F.VS
F.install_clean()

DELIVERY = os.path.join(VS.pix.SRC, 'berserker')
VS.FH, VS.AY = 72, 69     # (the cell: 8 rows taller than the 64 -- the chamber's raised double-bit axe (attack 4) stands up to 12 px over the crown and was cut off at the 64's top row)

VS.LOOKS['berserker_p1'] = dict(
    src='berserker', windows=F.windows(DELIVERY), trim=True, bgtol=12, tall=48, name='Berserker',
    rows=[('idle', 6, 4), ('walk', 10, 8), ('attack', 12, 8)],
    match={'walk': ('idle', 0), 'attack': ('idle', 0)}, release={'attack': 4},
    hold=['walk: contacts 1 and 5 alternate the lead leg; in rear NE frames 8 and 1 share the lead phase; confirm ground registration, especially in the foreshortened rear views (the art desk\'s own notes)',
          'attack: printed 5 (zero-based 4) is the proposed visual contact, the release; in rear NE the axe projects forward and upscreen at 5 and is lower at 6, and N foreshortens the reach and partly hides the axe -- confirm against engine events before changing timing'],
    source='drawn by the art desk (BERSERKER-P1, 11-28: the Visiting Barbarian on realistic proportions -- the ART-122 generic man, slate plate, brown cloak, russet leather, '
           'two-handed double-bit axe), cut by tools/berserker-sheet.py over tools/vivian-sheet.py; SW W NW mirrored; worn by the Berserker')

if __name__ == '__main__':
    VS.cut('berserker_p1')
