"""THE CUP: the bots sent to KNAVES AND BLADES's workshop (deep16/cards-bots.html) play each other for the two chairs beside Papa Urtusk.
Griz, 2026-12-24: "We have X number of NPC slots to fill, the "winners" get the two slots next to urtusk, we might make them portraits. / They'll compete internally to
determine those two".

  python dev/cards-cup.py <folder of .js files, one bot a file> [--games 2000] [--final 10000] [--seed 1] [--json out.json]

READ EVERY BOT BEFORE YOU RUN IT: it is a stranger's code. It runs in a worker of a page that can reach no network, but that is a wall, not a reading.
1. THE DOOR: each bot alone against three house gamblers, 200 games. One that does not load, never ends, or has more than one fault in twenty games is out, and why is said.
2. THE TABLES: every bot plays about --games games against others drawn by lot, each as often as the rest, two of one person's never together; the house fills
   a chair nobody else can.
3. THE FINAL: the best four, one a person by the name in `by` (RULED 12-24, on the seat's lean), play --final games together, the chairs moving round. The first two take the chairs. Closer than luck for the second chair is said, not hidden.
Prints the standings; exits 1 when it could not be decided. Run it again with another --seed to see whether it holds."""
import argparse, asyncio, glob, importlib.util, json, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
CSP = "default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:; connect-src 'none'"

JS = r"""
var WORK = '(' + function () {
  self.onmessage = async function (m) {
    var L = self.LoneKing, d = m.data, faults = d.bots.map(function () { return []; }), n = d.bots.map(function () { return 0; });
    var mk = d.bots.map(function (b, i) { return b.style ? function () { return L.gambler(b.style); } : L.compile(b.code, function (t) { n[i]++; if (faults[i].length < 3) faults[i].push(t); }); });
    var wins = d.bots.map(function () { return 0; }), played = wins.slice(), house = 0;
    for (var g = 0; g < d.tables.length; g++) {
      var who = d.tables[g], B = who.map(function (k) { return mk[k](); }), S = L.deal(who.map(function (k) { return { id: 'b' + k, name: 'seat' }; }), d.ante || 1, d.seed + g * 7919);
      await L.play(S, { ask: function (kind, i, S) { return B[i].ask(kind, i, S); } });
      who.forEach(function (k) { played[k]++; }); if (S.end.win == null) house++; else wins[who[S.end.win]]++;
      if (g % 25 === 24) self.postMessage({ at: g });
    }
    self.postMessage({ wins: wins, played: played, house: house, faults: faults, n: n });
  };
} + ')();';
window.table = function (job) { return new Promise(function (ok) {
  var w = new Worker(URL.createObjectURL(new Blob([LoneKing.src + '\n' + WORK], { type: 'text/javascript' }))), dog, end = function (r) { clearTimeout(dog); w.terminate(); ok(r); }, pet = function () { clearTimeout(dog); dog = setTimeout(function () { end({ stuck: true }); }, 15000); };
  w.onmessage = function (m) { if (m.data.wins) end(m.data); else pet(); }; w.onerror = function (e) { end({ error: e.message }); }; pet(); w.postMessage(job); }); };
"""


def who(b): return (b.get('by') or '').strip().lower() or 'bot ' + b['name']


def lots(field, house, games, rnd):
    """tables of four by lot, every bot as often as the rest, two of one person's never at a table together (RULED 2026-12-25, Griz: "Agree with the leans": partners who know
    each other by a signal are allowed, and are never seated together here). `field` is the bots, then the house's; the house takes a chair nobody else can"""
    n, out, played = len(field) - house, [], [0] * len(field)
    while min(played[:n]) < games:
        t, seen = [], set()
        for k in sorted(range(n), key=lambda k: (played[k], rnd.random())):
            if len(t) < 4 and who(field[k]) not in seen: t.append(k); seen.add(who(field[k]))
        t += rnd.sample(range(n, n + house), 4 - len(t)); rnd.shuffle(t); out.append(t)
        for k in t: played[k] += 1
    return out


async def cup(bots, games, final, seed):
    import random
    from playwright.async_api import async_playwright
    spec = importlib.util.spec_from_file_location('eyesharvest', os.path.join(HERE, 'eyes-harvest.py')); EH = importlib.util.module_from_spec(spec); spec.loader.exec_module(EH)
    rnd, res = random.Random(seed), {'out': [], 'tables': [], 'final': [], 'chairs': []}
    rules = open(os.path.join(ROOT, 'deep16', 'cards-rules.js'), encoding='utf-8').read()
    async with async_playwright() as p:
        br = await EH.launch(p); pg = await br.new_page()
        await pg.set_content('<!DOCTYPE html><meta http-equiv="Content-Security-Policy" content="' + CSP + '"><script>' + rules + '</script><script>' + JS + '</script>')
        run = lambda field, tables, s: pg.evaluate('(j) => table(j)', {'bots': field, 'tables': tables, 'seed': s})
        house = [{'name': n, 'style': s, 'house': True} for n, s in (('the house: Casper', 'miser'), ('the house: Talmok', 'brawler'), ('the house: Korvin', 'counter'))]
        field = []
        for b in bots: # the door
            r = await run([b] + house, [[(k + g) % 4 for k in range(4)] for g in range(200)], seed)
            why = 'never ends' if r.get('stuck') else r.get('error') or ('; '.join(r['faults'][0]) if any('does not load' in f for f in r['faults'][0]) or r['n'][0] > 10 else None)
            if why: res['out'].append({'name': b['name'], 'why': why})
            else: field.append(b)
        if not field: await br.close(); return res
        n0 = len(field); field += house
        r = await run(field, lots(field, len(house), games, rnd), seed + 1)
        if 'wins' not in r: res['broke'] = 'the tables: %s' % r; await br.close(); return res
        rows = sorted(({'name': b['name'], 'by': b.get('by', ''), 'house': b.get('house', False), 'k': k, 'played': r['played'][k], 'share': r['wins'][k] / r['played'][k]} for k, b in enumerate(field) if k < n0), key=lambda x: -x['share'])
        res['tables'] = rows; top, seen = [], set()
        for x in rows: # (one a person in the final, by the name they put in `by`)
            me = x['by'].strip().lower()
            if len(top) < 4 and not (me and me in seen): top.append(field[x['k']]); seen.add(me)
        while len(top) < 4 and house: top.append(house.pop())
        if len(top) < 4: res['broke'] = 'fewer than four people for a final'; await br.close(); return res
        r = await run(top, [[(k + g) % 4 for k in range(4)] if g // 4 % 2 else [(g - k) % 4 for k in range(4)] for g in range(final)], seed + 2); await br.close()
        if 'wins' not in r: res['broke'] = 'the final: %s' % r; return res
        fin = sorted(({'name': b['name'], 'by': b.get('by', ''), 'house': b.get('house', False), 'wins': r['wins'][k], 'share': r['wins'][k] / final} for k, b in enumerate(top)), key=lambda x: -x['wins'])
        res['final'] = fin; res['chairs'] = [x['name'] for x in fin if not x['house']][:2]
        gap = fin[1]['wins'] - fin[2]['wins']; res['close'] = gap < 1.96 * math.sqrt(fin[1]['wins'] + fin[2]['wins'])
    return res


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('folder'); ap.add_argument('--games', type=int, default=2000); ap.add_argument('--final', type=int, default=10000); ap.add_argument('--seed', type=int, default=1); ap.add_argument('--json')
    a = ap.parse_args(); import re
    bots = []
    for f in sorted(glob.glob(os.path.join(a.folder, '*.js'))):
        code = open(f, encoding='utf-8').read(); g = lambda k: (re.search(r'\b' + k + r'''\s*:\s*(["'`])(.{1,60}?)\1''', code) or [None, None, ''])[2]
        bots.append({'name': g('name') or os.path.basename(f)[:-3], 'by': g('by'), 'code': code})
    if not bots: print('no bots (*.js) in ' + a.folder); return 1
    r = asyncio.run(cup(bots, a.games, a.final, a.seed))
    print('THE DOOR: %d came, %d out' % (len(bots), len(r['out'])))
    for o in r['out']: print('  out: %s -- %s' % (o['name'], o['why'][:160]))
    if r.get('broke'): print('NOT DECIDED: ' + r['broke']); return 1
    print('THE TABLES (an even share is 25%)')
    for x in r['tables']: print('  %5.1f%%  %s%s  (%d games)' % (100 * x['share'], x['name'], ' by ' + x['by'] if x['by'] else '', x['played']))
    print('THE FINAL (%d games)' % a.final)
    for x in r['final']: print('  %5.1f%%  %s%s' % (100 * x['share'], x['name'], ' by ' + x['by'] if x['by'] else ''))
    print('THE CHAIRS BESIDE PAPA: ' + (' and '.join(r['chairs']) or 'nobody'))
    if r.get('close'): print('  (second and third are closer than luck: run it longer, --final 40000, before anybody is told)')
    if a.json: json.dump(r, open(a.json, 'w', encoding='utf-8'), indent=1)
    return 0 if len(r['chairs']) == 2 else 1


if __name__ == '__main__': sys.exit(main())
