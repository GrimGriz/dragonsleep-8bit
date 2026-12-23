/* DEEP16 -- EVERY MISSION OF THE ROAD PAYS (2026-12-23, the xp seat on the road to Deepholm's door; cloud-notes/road-to-deepholm/QUEUE.md item 28). RULED 12-23, Griz: "Everything that is
   completed gets a mission reward and is valid lever. Downed heroes fall behind as now"; before it, "What's a tweak to mission rewards that puts a 5 at the gate to 6 after reseal with ingrith?
   What's completing pyro's walk need to give to halfway a 6 to 7?"
     THE TABLE  RP.XP: a figure a mission, by its JOURNAL id; each of the four gets the whole of it (it is not shared out, and no guest takes any). The one place to move a number. Another file's
                mission joins it by a line of its own, loaded after this: D.highway.PAY.add('<its JOURNAL id>', <XP>, '<the flag it is done by>')
     THE PAY    once, at the party's first free moment on any floor after the mission's flag comes up (js/hours.js H16.BEATS, asked in the floor's own script), on a card;
                banked for the next long rest as a fight's is. One who is down gets it too: what the fallen lose is the fight's share (js/roam.js R.pay)
     BEFORE     a game from before this: the missions it had already done are taken as they stand and pay nothing (roadPay, set at the first look); what it finishes from there on pays
     THE JOURNAL  says what each pays, and once paid, what it paid */
'use strict';
(function () {
  var D = window.D16, HW = D.highway, R = D.roam, Cn = D.counter, H16 = D.hours;
  if (!HW || !HW.GUIDE || !Cn || !H16 || !H16.BEATS) return;
  var RP = HW.PAY = {
    XP: { meetpyro: 500, walkingrith: 6500, kingsmeasure: 2500, hwunpin: 1500, hwbringhome: 2000, halls: 500, nest: 3000, solskaft: 4000, hwdrowway: 2000, hwfortfoot: 2000, hwroaddoor: 5000, thedoor: 5000 },
    // (the flag each is done by; the nest at her fall, though its line stays in the JOURNAL till the word from below: js/roadheld.js)
    FLAG: { meetpyro: 'pyroArrived', walkingrith: 'breachSealed', kingsmeasure: 'lamp2', hwunpin: 'captainFound', hwbringhome: 'captainHome', halls: 'petition', nest: 'nestCrushed', solskaft: 'raidWon', hwdrowway: 'storesBack',
      hwfortfoot: 'fortFootSeen', hwroaddoor: 'highwaySecured', thedoor: 'expansionDone' },
    last: [] }; // (what was paid, in order: the bench reads it)
  RP.IDS = Object.keys(RP.XP);
  RP.add = function (id, xp, flag) { RP.XP[id] = xp; RP.FLAG[id] = flag; if (RP.IDS.indexOf(id) < 0) RP.IDS.push(id); };
  var num = function (n) { return String(n).replace(/\B(?=(\d{3})+$)/g, ','); };
  RP.said = function (id) { return num(RP.XP[id]) + ' XP to each of you'; };
  RP.owed = function (f) { return RP.IDS.filter(function (id) { return f[RP.FLAG[id]] && !f['paid:' + id]; }); };
  RP.name = function (B, id) { var q = Cn.quests(Cn.state(B)).filter(function (x) { return x.id === id; })[0] || Cn.OWN_QUESTS.filter(function (x) { return x.id === id; })[0]; return q && typeof q.name === 'string' ? q.name : id; };
  // one mission paid, now: its card. (js/consult.js calls it in its own place, the staff in hand; the rest come by the beat)
  RP.pay = function (B, id) {
    var f = B.roam.flags, xp = RP.XP[id]; if (!xp || f['paid:' + id]) return false;
    var four = (B.roam.members || []).filter(function (u) { return u.src && !u.src.guest && !u.dead && !u.src.dead; }); if (!four.length) return false;
    f['paid:' + id] = 1; var srcs = four.map(function (u) { return u.src; }), up = false, more = [];
    if (R.house()) { var RL = window.DS.R; D.house.bank(xp * srcs.length, srcs); up = srcs.some(function (h) { return h.lvl < RL.cap() && RL.XP_LEVEL[h.lvl + 1] != null && h.xp >= RL.XP_LEVEL[h.lvl + 1]; }); }
    else more = R.pay(B, xp * srcs.length, ' ', { up: four }).slice(1); // (a test floor with no house: the level at once, as its fights pay)
    RP.last.push({ id: id, xp: xp, n: srcs.length });
    B.card(R.wrap(['{y}Mission done: ' + RP.name(B, id) + '.{/}', 'Each of you gains ' + num(xp) + ' XP' + (up ? ' -- a level at the next long rest.' : '.')].concat(more)), 420); D.sfx('levelup');
    return true;
  };
  RP.look = function (f) { if (f.roadPay) return false; f.roadPay = 1; RP.owed(f).forEach(function (id) { f['paid:' + id] = 'before'; }); return true; }; // (the first look, once a game)
  RP.due = function (B) {
    var R0 = B && B.roam, f = R0 && R0.flags; if (!f || !R.house() || R0.mode !== 'walk') return false;
    if (RP.look(f)) return false;
    return !R.tracking(R0).length && !R0.raidLit && !R0.wordSeal && RP.owed(f).length > 0; // (the lamp's own words first: js/raid.js, js/wordbelow.js)
  };
  RP.play = function* (B) { RP.owed(B.roam.flags).forEach(function (id) { RP.pay(B, id); }); yield 10; };
  var at = H16.BEATS.map(function (b) { return b.due; }).indexOf(H16.missionDue); H16.BEATS.splice(at < 0 ? H16.BEATS.length : at, 0, { due: RP.due, play: RP.play }); // (what is done is paid before the next mission's card)
  // and before a long rest, if they lie down where they stand (the hut cast on the raid's own floor): the level is that night's, not the next one's
  var H = D.house, sleep0 = H.sleepOnFloor;
  H.sleepOnFloor = function* (B) { var f = B && B.roam && B.roam.flags; if (f && R.house() && !RP.look(f)) RP.owed(f).forEach(function (id) { RP.pay(B, id); }); return yield* sleep0.apply(this, arguments); };

  var quests0 = Cn.quests;
  Cn.quests = function (st) {
    var f = (st && st.flags) || {}, out = quests0.apply(this, arguments);
    out.forEach(function (q) {
      if (!RP.XP[q.id]) return; var paid = f['paid:' + q.id];
      if (paid === 1) q.doneText = (q.doneText || 'Done.') + ' (' + RP.said(q.id) + '.)';
      if (paid !== 'before') q.text = q.text ? q.text + ' It pays ' + RP.said(q.id) + '.' : q.text;
    });
    return out;
  };
})();
