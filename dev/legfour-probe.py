"""Leg four's set fights, measured (2026-12-23, a builder seat on the road to Deepholm's door): js/highway4.js N4.FIGHTS on their own floors by the class tactics.
  python dev/legfour-probe.py [fights a cell] [levels, 8,9] [fight,fight,...] [foes, kind:x:y,...]
  (and js/copper.js's: blades, seen coming; unaware, not seen; cleric, held)
Each row: won, the rounds, the hit points left, how many of the four went down a fight, the XP each."""
import os, sys
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import bench16
A = sys.argv[1:] + [''] * 4
N, LVLS, IDS, FOES = int(A[0] or 40), (A[1] or '8,9').split(','), (A[2] or 'fallback,naga,trolls,elementals').split(','), A[3]
CHUNK = 5
def part(j):
    f, l, k = j; o = {'mode': 'legfourmeasure', 'n': str(min(CHUNK, N - k)), 'seed': str(1 + k * 7), 'fight': f, 'lvl': l}
    if FOES: o['foes'] = FOES
    if f in ('blades', 'unaware', 'cleric'): o.update(mode='coppermeasure', who=f)
    return (f, l), bench16.run(o)
JOBS = [(f, l, k) for f in IDS for l in LVLS for k in range(0, N, CHUNK)]; got = {}; bad = []
with ThreadPoolExecutor(min(4, os.cpu_count() or 2)) as ex:
    for c, r in ex.map(part, JOBS):
        if not r or 'rows' not in r: bad.append(str(r)[:300]); continue
        got.setdefault(c, []).extend(r['rows']); bad += r.get('errors') or []
for (f, l), g in got.items():
    n = max(1, len(g))
    print('%s level %s: won %d of %d %s, rounds %.1f, left %d%%, downs %.2f a fight, XP each %d, seated %s' % (f, l, sum(x['res'] == 'won' for x in g), len(g), sorted(set(x['res'] for x in g)),
          sum(x['r'] for x in g) / n, 100 * sum(x['left'] for x in g) / n, sum(len(x['downs']) for x in g) / n, sum(x['xp'] for x in g) / n, ' '.join(g[0]['foes'])))
print('\n'.join(bad[:4]))
