/* DEEP16 -- THE COPPER SCRAPER, AND THOSE BEHIND HIM (2026-12-23, a builder seat on the road to Deepholm's door; cloud-notes/road-to-deepholm/PLAN.md "The copper scraper", QUEUE items 12
   and 13). His word, 12-23: "And that the copper scraper and those pursuing them can be encountered". The first seat's reading, his to overrule: the scraper is the cleric of the first
   game's door (Torvald Greyseam; nobody here says his name) and the ones behind him are the sect's two blades. The first game's scenes (first/js/deep.js EV.torvald, EV.assassins), their
   words by R.say8; what is this file's:
     THE CLERIC   on hw_madecut's last stretch (N4.MEET), coming fast UP the road from the door, the first time the party walks out of the cut (raidWon). LET HIM GO (he closes their wounds
                  as he goes), ASK HIM (what each of them can see for themselves; asked straight, one sentence), HOLD HIM (his fight, on the floor; at half his hit points he yields).
                  torvaldMet, and torvaldFate: gone | told | robbed | spared | dead -- as the first game has them (a hand caught in his pack is 'gone', and no healing)
     THE BLADES   at the party's next rest of any kind on the road's floors: a WAIT that is a rest, or a lamp's bed, before it is slept in. Who has the watch; the watcher's passive
                  Perception against a d20 + 9; the five answers; a lie; come back once, "to be sure" (assassinsCircle). Never in Sólskaft: there is a garrison on its gate.
     THE ROAD     a party that has not rested by the time it leaves Third Lamp, south or by the wheel, is met there, everybody awake. (The plan had it at the lamp's NORTH end: there it came
                  before the lamp's bed every time, and nobody would ever have been woken by them.) So they cannot be missed by not sleeping.
     GOT AWAY     from them: they come at the next rest again, and say nothing (assassinsHunt).
   Nobody here says what the curl is. The checks are silent, as the supper's are; what was rolled goes in the play record. HW.COPPER.last: what the benches read. */
'use strict';
(function () {
  var D = window.D16, DS = window.DS, M = D.mines, HW = D.highway, R = D.roam, H = D.house, C = D.counter;
  if (!HW || !M || !R || !H || !C || !HW.N4 || !HW.LAMP3) return;
  var N4 = HW.N4, CP = HW.COPPER = { from: [11, 1], gap: 2, off: 13, last: null,
    STEALTH: 9, LIE: 15, SKILL: '#9cc8e8' };
  var L = CP.L = { goneRoad: 'They go. The road is very quiet after.', // (met on it: the first game's line is a camp's)
    // (the seat's drafts, RULED 09-24 the drafts stand: invented.json cs-*-1223)
    away: 'You leave him the road, and he takes it. When you look back there is nobody on it.',
    lampCome: 'There are two of the garrison\'s own on watch out there, and neither of them has made a sound. They would swear, after, that nobody came by.',
    roadCome: 'Two shapes come down the length of the station behind you, hooded, side by side, in step. They have not hurried and they have not slowed, and nobody on watch has looked round.',
    domeCome: 'When the dome goes there are two people standing at the edge of where it was, hooded, side by side. There is no telling how long they have been there.',
    waitCome: 'The hour is nearly up when the dark beside the road turns out to have somebody standing in it.',
    huntCome: 'No question this time. They have asked it.',
    lost: 'You are clear of them. You can\'t hear them behind you. You hadn\'t heard them in front of you, either.',
    watchOf: '{name}, passive Perception {n}'
  };
  var WHO = HW.WHO;
  WHO.cleric = { name: 'The cleric', sheet: 'pt_torvald', side: 'right' };
  WHO.blade = { name: 'A hooded dwarf', sheet: 'pt_sectblade', side: 'right' };
  var f8 = function (k) { return [].concat(R.say8('deep.' + k)); }, flagsOf = function (B) { return B.roam.flags; };
  var up = function (B) { return (B.roam.members || []).filter(function (u) { return u.src && !u.src.guest && u.hp > 0 && !u.dead; }); };
  var still = function (B) { var t = B.roam.token; B.roam.path = null; t.anim = 'idle'; t.animT = B.t; };
  var fig = function (B, id, sheet, name, at) { // (a figure on the floor, no one's foe: js/pinned.js's column, made the same way)
    var u = B.makeFoe({ id: id, kind: 'trooper', at: at.slice(), side: 'party', ally: true }); u.name = name; u.look = true; u.npc = id; u.bystander = true; u.noArea = true; u.onCounter = true; u.attacks = {}; u.hp = u.maxhp = 4; u.sheet = sheet; u.anim = 'idle'; u.animT = B.t;
    B.units.push(u); D.grid.setup(B.map, B.units); B.cache = null; if (D.spr && D.spr.prefetch) D.spr.prefetch([sheet]); return u;
  };
  var gone = function (B, us) { B.units = B.units.filter(function (u) { return us.indexOf(u) < 0; }); D.grid.setup(B.map, B.units); B.cache = null; };
  var face = function (B, us) { var t = B.roam.token; us.forEach(function (u) { u.facing = D.spr.facingFor(t.x - u.x, t.y - u.y); }); if (us[0]) t.facing = D.spr.facingFor(us[0].x - t.x, us[0].y - t.y); };
  // a check, silent: the best of them at it, or one of them by name; the roll into the play record
  CP.check = function (B, skill, ab, dc, who) {
    var best = null; up(B).forEach(function (m) { if (who && (m.src.key || m.src.id) !== who) return; var v = DS.R.skill(m.src, skill, ab), r = 1 + D.rint(20); if (!best || r + v > best.t) best = { who: m.name, t: r + v }; });
    if (best && B.logOnly) B.logOnly(['{g}' + best.who + ', ' + skill + ' ' + best.t + ' against ' + dc + '.{/}']);
    return !!best && best.t >= dc;
  };
  // the asks of a scene, each once: rows [id, label, skill, ability, dc, cond, who]; `heard(id, ok)` the words each gives back
  CP.asks = function* (B, sc, who, line, rows, asked, heard) {
    while (true) {
      var open = rows.filter(function (q) { return !asked[q[0]] && (!q[5] || q[5]()); }); if (!open.length) return null;
      var a = yield sc.askBy(who, [line], open.map(function (q) { return { label: q[1], color: CP.SKILL }; }).concat([{ label: 'ENOUGH' }]), 'attentive'), q = open[a]; if (!q) return null;
      asked[q[0]] = 1; var ok = CP.check(B, q[2], q[3], q[4], q[6]), stop = yield* heard(q[0], ok); if (stop) return stop;
    }
  };

  // ================================================================ THE CLERIC ON THE MADE ROAD (QUEUE item 12)
  CP.due = function (f) { return !!(f && f.raidWon && !f.torvaldMet); };
  var mapC = HW.MAPX[N4.CUT];
  HW.MAPX[N4.CUT] = function (cx) { mapC.apply(this, arguments); if (CP.due(cx.flags)) cx.trig.push({ id: 'hw4Cleric', rect: [5, N4.MEET[1] + 6, 14, 1], on: 'step', script: 'hw2:cleric' }); };
  HW.SCRIPTS2['hw2:cleric'] = function* (B) { yield* HW.cleric(B); };
  // off down the road, south, past them; and off the floor
  CP.leaves = function* (B, u) {
    var t = B.roam.token, y = Math.min(41, t.y + CP.off), to = [11, y]; if (!D.grid.canStand(u, 11, y)) to = [12, y];
    D.sfx('confirm'); yield* HW.figWalk(B, u, to); gone(B, [u]); B.focus(t);
  };
  HW.cleric = function* (B) {
    var f = flagsOf(B), t, st = C.state(B), asked = {}, any = false, done = null; if (!CP.due(f)) return;
    still(B); f.torvaldMet = 1; t = B.roam.token; D.sfx('popup');
    var u = fig(B, 'cleric', 'torvald_p1', 'The cleric', CP.from), viv = function () { return up(B).some(function (m) { return (m.src.key || m.src.id) === 'vivian'; }); };
    B.card(R.wrap(f8('tvCome')), 260); yield* HW.figWalk(B, u, [t.x, Math.max(CP.from[1], t.y - CP.gap)]); face(B, [u]);
    var ROWS = [['insight', 'WHICH WAY HE KEEPS LOOKING (Insight)', 'Insight', 'wis', 13], ['religion', 'THE SYMBOL AT HIS THROAT (Religion)', 'Religion', 'int', 12], ['medicine', 'WHAT IS IN THE WAX-PAPER (Medicine)', 'Medicine', 'wis', 14],
      ['persuade', 'ASK HIM STRAIGHT (Persuasion)', 'Persuasion', 'cha', 15, function () { return any; }], ['lift', 'VIVIAN: THE WAX-PAPER, WHILE HE TALKS (Sleight of Hand)', 'Sleight of Hand', 'dex', 15, viv, 'vivian']];
    yield* HW.scene(B, { name: 'A dwarf in a hurry', what: 'on the made road' }, function* (sc) {
      yield sc.by(WHO.cleric, f8('tv1'), 'evasive'); // (how he comes is on the floor's card, over him coming)
      while (!done) {
        var a = yield sc.askBy(WHO.cleric, f8('tvAsk'), ['LET HIM GO', 'ASK HIM', 'HOLD HIM'], 'attentive');
        if (a === 0) { done = f.scrapingLifted ? 'robbed' : 'gone'; break; }
        if (a === 2) { done = 'fight'; yield sc.narr(f8('tvHold')); break; }
        done = yield* CP.asks(B, sc, WHO.cleric, f8('tvAsk')[0], ROWS, asked, function* (id, ok) {
          var said = f8('tv.' + id + (ok ? 'Yes' : 'No')); if (ok) any = true;
          yield id === 'persuade' ? sc.by(WHO.cleric, said, ok ? 'afraid' : 'stern') : sc.narr(said);
          if (id === 'persuade' && ok) { f.torvaldTold = 1; return 'told'; }
          if (id === 'lift') { if (!ok) return 'caught'; f.scrapingLifted = 1; C.give(st, 'copperscraping', 1); }
          return null;
        });
      }
      if (done === 'caught') yield sc.narr(f8('tvCaught'));
      else if (done !== 'fight') { CP.heal(B); yield sc.narr(f8('tvHeal')); yield sc.by(WHO.cleric, f8('tvGo'), 'healing'); }
    });
    CP.last = { how: done };
    if (done === 'fight') { yield* CP.hold(B, u); return; }
    f.torvaldFate = done === 'caught' ? 'gone' : done;
    B.card(R.wrap(f8('tvGone')), 300); yield* CP.leaves(B, u);
  };
  CP.heal = function (B) { // (the first game's: everyone standing to full, poison and paralysis gone, no slots; those down stay down)
    up(B).forEach(function (m) { m.hp = m.maxhp; [m.conds, m.src && m.src.conds].forEach(function (c) { if (c) { delete c.poisoned; delete c.paralyzed; } }); }); D.sfx('heal');
  };
  // HOLD HIM: the cleric's own fight (data/foes.js torvald: he yields at half), where he stands
  CP.hold = function* (B, u) {
    var f = flagsOf(B), at = [u.x, u.y], Gu = D.gulch, R0 = B.roam, st = C.state(B); gone(B, [u]);
    var set = CP.last = { how: 'fight', list: ['torvald'], at: at, music: 'openair', line: f8('tvHold').join(' '), place: function (B2, placed) { if (Gu && Gu.placeOn) Gu.placeOn(B2, placed, [['torvald', at[0], at[1]]], 1); set.foe = placed[0]; } };
    yield* M.inPlace(B, 'hw4cleric', set);
    if (R0.mode === 'over' || D.top() !== B) return;
    var o = set.out = R0.lastOutcome, w = set.foe, live = !!w && !w.dead && w.hp > 0 && B.units.indexOf(w) >= 0, kill = !live;
    if (o === 'escaped') { R.dropGroups(B); if (live) gone(B, [w]); f.torvaldFate = 'gone'; B.card(R.wrap([L.away]), 300); yield 30; return; }
    if (live) {
      face(B, [w]); if (D.spr.anim(w.sheet, 'sit')) { w.anim = 'sit'; w.animT = B.t; } // (down, as he yields: his Sit row, js/battle.js Battle.sitYielded)
      yield* HW.scene(B, { name: 'The cleric', what: 'on his knees' }, function* (sc) { yield sc.by(WHO.cleric, f8('tvYield'), 'afraid'); kill = (yield sc.askBy(WHO.cleric, f8('tvYieldAsk'), ['LET HIM GO', 'FINISH IT'], 'afraid')) === 1; yield sc.narr(f8(kill ? 'tvDead' : 'tvSpared')); });
      gone(B, [w]);
    }
    if (!kill) { f.torvaldFate = 'spared'; yield* CP.leaves(B, fig(B, 'cleric', 'torvald_p1', 'The cleric', [w.x, w.y])); return; }
    f.torvaldFate = 'dead'; ['copperscraping', 'kit', 'dvalsymbol'].forEach(function (id) { if (id !== 'copperscraping' || !f.scrapingLifted) C.give(st, id, 1); }); st.silver(40); D.sfx('chest');
    if (!live) { B.card(R.wrap(f8('tvDead')), 420); yield 30; }
  };

  // ================================================================ THOSE BEHIND HIM (QUEUE item 13)
  CP.bladesDue = function (f) { return !!(f && f.torvaldMet && f.torvaldFate && (!f.assassinsMet || f.assassinsCircle) && !f.assassinsFate); };
  CP.restHere = function (B) { return !!(B && B.roam && R.def && HW.isFloor(R.def.key) && CP.bladesDue(B.roam.flags)); };
  // two free squares by the token for them to be standing on, across from each other where the floor lets them
  CP.beside = function (B, u) {
    var t = B.roam.token, out = []; [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, 1], [1, -1], [-1, 1], [-1, 0], [1, 0], [0, -1], [0, 1], [-2, -2], [2, 2], [2, -2], [-2, 2]].forEach(function (d) { var x = t.x + d[0], y = t.y + d[1]; if (out.length < 2 && D.grid.canStand(u, x, y) && !D.grid.occupant(x, y, u) && R.walkRoute(t, [x, y])) out.push([x, y]); });
    return out;
  };
  // how: 'bed' | 'wait' | 'road' | 'dome'. True when the party may lie down after it
  HW.blades = function* (B, how) {
    var f = flagsOf(B), second = !!f.assassinsCircle, hunt = !!f.assassinsHunt, st = C.state(B), R0 = B.roam, t = R0.token, dome = how === 'dome', awake = how === 'road' || dome, spotted = true, w = null, fate = null, asked = {}; if (!CP.bladesDue(f)) return true;
    function arrive() { us = sq.map(function (q, i) { return fig(B, 'blade' + i, 'sectblade_p1', 'A hooded dwarf', q); }); face(B, us); }
    still(B); f.assassinsMet = 1; delete f.assassinsCircle; D.sfx('popup');
    var us = [], sq = awake && !dome ? [[11, Math.max(1, t.y - 9)], [12, Math.max(1, t.y - 9)]] : CP.beside(B, t);
    if (dome) { if (!sq.length) sq = [[t.x + 1, t.y]]; arrive(); B.card(R.wrap([L.domeCome]), 420); yield 30; } // (the Tiny Hut kept them out: stood there as it goes, and nobody caught asleep -- js/fieldai.js, 2026-12-23)
    else if (awake) { arrive(); B.card(R.wrap([L.roadCome]), 420); yield* HW.figWalk(B, us[0], [t.x, t.y], true); yield* HW.figWalk(B, us[1], [t.x, t.y], true); face(B, us); }
    var rec = CP.last = { blades: true, how: how, second: second, hunt: hunt };
    yield* HW.scene(B, { name: second ? 'Two of them, again' : 'Two of them', what: dome ? 'outside the dome' : awake ? 'on the road' : 'in the watch' }, function* (sc) {
      if (!awake) {
        yield sc.narr(f8(second ? 'asBack' : 'asNight'));
        var ps = up(B), pn = function (m) { return 10 + DS.R.skill(m.src, 'Perception', 'wis'); }, k = ps.length < 2 ? 0 : yield sc.askBy({ name: 'The watch', unit: t, side: 'right' }, f8('asWatch'), ps.map(function (m) { return L.watchOf.replace('{name}', m.name).replace('{n}', pn(m)); }));
        w = ps[k] || ps[0]; var roll = 1 + D.rint(20) + CP.STEALTH; spotted = pn(w) >= roll; rec.watch = w.name; if (B.logOnly) B.logOnly(['{g}' + w.name + ' has the watch, passive ' + pn(w) + ' against their Stealth ' + roll + '.{/}']);
        arrive(); yield sc.narr([how === 'wait' ? L.waitCome : R.def.key === HW.LAMP3 ? L.lampCome : null, f8(spotted ? 'asSpotted' : 'asUnseen').join(' ').replace('{name}', w.name)].filter(function (s) { return !!s; }));
      }
      if (hunt) { yield sc.narr([L.huntCome]); fate = 'fight'; return; }
      yield sc.by(WHO.blade, f8('as1'), 'polite');
      var curl = function () { return C.count(st, 'copperscraping') > 0; }, went = f.torvaldFate !== 'dead';
      var ROWS = [['religion', 'THE ETCHING ON THE BLADES (Religion)', 'Religion', 'int', 12], ['insight', 'WHAT THEY ACTUALLY WANT (Insight)', 'Insight', 'wis', 14], ['intimidate', 'THEY ARE TWO. YOU ARE NOT. (Intimidation)', 'Intimidation', 'cha', 16]];
      while (!fate) {
        var a = yield sc.askBy(WHO.blade, f8('asAsk'), ['HE WENT UP', 'HE WENT DOWN', 'NOTHING TO SAY', 'ASK THEM', 'FIGHT'], 'attentive');
        if (a === 3) { yield* CP.asks(B, sc, WHO.blade, f8('asAsk')[0], ROWS, asked, function* (id, ok) { var said = f8('as.' + id + (ok ? 'Yes' : 'No')); yield id === 'intimidate' && ok ? sc.by(WHO.blade, said, 'suspicious') : sc.narr(said); if (id === 'intimidate' && ok) f.assassinsTold = 1; return null; }); continue; }
        if (a === 0 && went) { fate = 'sent'; yield sc.narr(f8('asUp')); break; }
        if (a === 0 || a === 1) { // (a lie either way: up when he never went up, or down)
          if (CP.check(B, 'Deception', 'cha', CP.LIE)) { fate = 'misled'; yield sc.narr(f8('asLie')); break; }
          yield sc.by(WHO.blade, f8('asLieNo'), 'contempt'); fate = 'fight'; spotted = awake; break; // (caught in it, and they move first; on the road everybody has a hand on something already)
        }
        if (a === 2) {
          if (!curl() && f.torvaldFate !== 'dead') { yield sc.by(WHO.blade, f8('asNoBusiness'), 'polite'); fate = second ? 'gone' : 'circle'; yield sc.narr(awake && !dome ? [L.goneRoad] : f8('asGone')); break; }
          yield sc.by(WHO.blade, f8('asCarry'), 'threat'); var b = yield sc.askBy(WHO.blade, f8('asAsk'), curl() ? ['GIVE IT', 'KEEP IT'] : ['STAND YOUR GROUND'], 'threat');
          if (b === 0 && curl()) { C.take(st, 'copperscraping', 1); fate = 'paid'; yield sc.narr(f8('asPaid')); break; }
        }
        fate = 'fight';
      }
      if (fate === 'fight') yield sc.narr(f8('asFight'));
    });
    rec.fate = fate; rec.spotted = spotted;
    if (fate !== 'fight') { gone(B, us); if (fate === 'circle') f.assassinsCircle = 1; else f.assassinsFate = fate; return true; }
    return yield* CP.bladeFight(B, us, !spotted);
  };
  CP.bladeFight = function* (B, us, surprised) {
    var f = flagsOf(B), R0 = B.roam, Gu = D.gulch, st = C.state(B), rec = CP.last || (CP.last = {}), at = us.map(function (u) { return ['assassin', u.x, u.y]; }); gone(B, us); delete f.assassinsHunt;
    var set = { list: at.map(function (q) { return q[0]; }), at: at[0].slice(1), music: 'brokenclock', line: f8('asFight').join(' '),
      place: function (B2, placed) { if (Gu && Gu.placeOn) Gu.placeOn(B2, placed, at, 1); rec.placed = placed.map(function (u) { return u.kind + '@' + u.x + ',' + u.y; }); },
      onSpill: function (B2) { if (!surprised) return; rec.caught = 0; B2.roam.members.forEach(function (u) { if (u.hp > 0) { u.conds.surprised = true; rec.caught++; } }); } }; // (the watch missed them, or the lie did: no turn in the first round, and Assassinate reads it)
    yield* M.inPlace(B, 'hw4blades', set);
    if (R0.mode === 'over' || D.top() !== B) return false;
    rec.out = R0.lastOutcome;
    if (rec.out !== 'won') { R.dropGroups(B); f.assassinsCircle = 1; f.assassinsHunt = 1; B.card(R.wrap([L.lost]), 300); yield 30; return false; }
    f.assassinsFate = 'dead'; C.give(st, 'sectblade', 2); C.give(st, 'wardknot', 1); st.silver(120); D.sfx('chest'); B.card(R.wrap(f8('asDead')), 420); yield 60;
    return true;
  };
  // A BED on the road: they come before it is slept in; and it is slept in after, by whoever can
  var sleep0 = H.sleepOnFloor;
  H.sleepOnFloor = function* (B, o) {
    if (o && o.dome) { yield* sleep0.apply(this, arguments); if (D.top() === B && B.roam.mode === 'walk' && CP.restHere(B)) yield* HW.blades(B, 'dome'); return; } // (a night in the Tiny Hut: they are waiting when it goes)
    if (CP.restHere(B) && !(yield* HW.blades(B, 'bed'))) return; yield* sleep0.apply(this, arguments); };
  // A WAIT that is a rest (js/hours.js H16.waitPlay): they come as it ends
  var short0 = H.shortRestOnFloor, H16 = D.hours;
  H.shortRestOnFloor = function (B) { if (B && B.roam) B.roam.cpRest = 1; return short0.apply(this, arguments); };
  if (H16 && H16.waitPlay) {
    var wait0 = H16.waitPlay;
    H16.waitPlay = function* (B) { if (B && B.roam) B.roam.cpRest = 0; yield* wait0.apply(this, arguments); if (B && B.roam && B.roam.cpRest && B.roam.mode === 'walk' && CP.restHere(B)) yield* HW.blades(B, 'wait'); };
    (H16.BEATS || []).forEach(function (b) { if (b.play === wait0) b.play = H16.waitPlay; });
  }
  // THE ROAD: out of Third Lamp the way they came, south or by the wheel, and not rested yet
  CP.roadDue = function (B, trig) { var f = B.roam && B.roam.flags; return !!(R.def && R.def.key === HW.LAMP3 && CP.bladesDue(f) && !f.assassinsMet && (trig.script === 'hw:back' || trig.id === 'hw3Wheel')); };
  var trigger0 = M.trigger;
  M.trigger = function* (B, trig, at) {
    if (CP.roadDue(B, trig)) { if (trig.script === 'hw:back') M.stepBack(B); yield* HW.blades(B, 'road'); return; }
    yield* trigger0.apply(this, arguments);
  };
  // (and by the wheel when it is the warden asked to spin it: before the silver is paid. Until 2027-01-01 that way went past them)
  var spin0 = HW.wardenSpin;
  HW.wardenSpin = function* (B) { if (CP.roadDue(B, { id: 'hw3Wheel' })) { yield* HW.blades(B, 'road'); return; } yield* spin0.apply(this, arguments); };
  // THE SCENE SIMULATOR'S STAGE (flag copperStage, a test door's alone: deep16/scenes-review.js r-cleric-1223, r-blades-1223): someone standing there to be spoken to, as nobody is in the game
  var T = D.town, STAGE = {}; STAGE[N4.CUT] = { id: 'csCleric', at: [11, 6], sheet: 'torvald_p1', name: 'The cleric' }; STAGE[HW.LAMP3] = { id: 'csBlade', at: [11, 50], sheet: 'sectblade_p1', name: 'A hooded dwarf' };
  Object.keys(STAGE).forEach(function (key) {
    var q = STAGE[key], m0 = HW.MAPX[key], x0 = HW.FLOORX[key];
    HW.MAPX[key] = function (cx) { m0.apply(this, arguments); if (cx.flags.copperStage) cx.npcs = (cx.npcs || []).concat([{ id: q.id, x: q.at[0], y: q.at[1], look: q.id, dir: 'down' }]); };
    HW.FLOORX[key] = function (def) { if (x0) x0.apply(this, arguments); (def.people || []).forEach(function (p) { if (p.id === q.id) p.kind = 'trooper'; }); };
  });
  var people0 = T.people, fire0 = T.fire, staged = function (id) { var q = R.def && STAGE[R.def.key]; return q && q.id === id ? q : null; };
  T.people = function (B) { people0.apply(this, arguments); B.units.forEach(function (u) { var q = staged(u.npc); if (q) { u.sheet = q.sheet; u.name = q.name; if (D.spr && D.spr.prefetch) D.spr.prefetch([q.sheet]); } }); };
  T.fire = function* (B, trig) {
    var q = trig.town === 'talk' && staged(trig.npc); if (!q) { yield* fire0.apply(this, arguments); return; }
    gone(B, B.units.filter(function (u) { return u.npc === q.id; })); if (q.id === 'csCleric') yield* HW.cleric(B); else yield* HW.blades(B, 'road');
  };
})();
