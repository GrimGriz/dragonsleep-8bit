"""The soldiering groups' table (2026-12-02, Griz: "bench those groups against various groups of opponents to figure out how the AI can best
use these soldiering groups"). Every group of deep16/js/classes.js NPC.GROUPS against a set of opponents, dev/bench16.js mode=soldier1202, with the
wall's AI on and with it off (F.aiWall stubbed: the baseline), the matchups run side by side in headless Chromium. Writes deep16-soldier-bench.md at
the repo root and the raw numbers beside it as json (out=, json=).
  python dev/bench_soldier.py [n=6] [batches=2] [workers=8] [wall=both|on|off] [only=<group,group>] [opp=<name,name>] [out=<file>] [tag=<word>] [ai=centre:0,turn:0,idle:0,lone:0,rejoin:0]
From PowerShell (the benches' rule). A fight is 5 to 30 s; the whole table at n=6 batches=2 is about 1100 fights."""
import json, os, sys, time
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bench16

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GROUPS = ['dwarfline', 'dwarfbows', 'dwarfcleric', 'dominionline', 'dominionlady', 'dominionmender']
OPP = [
    ('the four at 3', 'story'),
    ('a made four at 3 (fighter, cleric, wizard, rogue)', 'vs:fighter:3,cleric:3,wizard:3,rogue:3'),
    ('three ogres', 'ogre,ogre,ogre'),
    ('ten crossbows (the ranged group)', ','.join(['trooperxbow'] * 10)),
    ('three casters at 3 (wizard, sorcerer, warlock)', 'vs:wizard:3,sorcerer:3,warlock:3'),
    ('fourteen goblins (the swarm)', ','.join(['goblin'] * 14)),
    ('the Dwarf Line', '@dwarfline'),
    ('the Dominion Line', '@dominionline'),
]
SUM = ['won', 'left', 'joined', 'joinR', 'big', 'off', 'gap', 'pushes', 'stepped', 'marches', 'marchFt', 'pivots', 'abouts', 'setTurns', 'idle', 'noFront', 'alone', 'pikeTurns', 'pikeIdle', 'pikeSets', 'thrusts', 'swings', 'turns']


def merge(rs):
    out = {'n': 0, 'neither': 0, 'rounds': [], 'errors': [], 'seeds': [], 'foe': {k: 0 for k in SUM}, 'party': {k: 0 for k in SUM}}
    out['foe']['breaks'] = {}; out['party']['breaks'] = {}
    for r in rs:
        if 'error' in r:
            out['errors'].append(json.dumps(r)[:300]); continue
        out['n'] += r['n']; out['neither'] += r['neither']; out['rounds'] += r['rounds']; out['errors'] += r.get('errors', []); out['seeds'] += r.get('seeds', [])
        for s in ('foe', 'party'):
            for k in SUM:
                out[s][k] += r[s].get(k, 0)
            for k, v in r[s].get('breaks', {}).items():
                out[s]['breaks'][k] = out[s]['breaks'].get(k, 0) + v
    return out


def cell(m, side):
    S, n = m[side], max(1, m['n'])
    j = max(1, S['joined'])
    br = ', '.join('%s %d' % (k, v) for k, v in sorted(S['breaks'].items())) or '-'
    return {
        'won': '%d/%d' % (S['won'], m['n']), 'rounds': '%.1f' % (sum(m['rounds']) / max(1, len(m['rounds']))), 'left': '%.1f' % (S['left'] / n),
        'joined': '%d/%d R%.1f' % (S['joined'], m['n'], S['joinR'] / j) if S['joined'] else '0/%d' % m['n'],
        'where': 'off %.1f, gap %.1f' % (S['off'] / j, S['gap'] / j) if S['joined'] else '-',
        'push': '%.1f (%d%% step)' % (S['pushes'] / n, round(100.0 * S['stepped'] / max(1, S['pushes']))) if S['pushes'] else '0',
        'march': '%.1f (%.0f ft)' % (S['marches'] / n, S['marchFt'] / n) if S['marches'] else '0',
        'turn': '%.1f / %.1f' % (S['pivots'] / n, S['abouts'] / n),
        'breaks': br,
        'idle': '%d%% of %d' % (round(100.0 * S['idle'] / max(1, S['setTurns'])), S['setTurns']),
        'nofront': '%d%%' % round(100.0 * S['noFront'] / max(1, S['setTurns'])),
        'alone': '%d%%' % round(100.0 * S['alone'] / max(1, S['setTurns'])),
        'pikes': '%.1f set, %d%% idle, %.1f thrusts' % (S['pikeSets'] / n, round(100.0 * S['pikeIdle'] / max(1, S['pikeTurns'])), S['thrusts'] / n),
    }


def main(argv):
    kw = dict(a.split('=', 1) for a in argv if '=' in a)
    n, batches, workers = int(kw.get('n', '6')), int(kw.get('batches', '2')), int(kw.get('workers', '8'))
    walls = ['on', 'off'] if kw.get('wall', 'both') == 'both' else [kw['wall']]
    groups = [g for g in GROUPS if not kw.get('only') or g in kw['only'].split(',')]
    opps = [o for o in OPP if not kw.get('opp') or any(w in o[0] for w in kw['opp'].split(','))]
    tag = kw.get('tag', '')
    out_md = kw.get('out', os.path.join(ROOT, 'deep16-soldier-bench%s.md' % ('-' + tag if tag else '')))
    out_js = kw.get('json', os.path.splitext(out_md)[0] + '.json')
    jobs = []
    for g in groups:
        for name, b in opps:
            if b == '@' + g:
                continue
            for w in walls:
                for k in range(batches):
                    jobs.append((g, name, b, w, k))
    t0 = time.time()

    def one(j):
        g, name, b, w, k = j
        r = bench16.run({'mode': 'soldier1202', 'a': '@' + g, 'b': b, 'n': str(n), 'seed': str(1 + k * n), 'wall': w, 'ai': kw.get('ai', ''), 'teams': kw.get('teams', ''), 'pace': kw.get('pace', ''), 'noaxe': kw.get('noaxe', '')}, timeout=1500)
        print('%4.0fs  %s vs %s wall %s batch %d: %s' % (time.time() - t0, g, name[:24], w, k, 'ERROR ' + json.dumps(r)[:200] if 'error' in r else 'a %d b %d' % (r['foe']['won'], r['party']['won'])), flush=True)
        return j, r
    with ThreadPoolExecutor(max_workers=workers) as ex:
        res = list(ex.map(one, jobs))
    table = {}
    for (g, name, b, w, k), r in res:
        table.setdefault((g, name, w), []).append(r)
    merged = {'%s|%s|%s' % key: merge(rs) for key, rs in table.items()}
    json.dump({'n': n, 'batches': batches, 'at': time.strftime('%Y-%m-%d %H:%MZ', time.gmtime()), 'cells': merged}, open(out_js, 'w', encoding='utf-8'), indent=0)
    L = []
    L.append('---')
    L.append('layer: the soldiering groups\' table (dev/bench_soldier.py; dev/bench16.js mode=soldier1202). Each group of deep16/js/classes.js NPC.GROUPS on the foes\' side of the class floor against an opponent on the party\'s, level 3, both on the AI, %d fights a cell (seeds 1-%d); once with the wall\'s AI on and once with it off (F.aiWall stubbed: nobody forms).' % (n * batches, n * batches))
    L.append('written: %s. Rerun: python dev/bench_soldier.py n=%d batches=%d%s' % (time.strftime('%Y-%m-%d %H:%MZ', time.gmtime()), n, batches, ' tag=' + tag if tag else ''))
    L.append('reading: won = the group\'s wins; left = its members standing at the end, a fight; joined = fights a wall of two or more stood, and the round it first did; where = at that moment, squares the wall\'s middle stood OFF the foes\' middle along its line (past its own half-width: 0 is square to them) and the squares the foes stood ahead of it (gap); push = calls a fight and the share that stepped; march = calls a fight (feet); turn = pivots / about-faces a fight; breaks = bonus-action leaves by reason, all fights; idle = set shields\' turns ended with no blow and no call, of all their set turns; no front = set turns with no foe in front of the wall; alone = set turns not joined; pikes = sets a fight, set pikes\' idle turns, the pike line\'s thrusts a fight.')
    L.append('---')
    L.append('')
    L.append('# The soldiering groups\' table')
    L.append('')
    L.append('## Who wins: the group\'s wins of %d, wall on / wall off' % (n * batches))
    L.append('')
    L.append('| group | ' + ' | '.join(o[0].split(' (')[0] for o in opps) + ' |')
    L.append('|---|' + '---|' * len(opps))
    for g in groups:
        cells = []
        for name, b in opps:
            if b == '@' + g:
                cells.append('-'); continue
            a = [merged.get('%s|%s|%s' % (g, name, w)) for w in ('on', 'off')]
            cells.append(' / '.join(('%d (%.0fr)' % (m['foe']['won'], sum(m['rounds']) / max(1, len(m['rounds'])))) if m else '.' for m in a))
        L.append('| **%s** | %s |' % (g, ' | '.join(cells)))
    L.append('')
    for g in groups:
        L.append('## %s: what the wall did (wall on)' % g)
        L.append('')
        L.append('| against | won | rounds | left | joined | where | push | march | turn | breaks | idle | no front | alone | pikes |')
        L.append('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|')
        for name, b in opps:
            m = merged.get('%s|%s|on' % (g, name))
            if not m:
                continue
            c = cell(m, 'foe')
            L.append('| %s | %s | %s | %s | %s | %s | %s | %s | %s | %s | %s | %s | %s | %s |' % (name.split(' (')[0], c['won'], c['rounds'], c['left'], c['joined'], c['where'], c['push'], c['march'], c['turn'], c['breaks'], c['idle'], c['nofront'], c['alone'], c['pikes']))
        L.append('')
    errs = [(k, e) for k, m in merged.items() for e in m['errors']]
    if errs:
        L.append('## Errors')
        L.append('')
        for k, e in errs[:40]:
            L.append('- %s: %s' % (k, str(e)[:300]))
        L.append('')
    open(out_md, 'w', encoding='utf-8', newline='\n').write('\n'.join(L) + '\n')
    print('wrote', out_md, 'in', round(time.time() - t0), 's;', len(errs), 'errors')


if __name__ == '__main__':
    main(sys.argv[1:])
