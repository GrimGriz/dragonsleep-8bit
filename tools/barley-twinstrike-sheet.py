"""DEEP16 pipeline 2 (generated art): Barley in mail with PAIRED LONGSWORDS -- the Twin Strike, cut by the any-size cut (tools/anycut.py).

    python tools/barley-twinstrike-sheet.py            the production cut: `twinstrike` added to deep16/art/barley_p3.png/.json, at today's size
    python tools/barley-twinstrike-sheet.py 2          the same frames at twice the density: deep16/art/barley_p3_x2.png/.json (the art-density pilot's)
    python tools/barley-twinstrike-sheet.py 1 check    also dev/visions/barley/twinstrike_x<n>.png, every facing
    python tools/barley-twinstrike-sheet.py measure    the numbers alone: the source's size, the scale, nothing written

The art desk's BARLEY-TWIN-STRIKE-CUTTER (in Fresh 12-19), extracted to deep16/_src/barley-twinstrike/ by the density seat (density-1219), on the lanes desk's
brief of Griz's "Start the pilot". Its README: "Add to the current Barley mail combat sheet. Preserve ordinary longsword and greataxe rows", five pages SE S E NE N,
six frames each -- guard, spread, raise, simultaneous contact (printed 4, index 3: `release` 3), follow-through, guard -- "Suggested 12 fps", "Mirror SE E NE
horizontally for SW W NW", the crop boxes and the foot (boot midpoint, lowest sole) in source pixels in frames.csv, "Key navy and match installed scale, palette
and foot anchor".

Installed scale: barley_p3's idle stands 47 px of figure, crown to sole. The source's man is measured the same way on his guard frames (the first row wide enough
to be his head, not a blade, down to the map's sole line) and K1 is 47 over that. The dense cut is the same call with n = 2: nothing else changes.

The row carries no `grips`, so no code weapon is drawn over the painted swords. It is played by a TWIN STRIKE (js/battle.js: a twin blow plays a sheet's
`twinstrike` row where it has one) only while the pair in his hands are longswords: its `kinds` (js/battle.js reads it; a twin strike with any other pair keeps
the row it played before).
"""
import os, sys
import importlib.util
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def _load(name, path):
    spec = importlib.util.spec_from_file_location(name, path); mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    return mod
AC = _load('anycut', os.path.join(ROOT, 'tools', 'anycut.py'))
SHEET, ROW, FPS, RELEASE = 'barley_p3', 'twinstrike', 12, 3
SRC = AC.src_dir('barley-twinstrike')
AVOID = ['red', 'fire', 'violet']                   # (as his greataxe row: the 64, the three ramps his mail and hair must not fall into)
INSTALLED = 47.0                                    # (barley_p3's idle, crown to sole, in game px)
HEAD = 40                                           # (source px: a run this wide is his head, never a blade -- the blades are about 12 across)
KINDS = ['longsword']


def scale(frames):
    """K1, source px -> game px at 1x: the installed 47 over the source man's height on his two guard frames, the median of the five pages"""
    hs = []
    for f, win, m in AC.masks(SRC, [f for f in frames if f['index'] in (0, 5)]):
        h = AC.body_height(m, f['foot'][1] - f['box'][1], HEAD)
        if h:
            hs.append(h)
    return INSTALLED / float(np.median(hs)), hs


def build(n=1, check=False, write=True):
    frames = AC.read_map(os.path.join(SRC, 'frames.csv'))
    assert len(frames) == 30 and sorted(set(f['index'] for f in frames)) == list(range(6)), len(frames)
    k1, hs = scale(frames)
    cells = AC.cut(SRC, frames, k1, n, AVOID)
    blk, fw, fh, ax, ay, nf = AC.pack(cells, n)
    print('  source man %s px (median %.1f), K1 %.4f, cut at %dx: k %.4f' % (hs, float(np.median(hs)), k1, n, k1 * n))
    print('  %s %dx: %d frames, cell %dx%d, anchor %d,%d' % (ROW, n, nf, fw, fh, ax, ay))
    if write and n == 1:
        a = AC.add_row(SHEET, ROW, blk, fw, fh, ax, ay, nf, FPS, RELEASE,
                       'drawn by the art desk (BARLEY-TWIN-STRIKE-CUTTER, 12-19: paired longswords), added by tools/barley-twinstrike-sheet.py through tools/anycut.py',
                       {'kinds': KINDS, 'dense': {'2': SHEET + '_x2'}})
        print('  %s + %s %s' % (SHEET, ROW, a))
    elif write:
        name, meta = AC.write_dense(SHEET, n, {ROW: (blk, fw, fh, ax, ay, nf, FPS, RELEASE)},
                                    "the art-density pilot (12-19): barley_p3's twinstrike row cut at %dx from the same frame map, tools/barley-twinstrike-sheet.py %d" % (n, n))
        print('  %s: %dx%d' % (name, blk.shape[1], blk.shape[0]))
    if check:
        p = os.path.join(ROOT, 'dev', 'visions', 'barley', 'twinstrike_x%d.png' % n)
        AC.vision(blk, fw, fh, ay, p, max(1, 4 // n)); print('  ' + os.path.relpath(p, ROOT))
    return blk, fw, fh, ax, ay, nf, k1


if __name__ == '__main__':
    args = sys.argv[1:]
    if 'measure' in args:
        for n in (1, 2, 4):
            build(n, False, False)
    else:
        n = int(next((a for a in args if a.isdigit()), 1))
        build(n, 'check' in args)
