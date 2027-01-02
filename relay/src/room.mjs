/* THE STREAMED TABLE's room (2027-01-02, the cardtable seat; Griz, asked whether the relay may run the game and not his table page: "yeah, code that part as appropriate"; the
   design words: "a 'streamed table' that maybe I had to join first (how jackbox seemed to do it) such that I'll have my playing hand in a browser window just like the other folk").
   One room: who sits, the game by the card game's own rules (deep16/cards-rules.js, carried here as rules.mjs), and what each window is told. It knows nothing of Cloudflare: worker.mjs
   gives it sockets, a store and a clock, and the check gives it stand-ins.

   WHAT GOES OUT. `table`: to every window, the one on the stream too: only what lies face up (THE TABLE below names each field; nothing is copied whole). `ev`: what just happened, the
   same way. `hand`: to one window, that chair's own view (L.view) and what it is asked. `you`: a chair's own key. `no`: why not.
   WHAT COMES IN. { t: 'join', name, key | host }, { t: 'answer', n, a }; from the host alone { t: 'start' | 'remove' | 'bot' | 'rename' | 'clock', seat, name, on }.

   THE HOST SITS FIRST: a room is made with a host's word, and nobody else may sit till whoever holds it has.
   SLEEP: Cloudflare may put a quiet room out of memory at any moment. The state at the round's start and every answer since are kept, and a room that wakes plays those answers again,
   silently, to where it stood: the rules draw all their chance from the state itself. The question it slept on keeps its number and its time (`open`), so an answer on its way is still
   good (2027-01-02, Griz's first table: it slept as he thought, and woke by telling the last moments over and asking him again). */
import { named } from './names.mjs';

export const CLOCK = 45000, GONE = 20000, KEEP = 3 * 3600 * 1000;
const PACE = { ante: 1000, turn: 450, laid: 450, joker: 4000, court: 1900, came: 1100, swapped: 700, hit: 1050, ace: 2450, pot: 2100, out: 1400, end: 1700 }; // (the page's own pauses, cards.js tell)
// what each happening may say, and no other word of it
const SAY = { dealt: [], ante: ['ante'], turn: ['i'], laid: ['i', 'first'], swapped: ['i'], burnt: ['n'], joker: ['i', 'second', 'over', 'aces', 'from', 'paid', 'mult', 'each'], court: ['i', 'ante', 'paid'],
  hit: ['i', 'to', 'at', 'from', 'card', 'used', 'kept', 'ace', 'slain', 'splash', 'splashAt', 'sum', 'armed', 'shield'], came: ['i', 'card'], pot: ['win', 'pot', 'kings', 'joker', 'claim', 'cut'], out: ['i', 'left'], end: ['win', 'pot', 'broke', 'split'] };
const STYLES = ['miser', 'brawler', 'vulture', 'counter'], BOTS = ['Casper', 'Talmok', 'Vera', 'Korvin'];
const copy = (x) => JSON.parse(JSON.stringify(x)), whole = (n, top) => Number.isInteger(n) && n >= 0 && n < top;

export class Table {
  /* o: { L, save(text), send(seat or 'table' or a window, message), here(seat) -> is a window of theirs open, wake(ms from now), wait(ms), now(), word() -> a new secret } */
  constructor(o) { this.o = o; this.L = o.L; this.r = null; this.S = null; this.ask = null; this.run = 0; this.old = []; }

  make(code, host) { this.r = { v: 1, code, host, phase: 'lobby', clock: true, n: 0, seats: [null, null, null, null], snap: null, said: [], last: null }; this.keep(); }
  load(text) { this.r = JSON.parse(text); return this.r.phase === 'play' ? new Promise((ok) => { this.awake = ok; this.play(true); }) : null; } // (a promise: nobody is heard till it stands where it stood)
  keep() { this.r.at = this.o.now(); this.o.save(JSON.stringify(this.r)); const a = this.ask; this.o.wake(this.r.phase !== 'play' ? KEEP : a && a.until != null ? Math.max(50, Math.min(30000, a.until - this.r.at)) : 30000); }
  seatOf(key) { return typeof key === 'string' && key.length > 8 ? this.r.seats.findIndex((q) => q && q.key === key) : -1; }

  // ------------------------------------------------------------ the chairs
  // -> { seat } or { no }
  join(m) {
    const r = this.r, back = this.seatOf(m.key);
    if (back >= 0) { r.seats[back].gone = null; if (this.ask && this.ask.i === back) this.deadline(); this.keep(); return { seat: back }; }
    const host = typeof m.host === 'string' && m.host === r.host, free = r.seats.findIndex((q) => !q || (q.bot && r.phase !== 'play'));
    if (host && r.seats.some((q) => q && q.host)) return { no: 'The host is already sitting.' };
    if (!host && !r.seats.some((q) => q && q.host)) return { no: 'The host hasn\u2019t sat down yet. Try again in a moment.' };
    if (r.phase === 'play') return { no: 'A game is on. You can sit down when it ends.' };
    if (free < 0) return { no: 'All four chairs are taken.' };
    const name = named(m.name); if (!name) return { no: 'Pick another name: letters and numbers, 14 at the most.' };
    r.seats[free] = { name: this.only(name, free), key: this.o.word(), host, bot: false, gone: null }; this.keep(); return { seat: free };
  }
  only(name, at) { const has = (x) => this.r.seats.some((q, i) => q && i !== at && q.name.toLowerCase() === x.toLowerCase()); let t = name, k = 2; while (has(t)) t = name.slice(0, 12) + ' ' + k++; return t; }
  // a window of theirs closed, and no other is open
  left(seat) { const q = this.r.seats[seat]; if (!q || q.bot) return; q.gone = this.o.now(); if (this.ask && this.ask.i === seat) this.deadline(); this.keep(); this.show(); }

  // one message from a chair's window -> a refusal, or null
  hear(seat, m) {
    const r = this.r, q = r.seats[seat]; if (!q || q.bot || !m || typeof m !== 'object') return 'You are not sitting here.';
    if (m.t === 'answer') return this.answer(seat, m);
    if (!q.host) return 'Only the host can do that.';
    const at = whole(m.seat, 4) ? m.seat : -1, one = at >= 0 ? r.seats[at] : null;
    if (m.t === 'start') { if (r.phase === 'play') return 'A game is on.'; this.start(); return null; }
    if (m.t === 'clock') { r.clock = !!m.on; if (this.ask) this.deadline(); }
    else if (m.t === 'rename') { const name = named(m.name); if (!one || one.bot || !name) return 'That name won\u2019t do.'; one.name = this.only(name, at); if (this.S) this.S.P[at].name = one.name; }
    else if (m.t === 'remove' || m.t === 'bot') {
      if (at < 0 || at === seat) return 'Not that chair.'; if (one && !one.bot) this.o.send(at, { t: 'no', why: 'The host has given your chair away.', gone: true });
      r.seats[at] = m.t === 'bot' || r.phase === 'play' ? this.bot(at) : null; if (r.phase === 'play' && this.S) this.S.P[at].name = r.seats[at].name; if (this.ask && this.ask.i === at) this.stand();
    } else return 'What was that?';
    this.keep(); this.show(); return null;
  }
  bot(at) { return { name: this.only(BOTS[at], at), key: null, host: false, bot: true, gone: null }; }

  // ------------------------------------------------------------ the game
  start() {
    const r = this.r; r.seats = r.seats.map((q, i) => q || this.bot(i)); r.phase = 'play'; r.last = null; r.said = [];
    const seed = new Uint32Array(1); crypto.getRandomValues(seed);
    r.snap = this.L.deal(r.seats.map((q, i) => ({ id: 's' + i, name: q.name })), 1, seed[0] | 0); this.keep(); this.play(false);
  }
  async play(again) {
    const L = this.L, r = this.r, me = ++this.run, S = this.S = copy(r.snap), house = STYLES.map((s) => L.gambler(s)); let first = again && S.dealt;
    this.old = again ? r.said.slice() : []; this.ask = null; let waking = again; const up = () => { waking = false; if (this.awake) { this.awake(); this.awake = null; } }; // (waking: silent till the first thing nobody has answered yet) S.P.forEach((p, i) => { p.name = r.seats[i].name; });
    const mine = () => me === this.run;
    try {
      await L.play(S, {
        ask: async (kind, i) => {
          if (this.old.length) return this.old.shift();
          const q = r.seats[i], lost = q.gone && this.o.now() - q.gone > GONE; let a;
          if (q.bot || lost) { up(); a = house[i].ask(kind, i, S); } else { const p = this.put(kind, i, house[i], waking ? r.open : null); up(); a = await p; }
          if (!mine()) return new Promise(() => {}); // (another game has begun over this one: this one stops here)
          r.said.push(a == null ? null : a); this.keep(); return a;
        },
        tell: async (ev) => { if (waking || !mine()) return; this.show(this.tellable(ev)); if (PACE[ev.t]) await this.o.wait(ev.t === 'hit' && ev.ace ? PACE.ace : PACE[ev.t]); },
        round: () => { if (!mine()) return true; if (first) { first = false; return false; } r.snap = copy(S); r.said = []; this.keep(); return false; }
      });
    } catch (e) { up(); if (mine()) { r.phase = 'lobby'; r.snap = null; this.S = null; this.keep(); this.o.send('table', { t: 'no', why: 'The game broke, and the table is clear: ' + String(e && e.message).slice(0, 120) }); this.show(); } return; }
    up(); if (!mine()) return;
    r.phase = 'over'; r.last = { win: S.end && S.end.win, name: S.end && S.end.win != null ? r.seats[S.end.win].name : null, broke: !!(S.end && S.end.broke), split: S.end && S.end.split ? S.end.split.map((i) => r.seats[i].name) : null, rounds: S.round, silver: S.P.map((p) => p.silver) }; r.snap = null; r.said = []; this.ask = null; this.S = null; this.keep(); this.show();
  }
  // a question put to a person: answered by them, or for them when their time is up
  put(kind, i, bot, was) { return new Promise((ok) => {
    if (was && was.kind === kind && was.i === i) { this.ask = { n: was.n, kind, i, until: was.until, ok, bot }; this.keep(); return; } // (the one it slept on: everybody has heard it)
    this.ask = { n: ++this.r.n, kind, i, until: null, ok, bot }; this.deadline(); this.show(); }); }
  deadline() {
    const a = this.ask, q = this.r.seats[a.i], t = this.o.now(); a.until = !this.o.here(a.i) || q.gone ? (q.gone || t) + GONE : this.r.clock ? t + CLOCK : null;
    this.r.open = { n: a.n, kind: a.kind, i: a.i, until: a.until }; this.keep();
  }
  settle(v) { const a = this.ask; this.ask = null; this.r.open = null; a.ok(v); }
  stand() { const a = this.ask; if (a) this.settle(a.bot.ask(a.kind, a.i, this.S)); }
  // the clock: called when it was asked to be, or later
  tick() {
    const a = this.ask, t = this.o.now(); if (this.r.phase !== 'play') return t - this.r.at >= KEEP; // (true: nobody has touched the room in three hours)
    if (a && a.until != null && t >= a.until - 20) this.stand(); else if (a && a.until != null) this.o.wake(Math.max(50, Math.min(30000, a.until - t))); else this.o.wake(30000); return false;
  }
  answer(i, m) {
    const a = this.ask, S = this.S, L = this.L; if (!a || a.i !== i || m.n !== a.n) return 'That question has passed.';
    let v = null;
    if (a.kind === 'joker') v = m.a === true;
    else if (a.kind === 'court') { if (m.a != null) { const bad = L.comeBad(S, i, m.a); if (bad) return bad; v = m.a; } }
    else if (a.kind === 'hit') {
      if (m.a != null) { const h = m.a; if (!Array.isArray(h.from) || h.from.length > 4 || !h.from.every((k) => whole(k, 4)) || !whole(h.to, 4) || !whole(h.at, 4)) return 'That is not an attack.'; v = { from: h.from.slice(), to: h.to, at: h.at, queen: h.queen === true }; const bad = L.hitBad(S, i, v); if (bad) return bad; }
    } else if (m.a != null || a.kind === 'lay') { if (!Array.isArray(m.a) || m.a.length !== 4 || !m.a.every((c) => c === null || whole(c, 64))) return 'four slots'; v = m.a.slice(); const bad = L.layBad(S.P[i], v, a.kind === 'swap'); if (bad) return bad; }
    this.settle(v); return null;
  }

  // ------------------------------------------------------------ what is told
  time(a) { return a.until == null ? null : Math.max(0, a.until - this.o.now()); } // (ms left, or null: no clock. Never a time of day: a window's own clock may be minutes out)
  tellable(ev) { const w = SAY[ev.t]; if (!w) return null; const o = { t: ev.t }; w.forEach((k) => { if (ev[k] !== undefined) o[k] = ev[k]; }); return o; }
  // THE TABLE: field by field, and never a hand, a pile or the seed
  table() {
    const r = this.r, S = this.S, L = this.L, a = this.ask;
    const o = { t: 'table', code: r.code, phase: r.phase, clock: r.clock, last: r.last, seats: r.seats.map((q) => q && { name: q.name, bot: q.bot, host: q.host, away: !!q.gone }) };
    if (S) Object.assign(o, { pot: S.pot, base: S.base, round: S.round, ante: S.round ? L.ante(S) : S.base, lead: S.lead, claim: S.claim, burnt: S.burnt, limbo: S.limbo.length, owner: S.round ? L.owner(S) : null, turn: S.turn ? { i: S.turn.i, tapped: S.turn.tapped.slice() } : null,
      P: S.P.map((p, i) => ({ front: p.front.slice(), held: p.hand.length, silver: p.silver, out: p.out, aces: p.aces, armed: p.front.map((c, k) => L.armed(S, i, k)) })),
      waiting: a && a.kind !== 'joker' && a.kind !== 'court' ? { i: a.i, left: this.time(a) } : null }); // (only whoever holds a joker is asked about one, and only a face card in hand may come to court: who is asked would say who holds it)
    return o;
  }
  hand(i) {
    const S = this.S, q = this.r.seats[i], a = this.ask; if (!q || q.bot) return null;
    return { t: 'hand', seat: i, host: q.host, view: S ? this.L.view(S, i) : null, ask: a && a.i === i ? { n: a.n, kind: a.kind, left: this.time(a), first: !!(S.turn && S.turn.first) } : null };
  }
  show(ev) { if (ev) this.o.send('all', { t: 'ev', ev }); this.o.send('all', this.table()); this.r.seats.forEach((q, i) => { const h = this.hand(i); if (h) this.o.send(i, h); }); }
}
