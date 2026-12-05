"""The 12-05 re-cut of Pyro's fight sheet (deep16/art/pyro_p2), checked frame by frame against the sheet before it: every frame of every facing, read
by its own row's cell (its y, fw, fh) and laid on its anchor (ax, ay), is either one the re-cut names -- and changed -- or the same pixels as before.

    python dev/pyro-heels-1205-check.py [base]     (base: the git revision to compare with; default 20f812e8, main when the seat began)

Named (tools/pyro-fight-sheet.py TOLS, BODY; his card eyes-pyro-heels-1203, 12-04: "there's invisible feet (pieces missing) on the walks, at least N and SE -
he's floating in the air on north prone if not others"): the walk, all 8 frames in all 8 facings; hurt (the Fall 1-6), prone (Fall 5, 6, Prone 1) and getup
(Fall 6, 5, 4) in all 8 facings, but for E's and N's Fall 1 and 2 and their mirrors (W), which are cut as they were and must come out the same. A row whose
cell grew (hurt, prone, getup: 100 to 104, the anchor kept) is read on the anchor: its first 100 rows against the old cell, the 4 new rows empty where
the frame is not named. Every other row (idle, attack, twinstrike, flinch) must be byte-equal in place. Exit 1 on any frame out of line.
"""
import io, json, os, subprocess, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = sys.argv[1] if len(sys.argv) > 1 else '20f812e8'
FACE = {0: 'S', 1: 'SW', 2: 'W', 3: 'NW', 4: 'N', 5: 'NE', 6: 'E', 7: 'SE'}
DRAWN = {0: 'S', 1: 'SE', 2: 'E', 3: 'NE', 4: 'N', 5: 'NE', 6: 'E', 7: 'SE'}      # (a facing's drawn view: SW W NW mirror SE E NE)
SOURCE = {'walk': [('walk', i) for i in range(8)], 'hurt': [('fall', i) for i in range(6)], 'prone': [('fall', 4), ('fall', 5), ('prone', 0)],
          'getup': [('fall', 5), ('fall', 4), ('fall', 3)]}
KEPT = {('fall', 0, 'E'), ('fall', 1, 'E'), ('fall', 0, 'N'), ('fall', 1, 'N')}


def named(row, j, f):
    if row not in SOURCE:
        return False
    act, i = SOURCE[row][j]
    return (act, i, DRAWN[f]) not in KEPT


def git(path):
    return subprocess.run(['git', '-C', ROOT, 'show', '%s:%s' % (BASE, path)], capture_output=True, check=True).stdout


oj = json.loads(git('deep16/art/pyro_p2.json')); oi = np.asarray(Image.open(io.BytesIO(git('deep16/art/pyro_p2.png'))).convert('RGBA'))
nj = json.load(open(os.path.join(ROOT, 'deep16', 'art', 'pyro_p2.json'), encoding='utf-8'))
ni = np.asarray(Image.open(os.path.join(ROOT, 'deep16', 'art', 'pyro_p2.png')).convert('RGBA'))
bad, changed, same, table = [], [], [], {}
for row, a in oj['anims'].items():
    b = nj['anims'][row]
    if (a['fw'], a['ax'], a['ay'], a['frames']) != (b['fw'], b['ax'], b['ay'], b['frames']):
        bad.append('%s: the cell moved its anchor or width (%s -> %s)' % (row, (a['fw'], a['ax'], a['ay']), (b['fw'], b['ax'], b['ay']))); continue
    for f in range(8):
        for j in range(a['frames']):
            oc = oi[a['y'] + f * a['fh']:a['y'] + (f + 1) * a['fh'], j * a['fw']:(j + 1) * a['fw']]
            nc = ni[b['y'] + f * b['fh']:b['y'] + (f + 1) * b['fh'], j * b['fw']:(j + 1) * b['fw']]
            top = nc[:a['fh']]; extra = nc[a['fh']:]
            eq = np.array_equal(oc, top) and not extra[..., 3].any()
            n = named(row, j, f)
            (changed if not eq else same).append((row, f, j))
            table.setdefault(row, {})[(f, j)] = ('=' if eq else '*') if n else ('.' if eq else '!')
            if not n and not eq:
                bad.append('%s %s frame %d: not named, and changed (%d px)' % (row, FACE[f], j + 1, int((np.any(oc != top, -1)).sum() + extra[..., 3].astype(bool).sum())))
for row in oj['anims']:                                  # (the rows the re-cut does not touch: byte-equal in place, cell for cell, the strip beyond the frames too)
    if row in SOURCE:
        continue
    a = oj['anims'][row]
    if not np.array_equal(oi[a['y']:a['y'] + 8 * a['fh']], ni[a['y']:a['y'] + 8 * a['fh']]):
        bad.append('%s: its band of the sheet is not byte-equal' % row)
rest = {k: v for k, v in oj.items() if k != 'anims'}; rest_n = {k: v for k, v in nj.items() if k != 'anims'}
if rest != rest_n:
    bad.append('the sheet json changed outside its anims: %s' % sorted(k for k in set(rest) | set(rest_n) if rest.get(k) != rest_n.get(k)))
print('pyro_p2 against %s -- * named and re-cut, = named and the same, . not named and the same, ! not named and changed' % BASE)
for row, t in table.items():
    print('  %-10s %s' % (row, '  '.join('%s %s' % (FACE[f], ''.join(t[(f, j)] for j in range(oj['anims'][row]['frames']))) for f in range(8))))
print('re-cut %d frames, %d the same (%d of them not named); %s' % (len(changed), len(same), sum(1 for r in table.values() for v in r.values() if v == '.'),
                                                                  'GREEN' if not bad else 'RED'))
for x in bad:
    print('  RED:', x)
sys.exit(1 if bad else 0)
