"""LONE KING, the card game by itself, checked (2026-12-24; deep16/cards.html, its rules deep16/cards-rules.js): each rule on a made table and sixty whole
games at each of the four (dev/cards-rules-checks.js), then the page plays the first table and the last to an end through its own cards and buttons
(cards.html?probe=<table>). Run alone: python dev/cards-probe.py -- ok or FAIL lines, exit 1 on a FAIL. It reads and writes no save."""
import asyncio, html as H, importlib.util, json, os, re, shutil, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import bench16

bad = 0


def ok(b, t):
    global bad
    bad += 0 if b else 1
    print(('ok    ' if b else 'FAIL  ') + t)


def dom(path, query=''):
    prof = tempfile.mkdtemp(prefix='cards-probe-')
    try:
        p = subprocess.run([bench16.EDGE, '--headless=new', '--disable-gpu', '--no-first-run', '--allow-file-access-from-files'] + bench16.EXTRA +
                           ['--user-data-dir=' + prof, '--virtual-time-budget=300000', '--dump-dom', 'file:///' + path.replace('\\', '/').lstrip('/') + query], capture_output=True, timeout=180)
        return p.stdout.decode('utf-8', 'replace')
    finally:
        shutil.rmtree(prof, ignore_errors=True)


def found(text):
    m = re.search(r'<pre id="probe">(.*?)</pre>', text, re.S)
    return json.loads(H.unescape(m.group(1))) if m else None


async def hexfloor(br, base):
    """The same game as a felt table in the Hex (12-25, js/felt.js, cards.html?host): E at the Rail, a chair taken, a table played by keys and buttons, the silver to the coin."""
    out, errs = [], []
    pg = await (await br.new_context(viewport={'width': 1280, 'height': 720})).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.goto(base + 'deep16/?roam=hex&floor=2&silver=30'); await pg.wait_for_function("window.D16 && D16.roam && D16.roam.def && D16.roam.def.hexIn === 2", timeout=40000)
    # the chair's own words, FT.sit stepped by hand with a stand-in for the page
    said = json.loads(await pg.evaluate("""() => { var D = D16, F = D.felt, B = D.scenes.find(function (s) { return s.roam; }), R0 = B.roam, G = F.Game, day = D.hours.day, h0 = D.hours.clockAt(B) || 12, o = {}, T = F.TABLES, res = null, made = 0;
      var run = function (T, ans, silver) { R0.silver = silver; B.cards = []; var g = F.sit(B, T), v, st, ask = null, n = 0; while (n++ < 90) { st = g.next(v); v = undefined; if (st.done) break; if (st.value && st.value.prompt) { ask = st.value.prompt; v = ans; } } return { silver: R0.silver, said: (B.cards || []).map(function (c) { return c.lines.join(' '); }).join(' '), ask: ask && ask.opts.map(function (q) { return q.label; }) }; };
      F.Game = function () { this.done = false; this.kind = 'stub'; made++; var g = this; this.update = function () {}; this.enter = function () { g.res = res; g.done = true; D.pop(); }; };
      o.felts = T.map(function (T, i) { var q = F.squares(i), id = q.length ? D.roam.def.src8.triggers.filter(function (t) { return t.rect[0] === q[0][0] && t.rect[1] === q[0][1]; }).map(function (t) { return t.id; })[0] : null; return id; });
      o.short = run(T[1], 0, 39); o.shortMade = made; res = { silver: 55, won: true }; o.won = run(T[2], 0, 30); o.flag = R0.flags['hex:cards0']; o.hour = D.hours.clockAt(B) - h0;
      res = { silver: 0, won: false }; o.lost = run(T[2], 1, 20); res = null; o.broke = run(T[2], 0, 30); o.no = run(T[2], -1, 30);
      res = { silver: 10, won: false }; o.papa = run(T[5], 0, 400); o.papa2 = run(T[5], 0, 400); D.hours.day = function () { return day() + 1; }; o.papa3 = run(T[5], 0, 400); D.hours.day = day;
      R0.flags['hex:papaDay'] = 0; D.counter.testRenown = 0; res = { silver: 900, won: true }; o.high = run(T[5], 0, 400); R0.flags['hex:papaDay'] = 0; o.high2 = run(T[5], 0, 400); o.ren = [D.counter.testRenown, D.counter.title(D.counter.state(B), 1)];
      F.Game = G; var g = new G(T[2], R0.members[0], 0); D.push(g); g.end({ silver: 5000, won: true }); o.cap = g.res; g = new G(T[2], R0.members[0], 0); D.push(g); window.postMessage({ type: 'lk:done', silver: 70 }, '*'); o.pend = 1; window.FAKE = g; return JSON.stringify(o); }"""))
    await pg.wait_for_timeout(120); fake = await pg.evaluate("() => { var g = window.FAKE, was = g.done; g.t = 1e9; g.up = false; g.update(); return { was: was, done: g.done, res: g.res, frames: document.querySelectorAll('iframe').length }; }")
    out.append((said['felts'] == ['felt:2', 'felt:1', 'felt:0', 'felt:4', 'talk:vairseat', 'felt:3'], 'the Hex: five felts seat you, the sixth, by Vair\'s empty chair, seats nobody: %s' % said['felts']))
    out.append(('costs 40' in said['short']['said'] and 'has 39' in said['short']['said'] and said['short']['silver'] == 39 and said['shortMade'] == 0 and said['short']['ask'] is None, 'a short purse is told the price and nobody sits: ' + said['short']['said']))
    out.append((said['won']['silver'] == 65 and said['flag'] == 1 and said['hour'] == 1 and said['lost']['silver'] == 0 and len(said['won']['ask']) == 5, 'the buy-in out, what comes back in, an hour gone: 30 to 65 won, 20 to 0 lost; ' + said['won']['said']))
    out.append((said['broke']['silver'] == 30 and said['no']['silver'] == 30, 'a table that never opens gives the silver back, and NOT NOW costs nothing'))
    out.append((said['papa']['silver'] == 10 and said['papa2']['silver'] == 400 and 'tomorrow' in said['papa2']['said'] and said['papa3']['silver'] == 10, 'Papa plays once a day, and again the day after: ' + said['papa2']['said']))
    out.append(('High Roller' in said['high']['said'] and 'High Roller' not in said['high2']['said'] and said['ren'][0] == 1 and said['ren'][1].endswith(', High Roller'), 'Papa\'s table beaten: a point of renown and the name, once: %s | %s' % (said['ren'], said['high']['said'][-160:])))
    out.append((said['cap'] == {'silver': 80, 'won': True} and fake == {'was': False, 'done': True, 'res': None, 'frames': 0}, 'never more back than four chairs brought, no word heard but the table\'s own, a silent page closed: %s %s' % (said['cap'], fake)))
    # and for real: up to the Rail, E, a chair, the four laid by keys alone, then out at the first pot taken
    await pg.evaluate("() => { var B = D16.scenes.find(function (s) { return s.roam; }), t = B.roam.token; B.roam.silver = 30; B.cards = []; t.x = 7; t.y = 5; B.roam.fw = [1, 0]; }"); await pg.wait_for_timeout(300)
    await pg.keyboard.press('KeyE'); await pg.wait_for_timeout(500); await pg.keyboard.press('Digit3'); await pg.wait_for_timeout(200)
    if not await pg.query_selector('iframe'): await pg.keyboard.press('KeyE')
    f = await (await pg.wait_for_selector('iframe', timeout=9000)).content_frame(); await f.wait_for_selector('#go'); await f.evaluate("() => { CARDS.st.fast = true; CARDS.st.sound = false; }")
    lawful = await f.evaluate("() => CARDS.S.P[0].hand.filter(function (c) { return [1, 14].indexOf(LoneKing.rank(c)) < 0; }).length")
    await pg.keyboard.press('ArrowDown')
    for _ in range(4): await pg.keyboard.press('KeyE'); await pg.wait_for_timeout(60)
    laid = await f.evaluate("() => [document.querySelectorAll('.me .row .card').length, !document.getElementById('go').disabled]"); await pg.keyboard.press('KeyE'); await pg.wait_for_timeout(100)
    went = await f.evaluate("() => CARDS.S.P[0].front.filter(function (c) { return c != null; }).length")
    out.append((laid[1] and went == min(4, lawful), 'the arrows and E alone lay the opening row: %s of %s, the button lit %s' % (went, min(4, lawful), laid[1])))
    host = json.loads(await f.evaluate("() => JSON.stringify({ house: CARDS.S.house, purse: document.getElementById('purse').textContent, who: document.querySelector('.me .who').textContent })"))
    await f.evaluate("() => { document.querySelector('#leave button').click(); }"); end = None
    for _ in range(600):
        end = await f.evaluate("""() => { var d = document.getElementById('dlg'), S = CARDS.S; if (d.open) return { text: d.innerText, back: S.P[0].silver, taken: S.taken, out: S.P[0].out, ls: localStorage.getItem('deep16.loneking.v1') };
          var g = document.getElementById('go'), a = document.getElementById('acts'); if (!g) return null; if (/Lay these|Done/.test(a.textContent)) { for (var n = 0; n < 5 && document.getElementById('go').disabled; n++) { var q = document.querySelectorAll('#hand button.card'); if (!q.length) break; q[q.length - 1].click(); } document.getElementById('go').click(); }
          else if (/Hold it/.test(a.textContent)) a.children[1].click(); else g.click(); return null; }""")
        if end: break
        await pg.wait_for_timeout(60)
    if end: await pg.keyboard.press('KeyE'); await pg.wait_for_timeout(400)
    after = json.loads(await pg.evaluate("() => JSON.stringify({ silver: D16.scenes.find(function (s) { return s.roam; }).roam.silver, frames: document.querySelectorAll('iframe').length })"))
    out.append((bool(end) and (end['taken'] or end['out']) and after == {'silver': 10 + end['back'], 'frames': 0} and end['ls'] is None and host['house'] == {'rake': 0.05, 'up': [1, 2, 3]} and '10 silver' in host['purse'], 'a real game over the floor, left when a pot was taken: 30, 10 while sitting, %s back, %s after; the card game\'s own save untouched' % (end and end['back'], after['silver'])))
    out.append((not errs, 'no errors on the floor or at the table: %s' % errs)); return out


async def workshop():
    from playwright.async_api import async_playwright
    spec = importlib.util.spec_from_file_location('eyesharvest', os.path.join(HERE, 'eyes-harvest.py')); EH = importlib.util.module_from_spec(spec); spec.loader.exec_module(EH)
    httpd, base = EH.serve(); errs = []
    try:
        async with async_playwright() as p:
            br = await EH.launch(p)
            async def page(q):
                pg = await (await br.new_context()).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
                await pg.goto(base + 'deep16/' + q); await pg.wait_for_selector('#probe', state='attached', timeout=90000); return json.loads(await pg.text_content('#probe'))
            async def phone(w, h): # (a phone's table at the first lay, scrolled to its top, half down and its end: the buttons under the hand each time, never over it)
                pg = await (await br.new_context(viewport={'width': w, 'height': h})).new_page(); await pg.goto(base + 'deep16/cards.html'); await pg.click('#sit0'); await pg.wait_for_selector('#go'); worst = -999
                for y in (0, 0.5, 1): worst = max(worst, await pg.evaluate("(y) => { scrollTo(0, y * document.documentElement.scrollHeight); var q = function (s) { return document.querySelector(s).getBoundingClientRect(); }; return Math.round(q('#hand').bottom - q('#acts').top); }", y))
                return worst
            r = list(await asyncio.gather(page('cards-bots.html?probe'), page('cards.html?probe#watch'), hexfloor(br, base))); hx = r.pop(); laps = [await phone(*s) for s in ((375, 330), (375, 560), (375, 695), (412, 800))]; await br.close(); r[0]['laps'] = laps
            return r + [errs, hx]
    except Exception as e:
        return [{'said': str(e)[:200]}, {}, [str(e)[:200]], [(False, 'the Hex table: ' + str(e)[:300])]]
    finally:
        httpd.shutdown()


def main():
    d = tempfile.mkdtemp(prefix='cards-page-')
    try:
        src = [open(os.path.join(ROOT, *p), encoding='utf-8').read() for p in (('deep16', 'cards-guests.js'), ('deep16', 'cards-rules.js'), ('dev', 'cards-rules-checks.js'))]
        page = os.path.join(d, 'c.html')
        with open(page, 'w', encoding='utf-8') as f:
            f.write('<!DOCTYPE html><meta charset="utf-8"><body><script>' + src[0] + '</script><script>' + src[1] + '</script><script>' + src[2] + '</script><script>cardChecks(LoneKing).catch(function (e) { return ["FAIL  " + e.stack]; })'
                    '.then(function (r) { var p = document.createElement("pre"); p.id = "probe"; p.textContent = JSON.stringify(r); document.body.appendChild(p); });</script>')
        r = found(dom(page))
    finally:
        shutil.rmtree(d, ignore_errors=True)
    if r is None: ok(False, 'no result from the rules\' checks')
    for line in r or []: ok(line.startswith('ok'), line[6:])
    sys.path.insert(0, os.path.join(ROOT, 'tools')); stamp = __import__('importlib').import_module('deep16-build').stamp_hash
    tags = re.findall(r'<script src="([^"?]+)\?v=([0-9a-f]+)"', open(os.path.join(ROOT, 'deep16', 'cards.html'), encoding='utf-8').read() + open(os.path.join(ROOT, 'deep16', 'cards-bots.html'), encoding='utf-8').read())
    ok(len(tags) == 5 and all(stamp(os.path.join(ROOT, 'deep16', s)) == v for s, v in tags), 'the two pages\' scripts stamped with their own bytes (else run tools/deep16-build.py): %s' % tags)
    for t in (0, 3, 4):
        r = found(dom(os.path.join(ROOT, 'deep16', 'cards.html'), '?probe=%d' % t))
        ok(bool(r) and not r['errs'], 'the page plays table %d to an end by its own buttons: %s' % (t + 1, r if r else 'no result'))
        if r: ok(r['open'] == (2 if t == 0 and r['won'] else 1), 'a table opens only when the one before it is won')
    # the bot workshop (cards-bots.html), over http and in real time: its games run in workers, which the fast clock of --dump-dom does not wait for. The starter's games; a bot
    # that throws, one that answers nonsense and one that does not parse, each a fault and the games played on; one that never ends, stopped; and four watched at the table
    got = asyncio.run(workshop()); s, f = got[0].get('starter'), got[0].get('four')
    ok(bool(s) and s['done'] == 200 and not s['faults'] and s['wins'][0] > 36, 'the workshop: the starter bot plays 200 games without a fault and holds its own: %s' % (s and s['wins']))
    ok(bool(f) and f['done'] == 100 and f['count'][0] > 0 and f['count'][1] > 0 and f['count'][2] == 0 and f['count'][3] == 1, 'four scripted seats, one throwing, one talking nonsense, one that does not parse: the games go on, the faults named: %s' % (f and f['count']))
    ok('never ends' in (got[0].get('said') or ''), 'a bot that never ends is stopped: %s' % got[0].get('said'))
    ok(not any(got[1].get('slow', [True])) and got[1].get('rounds', 0) > 3, 'four bots watched at the table to an end: %s' % got[1])
    ok(bool(got[0].get('laps')) and max(got[0]['laps']) <= 0, 'on a phone, however the page is scrolled or short, the buttons never stand over the hand: %s' % got[0].get('laps'))
    ok(not got[2], 'no error on either page: %s' % got[2])
    for good, what in got[3]: ok(good, what)
    print('cards-probe: ' + ('RED, %d' % bad if bad else 'GREEN'))
    sys.exit(1 if bad else 0)


if __name__ == '__main__': main()
