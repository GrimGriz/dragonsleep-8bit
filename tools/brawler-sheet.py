"""DEEP16 pipeline 2 (generated art): the Bar Brawler's recostume on realistic proportions -> brawler_p1 (worn by the Bar Brawler).

    python tools/brawler-sheet.py                (writes deep16/art/brawler_p1.png/.json)
    python tools/brawler-sheet.py check          (also deep16/art-src/brawler/brawler_p1-review.png)

The art desk's BRAWLER-P1 package (11-28) and its "walk" re-delivery (the NE Walk revised: Griz picked original poses 4, 1, 7, 5 over 8, 6, 2, 3, so the page is cut
in reading order with the updated frame map). Both packages are complete; they differ in that one page (and its seven window rows), so the cut reads the "walk"
package, deep16/_src/brawler/walk/, whole; the base package's NE Walk page and frame map are kept in deep16/_src/brawler/superseded/. The figure: the ART-122
generic man, bald and shirtless, beard, brow nick and crossed chest scars where visible, combat bracers, both hands empty; five views (S, SE, E, rear NE, N) x
Idle 4, Walk 8, Attack 8. Cut as tools/crewman-sheet.py cuts (tools/fresh1201.py reads the frame map, tools/vivian-sheet.py cuts); SW W NW mirror SE E NE
(RULED 10-14). Rows idle 6 fps x 4, walk 10 x 8, attack 12 x 8, the 64-high cell, soles on row 61 (the old cell: 96x96, anchor (48,84), idle 8).

The choices:
  tall 48    the figure inside its outline (+2 rows = the folk man's 50).
  match      walk and attack pages hold no idle: each page scaled so its frame 1 stands as tall as the view's idle frame 1.
  bgtol 12   the matte's tight navy; the charcoal-brown trousers, bracers and boots lie within the cutter's 30 of it.
  release 4  the attack's visual contact is printed 5 (zero-based 4), the notes' "proposed visual contact" (js/battle.js reads it).
"""
import importlib.util, os, sys

_sp = importlib.util.spec_from_file_location('fresh1201', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fresh1201.py'))
F = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(F)
VS = F.VS
F.install_clean()

DELIVERY = os.path.join(VS.pix.SRC, 'brawler', 'walk')

VS.LOOKS['brawler_p1'] = dict(
    src='brawler', windows=F.windows(DELIVERY), trim=True, bgtol=12, tall=48, name='Bar Brawler',
    rows=[('idle', 6, 4), ('walk', 10, 8), ('attack', 12, 8)],
    match={'walk': ('idle', 0), 'attack': ('idle', 0)}, release={'attack': 4},
    hold=['walk: N\'s passing positions are foreshortened, rear NE has a more noticeable shoulder turn at the half-stride joins; check the joins and planted-foot registration in engine (the art desk\'s own notes)',
          'NE walk: the order is the revised one (Griz\'s pick, original poses 4 1 7 5 / 8 6 2 3 -- printed numbers on the page stay the originals); NW mirrors it',
          'attack: printed 5 (zero-based 4) is the proposed visual contact, the release; compare 4 and 5 in engine playback before changing gameplay timing (S and N foreshorten the punch)'],
    source='drawn by the art desk (BRAWLER-P1, 11-28, with its NE Walk revision: the Bar Brawler on realistic proportions -- the ART-122 generic man, bald and shirtless, '
           'beard, brow nick, chest scars, combat bracers, empty hands), cut by tools/brawler-sheet.py over tools/vivian-sheet.py; SW W NW mirrored; worn by the Bar Brawler')

if __name__ == '__main__':
    VS.cut('brawler_p1')
