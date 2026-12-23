"""The General's measure (2026-12-22, the lanes desk; the signature-fight recipe, deep16/signature-fights.md): his fight as js/generalcut.js stages it (?fight=hwgeneral) at a run of
levels and hit points, against the four. Griz: "think we need to up his level or HP tho". It writes the numbers over his build in the page only; the game's stay in js/classes.js and data/foes.js.
  python dev/grim-probe.py [fights a cell] [party level] [cell,cell,...]      a cell is <level>x<hp>, hp 0 for the build's own (a max hit die a level): 5x0,7x0,9x0,5x70
Each row: won, the rounds, what the four had left, downs a fight, the round he fell in (counts by round), the round Beholda fell in, the grimlocks that got away; then her
Big Screen: how many a fight, and for the 1st, 2nd ... the DC and the failed saves of those caught, the turns it took off the party and how many went at a friend, her other specials a fight.
The fights of a cell run in several browsers at once, each on its own seeds; `seed=<n>` as a fourth argument starts from other dice.
A cell may carry a third number, her screenStep (each screen's save that much harder than the last): 7x70x0,7x70x2; without it the game's own; 0 is every other Beholda's screen.
A fourth, her slam's dice (7x70x2x3d8); a fifth, `old`, her gaze and his grimlocks as before 12-23."""
import collections, os, re, sys
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import bench16
N = int(sys.argv[1]) if len(sys.argv) > 1 else 20
LVL = sys.argv[2] if len(sys.argv) > 2 else '7'
CELLS = (sys.argv[3] if len(sys.argv) > 3 else '5x0,7x0,8x0,9x0,5x70,7x90').split(',')


SEED = int(sys.argv[4].split('=')[1]) if len(sys.argv) > 4 else 1
WORKERS = min(6, os.cpu_count() or 4); CHUNK = 10


OFF = {'norage': 'rage', 'nogarland': 'garland', 'noback': 'back'}  # (a cell's `+norage+nogarland+noback`: 12-23's three, each off by itself)


def part(j):
    c, k, n = j; v = c.split('+')[0].split('x'); q = {'mode': 'grimmeasure', 'glvl': v[0], 'ghp': v[1], 'lvl': LVL, 'n': str(n), 'seed': str(SEED + k)}
    if len(v) > 2: q['step'] = v[2]
    if len(v) > 3: q['slam'] = v[3]
    if len(v) > 4: q['old'] = '1'
    for w in c.split('+')[1:]:  # (and `leg0`, `leg1`, `leg3`: his legendary Garland's a round; `healdealt`, `healfull`)
        if w in OFF: q[OFF[w]] = '0'
        elif w.startswith('leg'): q['leg'] = w[3:]
        elif w.startswith('pw'): q['pw'] = w[2:]  # (what a pane is worth to the four: 12 in the game)
        elif w.startswith('cmin'): q['cmin'] = w[4:]  # (his Counterspell's least level)
        elif w.startswith('heal'): q['heal'] = w[4:]
    return c, bench16.run(q)


def screens(rows):
    out = []; most = max([len(x['scr']) for x in rows] or [0])
    for i in range(most):
        e = [x['scr'][i] for x in rows if len(x['scr']) > i]; n = sum(a['n'] for a in e)
        out.append('#%d x%d DC %s failed %d/%d (%d open)' % (i + 1, len(e), '/'.join(str(d) for d in sorted(set(a['dc'] for a in e))), sum(a['f'] for a in e), n, sum(a['open'] for a in e)))
    did = collections.Counter()
    hit = collections.Counter()
    for x in rows: did.update(x['did']); hit.update(x['hit'])
    m = max(1, len(rows))
    did_hit = ' | slams %.1f for %.1f | gazes at Lymen %.1f, held %.1f | grimlock blows %.1f, at the gazed %.1f' % tuple(hit[k] / m for k in ('slam', 'slamDmg', 'gazeLy', 'gazedLy', 'grim', 'grimGazed'))
    did_hit += ' | panes broken %.1f' % (sum(x.get('pane', 0) for x in rows) / m)
    did_hit += ' | his turns %.1f, ended by her %.1f, Garland\'s %.1f, healed %.1f' % tuple(hit[k] / m for k in ('gTurns', 'gBack', 'garl', 'fed'))
    return '       screens %.1f a fight: %s | turns taken %.2f, at a friend %.2f | %s' % (sum(len(x['scr']) for x in rows) / m, ', '.join(out) or 'none', sum(x['dom'][0] for x in rows) / m, sum(x['dom'][1] for x in rows) / m, ' '.join('%s %.1f' % (k, v / m) for k, v in sorted(did.items()))) + did_hit


JOBS = [(c, k, min(CHUNK, N - k * CHUNK)) for c in CELLS for k in range((N + CHUNK - 1) // CHUNK)]
with ThreadPoolExecutor(WORKERS) as ex:
    got = collections.OrderedDict((c, None) for c in CELLS)
    for c, r in ex.map(part, JOBS):
        g = got[c]
        if g is None or 'rows' not in g: got[c] = r if g is None else g
        elif not r or 'rows' not in r: got[c] = r
        else: g['rows'] += r['rows']; g['errors'] = (g.get('errors') or []) + (r.get('errors') or [])
    for c, r in got.items():
        if not r or 'rows' not in r:
            print(c, 'no result', str(r)[:300]); continue
        rows = r['rows']; by = lambda k: ' '.join('%s:%d' % (a, b) for a, b in sorted(collections.Counter(str(x[k]) for x in rows).items()))
        won = sum(1 for x in rows if x['res'] == 'won')
        print('%-6s hp %-3s won %d/%d  rounds %.1f  left %d%%  downs %.2f  he falls R[%s]  her R[%s]  got away %.1f  %s' % (c, r['hp'], won, len(rows), sum(x['r'] for x in rows) / max(1, len(rows)),
              round(100 * sum(x['left'] for x in rows) / max(1, len(rows))), sum(x['downs'] for x in rows) / max(1, len(rows)), by('gr'), by('be'), sum(x['away'] for x in rows) / max(1, len(rows)), ' '.join(r.get('errors') or [])[:400]))
        print(screens(rows))
