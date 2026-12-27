/* DEEP16 -- THE SKYLIGHTS, ON THE CLOCK (2026-12-23, the skylights seat on the road to Deepholm's door; cloud-notes/road-to-deepholm/PLAN.md "The Skylights on the road", QUEUE item 25).
   RULED 12-23, Griz: "Skylights is on a clock trigger so we have to be ready for it to happen any time pyro with party. Happens without runner if pyro not with them on happen clock".
   The day is his 11-18 pencil ("Day 12 feels right"); the hour is a lean: SC.CLOCK, one constant, THE WORLD's clock (js/world.js W.tAt). The fight is data/fights.js `edifice`, called and never touched.
     THE KING WITH THEM  on any floor, or waiting at the mouth of the General's Cut with the four inside: the fight is at the hour, so the runner comes before it, by the road: the hour, less
                         half an hour for the climb, less the road's own hours from that floor to the nearest lamp whose wheel answers (SC.callAt). 15:30 at a lamp, 10:30 at the north
                         cut. The save is offered; they walk back to that lamp (one card, nothing met: the runner's own way was clear), up by its wheel, the fight, and the same way back.
                         The wheels are rune-work, laid at the lamps and in the treasury: nobody draws one on the road (the briefing seat, 12-23). The floor is held under all of it: a
                         captain pinned is still pinned. Spent slots stay spent. Only the king and the four fight; whoever else walks with them waits where they are, but for Halldor and
                         the wounded on their way home: the relief takes the litters on, and the party comes down to them at Second Lamp. Come on late (a game from before this, past the
                         day) the giants are a day that can still be reached: flags.skyDay
     NO KING             no runner. In Silverton or Sólskaft at the hour, or within SC.GRACE of it: asked, and theirs to run to. Anywhere else, or if they stay: it was fought without them,
                         the glass held at a cost (SC.away), and the first who would know says so, once: Silverton's street, a Sólskaft floor, a lamp's warden, Dagny at the door
     LOST                the game over, and the save (js/house.js H.lost); the king's fall the same (the fight's own kingFalls)
   HOW THE HOUR IS KEPT. A floor's clock moves by M.pass (a march, a fight's quarter hour), M.clockOn (a WAIT, an hour's rest) and H.sleepOnFloor (a bed), and each can jump the hour. A march is
   cut where the runner would meet them, reckoned between the floor they left and the one they are bound for (SC.cutAt): walking away from the lamp he comes sooner, walking toward it he
   is met at the lamp; the rest of the march is walked after. A WAIT stops at his hour. A bed is not lain down in till it is over. What is left (an hour's rest, a talk in town) runs past by
   an hour at most, and the floor's next idle beat has it (js/hours.js H16.BEATS). THE WORLD's own walk is not a floor: the king is not on it.
   TALMOK goes out to it whoever is there (js/battle.js Battle.allyRecord, flags.allies.edifice): fallen, he is off the Hex's floor and its card, and Korvin says so; alive, Korvin says that.
   THE HOLIDAY BUILD (RULED 12-23, Griz: "Good point, let's put it after the wounded guy before they clear den?"; "Just for this holiday build, we can revise once I'm back in the home office"):
   one switch, SC.CLOCK.when. 'home': the giants come once Halldor is home and before the nest, whatever the day -- at the waking from the party's first long rest in Sólskaft. Till they
   have slept there he does not get up and does not ask (the fight measured, 12-23: rested at 7 it is won about four times in five, and worn, as they come home with him, never). The king is at his
   doors, so there is no runner: the bells, and Ketil (SC.homeDue, below). Halldor is up after it.
   'day': day 12 and everything above, as it was. (A game already past his petition with the glass not yet come for keeps the day: it is owed the fight, and is past this one's place for it.)
   Doors: &skycall on a floor's address (&guest=pyro: with the king), &skycall=away: the word of it after. */
'use strict';
(function () {
  var D = window.D16, DS = window.DS, M = D.mines, HW = D.highway, R = D.roam, T = D.town, SK = D.solskaft, W = D.world, H = D.house, H16 = D.hours, HX = D.hex, GC = D.generalCut;
  if (!HW || !HW.LAMPS || !HW.WHO || !M || !R || !T || !SK || !W || !H || !H16 || !H16.BEATS) return;
  var SC = HW.SKYCALL = { CLOCK: { when: 'home', day: 12, hour: 16 }, LATE: 18, GRACE: 1, UP: 0.5, FIGHT: 0.25, ARM: 1, last: null };
  var L = SC.L = { // (the seat's drafts, RULED 09-24 the drafts stand: invented.json skycall-*-1223)
    see: 'Boots, running, and a lamp swinging with them. Nobody runs on this road.',
    seeCut: 'A light comes in after you from the road, fast, and a dwarf\'s voice with it, saying your names one after another.',
    run: '"Sire." He has to stop and hold his knees. "Giants, seen at first light on Silverton\'s north road. Two, and trolls at their heels. They\'ve not looked at a farm. They\'re looking at the glass."',
    runRoad: '"Ingrith\'s worked it out on the slate. They\'ll be under it by four. She\'s having the wheel at {lamp} kept turning, and she says that\'s time enough, if nobody spends it talking."',
    runLamp: '"Ingrith\'s worked it out on the slate. They\'ll be under it by four. The wheel\'s turning now, and she says that\'s time enough, if nobody spends it talking."',
    runHome: '"They\'re past the last farm, sire. They\'re in the street."',
    runCut: ['"Giants at the Edifice. Two, and trolls. They\'re going for the skylights." He gets it out in one breath. "The king\'s at the mouth of this hole, on his feet, with a mace in each hand. He says now."'],
    king: '"That glass is over the Sunshaft." Pyro says it quite quietly. "Everyone I left at home is under it."',
    kingAsk: '"I came down here to see what you were worth on my road. I\'ll see it on my doorstep. With me."',
    pinned: 'He looks north, once, up the road. "My captain\'s kept that neck without me this long." He is not saying it to you.',
    relief: '"There\'s eight of the relief behind me on the road, Captain, and they\'ve empty hands. They\'ll have you all at Second Lamp by four."',
    escort: '"Go," says Halldor. "I can count seals without you."',
    others: 'The rest of them close up in the road behind you with their backs together. They\'ll be here.',
    save: 'Write it down first? There is no walking away from this one.',
    road: '{n} back down the road to {lamp}, at a pace nobody calls out loud. Nothing comes out of the dark to argue. The wheel is up and turning when you get there.',
    wheel: 'The lamp\'s wheel is up and turning, and nobody writes anything in the ledger.',
    bell: ['The bells start at the wrong hour, and they don\'t stop at the count. Doors bang the length of Fountain Street. People are running south, and looking back, and up.', '"Giants! On the north road! They\'re going for the Edifice!"'],
    shout: ['A trooper goes through at a run, shouting it in at every door he passes.', '"Giants on the north road! They want the glass! The king\'s at the vault doors. Anyone with a blade!"'],
    wake: ['You wake to bells, at the wrong hour for them, and feet going by outside at a run. The door opens without a knock.', '"Giants, on the north road." Ketil has come down from the vault doors to say it himself. "Trolls at their heels. It\'s the glass they want. The king\'s out there now, with both his maces in his hands."'],
    arm: '"Then be quick." Ketil already has his back to you. "They\'re at the last farm but one. You\'ve an hour, and I\'ll be at the doors with him."',
    armed: 'The bells again, all of them at once.',
    up: 'There is a trooper looking for you, with a helm under one arm. "The captain\'s up. Nobody told him he could be. He\'s in the yard, by the highway gate, and he\'d like a word."',
    halldorLay: '"Bells, and then the glass." Halldor has his weight on the good leg. "I lay on that floor and listened to you do my work. I had one boot on when it stopped."',
    halldorBed: '"You\'ve slept less than I have," says Halldor, "and I\'ve been on a floor." He tips his head at the falls. "There\'s a bunk made up in the east barracks. I\'ll not ask you a thing till you\'ve been in it."',
    halldorStay: '"I lay and listened to it," says Halldor. "So did you, I\'m told." He does not make anything more of it.',
    ask: 'The king will be first out of the vault doors. There is room beside him.',
    intro: 'Giants on Silverton\'s north road, trolls at their heels, and they have not come for the street. The king is at the vault doors with both maces out, and he does not ask what kept you.',
    won: 'Fountain Street is full of people looking up. The glass is whole.',
    wonCracked: 'Fountain Street is full of people looking up. One pane is starred from corner to corner, and somebody has already gone for boards. The glass held.',
    raised: 'You come round on the stones of Fountain Street with a dwarf\'s knee under your head. It is finished. It was finished without you, and nobody says so.',
    arm2: '"It\'s good glass. It\'ll not see the hour out if there\'s a giant of either sort up there with a stone in its hand."',
    fell: 'They have laid Talmok\'s axe along him, and nobody from the Hex has said a word yet.',
    lives: 'Talmok is sitting on the rim of a fountain having his arm wrapped, and complaining about the water.',
    after: '"They\'d no interest in the town. Somebody pointed them at my roof." Pyro looks up the north road for a while. "That wants thinking about. Not today."',
    afterRoad: '"Ingrith has the wheel going. We left something half done down there."',
    afterPinned: '"Now," he says, already walking. "My captain."',
    afterHand: '"You came out of those doors beside me, and nobody had sent for you. I\'ll remember which way round that was."',
    back: ['The treasury\'s wheel, and a lamp\'s, and you are standing where you stood.', 'The treasury\'s wheel, {lamp}\'s, and then the made road at the king\'s pace, {n}, to where you left it.', 'The treasury\'s wheel, and Second Lamp\'s. The relief came in ahead of you: two litters on the bay floor, and Halldor on his feet beside them, counting.'],
    stay: 'You stay where you are. It goes on a good while. Twice the glass rings like a struck bowl, and both times everything stops to listen. Then it is quiet.',
    left: 'You are well clear of it before the end. Behind you the glass rings twice, like a struck bowl, and does not break.',
    leftKing: 'The king comes back down to you a good while after. There is troll on him to the elbows. He does not say anything about it, and that is worse.',
    toldTown: ['"Giants, two of them, and trolls. Down the north road and straight up the front of the Edifice, after the skylights. The king came out and stood in the street. The glass held. There\'s one pane boarded over."',
      '"Two of the garrison are dead. And Talmok, from the Hex. Nobody sent for him. He heard it, and he got his axe."'],
    toldHalls: ['"Giants at the skylights, and trolls. They got the one pane. There\'s a board on it. The rest held, and the king was under it the whole time."',
      '"We\'ve two of ours to bury. And the big man from the Hex, Talmok, who was out in that street before we were. The king had his name written down."'],
    toldLamp: ['"Word came down by the wheel. Giants and trolls at the Edifice, after the skylights. The king held the street. The glass held too, all but a pane."',
      '"Two of the garrison dead, and a man out of the Hex by the name of Talmok, who had no call to be there at all. You\'d have been some use. I\'m not saying it to be cruel."'],
    kingAway: ['"You\'ll have heard. Giants, up the front of my house. I\'d have sent for you, if anybody had known which road you were on."', '"The board comes off when there\'s glass to put there. The other two I can\'t mend."'],
    korvinFell: '"Talmok\'s off the card." Korvin has not wiped the name. "Never once brought that axe onto my sand. He took it out there. The slate\'s a name shorter, and I\'m in no hurry about it."',
    korvinLives: '"Talmok fought giants in the street, for nothing. I\'ve told him what I think of that as a business. He\'s back on the card."'
  };
  Object.assign(HW.WHO, { skrunner: { name: 'A runner of the garrison', sheet: 'pt_dwarf', side: 'right', row: 'trooper' }, skwatch: { name: 'A trooper of the gate watch', sheet: 'pt_dwarf', side: 'right', row: 'gatewatch' }, sktown: { name: 'A woman of the street', sheet: 'pt_genwoman', side: 'right' }, skketil: { name: 'Ketil', sheet: 'pt_ketil', side: 'right' } });

  // ---------------------------------------------------------------- when, and who is where
  var house = function () { return !!(R.house() && H.playing); };
  // the switch: which of the two this game keeps ('home' | 'day'), and the holiday build's moment: Halldor home, his petition not yet answered
  SC.when = function (f) { return SC.CLOCK.when === 'home' && !(f && f.petition) ? 'home' : 'day'; };
  SC.homeDue = function (f) { return !!(f && SC.when(f) === 'home' && f.captainHome && !SC.settled(f)); };
  SC.holds = function (f) { return house() && SC.homeDue(f); }; // (js/petition.js: Halldor kept down till it is over -- in a game; a test door keeps no day, and he is up by a night there as ever)
  SC.at = function (f) { return SC.when(f) === 'home' ? Infinity : W.tAt((f && f.skyDay) || SC.CLOCK.day, SC.CLOCK.hour); };
  SC.door = function () { var m = !house() && /[?&]skycall(?:=([a-z]+))?/.exec(R.q || ''); return m ? m[1] || 'now' : null; }; // (a test door keeps no day: only its own word calls it)
  SC.now = function () { var S = W.state && W.state(); return house() && S && S.t != null ? S.t : null; };
  // what is being played, and the march under way, each held with the floor it is on: left for the title half way (the script dropped, nothing after it run) it is nobody's, and a load is called again
  var live = function (x) { return !!(x && D.scenes.indexOf(x.B) >= 0); };
  SC.playing = function () { return live(SC.busy); };
  SC.bound = function () { return live(SC.to) ? SC.to.key : null; };
  SC.settled = function (f) { return !!(f.skylightsWon || f.skylightsAway); };
  SC.inCut = function (f) { var k = R.def && R.def.key; return !!(f.pyroWaits && GC && (k === GC.CUT || k === GC.BRIDGE || k === HW.LEG3)); }; // (he waits on the road at its mouth: js/highway3.js)
  SC.king = function (B) { var f = B.roam.flags; return HW.kingWalks(B) || SC.inCut(f) || !!(f.pyroAtThird && R.def && R.def.key === HW.LAMP3); };
  SC.town = function (B) { var d = R.def, o = B.townAway; return !!d && (d.key === 'silverton' || !!d.hexIn || !!(d.room && o && o.def && o.def.key === 'silverton')); };
  SC.halls = function () { return !!(R.def && SK.isFloor(R.def.key)); };
  SC.callable = function (B) { return SC.king(B) || SC.town(B) || SC.halls(); };
  // his moment on the floor they stand on: the fight's hour less the climb and the road back to a lamp. In the halls or the town he is a street away: the hour itself
  SC.home = function (B) { return SC.town(B) || SC.halls(); };
  SC.road = function (B, key) { return SC.home(B) ? { h: 0, n: 0 } : SC.backHours(key || R.def.key, B.roam.flags); };
  SC.callAt = function (B) { var f = B.roam.flags; return SC.at(f) - (SC.king(B) && !SC.home(B) ? SC.UP + SC.road(B).h : 0); };
  SC.late = function (B) { // (the king with them and the day gone by, or too late in it to be there by SC.LATE: the giants are the next day that can be)
    var f = B.roam.flags, t = SC.now(); if (t == null || SC.when(f) === 'home' || !SC.king(B) || SC.settled(f)) return; var need = t + (SC.home(B) ? 0 : SC.UP + SC.road(B).h), day = W.dayAt(SC.at(f));
    while (need > W.tAt(day, SC.LATE) + 1e-6) day++; if (day !== W.dayAt(SC.at(f))) f.skyDay = day;
  };
  // the hours from now to the call, where a jump of `hrs` would pass it with the party somewhere it can find them; else null. SC.to: the floor a march is bound for
  SC.cutAt = function (B, hrs) {
    if (!B || !B.roam || !R.def || !house() || SC.playing() || SC.settled(B.roam.flags)) return null; var t = SC.now(); if (t == null || !SC.callable(B)) return null; SC.late(B);
    var left = SC.callAt(B) - t, a, b, k = 1; if (left < 1e-6) return null;
    var to = SC.bound(); if (to && SC.king(B) && !SC.home(B)) { a = SC.road(B).h; b = SC.road(B, to).h; k = 1 + (b - a) / hrs; if (k < 1e-6) return null; }
    var d = left / k; if (hrs <= d + 1e-6) return null; SC.on = to && a != null ? a + (b - a) * d / hrs : null; return d;
  };
  // who says it to them, if they were not there: { who, lines } or null
  SC.teller = function (B) {
    var k = R.def && R.def.key, here = function (id) { return B.units.some(function (u) { return u.npc === id; }); };
    if (k === 'silverton' && !R.def.room) return { who: HW.WHO.sktown, lines: L.toldTown }; if (SC.halls()) return { who: HW.WHO.skwatch, lines: L.toldHalls };
    if (k === HW.DOOR) return { who: HW.WHO.dagny, lines: L.toldLamp }; // (at her window, always)
    for (var n in HW.LAMPS) { var lp = HW.LAMPS[n]; if (lp.key === k) return here(lp.npc) && HW.WHO[lp.npc] ? { who: HW.WHO[lp.npc], lines: L.toldLamp } : null; } return null;
  };
  SC.kind = function (B) { // (what this floor's idle beat owes: 'runner' | 'bell' | 'tell' | null)
    var R0 = B && B.roam, f = R0 && R0.flags; if (!f || !R.def || SC.bound() || SC.playing() || R0.mode !== 'walk' || R.walking(R0) || R.tracking(R0).length || D.top() !== B) return null;
    if (!SC.settled(f)) {
      var dr = SC.door(), t = SC.now(); if (dr === 'away') SC.away(f); else if (dr) return SC.king(B) ? 'runner' : SC.callable(B) ? 'bell' : null;
      else if (SC.when(f) === 'home') return f.skyDue && SC.homeDue(f) && SC.halls() && !(f.skyArm && t != null && t < f.skyArm - 1e-6) ? 'bell' : null;
      else { if (t == null || t < SC.at(f) - 12) return null; SC.late(B); if (t < SC.callAt(B) - 1e-6) return null; if (SC.king(B)) return 'runner'; if (t <= SC.at(f) + SC.GRACE + 1e-6) return SC.callable(B) ? 'bell' : null; SC.away(f); }
    }
    return f.skylightsAway && !f.skylightsTold && SC.teller(B) ? 'tell' : null;
  };
  // fought without them: the glass held; Talmok, two of the garrison, a pane (PLAN's lean; his fall is RULED 11-19). The record is the fight's own (js/battle.js Battle.allyRecord)
  SC.away = function (f) {
    f.skylightsAway = 1; f.talmokFell = 1; f.skyGlass = 'boarded'; var out = { talmok: 0, bs2: 0, tr3: 0, tr4: 0 }, rec = { fight: 'edifice', result: 'away', round: 0, sent: {}, groups: {} };
    ((D.fight('edifice') || {}).allies || []).forEach(function (a) { var s = rec.sent[a.id] = { kind: a.kind, name: a.name || (D.FOES[a.kind] || {}).name || a.kind, group: a.group || a.id, came: true, out: !(a.id in out), hp: a.id in out ? 0 : null }, g = rec.groups[s.group] = rec.groups[s.group] || { sent: 0, came: 0, out: 0 }; g.sent++; g.came++; if (s.out) g.out++; });
    (f.allies = f.allies || {}).edifice = rec; if (H.trail) H.trail('beat', 'the Skylights, fought without them');
  };

  // ---------------------------------------------------------------- the way up, and back
  SC.lampHere = function () { for (var n in HW.LAMPS) if (HW.LAMPS[n].key === (R.def && R.def.key)) return +n; return 0; };
  SC.backHours = function (key, f) { // ({ h, n }: the road's hours from `key` to the nearest lamp whose wheel answers, over HW.NEXT's own marches, and which)
    var ends = Object.keys(HW.LAMPS).filter(function (n) { var p = HW.LAMPS[n]; return +n <= 3 && (+n === 1 || f[p.reached]) && (!p.open || p.open(f)); }).map(function (n) { return HW.LAMPS[n].key; }), d = {}, done = {}, k = key; d[key] = 0;
    if (GC && key === GC.BRIDGE) { d = {}; k = GC.CUT; d[k] = 0.1; }
    while (k) {
      if (ends.indexOf(k) >= 0) return { h: d[k], n: +Object.keys(HW.LAMPS).filter(function (n) { return HW.LAMPS[n].key === k; })[0] }; done[k] = 1; var nx = HW.NEXT[k] || {};
      Object.keys(nx).forEach(function (s) { var e = nx[s]; if (e && e.key && !done[e.key] && (d[e.key] == null || d[k] + (e.hours || 2) < d[e.key])) d[e.key] = d[k] + (e.hours || 2); });
      k = Object.keys(d).filter(function (q) { return !done[q]; }).sort(function (a, b) { return d[a] - d[b]; })[0];
    }
    return { h: 2, n: 1 };
  };
  SC.lampName = function (n) { return ['', 'First Lamp', 'Second Lamp', 'Third Lamp'][n] || 'the lamp'; };
  SC.said = function (h) { var n = Math.round(h); return h < 0.75 ? 'half an hour' : n === 1 ? 'an hour' : ['', '', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n] + ' hours'; };
  SC.scene = function* (B, what, fn) { // (js/highway.js HW.scene, which names a floor it does not know "The Highway")
    var def = R.def, C = D.counter; if (HW.sceneRun || HW.isFloor(def.key)) return yield* HW.scene(B, what, fn);
    var res = {}, sc = new C.Counter(B, { id: 'hwscene', name: what.name, place: SC.town(B) ? 'Silverton' : def.name || 'Sólskaft', what: what.what || '', room: true, open: true, bg: HW.shot(B), script: function (s) { return fn(s, res); } });
    HW.sceneLast = sc; D.push(sc); while (!sc.done) yield 1; return res;
  };
  // the runner seen: a trooper in from the farthest square of a short run, to beside them; null where there is no room for one
  SC.runner = function* (B) {
    var t = B.roam.token, fl = R.flood(t, [t.x, t.y], 11), far = Object.keys(fl).filter(function (k) { return fl[k] > 3; }).sort(function (a, b) { return fl[b] - fl[a]; }).map(function (k) { return k.split(',').map(Number); }), best = null;
    for (var i = 0, tried = 0; i < far.length && !best && tried < 24; i++) { var q = far[i]; if (B.units.some(function (u) { return u.x === q[0] && u.y === q[1]; })) continue; tried++; if (R.walkRoute(t, q)) best = q; } // (the flood goes through people, the walk does not)
    if (!best) return null;
    var u = B.makeFoe({ id: 'skrunner', kind: 'trooper', at: best, side: 'party', ally: true }); u.name = 'A runner of the garrison'; u.look = true; u.npc = 'skrunner'; u.bystander = true; u.noArea = true; u.attacks = {}; u.hp = u.maxhp = 4; u.sheet = 'trooper_p1'; u.anim = 'idle'; u.animT = B.t;
    B.units.push(u); D.grid.setup(B.map, B.units); B.cache = null; if (D.spr && D.spr.prefetch) D.spr.prefetch(['trooper_p1']);
    SC.ran = yield* HW.figWalk(B, u, [t.x, t.y], true); u.facing = D.spr.facingFor(t.x - u.x, t.y - u.y); B.focus(t); return u;
  };
  SC.wheelUp = function* (B) { // (the lamp's own wheel, up and turning)
    var c = B.map && B.map.def && B.map.def.circle; if (!c) return; B.focus({ x: c.at[0], y: c.at[1], size: 1 }); SC.woke = yield* HW.wheelWake(B, { turns: 1, T: 1.8 }); yield 20; B.focus(B.roam.token);
  };

  // ---------------------------------------------------------------- THE FIGHT, pulled in over the floor (js/roam.js R.pullIn, as a floor's field fights are): 'won' | 'lost' | 'escaped' | 'out'
  SC.fight = function* (B, hand) {
    var R0 = B.roam, all = R0.members.slice(), F = D.fight('edifice'), fb = null, was = {}, stay = all.filter(function (u) { return u.src && u.src.guest && (u.src.key || u.src.id) !== 'pyro'; });
    if (hand) F = Object.assign({}, F, { intro: L.intro });
    all.forEach(function (u) { was[u.id] = { hp: u.hp, slots: (u.slots || []).slice(), feats: JSON.parse(JSON.stringify(u.feats || {})), conds: R.lasting(u.conds), torch: u.torch ? JSON.parse(JSON.stringify(u.torch)) : null }; });
    var enter = function (b) { // (the party is held behind the vault doors till its round, js/battle.js Battle.offstage, so R.pullIn's own hand-over does not find it: done here, the same)
      fb = b; var ours = (b.arriving && b.arriving.ours) || [], watch = /[?&]watch\b/.test(R.q || '') || (B.o && B.o.watch);
      ours.forEach(function (u) { var h = was[u.id]; if (watch) { u.guest = true; u.classAI = true; } if (!h) return; u.hp = Math.min(u.maxhp, h.hp); if (u.hp <= 0) u.ko = true; u.slots = h.slots.slice(); u.feats = JSON.parse(JSON.stringify(h.feats)); Object.assign(u.conds, h.conds); if (h.torch) u.torch = JSON.parse(JSON.stringify(h.torch)); else delete u.torch; D.light.regrip(u); });
      // (won with all four of them down -- the king and the garrison finished it: it is won, and they are got up at 1 once the pay is told, which is nobody's of theirs. Till 12-23 the way back read
      // an empty street, "The party has fallen", and the title)
      SC.raised = false; var od = b.o.onDone; if (od) b.o.onDone = function (r) { var four = ours.filter(function (u) { return !(u.src && (u.src.guest || (u.src.key || u.src.id) === 'pyro')); }); if (r === 'won' && four.length && !four.some(function (u) { return u.hp > 0 && !u.dead; })) { SC.raised = true; four.forEach(function (u) { u.hp = 1; u.ko = false; u.dead = false; if (u.src) { u.src.ko = false; u.src.dead = false; } }); } return od.apply(this, arguments); };
      b.canSwap = false; b.storyCard = R.wrap([b.intro || F.intro]);
      if (SC.onFight) SC.onFight(b);
    };
    var lv = ((all[0] || {}).src || {}).lvl, rec = house() ? { fight: 'edifice', name: 'The Skylights', level: lv, simple: false } : null;
    R0.members = all.filter(function (u) { return stay.indexOf(u) < 0; }); R.party0.backTo = 'what you left'; R.party0.straightBack = true;
    try { yield* R.pullIn(B, 'field', { id: 'field', field: { F: F, simple: false, back: function () { return []; }, enter: enter, record: rec, ends: function (d) { return d === 'lost'; } } }, [R0.token.x, R0.token.y]); }
    finally { R0.members = all; delete R.party0.backTo; delete R.party0.straightBack; }
    var got = fb && fb.from && fb.from.data && fb.from.data.flags && fb.from.data.flags.allies; if (got && got.edifice) (R0.flags.allies = R0.flags.allies || {}).edifice = got.edifice;
    var sky = fb && fb.skylight; SC.glass = sky && sky.hp < sky.maxhp ? 'cracked' : 'whole';
    return R0.pulled;
  };
  SC.lost = function* (B) { // (the end of it: nothing of this floor goes on)
    B.roam.mode = 'over'; if (house()) H.lost(); else B.card(['{r}THE GLASS IS BROKEN.{/}  R to walk the floor again.'], 100000); while (true) yield 1;
  };

  // ---------------------------------------------------------------- THE CALL
  SC.play = function* (B, kind) {
    var R0 = B.roam, f = R0.flags, t = R0.token, hand = kind === 'bell', cut = !hand && !HW.kingWalks(B) && SC.inCut(f), lamp = hand ? 0 : SC.lampHere(), pinned = !!(f.heardPinned && !f.captainFound), escort = !!(M.hasGuest(B, 'halldor') && HW.escortDue(f)), at = SC.at(f), run = null, go = true, home = hand && SC.homeDue(f);
    var rd = hand ? { h: 0, n: 0 } : SC.road(B), nm = SC.lampName(rd.n), told = function (l) { return l.replace('{lamp}', nm).replace('{n}', SC.said(rd.h).replace(/^./, function (c) { return c.toUpperCase(); })); }; if (SC.on != null) rd.h = SC.on; SC.on = null;
    var others = R0.members.filter(function (u) { return u.src && u.src.guest && (u.src.key || u.src.id) !== 'pyro'; });
    if (SC.playing()) return; SC.busy = { B: B }; SC.last = { kind: kind, at: R.def.key, cut: cut, lamp: lamp, t: SC.now(), back: rd.h, to: rd.n };
    try {
      R0.path = null; t.anim = 'idle'; t.animT = B.t; D.sfx('encounter');
      if (!hand) run = yield* SC.runner(B);
      var r = yield* SC.scene(B, hand ? { name: SC.halls() ? 'Sólskaft' : 'Fountain Street', what: 'the alarm' } : { name: 'A runner of the garrison', what: cut ? 'from the road' : 'out of breath' }, function* (sc, res) {
        if (hand && home) { var lh = L.wake; if (f.skyArm) { yield sc.narr([L.armed]); res.go = (yield sc.ask([L.ask], ['RUN TO IT', 'STAY'])) === 0; return; }
          yield sc.narr([lh[0]]); yield sc.by(HW.WHO.skketil, [lh[1]], 'stern'); var hw = yield sc.ask([L.ask], ['RUN TO IT', 'ARM FIRST', 'STAY']); res.go = hw === 0; res.arm = hw === 1; if (hw !== 2) yield sc.by(HW.WHO.skketil, [L.arm2], 'dry'); if (res.arm) yield sc.by(HW.WHO.skketil, [L.arm], 'stern'); return; }
        if (hand) { var ls = SC.halls() ? L.shout : L.bell; yield sc.narr([ls[0]]); yield sc.by(SC.halls() ? HW.WHO.skwatch : HW.WHO.sktown, [ls[1]], SC.halls() ? 'gatewatch' : 'attentive'); res.go = (yield sc.ask([L.ask], ['RUN TO IT', 'STAY'])) === 0; return; }
        yield sc.narr([cut ? L.seeCut : L.see]); res.go = true;
        if (cut) { yield sc.by(HW.WHO.skrunner, L.runCut, 'trooper'); return; }
        yield sc.by(HW.WHO.skrunner, [L.run], 'trooper'); yield sc.by(HW.WHO.pyro, [L.king], 'grave'); yield sc.by(HW.WHO.skrunner, [SC.home(B) ? L.runHome : lamp ? L.runLamp : told(L.runRoad)], 'trooper');
        if (pinned) yield sc.narr([L.pinned]);
        if (escort) { yield sc.by(HW.WHO.skrunner, [L.relief], 'trooper'); yield sc.by(HW.WHO.halldor, [L.escort], 'grim'); } else if (others.length) yield sc.narr([L.others]);
        yield sc.by(HW.WHO.pyro, [L.kingAsk], 'stern');
      });
      if (r.arm) { f.skyArm = (SC.now() || 0) + SC.ARM; return; } // (the bells wait on them: SC.kind, and the vault doors)
      go = r.go !== false; if (home) delete f.skyArm; // (so the save about to be offered, loaded after a loss, has the whole choice again)
      if (go && house() && (R.def.save !== false || HW.isFloor(R.def.key))) { // (the save, RULED 10-05: a load stands them here with the hour come, and the runner comes again)
        var a = yield { prompt: { who: t, title: 'THE SKYLIGHTS', lines: R.wrap([L.save]), opts: [{ label: 'SAVE', value: 1 }, { label: 'GO', value: 0 }] } };
        if (a === 1) yield* R.save(B);
      }
      if (go) {
        if (!hand && !SC.home(B)) {
          B.card(R.wrap([lamp ? L.wheel : told(L.road)]), 300); if (lamp) yield* SC.wheelUp(B); else yield 90;
          var t0 = SC.now(); M.clockOn(B, Math.max(SC.UP + rd.h, t0 == null ? 0 : at - t0)); // (there by the hour, and at the vault doors till it comes)
        }
        SC.last.fought = SC.now();
        var res = SC.last.res = yield* SC.fight(B, hand); if (res === 'lost') yield* SC.lost(B);
        if (run) { B.units = B.units.filter(function (u) { return u !== run; }); D.grid.setup(B.map, B.units); B.cache = null; run = null; }
        M.clockOn(B, SC.FIGHT);
        if (res === 'won') { f.skylightsWon = 1; f.skyGlass = SC.glass || 'whole'; if (SC.fallen(f)) f.talmokFell = 1; } else SC.away(f);
        yield* SC.scene(B, { name: 'Pyro', what: 'on Fountain Street' }, function* (sc) {
          if (res !== 'won') { yield sc.narr([L.left]); if (!hand) yield sc.narr([L.leftKing]); return; }
          if (SC.raised) yield sc.narr([L.raised]); yield sc.narr([f.skyGlass === 'cracked' ? L.wonCracked : L.won, f.talmokFell ? L.fell : L.lives]); yield sc.by(HW.WHO.pyro, [L.after], 'grave'); yield sc.by(HW.WHO.pyro, [hand || SC.home(B) ? L.afterHand : pinned ? L.afterPinned : L.afterRoad], hand ? 'welcoming' : 'stern');
        });
        if (!hand) f.skylightsTold = 1;
        if (H.trail) H.trail('beat', 'the Skylights: ' + res);
        if (!hand && escort) { // (the litters went on with the relief: they are all at Second Lamp, and the bay counts them in: js/pinned.js HW.bringHome)
          f.reliefSeen = 1; SC.last.back = 0; SC.busy = null; yield* M.go(B, HW.LAMP2, [31, 20], [-1, 0], [L.back[2]], null, { quiet: true }); return;
        }
        if (!hand && !SC.home(B)) { if (rd.h) M.clockOn(B, rd.h); B.card(R.wrap([rd.h ? L.back[1].replace('{lamp}', nm).replace('{n}', SC.said(rd.h)) : L.back[0]]), 300); }
        var ln = M.lightNow(B); if (ln) B.card(R.wrap([ln]), 240);
      } else { SC.away(f); M.clockOn(B, SC.FIGHT); B.card(R.wrap([L.stay]), 420); yield 60; }
      if (home) { SC.busy = null; yield* SC.captainUp(B); }
    } finally { if (run) { B.units = B.units.filter(function (u) { return u !== run; }); D.grid.setup(B.map, B.units); B.cache = null; } SC.busy = null; }
  };
  // Halldor on his feet once it is over (js/petition.js holds the morning's word of him till then), the floor laid again: his pallet empty, or the yard filled
  SC.captainUp = function* (B) {
    var f = B.roam.flags, t = B.roam.token, k = R.def && R.def.key; f.halldorUp = 1; if (k !== SK.GARRISON && k !== SK.CART) { B.card(R.wrap([L.up]), 420); yield 40; return; }
    yield* M.go(B, k, [t.x, t.y], B.roam.fw || [0, 1], [L.up], null, { quiet: true });
  };
  SC.fallen = function (f) { var s = (((f.allies || {}).edifice || {}).sent || {}).talmok; return !!(s && s.came && !s.out); };
  SC.tell = function* (B) {
    var w = SC.teller(B), f = B.roam.flags; if (!w) return; f.skylightsTold = 1; D.sfx('popup'); B.roam.path = null;
    yield* SC.scene(B, { name: w.who.name, what: 'the news' }, function* (sc) { yield sc.by(w.who, [w.lines[0]], w.who.row || 'grave'); yield sc.by(w.who, [w.lines[1]], w.who.row || 'grave'); });
  };
  SC.beat = function* (B) { var k = SC.kind(B); if (k === 'tell') yield* SC.tell(B); else if (k) yield* SC.play(B, k); };
  // (for js/afterraid.js, which gives way to both: his runner about to come on this floor, within the hour; and fought without them, till the king has said his piece)
  HW.skyRunnerDue = function (B) { var f = B && B.roam && B.roam.flags, t = SC.now(); return !!(f && R.def && !SC.settled(f) && t != null && SC.king(B) && t >= SC.callAt(B) - 1); };
  HW.skyFoughtWithout = function (f) { return !!(f && f.skylightsAway && !f.skylightsKing); };
  H16.BEATS.unshift({ due: function (B) { return !!SC.kind(B); }, play: SC.beat });

  // ---------------------------------------------------------------- the clock's jumps, cut at the hour
  var pass0 = M.pass, sleep0 = H.sleepOnFloor, hours0 = H16.waitHours;
  M.pass = function* (B, hrs) {
    var d = SC.cutAt(B, hrs); if (d == null) { yield* pass0.apply(this, arguments); return; }
    yield* pass0.call(this, B, d); yield* SC.play(B, SC.king(B) ? 'runner' : 'bell'); if (D.top() !== B) return; yield* pass0.call(this, B, hrs - d);
  };
  // (a march knows where it is bound; so does the relief's column)
  var march0 = HW.march, relief0 = HW.relief;
  HW.march = function* (B, key, side) { var nx = (HW.NEXT[key] || {})[side]; SC.to = nx ? { B: B, key: nx.key } : null; try { yield* march0.apply(this, arguments); } finally { SC.to = null; } };
  if (relief0) HW.relief = function* (B) { SC.to = { B: B, key: HW.LAMP2 }; try { yield* relief0.apply(this, arguments); } finally { SC.to = null; } };
  H16.waitHours = function (a, h) { var n = hours0.apply(this, arguments), B = D.battle, d = a !== 2 && B && B.roam && D.top() === B ? SC.cutAt(B, n) : null; return d == null ? n : d; }; // (a SHORT REST keeps its hour: the beat after it)
  H.sleepOnFloor = function* (B, o) {
    var hrs = (o && o.hours) || (H16.toDawn ? H16.toDawn(H16.hourNow(R.q, B)) + 2 : 8), d = SC.cutAt(B, hrs);
    if (d != null) {
      M.clockOn(B, d); yield* SC.play(B, SC.king(B) ? 'runner' : 'bell'); if (D.top() !== B || B.roam.mode === 'over') return;
      if (o && o.title && o.hours) { var wk = M.wakeAt((M.hourNow(R.q, B) + o.hours) % 24); o = Object.assign({}, o, { title: wk.title, line: wk.title === 'MORNING' ? o.line : M.LINES.bunk.wake[wk.title] || o.line }); } // (they wake later than the bed thought)
    }
    yield* sleep0.call(this, B, o);
  };
  // THE HOLIDAY BUILD'S MOMENT: owed before they lie down, so the morning's own SAVE carries it, and the first free moment after the waking has it (SC.kind). A game that has him in the yard
  // already and has not slept there (a save from before): he sends them to the bunks
  var sleepH = H.sleepOnFloor, PT = HW.PETITION, yard0 = PT && PT.yard;
  H.sleepOnFloor = function* (B, o) { var f = B && B.roam && B.roam.flags; if (f && house() && !(o && o.noLong) && SC.halls() && SC.homeDue(f)) f.skyDue = 1; yield* sleepH.apply(this, arguments); };
  if (yard0) PT.yard = function* (B, stepped) {
    var f = B.roam.flags; if (!PT.inYard(f)) return;
    if (house() && SC.homeDue(f)) { if (stepped && f.halldorBed) return; f.halldorBed = 1; B.roam.path = null; yield* SC.scene(B, { name: 'Halldor Silversands', what: 'in the yard' }, function* (sc) { yield sc.by(HW.WHO.halldor, [L.halldorBed], 'grim'); }); return; }
    if (f.skyDue && SC.settled(f) && !f.halldorSky && !PT.walking(f)) { f.halldorSky = 1; yield* SC.scene(B, { name: 'Halldor Silversands', what: 'in the yard' }, function* (sc) { yield sc.by(HW.WHO.halldor, [f.skylightsWon ? L.halldorLay : L.halldorStay], 'grim'); }); }
    yield* yard0.apply(this, arguments);
  };
  // (ARM FIRST: an hour by the clock, or till they come to the king or go to walk out of the vault doors, whichever is first)
  var townA = SK.toTown, fireA = T.fire, armed = function (B) { var f = B.roam && B.roam.flags; return !!(f && f.skyArm && f.skyDue && house() && SC.homeDue(f) && SC.halls()); };
  SK.toTown = function* (B) { if (armed(B)) { M.stepBack(B); yield* SC.play(B, 'bell'); return; } yield* townA.apply(this, arguments); };
  T.fire = function* (B, trig) { if (trig && trig.town === 'talk' && trig.npc === 'pyro' && armed(B)) { yield* SC.play(B, 'bell'); return; } yield* fireA.apply(this, arguments); };
  // a save made on the road where the runner stood: every floor of it has a door for the load, as the lamps have
  Object.keys(HW.ROWS).forEach(function (k) { var F = M.FLOORS[k]; if (!F || W.DOORS[k]) return; W.DOORS[k] = { roam: k, gates: {} }; Object.keys(F.gates || {}).forEach(function (g) { W.DOORS[k].gates[g] = [0, 1]; }); if (W.APPROACH) W.APPROACH[k] = { mi: 4, z: Infinity }; });

  // ---------------------------------------------------------------- what it leaves: the king's word, Korvin's, and Talmok's place
  var fire0 = T.fire;
  T.fire = function* (B, trig) {
    var f = B.roam && B.roam.flags; if (f && trig && trig.town === 'talk' && trig.npc === 'pyro' && f.skylightsAway && !f.skylightsKing && SC.halls()) {
      f.skylightsKing = 1; f.skylightsTold = 1; yield* SC.scene(B, { name: 'Pyro', what: 'at the vault doors' }, function* (sc) { yield sc.by(HW.WHO.pyro, [L.kingAway[0]], 'grave'); yield sc.by(HW.WHO.pyro, [L.kingAway[1]], 'grave'); }); return;
    }
    yield* fire0.apply(this, arguments);
  };
  if (HX && HX.def && HX.card && HX.CARD) {
    var def0 = HX.def, card0 = HX.card, bout0 = H16.nextBout, FULL = HX.CARD;
    SC.slate = function (f) { HX.CARD = !f || !f.talmokFell ? FULL : FULL.filter(function (c) { return c.id !== 'talmok'; }).map(function (c) { return c.need === 'hex:talmok' ? Object.assign({}, c, { need: 'hex:card' }) : c; }); return HX.CARD; };
    HX.def = function (lv, R0) { var d = def0.apply(this, arguments); if (R0 && R0.flags && R0.flags.talmokFell) { d.people = d.people.filter(function (p) { return p.id !== 'talmok'; }); d.src8.triggers = d.src8.triggers.filter(function (t) { return t.npc !== 'talmok'; }); } return d; };
    H16.nextBout = function (st) { SC.slate(st && st.flags); return bout0.apply(this, arguments); };
    HX.card = function* (B) {
      var f = B.roam.flags; SC.slate(f);
      if (SC.settled(f) && !f.korvinSky) { f.korvinSky = 1; var C = D.counter, sc = new C.Counter(B, { id: 'korvin', name: 'Korvin', place: 'The Hex', what: 'the slate', script: function (s) { return (function* () { yield s.say([f.talmokFell ? L.korvinFell : L.korvinLives], f.talmokFell ? 'concerned' : 'skeptical'); })(); } }); D.push(sc); while (!sc.done) yield 1; }
      yield* card0.apply(this, arguments);
    };
    H16.MISSIONS.forEach(function (q) { if (q.id === 'hex') q.done += '|flag:talmokFell'; });
  }
})();
