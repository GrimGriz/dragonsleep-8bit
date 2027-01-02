"""KNAVES AND BLADES, the card game by itself, checked (2026-12-24; deep16/cards.html, its rules deep16/cards-rules.js): each rule on a made table and sixty whole
games at each of the four (dev/cards-rules-checks.js), then the page plays the first table and the last to an end through its own cards and buttons
(cards.html?probe=<table>). Run alone: python dev/cards-probe.py -- ok or FAIL lines, exit 1 on a FAIL. It reads and writes no save."""
from concurrent.futures import ThreadPoolExecutor
import asyncio, html as H, importlib.util, json, os, re, shutil, subprocess, sys, tempfile, time
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
if hasattr(sys.stdout, 'reconfigure'): sys.stdout.reconfigure(encoding='utf-8', errors='replace')  # (a joker's star in a line broke the whole check on a Windows console, 2027-01-02)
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


FLOOR = "window.D16 && D16.roam && D16.roam.def && D16.roam.def.hexIn === 2 && document.readyState === 'complete' && D16.top() && D16.top().roam && D16.top().roam.token && D16.top().roam.mode === 'walk'"


async def press(pg, key, wait=4000):
    """a key on the floor, and sure to be heard. The browser under test can stop passing its keys to one page of the many it holds (2027-01-02: three gates RED on a chair that never asked;
    the floor ran, the felt was in reach, and the same key told to the page from inside sat the party down at once). So: pressed as a hand does, and if the page never heard it, told to it."""
    had = await pg.evaluate("() => { if (window.KEYED == null) { window.KEYED = 0; addEventListener('keydown', function () { KEYED++; }, true); } return KEYED; }"); await pg.keyboard.press(key)
    try: await pg.wait_for_function('(n) => KEYED > n', arg=had, timeout=wait)
    except Exception as e:
        if 'Timeout' not in str(e): raise
        print('      (a key the browser never passed on, %s: told to the page itself)' % key); await pg.evaluate("(k) => { ['keydown', 'keyup'].forEach(function (t) { dispatchEvent(new KeyboardEvent(t, { code: k })); }); }", key)


async def chair(pg):
    """E at the felt, the third of the party into the chair, and the table up: the keys going to it, the hand dealt, the row asked for. Each step waits for the thing itself, and a key
    the floor did not take is pressed again: on fixed waits a slow machine pressed ahead of the table (12-27: gates RED on it, and GREEN alone)."""
    asked = "() => { var q = D16.top().req; return !!(q && q.prompt && /WHO SITS DOWN/.test([].concat(q.prompt.lines).join(' '))); }"
    for key, there in (('KeyE', asked), ('Digit3', "() => !!document.querySelector('iframe')")):
        end = time.monotonic() + 40
        while not await pg.evaluate(there):
            if time.monotonic() > end: raise RuntimeError('the chair: %s pressed for 40 seconds and nothing came of it: %s' % (key, await pg.evaluate("() => JSON.stringify({ top: D16.top().kind || (D16.top().roam ? 'roam ' + D16.top().roam.mode : '?'), asked: D16.top().req && D16.top().req.prompt && D16.top().req.prompt.lines, frames: document.querySelectorAll('iframe').length, at: D16.roam.def && D16.roam.def.key })")))
            if key == 'KeyE': await pg.evaluate("() => { var B = D16.top(); if (B && B.roam && !B.req) { B.roam.path = null; B.roam.token.x = 7; B.roam.token.y = 5; B.roam.fw = [1, 0]; } }")
            await press(pg, key)
            try: await pg.wait_for_function(there, timeout=8000) # (long: a second E on a question that was only slow to come would answer it)
            except Exception as e:
                if 'Timeout' not in str(e): raise
                if key == 'Digit3' and await pg.evaluate("() => !D16.top().req"): await pg.wait_for_selector('iframe', state='attached', timeout=20000)
    f = await (await pg.wait_for_selector('iframe', timeout=20000)).content_frame(); await f.wait_for_selector('#go'); await f.evaluate("() => { CARDS.st.fast = true; CARDS.st.sound = false; }")
    await pg.wait_for_function("() => { var g = D16.top(); return g.kind === 'cards' && g.up && document.activeElement === g.fr; }", timeout=20000)
    await f.wait_for_function("() => /Lay these/.test(document.getElementById('acts').textContent) && document.querySelector('#hand button.card')", timeout=20000); return f


async def hexfloor(br, base):
    """The same game as a felt table in the Hex (12-25, js/felt.js, cards.html?host): E at the Rail, a chair taken, a table played by keys and buttons, the silver to the coin."""
    out, errs = [], []
    pg = await (await br.new_context(viewport={'width': 1280, 'height': 720})).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.goto(base + 'deep16/?roam=hex&floor=2&silver=30'); await pg.wait_for_function(FLOOR, timeout=60000)
    # the chair's own words, FT.sit stepped by hand with a stand-in for the page
    said = json.loads(await pg.evaluate("""() => { var D = D16, F = D.felt, B = D.scenes.find(function (s) { return s.roam; }), R0 = B.roam, nosharp = (R0.flags['hex:sharp'] = 1, F.die = function () { return 1; }), G = F.Game, day = D.hours.day, h0 = D.hours.clockAt(B) || 12, o = {}, T = F.TABLES, res = null, made = 0;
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
    f = await chair(pg)
    lawful = await f.evaluate("() => CARDS.S.P[0].hand.filter(function (c) { return [1, 14].indexOf(LoneKing.rank(c)) < 0; }).length")
    log = "() => { window.KEYS = []; window.addEventListener('keydown', function (e) { var a = document.activeElement; KEYS.push(e.code + ' at ' + a.tagName + ' ' + (a.id || a.textContent.slice(0, 14))); }, true); }"
    await pg.evaluate(log); await f.evaluate(log); await pg.keyboard.press('ArrowDown')
    for _ in range(4): # (the table is drawn anew under each card laid, and the cursor is put back a beat after: a key inside that beat only puts it back itself)
        await f.wait_for_function("() => document.activeElement && document.activeElement.tagName === 'BUTTON'", timeout=20000); await pg.keyboard.press('KeyE'); await pg.wait_for_timeout(60)
    await f.wait_for_function("() => document.activeElement && document.activeElement.tagName === 'BUTTON'", timeout=20000)
    laid = await f.evaluate("() => [document.querySelectorAll('.me .row .card').length, !document.getElementById('go').disabled]"); await pg.keyboard.press('KeyE'); await pg.wait_for_timeout(100)
    went = await f.evaluate("() => CARDS.S.P[0].front.filter(function (c) { return c != null; }).length")
    out.append((laid[1] and went == min(4, lawful), 'the arrows and E alone lay the opening row: %s of %s, the button lit %s%s' % (went, min(4, lawful), laid[1], '' if went else '; the keys heard, floor then table: %s %s, laid %s, %s' % (await pg.evaluate('() => KEYS'), await f.evaluate('() => KEYS'), laid, await f.evaluate("() => document.getElementById('acts').textContent + ' | ' + document.querySelector('#hand').textContent.slice(0, 80)")))))
    host = json.loads(await f.evaluate("() => JSON.stringify({ house: CARDS.S.house, purse: document.getElementById('purse').textContent, who: document.querySelector('.me .who').textContent })"))
    await f.evaluate("() => { document.querySelector('#leave button').click(); }"); end = None
    for _ in range(600):
        end = await f.evaluate("""() => { var d = document.getElementById('dlg'), S = CARDS.S; if (d.open) return { text: d.innerText, back: S.P[0].silver, taken: S.taken, out: S.P[0].out, done: !!S.end, ls: localStorage.getItem('deep16.loneking.v1') };
          var g = document.getElementById('go'), a = document.getElementById('acts'); if (!g) return null; if (/Lay these|Done(?! att)/.test(a.textContent)) { for (var n = 0; n < 5 && document.getElementById('go').disabled; n++) { var q = document.querySelectorAll('#hand button.card'); if (!q.length) break; q[q.length - 1].click(); } document.getElementById('go').click(); }
          else if (/Hold it/.test(a.textContent)) a.children[1].click(); else g.click(); return null; }""")
        if end: break
        await pg.wait_for_timeout(60)
    if end: await pg.keyboard.press('KeyE'); await pg.wait_for_timeout(400)
    after = json.loads(await pg.evaluate("() => JSON.stringify({ silver: D16.scenes.find(function (s) { return s.roam; }).roam.silver, frames: document.querySelectorAll('iframe').length })"))
    out.append((bool(end) and (end['taken'] or end['out'] or end['done']) and after == {'silver': 10 + end['back'], 'frames': 0} and end['ls'] is None and host['house'] == {'rake': 0.05, 'up': [1, 2, 3]} and '10 silver' in host['purse'], 'a real game over the floor, left when a pot was taken: 30, 10 while sitting, %s back, %s after; the card game\'s own save untouched' % (end and end['back'], after['silver'])))
    out.append((not errs, 'no errors on the floor or at the table: %s' % errs)); return out


async def tricks(br, base):
    """The four tricks, being caught and the sand (12-25, cards.js THE TRICKS, js/felt.js FT.sand): the die pinned, the bout stood in for."""
    out, errs = [], []
    async def seat(silver='100', init=''):
        pg = await (await br.new_context(viewport={'width': 1280, 'height': 720})).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(base + 'deep16/?roam=hex&floor=2&silver=' + silver); await pg.wait_for_function(FLOOR, timeout=60000)
        await pg.evaluate("() => { var D = D16, B = D.scenes.find(function (s) { return s.roam; }), t = B.roam.token; t.x = 7; t.y = 5; B.roam.fw = [1, 0]; B.roam.flags['hex:sharp'] = 1; B.roam.flags['hex:sharpDay'] = D.hours.day(); window.BOUTS = []; window.ENDS = []; D.hex.bout = function* (B, r) { BOUTS.push(r.c.foe); yield 1; return ENDS.shift(); }; D.hex.toDavos = function* (B, u) { window.DAVOS = u.name; yield 1; }; " + init + " }")
        return pg, await chair(pg)
    async def to(pg, f, want): # (the page's own buttons till it asks for an attack, or for a row: by the clock, since a dealt game may take five or six rounds to it)
        end = time.monotonic() + 90; k = ''
        while time.monotonic() < end:
            k = await f.evaluate("""(want) => { if (document.getElementById('dlg').open) return 'box'; var a = document.getElementById('acts'), t = a.textContent, g = document.getElementById('go'), k = /Lay these/.test(t) ? 'lay' : /End my turn|Done attacking/.test(t) ? 'hit' : /Hold it/.test(t) ? 'joker' : /Done/.test(t) ? 'swap' : /Pay [0-9]/.test(t) ? 'court' : ''; if (!g || (k === want && CARDS.S.dealt)) return g ? k : '';
              if (k === 'lay') { for (var n = 0; n < 5 && document.getElementById('go').disabled; n++) { var q = document.querySelectorAll('#hand button.card'); if (!q.length) break; q[q.length - 1].click(); } document.getElementById('go').click(); } else if (k === 'joker') a.children[1].click(); else if (k === 'swap') g.click(); else if (k === 'hit' || k === 'court') g.click(); return ''; }""", want)
            if k == want: return True
            await pg.wait_for_timeout(50)
        raise RuntimeError('the table never asked for %s in 90 seconds; it stood at %r' % (want, k))
    async def pick(pg, f, *names):
        for n in names: # (a dialog's answer is heard at its close event, a beat after the click: wait for that, or for the next one's own heading, before reading what came of it)
            await f.wait_for_selector('dialog[open] button:has-text("%s")' % n, timeout=20000); await f.evaluate("() => { document.querySelector('#dlg h2').dataset.seen = 1; }")
            await f.click('dialog[open] button:has-text("%s")' % n, timeout=20000)
            await f.wait_for_function("() => { var d = document.getElementById('dlg'), h = d.querySelector('h2'); return !d.onclose || !h || !h.dataset.seen; }", timeout=20000)
    said = "() => [].slice.call(document.querySelectorAll('#log li')).slice(-1)[0].textContent"
    async def palm(pg, f, pins, *names): # (a gap in the row, an ace and a 10 in the discards, a 2 in hand)
        await to(pg, f, 'hit'); await f.evaluate("(p) => { var S = CARDS.S, P = S.P[0]; S.disc = S.disc.concat(P.hand, [P.front[0]], [1, 10]); P.front[0] = null; P.hand = [2, 3, 6, 7, 8, 9, 12]; document.getElementById('go').click(); CARDS.pin = p; }", pins); await to(pg, f, 'lay'); await f.click('#trick'); await pick(pg, f, 'Palm', *names)
    async def lawful():
        pg, f = await seat(); await to(pg, f, 'hit'); none = await f.evaluate("() => { document.getElementById('trick').click(); return [].slice.call(document.querySelectorAll('#dlg .tr button')).map(function (b) { return b.disabled; }); }")
        r = await f.evaluate("() => { CARDS.pin = [20]; CARDS.S.P[1].hand[0] = 1; return 1; }"); await pick(pg, f, 'Read', 'Casper'); a = await f.evaluate(said); gone = await f.evaluate("() => !document.getElementById('trick')")
        out.append((none == [False, False, False, True] and 'is holding an ace' in a and gone, 'READ THEM made tells the truth, and the one trick is spent; the palm waits for the refill: ' + a)); await pg.close()
        pg, f = await seat(); await to(pg, f, 'hit'); await f.evaluate("() => { CARDS.pin = [20]; }"); want = await f.evaluate("() => [13, 1].map(function (r) { return CARDS.S.deck.filter(function (c) { return LoneKing.rank(c) === r; }).length; })"); await f.click('#trick'); await pick(pg, f, 'Count'); a = await f.evaluate(said)
        out.append((': %d king' % want[0] in a and ' %d ace' % want[1] in a, 'COUNT THE DECK counts the pile: %s %s' % (want, a[-70:]))); await pg.close()
    async def stare():
        res = []
        for die in (20, 1):
            pg, f = await seat(); await to(pg, f, 'hit'); await f.evaluate("(d) => { CARDS.pin = [d]; }", die); await f.click('#trick'); await pick(pg, f, 'Stare', 'Old Hob')
            res.append(await f.evaluate("async () => { var S = CARDS.S, n = [0, 0, 0, 0, 0], first; S.P[0].front = [2, 3, 4, 5]; S.P[1].front = [11, 8, 9, 7]; S.P[3].front = [6, 8, 4, 7]; S.P[2].front = [10, 9, 8, 7]; S.turn = { i: 2, tapped: [], queen: false }; for (var k = 0; k < 60; k++) { var a = await CARDS.bot(2, 'hit'); if (!k) first = a && a.to; n[a ? a.to : 4]++; } return [n[0], first]; }")); await pg.close()
        out.append((res[0][0] == 0 and res[1][1] == 0, 'STARE THEM DOWN made: never attacks you in 60 asks; missed: you first: %s' % res))
    async def caught():
        pg, f = await seat(); await palm(pg, f, [20], 'An ace'); h = await f.evaluate("() => CARDS.S.P[0].hand.map(LoneKing.rank)"); out.append((1 in h and 2 not in h and len(h) == 7, 'PALM A CARD made: the 2 for an ace, seven still in hand: %s' % h)); await pg.close()
        pg, f = await seat(); await palm(pg, f, [-30, 20], 'A 10', 'Talk'); await pg.wait_for_timeout(100); a = await f.evaluate(said); h = await f.evaluate("() => CARDS.S.P[0].hand.map(LoneKing.rank)")
        g = await pg.evaluate("() => { var g = D16.top(); return [g.caught, g.away, BOUTS.length]; }"); out.append(('price of an ante' in a and 2 in h and 10 not in h and g == [True, None, 0], 'caught the first time and talked out of it: an ante, the card back, no bout: ' + a)); await pg.close()
        pg, f = await seat(init="ENDS = ['won'];"); await palm(pg, f, [-30, -30], 'An ace', 'Talk', 'Go down'); await pg.wait_for_timeout(500); b0 = await f.evaluate("() => JSON.stringify(CARDS.S.P)"); up = await pg.evaluate("() => document.querySelector('iframe').style.display"); await press(pg, 'KeyE'); await pg.wait_for_timeout(700)
        b1 = await f.evaluate("() => JSON.stringify(CARDS.S.P)"); s = await pg.evaluate("() => { var B = D16.scenes.find(function (s) { return s.roam; }); return [D16.top().kind, document.querySelector('iframe').style.display, BOUTS, B.roam.flags['hex:sandings']]; }"); out.append((up == 'none' and b0 == b1 and s == ['cards', '', ['stablefighter'], 1] and await to(pg, f, 'lay') and not await f.query_selector('#trick'), 'not believed: the sand, the bout won, the same chair and the same cards, no trick left: %s' % s)); await pg.close()
        pg, f = await seat(init="ENDS = ['lost']; B.roam.flags['hex:caughtDay'] = D.hours.day(); B.roam.flags['hex:sandings'] = 1;"); await palm(pg, f, [-30], 'An ace', 'Go down'); await pg.wait_for_timeout(500); await press(pg, 'KeyE'); await pg.wait_for_timeout(700)
        s = await pg.evaluate("() => { var B = D16.scenes.find(function (s) { return s.roam; }); return [B.roam.silver, document.querySelectorAll('iframe').length, BOUTS, window.DAVOS || null]; }"); out.append((s == [80, 0, ['merc'], 'Vivian'], 'caught twice in a day: no talking, the hired blade next; lost: the chair and the silver gone, on to Davos: %s' % s))
        ld = await pg.evaluate("() => { var D = D16, B = D.scenes.find(function (s) { return s.roam; }), u = B.roam.members[0], ask = []; BOUTS = []; ENDS = ['lost', 'lost', 'lost', 'lost', 'lost']; B.roam.flags['hex:sandings'] = 0; for (var i = 0; i < 5; i++) { var g = D.felt.sand(B, u), v, st; while (!(st = g.next(v)).done) { v = undefined; if (st.value && st.value.prompt) { ask.push(st.value.prompt.lines.join(' ')); v = 0; } } } return [BOUTS, ask[0]]; }"); out.append((ld[0] == ['stablefighter', 'merc', 'berserker', 'talmok', 'talmok'] and 'cheat the sand' in ld[1], 'each time a stronger one waits, his line on it: %s %s' % (ld[0], ld[1]))); await pg.close()
    # THE SHARP (12-26): Reginald at the Rail
    async def reginald(pin, per=18, lesson=True, watch=None):
        w = "delete B.roam.flags['hex:sharp'];" if lesson else "B.roam.flags['hex:sharp'] = 1; B.roam.flags['hex:sharpDay'] = -1; D.felt.die = function () { return 0; };"
        pg, f = await seat(init=w + (" D.felt.watch = function* () { yield 1; return '%s'; };" % watch if watch else '')); await f.evaluate("(p) => { CARDS.sharp.sees = p[0] >= 14; if (p[1] != null) Math.random = function () { return p[1]; }; }", [per, pin]); return pg, f
    count = "() => { var S = CARDS.S; return [S.P.reduce(function (n, p) { return n + p.silver; }, 0) + S.pot, S.deck.length + S.disc.length + S.burnt + S.limbo.length + [].reduce.call(document.querySelectorAll('#log li'), function (n, l) { var m = /^(\\d+) aces? (is|are) gone from the game/.exec(l.textContent); return n + (m ? +m[1] : 0); }, 0) + S.P.reduce(function (n, p) { return n + p.hand.length + p.front.filter(function (c) { return c != null; }).length; }, 0)]; }"
    FACE = r"""() => [[].slice.call(document.querySelectorAll('canvas')).map(function (c) { return c.dataset.look; }).filter(function (l) { return l === 'cuff' || l === 'sleeve'; }).join(), performance.getEntriesByType('resource').some(function (e) { return /pt_reginald\.png/.test(e.name); })]"""
    class Over(Exception): pass # (a real deal, played badly on purpose: some end before Reginald has done what the check waits for, and that is no fault)
    async def upto(pg, f):
        await to(pg, f, 'box'); t = await f.evaluate("() => document.getElementById('dlg').innerText")
        if t.split('\n')[0] not in ('Reginald', 'The sand'): raise Over(' / '.join(t.split('\n')[:3])[:160])
        return t
    async def dealt(fn): # (dealt again when the game ended first, six deals at most; each one that ended is named)
        for n in range(6):
            try: await fn(); return
            except Over as e: print('      %s, deal %d: over before Reginald (%s); dealt again' % (fn.__name__, n + 1, e))
        out.append((False, '%s: six games in a row ended before Reginald did it' % fn.__name__))
    async def sharp1(): # (seen, called, not believed, watched, lost: the real bout; the coins as they were when he was called -- the house has had its 5% of any pot taken by then)
        pg, f = await reginald(None); t = await upto(pg, f); face = await f.evaluate(FACE); i = await f.evaluate("() => CARDS.S.P.map(function (p) { return p.name; }).indexOf('Reginald')"); left = await f.evaluate("(i) => CARDS.S.P[i].silver", i); had = (await f.evaluate(count))[0]; await pick(pg, f, 'Call him out'); await f.wait_for_selector('dialog[open] h2:has-text("The sand")', timeout=6000); t2 = await f.evaluate("() => document.getElementById('dlg').innerText"); pot = await f.evaluate('() => CARDS.S.pot')
        await pick(pg, f, 'Watch'); res = None
        for _ in range(500):
            await pg.wait_for_timeout(100); res = await pg.evaluate("() => { var b = D16.felt.last; return D16.top().kind === 'cards' && b ? b.units.map(function (u) { return [u.name, u.hp > 0]; }) : null; }")
            if res: break
            if _ % 6 == 0: await press(pg, 'KeyE')
        await pg.wait_for_timeout(300); s = await f.evaluate("(i) => { var p = CARDS.S.P[i]; return [p.out, p.silver]; }", i); pot2 = await f.evaluate('() => CARDS.S.pot'); c = await f.evaluate(count); fl = await pg.evaluate("() => { var B = D16.scenes.find(function (s) { return s.roam; }); return [B.roam.flags['hex:sharp'], B.roam.flags['hex:sandings'] || 0, B.roam.members.every(function (u) { return u.hp === u.maxhp; })]; }")
        lost = res and not res[0][1]; out.append((face == ['sleeve', True], 'a sharp eye sees the card at his cuff, on his own face: %s' % face)); out.append(('up Reginald' in t and 'Nobody believes' in t2 and '%d silver goes in the pot' % left in t2 and bool(res) and ((lost and s == [True, 0] and pot2 >= pot + left) or (not lost and s[0] is False)) and c == [had, 106] and 70 <= had <= 80 and fl == [1, 0, True], 'Reginald palms, is called, is not believed, and fights for it where you can watch: %s, his %d in the pot %d to %d, every coin and card there %s' % (res, left, pot, pot2, c))); await pg.close()
    async def sharp2(): # (never called: Casper does it the third time; and the bout won, he is back in his chair)
        pg, f = await reginald(None, per=10, watch='won'); seen = []
        for _ in range(3):
            t = await upto(pg, f); seen.append(t.split('\n')[0]);
            if t.startswith('The sand'): break
            await pick(pg, f, 'Say nothing')
        else: t = await upto(pg, f); seen.append(t.split('\n')[0])
        lg = await f.evaluate("() => [].slice.call(document.querySelectorAll('#log li')).map(function (l) { return l.textContent; }).join(' | ')"); await pick(pg, f, 'Watch'); await pg.wait_for_timeout(400); s = await f.evaluate("() => { var p = CARDS.S.P.filter(function (q) { return q.name === 'Reginald'; })[0]; return [p.out, CARDS.sharp.over]; }")
        out.append((seen == ['Reginald', 'Reginald', 'The sand'] and 'by the wrist' in lg and s == [False, True], 'nobody calls him twice, and the table does the third time; the bout won, he keeps his chair: %s %s' % (seen, s))); await pg.close()
    async def sharp3(): # (another night: a clean cuff, called wrong)
        pg, f = await reginald(0.9, per=10, lesson=False); t = await upto(pg, f); face = await f.evaluate(FACE); a = await f.evaluate("() => [CARDS.S.P[0].silver, CARDS.S.pot, LoneKing.ante(CARDS.S)]"); await pick(pg, f, 'Call him out'); await pg.wait_for_timeout(80); b = await f.evaluate("() => [CARDS.S.P[0].silver, CARDS.S.pot]"); l = await f.evaluate(said)
        out.append((face == ['cuff', True], 'a clean cuff shows his hand at it and no card: %s' % face)); out.append(('owe the table' in t and b == [a[0] - a[2], a[1] + a[2]] and 'empty' in l, 'another night his cuff is only a cuff, and calling it wrong costs an ante: %s %s' % (a, b))); await pg.close()
    await asyncio.gather(lawful(), stare(), caught(), dealt(sharp1), dealt(sharp2), dealt(sharp3)); out.append((not errs, 'no errors in the tricks: %s' % errs)); return out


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
            r = list(await asyncio.gather(page('cards-bots.html?probe'), page('cards.html?probe#watch'), hexfloor(br, base), tricks(br, base))); hx = r.pop(); hx = r.pop() + hx; laps = [await phone(*s) for s in ((375, 330), (375, 560), (375, 695), (412, 800))]; await br.close(); r[0]['laps'] = laps
            return r + [errs, hx]
    except Exception as e:
        return [{'said': str(e)[:200]}, {}, [str(e)[:200]], [(False, 'the Hex table: ' + str(e)[:300])]]
    finally:
        httpd.shutdown()


def shown(r):
    """One round shown (cards.html?show, 2027-01-02): what the picture was told to move is what the rules moved, to the coin."""
    if not r: ok(False, 'the round shown: no result'); return
    pays = [(x['kind'], x['list']) for x in r['seen'] if x['t'] == 'pay']; rest = [x for x in r['seen'] if x['t'] != 'pay']; take = [x for x in rest if x['t'] == 'take']
    ok([k for k, _ in pays] == ['ante', 'stake', 'stake', 'tax'] and pays[3][1] == [[3, 6]] and all(len(q) == 4 for _, q in pays[:3]), 'the round shown: the ante, two jokers\' stakes and the peasant tax each go to the pot as what they are: %s' % pays)
    ok(len(take) == 1 and take[0]['i'] == 3 and take[0]['n'] == 14 + sum(n for _, q in pays for _, n in q), 'and the pot that goes to its winner is every coin of them and what was there before: %s' % take)
    ok([x['t'] for x in rest] == ['burn', 'steal', 'kept', 'take'] and rest[0]['from'] == [[0, 1], [2, 1]] and rest[1] == {'t': 'steal', 'i': 3, 'n': 2} and not rest[2]['ace'], 'the first joker burns the two aces held, the second takes them, the queen keeps the jack: %s' % rest)
    ok(any('joker wakes' in t for t in r['said']), 'and the last king\'s fall waking the joker is said')


async def seen():
    """The joker's card on the table as drawn, in real time (12-27's page drew none): under one of his owner's cards, no button, asleep while a king stands, awake after; at two sizes, and with reduced motion nothing flies."""
    from playwright.async_api import async_playwright
    spec = importlib.util.spec_from_file_location('eyesharvest2', os.path.join(HERE, 'eyes-harvest.py')); EH = importlib.util.module_from_spec(spec); spec.loader.exec_module(EH)
    httpd, base = EH.serve(); out = []
    LOOK = """() => { var t = document.querySelector('.card.tuck:not(.burns)'), over = document.querySelector('.card.over'), q = function (e) { return e.getBoundingClientRect(); }; if (t && over) { var a = q(t), b = q(over); (window.SAW = window.SAW || {})[t.classList.contains('zz') ? 'asleep' : 'awake'] = { edge: Math.round(a.bottom - b.bottom), side: Math.round(Math.abs(a.left - b.left)), tag: t.tagName, seat: [].indexOf.call(document.querySelectorAll('.rivals .row'), t.parentNode) }; }
      if (document.querySelector('.card.tuck.burns')) window.BURNED = 1; var jk = document.querySelector('#fx .jk'), M = window.MIDS = window.MIDS || { near: 999, ring: 0, balls: 0, lit: 0, both: 0 }; if (jk) { var J = q(jk), fl = q(document.getElementById('fx')), cx = J.left + J.width / 2, cy = J.top + J.height / 2; M.near = Math.min(M.near, Math.round(Math.abs(cx - fl.left - fl.width / 2))); M.ring = Math.max(M.ring, [].filter.call(document.querySelectorAll('#fx .ace'), function (e) { var a = q(e); return Math.hypot(a.left + a.width / 2 - cx, a.top + a.height / 2 - cy) < 150; }).length); M.balls = Math.max(M.balls, document.querySelectorAll('#fx .ball').length); M.lit = Math.max(M.lit, document.querySelectorAll('#fx .burning').length); if (t && getComputedStyle(t).visibility !== 'hidden') M.both++; } window.DREW = window.DREW || {}; [].forEach.call(document.querySelectorAll('.art[data-cell]'), function (e) { var z = q(e); if (z.width > 8 && z.height > 8) window.DREW[e.dataset.cell] = 1; }); window.FLEW = Math.max(window.FLEW || 0, document.querySelectorAll('#fx .silver').length); window.WIDE = Math.max(window.WIDE || 0, document.documentElement.scrollWidth - innerWidth); window.CHIPS = (window.CHIPS || 0) + document.querySelectorAll('#fx .chip').length;
      return /Show it again/.test(document.getElementById('acts').textContent) ? { drew: Object.keys(window.DREW).sort().join(' '), saw: window.SAW, burned: window.BURNED, mids: window.MIDS, flew: window.FLEW, wide: window.WIDE, chips: window.CHIPS, left: document.querySelectorAll('#fx *').length } : null; }"""
    try:
        async with async_playwright() as p:
            br = await EH.launch(p)
            async def one(w, h, still, bare=False):
                pg = await (await br.new_context(viewport={'width': w, 'height': h}, reduced_motion='reduce' if still else 'no-preference')).new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
                if bare: await pg.route('**/kb_table.png', lambda r: r.abort())
                await pg.goto(base + 'deep16/cards.html?show'); end, r = time.monotonic() + 60, None
                while time.monotonic() < end and not r: r = await pg.evaluate(LOOK); await pg.wait_for_timeout(50)
                await pg.wait_for_timeout(1800); left = await pg.evaluate("() => document.querySelectorAll('#fx *').length"); return r, left, errs
            for name, (r, left, errs) in zip(('1280 wide', '375 wide', '375 wide, reduced motion', '1280 wide, the sheet never come'), await asyncio.gather(one(1280, 800, False), one(375, 695, False), one(375, 695, True), one(1280, 800, False, True))):
                s = (r or {}).get('saw') or {}; fine = all(k in s and s[k]['edge'] >= 9 and s[k]['side'] <= 3 and s[k]['tag'] == 'DIV' for k in ('asleep', 'awake'))
                out.append((bool(r) and fine and r['burned'] == 1 and r['wide'] <= 0 and r['chips'] > 0 and (r['flew'] == 0 if 'reduced' in name else r['flew'] > 3) and (r['mids']['near'] == 999 if 'reduced' in name else r['mids']['near'] <= 6 and r['mids']['ring'] == 2 and r['mids']['balls'] == 2 and r['mids']['lit'] == 2 and r['mids']['both'] == 0) and left == 0 and not errs and (r['drew'] == '' if 'never' in name else all(c in r['drew'].split() for c in ['joker_awake', 'joker_asleep', 'pot_large', 'pot_heaped'] + ([] if 'reduced' in name else ['ace1', 'coin1', 'five', 'ten', 'purse']))), 'the joker through the middle, two aces round him burned and out of the fire again, then under his owner\'s card, %s: awake, asleep under a king, the first one burned, the silver flying and gone: %s, %s left, %s' % (name, r, left, errs)))
            await br.close()
    except Exception as e: out.append((False, 'the round shown, drawn: ' + str(e)[:300]))
    finally: httpd.shutdown()
    return out


def main():
    d = tempfile.mkdtemp(prefix='cards-page-')
    try:
        src = [open(os.path.join(ROOT, *p), encoding='utf-8').read() for p in (('deep16', 'cards-guests.js'), ('deep16', 'cards-rules.js'), ('dev', 'cards-rules-checks.js'))]
        page = os.path.join(d, 'c.html')
        with open(page, 'w', encoding='utf-8') as f:
            f.write('<!DOCTYPE html><meta charset="utf-8"><body><script>' + src[0] + '</script><script>' + src[1] + '</script><script>' + src[2] + '</script><script>cardChecks(LoneKing).catch(function (e) { return ["FAIL  " + e.stack]; })'
                    '.then(function (r) { var p = document.createElement("pre"); p.id = "probe"; p.textContent = JSON.stringify(r); document.body.appendChild(p); });</script>')
        with ThreadPoolExecutor(6) as ex: # (side by side: four pages on the fast clock, the rules, and the workshop with the Hex's floor)
            cards = os.path.join(ROOT, 'deep16', 'cards.html'); jobs = {t: ex.submit(lambda q: found(dom(cards, q)), '?probe=%d' % t) for t in (0, 3, 4)}; jobs['show'] = ex.submit(lambda: found(dom(cards, '?show&probe')))
            rj, wj, ej = ex.submit(lambda: found(dom(page))), ex.submit(lambda: asyncio.run(workshop())), ex.submit(lambda: asyncio.run(seen()))
            pages = {k: j.result() for k, j in jobs.items()}; r, got, eyes = rj.result(), wj.result(), ej.result()
    finally:
        shutil.rmtree(d, ignore_errors=True)
    if r is None: ok(False, 'no result from the rules\' checks')
    for line in r or []: ok(line.startswith('ok'), line[6:])
    sys.path.insert(0, os.path.join(ROOT, 'tools')); stamp = __import__('importlib').import_module('deep16-build').stamp_hash
    tags = re.findall(r'(?:src|href)="([^"?]+)\?v=([0-9a-f]+)"', ''.join(open(os.path.join(ROOT, 'deep16', c), encoding='utf-8').read() for c in ('cards.html', 'cards-bots.html', 'cards-table.html', 'cards-join.html')))
    ok(len(tags) == 24 and all(stamp(os.path.join(ROOT, 'deep16', s)) == v for s, v in tags), 'the four pages\' scripts and styles stamped with their own bytes (else run tools/deep16-build.py): %s' % tags)
    shown(pages['show'])
    for t in (0, 3, 4):
        r = pages[t]
        ok(bool(r) and not r['errs'], 'the page plays table %d to an end by its own buttons: %s' % (t + 1, r if r else 'no result'))
        if r: ok(r['open'] == (2 if t == 0 and r['won'] else 1), 'a table opens only when the one before it is won')
    # the bot workshop (cards-bots.html), over http and in real time: its games run in workers, which the fast clock of --dump-dom does not wait for. The starter's games; a bot
    # that throws, one that answers nonsense and one that does not parse, each a fault and the games played on; one that never ends, stopped; and four watched at the table
    s, f = got[0].get('starter'), got[0].get('four')
    ok(bool(s) and s['done'] == 200 and not s['faults'] and s['wins'][0] > 36, 'the workshop: the starter bot plays 200 games without a fault and holds its own: %s' % (s and s['wins']))
    ok(bool(f) and f['done'] == 100 and f['count'][0] > 0 and f['count'][1] > 0 and f['count'][2] == 0 and f['count'][3] == 1, 'four scripted seats, one throwing, one talking nonsense, one that does not parse: the games go on, the faults named: %s' % (f and f['count']))
    ok('never ends' in (got[0].get('said') or ''), 'a bot that never ends is stopped: %s' % got[0].get('said'))
    ok(not any(got[1].get('slow', [True])) and got[1].get('rounds', 0) > 3, 'four bots watched at the table to an end: %s' % got[1])
    ok(bool(got[0].get('laps')) and max(got[0]['laps']) <= 0, 'on a phone, however the page is scrolled or short, the buttons never stand over the hand: %s' % got[0].get('laps'))
    ok(not got[2], 'no error on either page: %s' % got[2])
    for good, what in got[3] + eyes: ok(good, what)
    print('cards-probe: ' + ('RED, %d' % bad if bad else 'GREEN'))
    sys.exit(1 if bad else 0)


if __name__ == '__main__': main()
