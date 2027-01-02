"""THE STREAMED TABLE's two pages, checked (2027-01-02; deep16/cards-table.html, cards-join.html, cards-stream.js) against the relay's own code on this PC (dev/relay.py).

  python dev/stream-probe.py                    a whole game, quick: a table opened, the host sat from the link it gives, two viewers in by the letters, one bot; every choice made by
                                                the page's own cards and buttons; a dropped line and a refresh in the middle; no hand on the stream. Under a minute. Exit 1 on a FAIL
  python dev/stream-probe.py shots <folder>     the same table at the pace it is played, its pictures kept: to look at"""
import asyncio, functools, http.server, importlib.util, json, os, sys, threading, time
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
if hasattr(sys.stdout, 'reconfigure'): sys.stdout.reconfigure(encoding='utf-8', errors='replace')
def load(n, f):
    s = importlib.util.spec_from_file_location(n, os.path.join(HERE, f)); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
bad = 0
def ok(b, t):
    global bad
    bad += not b; print(('ok    ' if b else 'FAIL  ') + t, flush=True)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self): # (a tab's picture, which a whole Chrome asks any site for and GitHub's did, 2027-01-02: two gates RED there on its 404 and GREEN here, where the headless shell never asks)
        if self.path.split('?')[0] == '/favicon.ico': self.send_response(204); self.end_headers()
        else: super().do_GET()


async def main(shots=None):
    from playwright.async_api import async_playwright
    R, EH = load('relay', 'relay.py'), load('eyesharvest', 'eyes-harvest.py'); errs = []
    http.server.ThreadingHTTPServer.request_queue_size = 64 # (five by default, and a page asks for more at once than that: the rest were refused)
    web = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT)); threading.Thread(target=web.serve_forever, daemon=True).start()
    base = 'http://localhost:%d/' % web.server_address[1]
    async with async_playwright() as p:
        stop, port = await R.up(p, 0, fast=not shots); br = await EH.launch(p); q = '?relay=%d' % port + ('' if shots else '&probe')
        async def page(path, size, ctx=None):
            ctx = ctx or await br.new_context(viewport={'width': size[0], 'height': size[1]}); pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(path[:24] + ' ' + str(e)[:200])); pg.on('console', lambda m: errs.append(path[:24] + ' ' + m.text[:200] + ' ' + str((m.location or {}).get('url', ''))[-80:]) if m.type == 'error' else None)
            pg.heard = []; pg.on('websocket', lambda w: w.on('framereceived', lambda d: pg.heard.append(d if isinstance(d, str) else str(d)))); await pg.goto(base + path); return pg
        async def shot(pg, n):
            if shots: await pg.screenshot(path=os.path.join(shots, n + '.png'))
        try:
            T = await page('deep16/cards-table.html' + q, (1600, 900)); await shot(T, '01-table-closed'); await T.click('#open'); await T.wait_for_selector('#mine')
            m = await T.evaluate("() => JSON.parse(sessionStorage.getItem('kb.table'))"); text = await T.inner_text('#stage'); ok(m['code'] not in text and m['host'] not in text, 'the letters are not on the stream till the host sits, and his own word never is'); await shot(T, '02-table-before-host')
            early = await page('deep16/cards-join.html' + q + '#' + m['code'], (390, 780)); await early.fill('#name', 'Early'); await early.click('#sit'); await early.wait_for_function("() => /host/.test(document.getElementById('why').textContent)"); ok(True, 'a viewer before him is told to wait: ' + await early.inner_text('#why')); await shot(early, '03-join-phone')
            G = await page('deep16/cards-join.html' + q + '#' + m['code'] + '.' + m['host'], (1100, 900)); ok(m['host'] not in G.url, 'the host\'s word is gone from his address bar'); await G.fill('#name', 'Griz'); await G.click('#sit'); await G.wait_for_selector('#start'); await T.wait_for_selector('.code'); text = await T.inner_text('#stage'); ok(m['code'] in text and 'Griz' in text and '/join' in text, 'he sits, and the letters and the address show')
            ok(await T.evaluate("() => JSON.parse(sessionStorage.getItem('kb.table')).host") is None, 'and the table forgets his word')
            wrong = await page('deep16/cards-join.html' + q, (390, 780)); await wrong.fill('#code', 'zzzz'); await wrong.fill('#name', 'Lost'); await wrong.click('#sit'); await wrong.wait_for_function("() => /No table/.test(document.getElementById('why').textContent)", timeout=8000); ok(True, 'four wrong letters: ' + await wrong.inner_text('#why')); await wrong.close()
            await early.click('#sit'); await early.wait_for_selector('#room .chairs'); V = await page('join/' + q + '#' + m['code'].lower(), (1280, 720)); await V.wait_for_selector('#name'); await V.fill('#name', 'Maren'); await V.click('#sit'); await V.wait_for_selector('#room .chairs')
            await G.wait_for_function("() => STREAM.t.seats.filter(Boolean).length === 3"); ok(await V.query_selector('#start') is None and await G.query_selector('#start') is not None, 'the short address works, and only the host can start'); await shot(T, '04-table-letters'); await shot(G, '05-host-room')
            P = {'Griz': G, 'Early': early, 'Maren': V}; await G.click('#start')
            if shots: await show(T, P, shot)
            else: await game(T, P, m)
        except Exception as e: ok(False, 'the check broke: ' + str(e)[:500])
        errs[:] = [e for e in errs if 'WebSocket connection' not in e and 'ERR_NO_BUFFER_SPACE' not in e] # (the four wrong letters: the browser says so itself; and a PC out of sockets with many checks at once. A file that is not there is a 404 and stands)
        ok(not errs, 'no error on any page: %s' % errs[:3]); await br.close(); await stop()
    web.shutdown(); print('stream-probe: ' + ('RED, %d' % bad if bad else 'GREEN')); return 1 if bad else 0


async def game(T, P, m):
    G, E, V = P['Griz'], P['Early'], P['Maren']
    await T.wait_for_function("() => STREAM.t.phase === 'play' && STREAM.t.round >= 1", timeout=20000)
    await V.evaluate("() => STREAM.drop()"); await V.wait_for_timeout(1500); ok(await V.evaluate("() => STREAM.seat === 2") , 'a dropped line comes back to the same chair')
    await E.reload(); await E.wait_for_function("() => STREAM.seat === 1", timeout=8000); ok(True, 'and so does a refreshed window')
    await T.reload()
    for pg in (T, G, E, V): await pg.wait_for_function("() => STREAM.t && STREAM.t.phase === 'over'", timeout=60000)
    last = await T.evaluate("() => STREAM.t.last"); ok(last['rounds'] >= 3, 'a whole game by the pages\' own cards and buttons: %s' % last)
    bads = [await pg.evaluate("() => window.PROBE_ERR || []") for pg in (G, E, V)]; ok(not any(bads), 'every choice was there to be clicked: %s' % [b[:2] for b in bads])
    said = [sum('"ask":{' in x for x in pg.heard) for pg in (G, E, V)]; ok(min(said) > 2, 'each window was asked for itself: %s' % said)
    fits = [await pg.evaluate(FITS) for pg in (E, V)]; ok(all(fits), 'the buttons stand on the screen, a phone\'s and a small laptop\'s: %s' % fits)
    ok(len(T.heard) > 20 and not any('"t":"hand"' in x or '"view"' in x or m['host'] in x for x in T.heard), 'the window on the stream was sent no hand, %d messages' % len(T.heard))
    def own(pg, n): return all(json.loads(x)['seat'] == n for x in pg.heard if '"t":"hand"' in x)
    ok(own(G, 0) and own(E, 1) and own(V, 2), 'and each player\'s window only its own')
    ok('clears the table' in await T.inner_text('#front') or 'the house takes' in await T.inner_text('#front'), 'the table says who won, and the letters are up for the next'); ok('next game' in await G.inner_text('#start'), 'and the host may start the next')
    hl = await V.evaluate(HOLDS); ok(hl == HELD, 'the button is on whoever went first; the only king lights up, goes dark as I lay mine and before I settle it, and comes back as I take it back: %s' % hl)
    # removed: the chair goes, and the window says so
    G.on('dialog', lambda d: asyncio.ensure_future(d.accept())); await G.click('.chairs li:nth-child(2) button:has-text("Remove")'); await E.wait_for_function("() => /given your chair away/.test(document.getElementById('why').textContent)", timeout=5000); await G.wait_for_function("() => STREAM.t.seats[1] === null", timeout=5000); ok(True, 'a chair taken away: ' + await E.inner_text('#why'))


# a made table on a player's own page: Griz holds the only king; then a row laid and unlaid by the hand's own buttons
HELD = {'button': [2], 'start': [[1], 1], 'mine': [[], 0], 'back': [[1], 1], 'alone': [[0], 1], 'say': 'As it stands, you take the pot.'}
HOLDS = """async () => { var C = STREAM.C, L = LoneKing, g = document.getElementById('game'), f = document.getElementById('front'), o = {}; g.hidden = false; f.hidden = true;
  var S = L.deal([0, 1, 2, 3].map(function (i) { return { id: 's' + i, name: 'P' + i }; }), 1, 5); S.dealt = true; S.round = 3; S.lead = 2; [[2, 3, 4, null], [13, 5, 6, 7], [2, 3, 4, 5], [8, 9, 6, 7]].forEach(function (r, i) { S.P[i].front = r; S.P[i].born = [1, 1, 1, 1]; }); S.P[0].hand = [13 + 16, 6, 8, 9]; S.turn = { i: 0, tapped: [], queen: false }; C.S = S; C.seats(); C.draw();
  var seats = [document.querySelector('.seat.mine')].concat([].slice.call(document.querySelectorAll('.rivals .seat'))), lit = function () { return [seats.map(function (s, i) { return s.classList.contains('takes') ? i : -1; }).filter(function (i) { return i >= 0; }), document.querySelectorAll('.card.takes').length]; };
  o.button = seats.map(function (s, i) { return s.querySelector('.puck').hidden ? -1 : i; }).filter(function (i) { return i >= 0; }); o.start = lit(); C.ask('lay'); var king = function () { return [].filter.call(document.querySelectorAll('#hand button.card'), function (b) { return /^king/.test(b.getAttribute('aria-label')); })[0]; };
  king().click(); o.mine = lit(); document.querySelector('.me .row button.card').click(); o.back = lit(); S.P[1].front[0] = 10; C.draw(); king().click(); o.alone = lit(); o.say = document.getElementById('own').textContent.split('.')[0] + '.'; C.off(); g.hidden = true; f.hidden = false; return o; }"""

# (the table as a player sees it, laid out again after the game: where its buttons end against where the screen does)
FITS = """() => { var g = document.getElementById('game'), f = document.getElementById('front'), a = document.getElementById('acts'), b = document.createElement('button'); g.hidden = false; f.hidden = true; b.textContent = 'End my turn'; a.appendChild(b); document.getElementById('clock').textContent = '45 seconds left'; scrollTo(0, innerWidth <= 700 ? g.offsetTop : 0);
  var low = b.getBoundingClientRect().bottom, fits = low <= innerHeight; b.remove(); g.hidden = true; f.hidden = false; return fits; }"""


# by the page's own buttons, but at a person's pace: what a house gambler would do from that window's own view
HAND = """() => { if (window.AUTO) return; window.AUTO = setInterval(function () { var C = STREAM.C, m = C && C.mode; if (!m || window.HOLD) return; var g = LoneKing.gambler('counter'), v = m.kind === 'joker' || g.ask(m.kind, 0, C.S), ok = m.ok; C.off(); ok(v == null ? null : v); }, 900); }"""


async def show(T, P, shot):
    G, E, V = P['Griz'], P['Early'], P['Maren']
    await G.wait_for_timeout(500); seen = set()
    for pg in (G, E, V): await pg.evaluate(HAND)
    end, n = time.monotonic() + 60, 0
    while time.monotonic() < end and n < 40:
        cam = await T.evaluate("() => (document.getElementById('cam').dataset.at || '')"); kind = cam.split(':')[0]; key = cam if kind == 'turn' else kind
        if kind and key not in seen or n == 0 and kind: seen.add(key); await T.wait_for_timeout(1500 if kind == 'joker' else 650); await shot(T, '1%d-table-%s' % (n, key.replace(':', ''))); n += 1
        if kind == 'joker' and 'under' not in seen: seen.add('under'); await T.wait_for_timeout(2200); await shot(T, '19-table-joker-under')
        for w, pg in (('host', G), ('phone', E), ('laptop', V)):
            k = await pg.evaluate("() => STREAM.C.mode && STREAM.C.mode.kind")
            if k and (w, k) not in seen: seen.add((w, k)); await pg.evaluate("() => { window.HOLD = 1; }"); await pg.wait_for_timeout(200); await shot(pg, '2-%s-%s' % (w, k)); await pg.evaluate("() => { window.HOLD = 0; }")
        if 'lit' not in seen and await T.evaluate("() => !!document.querySelector('.card.takes')"): seen.add('lit'); await shot(T, '31-table-lit')
        if await T.evaluate("() => STREAM.t.phase") == 'over': break
        await T.wait_for_timeout(120)
    await T.wait_for_timeout(300); await shot(T, '30-table-last'); lag = await T.evaluate("() => STREAM.behind"); ok(lag < 4, 'the table keeps up with the relay: %d behind' % lag); ok(True, 'pictures: %s' % sorted(map(str, seen)))
    over = await T.evaluate("() => { var v = document.getElementById('view').getBoundingClientRect(); return [document.documentElement.scrollWidth <= innerWidth, v.width]; }"); ok(over[0], 'the stage fits the window')


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['shots']: os.makedirs(a[1], exist_ok=True)
    sys.exit(asyncio.run(main(a[1] if a[:1] == ['shots'] else None)))
