"""The nest, measured (2026-12-23, the road seat on the road to Deepholm's door): js/nest.js's fight on its own floor by the class tactics, Halldor and his four beside the party.
  python dev/nest-probe.py [fights a cell] [party level] [spiders,spiders,...]     the broodmother always; a cell is how many phase spiders come with her: 5,7
Each row: won, the rounds, the four's hit points left, how many of the four and of the five went down a fight, the XP each, the updates it took to play (60 a second)."""
import os, sys
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import bench16
N = int(sys.argv[1]) if len(sys.argv) > 1 else 40
LVL = sys.argv[2] if len(sys.argv) > 2 else '7'
CELLS = (sys.argv[3] if len(sys.argv) > 3 else '5').split(',')
CHUNK = 5
def part(j):
    c, k = j
    return c, bench16.run({'mode': 'nestmeasure', 'n': str(min(CHUNK, N - k)), 'seed': str(1 + k * 7), 'spiders': c, 'lvl': LVL})
JOBS = [(c, k) for c in CELLS for k in range(0, N, CHUNK)]; got = {c: [] for c in CELLS}; bad = []
with ThreadPoolExecutor(min(4, os.cpu_count() or 2)) as ex:
    for c, r in ex.map(part, JOBS):
        if not r or 'rows' not in r: bad.append(str(r)[:300]); continue
        got[c] += r['rows']; bad += r.get('errors') or []
four = ('barley', 'aurdin', 'vivian', 'lymen')
for c in CELLS:
    g = got[c]; n = max(1, len(g))
    print('her and %s, level %s: won %d of %d, rounds %.1f, left %d%%, downs of the four %.2f, of the five %.2f, XP each %d, updates %d' % (c, LVL, sum(x['res'] == 'won' for x in g), len(g),
          sum(x['r'] for x in g) / n, 100 * sum(x['left'] for x in g) / n, sum(len([d for d in x['downs'] if d in four]) for x in g) / n, sum(len([d for d in x['downs'] if d not in four]) for x in g) / n, sum(x['xp'] for x in g) / n, sum(x['upd'] for x in g) / n))
for c in CELLS:
    t = {k: sum(x['dm'][k] for x in got[c]) for k in ('four', 'five', 'other')}; a = max(1, sum(t.values()))
    print('  her and %s: the foes\' hit points taken on the four\'s turns %d%%, on the five\'s %d%%, out of turn %d%%' % (c, 100 * t['four'] / a, 100 * t['five'] / a, 100 * t['other'] / a))
print('\n'.join(bad[:4]))
