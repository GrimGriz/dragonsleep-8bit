/* THE STREAMED TABLE's relay on Cloudflare: a Worker that finds the room and a Durable Object that is one (room.mjs is the game and the secrets; this is sockets, store and clock).
     POST /new           -> { code, host }: a new room, its four letters, and the host's word, told this once
     GET  /room/<code>   a WebSocket: it hears the table at once; { t: 'join' } gives it a chair
   No account, no name but the one typed, nothing kept past three hours without a move. */
import L from './rules.mjs';
import { Table } from './room.mjs';

const LETTERS = 'ABCDEFGHJKMNPQRSTVWXYZ', HOME = ['https://grimgriz.github.io'], MOST = 12, LONG = 2000;
const pick = (n) => { const a = new Uint8Array(n); crypto.getRandomValues(a); return Array.from(a, (x) => LETTERS[x % LETTERS.length]).join(''); };
const word = () => { const a = new Uint8Array(18); crypto.getRandomValues(a); return Array.from(a, (x) => x.toString(16).padStart(2, '0')).join(''); };
const welcome = (from) => HOME.includes(from) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(from || '');

export default {
  async fetch(req, env) {
    const url = new URL(req.url), from = req.headers.get('Origin'), head = { 'Access-Control-Allow-Origin': from || '', Vary: 'Origin' };
    if (!welcome(from)) return new Response('This relay serves the card table alone.', { status: 403 });
    if (req.method === 'POST' && url.pathname === '/new') {
      for (let k = 0; k < 6; k++) { const code = pick(4), host = word(), room = env.ROOMS.get(env.ROOMS.idFromName(code)); if ((await room.fetch('https://room/make?code=' + code + '&host=' + host)).status === 200) return Response.json({ code, host }, { headers: head }); }
      return new Response('No room free. Try again.', { status: 503, headers: head });
    }
    const m = /^\/room\/([A-Za-z]{4})$/.exec(url.pathname);
    if (m && req.headers.get('Upgrade') === 'websocket') return env.ROOMS.get(env.ROOMS.idFromName(m[1].toUpperCase())).fetch(req);
    return new Response('Nothing here.', { status: 404, headers: head });
  }
};

export class Room {
  constructor(state) {
    this.state = state; this.fast = false;
    this.table = new Table({ L, now: () => Date.now(), word, save: (t) => { state.storage.put('room', t); }, wake: (ms) => { state.storage.setAlarm(Date.now() + ms); }, wait: (ms) => this.fast ? Promise.resolve() : new Promise((ok) => setTimeout(ok, ms)),
      here: (i) => state.getWebSockets().some((w) => this.of(w).seat === i), send: (to, m) => this.send(to, m) });
    if (typeof WebSocketRequestResponsePair !== 'undefined') state.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); // (a window says 'ping' now and then so nothing between drops a quiet line; Cloudflare answers, and the room sleeps on)
    state.blockConcurrencyWhile(async () => { const t = await state.storage.get('room'); if (t) await this.table.load(t); });
  }
  of(w) { return w.deserializeAttachment() || { seat: null }; }
  // to a chair's windows, or to all of them ('table' and 'all' are every window: what is said to them is public)
  send(to, m) { const t = JSON.stringify(m); this.state.getWebSockets().forEach((w) => { if (typeof to === 'number' && this.of(w).seat !== to) return; try { w.send(t); } catch (e) { /* (closing) */ } }); if (m.gone) this.state.getWebSockets().forEach((w) => { if (this.of(w).seat === to) w.serializeAttachment({ seat: null }); }); }
  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === '/make') { if (this.table.r) return new Response('taken', { status: 409 }); this.table.make(url.searchParams.get('code'), url.searchParams.get('host')); return new Response('made'); }
    if (!this.table.r) return new Response('No such room.', { status: 404 });
    if (this.state.getWebSockets().length >= MOST) return new Response('The room is full.', { status: 429 });
    const pair = new WebSocketPair(), [theirs, ours] = [pair[0], pair[1]];
    this.state.acceptWebSocket(ours); ours.serializeAttachment({ seat: null }); ours.send(JSON.stringify(this.table.table()));
    return new Response(null, { status: 101, webSocket: theirs });
  }
  webSocketMessage(w, text) {
    const no = (why) => w.send(JSON.stringify({ t: 'no', why })); let m = null; if (text === 'ping') { w.send('pong'); return; }
    if (typeof text !== 'string' || text.length > LONG) { w.close(1009, 'too long'); return; }
    const t = Date.now(); if (!w.seen || t - w.seen > 1000) { w.seen = t; w.count = 0; } if (++w.count > 20 && !this.fast) { w.close(1008, 'too many'); return; }
    try { m = JSON.parse(text); } catch (e) { no('What was that?'); return; } if (!m || typeof m !== 'object' || !this.table.r) { no('What was that?'); return; }
    const at = this.of(w).seat;
    if (m.t === 'join') {
      if (at != null) { no('You are sitting already.'); return; }
      const r = this.table.join(m); if (r.no) { no(r.no); return; }
      w.serializeAttachment({ seat: r.seat }); if (this.table.ask && this.table.ask.i === r.seat) this.table.deadline(); w.send(JSON.stringify({ t: 'you', seat: r.seat, key: this.table.r.seats[r.seat].key })); this.table.show(); return;
    }
    if (at == null) { no('Sit down first.'); return; }
    const bad = this.table.hear(at, m); if (bad) no(bad);
  }
  webSocketClose(w) { const at = this.of(w).seat; w.serializeAttachment({ seat: null }); if (at != null && !this.state.getWebSockets().some((x) => x !== w && this.of(x).seat === at)) this.table.left(at); }
  webSocketError(w) { this.webSocketClose(w); }
  async alarm() { if (!this.table.r) return; if (this.table.tick()) { this.state.getWebSockets().forEach((w) => w.close(1000, 'the table is closed')); this.table.r = null; await this.state.storage.deleteAll(); } else if (this.table.r.phase !== 'play') this.state.storage.setAlarm(Date.now() + 3600000); }
}
