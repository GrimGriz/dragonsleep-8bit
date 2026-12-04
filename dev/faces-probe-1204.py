r"""THE PORTRAITS' SHOW PLAYS ITSELF ON A CARD, probed (12-04, the eyes seat's runner; Griz, of Sylvia's cards: "the battle plays then a pop-up (Does X (keep
back) look right? (Yes, No, Replay) - with a notes box that pops up on "No". Then scene replays for the next question. All questions answered finishes the
card and flips the next one."; for the talking portraits, the seat's plan he approved: "the portrait plays each mood with a line spoken over it, then the
questions"). deep16/js/counter.js PortraitShow / C.autoFaces: on a page with her bar (js/tour.js DS.TOUR.bar) each face stays up C.FACE_DWELL (or its row's
length, C.faceLen) and goes on by itself; after the last face of the last keeper DS.TOUR.played('scene') and the show starts over; a key or a click still
steps at once; off a card nothing changes.

This opens the real page (deep16/index.html, its main.js), served over http, in the benches' headless browser (bench16.browser(), Playwright's shell):
  ON A CARD  deep16/?portraits&who=hask,tobin&tour=1, a deck of one portraits row in localStorage (dsl-swann-deck:v1), DS.TOUR.played stubbed to count;
             the loop paused and D16.update()/draw() stepped by hand (headless never advances it on its own terms): the faces in order with no input, each
             up its dwell; played once at the end of the pass and not before; the show starts over (hask's first face, never the title); a second pass,
             a second call; a key (E, a real keydown) and a click (the words' box, by the input's own state) step at once.
  OFF A CARD the same door with no &tour=: no bar, 900 frames and the first face still up, played never called; E steps at once as ever.
Run from PowerShell: python dev/faces-probe-1204.py -- prints ok / FAIL lines and GREEN or RED, exits 1 on RED.
"""
import asyncio, json, os, sys, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
_spec = importlib.util.spec_from_file_location('eyesharvest', os.path.join(HERE, 'eyes-harvest.py')); EH = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(EH)

WHO = ['hask', 'tobin']
DOOR = 'deep16/?portraits&who=' + ','.join(WHO)
DKEY = 'dsl-swann-deck:v1'
bad = []
def ok(c, what):
    print(('ok   ' if c else 'FAIL ') + what, flush=True)
    if not c: bad.append(what)

READY = r"""() => { var D = window.D16; if (!D || !D.top || !D.counter) return null; var t = D.top(); return t ? (t.kind || '?') : null; }"""

# the rows whose door is a portraits door (the deck's card): hask's own if it is there
FIND_ROW = r"""() => { var E = (window.DS || {}).EYES || {}, ids = Object.keys(E).filter(function (k) { return /^deep16\/\?portraits\b/.test(String(E[k].url || '')); });
  return { n: ids.length, pick: ids.indexOf('eyes-hask-portrait-1121') >= 0 ? 'eyes-hask-portrait-1121' : ids[0] || null }; }"""

# the loop paused, played stubbed, the show made afresh from the door's own address (as main.js does) so its first frame is frame 0 here
SETUP = r"""() => {
  var D = window.D16, C = D.counter, DS = window.DS || {}, T = DS.TOUR;
  D.paused = true;
  var P = window.__fp = { calls: [], seq: [], f: 0, lastW: null, lastKey: null };
  P.rec = function () { // (every change of what is on top -- the keeper, the face, the page -- with its frame)
    var t = D.top(), s = t ? { kind: t.kind || '?', id: t.id || null, face: (t.wait && t.wait.face) || null, page: t.page || 0, w: t.wait || null } : { kind: 'none' }, key = s.kind + '|' + s.id + '|' + s.face + '|' + s.page;
    if (s.w !== P.lastW || key !== P.lastKey) { P.seq.push({ f: P.f, kind: s.kind, id: s.id, face: s.face, page: s.page }); P.lastW = s.w; P.lastKey = key; }
    return s;
  };
  if (T) T.played = function (what) { var ps = D.scenes.filter(function (s) { return s.kind === 'portraitshow'; })[0]; P.calls.push({ what: what, f: P.f, k: ps ? ps.k : null, loops: ps ? ps.loops || 0 : null }); return true; };
  D.scenes.length = 0; D.push(C.portraitShow(window.location.search));
  var faces = {}; ['hask', 'tobin'].forEach(function (id) { var sh = D.SHEETS['pt_' + id]; faces[id] = sh ? Object.keys(sh.anims) : null; });
  var lens = {}; ['hask', 'tobin'].forEach(function (id) { var sh = D.SHEETS['pt_' + id]; if (sh) Object.keys(sh.anims).forEach(function (f) { lens[id + ':' + f] = C.faceLen({ sheet: 'pt_' + id }, f); }); });
  return { bar: !!(T && T.bar), barUp: !!(T && T.bar && T.bar.up), dwell: C.FACE_DWELL, faces: faces, lens: lens, onCard: C.onCard(), loadState: window.D16LOAD ? window.D16LOAD.state : 'none' };
}"""

# n frames stepped by hand; every change of what is on top (the keeper, the face, the page) logged with its frame
STEP = r"""(n) => {
  var D = window.D16, P = window.__fp, errs = [];
  for (var i = 0; i < n; i++) {
    try { D.update(); if (P.f % 30 === 0) D.draw(); } catch (e) { errs.push(String(e && e.stack || e).slice(0, 300)); break; }
    P.f++; P.rec();
  }
  var t = D.top();
  return { errs: errs, seq: P.seq, calls: P.calls, f: P.f, top: t ? t.kind : null, topId: t ? t.id || null : null };
}"""

NOW = r"""() => { var D = window.D16, t = D.top(), T = (window.DS || {}).TOUR; return { kind: t ? t.kind : null, id: t ? t.id || null : null, face: t && t.wait ? t.wait.face || null : null, page: t ? t.page || 0 : 0, f: window.__fp.f, barUp: !!(T && T.bar && T.bar.up) }; }"""

# a click on the words' box, by the input's own state (the canvas's own mapping left alone): one frame, as a real click's would be read
CLICK = r"""() => { var D = window.D16, I = D.input, L = D.counter.LAYOUT.words; I.mouse.inside = true; I.mouse.x = L[0] + 20; I.mouse.y = L[1] + 20; I.mouse.click = true; I.mouse.moved = true;
  D.update(); window.__fp.f++; window.__fp.rec(); I.mouse.inside = false; I.mouse.x = -1; I.mouse.y = -1; var t = D.top(); return { kind: t.kind, id: t.id || null, face: t.wait ? t.wait.face || null : null, page: t.page || 0, f: window.__fp.f }; }"""

# the two branches hask and tobin never take: words that run to a second page (a page each its dwell, then the face goes on), and a row of frames longer
# than the dwell (a portrait's row of several frames other than the idle -- the work, a stretch: up its length, C.faceLen)
ROWS = r"""() => {
  var D = window.D16, C = D.counter, out = {};
  function run(cu, n) { D.scenes.length = 0; D.push(cu); var seen = [], last = null; for (var i = 1; i <= n; i++) { D.update(); var t = D.top(), k = t === cu && !cu.done ? (cu.wait && cu.wait.face) + '/' + cu.page : 'closed'; if (k !== last) { seen.push([i, k]); last = k; } } return seen; }
  var long = []; for (var i = 0; i < 40; i++) long.push('A line of words long enough to wrap in the box, the ' + i + 'th of them.');
  var cu = C.autoFaces(new C.Counter(null, { id: 'hask', name: 'Hask', place: 'THE PROBE', what: '', script: function* (s) { yield s.say(long, 'idle'); yield s.say(['the next face'], 'attentive'); } }));
  out.pages = cu.pages.length; out.paged = run(cu, cu.pages.length * C.FACE_DWELL + C.FACE_DWELL + 5);
  var row = null, rows = 0; Object.keys(D.SHEETS).forEach(function (n) { var sh = D.SHEETS[n]; if (!sh.portrait) return; Object.keys(sh.anims).forEach(function (a) { var f = sh.anims[a].frames; if (a !== 'idle' && f > 1) { rows++; if (!row || f > row.frames) row = { sheet: n, anim: a, frames: f }; } }); }); // (the longest such row of any portrait)
  out.rows = rows;
  out.row = row;
  if (row) {
    row.fps = C.WORK.fps; row.len = C.faceLen({ sheet: row.sheet }, row.anim); row.want = Math.max(C.FACE_DWELL, Math.ceil(row.frames * 60 / C.WORK.fps + C.WORK.hold));
    var cr = C.autoFaces(new C.Counter(null, { id: 'probe', name: 'Probe', place: 'THE PROBE', what: '', script: function* (s) { yield s.say(['a row of frames'], row.anim); yield s.say(['the next face'], 'idle'); } }));
    cr.sheet = row.sheet; out.rowRun = run(cr, row.len + 10);
  }
  return out;
}"""

ONE = r"""() => { var D = window.D16; D.update(); window.__fp.f++; window.__fp.rec(); var t = D.top(); return { kind: t.kind, id: t.id || null, face: t.wait ? t.wait.face || null : null, page: t.page || 0, f: window.__fp.f }; }"""


async def open_door(br, base, url, init=None):
    ctx = await br.new_context(viewport={'width': 960, 'height': 540})
    if init: await ctx.add_init_script(init)
    pg = await ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.goto(base + url, wait_until='load', timeout=60000)
    k = None
    for _ in range(80):
        k = await pg.evaluate(READY)
        if k == 'counter': break
        await pg.wait_for_timeout(200)
    return ctx, pg, k, errs


def faces_of(seq):
    """the counter's faces in the order they came up: [(frame, keeper, face)] -- a page turned within a face is not a new face"""
    out = []
    for e in seq:
        if e['kind'] != 'counter': continue
        if out and out[-1][1] == e['id'] and out[-1][2] == e['face'] and e['page'] > 0: continue
        out.append((e['f'], e['id'], e['face']))
    return out
def fmt(x): return '%s:%s@%d' % (x[1], x[2], x[0]) # (keeper:face@frame)


async def on_card(br, base, row):
    init = "try { localStorage.setItem(%s, %s); localStorage.removeItem('dsl-swann-asking:v1'); } catch (e) {}" % (json.dumps(DKEY), json.dumps(json.dumps({'no': 1, 'ids': [row], 'shown': []})))
    ctx, pg, k, perr = await open_door(br, base, DOOR + '&tour=1', init)
    try:
        ok(k == 'counter', 'ON A CARD  the door opens on a keeper\'s counter screen (top: %s)' % k)
        S = await pg.evaluate(SETUP)
        ok(S['bar'] and S['onCard'], 'ON A CARD  her bar is up over the page (DS.TOUR.bar set; card %s on arrival; D16LOAD %s)' % ('up' if S['barUp'] else 'down', S['loadState']))
        exp = [(id_, f) for id_ in WHO for f in (S['faces'][id_] or [])]
        dwell = S['dwell']
        print('      faces asked: ' + ', '.join('%s:%s' % x for x in exp))
        print('      each face\'s length (C.faceLen, frames at 60 a second): ' + ', '.join('%s %d' % (k_, v) for k_, v in sorted(S['lens'].items())))
        npass = sum(max(dwell, S['lens'].get('%s:%s' % x, dwell)) for x in exp) + 2 * len(WHO) + 5
        # the first pass, and a little past its end
        R = await pg.evaluate(STEP, npass + 60)
        ok(not R['errs'], 'ON A CARD  %d frames stepped and drawn, nothing thrown%s' % (R['f'], '' if not R['errs'] else ': ' + R['errs'][0]))
        fs = faces_of(R['seq'])
        calls = R['calls']
        c1 = calls[0]['f'] if calls else None
        first = [x for x in fs if c1 is None or x[0] <= c1]
        got = [(x[1], x[2]) for x in first]
        print('      the first pass: ' + ', '.join('%s:%s@%d' % (x[1], x[2], x[0]) for x in first))
        ok(got == exp, 'ON A CARD  with no input, every face of %s in order, one after another (%d of %d)' % (' then '.join(WHO), len(got), len(exp)))
        gaps = [(first[i][1], first[i][2], first[i + 1][0] - first[i][0]) for i in range(len(first) - 1)]
        if c1 is not None and first: gaps.append((first[-1][1], first[-1][2], c1 - first[-1][0]))
        short = [g for g in gaps if g[2] < max(dwell, S['lens'].get('%s:%s' % (g[0], g[1]), dwell))]
        long_ = [g for g in gaps if g[2] > max(dwell, S['lens'].get('%s:%s' % (g[0], g[1]), dwell)) + 3]
        ok(gaps and not short and not long_, 'ON A CARD  each face up its own length, %d to %d frames (%.1f to %.1f s; asked: at least %d, a row longer than that its length)%s' % (
            min(g[2] for g in gaps) if gaps else -1, max(g[2] for g in gaps) if gaps else -1, (min(g[2] for g in gaps) if gaps else 0) / 60.0, (max(g[2] for g in gaps) if gaps else 0) / 60.0, dwell,
            ('' if not short else ' SHORT ' + str(short)) + ('' if not long_ else ' LONG ' + str(long_))))
        ok(len(calls) == 1 and calls[0]['what'] == 'scene', 'ON A CARD  DS.TOUR.played called once after the pass, with \'scene\' (calls: %s)' % json.dumps(calls))
        ok(c1 is not None and first and c1 >= first[-1][0] + dwell, 'ON A CARD  ...and only after the last face of the last keeper had its time (last face up at %s, played at %s)' % (first[-1][0] if first else None, c1))
        after = [x for x in fs if c1 is not None and x[0] > c1]
        ok(after and (after[0][1], after[0][2]) == exp[0] and R['top'] == 'counter', 'ON A CARD  the show starts over from the first keeper\'s first face, never the title (next: %s; top now %s %s)' % (
            fmt(after[0]) if after else None, R['top'], R['topId']))
        # a second pass: a second call (tour.js keeps the card to one raise a page: T.played's playedOnce)
        R2 = await pg.evaluate(STEP, npass)
        ok(not R2['errs'] and len(R2['calls']) == 2 and R2['top'] == 'counter', 'ON A CARD  a second pass plays itself too and ends in a second call (calls: %d, top %s %s)' % (len(R2['calls']), R2['top'], R2['topId']))
        # a key from him steps at once: the card laid down first if it is up (its keys are the card's), then E
        await pg.evaluate(STEP, 40)
        n0 = await pg.evaluate(NOW)
        if n0['barUp']: await pg.keyboard.press('Escape')
        n1 = await pg.evaluate(NOW)
        await pg.keyboard.press('e')
        n2 = await pg.evaluate(ONE)
        ok(not n1['barUp'] and (n2['id'], n2['face'], n2['page']) != (n1['id'], n1['face'], n1['page']), 'ON A CARD  E (a real keydown, the card down) steps at once, 40 frames into a face: %s:%s -> %s:%s' % (n1['id'], n1['face'], n2['id'], n2['face']))
        await pg.evaluate(STEP, 40)
        n3 = await pg.evaluate(NOW)
        n4 = await pg.evaluate(CLICK)
        ok((n4['id'], n4['face'], n4['page']) != (n3['id'], n3['face'], n3['page']), 'ON A CARD  a click on the words steps at once, 40 frames into a face: %s:%s -> %s:%s' % (n3['id'], n3['face'], n4['id'], n4['face']))
        # and the face a key brought up still gets its full time before going on by itself
        R3 = await pg.evaluate(STEP, dwell + 5)
        f3 = [x for x in faces_of(R3['seq']) if x[0] >= n4['f']]
        ok(len(f3) == 2 and f3[0][0] == n4['f'] and f3[1][0] - f3[0][0] >= dwell, 'ON A CARD  the face a click brought up still gets its full time before going on (%s)' % (', '.join(fmt(x) for x in f3)))
        W = await pg.evaluate(ROWS)
        pg_ = W['paged']; want = [[1 + dwell * i, 'idle/%d' % i] for i in range(W['pages'])] + [[1 + dwell * W['pages'], 'attentive/0']]
        ok(W['pages'] > 1 and [x[1] for x in pg_[:len(want)]] == [x[1] for x in want] and all(pg_[i + 1][0] - pg_[i][0] == dwell for i in range(len(want) - 1)), 'ON A CARD  words on %d pages: a page each %d frames, then the next face (%s)' % (
            W['pages'], dwell, ', '.join('%s@%d' % (x[1], x[0]) for x in pg_)))
        R_ = W.get('row')
        if R_:
            rr = W['rowRun']
            ok(R_['len'] == R_['want'] and len(rr) >= 2 and rr[1][0] - rr[0][0] == R_['len'], 'ON A CARD  the longest row of frames of any portrait (%s %s, %d frames at the counter\'s %d a second, its last held; %d such rows) is up its length: %d frames, %.1f s%s (%s)' % (
                R_['sheet'], R_['anim'], R_['frames'], R_['fps'], W['rows'], R_['len'], R_['len'] / 60.0, '' if R_['len'] > dwell else ' -- no portrait row is longer than the dwell today', ', '.join('%s@%d' % (x[1], x[0]) for x in rr)))
        else: print('      (no portrait sheet has a row of frames but its idle: the longer-row branch not run)')
        ok(not perr, 'ON A CARD  no page errors%s' % ('' if not perr else ': ' + perr[0]))
    finally:
        await ctx.close()


async def off_card(br, base):
    ctx, pg, k, perr = await open_door(br, base, DOOR)
    try:
        ok(k == 'counter', 'OFF A CARD the door opens on a keeper\'s counter screen (top: %s)' % k)
        S = await pg.evaluate(SETUP)
        ok(not S['bar'] and not S['onCard'], 'OFF A CARD no bar on the page (DS.TOUR.bar unset)')
        R = await pg.evaluate(STEP, 900)
        fs = faces_of(R['seq'])
        ok(not R['errs'] and len(fs) == 1 and R['top'] == 'counter' and not R['calls'], 'OFF A CARD 900 frames (15 s) with no input: the first face still up, played never called (faces seen: %s; top %s %s)' % (
            ', '.join(fmt(x) for x in fs), R['top'], R['topId']))
        n1 = await pg.evaluate(NOW)
        await pg.keyboard.press('e')
        n2 = await pg.evaluate(ONE)
        ok((n2['id'], n2['face']) != (n1['id'], n1['face']), 'OFF A CARD E steps at once as ever: %s:%s -> %s:%s' % (n1['id'], n1['face'], n2['id'], n2['face']))
        R2 = await pg.evaluate(STEP, 600)
        ok(len(faces_of(R2['seq'])) == 2, 'OFF A CARD ...and the next face waits for him too (600 frames, no step)')
        ok(not perr, 'OFF A CARD no page errors%s' % ('' if not perr else ': ' + perr[0]))
    finally:
        await ctx.close()


async def main():
    from playwright.async_api import async_playwright
    httpd, base = EH.serve()
    try:
        async with async_playwright() as p:
            br = await EH.launch(p)
            # a real row whose door is a portraits door, read off js/eyes.js in the page (the deck's one card)
            ctx, pg, k, _ = await open_door(br, base, DOOR)
            F = await pg.evaluate(FIND_ROW); await ctx.close()
            ok(bool(F['pick']), 'the deck\'s card: %s (one of %d eyes rows on a portraits door)' % (F['pick'], F['n']))
            if F['pick']: await on_card(br, base, F['pick'])
            await off_card(br, base)
            await br.close()
    finally: httpd.shutdown()

asyncio.run(main())
print('FACES %s (%d failed)' % ('GREEN' if not bad else 'RED', len(bad)))
sys.exit(1 if bad else 0)
