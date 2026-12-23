/* DEEP16 -- THE ROAD HELD, AND THE JOURNAL'S WAY DOWN IT (2026-12-23, the road seat on the road to Deepholm's door; cloud-notes/road-to-deepholm/PLAN.md 15, QUEUE item 15).
     HELD      at Deepholm's door, once the raid, the drow's line, the black water and the cut are done: deep.roadHeld, a word from Dagny; highwaySecured, roadHeld. The consult (item 20)
               opens on it
     THE WAY   the journal's missions for the road, each with a place it wants (WY.WANT); while one of them is pinned the gold marker (js/counter.js C.paintPin) stands on the way there: the
               next way off this floor by the shortest road (WY.next, over HW.NEXT's marches and Sólskaft's own ramps), or the square itself. A mission done hands its pin to the next one
   The wheels are not on it: a crossing is the party's to pay for. */
'use strict';
(function () {
  var D = window.D16, DS = window.DS, M = D.mines, HW = D.highway, R = D.roam, SK = D.solskaft, N4 = HW && HW.N4, Cn = D.counter;
  if (!HW || !HW.RAID || !HW.DOOR || !N4 || !Cn) return;
  var RH = HW.HELD = {}, WY = HW.GUIDE = {}, L = RH.L = { // (the seat's drafts: invented.json hwrh-*-1223)
    dagny: ['"Held?" Dagny has the slate out before you have finished. "Held by who?" You tell her.', 'She writes four names on it, under DOWN. Under TOLL she looks at the space for a while, and draws a line through it.'],
    dagny2: '"There\'s been nobody to write down in seventy years. I had to sharpen the chalk."',
    door: 'Behind the door, somebody who has been walking stops walking.'
  };
  RH.due = function (f) { return !!(f && f.raidWon && f.fallbackDone && f.nagaDone && f.elementalDone && !f.highwaySecured); };
  RH.play = function* (B) {
    var f = B.roam.flags, st = Cn.state && Cn.state(B); if (!RH.due(f)) return; f.highwaySecured = 1; f.roadHeld = 1; B.roam.path = null; D.sfx('levelup');
    yield* HW.scene(B, { name: 'Deepholm\'s door', what: 'the road held', look: [17, 8] }, function* (sc) {
      if (!f.dagnyIdx) { f.dagnyIdx = 1; yield sc.by(HW.WHO.dagny, [].concat(R.say8('deep.dagny1')), 'attentive'); } // (who she is, before she writes them down)
      yield sc.narr([].concat(R.say8('deep.roadHeld'))); yield sc.narr([L.dagny[0]]); yield sc.narr([L.dagny[1]]); yield sc.by(HW.WHO.dagny, [L.dagny2], 'remembering'); yield sc.narr([L.door]);
    });
    WY.tend(B); if (st && Cn.renown) { var rl = Cn.renown(st, 1); if (rl && rl.length) B.card(R.wrap([].concat(rl)), 260); }
  };
  HW.SCRIPTS2['hw2:roadHeld'] = function* (B) { yield* RH.play(B); };
  var see0 = HW.SCRIPTS2['hw2:doorSee'];
  HW.SCRIPTS2['hw2:doorSee'] = function* (B) { yield* see0.apply(this, arguments); yield* RH.play(B); };
  var mapD = HW.MAPX[HW.DOOR];
  HW.MAPX[HW.DOOR] = function (cx) { mapD.apply(this, arguments); if (cx.flags && cx.flags.deepDoorSeen && RH.due(cx.flags)) cx.trig.push({ id: 'hw4Held', rect: [5, 11, 14, 1], on: 'step', script: 'hw2:roadHeld' }); };

  // (past that row without a step on it -- the sect's blades met in a night at the door, the fight's gather in the court, 12-23 -- they would stand at a door that never says the road is held:
  // asked from wherever they stand in the court, at their first free moment)
  RH.inCourt = function (B) { var R0 = B && B.roam, t = R0 && R0.token; return !!(t && R0.mode === 'walk' && R.def && R.def.key === HW.DOOR && t.y <= 12 && RH.due(R0.flags) && !R.tracking(R0).length); };
  if (D.hours && D.hours.BEATS) D.hours.BEATS.unshift({ due: RH.inCourt, play: function* (B) { yield* HW.SCRIPTS2['hw2:doorSee'](B); if (RH.due(B.roam.flags)) yield* RH.play(B); } });

  // ---------------------------------------------------------------- the last mission: the road past the lamp, to the door
  RH.MISSION = { id: 'hwroaddoor', name: 'The Road to the Door', show: 'flag:raidWon', done: 'flag:highwaySecured', text: 'Third Lamp is lit. Past it is Deepholm\'s road, and Ingrith wants it held all the way to the door, so she can go down it and ask her clan for the trade.',
    doneText: 'Four days of road, three lamps, and a door at the end of it. Held.',
    steps: [{ 'if': '!flag:fallbackDone', where: 'North of Third Lamp: the drow the raid drove the wrong way have a line across Deepholm\'s road.' }, { 'if': '!flag:nagaDone', where: 'On north, over the causeway on the black water.' },
      { 'if': '!flag:elementalDone', where: 'On north, by the made road, through the cut whose walls nobody dressed.' }, { where: 'Deepholm\'s door, at the end of the made road.' }] };
  // between the nest and the word from below the journal says to sleep (10-14, the story walk's find: the journal after the nest pointed nowhere)
  var Q = Cn.OWN_QUESTS, nest = Q.filter(function (q) { return q.id === 'nest'; })[0];
  if (nest) { nest.done = 'flag:wordBelow'; nest.doneText = 'The nest is crushed. Word came up from below the same night.'; nest.steps = [{ 'if': 'flag:nestCrushed', where: 'The nest is done. Sleep, anywhere with a bed: Second Lamp is nearest.' }].concat(nest.steps); }
  Cn.OWN_QUESTS = Q.filter(function (q) { return q.id !== RH.MISSION.id; }).concat([RH.MISSION]); if (Cn.QUESTS.indexOf(RH.MISSION.id) < 0) Cn.QUESTS.push(RH.MISSION.id);

  // ---------------------------------------------------------------- THE WAY
  WY.LINE = ['hwunpin', 'hwbringhome', 'halls', 'nest', 'solskaft', 'hwroaddoor']; // (in the story's order; the drow's way and the fort's foot are the party's to pin: js/warway.js)
  var Y = SK.Y;
  WY.WANT = { // (what each wants now: [the floor, x, y, what is done there]; null: nothing to point at)
    hwunpin: function () { return [HW.PIN.KEY, 8, 18]; },
    hwbringhome: function () { return [HW.LAMP2, 25, 12]; },
    halls: function (f) { return !f.pyroTrusts ? [SK.KEY, 17, Y(2), 'talk', 'pyro'] : !f.halldorUp ? [SK.GARRISON, 27, 14, 'use', 'gBunk0'] : [SK.CART, 32, Y(19), 'talk', 'halldorYard']; },
    nest: function (f) { return f.nestCrushed ? [HW.LAMP2, 4, 9, 'use', 'hw2Hearth'] : f.halldorWaits ? [SK.CART, 32, Y(19)] : [HW.NEST.KEY, 11, 13]; },
    solskaft: function (f) { return f.mustered ? [HW.LAMP3, 11, 46] : [SK.CART, 32, Y(23)]; },
    hwroaddoor: function (f) { return !f.fallbackDone ? [N4.DEEP, 11, 10] : !f.nagaDone ? [N4.WATER, 11, 12] : !f.elementalDone ? [N4.CUT, 11, 9] : [HW.DOOR, 11, 9]; },
    hwdrowway: function (f) { var W = HW.WAR; return !f.galleryWon ? [W.GALLERY, 15, 14] : !f.drowholdWon || !f.storesFound ? [W.HOLD, 14, 15] : [HW.LAMP3, 15, 36]; },
    hwfortfoot: function () { return [HW.WAR.FOOT, 12, 8]; }
  };
  // the ways off a floor: [the next floor, the square that is the way]
  var open = function (rows, side) { // (the middle open square of a floor's edge)
    var h = rows.length, w = rows[0].length, sq = [], k; if (side === 'north' || side === 'south') { for (k = 0; k < w; k++) if (rows[side === 'north' ? 0 : h - 1].charAt(k) !== '#') sq.push([k, side === 'north' ? 0 : h - 1]); } else for (k = 0; k < h; k++) if (rows[k].charAt(side === 'west' ? 0 : w - 1) !== '#') sq.push([side === 'west' ? 0 : w - 1, k]);
    return sq.length ? sq[Math.floor((sq.length - 1) / 2)] : null;
  };
  WY.TOWN = {}; // (Sólskaft's own, by its doors; the gate; the north cut's turn, the neck, the wide seal's hole)
  WY.TOWN[SK.KEY] = [[SK.CART, [36, Y(6)]], [SK.GARRISON, [28, Y(20)]]]; WY.TOWN[SK.GARRISON] = [[SK.KEY, [28, 20]]]; WY.TOWN[SK.CART] = [[SK.KEY, [36, Y(6)]], [HW.MOUTH, [32, Y(30)]]]; WY.TOWN[HW.MOUTH] = [[SK.CART, null, 'south']];
  WY.TOWN[HW.N3.NCUT] = [[HW.PIN.KEY, HW.N3.TURN.slice(0, 2)]]; WY.TOWN[HW.PIN.KEY] = [[HW.NEST.KEY, HW.PIN.NECK.slice(0, 2)]];
  if (HW.WAR) WY.TOWN[HW.N3.SEAL] = [[HW.WAR.GALLERY, [27, 15]]];
  WY.ways = function (key) {
    var out = (WY.TOWN[key] || []).map(function (w) { return [w[0], w[1] || open(HW.ROWS[key], w[2])]; }), nx = HW.NEXT[key] || {};
    Object.keys(nx).forEach(function (side) { var n = nx[side]; if (n && n.key && M.FLOORS[n.key] && HW.ROWS[key]) { var q = open(HW.ROWS[key], side); if (q) out.push([n.key, q]); } }); return out;
  };
  WY.next = function (from, to) { // (the first way of the shortest road: null when there is none, or they are there)
    if (from === to) return null; var seen = {}, q = [[from, null]]; seen[from] = 1;
    while (q.length) { var c = q.shift(), ws = WY.ways(c[0]); for (var i = 0; i < ws.length; i++) { var w = ws[i], first = c[1] || w; if (w[0] === to) return first; if (!seen[w[0]]) { seen[w[0]] = 1; q.push([w[0], first]); } } } return null;
  };
  WY.mine = function (id) { return !!WY.WANT[id]; };
  WY.keeps = function (key) { return SK.isFloor(key) || HW.isFloor(key); };
  WY.live = function (st) { var by = {}; Cn.quests(st).forEach(function (q) { by[q.id] = q; }); return WY.LINE.filter(function (id) { return by[id] && !by[id].done; })[0] || null; };
  WY.tend = function (B) { // (a road mission done, or nothing pinned at all, and the story's next one is up: it takes the pin; another mission the player pinned is left alone)
    var f = B && B.roam && B.roam.flags, st = f && Cn.state(B); if (!st) return; var pin = f.pin, q = pin && Cn.quests(st).filter(function (x) { return x.id === pin; })[0];
    if (pin && !(WY.mine(pin) && (!q || q.done))) return; var n = WY.live(st); if (n) f.pin = n; else if (pin) delete f.pin;
  };
  WY.target = function (B) { // ({ key, sq, there, act, id }: where the marker stands on this floor for the pinned mission)
    var f = B && B.roam && B.roam.flags, key = R.def && R.def.key; if (!f || !key || !WY.keeps(key) || !WY.mine(f.pin)) return null;
    var st = Cn.state(B), q = Cn.quests(st).filter(function (x) { return x.id === f.pin; })[0]; if (!q || q.done) return null;
    var w = WY.WANT[f.pin](f); if (!w || !M.FLOORS[w[0]]) return null; if (w[0] === key) return { key: key, sq: [w[1], w[2]], there: true, act: w[3], id: w[4] };
    var n = WY.next(key, w[0]); return n ? { key: w[0], sq: n[1], there: false } : null;
  };
  var setup0 = R.setup;
  R.setup = function (B) { var out = setup0.apply(this, arguments); if (R.def && WY.keeps(R.def.key)) try { WY.tend(B); } catch (e) { } return out; };
  // THE TABLE GROWS WITH WHO WALKS (invented.json recut-ladder: "random groups grow with the guests present"; the first game's own, first/js/deep.js EV.guestWeight and EV.pickGroup, number
  // for number, Pyro at 1.5 on his 09-30b "do 1.5, he'll likely tank a lot in that plate"): the road's floors never had it on the grid, so nine met what four met
  RH.WEIGHT = { pyro: 1.5, halldor: 1, brann: 1, hedda: 1, ingrith: 0.5 }; // (a trooper a half; the wounded half of theirs)
  RH.weight = function (B) { return ((B && B.roam && B.roam.members) || []).reduce(function (a, u) { if (!u.src || !u.src.guest || u.hp <= 0) return a; var w = RH.WEIGHT[u.src.key || u.src.id] || 0.5; return a + (u.src.wounded ? w / 2 : w); }, 0); };
  var pick0 = R.pick;
  R.pick = function (zone) {
    var p = pick0.apply(this, arguments), B = D.battle, w = p && /^hw\d/.test(zone || '') && B && B.roam ? RH.weight(B) : 0; if (!(w > 0) || p.list.length < 2) return p; // (a creature that comes alone stays alone: a second xorn is twice the fight, not half again)
    var want = Math.round(p.list.length * (4 + w) / 4), base = p.list.slice(); for (var i = 0; p.list.length < want; i++) p.list.push(base[i % base.length]); return p;
  };
  var paint0 = Cn.paintPin;
  Cn.paintPin = function (ctx, B) {
    paint0.apply(this, arguments); if (!B || B.menu || !B.roam || B.roam.mode !== 'walk') return; if (B.t % 60 === 0) WY.tend(B);
    var T = WY.target(B); if (!T) return; var iso = D.iso, c = iso.center(T.sq[0], T.sq[1], (B.map && B.map.gz ? B.map.gz(T.sq[0], T.sq[1]) : 0) + 30), s = iso.toScreen(c.x, c.y);
    var m = 14, x = Math.max(m, Math.min(D.W - m, s.x)), y = Math.max(m + 14, (B.cardsFoot || 0) + 12, Math.min(D.H - 40, s.y)), off = x !== s.x || y !== s.y, bob = Math.sin(B.t / 10) * 2; WY.drawn = { sq: T.sq, off: off };
    ctx.save(); ctx.translate(Math.round(x), Math.round(y + (off ? 0 : bob))); if (off) ctx.rotate(Math.atan2(s.y - y, s.x - x) - Math.PI / 2);
    ctx.fillStyle = '#1a1206'; ctx.beginPath(); ctx.moveTo(-7, -9); ctx.lineTo(7, -9); ctx.lineTo(0, 3); ctx.closePath(); ctx.fill(); ctx.fillStyle = D.WIN8.gold; ctx.beginPath(); ctx.moveTo(-5, -8); ctx.lineTo(5, -8); ctx.lineTo(0, 1); ctx.closePath(); ctx.fill(); ctx.restore();
  };
})();
