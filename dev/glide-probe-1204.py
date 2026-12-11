"""THE GLIDE's probe (2026-12-04, a runner for the eyes seat; deep16/js/eyeswalk.js THE GLIDE): an eyes card of `kind: 'places'` on its own door, the camera taken along
the row's steps with no input from him -- Griz: "the camera glides along the walk the row already lists and stops at each spot with its question, instead of you walking it".

Serves this checkout over HTTP and drives the real door in Playwright's headless Chromium shell (bench16.browser()), the page's own loop held and D16.update()/draw()
stepped by hand (headless never advances the loop by itself). Each case deals a deck of one -- localStorage['dsl-swann-deck:v1'] -- opens the row's door with &tour=1,
stubs DS.TOUR.played to count, and lays her card down as the seat's tour.js will for a places row (the stand-in: T.bar.up = false).

  python dev/glide-probe-1204.py           every case; GREEN or RED at the end
  python dev/glide-probe-1204.py json      the samples as JSON too
  python dev/glide-probe-1204.py fight     one case (roam, fight, other, stop)

The cases:
  roam   eyes-barn-bays-1124 (?roam=halfway): with her card up nothing glides; down, the camera pans to each step in the row's order, holds on its square, ticks it;
         played('scene') once, after the last; the party never moves
  fight  eyes-point-1203 (?fight=chuul-ladder, the map 'point'): the same on a fight's map, and the fight held while it goes (no round, no turn, no one moves), on after
  other  eyes-town-clock-1125 (kind 'rules', steps on silverton): no glide, no played
  stop   eyes-barn-bays-1124 again, one step put on another floor: the rest said; a key mid-glide stops it, goes no further into the game, and played never comes
"""
import functools, http.server, json, os, sys, threading, time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import bench16  # noqa: E402

BROWSER = bench16.browser()
EXTRA = bench16.EXTRA


# THE ROWS THIS PROBE DRIVES, as they stood when it was written (12-11, the fold seat fold-1211): the fold cuts a row he has noted, whatever the verdict, and his
# ear file of 12-11 0307Z cut eyes-point-1203 -- so js/eyes.js is served with each row below laid into DS.EYES when the deck no longer has it. The probe tests
# THE GLIDE, not whether a row is still waiting for his eye.
FIXTURES = {
    'eyes-point-1203': {
        'pri': 2, 'group': 'Eyes: built this week', 'kind': 'places',
        'title': 'THE POINT, SIGNATURE: grass and tufts on the point, reeds at the water\'s edge, the lantern post a drawn lamp (12-03)',
        'pt': 'the maps lane, 2026-12-03 evening (the maps seat maps-1203e; deep16/js/openroad.js lamp, plants.js shore, data/maps.js point)',
        'obj': 'Fight the thing in the lake: does the point read as a grassy spit with reeds, a lit lantern on its post?',
        'asks': ['Does the point read as a grassy spit?', 'Do the reeds at the water\'s edge read?', 'Does the lantern post read as a lit lamp?'], 'cues': [None, 'step1', 'step0'],
        'url': 'deep16/?fight=chuul-ladder&lvl=3&fresh=1203p',
        'steps': [['point', 10, 7, 'the lantern post, lit'], ['point', 14, 6, 'the reeds along the water\'s edge'], ['point', 8, 9, 'tufts and ferns in the grass']],
    },
}
LAY = '\n;(function () { var E = (window.DS || {}).EYES, F = %s; if (E) Object.keys(F).forEach(function (k) { if (!E[k]) E[k] = F[k]; }); })();\n'


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def do_GET(self):
        if self.path.split('?')[0] != '/js/eyes.js':
            return super().do_GET()
        with open(os.path.join(ROOT, 'js', 'eyes.js'), 'rb') as f:
            body = f.read() + (LAY % json.dumps(FIXTURES)).encode('utf-8')
        self.send_response(200)
        self.send_header('Content-Type', 'application/javascript; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)


# before the page's scripts: the deck of one, nothing walked or asked yet, and the page's own loop held (requestAnimationFrame waits while __probeHold)
INIT = """
(function () {
  try { localStorage.setItem('dsl-swann-deck:v1', JSON.stringify({ no: 1, ids: [%s], shown: [] })); localStorage.removeItem('dsl-eyeswalk:v1'); localStorage.removeItem('dsl-swann-asking:v1'); } catch (e) {}
  window.__probeHold = true;
  var raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = function (f) { return raf(function g(t) { if (window.__probeHold) { raf(g); return; } f(t); }); };
})();
"""

# the probe's hands on the page: P.setup (kind, played counted), P.ready (frames until the figures are in), P.step (n frames, a sample each)
HELPERS = r"""
(function (o) {
  var D = D16, DS = window.DS, T = DS.TOUR, EW = D.eyeswalk;
  var P = window.__P = { played: [], f: 0, id: o.id };
  if (o.kind) DS.EYES[o.id].kind = o.kind;
  if (o.extra) DS.EYES[o.id].steps = DS.EYES[o.id].steps.concat([o.extra]);
  T.played = function (what) { P.played.push({ what: what, f: P.f, t: D.top() && D.top().t }); return true; };
  if (!o.moments) T.moment = function () { return false; }; // (the glide's own cases: no question stops it -- the rows' step cues of 12-04 are the moment case's, drive_moment)
  if (DS.audio) DS.audio.musicVol = 0;
  P.B = function () { return D.top(); };
  P.party = function (B) { var R0 = B.roam, us = R0 ? [R0.token].concat(R0.members || []) : (B.units || []).filter(function (u) { return u.side === 'party'; }); return us.map(function (u) { return u.id + '@' + u.x + ',' + u.y; }).join(' '); };
  P.units = function (B) { return (B.units || []).map(function (u) { return u.id + '@' + u.x + ',' + u.y; }).join(' '); };
  P.key = function (B) { return EW.floorKey(B); };
  // where the camera should stand for step s: its square at the middle across and EW.GLIDE.at down, kept in the floor's bounds (js/ui.js UI.clampCam)
  P.want = function (B, s) {
    var iso = D.iso, c = iso.center(s[1], s[2], B.map && B.map.gz ? B.map.gz(s[1], s[2]) : 0), x0 = iso.cam.x, y0 = iso.cam.y;
    iso.cam.x = Math.round(c.x); iso.cam.y = Math.round(c.y + (0.5 - EW.GLIDE.at) * D.H / iso.zoom); if (D.ui.clampCam) D.ui.clampCam();
    var w = { x: iso.cam.x, y: iso.cam.y }; iso.cam.x = x0; iso.cam.y = y0; return w;
  };
  P.ready = function (n) {
    var B = P.B(); for (var i = 0; i < n; i++) { D.update(); D.draw(); P.f++; }
    B = P.B();
    return { battle: B instanceof D.Battle, held: !!(D.spr.held && D.spr.held(B, true)), t: B && B.t, roam: !!(B && B.roam), mode: B && B.roam && B.roam.mode, req: B && B.req ? Object.keys(B.req).join(',') : '', up: !!(T.bar && T.bar.up), key: B instanceof D.Battle ? P.key(B) : null };
  };
  P.step = function (n) {
    var out = [];
    for (var i = 0; i < n; i++) {
      D.update(); D.draw(); P.f++;
      var B = P.B(), g = EW.glide, cam = D.iso.cam, r = { f: P.f, t: B.t, cx: cam.x, cy: cam.y, z: D.iso.zoom, on: !!(g && g.on), ph: g && g.on ? g.phase : null, k: g ? g.k : null, gt: g && g.on ? g.t : null,
        done: T.walk(o.id).done.slice(), party: P.party(B), units: B.roam ? '' : P.units(B), round: B.round || 0, active: B.active ? B.active.id : null, req: B.req ? Object.keys(B.req).join(',') : '', played: P.played.length, why: g ? g.why || null : null };
      if (g && g.on && g.phase === 'hold') {
        var s = DS.EYES[o.id].steps[g.list[g.k]], c = D.iso.center(s[1], s[2], B.map && B.map.gz ? B.map.gz(s[1], s[2]) : 0), p = D.iso.toScreen(c.x, c.y), w = P.want(B, s);
        r.step = g.list[g.k]; r.sx = p.x; r.sy = p.y; r.wx = w.x; r.wy = w.y;
        r.arrow = !!(EW.marked && EW.markedN === EW.drawN && EW.marked[0] === s[1] && EW.marked[1] === s[2]); // (her arrow over it in this picture)
      }
      out.push(r);
    }
    return out;
  };
  return { steps: DS.EYES[o.id].steps, kind: DS.EYES[o.id].kind, glide: EW.GLIDE, W: D.W, H: D.H };
})
"""


def drive(br, port, name, rid, door, kind=None, extra=None, stop_after=None, glide=True):
    from playwright.sync_api import TimeoutError as PWTimeout
    ctx = br.new_context(viewport={'width': 960, 'height': 620})
    ctx.add_init_script(INIT % json.dumps(rid))
    page = ctx.new_page()
    errs = []
    page.on('pageerror', lambda e: errs.append((str(e) + ' @ ' + ' '.join(str(getattr(e, 'stack', '') or '').split('\n')[1:3]))[:400]))
    url = 'http://127.0.0.1:%d/%s%stour=1' % (port, door, '&' if '?' in door else '?')
    res = {'case': name, 'id': rid, 'door': door, 'checks': [], 'errors': errs}
    ok = lambda c, s: res['checks'].append(('ok   ' if c else 'FAIL ') + s)
    try:
        page.goto(url)
        page.wait_for_function('window.D16 && D16.Battle && D16.eyeswalk && window.DS && DS.TOUR && DS.TOUR.bar && D16.top && D16.top()', timeout=90000, polling=100)
    except PWTimeout:
        ok(False, 'the door loaded with her bar (%s)' % url)
        ctx.close()
        return res
    if not page.evaluate('!!(D16.eyeswalk.glideTick && D16.eyeswalk.GLIDE)'):
        ok(False, 'deep16/js/eyeswalk.js has THE GLIDE (EW.glideTick)')
        ctx.close()
        return res
    info = page.evaluate(HELPERS + '(%s)' % json.dumps({'id': rid, 'kind': kind, 'extra': extra}))
    res['steps'] = info['steps']
    # the floor up: its figures in, a roam floor in walk (a fight: its entry card, or past it)
    st = None
    for _ in range(240):
        st = page.evaluate('__P.ready(5)')
        if st['battle'] and not st['held'] and st['t'] > 5 and (not st['roam'] or st['mode'] == 'walk'):
            break
        time.sleep(0.05)
    res['floor'] = st
    ok(bool(st and st['battle'] and not st['held']), 'the door\'s floor is up, its figures in (%s)' % json.dumps(st))
    key = st and st['key']
    here = [i for i, s in enumerate(info['steps']) if s[0] == key]
    res['key'], res['here'] = key, here
    # her card as the door left it: up (a row with asks on a door his hands work, js/tour.js T.mount) -- and nothing glides under it
    up0 = page.evaluate('!!DS.TOUR.bar.up')
    if up0:
        s0 = page.evaluate('__P.step(90)')
        ok(not any(r['on'] for r in s0) and s0[-1]['cx'] == s0[0]['cx'] and s0[-1]['cy'] == s0[0]['cy'], 'her card up at the door (%d frames): no glide under it, the camera still' % len(s0))
    # the card laid down, as the seat's tour.js will for a places row (the stand-in for its arriving down)
    page.evaluate('(function () { DS.TOUR.bar.up = false; DS.TOUR.bar.draw(); })()')
    frames = []
    entry_answered = False
    for chunk in range(40):
        fr = page.evaluate('__P.step(100)')
        frames += fr
        # a fight's entry card that waits on a key (B.canSwap): answered as he would before anything glides (the fight's own card, not the glide)
        if not entry_answered and fr[-1]['req'] == 'entry' and fr[-1]['t'] > 300:
            page.evaluate('D16.top().answer()')
            entry_answered = True
        if stop_after is not None and any(r['on'] for r in frames) and sum(1 for r in frames if r['on']) >= stop_after:
            break
        if not glide and len(frames) >= 900:
            break
        if glide and frames[-1]['played'] and len(frames) - next(i for i, r in enumerate(frames) if r['played']) > 300:
            break
    res['entryAnswered'] = entry_answered
    on = [i for i, r in enumerate(frames) if r['on']]
    if not glide:
        g = page.evaluate('D16.eyeswalk.glide === null && !D16.eyeswalk.glided')
        ok(not on and g,'a row of kind %r with steps on this floor (%s, %d here): no glide in %d frames' % (info['kind'], key, len(here), len(frames)))
        ok(frames[-1]['played'] == 0, 'played never called')
        ok(len(set(r['party'] for r in frames)) == 1, 'the party where it stood')
        ctx.close()
        return res
    ok(bool(here), 'steps on this floor (%s): %s' % (key, here))
    ok(bool(on), 'the glide started with no input from him, %d frames after her card went down' % (on[0] if on else -1))
    if not on:
        ctx.close()
        return res
    g0, g1 = on[0], on[-1]
    if stop_after is not None:
        # a key from him mid-glide (dispatched at the canvas, as the page's focus has it): the glide stops, the key goes no further, nothing played
        pre = page.evaluate('(function () { var g = D16.eyeswalk.glide; return { on: g.on, rest: g.rest, phase: g.phase, k: g.k, up: !!DS.TOUR.bar.up }; })()')
        ok(pre['on'] and not pre['up'], 'mid-glide before the key (%s, step %s), her card down (up: %s -- up, a key is hers)' % (pre['phase'], pre['k'], pre['up']))
        ok(bool(pre['rest']) and extra[0] in pre['rest'], 'the rest said: "%s"' % pre['rest'])
        after = page.evaluate("(function () { var c = D16.canvas; c.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', key: 'e', bubbles: true, cancelable: true })); var g = D16.eyeswalk.glide; return { on: g.on, why: g.why, pressed: D16.input.pressed('a') }; })()")
        ok(not after['on'] and after['why'] == 'key', 'the key stopped it (%s)' % after['why'])
        ok(not after['pressed'], 'the key went no further: the game never heard E')
        post = page.evaluate('__P.step(240)')
        ok(all(not r['on'] for r in post) and post[-1]['played'] == 0, 'stopped: no glide after, played never called')
        ok(len(set(r['party'] for r in frames + post)) == 1, 'the party where it stood')
        cam_moved = len(set((r['cx'], r['cy']) for r in post))
        ok(cam_moved == 1, 'the camera left where the glide stopped it (%d positions in 240 frames)' % cam_moved)
        ctx.close()
        return res
    # the holds, in the row's order
    holds = []
    for i, r in enumerate(frames):
        if r['ph'] == 'hold' and (i == 0 or frames[i - 1]['ph'] != 'hold' or frames[i - 1]['k'] != r['k']):
            holds.append(i)
    order = [frames[i]['step'] for i in holds]
    ok(order == here, 'held on each step here in the row\'s order: %s (want %s)' % (order, here))
    W, H = info['W'], info['H']
    for i in holds:
        span = [r for r in frames[i:] if r['ph'] == 'hold' and r['k'] == frames[i]['k']]
        r = frames[i]
        s = info['steps'][r['step']]
        at = abs(r['cx'] - r['wx']) <= 1 and abs(r['cy'] - r['wy']) <= 1
        still = len(set((x['cx'], x['cy']) for x in span)) == 1
        on_screen = 8 <= r['sx'] <= W - 8 and 8 <= r['sy'] <= H - 8
        arrows = sum(1 for x in span if x.get('arrow'))
        ok(at and still and on_screen and arrows == len(span), 'step %d (%s %d,%d "%s"): camera on it, held still %d frames (%.1f s), its square on screen at %d,%d (%d,%d wanted, the floor\'s bounds kept), her arrow over it %d of %d frames' % (
            r['step'], s[0], s[1], s[2], s[3], len(span), len(span) / 60.0, r['sx'], r['sy'], W // 2, int(H * info['glide']['at']), arrows, len(span)))
    # the pans: eased over frames, never a cut
    for j, i in enumerate(holds):
        a = (holds[j - 1] + 1) if j else g0
        pan = frames[a:i + 1]
        pan = [x for x in pan if x['ph'] == 'pan' or x is frames[i]]
        jumps = [max(abs(pan[q]['cx'] - pan[q - 1]['cx']), abs(pan[q]['cy'] - pan[q - 1]['cy'])) * pan[q]['z'] for q in range(1, len(pan))]
        d = max(abs(pan[-1]['cx'] - pan[0]['cx']), abs(pan[-1]['cy'] - pan[0]['cy'])) * pan[-1]['z']
        big = max(jumps) if jumps else 0
        ok(d == 0 or (len(pan) >= info['glide']['min'] and big <= max(12, d / 8.0)), 'pan to step %d: %d frames, %d screen px, the most in one frame %.1f px -- a pan, not a cut' % (frames[i]['step'], len(pan), d, big))
    # ticked, each as its hold ends, and played once, after the last
    last = frames[g1 + 1] if g1 + 1 < len(frames) else frames[-1]
    ok(sorted(last['done']) == sorted(set(last['done'])) and all(i in last['done'] for i in here), 'every step here ticked seen: %s' % last['done'])
    grow = []
    for r in frames:
        if r['done'] and (not grow or grow[-1] != r['done']):
            grow.append(r['done'])
    ok([d[-1] for d in grow] == here, 'ticked in order, one as each hold ended: %s' % [d[-1] for d in grow])
    pl = page.evaluate('__P.played')
    ok(len(pl) == 1 and pl[0]['what'] == 'scene' and frames[-1]['played'] == 1, 'DS.TOUR.played called once, with "scene" (%d frames on): %s' % (len(frames) - g1 - 1, pl))
    ok(frames[g1]['played'] == 0 and g1 + 1 < len(frames) and frames[g1 + 1]['played'] == 1 and frames[g1 + 1]['why'] == 'played',
       'played came in the frame the last hold ended, after its tick (the glide\'s last frame %s)' % frames[g1]['f'])
    ok(len(set(r['party'] for r in frames[:g1 + 2])) == 1, 'the party never moved, the door to the glide\'s end (%s)' % frames[0]['party'][:120])
    if not frames[0]['units'] == '':
        during = frames[g0:g1 + 1]
        ok(len(set(r['units'] for r in during)) == 1 and len(set(r['round'] for r in during)) == 1 and len(set(r['active'] for r in during)) == 1,
           'the fight held while it glided: no one moved, round %s, no turn taken' % during[0]['round'])
        tail = frames[g1 + 1:]
        ok(any(r['round'] > during[-1]['round'] or r['active'] != during[-1]['active'] for r in tail), 'and the fight went on after it (round %s by the end)' % tail[-1]['round'])
    xp = page.evaluate('(function () { var w = DS.TOUR.walk(__P.id); return { xp: !!w.xp, up: !!DS.TOUR.bar.up, walked: !!DS.TOUR.bar.walked }; })()')
    res['checks'].append('info the walk\'s own EVERY STEP SEEN after it (js/eyeswalk.js EW.tick, roam floors only): xp %s, her card up %s' % (xp['xp'], xp['up']))
    res['holdsAt'] = [frames[i]['f'] for i in holds]
    res['glideFrames'] = [frames[g0]['f'], frames[g1]['f']]
    res['frames'] = len(frames)
    ctx.close()
    return res


def drive_moment(br, port, name, rid, door):
    # THE MOMENT AT A STEP (12-04, the seat; Griz: "do the place ones too, we're setting the format for the seat that's going to build them from future eye rows"):
    # a question tied to a step (its cue 'step<i>') comes up at that step's hold, the glide held on the spot; R glides back to it and asks again; Y lets it go on
    from playwright.sync_api import TimeoutError as PWTimeout
    ctx = br.new_context(viewport={'width': 960, 'height': 620})
    ctx.add_init_script(INIT % json.dumps(rid))
    page = ctx.new_page()
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)[:400]))
    res = {'case': name, 'id': rid, 'door': door, 'checks': [], 'errors': errs}
    ok = lambda c, s: res['checks'].append(('ok   ' if c else 'FAIL ') + s)
    try:
        page.goto('http://127.0.0.1:%d/%s&tour=1' % (port, door))
        page.wait_for_function('window.D16 && D16.Battle && D16.eyeswalk && window.DS && DS.TOUR && DS.TOUR.bar && D16.top && D16.top()', timeout=90000, polling=100)
    except PWTimeout:
        ok(False, 'the door loaded with her bar'); ctx.close(); return res
    page.evaluate(HELPERS + '(%s)' % json.dumps({'id': rid, 'kind': 'places', 'moments': True}))
    # the row's questions tied to its steps, her card mounted again on them (as the card seat writes them: cues 'step<i>')
    page.evaluate("(function () { var r = DS.EYES[__P.id]; r.asks = ['Does the first spot read?', 'Does the second spot read?', 'Does the whole place read?']; r.cues = ['step0', 'step1', null]; DS.TOUR.mount(0); })()")
    for _ in range(240):
        st = page.evaluate('__P.ready(5)')
        if st['battle'] and not st['held'] and st['t'] > 5:
            break
        time.sleep(0.05)
    key = lambda code, k: page.evaluate("(function () { document.body.dispatchEvent(new KeyboardEvent('keydown', { code: %s, key: %s, bubbles: true })); document.body.dispatchEvent(new KeyboardEvent('keyup', { code: %s, key: %s, bubbles: true })); })()" % (json.dumps(code), json.dumps(k), json.dumps(code), json.dumps(k)))
    state = "(function () { var g = D16.eyeswalk.glide, B = DS.TOUR.bar; return { holding: !!DS.TOUR.holding, up: !!B.up, q: B.asking && B.ask ? B.asking.asks[B.ask.i].q : null, on: !!(g && g.on), step: g && g.list ? g.list[g.k] : null, ph: g && g.on ? g.phase : null, cam: [D16.iso.cam.x, D16.iso.cam.y], replayer: typeof DS.TOUR.replayer }; })()"
    def until_held(limit=60, answer_entry=True):
        for _ in range(limit):
            fr = page.evaluate('__P.step(50)')
            if answer_entry and fr[-1]['req'] == 'entry' and fr[-1]['t'] > 300:
                page.evaluate('D16.top().answer()')
            s = page.evaluate(state)
            if s['holding']:
                return s
        return page.evaluate(state)
    s1 = until_held()
    ok(s1['holding'] and s1['up'] and s1['step'] == 0 and s1['ph'] == 'hold' and s1['q'] == 'Does the first spot read?', 'step 0\'s question at its hold, the glide held there, her box up (%s)' % json.dumps(s1))
    page.evaluate('__P.step(120)')
    s2 = page.evaluate(state)
    ok(s2['holding'] and s2['step'] == 0 and s2['cam'] == s1['cam'], '120 frames on: still held on step 0, the camera where it was')
    key('KeyR', 'r')
    s3 = page.evaluate(state)
    ok(s3['replayer'] == 'function' and not s3['holding'] and not s3['up'] and s3['on'], 'R: her box down, the glide going again (%s)' % json.dumps(s3))
    s4 = until_held(answer_entry=False)
    ok(s4['holding'] and s4['step'] == 0 and s4['q'] == 'Does the first spot read?', 'R glided back to step 0 and asked again (%s)' % json.dumps(s4))
    key('KeyY', 'y')
    s5 = until_held(answer_entry=False)
    ok(s5['holding'] and s5['step'] == 1 and s5['q'] == 'Does the second spot read?', 'Y: on to step 1, its question at its hold (%s)' % json.dumps(s5))
    key('KeyY', 'y')
    for _ in range(40):
        fr = page.evaluate('__P.step(50)')
        if fr[-1]['played']:
            break
    pl = page.evaluate('__P.played')
    ans = page.evaluate("(function () { var s = DS.TOUR.bar.ask; return s ? s.ans.map(function (x) { return x ? x.a : null; }) : null; })()")
    ok(len(pl) == 1 and pl[0]['what'] == 'scene' and ans[:2] == ['yes', 'yes'], 'the glide went on to its end and played once (%s); the step questions answered %s, the whole place\'s left for the end' % (pl, ans))
    ctx.close()
    return res


def main(argv):
    from playwright.sync_api import sync_playwright
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    cases = [
        ('roam: a places row on the Halfway Inn\'s floor', 'eyes-barn-bays-1124', 'deep16/?roam=halfway&hour=10&day=10&at=11,6&lvl=3&fresh=1124h', dict(kind='places')),
        ('fight: a places row on a fight\'s map', 'eyes-point-1203', 'deep16/?fight=chuul-ladder&lvl=3&fresh=1203p', dict(kind='places')),
        ('other: a rules row with steps on this floor', 'eyes-town-clock-1125', 'deep16/?roam=silverton&hour=10&lvl=3&fresh=1125t', dict(glide=False)),
        ('stop: a key mid-glide, one step on another floor', 'eyes-barn-bays-1124', 'deep16/?roam=halfway&hour=10&day=10&at=11,6&lvl=3&fresh=1124h', dict(kind='places', extra=['halfway_up', 2, 2, 'a step upstairs'], stop_after=60)),
    ]
    only = [a for a in argv if a != 'json'] # (roam / fight / other / stop: those cases alone)
    if only:
        cases = [c for c in cases if c[0].split(':')[0] in only]
    out = []
    t0 = time.time()
    with sync_playwright() as p:
        br = p.chromium.launch(executable_path=BROWSER, args=EXTRA + ['--autoplay-policy=no-user-gesture-required'])
        for name, rid, door, kw in cases:
            t1 = time.time()
            r = drive(br, port, name, rid, door, **kw)
            r['seconds'] = round(time.time() - t1, 1)
            out.append(r)
        if not only or 'moment' in only: # (THE MOMENT AT A STEP: a question tied to a step, asked at its hold; R glides back to it)
            t1 = time.time()
            r = drive_moment(br, port, 'moment: a step\'s question at its hold', 'eyes-point-1203', 'deep16/?fight=chuul-ladder&lvl=3&fresh=1203p')
            r['seconds'] = round(time.time() - t1, 1)
            out.append(r)
        br.close()
    srv.shutdown()
    red = False
    for r in out:
        print('%s  [%s, %s s]' % (r['case'], r['id'], r.get('seconds')))
        for c in r['checks']:
            print('   ' + c)
            red = red or c.startswith('FAIL')
        if r['errors']:
            print('   page errors: ' + ' | '.join(r['errors']))
            red = True
    if 'json' in argv:
        print(json.dumps([{k: v for k, v in r.items()} for r in out], indent=1, default=str))
    print('glide-probe-1204: %d cases, %.0f s' % (len(out), time.time() - t0))
    print('RED' if red else 'GREEN')
    return 1 if red else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
