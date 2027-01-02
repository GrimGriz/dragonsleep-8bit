/* DEEP16 — the class tactics (handoff-2026-09-28 §3C): one AI for any unit with a class and a sheet, on either side -- the
   class NPCs (js/classes.js), and the four themselves on the bench. Each turn it weighs what it could do, the way a player
   would: every weapon it carries and every spell it can cast now (magic.js M.list), each at its best target from its best
   square, scored in hit points' worth -- the damage it should deal, what a hold or a sleep keeps off its side, what a heal
   gives back -- then moves and does the best. Concentration is kept (a new one must beat what the old one still holds), a
   bonus action is spent where the class has one, and the casters keep off the front.
   Estimates, not oracles: a caster controls, then damages; a healer heals the one who needs it; the martial ones use their
   features. The per-spell weighing lives beside the spell where it has one (M.EFFECT[id].ai, js/grimoire.js), else here. */
'use strict';
(function () {
  var D = window.D16, G = D.grid, RU = D.rules, M = D.magic, AI = D.ai;
  var TX = D.tactics = {};

  // ------------------------------------------------------------------ the arithmetic
  TX.avg = function (expr) {
    var s = String(expr || '0').replace(/\s/g, ''), tot = 0;
    s.replace(/([+-]?)(\d*)d(\d+)|([+-]?)(\d+)/g, function (m, sg, n, f, sg2, k) {
      if (f) tot += (sg === '-' ? -1 : 1) * (+(n || 1)) * (+f + 1) / 2; else if (k) tot += (sg2 === '-' ? -1 : 1) * +k;
      return m;
    });
    return tot;
  };
  var avg = TX.avg;
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  // the chance an attack at +atk hits AC ac (1 always misses, 20 always hits), with advantage (net 1) or disadvantage (-1)
  TX.pHit = function (atk, ac, net) { var p = clamp((21 - (ac - atk)) / 20, 0.05, 0.95); return net > 0 ? 1 - (1 - p) * (1 - p) : net < 0 ? p * p : p; };
  // the chance w fails a save of ab against dc (an auto-fail for STR and DEX when it's held or stunned)
  TX.pFail = function (w, ab, dc) {
    if ((ab === 'str' || ab === 'dex') && (w.conds.paralyzed || w.conds.stunned || w.conds.asleep || (w.hp <= 0 && !w.dead && !w.object))) return 1; // (down at 0: rules.js RU.save, 10-05)
    var b = (w.saves ? w.saves[ab] : D.mod((w.abil || {})[ab] || 10)) + (w.conds.blessed ? 2.5 : 0) - (w.conds.baned ? 2.5 : 0);
    return clamp((dc - b - 1) / 20, 0, 1);
  };
  // what a creature does in a round, in hit points (its weapon or its routine, its best cantrip, its slots): the weight of
  // stopping it
  TX.dpr = function (w) {
    if (!w || w.hp <= 0 || w.dead) return 0;
    if (w._dpr && w._dprT === (D.battle && D.battle.round)) return w._dpr;
    var v = 0;
    if (typeof w.attacks === 'number') {
      var wp = w.weapon || {}; v = (w.attacksBase || w.attacks || 1) * (avg(wp.dice) + (wp.mod || 0)) * 0.65;
      if (w.cls === 'rogue') v += avg(RU.sneakDice(w)) * 0.6;
      if (w.cls === 'monk') v += (avg(DS_R().martialDie(w.lvl)) + D.mod(w.abil.dex)) * 0.6;
      var top = 0; (w.slots || []).forEach(function (n, i) { if (n > 0) top = i + 1; });
      if (top && (w.known || []).length) v = Math.max(v, 4 + top * 6);
      else if ((w.known || []).some(function (id) { var sp = M.data(id); return sp && sp.level === 0 && sp.dmg; })) v = Math.max(v, 5.5 * (w.lvl >= 5 ? 2 : 1) * 0.65);
    } else {
      var at = w.attacks || {}, names = Object.keys(at), routine = Array.isArray(w.multi) ? w.multi : [];
      if (!routine.length) for (var i = 0; i < (w.multi || 1); i++) routine.push(names[0]);
      routine.forEach(function (k) { var a = at[k]; if (a) v += (avg(a.dice) + (a.mod || 0) + (a.save ? avg(a.save.dice) * 0.5 : 0)) * 0.6; });
      if (w.weave && w.weave.bolt) v = Math.max(v, avg(w.weave.bolt.dice) * 0.6);
    }
    w._dpr = Math.max(1, v); w._dprT = D.battle && D.battle.round;
    return w._dpr;
  };
  // THE ROGUE'S COVER HEDGE (RULED 2026-11-16, Griz: "Approved", on the lean in ..\handoff-2026-10-04-the-ai-and-the-dark.md "2026-11-16 evening" -- double the mean when a foe
  // has a multiattack or a crit range that could drop her): w's bad round at one of hp hit points -- every blow of its routine landing (a class foe's attacks, a stat block's
  // multiattack as TX.dpr counts them), its hardest a critical (the attack's dice rolled twice, SRD 5.1 "Critical Hits"), a save's dice failed -- and whether that drops her.
  // The mean (TX.dpr) is what rogueCoverTurn weighs her way out of reach by; a foe that can crit her down is weighed at twice it (TX.coverOA)
  TX.dicePart = function (expr) { var tot = 0; String(expr || '0').replace(/\s/g, '').replace(/(\d*)d(\d+)/g, function (m, n, f) { tot += (+(n || 1)) * (+f + 1) / 2; return m; }); return tot; };
  TX.worstRound = function (w) {
    if (!w || w.hp <= 0 || w.dead) return 0;
    var v = 0, top = 0;
    if (typeof w.attacks === 'number') {
      var wp = w.weapon || {}, sn = w.cls === 'rogue' ? avg(RU.sneakDice(w)) : 0;
      v = (w.attacksBase || w.attacks || 1) * (avg(wp.dice) + (wp.mod || 0)) + sn; top = TX.dicePart(wp.dice) + sn; // (her Sneak Attack's dice are the blow's too, doubled with it)
    } else {
      var at = w.attacks || {}, names = Object.keys(at), routine = Array.isArray(w.multi) ? w.multi : [];
      if (!routine.length) for (var i = 0; i < (w.multi || 1); i++) routine.push(names[0]);
      routine.forEach(function (k) { var a = at[k]; if (!a) return; v += avg(a.dice) + (a.mod || 0) + (a.save ? avg(a.save.dice) : 0); top = Math.max(top, TX.dicePart(a.dice)); });
    }
    return v + top;
  };
  TX.critDown = function (w, u) { return TX.worstRound(w) >= Math.max(1, u.hp); };
  TX.coverHedge = !/[?&]nohedge\b/.test((window.location && window.location.search) || ''); // (false: the old judgement, the mean alone -- a door's &nohedge, to watch it the old way; dev/bench16.js mode=hedge1116 runs both)
  // the blows she takes walking out of reach of `by` (each with its reaction): the mean, and the hedged weight she judges by (TX.coverLog, when a bench sets it, keeps each)
  TX.coverOA = function (u, by) {
    var mean = 0, two = 0, hedged = [];
    by.forEach(function (f) { var d = TX.dpr(f), cd = TX.critDown(f, u); mean += d; two += cd ? 2 * d : d; if (cd) hedged.push(f.name); });
    return { mean: mean, hedge: two, oa: TX.coverHedge ? two : mean, cap: u.hp * 0.45, hedged: hedged };
  };
  function DS_R() { return window.DS.R; }
  // a kill is worth its HP and the rounds it will not act; a wound, its share
  TX.worth = function (dmg, w, burns) {
    if (!w || dmg <= 0) return 0;
    if (w.screenPane) return D.generalCut.paneWorth(dmg, w); // (the great screen's glass: js/generalcut.js, 12-23)
    var hp = Math.max(1, w.hp), got = Math.min(dmg, hp), base = got * (0.6 + TX.dpr(w) / Math.max(8, w.maxhp || hp) * 3);
    // a troll not yet burned (10-05, Griz: "troll regen is common world knowledge - a.i. parties would know"; SRD 5.1 Regeneration): a drop that does not burn is undone at its turn --
    // half, and no kill; fire or acid on it (burns) stops the knitting, and a drop with it is the kill. Burned already this round, any drop is the kill (as below)
    // (the one that came for nothing but the objective -- the Skylights' male giant, `missionOnly`, 10-05 -- is worth twice: Pyro has said what they are going for)
    var obj = w.missionOnly ? 2 : 1;
    if (w.regen > 0 && !w.burned) return obj * (burns ? base * 1.3 + (dmg >= hp ? TX.dpr(w) * 3 : 0) : base * (dmg >= hp ? 0.5 : 0.9));
    return obj * (base + (dmg >= hp ? TX.dpr(w) * 1.5 : 0));
  };

  // Called to Account (ours, 10-30; js/grimoire.js): a creature so called takes the caller's radiant for each hit it lands on anyone but the caller (battle.js attack; a spell that
  // harms another, once a cast: M.accountAnswer). What n blows at t, each hitting with chance p, cost it in hit points (its resistance to radiant counted): off a plan's score, 10-31
  // (Griz: the foes' AI reacts to Called to Account, not to a Hunter's Mark)
  TX.accountCost = function (B, u, t, n, p) {
    var a = u.conds && u.conds.accounted;
    return a && t && t.id !== a.by ? n * p * B.typed(u, avg(a.dice), 'radiant').n : 0;
  };

  // ------------------------------------------------------------------ who is who
  function foesOf(B, u) { var fs = AI.heroes(B, u).filter(function (w) { return G.hostile(u, w) && G.standing(w) && !w.regenDown; }), tt = u.conds && u.conds.taunted && D.mpmon && D.mpmon.tauntTarget(B, u, fs); return tt ? [tt] : fs; } // (a troll down and knitting is no one's blow -- only fire or acid matters to it: the burn below, 10-05)
  function alliesOf(B, u) { return B.units.filter(function (w) { return w.side === u.side && !w.dead && !w.fled && !w.left && !w.ethereal; }); }
  TX.foesOf = foesOf; TX.alliesOf = alliesOf;

  // held fast (ai.js turn): tear free first, or fight from where it is? A web or vines hold it for nothing: tear free. A grip: not
  // while the one holding it can be hurt from here -- in its reach, or by a bow or a spell (restrained, its attacks have disadvantage,
  // but a creature with grips to spare takes it again the same round). 10-01e: with the roper's four tendrils the four wrenched free
  // every turn, were caught again, and never struck it -- 176 rounds a fight on the bench. A grip that harms while it holds -- an
  // attack only for the held (the Keeper's Drag Under, the chuul's tentacles), or a hold over the eyes (the cloaker) -- it still tears at
  TX.freeFirst = function (B, u) {
    var r = u.conds.restrained; if (!r || !r.grapple) return true;
    var h = B.units.filter(function (w) { return w.id === r.by; })[0];
    if (!h || h.dead || h.hp <= 0) return true;
    if (u.conds.blinded && u.conds.blinded.by === h.id) return true;
    if (Object.keys(h.attacks || {}).some(function (k) { return h.attacks[k] && h.attacks[k].needsHeld; })) return true;
    if (G.dist(u, h) <= G.armOf(u)) return false;
    return !((u.weapon && u.weapon.ranged) || (u.alt && u.alt.ranged) || TX.caster(u));
  };
  // held by a roper's tendril (10-02, handoff-2026-10-01-the-tendrils-and-ready §4.1): the three ways out weighed -- the escape check (magic.js breakFree: Athletics or
  // Acrobatics, the better; STR at disadvantage while held), a blow at the tendril (battle.js strikeTendril: AC 20 and what is left of its 10 HP, every swing at disadvantage
  // for the restrained), or the fight itself when the holder can be hurt from here (freeFirst). The chance of being free by this action's end decides. The numbers say the
  // escape nearly always -- a held one's blows are at disadvantage against AC 20 -- and the strike once a friend has cut the tendril most of the way through
  TX.freeHow = function (B, u) {
    var r = u.conds.restrained, pE = TX.pEscape(u);
    if (!TX.freeFirst(B, u)) {
      // the fight it would put up from here: the holder in its reach, or a caster (a save spell asks nothing of a held caster) -- fight; a blade's hero whose only reach
      // is a thrown or shot weapon at disadvantage (restrained) weighs that throw against the escape and the turn it buys (10-02: a held hero with a handaxe in the pack
      // "fought" the roper from 15 ft at 16 % a throw, and the fight ran seventeen rounds)
      var h = B.units.filter(function (w) { return w.id === r.by; })[0];
      if (!h || G.dist(u, h) <= G.armOf(u) || TX.caster(u)) return 'fight';
      var th = weapons(u).filter(function (wp) { return wp.ranged && G.range(u, h) <= wp.range[1]; }).map(function (wp) { var s = swing(B, u, h, wp, u.x, u.y); return attacksWith(u, wp) * s.p * s.d; }).sort(function (a, b) { return b - a; })[0] || 0;
      var es = pE * TX.dpr(u) * 0.5;
      if (B.o && B.o.bench) (B.benchLog = B.benchLog || []).push(u.name + ' R' + B.round + ' held, out of reach: the throw ' + th.toFixed(1) + ' | the escape ' + es.toFixed(1));
      if (th >= es) return 'fight';
    }
    var t = r && (r.tendril || r.webbing); // (the webbing on it, 11-16: cut it, or the STR check)
    if (!t) return 'escape';
    var st = D.Battle.tendrilOn(u, u, B.units); if (!st) return 'escape';
    var pS = TX.pCut(B, u, st, u.weapon);
    if (B.o && B.o.bench) (B.benchLog = B.benchLog || []).push(u.name + ' R' + B.round + ' held: the escape ' + pE.toFixed(2) + ' | cut the tendril ' + pS.toFixed(2));
    return pS > pE ? 'strike' : 'escape';
  };
  // the chance breakFree's check makes its DC: the better of STR (Athletics) and DEX (Acrobatics) against a grip, STR against a web, with the edges each has (as breakFree looks)
  TX.pEscape = function (u) {
    var r = u.conds.restrained; if (!r) return 1;
    var dc = r.net && D.features && D.features.netDC ? D.features.netDC(u) : r.dc; // (the net on a dragger's hook: 14 -- js/features.js THE NET ON THE HOOK, 11-26)
    var grip = r.grapple || r.kind === 'tentacles', en0 = u.conds.enlarged, best = 0;
    ['str', 'dex'].forEach(function (ab) {
      if (ab === 'dex' && !grip) return;
      var ce = RU.checkEdges(u, ab), s = ab === 'str';
      var adv = !!(s && en0 && !en0.down) || ce.adv.length > 0, dis = !!(u.conds.poisoned || u.conds.frightened || (s && r.weak) || (s && en0 && en0.down)) || ce.dis.length > 0;
      var bonus = D.mod(u.abil[ab]) + (u.cls === 'fighter' || (!s && u.cls === 'rogue') ? u.prof : 0) - RU.shaken(u);
      var p = clamp((21 - (dc - bonus)) / 20, 0, 1); p = adv && !dis ? 1 - (1 - p) * (1 - p) : dis && !adv ? p * p : p;
      if (p > best) best = p;
    });
    return best;
  };
  // the chance the blows of one action cut a tendril through: the weapon's swings at its AC (each hit the weapon's dice), against what is left of its HP -- the hits needed,
  // and the odds of landing that many (from square (x, y) when given: the AI weighing a move)
  TX.pCut = function (B, u, st, wp, x, y) {
    if (!wp || !wp.name || u.conds.disarmed || !st || !st.held.conds.restrained) return 0;
    var t = st.held.conds.restrained.tendril || st.held.conds.restrained.webbing, e = RU.edges(u, st, wp, x, y), ac = t.ac + (wp.ranged ? G.los(u, st, x, y).cover : 0);
    e.adv = e.adv.filter(function (a) { return !/flanking/.test(a); }); var net = e.adv.length && !e.dis.length ? 1 : e.dis.length && !e.adv.length ? -1 : 0;
    var n = attacksWith(u, wp), p = TX.pHit(wp.atk + (e.pen || 0) + (u.conds.blessed ? 2.5 : 0), ac, net), d = avg(wp.dice) + (wp.mod || 0) + (u.conds.raging && !wp.ranged ? 2 : 0) + (wp.flame && u.conds.ablaze ? avg(wp.flame) : 0);
    if ((t.immune || []).indexOf(wp.type) >= 0) return 0;
    if ((t.vuln || []).indexOf(wp.type) >= 0) d *= 2; // (the webbing and fire, 11-16)
    var need = Math.max(1, Math.ceil(t.hp / Math.max(0.1, d))), pr = 0;
    for (var k = need; k <= n; k++) pr += choose(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k);
    return pr;
  };
  function choose(n, k) { var r = 1; for (var i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; }
  // the held one's blows at its own tendril (freeHow said strike): the Attack action at it, swing after swing, till it is cut or the swings are spent
  TX.strikeHeld = function* (B, u) {
    var T = u.turn, st = D.Battle.tendrilOn(u, u, B.units);
    while (st && (T.action || T.attacksLeft) && !u.dead && u.hp > 0) {
      yield* B.exec(u, { do: 'attack', target: st });
      st = D.Battle.tendrilOn(u, u, B.units);
    }
  };
  // the sanctuaried and the charmer are no targets (Sanctuary: a WIS save first; charmed: never its charmer)
  function fair(B, u, w) { return !(w.conds.charmedBy && false); }

  // ------------------------------------------------------------------ weapons: every one it carries
  function weapons(u) {
    var out = [];
    if (u.conds.disarmed) return out; // (dropped: Command's DROP, Fear, Heat Metal)
    if (u.weapon && u.weapon.name) out.push(u.weapon);
    // (a piker holding the rank behind its shield wall throws nothing: its pike is the rank's -- RULED 2026-11-20 "for test AI", Griz: "4 - good for test AI"; js/features.js F.aiWall)
    // (EVERYONE'S SINCE 12-08 -- Griz: "veto that rule for everyone like for the dwarves": set in the rank with no foe in its pike's reach, it throws, as the garrison's blocks have since 12-02 -- js/features.js F.rankThrow; with one in reach, or on its way to the rank, nothing, as before)
    if (u.alt && u.alt.name && !(carriedThrow(u, u.alt) && !canDraw(u)) && !(u.turn && u.turn.rankHeld && u.alt.ranged && !(D.features && D.features.RANK_THROW_ALL !== false && D.features.rankThrow && D.features.rankThrow(u)))) out.push(u.alt);
    return out;
  }
  // a carried weapon thrown (the ALT: the kit's handaxes, a card's dagger) is drawn first -- a hand free for it and the turn's one free object interaction (the throw, RULED 11-11,
  // battle.js Battle.throwSrcs): the AI pays what a player pays, one carried throw a turn
  function carriedThrow(u, wp) { return !!(wp && wp.thrown && wp === u.alt); }
  function canDraw(u) { return D.Battle.drawHand(u) && !(u.turn && u.turn.freeObj); }
  function isRanged(wp) { return !!(wp && wp.ranged); }
  // the Attack action's swings: Extra Attack, a loading weapon's one; Haste's one more, Slow's one only (js/grimoire.js)
  function attacksWith(u, wp) { if (u.combo && wp === u.combo[0]) return u.turn && u.turn.slowed ? 1 : u.combo.length; /* (a combo's every swing, the General's claw, claw, bite -- 11-10) */ var n = wp.loading ? 1 : (u.attacksBase || (typeof u.attacks === 'number' ? u.attacks : 1) || 1); if (u.turn && u.turn.slowed) return 1; if (carriedThrow(u, wp)) return 1; /* (one draw a turn: the throw, 11-11) */ return Math.min(D.Battle.thrownLeft(u, wp), n + (u.turn && u.turn.hasteAction ? 1 : 0)); } // (no more throws than handaxes: battle.js spendThrow)
  // one swing's worth at t from square (x, y): the hit chance with what the square gives (flank, the dark, long range), the
  // dice, a rogue's sneak, a smite in hand
  function swing(B, u, t, wp, x, y) {
    var e = RU.edges(u, t, wp, x, y), ac = RU.ac(t) + (wp.ranged ? G.los(u, t, x, y).cover : 0);
    var p = TX.pHit(wp.atk + (e.pen || 0) + (u.conds.blessed ? 2.5 : 0), ac, e.net), d = avg(wp.dice) + (wp.mod || 0);
    if (u.conds.raging && !wp.ranged) d += 2;
    if (u.conds.divineFavor) d += 2.5;
    if (D.features && D.features.strikeBonus) d += D.features.strikeBonus(u, wp); // (a cleric's Divine Strike, 8: once a turn, and a cleric swings once)
    if (t.conds.marked && t.conds.marked.by === u.id && !(M.zoneGlobed && M.zoneGlobed(B, t.conds.marked, t))) d += 3.5; // (a mark on one inside a Globe of Invulnerability it was cast from outside of adds nothing)
    var sneak = 0;
    if (u.cls === 'rogue' && (wp.finesse || wp.ranged) && e.net >= 0 && (e.net > 0 || B.units.some(function (w) { return w !== u && w.side === u.side && G.standing(w) && RU.allyNear(w, t); }))) sneak = avg(RU.sneakDice(u));
    // a hit on one asleep or paralyzed from within 5 ft is a critical hit (SRD 5.1, unconscious and paralyzed; battle.js attack): the dice twice, the sneak too (11-14, the AI lane's
    // 11-03 item 3 -- wut threw a handaxe at a sleeping hobgoblin from long range instead of closing for the sure critical)
    if ((t.conds.asleep || t.conds.paralyzed) && G.dist(u, t, x, y) <= 5) { d += avg(wp.dice); sneak *= 2; }
    return { p: p, d: d, sneak: sneak, net: e.net };
  }
  // THE WALK'S TOLL (2026-11-26, the seat ai-1126 -- Griz, on his Fare Home record, where Drill and Bruin ran past a set soldier into two readied pikes to reach the rank behind:
  // "that's 'readied pikes not weighed' or something else?" -- both: till now only the foes beside the walker where it STARTED were priced, the 11-14 lines below). The walk to
  // square e by the way G.reach found it (G.path), every reach it passes through: a foe able to react whose reach a step of it LEAVES swings as it goes (battle.js provoke: a
  // melee one, with its reaction, that can act -- none when the walker disengaged), and a foe with a blow READIED "when a foe comes within reach" (battle.js readyHook: its
  // trigger 'near', not a bow's or a spell's "into sight") whose reach a step or the end ENTERS springs it, Disengage or no. Each such foe once -- it has the one reaction --
  // at half a round of its blows, as the walk off was priced
  TX.walkToll = function (B, u, rm, e) {
    if (!e || !rm || (e.x === u.x && e.y === u.y)) return 0;
    var path = G.path(rm, e.x, e.y); if (!path || !path.length) return 0;
    var T = u.turn || {}, toll = 0;
    AI.heroes(B, u).forEach(function (w) { // (the ones it KNOWS of: one hidden and not found is no toll -- the mound lying in the Glowseep, the bugbears in the breach)
      if (!G.hostile(u, w) || !G.standing(w) || w.object || w.familiar || w.riding || !RU.canAct(w) || w.reaction === 0 || w.conds.turned) return;
      var rd = w.ready, near = !!rd && (rd.trigger || 'near') === 'near' && !(rd.what === 'spell' || (rd.wp && rd.wp.ranged) || rd.see) && !(rd.had && rd.had[u.id]);
      var arm = G.armOf(w), rr = near ? G.reachOf(w, rd.wp && rd.wp.reach) : 0, oa = !T.disengaged && !(w.weapon && w.weapon.ranged) && !u.ethereal;
      if (!oa && !near) return;
      var inR = G.dist(u, w) <= arm, paid = false;
      for (var i = 0; i < path.length && !paid; i++) {
        var d = G.dist(u, w, path[i][0], path[i][1]);
        if (near && d <= rr) paid = true;
        else if (oa && inR && d > arm) paid = true;
        inR = d <= arm;
      }
      if (paid) toll += TX.oneBlow(w);
    });
    return toll;
  };
  // the one blow a reaction buys: a stat block's, half its round as the walk off was priced (11-14); a class one's, a swing of the weapon in its hand at the 0.65 a blow lands
  // for (and a rogue's sneak) -- not TX.dpr's spell floor: a cleric's opportunity attack is her mace, not her slots
  TX.oneBlow = function (w) {
    if (typeof w.attacks !== 'number') return TX.dpr(w) * 0.5;
    var wp = w.weapon || {}; return 0.65 * (avg(wp.dice) + (wp.mod || 0)) + (w.cls === 'rogue' ? avg(RU.sneakDice(w)) * 0.6 : 0);
  };
  // the one hardest blow w has, landed as a critical (its dice twice): what a single swing at u -- an opportunity attack -- could do at its worst
  TX.hardBlow = function (w) {
    if (!w || w.hp <= 0 || w.dead) return 0;
    if (typeof w.attacks === 'number') { var wp = w.weapon || {}, sn = w.cls === 'rogue' ? avg(RU.sneakDice(w)) : 0; return avg(wp.dice) + TX.dicePart(wp.dice) + (wp.mod || 0) + 2 * sn; }
    var at = w.attacks || {}, top = 0;
    Object.keys(at).forEach(function (k) { var a = at[k]; if (!a || a.ranged || !a.dice) return; top = Math.max(top, avg(a.dice) + TX.dicePart(a.dice) + (a.mod || 0) + (a.save ? avg(a.save.dice) : 0)); });
    return top;
  };
  // A SWING THAT WOULD END A HELD SPELL PAYS THAT SPELL'S VALUE (2026-11-26, the seat ai-1126 -- Griz: "does not recast vs recast weighed against dropping concentration cost (for
  // all conc spells?)"; a new concentration spell is already docked what the old one holds, spellPlans below). The spells that end on an act at another: Called to Account
  // (ours; battle.js attack "an attack at another", magic.js cast "a spell at another") -- in his Fare Home record wut called the Chief to account and swung at the other
  // bugbear the same turn. What a blow or a harmful spell at t would cost u in the spell it holds: its value (castGo's u.conc.value), or 0
  TX.concBreak = function (B, u, t) {
    if (!u.conc || !t || t.id == null || !G.hostile(u, t)) return 0;
    if (u.conc.id === 'calledtoaccount' && M.accountedBy) { var a = M.accountedBy(B, u); if (a && a !== t) return u.conc.value != null ? u.conc.value : 6; }
    return 0;
  };
  // one with a cantrip to stand off with that can take the front all the same: armoured (AC 16 or better as it stands) and at half its hit points or more (weaponPlans, keepOff)
  TX.frontable = function (u) { return !!(u && TX.caster(u) && RU.ac(u) >= 16 && u.hp >= u.maxhp * 0.5); };
  // the best weapon plan: from the squares it can walk to this turn, the target and weapon worth most
  TX.HOOK_WORTH = 40; // (the deciding weight: his "the footmen and sergeants to focus dragged heroes")
  function weaponPlans(B, u, fs) {
    var T = u.turn, out = [];
    if (!T.action && !T.attacksLeft) return out;
    var rm = G.reach(u, T.move), here = rm[u.x + ',' + u.y] || { x: u.x, y: u.y, cost: 0, stand: true };
    // the blows a walk off costs (11-14, the AI lane's §2.8, "weaponPlans walks out of reach with no opportunity-attack cost"): each foe beside it now, able to react, that a square
    // leaves the reach of swings as it goes -- half a round of its blows, none when it disengaged (as a caster's step is weighed: castFrom, below)
    // (2026-11-26: every reach the walk passes through, and the blows readied for it -- TX.walkToll, above; the square's toll kept on it, one reckoning a square)
    var oaOf = function (e) { if (e.toll == null) e.toll = TX.walkToll(B, u, rm, e); return e.toll; };
    // PROTECTION in the AI's hands (11-14, the AI lane §2.11: "the AI never stands a Protection fighter beside a friend" -- benched four fights, it stood 30-50 ft off every time):
    // a square within 5 ft of a friend that foes are on is worth the reaction's disadvantage there -- about a quarter of the hardest blow coming at that friend (battle.js attack's
    // `prot`: a shield-bearer of its side within 5 ft of the one attacked, who sees the attacker)
    var guards = u.style === 'protection' && u.src && u.src.equip && u.src.equip.shield && u.reaction !== 0 ? alliesOf(B, u).filter(function (w) { return w !== u && !w.object; }) : [];
    var guardOf = function (e) { var v = 0; guards.forEach(function (w) { if (G.dist(u, w, e.x, e.y) > 5) return; G.foesNear(w, w.x, w.y, 5).forEach(function (f) { v = Math.max(v, TX.dpr(f) * 0.25); }); }); return v; };
    // (the one on a fellow's hook, 11-26: struck from where it stands; walked to only when no one else of theirs stands in its reach -- as the footman's, js/features.js F.hookPrey)
    var hookBusy = D.features && D.features.onHook ? G.foesNear(u, u.x, u.y, G.reachOf(u)).some(function (w) { return !w.object && !D.features.onHook(w); }) : false, hookFree = function (e) { return e === here || !hookBusy; };
    // STANDING WITH THE FRONT (2026-11-26, the seat ai-1126 -- the lean Griz took, "A value for standing with the front, so the back line stops parking", after his "we know
    // the why of the back line?": a plan was scored by that turn's own damage alone, so Ingrith -- AC 18, 32 hp, a mace -- cast Sacred Flame (3.41) from her start square for
    // nineteen rounds over a strike (1.7) while the front died). One who has a cantrip to stand off with but can take the front (TX.frontable: AC 16 or better, half its hit
    // points or more) counts, for a blow in melee at t, what its standing there buys the friends already in t's reach: a share of t's round of blows drawn off them (a
    // quarter; half that when none of them is hurt) and the flank it gives (a point). Nothing with no friend there, and nothing for a robed one. Modest: it tips a near thing
    var frontOf = TX.frontable(u) ? function (t) {
      var fr = alliesOf(B, u).filter(function (w) { return w !== u && G.standing(w) && !w.object && !w.familiar && G.dist(w, t) <= G.reachOf(t); });
      if (!fr.length) return 0;
      return TX.dpr(t) * (fr.some(function (w) { return w.hp < w.maxhp * 0.6; }) ? 0.25 : 0.125) + 1;
    } : null;
    var squares = [here];
    Object.keys(rm).forEach(function (k) { var e = rm[k]; if (e.stand && !(e.x === u.x && e.y === u.y) && !(M.globeLeaveHarm && M.globeLeaveHarm(B, u, e.x, e.y))) squares.push(e); }); if (u.standSlam) squares = [here]; // (the General's Beholda swings at who comes to her, and floats to nobody to do it: js/mpmon.js, 12-23) // (never out of the globe that freed it: what it holds off takes hold again -- 11-14, the AI lane §2.8)
    weapons(u).forEach(function (wp) {
      var n = attacksWith(u, wp), rng = wp.ranged ? wp.range[1] : G.reachOf(u, wp.reach);
      var best = null;
      fs.forEach(function (t) {
        if (!M.sees(B, u, t) && G.dist(u, t) > 5 && wp.ranged) return;
        squares.forEach(function (e) {
          var d = G.dist(u, t, e.x, e.y);
          if (d > rng) return;
          if (wp.ranged && !G.los(u, t, e.x, e.y).clear) return;
          var near = G.foesNear(u, e.x, e.y, 5).length;
          var s = swing(B, u, t, wp, e.x, e.y), dmg = n * s.p * s.d + s.p * s.sneak;
          if (u.combo && wp === u.combo[0]) dmg = u.combo.slice(0, n).reduce(function (a, w) { var sw = swing(B, u, t, w, e.x, e.y); return a + sw.p * sw.d; }, 0); // (claw, claw, bite: each swing its own dice)
          var sc = TX.worth(dmg, t, !!(wp.flame && u.conds.ablaze)) - TX.accountCost(B, u, t, n, s.p) - TX.concBreak(B, u, t); // (a Flame Tongue alight burns a troll: TX.worth, 10-05) (Called to Account: the radiant each hit on anyone but the caller costs it) (TX.concBreak: a blow at another ends the call it holds, 11-26)
          // (THE RANKS FINISH WHAT THE HOOK HOLDS, 11-26 -- the study of the drag's lean 2, his "the footmen and sergeants to focus dragged heroes": a trained rank, not a dragger,
          // with one on a fellow's hook that this blow can reach counts it far the better blow (TX.HOOK_WORTH) -- js/features.js F.hookHeldFor; the footmen's is js/ai.js the brute)
          if (hookFree(e) && D.features && D.features.hookHeldFor && D.features.hookHeldFor(B, u, t)) sc += TX.HOOK_WORTH;
          if (frontOf && !wp.ranged) { if (t._frontW == null || t._frontR !== B.round + ':' + u.id) { t._frontW = frontOf(t); t._frontR = B.round + ':' + u.id; } sc += t._frontW; } // (standing with the front, above: reckoned once a target)
          // walking into their reach costs a little; a bowman beside a foe (disadvantage is in the edges already) would rather not; harmful ground on the way and where it ends,
          // in hit points (`harm`, `stayHp`: js/grid.js G.reach, js/ai.js harmful ground -- 11-18)
          sc -= e.cost / 30 + (e.harm || 0) + (e.stayHp || 0) + (wp.ranged && near ? 2 : 0) + (!wp.ranged && near > 1 ? (near - 1) * 1.5 : 0) + (e === here ? 0 : oaOf(e)) - (guards.length ? guardOf(e) : 0);
          if (!best || sc > best.score) best = { score: sc, t: t, e: e, wp: wp, why: (wp.ranged ? 'shoots ' : 'strikes ') + t.name };
        });
      });
      if (best) out.push({ kind: 'weapon', score: best.score, why: best.why, at: best.e || null, go: function* () { yield* walk(B, u, best.e); yield* swingAll(B, u, best.wp, best.t); } });
    });
    return out;
  }
  function* walk(B, u, e) {
    if (!e || (e.x === u.x && e.y === u.y) || u.dead || u.hp <= 0) return;
    yield* AI.walkTo(B, u, e);
  }
  // the Attack action: every attack it has, the first at the chosen target, the rest at whoever is weakest in reach
  function* swingAll(B, u, wp, t0) {
    var T = u.turn;
    if (u.dead || u.hp <= 0) return;
    if (!T.attacksLeft) { if (!T.action) return; T.action = 0; T.attackAction = true; T.attacksLeft = attacksWith(u, wp); T.hasteAction = 0; T.atkN = (T.atkN || 0) + 1; } // (the AI takes Haste's one with its Attack: attacksWith counts it)
    var keep = u.weapon; u.weapon = wp; T.swung = wp; if (wp !== keep) u.heldArm = keep; // (heldArm: what stays in its hand while it swings another -- a set pike's throw from the rank does not let the pike go: js/features.js F.pikeArm, 12-08) // (T.swung: the weapon of the Attack action -- the off hand's swing wants the main one, melee: TX.offhandAfter)
    var rng = wp.ranged ? wp.range[1] : G.reachOf(u, wp.reach), first = true, caller = u.conds.accounted && u.conds.accounted.by; // (caller: Called to Account -- the blows after the first go at the one that called it, in reach)
    // Reckless Attack (the barbarian, 2): advantage on its STR swings this turn, and at it till its next (js/features.js decides)
    if (!wp.ranged && D.features && D.features.reckless(u) && !u.conds.reckless) { u.conds.reckless = { till: { who: u.id, at: 'start', n: 1 } }; B.card(['{r}' + (u.side === 'foe' ? AI.the(B, u) : u.name) + ' swings recklessly.{/}'], 160); }
    while (T.attacksLeft > 0 && !u.dead && u.hp > 0) {
      var t = first && t0 && G.standing(t0) && (wp.ranged ? G.range : G.dist)(u, t0) <= rng ? t0 : foesOf(B, u).filter(function (w) { return (wp.ranged ? G.range : G.dist)(u, w) <= rng && (!wp.ranged || G.los(u, w).clear); }).sort(function (a, b) { return (b.id === caller) - (a.id === caller) || (TX.concBreak(B, u, a) > 0) - (TX.concBreak(B, u, b) > 0) || a.hp - b.hp; })[0]; // (the one it holds to account before another, whose blow would end the call: TX.concBreak, 11-26)
      first = false;
      if (!t || B.thrownLeft(u, wp) <= 0) break; // (the handaxes all thrown: battle.js spendThrow)
      if (carriedThrow(u, wp)) { if (T.freeObj) break; T.freeObj = true; } // (its draw, the turn's free one: one carried throw a turn -- the throw, 11-11)
      var wNow = u.combo && wp === u.combo[0] ? u.combo[Math.max(0, u.combo.length - T.attacksLeft)] || wp : wp; // (the combo's swing in its order: claw, claw, bite)
      // TWIN STRIKE where it can be paid (11-12, the twin strike seat: the class AI swung ATTACK then OFF HAND since 11-03 night -- the lane's lean, "teach it TWIN STRIKE when the bench
      // says it pays": the desk's numbers, one weapon's damage d at a 65% hit, two-weapon fighting 2.6 d, a Twin Strike and a swing 2.8 d, two Twin Strikes 3.0 d). The main weapon of the pair,
      // in melee: the strike takes the bonus and a swing, or two swings for three attacks (battle.js Battle.twinPay); the exec spends them
      if (wp === keep && !wp.ranged && D.Battle.twinOpen(u)) { var al = T.attacksLeft; yield* B.exec(u, { do: 'twinstrike', target: t }); if (u.conds.hidden) delete u.conds.hidden; if (T.attacksLeft === al) break; continue; } // (nothing spent -- charmed at it: no loop)
      T.attacksLeft--;
      yield* B.attack(u, t, wNow);
      if (u.conds.hidden) delete u.conds.hidden;
    }
    T.attacksLeft = 0;
    u.weapon = keep; delete u.heldArm;
  }
  TX.swingAll = swingAll;

  // ------------------------------------------------------------------ spells: each castable one at its best use
  function slotOf(e) { return e.levels && e.levels.length ? e.levels[0] : e.level; }
  // a spell's weight at a use: damage worth, control worth, a heal, a buff -- the spell's own `ai` where it has one
  // the spells that give hit points back (the no-foe branch of TX.turn tends the hurt with them first: heal on a plan, 12-19)
  TX.HEALS = /^(curewounds|healingword|masscurewounds|masshealingword|prayerofhealing|heal|massheal|goodberry)$/;
  // (TX.weighing: whose spells are being weighed, for what a target's save owes to the one casting -- js/traditions.js, the Open Question)
  function spellPlans(B, u, fs, allies) { var k = TX.weighing; TX.weighing = u; try { return spellPlans0(B, u, fs, allies); } finally { TX.weighing = k; } }
  function spellPlans0(B, u, fs, allies) {
    var out = [], list = M.list(B, u).filter(function (e) { return e.ok; });
    list.forEach(function (e) {
      var ev = (M.EFFECT && M.EFFECT[e.id] && M.EFFECT[e.id].ai) || TX.EVAL[e.id] || TX.EVAL['shape:' + e.g.shape];
      if (!ev) return;
      var slot = slotOf(e), best = null;
      // the Globe of Invulnerability (SRD 5.1; js/grimoire.js M.globed): a creature inside one it is outside of is no candidate for a spell of the globe's level or
      // lower -- not a victim among the foes (a spell that takes a creature: the areas keep every foe as a place to aim, and TX.bestArea drops the shut ones from
      // what an area catches), not an ally to buff or heal -- or the slot is spent on nothing (10-01, Griz: "Yes to Longstriding Hastened Globe runners")
      var takes = /^(single|attack|rays|darts|splash|touch|allies)$/.test(e.g.shape) && e.g.side !== 'ally' && (e.g.shape !== 'allies' || e.g.side === 'foe'); // (the foes are victims here -- not where they are only the threat a buff weighs)
      var fsE = takes ? fs.filter(function (w) { return !M.globeShuts(B, u, e.g, w); }) : fs, alE = allies.filter(function (w) { return !M.globeShuts(B, u, e.g, w); });
      try { best = ev(B, u, e, slot, fsE, alE); } catch (err) { if (D.lastError == null) D.lastError = err; best = null; }
      if (!best) return;
      // fire or acid on a troll not yet burned (10-05, Griz: "troll regen is common world knowledge - a.i. parties would know"): its knitting stopped at its turn, so the drop that
      // follows is the kill -- worth its blows twice more for each one the spell takes (a single target, its rays, or what an area catches)
      var spD = M.data(e.id) || {};
      if (/fire|acid/.test((spD.el || '') + ' ' + (spD.el2 || ''))) {
        var hitT = best.caught || (best.t && best.t.id != null ? [best.t] : best.t && best.t.units ? best.t.units : []);
        hitT.forEach(function (w) { if (w && G.hostile(u, w) && w.regen > 0 && !w.burned && !w.regenDown) best.score += TX.dpr(w) * 2; });
      }
      if (u.conds.accounted && spD.dmg && !(best.t && best.t.id === u.conds.accounted.by)) best.score -= B.typed(u, avg(u.conds.accounted.dice), 'radiant').n; // (Called to Account: a spell that harms another is answered once a cast -- M.accountAnswer)
      if (e.id !== 'calledtoaccount' && best.t && best.t.id != null) best.score -= TX.concBreak(B, u, best.t); // (a spell at another ends the call it holds: TX.concBreak, 11-26)
      if (D.features && D.features.metaPlan) D.features.metaPlan(B, u, e, slot, best, ev, fs, allies); // (a sorcerer's metamagic on the plan, even one its friends spoil without it: js/features.js)
      if (!(best.score > 0)) return;
      // concentration: a new one must be worth more than what the old one still holds
      if (e.g.conc && u.conc && !(e.g.free && u.conc.id === e.id)) best.score -= (u.conc.value || 6);
      // the Harbinger's Drink Light (js/traits.js TR.drinker): a levelled spell he would drink now is worth what he leaves of it -- none at 3rd and under -- and costs its slot
      // all the same; once his reaction is spent on someone else's spell, it is worth casting again (11-03 night, his "casting a fireball after he drank someone elses spell
      // would be good tactic")
      if (e.level > 0 && !(e.g.free || e.g.again || e.g.move) && D.traits && D.traits.drinker) { var dk = D.traits.drinker(B, u); if (dk) { var dkC = D.traits.drinkChance(dk, e.level); best.score = best.score * (1 - dkC) - dkC * Math.min(((dk.drinkLight && dk.drinkLight.per) || 0) * e.level, Math.max(0, dk.maxhp - dk.hp)); } } // (and what a drink gives him: he heals per a level of it -- 12-19, the AI lane's 12-11 item 5, Aurdin's Greater Invisibility drunk in his Harbinger card) // (the spell's own level, as the drink reads it -- not the slot)
      // a slot is dear: a leveled spell must beat what a cantrip or a swing would do by its level's cost (a spell already paid for is free)
      if (e.level > 0 && !e.g.free) best.score -= slot * 1.2 + TX.paceCost(B, u, slot); // (TX.paceCost: the day's fights still to come, 11-26)
      if (best.score <= 0) return;
      out.push({ kind: 'spell', id: e.id, level: e.level, score: best.score, why: e.name + (best.t && best.t.name ? ' on ' + best.t.name : '') + (best.meta ? ' (' + best.meta.name + ')' : ''), bonus: e.g.time === 'B', heal: TX.HEALS.test(e.id), meta: best.meta || null, at: best.from || null, go: castGo(B, u, e, slot, best) }); // (at: the square it walks to first -- TX.awayTurn, 12-05)
    });
    return out;
  }
  // THE SLOTS PACED ACROSS A MODULE'S DAY (2026-11-26, the seat ai-1126 -- the lean Griz took with the first batch, "Slots paced when the module says more fights come before
  // a long rest": in his Fare Home record the party's AI spent the day's slots in fight one -- into the Ledger's squad with 2 of 13, into the bugbear with 3 -- and both bad
  // fights started near dry). TX.fightsToRest: in a Pocket DM module's fight (B.o.pocket; the Pocket under the fight on D.scenes, its run's plan -- each slot's `rest`,
  // data/modules.js), the fights still to come after this one before a long rest (a warlock's: before any rest, its slots a short rest's); 0 anywhere else, and in the last
  // fight before the rest, which spends freely. TX.paceCost: what a levelled spell costs on top of its slot -- a little for each fight to come (two at most), and much more once
  // the caster has spent this fight's share of what it came in with (its slots at its first weighing here, over the fights they must last). Never while one of its own is down or
  // it is under four tenths of its hit points: a fight being lost is not saved for. The seat's numbers, standing for his overrule (TX.PACE); Divine Smite is battle.js's and is
  // not paced here
  TX.PACE = { each: 0.6, over: 6, more: 3 };
  TX.fightsToRest = function (B, u) {
    if (!B || !B.o || !B.o.pocket || !u || u.side !== 'party') return 0;
    var pk = (D.scenes || []).filter(function (s) { return s && s !== B && s.st && s.st.run && s.st.run.module && s.st.run.plan; })[0], run = pk && pk.st.run;
    if (!run) return 0;
    var rested = function (sl) { var r = (sl && sl.rest) || {}; return !!(r.long || (u.cls === 'warlock' && r.short)); }, n = 0;
    for (var i = run.rung - 1; i >= 0 && i < run.plan.length - 1 && !rested(run.plan[i]); i++) n++;
    return n;
  };
  TX.paceCost = function (B, u, slot) {
    var F = Math.min(2, TX.fightsToRest(B, u)); if (!F) return 0;
    if (u.hp < u.maxhp * 0.4 || alliesOf(B, u).some(function (w) { return w.hp <= 0 && !w.object && !w.familiar && !w.summon; })) return 0;
    var now = (u.slots || []).reduce(function (s, k) { return s + (k || 0); }, 0);
    var pc = B.paceAt = B.paceAt || {}; if (pc[u.id] == null) pc[u.id] = now;
    var P = TX.PACE, spent = pc[u.id] - now, share = Math.ceil(pc[u.id] / (TX.fightsToRest(B, u) + 1));
    return slot * P.each * F + (spent >= share ? P.over * F + P.more * (spent - share) : 0);
  };
  function castGo(B, u, e, slot, best) {
    return function* () {
      if (best.from) yield* walk(B, u, best.from);
      if (u.dead || u.hp <= 0) return;
      // it may no longer be castable (the move provoked, it was held)
      var now = M.list(B, u).filter(function (x) { return x.id === e.id && x.ok; })[0];
      if (!now) return;
      var target = best.t;
      if (best.value != null) u._castValue = best.value;
      if (best.meta && !u.turn.quicken) u.turn.meta = best.meta; // (the metamagic the plan was weighed with: js/features.js M.cast pays and applies it)
      yield* B.exec(u, { do: 'cast', id: e.id, slot: best.slot || slot, target: target });
      u.turn.meta = null;
      if (u.conc && u.conc.id === e.id && u.conc.value == null) u.conc.value = best.keep != null ? best.keep : Math.max(4, best.score * 0.6);
    };
  }
  TX.spellPlansFor = function (B, u) { return spellPlans(B, u, foesOf(B, u), alliesOf(B, u)); };
  TX.EVAL = {};
  var EV = TX.EVAL;
  function inRangeOf(u, g, w, x, y) { return (M.touchRange(g) || (g.range || 5) <= 5 ? G.dist : G.range)(u, w, x, y) <= (g.range || 5); } // (a touch by squares, a range by the true distance: magic.js targetOK)
  // the squares a ranged spell attack is weighed from (11-14, the AI lane's lead of 11-03 night: the Snoot's patrol ladies cast about fourteen Eldritch Blasts "dis: in melee" at
  // Barley, 1 hp and AC 19, never a step away nor another target): where it stands, and -- a foe beside it and feet left -- the nearest square on its walk with no foe beside it,
  // that square's price the opportunity attacks the step gives (half a round of each one's blows, none when it disengaged) -- weighed at half, since the step clears the turns
  // after this one too, where staying is the same disadvantage again (the show's patrol lady at 5, a paladin beside her: one turn's gain never paid one blow) -- and no such
  // step when those blows could drop it
  function castFrom(B, u, g) {
    var out = [{ x: u.x, y: u.y, oa: 0, cost: 0, price: 0 }], T = u.turn;
    if (!g || !(g.range > 5) || !T || !(T.move > 0) || u.conds.restrained || u.conds.grappled || u.conds.dancing) return out;
    var press = G.foesNear(u, u.x, u.y, 5).filter(function (w) { return RU.canAct(w); });
    if (!press.length) return out;
    var oa = T.disengaged ? 0 : press.reduce(function (s, w) { return s + TX.dpr(w) * 0.5; }, 0);
    if (oa * 2 >= u.hp) return out;
    var rm = G.reach(u, T.move), off = null;
    Object.keys(rm).forEach(function (k) { var e = rm[k]; if (!e.stand || (e.x === u.x && e.y === u.y) || G.foesNear(u, e.x, e.y, 5).length || (M.globeLeaveHarm && M.globeLeaveHarm(B, u, e.x, e.y))) return; if (!off || e.cost < off.cost) off = e; });
    if (off) out.push({ x: off.x, y: off.y, oa: oa, cost: off.cost, price: oa * 0.5 + off.cost / 30, e: off });
    return out;
  }
  TX.castFrom = castFrom;
  function castSees(u, g, t, q) { return !q.e || (G.range(u, t, q.x, q.y) <= g.range && G.los(u, t, q.x, q.y).clear); }
  // a spell attack (Fire Bolt, Guiding Bolt ...)
  EV['shape:attack'] = function (B, u, e, slot, fs) {
    var sp = e.sp, g = e.g, d = avg(M.dice(sp, u, slot)), best = null, spec = { spell: true, ranged: g.range > 5, range: [g.range, g.range] };
    castFrom(B, u, g).forEach(function (q) {
      fs.forEach(function (t) {
        if (!M.targetOK(B, u, g, t) || !castSees(u, g, t, q)) return;
        var ed = RU.edges(u, t, spec, q.x, q.y), p = TX.pHit(u.spellAtk, RU.ac(t) + G.los(u, t, q.x, q.y).cover, ed.net);
        // (its chance times what a hit is worth, 11-14: TX.worth(p * d) took a 1 hp one's drop as sure at any chance -- the patrol lady's Chill Touch "dis: in melee" at the paladin beside her)
        var sc = p * TX.worth(d, t) + (M.EFFECT && M.EFFECT[e.id] && M.EFFECT[e.id].rider ? M.EFFECT[e.id].rider(B, u, t, p) : 0) - q.price;
        if (!best || sc > best.score) best = { score: sc, t: t, from: q.e };
      });
    });
    return best;
  };
  EV['shape:rays'] = function (B, u, e, slot, fs) {
    var n = (e.g.n || 1) + Math.max(0, slot - e.level), d = avg(e.sp.dmg) + (e.dmgAdd || 0), list = fs.filter(function (t) { return M.targetOK(B, u, e.g, t); }); // (dmgAdd: Eldritch Blast's agony, js/grimoire.js)
    if (!list.length) return null;
    var spec ={ spell: true, ranged: e.g.range > 5, range: [e.g.range, e.g.range] }, best = null;
    castFrom(B, u, e.g).forEach(function (q) {
      // each one by what a ray at it is worth from this square (its edges -- in melee, a prone one -- and its cover), the weakest first among equals (11-14: the hit's chance was
      // read at no edge and the weakest always first, so a ray at disadvantage on the 1 hp halfling beside it outweighed one at the elf 18 hp across the room). A ray is worth its
      // chance to hit times what a hit is worth: TX.worth(p * d) counted a 1 hp one's drop as certain whenever p * d reached 1, however poor the chance
      var ls = list.filter(function (t) { return castSees(u, e.g, t, q); }).map(function (t) { var p = TX.pHit(u.spellAtk, RU.ac(t) + G.los(u, t, q.x, q.y).cover, RU.edges(u, t, spec, q.x, q.y).net); return { t: t, p: p, v: p * TX.worth(d, t) }; });
      if (!ls.length) return;
      ls.sort(function (a, b) { return b.v - a.v || a.t.hp - b.t.hp; });
      // the rays at the best till it should be down, then the next
      var units = [], left = ls[0].t.hp, i = 0, sc = 0;
      for (var k = 0; k < n; k++) { var o = ls[Math.min(i, ls.length - 1)]; units.push(o.t); sc += o.v * 0.9; left -= o.p * d; if (left <= 0) { i++; left = (ls[i] || o).t.hp; } }
      sc -= q.price;
      if (!best || sc > best.score) best = { score: sc, t: { units: units }, from: q.e };
    });
    return best;
  };
  EV['shape:darts'] = function (B, u, e, slot, fs) {
    var n = (e.g.n || 3) + Math.max(0, slot - e.level), list = fs.filter(function (t) { return M.targetOK(B, u, e.g, t) && !t.conds.shield; }).sort(function (a, b) { return a.hp - b.hp; }); // (a Shield up takes no damage from them, SRD 5.1 -- 10-03)
    if (!list.length) return null;
    var units = [], sc = 0, i = 0, left = list[0].hp;
    for (var k = 0; k < n; k++) { var tg = list[Math.min(i, list.length - 1)]; units.push(tg); sc += TX.worth(3.5, tg); left -= 3.5; if (left <= 0 && i < list.length - 1) { i++; left = list[i].hp; } }
    return { score: sc, t: { units: units } };
  };
  EV['shape:splash'] = function (B, u, e, slot, fs) {
    var d = avg(M.dice(e.sp, u, 0)), best = null;
    fs.forEach(function (t) {
      if (!M.targetOK(B, u, e.g, t)) return;
      var sc = TX.worth(TX.pFail(t, 'dex', u.spellDC) * d, t), two = fs.filter(function (w) { return w !== t && G.dist(w, t) <= 5; })[0];
      if (two) sc += TX.worth(TX.pFail(two, 'dex', u.spellDC) * d, two);
      if (!best || sc > best.score) best = { score: sc, t: t };
    });
    return best;
  };
  // what one of its own caught in an area costs it: the damage that would land (or, `spared`, what a Careful Spell leaves -- a save made:
  // half, or none), weighed heavier for one it would drop (the AI's Careful Spell asks: js/features.js F.metaPlan)
  TX.areaFriendCost = function (u, e, slot, w, spared) {
    var sp = e.sp, d = avg(M.dice(sp, u, slot)) + (sp.dmg2 ? avg(sp.dmg2) : 0), pf = spared ? 0 : TX.pFail(w, sp.save || 'dex', u.spellDC), x = pf * d + (1 - pf) * (sp.half ? d / 2 : 0);
    return (w === u ? 3 : 2) * Math.min(x, w.hp) + (x >= w.hp ? 10 : 0);
  };
  // an area that deals damage (a save for half, or none): foes' worth less friends' (an evoker sculpts his own out)
  TX.areaWorth = function (B, u, e, slot, caught) {
    var sp = e.sp, d = avg(M.dice(sp, u, slot)) + (sp.dmg2 ? avg(sp.dmg2) : 0), ab = sp.save || 'dex', sc = 0;
    caught.forEach(function (w) {
      var pf = TX.pFail(w, ab, u.spellDC), x = pf * d + (1 - pf) * (sp.half ? d / 2 : 0);
      if (G.hostile(u, w)) sc += TX.worth(x, w);
      else if (!(M.sculpts && M.sculpts(u, e.id))) sc -= (w === u ? 3 : 2) * Math.min(x, w.hp) + (x >= w.hp ? 10 : 0);
    });
    return sc;
  };
  // the best point for an area: at each foe (and the square between two), or the direction of each for a cone, line or wave
  TX.bestArea = function (B, u, e, fs, weigh) {
    var g = e.g, best = null, tried = {};
    var pts = [];
    fs.forEach(function (t) { pts.push([t.x, t.y, M.aimAt(t, g)]); fs.forEach(function (t2) { // (at each foe's height -- one in the air too: areas by height, 10-15)
      if (t2 !== t && G.dist(t, t2) <= 15) pts.push([Math.round((t.x + t2.x) / 2), Math.round((t.y + t2.y) / 2)]); }); });
    pts.forEach(function (p) {
      var k = p[0] + ',' + p[1] + ',' + (p[2] == null ? '' : p[2]); if (tried[k]) return; tried[k] = 1;
      var sq = M.area(u, g, p[0], p[1], p[2]);
      if (!sq.length) return;
      // (a creature inside a Globe of Invulnerability that the spell's level cannot cross counts for nothing in the score -- not a foe hit, not a friend spared
      // the blast: the spell does nothing to it, M.globed, js/grimoire.js)
      var caught = B.units.filter(function (w) { return G.present(w) && w.hp > 0 && G.inArea(w, sq) && !M.globeShuts(B, u, g, w); });
      if (!caught.some(function (w) { return G.hostile(u, w); })) return;
      // never a spot that catches the caster in its own harm (11-14, the AI lane's 10-30 item 1; his note on eyes-burrow-road-1029, "but aurdin fireballs himself twice?" -- the caster
      // caught counted x3 against the score, but a net gain still took it): a spell that hurts, asks a save, or sleeps
      if (caught.indexOf(u) >= 0 && ((e.sp && (e.sp.dmg || e.sp.save)) || g.save || e.id === 'sleep')) return;
      var sc = weigh(caught, sq);
      if (!best || sc > best.score) best = { score: sc, t: { x: p[0], y: p[1], z: p[2] }, caught: caught };
    });
    return best;
  };
  // fire on a web (09-30, magic.js burnWebs): a burned square frees whoever of its own side it holds and opens the ground for those
  // the webs slow -- worth something beside the damage
  function webBurnWorth(B, u, sq) {
    if (!(B.webs || []).length) return 0;
    var sc = 0;
    sq.forEach(function (q) {
      if (!M.webbed(B, q[0], q[1])) return;
      B.units.forEach(function (w) {
        if (!G.standing(w) || w.webWalker || G.hostile(u, w)) return;
        if (G.inArea(w, [q])) sc += w.conds.restrained ? 8 : 1;
        else if (G.dist(w, { x: q[0], y: q[1], size: 1 }) <= 10) sc += 0.5;
      });
    });
    return sc;
  }
  function areaDamage(B, u, e, slot, fs) { return e.sp.dmg ? TX.bestArea(B, u, e, fs, function (caught, sq) { return TX.areaWorth(B, u, e, slot, caught) + (e.sp.el === 'fire' ? webBurnWorth(B, u, sq) : 0); }) : null; }
  EV['shape:sphere'] = areaDamage; EV['shape:cone'] = areaDamage; EV['shape:line'] = areaDamage; EV['shape:wave'] = areaDamage;
  // round the caster (Searing Scourge, ours -- 10-14): where it stands, or from a square its move reaches first (the walk is the plan's `from`): what is caught
  // round it there (TX.areaWorth: foes' worth, friends' cost unless it sculpts), less what standing among more foes than it stands among now would cost it
  EV['shape:around'] = function (B, u, e, slot, fs) {
    if (!e.sp.dmg) return null;
    var rm = G.reach(u, u.turn.move), spots = [null], best = null;
    var exposed = function (x, y) { return fs.reduce(function (s, w) { return s + (G.standing(w) && G.dist(u, w, x, y) <= G.reachOf(w) ? TX.dpr(w) : 0); }, 0); };
    var here = exposed(u.x, u.y);
    Object.keys(rm).forEach(function (k) { var r = rm[k]; if (r.stand && !(r.x === u.x && r.y === u.y)) spots.push(r); });
    spots.forEach(function (p) {
      var x = p ? p.x : u.x, y = p ? p.y : u.y, sq = M.around(u, x, y);
      var caught = B.units.filter(function (w) { return w !== u && G.present(w) && w.hp > 0 && G.inArea(w, sq) && G.dist(u, w, x, y) <= 5 && !M.globeShuts(B, u, e.g, w); });
      if (!caught.some(function (w) { return G.hostile(u, w); })) return;
      var sc = TX.areaWorth(B, u, e, slot, caught) - (p ? Math.max(0, exposed(x, y) - here) * 0.6 + p.cost * 0.01 : 0);
      if (!best || sc > best.score) best = { score: sc, t: { x: x, y: y }, caught: caught, from: p };
    });
    return best;
  };
  // Sleep: the pool against the weakest in the sphere
  // (11-14, the AI lane's 11-03 item 2: it weighed the pool's AVERAGE, so a friend past the average counted nothing -- Drill in the sphere with 29.5 left, and the pool rolled
  // high. Now each one in hit point order by the chance the rolled pool reaches it: SRD 5.1, the pool is spent on the lowest first and a creature is affected only if what is
  // left covers it, so the k-th sleeps when the pool is at least the first k's hit points together)
  function poolDist(n) { var p = [1]; for (var i = 0; i < n; i++) { var q = []; for (var s = 0; s < p.length; s++) for (var f = 1; f <= 8; f++) q[s + f] = (q[s + f] || 0) + p[s] / 8; p = q; } return p; } // (n d8: the chance of each total)
  TX.sleepReach = function (n, hp) { var p = poolDist(n), t = 0; for (var s = Math.max(0, Math.ceil(hp)); s < p.length; s++) t += p[s] || 0; return t; };
  EV.sleep = function (B, u, e, slot, fs) {
    var n = e.g.pool + e.g.poolUp * Math.max(0, slot - 1), dist = poolDist(n), atLeast = function (h) { var t = 0; for (var s = Math.max(0, Math.ceil(h)); s < dist.length; s++) t += dist[s] || 0; return t; };
    return TX.bestArea(B, u, e, fs, function (caught) {
      var used = 0, sc = 0;
      caught.slice().sort(function (a, b) { return a.hp - b.hp; }).forEach(function (w) {
        if (w.fey || w.kind === 'drow' || RU.immuneTo(w, 'asleep') || RU.immuneTo(w, 'charmed') || w.hp <= 0) return;
        used += w.hp; sc += atLeast(used) * (G.hostile(u, w) ? 1 : -1.2) * (TX.dpr(w) * 2.2 + 2);
      });
      return sc;
    });
  };
  // Web: restrained, a save each turn -- the held lose most of a round and are easy to hit
  EV.web = function (B, u, e, slot, fs) {
    if (u.conc && u.conc.id === 'web') return null;
    return TX.bestArea(B, u, e, fs, function (caught) {
      var sc = 0;
      caught.forEach(function (w) { if (w.webWalker || RU.immuneTo(w, 'restrained')) return; var pf = TX.pFail(w, 'dex', u.spellDC); sc += (G.hostile(u, w) ? 1 : -1.3) * pf * (TX.dpr(w) * 0.6 + 4) * 2; });
      return sc;
    });
  };
  // Hold Person, Hold Monster: paralyzed (auto-crits beside it), a save each turn
  function holdEval(B, u, e, slot, fs) {
    var best = null;
    fs.forEach(function (t) {
      if (!M.targetOK(B, u, e.g, t) || t.conds.paralyzed || RU.immuneTo(t, 'paralyzed') || (e.id === 'holdmonster' && t.type === 'undead')) return; // (Hold Monster: no effect on undead, 10-06)
      var pf = TX.pFail(t, 'wis', u.spellDC), rounds = Math.min(3, 1 / Math.max(0.25, 1 - pf));
      var sc = pf * (TX.dpr(t) * rounds + 6);
      if (!best || sc > best.score) best = { score: sc, t: t, keep: sc * 0.7 };
    });
    return best;
  }
  EV.holdperson = holdEval; EV.holdmonster = holdEval;
  // the heals: what it gives back where it's needed (the down first, then the worst under half)
  TX.healNeed = function (B, u, w) {
    // (none for one no healing reaches -- Chill Touch's "can't regain hit points" (battle.js heal's noHeal), or dead for good: the watched Pocket DM of 11-29 05:52:41, R5, spent
    // Healing Word and Preserve Life on Teodor under the grave's hand; the play records lane's 12-02 evening list, item 11, the fixes seat fixes-1202b)
    if (!w || w.dead || w.fled || w.slain || (w.conds && w.conds.noHeal)) return 0;
    var frac = w.hp / Math.max(1, w.maxhp);
    return w.hp <= 0 ? 3 : frac < 0.3 ? 1.6 : frac < 0.55 ? 1 : frac < 0.8 ? 0.35 : 0;
  };
  // WHAT A RAISE IS WORTH (2026-11-26, the seat ai-1126 -- Griz, on wut standing Drill up at 3 hp beside the Chief three times: "raising ally weighed, vs single attack its
  // often worth it to have the big baddy smack a fella down again vs smack a squishy..."). The turn a raise gives is the heals' own weighing already (TX.healNeed: one at 0
  // counts three times the hit points given; the "two rounds of its blows" written beside it had always counted nothing -- TX.dpr answers 0 for one at 0 hit points). What was
  // never counted is his point, THE BLOWS IT DRAWS: each foe in reach of the fallen one that, with it still down, would turn on a squishier friend -- the nearest other of ours
  // within its stride and reach, robed (a cantrip to stand off with and AC under 16) or two or more AC softer than the one raised -- spends its round on the one stood up
  // instead: that round of blows, weighed as hit points kept on the other (0.6, a wound's share in TX.worth). Nothing where the foe's next would be as hard a target, or there
  // is no one else. Cure Wounds, Lay on Hands, the potion (below); Healing Word and its Mass (js/grimoire.js)
  TX.raiseWorth = function (B, u, w, got) {
    if (!w || w.hp > 0 || w.dead || !TX.healNeed(B, u, w)) return 0; // (no raise where no heal reaches: TX.healNeed, Chill Touch)
    var acW = RU.ac(w), mine = B.units.filter(function (a) { return a !== w && a.side === w.side && G.standing(a) && !a.object && !a.familiar && !a.summon; });
    return B.units.reduce(function (s, f) {
      if (!G.hostile(w, f) || !G.standing(f) || f.object || !RU.canAct(f) || G.dist(f, w) > G.reachOf(f)) return s;
      var next = mine.filter(function (a) { return G.dist(f, a) <= G.reachOf(f) + (f.speed || 30); }).sort(function (a, b) { return G.dist(f, a) - G.dist(f, b); })[0];
      if (!next) return s;
      var soft = (TX.caster(next) && RU.ac(next) < 16) || RU.ac(next) <= acW - 2;
      return s + (soft ? TX.dpr(f) * 0.6 : 0);
    }, 0);
  };
  EV.curewounds = function (B, u, e, slot, fs, allies) {
    var amt = avg((1 + Math.max(0, slot - 1)) + 'd8') + M.mod(u) + (u.subclass === 'Life Domain' ? 2 + slot : 0), best = null;
    allies.forEach(function (w) {
      if (w.dead) return;
      var need = TX.healNeed(B, u, w); if (!need) return;
      var got = Math.min(amt, w.maxhp - Math.max(0, w.hp)), d = G.dist(u, w), from = null;
      if (d > 5) { var rm = G.reach(u, u.turn.move); from = AI.approach(u, w, rm, 5); if (!from || G.dist(u, w, from.x, from.y) > 5) return; }
      var sc = got * need + TX.raiseWorth(B, u, w, got); // (the raise by what it buys: TX.raiseWorth, 11-26)
      if (!best || sc > best.score) best = { score: sc, t: w, from: from };
    });
    return best;
  };
  // what a creature's attack rolls deal in a round, the same 0.65 a blow lands for as TX.dpr's: Extra Attack, the off hand's swing, the martial arts strike, a rogue's sneak, an attack
  // cantrip -- and not a caster's spell floor (TX.dpr's 4 + top * 6). Bless adds a d4 to an attack roll, so it is worth the rolls it is on (10-31, Griz's play record: it never
  // picked the two-weapon fighter, whose ~4 sat under every caster's floor and the paladin's)
  TX.rollsDpr = function (w) {
    if (!w || w.hp <= 0 || w.dead) return 0;
    if (typeof w.attacks !== 'number') return TX.dpr(w); // (a stat block's routine: its blows are its rolls)
    var wp = w.weapon || {}, off = TX.offhandBlow(w), v = 0.65 * ((w.attacksBase || w.attacks || 1) * (avg(wp.dice) + (wp.mod || 0)) + (off ? avg(off.dice) + (off.mod || 0) : 0));
    if (w.cls === 'rogue') v += avg(RU.sneakDice(w)) * 0.6;
    if (w.cls === 'monk') v += (avg(DS_R().martialDie(w.lvl)) + D.mod(w.abil.dex)) * 0.6;
    // the spells that are attack rolls (Fire Bolt, Scorching Ray's rays, Guiding Bolt ...): the best one it can cast now, at its own level -- Aurdin's Scorching Ray is three rolls a turn
    (w.known || []).forEach(function (id) {
      var sp = M.data(id), g = M.geo(id), lv = sp && sp.level;
      if (!sp || !g || (g.shape !== 'attack' && g.shape !== 'rays') || (lv > 0 && !(w.slots || []).some(function (n, i) { return i + 1 >= lv && n > 0; }))) return;
      v = Math.max(v, (g.shape === 'rays' ? (g.n || 1) * avg(sp.dmg) : avg(M.dice(sp, w, lv))) * 0.65);
    });
    return v;
  };
  // Bless: +1d4 to the attacks and saves of three of its own for the fight
  EV.bless = function (B, u, e, slot, fs, allies) {
    if (u.conc && u.conc.id === 'bless') return null;
    var n = 3 + Math.max(0, slot - 1), who = allies.filter(function (w) { return G.standing(w) && !w.conds.blessed && G.range(u, w) <= 30; }).sort(function (a, b) { return TX.rollsDpr(b) - TX.rollsDpr(a) || TX.dpr(b) - TX.dpr(a); }).slice(0, n);
    if (!who.length || !fs.length) return null;
    // (a d4 on an attack roll is +12.5 points in a hundred of a hit: three rounds of the rolls' damage, over rollsDpr's 0.65; and the +1 for the saves -- a concentration check too)
    var sc = who.reduce(function (s, w) { return s + TX.rollsDpr(w) * (0.125 * 3 / 0.65) + 1; }, 0);
    return { score: sc, t: { units: who }, keep: sc * 0.6 };
  };
  EV.aid = function (B, u, e, slot, fs, allies) {
    // (what it adds over the Aid already on each: the same spell doesn't combine -- 09-28h; one already aided at this slot gains nothing)
    var add = 5 * Math.max(1, slot - 1), had = function (w) { return +(w.conds.aid || (w.src && w.src.conds && w.src.conds.aid) || 0); };
    var who = allies.filter(function (w) { return !w.dead && G.range(u, w) <= 30 && add > had(w); }).sort(function (a, b) { return (a.hp / a.maxhp) - (b.hp / b.maxhp); }).slice(0, 3 + Math.max(0, slot - 2));
    if (!who.length) return null;
    var sc = who.reduce(function (s, w) { var more = add - had(w); return s + (w.hp <= 0 ? more * 3 + TX.dpr(w) : w.hp < w.maxhp / 2 ? more * 1.3 : more * 0.7); }, 0);
    return { score: sc, t: { units: who } };
  };
  EV.shieldoffaith = function (B, u, e, slot, fs, allies) {
    if (u.conc) return null;
    var t = allies.filter(function (w) { return G.standing(w) && G.range(u, w) <= 60 && !w.conds.shieldOfFaith; }).sort(function (a, b) { return foesNear(B, b) - foesNear(B, a) || a.baseAC - b.baseAC; })[0];
    if (!t) return null;
    var sc = 2 + foesNear(B, t) * 2.5;
    return { score: sc, t: t, keep: sc * 0.6 };
  };
  function foesNear(B, w) { return B.units.filter(function (x) { return G.hostile(w, x) && G.standing(x) && G.dist(w, x) <= 10; }).length; }
  EV.divinefavor = function (B, u, e, slot, fs) {
    if (u.conc || !fs.some(function (t) { return G.dist(u, t) <= u.turn.move + 5; })) return null;
    var sc = (u.attacksBase || 1) * 2.5 * 0.65 * 3;
    return { score: sc, t: u, keep: sc * 0.5 };
  };
  EV.heroism = function (B, u, e, slot, fs, allies) {
    if (u.conc) return null;
    var t = allies.filter(function (w) { return G.standing(w) && G.dist(u, w) <= 5 && !w.conds.heroism; }).sort(function (a, b) { return foesNear(B, b) - foesNear(B, a); })[0];
    if (!t) return null;
    return { score: Math.max(1, M.mod(u)) * 3 + 1, t: t };
  };
  EV.lesserrestoration = function (B, u, e, slot, fs, allies) {
    var t = allies.filter(function (w) { return G.standing(w) && G.dist(u, w) <= 5 + u.turn.move && (w.conds.paralyzed || w.conds.poisoned || w.conds.blinded); })[0];
    if (!t) return null;
    var from = G.dist(u, t) > 5 ? AI.approach(u, t, G.reach(u, u.turn.move), 5) : null;
    return { score: TX.dpr(t) * (t.conds.paralyzed ? 2.5 : 1.2), t: t, from: from };
  };
  EV.greaterinvisibility = function (B, u, e, slot, fs, allies) {
    if (u.conc) return null;
    var t = allies.filter(function (w) { return G.standing(w) && G.dist(u, w) <= 5 && !w.conds.invisible; }).sort(function (a, b) { return TX.dpr(b) - TX.dpr(a); })[0];
    if (!t) return null;
    // (the rounds it is likely to stand to use it -- 12-19, the seat ai-1219, the AI lane's 12-11 item 5: his Harbinger card of 12-11 00:24:41Z R1, Aurdin at 3 hp in the reach of
    // three Backhands cast it on himself, a 4th-level slot, and was down the next turn. Three rounds were counted whoever it went on: now its hit points over what can reach it this
    // round deals into the unseen, disadvantage taken at 0.6 -- three rounds at most, a third of one at least)
    var thr = fs.filter(function (f) { return RU.canAct(f) && G.dist(f, t) <= G.reachOf(f) + (f.speed || 30); }).reduce(function (s2, f) { return s2 + TX.dpr(f); }, 0);
    var lives = thr > 0 ? Math.max(1 / 3, Math.min(3, t.hp / (thr * 0.6))) : 3;
    return { score: TX.dpr(t) * 0.5 * lives, t: t };
  };
  // Mislead (09-28h: the Window's 9th, Willem's 5th past his register): unseen till it attacks or casts, and a double for a blow to go
  // at -- worth it to one hurt and pressed (built in magic.js; no weighing had it, so no AI cast it)
  EV.mislead = function (B, u, e, slot, fs) {
    if (u.conc || u.conds.invisible || u.hp > u.maxhp * 0.5) return null;
    var th = fs.filter(function (t) { return G.dist(u, t) <= G.reachOf(t) + (t.speed || 30); }).reduce(function (s, t) { return s + TX.dpr(t); }, 0);
    return th ? { score: th * 0.6 + 2, t: u, keep: th * 0.4 } : null;
  };
  EV.stoneskin = function (B, u, e, slot, fs, allies) {
    if (u.conc) return null;
    var t = allies.filter(function (w) { return G.standing(w) && G.dist(u, w) <= 5 && !w.conds.stoneskin; }).sort(function (a, b) { return foesNear(B, b) - foesNear(B, a); })[0];
    return t && foesNear(B, t) ? { score: foesNear(B, t) * 4, t: t } : null;
  };
  // Misty Step: out of a grip or a web, or away from the front when a caster stands in it
  EV.mistystep = function (B, u, e, slot, fs) {
    var pressed = G.foesNear(u, u.x, u.y, 5).length;
    if (!pressed && !(u.conds.restrained)) return null;
    if (!u.known.some(function (id) { var sp = M.data(id); return sp && (sp.dmg || sp.kind === 'save'); }) && !u.conds.restrained) return null; // (a caster's: the fighters stay)
    var sq = B.mistyTargets ? B.mistyTargets(u, 30, true) : [], best = null; // (a space it can see: SRD 5.1 Misty Step, 10-02)
    sq.forEach(function (q) {
      var near = fs.filter(function (t) { return G.dist(u, t, q[0], q[1]) <= 5; }).length, far = Math.min.apply(null, fs.map(function (t) { return G.dist(u, t, q[0], q[1]); }).concat([99]));
      if (near) return;
      var s = 6 + pressed * 4 + (u.conds.restrained ? 8 : 0) - Math.abs(far - 30) / 10;
      if (!best || s > best.score) best = { score: s, t: { x: q[0], y: q[1] } };
    });
    return best;
  };
  // Mage Armor, the rest that do nothing worth an action in a fight (Light has its own, below, when a light-hater is near: 10-13)
  EV.mageArmor = function (B, u, e, slot, fs, allies) {
    if (B.round > 1 || u.conds.mageArmor || u.armored) return null;
    return { score: 2, t: u };
  };
  // Light, when it is worth an action: on a friend's gear or one's own, touched, so a light-hater not yet shaken by light stands within its bright 20 ft (+2.5, the reach
  // M.brighten reads) -- it recoils, loses its next turn and fights at disadvantage in the light (js/magic.js). 10-13, the AI and the dark §8: Dace at the cloaker walked up and
  // stabbed it; Griz: "we're aiming for him to cast light (which means he'll have to target a party member with it)", "Light is on allies or items, casting in cloaker
  // fight /= cast at cloaker". The best one to carry it is the friend whose light catches the most of them; never under a roost
  EV.light = function (B, u, e, slot, fs, allies) {
    if (B.fight && B.fight.roost) return null;
    var shy = fs.filter(function (t) { return t.lightSensitive && !t.recoiled && G.standing(t); });
    if (!shy.length) return null;
    var best = null;
    allies.concat(allies.indexOf(u) < 0 ? [u] : []).forEach(function (w) {
      if (!G.standing(w) || G.dist(u, w) > 5 || (w.conds && w.conds.light)) return;
      var caught = shy.filter(function (t) { return Math.hypot(t.x + ((t.size || 1) - 1) / 2 - w.x, t.y + ((t.size || 1) - 1) / 2 - w.y) * 5 <= 22.5 && !M.globeShuts(B, u, e.g, t); });
      if (!caught.length) return;
      var s = caught.reduce(function (a, t) { return a + TX.dpr(t) * 1.3; }, 0);
      if (!best || s > best.score) best = { score: s, t: w };
    });
    return best;
  };
  // Daylight: the light-haters caught in it, and a Darkness it would burn away
  EV.daylight = function (B, u, e, slot, fs) {
    // (the Globe of Invulnerability, SRD 5.1: Daylight is a spell of the 3rd, and "the area within the barrier is excluded from the areas affected by such spells" -- a light-hater
    // inside one the cast is from outside of is not lit, and a Darkness is burnt away only where it has a square outside the globe: neither counts. M.globeShuts / M.globed, js/grimoire.js)
    var shy = fs.filter(function (t) { return t.lightSensitive && !t.recoiled && !M.globeShuts(B, u, e.g, t); }),
      dk = (B.darks || []).filter(function (d) { return d.kind === 'darkness' && !B.units.some(function (w) { return w.id === d.by && w.side === u.side; }) && M.darkSq(B, d).some(function (q) { return !M.globed(B, u, { x: q[0], y: q[1] }, e.g.lvl); }); });
    if (!shy.length && !dk.length) return null;
    if (B.fight && B.fight.roost) return null;
    var t = (shy[0] || fs[0]);
    return { score: shy.reduce(function (s, w) { return s + TX.dpr(w) * 1.3; }, 0) + dk.length * 8, t: { x: t.x, y: t.y } };
  };
  // Stinking Cloud, Sleet Storm: the lost actions (and the prone) of the foes inside, less its own
  EV.stinkingcloud = function (B, u, e, slot, fs) {
    return TX.bestArea(B, u, e, fs, function (caught) { var sc = 0; caught.forEach(function (w) { if (RU.immuneTo(w, 'poisoned')) return; sc += (G.hostile(u, w) ? 1 : -1.5) * TX.pFail(w, 'con', u.spellDC) * TX.dpr(w) * 1.8; }); return sc; });
  };
  EV.sleetstorm = function (B, u, e, slot, fs) {
    return TX.bestArea(B, u, e, fs, function (caught) { var sc = 0; caught.forEach(function (w) { sc += (G.hostile(u, w) ? 1 : -1.5) * (TX.pFail(w, 'dex', u.spellDC) * 3 + 2); }); return sc; });
  };
  EV.seeinvisibility = function (B, u, e, slot, fs) {
    var inv = B.units.filter(function (w) { return G.hostile(u, w) && G.standing(w) && w.conds.invisible; });
    return inv.length ? { score: inv.reduce(function (s, w) { return s + TX.dpr(w); }, 0), t: u } : null;
  };

  // ------------------------------------------------------------------ the turn
  TX.turn = function* (B, u) {
    var T = u.turn;
    if (u.hp <= 0 || u.dead) return;
    B.focus(u);
    // Fear's run (SRD 5.1): the Dash, away from the one it fears, and nothing else
    if (M.mustFlee && M.mustFlee(u) && (yield* TX.fleeFear(B, u))) return; // (cornered: its turn after all, TX.cornered)
    // one who fights only to get away (Amara and Willem on the road): the way out first, and what it can throw from there
    var exits = (B.fight && B.fight.exit) || (B.map && B.map.def.exit) || [];
    if (u.flees && exits.length) { yield* fleeTurn(B, u, exits); return; }
    // one it holds out of the fight (Banishment, Resilient Sphere, Maze) and no other foe standing: it lets go, so the fight can be
    // finished (09-28h: the tester ladder's Brood stalled eighty thousand rounds, the broodmother banished and nothing else to hit)
    if (u.conc && !foesOf(B, u).length && B.units.some(function (w) { return G.hostile(u, w) && !w.dead && w.hp > 0 && w.conds.banished && w.conds.banished.by === u.id; })) { M.endConc(B, u, 'to finish it'); yield 16; }
    var fs = foesOf(B, u);
    if (!fs.length) {
      // a troll lying at 0 and no other foe standing (foesOf leaves it out, so TX.plans never ran): the burn that keeps it down -- the cantrip's, or the pack's Oil Flask (10-05)
      if (yield* TX.burnDown(B, u)) return;
      // THE HEAL WITH NO FOE IN SIGHT (12-19, the seat ai-1219 -- the AI lane's 12-11 item 1, Griz's "lane the fight found fixes": his Breach card of 12-09 20:34:02Z R3, Lymen at
      // 4 hp 10 ft from Aurdin at 2, "AI would: Cure Wounds on Aurdin 9.2", then "Lymen readies the Longsword" -- the bulette under the ground, so this branch readied and never
      // weighed the heal its own list put first; the Fresh Breach's R3 the same). One of ours down or badly hurt is tended first: the best heal plan -- a bonus action's, then
      // the action's (Cure Wounds, Lay on Hands, a potion: TX.plans, `heal`) -- walked to and given; then READY with what is left
      var healP = function (bo) { return TX.plans(B, u, bo).filter(function (p) { return p.heal && p.score > 0.5; })[0]; };
      var hb = T.bonus && !T.bonusSpell ? healP(true) : null; if (hb) { yield* hb.go(); if (u.dead || u.hp <= 0 || B.over()) return; }
      var ha = T.action && !T.attacksLeft ? healP(false) : null; if (ha) { yield* ha.go(); if (u.dead || u.hp <= 0 || B.over()) return; }
      // a foe under the ground, or out of the world, and nothing else to do: READY for its coming (SRD 5.1 Ready; 10-02)
      if (T.action && !u.ready && TX.readyWanted(B, u)) { yield* TX.readyUp(B, u); return; }
      // no one it knows of: toward the nearest it can hear, then wait
      var any = B.units.filter(function (w) { return G.hostile(u, w) && G.standing(w) && !w.conds.hidden; }).sort(function (a, b) { return G.dist(u, a) - G.dist(u, b); })[0];
      if (!any && B.heardOf) any = B.heardOf(u); // (no one to hear but where the last blow came from: it goes there -- SRD 5.1, Hiding; battle.js noteHeard, 10-01c)
      var seenAt = !any && B.lastSeenOf ? B.lastSeenOf(u) : null; if (seenAt) { any = seenAt; B.card(['{g}' + (u.side === 'foe' ? AI.the(B, u) : u.name) + ' goes to look where ' + (seenAt.who.side === 'foe' ? D.Battle.nm(seenAt.who) : seenAt.who.name) + ' was last seen.{/}'], 160); } // (nothing heard either: where it last saw one -- battle.js lastSeenOf, 10-21)
      var clue = !!(B.heardOf && B.heardOf(u)) || !!seenAt; // (a blow or a spell heard, this round or the last, or a last sight of one: a place to look)
      if (any) { yield* walk(B, u, AI.approach(u, any, G.reach(u, T.move), G.armOf(u))); if (seenAt && G.dist(u, seenAt) <= 5) B.lookedAt(u, seenAt); if (!u.dead && u.hp > 0 && (yield* TX.burnDown(B, u))) return; } // (the walk may bring the troll lying out of range into it: the burn from there)
      // it still sees no one, with a place to look and a hidden enemy about: the Search action, a Perception check against the hider's Stealth (SRD 5.1; battle.js search, 10-04 --
      // either side's class NPC: Griz, "oversight on my part limiting to 'foes'")
      if ((clue || B.round >= 2) && !u.dead && u.hp > 0 && T.action > 0 && !u.conds.disarmed && B.units.some(function (w) { return w.conds.hidden && G.hostile(u, w) && G.standing(w); })) yield* B.search(u);
      // NEVER A BLANK TURN (12-21, the seat ai-1221 -- the AI lane's 12-20 item 4: his Grick Den of 12-10 21:47:24Z R1, "AI would: Aid 8.1" and not a line under it, every grick still
      // hidden: round 1, nothing heard, so no walk and no Search, and the turn was over). The action still hers or his: the best plan that needs no foe (the Aid its own list put first),
      // else READY for the first that shows itself (SRD 5.1 Ready), else said
      if (T.action > 0 && !T.attacksLeft && !u.dead && u.hp > 0 && !u.ready && RU.canAct(u) && !B.over() && B.units.some(function (w) { return G.hostile(u, w) && !w.dead && w.hp > 0; })) {
        var pN = TX.plans(B, u)[0]; if (pN && pN.score > 0.5) { yield* pN.go(); return; }
        if (!u.conds.disarmed) yield* TX.readyUp(B, u);
        if (T.action > 0) { B.card(['{g}' + (u.side === 'foe' ? AI.the(B, u) : u.name) + ' watches and waits: no one to go at.{/}'], 160); yield 16; }
      }
      return;
    }
    // the rogue's own plan first -- cover, then the kite (below); the class turn for whatever they leave (TX.rogueCover and TX.rogueKite false put her back on it)
    if (u.cls === 'rogue' && (TX.rogueCover || TX.rogueKite) && (yield* TX.rogueTurn(B, u))) return;
    // the features and bonus actions that go first (js/tactics.js TX.FIRST: rage, the marks, a word of healing to the fallen)
    for (var i = 0; i < TX.FIRST.length; i++) { yield* TX.FIRST[i](B, u); if (u.dead || u.hp <= 0 || B.over()) return; }
    yield* act(B, u);
    if (u.dead || u.hp <= 0 || B.over()) return;
    // two actions a turn (the General, 11-10, RULED, Griz: "He gets two 'actions' per turn and can double claw/claw/bite or do one combo and one spell (not casting two spells
    // with the two actions)"): the action again, every turn, while a foe stands -- no spell in it when the first was one (TX.plans reads T.noSpell)
    if (u.twoActions && !T.action && !T.attacksLeft && !T.twoDone && foesOf(B, u).length) {
      T.twoDone = true; T.noSpell = !!T.spellAction; T.action = 1;
      yield* act(B, u);
      T.noSpell = false;
      if (u.dead || u.hp <= 0 || B.over()) return;
    }
    // Action Surge (the fighter): the action again, once, while there is someone to hit
    if (u.cls === 'fighter' && !u.away && u.lvl >= 2 && u.feats && u.feats.actionSurge > 0 && !T.action && !T.attacksLeft && foesOf(B, u).some(function (t) { return (u.weapon.ranged ? G.range : G.dist)(u, t) <= (u.weapon.ranged ? u.weapon.range[1] : 5 + T.move); }) && (!u.src || !u.src.wounded)) {
      u.feats.actionSurge = 0; T.action = 1; D.sfx('buff'); B.card(['{y}' + u.name + '{/} surges!  {g}(Action Surge: a second action){/}']); yield 16;
      yield* act(B, u);
      if (u.dead || u.hp <= 0 || B.over()) return;
    }
    for (var j = 0; j < TX.AFTER.length; j++) { yield* TX.AFTER[j](B, u); if (u.dead || u.hp <= 0 || B.over()) return; }
    yield* TX.offhandAfter(B, u); // (the last of the bonus actions: the off hand's swing where nothing above wanted it)
    if (u.dead || u.hp <= 0 || B.over()) return;
    yield* keepOff(B, u);
  };
  // every plan for u's action weighed, best first; `bonus`: the bonus-action spells instead (the play record reads both: js/record.js)
  // NO FEET TO WALK ON (12-19, the seat ai-1219 -- the AI lane's 12-11 item 1: his Roper card of 12-10 21:44:55Z R5-R7, Lymen restrained by a tendril 10 ft from Aurdin down,
  // "AI would: Lay on Hands on Aurdin 90 | Cure Wounds on Aurdin 18.3 | strikes Roper 8.27", three rounds, the heal never given): a turn's move is its speed whatever holds it
  // (rules.js startTurn), and the touch plans priced a walk from it -- the restrained (SRD 5.1: speed 0) and the dancer (Otto's: "must use all its movement to dance without
  // leaving its space") have none. The plans are weighed with the move at 0 for those, and the turn's own move put back after
  TX.stuck = function (u) { var c = u && u.conds || {}; return !!(c.restrained || c.grappled || c.dancing); };
  TX.plans = function (B, u, bonus) {
    var T = u.turn, mv = T ? T.move : null, held = T && T.move > 0 && TX.stuck(u);
    if (held) T.move = 0;
    try {
    var fs = foesOf(B, u), allies = alliesOf(B, u), sp = spellPlans(B, u, fs, allies);
    var plans = bonus ? sp.filter(function (p) { return p.bonus; }) : weaponPlans(B, u, fs).concat(sp.filter(function (p) { return !p.bonus && !(u.turn && u.turn.noSpell); })); // (noSpell: the General's second action after a spell, 11-10)
    if (!bonus) TX.ACTIONS.forEach(function (f) { var p = f(B, u, fs, allies); if (p) plans = plans.concat(p); });
    return plans.sort(function (a, b) { return b.score - a.score; });
    } finally { if (held) T.move = mv; }
  };
  // the action: every plan weighed, the best taken; nothing worth doing -- close in (Dash), or Dodge
  function* act(B, u) {
    var T = u.turn;
    if (!T.action && !T.attacksLeft) return;
    var fs = foesOf(B, u), plans = TX.plans(B, u);
    if (TX.awayFor(B, u)) { yield* TX.awayTurn(B, u, plans, fs); return; } // (ran for its life: out of reach till healed -- 12-05)
    var pick = plans[0];
    if (B.o && B.o.bench) (B.benchLog = B.benchLog || []).push(u.name + ' R' + B.round + ': ' + plans.slice(0, 3).map(function (p) { return p.why + ' ' + p.score.toFixed(1); }).join(' | '));
    if (pick && pick.score > 0.5) { yield* pick.go(); return; }
    // a class's own way to spend an action with nothing worth doing (TX.IDLE, 10-07: the Mascots hold their formation and ready, js/mpmon.js); true when it took the turn
    for (var h = 0; h < TX.IDLE.length; h++) if (yield* TX.IDLE[h](B, u, fs)) return;
    // nothing worth doing, and a foe under the ground or out of the world (a burrower, a phase spider): READY -- the first that comes within reach, or into sight for a bow or an
    // attack cantrip (SRD 5.1 Ready; 10-02, handoff-2026-10-01-the-tendrils-and-ready: the class AI readying against a burrower). Else close on the nearest, as before
    if (T.action && !u.ready && TX.readyWanted(B, u)) { yield* TX.readyUp(B, u); return; }
    // nothing in reach: close on the nearest (a Dash if it has nothing at range)
    var near = fs.filter(function (t) { return !t.under && !t.ethereal; }).concat(fs.filter(function (t) { return t.under || t.ethereal; })).sort(function (a, b) { return (!!(a.under || a.ethereal) - !!(b.under || b.ethereal)) || G.dist(u, a) - G.dist(u, b); })[0]; // (one on the field before one under the ground, 11-14)
    if (!near) return;
    // the fight above it, up a face (10-05, Griz, the Skylights benched: "bench party doesn't climb, even with a rope already up"): the brute's way up (ai.js ropeUp) -- a rope
    // hanging from up there, or its own thrown from the foot under the lip nearest the foe, or one out of the bucket first; the walk, below, is for a foe on its own level
    if (AI.ropeUp && (yield* AI.ropeUp(B, u, near))) return;
    if ((D.features && D.features.wallSet && D.features.wallSet(u)) || (T && T.rankHeld)) return; // (a set shield wall, or a pike holding the rank behind it, keeps its square: no walk, no Dash -- the wall moves by MARCH. Soldiering, 11-20: the AI's round-1 wall dashed itself apart)
    var bd = TX.bonusDash(u); // (the bonus action's Dash, Expeditious Retreat's or the rogue's Cunning Action: taken before the action's, which may keep)
    var rm = G.reach(u, T.move + (T.action ? u.speed : 0) + (bd ? u.speed : 0));
    var e = AI.approach(u, near, rm, G.armOf(u));
    if (e && M.globeLeaveHarm && M.globeLeaveHarm(B, u, e.x, e.y)) { B.card(['{g}' + (u.side === 'foe' ? AI.the(B, u) : u.name) + ' keeps inside the globe: out of it, what it holds off takes hold again.{/}'], 200); yield 16; return; } // (11-14, the AI lane §2.8)
    if (e && bd && e.cost > T.move) yield* B.exec(u, { do: 'cdash' });
    if (e && T.action && e.cost > T.move && !u.conds.restrained && !u.conds.dancing) { T.action = 0; T.move += u.speed; B.card(['{g}' + (u.side === 'foe' ? AI.the(B, u) : u.name) + ' dashes.{/}'], 160); }
    if (e) yield* walk(B, u, e);
  }
  TX.act = act;
  // what act() does with no plan worth its action, said for the play record (11-14, the AI lane's lead of 11-03 night: a turn's "AI would:" read blank with no foe in reach --
  // js/record.js); the walk's words only, nothing done. The class's own TX.IDLE (the Mascots' formation) is not read here
  TX.idleWhy = function (B, u) {
    var T = u.turn, fs = foesOf(B, u);
    if (!T || (!T.action && !T.attacksLeft)) return null;
    if (T.action && !u.ready && TX.readyWanted(B, u)) return 'readies';
    var near = fs.slice().sort(function (a, b) { return (!!(a.under || a.ethereal) - !!(b.under || b.ethereal)) || G.dist(u, a) - G.dist(u, b); })[0];
    if (!near) return 'nothing it knows of: looks about';
    var rm = G.reach(u, T.move), e = AI.approach(u, near, rm, G.armOf(u));
    return (e && G.dist(u, near, e.x, e.y) <= G.armOf(u) ? 'closes on ' : T.action ? 'dashes toward ' : 'walks toward ') + near.name;
  };
  // the run (the shooter's, ai.js, for a class caster): her Darkness the turn she breaks (the 8-bit's "Amara throws darkness over the
  // yard!", paid from a slot when she has one); a step toward the way out (a stride in the 8-bit yard, fight.runWhenHurt or fledEnds);
  // gone at the edge; else the best spell or shot from where she stands
  function* fleeTurn(B, u, exits) {
    var T = u.turn;
    if (u.darkness && !u.darkness.used && T.action) { var lv = M.slotLevels(u, 2)[0]; if (yield* M.castDarkness(B, u)) { if (lv && u.darkness.spell) u.slots[lv - 1]--; } }
    if (u.dead || u.hp <= 0) return;
    var rx = G.reach(u, B.fight.runWhenHurt || B.fight.fledEnds ? T.move : Math.min(T.move, 15)), go = null, gd = Infinity;
    Object.keys(rx).forEach(function (k) { var e = rx[k]; if (!e.stand) return; var d = Math.min.apply(null, exits.map(function (x) { return Math.max(Math.abs(x[0] - e.x), Math.abs(x[1] - e.y)); })) * 10 + e.cost / 10; if (d < gd) { gd = d; go = e; } });
    if (go && (go.x !== u.x || go.y !== u.y)) { yield* walk(B, u, go); if (u.dead || u.hp <= 0) return; }
    if (exits.some(function (x) { return x[0] === u.x && x[1] === u.y; })) {
      // (OFF THE FIELD, THE BLOWS FIRST, 11-21: Griz, "6 was that the exit square was the square he moved to so the exit ran before the opportunity attack fired (almost certain)" --
      // so it was, here: Willem, a class wizard, stood on an exit square beside Lymen at the end of R2 in his gulch fight of 11-20, and was "gone" in R3 with no step and no blow
      // asked. Leaving by the exit is leaving the reach of those beside it: their opportunity attacks first, js/battle.js provoke; js/ai.js `leaving` for the stat blocks)
      yield* B.provoke(u, 'leaving the field'); if (u.dead || u.hp <= 0) return;
      u.dead = true; u.fled = true; u.deadT = B.t; D.sfx('run');
      B.card(['{o}' + u.name + ' is gone' + (B.map.def.exitName ? ' ' + B.map.def.exitName : '') + '.{/}']); yield 30; return;
    }
    if (!T.action && !T.bonus) return;
    var mv = T.move; T.move = 0; // (from where she stands)
    var fs = foesOf(B, u), allies = alliesOf(B, u);
    var plans = weaponPlans(B, u, fs).concat(spellPlans(B, u, fs, allies)).filter(function (p) { return !p.bonus || T.bonus; }).sort(function (a, b) { return b.score - a.score; });
    T.move = mv;
    if (plans[0] && plans[0].score > 0.5) yield* plans[0].go();
    else { B.card(['{g}' + u.name + ' makes for the way out.{/}']); yield 16; }
  }
  // THE PARTY LEAVING (10-13, Griz: the guests go "When the first party member escapes"; "I like your guest grabs a fallen hero, but that'll be like 'if falls after first party
  // member escaped while he was up' logics"): one of ours run by the AI, once one of the four is out (battle.js leave, B.retreat). A friend down beside it is picked up and carried
  // (battle.js pickUp: its action, half speed after), the four first; one down farther off is gone to; else the way out -- Disengage with a foe in reach, Dash without -- and out
  // from an exit square, if no one of the four still lies there uncarried (battle.js heldBack)
  function exitDist(B, x, y) { return Math.min.apply(null, (B.exits || []).map(function (q) { return Math.max(Math.abs(q[0] - x), Math.abs(q[1] - y)); }).concat([999])); }
  function fallenOf(B, u) { return B.units.filter(function (w) { return w !== u && w.side === 'party' && !w.left && !w.dead && w.hp <= 0 && !w.carriedBy && !w.summon && !w.familiar && !w.object && G.present(w) && (w.size || 1) <= (u.size || 1); }); }
  TX.retreatTurn = function* (B, u) {
    var T = u.turn, Bt = D.Battle;
    if (u.hp <= 0 || u.dead) return;
    B.focus(u);
    if (!RU.canAct(u)) return;
    if (u.carrying) T.move = Math.floor(T.move / 10) * 5; // (carrying: half its speed, SRD 5.1's grapple)
    if (!B.carriedOf(u)) {
      var fl = fallenOf(B, u).sort(function (a, b) { return (Bt.isHero(b) ? 1 : 0) - (Bt.isHero(a) ? 1 : 0) || G.dist(u, a) - G.dist(u, b); });
      var near = fl.filter(function (w) { return G.dist(u, w) <= 5; })[0];
      if (!near && fl.length && T.action) {
        var w0 = fl[0], rx = G.reach(u, T.move), best = null, bd = Infinity;
        Object.keys(rx).forEach(function (k) { var e = rx[k]; if (!e.stand) return; var d = G.dist(u, w0, e.x, e.y); if (d < bd || (d === bd && best && e.cost < best.cost)) { bd = d; best = e; } });
        if (best) { yield* walk(B, u, best); if (u.dead || u.hp <= 0) return; }
        if (G.dist(u, w0) <= 5) near = w0;
        else { B.card(['{g}' + u.name + ' makes for ' + w0.name + '.{/}'], 160); yield 12; return; }
      }
      if (near && T.action) yield* B.pickUp(u, near);
    }
    if (u.dead || u.hp <= 0) return;
    var foeNear = B.units.some(function (w) { return G.hostile(u, w) && G.standing(w) && RU.canAct(w) && G.dist(w, u) <= G.reachOf(w); });
    if (T.action) yield* B.exec(u, { do: foeNear ? 'disengage' : 'dash' });
    var rx2 = G.reach(u, T.move), go = null, gd = Infinity;
    Object.keys(rx2).forEach(function (k) { var e = rx2[k]; if (!e.stand) return; var d = exitDist(B, e.x, e.y) * 10 + e.cost / 10; if (d < gd) { gd = d; go = e; } });
    if (go && (go.x !== u.x || go.y !== u.y)) { yield* walk(B, u, go); if (u.dead || u.hp <= 0) return; }
    if (B.onExit(u) && !B.heldBack(u)) yield* B.leave(u);
    else { B.card(['{g}' + u.name + ' makes for the way out' + (B.carriedOf(u) ? ', carrying ' + B.carriedOf(u).name : '') + '.{/}'], 160); yield 12; }
  };
  // nowhere to run (SRD 5.1 Fear: "must take the Dash action and move away from you by the safest available route on each of its turns,
  // unless there is nowhere to move"): held fast, or no square the Dash could reach that is farther from the one it fears than where it stands
  TX.cornered = function (B, u) {
    var src = B.units.filter(function (w) { return u.conds.feared && w.id === u.conds.feared.by; })[0];
    if (!src || u.conds.dancing) return false;
    if (u.conds.restrained || u.conds.grappled || !(u.speed > 0)) return true;
    var T = u.turn, rm = G.reach(u, (T.move || 0) + (T.action ? u.speed : 0)), d0 = G.dist(src, u);
    return !Object.keys(rm).some(function (k) { var e = rm[k]; return e.stand && G.dist(src, u, null, null, e.x, e.y) > d0; });
  };
  // the run; false when it is cornered and the turn is its own after all (10-02, Griz: "'fear' allows fighting back when cornered" -- the
  // 3.5 SRD's frightened; 5.1's is the clause above: it fights, at disadvantage while it sees the one it fears, and never one step nearer).
  // The turned (Turn Undead) are not freed so: "If there's nowhere to move, the creature can use the Dodge action" -- or, held, it tries to
  // get loose ("try to escape from an effect that prevents it from moving")
  TX.fleeFear = function* (B, u) {
    var T = u.turn, nm = u.side === 'foe' ? AI.the(B, u) : u.name;
    if (TX.cornered(B, u)) {
      if (u.conds.turned) {
        B.card(['{p}' + nm + ' has nowhere to run.{/}'], 200);
        if (u.conds.restrained && u.conds.restrained.kind !== 'stone' && T.action) yield* M.breakFree(B, u); else if (T.action) yield* B.exec(u, { do: 'dodge' });
        return true;
      }
      B.card(['{p}' + nm + ' has nowhere to run from its fear, and turns at bay.{/}  {g}(frightened: disadvantage while it sees the one it fears){/}'], 220);
      return false;
    }
    if (T.action && !u.conds.restrained && !u.conds.dancing) { T.action = 0; T.move += u.speed; }
    if (TX.bonusDash(u)) yield* B.exec(u, { do: 'cdash' }); // (the bonus action's Dash on top: it only runs farther -- Expeditious Retreat, Cunning Action)
    T.fleeFrom = u.conds.feared.by;
    B.card(['{p}' + nm + ' runs from its fear.{/}'], 200);
    yield* M.flee(B, u);
    return true;
  };
  // a caster, a bowman: after acting, off the front if it can be
  function* keepOff(B, u) {
    var T = u.turn, retreat = function () { return TX.bonusDash(u) === 'Expeditious Retreat'; }; // (a rogue's Cunning Action has its own say, js/features.js: Disengage or Hide)
    if ((!T.move && !retreat()) || u.conds.restrained) return;
    if (u.cls === 'druid' && u.conds.shillelagh && !retreat()) return; // (10-01c: the druid with the wood lit has come to the fight, and stays in it -- a step off the front is a free blow for each foe it leaves: the survey's druid at 1 and 2 won more when it held)
    var ranged = (u.weapon && u.weapon.ranged) || TX.caster(u);
    if (!ranged && !T.disengaged) return; // (one who disengaged -- the rogue's Cunning Action, a goblin's -- steps back out of reach too)
    if (TX.frontable(u) && !T.disengaged && !u.conds.retreat) return; // (armoured and half whole or better: it has come to the front and stays in it -- TX.frontable, 11-26)
    var fs = foesOf(B, u), pressed = G.foesNear(u, u.x, u.y, 5).length;
    // (Expeditious Retreat up, 10-01: the run is a kite, not a step -- with a melee foe that could be on it by its next turn (TX.chasers), pressed or not and whole or not,
    // a square past what every one of them could cover (TX.outOfReach) is worth more than any near one, and the bonus Dash is taken to reach it. It is what the
    // grimoire's retreatKite counts the cast worth)
    var chase = u.conds.retreat ? TX.chasers(u, fs) : [];
    if (!pressed && !chase.length) return;
    // THE STEP AWAY, WEIGHED (2026-11-26, the seat ai-1126 -- Griz, on the lean "keepOff steps away only when no one gets a swing, or it Disengages": "7 - dunno bout only, but
    // definitely weighted"). Till now one pressed and under six tenths of its hit points stepped off with no Disengage and took the opportunity attack every round ("not worth
    // the swings at it while it is whole" was the only weighing): in his Fare Home record Ingrith took five in a row from one soldier, three more from the Chief, and one dropped
    // Aurdin. Now each square's step is priced -- TX.walkToll: the swing of each foe whose reach it leaves, the blows readied for it -- against what it spares: the round of
    // blows of each foe it leaves that cannot be on it again by its next turn (TX.follows; one that follows strikes all the same, so its swing bought nothing). A step that
    // draws no swing is free, whole or hurt; one that draws a swing is taken only when it spares more than it costs, and never when a swing it draws could drop it
    // (TX.hardBlow, the blow a critical). Kiting on Expeditious Retreat (chase, below) runs as it did
    var pressers = G.foesNear(u, u.x, u.y, 5), rmK = null;
    var stepOK = function (e) {
      if (T.disengaged || chase.length) return true;
      var toll = TX.walkToll(B, u, rmK, e); if (!(toll > 0)) return true;
      var left = pressers.filter(function (w) { return G.dist(u, w, e.x, e.y) > G.reachOf(w); });
      if (left.some(function (w) { return RU.canAct(w) && w.reaction !== 0 && TX.hardBlow(w) >= u.hp; })) return false;
      var spared = left.reduce(function (s, w) { return s + (RU.canAct(w) && !TX.follows(u, w, e.x, e.y) ? TX.dpr(w) : 0); }, 0);
      return spared > toll;
    };
    var off = function () { // (the square within the walk left with the fewest foes beside it: only one that frees it of some -- or, kiting, one that is out of reach of them all)
      var rm = rmK = G.reach(u, T.move), pick = null, ps = -1e9;
      Object.keys(rm).forEach(function (k) {
        var e = rm[k]; if (!e.stand || (M.globeLeaveHarm && M.globeLeaveHarm(B, u, e.x, e.y))) return; // (not out of the globe that freed it, 11-14)
        var n = G.foesNear(u, e.x, e.y, 5).length, sees = fs.some(function (t) { return G.los(u, t, e.x, e.y).clear; });
        var far = chase.length > 0 && TX.outOfReach(u, chase, e.x, e.y);
        if (!(e.x === u.x && e.y === u.y) && n < pressed && !stepOK(e)) return; // (the step weighed: above)
        var s = -n * 20 + (sees ? 3 : 0) - e.cost / 10 + (far ? 40 : 0);
        if (s > ps) { ps = s; pick = e; pick.far = far; }
      });
      return pick && (pick.far || G.foesNear(u, pick.x, pick.y, 5).length < pressed) ? pick : null;
    };
    var pick = T.move ? off() : null;
    if ((!pick || (chase.length && !pick.far)) && retreat()) { yield* B.exec(u, { do: 'cdash' }); pick = off() || pick; } // (no clear square on the walk left, or none past the foes' reach: the bonus action's Dash gives the feet -- Expeditious Retreat's)
    if (pick) yield* walk(B, u, pick);
  }
  // the bonus action's Dash (10-01). SRD 5.1, Expeditious Retreat: "When you cast this spell, and then as a bonus action on each of your turns until the spell
  // ends, you can take the Dash action"; the rogue's Cunning Action (2): "Dash, Disengage, or Hide" as a bonus action. TX.bonusDash(u): the name of the Dash
  // the bonus action buys this turn (battle.js `cdash` takes it), or '' where there is none. The AI takes it where it wants more distance: to close on a foe
  // (TX.dashBuys, before the action), or to get clear (keepOff, fleeFear)
  TX.bonusDash = function (u) {
    var T = u.turn;
    if (!T || !T.bonus || u.conds.restrained || u.conds.dancing || u.dead || u.hp <= 0) return ''; // (a dancer "must use all its movement to dance without leaving its space": no feet to add a Dash to)
    if (T.bonusDash && u.conds.retreat) return 'Expeditious Retreat';
    return u.cls === 'rogue' && u.lvl >= 2 ? 'Cunning Action' : '';
  };
  // the kite's reckoning (10-01; the grimoire's retreatKite weighs the cast by it, keepOff runs by it): the foes it runs from are the melee ones -- standing, with no
  // bow, thrown axe or spell to reach it from afar -- that could be on it by their next turn (a stride of their speed and a swing of their reach); a square is out of
  // reach when every one of them is farther from it than that. (The class NPCs carry a handaxe or a dagger in the off hand and throw it at range, as many blows as the
  // sword: the paladin that was run from, seeds 3-45 of the bench, kept throwing and the warlock that cast the spell did worse for the slot -- not a chaser)
  TX.chasers = function (u, fs) {
    return fs.filter(function (f) { return G.standing(f) && !(f.weapon && f.weapon.ranged) && !(f.alt && f.alt.ranged) && !TX.caster(f) && G.dist(u, f) <= G.reachOf(f) + (f.speed || 30); });
  };
  TX.outOfReach = function (u, chase, x, y) {
    return chase.every(function (f) { return G.dist(u, f, x, y) > G.reachOf(f) + (f.speed || 30); });
  };
  // what a Dash would buy now: nothing worth doing from here (no plan over the 0.5 the action's own bar is), and with a stride more of walk, a plan that is -- its
  // score, or 0. (TX._dashing: a spell's `ai` that asks this, Expeditious Retreat's, is asked inside TX.plans -- it answers nothing while this is weighing)
  TX.dashBuys = function (B, u) {
    var T = u.turn;
    if (TX._dashing || u.conds.restrained || u.conds.dancing || !(T.action || T.attacksLeft)) return 0;
    var add = 0, best = 0;
    TX._dashing = true;
    try {
      var p0 = TX.plans(B, u)[0];
      if (!(p0 && p0.score > 0.5)) { T.move += u.speed; add = u.speed; var p1 = TX.plans(B, u)[0]; best = p1 && p1.score > 0.5 ? p1.score : 0; }
    } finally { T.move -= add; TX._dashing = false; }
    return best;
  };
  TX.caster = function (u) { return (u.known || []).some(function (id) { var sp = M.data(id); return sp && sp.level === 0 && (sp.dmg || sp.kind === 'attack'); }) && !/fighter|barbarian|paladin|monk|rogue|ranger/.test(u.cls || ''); };

  // ------------------------------------------------------------------ the class's own moves: before the action, among the actions, after it
  TX.FIRST = [];   // function* (B, u)
  TX.ACTIONS = []; // function (B, u, fs, allies) -> a plan, or a list of them
  // DISENGAGE, THEN OUT OF REACH (RULED 2026-11-16, Griz: "1 - yes", on the bug seat's lean from his play records -- "the party's AI runs through opportunity attacks with
  // Disengage to hand"): the action spent on Disengage and the walk taken out of every foe's reach, weighed against the action's other plans by what the swings it spares would
  // cost (each foe beside it, able to react: half a round of its blows, as weaponPlans prices a walk off) -- worth it only when those swings are half or more of what it has left.
  // Not for a rogue with Cunning Action (its bonus Disengage, js/features.js) nor one held; the walk to the square farthest from them that no foe reaches.
  // PRICED BY WHETHER THE FOE CAN FOLLOW (RULED 11-22, Griz: "3 - yes to both", on the Code tab's "should the AI ... score Disengage by whether the foe can follow?"): a foe that can be
  // on the new square by its next turn -- a stride of its speed and a swing of its reach, or a shot from where it stands (TX.follows) -- strikes within the round all the same, so its
  // swings are spared by nothing; only those that cannot follow are counted, and the square taken is the one the fewest can follow to. In his BUGBEAR AMBUSH fight 2 (11-22) Drill
  // and wut Disengaged five times from the Sect Blade (speed 30) and were followed and struck four times; the Blade, never struck, made 8 of the 10 downs
  // RUNNING FOR ITS LIFE BUYS SOMETHING, OR IT FIGHTS (2026-12-05, Griz: "2 the AI is yours, dunno what good running for lives does in the AI's mind", the call handed to the
  // lanes desk; the desk's call, standing for his overrule: "running for your life is worth it only if something changes while you're away"): his Fare Home record of 12-04,
  // FIGHT 9 -- Bruin at 6 of 48 disengaged from the Shambling Mound (R3, R5) and, with nothing it rated, dashed back into its reach (R4, R6); down at R7. A hero the AI pulls
  // out of reach for its life (the DISENGAGE below) stays out of reach -- Dodging if a foe can still reach it, a shot or a spell from where it stands, a potion of its own on
  // the way -- till it is healed above the line that sent it away (twice the swings it ran from: they are no longer half of what it has). With nothing to mend it (no potion in
  // the pack, no healing of its own, no friend standing with a heal left) it does not run: it fights; nor the last of its side standing
  TX.mendFor = function (B, u) {
    var heals = function (w) { if (!w || w.dead || !(w.hp > 0)) return false; if (w.feats && w.feats.lay > 0) return true; return (w.known || []).some(function (id) { var sp = M.data(id); return !!sp && sp.kind === 'heal' && sp.level > 0 && (w.slots || []).some(function (n, k) { return n > 0 && k + 1 >= sp.level; }); }); };
    if (u.side === 'party' && !u.guest && B.itemList && (B.inv || []).length && B.itemList(u).some(function (x) { return x.n > 0 && x.use && x.use.effect === 'heal' && x.use.dice; })) return 'a potion';
    if (heals(u)) return u.name;
    var f = B.units.filter(function (w) { return w !== u && w.side === u.side && !w.summon && !w.familiar && !w.object && !w.left && heals(w); })[0];
    return f ? f.name : null;
  };
  TX.lastStanding = function (B, u) { return !B.units.some(function (w) { return w !== u && w.side === u.side && !w.dead && w.hp > 0 && !w.summon && !w.familiar && !w.object && !w.left; }); };
  TX.awayFor = function (B, u) {
    var a = u.away; if (!a) return null;
    if (u.hp > a.line || TX.lastStanding(B, u) || !TX.mendFor(B, u) || !foesOf(B, u).length) { delete u.away; return null; } // (healed above the line, the last up, nothing left to mend it: it fights again)
    return a;
  };
  TX.awayTurn = function* (B, u, plans, fs) {
    var put = function (p) { return !p.at || (p.at.x === u.x && p.at.y === u.y); };
    var pressed = G.foesNear(u, u.x, u.y, 5).some(function (w) { return RU.canAct(w); }), run = plans.filter(function (p) { return p.kind === 'disengage'; })[0];
    if (pressed && run) { yield* run.go(); return; } // (one walked up beside it: it runs again, the line set anew)
    var drink = plans.filter(function (p) { return p.kind === 'item' && /^drinks /.test(p.why) && p.score > 0; })[0]; if (drink) { yield* drink.go(); return; } // (its own potion, on the way)
    var keep = pressed ? null : plans.filter(function (p) { return p.score > 0.5 && p.kind !== 'disengage' && p.kind !== 'item' && put(p); })[0]; // (a shot or a spell from where it stands; nothing that walks it back)
    if (keep) { yield* keep.go(); return; }
    var reach = fs.some(function (w) { return G.standing(w) && RU.canAct(w) && TX.follows(u, w, u.x, u.y); });
    if (reach && u.turn.action) { yield* B.exec(u, { do: 'dodge' }); return; } // (a foe can still be on it: the Dodge)
    B.card(['{g}' + u.name + ' keeps back, out of reach, till healed.{/}'], 160); yield 16;
  };
  TX.follows = function (u, w, x, y) {
    if ((w.weapon && w.weapon.ranged) || (w.alt && w.alt.ranged && !w.conds.disarmed) || TX.caster(w)) return true;
    if (w.attacks && typeof w.attacks === 'object' && Object.keys(w.attacks).some(function (k) { var a = w.attacks[k]; return a && a.ranged && a.dice && !a.holdOnly; })) return true;
    var sp = w.conds.restrained || w.conds.grappled ? 0 : RU.speedNow ? RU.speedNow(w) : (w.speed || 30);
    return G.dist(u, w, x, y) <= G.reachOf(w) + (sp || 0);
  };
  TX.ACTIONS.push(function (B, u, fs) {
    var T = u.turn; if (u.side !== 'party' || !T || !T.action || T.attacksLeft || T.disengaged || !T.move || u.conds.restrained || (u.cls === 'rogue' && u.lvl >= 2)) return null; // (the party's AI: his word was about ours)
    var press = G.foesNear(u, u.x, u.y, 5).filter(function (w) { return RU.canAct(w) && w.reaction !== 0; }); if (!press.length) return null;
    if (TX.lastStanding(B, u) || !TX.mendFor(B, u)) return null; // (running buys nothing: no potion, no healing of its own, no friend standing to heal it -- or the last of its side up: it fights. TX.awayTurn, 12-05)
    var all = press.reduce(function (s, w) { return s + TX.dpr(w) * 0.5; }, 0); if (all < u.hp * 0.5) return null;
    var rm = G.reach(u, T.move), best = null, live = fs.filter(function (w) { return G.standing(w); });
    Object.keys(rm).forEach(function (k) {
      var e = rm[k]; if (!e.stand) return; var near = Math.min.apply(null, live.map(function (w) { return G.dist(u, w, e.x, e.y) - G.reachOf(w); }).concat([999])); if (near <= 0) return;
      var free = press.filter(function (w) { return !TX.follows(u, w, e.x, e.y); }), spared = free.reduce(function (s, w) { return s + TX.dpr(w) * 0.5; }, 0);
      if (!best || spared > best.spared || (spared === best.spared && (near > best.near || (near === best.near && e.cost < best.cost)))) best = { x: e.x, y: e.y, cost: e.cost, stand: true, near: near, spared: spared, free: free.length };
    });
    if (!best) return null;
    var risk = best.spared; if (risk < u.hp * 0.5) return null; // (every one beside it can follow: nothing is spared -- it stands and fights)
    return { kind: 'disengage', why: 'disengages from ' + press.length + ' and steps out of reach, ' + best.free + ' of them unable to follow (the swings spared ' + risk.toFixed(1) + ' of ' + u.hp + ' hp)', score: risk * (risk >= u.hp ? 1.5 : 1), go: function* () { yield* B.exec(u, { do: 'disengage' }); if (u.turn.disengaged) { yield* walk(B, u, best); u.away = { line: Math.ceil(risk * 2), round: B.round }; } } }; // (away: out of reach till healed above the line -- risk the half of its hp that sent it, TX.awayTurn, 12-05)
  });
  TX.AFTER = [];   // function* (B, u)
  TX.IDLE = [];    // function* (B, u, fs) -> true when it spent the turn (nothing worth doing: before the class turn's Ready and its Dash to close)

  // the bonus-action spells worth casting first (a Healing Word to the fallen, a mark, the floating weapon), by the same weighing -- and AGAINST THE ACTION'S BEST LEVELLED SPELL
  // (RULED 11-22, Griz: "3 - yes to both", on the Code tab's "should the AI weigh a bonus-action heal against its best action spell"): a bonus-action spell leaves the action a
  // cantrip or a blow (SRD 5.1: "You can't cast another spell during the same turn, except for a cantrip with a casting time of 1 action"; M.list greys the rest while T.bonusSpell),
  // so it goes first only where it and the best action left after it come to as much as the best action as the turn stands (TX.bonusFirst). In his BUGBEAR AMBUSH fight 2 (11-22)
  // Ingrith's Hold Person on the Sect Blade (34.95) lost each of rounds 1-4 to a Healing Word on whoever the Blade had dropped, and a Sacred Flame after it. The levelled spell
  // taken, the bonus spell waits for TX.AFTER, which M.list greys after a levelled one -- as Shillelagh's own weighing does (js/grimoire.js E.shillelagh.ai)
  TX.FIRST.push(function* (B, u) {
    var T = u.turn;
    if (!T.bonus) return;
    var fs = foesOf(B, u), allies = alliesOf(B, u);
    var plans = spellPlans(B, u, fs, allies).filter(function (p) { return p.bonus; }).sort(function (a, b) { return b.score - a.score; });
    if (!(plans[0] && plans[0].score > 2)) return;
    var w = TX.bonusFirst(B, u, plans[0]);
    if (B.o && B.o.bench && w.base) (B.benchLog = B.benchLog || []).push(u.name + ' R' + B.round + ' bonus first? ' + plans[0].why + ' ' + plans[0].score.toFixed(1) + ' + ' + (w.after ? w.after.why : '-') + ' ' + w.a.toFixed(1) + ' against ' + w.base.why + ' ' + w.b.toFixed(1) + ': ' + (w.first ? 'the bonus first' : 'the action\'s'));
    if (w.first) yield* plans[0].go();
  });
  // { first, base, after, a, b }: `bp`, the best bonus-action spell, against the action -- the best plan as the turn stands (base, b) and the best one left after a bonus-action spell
  // (after, a); first when bp + a >= b. Nothing to trade (no action, the Attack under way, a bonus spell already cast): first
  TX.bonusFirst = function (B, u, bp) {
    var T = u.turn, keep = T.bonusSpell, base = null, after = null;
    if (TX._bonusW || !T.action || T.attacksLeft || T.bonusSpell) return { first: true, a: 0, b: 0 };
    TX._bonusW = true;
    try { base = TX.plans(B, u)[0]; T.bonusSpell = true; after = TX.plans(B, u)[0]; }
    finally { T.bonusSpell = keep; TX._bonusW = false; }
    var b = base && base.score > 0.5 ? base.score : 0, a = after && after.score > 0.5 ? after.score : 0;
    return { first: bp.score + a >= b, base: base, after: after, a: a, b: b };
  };
  // the Dash for the bonus action (Expeditious Retreat's, the rogue's Cunning Action): when nothing is worth doing from here and a plan is once the feet are doubled
  TX.FIRST.push(function* (B, u) {
    if (!TX.bonusDash(u) || !TX.dashBuys(B, u)) return;
    yield* B.exec(u, { do: 'cdash' });
  });
  // Frenzy (the Berserker, 3): while raging, a swing for the bonus action
  TX.AFTER.push(function* (B, u) {
    var T = u.turn;
    if (!u.conds.frenzy || !u.conds.raging || !T.bonus || u.conds.disarmed) return;
    var t = foesOf(B, u).filter(function (w) { return G.dist(u, w) <= G.reachOf(u, u.weapon.reach); }).sort(function (a, b) { return a.hp - b.hp; })[0];
    if (!t) return;
    T.bonus = 0; B.card(['{r}' + (u.side === 'foe' ? AI.the(B, u) : u.name) + ' is in a frenzy!{/}  {g}(a swing for the bonus action){/}'], 160);
    yield* B.attack(u, t, u.weapon);
  });
  // Second Wind (the fighter), under half
  TX.AFTER.push(function* (B, u) {
    var T = u.turn;
    if (u.cls !== 'fighter' || !T.bonus || !u.feats || !(u.feats.secondWind > 0) || u.hp > u.maxhp / 2 || (u.src && u.src.wounded)) return;
    T.bonus = 0; u.feats.secondWind = 0;
    var r = D.roll('1d10+' + u.lvl); B.heal(u, r.total);
    B.card(['{y}' + u.name + '{/}: SECOND WIND  +' + r.total]); yield 20;
  });
  // Two-Weapon Fighting's swing (SRD 5.1: "When you take the Attack action and attack with a light melee weapon that you're holding in one hand, you can use a bonus action to attack
  // with a different light melee weapon that you're holding in the other hand"; battle.js `offhand`, rules.js R.twoWeapon -- RULED 10-15). The class AI never took it until 10-31
  // (Griz's play record). TX.offhandBlow(u): the blow as the exec makes it (the off hand's weapon, the ability modifier off its damage unless the style puts it back), or null where
  // there is no pair -- nothing in the off hand, not two light weapons (or a Symmetric Fighting pair), put away, thrown, disarmed
  // (since 11-21 the OTHER hand's -- RULED, Griz: "yeah, let's get that in there": the main hand's when the Attack action threw from the off hand; D.Battle.bonusHand)
  TX.offhandBlow = function (u) {
    var R = DS_R(), h = u.src;
    if (!h || !h.equip || u.conds.disarmed) return null;
    var bh = D.Battle && D.Battle.bonusHand ? D.Battle.bonusHand(u) : null; if (!bh) return null;
    var od = R.offhandDamage(h, R.item(bh.id));
    return Object.assign({}, bh.w, { dice: od.dice, mod: od.mod, offhandSwing: true });
  };
  // ... and the AI's: run LAST (TX.turn, after every TX.AFTER), so the bonus action goes to the off hand only where nothing else wanted it -- Second Wind under half, a bonus spell worth
  // its slot, the rogue's Cunning Action, the monk's flurry, a bard's inspiration, a Drillyard play (TX.FIRST, before the action). At the foe in reach it would hurt most, the Attack
  // action's weapon the main one and a melee one (an alt thrown at range is no pair), and a called creature (Called to Account) counts the radiant a blow at another costs it
  TX.offhandAfter = function* (B, u) {
    var T = u.turn;
    if (!T || !T.bonus || T.offhandDone || !T.attackAction || !(T.attacked > 0) || !RU.canAct(u)) return;
    if (!T.offAttacked && (!T.swung || T.swung !== u.weapon || T.swung.ranged)) return; // (the Attack action's weapon the main one and melee -- or, 11-21, its throw from the off hand: then the main hand's bonus blow)
    var blow = TX.offhandBlow(u); if (!blow) return;
    var best = null;
    foesOf(B, u).forEach(function (t) {
      if (G.dist(u, t) > G.reachOf(u) || RU.charmedBy(u, t)) return;
      var s = swing(B, u, t, blow, u.x, u.y), sc = TX.worth(s.p * s.d + (T.sneakUsed ? 0 : s.p * s.sneak), t) - TX.accountCost(B, u, t, 1, s.p) - TX.concBreak(B, u, t); // (TX.concBreak, 11-26)
      if (!best || sc > best.sc) best = { sc: sc, t: t };
    });
    if (!best || best.sc <= 0.5) return;
    B.card(['{y}' + (u.side === 'foe' ? AI.the(B, u) : u.name) + '{/}: the ' + blow.name.toLowerCase() + ' in the ' + (T.offAttacked && !T.mainAttacked ? 'main' : 'off') + ' hand  {g}(two-weapon fighting: the bonus action){/}'], 160);
    yield* B.exec(u, { do: 'offhand', target: best.t });
  };
  // a bonus-action spell still worth it after the action (a heal, the floating weapon's swing)
  TX.AFTER.push(function* (B, u) {
    var T = u.turn;
    if (!T.bonus) return;
    var plans = spellPlans(B, u, foesOf(B, u), alliesOf(B, u)).filter(function (p) { return p.bonus; }).sort(function (a, b) { return b.score - a.score; });
    if (plans[0] && plans[0].score > 2) yield* plans[0].go();
  });
  // a stat block's own routine (a monster that casts: the spell-weaver, the naga): its attacks as the bestiary runs them (ai.js brute),
  // weighed against its spells by what the routine should deal to the nearest it can reach
  TX.ACTIONS.push(function (B, u, fs) {
    if (!u.attacks || typeof u.attacks !== 'object' || !u.turn.action) return null;
    var reach = AI.reachOf(u), ranged = Object.keys(u.attacks).some(function (k) { return u.attacks[k].ranged; });
    // (one bound to its ground -- the naga to its pool, the Keeper to its water -- reaches only from where it can stand: the naga at level 3 weighed a bite at a hero out of its
    // pool above its spells, and churned for ever; the mechanics runner's find, 10-02)
    var rm = u.bound ? G.reach(u, u.turn.move) : null, canGet = function (w) { if (G.dist(u, w) <= reach) return true; if (!rm) return G.dist(u, w) <= u.turn.move + reach; return Object.keys(rm).some(function (k) { var e = rm[k]; return e.stand && G.dist(u, w, e.x, e.y) <= reach; }); };
    var t = fs.filter(function (w) { return canGet(w) || (ranged && M.sees(B, u, w)); }).sort(function (a, b) { return a.hp - b.hp; })[0];
    if (!t) return null;
    return { kind: 'routine', why: 'its attacks on ' + t.name, score: TX.worth(TX.dpr(u), t), go: function* () { yield* AI.brute(B, u); } };
  });
  // innate Darkness (the drow's, the weaver's: once, on the 8-bit's chance, or at once to swallow a Light), as the brutes throw it
  TX.FIRST.push(function* (B, u) {
    var T = u.turn;
    if (!u.darkness || u.darkness.chance == null || u.darkness.used || !T.action || !AI.wantsDark(B, u)) return;
    yield* M.castDarkness(B, u);
  });
  // a troll down and not yet burned (10-05, SRD 5.1 Regeneration: it dies only if it starts its turn at 0 and does not regenerate, and acid or fire stops that): a fire or acid
  // cantrip the caster has, at it, in range and sight -- before any blow at what is standing, or it is up again at its turn (battle.js hurt, ai.js AI.turn)
  var BURN = ['firebolt', 'produceflame', 'acidsplash'];
  TX.ACTIONS.push(function (B, u) {
    var T = u.turn; if (!T.action || T.attacksLeft) return null;
    var down = B.units.filter(function (w) { return G.hostile(u, w) && w.regenDown && !w.dead && !w.burned; }); if (!down.length) return null;
    var e = M.list(B, u).filter(function (x) { return BURN.indexOf(x.id) >= 0 && x.ok; })[0]; if (!e) return null;
    var g = M.geo(e.id), t = down.filter(function (w) { return M.targetOK(B, u, g, w); }).sort(function (a, b) { return G.dist(u, a) - G.dist(u, b); })[0]; if (!t) return null;
    return { kind: 'spell', why: e.id + ' to burn the ' + t.name + ' where it lies', score: 90, go: function* () { yield* B.exec(u, { do: 'cast', id: e.id, slot: e.slot, target: t }); } }; // (90: above a buff's -- Haste weighed 57.8 on the bench -- since a troll left to knit is the whole troll again)
  });
  var burnSpell = TX.ACTIONS[TX.ACTIONS.length - 1]; // (the cantrip's burn, above: kept for TX.burnDown)
  // the Oil Flask, thrown (10-05, Griz: "ai knowing oil and torch yes" -- the oil now): the pack's flask (content/items.json oil: 5 fire, a DEX save, 20 ft in sight, the action; battle.js
  // itemList and useItem, exec 'item') at a foe that regenerates and has not burned since its last turn -- a troll standing, so it does not knit at its turn; a troll lying at 0, so it
  // does not get up. The pack is the party's: no foe's class NPC throws from it. Weighed as the fire spells' burn is -- TX.worth's burns weighing plus two rounds of its blows, or the 90
  // of the burn where it lies -- each by the chance the save fails (a flask can be dodged; a spell's burn is counted flat above), so a fire spell the caster has is still taken first.
  // Never at one that does not regenerate, nor with the pack empty; a Thief throws it as a bonus action (itemList says). A STORY guest (Pyro, Ingrith, Dace: u.ownFlask, save.js SV.units; 10-05, Griz:
  // "must NOT spend the player's oil ... allow once and have it not reduce party inventory") never reads the pack's oil: itemList hands it its own one flask, which useItem spends instead of the pack's
  // (10-05, the flask by the SRD -- js/oil.js, Griz: "SRD, alt would be it does that when you have a free hand and a torch (our way)": an improvised ranged attack now, not a save,
  // and only the LIT throw burns -- a torch in one hand and the other free; the plain flask only coats, which stops no knitting by itself. So the AI throws it lit or not at all,
  // each by the chance the throw hits, RU.edges as the torch's)
  function burnFlask(B, u) {
    var T = u.turn; if (u.side !== 'party' || !T || !T.action || T.attacksLeft || !D.oil || !D.oil.lit(u) || (B.fight && B.fight.roost)) return null; // (never under a roost: it catches there, the roost's fail -- js/oil.js, 10-28 night)
    var fl = B.itemList(u).filter(function (x) { return x.id === 'oil' && x.n > 0 && x.ok; })[0]; if (!fl) return null;
    var spec = D.oil.atk(u, true), dmg = D.oil.BURN, best = null;
    AI.heroes(B, u).forEach(function (w) {
      if (!G.hostile(u, w) || w.dead || !(w.regen > 0) || w.burned || !G.standing(w)) return;
      if (G.range(u, w) > 20 || !G.los(u, w).clear || !M.sees(B, u, w)) return;
      var ed = RU.edges(u, w, spec), p = TX.pHit(spec.atk + (ed.pen || 0), RU.ac(w) + G.los(u, w).cover, ed.net), sc = w.regenDown ? 90 * p : TX.worth(dmg * p, w, true) + TX.dpr(w) * 2 * p;
      if (!best || sc > best.score) best = { t: w, score: sc };
    });
    if (!best || !(best.score > 0)) return null;
    var t = best.t;
    return { kind: 'item', id: 'oil', score: best.score, why: 'throws an Oil Flask, lit, at ' + t.name + (t.regenDown ? ' where it lies' : ' to stop its knitting'), go: function* () { yield* B.exec(u, { do: 'item', id: 'oil', target: t }); } };
  }
  TX.ACTIONS.push(burnFlask);
  // the Torch, thrown (10-05, Griz: "1 build it", "ai knowing oil and torch yes"; battle.js THROW TORCH, light.js throwTorch): the torch in the hand, at a foe that regenerates and has not burned -- an improvised
  // ranged attack, the thrower's Strength modifier alone, 1 fire on a hit, and any fire on a troll stops its knitting. The one lying at 0 first (90, as the flask's), else a troll standing (the burn's worth
  // and two rounds of its blows, as the flask's), each by the chance the throw HITS (RU.edges: a prone one from afar, or a foe beside the thrower, is at disadvantage) -- the flask's was the chance its save
  // fails. With the flask in hand too the torch is weighed under it (a tenth), the flask's 5 fire and the light kept. Never at one that does not regenerate, nor with no torch in the hand (a lantern is set
  // down, never thrown), nor under a roost (no fire), nor for a foe's unit. It throws at the nearest of the target's squares it can throw to (a Large troll's body is four)
  function burnTorch(B, u) {
    var T = u.turn; if (u.side !== 'party' || !T || !T.action || T.attacksLeft || !u.torch || D.light.kindOf(u.torch) === 'lantern' || (B.fight && B.fight.roost)) return null;
    var spec = D.light.torchAtk(u), best = null;
    AI.heroes(B, u).forEach(function (w) {
      if (!G.hostile(u, w) || w.dead || !(w.regen > 0) || w.burned || !G.standing(w) || w.object || w.isWall) return;
      if (G.range(u, w) > 20 || !G.los(u, w).clear || !M.sees(B, u, w)) return;
      var sq = G.foot(w).filter(function (q) { return Math.max(Math.abs(q[0] - u.x), Math.abs(q[1] - u.y)) * 5 <= 20 && G.losPoint(u.x, u.y, q[0], q[1]); }).sort(function (a, b) { return Math.max(Math.abs(a[0] - u.x), Math.abs(a[1] - u.y)) - Math.max(Math.abs(b[0] - u.x), Math.abs(b[1] - u.y)); })[0];
      if (!sq) return;
      var ed = RU.edges(u, w, spec), p = TX.pHit(spec.atk + (ed.pen || 0), RU.ac(w) + G.los(u, w).cover, ed.net), sc = w.regenDown ? 90 * p : TX.worth(p, w, true) + TX.dpr(w) * 2 * p;
      if (!best || sc > best.score) best = { t: w, score: sc, sq: sq };
    });
    if (!best || !(best.score > 0)) return null;
    var t = best.t, fl = burnFlask(B, u), sq = best.sq, score = fl ? Math.min(best.score, fl.score * 0.9) : best.score;
    return { kind: 'item', id: 'torch', score: score, why: 'throws the torch at ' + t.name + (t.regenDown ? ' where it lies' : ' to stop its knitting'), go: function* () { yield* B.exec(u, { do: 'throwtorch', x: sq[0], y: sq[1] }); } };
  }
  TX.ACTIONS.push(burnTorch);
  // a torch out of the barrel (a map's `torchBarrel`: the Edifice's, behind the houses south of the street -- 10-05 night, Griz: "1 barrel yes 2 barrel yes", the barrel the answer to Pyro's "Torch him!"): no light in
  // the hand, a hand for one, the turn's object free; a walk this turn to beside the barrel, the torch taken there (free, battle.js exec 'barreltorch') and thrown -- weighed as burnTorch would weigh
  // the throw from beside the barrel, a tenth off for the walk. Only while a foe that regenerates and has not burned is on the field
  function barrelTorch(B, u) {
    var T = u.turn; if (u.side !== 'party' || !B.torchBarrel || !T || !T.action || T.attacksLeft || u.torch || T.freeObj || !D.light.handForLight(u) || (u.hang && G.hanging(u)) || (B.fight && B.fight.roost)) return null;
    if (!AI.heroes(B, u).some(function (w) { return G.hostile(u, w) && !w.dead && w.regen > 0 && !w.burned && G.standing(w); })) return null;
    var rm = G.reach(u, T.move), spot = null, x0 = u.x, y0 = u.y;
    Object.keys(rm).forEach(function (k) { var e = rm[k]; if (!e.stand) return; u.x = e.x; u.y = e.y; var ok = D.Battle.besideBarrel(B, u); u.x = x0; u.y = y0; if (ok && (!spot || e.cost < spot.cost)) spot = e; });
    if (!spot) return null;
    var t0 = u.torch, pl = null; u.x = spot.x; u.y = spot.y; u.torch = { lit: true };
    try { pl = burnTorch(B, u); } finally { u.x = x0; u.y = y0; u.torch = t0; }
    if (!pl) return null;
    return { kind: 'item', id: 'barreltorch', score: pl.score * 0.9, why: 'takes a torch from the barrel and' + pl.why.replace(/^throws the torch/, ' throws it'), go: function* () {
      yield* walk(B, u, spot); if (u.dead || u.hp <= 0 || !D.Battle.besideBarrel(B, u)) return;
      yield* B.exec(u, { do: 'barreltorch' }); if (!u.torch) return;
      var th = burnTorch(B, u); if (th) yield* th.go();
    } };
  }
  TX.ACTIONS.push(barrelTorch);
  // the burn on its own: a troll down is no one's blow (foesOf leaves it out), so a turn with it the only foe never reached TX.plans -- the best of the cantrip's burn, the flask's and the torch's,
  // taken if it is worth the action; false when there is none (TX.turn, the empty field)
  TX.burnDown = function* (B, u) {
    var T = u.turn; if (!T || !T.action || T.attacksLeft || u.dead || u.hp <= 0) return false;
    var bp = [burnSpell(B, u), burnFlask(B, u), burnTorch(B, u), barrelTorch(B, u)].filter(Boolean).sort(function (a, b) { return b.score - a.score; })[0];
    if (!bp || !(bp.score > 0.5)) return false;
    if (B.o && B.o.bench) (B.benchLog = B.benchLog || []).push(u.name + ' R' + B.round + ': ' + bp.why + ' ' + bp.score.toFixed(1));
    yield* bp.go(); return true;
  };
  // Lay on Hands (the paladin): the pool on the worst off beside him, when it's needed
  TX.ACTIONS.push(function (B, u, fs, allies) {
    if (u.cls !== 'paladin' || !u.feats || !(u.feats.lay > 0) || !u.turn.action || u.turn.attacksLeft) return null;
    var t = allies.filter(function (w) { return !w.dead && G.dist(u, w) <= 5 + u.turn.move && TX.healNeed(B, u, w) >= 1; }).sort(function (a, b) { return a.hp / a.maxhp - b.hp / b.maxhp; })[0];
    if (!t) return null;
    var amt = Math.min(u.feats.lay, t.maxhp - Math.max(0, t.hp));
    return { kind: 'feature', heal: true, why: 'Lay on Hands on ' + t.name, score: amt * TX.healNeed(B, u, t) + TX.raiseWorth(B, u, t, amt), go: function* () { // (TX.raiseWorth, 11-26)
      if (G.dist(u, t) > 5) yield* walk(B, u, AI.approach(u, t, G.reach(u, u.turn.move), 5));
      if (G.dist(u, t) <= 5 && u.turn.action) yield* B.layOnHands(u, t, false, Math.min(u.feats.lay, t.maxhp - Math.max(0, t.hp)));
    } };
  });
  // A POTION FROM THE PACK (2026-11-26, the seat ai-1126 -- Griz, on his Fare Home record: "AI: feed a potion to the fallen, or drink one, when there is no better heal. I saw
  // in one fight aurdin positioned flank next to a downed wut and then acid splashed - when as a table player making it a 3v1 instead of a 2v1 would have been higher value
  // play"; 16 potions sat in the pack through fourteen watched fights, three heroes down for fourteen rounds of one). The party's own AI (the pack is the party's: no foe's
  // class NPC, no story guest), its action (battle.js itemList, exec 'item'; the Thief's bonus action left to the player): the smallest healing potion in the pack to one of
  // ours at 0 within a walk and 5 ft -- the heal as the heals are weighed, and the raise by what it buys (TX.raiseWorth) -- or its own, under three tenths of its hit
  // points. Weighed beside the heals and the blows: a Cure Wounds gives more and wins where there is a slot for it; the walk's toll (TX.walkToll) and a point for the potion off
  TX.ACTIONS.push(function (B, u, fs, allies) {
    var T = u.turn; if (u.side !== 'party' || u.guest || !T || !(T.action > 0) || T.attacksLeft || !B.itemList || !(B.inv || []).length) return null;
    var pots = B.itemList(u).filter(function (x) { return x.ok && x.n > 0 && x.use && x.use.effect === 'heal' && x.use.dice; }).sort(function (a, b) { return avg(a.use.dice) - avg(b.use.dice); });
    if (!pots.length) return null;
    var pot = pots[0], amt = avg(pot.use.dice), rm = null, best = null;
    allies.forEach(function (w) {
      if (w.dead || w.object || w.familiar || w.summon || w.conds.noHeal || w.carriedBy) return;
      if (w === u ? !(u.hp < u.maxhp * 0.3) : w.hp > 0) return;
      var need = TX.healNeed(B, u, w), got = Math.min(amt, w.maxhp - Math.max(0, w.hp)), from = null, toll = 0;
      if (w !== u && G.dist(u, w) > 5) { rm = rm || G.reach(u, T.move); from = AI.approach(u, w, rm, 5); if (!from || G.dist(u, w, from.x, from.y) > 5) return; toll = TX.walkToll(B, u, rm, from) + from.cost / 30; }
      var sc = got * need + TX.raiseWorth(B, u, w, got) - 1 - toll;
      if (!best || sc > best.score) best = { score: sc, t: w, from: from };
    });
    if (!best) return null;
    var t = best.t;
    return { kind: 'item', heal: true, id: pot.id, score: best.score, why: t === u ? 'drinks a ' + pot.name : 'a ' + pot.name + ' to ' + t.name, go: function* () {
      if (best.from) yield* walk(B, u, best.from);
      if (u.dead || u.hp <= 0 || !u.turn.action || !B.itemTargetOK(u, pot.id, t)) return;
      yield* B.exec(u, { do: 'item', id: pot.id, target: t });
    } };
  });

  // a friend held by a roper's tendril (10-02, handoff-2026-10-01-the-tendrils-and-ready §4.1; SRD 5.1 Grasping Tendrils): BREAK THE TENDRIL from beside it (a DC 15 STR
  // check, an action) or cut it through (a blow at AC 20 and what is left of its 10 HP), each weighed by its chance against what the friend is worth free this round -- its
  // own blows, the bite it is spared while out of the roper's reach -- less the roper's chance of taking it again with a tendril to spare, plus the tendril the roper is
  // short. Beside the swing at the roper itself, which the numbers mostly prefer: the roper re-grabs at +7 four times a turn
  TX.ACTIONS.push(function (B, u, fs, allies) {
    var T = u.turn; if (!T.action || T.attacksLeft || u.conds.restrained) return null;
    var out = [], rm = null;
    allies.forEach(function (w) {
      if (w === u || !G.standing(w)) return;
      var st = D.Battle.tendrilOn(u, w, B.units); if (!st) return;
      var h = st.by, web = !!st.web, t = web ? w.conds.restrained.webbing : w.conds.restrained.tendril; // (the webbing on a friend, 11-16: cut, never broken -- its STR check is the webbed one's)
      var ta = h && !web ? Object.keys(h.attacks || {}).map(function (k) { return h.attacks[k]; }).filter(function (a) { return a && a.tendril; })[0] : null;
      var spare = !!ta && (h.holding || []).length + (h.tendrilsLost || 0) < ((ta.grapple || {}).max || 1), regrab = web ? (h && G.standing(h) && h.web && h.web.ready ? Math.min(0.9, TX.pHit(h.web.atk, RU.ac(w), 0)) : 0) : spare ? Math.min(0.9, TX.pHit(ta.atk, RU.ac(w), 0)) : 0;
      var worth = (TX.dpr(w) * 0.8 + (h && G.standing(h) && G.dist(h, w) <= 5 ? 2 : 6)) * (1 - regrab) + 1.5;
      rm = rm || G.reach(u, T.move);
      // BREAK: from beside the held one
      var from = G.dist(u, w) <= 5 ? { x: u.x, y: u.y, cost: 0 } : AI.approach(u, w, rm, 5);
      if (!web && from && G.dist(u, w, from.x, from.y) <= 5) {
        var ce = RU.checkEdges(u, 'str'), en = u.conds.enlarged, adv = !!(en && !en.down) || ce.adv.length > 0, dis = !!(u.conds.poisoned || u.conds.frightened || (en && en.down)) || ce.dis.length > 0;
        var pb = D.mod(u.abil.str) + (u.cls === 'fighter' ? u.prof : 0), p = clamp((21 - ((t.breakDC || 15) - pb)) / 20, 0, 1); p = adv && !dis ? 1 - (1 - p) * (1 - p) : dis && !adv ? p * p : p;
        out.push({ kind: 'break', score: p * worth - from.cost / 30, why: 'breaks the tendril on ' + w.name, go: (function (fr) { return function* () { yield* walk(B, u, fr); if (G.dist(u, w) <= 5 && u.turn.action && D.Battle.tendrilOn(u, w, B.units)) yield* B.exec(u, { do: 'breaktendril', target: w }); }; })(from) });
      }
      // CUT: a weapon at it from any square it reaches (the held one's square is where the tendril is struck)
      weapons(u).forEach(function (wp) {
        var rng = wp.ranged ? wp.range[1] : G.reachOf(u, wp.reach), best = null;
        [{ x: u.x, y: u.y, cost: 0, stand: true }].concat(Object.keys(rm).map(function (k) { return rm[k]; })).forEach(function (e) {
          if (!e.stand || (wp.ranged ? G.range : G.dist)(u, w, e.x, e.y) > rng || (wp.ranged && !G.los(u, w, e.x, e.y).clear)) return;
          var pc = TX.pCut(B, u, st, wp, e.x, e.y), sc = pc * worth - e.cost / 30 - (wp.ranged && G.foesNear(u, e.x, e.y, 5).length ? 2 : 0);
          if (!best || sc > best.score) best = { score: sc, e: e, wp: wp };
        });
        if (best) out.push({ kind: 'cut', score: best.score, why: 'cuts the ' + (st.net ? 'net' : web ? 'webbing' : 'tendril') + ' on ' + w.name, go: /* (a dragger's net is a net: the stub's `net`, battle.js webStub -- 11-26, his record's hint "cuts the webbing on Aurdin") */ (function (b) { return function* () {
          yield* walk(B, u, b.e);
          var s2 = D.Battle.tendrilOn(u, w, B.units), keep = u.weapon; u.weapon = b.wp;
          while (s2 && (u.turn.action || u.turn.attacksLeft) && !u.dead && u.hp > 0) { yield* B.exec(u, { do: 'attack', target: s2 }); s2 = D.Battle.tendrilOn(u, w, B.units); }
          u.weapon = keep;
          if (u.turn.attacksLeft > 0) yield* swingAll(B, u, b.wp, null); // (the tendril cut with swings to spare: the rest at whoever is in reach)
        }; })(best) });
      });
    });
    return out.length ? out : null;
  });
  // READY against what cannot be struck now (10-02; SRD 5.1 Ready): wanted when a foe is under the ground or out of the world and nothing standing is within a walk and a
  // swing; a caster readies its best attack cantrip (into sight), a hero with a bow readies it, the rest their blade (within reach)
  TX.readyWanted = function (B, u) {
    var T = u.turn;
    if (!B.units.some(function (w) { return G.hostile(u, w) && !w.dead && w.hp > 0 && (w.ethereal || w.under); })) return false;
    // (11-14, the AI lane's §2.8: a far foe in sight and a burrower under at once sent it to READY, not toward the far one -- it readies now only when no foe it can see stands
    // anywhere; one in sight but out of a walk and a swing is gone toward, as act() closes on the nearest)
    return !foesOf(B, u).some(function (t) { return !t.under && !t.ethereal && (!M.sees || M.sees(B, u, t)); });
  };
  TX.readyUp = function* (B, u) {
    var pick = 'weapon';
    if (TX.caster(u) && !u.turn.bonusSpell) { var e = M.list(B, u, { anyTarget: true }).filter(function (x) { return x.ok && x.level === 0 && x.g && /^(attack|rays)$/.test(x.g.shape) && x.g.time === 'A'; }).sort(function (a, b) { return avg(b.sp.dmg || '0') - avg(a.sp.dmg || '0'); })[0]; if (e) pick = e; }
    else if (u.alt && u.alt.ranged && !(u.weapon && u.weapon.ranged) && !u.conds.disarmed) pick = 'alt';
    if (pick === 'weapon' && !(u.weapon && u.weapon.name)) return;
    yield* B.exec(u, { do: 'ready', pick: pick });
  };

  // ------------------------------------------------------------------ the rogue's cover play (10-01c, the lone-rogue runner; dev/bench16.js mode=rogue4)
  // A creature that cannot see its target does nothing (js/ai.js heroes: the hidden are known only from beside it). So a rogue who shoots from a square where no foe sees
  // her clearly (SRD 5.1 Hiding: "you can't hide from a creature that can see you clearly"; battle.js seenBy is the one question) and Hides again with Cunning Action is
  // answered by nobody, and every shot is from hiding: advantage, and Sneak Attack. Alone against a bugbear she won 29 of 30 at level 3 and 30 of 30 at 4 and 5 (her old
  // turn: melee, 5, 22, 30); against two wolves and a goblin 24, 30, 30 (6, 11, 17). The Hide action is hers too, so a Hide that fails her on a turn with the action
  // unspent is tried again. One with no bow still hides first, and the class turn strikes from hiding (advantage, Sneak Attack: 14 and 15 of 30 at level 3 against 2 and 6).
  // Where there is no cover to be had she runs, if she can: out of reach of every melee foe that could be on her next turn (a shot first, a Dash for
  // the bonus action; with one beside her, Disengage and the Dash of the action). What neither takes is the class turn above, as before. TX.rogueCover and TX.rogueKite
  // false are the old turn (dev/bench16.js mode=rogue4 &pol=ai,hide,kite,new runs the four; the ring survey's rogue went from 2, 2, 0 of 20 at 3, 5, 9 to 19, 20, 20)
  TX.rogueCover = true;
  // every shot she has: from each square of `sq`, each ranged weapon at each foe in range with a line, in hit points' worth (a hit from hiding has the advantage and the
  // Sneak Attack dice -- RU.edges reads the hiding off her, wherever she stands); a square out of reach of every chaser is worth a little more
  function rogueShots(B, u, all, fs, sq) {
    var out = [], wps = weapons(u).filter(isRanged);
    sq.forEach(function (e) {
      wps.forEach(function (wp) {
        fs.forEach(function (t) {
          if (G.range(u, t, e.x, e.y) > wp.range[1]) return;
          var los = G.los(u, t, e.x, e.y); if (!los.clear) return;
          var ed = RU.edges(u, t, wp, e.x, e.y), p = TX.pHit(wp.atk + (ed.pen || 0), RU.ac(t) + los.cover, ed.net);
          var d = avg(wp.dice) + (wp.mod || 0) + (ed.net > 0 || all.some(function (w) { return w !== u && w.side === u.side && RU.allyNear(w, t); }) ? avg(RU.sneakDice(u)) : 0);
          out.push({ e: e, wp: wp, t: t, score: TX.worth(p * d, t) - e.cost / 40 + (e.far ? 4 : 0), p: p });
        });
      });
    });
    return out;
  }
  function* rogueCoverTurn(B, u) {
    var T = u.turn;
    if (u.hp <= 0 || u.dead || u.conds.restrained || u.conds.dancing || u.conds.faerie || u.conds.pinned || (M.mustFlee && M.mustFlee(u))) return false; // (faerie fire: "nowhere to hide", battle.js hide)
    // (a Hide that has failed her three turns running -- whatever the reason -- is let go a turn for the class turn, so that a cover that will not come is no turn never fought)
    if ((u._hideFails || 0) >= 3) { u._hideFails = 1; return false; }
    var all = B.units.filter(function (w) { return G.hostile(u, w) && G.standing(w) && RU.canAct(w); }), fs = foesOf(B, u), cun = u.lvl >= 2; // (before 2, Hide is the action: a shot, and then no hiding again)
    if (!all.length || !fs.length) return false;
    var rm = G.reach(u, T.move), sq = [{ x: u.x, y: u.y, cost: 0 }];
    Object.keys(rm).forEach(function (k) { var e = rm[k]; if (e.stand && !(e.x === u.x && e.y === u.y)) sq.push(e); });
    // (she is stood on each square for the asking, not a copy of her: G.los counts a creature on the line as cover, and her own square, left behind, would be one for the
    // squares past it -- ui.js hideSpots asks with a copy)
    var ox = u.x, oy = u.y, chase = TX.chasers(u, fs);
    sq.forEach(function (e) {
      u.x = e.x; u.y = e.y;
      // (10-04, Griz: "it can't tell it's in the cone"): a square she may hide from is one where, for each foe watching it, that foe's passive Perception and the bonus of the
      // square (battle.js nearOf: the 3x3 and the cone, by light, by Wisdom) are no more than a middling roll of hers -- outside every watch, or one she can beat
      // (10-07: the estimate reads what the real roll reads -- Battle.stealthEdges: the Boots of Elvenkind's advantage on Stealth, Enhance Ability, a friend's Help, Supreme Sneak if the walk to this square
      // is no more than half her speed -- and an edge is worth about 5 on a middling d20 (the odds of a roll that matters go from half to three in four, or to one in four), a disadvantage as much against)
      var se = B.stealthEdges(u, (T.moved || 0) + (e.cost || 0)), edge = se.hadv !== se.hdis ? (se.hadv ? 5 : -5) : 0;
      e.hide = all.every(function (f) { var n = B.nearOf(f, u); return (!n || !n.bonus ? B.earPP(f, u) : f.perception + (f.twoHeads ? 5 : 0) + RU.keenPP(B, f, u) + n.bonus) <= u.stealth + 10 + edge + (u.conds.pwt ? 10 : 0); })
        && !D.Battle.mirrorOn(B, u).length // (no square in a Mirror's eye: nothing hides in front of it -- she hid into one every round and never struck, his Harbinger fight of 11-03)
        && !(D.Battle.hideFinders && D.Battle.hideFinders(B, u).finders.length); // (nor in what perceives without sight -- a darkmantle's blindsight, 60 ft: battle.js Battle.hideFinders, what the Hide itself asks. 12-19, the AI lane's 12-11 item 4: his Roper card of 12-10 21:44:55Z R1, two hides SEEN at once, 'within the Darkmantle's blindsight')
      e.beside = all.some(function (f) { return G.dist(u, f) <= Math.max(5, G.reachOf(f)); });
      e.far = chase.every(function (f) { return G.dist(u, f) > G.reachOf(f) + (f.speed || 30); }); // (past what any one that could run at her could cover, even seen)
    });
    u.x = ox; u.y = oy;
    var safe = sq.filter(function (e) { return e.hide && !e.beside; });
    if (!safe.length) return false;
    // seen with a foe beside her: out to cover and Hide, taking the blows it gets as she leaves (no Disengage: the bonus action is the Hide) -- if she can stand them
    // (every foe whose reach she stands in, not only those 5 ft off: the cover walk leaves them all -- 12-19, the AI lane's 12-11 item 4, his Harbinger card's R4: she walked out of
    // his 15 ft reach and a hyena's for cover, 22 damage, and the blows were never priced)
    var adj = all.filter(function (f) { return G.dist(u, f) <= Math.max(5, G.reachOf(f)); });
    if (adj.length && !u.conds.hidden) {
      // (the hedge, RULED 11-16: a foe that can crit her down counts twice its mean -- TX.coverOA; she holds where the mean alone would have walked her out)
      var oaJ = TX.coverOA(u, adj.filter(function (f) { return f.reaction > 0 && RU.canAct(f); }));
      if (TX.coverLog) TX.coverLog.push({ u: u.name, hp: u.hp, round: B.round, mean: oaJ.mean, hedge: oaJ.hedge, cap: oaJ.cap, hedged: oaJ.hedged.slice(), was: oaJ.mean > oaJ.cap ? 'hold' : 'go', now: oaJ.hedge > oaJ.cap ? 'hold' : 'go', took: oaJ.oa > oaJ.cap ? 'hold' : 'go' }); // (was: the mean's choice; now: the hedge's; took: the one played)
      if (oaJ.oa > oaJ.cap) return false;
    }
    var canHide = cun ? T.bonus > 0 : T.action > 0 && !T.attacksLeft, shots = rogueShots(B, u, all, fs, safe).sort(function (a, b) { return b.score - a.score; });
    // (before level 2 the shot is the end of her hiding: only from a square past every chaser's reach, if there is one)
    if (!cun && shots.some(function (s) { return s.e.far; })) shots = shots.filter(function (s) { return s.e.far; });
    if (u.conds.hidden && (canHide || !cun) && shots.length) { // hidden: shoot from cover, and hide again (with the bonus action: not before level 2)
      var s = shots[0]; u._hideFails = 0;
      yield* walk(B, u, s.e); if (u.dead || u.hp <= 0) return true;
      yield* swingAll(B, u, s.wp, s.t); if (u.dead || u.hp <= 0 || B.over()) return true;
      if (cun && !u.conds.hidden && T.bonus > 0) yield* B.hide(u);
      return true;
    }
    if (!u.conds.hidden && canHide) { // not hidden: the nearest cover with a shot from it (and, best, out of every chaser's reach), and Hide -- twice if the action is there
      var ok = safe.filter(function (e) { return shots.some(function (s2) { return s2.e === e; }); }), pool = ok.length ? ok : safe;
      // COVER WITH NO SHOT FROM IT IS NOT WORTH A STRIKE (12-21, the seat ai-1221 -- the AI lane's 12-21 item 2: his Harbinger card of 12-21 22:49:28Z R1, "AI would: strikes Mirror
      // Hyena 27.89", then she ran 25 ft to a corner nobody could be shot from, hid, and her action went unspent; the Braiding Ettercap's R1 the same). With no shot from any cover and a
      // strike worth the action now: a cover she can still come out of and strike this turn, hidden, if there is one; else no hiding -- the class turn's strike
      if (cun && !ok.length && T.action > 0 && !T.attacksLeft) {
        var pS = TX.plans(B, u)[0];
        if (pS && pS.score > 0.5) {
          var armS = G.armOf(u); pool = safe.filter(function (e) { return fs.some(function (f) { return !f.under && !f.ethereal && G.dist(u, f, e.x, e.y) <= armS + T.move - (e.cost || 0); }); });
          if (!pool.length) return false;
        }
      }
      pool.sort(function (a, b) { return (b.far ? 1 : 0) - (a.far ? 1 : 0) || a.cost - b.cost; });
      yield* walk(B, u, pool[0]); if (u.dead || u.hp <= 0) return true;
      yield* B.hide(u);
      if (!u.conds.hidden && T.action > 0 && !T.attacksLeft) yield* B.hide(u);
      u._hideFails = u.conds.hidden ? 0 : (u._hideFails || 0) + 1;
      // (THE ACTION AFTER THE HIDE, 12-19, the seat ai-1219 -- the AI lane's 12-11 item 4: his Harbinger card of 12-11 00:24:41Z, R2, "AI would: strikes Harbinger 20.04", then
      // "Vivian hides ... HIDDEN" and the turn over, her action unspent -- a Cunning Action hide took her turn whole, every round she was found. With the action still hers,
      // she uses it -- from hiding where the Hide took: the best shot from where she stands, else the class turn's best plan where one is worth it (the strike it weighed, at advantage now))
      if (cun && T.action > 0 && !T.attacksLeft && !u.dead && u.hp > 0 && !B.over()) { // (and where the Hide would not take -- a Mirror's eye turned on her as she went, his R4 -- the action is not left unspent either)
        var shH = rogueShots(B, u, all, foesOf(B, u), [{ x: u.x, y: u.y, cost: 0 }]).sort(function (a, b) { return b.score - a.score; })[0];
        var pH = !(shH && shH.score > 0.5) ? TX.plans(B, u)[0] : null; // (nothing worth the action: she keeps her cover -- not the class turn's Dash into the open)
        if (shH && shH.score > 0.5) yield* swingAll(B, u, shH.wp, shH.t); else if (pH && pH.score > 0.5) yield* pH.go();
      }
      return true;
    }
    return false;
  }
  function* rogueKiteTurn(B, u) {
    var T = u.turn;
    if (u.lvl < 2 || T.bonus < 1 || u.hp <= 0 || u.dead || u.conds.restrained || u.conds.dancing || (M.mustFlee && M.mustFlee(u)) || !weapons(u).some(isRanged)) return false;
    var all = B.units.filter(function (w) { return G.hostile(u, w) && G.standing(w) && RU.canAct(w); }), fs = foesOf(B, u), chase = TX.chasers(u, fs);
    if (!chase.length || !fs.length) return false;
    // (10-04, Griz, the stall traced in deep16/trace-a-bench-cell.md -- a rogue kiting two heroes by Disengage and Dash for thirty rounds): she kites twice, and one more for each of her
    // own side standing; one of them up again (a friend roused, a summon) begins her count afresh
    var kin = B.units.filter(function (w) { return w !== u && w.side === u.side && G.standing(w); }).length;
    if (u._kiteKin == null || kin > u._kiteKin) u._kites = 0;
    u._kiteKin = kin;
    if ((u._kites || 0) >= 2 + kin) return false;
    var adj = chase.filter(function (f) { return G.dist(u, f) <= G.reachOf(f); }), rm = G.reach(u, T.move + u.speed), best = null;
    Object.keys(rm).forEach(function (k) {
      var e = rm[k]; if (!e.stand) return;
      var margin = Math.min.apply(null, chase.map(function (f) { return G.dist(u, f, e.x, e.y) - (G.reachOf(f) + (f.speed || 30)); })), s = Math.min(margin, 30) - e.cost / 100;
      if (!best || s > best.s) best = { e: e, s: s, margin: margin };
    });
    if (!best || best.margin <= 0) return false; // (no square past their reach to be had this turn: the class turn)
    if (adj.length) {
      if (!T.action || T.attacksLeft) return false;
      yield* B.exec(u, { do: 'cdisengage' }); yield* B.exec(u, { do: 'dash' });
    } else {
      var sh = rogueShots(B, u, all, fs, [{ x: u.x, y: u.y, cost: 0 }]).sort(function (a, b) { return b.score - a.score; })[0];
      if (!sh || !(T.action || T.attacksLeft)) return false; // (no shot to take from here: the class turn, not a run for its own sake)
      yield* swingAll(B, u, sh.wp, sh.t); if (u.dead || u.hp <= 0 || B.over()) return true;
      if (T.bonus > 0) yield* B.exec(u, { do: 'cdash' });
    }
    u._kites = (u._kites || 0) + 1;
    yield* walk(B, u, best.e);
    return true;
  }
  TX.rogueKite = true;
  TX.rogueTurn = function* (B, u) { return !!((TX.rogueCover && (yield* rogueCoverTurn(B, u))) || (TX.rogueKite && (yield* rogueKiteTurn(B, u)))); };
})();
