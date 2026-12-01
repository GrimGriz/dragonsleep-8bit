"""DEEP16 pipeline 2 (generated art): the Duergar on the art desk's combat pages -> duergar_p0.

    python tools/duergar-sheet.py                (writes deep16/art/duergar_p0.png/.json)
    python tools/duergar-sheet.py check          (also deep16/art-src/duergar-p0/duergar_p0-review.png)

The art desk's DUERGAR-P0 package (11-28), sorted to deep16/_src/duergar/ (CUTTER-NOTES.md, FRAME-MAP.json, the pages in SOURCES/): the dark-steel scale mail, the round shield on
the left forearm, the hooked war pick in the right hand, two javelins on his back; five views (S, SE, E, rear NE, N) x Idle 4, Walk 8, Attack 6 (the pick), Hurt 4 (down on the
ground at index 3) and Cast 7 (the shared empty-handed gesture, the peak on drawing 6). Cut as tools/crewman-sheet.py cuts (tools/fresh1201.py reads the frame map -- its
windows_json -- and tools/vivian-sheet.py cuts); SW W NW mirror SE E NE (RULED 10-14). The cell is the cutter's 64 high, the soles on row 61 (the installed sheet's 64 x 64).

The choices:
  tall 42    the figure inside its outline (+2 rows = 44): the notes' "the Duergar and the installed Scout at 44 pixels from crown to sole, excluding the weapon tips"; he is a dwarf.
  match      walk, attack, hurt and cast pages hold no idle: each page scaled so its frame 1 stands as tall as the view's idle frame 1.
  hurt       frames 3 and 4 (down) are centred by the whole body (`ground`), the cutter's lying-frame rule.
  bgtol 12   the matte's tight navy; the dark scale mail and boots lie within the cutter's 30 of it.
  release    attack 3 (printed 4, the hook's contact); cast 5 (printed 6, the peak gesture, "the proposed cue").
"""
import importlib.util, os, sys

_sp = importlib.util.spec_from_file_location('fresh1201', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fresh1201.py'))
F = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(F)
VS = F.VS
F.install_clean()

DELIVERY = os.path.join(VS.pix.SRC, 'duergar')

VS.LOOKS['duergar_p0'] = dict(
    src='duergar', windows=F.windows_json(DELIVERY), trim=True, bgtol=12, tall=42, name='Duergar',
    rows=[('idle', 6, 4), ('walk', 10, 8), ('attack', 12, 6), ('hurt', 10, 4), ('cast', 10, 7)],
    match={'walk': ('idle', 0), 'attack': ('idle', 0), 'hurt': ('idle', 0), 'cast': ('idle', 0)},
    ground={('hurt', 3), ('hurt', 2)}, release={'attack': 3, 'cast': 5},
    hold=['attack: one right-handed hooking pick strike, contact printed 4 (zero-based 3); the melee row depicts the pick, the foe\'s javelin attack has no row of its own',
          'hurt: four drawings condensing the legacy collapse, the last down on the ground; check clearance in engine',
          'cast: the shared empty-handed gesture (Enlarge and Invisibility), pick and shield out of the hands, peak on printed 6 (zero-based 5) -- nothing plays a cue there until the engine wires one'],
    source='drawn by the art desk (DUERGAR-P0, 11-28: dark steel scale mail, round shield, hooked war pick, javelins -- idle, walk, pick attack, hurt, cast), cut by tools/duergar-sheet.py '
           'over tools/vivian-sheet.py; SW W NW mirrored')

if __name__ == '__main__':
    VS.cut('duergar_p0')
