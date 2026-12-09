"""THE LOADING CHECK, probed (11-18; RULED, Griz: "2 - lean", on his "D.hours.canWait is not a function" -- a page half loaded while Pages swapped in a ship,
and his "didn't finish loading makes sense"; the second game's house lane, its 11-18 entries). deep16/index.html's inline check (window.D16LOAD) says
"the game did not finish loading -- reload" in place of a broken game when a script did not load, broke as it loaded, or the page is older than the
game it fetched. This opens the real page, served over http, in the benches' headless browser:
  GREEN -- the doors (the front, the Pocket DM, the gallery, the shows, the cards, THE WORLD) load with D16LOAD.state 'ok' and no card;
  RED, three ways it must catch -- js/hours.js withheld, js/hours.js broken as it loads, and the page served with an old stamp while the game is new.
Run from PowerShell: python dev/loadcheck-probe.py -- prints ok or FAIL lines, exits 1 on a FAIL (the quick gate runs it: dev/check.py QUICK_SCRIPTS).
"""
import asyncio, os, re, sys, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
_spec = importlib.util.spec_from_file_location('eyesharvest', os.path.join(HERE, 'eyes-harvest.py')); EH = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(EH)

WORDS = 'the game did not finish loading -- reload'
DOORS = ['deep16/', 'deep16/?pocket', 'deep16/?gallery', 'deep16/?skyshow', 'deep16/?wetshow&beat=cradle', 'deep16/?show=grick', 'deep16/?cards', 'deep16/?world']
STATE = "() => { var L = window.D16LOAD, d = document.getElementById('loadcheck'); return { state: L ? L.state : 'none', bad: L ? L.bad : [], card: d ? d.innerText : '' }; }"
bad = []
def ok(c, what):
    print(('ok   ' if c else 'FAIL ') + what, flush=True)
    if not c: bad.append(what)

async def look(br, base, url, route=None):
    pg = await br.new_page(viewport={'width': 960, 'height': 540})
    try:
        if route: await route(pg)
        await pg.goto(base + url, wait_until='load', timeout=60000)
        r = {'state': 'none'}
        for _ in range(40):
            r = await pg.evaluate(STATE)
            if r['state'] != 'loading': break
            await pg.wait_for_timeout(250)
        if r['state'] == 'ok': await pg.wait_for_timeout(600); r = await pg.evaluate(STATE) # (and nothing turns it after)
        return r
    except Exception as e:
        return {'state': 'err', 'bad': [str(e)[:200]], 'card': ''}
    finally: await pg.close()

async def main():
    from playwright.async_api import async_playwright
    httpd, base = EH.serve()
    try:
        async with async_playwright() as p:
            br = await EH.launch(p)
            for u in DOORS:
                r = await look(br, base, u)
                for _ in range(2): # (twice more since 11-21: one retry was not enough in a gate that ran 19 minutes beside three seats' benches -- ?gallery lacked three stage files, GREEN alone)
                    if r['state'] == 'ok': break
                    await asyncio.sleep(3); r = await look(br, base, u) # (once more: under the full gate's load the probe's own little server can drop a file -- the check was right to say so, the page did lack it -- 11-18, js/madeshow.js on ?pocket)
                ok(r['state'] == 'ok' and not r['card'], 'GREEN %-28s %s%s' % (u, r['state'], '' if not r['bad'] else ': ' + '; '.join(r['bad'])[:200]))
            async def withhold(pg): await pg.route(re.compile(r'/deep16/js/hours\.js'), lambda rt: asyncio.ensure_future(rt.abort()))
            async def broken(pg): await pg.route(re.compile(r'/deep16/js/hours\.js'), lambda rt: asyncio.ensure_future(rt.fulfill(status=200, content_type='application/javascript', body='(function () { var H = ;')))
            page = open(os.path.join(ROOT, 'deep16', 'index.html'), encoding='utf-8').read()
            old = re.sub(r'(js/hours\.js\?v=)[0-9a-f]+', r'\g<1>0123456789', page)
            async def stale(pg):
                n = [0]
                def serve_old(rt):
                    n[0] += 1 # (the first ask is the page the browser kept; the check's own fetch gets the game as it is now)
                    asyncio.ensure_future(rt.fulfill(status=200, content_type='text/html', body=old) if n[0] == 1 else rt.continue_())
                await pg.route(re.compile(r'/deep16/(\?[^/]*)?$'), serve_old)
            for what, rt, url, needs in (('js/hours.js withheld', withhold, 'deep16/?pocket', 'js/hours.js did not load'),
                                         ('js/hours.js broken as it loads', broken, 'deep16/?skyshow', 'js/hours.js broke as it loaded'),
                                         ('the page older than the game', stale, 'deep16/?gallery', 'this page is older than the game')):
                for _ in range(3): # (up to twice more, 11-21, Griz: "Yes, build it": under the full gate's load the probe's own little server drops other files too, and the page then names four it was never asked to lose and not the one staged -- RED three times on 11-20 inside the gate, GREEN alone each time. A real fault fails all three.)
                    r = await look(br, base, url, rt)
                    if r['state'] == 'bad' and WORDS in r['card'] and any(needs in b for b in r['bad']): break
                ok(r['state'] == 'bad' and WORDS in r['card'] and any(needs in b for b in r['bad']), 'RED   %-32s %s: %s' % (what, r['state'], ('; '.join(b.split(':')[0] for b in r['bad']) or r['card'])[:200])) # (the throw's own words left out: they carry "Error", which dev/check.py reads as RED -- as dev/loaderr-probe.py)
            # THE CARD'S WAY BACK (the card seat of 12-08, its runner BC -- eyes-loadfail-1118's "Does RELOAD bring the page back?", cut as mechanical; Griz: "1 - make the benches if
            # that's the best way to confirm function"): on deep16/?loadfail, the card up, its RELOAD button, Enter, r and R each reload the page -- a navigation, the page's own
            # mark gone after it, and the card up again on the new page
            async def reload_by(how):
                pg = await br.new_page(viewport={'width': 960, 'height': 540})
                try:
                    await pg.goto(base + 'deep16/?loadfail', wait_until='load', timeout=60000)
                    for _ in range(40):
                        if (await pg.evaluate(STATE))['state'] != 'loading': break
                        await pg.wait_for_timeout(250)
                    r0 = await pg.evaluate(STATE)
                    if r0['state'] != 'bad' or WORDS not in r0['card']: return 'no card (%s)' % r0['state']
                    await pg.evaluate('() => { window.__beforeReload = 1; }')
                    try:
                        async with pg.expect_navigation(timeout=8000):
                            if how == 'RELOAD': await pg.click('#loadcheck button')
                            else: await pg.keyboard.press(how)
                    except Exception: return 'no navigation'
                    for _ in range(40):
                        if (await pg.evaluate(STATE))['state'] != 'loading': break
                        await pg.wait_for_timeout(250)
                    r1 = await pg.evaluate(STATE); kept = await pg.evaluate('() => !!window.__beforeReload')
                    return 'reloaded' if not kept and r1['state'] == 'bad' and WORDS in r1['card'] and '?loadfail' in pg.url else 'navigated, but mark kept %s, %s' % (kept, r1['state'])
                except Exception as e: return 'err ' + str(e)[:120]
                finally: await pg.close()
            for how in ('RELOAD', 'Enter', 'r', 'R'):
                got = await reload_by(how)
                ok(got == 'reloaded', 'deep16/?loadfail: %-6s on the card -> %s' % (how if how != 'RELOAD' else 'RELOAD (the button)', got))
            await br.close()
    finally: httpd.shutdown()

asyncio.run(main())
print('LOADCHECK %s (%d failed)' % ('GREEN' if not bad else 'RED', len(bad)))
sys.exit(1 if bad else 0)
