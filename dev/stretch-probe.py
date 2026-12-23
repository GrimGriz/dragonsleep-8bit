"""A stretch of the king's road, measured from bed to bed (2026-12-23, the road seat on the road to Deepholm's door, item 19), on his word: "I think the difficulty is also about testing
the resource management (i.e. spell slots) over multiple fights." The class tactics play the four; hit points, slots, hit dice and the pack are carried; the random fights are on.
  python dev/stretch-probe.py [runs] [level] [stretch,stretch,...] [rest: 1 or 0] [workers] [hw4=20-34] [hut=40]
  python dev/stretch-probe.py [runs] [level] [stretch,stretch,...] [rest: 1, 0, ai, hut or hut2] [workers]
  1 Second Lamp to Halldor (the king) - 2 Second Lamp to the nest (Halldor, four) - 3 Second Lamp to the raid (Brann, Hedda) - 4 Third Lamp to the caves' pocket - 5 Third Lamp to the door"""
import os, sys
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import bench16
X = dict(a.split('=') for a in sys.argv[1:] if '=' in a)  # (hw4=20-34: a table's rate tried; hut=40: one Tiny Hut, raised when the slots fall under that)
A = [a for a in sys.argv[1:] if '=' not in a] + [''] * 5
N, LVL, SS, REST, W = int(A[0] or 20), A[1] or '8', (A[2] or '1,2,3,4,5').split(','), A[3] or '1', int(A[4] or 3)
SET = {'1': 'phasespider,phasespider,phasespider', '2': 'broodmother', '3': 'spellweaver', '4': 'drider', '5': 'earthelemental'}  # (the stretch's last set fight, by its foes)
CHUNK = 2
def part(j):
    s, k = j
    return s, bench16.run({'mode': 'stretchmeasure', 's': s, 'n': str(min(CHUNK, N - k)), 'seed': str(1 + k * 7), 'lvl': LVL, 'rest': REST, **X})
JOBS = [(s, k) for s in SS for k in range(0, N, CHUNK)]; got = {s: [] for s in SS}; bad = []
with ThreadPoolExecutor(W) as ex:
    for s, r in ex.map(part, JOBS):
        if not r or 'rows' not in r: bad.append(s + ': ' + str(r)[:300]); continue
        got[s] += r['rows']; bad += r.get('errors') or []
for s in SS:
    g = got[s]; n = max(1, len(g)); th = [x for x in g if x['res'] == 'through']; last = [f for x in g for f in x['fights'] if SET[s] in f['foes']]; m = max(1, len(last))
    print('stretch %s, level %s: %d of %d through; %.1f fights a run, %.1f hours resting; its last set fight met %d times with %d in 100 of the slots and %d of the hit points; at the end %d and %d' % (
        s, LVL, len(th), len(g), sum(len(x['fights']) for x in g) / n, sum(x['rests'] for x in g) / n, len(last), sum(f['sl'] for f in last) / m, sum(f['hp'] for f in last) / m,
        sum(x['end']['sl'] for x in th) / max(1, len(th)), sum(x['end']['hp'] for x in th) / max(1, len(th))))
    fell = {}
    for x in g:
        if x['res'] != 'through': fell[x['res']] = fell.get(x['res'], 0) + 1
    if fell: print('   ', fell)
    did = {}
    for x in g:
        for f in x['fights']:
            for d in filter(None, (f.get('did') or '').split(',')): did[d] = did.get(d, 0) + 1
    if did: print('    the computer rested: ' + ', '.join('%s %.1f a run' % (k, v / n) for k, v in sorted(did.items())) + '; %.0f hours a run' % (sum(x['hours'] for x in g) / n))
    if g: print('    a run: ' + '; '.join('%s [%s] in at %d, slots %d (%s), out %s' % (f['at'], f['foes'], f['hp'], f['sl'], f['by'], f.get('out', 'down') if not f.get('did') else '%s, then %s' % (f['out'], f['did'])) for f in g[0]['fights']))
print('\n'.join(bad[:4]))
