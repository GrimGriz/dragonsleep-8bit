/* DEEP16 -- SÓLSKAFT BETWEEN, AND THIRD LAMP'S GATE (2026-12-23, a builder seat on the road to Deepholm's door; cloud-notes/road-to-deepholm/PLAN.md 3 and 7, QUEUE item 6).
   What stands between the rescue in the north cut (js/pinned.js) and the nest: the king's trust and "just the thing", a night, Halldor's petition, and who walks back down with them.
   His rulings: "pyro has 'just the thing' in Solskaft" (10-14, 15:22); "restore the halldor bit, my apologies" (10-14, the last word on who goes: Halldor and four, not the king); no
   free ride by the wheels (10-14). The first game's scenes (first/js/deep.js S.pyro, S.halldorBunk, S.halldor), its words by R.say8; the rest are the seat's drafts, PT.L.
     THE KING    back at the vault doors once his captain is home; off them while he is down the road, so there are never two of him. pyroTrusts, and the periapt, once.
     THE BUNKS   the garrison's east barracks behind the falls: Halldor and the two hurt on pallets. The made-up bunks are a bed for the party from the king's word on.
     A NIGHT     a long rest on any of Sólskaft's floors, or 24 hours of THE WORLD's clock from the first step back in: halldorUp. (The first game asked two errands; most are not on the grid.)
     THE YARD    the lane inside the highway's gate, on the cart level: Halldor and four. The first step across it is his to speak; after that, a word with him.
     THE FIVE    walk in the party's token as guests, `fated` (down at 0, up at 1 when the fight is done: their ends are the story's). They keep to the road and Sólskaft: out of the
                 vault doors they wait in the yard. Till nestCrushed (QUEUE item 7 takes them home: PT.leave).
     GEIR        turns the party back at Third Lamp's north end till raidWon. HW.lamp3NorthShut(flags) is the one place that says so (QUEUE item 8 has the lamp taken: its line is there).
                 South through the lamp is never shut: a save made at the door before this walks home. */
'use strict';
(function () {
  var D = window.D16, DS = window.DS, M = D.mines, HW = D.highway, R = D.roam, T = D.town, SK = D.solskaft, iso = D.iso;
  if (!HW || !M || !R || !T || !SK || !HW.PIN || !HW.LAMP3) return;
  var PT = HW.PETITION = { ITEM: 'periaptpoison', DAY: 24, FOUR: ['hwst1', 'hwst2', 'hwst3', 'hwst4'],
    PALLETS: { halldorBunk: [25, 15], hwmendA: [25, 13], hwmendB: [25, 17] },             // (solskaft_garrison, raw squares: the east barracks' floor)
    BUNKS: [[28, 13], [28, 15]],                                                           // (its two made-up tiers, their near ends)
    YARD: { halldorYard: [33, 20], hwst1: [31, 21], hwst2: [34, 22], hwst3: [31, 17], hwst4: [34, 17] }, STEP: 19 }; // (the cart level: x, r)
  PT.FOUR.forEach(function (k) { if (HW.LEADS.indexOf(k) < 0) HW.LEADS.push(k); }); // (seen behind the party with him, on the road and in Sólskaft)
  var L = PT.L = { // (the seat's drafts, RULED 09-24 the drafts stand: invented.json hwpt-*-1223)
    kingBack: 'The king is at the vault doors as if he had never been anywhere else. There is road dust to his knees.',
    chest: 'He has a small iron chest under one boot. He opens it without bending, with the toe of the other.',
    chest2: '"I told Ingrith this was empty. It isn\'t, quite." What he holds out is a black stone on a silver chain, and there is a clouded thing in the stone that moves when it is tilted.',
    chest3: '"The little ones kill you with what\'s in the bite, not with the bite. That goes round one neck, and whoever\'s neck it is can stop minding. It was at my own throat the last time anybody went after a mother."',
    chest4: '"There\'s one of it, and four of you. Settle that before you\'re standing in front of her."',
    kingWait: '"Sleep somewhere with a door on it. Halldor will be up before he should be, and he\'ll want a word."',
    kingYard: '"He\'s up. He\'s in the yard, being looked at by my whole garrison and pretending not to notice. Go and hear him out."',
    bunkSee: 'They have not put him in a bunk. He would not be lifted into one. He is on the barracks floor on three folded blankets, square in front of the door, with the leg out straight.',
    mendA: ['"It\'s the quiet I can\'t get used to. Up there you listened for them all the time. I\'ve been listening to that wall since breakfast."'],
    mendB: ['"I\'m told I was carried. I\'m told I was heavy. That\'s Orm\'s word, and Orm dropped me twice."'],
    bunk: 'The bottom tier is made up, the blanket squared, and there is no name chalked on the frame.',
    bunkNight: 'You sleep behind a waterfall. The garrison comes and goes all night in its socks.',
    up: 'There is a trooper at the door with a helm under one arm. "The captain\'s up. He\'s in the yard, by the highway gate. He\'d like a word, he says, if it\'s no trouble." A pause. "He\'s been up since four."',
    yardSee: 'Halldor is standing in the lane inside the gate with four of the garrison behind him, packed for the road. He is standing on both legs, with some care.',
    go: '"The north cut, off the road just past Second Lamp, and past the neck. We\'re with you."', // (deep.halldorGo has it short of the lamp, the first game's place for it; RULED 10-14, past it)
    yardKing: '"The king wants you first. Vault doors. He\'s something in a chest that\'ll matter, against what those things carry in their teeth. Then come back to me."',
    joinAgain: 'Halldor sees you coming down the lane and has his shield on his arm before you reach him. The four fall in.',
    waitYard: '"I\'m no use to you up there in the sunshine." Halldor stops short of the vault doors, and his four with him. "We\'ll be in the yard when you want the road."',
    neck: ['Halldor stands in the gap he held for two days and puts his hand flat on the rock past it. He keeps it there a good while.', '"She\'s awake. Not on the end of a day\'s walk, and not with that lot between us and the lamp. Let me get them set."'],
    geir: 'Boots behind you, not hurrying. Geir Silversands has come the whole length of his station to say one thing, and he waits until he has his breath to say it.',
    geirHalls: '"He gave you the halls. I had that by the wheel, with a good deal of swearing in it. He didn\'t say road."',
    taken: 'The road north goes out through the station, and there are pale faces behind the crates there. Nobody walks past that.'
  };
  var f8 = function (k) { return [].concat(R.say8(k)); };
  var clock = function () { var W = D.world, S = W && W.state && W.state(), H = D.house; return H && H.playing && S && S.t != null ? S.t : null; };
  var flagsOf = function (B) { return (B && B.roam && B.roam.flags) || {}; };

  // ---------------------------------------------------------------- the states, each asked in one place
  PT.home = function (f) { return !!f.captainHome && !f.nestCrushed; };
  PT.mending = function (f) { return PT.home(f) && !f.halldorUp && !f.petition; };
  PT.kingAway = function (f) { return !!f.pyroArrived && !f.captainHome; };                // (down the road with them, or at a lamp)
  PT.walking = function (f) { return !!f.petition && !f.nestCrushed; };                    // (his petition answered and the nest not yet done)
  PT.inYard = function (f) { return PT.home(f) && (!!f.halldorUp && !f.petition || PT.walking(f) && !!f.halldorWaits); };
  PT.nightCounts = function (B) { return !!(B && B.roam && R.def && SK.isFloor(R.def.key) && PT.mending(B.roam.flags)); };
  // (the day's clock: from the first Sólskaft floor laid after captainHome)
  PT.held = function (f) { return !!(HW.SKYCALL && HW.SKYCALL.homeDue(f)); }; // (the holiday build: he does not get up till they have slept there, and the giants come with that waking -- js/skycall.js)
  PT.tick = function (f) { var t = clock(); if (!PT.mending(f) || PT.held(f) || t == null) return; if (!f.halldorHomeT) { f.halldorHomeT = Math.max(1, t); return; } if (t - f.halldorHomeT >= PT.DAY) f.halldorUp = 1; };

  // ---------------------------------------------------------------- THE FIVE in the token
  PT.set = function (B) { // (what a sheet does not carry: that they cannot die here, and the garrison's own figure)
    ['halldor'].concat(PT.FOUR).forEach(function (k) { var u = M.guestUnit(B, k); if (!u) return; u.fated = true; if (k !== 'halldor') u.sheet = 'trooper_p2'; });
  };
  PT.join = function (B) {
    var SV = D.save, f = flagsOf(B); delete f.halldorWaits;
    if (!M.hasGuest(B, 'halldor')) M.guestIn(B, 'halldor', SV.guest('halldor'));
    PT.FOUR.forEach(function (k) { if (M.hasGuest(B, k)) return; var s = SV.guest('trooper'); s.key = k; M.guestIn(B, k, s); });
    PT.set(B);
  };
  PT.leave = function (B) { ['halldor'].concat(PT.FOUR).forEach(function (k) { M.guestOut(B, k); }); };
  PT.keeps = function (key) { return HW.isFloor(key) || SK.isFloor(key); };
  var setup0 = R.setup;
  R.setup = function (B) {
    var out = setup0.apply(this, arguments), f = flagsOf(B); if (!B.roam || !R.def || !PT.walking(f)) return out;
    if (!PT.keeps(R.def.key)) { if (M.hasGuest(B, 'halldor')) { PT.leave(B); f.halldorWaits = 1; } return out; } // (any way off the road and out of Sólskaft but the vault doors, which say so)
    PT.set(B); return out;
  };
  // one of them down when a fight is over is up again, at 1
  var into0 = R.into;
  R.into = function (B, list) { (B.roam ? B.roam.members : []).forEach(function (u) { if (B.roam && PT.walking(B.roam.flags) && u.fated && u.src && u.src.guest && u.hp <= 0) { u.hp = 1; u.ko = false; u.dead = false; if (u.src) u.src.ko = false; u.anim = 'idle'; u.animT = B.t; } }); return into0.apply(this, arguments); };
  // a night in a bed is theirs too (js/house.js rests the save's party of four; a guest's sheet is on its figure)
  PT.rested = function (B) { ['halldor'].concat(PT.FOUR).forEach(function (k) { var u = M.guestUnit(B, k); if (u) { u.hp = u.maxhp; u.ko = false; } }); };
  var town0 = SK.toTown;
  SK.toTown = function* (B) {
    if (PT.walking(flagsOf(B)) && M.hasGuest(B, 'halldor')) { B.roam.flags.halldorWaits = 1; PT.leave(B); B.card(R.wrap([L.waitYard]), 300); yield 60; }
    yield* town0.apply(this, arguments);
  };

  // ---------------------------------------------------------------- A NIGHT IN SÓLSKAFT (any long rest on its floors: Ásdís's cot, the barracks' bunks)
  var H = D.house;
  if (H && H.sleepOnFloor) {
    var sleep0 = H.sleepOnFloor;
    H.sleepOnFloor = function* (B, o) {
      var due = !(o && o.noLong) && PT.nightCounts(B) && !PT.held(B.roam.flags); if (due) B.roam.flags.halldorUp = 1; // (before the morning's own SAVE, so the save has it)
      if (!(o && o.noLong)) PT.rested(B); // (before it too: the save takes the guests as they stand)
      yield* sleep0.apply(this, arguments);
      if (!due) return;
      D.sfx('popup');
      if (!(R.def && (R.def.key === SK.GARRISON || R.def.key === SK.CART))) { B.card(R.wrap([L.up]), 420); yield 40; return; }
      var tU = B.roam.token; yield* M.go(B, R.def.key, [tU.x, tU.y], B.roam.fw || [0, 1], [L.up], null, { quiet: true }); // (said on the floor laid again: a card on the old one went with it)
      // (his pallet empty, or the yard filled)
    };
  }

  // ---------------------------------------------------------------- who stands where in Sólskaft
  var WHO = HW.WHO;
  Object.assign(WHO, { hwmendA: { name: 'A trooper, mending', sheet: 'pt_dwarf', side: 'right', row: 'trooper' } }); WHO.hwmendB = WHO.hwmendA; PT.FOUR.forEach(function (k) { WHO[k] = { name: 'A trooper of the garrison', sheet: 'pt_dwarf', side: 'right', row: 'trooper' }; });
  PT.FOLK = {
    halldorBunk: { key: SK.GARRISON, dir: 'left', sheet: 'halldor_p2', job: 'Halldor Silversands', down: true, when: PT.mending },
    hwmendA: { key: SK.GARRISON, dir: 'down', sheet: 'trooper_p2', job: 'A trooper, mending', down: true, when: PT.home }, hwmendB: { key: SK.GARRISON, dir: 'down', sheet: 'trooper_p2', job: 'A trooper, mending', down: true, when: PT.home },
    halldorYard: { key: SK.CART, dir: 'down', sheet: 'halldor_p2', job: 'Halldor Silversands', when: PT.inYard }
  };
  PT.FOUR.forEach(function (k) { PT.FOLK[k] = { key: SK.CART, dir: 'down', sheet: 'trooper_p1', job: 'A trooper of the garrison', when: PT.inYard }; });
  PT.at = function (id) { if (PT.PALLETS[id]) return PT.PALLETS[id].slice(); var q = PT.YARD[id]; return [q[0], SK.Y(q[1])]; };
  var wrapMap = function (key, fn) {
    var m0 = M.FLOORS[key].map, w = function (hour, flags) {
      var f = flags || {}; PT.tick(f); var m = m0.apply(this, arguments);
      m.npcs = (m.npcs || []).concat(Object.keys(PT.FOLK).filter(function (id) { return PT.FOLK[id].key === key && PT.FOLK[id].when(f); }).map(function (id) { var a = PT.at(id); return { id: id, x: a[0], y: a[1], look: id, dir: PT.FOLK[id].dir }; }));
      if (fn) fn(m, f); return m;
    };
    M.FLOORS[key].map = w; return w;
  };
  SK.map = wrapMap(SK.KEY, function (m, f) { if (PT.kingAway(f)) m.npcs = m.npcs.filter(function (n) { return n.id !== 'pyro'; }); });
  SK.cmap = wrapMap(SK.CART, function (m, f) { if (PT.inYard(f) && !SK.shutBy(f) && (!f.halldorAsked || PT.walking(f))) m.triggers.push({ id: 'skYard', rect: [31, SK.Y(PT.STEP), 4, 1], on: 'step', script: 'sk:yard' }); });
  SK.gmap = wrapMap(SK.GARRISON, function (m, f) {
    if (!f.pyroTrusts) return;
    PT.BUNKS.forEach(function (q, i) { m.triggers = m.triggers.filter(function (t) { return !(t.rect && t.rect[1] === q[1] && (t.rect[0] === q[0] || t.rect[0] === q[0] + 1) && /^gsign/.test(t.id)); }); m.triggers.push({ id: 'gBunk' + i, rect: [q[0], q[1], 2, 1], on: 'use', script: 'sk:bunk', label: 'a made-up bunk' }); R.USE_NAME['gBunk' + i] = 'a made-up bunk'; });
  });
  var floor0 = M.floor;
  M.floor = function (key) { var def = floor0.apply(this, arguments); if (def && SK.isFloor(key)) { (def.people || []).forEach(function (p) { if (PT.FOLK[p.id]) p.kind = 'trooper'; }); def.hwPallets = (def.people || []).filter(function (p) { return PT.PALLETS[p.id] && PT.FOLK[p.id] && PT.FOLK[p.id].down; }).map(function (p) { return p.at.slice(); }); } return def; };
  var people0 = T.people;
  T.people = function (B) {
    people0.apply(this, arguments); if (!R.def || !SK.isFloor(R.def.key)) return; var want = [];
    B.units.forEach(function (u) { var p = typeof u.npc === 'string' && PT.FOLK[u.npc]; if (!p) return; u.sheet = p.sheet; u.name = p.job; u.bystander = true; u.noArea = true; if (p.down) { u.anim = 'prone'; u.holdFacing = true; u.onCounter = true; } want.push(p.sheet); });
    if (want.length && D.spr && D.spr.prefetch) D.spr.prefetch(want);
  };
  // (the stand-in, art-wanted 145: folded blankets under each of the three, drawn flat on the floor)
  if (iso && iso.load) {
    var load0 = iso.load;
    iso.load = function (def) {
      var m = load0.apply(this, arguments); if (!m || !m.props || !def || !def.hwPallets || !def.hwPallets.length) return m;
      def.hwPallets.forEach(function (q, i) {
        var s = m.at(q[0], q[1]); if (!s) return;
        m.props.push({ kind: 'hwpallet', sq: s, depth: s.x + s.y, layer: -0.8, gz: s.gz, draw: function (ctx) {
          var c = iso.center(s.x, s.y, s.gz), P = function (u, v) { var a = iso.toScreen(c.x + (u - v) * 32, c.y + (u + v) * 16); return [Math.round(a.x), Math.round(a.y)]; };
          [[0.62, 0.36, 'rgb(58,48,44)'], [0.56, 0.3, i % 2 ? 'rgb(96,78,60)' : 'rgb(84,82,92)'], [0.56, 0.05, 'rgb(122,104,82)']].forEach(function (b) { ctx.fillStyle = b[2]; ctx.beginPath(); [[-b[0], -b[1]], [b[0], -b[1]], [b[0], b[1]], [-b[0], b[1]]].forEach(function (e, j) { var p = P(e[0], e[1]); if (j) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath(); ctx.fill(); });
        } });
      });
      m.sorted = null; return m;
    };
  }

  // ---------------------------------------------------------------- the scenes
  PT.king = function* (B) { // (the vault doors, his captain home)
    var f = flagsOf(B), first = !f.pyroTrusts;
    yield* HW.scene(B, { name: 'Pyro', what: 'at the vault doors' }, function* (sc) {
      if (!first) { yield sc.by(WHO.pyro, PT.walking(f) ? f8('deep.pyroNest') : [f.halldorUp ? L.kingYard : L.kingWait], PT.walking(f) ? 'grave' : 'attentive'); return; }
      yield sc.narr([L.kingBack]); yield sc.by(WHO.pyro, f8('deep.pyroTrusts'), 'welcoming');
      yield sc.narr([L.chest]); yield sc.by(WHO.pyro, [L.chest2], 'attentive'); yield sc.by(WHO.pyro, [L.chest3], 'grave'); yield sc.by(WHO.pyro, [L.chest4], 'stern');
      f.pyroTrusts = 1; R.give(B, PT.ITEM, 1, 'the king\'s chest'); D.sfx('chest');
      yield sc.narr(['{y}' + ((DS.DATA.items[PT.ITEM] || {}).name || 'The periapt') + '{/} to the pack.']);
      yield sc.by(WHO.pyro, [f.halldorUp ? L.kingYard : L.kingWait], 'attentive');
    });
  };
  PT.bunkside = function* (B) {
    var f = flagsOf(B), first = !f.halldorVisited; f.halldorVisited = 1;
    yield* HW.scene(B, { name: 'Halldor Silversands', what: 'in the east barracks' }, function* (sc) {
      if (first) { yield sc.narr([L.bunkSee]); yield sc.by(WHO.halldor, f8(f.captainTended ? 'deep.halldorHomeTended' : 'deep.halldorHome'), f.captainTended ? 'grateful' : 'amused'); }
      else yield sc.by(WHO.halldor, f8('deep.halldorBunk'), 'grim');
    });
  };
  PT.yard = function* (B, stepped) {
    var f = flagsOf(B), t = B.roam.token; if (!PT.inYard(f)) return;
    if (stepped) { B.roam.path = null; t.anim = 'idle'; t.animT = B.t; }
    D.sfx('popup');
    if (PT.walking(f)) { PT.join(B); B.card(R.wrap([L.joinAgain]), 300); yield 30; yield* SK.relay(B); return; }
    if (!f.pyroTrusts) { if (stepped && f.halldorSentUp) return; f.halldorSentUp = 1; yield* HW.scene(B, { name: 'Halldor Silversands', what: 'in the yard' }, function* (sc) { yield sc.narr([L.yardSee]); yield sc.by(WHO.halldor, [L.yardKing], 'grim'); }); return; }
    var first = !f.halldorAsked; f.halldorAsked = 1;
    var r = yield* HW.scene(B, { name: 'Halldor Silversands', what: 'in the yard' }, function* (sc, res) {
      if (first && !f.halldorSentUp) yield sc.narr([L.yardSee]);
      if (first) yield sc.by(WHO.halldor, f8(f.captainTended ? 'deep.petitionTended' : 'deep.petition'), f.captainTended ? 'grateful' : 'grim');
      res.a = yield sc.askBy(WHO.halldor, f8('deep.petitionAsk'), ['WE COME', 'NOT YET'], 'idle');
      if (res.a !== 0) { yield sc.by(WHO.halldor, f8('deep.petitionWait'), 'grim'); return; }
      yield sc.by(WHO.halldor, [L.go], 'amused'); yield sc.narr(f8('deep.petitionJoin'));
    });
    if (r.a === 0) { f.petition = 1; PT.join(B); D.sfx('levelup'); }
    yield* SK.relay(B); // (the yard laid again: empty of them, or its step taken up)
  };
  PT.bunk = function* (B) {
    if (HW.NIGHTS && HW.NIGHTS.closed && (yield* HW.NIGHTS.closed(B, L.bunk))) return; // (inside the 24 hours: wait till then, or an hour -- js/nights.js)
    var why = M.longWhy ? M.longWhy(M.BUNK.restHours) : '';
    var a = yield { prompt: { who: B.roam.token, title: 'A MADE-UP BUNK', lines: R.wrap([L.bunk].concat(f8('deep.sleeperOffer'), why ? [why] : [])), opts: [{ label: 'SLEEP HERE', value: 0, off: !!why }, { label: 'NOT YET', value: 1 }] } };
    if (a !== 0 || why) return; B.card(R.wrap([L.bunkNight]), 300); yield 40; yield* M.sleep(B);
  };

  var face = function (B, id) { var u = B.units.filter(function (x) { return x.npc === id; })[0], t = B.roam.token; if (u && !u.holdFacing) u.facing = D.spr.facingFor(t.x - u.x, t.y - u.y); };
  var fire0 = T.fire;
  T.fire = function* (B, trig) {
    var f = flagsOf(B), id = trig && trig.town === 'talk' && R.def && SK.isFloor(R.def.key) ? trig.npc : null;
    if (id === 'pyro' && f.captainHome && !f.wordBelow && !SK.shutBy(f)) { face(B, id); yield* PT.king(B); return; }
    if (id && PT.FOLK[id]) {
      face(B, id);
      if (id === 'halldorBunk') { yield* PT.bunkside(B); return; }
      if (PT.FOLK[id].key === SK.CART) { yield* PT.yard(B); return; } // (a word with any of the five is a word with him)
      yield* HW.scene(B, { name: WHO[id].name, what: 'in the east barracks' }, function* (sc) { yield sc.by(WHO[id], id === 'hwmendA' ? L.mendA : L.mendB, 'trooper'); }); return;
    }
    yield* fire0.apply(this, arguments);
  };
  var watch0 = SK.WORDS.gatewatch;
  SK.WORDS.gatewatch = function (B) { var f = SK.flagsOf(B); return f.pyroTrusts && !f.petition && !f.wordBelow && SK.gateOpen(f) ? f8('deep.gateKing') : watch0.apply(this, arguments); };

  // ---------------------------------------------------------------- GEIR AT THIRD LAMP'S NORTH END; the neck with Halldor along
  HW.lamp3NorthShut = function (flags) { var f = flags || {}; return f.raidWon ? null : HW.lamp3Held(f) ? 'geir' : 'taken'; };
  var trigger0 = M.trigger;
  M.trigger = function* (B, trig, at) {
    var s = trig.script, f = flagsOf(B), shut;
    if (s === 'sk:yard') { yield* PT.yard(B, true); return; }
    if (s === 'sk:bunk') { yield* PT.bunk(B); return; }
    if (s === 'hw:north' && R.def && R.def.key === HW.LAMP3 && !HW.kingWalks(B) && (shut = HW.lamp3NorthShut(f))) { // (the king along: his own word first, js/highway3n.js)
      M.stepBack(B); D.sfx('popup');
      if (shut === 'taken') { B.card(R.wrap([L.taken]), 360); yield 20; return; }
      yield* HW.scene(B, { name: 'Geir Silversands', what: 'at the edge of the light' }, function* (sc) { yield sc.narr([L.geir]); yield sc.by(WHO.geir, f8('deep.deepRoad'), 'grave'); if (f.pyroTrusts) yield sc.by(WHO.geir, [L.geirHalls], 'dry'); }); return;
    }
    yield* trigger0.apply(this, arguments);
  };
  var neck0 = HW.SCRIPTS2['hw2:neck'];
  HW.SCRIPTS2['hw2:neck'] = function* (B) { // (till QUEUE item 7 opens it)
    if (!PT.walking(flagsOf(B)) || !M.hasGuest(B, 'halldor')) { yield* neck0.apply(this, arguments); return; }
    M.stepBack(B); D.sfx('popup'); yield* HW.scene(B, { name: 'Halldor Silversands', what: 'at the neck' }, function* (sc) { yield sc.narr([L.neck[0]]); yield sc.by(WHO.halldor, [L.neck[1]], 'hushed'); });
  };

  // ---------------------------------------------------------------- the journal: the first game's two, on the grid's places
  var Cn = D.counter;
  if (Cn && Cn.OWN_QUESTS && Cn.QUESTS) {
    PT.MISSIONS = [
      { id: 'halls', name: 'The Halls Are Yours', show: 'flag:captainHome', done: 'flag:petition', text: 'The captain is home, and the king has something for you in a chest that he has told Ingrith is empty.', doneText: 'Halldor is on his feet, and he knows where the nest is.',
        steps: [{ 'if': '!flag:pyroTrusts', where: 'The king, at the vault doors on Sólskaft\'s main street.' },
          { 'if': '!flag:halldorUp', where: 'Halldor is in the garrison\'s east barracks behind the falls, mending. Sleep a night in Sólskaft: Ásdís Scalebeam\'s cot over the west store, or a made-up bunk in the barracks.' },
          { where: 'Halldor, in the yard inside the highway\'s gate, on the cart level.' }] },
      { id: 'nest', name: 'The Nest', show: 'flag:petition', done: 'flag:nestCrushed', text: 'Halldor knows where the nest is, past the neck in the north cut. He didn\'t have enough. He does now.', doneText: 'The nest is crushed.',
        steps: [{ 'if': 'flag:halldorWaits', where: 'Halldor and his four, in the yard inside the highway\'s gate.' }, { where: 'Down the highway with Halldor and four of the garrison: past Second Lamp, up the north cut, and through the neck behind the crates.' }] }
    ];
    var ids = PT.MISSIONS.map(function (q) { return q.id; });
    Cn.OWN_QUESTS = Cn.OWN_QUESTS.filter(function (q) { return ids.indexOf(q.id) < 0; }).concat(PT.MISSIONS);
    ids.forEach(function (id) { if (Cn.QUESTS.indexOf(id) < 0) Cn.QUESTS.push(id); });
  }
})();
