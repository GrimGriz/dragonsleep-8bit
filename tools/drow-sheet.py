"""DEEP16 pipeline 2 (generated art): the Drow Captain and the Drow on the art desk's pages -> drow_p0 (the Captain) and drow_p1 (the Drow).

    python tools/drow-sheet.py [drow_p0|drow_p1]          (writes deep16/art/<name>.png/.json; both with no name)
    python tools/drow-sheet.py [name] check               (also deep16/art-src/drow/<name>-review.png)

The art desk's DROW-P0 and DROW-P1 packages (11-28), sorted to deep16/_src/drow/drow-p0/ and drow-p1/ (each: CUTTER-NOTES.md, FRAME-MAP.json, the pages in SOURCES/); both are
cut here because they are one figure kind and one cut:
  drow_p0   the Captain, a woman: charcoal-black skin, +2 studded leather, plum hood and silver-gray cloak, a red-brown hand crossbow and a plain steel shortsword. Five views
            (S, SE, E, rear NE, N) x Idle 4, Walk 8, Attack 8 (the crossbow shot, `attack`), Hurt 4 (fully down on printed 4), Cast 7 (the empty-handed gesture) and Shortsword 6
            (`shortsword`, the thrust).
  drow_p1   the Drow (`drowling`): graphite-black skin, plum hood and cloak, steel mail, brown leather. Five views x Idle 4, Walk 8, Shortsword 6 (`shortsword`; the installed
            sheet had idle and walk only, the attack row asked for).
Cut as tools/crewman-sheet.py cuts (tools/fresh1201.py reads the frame map -- windows_json -- and tools/vivian-sheet.py cuts); SW W NW mirror SE E NE (RULED 10-14). The
cell is the cutter's 64 high, the soles on row 61 (drow_p0's installed 64 x 64; drow_p1's old 96 x 96 is gone). Rows idle 6 fps x 4, walk 10 x 8, attack 12 x 8, hurt 10 x 4,
cast 10 x 7, shortsword 12 x 6.

The choices:
  tall 48    the figure inside its outline (+2 rows = 50): the notes' "roughly 50-pixel crown-to-sole height".
  match      walk, attack, hurt, cast and shortsword pages hold no idle: each page scaled so its frame 1 stands as tall as the view's idle frame 1.
  hurt       the down frames (printed 3 and 4) centred by the whole body (`ground`).
  bgtol 12   the matte's tight navy; the near-black skin and dark cloth lie within the cutter's 30 of it.
  release    attack 3 (printed 4, the bolt's release), shortsword 3 (printed 4, the blade's contact), cast 5 (printed 6, the peak gesture).
"""
import importlib.util, os, sys

_sp = importlib.util.spec_from_file_location('fresh1201', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fresh1201.py'))
F = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(F)
VS = F.VS
F.install_clean()

SRC = os.path.join(VS.pix.SRC, 'drow')
M = {'walk': ('idle', 0), 'attack': ('idle', 0), 'hurt': ('idle', 0), 'cast': ('idle', 0), 'shortsword': ('idle', 0)}

VS.LOOKS['drow_p0'] = dict(
    src='drow', windows=F.windows_json(os.path.join(SRC, 'drow-p0')), trim=True, bgtol=12, tall=48, name='Drow Captain',
    rows=[('idle', 6, 4), ('walk', 10, 8), ('attack', 12, 8), ('hurt', 10, 4), ('cast', 10, 7), ('shortsword', 12, 6)],
    match=M, ground={('hurt', 3), ('hurt', 2)}, release={'attack': 3, 'cast': 5, 'shortsword': 3},
    hold=['walk: frames 1 and 5 alternate the lead leg; N\'s foot crossing is foreshortened, S has a restrained passing motion (the art desk\'s own notes); N Walk was reordered 1 2 3 7 4 8 6 5 by the art desk',
          'attack: the hand-crossbow shot, the bolt leaves on printed 4 (zero-based 3); shortsword: the thrust, contact printed 4 (zero-based 3) -- the engine looks up `shortsword` by attack name',
          'hurt: four drawings, fully down on printed 4; the East hurt page was drawn on a wider cell (80 x 64): check its clearance',
          'cast: 7 empty-handed frames, the peak on printed 6 (zero-based 5): Darkness and Faerie Fire effects stay in the engine, nothing plays a cue there yet'],
    source='drawn by the art desk (DROW-P0, 11-28: the Drow Captain, charcoal skin, +2 studded leather, plum hood, hand crossbow and shortsword -- idle, walk, crossbow shot, hurt, cast, '
           'shortsword), cut by tools/drow-sheet.py over tools/vivian-sheet.py; SW W NW mirrored')
VS.LOOKS['drow_p1'] = dict(
    src='drow', windows=F.windows_json(os.path.join(SRC, 'drow-p1')), trim=True, bgtol=12, tall=48, name='Drow',
    rows=[('idle', 6, 4), ('walk', 10, 8), ('shortsword', 12, 6)],
    match=M, release={'shortsword': 3},
    hold=['walk: SE and rear NE are assembled from separately illustrated half-strides, frames 1 and 5 with opposing lead legs; the SE 8-1 step opens a wider stance and N\'s 8-1 foot change is abrupt in the foreshortened view (the art desk\'s own notes)',
          'shortsword: guard, chamber, drive, contact (printed 4, zero-based 3), withdraw, return; S is foreshortened toward the camera, N and rear NE are raised screen projections of the thrust',
          'the SE and rear NE walk cloak has brighter highlights than the idle\'s (the art desk\'s own note)'],
    source='drawn by the art desk (DROW-P1, 11-28: the Drow, graphite skin, plum hood and cloak, steel mail, shortsword -- idle, walk, shortsword), cut by tools/drow-sheet.py over '
           'tools/vivian-sheet.py; SW W NW mirrored')

if __name__ == '__main__':
    for lk in [a for a in sys.argv[1:] if a in ('drow_p0', 'drow_p1')] or ['drow_p0', 'drow_p1']:
        VS.cut(lk)
