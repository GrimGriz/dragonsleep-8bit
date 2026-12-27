/* DEEP16 -- THE CONSULT AT DEEPHOLM'S DOOR (2026-12-23, the caves lane on the road to Deepholm's door; cloud-notes/road-to-deepholm/QUEUE.md item 20). Griz, 12-23: "Build to the wall".
   The first game's own scene (first/js/deep.js S.pyro, S.ingrith, EV.consult; content/quests.json thedoor), its words by R.say8, without its credits and without its last page: the road
   goes on being a road, and the party walks home.
     THE WORD   the king at his vault doors, once the road is held to the door (highwaySecured, js/roadheld.js): pyroConsent
     THE WALK   Ingrith at her ledger in the tollhouse: she comes down with them as a guest (ingrithEscort), sets the way to the door as she did to the breach (HW.GOALS), and cannot be
                lost on it. She does not go up into Silverton: out of the vault doors she is back at her ledger, and they ask her again
     THE DOOR   it opens the width of one dwarf, and she goes through. Dagny's toll: the Sunshaft Staff. The milestone (RULED 09-26d): 5,000 each, in the road's table since 12-23 (js/roadpay.js). expansionDone
     HOME       the king asks once; a night in Sólskaft has the first game's morning */
'use strict';
(function () {
  var D = window.D16, DS = window.DS, M = D.mines, HW = D.highway, R = D.roam, T = D.town, SK = D.solskaft, Cn = D.counter, PT = HW && HW.PETITION;
  if (!HW || !HW.DOOR || !HW.HELD || !HW.GUIDE || !PT || !SK || !Cn) return;
  var WY = HW.GUIDE, WHO = HW.WHO, CS = HW.CONSULT = { DESK: [5, 4], AT: [11, 5], STAFF: 'sunshaftstaff',
    ROAD: ['hw_mouth', 'hw_breach', 'hw_grickden', 'hw_cavern', 'hw_lamp1', 'hw_causeway', 'hw_delve', 'hw_lamp2', HW.LEG3, HW.N3.NCUT, HW.N3.SEAL, HW.LAMP3, HW.N4.DEEP, HW.N4.WATER, HW.N4.CUT, HW.DOOR] };
  var L = CS.L = { // (the seat's drafts, RULED 09-24 the drafts stand: invented.json hwcs-*-1223)
    waitTown: '"I\'ve no business up there." Ingrith stops short of the vault doors. "You\'ll find me at the ledger when you want the road."',
    again: '"The ledger\'s still under my arm. I didn\'t put it down."',
    dagnyAfter: ['"She\'s been to see her aunt, and she\'s been to see the assay, and now they\'ve all gone into a room." Dagny looks at the door behind her. "It\'s a small room. I give it a week."'],
    doorAfter: 'You put a hand to the door. It hums, as it did. Somewhere in that is one more pair of boots than there was.',
    king: ['"She went through, then." Pyro nods for some time. "Did she look back?"', 'You tell him.', '"No. She wouldn\'t."']
  };
  CS.word = function (f) { return !!(f && f.highwaySecured && !f.pyroConsent); };
  CS.desk = function (f) { return !!(f && f.pyroConsent && !f.ingrithEscort && !f.expansionDone); };
  CS.walking = function (f) { return !!(f && f.ingrithEscort && !f.expansionDone); };
  CS.due = function (B) { return CS.walking(B.roam.flags) && M.hasGuest(B, 'ingrith'); };

  // ---------------------------------------------------------------- at her ledger
  PT.YARD.ingrithToll = CS.DESK.slice(); // (js/petition.js PT.at: an x and Sólskaft's own row)
  PT.FOLK.ingrithToll = { key: SK.KEY, dir: 'down', sheet: 'ingrith_p1', job: 'Ingrith Scalebeam', when: CS.desk };
  HW.FOLK.forEach(function (p) { if (p.id !== 'ingrith') return; var w0 = p.when; p.when = function (f) { return (!w0 || w0(f)) && !f.pyroConsent; }; }); // (never two of her)
  var face = function (B, id) { var u = B.units.filter(function (x) { return x.npc === id; })[0], t = B.roam.token; if (u && !u.holdFacing) u.facing = D.spr.facingFor(t.x - u.x, t.y - u.y); };
  CS.ask = function* (B) {
    var f = B.roam.flags, say = !f.ingrithAsked;
    var r = yield* HW.scene(B, { name: 'Ingrith Scalebeam', what: 'at her ledger' }, function* (sc, res) {
      if (say) yield sc.by(WHO.ingrith, [].concat(R.say8('deep.ingrithConsult')), 'grave'); else yield sc.by(WHO.ingrith, [L.again], 'attentive');
      res.go = (yield sc.askBy(WHO.ingrith, [R.say8('deep.ingrithWaits')], ['WALK HER DOWN', 'NOT YET'], 'attentive')) === 0;
    });
    f.ingrithAsked = 1; if (!r || !r.go) return;
    f.ingrithEscort = 1; B.units = B.units.filter(function (u) { return u.npc !== 'ingrithToll'; }); R.def.src8.triggers = (R.def.src8.triggers || []).filter(function (t) { return t.npc !== 'ingrithToll' && t.id !== 'talk:ingrithToll'; }); // (nor a word to have with nobody: the hint read "talk:ingrithToll")
    D.grid.setup(B.map, B.units); B.cache = null;
    M.guestIn(B, 'ingrith'); CS.set(B); D.sfx('levelup'); B.card(R.wrap([R.say8('deep.ingrithJoins')]), 320); WY.tend(B); yield 30;
  };
  // she cannot be lost on the way: down at 0, up at 1 when it is over
  CS.set = function (B) { var u = M.guestUnit(B, 'ingrith'); if (u) u.fated = true; };
  var setup0 = R.setup, into0 = R.into, town0 = SK.toTown;
  R.setup = function (B) {
    var out = setup0.apply(this, arguments), f = B.roam && B.roam.flags; if (!f || !R.def || !CS.walking(f)) return out;
    if (!WY.keeps(R.def.key)) { M.guestOut(B, 'ingrith'); delete f.ingrithEscort; return out; } // (off the road and out of Sólskaft any other way: she is at her ledger)
    if (!M.hasGuest(B, 'ingrith')) M.guestIn(B, 'ingrith'); CS.set(B); return out;
  };
  R.into = function (B) { var f = B.roam && B.roam.flags, u = CS.walking(f) && M.guestUnit(B, 'ingrith'); if (u && u.hp <= 0) { u.hp = 1; u.ko = false; u.dead = false; if (u.src) u.src.ko = false; u.anim = 'idle'; u.animT = B.t; } return into0.apply(this, arguments); };
  SK.toTown = function* (B) {
    if (CS.due(B)) { M.guestOut(B, 'ingrith'); delete B.roam.flags.ingrithEscort; B.card(R.wrap([L.waitTown]), 320); yield 60; }
    yield* town0.apply(this, arguments);
  };
  // the way is hers again, as it was to the breach: down the made road to the door
  var goal0 = HW.GOALS.ingrith;
  HW.GOALS.ingrith = function (f) { return !CS.walking(f) ? goal0.apply(this, arguments) : R.def && CS.ROAD.indexOf(R.def.key) >= 0 ? { key: HW.DOOR, rect: [CS.AT[0] - 1, CS.AT[1], 3, 1], say: 'Deepholm\'s door' } : null; };

  // ---------------------------------------------------------------- the door
  var leaf = HW.FIT[HW.DOOR].filter(function (f) { return f.id === 'door'; })[0];
  HW.consult = function* (B) {
    var f = B.roam.flags, t = B.roam.token, u = M.guestUnit(B, 'ingrith'); if (!CS.due(B) || !u) return;
    B.roam.path = null; t.anim = 'idle'; t.animT = B.t; u.hwHold = true; if (u.hp <= 0) { u.hp = 1; u.ko = false; } if (HW.wayOff) HW.wayOff(B);
    HW.figOut(B, u, HW.leadSq(B, u, 0)); u.facing = D.spr.facingFor(15 - u.x, 4 - u.y); yield 20;
    yield* HW.scene(B, { name: 'Deepholm\'s door', what: 'Ingrith, and her cousin' }, function* (sc) { yield sc.narr([R.say8('deep.consult1')]); if (f.countDone) yield sc.by(WHO.ingrith, [R.say8('deep.consultCount')], 'grave'); });
    var steps = yield* HW.figWalk(B, u, CS.AT); u.facing = D.spr.facingFor(0, -1); yield 30;
    leaf.cells = ['door_open']; B.cache = null; D.sfx('door'); var lamp = { id: 'dooropen', kind: 'map', x: CS.AT[0], y: CS.AT[1], bright: 25, dim: 25, color: 'fire' }; B.lights = (B.lights || []).concat([lamp]);
    CS.last = { steps: steps, open: leaf.cells[0], at: [u.x, u.y] };
    try {
      yield 50; yield* HW.scene(B, { name: 'Deepholm\'s door', what: 'open, the width of one dwarf' }, function* (sc) { yield sc.narr([R.say8('deep.consult2')]); });
      HW.figIn(B, u); M.guestOut(B, 'ingrith'); f.expansionDone = 1; yield 40;
    } finally { leaf.cells = ['door_closed']; B.lights = B.lights.filter(function (l) { return l !== lamp; }); B.cache = null; }
    D.sfx('door'); yield 30;
    var au = (B.roam.members || []).filter(function (m) { return m.src && (m.src.key || m.src.id) === 'aurdin' && !m.dead && m.src.equip; })[0], nm = DS.DATA.items[CS.STAFF].name;
    var r = yield* HW.scene(B, { name: 'Dagny Scalebeam', what: 'at the grille' }, function* (sc, res) {
      yield sc.by(WHO.dagny, [R.say8('deep.consult3')], 'firm'); yield sc.by(WHO.dagny, [].concat(R.say8('deep.dagnyStaff')), 'remembering'); R.give(B, CS.STAFF, 1, 'Dagny, the trade clan\'s toll'); D.sfx('chest');
      if (au) res.eq = (yield sc.ask([R.say8('winters.equipAsk').replace('{name}', au.src.name)], ['YES', 'NO'])) === 0;
    });
    if (r && r.eq) CS.equip(B, au);
    HW.grilleShut(B, true); D.sfx('door'); // (her own words: "and then the grille shuts")
    B.card(R.wrap(['{y}' + nm + '{/}' + (r && r.eq ? ', in ' + au.src.name + '\'s hands.' : ' to the pack.')]), 280);
    HW.PAY.pay(B, 'thedoor'); yield 40;
    yield* HW.scene(B, { name: 'Deepholm\'s door', what: 'shut' }, function* (sc) { yield sc.narr([].concat(R.say8('deep.consultEnd'))); });
    WY.tend(B);
  };
  CS.equip = function (B, u) {
    var h = u.src, was = h.equip.weapon, it = (B.inv || []).filter(function (x) { return x.id === CS.STAFF && x.n > 0; })[0]; if (!it) return;
    it.n--; if (it.n <= 0) B.inv.splice(B.inv.indexOf(it), 1); if (was && was !== 'unarmed') R.give(B, was, 1, 'out of his hands'); h.equip.weapon = CS.STAFF; R.regear(B); D.sfx('confirm');
  };
  var door0 = HW.SCRIPTS2['hw2:deepDoor'], says0 = HW.dagnySays;
  HW.SCRIPTS2['hw2:deepDoor'] = function* (B) {
    if (CS.due(B)) { yield* HW.consult(B); return; } if (!B.roam.flags.expansionDone) { yield* door0.apply(this, arguments); return; }
    D.sfx('popup'); B.card(R.wrap([L.doorAfter]), 320); yield 20;
  };
  HW.dagnySays = function* (B) {
    if (CS.due(B)) { yield* HW.consult(B); return; } if (!B.roam.flags.expansionDone) { yield* says0.apply(this, arguments); return; }
    if (HW.FIT[HW.DOOR].some(function (g) { return g.cells === HW.N4.GRILLE.shut; })) { HW.grilleShut(B, false); D.sfx('door'); yield 20; } // (a knock on the shutter)
    yield* HW.scene(B, { name: 'Dagny Scalebeam', what: 'at the grille' }, function* (sc) { yield sc.by(WHO.dagny, L.dagnyAfter, 'attentive'); });
  };

  // ---------------------------------------------------------------- the king, before and after; the morning in Sólskaft
  var fire0 = T.fire;
  T.fire = function* (B, trig) {
    var f = (B.roam && B.roam.flags) || {}, key = R.def && R.def.key, id = trig && trig.town === 'talk' && key && SK.isFloor(key) && !SK.shutBy(f) ? trig.npc : null;
    if (id === 'ingrithToll') { face(B, id); yield* CS.ask(B); return; }
    if (id === 'pyro' && CS.word(f)) { f.pyroConsent = 1; face(B, id); yield* HW.scene(B, { name: 'Pyro', what: 'at the vault doors' }, function* (sc) { yield sc.by(WHO.pyro, [R.say8('deep.pyroSecured')], 'grave'); }); yield* SK.relay(B); return; } // (laid again: she is at her ledger)
    if (id === 'pyro' && f.expansionDone && !f.kingConsult) { f.kingConsult = 1; face(B, id); yield* HW.scene(B, { name: 'Pyro', what: 'at the vault doors' }, function* (sc) { yield sc.by(WHO.pyro, [L.king[0]], 'attentive'); yield sc.narr([L.king[1]]); yield sc.by(WHO.pyro, [L.king[2]], 'grave'); }); return; }
    yield* fire0.apply(this, arguments);
  };
  var H = D.house, sleep0 = H && H.sleepOnFloor;
  if (sleep0) H.sleepOnFloor = function* (B, o) {
    yield* sleep0.apply(this, arguments); var f = B.roam && B.roam.flags; if (D.top() !== B || !f || !f.expansionDone || f.consultMorning || !R.def || !SK.isFloor(R.def.key) || (o && o.noLong)) return;
    f.consultMorning = 1; B.card(R.wrap([R.say8('deep.afterMorning')]), 360); yield 30;
  };

  // ---------------------------------------------------------------- the journal: the first game's own mission, its places the grid's
  var q8 = (DS.DATA.quests || []).filter(function (q) { return q.id === 'thedoor'; })[0];
  CS.MISSION = { id: 'thedoor', name: 'Deepholm\'s Door', show: 'flag:highwaySecured', done: 'flag:expansionDone', text: (q8 && q8.text) || 'The road is held to the door.', doneText: (q8 && q8.doneText) || 'The Cleric went through. You did not.',
    steps: [{ 'if': '!flag:pyroConsent', where: 'Back up the lamps: tell the king the road is held.' }, { 'if': '!flag:ingrithEscort', where: 'Ingrith, at her ledger in Sólskaft\'s tollhouse.' }, { where: 'Down to Deepholm\'s door, with the Cleric.' }] };
  Cn.OWN_QUESTS = Cn.OWN_QUESTS.filter(function (q) { return q.id !== 'thedoor'; }).concat([CS.MISSION]); if (Cn.QUESTS.indexOf('thedoor') < 0) Cn.QUESTS.push('thedoor');
  if (WY.LINE.indexOf('thedoor') < 0) WY.LINE.push('thedoor');
  WY.WANT.thedoor = function (f) { return !f.pyroConsent ? [SK.KEY, 17, SK.Y(2), 'talk', 'pyro'] : !f.ingrithEscort ? [SK.KEY, CS.DESK[0], SK.Y(CS.DESK[1]), 'talk', 'ingrithToll'] : [HW.DOOR, CS.AT[0], CS.AT[1], 'use', 'hw4Door']; };
})();
