"""Halldor, pinned, measured (2026-12-23, a builder seat on the road to Deepholm's door): js/pinned.js's fight on its own floor by the class tactics.
  python dev/pinned-probe.py [fights a cell] [party level] [cell,cell,...]     a cell is k<spiders> (the king with them) or a<spiders> (the four came alone): k5,a3
Each row: won, the rounds, the four's hit points left, how many of the four went down a fight, how often Halldor did, how often the king drew the second mace, the XP each."""
import os, sys
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import bench16
N = int(sys.argv[1]) if len(sys.argv) > 1 else 40
LVL = sys.argv[2] if len(sys.argv) > 2 else '7'
CELLS = (sys.argv[3] if len(sys.argv) > 3 else 'k5,a3').split(',')
CHUNK = 5
def part(j):
    c, k = j
    return c, bench16.run({'mode': 'pinnedmeasure', 'n': str(min(CHUNK, N - k)), 'seed': str(1 + k * 7), 'king': '1' if c[0] == 'k' else '0', 'foes': c[1:], 'lvl': LVL})
JOBS = [(c, k) for c in CELLS for k in range(0, N, CHUNK)]; got = {c: [] for c in CELLS}; bad = []
with ThreadPoolExecutor(min(4, os.cpu_count() or 2)) as ex:
    for c, r in ex.map(part, JOBS):
        if not r or 'rows' not in r: bad.append(str(r)[:300]); continue
        got[c] += r['rows']; bad += r.get('errors') or []
for c in CELLS:
    g = got[c]; n = max(1, len(g)); four = ('barley', 'aurdin', 'vivian', 'lymen')
    print('%s level %s: won %d of %d %s, rounds %.1f, left %d%%, downs of the four %.2f, Halldor down %d, second mace %d, XP each %d' % (c, LVL, sum(x['res'] == 'won' for x in g), len(g), sorted(set(x['res'] for x in g)),
          sum(x['r'] for x in g) / n, 100 * sum(x['left'] for x in g) / n, sum(len([d for d in x['downs'] if d in four]) for x in g) / n, sum('halldor' in x['downs'] for x in g), sum(bool(x['mace2']) for x in g), sum(x['xp'] for x in g) / n))
print('\n'.join(bad[:4]))
