/* DEEP16 -- THE DRAINED STAIR'S DRAFTED SCENES, PLAYED IN THE GAME, A CARD'S DOOR EACH (deep16/?stairshow&beat=<id>; 2026-12-22, the seat stair-cards-1222, started by the
   lanes desk). His words, 12-22, asked to play them on the scene simulator: "the scene simulator is kind of ass (and doesn't even use portraits) - ok, it's not kind of ass but
   I have to know way more things that I actually know to simulate anything functionally. Can this be turned into cards?"
   So a door sets everything -- the day, the hour, who is along, what the party has learned -- and he sets nothing:
   - it stands the four in the place, says in a line or two where in the story this falls and what they know by then, and BEGIN plays the scene (js/stair.js ST.play: the inn
     supper's dialog over the floor, the portraits; no line of it is written or changed here);
   - when it has played, WHAT NEXT: AGAIN, for another answer; the other WAYS it can go, each named in plain words (Vivian not with them, the Keeper already beaten, the dice
     against them, nothing learned in town); DONE, which brings up the card's questions (DS.TOUR.played), or with no card the list. The answers heard are counted there;
   - THE DICE ARE SET: every silent check is made on the first way, so the answer worth reading is the one he gets; "THE DICE AGAINST THEM" is the other side of each;
   - AGAIN does not say over an opening or a close he has read (ST.heard); the reply to an answer is always said.
   Together a beat's ways reach every answer one of the four can give (dev/bench16.js mode=staircards1222 walks them all). NOTHING HERE IS THE MISSION: `stairDraft` is set
   only in the staged game this door makes, which has no slot and cannot be SAVEd (js/house.js H.begin). To cut with the drafts once the mission plays them itself.
   STOOD IN FOR, no place or figure drawn yet: the wheel at the old sump head is told over the landing of the Flooded Stair in the Wet, the four of the crew stood on it and no
   wheel or man in the vizard to see; the mask-booth has no hand at it and no face; the wheelwright speaks on his figure's face. */
'use strict';
(function () {
  var D = window.D16, DS = window.DS, ST = D.stair, R = D.roam, C = D.counter, H16 = D.hours, SK = D.solskaft; if (!ST || !R || !R.WetShow || !C || !H16) return;
  var SS = D.stairShow = {};
  // what a party has learned by each point, laid on in the order the story gives it
  var WORD = { stairWord: 1, stairHint: 1 }, CLOCK = Object.assign({ stairClock: 1, stairRing: 1 }, WORD); // (stairRing: Aurdin asked Hob about the thing in the water, 12-23)
  var ALL = Object.assign({ stairWho: 1, stairWhoBy: 'gull', stairHow: 2, stairPaid: 1, stairPaidBy: 'brennock', stairKnows: 1, stairWhen: 1 }, CLOCK), BEAT = 'THE KEEPER ALREADY BEATEN', DICE = 'THE DICE AGAINST THEM';
  var plus = function (a, b) { return Object.assign({}, a, b); };
  var beaten = function (f) { var o = plus(f, { keeperDone: 1 }); delete o.stairPaid; delete o.stairPaidBy; delete o.stairRing; delete o.stairHouse; delete o.stairMask; return o; }; // (nobody paid, no vizard: js/stair.js's head)
  // never: answers of its scenes this beat cannot come to -- the two third nights have each other's; the house at the stair, which only the booth names, and the booth wants the
  //   vizard, which is left at the wheel in the same scene that goes straight on to Ingrith (told to the lanes desk 12-22, his to rule)
  // the beats, in the order a player meets them. where: said before it. ways: [the button's words, what differs -- f the flags, out who is not along, die 1 every check missed]
  SS.BEATS = [
    { id: 'marta', scene: 'marta', near: 'marta', day: 17, hour: 9, label: 'MARTA: the word that Hob is looking',
      where: ['The morning after the lake. The party knows nothing of any of this yet.', 'This is where the mission opens: Marta, at her pies.'],
      ways: [[null, { f: {} }], ['VIVIAN IS NOT WITH THEM', { f: {}, out: 'vivian' }]] },
    { id: 'mama', scene: 'mama', door: 'shop:lucia', room: true, day: 17, hour: 10, label: 'MAMA: her one line, to Vivian',
      where: ['The same morning. Another way to the same word, for a party that skips Marta.', 'Only with Vivian along: without her, Mama has her shop and says nothing.'],
      ways: [[null, { f: {} }]] },
    { id: 'pete', scene: 'pete', near: 'papa', hexAt: [6, 18], out: 'vivian', day: 17, hour: 14, label: 'WARRENS PETE: the word, without Vivian',
      where: ['The same day, in the Hex. Vivian is not with them.', 'The same word again, for a party that has had it from nobody else.'],
      ways: [[null, { f: {}, out: 'vivian' }]] },
    { id: 'hob', scene: 'hob', at: ['warrens', 'feed', [29, 8], '1,0'], day: 17, hour: 17, label: 'OLD HOB: the wheel, and the count of nights',
      where: ['They go to Hob at the Warrens. All they know is that he asked for them.', 'The three-night clock starts here. One night is already gone.'],
      ways: [[null, { f: WORD }], ['HIS WORD CAME BY MAMA OR PETE, not Marta', { f: { stairWord: 1 } }], [BEAT, { f: beaten(WORD) }]] },
    { id: 'gull', scene: 'gull', near: 'gull', day: 17, hour: 18, label: 'GULL: who',
      where: ['Back in town, asking about the crew. They know there is a wheel, at night, and two nights left.', 'Gull can give them WHO.'],
      ways: [[null, { f: CLOCK }], [DICE, { f: CLOCK, die: 1 }], [BEAT, { f: beaten(CLOCK) }], ['BEFORE HOB, asked cold', { f: {} }]] },
    { id: 'brennan', scene: 'brennan', door: 'keeper:brennan', stand: { id: 'brennan', step: [-1, 0] }, day: 18, hour: 9, label: 'BRENNAN: how',
      where: ['Still asking in town. They know there is a wheel, at night, and that somebody made it.', 'Brennan can give them HOW: the wheelwright who thinks it is carpentry.'],
      ways: [[null, { f: CLOCK }], [DICE, { f: CLOCK, die: 1 }], [BEAT, { f: beaten(CLOCK) }]] },
    { id: 'kess', scene: 'kess', door: 'keeper:kess', stand: { id: 'kess', step: [1, 0] }, day: 18, hour: 11, label: 'KESS: the hours, and whose silver',
      where: ['Still asking in town. Kess rents beds to the men who carry the pipe.', 'She can give them the hours, and that somebody is paying.'],
      ways: [[null, { f: CLOCK }], [DICE, { f: CLOCK, die: 1 }], [BEAT, { f: beaten(CLOCK) }], ['BEFORE HOB: she passes on his word', { f: {} }]] },
    { id: 'brennock', scene: 'brennock', near: 'brennock', day: 18, hour: 14, label: 'BRENNOCK: Vivian learns what she carried',
      where: ['The party worked this one out among themselves: the people Vivian used to work for.', 'He can give them which crew, which way and what hours. Vivian learns here that she carried the map.'],
      ways: [[null, { f: CLOCK }], [DICE, { f: CLOCK, die: 1 }], [BEAT, { f: beaten(CLOCK) }], ['VIVIAN IS NOT WITH THEM', { f: { stairWord: 1, stairClock: 1 }, out: 'vivian' }]] },
    { id: 'wheel', scene: 'wheel', never: ['ingrithStair:house'], wet: [21, 21], night: 1, day: 18, hour: 23, label: 'THE WHEEL: the crew caught on night one or two, then Ingrith',
      where: ['They come down in the crew\'s hours, before the third night, having asked everyone in town.', 'If the crew gives way, Ingrith meets them on the stair and the mission is won. (No wheel is drawn yet: the words are over the landing of the Flooded Stair.)'],
      ways: [[null, { f: ALL }], ['NOTHING LEARNED IN TOWN', { f: CLOCK }], ['NOTHING LEARNED, and ' + DICE, { f: CLOCK, die: 1 }], [BEAT, { f: beaten(ALL) }]] },
    { id: 'booth', scene: 'booth', sq: [35, 47], face: '0,-1', day: 19, hour: 11, label: 'THE MASK-BOOTH: the house behind the crew',
      where: ['With the Keeper still standing. The party has the vizard that was left at the wheel, and wants to know who hired the man in it.', 'The best the asking can do: the house behind the crew. (Nobody is drawn at the booth yet.)'],
      ways: [[null, { f: plus(ALL, { stairMask: 1 }) }], ['BEFORE THE WHEEL, no vizard in hand', { f: plus(CLOCK, {}) }], ['NO VIZARD, and ' + DICE, { f: CLOCK, die: 1 }]] },
    { id: 'catch', scene: 'catch', never: ['catch:who', 'catch:how', 'catch:paid', 'ingrith:house', 'ingrith:fifth', 'ingrith:mine', 'ingrith:names', 'ingrith:town', 'ingrith:reader'], wedge: true, day: 20, hour: 2, label: 'NIGHT THREE, nothing learned: the crew at the dead',
      where: ['The third night. The stair is dry, the seal is cut, and the crew is at Sólskaft\'s dead.', 'The party only heard Hob, and learned nothing in town.'],
      ways: [[null, { f: CLOCK }], [DICE, { f: CLOCK, die: 1 }], [BEAT, { f: beaten(CLOCK) }]] },
    { id: 'leads', scene: 'catch', never: ['ingrith:hands', 'ingrith:maps'], wedge: true, day: 20, hour: 2, label: 'NIGHT THREE, everything learned: the crew, then Ingrith and the house',
      where: ['The same third night, for a party that asked everyone and has the house behind it.', 'The answers marked "from" somebody are what the asking bought them. If the crew gives way, Ingrith comes down with the ledger.'],
      ways: [[null, { f: plus(ALL, { stairHouse: 1 }) }], ['THEY KNOW IT WAS PAID FOR, not by which house', { f: ALL }], [DICE, { f: plus(ALL, { stairHouse: 1 }), die: 1 }], [BEAT, { f: beaten(ALL) }]] }
  ];
  SS.BEATS.forEach(function (bt, i) { bt.n = i + 1; bt.note = bt.where.join(' '); });

  // ---------------------------------------------------------------- the staging: a NEW GAME of no slot, the beat's own on top
  SS.now = null; // the beat waiting for its floor
  SS.play = function (bt) {
    var H = D.house, W = D.world, town = bt.near || bt.door, rec;
    if (town) rec = C.serviceStage({ near: bt.near, door: bt.door });
    else { rec = H.fresh(); rec.at = bt.at ? { town: bt.at[0], gate: bt.at[1], sq: bt.at[2].slice(), dir: R.DIR8[bt.at[3]] || null } : bt.sq ? { town: 'silverton', gate: 'west', sq: bt.sq.slice(), dir: R.DIR8[bt.face] || null } : { town: null }; }
    Object.assign(rec.flags, { councilNotice: 1, councilSeen: 1, tallyMet: 1, skarnOk: 1, skarnGateOpen: 1, reachedInn: 1, lakeDone: 1, chuulSeen: 1 });
    rec.flags[ST.FLAG] = 1; rec.renown = 3;
    var t = (bt.day - W.START_DAY) * 24 + bt.hour; SS.now = bt; SS.at = null;
    var at = rec.at, S; rec.at = { town: null }; rec.world = null; H.begin(rec, 0, null); S = W.state && W.state(); if (S) S.t = t; // (the clock first: a floor takes its light and its folk from the hour it is made at)
    if (at.town) { H.toTown(at.town, at.gate || 'west', at.sq, at.dir); return; }
    if (bt.wet || bt.wedge) H.add(H.cur.inv, 'torch', 1);
    var nb = R.make('?roam=' + (bt.wet ? 'wet' : 'solskaft_below') + '&hour=' + bt.hour, { save: H.living(H.cur), opts: { at8: bt.wet ? bt.wet.slice() : [28, 25], dir: bt.wet ? 'down' : null }, house: true }), en = nb.enter;
    nb.enter = function () { // (a torch lit in a hand, as the player would on a dark floor: the Wet's show's way, js/roam.js R.wetPlay)
      en.apply(this, arguments);
      var L = D.light, tk = this.roam.token; if (this.dark && L && !this.roam.members.some(function (u) { return u.torch; })) { tk.torch = { lit: true, kind: 'torch' }; L.regrip(tk); }
    };
    D.push(nb);
  };

  // ---------------------------------------------------------------- who stands there
  var FIG = { hask: 'nc_hask', crewA: 'nc_crewA', crewSkell: 'nc_crewSkell', wheelwright: 'nc_wheelwright' };
  SS.figure = function (B, id, at, face) {
    var kind = (D.town.KIND || {})[FIG[id]] || 'bandit', u = B.makeFoe({ id: 'ss_' + id, kind: D.FOES[kind] ? kind : 'bandit', at: at.slice(), side: 'party', ally: true });
    u.name = (ST.WHO[id === 'crewA' || id === 'crewSkell' ? 'hask' : id] || {}).name || id; u.look = true; u.npc = id; u.attacks = {}; u.multi = 1; u.hp = u.maxhp = 4; u.lvl = 1;
    u.anim = 'idle'; u.animT = 0; if (id === 'ingrith') { u.sheet = 'ingrith_p1'; } else if (!FIG[id]) C.dress(u, id);
    u.facing = D.spr.facingFor(face[0], face[1]); return u;
  };
  var drop = function (B, us) { B.units = B.units.filter(function (u) { return us.indexOf(u) < 0; }); };
  // the people of the beat stood where they are at its start (each AGAIN, and each other way, starts from here)
  SS.people = function (B) {
    var A = SS.at, bt = A.bt, t = B.roam.token; drop(B, A.stood.concat(A.after)); A.after = [];
    if (!A.cast) {
      A.cast = [];
      if (bt.wet) [['hask', 21, 22], ['wheelwright', 20, 23], ['crewA', 22, 23], ['crewSkell', 23, 23]].forEach(function (q) { A.cast.push(SS.figure(B, q[0], [q[1], q[2]], [t.x - q[1], t.y - q[2]])); });
      if (bt.wedge) A.cast = B.units.filter(function (u) { return typeof u.npc === 'string' && SK.isCrew(u.npc); });
      if (bt.stand) A.cast.push(SS.figure(B, bt.stand.id, [t.x + bt.stand.step[0], t.y + bt.stand.step[1]], [-bt.stand.step[0], -bt.stand.step[1]]));
    }
    A.stood = A.cast; A.cast.forEach(function (u) { if (B.units.indexOf(u) < 0) B.units.push(u); if (bt.wedge) u.facing = D.spr.facingFor(t.x - u.x, t.y - u.y); });
    D.grid.setup(B.map, B.units);
  };
  // the scene goes on to Ingrith: the crew gone up, she stands there (at the dead the wheelwright stays, if he came over: he has a line to her)
  ST.onNext = function (B, id, turned) {
    var A = SS.at; if (!A || A.B !== B || !/^ingrith/.test(id)) return;
    var t = B.roam.token, q = A.bt.wet ? [21, 23] : [28, B.units.filter(function (u) { return u.npc === 'crewA'; }).map(function (u) { return u.y; })[0] || t.y + 3];
    drop(B, A.cast.filter(function (u) { return !(turned && A.bt.wedge && u.npc === 'wheelwright'); })); var g = SS.figure(B, 'ingrith', q, [t.x - q[0], t.y - q[1]]); B.units.push(g); A.after = [g]; D.grid.setup(B.map, B.units);
  };
  // one who is not along on this way: off the floor and out of the talk (js/stair.js ST.four), and back on the next
  SS.party = function (B, out) {
    var A = SS.at; A.gone.forEach(function (u) { if (B.units.indexOf(u) < 0) B.units.push(u); }); A.gone = [];
    ST.out = out ? {} : null; if (!out) { D.grid.setup(B.map, B.units); return; }
    ST.out[out] = 1; B.roam.members.forEach(function (u) { if (u.src && (u.src.key || u.src.id) === out) A.gone.push(u); });
    drop(B, A.gone); D.grid.setup(B.map, B.units);
  };

  // ---------------------------------------------------------------- the beat: where it falls, the scene, what next
  // the answers one of the four can give in this beat, and those heard: { '<scene>:<answer>': 1 }
  SS.answers = function (bt, whole) {
    var out = [], ids = [bt.scene], nx = { wheel: 'ingrithStair', catch: 'ingrith' }[bt.scene]; if (nx) ids.push(nx);
    ids.forEach(function (s) { ST.TALKS[s].ask.forEach(function (o) { if (!o.guest) out.push(s + ':' + o.id); }); }); return whole ? out : out.filter(function (k) { return (bt.never || []).indexOf(k) < 0; });
  };
  SS.nextLines = function () {
    var A = SS.at, all = SS.answers(A.bt), n = all.filter(function (k) { return A.took[k]; }).length;
    if (!all.length) return ['That is the whole of it: there is nothing to answer here.'];
    return [n + ' of its ' + all.length + ' answers heard.' + (n < all.length ? ' AGAIN goes straight back to the choosing.' : ' That is all of them.')];
  };
  SS.setWay = function (B, k) {
    var A = SS.at, w = A.bt.ways[k][1], f = B.roam.flags; A.way = k;
    Object.keys(f).forEach(function (x) { if (/^stair(?!Draft$|Hook$)/.test(x)) delete f[x]; }); delete f.keeperDone;
    Object.assign(f, w.f); f[ST.FLAG] = 1; if (A.bt.night) f.stairNight = A.bt.night;
    ST.die = w.die || 20; SS.party(B, w.out || null); SS.people(B);
  };
  SS.done = function (B) {
    var T = DS.TOUR; if (T && T.bar) { if (!(T.played && T.played('scene')) && T.cardUp) T.cardUp(false); return true; }
    return false;
  };
  SS.leave = function () { ST.die = 0; ST.heard = null; ST.onAsk = null; ST.out = null; SS.at = null; SS.now = null; };
  SS.run = function* (B) {
    var bt = SS.now, A = SS.at = { B: B, bt: bt, way: 0, took: {}, stood: [], after: [], cast: null, gone: [], plays: 0 }, R0 = B.roam, i; SS.now = null;
    if (bt.room) { var dr = R.def.src8.triggers.filter(function (t) { return t.id === bt.door; })[0]; if (dr) { yield* D.town.goIn(B, dr); if (R.def.across) { var ac = R.def.across; R0.token.x = ac[0]; R0.token.y = ac[1]; R0.token.facing = D.spr.facingFor(0, -1); } } } // (in at the shop, at its counter)
    if (bt.hexAt && D.hex) { yield* D.hex.goIn(B, 'front'); D.hex.lay(B, 1, D.hex.near(D.hex.rows(1), bt.hexAt) || bt.hexAt, [-1, 0]); }
    ST.onAsk = function (s, id) { A.took[s + ':' + id] = 1; }; ST.heard = {};
    var sheets = ['pt_lymen', 'pt_vivian', 'pt_barley_mail', 'pt_aurdin_red'].concat([bt.scene, bt.wet ? 'ingrithStair' : 'ingrith'].map(function (s) { return ST.WHO[ST.TALKS[s].who].sheet; })).filter(function (s) { return s && D.SHEETS[s]; });
    if (D.spr.prefetch) D.spr.prefetch(sheets);
    SS.setWay(B, 0); B.cards = [];
    if (bt.wedge && SK.camOn) yield* SK.camOn(B, SK.CREW.CAM);
    for (i = 0; i < 180 && !D.spr.offline && sheets.some(function (s) { return !D.spr.has(s); }); i++) yield 1;
    yield 30;
    yield { prompt: { who: R0.token, title: bt.n + ' OF ' + SS.BEATS.length + ' - ' + bt.label.split(':')[0], lines: R.wrap(bt.where), opts: [{ label: 'BEGIN', value: 1 }] } };
    while (true) {
      yield* ST.play(B, bt.scene); A.plays++;
      var pick = null;
      while (pick == null) {
        var opts = []; if (SS.answers(bt).length) opts.push({ label: 'AGAIN, for another answer', value: 'again' }); else opts.push({ label: 'AGAIN', value: 'again' });
        bt.ways.forEach(function (w, k) { if (k !== A.way) opts.push({ label: w[0] ? 'IF: ' + w[0] : 'BACK TO HOW IT BEGAN', value: k }); });
        opts.push({ label: 'DONE' + (DS.TOUR && DS.TOUR.bar ? ', to the questions' : ''), value: 'done' });
        var a = yield { prompt: { who: R0.token, title: 'WHAT NEXT', lines: R.wrap(SS.nextLines()), opts: opts } };
        if (a === 'done') { if (!SS.done(B)) { SS.leave(); D.scenes.length = 0; D.push(SS.show('')); return; } yield 10; } // (the questions up; laid down again, WHAT NEXT is still there)
        else if (a != null) pick = a;
      }
      SS.setWay(B, pick === 'again' ? A.way : pick);
    }
  };
  // the floor's script asks its beats each frame it stands free (js/roam.js R.script, js/hours.js H16.due): this one first, and only for a beat this page staged
  H16.BEATS.unshift({ due: function (B) { return !!(SS.now && B && B.roam && B.roam.mode === 'walk'); }, play: SS.run });
  SS.show = function (q) { SS.leave(); return new R.WetShow(q, { kind: 'stairshow', beats: SS.BEATS, play: SS.play, title: '{y}THE DRAINED STAIR, A DRAFT{/} -- its scenes in the order a player meets them (a show)' }); };
})();
