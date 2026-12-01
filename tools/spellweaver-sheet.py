"""DEEP16 pipeline 2 (generated art): the Drow Spell-Weaver on the art desk's pages -> spellweaver_p1.

    python tools/spellweaver-sheet.py                (writes deep16/art/spellweaver_p1.png/.json)
    python tools/spellweaver-sheet.py check          (also deep16/art-src/spellweaver/spellweaver_p1-review.png)

The art desk's SPELLWEAVER-P1 package (11-28), sorted to deep16/_src/spellweaver/ (CUTTER-NOTES.md, FRAME-MAP.json, the 20 pages in SOURCES/): the near-black charcoal drow
with white hair, a violet hood and cloak, charcoal cloth and brown boots, no staff, both hands empty; five views (S, SE, E, rear NE, N) x Idle 4, Walk 8, Attack 8 (the Fire Bolt
snap, extension on printed 5) and Cast 8 (the general empty-handed cast, the peak on printed 5). Cut as tools/crewman-sheet.py cuts (tools/fresh1201.py reads the frame map --
windows_json -- and tools/vivian-sheet.py cuts); SW W NW mirror SE E NE (RULED 10-14). Rows idle 6 fps x 4, walk 10 x 8, attack 12 x 8, cast 10 x 8, the 64-high cell, soles on
row 61 (the old cell: 96x96, anchor (48,84), idle 8).

The choices:
  tall 48    the figure inside its outline (+2 rows = 50): the notes' "roughly 50 pixels of standing height".
  match      walk, attack and cast pages hold no idle: each page scaled so its frame 1 stands as tall as the view's idle frame 1.
  bgtol 12   the matte's tight navy; the near-black skin and charcoal cloth lie within the cutter's 30 of it.
  release 4  attack and cast, printed 5 (zero-based 4): the notes' cue for both (the cast's 55% of 48 ticks = 26 ticks lands on it).
"""
import importlib.util, os, sys

_sp = importlib.util.spec_from_file_location('fresh1201', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fresh1201.py'))
F = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(F)
VS = F.VS
F.install_clean()

DELIVERY = os.path.join(VS.pix.SRC, 'spellweaver')

VS.LOOKS['spellweaver_p1'] = dict(
    src='spellweaver', windows=F.windows_json(DELIVERY), trim=True, bgtol=12, tall=48, name='Drow Spell-Weaver',
    rows=[('idle', 6, 4), ('walk', 10, 8), ('attack', 12, 8), ('cast', 10, 8)],
    match={'walk': ('idle', 0), 'attack': ('idle', 0), 'cast': ('idle', 0)}, release={'attack': 4, 'cast': 4},
    hold=['walk: frames 1 and 5 alternate the lead leg; the SE 8-1 seam opens into a wider stride, rear NE has a small shoulder and cape shift at 8-1, N\'s passing reads subtly beneath the cloak (the art desk\'s own notes)',
          'attack: the Fire Bolt snap, empty hands, extension on printed 5 (zero-based 4); the engine plays it only if wiring selects this row for Fire Bolt',
          'cast: the general empty-handed cast, one-shot, release printed 5 (zero-based 4); spell effects stay in the engine'],
    source='drawn by the art desk (SPELLWEAVER-P1, 11-28: the Drow Spell-Weaver, white hair, violet hood and cloak, empty hands -- idle, walk, Fire Bolt attack, cast), cut by '
           'tools/spellweaver-sheet.py over tools/vivian-sheet.py; SW W NW mirrored')

if __name__ == '__main__':
    VS.cut('spellweaver_p1')
