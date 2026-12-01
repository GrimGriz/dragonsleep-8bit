"""DEEP16 pipeline 2 (generated art): the generic Bandit Captain on the art desk's combat pages -> hask_p0 (worn by the Bandit Captain).

    python tools/hask-sheet.py                (writes deep16/art/hask_p0.png/.json)
    python tools/hask-sheet.py check          (also deep16/art-src/hask/hask_p0-review.png)

The art desk's HASK-P0 package (11-28), unpacked into deep16/_src/hask/ itself (CUTTER-NOTES.md, FRAME-MAP.csv, SOURCES/ -- the older ART-156 deliveries sit in the folder's
dated subfolders, which no cutter here reads at the top level): the ART-122 generic man in studded leather with slate panels, pale seam trim and a red-brown baldric, a scimitar
in the right hand and a dagger in the left; five views (S, SE, E, rear NE, N) x Idle 4, Walk 8, Scimitar Attack 6 (`attack`), Dagger Stab 6 (`dagger`), Dagger Throw 6
(`throwndagger`). Named Hask wears hask_p2 (tools/silversands-fight-sheet.py), not this. Cut as tools/crewman-sheet.py cuts (tools/fresh1201.py reads the frame map,
tools/vivian-sheet.py cuts); SW W NW mirror SE E NE (RULED 10-14). Rows idle 6 fps x 4, walk 10 x 8, attack/dagger/throwndagger 12 x 6, the 64-high cell, soles on row 61
(the old cell: 96x96, anchor (48,84), idle 8).

The choices:
  tall 48    the figure inside its outline (+2 rows = the folk man's 50, "installed folkman_p1 SE Idle measures 50 px head to sole").
  match      walk and the three action pages hold no idle: each page scaled so its frame 1 stands as tall as the view's idle frame 1.
  bgtol 12   the matte's tight navy; the dark slate panels, leather and boots lie within the cutter's 30 of it.
  release 3  attack, dagger and throwndagger: printed 4 (zero-based 3), the frame map's contact / contact / release events.
"""
import importlib.util, os, sys

_sp = importlib.util.spec_from_file_location('fresh1201', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fresh1201.py'))
F = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(F)
VS = F.VS
F.install_clean()

DELIVERY = os.path.join(VS.pix.SRC, 'hask')
RENAME = {'IDLE': 'idle', 'WALK': 'walk', 'ATTACK': 'attack', 'STAB': 'dagger', 'THROW': 'throwndagger'}

VS.LOOKS['hask_p0'] = dict(
    src='hask', windows=F.windows(DELIVERY, rename=RENAME), trim=True, bgtol=12, tall=48, name='Bandit Captain',
    rows=[('idle', 6, 4), ('walk', 10, 8), ('attack', 12, 6), ('dagger', 12, 6), ('throwndagger', 12, 6)],
    match={'walk': ('idle', 0), 'attack': ('idle', 0), 'dagger': ('idle', 0), 'throwndagger': ('idle', 0)},
    release={'attack': 3, 'dagger': 3, 'throwndagger': 3},
    hold=['walk: rear NE has a short stride and overlapping knees in the passing poses; the contact rolls in SE and E are small (the art desk\'s own notes)',
          'melee is Scimitar, Scimitar, Dagger (attack twice, dagger once); ranged is two Thrown Daggers: check the recovery into idle and the stock of thrown daggers in engine',
          'several E action poses angle slightly toward the viewer (the art desk\'s own note)'],
    source='drawn by the art desk (HASK-P0, 11-28: the generic Bandit Captain on realistic proportions -- the ART-122 generic man in studded leather, scimitar and dagger), cut by '
           'tools/hask-sheet.py over tools/vivian-sheet.py; SW W NW mirrored; worn by the Bandit Captain')

if __name__ == '__main__':
    VS.cut('hask_p0')
