/* DEEP16 — THE FELT TABLES (2026-12-25, a cloud seat; Griz: "Yes, start on the felt table in the Hex"). KNAVES AND BLADES played in the Hex: E at a felt table on the gambling
   floor (js/hex.js HX.FELT), one of the party sits, the buy-in is paid out of the party's silver, and the card game's own page (deep16/cards.html?host) opens over the floor
   in a frame; what is left in front of the player comes back by postMessage. The rules are deep16/cards-rules.js's and are not repeated here. The spec, with his answers:
   cloud-notes/lone-king-in-the-game-spec-2026-12-24.md. His rulings this holds: "the buy in is meant to be the filter" (no table opens another; a short purse is told the price);
   "Yes to stack and rake" (one stack, 5% of each pot to the house); leaving only as a pot is taken, the gamblers too (the page's own, cards.js HOST).
   The seat's drafts: which felt is whose; an hour on the town's clock; Papa plays the party once a day. The tricks are the page's (cards.js THE TRICKS); the sand is FT.sand. */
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
  // THE SAND for a cheat (his: "Yes to 3 & 4 with fighter difficulty increasing power per cheat"; the line his: "lets see if you can cheat the sand"): each time the party is sent down, the next
  // of these waits, and the last of them every time after (the ladder the seat's). The numbers a trick is rolled against, by table: 12, 13, 15, 17, THE COSMU CLAUSE 15 (the seat's)
  FT.SAND = [{ foe: 'stablefighter', name: 'One of the stable\'s fighters' }, { foe: 'merc', name: 'The hired blade' }, { foe: 'berserker', name: 'The visiting barbarian' }, { foe: 'talmok', name: 'Talmok, the champion,' }];
  FT.DC = { 0: 12, 1: 13, 2: 15, 3: 17, 4: 15 };
  FT.SKILLS = [['Insight', 'wis'], ['Investigation', 'int'], ['Intimidation', 'cha'], ['Sleight of Hand', 'dex'], ['Persuasion', 'cha']];
  FT.skills = function (u) { var R = (window.DS || {}).R, h = u.src || u; return FT.SKILLS.map(function (s) { return R && R.skill && h.abil ? R.skill(h, s[0], s[1]) : 0; }); };
  FT.passive = function (u) { var R = (window.DS || {}).R, h = u.src || u; return 10 + (R && R.skill && h.abil ? R.skill(h, 'Perception', 'wis') : 0); };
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
    // THE SHARP at the Rail (12-26, Griz: "we need a cheater that can be caught and show us how it is"): the first game there till he is caught once; then a night in three, not the same day
    var sharp = T.ti ? 0 : !f['hex:sharp'] ? 1 : f['hex:sharpDay'] !== day && FT.die() < 1 / 3 ? 2 : 0, whoSits = sharp ? 'Casper Venn and Vilar play here. A man called Reginald, passing through, has Old Hob\'s chair tonight.' : T.who;
    var a = yield { prompt: { who: R0.token, title: T.name, lines: R.wrap([whoSits, 'A chair costs ' + cost + ' silver, ante ' + T.ante + '. The house keeps 5% of each pot. You may get up when a pot is taken.', 'WHO SITS DOWN?']),
      opts: able.map(function (u, i) { return { label: u.name.toUpperCase(), value: i }; }).concat([{ label: 'NOT NOW', value: -1 }]) } };
    if (a == null || a < 0 || !able[a]) { yield 20; return; }
    R0.silver -= cost; D.sfx('coin'); if (T.daily) f[T.daily] = day;
    B.cards = [];
    var g = new FT.Game(T, able[a], R0.silver, f['hex:caughtDay'] === day), fell = null; g.sharp = sharp; D.push(g);
    for (;;) { // (the floor waits under it, as under Korvin's screen; a cheat sent to the sand leaves the table as it stands, and comes back to it)
      while (!g.done && !g.away) yield 1;
      if (g.caught) f['hex:caughtDay'] = day;
      if (g.sharped) { g.sharped = false; f['hex:sharp'] = (f['hex:sharp'] || 0) + 1; f['hex:sharpDay'] = day; }
      if (g.done) break;
      if (g.away.watch) { g.back = { won: (yield* FT.watch(B)) === 'won' }; g.away = null; D.push(g); continue; }
      f['hex:caughtDay'] = day; var left = g.away.silver;
      if ((yield* FT.sand(B, able[a])) === 'won') { g.away = null; D.push(g); continue; }
      fell = able[a]; g.end({ silver: 0, won: false }); g.shutFrame(); B.card(R.wrap(['{y}' + T.name + '{/}', fell.name + ' loses the bout, the chair, and the ' + left + ' silver on the table.']), 360); break;
    }
    var r = g.res;
    if (!r) { R0.silver += cost; if (T.daily) delete f[T.daily]; card(fill(FT.LINES.broke, { cost: cost })); yield 20; return; }
    R0.silver += r.silver; if (r.won) f['hex:cards' + T.ti] = 1;
    if (r.silver) D.sfx('coin');
    if (D.hours && D.hours.spend) D.hours.spend(B, 60);
    if (fell) { yield* HX.toDavos(B, fell); return; }
    var net = r.silver - cost;
    B.card(R.wrap(['{y}' + T.name + '{/}', able[a].name + (r.won ? ' clears the table' : r.silver ? ' gets up' : ' loses the lot') + (r.silver ? ' with ' + r.silver + ' silver' : '') + (net > 0 ? ', ' + net + ' to the good.' : net < 0 && r.silver ? ', ' + -net + ' down.' : '.') + ' The party has ' + R0.silver + '.']), 360);
    // Papa's table beaten, the first time: a point of renown, and the name with it (his: "Beating urtusks table grants reknown of 'high roller'")
    if (r.won && T.ti === 3 && !f['hex:highRoller']) { f['hex:highRoller'] = 1; var C = D.counter, st = C && C.state(B); if (st) B.card(R.wrap(C.renown(st, 1, 'renown.papa')), 480); }
    yield 20;
  };

  FT.die = function () { return Math.random(); }; // (a bench pins it)
  // the sharp's own bout, watched from the rail: him against the stable's fighter on Korvin's sand, both sides the AI's; nothing of the party's is spent or won
  FT.watch = function* (B) {
    var R = D.roam, R0 = B.roam, done = null, fld = HX.field(false), zoom0 = D.iso.zoom;
    var F = { id: 'hexbout', map: 'hex-sand', level: 1, name: 'The Hex', sub: 'caught at cards', dark: false, intro: 'Reginald, caught at cards. "Let\'s see if you can cheat the sand."', won: 'THE ROOM ROARS.', lost: 'DOWN ON THE SAND.',
      foes: [{ id: 'hx-stable', kind: 'stablefighter', at: fld.foe }], wave: null, fliers: false, hexCrowd: { mates: R0.members.filter(function (u) { return u.sheet; }).map(function (u) { return { sheet: u.sheet, name: u.name }; }) } };
    var b = new D.Battle({ fightDef: F, npc: { party: ['foe:bandit'], foes: [] }, watch: true, backTo: 'the Hex', onDone: function (res) { done = res || 'out'; } }), e0 = b.enter;
    b.enter = function () { e0.apply(this, arguments); this.takesParty = function () { return false; }; if (this.from) this.from.from = 'the gambling floor'; this.units.forEach(function (u) { if (u.side === 'party') { u.name = 'Reginald'; if (D.SHEETS && D.SHEETS.folkman_gambler_p1) u.sheet = 'folkman_gambler_p1'; } u.facing = D.spr.facingFor(u.side === 'party' ? -1 : 1, 0); }); };
    FT.last = b; D.push(b); while (!done) yield 1;
    if (b.rec && D.rec && D.rec.finish) { try { D.rec.finish(b, done); } catch (e) { /* (the record must never stop the way back) */ } }
    D.battle = B; D.grid.setup(B.map, B.units); D.iso.map = B.map; D.iso.zoom = zoom0; B.focus(R0.token); D.music('hex');
    return done;
  };
  FT.sand = function* (B, u) {
    var R = D.roam, R0 = B.roam, f = R0.flags, n = f['hex:sandings'] || 0, w = FT.SAND[Math.min(n, FT.SAND.length - 1)]; f['hex:sandings'] = n + 1;
    var how = yield { prompt: { who: R0.token, title: 'THE SAND', lines: R.wrap([w.name + ' looks ' + u.name + ' over. "Let\'s see if you can cheat the sand."', 'Alone, to a knockout. Nobody dies of it.']), opts: [{ label: 'GRID', value: 0 }, { label: 'SIMPLE', value: 1 }] } };
    var res = yield* HX.bout(B, { c: { id: 'cheat', label: 'CAUGHT AT CARDS', foe: w.foe }, u: u, simple: how === 1 });
    if (res === 'won') { var m8 = R.mon8 ? R.mon8(w.foe) : null; if (m8) { window.DS.R.tally(R0.kills, [w.foe]); var pay = HX.payOne(B, u, m8.xp || 0); if (pay.length) B.card(R.wrap([pay.join(' ')]), 240); } }
    return res;
  };

  // ---------------------------------------------------------------- the page over the floor: a frame on the game's own, the floor drawn behind it (his 12-09: a dialog plays over the game)
  FT.WAIT = 60 * 20; // (frames without a word from the page, and the silver goes back)
  FT.Game = function (T, u, silver, again) { this.again = !!again; this.away = null; this.caught = false; this.kind = 'cards'; this.T = T; this.u = u; this.silver = silver; this.done = false; this.res = null; this.up = false; this.t = 0; };
  FT.url = function (g) { var A = (window.DS || {}).audio; return 'cards.html?host=' + g.T.ti + '&who=' + encodeURIComponent(FT.key(g.u)) + '&name=' + encodeURIComponent(g.u.name) + '&silver=' + g.silver + '&dc=' + FT.DC[g.T.ti] + '&tr=' + FT.skills(g.u).join(',') + (g.again ? '&again' : '') + (g.sharp ? '&sharp=' + g.sharp + '&per=' + FT.passive(g.u) : '') + (A && A.sfxVol === 0 ? '&mute' : ''); };
  FT.Game.prototype.enter = function () {
    if (this.fr) { this.fr.style.display = ''; this.dark(true); this.fr.focus(); this.fr.contentWindow.postMessage({ type: 'lk:back', won: !!(this.back && this.back.won) }, '*'); return; } // (back from the sand)
    var g = this, fr = this.fr = document.createElement('iframe');
    fr.title = 'Knaves and Blades'; fr.src = FT.url(this); fr.setAttribute('allow', 'autoplay; clipboard-write; gamepad');
    fr.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:60;background:transparent';
    this.dark(true);
    this.hear = function (e) {
      var m = e.data; if (g.done || e.source !== fr.contentWindow || !m) return;
      if (m.type === 'lk:up') { g.up = true; fr.focus(); }
      if (m.type === 'lk:caught') g.caught = true;
      if (m.type === 'lk:sharp') g.sharped = true;
      if (m.type === 'lk:watch' && !g.away) { g.away = { watch: true }; if (D.top() === g) D.pop(); }
      if (m.type === 'lk:sand' && !g.away) { g.away = { silver: Math.max(0, Math.min(Math.floor(+m.silver) || 0, FT.cost(g.T) * 4)) }; if (D.top() === g) D.pop(); }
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
  // the page's line of keys under the screen, put out while the table is up: it would read through the felt
  FT.Game.prototype.dark = function (on) { var h = document.getElementById('hint'); if (h) h.style.visibility = on ? 'hidden' : ''; };
  FT.Game.prototype.exit = function () { this.dark(false); if (D.canvas) D.canvas.focus(); if (this.away && !this.done) { this.fr.style.display = 'none'; return; } this.shutFrame(); };
  FT.Game.prototype.shutFrame = function () { window.removeEventListener('message', this.hear); if (this.fr) this.fr.remove(); this.fr = null; };
  FT.Game.prototype.update = function () { if (!this.up && ++this.t > FT.WAIT) this.end(null); };
  FT.Game.prototype.draw = function (ctx) { ctx.fillStyle = 'rgba(10,4,4,.2)'; ctx.fillRect(0, 0, D.W, D.H); ctx.fillStyle = '#0a0612'; ctx.fillRect(0, D.H - 36, D.W, 36); }; // (the foot lines put out: they would read through the felt)
})();
