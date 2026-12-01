"""Shared reader for the art desk's 11-28 CUTTER-HANDOFF packages (Bandit, Wheelwright, Brawler, Veteran, Berserker, ...): the windows table from a
FRAME-MAP.csv whose column spellings vary by package, and the crewman's printed-digit filter over tools/vivian-sheet.py's cutter.

Each tools/<creature>-sheet.py loads this (importlib, as tools/crewman-sheet.py loads vivian-sheet.py), calls windows(<delivery dir>) for its window
table, and VS.LOOKS[...] = dict(...) with the look's own choices; this file holds no choice of any creature's.

Column spellings read (first present): facing | source_facing; action | animation | row_key; runtime_index | index (zero-based; else frame less one);
source | source_file ('SOURCES/<page>.png' under the delivery); left|crop_left|x0, top|crop_top|y0, right_exclusive|crop_right_exclusive|x1_exclusive,
bottom_exclusive|crop_bottom_exclusive|y1_exclusive. A delivery's `only` argument keeps the rows of the named actions.
"""
import csv, importlib.util, os
import numpy as np
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_sp = importlib.util.spec_from_file_location('vivian_sheet', os.path.join(ROOT, 'tools', 'vivian-sheet.py'))
VS = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(VS)
GAP = 14        # source px: a piece this near the body (dilated) is the figure's own


def _col(r, *names):
    for n in names:
        if r.get(n) not in (None, ''):
            return r[n]
    raise KeyError(names)


def windows(delivery, rename=None, only=None):
    """[(delivery, facing, action, index, source, box)]; `rename` {action in the csv: the sheet's row name} (Veteran's melee page is the `attack` row already)"""
    out = []
    for r in csv.DictReader(open(os.path.join(delivery, 'FRAME-MAP.csv'), encoding='utf-8-sig')):
        act = _col(r, 'action', 'animation', 'row_key')
        if only and act not in only:
            continue
        box = tuple(int(_col(r, *n)) for n in (('left', 'crop_left', 'x0'), ('top', 'crop_top', 'y0'),
                    ('right_exclusive', 'crop_right_exclusive', 'x1_exclusive', 'x1'), ('bottom_exclusive', 'crop_bottom_exclusive', 'y1_exclusive', 'y1')))
        ri = r.get('runtime_index') or r.get('index')
        fr = _col(r, 'printed_frame', 'frame') if ri in (None, '') else None
        i = int(ri) if ri not in (None, '') else int(fr) - 1
        src = _col(r, 'source', 'source_file')
        if not os.path.exists(os.path.join(delivery, src)):      # (a bare page name: the pages sit under SOURCES/)
            src = 'SOURCES/' + src.split('/')[-1]
        out.append((delivery, _col(r, 'facing', 'source_facing'), (rename or {}).get(act, act), i, src, box))
    return out


def install_clean():
    """VS.figure -> the cutter's figure(), then drop printed text: a piece not joined to the main piece, within GAP px of it and small (under 4% of its size)"""
    _figure = VS.figure

    def clean(a, trim=False, box=None, tol=None):
        m = _figure(a, trim, box, tol)
        lab, n = ndimage.label(m)
        if n < 2:
            return m
        sz = ndimage.sum(m, lab, range(1, n + 1)); big = int(np.argmax(sz)) + 1
        near = ndimage.binary_dilation(lab == big, iterations=GAP)
        keep = [i + 1 for i in range(n) if i + 1 == big or sz[i] >= 0.04 * sz.max() or (near & (lab == i + 1)).any()]
        return np.isin(lab, keep)
    VS.figure = clean
