"""The caves' three set fights, measured (2026-12-23, a builder seat on the road to Deepholm's door): js/warway.js's fights on their own floors by the class tactics.
  python dev/warway-probe.py [fights a cell] [party level] [cell cell ...]     a cell is G (the gallery), H (the hold) or C (the giant's cut), or GH (the hold straight from the gallery, no bed between), and after a colon other foes than the
file's own: H:drider,drowling,drowling,giantspider,giantspider,giantspider
Each row: won, the rounds, the four's hit points left, how many of the four went down a fight, the XP each."""
import os, sys
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import bench16
N = int(sys.argv[1]) if len(sys.argv) > 1 else 40
LVL = sys.argv[2] if len(sys.argv) > 2 else '8'
CELLS = sys.argv[3:] or ['G', 'H', 'C']
CHUNK = 5
def part(j):
    c, k = j; w, _, f = c.partition(':')
    return c, bench16.run({'mode': 'warmeasure', 'which': w, 'foes': f.replace(',', '-'), 'n': str(min(CHUNK, N - k)), 'seed': str(1 + k * 7), 'lvl': LVL})
JOBS = [(c, k) for c in CELLS for k in range(0, N, CHUNK)]; got = {c: [] for c in CELLS}; bad = []
with ThreadPoolExecutor(min(4, os.cpu_count() or 2)) as ex:
    for c, r in ex.map(part, JOBS):
        if not r or 'rows' not in r: bad.append(str(r)[:300]); continue
        got[c] += r['rows']; bad += r.get('errors') or []
for c in CELLS:
    g = got[c]; n = max(1, len(g))
    print('%s level %s: won %d of %d %s, rounds %.1f, left %d%%, downs %.2f, foes seated %s, XP each %d' % (c, LVL, sum(x['res'] == 'won' for x in g), len(g), sorted(set(x['res'] for x in g)), sum(x['r'] for x in g) / n,
          100 * sum(x['left'] for x in g) / n, sum(len(x['downs']) for x in g) / n, sorted(set(x['foes'] for x in g)), sum(x['xp'] for x in g) / n) + (', came in with %d%%' % (100 * sum(x.get('start', 0) for x in g) / n) if c == 'GH' else ''))
print('\n'.join(b[:200] for b in bad[:4]))
