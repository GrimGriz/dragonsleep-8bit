/* DEEP16 -- THE SHIELD GUARDIAN'S AMULET, shown (2026-12-02, the grid seat grid-1202; the Pocket DM lane's 11-26 ~03:10Z section, his ruling of 11-26:
   "Let's do amulet on the floor where the master fell, and after the spell empties on master's death it's idle (qualifies as win if no other opponents) - where opponent or
   players can take amulet, which shatters at the end of fight").

     deep16/?amuletshow&lvl=3     the story's four at level 3 against a spellweaver wearing the amulet, its shield guardian beside it (Lightning Bolt stored), and a goblin
                                  · &fast no pauses (the bench: dev/bench16.js mode=amulet1202 reads B.amuletReport)

   One beat after another, run by the engine itself (B.attack, the stored spell's cast, TAKE THE AMULET's exec, the guardian's AI turn), the dice pinned where a beat needs them
   (its card says so): 1 the Shield turns Vivian's blow (+2, the guardian beside its master); 2 a blow lands, half of it on the guardian (Bound); 3 the master falls -- the stored
   Lightning Bolt fires from the guardian and is spent, the amulet lies where the master fell, the guardian stands idle; 4 Vivian takes up the amulet and the guardian turns;
   5 its fists at the goblin; 6 the fight's end: the amulet shatters. The four's hit points are made deep for the show. A show, not a rule: no fight reads this file. */
'use strict';
(function () {
  var D = window.D16, G = D.grid, RU = D.rules;
  var AS = D.amuletshow = {};

  AS.make = function (q) {
    q = q || '';
    var get = function (k) { var m = new RegExp('[?&]' + k + '=([^&]*)').exec(q); return m ? decodeURIComponent(m[1]) : null; };
    var FAST = /[?&]fast\b/.test(q), lv = +(get('lvl') || 0), L = lv >= 1 && lv <= 20 ? lv : 3;
    var B = new D.Battle({ npc: { foes: ['spellweaver', 'shieldguardian', 'goblin'], party: null },
      fightDef: D.classFight(L, { what: 'The shield guardian\'s amulet, shown', intro: 'A beat at a time: the master falls, the stored spell fires, the amulet lies there.' }) });
    B.amuletshow = true;
    var enter0 = B.enter;
    B.enter = function () { enter0.apply(this, arguments); this.req = null; this.co = show(this, FAST); };
    return B;
  };

  function* show(B, FAST) {
    var C = D.constructs, W = function (n) { return FAST ? 1 : n * 2; };
    var all = B.units.slice(), hero = function (n) { return all.filter(function (w) { return w.side === 'party' && w.name === n; })[0]; }, kind = function (k) { return all.filter(function (w) { return w.kind === k; })[0]; };
    var viv = hero('Vivian'), lym = hero('Lymen'), bar = hero('Barley'), aur = hero('Aurdin'), sw = kind('spellweaver'), sg = kind('shieldguardian'), gob = kind('goblin');
    var report = B.amuletReport = [], ok = function (what, v) { report.push((v ? 'ok   ' : 'FAIL ') + what); };
    if (!viv || !sw || !sg || !gob) { ok('the stage: Vivian, the spellweaver, the shield guardian and the goblin (' + [!!viv, !!sw, !!sg, !!gob].join() + ')', false); return; }
    // ---- the dice: every d20 outside a save `pin.hit`, a save's `pin.save` -- only while this battle is the one up
    var d0 = D.d, save0 = RU.save, inSave = 0, pin = { hit: null, save: null };
    RU.save = function () { inSave++; try { return save0.apply(this, arguments); } finally { inSave--; } };
    D.d = function (n) { if (D.battle === B && n === 20) { if (inSave && pin.save != null) return pin.save; if (!inSave && pin.hit != null) return pin.hit; } return d0.apply(this, arguments); };
    // ---- the stage: the four deep in hit points, the master at 1,0 of the middle with its guardian beside it, the goblin off to the east
    var cx = Math.floor(G.map.w / 2), cy = Math.floor(G.map.h / 2);
    var at = [[viv, -1, 0], [lym, -1, 2], [bar, -3, -1], [aur, -5, 1], [sw, 0, 0], [sg, 1, -2], [gob, 5, 1]];
    B.units = at.map(function (a) { return a[0]; }).filter(Boolean);
    at.forEach(function (a) { var w = a[0]; if (!w) return; w.x = cx + a[1]; w.y = cy + a[2]; w.conds = {}; w.dead = false; w.ko = false; w.reaction = 1; w.anim = 'idle'; w.tween = null; if (w.side === 'party') { w.maxhp = 200; w.hp = 200; } });
    sw.hp = sw.maxhp = 40; sw.known = (sw.known || []).filter(function (id) { return id !== 'shield'; }); // (its own Shield spell off for the show: the +5 would turn beat 1's blow first, and the guardian's +2 would never be seen)
    B.units.forEach(function (w) { var o = w.side === 'party' ? sw : viv; w.facing = B.faceTo(w, o); });
    G.setup(G.map, B.units); B.round = 1; B.order = B.units.slice(); B.active = null;
    B.units.forEach(function (w) { RU.startTurn(w); });
    C.bind(B, sg, sw, 'lightningbolt');
    D.iso.zoom = Math.max(D.iso.zoom || 1, 2.4); D.iso.lookAt(cx, cy, G.map.gz(cx, cy));
    var say = function (lines, n) { B.card(lines.map(function (l) { return '{c}' + l + '{/}'; }), W(n || 90)); };
    var mark = function () { return (B.log || []).length; }, since = function (n) { return (B.log || []).slice(n).join(' | ').replace(/\{\/?[a-z]*\}/g, ''); };
    function* fire(gen) { var v; for (var n = 0; n < 20000; n++) { var r = gen.next(v); v = undefined; if (r.done) return r.value; var y = r.value; if (y && y.prompt) { v = y.prompt.opts[0].value; continue; } if (y && y.entry) continue; v = yield y; } }
    var blow = viv.weapon, toHit = (blow && blow.atk) || 5;
    ok('the amulet on the spellweaver, Lightning Bolt stored (' + JSON.stringify(sg.amu) + ')', !!sg.amu && sg.amu.wearer === sw.id && !!sg.amu.stored && sg.amu.stored.id === 'lightningbolt' && sw.amuletOf === sg.id);
    say(['THE SHIELD GUARDIAN\'S AMULET: the spellweaver wears it, its guardian beside it, Lightning Bolt stored in the guardian.']); yield W(80);

    // 1 THE SHIELD: Vivian's d20 pinned to the master's AC exactly -- a hit, but for the guardian's +2
    var ac1 = RU.ac(sw, viv); pin.hit = Math.max(2, Math.min(19, ac1 - toHit));
    say(['1. Vivian strikes the spellweaver: the d20 pinned so the blow just meets its AC ' + ac1 + '. The guardian beside it raises its shield: +2.']); yield W(60);
    var m1 = mark(), hp1 = sw.hp; B.active = viv; RU.startTurn(viv); yield* fire(B.attack(viv, sw, blow)); B.active = null; yield W(50);
    ok('1 the Shield: "' + since(m1).slice(0, 160) + '" (the spellweaver ' + hp1 + ' > ' + sw.hp + ', the guardian\'s reaction ' + sg.reaction + ')', /THE SHIELD GUARDIAN \+2/.test(since(m1)) && sw.hp === hp1 && sg.reaction === 0);

    // 2 BOUND: a blow lands, half of it (rounded up) on the guardian
    sg.reaction = 0; pin.hit = 18; var hpM = sw.hp, hpG = sg.hp;
    say(['2. Vivian again, the d20 pinned to 18: it lands -- and half of it, rounded up, goes to the guardian (Bound, within 60 ft).']); yield W(60);
    var m2 = mark(); B.active = viv; RU.startTurn(viv); yield* fire(B.attack(viv, sw, blow)); B.active = null; yield W(50);
    var tM = hpM - sw.hp, tG = hpG - sg.hp;
    ok('2 Bound: the spellweaver took ' + tM + ', the guardian ' + tG + ' ("' + since(m2).slice(0, 120) + '")', tG > 0 && tM >= 0 && tG === Math.ceil((tM + tG) / 2));

    // 3 THE MASTER FALLS: the stored spell fires and is spent, the amulet lies where it fell, the guardian idle
    sw.hp = 1; sg.reaction = 0; pin.hit = 18; pin.save = 2; var spot = [sw.x, sw.y];
    say(['3. The spellweaver at 1 hit point, the blow pinned to 18 and the four\'s saves to 2: it falls -- and the guardian casts the spell stored in it.']); yield W(60);
    var m3 = mark(); B.active = viv; RU.startTurn(viv); yield* fire(B.attack(viv, sw, blow)); B.active = null; yield W(70);
    var a3 = (B.amulets || [])[0], said3 = since(m3);
    ok('3 the master falls: dead ' + !!sw.dead + '; the stored spell fired ' + /casts the spell stored in it: LIGHTNING BOLT/.test(said3) + ' and is spent ' + !(sg.amu && sg.amu.stored) + '; the amulet at ' + (a3 && [a3.x, a3.y].join(',')) + ' (it fell at ' + spot.join(',') + '); the guardian idle ' + !!sg.idleGuard + ', standing ' + G.standing(sg) + '; the fight over? ' + B.over(),
      !!sw.dead && /casts the spell stored in it: LIGHTNING BOLT/.test(said3) && !sg.amu.stored && !!a3 && a3.x === spot[0] && a3.y === spot[1] && sg.idleGuard && !G.standing(sg) && !B.over());
    say(['The amulet lies on the floor where the spellweaver fell; the shield guardian stands idle -- no one wears it.']); yield W(90);

    // 4 TAKEN: Vivian, beside it, takes it up (the action, Use an Object) -- the guardian turns
    RU.startTurn(viv); B.active = viv;
    var cmd4 = D.features.commands(B, viv).filter(function (c) { return c.id === 'takeamulet'; })[0];
    say(['4. Vivian beside it: TAKE THE AMULET (the action). The guardian is hers.']); yield W(60);
    var m4 = mark(); if (cmd4 && cmd4.ok) yield* fire(D.features.exec(B, viv, { do: 'takeamulet' })); B.active = null; yield W(60);
    ok('4 taken: the ring offers TAKE THE AMULET ' + !!(cmd4 && cmd4.ok) + '; the guardian\'s side ' + sg.side + ' (ally ' + !!sg.ally + '), idle ' + !!sg.idleGuard + ', its wearer ' + (sg.amu && sg.amu.wearer) + '; the floor ' + (B.amulets || []).length + ' ("' + since(m4).slice(0, 100) + '")',
      !!(cmd4 && cmd4.ok) && sg.side === 'party' && sg.ally && !sg.idleGuard && sg.amu.wearer === viv.id && viv.amuletOf === sg.id && !(B.amulets || []).length);

    // 5 ITS FISTS FOR HER: the guardian's own turn, run by the AI, at the goblin (the fists pinned to hit)
    gob.x = sg.x + 2; gob.y = sg.y; G.setup(G.map, B.units); gob.maxhp = gob.hp = 60; pin.hit = 17;
    say(['5. The guardian\'s turn: its fists at the goblin now.']); yield W(60);
    var m5 = mark(), hp5 = gob.hp; B.active = sg; yield* fire(D.ai.turn(B, sg)); B.active = null; yield W(60);
    ok('5 the guardian\'s fists at the goblin: ' + hp5 + ' > ' + gob.hp + ' ("' + since(m5).slice(0, 120) + '")', gob.hp < hp5 && /Shield Guardian > Goblin/i.test(since(m5)));

    // 6 THE FIGHT'S END: the amulet shatters -- no loot, no guardian kept
    var end6 = B.gatherThrown('won') || '';
    ok('6 the fight\'s end: "' + end6.replace(/\{\/?[a-z]*\}/g, '') + '"; worn after ' + !!viv.amuletOf + ', on the floor ' + (B.amulets || []).length, /amulet shatters/.test(end6) && !viv.amuletOf && !(B.amulets || []).length);
    say(['6. The fight\'s end: the amulet shatters. No loot, no guardian kept.', report.filter(function (r) { return /^ok/.test(r); }).length + ' of ' + report.length + ' beats showed as they should.'], 1e6);
    D.d = d0; RU.save = save0;
    while (true) yield 60;
  }
})();
