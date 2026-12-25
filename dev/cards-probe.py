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
            r = list(await asyncio.gather(page('cards-bots.html?probe'), page('cards.html?probe#watch'))); laps = [await phone(*s) for s in ((375, 330), (375, 560), (375, 695), (412, 800))]; await br.close(); r[0]['laps'] = laps
            return r + [errs]
    except Exception as e:
        return [{'said': str(e)[:200]}, {}, [str(e)[:200]]]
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
    print('cards-probe: ' + ('RED, %d' % bad if bad else 'GREEN'))
    sys.exit(1 if bad else 0)


if __name__ == '__main__': main()
