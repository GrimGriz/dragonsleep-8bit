"""DEEP16 pipeline 2 (generated art): the Drill-sergeant (the dwarf whose world id is `drillmaster`) on the art desk's combat pages -> drillsergeant_p0.

    python tools/drillsergeant-sheet.py                (writes deep16/art/drillsergeant_p0.png/.json)
    python tools/drillsergeant-sheet.py check          (also deep16/art-src/drillsergeant/drillsergeant_p0-review.png)

The art desk's DRILLSERGEANT-P0 package (11-28), sorted to deep16/_src/drillsergeant-p0/ (CUTTER-NOTES.md, FRAME-MAP.csv, the 22 pages in SOURCES/): the bronze-rimmed round
helmet, splint armour, red chevrons, a longsword in the right hand and a shortsword in the left; five views (S, SE, E, rear NE, N) x Idle 4, Walk 8, Longsword slash 6
(the `attack` row), Hurt-to-prone 4 (the `hurt` row, ending prone on index 3), and in SE only the Double longsword slash 8 (`double_slash`) and the left-hand Shortsword
poke 6 (`shortsword_poke`). Cut as tools/crewman-sheet.py cuts (tools/fresh1201.py reads the frame map, tools/vivian-sheet.py cuts); SW W NW mirror SE E NE (RULED
10-14); the two SE rows carry `drawn` [SE, SW] and js/sprites.js shows the nearest. The cell is the cutter's 64 high, the soles on row 61.

The choices:
  tall 40    the figure inside its outline (+2 rows = 42 stood): he is a dwarf -- the notes' preview figure is "about 40 px crown to sole in the first pose" and the installed
             drillsergeant_p0 stands `top` 42 -- so he is cut dwarf-sized, not at the folk man's 50.
  match      walk, attack, double_slash and shortsword_poke pages hold no idle: each page scaled so its frame 1 stands as tall as the view's idle frame 1.
  hurt       the page's own scale: its frame 1 (a standing flinch) to the idle's height (the cutter's `match` of hurt to idle frame 0); frames 3 and 4 down are centred by
             the whole body (`ground`: the prone index 3).
  bgtol 12   the matte's tight navy; the dark splint and boots lie within the cutter's 30 of it.
  release    attack 3 (printed 4), shortsword_poke 3 (printed 4), double_slash 2 (printed 3; the second impact, printed 6 / index 5, is the same hand and has no second cue).
"""
import importlib.util, os, sys

_sp = importlib.util.spec_from_file_location('fresh1201', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fresh1201.py'))
F = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(F)
VS = F.VS
F.install_clean()

DELIVERY = os.path.join(VS.pix.SRC, 'drillsergeant-p0')
FH_OVERRIDE = os.environ.get('DS_FH')
if FH_OVERRIDE:
    VS.FH, VS.AY = int(FH_OVERRIDE), int(FH_OVERRIDE) - 3

VS.LOOKS['drillsergeant_p0'] = dict(
    src='drillsergeant-p0', windows=F.windows(DELIVERY, rename={}), trim=True, bgtol=12, tall=40, name='Drill-sergeant',
    rows=[('idle', 6, 4), ('walk', 10, 8), ('attack', 12, 6), ('hurt', 10, 4), ('double_slash', 12, 8), ('shortsword_poke', 12, 6)],
    match={'walk': ('idle', 0), 'attack': ('idle', 0), 'double_slash': ('idle', 0), 'shortsword_poke': ('idle', 0), 'hurt': ('idle', 0)},
    ground={('hurt', 3), ('hurt', 2)}, release={'attack': 3, 'double_slash': 2, 'shortsword_poke': 3},
    hold=['walk: S and N show different boots leading at 1 and 5; SE, E and rear NE have repeated or obscured lead-foot silhouettes at 1 and 5, the 8-1 join repetitive in SE and rear NE -- the art desk keeps these three walk pages provisional for gait review (its own notes)',
          'attack: longsword slash 6, contact printed 4 (zero-based 3); hurt: 4 frames ending prone on index 3 (the legacy 6-frame row inferred prone at 4: set and verify the terminal pose when wiring)',
          'double_slash (SE only): one action, two visual impacts by the right-hand longsword at printed 3 and 6 (indices 2 and 5); the release is set at index 2 -- wiring proposal only',
          'shortsword_poke (SE only): the left-hand shortsword reaches on printed 4 (index 3); its first and last poses hold a slightly higher longsword guard than the idle'],
    source='drawn by the art desk (DRILLSERGEANT-P0, 11-28: the Drill-sergeant, bronze-rimmed helmet, splint armour, red chevrons, longsword and shortsword -- idle, walk, slash, hurt-to-prone, '
           'and in SE the double slash and the shortsword poke), cut by tools/drillsergeant-sheet.py over tools/vivian-sheet.py; SW W NW mirrored')

if __name__ == '__main__':
    VS.cut('drillsergeant_p0')
