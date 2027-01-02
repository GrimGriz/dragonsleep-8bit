"""KNAVES AND BLADES measured: whole games at each of the five tables by the page's own rules (deep16/cards-rules.js) and the guests' own code, the same seeds every run, so two
versions of the rules can be laid side by side. 2027-01-02, the cardtable seat: the spec's numbers of 12-25 came from a script nobody kept.

  python dev/cards-measure.py [--games 6000][--player counter] [--alone] [--tables 0,1,2,3,4] [--rules <another cards-rules.js>] [--json out.json]

Six workers in one page, about half a minute for the default on Griz's PC. --alone is the card game by itself; without it the house of the Hex (5% of a pot, gamblers getting up).
--rules measures another copy: git show <hash>:deep16/cards-rules.js > old.js. It tests nothing and is in no gate: the checks are dev/cards-probe.py."""
import argparse, asyncio, importlib.util, json, os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
if hasattr(sys.stdout, 'reconfigure'): sys.stdout.reconfigure(encoding='utf-8', errors='replace')

WORK = r"""
self.onmessage = async function (m) {
  var L = self.LoneKing, R = L.rank, d = m.data, T = L.TABLES[d.t], N = {}, add = function (k, n) { N[k] = (N[k] || 0) + (n == null ? 1 : n); }, lens = [];
  for (var g = d.from; g < d.to; g++) {
    var x = { rng: (g * 7919 + d.t * 104729 + 11) | 0 }; Math.random = function () { return L.rnd(x); }; // (the gamblers' and the guests' own chance, seeded too)
    var seats = L.lineup(T), S = L.deal([{ id: 'you', name: 'You' }].concat(seats.map(function (q) { return { id: q.id, name: q.name }; })), T.ante, g * 131 + d.t);
    if (d.house) S.house = { rake: 0.05, up: seats.map(function (q, k) { return q.guest || q.id === 'papa' ? 0 : k + 1; }).filter(Boolean) };
    var B = [L.gambler(d.player)].concat(seats.map(function (q) { return L.player(q, function () { add('faults'); }); })), dead = [0, 0, 0, 0], stuck = [0, 0, 0, 0], held = {}, asleep = false, woke = false, outAt = null, carried = 0, ms = 0, struck = false, lastCan = false, still = 0, drought = 0, long = 0;
    await L.play(S, {
      ask: function (k, i, S) { return B[i].ask(k, i, S); },
      left: function (S) { return false; },
      tell: function (e) {
        var i = e.i, nk = S.P.reduce(function (n, p) { return n + L.kings(p); }, 0);
        if (S.claim != null) { if (nk) asleep = true; else if (asleep) { asleep = false; woke = true; add('claimWakes'); } }
        if (e.t === 'ante') { add('rounds'); add('silverAnte', e.ante * L.alive(S).length / T.ante); ms += 1000; asleep = woke = false; }
        if (e.t === 'turn') {
          add('turns'); var rdy = L.ready(S, i).length; add('open' + Math.min(rdy, 3)); add('standing', 4 - L.gaps(S.P[i])); var can = L.tools(null).legal(L.view(S, i)).length > 0, gap = L.gaps(S.P[i]) > 0; if (!can) add('noAttack'); if (!can && !gap) { add('deadTurns'); dead[i]++; if (dead[i] === 3) stuck[i] = 1; } else dead[i] = 0; ms += i ? 450 : 0; N.cur = 0;
          if (S.P[i].front.some(function (c, k) { return L.armed(S, i, k); })) add('armedTurns');
        }
        if (e.t === 'hit') {
          add('hits'); if (!N.cur) { add('turnsHit'); N.cur = 1; } ms += e.ace ? 2450 : i ? 1050 : 750; if (e.splash != null) add('splash'); if (R(e.card) === 13 || (e.splash != null && R(e.splash) === 13)) add('kingFalls'); if (e.ace) { add('aceSteps'); if (e.slain != null) add('aceKills'); }
          if (e.armed) add('armedHits'); var aces = e.used.filter(function (c) { return R(c) === 1; }); if (aces.length) add('aceAttacks');
          if (R(e.card) === 1 || (e.splash != null && R(e.splash) === 1)) add('aceFalls');
          if (e.kept != null) { add('keeps'); add('keep_' + (R(e.kept) > 10 || R(e.kept) === 1 ? L.say(e.kept) : 'number')); if (aces.length) { add(e.armed ? 'keepWithArmed' : 'keepWithFresh'); if (R(e.kept) !== 1) add('aceNotKept'); if (e.used.some(function (c) { return R(c) === 13; })) add('aceAndKing'); } }
        }
        if (e.t === 'laid' && i) ms += 450;
        if (e.t === 'joker') { add(e.second ? 'joker2' : 'joker1'); add('burntAces', e.second ? 0 : e.aces); ms += 4000; asleep = nk > 0; }
        if (e.t === 'court') { add('courts'); add('taxed', e.paid.length); add('silverTax', e.paid.reduce(function (n, q) { return n + q[1]; }, 0) / T.ante); ms += e.paid.length ? 1900 : 1300; }
        if (e.t === 'turn') lastCan = lastCan || L.tools(null).legal(L.view(S, i)).length > 0; if (e.t === 'hit') struck = true;
        if (e.t === 'pot') {
          var two = L.alive(S).length === 2; if (two) { add('duelRounds'); if (e.win == null) add('duelCarry'); } if (!struck) { add('quiet'); if (two) add('duelQuiet'); if (!lastCan) add('quietNoChoice'); still++; if (still === 3) add('still3'); } else still = 0; struck = lastCan = false; drought = e.win == null ? drought + 1 : 0; long = Math.max(long, drought);
          ms += e.win == null ? 1300 : 2100; if (e.win == null) { carried++; add(e.kings > 1 ? 'carryMany' : 'carryNone'); } else { add(e.joker ? 'potJoker' : 'potKing'); add('potSize', e.pot / T.ante); var o = L.order(S); if (o[o.length - 1] === e.win) add('potLast'); if (e.win === S.lead) add('potLead'); add('wait_' + Math.min(carried, 6)); carried = 0; }
          if (e.claim != null) { add('claims'); if (e.joker) { add('claimPaid'); if (woke) add('claimWokePaid'); } }
        }
        if (e.t === 'out') { add('outs'); if (S.round <= 6) add('early'); if (!e.i) outAt = S.round; } if (e.t === 'up') { add('ups'); ms += 1700; }
      } });
    lens.push(S.round); if (long >= 5) add('long5'); if (drought >= 3) add('starved'); add('games'); add('ms', ms); add('stuckGames', stuck.some(Boolean) ? 1 : 0); add('stuckMe', stuck[0]); if (S.end.win === 0) add('won'); if (S.end.win == null) add('nobody'); add('back', S.P[0].silver / (T.ante * L.BUY)); if (outAt != null) { add('meOut'); add('meOutAt', outAt); } add('endCarried', (S.end.pot || 0) / T.ante);
  }
  delete N.cur; self.postMessage({ t: d.t, N: N, lens: lens });
};
"""


async def measure(rules, guests, tables, games, player, house, browsers=6):
    from playwright.async_api import async_playwright
    spec = importlib.util.spec_from_file_location('eyesharvest', os.path.join(HERE, 'eyes-harvest.py')); EH = importlib.util.module_from_spec(spec); spec.loader.exec_module(EH)
    step = max(1, games // 5); jobs = [{'t': t, 'from': a, 'to': min(games, a + step), 'player': player, 'house': house} for a in range(0, games, step) for t in tables]; out = {t: {'N': {}, 'lens': []} for t in tables}
    async with async_playwright() as p:
        br = await EH.launch(p); pg = await br.new_page(); await pg.set_content('<!DOCTYPE html><body></body>')
        res = await pg.evaluate("""async ([src, jobs, n]) => { var u = URL.createObjectURL(new Blob([src], { type: 'text/javascript' })), out = [], q = jobs.slice();
          await Promise.all(Array.from({ length: n }, async function () { while (q.length) { var j = q.shift(); out.push(await new Promise(function (ok) { var w = new Worker(u); w.onmessage = function (m) { w.terminate(); ok(m.data); }; w.onerror = function (e) { w.terminate(); ok({ error: e.message, t: j.t }); }; w.postMessage(j); })); } })); return out; }""", [guests + '\n' + rules + '\n' + WORK, jobs, browsers])
        await br.close()
    for r in res:
        if r.get('error'): raise SystemExit('table %s broke: %s' % (r['t'], r['error']))
        o = out[r['t']]; o['lens'] += r['lens']
        for k, v in r['N'].items(): o['N'][k] = o['N'].get(k, 0) + v
    return out


ROWS = [ # (what, how)
    ('you win, %', lambda n, l: 100 * n('won') / n('games')), ('silver back, % of the buy-in', lambda n, l: 100 * n('back') / n('games')),
    ('rounds, the middle game', lambda n, l: l[len(l) // 2]), ('rounds, one game in ten longer than', lambda n, l: l[int(len(l) * .9)]), ('minutes of showing, no thinking, Steady', lambda n, l: n('ms') / n('games') / 60000), ('you go out in round', lambda n, l: n('meOutAt') / max(1, n('meOut'))),
    ('somebody out by round 6, a game', lambda n, l: n('early') / n('games')), ('rounds nobody takes, %', lambda n, l: 100 * (n('carryNone') + n('carryMany')) / n('rounds')), ('  no king out, %', lambda n, l: 100 * n('carryNone') / n('rounds')), ('  two kings or more, %', lambda n, l: 100 * n('carryMany') / n('rounds')),
    ('games with 5 rounds running and no pot taken, %', lambda n, l: 100 * n('long5') / n('games')), ('games that END on 3 or more such rounds, %', lambda n, l: 100 * n('starved') / n('games')), ('rounds with no attack at all, %', lambda n, l: 100 * n('quiet') / n('rounds')), ('  where nobody could have, %', lambda n, l: 100 * n('quietNoChoice') / max(1, n('quiet'))), ('games with 3 of them running, %', lambda n, l: 100 * n('still3') / n('games')),
    ('rounds with two left, a game', lambda n, l: n('duelRounds') / n('games')), ('  nobody takes, %', lambda n, l: 100 * n('duelCarry') / max(1, n('duelRounds'))), ('  no attack at all, %', lambda n, l: 100 * n('duelQuiet') / max(1, n('duelRounds'))),
    ('pots won by the last to act, %', lambda n, l: 100 * n('potLast') / max(1, n('potKing') + n('potJoker'))), ('pots won by the one who leads, %', lambda n, l: 100 * n('potLead') / max(1, n('potKing') + n('potJoker'))), ('pots a joker takes, %', lambda n, l: 100 * n('potJoker') / max(1, n('potKing') + n('potJoker'))), ('a pot when taken, antes', lambda n, l: n('potSize') / max(1, n('potKing') + n('potJoker'))),
    ('turns opening with no attack possible, %', lambda n, l: 100 * n('noAttack') / n('turns')), ('turns with nothing at all to do, %', lambda n, l: 100 * n('deadTurns') / n('turns')), ('games somebody is stuck 3 rounds, %', lambda n, l: 100 * n('stuckGames') / n('games')), ('games YOU are, %', lambda n, l: 100 * n('stuckMe') / n('games')),
    ('turns opening with a row filled first, %', lambda n, l: 100 * n('open0') / n('turns')), ('  with one, %', lambda n, l: 100 * n('open1') / n('turns')), ('cards standing as a turn opens', lambda n, l: n('standing') / n('turns')), ('attacks a turn', lambda n, l: n('hits') / n('turns')), ('attacks that splash, %', lambda n, l: 100 * n('splash') / max(1, n('hits'))),
    ('courts a game', lambda n, l: n('courts') / n('games')), ('silver in from the tax, % of antes', lambda n, l: 100 * n('silverTax') / n('silverAnte')),
    ('jokers a game', lambda n, l: (n('joker1') + n('joker2')) / n('games')), ('  answered, %', lambda n, l: 100 * n('joker2') / max(1, n('joker1'))), ('  the claim pays, %', lambda n, l: 100 * n('claimPaid') / max(1, n('claims'))), ('  a sleeping claim wakes, a game', lambda n, l: n('claimWakes') / n('games')), ('  and then pays, a game', lambda n, l: n('claimWokePaid') / n('games')),
    ('aces stepping in, a game', lambda n, l: n('aceSteps') / n('games')), ('attacks with an ace, a game', lambda n, l: n('aceAttacks') / n('games')), ('  armed, a game', lambda n, l: n('armedHits') / n('games')), ('aces knocked out, a game', lambda n, l: n('aceFalls') / n('games')),
    ('the queen keeps, a game', lambda n, l: n('keeps') / n('games')), ('  an ace', lambda n, l: n('keep_ace') / n('games')), ('  a king', lambda n, l: n('keep_king') / n('games')), ('  a jack', lambda n, l: n('keep_jack') / n('games')), ('  a number', lambda n, l: n('keep_number') / n('games')), ('  an armed ace beside her spent cards', lambda n, l: n('keepWithArmed') / n('games')), ('  a fresh one', lambda n, l: n('keepWithFresh') / n('games')), ('  an ace there and not the one kept', lambda n, l: n('aceNotKept') / n('games')), ('  an ace and a king both spent', lambda n, l: n('aceAndKing') / n('games')),
    ('gamblers getting up, a game', lambda n, l: n('ups') / n('games')), ('nobody left at the end, %', lambda n, l: 100 * n('nobody') / n('games')), ('a guest\'s move refused, a game', lambda n, l: n('faults') / n('games'))]


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--games', type=int, default=6000); ap.add_argument('--player', default='counter'); ap.add_argument('--alone', action='store_true'); ap.add_argument('--tables', default='0,1,2,3,4'); ap.add_argument('--rules'); ap.add_argument('--json')
    a = ap.parse_args(); read = lambda p: open(p, encoding='utf-8').read(); tables = [int(x) for x in a.tables.split(',')]; t0 = time.time()
    out = asyncio.run(measure(read(a.rules or os.path.join(ROOT, 'deep16', 'cards-rules.js')), read(os.path.join(ROOT, 'deep16', 'cards-guests.js')), tables, a.games, a.player, not a.alone))
    print('%d games a table, the player %s, %s; an even chance is 25%%, luck about %.1f points' % (a.games, a.player, 'the card game by itself' if a.alone else 'in the Hex', 196 * (.1875 / a.games) ** .5)); res = {}
    print('%-42s' % '' + ''.join('%9s' % ('RAIL', 'RED RUG', 'OWNERS', 'PAPA', 'COSMU')[t] for t in tables))
    for name, f in ROWS:
        v = [f(lambda k, o=out[t]: o['N'].get(k, 0), sorted(out[t]['lens'])) for t in tables]; res[name.strip()] = v
        print('%-42s' % name + ''.join('%9s' % (('%.2f' if abs(x) < 10 else '%.1f') % x) for x in v))
    print('(%.0f s)' % (time.time() - t0))
    if a.json: json.dump({'tables': tables, 'games': a.games, 'player': a.player, 'house': not a.alone, 'rows': res}, open(a.json, 'w', encoding='utf-8'), indent=1)


if __name__ == '__main__': main()
