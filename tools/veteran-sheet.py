"""DEEP16 pipeline 2 (generated art): the Sergeant (Veteran) on realistic proportions, with the Heavy Crossbow row -> veteran_p1 (worn by the Sergeant).

    python tools/veteran-sheet.py                (writes deep16/art/veteran_p1.png/.json)
    python tools/veteran-sheet.py check          (also deep16/art-src/veteran/veteran_p1-review.png)

The art desk's VETERAN-P1 package (11-28), sorted to deep16/_src/veteran/ (CUTTER-NOTES.md, FRAME-MAP.csv, SOURCE-AUDIT.csv, the 20 pages in SOURCES/): the ART-122
generic man in the teal cloak, splint armour and quilted padding, the longsword in the right hand and the shortsword in the left; five views (S, SE, E, rear NE, N) x
Idle 4, Walk 8, Melee 8 (the `attack` row) and Heavy Crossbow 6 (a new row, `crossbow`: both hands on the crossbow, the melee gear stowed). Cut as tools/crewman-sheet.py
cuts (tools/fresh1201.py reads the frame map, tools/vivian-sheet.py cuts); SW W NW mirror SE E NE (RULED 10-14). Rows idle 6 fps x 4, walk 10 x 8, attack 12 x 8,
crossbow 12 x 6, the 64-high cell, soles on row 61 (the old cell: 96x96, anchor (48,84), idle 8).

The choices:
  tall 48    the figure inside its outline (+2 rows = the folk man's 50).
  match      walk, attack and crossbow pages hold no idle: each page scaled so its frame 1 (the stride; the low ready of the melee; the crossbow at low ready) stands as tall as the
             view's idle frame 1.
  bgtol 12   the matte's tight navy; the dark splint, padding and boots lie within the cutter's 30 of it.
  release 3  melee contact printed 4 (zero-based 3) and the crossbow's release printed 4 (zero-based 3): the frame map's `event_proposed` (js/battle.js reads it).
"""
import importlib.util, os, sys

_sp = importlib.util.spec_from_file_location('fresh1201', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fresh1201.py'))
F = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(F)
VS = F.VS
F.install_clean()

DELIVERY = os.path.join(VS.pix.SRC, 'veteran')

VS.LOOKS['veteran_p1'] = dict(
    src='veteran', windows=F.windows(DELIVERY), trim=True, bgtol=12, tall=48, name='Sergeant',
    rows=[('idle', 6, 4), ('walk', 10, 8), ('attack', 12, 8), ('crossbow', 12, 6)],
    match={'walk': ('idle', 0), 'attack': ('idle', 0), 'crossbow': ('idle', 0)}, release={'attack': 3, 'crossbow': 3},
    hold=['walk: contacts 1 and 5 and the loop 8-1; the cape, the stride foreshortening and the shin-guard lighting make the lead-leg swap subtle in profile and rear NE; check 7-8 in N (the art desk\'s own notes)',
          'attack: melee contact printed 4 (zero-based 3) is the release; the row is the Melee page (longsword right, shortsword left)',
          'crossbow: a new row, one firing cycle from low ready and back, release printed 4 (zero-based 3); the engine supplies the bolt (the art desk\'s own note) -- nothing plays it until the Heavy Crossbow wiring'],
    source='drawn by the art desk (VETERAN-P1, 11-28: the Sergeant on realistic proportions -- the ART-122 generic man in the teal cloak, splint armour and quilted padding, longsword and shortsword, '
           'and a Heavy Crossbow row), cut by tools/veteran-sheet.py over tools/vivian-sheet.py; SW W NW mirrored; worn by the Sergeant')

if __name__ == '__main__':
    VS.cut('veteran_p1')
