"""The General's measure (2026-12-22, the lanes desk; the signature-fight recipe, deep16/signature-fights.md): his fight as js/generalcut.js stages it (?fight=hwgeneral) at a run of
levels and hit points, against the four. Griz: "think we need to up his level or HP tho". It writes the numbers over his build in the page only; the game's stay in js/classes.js and data/foes.js.
  python dev/grim-probe.py [fights a cell] [party level] [cell,cell,...]      a cell is <level>x<hp>, hp 0 for the build's own (a max hit die a level): 5x0,7x0,9x0,5x70
Each row: won, the rounds, what the four had left, downs a fight, the round he fell in (counts by round), the round Beholda fell in, the grimlocks that got away."""
import collections, os, re, sys
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import bench16
N = int(sys.argv[1]) if len(sys.argv) > 1 else 20
LVL = sys.argv[2] if len(sys.argv) > 2 else '7'
CELLS = (sys.argv[3] if len(sys.argv) > 3 else '5x0,7x0,8x0,9x0,5x70,7x90').split(',')


def cell(c):
    lv, hp = c.split('x')
    return c, bench16.run({'mode': 'grimmeasure', 'glvl': lv, 'ghp': hp, 'lvl': LVL, 'n': str(N), 'seed': '1'})


with ThreadPoolExecutor(6) as ex:
    for c, r in ex.map(cell, CELLS):
        if not r or 'rows' not in r:
            print(c, 'no result', str(r)[:300]); continue
        rows = r['rows']; by = lambda k: ' '.join('%s:%d' % (a, b) for a, b in sorted(collections.Counter(str(x[k]) for x in rows).items()))
        won = sum(1 for x in rows if x['res'] == 'won')
        print('%-6s hp %-3s won %d/%d  rounds %.1f  left %d%%  downs %.2f  he falls R[%s]  her R[%s]  got away %.1f  %s' % (c, r['hp'], won, len(rows), sum(x['r'] for x in rows) / max(1, len(rows)),
              round(100 * sum(x['left'] for x in rows) / max(1, len(rows))), sum(x['downs'] for x in rows) / max(1, len(rows)), by('gr'), by('be'), sum(x['away'] for x in rows) / max(1, len(rows)), ' '.join(r.get('errors') or [])[:400]))
