"""DEEP16 pipeline 2 (generated art): the Bandit's recostume on realistic proportions -> bandit_p1 (worn by the Bandit and Skell).

    python tools/bandit-sheet.py                (writes deep16/art/bandit_p1.png/.json)
    python tools/bandit-sheet.py check          (also deep16/art-src/bandit/bandit_p1-review.png)

The art desk's BANDIT-P1 package (11-28), sorted to deep16/_src/bandit/ (CUTTER-NOTES.md, FRAME-MAP.csv, the 15 pages in SOURCES/): the ART-122 generic man in the
folded teal hood and cape, slate armour, brown leather, the short steel blade in the right hand; five views (S, SE, E, rear NE, N) x Idle 4, Walk 8, Attack 8.
Cut as tools/crewman-sheet.py cuts the crewman (the same pipeline: tools/fresh1201.py reads the frame map, tools/vivian-sheet.py cuts); SW W NW mirror SE E NE
(RULED 10-14). Rows idle 6 fps x 4, walk 10 x 8, attack 12 x 8, the cutter's 64-high cell with the soles on row 61 (the old cell: 96x96, anchor (48,84), idle 8).

The choices:
  tall 48    as the crewman's: the cutter's tall is the figure inside its outline (+2 rows = the folk man's 50).
  match      walk and attack pages hold no idle: each page scaled so its frame 1 (the first stride; the low ready, the blade low) stands as tall as the view's idle frame 1.
  bgtol 12   the matte's tight navy; the dark slate trousers and boots lie within the cutter's 30 of it.
  release 4  the attack's visual contact is printed 5 (zero-based 4), the notes' "proposed visual contact" (js/battle.js reads it).
"""
import importlib.util, os, sys

_sp = importlib.util.spec_from_file_location('fresh1201', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fresh1201.py'))
F = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(F)
VS = F.VS
F.install_clean()

DELIVERY = os.path.join(VS.pix.SRC, 'bandit')

VS.LOOKS['bandit_p1'] = dict(
    src='bandit', windows=F.windows(DELIVERY), trim=True, bgtol=12, tall=48, name='Bandit',
    rows=[('idle', 6, 4), ('walk', 10, 8), ('attack', 12, 8)],
    match={'walk': ('idle', 0), 'attack': ('idle', 0)}, release={'attack': 4},
    hold=['walk: the contacts 1 and 5 alternate the lead leg; the 4-5 and 8-1 joins in SE and E have close stride extensions, and rear NE hides some of the foot transfer through 5-6 under the cape (the art desk\'s own notes)',
          'attack: printed 5 (zero-based 4) is the proposed visual contact, the release; in S and SE frames 5 and 6 differ little in arm extension -- check engine playback before changing any timing'],
    source='drawn by the art desk (BANDIT-P1, 11-28: the Bandit on realistic proportions -- the ART-122 generic man\'s face, shaggy brown hair and beard, the teal hood and cape, '
           'slate armour and short steel blade), cut by tools/bandit-sheet.py over tools/vivian-sheet.py; SW W NW mirrored; worn by the Bandit and Skell')

if __name__ == '__main__':
    VS.cut('bandit_p1')
