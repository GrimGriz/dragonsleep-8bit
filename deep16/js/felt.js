/* DEEP16 — THE FELT TABLES (2026-12-25, a cloud seat; Griz: "Yes, start on the felt table in the Hex"). LONE KING played in the Hex: E at a felt table on the gambling
   floor (js/hex.js HX.FELT), one of the party sits, the buy-in is paid out of the party's silver, and the card game's own page (deep16/cards.html?host) opens over the floor
   in a frame; what is left in front of the player comes back by postMessage. The rules are deep16/cards-rules.js's and are not repeated here. The spec, with his answers:
   cloud-notes/lone-king-in-the-game-spec-2026-12-24.md. His rulings this holds: "the buy in is meant to be the filter" (no table opens another; a short purse is told the price);
   "Yes to stack and rake" (one stack, 5% of each pot to the house); leaving only as a pot is taken, the gamblers too (the page's own, cards.js HOST).
   The seat's drafts: which felt is whose; an hour on the town's clock; Papa plays the party once a day. The tricks and the sand are the next steps. */
'use strict';
(function () {
  var D = window.D16, HX = D && D.hex; if (!HX) return;
  var FT = D.felt = {};
  FT.BUY = 20; // (antes in a buy-in: cards-rules.js L.BUY)
  // by HX.FELT's order, west round to east; the fifth is by Vair's empty chair, and nobody sits there (js/events.js S.vairseat)
  FT.TABLES = [
    { ti: 2, name: 'THE OWNERS\' BENCH', ante: 5, who: 'Falstaff, Talmok and Merrick play here.' },
    { ti: 1, name: 'THE RED RUG', ante: 2, who: 'Tam Vere, Idony Fell and Vera play here.' },
    { ti: 0, name: 'THE RAIL', ante: 1, who: 'Casper Venn, Old Hob and Vilar play here.' },
    { ti: 4, name: 'THE COSMU CLAUSE', ante: 2, who: 'Maren, Vesper, Cinder and Sable play here, three at a time.' },
    null,
    { ti: 3, name: 'PAPA\'S TABLE', ante: 20, who: 'Papa Urtusk sits with his back to the wall, Venn Hale and Korvin either side.', daily: 'hex:papaDay' }
  ];
  FT.cost = function (T) { return T.ante * FT.BUY; };
  FT.LINES = { short: 'A chair here costs {cost} silver. The party has {has}.', papa: 'Papa has played you once today. Come back tomorrow.', nobody: 'Nobody in the party is on their feet to sit down.', broke: 'The table never opened. The {cost} silver is back in the purse.' };
  var fill = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  FT.key = function (u) { return String((u.src && (u.src.key || u.src.id)) || u.id || '').toLowerCase(); };

  // the squares a felt stands on that can be reached for: E at any of them
  FT.squares = function (i) {
    var rows = HX.rows(2), c = HX.FELT[i], out = [];
    for (var y = 1; y < HX.H - 1; y++) for (var x = 1; x < HX.W - 1; x++) {
      var m = HX.mid(x, y); if (rows[y].charAt(x) !== '#' || Math.hypot(m[0] - c[0], m[1] - c[1]) >= 5) continue;
      if ([-1, 0, 1].some(function (dy) { return [-1, 0, 1].some(function (dx) { return rows[y + dy].charAt(x + dx) === 'o'; }); })) out.push([x, y]);
    }
    return out;
  };
  var def0 = HX.def;
  HX.def = function (lv) {
    var def = def0.apply(this, arguments);
    if (lv === 2) FT.TABLES.forEach(function (T, i) { FT.squares(i).forEach(function (q) { def.src8.triggers.push(T ? { id: 'felt:' + T.ti, on: 'use', rect: [q[0], q[1], 1, 1], town: 'hex', felt: i } : { id: 'talk:vairseat', on: 'use', rect: [q[0], q[1], 1, 1], town: 'talk', npc: 'vairseat' }); }); });
    return def;
  };
  HX.HELLO[2] = 'E: a word. E at a felt table: sit down to cards. E at a spiral: down, or on up.';
  if (D.roam && D.roam.USE_NAME) FT.TABLES.forEach(function (T) { if (T) D.roam.USE_NAME['felt:' + T.ti] = T.name.toLowerCase().replace(/^(papa)/, 'Papa').replace('cosmu', 'CosMu'); });
  var fire0 = HX.fire;
  HX.fire = function* (B, trig) { if (trig.felt != null) { yield* FT.sit(B, FT.TABLES[trig.felt]); return; } yield* fire0.apply(this, arguments); };

  // ---------------------------------------------------------------- the chair
  FT.sit = function* (B, T) {
    var R = D.roam, R0 = B.roam, f = R0.flags, cost = FT.cost(T), day = D.hours && D.hours.day ? D.hours.day() : 1;
    var card = function (t) { B.card(R.wrap(['{y}' + T.name + '{/}', T.who, t]), 360); D.sfx('popup'); };
    if ((R0.silver || 0) < cost) { card(fill(FT.LINES.short, { cost: cost, has: R0.silver || 0 })); yield 20; return; }
    if (T.daily && f[T.daily] === day) { card(FT.LINES.papa); yield 20; return; }
    var able = R0.members.filter(function (u) { return u.hp > 0 && !u.dead && !u.ko; });
    if (!able.length) { card(FT.LINES.nobody); yield 20; return; }
    var a = yield { prompt: { who: R0.token, title: T.name, lines: R.wrap([T.who, 'A chair costs ' + cost + ' silver, ante ' + T.ante + '. The house keeps 5% of each pot. You may get up when a pot is taken.', 'WHO SITS DOWN?']),
      opts: able.map(function (u, i) { return { label: u.name.toUpperCase(), value: i }; }).concat([{ label: 'NOT NOW', value: -1 }]) } };
    if (a == null || a < 0 || !able[a]) { yield 20; return; }
    R0.silver -= cost; D.sfx('coin'); if (T.daily) f[T.daily] = day;
    B.cards = [];
    var g = new FT.Game(T, able[a], R0.silver); D.push(g); while (!g.done) yield 1; // (the floor waits under it, as under Korvin's screen)
    var r = g.res;
    if (!r) { R0.silver += cost; if (T.daily) delete f[T.daily]; card(fill(FT.LINES.broke, { cost: cost })); yield 20; return; }
    R0.silver += r.silver; if (r.won) f['hex:cards' + T.ti] = 1;
    if (r.silver) D.sfx('coin');
    if (D.hours && D.hours.spend) D.hours.spend(B, 60);
    var net = r.silver - cost;
    B.card(R.wrap(['{y}' + T.name + '{/}', able[a].name + (r.won ? ' clears the table' : r.silver ? ' gets up' : ' loses the lot') + (r.silver ? ' with ' + r.silver + ' silver' : '') + (net > 0 ? ', ' + net + ' to the good.' : net < 0 && r.silver ? ', ' + -net + ' down.' : '.') + ' The party has ' + R0.silver + '.']), 360);
    // Papa's table beaten, the first time: a point of renown, and the name with it (his: "Beating urtusks table grants reknown of 'high roller'")
    if (r.won && T.ti === 3 && !f['hex:highRoller']) { f['hex:highRoller'] = 1; var C = D.counter, st = C && C.state(B); if (st) B.card(R.wrap(C.renown(st, 1, 'renown.papa')), 480); }
    yield 20;
  };

  // ---------------------------------------------------------------- the page over the floor: a frame on the game's own, the floor drawn behind it (his 12-09: a dialog plays over the game)
  FT.WAIT = 60 * 20; // (frames without a word from the page, and the silver goes back)
  FT.Game = function (T, u, silver) { this.kind = 'cards'; this.T = T; this.u = u; this.silver = silver; this.done = false; this.res = null; this.up = false; this.t = 0; };
  FT.url = function (g) { var A = (window.DS || {}).audio; return 'cards.html?host=' + g.T.ti + '&who=' + encodeURIComponent(FT.key(g.u)) + '&name=' + encodeURIComponent(g.u.name) + '&silver=' + g.silver + (A && A.sfxVol === 0 ? '&mute' : ''); };
  FT.Game.prototype.enter = function () {
    var g = this, fr = this.fr = document.createElement('iframe');
    fr.title = 'Lone King'; fr.src = FT.url(this); fr.setAttribute('allow', 'autoplay; clipboard-write; gamepad');
    fr.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:60;background:transparent';
    this.shut = Array.prototype.filter.call(document.querySelectorAll('#hint'), function (e) { return e.style.visibility !== 'hidden'; }); this.shut.forEach(function (e) { e.style.visibility = 'hidden'; }); // (the page's line of keys under the screen, the same)
    this.hear = function (e) {
      var m = e.data; if (g.done || e.source !== fr.contentWindow || !m) return;
      if (m.type === 'lk:up') { g.up = true; fr.focus(); }
      if (m.type === 'lk:done') g.end(m);
    };
    window.addEventListener('message', this.hear); document.body.appendChild(fr);
  };
  // what comes back is a whole number of silver, never more than the four chairs brought
  FT.Game.prototype.end = function (m) {
    if (this.done) return;
    var n = m ? Math.floor(+m.silver) : NaN; this.res = n >= 0 ? { silver: Math.min(n, FT.cost(this.T) * 4), won: !!m.won } : null;
    this.done = true; if (D.top() === this) D.pop();
  };
  FT.Game.prototype.exit = function () { window.removeEventListener('message', this.hear); if (this.fr) this.fr.remove(); this.fr = null; (this.shut || []).forEach(function (e) { e.style.visibility = ''; }); if (D.canvas) D.canvas.focus(); };
  FT.Game.prototype.update = function () { if (!this.up && ++this.t > FT.WAIT) this.end(null); };
  FT.Game.prototype.draw = function (ctx) { ctx.fillStyle = 'rgba(10,4,4,.2)'; ctx.fillRect(0, 0, D.W, D.H); ctx.fillStyle = '#0a0612'; ctx.fillRect(0, D.H - 36, D.W, 36); }; // (the foot lines put out: they would read through the felt)
})();
