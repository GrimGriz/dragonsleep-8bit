"""THE STREAMED TABLE's relay on this PC (relay/README.md), 2027-01-02. There is no node here, so relay/src/worker.mjs itself runs in a hidden browser page, with small stand-ins for what
Cloudflare gives it: a socket pair, a store, an alarm.

  python dev/relay.py rules    carry deep16/cards-rules.js into relay/src/rules.mjs (after any change to the rules)
  python dev/relay.py check    whole games by four windows: no window sent another's cards, the host first, a drop and a return, a room put to sleep and woken, names; about ten seconds
  python dev/relay.py serve    the relay on http://localhost:8930, for the pages to be built against; Ctrl+C stops it"""
import asyncio, importlib.util, json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); SRC = os.path.join(ROOT, 'relay', 'src')
if hasattr(sys.stdout, 'reconfigure'): sys.stdout.reconfigure(encoding='utf-8', errors='replace')
read = lambda *p: open(os.path.join(*p), encoding='utf-8').read()


def carried(): return ('// deep16/cards-rules.js, whole: made by python dev/relay.py rules, never edited here\nconst root = {};\n(function () {\n' + read(ROOT, 'deep16', 'cards-rules.js') + '\n}).call(root);\nexport default root.LoneKing;\n')


# Cloudflare's part, stood in for: one object a room, its store outliving it (ROOMS.sleep drops the object and keeps the store and the sockets, as the real one may at any time)
STAND = r"""
import worker, { Room } from './worker.mjs';
import { named } from './names.mjs';
const OldResponse = Response; globalThis.Response = class extends OldResponse { constructor(b, o) { const s = o && o.status === 101; super(b, s ? {} : o); if (s) { this.up = true; this.webSocket = o.webSocket; } } };
class End { constructor() { this.other = null; this.att = null; this.open = true; this.hear = null; this.closed = null; this.back = []; }
  send(t) { if (!this.open) throw new Error('closed'); const o = this.other; if (o.hear) o.hear(t); else o.back.push(t); }
  close(c, why) { if (!this.open) return; this.open = this.other.open = false; if (this.other.closed) this.other.closed(c, why); }
  serializeAttachment(x) { this.att = JSON.stringify(x); } deserializeAttachment() { return JSON.parse(this.att); } }
globalThis.WebSocketPair = class { constructor() { this[0] = new End(); this[1] = new End(); this[0].other = this[1]; this[1].other = this[0]; } };
const rooms = {}; globalThis.FAST = false;
function room(code) {
  const q = rooms[code] = rooms[code] || { store: {}, socks: [], obj: null, at: null, timer: 0, gen: 0 }; if (q.obj) return q.obj; const gen = ++q.gen; let gate = Promise.resolve();
  const live = () => gen === q.gen; // (an object put to sleep no longer reaches the store, the sockets or the clock)
  const state = { storage: { get: async (k) => q.store[k], put: async (k, v) => { if (live()) q.store[k] = v; }, deleteAll: async () => { q.store = {}; q.obj = null; }, setAlarm: async (t) => { if (!live()) return; q.at = t; clearTimeout(q.timer); q.timer = setTimeout(async () => { const o = room(code); await o.gate; o.alarm(); }, Math.max(0, t - Date.now())); } },
    blockConcurrencyWhile: (f) => { gate = f(); return gate; }, getWebSockets: () => live() ? q.socks.filter((w) => w.open) : [], acceptWebSocket: (w) => { q.socks.push(w); w.hear = async (t) => { const o = room(code); await o.gate; o.webSocketMessage(w, t); }; w.closed = async () => { const o = room(code); await o.gate; o.webSocketClose(w); }; } };
  q.obj = new Room(state); q.obj.gate = gate; q.obj.fast = globalThis.FAST; const f = q.obj.fetch.bind(q.obj); q.obj.fetch = async (r) => { await gate; return f(typeof r === 'string' ? new Request(r) : r); }; return q.obj;
}
const env = { ROOMS: { idFromName: (c) => c, get: room } }, socks = {};
const ask = (path, o) => worker.fetch({ url: 'http://x' + path, method: o.method || 'GET', headers: new Map(Object.entries(o.headers || {})) }, env);
globalThis.RELAY = { rooms, named, room, sleep: (c) => { rooms[c].obj = null; rooms[c].gen++; clearTimeout(rooms[c].timer); rooms[c].timer = setTimeout(async () => { const o = room(c); await o.gate; o.alarm(); }, 30); },
  http: async (path, o) => { const r = await ask(path, o); return { status: r.status, body: await r.text(), cors: r.headers.get('Access-Control-Allow-Origin') }; },
  open: async (path, from, hear, closed) => { const r = await ask(path, { headers: { Origin: from, Upgrade: 'websocket' } }); if (!r.up) return null; const w = r.webSocket; w.hear = hear; w.closed = closed; w.back.splice(0).forEach(hear); return w; },
  up: async (id, path, from) => { const w = await globalThis.RELAY.open(path, from, (t) => pyout(id, t), (c, why) => { delete socks[id]; pyout(id, null); }); if (!w) return false; socks[id] = w; return true; }, in: (id, t) => { if (socks[id]) socks[id].send(t); }, down: (id) => { if (socks[id]) { const w = socks[id]; delete socks[id]; w.closed = null; w.close(1000, ''); } } };
globalThis.READY = true;
"""

CHECK = r"""async () => {
  const out = [], ok = (b, t) => out.push([!!b, t]), R = RELAY, L = (await import('./rules.mjs')).default, GH = 'https://grimgriz.github.io', nap = (ms) => new Promise((f) => setTimeout(f, ms)); FAST = true;
  const TABLE = 'ante,base,burnt,claim,clock,code,last,lead,limbo,owner,P,phase,pot,round,seats,t,turn,waiting', P = 'aces,armed,front,held,out,silver', VIEWP = 'aces,armed,front,held,hitBy,name,out,silver', keys = (o) => Object.keys(o).sort((a, b) => a.toLowerCase() < b.toLowerCase() ? -1 : 1).join();
  const until = async (f, ms) => { const end = Date.now() + (ms || 6000); while (Date.now() < end) { const v = f(); if (v) return v; await nap(4); } return null; };
  // a window: what it was sent, and a hand that plays by a house gambler from its own view alone
  async function win(code, play) { const w = { log: [], seat: null, key: null, no: [], play, hand: null, table: null, bad: [], asked: 0, mute: false, ev: [] };
    w.sock = await R.open('/room/' + code, GH, (t) => { const m = JSON.parse(t); w.log.push(t); if (m.t === 'you') { w.seat = m.seat; w.key = m.key; } if (m.t === 'no') w.no.push(m.why); if (m.t === 'ev') w.ev.push(m.ev); if (m.t === 'table') { w.table = m; if (m.P) { if (keys(m) !== TABLE.split(',').sort((a, b) => a.toLowerCase() < b.toLowerCase() ? -1 : 1).join()) w.bad.push('table says ' + keys(m)); m.P.forEach((p) => { if (keys(p) !== P) w.bad.push('a chair says ' + keys(p)); }); } }
      if (m.t === 'hand') { w.hand = m; const q = R.rooms[code].obj, S = q && q.table.S; if (m.seat !== w.seat) w.bad.push('the hand of chair ' + m.seat + ' sent to ' + w.seat); if (m.view) { w.hands = (w.hands || 0) + 1; if (S && JSON.stringify(m.view.hand) !== JSON.stringify(S.P[w.seat].hand)) w.bad.push('not its own cards'); m.view.P.forEach((p) => { if (keys(p) !== VIEWP) w.bad.push('a rival says ' + keys(p)); }); } if (m.ask && !w.mute && w.play) { w.asked++; const n = m.ask.n, k = m.ask.kind; setTimeout(() => { if (w.sock.open) w.say({ t: 'answer', n, a: L.gambler(w.play)[k](m.view) }); }, 0); } }
    }, () => { w.shut = true; }); w.say = (m) => w.sock.send(JSON.stringify(m)); return w; }
  const make = async () => JSON.parse((await R.http('/new', { method: 'POST', headers: { Origin: GH } })).body);

  ok((await R.http('/new', { method: 'POST', headers: { Origin: 'https://elsewhere.example' } })).status === 403, 'another site is turned away');
  let c = await make(); ok(/^[A-Z]{4}$/.test(c.code) && c.host.length > 20, 'a room has four letters and a host\'s word'); ok(await R.open('/room/ZZZZ', GH, () => {}) === null, 'no such room, no socket');
  const scr = await win(c.code), v1 = await win(c.code, 'brawler'), h = await win(c.code, 'counter'), v2 = await win(c.code, 'miser'); v1.say({ t: 'join', name: 'Early' }); await nap(10); ok(v1.seat == null && /host/.test(v1.no[0]), 'nobody sits before the host: ' + v1.no[0]);
  h.say({ t: 'join', name: 'Griz', host: c.host }); await until(() => h.seat != null); v1.say({ t: 'join', name: 'Maren' }); v2.say({ t: 'join', name: 'maren' }); await until(() => v2.seat != null);
  ok([h.seat, v1.seat, v2.seat].join() === '0,1,2' && v2.table.seats[2].name === 'maren 2', 'then the chairs fill in order, and two of one name are told apart'); const thief = await win(c.code); thief.say({ t: 'join', name: 'Me', host: c.host }); await nap(10); ok(thief.seat == null, 'the host\'s word seats one host');
  v1.say({ t: 'start' }); v1.say({ t: 'remove', seat: 2 }); await nap(10); ok(h.table.phase === 'lobby' && v1.no.slice(-2).every((x) => /Only the host/.test(x)), 'a viewer can\'t start or remove');
  h.say({ t: 'start' }); await until(() => scr.table.phase === 'over', 20000); const all = [scr, h, v1, v2, thief], t = scr.table;
  ok(t.phase === 'over' && t.last.rounds > 3 && t.last.silver.reduce((a, b) => a + b, 0) <= 80, 'three windows and a bot play a whole game: ' + JSON.stringify(t.last)); ok(h.asked > 5 && v1.asked > 5 && v2.asked > 5, 'each answered for itself: ' + [h, v1, v2].map((w) => w.asked));
  ok(all.every((w) => !w.bad.length) && h.hands > 20, 'every window is sent its own cards and nobody else\'s, field by field, ' + all.reduce((n, w) => n + w.log.length, 0) + ' messages: ' + (all.map((w) => w.bad[0]).filter(Boolean)[0] || 'clean'));
  ok([scr, thief].every((w) => w.log.every((x) => !/"hand"|"view"|"key"|"seed"|"deck"|"rng"/.test(x))) && !all.some((w) => w.log.some((x) => x.includes(c.host))), 'the window on the stream never hears a hand, a key, the pile or the host\'s word');
  const jk = []; // who is asked about a joker is not said to the others
  for (let g = 0; g < 12 && jk.length < 3; g++) { h.say({ t: 'start' }); await until(() => scr.table.phase === 'play'); while (scr.table.phase === 'play') { const q = R.rooms[c.code].obj.table; if (q.ask && (q.ask.kind === 'joker' || q.ask.kind === 'court')) jk.push(q.table().waiting); await nap(0); } }
  ok(jk.length && jk.every((x) => x === null), 'nobody is told who is being asked about a joker, or to court (' + jk.length + ' seen)');

  const loud = await win(c.code), rm = R.room(c.code); rm.fast = false; for (let k = 0; k < 30 && loud.sock.open; k++) loud.say({ t: 'answer' }); await nap(30); rm.fast = true; ok(loud.shut, 'a window that will not stop talking is shut');

  // wrong answers, a drop, a return, the clock
  c = await make(); const a = await win(c.code), b = await win(c.code, 'counter'); a.say({ t: 'join', name: 'Host', host: c.host }); await until(() => a.seat === 0); b.say({ t: 'join', name: 'Bea' }); await until(() => b.seat === 1); a.say({ t: 'start' }); const q0 = await until(() => a.hand && a.hand.ask);
  const n0 = a.no.length; for (const bad of [[9, 9, 9, 9], 'x', null, [1, 2], [null, null, null, null], { from: [0] }]) a.say({ t: 'answer', n: q0.n, a: bad }); a.say({ t: 'answer', n: 999, a: null }); b.say({ t: 'answer', n: q0.n, a: [1, 2, 3, 4] }); await nap(20);
  ok(a.no.length === n0 + 7 && a.hand.ask.n === q0.n && b.no.length === 1, 'an unlawful answer, an old one and another chair\'s are refused, and the question stands: ' + a.no.slice(n0, n0 + 2));
  const real = Date.now; let skew = 0; Date.now = () => real() + skew; const tab = () => R.room(c.code).table;
  skew += 46000; await R.room(c.code).alarm(); ok(await until(() => tab().S && tab().S.P[0].front.some((x) => x != null), 2000), 'forty-five seconds gone, a bot answers that one question'); await until(() => tab().ask && tab().ask.i === 0, 5000); ok(!tab().r.seats[0].bot, 'and the chair is still its owner\'s');
  a.sock.close(1000, ''); await nap(20); ok(tab().r.seats[0].gone && b.table.seats[0].away, 'a window closed: the table shows them away'); const r0 = tab().S.round; skew += 21000; await R.room(c.code).alarm(); await until(() => tab().S && tab().S.round > r0 + 1, 5000); ok(!tab().S || tab().S.round > r0, 'twenty seconds later a bot plays on for them');
  const a2 = await win(c.code, 'papa'); a2.say({ t: 'join', key: a.key }); await until(() => a2.seat != null); ok(a2.seat === 0 && !tab().r.seats[0].gone, 'their key gives the chair back'); const late = await win(c.code); late.say({ t: 'join', name: 'Late' }); await nap(10); ok(late.seat == null, 'nobody new sits in the middle of a game'); Date.now = real; await until(() => tab().r.phase === 'over', 15000);

  // put to sleep in the middle of a question, and woken: the same cards to the letter
  let same = 0, woke = 0, calm = 0, took = 0, tried = 0, over = 0, games = 0; // (four games, and more till nine sleeps are in: on a busy machine a game can end before its six)
  for (; games < 4 || (woke <= 8 && games < 12); games++) { c = await make(); const w = await win(c.code, 'counter'); w.say({ t: 'join', name: 'Solo', host: c.host }); await until(() => w.seat === 0); w.say({ t: 'start' });
    for (let k = 0; k < 6; k++) { await nap(5 + 9 * k); w.mute = true; await nap(12); const stood = await until(() => { const q = R.rooms[c.code].obj.table; return q.r.phase !== 'play' || q.ask; }); const q = R.rooms[c.code].obj.table; if (!stood || !q.ask) break; const was = JSON.stringify(R.rooms[c.code].obj.table.S), kind = q.ask.kind, n = q.ask.n, heard = w.ev.length, due = q.ask.until; R.sleep(c.code); woke++; const now = await until(() => { const o = R.rooms[c.code].obj; return o && o.table.ask; }); if (now && now.kind === kind && JSON.stringify(R.rooms[c.code].obj.table.S) === was) same++; await nap(40); if (now && now.n === n && now.until === due && w.ev.length === heard) calm++; w.mute = false; if (now) w.say({ t: 'answer', n, a: L.gambler('counter')[now.kind](R.rooms[c.code].obj.table.hand(0).view) }); }
    w.mute = false; const o = R.rooms[c.code].obj; if (o.table.ask) w.say({ t: 'answer', n: o.table.ask.n, a: L.gambler('counter')[o.table.ask.kind](o.table.hand(0).view) }); if (await until(() => R.room(c.code).table.r.phase === 'over', 15000)) over++; }
  ok(woke > 8 && same === woke && over === games, 'a room put to sleep in mid-question wakes to the same cards and plays to its end: ' + same + ' of ' + woke + ', ' + over + ' of ' + games + ' games ended');

  // (his first table: he thought for twelve seconds, and the move he then sent was what woke the room, which refused it)
  for (let g = 0; g < 4; g++) { c = await make(); const w = await win(c.code, 'counter'); w.mute = true; w.say({ t: 'join', name: 'Slow', host: c.host }); await until(() => w.seat === 0); w.say({ t: 'start' });
    for (let k = 0; k < 4; k++) { const q = await until(() => { const x = R.rooms[c.code].obj; return x && x.table.ask; }); if (!q) break; await nap(5); const a = L.gambler('counter')[q.kind](w.hand.view), no0 = w.no.length, n = q.n; R.sleep(c.code); clearTimeout(R.rooms[c.code].timer); w.say({ t: 'answer', n, a }); tried++; await until(() => { const x = R.rooms[c.code].obj; return x && (!x.table.ask || x.table.ask.n !== n); }, 1500); await nap(10); const x = R.rooms[c.code].obj.table; if (w.no.length === no0 && (!x.ask || x.ask.n !== n)) took++; } }
  ok(tried > 8 && took === tried, 'the move that wakes a sleeping room is taken, not refused: ' + took + ' of ' + tried);
  ok(calm === woke, 'and wakes without a word: nothing that happened is told twice, and the question keeps its number and its time: ' + calm + ' of ' + woke);

  const yes = ['Griz', '<b>Bo', 'Dickens', 'Cassandra', "O'Neil", 'Zo\u00eb 9', 'A name far too long'], not = ['', '   ', '<>', 5, 'f.u.c.k', 'Sh1tt', 'FUUUCK', 'n1gg3r'];
  ok(yes.every((x) => R.named(x)) && R.named(yes[6]).length <= 14 && not.every((x) => !R.named(x)), 'names: ' + yes.map(R.named).join(', ') + '; refused: ' + not.filter((x) => !R.named(x)).length + ' of ' + not.length); return out; }"""


async def page(p, hear=None):
    spec = importlib.util.spec_from_file_location('eyesharvest', os.path.join(HERE, 'eyes-harvest.py')); EH = importlib.util.module_from_spec(spec); spec.loader.exec_module(EH)
    br = await EH.launch(p); pg = await br.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    async def serve(r):
        f = r.request.url.split('/')[-1]
        if f == 'page': await r.fulfill(body='<!DOCTYPE html><script type="module" src="stand.mjs"></script>', content_type='text/html')
        elif f == 'stand.mjs': await r.fulfill(body=STAND, content_type='text/javascript')
        else: await r.fulfill(body=read(SRC, f), content_type='text/javascript')
    await pg.route('http://relay.local/**', serve)
    if hear: await pg.expose_function('pyout', hear)
    await pg.goto('http://relay.local/page')
    try: await pg.wait_for_function('() => window.READY', timeout=10000)
    except Exception: raise SystemExit('the relay does not load: %s' % errs)
    return br, pg, errs


async def check():
    from playwright.async_api import async_playwright
    bad = 0
    def ok(b, t): nonlocal bad; bad += not b; print(('ok    ' if b else 'FAIL  ') + t)
    ok(os.path.exists(os.path.join(SRC, 'rules.mjs')) and read(SRC, 'rules.mjs') == carried(), 'the relay plays by the card game\'s own rules (else: python dev/relay.py rules)')
    async with async_playwright() as p:
        br, pg, errs = await page(p)
        try:
            for b, t in await asyncio.wait_for(pg.evaluate(CHECK), 90): ok(b, t)
        except Exception as e: ok(False, 'the check broke: ' + str(e)[:400])
        ok(not errs, 'no error in the room: %s' % errs[:2]); await br.close()
    for b, t in await sockets(): ok(b, t)
    print('relay: ' + ('RED, %d' % bad if bad else 'GREEN')); return 1 if bad else 0


async def up(p, port, fast=False):
    """the relay behind a real socket: -> (the server to stop, its port)"""
    from aiohttp import web
    live, n = {}, [0]
    # (Windows: a window that shuts at its own end leaves asyncio a reset to print as it clears away, and the gate reads any traceback as RED, 2027-01-02. That one word is dropped; the rest is said)
    asyncio.get_running_loop().set_exception_handler(lambda l, c: None if isinstance(c.get('exception'), ConnectionResetError) else l.default_exception_handler(c))
    async def out(i, t):
        w = live.get(i)
        if w is None: return
        if t is None: await w.close()
        else: await w.send_str(t)
    br, pg, errs = await page(p, out)
    if fast: await pg.evaluate('() => { FAST = true; }')
    async def handle(req):
        o = req.headers.get('Origin', '')
        if req.headers.get('Upgrade', '').lower() == 'websocket':
            w = web.WebSocketResponse(heartbeat=25); n[0] += 1; i = n[0]; await w.prepare(req); live[i] = w
            if not await pg.evaluate('([i, u, o]) => RELAY.up(i, u, o)', [i, req.path, o]): live.pop(i); await w.close(code=4404); return w
            async for m in w:
                if m.type == 1: await pg.evaluate('([i, t]) => RELAY.in(i, t)', [i, m.data])
            live.pop(i, None); await pg.evaluate('(i) => RELAY.down(i)', i); return w
        r = await pg.evaluate('([u, m, o]) => RELAY.http(u, { method: m, headers: { Origin: o } })', [req.path, req.method, o]); return web.Response(status=r['status'], text=r['body'], headers={'Access-Control-Allow-Origin': r['cors'] or ''})
    app = web.Application(); app.router.add_route('*', '/{x:.*}', handle); run = web.AppRunner(app); await run.setup(); site = web.TCPSite(run, '127.0.0.1', port); await site.start()
    async def stop(): await run.cleanup(); await br.close()
    return stop, site._server.sockets[0].getsockname()[1]


async def sockets():
    """two real sockets through the stand-in: a room made, the host sat, the opening question asked of the host alone"""
    from playwright.async_api import async_playwright
    import aiohttp
    async with async_playwright() as p:
        stop, port = await up(p, 0); o = {'Origin': 'http://localhost:8923'}; u = 'http://127.0.0.1:%d' % port
        try:
            async with aiohttp.ClientSession(headers=o) as s:
                c = await (await s.post(u + '/new')).json(content_type=None); scr, h = await s.ws_connect(u + '/room/' + c['code']), await s.ws_connect(u + '/room/' + c['code'])
                await h.send_json({'t': 'join', 'name': 'Griz', 'host': c['host']}); got = []
                async def till(w, f, keep=None):
                    while True:
                        m = json.loads((await asyncio.wait_for(w.receive(), 8)).data)
                        if keep is not None: keep.append(m)
                        if f(m): return m
                await till(h, lambda m: m['t'] == 'you'); await h.send_json({'t': 'start'}); q = await till(h, lambda m: m['t'] == 'hand' and m.get('ask')); await till(scr, lambda m: m['t'] == 'table' and m.get('waiting'), got)
                await scr.close(); await h.close(); return [(q['ask']['kind'] == 'lay' and len(q['view']['hand']) == 7 and all(m['t'] != 'hand' for m in got), 'over real sockets: the host is asked for a row with seven cards in hand, and the stream\'s window hears only the table')]
        except Exception as e: return [(False, 'over real sockets: %s' % repr(e)[:300])]
        finally: await stop()


async def serve():
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        stop, port = await up(p, 8930); print('the relay is on http://localhost:%d (Ctrl+C stops it)' % port, flush=True)
        try: await asyncio.Event().wait()
        finally: await stop()


if __name__ == '__main__':
    do = sys.argv[1] if len(sys.argv) > 1 else ''
    if do == 'rules': open(os.path.join(SRC, 'rules.mjs'), 'w', encoding='utf-8', newline='\n').write(carried()); print('relay/src/rules.mjs made')
    elif do == 'check': sys.exit(asyncio.run(check()))
    elif do == 'serve':
        try: asyncio.run(serve())
        except KeyboardInterrupt: pass
    else: print(__doc__); sys.exit(2)
