"""A match two commanders play by orders (2026-12-02, Griz: "can you have them actively play 5 matches against each other?"; dev/bench16.js
mode=soldiermatch1202; the verbs are deep16/js/features.js F.obey).
  python dev/soldier_match.py <match folder> [wait=<team>:<round>]
The folder holds match.json { "a": "@dwarfline", "b": "@dominionline", "seed": 1, "foe": "dwarves" } (`a` on the foes' squares; `foe` names the
team that stands there, the other is on the party's), and each team's orders as it writes them: orders-dwarves.json, orders-dominion.json,
each { "1": { "*": "form" }, "2": { "*": "ai", "<unit id>": "corner" }, ... } by round. The fight is replayed from its start (the same dice) as
far as the last round BOTH have ordered; state.json is written and a summary printed. wait=<team>:<round> polls (10 s a look, 15 minutes at
most) until the OTHER team's orders for that round are in, then plays. From PowerShell."""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bench16

TEAMS = ('dwarves', 'dominion')


def load(path):
    try:
        return json.load(open(path, encoding='utf-8-sig'))
    except (OSError, ValueError):
        return {}


def main(argv):
    d = argv[0]
    kw = dict(a.split('=', 1) for a in argv[1:] if '=' in a)
    m = load(os.path.join(d, 'match.json'))
    foe = m.get('foe', 'dwarves'); party = [t for t in TEAMS if t != foe][0]
    if kw.get('wait'):
        team, rnd = kw['wait'].split(':'); other = [t for t in TEAMS if t != team][0]; t0 = time.time()
        while time.time() - t0 < 900:
            st = load(os.path.join(d, 'state.json'))
            if st.get('over') or rnd in load(os.path.join(d, 'orders-%s.json' % other)):
                break
            time.sleep(10)
        else:
            print('WAITED 15 MINUTES: the other commander has not ordered round', rnd); return
    orders = {'foe': load(os.path.join(d, 'orders-%s.json' % foe)), 'party': load(os.path.join(d, 'orders-%s.json' % party))}
    r = bench16.run({'mode': 'soldiermatch1202', 'a': m['a'], 'b': m['b'], 'seed': str(m.get('seed', 1)), 'orders': json.dumps(orders, separators=(',', ':'))}, timeout=300)
    if 'error' in r:
        print('ERROR', json.dumps(r)[:600]); return
    r['teams'] = {'foe': foe, 'party': party}
    json.dump(r, open(os.path.join(d, 'state.json'), 'w', encoding='utf-8'), indent=1)
    print('played through round %s; the fight stands at the opening of round %s; over: %s; errors: %s' % (r.get('played'), r.get('round'), r.get('over'), r.get('errors')))
    for side in ('foe', 'party'):
        print('%s (%s side):' % (r['teams'][side], side))
        for u in r['units']:
            if u['side'] == side:
                print('  %-14s %-22s at %2d,%-2d hp %3d/%-3d %s%s%s' % (u['id'], u['name'], u['x'], u['y'], u['hp'], u['maxhp'], 'DOWN ' if u['down'] else '', u['set'] + (' facing %s' % u['face'] if u['face'] else ''), ' joined' if u['joined'] else ''))
    print('--- the round just played ---')
    for l in r['log']:
        print(l[:240])


if __name__ == '__main__':
    main(sys.argv[1:])
