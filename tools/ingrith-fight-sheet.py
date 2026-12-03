"""DEEP16 pipeline 2 (generated art): Ingrith Scalebeam fighting -> ingrith_p2, all eight facings, the art desk's drawn fight figure that takes her LPC composite ingrith_p0's place.

    python tools/ingrith-fight-sheet.py            (writes deep16/art/ingrith_p2.png/.json)
    python tools/ingrith-fight-sheet.py check      (also the review sheet, deep16/art-src/ingrith/ingrith_p2-review.png)
    python tools/ingrith-fight-sheet.py frames     (each frame's box, boots, crown to boots and head on its page, each page's scale, every loose piece joined)
    python tools/ingrith-fight-sheet.py overlay    (each page with its frames tinted, at a third, to deep16/art-src/ingrith/overlay/: the cutter's own check)

Asked in art-wanted section 112 (12-03, the Sólskaft seat solskaft-1203, on his "9 - combat art request to art box, she's in the pocket DM roster i think": the rows in the
shape of the Dominion mender's mender_p2), drawn by the art desk as INGRITH-P2 (its INGRITH-P2-CUTTER-HANDOFF, landed in Fresh 12-03, sorted to deep16/_src/ingrith/P2-1203/,
the zip beside handoff/; cut 12-03 by the cutter seat cutter-1203). Its CUTTER-NOTES: HEAD 1 S, 2 SE, 3 E, 4 rear NE, 5 N, SW W NW the mirrors (RULED 10-14); 40 numbered
pages in sources/, a page an action: Idle 4 (the approved South Idle 4 "preserved byte for byte"), Walk 8 (in place, mace low and shield forward; the East and North walks'
second halves separately drawn and assembled beneath the first four: source-components/), Attack 6 (the overhand blow, contact on printed frame 3 = runtime index 2:
`release` 2), Cast 6 (the left hand lifts the token, the shield still on that forearm; frame 4 the presentation), Cast Up 6 (the mace overhead, the head tilted up; high hold
on frames 3-4), Flinch 4, Hurt 6 (a knee, then side-lying; the right hand lets the mace go) and Prone 1 (settled side-lying, the mace on the ground; each page illustrated
against its own Hurt 6 endpoint). The shield is on the anatomical LEFT forearm and the compact iron mace in the RIGHT hand in every drawn facing; spell light and impact
effects are the engine's. "Use 38 px sole to crown as the standing scale" -- her town figure's (ingrith_p1, a dwarf's 38 against a grown human's 50: tools/ingrith-town-sheet.py).

The cut is tools/mender-sheet.py's reader (read_page, windows) over tools/vivian-sheet.py, as tools/dmsergeant-sheet.py: each page read whole, the printed numbers dropped, every
loose piece to the nearest frame (a mace parted from the hand after the drop, Hurt 3-6 and Prone); each upright frame on its boots, each lying one on its lowest row (LYING);
the idle page by its idle's crown to boots to TALL, every other page by frame 1's crown to boots to its view's idle, her drawn prones by their width to their Hurt 6. Her
colours as her town figure's: the reds and the fire ramp left out (tools/ingrith-town-sheet.py, 11-12: with them her auburn hair snapped bright red in the N view).
"""
import importlib.util, json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_old = sys.argv; sys.argv = sys.argv[:1]                       # (the readers it borrows read argv at import: they must not act on ours)
_sp = importlib.util.spec_from_file_location('mender_sheet', os.path.join(ROOT, 'tools', 'mender-sheet.py'))
MS = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(MS)
sys.argv = _old
DM, DG, VS, VIEWS = MS.DM, MS.DG, MS.VS, MS.VIEWS

# The art desk's pages print the title and each frame's number in an outlined type the mender's colour test (is_text) misses, so the first cut joined them to the nearest frame as
# loose pieces -- specks above and below her head and feet. A LOOSE piece (never one inside a drawing: a hand, a boot, the token) at most 40 px tall and 1,600 px is printed type: the
# title's words and letters are 24 to 32 high, a number 24 to 28, and her mace, loose in Hurt and Prone, is 47 or more and a few thousand px.
_is_text, _untext = MS.is_text, MS.untext
def _loose_is_text(px, h):
    return _is_text(px, h) or (h <= 40 and len(px) <= 1600)
def _untext_colour(a, d, bx, notes):
    MS.is_text = _is_text
    try:
        return _untext(a, d, bx, notes)
    finally:
        MS.is_text = _loose_is_text
MS.is_text, MS.untext = _loose_is_text, _untext_colour

SRC, BATCH = 'ingrith', os.path.join('P2-1203', 'handoff')
N = {'idle': 4, 'walk': 8, 'attack': 6, 'cast': 6, 'castup': 6, 'flinch': 4, 'hurt': 6, 'prone': 1}
TALL = 38        # (the art desk's "38 px sole to crown", and her town figure's)
BGTOL = int(os.environ.get('INGRITH_BGTOL', '20'))
HEADS, NOTES = {}, {}
AVOID = ['red', 'fire']      # (as ingrith_p1: with the reds her auburn hair snapped bright red in the N view and every other view's brown)


def plan():
    """[(view, row, file)] from the FRAME-MAP: every one of the 40 pages (her prones are drawn, none held)"""
    fm = json.load(open(os.path.join(VS.pix.SRC, SRC, BATCH, 'FRAME-MAP.json'), encoding='utf-8'))
    out = [(p['facing'], p['row'], p['source']) for p in fm['source_pages']]
    return sorted(out, key=lambda p: (VIEWS.index(p[0]), list(N).index(p[1])))


LOOK = dict(src=SRC, name='Ingrith', trim=False, tall=TALL, avoid=AVOID, bgtol=BGTOL,
            match=dict({r: ('idle', 0) for r in N if r not in ('idle', 'prone')}, prone=('hurt', 5, 0, 'w')),   # (every page's scale set by PS but her drawn prones, by their width to their Hurt 6)
            ground=MS.LYING,
            rows=[('idle', 4, 4), ('walk', 10, 8), ('attack', 10, 6), ('cast', 10, 6), ('castup', 10, 6), ('flinch', 12, 4), ('hurt', 8, 6), ('prone', 1, 1)],
            release={'attack': 2, 'cast': 3, 'castup': 3},
            hold=['walk: all five drawn; the East and North walks\' second halves are separately illustrated and assembled (the art desk\'s source-components/), the opposite leads at '
                  'frames 1 and 5 hard to verify in E at 1x (its own note): check the cadence at the loop seam',
                  'attack: the overhand mace blow, contact on printed frame 3 (`release` 2)',
                  'cast: the token lifted in the left hand on frame 4 (`release` 3); castup: the mace overhead, a high hold on frames 3-4 (`release` 3, the last of the hold) -- no glow drawn, '
                  'the engine\'s spells are the light',
                  'hurt: a knee, then side-lying; frames 3 to 6 carry the mace let go of the grip; prone: settled side-lying with the mace on the ground, matched by width to Hurt 6',
                  'the shield on the left forearm and the mace in the right hand throughout; the token a dull steel disc'],
            source='drawn by the art desk (INGRITH-P2, 12-03: art-wanted section 112, Ingrith Scalebeam\'s fight figure in five views), cut by tools/ingrith-fight-sheet.py '
                   'over tools/mender-sheet.py and tools/vivian-sheet.py; SW W NW mirrored')


def register(overlay=False):
    global _W, PS
    DG.BGTOL = BGTOL
    ov = MS.overlay_to(os.path.join(ROOT, 'deep16', 'art-src', SRC, 'overlay')) if overlay else None
    ok = os.path.isdir(os.path.join(VS.pix.SRC, SRC, BATCH))
    _W = MS.windows(SRC, BATCH, plan(), N, HEADS, held_prone=(), walk_idle=(), notes=NOTES, overlay=ov) if ok else []
    PS = DM.scales(HEADS, N, two=()) if _W else {}
    VS.LOOKS['ingrith_p2'] = dict(LOOK, windows=_W, pagescale=PS)


if __name__ == '__main__':
    register(overlay='overlay' in sys.argv)
    if 'frames' in sys.argv:
        for w in _W:
            h = HEADS.get(w[1:4])
            print(w[1], w[2], w[3], 'box', w[6], 'boots', w[7], 'crown-to-boots', h[1] if h else '-', 'head', h[2] if h else '-')
        for pg, k in sorted(PS.items()):
            print('pagescale', pg[1], round(k, 4))
        for fn, nt in sorted(NOTES.items()):
            print(fn, '|', '; '.join(nt))
    elif 'overlay' not in sys.argv:
        VS.cut('ingrith_p2')
