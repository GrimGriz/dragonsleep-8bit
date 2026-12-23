/* DEEP16 — Pyro's measure: a named NPC's own turn (ai.js turn reads the sheet's `script` from D.scripts), and the frame for the
   next one. RULED 09-30, Griz: "Have him be level 12, use a single attack with his regular mace in his main hand and then end
   turn, start using the mace of disruption and two attacks if he gets to half hp or a party member goes down - at which time have
   the party incur a major xp penalty and him say something (he's taking the measure of the party). If any character in the party
   leaves the fight, he goes into full lvl 12 combat until the fight is over, and player has to load from a save. If he ever goes
   down player has to load from a save." RULED 09-30b: "The Pyro scripting is intended to be for every fight he guests with the
   party ... the party either loses half XP and continues, or it goes so bad they have to reload - not a particular fight. Custom
   script for custom important NPC." -- "Yes regarding offhand. If we can manage it, he flips the mace of disruption to main hand
   if a party character has exited the fight."

   Phase 1: one swing of the plain mace, then his turn is over; the Mace of Disruption hangs at his belt, unlit.
   Phase 2 (he is at half his HP, or one of the party is down): he draws it -- two swings a turn, one a hand -- and says his piece;
     on the road he takes a guest's share of that fight's XP, and none while he keeps to one mace (js/highway2.js HIS SHARE; RULED 12-23, in place of half the XP).
   Phase 3 (one of the party has left the fight, out the way they came in: battle.js leave): the white mace into his main hand,
     and full level 12 to the end -- Extra Attack's three, one off-hand strike in the Attack action (Hammer and Tongs, our style at
     his 10th, invented.json #hammer-and-tongs), the off-hand's own bonus-action strike, Action Surge, Second Wind; then the
     player loads from a save.
   SINCE 11-12 (RULED -- Griz on the lanes desk's leans: "Agree with your leans"): Symmetric Fighting and the Two-Weapon Fighting style
     (his Additional Fighting Style at 10) -- with both maces out each blow is a TWIN STRIKE (twinTurn): phase 2 one, phase 3 two (a
     swing and the bonus, then two swings), and a third on Action Surge. Hammer and Tongs' swing in the action is not in his turn now.
   Down: the fight ends there (over: 'pyro'), and the player loads from a save.
   He holds back only where he is taking the party's measure: inside the 8-bit game (B.o.embed) or a bench that says so
   (B.o.measure). On the grid's own ladders, and as a foe, he fights at full from the first round. */
'use strict';
(function () {
  var D = window.D16, G = D.grid, RU = D.rules, FX = D.fx, M = D.magic, AI = D.ai, BP = D.Battle.prototype;
  var S = D.scripts = D.scripts || {};
  function tx(k) { var t = window.DS && window.DS.DATA && window.DS.DATA.text[k]; return t ? t.t : k; }
  // the party he is measuring: the player's own, not the guests, the summoned or the familiars
  // (a watched fight's four are `guest` too, the class AI's to run -- battle.js -- so none of them counted, and his second mace never came out: Aurdin down four rounds on the Roper card
  // of 12-10 21:44:55Z and one Mace a round from him. They are the party he measures there as well -- 12-21, the seat ai-1221, the AI lane's 12-20 item 5)
  function party(B) { return B.units.filter(function (w) { return w.side === 'party' && (!w.guest || (B.o && B.o.watch && D.Battle.isHero(w))) && !w.summon && !w.familiar && !w.dominated && !w.loose; }); }
  function kings(B) { return B.units.filter(function (w) { return w.script === 'measure'; }); }
  function foesUp(B, u) { return AI.heroes(B, u).filter(function (w) { return !w.regenDown; }); } // (a troll down and knitting is no blow's -- his maces do not burn: 10-05, the fight log -- he swung five times at one down in a round)
  function inReach(B, u, wp) { var r = G.reachOf(u, wp && wp.reach); return foesUp(B, u).filter(function (w) { return G.dist(u, w) <= r; }); }

  // the measure, kept on the battle (deep16/js/embed.js sends it back as `pyro`)
  function measure(B, u) {
    if (!B.pyro) {
      var held = u.side === 'party' && (B.o.measure != null ? !!B.o.measure : B.fight && B.fight.measure != null ? !!B.fight.measure : !!B.o.embed); // (a fight may say: `measure: false` -- the Skylights, his own city, 10-05, Griz: "pyro full serious business mode" -- at full inside the 8-bit game too; o.measure, the door's &full or the bench's measure=0|1, over both)
      B.pyro = { phase: held ? 1 : 3, held: held, down: false, why: null };
      u.offhandSheathed = held; // (phase 1: the white mace at his belt; from the first round at full it is in his hand)
      if (!held) flip(u);
    }
    return B.pyro;
  }
  function flip(u) { if (u.flipped || !u.offhand) return; var w = u.weapon; u.weapon = u.offhand; u.offhand = w; u.flipped = true; u.offhandSheathed = false; }

  // after every turn (the battle's wave(), its per-turn generator) and at the top of his own: has it gone bad?
  function* watch(B) {
    var ks = kings(B); if (!ks.length) return;
    var u = ks[0], P = measure(B, u);
    var kf = !!(B.fight && B.fight.kingFalls); // (a fight where his fall ends it even at full -- the Skylights, 10-05: the watch had returned before the check at full, so Aid lifted him off the street and he went for the stair)
    if (!P.held && !kf) return;
    if (u.hp <= 0 && !P.down) { P.down = true; B.card(['{r}Pyronimus is down.{/}'], 360); D.sfx('ko'); yield 40; return; }
    if (!P.held) return;
    var ours = party(B), left = ours.some(function (w) { return w.left && w.hp > 0; }), down = ours.some(function (w) { return !w.left && w.hp <= 0; });
    if (P.phase < 3 && left) {
      P.phase = 3; flip(u); B.lightMap = null; D.sfx('encounter');
      yield { scene: { who: u, anim: 'attack', facing: 0, scale: 2.6, frames: 170, tone: 'red', caption: 'RUN, THEN.' } };
      B.card(['{y}Pyronimus{/}: "' + tx('pyro.m3') + '"', '{g}' + tx('pyro.m3Flip') + '{/}'], 480);
      yield 50;
    } else if (P.phase < 2 && (down || u.hp <= u.maxhp / 2)) {
      P.phase = 2; P.why = down ? 'down' : 'hurt'; u.offhandSheathed = false; B.lightMap = null; D.sfx('buff');
      yield { scene: { who: u, anim: 'attack', facing: 0, scale: 2.4, frames: 160, caption: 'THE KING DRAWS THE SECOND MACE.' } };
      FX.sparkle(u, 'bone', 18);
      B.card(['{y}Pyronimus{/}: "' + tx(down ? 'pyro.m2Down' : 'pyro.m2Hurt') + '"', '{g}' + tx('pyro.m2Draw') + '{/}', '{r}' + tx('pyro.m2Xp') + '{/}'], 520);
      yield 60;
    }
  }
  S.watch = watch;
  var wave0 = BP.wave;
  BP.wave = function* () { yield* wave0.apply(this, arguments); yield* watch(this); };
  // his fall ends the fight where it stands
  var over0 = BP.over;
  // ... and in a fight that says so (data/fights.js `kingFalls`: the Skylights), at full as well -- the king cannot die on Fountain Street, so the fight is fought again
  // (10-05, Griz: "code the 'Obviously that didn't happen' reload if Pyro goes down")
  BP.over = function () {
    if (this.pyro && this.pyro.down && this.pyro.held) return 'pyro';
    if (this.fight && this.fight.kingFalls && kings(this).some(function (w) { return w.hp <= 0 || w.dead; })) return 'pyro'; // (the moment he is at 0: before any Aid or Cure finds him)
    return over0.apply(this, arguments);
  };
  var finish0 = BP.finish;
  BP.finish = function* (o) {
    if (o === 'pyro') { this.fight = Object.assign({}, this.fight, { lost: this.fight && this.fight.kingFalls ? "THE KING FALLS.  Obviously that didn't happen." : 'THE KING FALLS.' }); o = 'lost'; }
    yield* finish0.call(this, o);
  };

  // ------------------------------------------------------------------ his turn
  // the king's own way to the roof (a fight's `kingsWay`, the Skylights; 10-05, Griz: "come out the door with the party and in the door when one actually makes the roof, out the waterfall
  // next turn?"): one of the foes standing on the roof -- not clinging to the face -- and he below it: to the vault's doors and in (off the field, his place in the order kept), and at the
  // next round's start out of the falls' curtain at the back of the roof (Battle.lateOut). True when he went for it
  S.toRoof = function* (B, u) {
    var KW = B.fight && B.fight.kingsWay; if (!KW || u.wentIn) return false;
    var st = G.map.def.step, zOut = G.map.gz(KW.out[0][0], KW.out[0][1]);
    if (G.gzAt(u, u.x, u.y) >= zOut - st) return false;
    var sky = B.units.filter(function (w) { return w.id === 'skylight' && !w.dead; })[0]; // (the glass is the trigger, not the roof: a foe standing up there within 25 ft of it -- 10-05, Griz: "Glass as the pyro door trigger please", after his "lean toward glass 3-5"; the roof's whole width had him in the vault while the fight went back down the face)
    if (!B.units.some(function (w) { return w.side === 'foe' && G.standing(w) && !w.regenDown && !(w.hang && G.hanging(w)) && G.gzAt(w, w.x, w.y) >= zOut - st && (!sky || G.dist(w, sky) <= 25); })) return false;
    var T = u.turn, onDoor = function () { return KW.doors.some(function (q) { return q[0] === u.x && q[1] === u.y; }); };
    if (!onDoor()) {
      var pick = function () { var rm = G.reach(u, T.move); return KW.doors.map(function (q) { return rm[q[0] + ',' + q[1]]; }).filter(function (e) { return e && e.stand; }).sort(function (a, b) { return a.cost - b.cost; })[0]; };
      var e = pick(); if (!e && T.action && !T.attacksLeft) { yield* B.exec(u, { do: 'dash' }); e = pick(); }
      if (!e) { var eA = AI.approach(u, { x: KW.doors[0][0], y: KW.doors[0][1], size: 1 }, G.reach(u, T.move), 0); if (eA && (eA.x !== u.x || eA.y !== u.y)) yield* AI.walkTo(B, u, eA); return true; }
      yield* AI.walkTo(B, u, e);
      if (u.hp <= 0 || u.dead || !onDoor()) return true;
    }
    u.wentIn = true; B.map.doorsOpen = true; D.sfx('earth'); B.focus(u);
    B.card(['{y}' + u.name + '{/} goes back in through the vault doors, for the stair to the roof.'], 300); yield 30;
    var k = B.units.indexOf(u); if (k >= 0) B.units.splice(k, 1); u.away = true; B.map.doorsOpen = B.passagesOpen;
    B.late = (B.late || []).concat([{ round: B.round + 1, walk: [{ u: u, from: KW.out[0], to: KW.to || KW.out[0] }], card: KW.card }]);
    B.late.forEach(function (l) { if (l.king && l.round === Infinity) l.round = B.round + 1 + l.king; }); // (a wave held for the king -- the Drill-sergeant and his two -- the `king`-th round after he comes out: 10-05 evening, Griz, "the second round after pyro shows up")
    yield 20; return true;
  };
  // his flask at a troll lying at 0 and knitting that nobody has burned (10-05, Griz: "without fire, add script to oil flask first down troll and say 'torch him!' - mechanically he can
  // one action attack second action flask?"): the SRD's plain throw -- an improvised ranged attack, 20 ft, a hit coats it and the next fire on it burns 5 more (js/oil.js) -- his one flask
  // (save.js ownFlask), the nearest such troll first, and the call to the party; then, with Action Surge still his, he surges and the blows follow as the second action. His maces do not
  // burn, so without the party's fire a troll he knocks down knits and bites the glass again (the 10-05 case study: nine rounds of it). True when the flask went
  S.oilDown = function* (B, u) {
    var T = u.turn; if (!T || !T.action || T.attacksLeft || !(u.ownFlask > 0) || !D.oil) return false;
    var fl = B.itemList(u).filter(function (x) { return x.id === 'oil' && x.n > 0 && x.ok; })[0]; if (!fl) return false;
    var t = B.units.filter(function (w) { return w.side === 'foe' && !w.dead && w.regenDown && !w.burned && !(w.conds && w.conds.oiled) && G.range(u, w) <= D.oil.RANGE && G.los(u, w).clear && M.sees(B, u, w); }).sort(function (a, b) { return G.dist(u, a) - G.dist(u, b); })[0];
    if (!t) return false;
    B.card(['{y}' + u.name + '{/}: "Torch him!"'], 240); yield 20;
    yield* B.exec(u, { do: 'item', id: 'oil', target: t });
    if (u.hp <= 0 || u.dead) return true;
    if (!T.action && u.feats && u.feats.actionSurge > 0) { u.feats.actionSurge = 0; T.action = 1; D.sfx('buff'); B.card(['{y}' + u.name + '{/} surges!  {g}(Action Surge: the action again){/}']); yield 16; }
    return true;
  };
  // the king's handaxe (10-05, Griz, on "Pyro cannot reach any of them from here" in the watched fight: "one handaxe +3 magical return the at the end of his next turn (turn without
  // it) (i figure the logic will still use it rare given normal action damage...)"): with no one in his reach after his walk, he throws it -- the SRD 5.1 handaxe (1d6 slashing, light,
  // thrown 20/60) as a +3 weapon -- at the one highest up the face first (a hit on a climber asks its hold: battle.js clingSave), else the nearest he sees and has a line to; the Attack
  // action, one throw. It comes back to his hand at the end of his next turn, the one he is without it (S.measure, below). Ours, the return: invented.json pyro-handaxe
  function axeOf(u) { var s = D.mod(u.abil.str); return { id: 'handaxe3', name: 'Handaxe +3', atk: (u.prof || 4) + s + 3, dice: '1d6', mod: s + 3, type: 'slashing', props: ['light', 'thrown'], magic: true, ranged: true, thrown: true, range: [20, 60], fx: 'bolt' }; }
  S.axe = function* (B, u) {
    var T = u.turn; if (!T || !T.action || T.attacksLeft || u.axeOut || u.conds.disarmed) return false;
    var a = axeOf(u), seen = foesUp(B, u).filter(function (w) { return !w.object && G.standing(w) && G.range(u, w) <= a.range[1] && G.los(u, w).clear && M.sees(B, u, w); });
    if (!seen.length) return false;
    var up = function (w) { return w.hang && G.hanging(w) ? w.hang.z - G.map.gz(w.x, w.y) : -1; };
    var t = seen.sort(function (p, q) { return up(q) - up(p) || G.dist(u, p) - G.dist(u, q); })[0];
    T.action = 0; u.axeOut = B.round;
    B.card(['{y}' + u.name + '{/} throws the handaxe.'], 160); yield 10;
    yield* B.attack(u, t, a);
    return true;
  };
  S.measure = function* (B, u) {
    yield* turn(B, u);
    if (u.axeOut && B.round > u.axeOut && !u.dead) { delete u.axeOut; B.card(['{g}The handaxe comes back to ' + u.name + '\'s hand.{/}'], 160); yield 10; } // (the end of his next turn)
  };
  function* turn(B, u) {
    var P = measure(B, u), T = u.turn;
    yield* watch(B);
    if (u.hp <= 0 || !RU.canAct(u) || B.over()) return;
    if (yield* S.toRoof(B, u)) return;
    if ((yield* S.oilDown(B, u)) && !T.action) return; // (his flask at a troll down and knitting, and the call for fire; with Action Surge still his, the blows follow)
    // no one he can see to go at (12-19, the seat ai-1219 -- the AI lane's 12-11 item 2: his Fresh Breach card of 12-10 21:46:37Z, R1 and R3, "AI would: readies" and not a line
    // under it, the bulettes under the stone; the Roper card's R1 the same, the roper standing as a stone): a foe under the ground or out of the world, his mace READIED for its
    // coming, as the class turn does (SRD 5.1 Ready; js/tactics.js TX.readyWanted); else said, never silent
    var foes = foesUp(B, u);
    if (!foes.length) {
      if (T.action && !u.ready && D.tactics && D.tactics.readyWanted(B, u) && u.weapon && u.weapon.name) { yield* B.exec(u, { do: 'ready', pick: 'weapon' }); return; }
      B.card(['{g}' + u.name + ' waits, the mace up: no one he can see to go at.{/}'], 160); yield 16; return;
    }
    var full = P.phase >= 3, main = u.weapon, off = u.offhand, bonusUsed = false;
    // Second Wind (at full): hurt below two fifths, the bonus action
    if (full && u.feats && u.feats.secondWind && u.hp < u.maxhp * 0.4 && T.bonus) {
      u.feats.secondWind = 0; T.bonus = 0; bonusUsed = true;
      var sw = D.roll('1d10+' + u.lvl); B.heal(u, sw.total); D.sfx('heal'); FX.sparkle(u, 'glow', 14);
      B.card(['{y}' + u.name + '{/}: SECOND WIND  +' + sw.total]); yield 20;
    }
    // the nearest foe; walk to it
    var tgt = foes.slice().sort(function (a, b) { return G.dist(u, a) - G.dist(u, b); })[0];
    if (G.dist(u, tgt) > G.reachOf(u)) { var x0 = u.x, y0 = u.y; yield* AI.walkTo(B, u, AI.approach(u, tgt, G.reach(u, T.move))); if (u.x === x0 && u.y === y0 && !inReach(B, u).length && AI.ropeUp && (yield* AI.ropeUp(B, u, tgt))) return; } // (no way to it on his feet: a rope, as the garrison's -- 10-05)
    if (u.hp <= 0 || !T.action) return;
    if (!inReach(B, u).length) {
      if (full && (yield* S.axe(B, u))) return; // (his handaxe, thrown, at full -- not while he is taking the party's measure: 10-05)
      B.card(['{g}' + u.name + ' cannot reach any of them from here.{/}'], 160); yield 16; return; // (said, not silent -- 10-05: he stood at the vault ten rounds with no word, the foes all up the face)
    }
    if (P.phase >= 2 && D.Battle.twinOK(u)) { yield* twinTurn(B, u, P, tgt, full); return; } // (his maces paired: TWIN STRIKE -- 11-12, below)
    T.action = 0;
    var n = u.attacksBase || 3, plan;
    if (P.phase === 1) plan = [main];
    else if (P.phase === 2) plan = off ? [main, off] : [main, main]; // (the off-hand's is the bonus action's, SRD Two-Weapon Fighting)
    else { plan = []; for (var i = 0; i < n; i++) plan.push(main); if (off) plan.push(off); } // Extra Attack's three; Hammer and Tongs' off-hand in the action
    // Action Surge (at full): once, when two or more stand in his reach -- the Attack action again
    if (full && u.feats && u.feats.actionSurge > 0 && inReach(B, u).length >= 2) {
      u.feats.actionSurge = 0; D.sfx('buff'); B.card(['{y}' + u.name + '{/} surges!  {g}(Action Surge: the attacks again){/}']); yield 16;
      plan = plan.concat(plan.slice());
    }
    if (full && off && !bonusUsed && T.bonus) { plan.push(off); T.bonus = 0; } // the off-hand's own strike, the bonus action
    if (P.phase === 2) T.bonus = 0;
    var first = true;
    for (var k = 0; k < plan.length; k++) {
      var wp = plan[k], rs = inReach(B, u, wp);
      var t = first && G.standing(tgt) && rs.indexOf(tgt) >= 0 ? tgt : rs.sort(function (a, b) { return a.hp - b.hp; })[0];
      first = false;
      if (!t) break;
      yield* B.attack(u, t, wp);
      if (u.hp <= 0 || u.dead) return;
    }
    if (!full) T.move = 0; // (holding back: his swing, and that's his turn)
  };
  // TWIN STRIKE, his (11-12, RULED -- Griz on the lanes desk's three leans: "Agree with your leans"; the third, Pyro takes Symmetric Fighting and the Two-Weapon Fighting style, his
  // Additional Fighting Style at 10 -- STR 20, mace and mace -- so his ordinary turn is two Twin Strikes and his sheet's `twinstrike` row plays): with both maces out (phase 2 on),
  // each blow both maces at once, paid as battle.js Battle.twinPay says -- the first a swing and the bonus action, the second two swings, so his three attacks are two strikes. At full,
  // Action Surge (two or more in his reach) is the Attack again: one more Twin Strike on two swings, the third swing one mace. Phase 2 holds back as it did (his "two attacks": one
  // strike, a mace in each hand, and the rest let go). Hammer and Tongs' off-hand swing in the action (invented.json #hammer-and-tongs) is not in this turn: the style he takes is
  // Two-Weapon Fighting
  function* twinTurn(B, u, P, tgt, full) {
    var T = u.turn, first = true;
    var pick = function () { var rs = inReach(B, u); var t = first && G.standing(tgt) && rs.indexOf(tgt) >= 0 ? tgt : rs.sort(function (a, b) { return a.hp - b.hp; })[0]; first = false; return t; };
    var blows = function* (cap) {
      var n = 0;
      while (!B.over() && !u.dead && u.hp > 0 && (T.attacksLeft > 0 || T.action > 0) && (cap == null || n < cap)) {
        var t = pick(); if (!t) break;
        var al = T.attacksLeft, ac = T.action;
        yield* B.exec(u, { do: D.Battle.twinOpen(u) ? 'twinstrike' : 'attack', target: t }); n++;
        if (T.attacksLeft === al && T.action === ac) break; // (nothing spent: charmed at it -- no loop)
      }
    };
    if (P.phase === 2) { yield* blows(1); T.attacksLeft = 0; T.bonus = 0; T.move = 0; return; } // (holding back: the one strike, both maces)
    yield* blows();
    if (full && u.feats && u.feats.actionSurge > 0 && !T.action && !T.attacksLeft && inReach(B, u).length >= 2 && !u.dead && u.hp > 0 && !B.over()) {
      u.feats.actionSurge = 0; T.action = 1; D.sfx('buff'); B.card(['{y}' + u.name + '{/} surges!  {g}(Action Surge: the attacks again){/}']); yield 16;
      yield* blows();
    }
    T.attacksLeft = 0;
  }

  // ------------------------------------------------------------------ the King's Mantle: +5 to saving throws against spells (RULED 09-30b)
  // B.spellNow for the length of a cast; RU.save adds the cloak's number to the save it rolls then (js/rules.js R.spellSave)
  var cast0 = M.cast;
  M.cast = function* (B) {
    var was = B.spellNow; B.spellNow = true;
    try { return yield* cast0.apply(this, arguments); } finally { B.spellNow = was; }
  };
  var save0 = RU.save;
  RU.save = function (u, ab) {
    var b = D.battle && D.battle.spellNow && u && u.src && u.saves ? window.DS.R.spellSave(u.src) : 0;
    if (!b) return save0.apply(this, arguments);
    u.saves[ab] += b;
    try { var r = save0.apply(this, arguments); if (r) r.cloak = b; return r; } finally { u.saves[ab] -= b; }
  };
})();
