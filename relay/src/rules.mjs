// deep16/cards-rules.js, whole: made by python dev/relay.py rules, never edited here
const root = {};
(function () {
/* THE CARD GAME of the Hex's gambling floor: the rules and the gamblers, no page in it (deep16/cards.js draws it; dev/cards-probe.py checks it).
   Griz, 2026-12-24: "I got 4 cards in the front that a player has to replenish at the start of their turn. Using the cards to knock out those in front of
   others."; "solo king on deck at end of round takes the pot"; the joker, "burns any aces in hands, let's you swap anything on deck to in hand or vice versa for all
   four slots and steals the pot if a king doesn't come out before the end of the round. Is burnt and not in reshuffle"; "Takes over the steal, swap is own hand
   and optional, one joker per player per ante"; "bots that use different strategies".
   A card is a number: its rank (1 ace, 11 jack, 12 queen, 13 king, 14 joker) in the low four bits, its suit above them. A gambler is handed a VIEW, never the
   state: what a person in that chair could see. */
'use strict';
(function rules(root) {
  var L = {};
  L.src = "'use strict';(" + rules + ')(self);'; // (this file as text: the bot workshop's workers are made of it, cards-bots.js)
  var R = L.rank = function (c) { return c & 15; };
  L.suit = function (c) { return c >> 4; };
  L.isFace = function (c) { return R(c) > 10 && R(c) < 14; };
  L.cost = function (c) { return R(c) > 10 ? 10 : R(c) === 1 ? 2 : R(c); };
  /* THE ACE SAVES THE JACK (2027-01-02, Griz, after his first streamed table: "consider attacking a jack with an ace behind it saving the Jack and discarding the ace"; his go on building it
     with the kill kept): a jack knocked down with an ace in his owner's hand stands where he stood, the ace is discarded for him, and it still kills a face card of the attacker's. So no ace
     comes to the table any more, and what follows here and in L.keeps about one standing there is only for a table saved before that day.
     THE ARMED ACE, as it was (2026-12-25, Griz: "I think the ace should do 11 damage on the round after it appears if no one spends at least a 2 to take it out"): an ace on deck costs 2
     to knock out, attacks as a 1 the round it appears, and as 11 from the next. It comes to the table one way, stepping in for a fallen jack, and only that first strike passes a
     jack ("I like aces only ignoring Jack 'taunt' when they're first triggered. Kill the king then the jack next round if they've left your ace alone."): nobody lays one. `born` is the round each slot's card came to the table (the opening deal's is round 1). */
  L.armed = function (S, i, k) { var p = S.P[i]; return p.front[k] != null && R(p.front[k]) === 1 && !!p.born && S.round > p.born[k]; };
  // THE QUEEN LEADS (2026-12-25, Griz, on a game that locked him out of its last four rounds: "Try refilling your front line at the end of your turn and queens let you attack with
  // Jack's (and kings?)"; "Give Jack a 11 attack on offense"; "King too"): with a queen on his row a chair's jacks and kings attack for 11. Without her a face card only stands
  L.led = function (row, c) { return c != null && (R(c) === 11 || R(c) === 13) && L.has(row, 12); };
  L.val = function (S, i, k) { var c = S.P[i].front[k]; return L.armed(S, i, k) ? 11 : R(c) > 10 ? 11 : R(c); };
  // what she keeps of the cards spent: an ace, armed or not (2027-01-02, Griz: "Q protection to aces as top priority (over king at present?)"), then a king, a jack, the hardest hitter
  L.keeps = function (row, vals, from) { var w = function (k) { var r = R(row[k]); return r === 1 ? 200 + vals[k] : r > 10 ? 100 + r : vals[k]; }; return from.slice().sort(function (x, y) { return w(y) - w(x); })[0]; };
  /* THE SPLASH (the same day, his: "it bothered me my 8 couldn't kill his 3 and his 4"; "Make it so the second card has to be one less than you have left and 2 max,
     automatically takes out next highest available if card, splash damage"): what an attack has left over its target falls on the same row -- the dearest card costing at
     least one less than what is left, one card and no more. -> its slot, or -1. The jack has gone first, so the row is open; an ace that steps in for him stops it. */
  L.splashAt = function (row, at, left) { var b = -1; for (var k = 0; k < 4; k++) if (k !== at && row[k] != null && L.cost(row[k]) <= left - 1 && (b < 0 || L.cost(row[k]) > L.cost(row[b]))) b = k; return b; };
  L.NAMES = { 1: 'ace', 11: 'jack', 12: 'queen', 13: 'king', 14: 'joker' };
  L.say = function (c) { return L.NAMES[R(c)] || String(R(c)); };
  L.RISE = 4;      // the ante goes up by the table's own ante every four rounds
  L.BUY = 20;      // the buy-in, in antes
  L.HAND = 7;

  function rnd(S) { var t = S.rng = (S.rng + 0x6D2B79F5) | 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  L.rnd = rnd;
  function shuffle(S, a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd(S) * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var ranks = function (a) { return a.filter(function (c) { return c != null; }).map(R); };
  L.kings = function (p) { return p.out ? 0 : ranks(p.front).filter(function (r) { return r === 13; }).length; };
  L.has = function (cards, r) { return ranks(cards).indexOf(r) >= 0; };
  L.gaps = function (p) { return p.front.filter(function (c) { return c == null; }).length; };
  L.ante = function (S) { return S.base * (1 + Math.floor((S.round - 1) / L.RISE)) * (S.mult || 1); }; // (mult: one more for every joker played at this table, L.joker)
  L.alive = function (S) { return S.P.map(function (p, i) { return i; }).filter(function (i) { return !S.P[i].out; }); };
  L.order = function (S) { var n = S.P.length, o = []; for (var k = 0; k < n; k++) { var i = (S.lead + k) % n; if (!S.P[i].out) o.push(i); } return o; };

  // seats: [{ id, name }]
  L.deal = function (seats, base, seed) {
    var S = { v: 1, seed: seed | 0, rng: seed | 0, base: base, round: 0, lead: 0, pot: 0, deck: [], disc: [], burnt: 0, mult: 1, claim: null, limbo: [], turn: null, dealt: false, end: null };
    for (var d = 0; d < 2; d++) for (var s = 0; s < 4; s++) for (var r = 1; r <= 13; r++) S.deck.push(r + 16 * s);
    S.deck.push(14, 14 + 16); shuffle(S, S.deck);
    S.P = seats.map(function (q) { return { id: q.id, name: q.name, hand: [], front: [null, null, null, null], silver: base * L.BUY, out: false, hitBy: null, aces: 0 }; });
    S.lead = Math.floor(rnd(S) * S.P.length);
    S.P.forEach(function (p) { L.draw(S, p); });
    return S;
  };
  L.draw = function (S, p) {
    var n = 0;
    while (p.hand.length < L.HAND) {
      if (!S.deck.length) { if (!S.disc.length) break; S.deck = shuffle(S, S.disc); S.disc = []; }
      p.hand.push(S.deck.pop()); n++;
    }
    return n;
  };

  // THE LAY. `row` is the four slots as the player wants them. A refill keeps what stands; a joker's swap (free) may move anything. Returns a word when it is refused.
  L.layBad = function (p, row, free) {
    if (!row || row.length !== 4) return 'four slots';
    var pool = p.hand.concat(p.front.filter(function (c) { return c != null; })), used = 0;
    for (var i = 0; i < 4; i++) {
      if (!free && p.front[i] != null && row[i] !== p.front[i]) return 'a card on deck stays';
      if (row[i] == null) continue;
      if (R(row[i]) === 14) return 'a joker is never laid';
      if (R(row[i]) === 1 && p.front.indexOf(row[i]) < 0) return 'an ace is never laid: he waits in your hand to save a jack';
      var k = pool.indexOf(row[i]); if (k < 0) return 'not your card';
      pool.splice(k, 1); used++;
    }
    if (used < 4 && pool.some(function (c) { return R(c) !== 14 && R(c) !== 1; })) return 'fill all four';
    return null;
  };
  L.lay = function (p, row, free, round) {
    var bad = L.layBad(p, row, free); if (bad) throw new Error('lay: ' + bad);
    var pool = p.hand.concat(p.front.filter(function (c) { return c != null; }));
    row.forEach(function (c) { if (c != null) pool.splice(pool.indexOf(c), 1); });
    p.born = row.map(function (c, k) { return c != null && c === p.front[k] && p.born ? p.born[k] : Math.max(1, round || 0); });
    p.front = row.slice(); p.hand = pool;
  };

  // THE ATTACK. a = { from: [slots], to: seat, at: slot, queen: bool }
  L.ready = function (S, i) { var p = S.P[i], t = S.turn && S.turn.i === i ? S.turn.tapped : []; return [0, 1, 2, 3].filter(function (k) { return p.front[k] != null && (R(p.front[k]) <= 10 || L.led(p.front, p.front[k])) && t.indexOf(k) < 0; }); };
  L.hitBad = function (S, i, a) {
    var p = S.P[i], o = S.P[a.to], rd = L.ready(S, i), sum = 0;
    if (!o || o.out || a.to === i || o.front[a.at] == null) return 'nothing there';
    if (!a.from.length) return 'choose your cards';
    for (var k = 0; k < a.from.length; k++) { if (rd.indexOf(a.from[k]) < 0 || a.from.indexOf(a.from[k]) !== k) return 'that card cannot attack'; sum += L.val(S, i, a.from[k]); }
    if (L.has(o.front, 11) && R(o.front[a.at]) !== 11) return 'the jack stands in the way';
    if (sum < L.cost(o.front[a.at])) return 'costs ' + L.cost(o.front[a.at]) + ', you have ' + sum;
    if (a.queen && (S.turn.queen || !L.has(p.front, 12))) return 'no queen to keep one';
    return null;
  };
  L.hit = function (S, i, a) {
    var bad = L.hitBad(S, i, a); if (bad) throw new Error('hit: ' + bad);
    var p = S.P[i], o = S.P[a.to], ev = { t: 'hit', i: i, to: a.to, at: a.at, from: a.from.slice(), card: o.front[a.at], used: a.from.map(function (k) { return p.front[k]; }), kept: null, ace: false, slain: null };
    var keep = null, sum = a.from.reduce(function (n, k) { return n + L.val(S, i, k); }, 0); ev.sum = sum; ev.armed = a.from.some(function (k) { return L.armed(S, i, k); }); ev.splash = null; ev.splashAt = -1;
    if (a.queen) { keep = L.keeps(p.front, p.front.map(function (c, k) { return c == null ? 0 : L.val(S, i, k); }), a.from); S.turn.queen = true; S.turn.tapped.push(keep); ev.kept = p.front[keep]; }
    a.from.forEach(function (k) { if (k !== keep) { S.disc.push(p.front[k]); p.front[k] = null; } });
    o.front[a.at] = null; o.hitBy = i;
    var ace = R(ev.card) === 11 ? o.hand.filter(function (c) { return R(c) === 1; })[0] : null;
    if (ace != null) {
      o.hand.splice(o.hand.indexOf(ace), 1); o.front[a.at] = ev.card; S.disc.push(ace); ev.ace = true; ev.shield = ace; if (o.aces) o.aces--;
      var f = [13, 12, 11].map(function (r) { return ranksAt(p.front, r); }).filter(function (k) { return k >= 0; })[0]; // (the king first, then the queen, then the jack)
      if (f != null) { ev.slain = p.front[f]; S.disc.push(p.front[f]); p.front[f] = null; }
    } else {
      S.disc.push(ev.card);
      var sp = L.splashAt(o.front, a.at, sum - L.cost(ev.card)); if (sp >= 0) { ev.splash = o.front[sp]; ev.splashAt = sp; S.disc.push(ev.splash); o.front[sp] = null; }
    }
    return ev;
  };
  function ranksAt(row, r) { for (var k = 0; k < 4; k++) if (row[k] != null && R(row[k]) === r) return k; return -1; }

  /* THE JOKER: the first burns every ace held and claims the pot; the second burns the first, takes those aces and the claim.
     THE RAISE STAYS (2027-01-02, Griz: "I think the jokers are only raising the ante for the round, should be the rest of the table (as the jokers are burnt)"; "build both"): the ante is
     doubled, and tripled by the second, from there to the table's end, whichever round the second comes in.
     Its stakes (2026-12-24, Griz: "What about a joker doubles the ante, with two tripling it"; "Jokers in"): the round's ante is doubled, and tripled by the second,
     and everyone, whoever played it too, pays the difference there and then, or what they have left; the peasant tax that round is the raised ante. */
  L.joker = function (S, i) {
    var p = S.P[i], c = p.hand.filter(function (q) { return R(q) === 14; })[0], second = S.claim != null;
    if (c == null) throw new Error('joker: none held');
    if (S.claim === i) throw new Error('joker: one a player a round');
    p.hand.splice(p.hand.indexOf(c), 1); S.burnt++;
    var ev = { t: 'joker', i: i, second: second, over: S.claim, aces: 0, from: [], paid: [] }; // (from: whose hands the aces burned out of, and how many; paid: what each one put in, for the picture)
    if (!second) S.P.forEach(function (q, j) { if (q.out) return; var h0 = q.hand.length; q.hand = q.hand.filter(function (x) { if (R(x) !== 1) return true; S.limbo.push(x); return false; }); q.aces = 0; if (q.hand.length < h0) ev.from.push([j, h0 - q.hand.length]); });
    else { p.hand = p.hand.concat(S.limbo); p.aces = S.limbo.length; }
    ev.aces = S.limbo.length; if (second) S.limbo = [];
    var one = L.ante(S) / (S.mult || 1); S.mult = (S.mult || 1) + 1; ev.mult = S.mult; ev.each = one;
    S.P.forEach(function (q, j) { if (q.out) return; var n = Math.min(q.silver, one); q.silver -= n; S.pot += n; ev.paid.push([j, n]); });
    S.claim = i;
    return ev;
  };

  /* HOLDING COURT (2026-12-24, Griz: "What would 'put another ante' if a king comes out and you don't have one on deck. Holding court and peasant tax if you can't come to
     the ball"; then "Have at least a face card on deck"; "Yes, build Holding Court and the tells, then ship"): a king comes out -- laid, or brought out by a joker's swap;
     the opening deal calls none -- and everyone else with no face card on deck pays the ante again into the pot, or what they have left. */
  L.dressed = function (p) { return p.front.some(function (c) { return c != null && L.isFace(c); }); };
  /* COME TO COURT (2027-01-02, Griz: "Consider allowing people with a face card and a slot available to bring a face card to court in leiu of the peasant tax"): one who would pay, with an
     open slot and a face card in hand, may put it there instead, whosever turn it is. A king brought so holds no court of his own, but he is a king on the table like any other. */
  L.courtiers = function (S, j) { var p = S.P[j]; return p.out || L.dressed(p) || p.front.indexOf(null) < 0 ? [] : p.hand.filter(L.isFace); };
  L.comeBad = function (S, j, c) { return L.courtiers(S, j).indexOf(c) < 0 ? 'no such face card to bring to court' : null; };
  L.come = function (S, j, c) {
    var bad = L.comeBad(S, j, c); if (bad) throw new Error('court: ' + bad);
    var p = S.P[j], k = p.front.indexOf(null); p.hand.splice(p.hand.indexOf(c), 1); p.front[k] = c; if (p.born) p.born[k] = Math.max(1, S.round); return { t: 'came', i: j, card: c };
  };
  L.court = function (S, i, kings0) {
    if (L.kings(S.P[i]) <= kings0) return null;
    var a = L.ante(S), ev = { t: 'court', i: i, ante: a, paid: [] };
    S.P.forEach(function (p, j) { if (j === i || p.out || L.dressed(p)) return; var n = Math.min(p.silver, a); p.silver -= n; S.pot += n; ev.paid.push([j, n]); });
    return ev;
  };

  /* THE TELLS (the same day, his "Yes" on the seat's lean): a gambler holding an ace may show it, and one with none may seem to. `t` is how often it shows with an ace held,
     `f` how often without; the bigger the table the less it is worth, and Papa has none. One showing a round, the same however often it is looked at. */
  L.shows = function (S, i, tell) {
    if (!tell || S.P[i].out) return false;
    var ace = L.has(S.P[i].hand, 1), x = { rng: (Math.imul((S.seed || 0) ^ (S.round * 7919), 31) + i * 104729 + (ace ? 17 : 0)) | 0 }; rnd(x);
    return rnd(x) < (ace ? tell.t : tell.f);
  };

  // who the pot goes to as the table stands: the only king's owner; no king at all, the joker's; else nobody
  L.owner = function (S) {
    var ks = S.P.map(L.kings), n = ks.reduce(function (a, b) { return a + b; }, 0);
    if (n === 1) return ks.indexOf(1);
    if (n === 0 && S.claim != null && !S.P[S.claim].out) return S.claim;
    return null;
  };

  L.view = function (S, i) {
    var o = L.order(S), at = o.indexOf(i);
    return { me: i, hand: S.P[i].hand.slice(), pot: S.pot, ante: S.round ? L.ante(S) : S.base, base: S.base, round: S.round, claim: S.claim, burnt: S.burnt, order: o, after: at < 0 ? 0 : o.length - 1 - at, last: at === o.length - 1,
      queenUsed: !!(S.turn && S.turn.queen), ready: S.turn && S.turn.i === i ? L.ready(S, i) : [],
      vals: S.P[i].front.map(function (c, k) { return c == null ? 0 : L.val(S, i, k); }), // (what each of his own would hit for: an armed ace 11)
      P: S.P.map(function (p) { return { name: p.name, front: p.front.slice(), held: p.hand.length, silver: p.silver, out: p.out, hitBy: p.hitBy, aces: p.aces, armed: p.front.map(function (c, k) { return L.armed(S, S.P.indexOf(p), k); }) }; }) };
  };

  /* THE TABLE. hooks: ask(kind, i, S) -> the answer (or a promise): 'court' a face card from the hand or null, 'lay' a row, 'swap' a row or null, 'joker' true/false, 'hit' an attack or null;
     tell(ev, S) -> shown (or a promise); round(S) -> true stops the game there (the player walks); left(S), once somebody is out, the same. Plays from S as it stands at a round's start. */
  /* THE HOUSE (2026-12-25, Griz: "Yes to stack and rake"; of leaving only when a pot is taken, the gamblers too: "Yes"). Only a table in the Hex has it: S.house = { rake: 0.05,
     up: [the chairs that may get up] }. The cut is taken off each pot won, whole silver, rounded down. A gambler holding twice the buy-in may get up as a pot is taken, one time in
     four, while three or more sit: so the last chair is always cleared by somebody. */
  L.cut = function (S, pot) { return S.house ? Math.floor(pot * S.house.rake + 1e-9) : 0; };
  L.getsUp = function (S) {
    if (!S.house || !S.house.up || L.alive(S).length < 3) return null;
    var c = S.house.up.filter(function (i) { return !S.P[i].out && S.P[i].silver >= 2 * L.BUY * S.base; }); if (!c.length) return null;
    var i = c[Math.floor(rnd(S) * c.length)]; return rnd(S) < 0.25 ? i : null;
  };
  L.play = async function (S, hooks) {
    var ask = hooks.ask, tell = hooks.tell || function () {}, i, k, a, ev;
    if (!S.dealt) {
      for (i = 0; i < S.P.length; i++) { L.lay(S.P[i], await ask('lay', i, S), false, 1); L.draw(S, S.P[i]); }
      S.dealt = true; await tell({ t: 'dealt' }, S);
    }
    while (!S.end) {
      if (hooks.round && await hooks.round(S)) return S;
      S.round++; S.mult = S.mult || 1;
      if (S.round > 1) { do { S.lead = (S.lead + 1) % S.P.length; } while (S.P[S.lead].out); }
      var ante = L.ante(S), gone = L.alive(S).filter(function (q) { return S.P[q].silver < ante; });
      for (k = 0; k < gone.length; k++) {
        var g = S.P[gone[k]]; g.out = true;
        S.disc = S.disc.concat(g.hand, g.front.filter(function (c) { return c != null; })); g.hand = []; g.front = [null, null, null, null];
        await tell({ t: 'out', i: gone[k], left: g.silver }, S);
      }
      var A = L.alive(S);
      if (A.length < 2) {
        // the last one sitting takes what is in the middle. NOBODY LEFT (2027-01-02: his first table's 74 silver went to the house): of those who just failed to pay, whoever has the most left takes it,
        // and two with the same split it, an odd coin to the one nearer the lead. `win` is null only for a split
        var cutE = L.cut(S, S.pot), most = A.length ? 0 : Math.max.apply(null, gone.map(function (q) { return S.P[q].silver; })), T = A.length ? A : gone.filter(function (q) { return S.P[q].silver === most; }), N = S.P.length;
        T = T.slice().sort(function (x, y) { return (x - S.lead + N) % N - (y - S.lead + N) % N; }); var rest = S.pot - cutE;
        S.end = { win: T.length === 1 ? T[0] : null, pot: rest, broke: !A.length, split: T.length > 1 ? T : null };
        T.forEach(function (q, x) { S.P[q].silver += Math.floor(rest / T.length) + (x < rest % T.length ? 1 : 0); S.P[q].out = false; });
        S.pot = 0; await tell({ t: 'end', win: S.end.win, pot: rest, broke: S.end.broke, split: S.end.split }, S); break;
      }
      if (gone.length && hooks.left && await hooks.left(S)) return S; // (the player is out: the rest is not played for nobody)
      if (S.P[S.lead].out) { do { S.lead = (S.lead + 1) % S.P.length; } while (S.P[S.lead].out); }
      A.forEach(function (q) { S.P[q].silver -= ante; S.pot += ante; });
      S.claim = null; S.limbo = []; S.turn = null;
      await tell({ t: 'ante', ante: ante }, S);
      // the jokers, before anybody's turn: round from the lead; once one is down, the others round from that chair get one chance to answer
      var o = L.order(S), first = null;
      for (k = 0; k < o.length && first == null; k++) if (L.has(S.P[o[k]].hand, 14) && await ask('joker', o[k], S)) first = k;
      if (first != null) {
        await playJoker(o[first]);
        for (k = 1; k < o.length; k++) { i = o[(first + k) % o.length]; if (L.has(S.P[i].hand, 14) && await ask('joker', i, S)) { await playJoker(i); break; } }
        if (S.limbo.length) { await tell({ t: 'burnt', n: S.limbo.length }, S); S.limbo = []; }
      }
      for (var q = 0; q < o.length; q++) {
        i = o[q]; S.turn = { i: i, tapped: [], queen: false };
        await tell({ t: 'turn', i: i }, S);
        // THE ROW FILLED FIRST (2027-01-02, Griz: "my attack row can get wiped before my turn and leave me nothing to attack with"; "build both"): only when nothing left on it can attack. No card is
        // drawn for it, and what is open at the turn's end is filled then as ever
        if (L.gaps(S.P[i]) && !L.ready(S, i).length) { S.turn.first = true; var kf = L.kings(S.P[i]); L.lay(S.P[i], await ask('lay', i, S), false, S.round); S.turn.first = false; await tell({ t: 'laid', i: i, first: true }, S); await holdCourt(i, kf); }
        while (L.ready(S, i).length && (a = await ask('hit', i, S))) { ev = L.hit(S, i, a); await tell(ev, S); }
        var k0 = L.kings(S.P[i]); // (the attack first, then the row filled and the hand drawn: at the end of the turn since 12-25)
        if (L.gaps(S.P[i])) { L.lay(S.P[i], await ask('lay', i, S), false, S.round); await tell({ t: 'laid', i: i }, S); await holdCourt(i, k0); }
        if (!S.P[i].out) L.draw(S, S.P[i]); // (one taken from the table in the middle of his turn draws nothing: the cheat, cards.js THE SHARP)
      }
      S.turn = null;
      var w = L.owner(S), pot = S.pot, nk = S.P.reduce(function (n, p) { return n + L.kings(p); }, 0), cut = w != null ? L.cut(S, pot) : 0;
      if (w != null) { S.P[w].silver += pot - cut; S.pot = 0; }
      await tell({ t: 'pot', win: w, pot: pot, kings: nk, joker: w != null && nk === 0, claim: S.claim, cut: cut }, S);
      S.claim = null; S.taken = w != null;
      var gu = w != null ? L.getsUp(S) : null;
      if (gu != null) { var gp = S.P[gu]; gp.out = true; gp.left = true; S.disc = S.disc.concat(gp.hand, gp.front.filter(function (c) { return c != null; })); gp.hand = []; gp.front = [null, null, null, null]; await tell({ t: 'up', i: gu, silver: gp.silver }, S); }
    }
    return S;
    async function playJoker(j) {
      await tell(L.joker(S, j), S);
      var row = await ask('swap', j, S), was = L.kings(S.P[j]);
      if (row) { L.lay(S.P[j], row, true, S.round); await tell({ t: 'swapped', i: j }, S); await holdCourt(j, was); }
    }
    // a king out: round from his chair, whoever may bring a face card is asked, then the rest pay
    async function holdCourt(i, was) {
      if (L.kings(S.P[i]) <= was) return;
      for (var q = 1, n = S.P.length; q < n; q++) { var j = (i + q) % n, c = L.courtiers(S, j).length ? await ask('court', j, S) : null; if (c != null) await tell(L.come(S, j, c), S); }
      var e = L.court(S, i, was); if (e) await tell(e, S);
    }
  };

  /* THE GAMBLERS. Each is a set of weights over one way of looking at the table; what they weigh is what makes them different.
     king: 'now' lays a king when there is room, 'late' holds him till few are left to answer; jackAce: lays a jack only with an ace behind him; low: spends the small cards first;
     hunt: what a king's fall is worth; read: knows when a king's fall hands the pot to somebody else; face, kill: what any face, any card is worth; cost: what a spent card costs;
     fear: of the ace behind a jack; rich: at the one with the most silver; grudge: at whoever hit them last; weak: at a row with little left; wild: chance; pot: the pot, in antes, worth a joker;
     wait: holds the joker to answer another's, till the pot is that many antes. */
  var base = { king: 'now', jackAce: false, low: false, hunt: 3, read: false, face: 1, kill: 1.2, cost: 1, waste: 0.08, fear: 0.3, rich: 0, grudge: 0, weak: 0, wild: 0.1, pot: 8, wait: 0 };
  L.STYLE = {
    brawler: { kill: 2.4, face: 0.6, cost: 0.8, fear: 0, pot: 4 },
    miser: { kill: 0.6, face: 0.3, cost: 1.3, hunt: 2.4, fear: 0.9, king: 'late', low: true, pot: 14 },
    drunk: { kill: 1.6, wild: 2.6, fear: 0, pot: 1, hunt: 1.4 },
    grudge: { grudge: 2.2, kill: 0.7, fear: 0.2 },
    ambusher: { jackAce: true, fear: 1.3, kill: 1.1, pot: 12 },
    vulture: { weak: 1.4, rich: -0.4, kill: 0.9, fear: 0.5 },
    leveller: { rich: 1.5, kill: 1, fear: 0.3 },
    kinghunter: { hunt: 5.5, kill: 0.5, face: 0.2, fear: 0.2 },
    sitter: { king: 'late', wait: 26, kill: 1.1, read: true, fear: 0.6, pot: 20 },
    counter: { read: true, hunt: 4, kill: 1.3, fear: 0.8, pot: 10, wild: 0 },
    papa: { read: true, king: 'late', hunt: 5, kill: 2.2, face: 0.9, cost: 0.9, fear: 0.7, rich: 0.35, pot: 9, wait: 0, wild: 0 }
  };
  L.gambler = function (style, die) {
    var w = Object.assign({}, base, typeof style === 'object' ? style : L.STYLE[style]); die = die || Math.random;
    var B = { style: style, w: w };
    function rivalKings(v) { return v.P.reduce(function (n, p, i) { return n + (i === v.me || p.out ? 0 : ranks(p.front).filter(function (r) { return r === 13; }).length); }, 0); }
    // who would hold the pot with these kings: kings is a list, one count a seat
    function holds(v, ks) { var n = ks.reduce(function (a, b) { return a + b; }, 0); return n === 1 ? ks.indexOf(1) : n === 0 ? v.claim : null; }
    function layKing(v, row, hand) {
      var rk = rivalKings(v);
      if (v.claim === v.me && rk === 0) return false;             // his own joker is down: he sits on his king
      if (v.claim != null && v.claim !== v.me) return true;       // another's joker: any king stops it
      if (w.king === 'now') return true;
      if (v.P.filter(function (p, i) { return i !== v.me && !p.out && !L.dressed(p); }).length >= 2) return true; // (two peasants at the table: the tax pays for him)
      if (rk === 1) return true;                                  // a king alone: a second blocks him
      return v.after <= 1;                                        // 'late': when at most one is left to answer
    }
    B.row = function (v, free) {
      var old = v.P[v.me].front, row = free ? [null, null, null, null] : old.slice(), pool = v.hand.filter(function (c) { return R(c) !== 14 && R(c) !== 1; }).concat(free ? old.filter(function (c) { return c != null; }) : []);
      for (var k = 0; k < 4; k++) {
        if (row[k] != null || !pool.length) continue;
        var ace = L.has(v.hand, 1), go = layKing(v, row.filter(function (c) { return c != null; }), pool), best = null, bs = -1e9;
        pool.forEach(function (c) {
          var r = R(c), s = r === 1 ? 20 : r === 13 ? (go && !L.has(row, 13) ? 40 : -3) : r === 11 ? (L.has(row, 11) ? -1 : w.jackAce && !ace && row.some(function (x) { return x != null && L.isFace(x); }) ? 0.5 : 30) : r === 12 ? (L.has(row, 12) ? -2 : 29) : w.low ? 14 - r : r;
          s += die() * w.wild * 2; if (s > bs) { bs = s; best = c; }
        });
        row[k] = best; pool.splice(pool.indexOf(best), 1);
      }
      return row;
    };
    B.lay = function (v) { return B.row(v, false); };
    B.swap = function (v) { return B.row(v, true); };
    B.court = function (v) { return v.hand.filter(L.isFace).sort(function (a, b) { return R(a) - R(b); })[0]; }; // (a jack before a queen, a king only when he is all there is)
    B.joker = function (v) {
      var rk = rivalKings(v), po = v.pot / v.ante;
      if (v.claim != null) return true;                           // somebody's joker is down: answer it
      if (rk > 0 && !(style === 'drunk')) return false;
      if (w.wait && v.burnt === 0) return po >= w.wait;
      return po >= w.pot;
    };
    B.hit = function (v) {
      var me = v.P[v.me], n = v.ready.length, best = null, bs = 0, queen = !v.queenUsed && L.has(me.front, 12);
      var ks = v.P.map(function (p) { return p.out ? 0 : ranks(p.front).filter(function (r) { return r === 13; }).length; }), now = holds(v, ks);
      var live = v.P.filter(function (p, i) { return i !== v.me && !p.out; }), top = Math.max.apply(null, live.map(function (p) { return p.silver; }));
      var total = v.ready.reduce(function (s, k) { return s + v.vals[k]; }, 0), mine = ranks(me.front).filter(function (r) { return r > 10; });
      v.P.forEach(function (o, i) {
        if (i === v.me || o.out) return;
        var jack = L.has(o.front, 11);
        o.front.forEach(function (c, at) {
          if (c == null || (jack && R(c) !== 11)) return;
          for (var m = 1; m < 1 << n; m++) {
            var from = [], sum = 0; for (var b = 0; b < n; b++) if (m >> b & 1) { from.push(v.ready[b]); sum += v.vals[v.ready[b]]; }
            if (sum < L.cost(c)) continue;
            var sp = L.splashAt(o.front, at, sum - L.cost(c)), sc = sp < 0 ? null : o.front[sp], kc = (R(c) === 13 ? 1 : 0) + (sc != null && R(sc) === 13 ? 1 : 0);
            var s = w.kill + (L.isFace(c) ? w.face : 0) - w.cost * (from.length - (queen ? 1 : 0)) - w.waste * (sum - L.cost(c) - (sc == null ? 0 : L.cost(sc))) + (R(c) === 1 ? 0.8 : 0);
            // a jack spent is a guard gone, a king spent may be the pot: unless the queen keeps him
            var kp = queen ? L.keeps(me.front, v.vals, from) : null;
            from.forEach(function (k) { var r = R(me.front[k]); if (r <= 10 || k === kp) return; s -= r === 11 ? 0.8 + (ks[v.me] ? w.hunt * 0.4 : 0) : now === v.me ? w.hunt * 1.5 : w.hunt * 0.4; });
            if (sc != null) s += w.kill * 0.9 + (L.isFace(sc) ? w.face : 0) + (R(sc) === 1 ? 0.8 : 0);
            if (kc) {
              var k2 = ks.slice(); k2[i] -= kc; var then = holds(v, k2);
              s += !w.read ? w.hunt : then === v.me ? w.hunt * 1.4 : then != null && then !== now ? -w.hunt : now === i ? w.hunt : 0.3;
            }
            if (R(c) === 11) {
              if (L.has(o.front, 13) && total - sum >= 10 && (!w.read || now === i || ks[v.me])) s += w.hunt * 0.8;  // (the king behind him is in reach)
              var p = o.read != null ? o.read : o.aces ? 1 : Math.min(0.75, o.held * 0.075);
              s -= w.fear * p * (1 + mine.length + (mine.indexOf(13) >= 0 ? 2 : 0)) + (w.fear ? p * w.kill : 0); // (and with an ace behind him he won't fall at all)
            }
            if (L.isFace(c) && L.has(v.hand, 13) && o.front.filter(function (x) { return x != null && L.isFace(x); }).length === 1) s += 0.5; // (a king in hand: their last face card down, they pay at his court)
            if (o.silver === top) s += w.rich;
            if (me.hitBy === i) s += w.grudge;
            s += w.weak * (4 - o.front.filter(function (x) { return x != null; }).length) * 0.5;
            s += (die() - 0.5) * w.wild;
            if (s > bs) { bs = s; best = { from: from, to: i, at: at, queen: queen }; }
          }
        });
      });
      return best;
    };
    B.ask = function (kind, i, S) { return B[kind](L.view(S, i)); };
    return B;
  };

  /* A VISITOR'S BOT (2026-12-24, Griz: "easy peasy hooks for 'have your bot develop a strategy to be included in the DragonSleep release'"; the workshop, cards-bots.html):
     one object, { name, by, say, knobs, lay, swap, joker, hit }, every part of it optional -- what it leaves out, throws on or answers wrongly the house plays by its knobs,
     and `fault` hears of it. It gets the view and the tools, never the state. */
  L.tools = function (house) {
    var T = { rank: R, isFace: L.isFace, cost: L.cost, say: L.say, house: house };
    T.kings = function (v, i) { return L.kings(v.P[i]); }; T.dressed = function (v, i) { return L.dressed(v.P[i]); };
    T.legal = function (v) {
      var me = v.P[v.me], out = [], queen = !v.queenUsed && L.has(me.front, 12), n = v.ready.length;
      v.P.forEach(function (o, i) { if (i === v.me || o.out) return; var jack = L.has(o.front, 11); o.front.forEach(function (c, at) { if (c == null || (jack && R(c) !== 11)) return;
        for (var m = 1; m < 1 << n; m++) { var from = v.ready.filter(function (x, b) { return m >> b & 1; }), sum = from.reduce(function (s, k) { return s + v.vals[k]; }, 0), sp = L.splashAt(o.front, at, sum - L.cost(c)); if (sum >= L.cost(c)) out.push({ from: from, to: i, at: at, queen: queen, card: c, spend: sum, splash: sp < 0 ? null : o.front[sp] }); } }); });
      return out.sort(function (a, b) { return a.from.length - b.from.length || a.spend - b.spend; });
    };
    return T;
  };
  L.custom = function (spec, fault, die) {
    spec = spec || {}; fault = fault || function () {};
    var house = L.gambler(Object.assign({}, L.STYLE.counter, spec.knobs), die), T = L.tools(house);
    return { style: 'custom', ask: function (kind, i, S) {
      if (typeof spec[kind] !== 'function') return house.ask(kind, i, S);
      var a, bad = null;
      try {
        a = spec[kind](L.view(S, i), T);
        if (kind === 'joker') a = !!a;
        else if (kind === 'court') { a = a == null ? null : a; bad = a == null ? null : L.comeBad(S, i, a); }
        else if (kind === 'hit') { if (a) { a = { from: [].concat(a.from), to: a.to, at: a.at, queen: !!a.queen }; bad = L.hitBad(S, i, a); } else a = null; }
        else if (kind === 'swap' && a == null) a = null;
        else { a = [].concat(a).map(function (c) { return R(c || 0) === 1 && S.P[i].front.indexOf(c) < 0 ? null : c; }); bad = L.layBad(S.P[i], a, kind === 'swap'); } // (an ace out of the hand is a slot left empty: the bots sent before 12-25 laid one when they had nothing else)
      } catch (e) { bad = 'it threw: ' + (e && e.message || e); }
      if (bad) { fault(kind + '(): ' + bad); return house.ask(kind, i, S); }
      return a;
    } };
  };
  // the code as text -> a maker, a fresh bot a game. The names a page has are hidden from it as a courtesy; the wall is the workshop's own page policy, which reaches no other site
  var HIDE = ['self', 'window', 'document', 'globalThis', 'postMessage', 'close', 'fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'importScripts', 'indexedDB', 'caches', 'navigator', 'localStorage', 'Worker', 'LoneKing'];
  L.compile = function (code, fault) {
    var f = null, spec;
    try { f = new Function(HIDE.join(','), '"use strict"; return (' + String(code).replace(/;\s*$/, '') + '\n);'); spec = f(); if (!spec || typeof spec !== 'object') throw new Error('it is not one object in parentheses'); } catch (e) { fault('it does not load: ' + e.message); f = null; }
    return function () { return L.custom(f ? f() : {}, fault); };
  };

  // THE FOUR TABLES: the town's own people, on the portraits that have a skeptical look (Griz, 12-24: "This is me checking you're using the portraits with skeptical
  // views as opponents and not card royalty"). Who sits where and how each one plays are drafts (invented.json lone-king-tables).
  L.TABLES = [
    { ante: 1, name: 'THE RAIL', seats: [
      { id: 'casper', name: 'Casper Venn', face: 'casper', style: 'miser', how: 'Hates to spend a card.', tell: { look: 'attentive', say: 'glances down', t: 0.85, f: 0.08 } },
      { id: 'oldhob', name: 'Old Hob', face: 'oldhob', style: 'drunk', how: 'Plays whatever comes to hand.', tell: { look: 'welcoming', say: 'grins at nothing', t: 0.9, f: 0.2 } },
      { id: 'vilar', name: 'Vilar', face: 'vilar', style: 'ambusher', how: 'That jack is never alone.', tell: { look: 'concerned', say: 'rubs at his jaw', t: 0.8, f: 0.12 } }] },
    { ante: 2, name: 'THE RED RUG', seats: [
      { id: 'tam', name: 'Tam Vere', face: 'tam', style: 'grudge', how: 'Remembers who hit her last.', tell: { look: 'welcoming', say: 'almost smiles', t: 0.75, f: 0.15 } },
      { id: 'idony', name: 'Idony Fell', face: 'idony', style: 'kinghunter', how: 'Only ever looks at the kings.', tell: { look: 'concerned', say: 'rereads her cards', t: 0.75, f: 0.18 } },
      { id: 'vera', name: 'Vera', face: 'vera', style: 'vulture', how: 'Goes for whoever is thinnest.', tell: { look: 'attentive', say: 'taps the table', t: 0.7, f: 0.2 } }] },
    { ante: 5, name: 'THE OWNERS\u2019 BENCH', seats: [
      { id: 'falstaff', name: 'Falstaff', face: 'falstaff', style: 'leveller', how: 'Drags down whoever is ahead.', tell: { look: 'welcoming', say: 'looks pleased', t: 0.65, f: 0.22 } },
      { id: 'talmok', name: 'Talmok', face: 'talmok', style: 'brawler', how: 'Hits anything he can reach.', tell: { look: 'concerned', say: 'sits very still', t: 0.95, f: 0.05 } },
      { id: 'merrick', name: 'Merrick', face: 'merrick', style: 'sitter', how: 'Waits. Then does not.', tell: { look: 'attentive', say: 'stops fidgeting', t: 0.6, f: 0.22 } }] },
    { ante: 20, name: 'PAPA\u2019S TABLE', seats: [
      { id: 'venhale', name: 'Venn Hale', face: 'venhale', style: 'brawler', how: 'Clears the way for the old man.', tell: { look: 'concerned', say: 'cracks a knuckle', t: 0.6, f: 0.28 } },
      { id: 'papa', name: 'Papa Urtusk', face: 'papa', style: 'papa', how: 'He doesn\u2019t need to say anything.' },
      { id: 'korvin', name: 'Korvin', face: 'korvin', style: 'counter', how: 'Counts every king.', tell: { look: 'attentive', say: 'checks his cards', t: 0.6, f: 0.45 } }] },
    /* THE COSMU CLAUSE, beside the four (2026-12-25, Griz: "Get those in and to live, and if we have enough contestants we can add a table and new npc to keep our contest
       word?"): the first bots sent in, at a table of their own, so none of the contest's chairs are spent. Open from the start. Three of the four sit each time: a pair of
       partners, who know each other by how they lay their rows, and one of the other pair (L.lineup). Their lines are their maker's own. */
    { ante: 2, name: 'THE COSMU CLAUSE', side: true, by: 'Encyclopedia Ludodoxia (ctx) on behalf of Sam Kite', from: 'CosMu', pairs: [['maren', 'vesper'], ['cinder', 'sable']], seats: [
      { id: 'maren', name: 'Maren, the Crown', face: 'maren', guest: 'maren', how: '\u201cPay the court, darling, or keep your crown in your pocket.\u201d' },
      { id: 'vesper', name: 'Vesper, the Briar', face: 'vesper', guest: 'vesper', how: '\u201cTouch the jack if you like; my heart\u2019s already behind it.\u201d' },
      { id: 'cinder', name: 'Cinder, the Spark', face: 'cinder', guest: 'cinder', how: '\u201cBurns the aces, doubles the pot, and dares the table to blink.\u201d' },
      { id: 'sable', name: 'Sable, the Eclipse', face: 'sable', guest: 'sable', how: '\u201cWaits for the first spark, steals every burnt ace, and takes the dark.\u201d' }] }
  ];
  L.LAST = 3; // (Papa's table: the last of the four that open one another)
  // who sits: a table of three as it stands; a table of pairs, one pair and one of the other, the chairs shuffled
  L.lineup = function (T, die) {
    if (!T.pairs) return T.seats; die = die || Math.random;
    var k = die() < 0.5 ? 0 : 1, ids = T.pairs[k].concat(T.pairs[1 - k][die() < 0.5 ? 0 : 1]);
    for (var i = 2; i > 0; i--) { var j = Math.floor(die() * (i + 1)), x = ids[i]; ids[i] = ids[j]; ids[j] = x; }
    return ids.map(function (id) { return T.seats.filter(function (q) { return q.id === id; })[0]; });
  };
  // a chair's player: the house's own style, or a guest's bot (cards-guests.js)
  L.player = function (q, fault) {
    if (!q.guest) return L.gambler(q.style);
    var spec = L.GUESTS[q.guest] && L.GUESTS[q.guest](); if (!spec || !spec.name) { if (fault) fault('no bot came back for ' + q.guest); }
    return L.custom(spec, fault);
  };
  L.GUESTS = root.LoneKingGuests || {};
  // a portrait's cell: every row of a sheet is one look, the first (idle) six frames (deep16/art/pt_*.json)
  L.CELL = { lymen_full: [150, 155], vivian_full: [134, 155], aurdin_ochre_full: [117, 155], barley_coat_full: [133, 154], casper: [186, 158], oldhob: [183, 156], vilar: [224, 155], tam: [172, 156], idony: [208, 156],
    vera: [187, 156], falstaff: [181, 155], talmok: [194, 155], merrick: [166, 156], venhale: [191, 155], papa: [217, 156], maren: [163, 159], vesper: [172, 164], cinder: [151, 158], sable: [152, 158], korvin: [225, 160] };
  // whose face sits in a workshop chair: a house gambler's own, or one of the four's for a visitor's bot
  L.OWN = ['vivian_full', 'lymen_full', 'aurdin_ochre_full', 'barley_coat_full'];
  L.faceOf = function (q, i) { var f = null; if (q.style) L.TABLES.forEach(function (T) { T.seats.forEach(function (s) { if (!f && s.style === q.style) f = s.face; }); }); return f || L.OWN[i]; };
  if (typeof module !== 'undefined' && module.exports) module.exports = L; else root.LoneKing = L;
})(this);

}).call(root);
export default root.LoneKing;
