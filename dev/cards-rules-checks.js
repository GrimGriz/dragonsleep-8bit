/* The card game's rules, checked one by one (dev/cards-probe.py puts this beside deep16/cards-rules.js in a blank page). Each line reads ok or FAIL. */
'use strict';
window.cardChecks = async function (L, seed) {
  // the gamblers' chance, seeded (2027-01-02): on Math.random the sixty games in the house were sixty others each run, and "more than 3 got up" went RED on a run where 3 did
  var chance = (seed == null ? 1 : seed) | 0; Math.random = function () { chance = (chance + 0x6D2B79F5) | 0; var t = Math.imul(chance ^ (chance >>> 15), 1 | chance); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  var out = [], ok = function (b, t) { out.push((b ? 'ok    ' : 'FAIL  ') + t); }, H = 16;
  function table(rows, hands) { var S = L.deal([{ id: 'a', name: 'a' }, { id: 'b', name: 'b' }, { id: 'c', name: 'c' }], 1, 7); S.dealt = true; S.round = 1; S.lead = 0; S.deck = [2, 3, 4, 5]; S.disc = []; S.P.forEach(function (p, i) { p.front = (rows[i] || [2, 2 + H, 3, 4]).slice(); p.hand = ((hands || [])[i] || []).slice(); }); S.turn = { i: 0, tapped: [], queen: false }; return S; }
  var a = function (from, to, at, queen) { return { from: from, to: to, at: at, queen: !!queen }; }, S, e;

  S = L.deal([{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }], 5, 3);
  var all = S.deck.concat(S.P[0].hand, S.P[1].hand, S.P[2].hand, S.P[3].hand);
  ok(all.length === 106 && all.filter(function (c) { return L.rank(c) === 14; }).length === 2 && all.filter(function (c) { return L.rank(c) === 13; }).length === 8, 'two decks and two jokers: 106 cards, eight kings');
  ok(S.P.every(function (p) { return p.hand.length === 7 && p.silver === 100; }), 'seven cards each, and twenty antes');

  S = table([[13, 6, 4, 9], [11, 13, 5, 8]]);
  ok(/jack/.test(L.hitBad(S, 0, a([3], 1, 2))), 'a jack guards the rest of his row');
  ok(!L.hitBad(S, 0, a([1, 2], 1, 0)), '6 + 4 knocks out the jack: attackers add, a face costs 10');
  ok(/costs 10, you have 9/.test(L.hitBad(S, 0, a([3], 1, 0))), 'a 9 alone does not');
  ok(/cannot attack/.test(L.hitBad(S, 0, a([0], 1, 0))), 'a face card does not attack without a queen');
  ok(/cannot attack/.test(L.hitBad(S, 0, a([3, 3], 1, 0))), 'a card counts once');
  e = L.hit(S, 0, a([1, 2], 1, 0));
  ok(S.P[0].front[1] == null && S.P[0].front[2] == null && S.P[1].front[0] == null && S.disc.length === 3 && !e.ace, 'the attackers are spent, the jack goes, all three to the discard');
  ok(!L.hitBad(S, 0, a([3], 1, 2)), 'the jack down, the row behind him opens');

  S = table([[12, 10, 7, 3], [13, 5, 6, 8]]);
  e = L.hit(S, 0, a([1], 1, 0, true));
  ok(e.kept === 10 && S.P[0].front[1] === 10 && L.ready(S, 0).indexOf(1) < 0, 'the queen keeps the attacker on the table, and it does not attack again');
  ok(/no queen/.test(L.hitBad(S, 0, a([2], 1, 1, true))), 'she keeps one a turn');

  S = table([[13, 12, 10, 3], [11, 5, 6, 8]], [[], [1, 9]]);
  e = L.hit(S, 0, a([2], 1, 0));
  ok(e.ace && e.shield === 1 && S.P[1].front[0] === 11 && S.P[1].hand.join() === '9' && S.disc.join() === '10,1,13', 'an ace in hand saves the jack: he stands where he stood, the ace to the discard');
  ok(e.slain === 13 && S.P[0].front[0] == null && S.P[0].front[1] === 12, 'and kills the attacker\'s king before the queen');
  S = table([[2, 3, 10, 4], [11, 5, 6, 8]], [[], [1]]); e = L.hit(S, 0, a([2], 1, 0));
  ok(e.ace && e.slain == null && S.P[1].front[0] === 11 && !S.P[1].hand.length, 'with no face card to kill it saves the jack still');
  S.P[0].front[2] = 10; e = L.hit(S, 0, a([2], 1, 0)); ok(!e.ace && S.P[1].front[0] == null, 'and once: hit again with no ace behind him, he falls');

  S = table([[2, 3, 5, 4]], [[14, 1, 6], [1 + H, 7], [14 + H, 1 + 32, 1 + 48, 9]]);
  e = L.joker(S, 0);
  ok(e.from.join(' ') === '0,1 1,1 2,2' && e.paid.join(' ') === '0,1 1,1 2,1', 'and says whose hands they burned out of, and what each one paid: ' + e.from.join(' ') + ' | ' + e.paid.join(' '));
  ok(e.aces === 4 && S.claim === 0 && S.P.every(function (p) { return !L.has(p.hand, 1); }) && S.limbo.length === 4, 'the first joker burns every ace held, his own too, and claims the pot');
  e = L.joker(S, 2);
  ok(e.second && S.claim === 2 && L.has(S.P[2].hand, 1) && S.P[2].aces === 4 && !S.limbo.length && S.burnt === 2, 'the second takes the claim and the four aces; both jokers are gone');
  S = table([[2, 3, 5, 4]], [[14, 14 + H]]); L.joker(S, 0); var threw = false; try { L.joker(S, 0); } catch (x) { threw = true; } ok(threw, 'one joker a player a round: nobody answers his own');

  S = table([[2, 3, 5, 4]], [[14], [14 + H], []]); S.round = 5; S.pot = 6; S.P[2].silver = 1; e = L.joker(S, 0);
  ok(e.mult === 2 && L.ante(S) === 4 && S.P[0].silver === 18 && S.P[1].silver === 18 && S.P[2].silver === 0 && S.pot === 11, 'a joker doubles the round\'s ante: everyone pays the difference, its player too, and one who cannot pays what is left');
  L.joker(S, 1); ok(L.ante(S) === 6 && S.P[0].silver === 16 && S.pot === 15, 'the second triples it');
  var later = S; S.P[1].front = [13, 2, 3, 4]; S.P[0].front = [2, 3, 4, 5]; e = L.court(S, 1, 0); ok(e.ante === 6 && S.P[0].silver === 10, 'the peasant tax after is the raised ante');

  S = table([[13, 2, 3, 4]]); ok(L.owner(S) === 0, 'the only king takes the pot'); S.claim = 1; ok(L.owner(S) === 0, 'over a joker\'s claim');
  S.P[1].front[0] = 13 + H; ok(L.owner(S) == null, 'two kings: nobody'); S.P[0].front[0] = S.P[1].front[0] = 5; ok(L.owner(S) === 1, 'no king: the joker\'s claim'); S.claim = null; ok(L.owner(S) == null, 'no king and no joker: it carries');

  S = table([[13, 2, 3, 4], [5, 6, 7, 8], [11, 2, 3, 4]]); S.pot = 3; e = L.court(S, 0, 0);
  ok(e && e.paid.length === 1 && e.paid[0][0] === 1 && S.P[1].silver === 19 && S.P[2].silver === 20 && S.P[0].silver === 20 && S.pot === 4, 'a king comes out and holds court: the one with no face card pays the ante again, a jack gets you in, the king\'s owner pays nothing');
  S.P[1].silver = 0; e = L.court(S, 0, 0); ok(e.paid[0][1] === 0 && S.P[1].silver === 0 && S.pot === 4, 'a peasant with nothing left pays nothing, and never goes below it');
  ok(L.court(S, 0, 1) === null && L.court(S, 1, 0) === null, 'no court for a king who already stood, nor for a row without one');
  var tl = { t: 0.9, f: 0.1 }, sh = [0, 0]; for (var z = 0; z < 2000; z++) { S = table([[2, 3, 4, 5]], [[], z % 2 ? [1, 5] : [6, 5]]); S.seed = z * 37; S.round = 1 + z % 20; if (L.shows(S, 1, tl)) sh[z % 2]++; }
  ok(sh[1] > 850 && sh[1] < 950 && sh[0] > 60 && sh[0] < 140, 'a tell shows as often as it says: ' + sh[1] + ' of 1000 with an ace, ' + sh[0] + ' without');
  ok(L.shows(S, 1, tl) === L.shows(S, 1, tl) && !L.shows(S, 1, null) && !L.TABLES[3].seats[1].tell, 'and the same each time it is looked at; Papa has none');

  S = table([[2, null, 5, null]], [[14, 6, 7, 8]]);
  ok(/stays/.test(L.layBad(S.P[0], [6, 7, 5, 8])) && !L.layBad(S.P[0], [6, 7, 5, 8], true), 'a refill keeps what stands; a joker\'s swap may move it');
  ok(/all four/.test(L.layBad(S.P[0], [2, 6, 5, null])) && /never laid/.test(L.layBad(S.P[0], [2, 6, 5, 14])) && /not your/.test(L.layBad(S.P[0], [2, 6, 5, 6])), 'all four filled, no joker laid, no card twice');
  S.round = 4; ok(L.ante(S) === 1, 'the ante holds four rounds'); S.round = 5; S.base = 5; ok(L.ante(S) === 10, 'then rises by the table\'s own');
  var v = L.view(table([[2, 3, 4, 5]], [[6], [1, 13]]), 0); ok(!/hand/.test(Object.keys(v.P[1]).join()) && v.P[1].held === 2 && !('deck' in v), 'a gambler sees how many cards are held, never which');

  var fl = [], hear = function (x) { fl.push(x); }; S = table([[10, 3, 4, 5], [11, 13, 5, 8]], [[6], [1]]); var lg = L.tools(null).legal(L.view(S, 0));
  ok(lg.length > 0 && lg.every(function (h) { return !L.hitBad(S, 0, h) && (h.to !== 1 || L.rank(h.card) === 11); }) && lg.some(function (h) { return h.to === 1; }) && lg[0].from.length === 1, 'a visitor\'s bot: every attack its tools offer is lawful, the cheapest first, the jack before what he guards');
  var seen = null; await L.custom({ hit: function (v) { seen = v; return null; } }, hear).ask('hit', 0, S); ok(seen && !('hand' in seen.P[1]) && !('deck' in seen) && !('rng' in seen) && !fl.length, 'it is handed the view, no hand but its own');
  L.compile('({ hit() { return typeof fetch + typeof self + typeof LoneKing + typeof localStorage === "undefinedundefinedundefinedundefined" ? null : { from: [9] } } })', hear)().ask('hit', 0, S); ok(!fl.length, 'compiled, it finds no page and no network by name');
  L.compile('({ hit() { return { from: [0], to: 1, at: 1 } } })', hear)().ask('hit', 0, S); L.compile('nonsense here', hear)().ask('hit', 0, S); ok(fl.length === 2 && /jack/.test(fl[0]) && /load/.test(fl[1]), 'an unlawful move and code that does not load are faults, and the house plays: ' + fl.join(' | '));

  // the splash and the armed ace (2026-12-25; since 2027-01-02 no ace comes to the table, and the armed one is a table saved before then)
  S = table([[8, 2, 5, 4], [3, 4, 5, 10]]); e = L.hit(S, 0, a([0], 1, 0)); ok(e.splash === 4 && S.P[1].front[1] == null && S.P[1].front[2] === 5 && S.P[1].front[3] === 10, 'an 8 on a 3 has 5 left and takes the 4, not the 5');
  S = table([[8, 2, 5, 4], [6, 2, 3, 9]]); e = L.hit(S, 0, a([0], 1, 0)); ok(e.splash === null && S.P[1].front[1] === 2, 'an 8 on a 6 has 2 left: a 2 stands');
  S = table([[10, 9, 5, 4], [2, 3, 4, 2 + H]]); e = L.hit(S, 0, a([0, 1], 1, 0)); ok(e.splash === 4 && S.P[1].front.filter(function (c) { return c != null; }).length === 2, 'two cards at the most, however much is left');
  S = table([[10, 6, 5, 4], [11, 5, 13, 8]], [[], [1]]); e = L.hit(S, 0, a([0, 1], 1, 0)); ok(e.ace && e.splash === null && S.P[1].front[1] === 5, 'an ace that saves the jack stops the splash');
  S = table([[10, 6, 5, 4], [11, 5, 13, 8]]); e = L.hit(S, 0, a([0, 1], 1, 0)); ok(e.splash === 5, 'no ace: the jack falls and the splash goes in behind him');
  S = table([[1, 6, 5, 4], [13, 5, 7, 1 + H]]); S.P[0].born = [1, 1, 1, 1]; S.P[1].born = [1, 1, 1, 1]; ok(L.val(S, 0, 0) === 1 && /costs 2, you have 1/.test(L.hitBad(S, 0, a([0], 1, 3))), 'an ace is a 1 the round it appears, and costs 2 to knock out');
  S.round = 2; ok(L.val(S, 0, 0) === 11, 'the next round it is armed'); e = L.hit(S, 0, a([0], 1, 0)); ok(e.sum === 11 && e.armed && S.P[1].front[0] == null && e.splash === null && S.P[0].front[0] == null, 'and hits a king for 11, spent as any attacker is');
  S = table([[2, 3, 4, null]], [[1, 6]]); ok(/ace is never laid/.test(L.layBad(S.P[0], [2, 3, 4, 1])) && !L.layBad(S.P[0], [2, 3, 4, 6]), 'an ace is never laid from the hand');
  S = table([[2, 3, 4, null]], [[1, 1 + H, 14]]); ok(!L.layBad(S.P[0], [2, 3, 4, null]), 'with nothing but aces and jokers to lay, the slot stays empty');
  S = table([[1, 3, 4, 5]], [[6, 7]]); ok(!L.layBad(S.P[0], [6, 1, 7, 5], true), 'one already on the table may be moved by a joker\'s swap');
  S = table([[1, 3, 4, 5], [11, 13, 7, 8]]); S.P[0].born = [1, 1, 1, 1]; S.round = 2; ok(/jack/.test(L.hitBad(S, 0, a([0], 1, 1))) && !L.hitBad(S, 0, a([0], 1, 0)), 'an armed ace minds a jack as anyone does, and can take him');
  S = table([[13, 10, 11, 5], [11, 5, 6, 8]], [[], [1]]); e = L.hit(S, 0, a([1], 1, 0)); ok(e.slain === 13 && S.P[0].front[2] === 11, 'the ace passes a jack to kill the king');

  // the queen leads (2026-12-25): jacks and kings for 11; and the turn's order, the attack before the refill
  S = table([[12, 6, 11, 11 + H], [13, 8, 8 + H, 9]]); ok(L.ready(S, 0).join() === '1,2,3' && L.val(S, 0, 2) === 11, 'with a queen on his row a chair\'s jacks attack, for 11, and she herself does not');
  e = L.hit(S, 0, a([2], 1, 0, true)); ok(e.card === 13 && e.kept === 11 && S.P[0].front[2] === 11 && S.P[1].front[0] == null && L.ready(S, 0).join() === '1,3', 'his locked row of 12-25, Q 6 J J against K 8 8 9: the jack takes the king, the queen keeps the jack');
  e = L.hit(S, 0, a([3], 1, 1)); ok(e.sum === 11 && e.kept === null && S.P[0].front[3] == null && S.disc.indexOf(11 + H) >= 0 && e.splash === null, 'the other jack is spent like anyone: 11 on an 8 leaves 3, and there is no 2 to take');
  S = table([[12, 13, 11, 5], [9, 2, 6, 7]]); ok(L.val(S, 0, 1) === 11 && /cannot attack/.test(L.hitBad(S, 0, a([0], 1, 0))), 'a king attacks for 11 too'); e = L.hit(S, 0, a([1, 2], 1, 0, true)); ok(e.sum === 22 && e.kept === 13 && S.P[0].front[2] == null && e.splash === 7, 'king and jack together: she keeps the king, the jack is spent, the splash takes the 7');
  S = table([[12, 13, 11, 5], [11, 2, 6, 7]], [[], [1]]); L.hit(S, 0, a([3, 2], 1, 0, true)); ok(S.P[0].front[1] == null && S.P[0].front[2] === 11, 'an ace behind their jack still kills his king');
  S = L.deal([{ id: 'a', name: 'a' }, { id: 'b', name: 'b' }], 1, 5); var ord = [], OB2 = [L.gambler('brawler'), L.gambler('brawler')], wrong = 0, gapsAt = 0;
  await L.play(S, { ask: function (k, i, S) { return OB2[i].ask(k, i, S); }, tell: function (ev) { if (ev.t === 'turn') { ord = []; } else if (ev.t === 'hit' || ev.t === 'laid') { if (ev.t === 'hit' && ord.indexOf('laid') >= 0) wrong++; if (!ev.first) ord.push(ev.t); if (ev.t === 'laid' && L.gaps(S.P[ev.i])) gapsAt++; } } }); ok(!wrong && gapsAt < 4 && S.end, 'a turn is the attack, then the row filled: never an attack after the refill at its end');
  // the row filled first when nothing on it can attack, and the joker's raise that stays (2027-01-02)
  var firsts = 0, early = 0, kept = 0, owed = 0, low = 9; for (var fg = 0; fg < 20; fg++) { S = L.deal([{ id: 'a', name: 'a' }, { id: 'b', name: 'b' }, { id: 'c', name: 'c' }], 1, fg * 17); var FB = [0, 1, 2].map(function () { return L.gambler('brawler'); }), open = null, mult = 1;
    await L.play(S, { ask: function (k, i, S) { if (k === 'lay' && S.turn && S.turn.first) { firsts++; if (L.ready(S, i).length) early++; } return FB[i].ask(k, i, S); }, tell: function (ev) { if (ev.t === 'turn') { open = L.gaps(S.P[ev.i]) && !L.ready(S, ev.i).length; } if ((ev.t === 'laid' && ev.first) || ev.t === 'hit') { if (ev.first && !open) early++; open = false; } if (ev.t === 'pot' && open) owed++;
      if (ev.t === 'joker') mult++; if (ev.t === 'ante') { if (ev.ante !== (1 + Math.floor((S.round - 1) / 4)) * mult) kept++; } } }); }
  ok(firsts > 20 && !early && !owed, 'a row with nothing that can attack is filled before the attack, ' + firsts + ' times in twenty games, and never a row that had something: ' + early);
  ok(!kept, 'a joker\'s raise stays to the table\'s end: every ante of twenty games is the rising one, doubled after one joker and tripled after two');

  // the queen keeps an ace first (2027-01-02, Griz: "Q protection to aces as top priority")
  S = table([[12, 1, 13, 11], [13, 5, 6, 8]]); S.P[0].born = [1, 1, 1, 1]; S.round = 2; e = L.hit(S, 0, a([1, 2, 3], 1, 0, true)); ok(e.kept === 1 && S.P[0].front[1] === 1 && S.P[0].front[2] == null && S.P[0].front[3] == null && L.armed(S, 0, 1), 'an armed ace, a king and a jack spent together: the queen keeps the ace, and it is armed still');
  S = table([[12, 1, 13, 5], [13, 9, 6, 8]]); S.P[0].born = [1, 1, 1, 1]; e = L.hit(S, 0, a([1, 2], 1, 0, true)); ok(!e.armed && e.sum === 12 && e.kept === 1 && S.P[0].front[2] == null, 'an ace not armed yet goes before a king too'); S.round = 2; ok(L.armed(S, 0, 1), 'and, kept, it is armed the next round');
  S = table([[12, 1, 1 + H, 5], [13, 9, 6, 8]]); S.P[0].born = [1, 2, 1, 1]; S.round = 2; e = L.hit(S, 0, a([1, 2], 1, 0, true)); ok(e.kept === 1 + H, 'of two aces, the armed one'); S = table([[12, 13, 11, 9], [13, 9, 6, 8]]); ok(L.keeps(S.P[0].front, [0, 11, 11, 9], [3, 2, 1]) === 1 && L.keeps(S.P[0].front, [0, 11, 11, 9], [3, 2]) === 2, 'with no ace the order is as it was: king, jack, hardest hitter');

  // come to court, and the pot nobody can pay for (2027-01-02)
  S = table([[13, 2, 3, 4], [5, null, 7, null], [null, 2, 3, 4]], [[], [6, 12, 11], [9, 8]]); S.round = 3; S.P[1].born = [1, 1, 1, 1];
  ok(L.courtiers(S, 1).join() === '12,11' && !L.courtiers(S, 2).length && /no such/.test(L.comeBad(S, 1, 6)) && /no such/.test(L.comeBad(S, 1, 13)), 'an open slot and a face card in hand may come to court; no face card, no number, none that is not held');
  e = L.come(S, 1, 12); ok(S.P[1].front.join() === '5,12,7,' && S.P[1].hand.join() === '6,11' && S.P[1].born[1] === 3 && !L.courtiers(S, 1).length, 'she takes the first open slot, and one is enough'); e = L.court(S, 0, 0); ok(e.paid.join() === '2,1' && S.P[1].silver === 20, 'and pays no tax; the one who could not come pays');
  S = table([[13, 2, 3, 4], [5, 6, 7, 8]], [[], [11]]); ok(!L.courtiers(S, 1).length, 'a full row has no room to come');
  var called = [], came = 0, kcourt = 0, asked = 0; for (var cg = 0; cg < 30; cg++) { S = L.deal([{ id: 'a', name: 'a' }, { id: 'b', name: 'b' }, { id: 'c', name: 'c' }, { id: 'd', name: 'd' }], 1, cg * 23); var CB = [0, 1, 2, 3].map(function () { return L.gambler('counter'); }), lastK = null;
    await L.play(S, { ask: function (k, i, S) { if (k === 'court') { asked++; if (!L.courtiers(S, i).length) called.push('asked with none'); return (cg % 3) ? L.gambler('counter').court(L.view(S, i)) : null; } return CB[i].ask(k, i, S); }, tell: function (ev) { if (ev.t === 'came') { came++; lastK = L.rank(ev.card) === 13 ? ev.i : null; } if (ev.t === 'court') { if (lastK === ev.i) kcourt++; lastK = null; ev.paid.forEach(function (q) { if (L.dressed(S.P[q[0]])) called.push('paid dressed'); }); } } }); }
  ok(came > 20 && asked > came && !called.length && !kcourt, 'thirty games: ' + asked + ' asked to court, ' + came + ' came, nobody asked who had none to bring, and a king brought holds no court: ' + called.slice(0, 2));
  var end = async function (silver, pot) { var got = null; S = table([[2, 3, 4, 5], [2, 3, 4, 5], [2, 3, 4, 5]]); S.round = 8; S.lead = 0; S.pot = pot; S.P.forEach(function (p, i) { p.silver = silver[i]; }); await L.play(S, { ask: function () { return null; }, tell: function (ev) { if (ev.t === 'end') got = ev; } }); return got; };
  e = await end([0, 2, 1], 74); ok(e.win === 1 && e.broke && S.end.win === 1 && S.P.map(function (p) { return p.silver; }).join() === '0,76,1', 'nobody can pay: the one with the most left takes the pot'); e = await end([1, 0, 1], 7); ok(e.win === null && e.split.join() === '2,0' && S.P.map(function (p) { return p.silver; }).join() === '4,0,5', 'two with the same split it, the odd coin to the one nearer the lead: ' + e.split);
  e = await end([0, 50, 1], 9); ok(e.win === 1 && !e.broke && S.P[1].silver === 59, 'the last one sitting still takes what is left');

  // the house (2026-12-25, a table in the Hex): 5% of each pot, the gamblers getting up
  S = table([[2, 3, 4, 5], [6, 7, 8, 9]]); ok(L.cut(S, 100) === 0 && L.getsUp(S) === null, 'the card game by itself has no rake, and nobody gets up'); S.house = { rake: 0.05, up: [1] };
  ok(L.cut(S, 19) === 0 && L.cut(S, 20) === 1 && L.cut(S, 119) === 5 && L.cut(S, 400) === 20, 'in the Hex 5% of a pot, whole silver, rounded down: nothing under 20'); 
  var hw = 0, hup = 0, hbad = 0, hrk = 0, hpapa = 0;
  for (var hg = 0; hg < 60; hg++) {
    var HT = L.TABLES[hg % 2 ? 3 : 0], HB, HP = 0; S = L.deal([{ id: 'you', name: 'You', style: 'counter' }].concat(HT.seats), HT.ante, hg * 41); S.house = { rake: 0.05, up: HT.seats.map(function (q, k) { return q.id === 'papa' ? 0 : k + 1; }).filter(Boolean) };
    HB = [L.gambler('counter')].concat(HT.seats.map(function (q) { return L.player(q); })); var rk = 0, whole = HT.ante * L.BUY * 4, tot = function () { return S.P.reduce(function (n, p) { return n + p.silver; }, 0) + S.pot + rk; };
    await L.play(S, { ask: function (k, i, S) { return HB[i].ask(k, i, S); }, tell: function (e) { if (e.t === 'pot') { rk += e.cut || 0; if (e.cut !== (e.win == null ? 0 : Math.floor(e.pot * 0.05))) hbad++; } if (e.t === 'end') return; if (tot() !== whole) hbad++; if (e.t === 'up') { hup++; if (e.silver < 40 * HT.ante || L.alive(S).length < 2) hbad++; if (HT.seats[e.i - 1].id === 'papa') hpapa++; } } });
    hrk += rk; if (S.end.win === 0) hw++;
  }
  ok(hbad === 0 && hup > 3 && hpapa === 0 && hrk > 100, 'sixty games in the house: every silver counted at every step, the rake 5% of each pot won, ' + hup + ' gamblers up with twice their stack or more, never Papa: ' + hbad + ' wrong');

  // whole games, every table, every silver and card counted at every event
  for (var t = 0; t < 4; t++) {
    var T = L.TABLES[t], bad = null, ends = 0, wins = 0, long = 0, N = 60;
    for (var g = 0; g < N && !bad; g++) {
      var seats = [{ id: 'you', name: 'you', style: 'counter' }].concat(T.seats), k = 0, die = function () { k = (k * 1103515245 + 12345 + g) & 0x7fffffff; return k / 0x7fffffff; }, B = seats.map(function (q) { return L.gambler(q.style, die); }), gone = 0;
      S = L.deal(seats, T.ante, g * 131 + t);
      await L.play(S, { ask: function (kind, i, S) { return B[i].ask(kind, i, S); }, tell: function (ev) {
        if (ev.t === 'burnt') gone += ev.n;
        var cards = S.deck.length + S.disc.length + (ev.t === 'burnt' ? 0 : S.limbo.length) + S.P.reduce(function (n, p) { return n + p.hand.length + p.front.filter(function (c) { return c != null; }).length; }, 0), silver = S.pot + S.P.reduce(function (n, p) { return n + p.silver; }, 0);
        if (cards + S.burnt + gone !== 106) bad = bad || 'cards ' + cards + ' at ' + ev.t + ' round ' + S.round; if (silver !== T.ante * 80 && !(ev.t === 'end' && ev.win == null)) bad = bad || 'silver ' + silver + ' at ' + ev.t;
      } });
      if (S.end) ends++; if (S.end.win === 0) wins++; long = Math.max(long, S.round);
    }
    ok(!bad && ends === N && long < 80, T.name + ': ' + ends + ' of ' + N + ' games end, the longest ' + long + ' rounds, every card and coin accounted for' + (bad ? ' -- ' + bad : ''));
    ok(wins > N * 0.08 && wins < N * 0.7, T.name + ': a careful player wins ' + wins + ' of ' + N);
  }
  // the guests' own table (L.TABLES[4]): who sits, and their own code playing
  var G = L.TABLES[4], seen2 = {}, paired = true; for (var u = 0; u < 400; u++) { var ln = L.lineup(G).map(function (q) { return q.id; }); ln.forEach(function (x) { seen2[x] = (seen2[x] || 0) + 1; }); if (ln.length !== 3 || !G.pairs.some(function (p) { return p.every(function (x) { return ln.indexOf(x) >= 0; }); })) paired = false; }
  ok(paired && Object.keys(seen2).length === 4 && Object.keys(seen2).every(function (x) { return seen2[x] > 240; }), 'the guests\' table: three sit, a pair of partners always among them, all four in turn: ' + JSON.stringify(seen2));
  // each chair is its own bot: the name it was sent under, its own lay, joker and hit, and each of them asked in play (12-25: for half a day the four came back empty, the house played
  // their chairs, and a check that only counted faults said nothing)
  var own = G.seats.map(function (q) { var s = L.GUESTS[q.guest](), asked = {}; ['lay', 'joker', 'hit'].forEach(function (k) { var f = s && s[k]; if (f) s[k] = function () { asked[k] = 1; return f.apply(this, arguments); }; }); return { q: q, s: s, asked: asked }; });
  for (var y = 0; y < 60 && !(y > 5 && own.every(function (o) { return o.asked.lay && o.asked.joker && o.asked.hit; })); y++) { var OB = own.map(function (o) { return L.custom(o.s); }); S = L.deal(own.map(function (o) { return { id: o.q.id, name: o.q.name }; }), 2, y * 53); await L.play(S, { ask: function (kind, i, S) { return OB[i].ask(kind, i, S); } }); }
  ok(own.every(function (o) { return o.s && o.s.name === o.q.name && o.asked.lay && o.asked.joker && o.asked.hit; }), 'the four at the guests\' table are the bots that were sent, each asked for its own lay, joker and hit: ' + own.map(function (o) { return (o.s ? o.s.name : 'NOBODY') + ' ' + Object.keys(o.asked).join('/'); }).join('; '));
  var gf = [], gend = 0, gwin = 0; for (var h = 0; h < 40; h++) { var ls = L.lineup(G), GB = [L.gambler('counter')].concat(ls.map(function (q) { return L.player(q, function (x) { gf.push(q.id + ' ' + x); }); })); S = L.deal([{ id: 'you', name: 'you' }].concat(ls), G.ante, h * 97); await L.play(S, { ask: function (kind, i, S) { return GB[i].ask(kind, i, S); } }); if (S.end) gend++; if (S.end.win === 0) gwin++; }
  ok(gend === 40 && !gf.length && gwin < 28, 'their own code, whole games, not one fault: ' + gend + ' of 40 end, a careful player wins ' + gwin + (gf.length ? ' -- ' + gf[0] : ''));
  return out;
};
