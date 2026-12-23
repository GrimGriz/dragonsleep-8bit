"""The raid on Third Lamp, measured (2026-12-23, the road seat on the road to Deepholm's door): js/raid.js's fight in the station by the class tactics.
  python dev/raid-probe.py [fights a cell] [party level] [cell,cell,...]     a cell is t<drow> (Brann and Hedda beside them) or a<drow> (the four alone), a c after it: crept up on: t6,t6c,a3
The captain and the spell-weaver always. Each row: won, the rounds, the four's hit points left, who went down a fight, whose turns took the foes' hit points, the XP each."""
import os, sys
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import bench16
N = int(sys.argv[1]) if len(sys.argv) > 1 else 40
LVL = sys.argv[2] if len(sys.argv) > 2 else '8'
CELLS = (sys.argv[3] if len(sys.argv) > 3 else 't6,a3').split(',')
CHUNK = 5
def part(j):
    c, k = j
    return c, bench16.run({'mode': 'raidmeasure', 'n': str(min(CHUNK, N - k)), 'seed': str(1 + k * 7), 'two': '1' if c[0] == 't' else '0', 'crept': '1' if c[-1] == 'c' else '0', 'foes': c[1:].rstrip('c'), 'lvl': LVL})
JOBS = [(c, k) for c in CELLS for k in range(0, N, CHUNK)]; got = {c: [] for c in CELLS}; bad = []
with ThreadPoolExecutor(min(4, os.cpu_count() or 2)) as ex:
    for c, r in ex.map(part, JOBS):
        if not r or 'rows' not in r: bad.append(str(r)[:300]); continue
        got[c] += r['rows']; bad += r.get('errors') or []
four = ('barley', 'aurdin', 'vivian', 'lymen')
for c in CELLS:
    g = got[c]; n = max(1, len(g)); t = {k: sum(x['dm'][k] for x in g) for k in ('four', 'two', 'other')}; a = max(1, sum(t.values()))
    print('%s level %s: won %d of %d, rounds %.1f, left %d%%, downs of the four %.2f, of the two %.2f, the four\'s share %d%%, XP each %d, updates %d' % (c, LVL, sum(x['res'] == 'won' for x in g), len(g),
          sum(x['r'] for x in g) / n, 100 * sum(x['left'] for x in g) / n, sum(len([d for d in x['downs'] if d in four]) for x in g) / n, sum(len([d for d in x['downs'] if d not in four]) for x in g) / n, 100 * t['four'] / a, sum(x['xp'] for x in g) / n, sum(x['upd'] for x in g) / n))
print('\n'.join(bad[:4]))
