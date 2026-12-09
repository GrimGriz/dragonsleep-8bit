"""THE CARD SEAT'S DOOR PROBE (2026-12-08, the card seat cards-1208; his "what ogre?", "how would I know from this card?", "no heroism on this paladin and no barley"):
open an eyes card's door headless and say what is on it, so no card is written or kept on a guess that its door stages what it asks.

Serves this checkout over HTTP and opens the door in Playwright's headless Chromium shell (dev/bench16.py browser()), the page's own loop held and D16.update()/draw()
stepped by hand (a headless page never advances the loop by itself; the way of dev/glide-probe-1204.py).

  python dev/card-door.py "<door>" [frames] [--shot out.png] [--js "<expr>"] [--every N] [--keys "Enter,KeyE"] [--watch "<regex>"]
    <door>    the row's url as js/eyes.js has it ("deep16/?npc=ogre&vs=ranger:3&lvl=3"), or an eyes row's id (its url read from js/eyes.js; a scene row its scene's)
    frames    D16.update() steps after the door is up (600)
    --shot    the canvas as a PNG at the end
    --js      an expression evaluated on the page at the end, printed as JSON
    --every   print the summary every N frames (else once at the end)
    --keys    keydown/keyup codes sent to the canvas after the door is up, 30 frames apart (Enter past an entry card)
    --watch   a regex: stop at the first log line or card text that matches, and say at which frame

What it prints: page errors; the top scene; a fight's map key, dark or not, its units (side, id, name, level, class, square, height, hp, conditions, the spells and
ring commands of the one whose turn it is), the last log lines; a roam's floor key and party; the gallery's shelf and rows. Nothing here is a gate check: it is the
card seat's eye.
"""
import functools, http.server, json, os, re, sys, threading

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import bench16  # noqa: E402


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


INIT = """
(function () {
  window.__probeHold = true;
  var raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = function (f) { return raf(function g(t) { if (window.__probeHold) { raf(g); return; } f(t); }); };
})();
"""

HELPERS = r"""
(function () {
  var D = D16, P = window.__P = { f: 0 };
  if (D.audio) D.audio.musicVol = 0;
  function conds(u) { var o = []; try { if (u.conds) for (var k in u.conds) if (u.conds[k]) o.push(k); if (u.status) for (var k2 in u.status) if (u.status[k2]) o.push(k2); if (u.prone) o.push('prone'); if (u.flying || u.z > 0) o.push('z' + (u.z || 0)); if (u.conc) o.push('conc:' + (u.conc.id || u.conc.spell || u.conc.name || '?')); } catch (e) {} return o.join(','); }
  P.step = function (n) { for (var i = 0; i < n; i++) { try { D.update(); D.draw(); } catch (e) { P.err = String(e && e.stack || e).slice(0, 600); break; } P.f++; } return P.f; };
  P.sum = function () {
    var B = D.top(), o = { f: P.f, err: P.err || null, scenes: (D.scenes || []).map(function (s) { return (s && (s.kind || s.name || (s.constructor && s.constructor.name))) || '?'; }) };
    if (!B) return o;
    try { o.keys = Object.keys(B).slice(0, 60).join(' '); } catch (e) {}
    try {
      if (B.units) {
        o.fight = B.fight && (B.fight.id + ' "' + (B.fight.name || '') + '" map ' + B.fight.map); o.dark = !!B.dark;
        o.round = B.round; var cur = B.active && B.active.id ? B.active : null;
        o.turn = cur && cur.id; o.tool = B.tool && (B.tool.id || B.tool.kind || String(B.tool)); o.result = B.result || null;
        o.units = B.units.map(function (u) { return (u.side || '?') + ' ' + u.id + ' "' + (u.name || '') + '" ' + (u.kind || u.cls || '') + (u.lvl ? ':' + u.lvl : '') + ' sheet=' + (u.sheet || '') + ' @' + u.x + ',' + u.y + (u.alt ? ',alt' + u.alt : '') + ' hp' + u.hp + '/' + u.maxhp + (u.ko || u.hp <= 0 ? ' DOWN' : '') + ' [' + conds(u) + ']' + (u.size && u.size > 1 ? ' size' + u.size : '') + (u.side === 'party' ? ' weapon=' + (u.weapon && (u.weapon.id || u.weapon.name) || u.weapon || '') + (u.known && u.known.length ? ' known=' + u.known.join(',') : '') + (u.feats && (u.feats.length || Object.keys(u.feats).length) ? ' feats=' + JSON.stringify(u.feats) : '') : ''); });
        o.log = (B.log || []).slice(-14);
        o.cards = (B.cards || []).map(function (c) { return (c && (c.text || c.title || (c.lines && c.lines.join(' / ')))) || ''; }).slice(-4);
      }
      if (B.roam || B.token) { var R = B.roam || B; o.floor = R.def && R.def.key; o.token = R.token && (R.token.x + ',' + R.token.y); o.folk = (R.folk || R.people || R.npcs || []).map(function (p) { return (p.id || p.name) + '@' + p.x + ',' + p.y; }).slice(0, 40).join(' '); }
      if (D.eyeswalk && D.eyeswalk.floorKey) o.floorKey = D.eyeswalk.floorKey(B);
    } catch (e) { o.sumErr = String(e && e.stack || e).slice(0, 400); }
    return o;
  };
  P.text = function () { var B = D.top(), t = []; try { (B.log || []).forEach(function (l) { t.push(l); }); if (B.card) t.push(JSON.stringify(B.card).slice(0, 2000)); if (B.lines) t.push(JSON.stringify(B.lines).slice(0, 2000)); if (B.say) t.push(typeof B.say === 'string' ? B.say : ''); } catch (e) {} return t.join('\n'); };
  return true;
})()
"""


def row_url(rid):
    src = open(os.path.join(ROOT, 'js', 'eyes.js'), encoding='utf-8').read()
    m = re.search(r"^ {4}'%s': \{" % re.escape(rid), src, re.M)
    if not m:
        raise SystemExit('no row ' + rid)
    n = re.compile(r"^ {4}'[a-z0-9-]+': \{|^  DS\.EYES_SCENES", re.M).search(src, m.end())
    blk = src[m.start():n.start() if n else len(src)]
    sc = re.search(r"\bscene: '([^']+)'", blk)
    if sc:
        s = re.search(r"^ {6}'%s': \{.*?url: '([^']+)'" % re.escape(sc.group(1)), src, re.M | re.S)
        if s:
            return s.group(1)
    return re.search(r"\burl: '([^']+)'", blk).group(1)


def main(argv):
    if not argv:
        print(__doc__)
        return 2
    door = argv[0]
    frames, shot, js, every, keys, watch = 600, None, None, 0, [], None
    i = 1
    while i < len(argv):
        a = argv[i]
        if a == '--shot': shot = argv[i + 1]; i += 2
        elif a == '--js': js = argv[i + 1]; i += 2
        elif a == '--every': every = int(argv[i + 1]); i += 2
        elif a == '--keys': keys = [k for k in argv[i + 1].split(',') if k]; i += 2
        elif a == '--watch': watch = re.compile(argv[i + 1], re.I); i += 2
        else: frames = int(a); i += 1
    if re.fullmatch(r'eyes-[a-z0-9-]+', door):
        door = row_url(door)
    print('DOOR ' + door)
    from playwright.sync_api import sync_playwright, TimeoutError as PWTimeout
    http.server.ThreadingHTTPServer.request_queue_size = 256  # (several probes at once: the default backlog of 5 refused the page's lazy scripts -- runner L2's find)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    rc = 0
    with sync_playwright() as pw:
        br = pw.chromium.launch(executable_path=bench16.browser(), args=['--disable-gpu'] + bench16.EXTRA)
        ctx = br.new_context(viewport={'width': 960, 'height': 620})
        ctx.add_init_script(INIT)
        page = ctx.new_page()
        errs = []
        page.on('pageerror', lambda e: errs.append(str(e)[:300]))
        page.on('console', lambda m: errs.append('console: ' + m.text[:300]) if m.type == 'error' else None)
        try:
            page.goto('http://127.0.0.1:%d/%s' % (port, door))
            page.wait_for_function('window.D16 && D16.top && D16.top()', timeout=60000, polling=100)
        except PWTimeout:
            print('NO SCENE: the door did not put a scene up in 60 s'); print('errors: ' + json.dumps(errs)); br.close(); srv.shutdown(); return 1
        page.evaluate(HELPERS)
        page.evaluate('__P.step(10)')
        for k in keys:
            page.evaluate("(function () { var c = D16.canvas || document.body; ['keydown', 'keyup'].forEach(function (t) { c.dispatchEvent(new KeyboardEvent(t, { code: %s, key: %s, bubbles: true, cancelable: true })); window.dispatchEvent(new KeyboardEvent(t, { code: %s, key: %s, bubbles: true, cancelable: true })); }); })()" % ((json.dumps(k), json.dumps(k.replace('Key', '').lower())) * 2))
            page.evaluate('__P.step(30)')
        done, chunk, hit = 0, (every or 100), None
        while done < frames and hit is None:
            n = min(chunk if (every or watch) else frames, frames - done)
            page.evaluate('__P.step(%d)' % n); done += n
            if watch:
                t = page.evaluate('__P.text()')
                for ln in t.split('\n'):
                    if watch.search(ln): hit = ln; break
            if every:
                print(json.dumps(page.evaluate('__P.sum()'), ensure_ascii=False, indent=1))
        if watch:
            print('WATCH %s at frame %d: %s' % ('HIT' if hit else 'MISS', done, (hit or '')[:300]))
        print(json.dumps(page.evaluate('__P.sum()'), ensure_ascii=False, indent=1))
        if js:
            try: print('JS ' + json.dumps(page.evaluate(js), ensure_ascii=False)[:6000])
            except Exception as e: print('JS ERR ' + str(e)[:600]); rc = 1
        if shot:
            page.locator('canvas').first.screenshot(path=shot); print('SHOT ' + shot)
        print('errors: ' + json.dumps(errs, ensure_ascii=False))
        br.close()
    srv.shutdown()
    return rc


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
