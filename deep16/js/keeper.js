/* DEEP16 — THE KEEPER of the Flooded Stair (handoff-2026-10-02-the-keeper.md, Griz's design 10-02 and his answers 10-03). Ours, not the SRD's: the signature rules
   below are named as such in invented.json (#the-keeper). The numbers are in K.CFG, so the bench can move them.
   - ABOVE the water (its own squares in the pool) its action is a Slam at anyone in its 10 ft (data/foes.js keeper: DC 15 STR or prone) and its bonus action,
     every round, the WAVE: up the stair's lane toward the party, STR DC 13 or prone; it bounces off the front wall (the Ice Wall's row, else the exit) and the
     backwash sweeps every prone creature 10 ft toward the deep, where "pushed by the wave, you stand up free" -- no movement spent to rise.
   - WASHED INTO THE DEEP (a map's `deeps`): restrained, and the Keeper pours itself into the water around that one -- AC 13 (his own; 10 until 10-28), its bonus action ACTIVE SUFFOCATION.
     Drowning is ours: at the start of the victim's turn 1d6 less its CON bonus (at least 1) while its head is under (not on a `deeps` square); rolled twice after
     an Active Suffocation. A blow to the Keeper in the water is a concentration check (CON, DC 10 or half the damage): lost, the victim is free of the hold but
     still drowning till its head is over water.
   - THE ICE WALL (3 uses; READY, then a hero moving toward the exit springs it): see the second half of this file. */
'use strict';
(function () {
  var D = window.D16, G = D.grid, RU = D.rules, FX = D.fx;
  var K = D.keeper = {};
  // THE POSES (Griz: neither Grok sheet is canon, any pose from either): each is a row of the sheet keeper_p2 (art/keeper_p2.json): a_* is the first Grok sheet's, b_* the
  // second's -- idle, wall, dive, wave -- `stand` (the standing idle: the third sheet's poses, one a facing), slam_b3a (the second sheet's dive with the first sheet's frame 3, the arcing
  // wave, for its third: the default, Griz 10-03), slam_ab (the first sheet's dive to the launch, the second's the smash and the return), slam_ba (the other way about).
  // Swap one in the pane with D16.keeper.pose({ slam: 'slam_ba' }) -- or any row: pose({ idle: 'b_idle', wave: 'a_wave', wall: 'b_wall', slam: 'b_dive' }); it holds for the page
  K.POSE = { idle: 'stand', slam: 'slam_b3a', wave: 'b_wave', wall: 'a_wall', hurt: 'hurt_b', die: 'die_b' };
  K.pose = function (o) {
    if (o) Object.keys(o).forEach(function (k) { K.POSE[k] = o[k]; });
    var sh = D.SHEETS && D.SHEETS.keeper_p2; if (!sh) return K.POSE;
    var link = { idle: 'idle', walk: 'idle', attack: 'slam', wave: 'wave', cast: 'wave', wall: 'wall', hurt: 'hurt', die: 'die' };
    Object.keys(link).forEach(function (a) { var row = sh.anims[K.POSE[link[a]]]; if (row) sh.anims[a] = Object.assign({}, row); });
    return K.POSE;
  };
  K.isFight = function (F) { return !!(F && F.id === 'keeper'); }; // (the ladder's `keeper-ladder` is the old fight, unchanged -- its own foe `keeperold` and map `floodstair-old`, data/fights.js: none of this file's rules)
  K.PROFILE_OLD = { aiScript: '', opener: false, openerDeep: false, partyRetreat: false, wallRounds: 0, stalemateBreak: false, swirlHit: false, drown: '1d6', suffocateDice: null, heldStruggle: false, deepDepth: 1, visible: false, partyOpening: false, openingDrift: false, glow: false, hp: 100, slamAtk: 5, sweepUpFree: true, slamDice: '2d6', slams: 1, waveDC: 13, deepAC: 10, lureSafe: false }; // (the Keeper of before the desk's notes: &old=1. Not the ladder's: `keeper-ladder` is main's own old fight, Constrict and Drag Under -- data/fights.js)
  K.CFG = { opener: true, openerDeep: true, visible: true, glow: true, glowFt: 10, partyOpening: true, openingDrift: true, openingRounds: 3, hp: 160, wallRounds: 3, aiScript: 'lure', partyRetreat: true, retreatRounds: 3, stalemateBreak: true, swirlHit: true, deepDepth: 2, slamAtk: 6, sweepUpFree: false, slamDice: '3d4', slams: 2, weaponResist: false, swirlAny: false, waveDC: 15, sweep: 2, deepAC: 13, lureSafe: true, drown: '1d8+1', suffocateDice: '1d6', suffocateBonus: 3, heldStruggle: true, concMin: 10, wallUses: 3, wallHP: 30, wallAC: 12, oaSweep: 1, initBonus: 0, aiCast: true, washNoWall: false, wallStrikeAC: 10, hideAfter: true, iceDC: 7, oaWave: false, freezeNeeds: 'all' }; // (deepAC 13, his own, and lureSafe, the lure's walk kept out of reach: 10-28, Griz "Take the leans" -- the difficulty lane §3.6, after his "too easy" at level 3: "whirlpool AC 10 may be his fatal flaw, missed his slams - took an aoo coz my stupid 'try to get him to lure them deep' scripting of the AI"; &deepac=10 &luresafe=0 the Keeper of before) // (hideAfter: back into the water, unseen, when its turn ends -- Griz 10-03 "he is invisible in water"; iceDC: the save to break out of ice, a bonus action then an action; oaWave: its opportunity attack a wave that pushes the provoker toward the deep -- not ruled, off; freezeNeeds: all four of its squares frozen to hold it (or 'any')) // (sweep: squares of backwash per wave, 2 = 10 ft; Griz 10-03)

  function def() { return (G.map && G.map.def) || {}; }
  function Nm(B, u) { return B.theOf ? B.theOf(u, true) : u.name; } // (the article once: 11-18, battle.js Battle.prototype.theOf)
  function st(B) { return B.kp || (B.kp = { uses: K.CFG.wallUses, ready: null, wall: null, ice: {}, waves: 0 }); }
  function keeperOf(B) { return B.units.filter(function (w) { return w.kind === 'keeper' && w.side === 'foe' && !w.dead && w.hp > 0; })[0] || null; }
  function foesOf(B, u) { return B.units.filter(function (w) { return w.side !== u.side && G.standing(w) && !(w.riding && !w.attached); }); }
  function tween(B, u) { u.tween = { fx: u.x, fy: u.y, fz: G.gzAt(u, u.x, u.y), t: 0, dur: B.pace ? B.pace(12, true) : 12 }; }

  K.isDeep = function (x, y) { // (a frozen square is a footing, not the deep: the head is over the ice)
    var B = D.battle; if (B && B.kp && B.kp.ice[x + ',' + y]) return false;
    return (def().deeps || []).some(function (p) { return p[0] === x && p[1] === y && K.A({ x: x, y: y }) <= K.CFG.deepDepth; }); // (CFG.deepDepth: the first N flooded steps from the sealed-door end are the deep; 2, the old 1)
  };
  // ---- the geometry: ONE description (data/maps.js floodstair `geo`, in the LANE FRAME: a along the lane, pool end to exit; c across it, left to right as the party faces the pool) and
  // the one function from it to the map's own squares (D16.laneAt). Nothing below knows which way the stair runs on the map: it asks these
  function geo() { return def().geo; }
  K.st = st; K.foesOf = foesOf; K.Nm = Nm; K.keeperOf = keeperOf;
  K.at = function (a, c, size) { return D.laneAt(G.map.def, a, c, size); };                                  // a lane-frame square -> the map's [x, y]
  K.A = function (p) { return geo().axis === 'x' ? p.x : p.y; };                                             // the along coordinate of a map square or creature (its low corner)
  K.C = function (p) { var g = geo(); return g.axis === 'x' ? g.width - 1 - p.y : p.x; };                    // the across coordinate of a map square (a creature: its low corner's)
  function laneSq(x, y) { var g = geo(); return { a: K.A({ x: x, y: y }), c: K.C({ x: x, y: y }) }; }
  function inLane(x, y) { var g = geo(), p = laneSq(x, y); return !!g && p.a >= g.a[0] && p.a <= g.a[1] && p.c >= g.c[0] && p.c <= g.c[1]; }
  function farA(u) { var m = -1e9; G.foot(u).forEach(function (p) { m = Math.max(m, K.A({ x: p[0], y: p[1] })); }); return m; } // (its edge nearest the exit)
  function deepD(x, y) { var best = 1e9; (def().deeps || []).filter(function (p) { return K.A({ x: p[0], y: p[1] }) <= K.CFG.deepDepth; }).forEach(function (p) { best = Math.min(best, Math.max(Math.abs(p[0] - x), Math.abs(p[1] - y)) + 0.01 * Math.hypot(p[0] - x, p[1] - y)); }); return best; }
  // the stair's front wall: the Ice Wall's row if it stands, else the exit
  function frontA(B) { var S = st(B); return S.wall ? S.wall.a : geo().a[1]; }

  // ------------------------------------------------------------------ the Wave: the save, the bounce, the sweep
  // a hero on frozen water is anchored (Griz: "defensive icing approved"); set in K.freeze below
  function anchored(B, v) { return !!st(B).ice[v.x + ',' + v.y]; }
  // toward the deep, n squares (the backwash K.CFG.sweep; its opportunity attack K.CFG.oaSweep): moves it, or with `plan` only says the square it would land on (null: it goes nowhere)
  function sweep(B, v, n, plan) {
    var moved = 0, x = v.x, y = v.y;
    for (var i = 0; i < (n == null ? K.CFG.sweep : n); i++) {
      var best = null, bd = deepD(x, y);
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        var nx = x + dx, ny = y + dy;
        if (!G.canStand(v, nx, ny)) continue;
        var d = deepD(nx, ny); if (d < bd - 1e-9) { bd = d; best = [nx, ny]; }
      }
      if (!best) break;
      x = best[0]; y = best[1]; moved++;
      if (!plan) { tween(B, v); v.x = x; v.y = y; }
    }
    return plan ? (moved ? [x, y] : null) : moved;
  }
  // who the Wave would take: those in the lane between its front edge and the front wall (a hero in the pool below the Keeper is in it too), and the prone anywhere short of it
  function waveSets(B, u) {
    var S = st(B), g = geo(), y1 = frontA(B) - (S.wall ? 1 : 0), top = farA(u) + 1;
    return { top: top, y1: y1,
      hit: foesOf(B, u).filter(function (w) { var p = laneSq(w.x, w.y); return !w.conds.hidden && p.c >= g.c[0] && p.c <= g.c[1] && p.a >= top && p.a <= y1; }),
      lying: foesOf(B, u).filter(function (w) { return w.conds.prone && K.A(w) <= y1; }) };
  }
  // is there a section of the Ice Wall in this one's column (its place across the hall)?
  function wallCovers(B, w) { var S = st(B); return !!(S.wall && S.wall.sections.some(function (sec) { return sec.sq.some(function (q) { return K.C({ x: q[0], y: q[1] }) === K.C(w); }); })); }
  K.canWave = function (B, u) { var w = waveSets(B, u); return !u.flooding && (w.hit.length > 0 || w.lying.length > 0); };
  K.wave = function* (B, u) {
    var S = st(B), g = geo(), ws = waveSets(B, u), hit = ws.hit, lying = ws.lying, top = ws.top, y1 = ws.y1;
    if (!hit.length && !lying.length) return false;
    S.waves++;
    B.focus(u); K.face(B, u); D.sfx('splash'); u.anim = 'wave'; u.animT = B.t;
    var rows = [], lane = [];
    for (var aa = top; aa <= y1; aa++) for (var cc = g.c[0]; cc <= g.c[1]; cc++) { var sq0 = K.at(aa, cc), q = G.map.at(sq0[0], sq0[1]); if (q && q.open) lane.push(sq0); }
    if (lane.length) FX.keeperWave(lane, top, y1);
    rows.push('{r}' + Nm(B, u) + '{/} sends a wave up the stair.  {g}(the Wave, a bonus action: STR DC ' + K.CFG.waveDC + ' or prone){/}');
    hit.forEach(function (w) {
      if (w.conds.prone) return;
      var sv = RU.save(w, 'str', K.CFG.waveDC);
      if (sv.ok || w.noProne || RU.immuneTo(w, 'prone')) rows.push('  ' + w.name + ': STR ' + RU.saveText(sv) + ' vs DC ' + K.CFG.waveDC + '  {n}keeps its feet{/}');
      else { w.conds.prone = true; rows.push('  ' + w.name + ': STR ' + RU.saveText(sv) + ' vs DC ' + K.CFG.waveDC + '  {o}KNOCKED DOWN{/}'); }
    });
    B.card(rows, 260); yield 30;
    // the bounce off the front wall: every prone creature (not on frozen water) is swept toward the deep, and stands up free
    // (Griz 10-03, after the playtest: with the wall DOWN the Wave only knocks prone -- nothing is washed back toward the Keeper; with it up the backwash comes off the wall, and, where parts
    // of it are down, only in the columns where a section still stands. K.CFG.washNoWall: the old washback with no wall, for the bench)
    var swept = foesOf(B, u).filter(function (w) { return w.conds.prone && K.A(w) <= y1 && (K.CFG.washNoWall || wallCovers(B, w)); }), out = [], deep = [];
    swept.forEach(function (w) {
      if (anchored(B, w)) { out.push('  ' + w.name + ' is held by the ice underfoot: the backwash goes round.'); return; }
      if (w.conds.restrained) return;
      var n = sweep(B, w);
      if (n) { if (K.CFG.sweepUpFree) delete w.conds.prone; out.push('  ' + w.name + ' is swept ' + (n * 5) + ' ft toward the deep' + (K.CFG.sweepUpFree ? ', and stands.  {g}(pushed by the wave: up free){/}' : ', and lies there prone.  {g}(half the move to stand){/}')); if (K.isDeep(w.x, w.y)) deep.push(w); }
    });
    if (out.length) { B.card(['{c}The wave bounces off the ' + (S.wall ? 'ice' : 'wall') + ' and drags back.{/}'].concat(out), 260); yield 30; }
    if (out.length && B.readyArmed && B.readyArmed()) yield* B.readyHook(u); // (a readied strike for a foe coming within reach springs when the Wave's backwash sweeps its maker into the Keeper's reach: Griz 10-03, "should work when forced into range")
    else if (!S.wall) { B.card(['{g}The wave runs out along the hall and falls away: no wall to throw it back.{/}'], 200); yield 20; }
    for (var i = 0; i < deep.length; i++) { if (!u.flooding && G.standing(deep[i])) yield* K.flood(B, u, deep[i], true); }
    u.anim = 'idle'; u.animT = B.t; // (the cast is over: back to the standing idle)
    return true;
  };

  // ------------------------------------------------------------------ washed into the deep: it pours itself into the water around the one it has
  // Swirling (Griz 10-03): the Keeper does not move, and the VICTIM is what the wave moves. It becomes the swirl about the held one (its humanoid form is not drawn: it is the swirl), its body
  // for every purpose that asks the grid -- the squares round the victim and the victim's own (G.foot below), its HP bar over the victim -- and it holds no square of its own meanwhile
  // (G.occupant skips it). It stays where it stood, and comes back there.
  K.flood = function* (B, u, v, ends) { // (ends: the Wave's backwash took the hero into the deep: the swirl is the rest of the turn. Griz 10-03: it loses what it had left, and a hold that ends the same turn -- the hero dead of it -- gives none of it back)
    if (u.flooding || !G.standing(v) || RU.immuneTo(v, 'grappled')) return;
    if (u.turn && B.kp && ends) { u.turn.action = 0; u.turn.bonus = 0; u.turn.move = 0; }
    if (u.turn) u.turn.slamsLeft = 0;
    v.conds.restrained = { dc: 13, by: u.id, grapple: true, water: true };
    v.conds.drowning = { by: u.id, twice: false };
    delete v.conds.prone;
    u.holding = (u.holding || []).concat([v]);
    u.flooding = { vic: v.id, at: B.round }; u.aboveAC = u.baseAC || u.ac; u.baseAC = K.CFG.deepAC;
    u.drawAt = { x: v.x - 0.5, y: v.y - 0.5 };
    K.face(B, u, v); B.focus(v); D.sfx('splash'); FX.keeperPull(u, v); yield { fx: 1 }; FX.keeperPour(u, v); yield { fx: 1 };
    B.card(['{r}' + Nm(B, v) + '{/} is washed into the deep: {o}RESTRAINED{/}, and the Keeper is the swirl about ' + v.name + '.',
      '{g}(AC ' + K.CFG.deepAC + ' in the water: anything that strikes the water around ' + v.name + ' strikes it. Escape DC 13, an action; or climb out where the head is over water){/}'], 320);
    // the swirl itself (10-03, Griz: "1d6+3 + normal drown on the swirl itself"): the water closes on the hero at once -- 1d6+3, and one drowning roll -- before the first turn it is held
    if (K.CFG.swirlHit && v.hp > 0) { var sh = D.roll(K.CFG.suffocateDice || '1d6').total + (K.CFG.suffocateBonus != null ? K.CFG.suffocateBonus : 3); B.card(['{r}' + Nm(B, u) + '{/} closes on ' + v.name + ': ' + (K.CFG.suffocateDice || '1d6') + '+' + (K.CFG.suffocateBonus != null ? K.CFG.suffocateBonus : 3) + ' = {r}' + sh + '{/}, and the water is in ' + (v.name) + '\'s lungs.'], 200); B.hurt(v, sh, 'drowning'); if (v.hp > 0) K.drownTick(B, v); }
    yield 40;
  };
  // what the swirl needs of its victim (and of the Keeper): standing, not held, able to be held; and on the deep (the last step), or -- CFG.swirlAny -- anywhere in the water of the flooded steps or in
  // his reach. Not required: adjacency, prone (Griz: any water square beside the victim). '' if it can, else why not (the card)
  K.swirlWhy = function (B, u, t) {
    if (!t || t.dead || t.side === u.side || t.isWall) return 'Not a hero there';
    if (!G.standing(t)) return t.name + ' is down';
    if (u.turn.action <= 0) return 'the action is spent';
    if (u.flooding) return 'it is the swirl about someone already: LET GO first';
    if (u.conds.restrained && u.conds.restrained.ice) return 'it is frozen in ice: BREAK FREE first';
    if (t.conds.restrained) return t.name + ' is held already';
    if (RU.immuneTo(t, 'grappled')) return t.name + ' cannot be held';
    if (K.isDeep(t.x, t.y)) return '';
    var raw = (def().deeps || []).some(function (p) { return p[0] === t.x && p[1] === t.y && K.A({ x: p[0], y: p[1] }) <= K.CFG.deepDepth; });
    if (K.CFG.swirlAny) { var sq = G.map.at(t.x, t.y); if ((sq && sq.ch === '~' && !(B.kp && B.kp.ice[t.x + ',' + t.y])) || G.dist(u, t) <= G.reachOf(u, u.reach)) return ''; return t.name + ' is out of the water and out of reach'; }
    return raw ? 'the water under ' + t.name + ' is frozen: a footing, not the deep' : t.name + ' is not on the deep (the swirl takes one standing on the first ' + K.CFG.deepDepth + ' step' + (K.CFG.deepDepth > 1 ? 's' : '') + ' from the sealed door; ' + t.name + ' is ' + K.A(t) + ' along, the deep is 1' + (K.CFG.deepDepth > 1 ? ' to ' + K.CFG.deepDepth : '') + ')';
  };
  K.checkSwirl = function (B) {
    var k = keeperOf(B); if (!k || !k.flooding) return;
    var v = B.units.filter(function (w) { return w.id === k.flooding.vic; })[0];
    if (!v || !G.standing(v) || !v.conds.restrained || v.conds.restrained.by !== k.id) K.surface(B, k, v && G.standing(v) ? 'its hold is broken: it falls back to itself' : 'no one is left in it');
  };
  var exec0 = D.Battle.prototype.exec;
  D.Battle.prototype.exec = function* (u, c) { var r = yield* exec0.apply(this, arguments); if (this.kp) K.checkSwirl(this); return r; }; // (whatever a hero did to get free -- break free, a friend's help -- the swirl ends at once)
  // ... and at a hero's turn's start: one drowned down at its own turn's start does nothing after, and the swirl hung about the fallen through the next hero's turn -- its squares
  // the Keeper's body, so the clicks there to walk read "The Keeper is out of reach (30 ft)" (11-06, his 19:03:49Z fight R8: Aurdin at 2,10 and 3,8, round Barley at 2,9, down at R7)
  var heroTurn0 = D.Battle.prototype.heroTurn;
  D.Battle.prototype.heroTurn = function* (u) { if (this.kp) K.checkSwirl(this); return yield* heroTurn0.apply(this, arguments); };
  // a breath on the walk out (10-03, Griz's play=keeper log: Lymen broke free and walked off the deep, and "gets a breath" came at the start of his next turn, a round on): the drowning ends
  // with the move that takes the head over water; the turn's door (K.drownTick) still says it for one who was carried out
  var moveK0 = D.Battle.prototype.moveAlong;
  D.Battle.prototype.moveAlong = function* (u, path, o) {
    var r = yield* moveK0.apply(this, arguments);
    if (this.kp && u && u.conds && u.conds.drowning && u.hp > 0 && !K.isDeep(u.x, u.y) && !(u.conds.restrained && u.conds.restrained.water)) { delete u.conds.drowning; this.card(['{n}' + u.name + ' gets a breath: head over the water.{/}'], 200); }
    return r;
  };
  K.surface = function (B, u, why) {
    if (!u.flooding) return;
    if (K.st && st(B) && !st(B).holdBroken && !u.dead && u.hp > 0) st(B).holdBroken = { round: B.round }; // (the first swirl hold that ends: the party's retreat begins, CFG.partyRetreat)
    if (u.flooding.at === B.round && u.turn && B.kp && !u.dead && u.hp > 0) { u.turn.action = 0; u.turn.bonus = 0; u.turn.slamsLeft = 0; } // (swirled this round: the turn's rest is spent in it; no Slam, Wave or wall for coming out of it)
    var vic = B.units.filter(function (w) { return w.id === u.flooding.vic; })[0];
    u.baseAC = u.aboveAC; u.aboveAC = null; u.flooding = null; delete u.drawAt;
    // and lets go: the swirl over is the hold over, whyever it ended (10-03, Griz's play=keeper log: Aurdin, suffocated to 0, lay held by a Keeper that had risen -- healed, he would
    // have stood up held, only BREAK FREE or DODGE, and drowned with no swirl about him; the Keeper's fall let him go five rounds on). The drowning stays: free of it, it drowns till its head is over water
    if (vic && vic.conds.restrained && vic.conds.restrained.by === u.id && vic.conds.restrained.water) B.release(u, vic);
    // it comes back where it stood; if someone has taken the square, the nearest free place to where the swirl was
    var blocked = G.foot(u).some(function (p) { return G.occupant(p[0], p[1], u); });
    if (blocked) { var best = null, bd = 1e9; for (var yy = 0; yy < G.map.h; yy++) for (var xx = 0; xx < G.map.w; xx++) { if (!G.canStand(u, xx, yy)) continue; var d = Math.max(Math.abs(xx - u.x), Math.abs(yy - u.y)); if (d < bd) { bd = d; best = [xx, yy]; } } if (best) { tween(B, u); u.x = best[0]; u.y = best[1]; } }
    B.card(['{g}' + Nm(B, u) + ' rises out of the water' + (why ? ' (' + why + ')' : '') + '.{/}'], 220);
  };
  // a blow to the Keeper in the water: a concentration check on the hold (the SRD's DC: 10 or half the damage)
  var hurt0 = D.Battle.prototype.hurt;
  D.Battle.prototype.hurt = function (u, n, type) {
    if (u && u.isWall) return K.wallHit(this, u, n, type);
    var f = u && u.kind === 'keeper' && u.flooding && u.hp > 0, hp0 = u.hp;
    var r = hurt0.apply(this, arguments);
    if (u && u.kind === 'keeper' && (u.dead || u.hp <= 0) && u.flooding) { u.flooding = null; u.baseAC = u.aboveAC || u.baseAC; delete u.drawAt; this.release(u); } // (a destroyed Keeper lets go)
    if (f && u.hp > 0 && u.hp < hp0 && u.flooding) {
      var v = this.units.filter(function (w) { return w.id === u.flooding.vic; })[0], dmg = hp0 - u.hp;
      if (v && v.conds.restrained && v.conds.restrained.by === u.id) {
        var dc = Math.max(K.CFG.concMin, Math.floor(dmg / 2)), sv = RU.save(u, 'con', dc);
        this.card(['  {c}' + Nm(this, u) + ' holds ' + v.name + ' under:{/} CON ' + RU.saveText(sv) + ' vs DC ' + dc + '  ' + (sv.ok ? '{n}the hold keeps{/}' : '{o}THE HOLD BREAKS{/}  {g}(' + v.name + ' is free of it, but drowns till its head is over water){/}')], 260);
        if (!sv.ok) { this.release(u, v); K.checkSwirl(this); } // (the hold broken by any blow, the class AI's too: it rises out of the swirl now, AC 13 again -- it had waited for a hero's command or its own turn; 10-03, the stream)
      }
    }
    // the one held in the swirl dropped: the swirl is over now, as K.checkSwirl rules it ("no one is left in it") -- not a round later at the Keeper's own turn (11-14, the AI lane's
    // 11-06 lead 2, his record 19:03:49Z: "R9 Barley goes down." and only at R10 "The Keeper rises out of the water (no one is left in it)")
    if (this.kp && u && u.kind !== 'keeper' && hp0 > 0 && u.hp <= 0) { var kf = keeperOf(this); if (kf && kf.flooding && kf.flooding.vic === u.id) K.checkSwirl(this); }
    return r;
  };

  // drowning is ours (see the head): the start of the drowned one's turn
  var start0 = RU.startTurn;
  RU.startTurn = function (u) {
    var r = start0.apply(this, arguments);
    if (u && u.conds && u.conds.drowning && D.battle) K.drownTick(D.battle, u);
    return r;
  };
  K.drownTick = function (B, u) {
    var dr = u.conds.drowning;
    if (!dr || u.hp <= 0) return;
    if (!K.isDeep(u.x, u.y) && !(u.conds.restrained && u.conds.restrained.water)) { delete u.conds.drowning; B.card(['{n}' + u.name + ' gets a breath: head over the water.{/}'], 200); return; }
    var k = B.units.filter(function (w) { return w.id === dr.by; })[0], n = dr.twice ? 2 : 1, tot = 0, rolls = [], con = D.mod(u.abil ? u.abil.con : 10);
    for (var i = 0; i < n; i++) { var r = D.roll(K.CFG.drown), d = Math.max(1, r.total - con); tot += d; rolls.push('[' + r.rolls.join(',') + ']' + (r.mod > 0 ? '+' + r.mod : r.mod < 0 ? String(r.mod) : '')); } // (the die as the blows show theirs, [6]+1: it showed the 1d8+1's total in the brackets -- 10-03)
    dr.twice = false;
    D.sfx('splash');
    B.card(['{r}' + u.name + '{/} drowns' + (n > 1 ? ' {o}(flooded: twice){/}' : '') + ': ' + K.CFG.drown + (con ? ' less ' + con : '') + ' ' + rolls.join(', ') + ' = {r}' + tot + '{/}  {g}(Keeper\'s drowning, not the SRD\'s){/}'], 260);
    B.hurt(u, tot, 'drowning');
  };


  // ------------------------------------------------------------------ the looks (10-03, in the style of js/fx.js and js/looks.js): the Slam's wave, the Wave up the stair, the pour
  // All drawn from the cold element's own ramp (FX.EL.cold), pixel by pixel, over the world; a blocking one makes the battle wait for it (yield { fx: 1 }).
  function scr(gx, gy, gz) { var c = D.iso.center(gx, gy, gz || 0); return D.iso.toScreen(c.x, c.y); }
  function rc(ctx, x, y, w, h, col) { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), w, h); }
  function ramp() { return FX.el('cold').c; } // light to dark: foam, light water, water, deep water
  // THE SLAM'S WAVE: it launches itself as an arcing wave, smashes down on the target's square, and returns into the pool (Griz: "launches itself as an arcing wave and smashes down
  // then returns into the pool ... a wave effect like a spell effect to accompany the last part")
  FX.keeperSlam = function (from, to) {
    var a = FX.at(from), b = FX.at(to), T1 = 28, T2 = 52;
    return FX.add({ kind: 'keeperslam', blocking: false, dur: 84, draw: function (ctx) {
      var t = this.t, C = ramp(), A = scr(a.gx, a.gy, a.gz), Bp = scr(b.gx, b.gy, b.gz), ay = A.y - 14, by = Bp.y - 6, i, k;
      if (t < T1 + 4) { // the crest: a ribbon of water arcing over, thin at the tail, heavy at the head, a foaming top and a curl tipping over at the front
        k = Math.min(1, t / T1);
        var N = 22, up = [], dn = [], hx = 0, hy = 0, fade = t > T1 ? 1 - (t - T1) / 4 : 1;
        for (i = 0; i <= N; i++) {
          var kk = k - (N - i) * 0.026; if (kk < 0) continue;
          var x = A.x + (Bp.x - A.x) * kk, y = ay + (by - ay) * kk - Math.sin(Math.PI * kk) * (46 + Math.abs(Bp.x - A.x) * 0.15), th = 3 + 15 * Math.pow(i / N, 0.8);
          up.push([x, y - th * 0.62]); dn.push([x - th * 0.1, y + th * 0.38]); hx = x; hy = y;
        }
        if (up.length > 2) {
          ctx.globalAlpha = fade;
          var poly = function (top, bot, col) { ctx.fillStyle = col; ctx.beginPath(); top.forEach(function (p, j) { j ? ctx.lineTo(Math.round(p[0]), Math.round(p[1])) : ctx.moveTo(Math.round(p[0]), Math.round(p[1])); }); for (var j = bot.length - 1; j >= 0; j--) ctx.lineTo(Math.round(bot[j][0]), Math.round(bot[j][1])); ctx.closePath(); ctx.fill(); };
          poly(up, dn, C[2]);
          poly(up, up.map(function (p, j) { return [p[0], p[1] + (dn[j][1] - p[1]) * 0.55]; }), C[1]);
          ctx.strokeStyle = C[0]; ctx.lineWidth = 2; ctx.beginPath(); up.forEach(function (p, j) { j ? ctx.lineTo(Math.round(p[0]), Math.round(p[1])) : ctx.moveTo(Math.round(p[0]), Math.round(p[1])); }); ctx.stroke();
          ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(hx + 1, hy - 9, 8, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); // the curl
          for (i = 0; i < 9; i++) rc(ctx, hx - 16 + i * 4 + (t % 3), hy - 18 - ((i * 5 + t) % 7), 2, 2, C[0]); // foam and spray off the crest
          ctx.globalAlpha = 1;
        }
      }
      if (t >= T1 && t < T2 + 10) { // it comes down: a ring of foam on the square, droplets thrown up and out
        var d = t - T1, e = Math.min(1, d / 18), al = d < 20 ? 1 : Math.max(0, 1 - (d - 20) / 12);
        ctx.globalAlpha = al * 0.55; D.iso.rhombus(ctx, Math.round(b.gx), Math.round(b.gy), b.gz, 1); ctx.fillStyle = C[1]; ctx.fill();
        ctx.globalAlpha = al; ctx.strokeStyle = C[0]; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(Bp.x, Bp.y, 6 + e * 22, 3 + e * 11, 0, 0, 7); ctx.stroke();
        ctx.strokeStyle = C[2]; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(Bp.x, Bp.y, 3 + e * 13, 2 + e * 6, 0, 0, 7); ctx.stroke();
        for (i = 0; i < 14; i++) {
          var ang = i * 2.399, v = 10 + (i % 5) * 3, px = Bp.x + Math.cos(ang) * v * e * 1.2, py = Bp.y - 6 - Math.sin(Math.PI * e) * (14 + (i % 4) * 7) + Math.sin(ang) * v * e * 0.4;
          rc(ctx, px, py, 2, 2, i % 2 ? C[0] : C[1]);
        }
        for (i = 0; i < 7; i++) { var cph = Math.min(1, d / 14), colh = Math.sin(Math.PI * cph) * (20 + (i % 3) * 8); rc(ctx, Bp.x - 14 + i * 5, Bp.y - 6 - colh, 3, colh + 2, i % 2 ? C[1] : C[0]); } // the spray thrown up
        ctx.globalAlpha = 1;
      }
      if (t >= T1 + 14 && t < this.dur) { // and goes back: a low wake from the square to the pool, ripples at the Keeper's foot
        var r = Math.min(1, (t - T1 - 14) / 36), fade = t > this.dur - 16 ? (this.dur - t) / 16 : 1;
        ctx.globalAlpha = 0.8 * fade;
        for (i = 0; i < 8; i++) {
          var kr = r - i * 0.05; if (kr < 0 || kr > 1) continue;
          var wx = Bp.x + (A.x - Bp.x) * kr, wy = by + (ay - by) * kr + 2;
          rc(ctx, wx - 5 + i % 2, wy, 10 - i, 2, i < 2 ? C[0] : C[1]); rc(ctx, wx - 3, wy + 2, 6, 1, C[2]);
        }
        if (r > 0.7) { var q = (r - 0.7) / 0.3; ctx.strokeStyle = C[1]; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(A.x, A.y - 4, 8 + q * 20, 4 + q * 10, 0, 0, 7); ctx.stroke(); }
        ctx.globalAlpha = 1;
      }
    } });
  };
  // THE WAVE: the front runs up the stair's lane, a row at a time, breaks on the front wall and drags back
  FX.keeperWave = function (squares, top, y1) { // (top, y1: along coordinates, K.A)
    var n = y1 - top + 1, STEP = 3;
    return FX.add({ kind: 'keeperwave', blocking: false, dur: n * STEP * 2 + 26, draw: function (ctx) {
      var t = this.t, C = ramp();
      squares.forEach(function (q) {
        var row = K.A({ x: q[0], y: q[1] }) - top, out = row * STEP, back = n * STEP + 8 + (n - 1 - row) * STEP, k = t - out, kb = t - back, s = scr(q[0], q[1], D.iso.map.gz(q[0], q[1]));
        if (k >= 0 && k < 14) { ctx.globalAlpha = 0.8 * (1 - k / 14); D.iso.rhombus(ctx, q[0], q[1], D.iso.map.gz(q[0], q[1]), 1); ctx.fillStyle = k < 5 ? C[0] : C[1]; ctx.fill(); ctx.globalAlpha = 1; for (var i = 0; i < 5; i++) rc(ctx, s.x - 12 + i * 5 + (k % 3), s.y - 4 - Math.sin((k + i) / 3) * 4 - k * 0.6, 3, 2, C[0]); }
        if (kb >= 0 && kb < 14) { ctx.globalAlpha = 0.65 * (1 - kb / 14); D.iso.rhombus(ctx, q[0], q[1], D.iso.map.gz(q[0], q[1]), 1); ctx.fillStyle = C[2]; ctx.fill(); ctx.globalAlpha = 1; for (var j = 0; j < 4; j++) rc(ctx, s.x - 9 + j * 5, s.y - 2 - (kb % 4), 3, 1, C[1]); }
      });
    } });
  };
  // THE PULL (Griz 10-03: "the line that shows a hero being pulled can be a version of the wave effect"): a low wave runs from the Keeper to the one it takes, crest and foam, and breaks about it
  FX.keeperPull = function (from, to) {
    var a = FX.at(from), b = FX.at(to), T = 30;
    return FX.add({ kind: 'keeperpull', blocking: true, dur: 44, draw: function (ctx) {
      var t = this.t, C = ramp(), A = scr(a.gx, a.gy, a.gz), Bp = scr(b.gx, b.gy, b.gz), k = Math.min(1, t / T), i, fade = t > T ? Math.max(0, 1 - (t - T) / 14) : 1;
      for (i = 0; i < 14; i++) {
        var kk = k - i * 0.03; if (kk < 0) continue;
        var x = A.x + (Bp.x - A.x) * kk, y = A.y - 4 + (Bp.y - A.y) * kk, h = (6 + Math.sin(kk * 11 + t / 4) * 2) * (1 - i * 0.05), w = 14 - i * 0.6;
        ctx.globalAlpha = (1 - i * 0.05) * fade; rc(ctx, x - w / 2, y - h, w, h, C[2]); rc(ctx, x - w / 2, y - h, w, Math.max(2, h * 0.5), C[1]); rc(ctx, x - w / 2 + 1, y - h - 1, w - 2, 2, C[0]);
        if (i % 3 === 0) rc(ctx, x + w / 2, y - h - 3, 2, 2, C[0]);
      }
      ctx.globalAlpha = 1;
    } });
  };
  // THE POUR: rings spreading on the square and bubbles rising as the swirl closes about the held one (the swirl itself is a persistent idle, drawn below)
  FX.keeperPour = function (from, to) {
    var b = FX.at(to);
    return FX.add({ kind: 'keeperpour', blocking: true, dur: 44, draw: function (ctx) {
      var t = this.t, C = ramp(), Bp = scr(b.gx, b.gy, b.gz), i, fade = t > 30 ? (44 - t) / 14 : 1;
      for (i = 0; i < 4; i++) { var ph = ((t - i * 8) / 30); if (ph < 0 || ph > 1) continue; ctx.globalAlpha = (1 - ph) * fade; ctx.strokeStyle = i % 2 ? C[1] : C[0]; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(Bp.x, Bp.y, 6 + ph * 28, 3 + ph * 14, 0, 0, 7); ctx.stroke(); }
      for (i = 0; i < 8; i++) { var bph = ((t * 0.8 + i * 7) % 36), bx = Bp.x - 10 + i * 3 + Math.sin(bph / 4 + i) * 2; ctx.globalAlpha = (1 - bph / 36) * fade; rc(ctx, bx, Bp.y - 4 - bph, 2, 2, C[0]); }
      ctx.globalAlpha = 1;
    } });
  };

  // ------------------------------------------------------------------ its opportunity attack as a wave (Griz 10-03: "can it become a wave that pushes the provoker toward the back wall (the deep end)" --
  // a new rule, not ruled: K.CFG.oaWave, off). Its reaction raises a wave as one leaves its reach: STR DC waveDC or prone, swept 10 ft toward the deep and up free, as the Wave's backwash;
  // returns true if the provoker was moved (its walk ends there)
  K.oaWave = function* (B, k, v) {
    K.face(B, k, v); B.focus(k); D.sfx('splash'); k.anim = 'wave'; k.animT = B.t;
    var sv = RU.save(v, 'str', K.CFG.waveDC), ok = sv.ok || v.noProne || RU.immuneTo(v, 'prone');
    B.card(['{o}' + Nm(B, k) + '{/} raises a wave as ' + v.name + ' leaves its reach.  {g}(its opportunity attack, as a wave: STR DC ' + K.CFG.waveDC + ' or pushed ' + (K.CFG.oaSweep * 5) + ' ft toward the deep){/}',
      '  ' + v.name + ': STR ' + RU.saveText(sv) + ' vs DC ' + K.CFG.waveDC + '  ' + (ok ? '{n}keeps its feet{/}' : '{o}KNOCKED DOWN{/}')], 240);
    var moved = 0, dest = (!ok && !anchored(B, v) && !v.conds.restrained) ? sweep(B, v, K.CFG.oaSweep, true) : null;
    FX.keeperSlam(k, v); yield 18; // (the wave goes out; the mover is in its square still)
    if (dest) { // the effect lights the square it lands in -- and only then does it go there
      FX.bloom(dest[0], dest[1], [dest], 'cold', { core: false }); yield 22;
      v.conds.prone = true; moved = sweep(B, v, K.CFG.oaSweep); yield 14; if (K.CFG.sweepUpFree) delete v.conds.prone;
      B.card(['  ' + v.name + ' is pushed ' + (moved * 5) + ' ft toward the deep' + (K.CFG.sweepUpFree ? ', and stands.' : ', and lies there prone.')], 200);
      if (moved && B.readyArmed && B.readyArmed()) yield* B.readyHook(k); // (the same for the opportunity attack's push)
    }
    yield 20; k.anim = 'idle'; k.animT = B.t; K.face(B, k);
    if (moved && K.isDeep(v.x, v.y) && !k.flooding) yield* K.flood(B, k, v);
    return moved > 0;
  };

  // ------------------------------------------------------------------ the Keeper's turn
  function* inWater(B, u) { // true: it has come up out of the water, and goes on as above
    var f = u.flooding, v = B.units.filter(function (w) { return w.id === f.vic; })[0];
    if (!v || !G.standing(v) || !v.conds.restrained || v.conds.restrained.by !== u.id) { K.surface(B, u, v && G.standing(v) ? 'its hold is gone' : 'no one is left in it'); return true; }
    if (u.turn.bonus > 0) yield* K.suffocate(B, u, v);
    return false;
  }
  K.suffocate = function* (B, u, v) { // ACTIVE SUFFOCATION: its bonus action, and the drowning is doubled at the victim's next turn
    u.turn.bonus = 0; v.conds.drowning = v.conds.drowning || { by: u.id }; v.conds.drowning.twice = true;
    B.focus(v); v.conds.drowning.pulse = B.t; // (it stays as it stands: the swirl about the held one quickens)
    var sd = K.CFG.suffocateDice ? D.roll(K.CFG.suffocateDice).total + (K.CFG.suffocateBonus || 0) : 0; // (10-03, Griz: the water closes at once: 1d6+3, no save and no CON to take off it, and the drowning is doubled at the next turn)
    B.card(['{r}' + Nm(B, u) + '{/} floods ' + v.name + ': {o}ACTIVE SUFFOCATION{/}  {g}(a bonus action: ' + (sd ? K.CFG.suffocateDice + '+' + (K.CFG.suffocateBonus || 0) + ' = {r}' + sd + '{/}{g} now, and ' : '') + 'the drowning is rolled twice at ' + v.name + '\'s next turn){/}'], 260); if (sd) B.hurt(v, sd, 'drowning'); yield 40;
  };
  // THE HELD STRUGGLE (10-03, Griz: "struggle only the hero"): a hero held in the swirl spends its action on BREAK FREE (DC 13) or DODGE, not on blows: no attack, no spell that takes an action, no Dash, Disengage, Hide,
  // Help or item. Its friends' blows at the swirl are what break the hold. CFG.heldStruggle false is the old (the held attacks at disadvantage)
  function heldBy(u) { var r = u && u.conds && u.conds.restrained; return !!(K.CFG.heldStruggle && u.side === 'party' && r && r.water && r.by); }
  K.heldBy = heldBy;
  var cmdK0 = D.Battle.prototype.commands;
  D.Battle.prototype.commands = function (u) {
    var out = cmdK0.apply(this, arguments);
    if (this.fight && K.isFight(this.fight) && heldBy(u)) out.forEach(function (c) { if (c.cost === 'A' && !/^(breakfree|dodge)$/.test(c.id)) { c.ok = false; c.why = 'held in the swirl: only BREAK FREE or DODGE'; } });
    return out;
  };
  var execH0 = D.Battle.prototype.exec;
  D.Battle.prototype.exec = function* (u, c) {
    if (this.fight && K.isFight(this.fight) && c && heldBy(u)) {
      var sp = c.do === 'cast' && D.magic.geo ? D.magic.geo(c.id) : null;
      if (/^(attack|dash|dashmove|disengage|hide|help|item|detach|lay)$/.test(c.do) || (sp && sp.time === 'A')) { this.card(['{o}' + u.name + ' is held in the swirl: the action is for BREAK FREE (DC 13) or DODGE.{/}'], 160); return; }
    }
    return yield* execH0.apply(this, arguments);
  };

  function* approachFoe(B, u, hs) { // keeps to its water: the square it can stand in that gets a foe into its reach, for the least move
    var T = u.turn, reach = G.reachOf(u, u.reach), rm = G.reach(u, T.move), best = null, bs = Infinity;
    var tgt = hs.slice().sort(function (a, b) { return G.dist(u, a) - G.dist(u, b); })[0];
    if (!tgt) return;
    Object.keys(rm).forEach(function (k) { var e = rm[k]; if (!e.stand) return; var d = G.dist(u, tgt, e.x, e.y), s = (d <= reach ? 0 : 1000 + d * 10) + e.cost; if (s < bs) { bs = s; best = e; } });
    if (!best || (best.x === u.x && best.y === u.y)) return;
    var path = G.path(rm, best.x, best.y);
    if (path && path.length) yield* B.moveAlong(u, path, { spend: true });
  }
  // THE LURE (CFG.aiScript 'lure', bench only -- on the swirler): no one in his reach, it does not come up the stair to them: it draws back toward the sealed door, to the deepest water it can stand in, so the ones who come for it
  // (the melee in their AI, wading after what they can see) come in over the deep, where the swirl needs no reach. Reach: it stays within its water; it never leaves it for the dry steps.
  // OUT OF REACH (K.CFG.lureSafe; 10-28, Griz "Take the leans", the difficulty lane §3.6): the walk deeper -- the lure's and the opener's end -- takes only a way that leaves no hero's reach,
  // so the party gets no opportunity attack on it; the deepest such square, or it stays. (Off, the walk of before: the deepest square, the opportunity attacks taken -- his 10-03 "even if
  // he'll take an AOO", until his 10-06 "took an aoo coz my stupid 'try to get him to lure them deep' scripting of the AI")
  function walkProvokes(B, u, path) {
    var cx = u.x, cy = u.y;
    for (var i = 0; i < path.length; i++) {
      var nx = path[i][0], ny = path[i][1];
      if (B.units.some(function (w) { return G.hostile(u, w) && G.standing(w) && RU.canAct(w) && w.reaction > 0 && !(w.weapon && w.weapon.ranged) && G.dist(w, u, null, null, cx, cy) <= G.reachOf(w) && G.dist(w, u, null, null, nx, ny) > G.reachOf(w); })) return true;
      cx = nx; cy = ny;
    }
    return false;
  }
  K.walkProvokes = walkProvokes;
  function* lureDeeper(B, u, hs) {
    var T = u.turn, rm = G.reach(u, T.move), here = K.A(u);
    var es = Object.keys(rm).map(function (k) { return rm[k]; }).filter(function (e) { return e.stand && K.A(e) < here; })
      .sort(function (a, b) { return (K.A(a) * 10 + a.cost) - (K.A(b) * 10 + b.cost); });
    for (var i = 0; i < es.length; i++) {
      var path = G.path(rm, es[i].x, es[i].y);
      if (!path || !path.length || (K.CFG.lureSafe && walkProvokes(B, u, path))) continue;
      yield* B.moveAlong(u, path, { spend: true }); return;
    }
  }
  function* above(B, u) {
    var T = u.turn, S = st(B), hs = foesOf(B, u).filter(function (w) { return !w.conds.hidden || G.dist(u, w) <= (u.blindsight || 0); }), reach = G.reachOf(u, u.reach);
    var near = hs.filter(function (w) { return G.dist(u, w) <= reach; });
    // IT OPENS WITH THE WALL (10-03, Griz after the stream, "have it open with the wall": in the 8-bit's own fight someone was in its reach from its first turn, and it cast
    // only with no one there -- so no wall, no backwash, no deep, no swirl, nine rounds of Slams). Its first turn's action is the wall, cast, whoever is in reach; with no one
    // in reach the opening below stands as it was (READY if it won the initiative, CAST once the party has moved). K.CFG.opener false: the Keeper before it (&old=1)
    // and it ENDS by going as deep as it can (10-03, Griz after playing it from the ledge -- it stood and was flanked to death in five rounds: "add 'moves as deep as he can' to the end of
    // his opener (even if he'll take an AOO)"): after the wall and the Wave, the deepest water its move reaches, the opportunity attacks taken (K.CFG.openerDeep; &opendeep=0 without it) -- since 10-28 the deepest it reaches out of every hero's reach (K.CFG.lureSafe, at lureDeeper)
    var opened = false;
    if (!S.opener) { S.opener = true; if (K.CFG.opener && near.length && K.CFG.aiCast && T.action > 0 && !u.flooding && S.uses === K.CFG.wallUses && !S.ready && K.canCastWall(B, u)) { yield* K.castWall(B, u); opened = true; } }
    // THE SWIRLER (CFG.aiScript 'swirl', bench only -- Griz's play: the human Keeper wins when he swirls and Slams, the party when he spends turns on the Wave): a hero on the deep is swirled with the action (no adjacency wanted) and
    // suffocated with the bonus; else the wall on the first turn it can (the thaw-aware part: K.canCastWall refuses in the round it thaws, and it recasts only when no one is in the deep or its reach); else the Slams; the Wave last
    if ((K.CFG.aiScript === 'swirl' || K.CFG.aiScript === 'lure') && T.action > 0 && !u.flooding) {
      var sw0 = hs.filter(function (w) { return K.isDeep(w.x, w.y) && !K.swirlWhy(B, u, w); }).sort(function (a, b) { return a.hp - b.hp; })[0];
      if (sw0) { T.action = 0; yield* K.flood(B, u, sw0); if (u.dead || u.hp <= 0) return; if (u.flooding && T.bonus > 0 && G.standing(sw0) && sw0.conds.restrained && sw0.conds.restrained.by === u.id) yield* K.suffocate(B, u, sw0); return; }
    }
    // (no one in reach yet: the action goes on the wall -- Griz: "an action it uses to prep" -- and the move closes. It READIES it if it won the initiative (no one of ours has moved), and CASTS it
    // at once if they have (K.CFG.aiCast; off, it only readies)
    if (!near.length && T.action > 0 && K.canReadyWall(B, u)) { if (K.CFG.aiCast && (K.CFG.aiScript === 'swirl' || K.CFG.aiScript === 'lure' || (K.CFG.partyOpening ? K.opened(B) : B.units.some(function (w) { return w.side === 'party' && w.acted; }))) && K.canCastWall(B, u)) yield* K.castWall(B, u); else { yield* K.readyWall(B, u); if (K.CFG.partyOpening && !K.opened(B)) return; } } // (it READIES while the party still holds the landing, and CASTS once the fight is on; having readied, it waits: no step, no Wave, the moment is the party's to spring)
    if (!near.length && hs.length && K.CFG.aiScript === 'lure') { yield* lureDeeper(B, u, hs); if (u.dead || u.hp <= 0) return; near = foesOf(B, u).filter(function (w) { return G.dist(u, w) <= reach; }); }
    else if (!near.length && hs.length) { yield* approachFoe(B, u, hs); if (u.dead || u.hp <= 0) return; near = foesOf(B, u).filter(function (w) { return G.dist(u, w) <= reach; }); }
    if (K.CFG.swirlAny && T.action > 0 && !u.flooding) { // (the wider swirl: it takes the weakest it can: any hero in the water of the steps or in its reach)
      var sw = hs.filter(function (w) { return !K.swirlWhy(B, u, w); }).sort(function (a, b) { return a.hp - b.hp; })[0];
      if (sw) { T.action = 0; yield* K.flood(B, u, sw); if (u.dead || u.hp <= 0) return; }
    }
    if (T.action > 0 && near.length) { // the Slam: the weakest in its reach, one the Wave has not just taken the footing from first; K.CFG.slams of them (a multiattack)
      T.action = 0;
      for (var sl = 0; sl < K.CFG.slams; sl++) {
        near = foesOf(B, u).filter(function (w) { return G.standing(w) && G.dist(u, w) <= reach && (!w.conds.hidden || G.dist(u, w) <= (u.blindsight || 0)); }); if (!near.length) break;
        var t = near.sort(function (a, b) { return a.hp - b.hp; })[0];
        K.face(B, u, t); FX.keeperSlam(u, t);
        yield* B.attack(u, t, u.attacks.slam);
        u.anim = 'idle'; u.animT = B.t; // (the Slam is over: back to the standing idle, and into the water)
        if (u.dead || u.hp <= 0) return;
      }
    } else if (T.action > 0 && K.canReadyWall(B, u)) { yield* K.readyWall(B, u); }
    if (T.bonus > 0 && !u.dead && u.hp > 0 && (yield* K.wave(B, u))) T.bonus = 0;
    if (opened && K.CFG.openerDeep && !u.dead && u.hp > 0 && !u.flooding && !u.conds.restrained) { u.anim = 'idle'; yield* lureDeeper(B, u, hs); } // (the opener's end, above)
  }
  // out of the ice (Griz 10-03: "a DC 7 save as a bonus action to break free; if he fails he spends his action on a second try the same turn"; the SRD has no such rule: ours, STR as
  // the strength of the thing). Breaking free destroys the ice he was in and 1 to 2 of the iced squares about it.
  function* breakIce(B, u) { // (the AI's: the bonus action first, then its action for a second try; K.iceTry is one try, as a player's menu takes them)
    var T = u.turn;
    if (T.bonus > 0 && (yield* K.iceTry(B, u, 'bonus'))) return;
    if (u.conds.restrained && T.action > 0) yield* K.iceTry(B, u, 'action');
  }
  K.iceTry = function* (B, u, slot) {
    var T = u.turn, ok = false, lines = [];
    var go = function (what) { var sv = RU.save(u, 'str', K.CFG.iceDC); ok = sv.ok; lines.push('  ' + what + ': STR ' + RU.saveText(sv) + ' vs DC ' + K.CFG.iceDC + '  ' + (sv.ok ? '{n}BREAKS FREE{/}' : '{o}held{/}')); };
    if (slot === 'bonus') { T.bonus = 0; go('bonus action'); } else { T.action = 0; go('its action, a second try'); }
    T.move = 0;
    if (ok) {
      var S = st(B), body = G.foot(u).map(function (p) { return p[0] + ',' + p[1]; }), gone = 0, ring = [];
      body.forEach(function (k) { if (S.ice[k]) { delete S.ice[k]; gone++; } });
      Object.keys(S.ice).forEach(function (k) { var p = k.split(',').map(Number); if (G.foot(u).some(function (f) { return Math.max(Math.abs(f[0] - p[0]), Math.abs(f[1] - p[1])) <= 1; })) ring.push(k); });
      for (var n = D.d(2); n > 0 && ring.length; n--) { var j = D.d(ring.length) - 1; delete S.ice[ring[j]]; ring.splice(j, 1); gone++; }
      delete u.conds.restrained; FX.bloom(u.x, u.y, G.foot(u), 'cold', { core: false }); D.sfx('crit');
      lines.push('{r}' + Nm(B, u) + '{/} bursts out of the ice: {c}' + gone + ' square' + (gone === 1 ? '' : 's') + ' of it destroyed.{/}');
    }
    B.card(['{c}' + Nm(B, u) + ' strains against the ice.{/}'].concat(lines), 280); yield 40;
    return ok;
  };
  // frozen where it stands: all four of its squares iced (K.CFG.freezeNeeds 'any': one) -- restrained, DC iceDC to break
  K.checkIce = function (B) {
    var k = keeperOf(B), S = st(B); if (!k || k.conds.restrained) return;
    var f = G.foot(k), n = f.filter(function (p) { return S.ice[p[0] + ',' + p[1]]; }).length;
    if (K.CFG.freezeNeeds === 'any' ? n > 0 : n === f.length) { k.conds.restrained = { dc: K.CFG.iceDC, by: 'ice', ice: true, round: B.round }; B.card(['{c}The water the Keeper stands in freezes: {o}RESTRAINED{/}  {g}(it breaks out with a DC ' + K.CFG.iceDC + ' STR save, its bonus action, then its action){/}'], 300); }
  };
  // it faces the party (Griz 10-03: it "often faces right, away from the party"): the nearest of them, idle and in all it does (and as it is drawn: js/ui.js asks it each frame)
  K.face = function (B, u, to) {
    var t = to; if (!t) { var best = 1e9; B.units.forEach(function (w) { if (w.side !== u.side && G.standing(w) && !(w.riding && !w.attached) && !w.isWall) { var d = G.dist(u, w); if (d < best) { best = d; t = w; } } }); }
    if (t && !u.dead) u.facing = B.faceTo(u, t);
    return u.facing;
  };
  K.finish = function (B, u) { return finish(B, u); };
  function finish(B, u) { K.face(B, u); u.anim = 'idle'; u.animT = B.t; if (K.CFG.hideAfter && !K.CFG.visible && !u.flooding && u.hp > 0 && !u.dead) u.conds.hidden = true; } // (back into the water, unseen: it is invisible in it)
  K.turn = function* (B, u) {
    if (B.o && B.o.play === 'keeper' && D.keeperPlay && D.keeperPlay.humanTurn) { yield* D.keeperPlay.humanTurn(B, u); return; } // (?keeperfight&play=keeper: the Keeper's turn is the player's, js/keeperplay.js)
    var S = st(B); K.pose(); K.face(B, u); yield* K.upkeep(B, u); if (B.over()) return;
    if (S.ready) { S.ready = null; B.card(['{g}' + Nm(B, u) + '\'s readied wall: the moment passed.{/}'], 160); }
    if (u.conds.restrained && u.conds.restrained.ice) yield* breakIce(B, u);
    if (u.conds.restrained) u.turn.move = 0;
    if (u.flooding && !(yield* inWater(B, u))) { finish(B, u); return; }
    yield* above(B, u);
    finish(B, u);
  };

  // ------------------------------------------------------------------ the Ice Wall (3 uses). Griz 10-03: row 11 ("if there's enough room between that and his pool we might
  // alt-bench some at 6 or 7": the bench's wallRow param, B.kp.rowOverride), readied -- "'ready' the wall with a trigger of 'party member moves toward exit'" -- not up from
  // the first; the SRD's Wall of Ice for its body ("AC 12 and 30 hit points per 10-foot section"), and, beyond the SRD, a fire spell destroys a section at once.
  function wallA(B) { var S = st(B); return S.rowOverride != null ? S.rowOverride : geo().wall; } // (the Ice Wall's coordinate along the lane: the bench's `wall=` overrides it)
  // the square's section of the wall as something to aim at (weapons, single-target spells), when no creature stands there
  K.wallAt = function (B, x, y) {
    var w = B && B.kp && B.kp.wall; if (!w) return null;
    for (var i = 0; i < w.sections.length; i++) { var t = (w.sections[i].targets || []).filter(function (p) { return p.x === x && p.y === y; })[0]; if (t) return t; }
    return null;
  };
  // a blow on the wall: only fire (and thunder, an instant blow like it) does it harm -- the section is gone; anything else is shrugged off
  K.wallHit = function (B, t, n, type) {
    var w = t.wall;
    if (/fire|thunder/.test(type || '')) { if (B.kp && B.kp.wall === w && w.sections.indexOf(t.sec) >= 0) dropSection(B, w, t.sec, /fire/.test(type) ? 'goes to steam' : 'bursts'); }
    else B.card(['{g}The Ice Wall shrugs off the blow: ' + (type || 'it') + ' does it no harm.  {g}(only fire, or thunder, hurts it){/}'], 180);
  };
  K.canReadyWall = function (B, u) {
    var S = st(B), g = geo(), wa = wallA(B);
    if (!g || wa == null || S.uses <= 0 || S.wall || S.ready || u.flooding || S.thawRound === B.round) return false;
    return foesOf(B, u).some(function (w) { var p = laneSq(w.x, w.y); return p.c >= g.c[0] && p.c <= g.c[1] && p.a >= g.a[0] && p.a < wa; }); // (someone on the pool side of the wall: to be sealed in)
  };
  // CAST the wall (Griz 10-03): an action on its turn, and it rises at once at the wall's place. READY stays: its point is for the Keeper that wins the initiative -- no one has moved yet
  K.canCastWall = function (B, u) { var S = st(B); return S.uses > 0 && !S.wall && S.thawRound !== B.round && !u.flooding && !(u.conds.restrained && u.conds.restrained.ice) && wallA(B) != null; };
  K.castWall = function* (B, u) {
    u.turn.action = 0; B.focus(u); K.face(B, u); u.anim = 'wall'; u.animT = B.t;
    B.card(['{r}' + Nm(B, u) + '{/} calls the water across the stair to ice.  {g}(CAST: the Ice Wall, an action){/}'], 240); yield 24;
    yield* K.raiseWall(B, u, null);
    u.anim = 'idle'; u.animT = B.t;
  };
  K.readyWall = function* (B, u) {
    var S = st(B); u.turn.action = 0; S.ready = { round: B.round };
    B.focus(u); K.face(B, u); u.anim = 'wall'; u.animT = B.t;
    B.card(['{r}' + Nm(B, u) + '{/} gathers the water at the stair\'s edge, and holds it.  {g}(READY: the Ice Wall -- when one of you moves toward the exit; ' + S.uses + ' left){/}'], 300); yield 30; u.anim = 'idle'; u.animT = B.t;
  };
  // after a creature's step (battle.js moveAlong): a hero moving toward the exit, on the stair, springs it
  K.watch = function* (B, u, from) { // (from: the square it stepped from)
    var S = B.kp; if (!S || !S.ready || u.side === 'foe' || u.dead || u.hp <= 0) return;
    var k = keeperOf(B); if (!k || k.reaction <= 0 || !k.hp) return;
    if (!(K.A(u) > K.A(from)) || !inLane(u.x, u.y)) return;
    yield* K.raiseWall(B, k, u);
  };
  K.raiseWall = function* (B, k, trig) {
    var S = st(B), g = geo(), wa = wallA(B), sq = [], cc;
    for (cc = g.c[0]; cc <= g.c[1]; cc++) { var s0 = K.at(wa, cc), q = G.map.at(s0[0], s0[1]); if (q && q.open) sq.push(s0); }
    if (!sq.length) return;
    S.uses--; S.ready = null; if (trig) k.reaction = 0; // (a reaction when it springs; the cast's is an action)
    var secs = [], i; for (i = 0; i < sq.length; i += 2) secs.push({ sq: sq.slice(i, i + 2), hp: K.CFG.wallHP, max: K.CFG.wallHP, born: B.t });
    var w = { id: 'keeperice-' + S.uses, spell: 'keeperice', by: k.id, kind: 'ice', sight: false, solid: true, cost: 0, sq: sq.slice(), a: wa, cx: sq[0][0], cy: sq[0][1], dir: g.axis === 'x' ? [1, 0] : [0, 1], dc: 13, sections: secs, round: B.round };
    // whoever stands where it rises is set back onto the pool side
    B.units.forEach(function (v) {
      if (!G.present(v) || !sq.some(function (p) { return p[0] === v.x && p[1] === v.y; })) return;
      var best = null, bd = 1e9;
      for (var aa = wa - 1; aa >= g.a[0]; aa--) for (var c2 = g.c[0]; c2 <= g.c[1]; c2++) { var o = K.at(aa, c2); if (!G.canStand(v, o[0], o[1])) continue; var d = Math.abs(aa - wa) + Math.abs(c2 - K.C(v)) * 0.1; if (d < bd) { bd = d; best = o; } }
      if (best) { tween(B, v); v.x = best[0]; v.y = best[1]; }
      if (!v.noProne && !RU.immuneTo(v, 'prone')) v.conds.prone = true; // (thrown up onto the ice, prone, and set back: the playtest's rule for all of the Keeper's ice)
    });
    // (a target for each square of each section -- Griz 10-03, weapons and single-target spells may strike the wall: AC 10, no harm but from fire or thunder; js/ui.js asks K.wallAt for a square with no creature on it)
    secs.forEach(function (sec) { sec.targets = sec.sq.map(function (p, j) { return { id: 'icewall-' + S.uses + '-' + secs.indexOf(sec) + j, name: 'Ice Wall', side: 'foe', kind: 'icewall', type: 'object', isWall: true, sec: sec, wall: w, x: p[0], y: p[1], size: 1, hp: 999, maxhp: 999, baseAC: K.CFG.wallStrikeAC, ac: K.CFG.wallStrikeAC, conds: {}, abil: { str: 10, dex: 10, con: 10, int: 1, wis: 1, cha: 1 }, saves: { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 }, immune: ['poison', 'psychic'], resist: [], vulnerable: [], attacks: {}, reaction: 0, flash: 0, anim: 'idle', animT: 0, dead: false, speed: 0, noProne: true, condImmune: ['blinded', 'charmed', 'deafened', 'frightened', 'paralyzed', 'poisoned', 'prone', 'restrained', 'stunned', 'asleep'] }; }); });
    B.walls = (B.walls || []).concat([w]); B.wallMap = null; S.wall = w;
    B.focus(k); k.anim = 'wall'; k.animT = B.t; D.sfx('earth'); FX.bloom(w.cx, w.cy, sq, 'glow');
    B.card(['{r}' + Nm(B, k) + '{/} ' + (trig ? 'springs' : 'raises') + ' the Ice Wall: {c}the water on the stair freezes across' + (trig ? ', behind ' + trig.name : '') + '.{/}',
      '{g}(at ' + wa + ' along the stair, AC ' + K.CFG.wallAC + ', ' + K.CFG.wallHP + ' HP a 10-ft section; fire destroys a section at once; ' + S.uses + ' use' + (S.uses === 1 ? '' : 's') + ' left){/}'], 340);
    yield 40;
    if (k.anim === 'wall' || k.anim === 'wave') { k.anim = 'idle'; k.animT = B.t; } K.face(B, k); // (the wall is up -- sprung by a step as much as cast: back to the standing idle, not the casting pose)
  };
  function dropSection(B, w, sec, why) {
    var S = st(B);
    w.sq = w.sq.filter(function (p) { return !sec.sq.some(function (q) { return q[0] === p[0] && q[1] === p[1]; }); });
    w.sections = w.sections.filter(function (x) { return x !== sec; }); B.wallMap = null;
    if (!w.sq.length) { B.walls = (B.walls || []).filter(function (x) { return x !== w; }); if (S.wall === w) S.wall = null; }
    FX.bloom(sec.sq[0][0], sec.sq[0][1], sec.sq, 'fire');
    B.card(['{g}A section of the Ice Wall ' + why + '.' + (S.wall ? '' : ' The wall is down.') + '{/}'], 240);
  }
  // the spells: fire destroys a section of the wall at once (signature) and melts ice; cold freezes the water it covers (1d4 cold to the caster's friends standing in it;
  // the spell's own damage to the Keeper in the water is the spell's); any other area spell hurts a section. Single-target spells and weapons at the wall: not built
  var cast0 = D.magic.cast;
  D.magic.cast = function* (B, u, id, slot, t) {
    var r = yield* cast0.apply(this, arguments);
    if (B.kp && K.isFight(B.fight)) yield* K.spellOn(B, u, id, slot, t);
    return r;
  };
  K.spellOn = function* (B, u, id, slot, t) {
    var S = st(B), sp = D.magic.data(id); if (!sp) return;
    var els = [sp.el, sp.el2].filter(Boolean), fire = els.indexOf('fire') >= 0 || els.indexOf('thunder') >= 0 /* (thunder, shatter: an instant blow, like fire -- Griz 10-03) */, melt = els.indexOf('fire') >= 0, cold = els.indexOf('cold') >= 0, g = D.magic.geo(id);
    if (!g || !/^(sphere|cone|cube|line|wall)$/.test(g.shape)) return;
    var at = t && t.x != null ? t : t && t.units ? t.units[0] : t; if (!at || at.x == null) return;
    // (a solid wall bars the grid's own sight and spread: the area is read with the Ice Wall taken down for a moment, so the wall's squares are in it)
    var w = S.wall, walls0 = B.walls; if (w) { B.walls = (B.walls || []).filter(function (x) { return x !== w; }); B.wallMap = null; }
    var sq = D.magic.area(u, g, at.x, at.y) || []; if (w) { B.walls = walls0; B.wallMap = null; }
    var inSq = function (p) { return sq.some(function (q) { return q[0] === p[0] && q[1] === p[1]; }); };
    if (w) w.sections.slice().forEach(function (sec) {
      if (!sec.sq.some(inSq)) return;
      if (fire) { dropSection(B, w, sec, 'goes to steam'); return; }
      if (sp.dmg) { var d = D.roll(sp.dmg).total; sec.hp -= d; if (sec.hp <= 0) dropSection(B, w, sec, 'shatters ({r}' + d + '{/} to it)'); else B.card(['{g}The Ice Wall takes ' + d + ': ' + sec.hp + '/' + sec.max + '.{/}'], 160); }
    });
    if (melt) { var melted = Object.keys(S.ice).filter(function (k) { var p = k.split(',').map(Number); return inSq(p); }); if (melted.length) { melted.forEach(function (k) { delete S.ice[k]; }); B.card(['{g}The fire melts ' + melted.length + ' square' + (melted.length > 1 ? 's' : '') + ' of ice.{/}'], 200); } }
    if (cold) {
      var froze = sq.filter(function (p) { var c = G.map.at(p[0], p[1]); return c && c.ch === '~' && !S.ice[p[0] + ',' + p[1]]; });
      // swirling someone: the water about the held one freezing is the swirl ending (Griz 10-03, after the playtest): it changes back, and the held one is freed -- no save to resist it; the
      // spell's own save and damage land on it, as on anyone in its area, as the spell does that (a spell that rolls an attack asks no save)
      var kp = keeperOf(B);
      if (kp && kp.flooding && froze.length) {
        var vic = B.units.filter(function (w) { return w.id === kp.flooding.vic; })[0], body = G.foot(kp);
        if (froze.some(function (p) { return body.some(function (q) { return q[0] === p[0] && q[1] === p[1]; }); })) { K.surface(B, kp, 'the cold takes its swirl'); if (vic) B.release(kp, vic); }
      }
      if (froze.length) {
        froze.forEach(function (p) { S.ice[p[0] + ',' + p[1]] = true; }); FX.bloom(at.x, at.y, froze, 'cold', { core: false });
        var lines = ['{c}' + froze.length + ' square' + (froze.length > 1 ? 's' : '') + ' of water freeze over.{/}  {g}(ice underfoot: the backwash goes round; a head over the ice is over water){/}'], hurt = [];
        B.units.forEach(function (v) { if (G.standing(v) && v.side === u.side && froze.some(function (p) { return G.foot(v).some(function (f) { return f[0] === p[0] && f[1] === p[1]; }); })) { var d = D.roll('1d4').total; lines.push('  ' + v.name + ' is caught in it: {r}' + d + '{/} cold'); hurt.push([v, d]); } });
        // (Griz 10-03: whoever stands on the new ice, and the one the swirl held, pops up onto it PRONE, on top of it -- the Keeper, restrained by it, aside)
        var popped = B.units.filter(function (w) { return G.standing(w) && w.kind !== 'keeper' && !w.isWall && froze.some(function (p) { return p[0] === w.x && p[1] === w.y; }); });
        popped.forEach(function (w) { if (!w.noProne && !RU.immuneTo(w, 'prone')) w.conds.prone = true; });
        if (popped.length) lines.push('  ' + popped.map(function (w) { return w.name; }).join(', ') + ' ' + (popped.length > 1 ? 'are' : 'is') + ' thrown up onto the ice, prone.');
        B.card(lines, 280); hurt.forEach(function (h) { B.hurt(h[0], h[1], 'cold'); }); K.checkIce(B); yield 20;
      }
    }
  };
  // what the Keeper puts on the floor is drawn with the walls (js/walls.js W.props, the world's sort): the ice on the pool; the Ice Wall's sections (the third sheet's ice-wall form, keeper_p3:
  // the Keeper turning to ice, then the solid wall); and the swirl a held hero sits in, an idle that goes on while it is held
  K.CFG.wallScale = 0.55; K.CFG.swirlScale = 0.6; K.CFG.swirlFlat = 0.55;
  function sprite(ctx, sheet, anim, t, x, y, k, alpha, ky) { ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(k, k * (ky == null ? 1 : ky)); D.spr.draw(ctx, sheet, anim, 0, t, 0, 0, { alpha: alpha == null ? 1 : alpha }); ctx.restore(); }
  var props0 = D.walls && D.walls.props;
  if (props0) D.walls.props = function (B) {
    var out = props0.apply(this, arguments), gm = geo();
    if (def().waterLevel != null) { // the water: one flat sheet over the flooded steps, the steps showing through it (a drawing only)
      for (var wy = 0; wy < B.map.h; wy++) for (var wx = 0; wx < B.map.w; wx++) {
        var ws = B.map.at(wx, wy); if (!ws || (ws.ch !== '~' && !ws.deep)) continue; // (the deep under the sheet too: the chuul's lake, data/maps.js point, 12-02 -- the stair has no deepWater)
        out.push({ depth: wx + wy + 0.12, gz: def().waterLevel, layer: 0, draw: (function (x, y) { return function (ctx) {
          var iso = D.iso, c = iso.center(x, y, def().waterLevel), s2 = iso.toScreen(c.x, c.y), hw = iso.TW / 2, hh = iso.TH / 2, t = B.t / 40, deep = 1 - Math.min(1, (def().waterLevel - B.map.gz(x, y)) / 40);
          ctx.globalAlpha = 0.34 + 0.2 * (1 - deep); ctx.fillStyle = deep > 0.5 ? '#1c3f78' : '#2c5f9a'; ctx.beginPath(); ctx.moveTo(s2.x, s2.y - hh); ctx.lineTo(s2.x + hw, s2.y); ctx.lineTo(s2.x, s2.y + hh); ctx.lineTo(s2.x - hw, s2.y); ctx.closePath(); ctx.fill();
          ctx.globalAlpha = 0.3; ctx.strokeStyle = '#bfe0ff'; ctx.lineWidth = 1; ctx.beginPath(); var sx = Math.sin(t + x * 1.7 + y) * 6; ctx.moveTo(s2.x - 10 + sx, s2.y - 1); ctx.lineTo(s2.x + 2 + sx, s2.y - 1); ctx.stroke(); ctx.globalAlpha = 1;
        }; })(wx, wy) });
      }
    }
    if (gm && gm.rune) { // the dwarves' mark (the 8-bit's rune the party puts a hand on: warrens_d.json (22,19), events.js S.mark), on the SIDE face of the north wall, seen from the landing at the iso angle: the glyph is sheared onto the
      // wall's plane (geo.rune the landing square beside it [DEEP16 12,7 -- Griz 10-03], geo.runeFace 'c+' the wall it is on), not drawn flat to the viewer
      var rs = K.at(gm.rune[0], gm.rune[1]), rgz = B.map.gz(rs[0], rs[1]), fx = geo().axis === 'x' ? rs[0] : rs[0] + 0.5, fy = geo().axis === 'x' ? rs[1] - 0.5 : rs[1];
      out.push({ depth: rs[0] + rs[1] + 0.9, gz: rgz, layer: 1, draw: function (ctx) {
        var iso = D.iso, c = iso.center(fx, fy, rgz + 22 * (D.hscale || 1)), sc = iso.toScreen(c.x, c.y), t = B.t, glow = 0.55 + 0.25 * Math.sin(t / 22), C = ramp(), x = Math.round(sc.x), y = Math.round(sc.y);
        ctx.save(); ctx.translate(x, y); ctx.transform(1, iso.TH / iso.TW, 0, 1, 0, 0); // (along the wall: x runs down-right at the tile's slope)
        ctx.globalAlpha = 0.25 * glow + 0.1; ctx.fillStyle = C[1]; ctx.beginPath(); ctx.ellipse(0, 0, 13, 11, 0, 0, 7); ctx.fill();
        ctx.globalAlpha = glow + 0.2; ctx.strokeStyle = C[0]; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.ellipse(0, 0, 8, 8, 0, 0, 7); ctx.moveTo(0, -8); ctx.lineTo(0, 8); ctx.moveTo(-5, -3); ctx.lineTo(5, -3); ctx.moveTo(-4, 3); ctx.lineTo(4, 3); ctx.stroke();
        ctx.restore(); ctx.globalAlpha = 1;
      } });
    }
    if (!B.kp) return out;
    Object.keys(B.kp.ice).forEach(function (key) {
      var p = key.split(',').map(Number), gz = B.map.gz(p[0], p[1]);
      out.push({ depth: p[0] + p[1] + 0.2, gz: gz, layer: 0, draw: function (ctx) {
        var iso = D.iso, c = iso.center(p[0], p[1], gz), s = iso.toScreen(c.x, c.y), hw = iso.TW / 2, hh = iso.TH / 2;
        ctx.globalAlpha = 0.55; ctx.fillStyle = '#bfe6f2'; ctx.beginPath(); ctx.moveTo(s.x, s.y - hh); ctx.lineTo(s.x + hw, s.y); ctx.lineTo(s.x, s.y + hh); ctx.lineTo(s.x - hw, s.y); ctx.closePath(); ctx.fill();
        ctx.globalAlpha = 0.9; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(s.x - hw * 0.4, s.y - 1); ctx.lineTo(s.x + hw * 0.1, s.y + hh * 0.3); ctx.stroke(); ctx.globalAlpha = 1;
      } });
    });
    (B.kp.melting || []).slice().forEach(function (m) { // the thaw: the wall's sections run to water, the third sheet's wall-forming row in reverse (frame by frame), then a ripple where each stood
      var age0 = B.t - m.t0; if (age0 > 70) { B.kp.melting = B.kp.melting.filter(function (x) { return x !== m; }); return; }
      m.secs.forEach(function (sq) {
        var q0 = sq[0], q1 = sq[sq.length - 1], g0 = B.map.gz(q0[0], q0[1]);
        out.push({ depth: (q0[0] + q0[1] + q1[0] + q1[1]) / 2 + 0.5, gz: g0, layer: 1, draw: function (ctx) {
          var a = scr(q0[0], q0[1], g0), b = scr(q1[0], q1[1], g0), age = B.t - m.t0, x = (a.x + b.x) / 2, y = (a.y + b.y) / 2 + 10;
          if (age < 54) { ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(K.CFG.wallScale, K.CFG.wallScale); D.spr.draw(ctx, 'keeper_p3', 'wallform', 0, 0, 0, 0, { alpha: 1 - 0.55 * age / 54, frame: 5 - Math.min(5, Math.floor(age / 9)) }); ctx.restore(); }
          var C = ramp(), ph = Math.min(1, age / 70); ctx.globalAlpha = 0.5 * (1 - ph); ctx.strokeStyle = C[1]; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(Math.round(x), Math.round(y) + 4, 8 + ph * 26, 4 + ph * 13, 0, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
        } });
      });
    });
    var w = B.kp.wall;
    if (w) w.sections.forEach(function (sec) {
      var q0 = sec.sq[0], q1 = sec.sq[sec.sq.length - 1], g0 = B.map.gz(q0[0], q0[1]);
      out.push({ depth: (q0[0] + q0[1] + q1[0] + q1[1]) / 2 + 0.5, gz: g0, layer: 1, draw: function (ctx) {
        var a = scr(q0[0], q0[1], g0), b = scr(q1[0], q1[1], g0), age = B.t - (sec.born || 0), rising = age < 30;
        sprite(ctx, 'keeper_p3', 'wallsolid', age + sec.sq[0][0] * 7, (a.x + b.x) / 2, (a.y + b.y) / 2 + 10, K.CFG.wallScale, rising ? 0.5 + age / 60 : 1, rising ? Math.min(1, age / 24) : 1); // (it grows up out of the floor; the third sheet's frames 4-6, the solid wall)
      } });
    });
    B.units.forEach(function (kg) { // (its glow shows through the water: a faint cool pool of light under the surface about its 2x2, breathing; the light itself is the engine's, above)
      if (kg.kind !== 'keeper' || kg.dead || kg.hp <= 0 || !K.CFG.glow) return;
      var ggz = B.map.gz(kg.x, kg.y);
      out.push({ depth: kg.x + kg.y + 0.4, gz: ggz, layer: 1, draw: function (ctx) {
        var c = D.iso.center(kg.x + 1, kg.y + 1, ggz), s3 = D.iso.toScreen(c.x, c.y), t = B.t, br = 0.5 + 0.5 * Math.sin(t / 40), rx = 44 + br * 4, ry = 22 + br * 2, gr = ctx.createRadialGradient(s3.x, s3.y, 2, s3.x, s3.y, rx);
        gr.addColorStop(0, 'rgba(150,230,255,' + (0.22 + 0.06 * br) + ')'); gr.addColorStop(1, 'rgba(90,170,230,0)');
        ctx.save(); ctx.translate(0, 0); ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(s3.x, s3.y, rx, ry, 0, 0, 7); ctx.fill(); ctx.restore();
      } });
    });
    B.units.forEach(function (kd) { // (Griz 10-03, its defeat: no figure -- very calm waves in the pool where it was)
      if (kd.kind !== 'keeper' || !kd.dead) return;
      var kgz = B.map.gz(kd.x, kd.y);
      out.push({ depth: kd.x + kd.y + 1.1, gz: kgz, layer: 1, draw: function (ctx) {
        var c = D.iso.center(kd.x + 0.5, kd.y + 0.5, kgz), s2 = D.iso.toScreen(c.x, c.y), C = ramp(), t = B.t, age = Math.max(0, t - (kd.deadT || t)), fade = Math.min(1, age / 60);
        for (var i = 0; i < 3; i++) { var ph = ((t / 90) + i / 3) % 1; ctx.globalAlpha = 0.5 * fade * (1 - ph); ctx.strokeStyle = C[i % 2]; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(s2.x, s2.y - 2, 10 + ph * 38, 5 + ph * 19, 0, 0, 7); ctx.stroke(); }
        ctx.globalAlpha = 1;
      } });
    });
    B.units.forEach(function (v) {
      var r = v.conds && v.conds.restrained; if (!r || !r.water || v.dead || v.hp <= 0) return;
      var gz = B.map.gz(v.x, v.y), pulse = v.conds.drowning && (v.conds.drowning.twice || (v.conds.drowning.pulse != null && B.t - v.conds.drowning.pulse < 40));
      // the swirl AROUND the held one: a disc of water flat about its waist, the back of it drawn behind it, the near half in front (it sits inside it), the hero drawn as it stands between
      var draw = function (front) { return function (ctx) {
        var s = scr(v.x, v.y, gz), k = K.CFG.swirlScale * (pulse ? 1.12 : 1), cl = s.y - 12, half = 61 * k * K.CFG.swirlFlat; // (cl: the line through the middle of the disc, at the waist)
        ctx.save(); ctx.beginPath(); if (front) ctx.rect(s.x - 90, cl, 180, 90); else ctx.rect(s.x - 90, cl - 120, 180, 120); ctx.clip();
        sprite(ctx, 'keeper_p3', 'swirl', B.t * (pulse ? 2 : 1), s.x, cl + half, k, front ? 0.9 : 0.75, K.CFG.swirlFlat);
        ctx.restore();
      }; };
      out.push({ depth: v.x + v.y + 0.35, gz: gz, layer: 1, draw: draw(false) });
      out.push({ depth: v.x + v.y + 0.75, gz: gz, layer: 1, draw: draw(true) });
    });
    return out;
  };

  // ------------------------------------------------------------------ ITS CARD (the inspect: a right-click on it, or a spell's peek -- 10-03, Griz after the stream: "we need the
  // elemental 'inspect' card for the fella"; then "Looks like too much for the card really, and is still missing the active drown or whatever button if they don't break the
  // swirl. Don't forget the elemental hieroglyph though, mousing over with Ly's protect spell is what caused the notice"): three short lines in place of the Slam's and the water's
  // (js/ui.js inspect), from K.CFG as it stands; the type's glyph is every creature's, drawn by the panel -- an elemental, what Protection from Evil and Good keeps off
  K.inspectLines = function (B, u) {
    var a = u.attacks && u.attacks.slam; if (!a) return null;
    var S = B && B.kp, left = S ? S.uses : K.CFG.wallUses;
    return ['Slam' + (K.CFG.slams > 1 ? ' x' + K.CFG.slams : '') + ' ' + RU.sign(a.atk) + ', ' + a.dice + RU.sign(a.mod) + ', reach ' + (a.reach || u.reach || 10) + '  {o}DC ' + (a.prone || 15) + ' STR or prone{/}',
      '{p}Wave{/} (bonus) {o}DC ' + K.CFG.waveDC + ' STR or prone{/}  ·  {p}Ice Wall{/} ' + left + '/' + K.CFG.wallUses,
      '{p}Swirl{/} one on the deep  ·  {p}Suffocate{/} (bonus): it drowns twice'];
  };

  // ------------------------------------------------------------------ the gallery: ?fxgallery&keeper (10-03). The Keeper's looks and rules, one scene at a time on its own stair, through the
  // real code (the dice are put to the scene: a save the scene wants failed fails). Keys as the spell gallery's: left/right the scene before or after, E again, &scene=<id>, &auto.
  K.SCENES = [
    { id: 'slam', name: 'THE SLAM', words: 'It launches itself as an arcing wave and smashes down on one in its reach (DC 15 STR or prone), then returns into the pool.' },
    { id: 'wave', name: 'THE WAVE', words: 'A bonus action each round: a wave up the stair (STR DC 15 or prone), off the front wall, and the backwash sweeps the prone 10 ft toward the deep: they stay prone, half the move to stand.' },
    { id: 'pour', name: 'THE POUR', words: 'Swept onto the deep, a hero is restrained and the Keeper pours into the water around it (AC ' + K.CFG.deepAC + '); Active Suffocation doubles the drowning.' },
    { id: 'wall', name: 'THE ICE WALL', words: 'Readied, and sprung when one of you moves toward the exit: the water on the stair freezes across, behind you.' },
    { id: 'fire', name: 'FIRE ON THE WALL', words: 'A fire spell whose area takes in a section destroys it at once (not the SRD: the Keeper\'s own).' },
    { id: 'strike', name: 'STRIKING THE WALL', words: 'A weapon or a single-target spell can aim at a section (AC 10). A blow does it no harm; fire, or thunder, destroys the section.' },
    { id: 'ice', name: 'FROZEN WHERE IT STANDS', words: 'The water under all four of its squares freezes: it is restrained. DC 7 STR as a bonus action, then its action for a second try; breaking out destroys the ice and 1-2 squares about it.' },
    { id: 'swirlfreeze', name: 'COLD ON THE SWIRL', words: 'Icing the water while it swirls someone: it saves against the spell to resist; failed, it changes back, lets go, and the freeze takes.' },
    { id: 'oa', name: 'ITS OPPORTUNITY ATTACK, AS A WAVE', words: 'Not ruled (D16.keeper.CFG.oaWave): as one leaves its reach it raises a wave that sweeps them toward the deep.' },
    { id: 'freeze', name: 'FREEZING THE WATER', words: 'A cold area spell freezes the water it covers: 1d4 cold to its caster\'s friends in it, ice underfoot against the backwash, no deep where the ice is.' },
    { id: 'facings', name: 'EVERY FACING', words: 'One of you walks round it, and it turns to face them, standing: its idle in all eight facings (the diagonals\' bounce gone, 10-30). Then each row it plays, from the east and the west (the art desk\'s ART-119).' }
  ];
  D.fxKeeper = function (q) {
    var get = function (k) { var m = new RegExp('[?&]' + k + '=([^&]*)').exec(q); return m ? decodeURIComponent(m[1]) : null; };
    var auto = /[?&]auto\b/.test(q), ids = K.SCENES.map(function (x) { return x.id; });
    var B = new D.Battle({ gallery: true, fight: 'keeper', data: D.save.fixture(3), bench: true });
    var S = B.gallery = { keeper: true, i: Math.max(0, ids.indexOf(get('scene') || '')), ids: ids, auto: auto, card: null, home: null };
    var enter0 = B.enter;
    B.enter = function () {
      enter0.apply(this, arguments);
      var P = B.units.filter(function (w) { return w.side === 'party' && !w.familiar; }), k = keeperOf(B);
      S.units = B.units.slice(); S.P = P; S.k = k;
      S.home = S.units.map(function (w) { return { w: w, hp: w.maxhp, x: w.x, y: w.y, facing: w.facing, baseAC: w.baseAC, slots: (w.slots || []).slice() }; });
      B.dark = /[?&]dark\b/.test(q); // (lit, so the looks can be judged; &dark keeps the stair's torchdark)
      B.req = null; B.co = loop();
    };
    function reset() {
      B.units = S.units.slice(); D.battle = B; B.kp = null; B.walls = []; B.wallMap = null; B.cards && B.clearCards && B.clearCards();
      S.home.forEach(function (h) { var w = h.w; w.hp = w.maxhp = h.hp; w.x = h.x; w.y = h.y; w.facing = h.facing; w.conds = {}; w.dead = false; w.ko = false; w.baseAC = h.baseAC; w.anim = 'idle'; w.animT = B.t; w.reaction = 1; w.slots = h.slots.slice(); if (w.kind === 'keeper') { w.flooding = null; w.holding = []; w.aboveAC = null; } });
      S.k.hp = S.k.maxhp; var k0 = K.at(geo().keeper[0], geo().keeper[1], 2); S.k.x = k0[0]; S.k.y = k0[1]; S.k.facing = 0; delete S.k.conds.hidden; S.k.hidden0 = false;
      S.P.forEach(function (w) { delete w.conds.hidden; });
      D.grid.setup(D.grid.map, B.units);
    }
    var card0 = B.card;
    B.card = function () { var r = card0.apply(this, arguments), g = S.card; if (g && this.cards.indexOf(g) < 0) { this.cards.unshift(g); while (this.cards.length > 3) this.cards.splice(1, 1); } return r; };
    function header(sc) {
      var lines = ['{y}' + (S.i + 1) + ' / ' + ids.length + '   ' + sc.name + '{/}'].concat(D.wrap(sc.words, 440).map(function (l) { return '{g}' + l + '{/}'; }), ['{g}left/right the next · E again{/}']);
      B.clearCards(); S.card = null; card0.call(B, lines, 1e9, 'gallery'); S.card = B.cards[B.cards.length - 1];
    }
    var save0 = RU.save;
    function failSaves(on) { RU.save = on ? function () { var r = save0.apply(this, arguments); r.ok = false; return r; } : save0; }
    // (the scenes' squares are in the LANE FRAME, (across, along) as the first scenes were written: sq() is the one step to the map's own)
    function sq(x, y) { return K.at(y, x); }
    function pt(x, y) { var o = sq(x, y); return { x: o[0], y: o[1] }; }
    function look(x, y) { var o = sq(x, y); D.iso.lookAt(o[0], o[1], D.grid.map.gz(o[0], o[1])); }
    function put(u, x, y) { var o = K.at(y, x, u.size); u.x = o[0]; u.y = o[1]; u.hp = u.maxhp; }
    function wallL(x, y) { var o = sq(x, y); return K.wallAt(B, o[0], o[1]); }
    var RUNS = {
      slam: function* () {
        var k = S.k, h = S.P[0]; put(h, 8, 7); h.baseAC = 1; k.reaction = 1; RU.startTurn(k); look(8, 6); yield 20; failSaves(true);
        FX.keeperSlam(k, h); yield* B.attack(k, h, k.attacks.slam); failSaves(false); yield 60;
      },
      wave: function* () {
        var k = S.k; S.P.forEach(function (h, i) { put(h, 7 + i, 9); }); look(8, 7); RU.startTurn(k); yield 20; failSaves(true);
        yield* K.wave(B, k); yield 30; failSaves(false);
      },
      pour: function* () {
        var k = S.k, h = S.P[0]; put(h, 8, 1); h.conds.prone = true; look(8, 3); RU.startTurn(k); yield 20; failSaves(true);
        yield* K.flood(B, k, h); failSaves(false); h.hp = h.maxhp = 60; RU.startTurn(k); yield* K.turn(B, k); yield 30; K.drownTick(B, h); yield 40;
      },
      wall: function* () {
        var k = S.k; S.P.forEach(function (h, i) { put(h, 7 + i, 9); }); look(8, 9); RU.startTurn(k); yield 20; yield* K.readyWall(B, k); yield 30;
        var h = S.P[1]; RU.startTurn(h); h.turn.move = 30; yield* B.moveAlong(h, [K.at(K.A(h) + 1, K.C(h))], { spend: true }); yield 40;
      },
      fire: function* () {
        var k = S.k, c = S.P[1]; S.P.forEach(function (h, i) { put(h, 7 + i, 9); }); look(8, 10); k.reaction = 1; yield* K.raiseWall(B, k, S.P[0]); yield 40;
        put(c, 8, 10); c.spellDC = 13; yield* K.spellOn(B, c, 'burninghands', 1, pt(8, 11)); yield 40;
      },
      strike: function* () {
        var k = S.k, h = S.P[0], c = S.P[1]; S.P.forEach(function (x, i) { put(x, 7 + i, 9); }); put(h, 8, 10); put(c, 10, 10); look(8, 10); k.reaction = 1; yield* K.raiseWall(B, k, h); yield 30;
        h.weapon = Object.assign({}, h.weapon, { atk: 60 }); RU.startTurn(h); yield* B.exec(h, { do: 'attack', target: wallL(8, 11) }); yield 40;
        c.known = (c.known || []).concat(['firebolt']); c.spellAtk = 60; c.spellDC = 13; RU.startTurn(c); yield* D.magic.cast(B, c, 'firebolt', 0, wallL(10, 11)); yield 40;
      },
      ice: function* () {
        var k = S.k, c = S.P[1]; S.P.forEach(function (x, i) { put(x, 7 + i, 9); }); put(c, 8, 9); c.spellDC = 13; look(8, 6); yield 20;
        yield* K.spellOn(B, c, 'coneofcold', 5, pt(8, 5)); yield 50; RU.startTurn(k); failSaves(false); yield* K.turn(B, k); yield 40;
      },
      swirlfreeze: function* () {
        var k = S.k, h = S.P[0], c = S.P[1]; put(h, 8, 1); put(c, 8, 9); c.spellDC = 13; look(8, 4); RU.startTurn(k); yield 20; failSaves(true); yield* K.flood(B, k, h); yield 40;
        yield* K.spellOn(B, c, 'coneofcold', 5, pt(8, 2)); failSaves(false); yield 50;
      },
      oa: function* () {
        var k = S.k, h = S.P[0]; put(h, 8, 6); look(8, 6); RU.startTurn(k); k.reaction = 1; yield 20; RU.startTurn(h); h.turn.move = 30; K.CFG.oaWave = true; failSaves(true);
        yield* B.moveAlong(h, [sq(8, 7), sq(8, 8)], { spend: true }); failSaves(false); K.CFG.oaWave = false; yield 40;
      },
      freeze: function* () {
        var k = S.k, c = S.P[1]; S.P.forEach(function (h, i) { put(h, 7 + i, 9); }); put(S.P[2], 8, 7); look(8, 7); put(c, 8, 9); c.spellDC = 13; yield 20;
        yield* K.spellOn(B, c, 'coneofcold', 5, pt(8, 6)); yield 40;
      },
      // (10-30, the Keeper cutter, on Griz's "His idle is terrible bouncy": the art desk's ART-119 drew the E view, W its mirror, in place of the Grok side
      // view; and the diagonals' Idle 2, drawn smaller than Idle 1, is fitted to it -- art-src/keeper/slice.py). The idle turns to the nearest of us each
      // frame (js/ui.js), so one hero walks round it -- (across, along) squares about its 2x2 at (8-9, 4-5) -- and the others wait on the landing
      facings: function* () {
        var k = S.k, h = S.P[0], ring = [[8, 7, 'SE'], [10, 6, 'E'], [10, 5, 'NE'], [10, 3, 'N'], [8, 2, 'NW'], [7, 3, 'W'], [7, 5, 'SW'], [7, 6, 'S']];
        S.P.slice(1).forEach(function (x, i) { put(x, 8 + i, 12); }); look(8, 2); yield 20; // (the camera up the stair from it: the header card stands over the screen's top, and so over its head at look(8, 5))
        for (var i = 0; i < ring.length; i++) { put(h, ring[i][0], ring[i][1]); D.grid.setup(D.grid.map, B.units); k.anim = 'idle'; k.animT = B.t; yield 100; }
        put(h, 10, 6); D.grid.setup(D.grid.map, B.units); var an = D.SHEETS.keeper_p2.anims;
        for (var j = 0; j < 2; j++) {
          var fc = [6, 2][j];
          for (var r = 0; r < 5; r++) {
            var row = ['wall', 'attack', 'wave', 'hurt', 'die'][r], a = an[row];
            k.facing = fc; k.anim = row; k.animT = B.t; yield Math.round(a.frames * 60 / a.fps) + 24; // (the Ice Wall, the Slam, the Wave, hurt, destroyed)
          }
        }
        k.anim = 'idle'; k.animT = B.t; yield 30;
      }
    };
    function* loop() {
      for (var round = 0; ; round++) {
        reset(); var sc = K.SCENES[S.i]; header(sc); yield 10;
        yield* RUNS[sc.id](); yield 50;
        var v = S.auto ? 1 : yield { gallery: true };
        S.i = ((S.i + (v == null ? 1 : v)) % ids.length + ids.length) % ids.length;
      }
    }
    return B;
  };


  // ------------------------------------------------------------------ ?keeperfight (10-03): the Keeper's fight from a URL. &lvl=3 the party's level, &wall=<row> the Ice Wall's row, &hp=<n>.
  // Played by you (the fixture party) unless &watch: then the class AI runs the four, and &seed=<n> replays a bench fight roll for roll (dev/keeper-probe.py's seeds: the
  // probe's fight number f at level L is seed (f+1)*7919+L -- 174221 is the level 3 fight with two floods, a broken hold and a wall).
  // the Keeper has no weapon, its blow is the Slam in `attacks`: the engine reads u.weapon in the click path and the tooltip (RU.edges, canHit, the ring's inspect), so the Slam stands in
  // for it, a copy: melee, reach 10 (10-03: a click on a hero in play=keeper threw on u.weapon.ammo and froze the page)
  K.standIn = function (k) { if (k && k.attacks && k.attacks.slam && !k.weapon) k.weapon = Object.assign({}, k.attacks.slam, { name: 'Slam', ranged: false, reach: 10, standIn: true }); };
  var enterK0 = D.Battle.prototype.enter;
  D.Battle.prototype.enter = function () {
    var r = enterK0.apply(this, arguments); if (K.isFight(this.fight)) this.units.forEach(function (u) { if (u.kind === 'keeper') { if (K.CFG.hp) u.hp = u.maxhp = K.CFG.hp; if (K.CFG.slamDice && u.attacks && u.attacks.slam) u.attacks.slam.dice = K.CFG.slamDice; if (K.CFG.slamAtk && u.attacks && u.attacks.slam) u.attacks.slam.atk = K.CFG.slamAtk; if (K.CFG.weaponResist && u.resist && u.resist.indexOf('mundane') < 0) u.resist = u.resist.concat(['mundane']); K.standIn(u); if (K.CFG.visible) delete u.conds.hidden; } }); return r; }; // (10-03, Griz: he is visible from the first frame and glows; CFG.visible false is the old hidden Keeper)

  // ---- his own light (10-03, Griz: "a dim light source, the elemental plane energy that animates him"): a faint cool glow about his 2x2, the engine's own creature light (js/light.js L.carried),
  // dim only, glowFt feet; it moves with him, the water does not hide it, and he is lit where he stands so the party sees him
  var carried0 = D.light.carried;
  D.light.carried = function (u) {
    var out = carried0.apply(this, arguments);
    if (u && u.kind === 'keeper' && K.CFG.glow && !u.dead && u.hp > 0) out.push({ x: u.x + ((u.size || 1) - 1) / 2, y: u.y + ((u.size || 1) - 1) / 2, bright: 0, dim: K.CFG.glowFt, color: 'glow', flame: false, kind: 'keeperglow', unit: u });
    return out;
  };
  // ---- the party's opening (10-03, Griz: they are huddled round the rune and know they are in a fight; they stay together at the water's edge, watch the water, and engage when it strikes).
  // Until it strikes -- a hero hurt or knocked down or held, the Keeper hurt, its wall up or readied, or openingRounds gone -- the class AI party holds the landing: it does not wade, it does not
  // wander; CFG.partyOpening false is the old behaviour (the party closes on whom it sees at once)
  K.opened = function (B) {
    var S = st(B), k = keeperOf(B);
    if (S.opened) return true;
    var hit = B.round > K.CFG.openingRounds || S.wall || (k && k.hp < k.maxhp) || B.units.some(function (w) { return w.side === 'party' && !w.familiar && (w.hp < w.maxhp || (w.conds && (w.conds.prone || w.conds.restrained))); });
    if (hit) S.opened = true;
    return !!S.opened;
  };
  // THE RETREAT (CFG.partyRetreat, 10-03, Griz: "have the ai party try to get back on dry land after the first one gets swirled"): every class-AI hero who is in the water
  // goes for the dry landing (a 9 and up) -- its move, and its action on a Dash if the first move does not get it there -- and, on dry land, acts as it would (a bow, a spell) but does not wade: its move is not spent
  // toward the water; a melee one (no bow, no spells) stands on the ledge and READIES a strike (a foe within reach). It begins when the first swirl hold ends (Griz: "trigger the retreat after the first swirl hold is broken") and lasts CFG.retreatRounds rounds; the party is itself again after
  function* retreatTurn(B, u, tx, self) {
    B.focus(u); var dry = geo().a[1] - 3;
    for (var tries = 0; tries < 2 && K.A(u) < dry && !u.dead && u.hp > 0; tries++) {
      var rm = G.reach(u, u.turn.move), best = null;
      Object.keys(rm).forEach(function (kx) { var e = rm[kx]; if (!e.stand || (e.x === u.x && e.y === u.y)) return; var a = K.A(e); var sc = (a >= dry ? 0 : (dry - a) * 100) + e.cost; if (!best || sc < best.sc) best = { sc: sc, x: e.x, y: e.y }; }); // (a square nearer the landing is worth more than any walk to it: at 10 a square against water's 10 ft a square they tied, and it went one square a move -- 10-03, the stream)
      if (best) yield* B.moveAlong(u, G.path(rm, best.x, best.y), { spend: true });
      if (K.A(u) >= dry || tries || u.turn.action <= 0) break;
      yield* B.exec(u, { do: 'dash' });
    }
    if (u.dead || u.hp <= 0) return;
    if (K.A(u) >= dry && !u.spellDC && !(u.weapon && u.weapon.ranged)) { if (u.turn.action > 0 && !u.ready) { yield* B.exec(u, { do: 'ready', trigger: 'near', pick: 'weapon' }); if (!u.ready && u.turn.action > 0) yield* B.exec(u, { do: 'dodge' }); } yield 10; return; } // (a melee hero stands on the ledge and readies a strike for a foe coming within reach -- Griz 10-03; the Dodge if it cannot)
    if (K.A(u) >= dry) { var m = u.turn.move; u.turn.move = 0; try { yield* tx.apply(self, [B, u]); } finally { u.turn.move = m; } return; }
    yield 10;
  }
  // OUT OF THE DEEP (10-03, the stream: Lymen broke free of the swirl twice and stood in the deep both times, to be taken again; Griz, "1 yes"): a hero who has
  // just broken free walks off the deep with what the escape gave back -- the nearest square that is not the deep, the one toward the landing on a tie; in the
  // party's retreat, the farthest toward the landing it can reach
  function* outOfDeep(B, u) {
    var hb = st(B).holdBroken, back = K.CFG.partyRetreat && hb && B.round - hb.round < K.CFG.retreatRounds, rm = G.reach(u, u.turn.move), best = null;
    Object.keys(rm).forEach(function (kx) { var e = rm[kx]; if (!e.stand || K.isDeep(e.x, e.y)) return; var sc = back ? -K.A(e) * 100 + e.cost : e.cost * 100 - K.A(e); if (!best || sc < best.sc) best = { sc: sc, x: e.x, y: e.y }; });
    if (best) yield* B.moveAlong(u, G.path(rm, best.x, best.y), { spend: true });
  }
  var tx0 = D.tactics.turn;
  D.tactics.turn = function* (B, u) {
    if (B && B.fight && K.isFight(B.fight) && u.side === 'party' && !u.familiar && heldBy(u) && st(B)) { // (held in the swirl: it struggles; K.CFG.heldStruggle)
      B.focus(u); if (u.turn.action > 0) yield* B.exec(u, { do: 'breakfree' });
      if (!heldBy(u) && !u.conds.restrained && u.hp > 0 && !u.dead && K.isDeep(u.x, u.y) && u.turn.move > 0) yield* outOfDeep(B, u); // (free: out of the deep with the walk the escape gave back)
      yield 10; return;
    }
    if (K.CFG.partyRetreat && B && B.fight && K.isFight(B.fight) && u.side === 'party' && !u.familiar && st(B) && (B.o || {}).play !== 'party') { var hb = st(B).holdBroken; if (hb && B.round - hb.round < K.CFG.retreatRounds) return yield* retreatTurn(B, u, tx0, this); } // (the first swirl hold has been broken: for retreatRounds rounds the party gets out of the water and holds the ledge)
    if (!(K.CFG.partyOpening && B && K.isFight(B.fight) && u.side === 'party' && !u.familiar && st(B) && !K.opened(B))) return yield* tx0.apply(this, arguments);
    B.focus(u); var kk = keeperOf(B); if (kk) u.facing = B.faceTo(u, kk);
    var S0 = st(B); // (the drift: at the rune the party is huddled; one hero a round steps a square toward it -- toward the exit, the Keeper's READY trigger -- and no farther than the row below the wall)
    if (K.CFG.openingDrift && S0.driftRound !== B.round && K.A(u) < geo().wall - 1) {
      var rm0 = G.reach(u, 5), bd = null; Object.keys(rm0).forEach(function (kx) { var xy = kx.split(',').map(Number); if (!rm0[kx].stand || (xy[0] === u.x && xy[1] === u.y)) return; var q = { x: xy[0], y: xy[1] }, a = K.A(q); if (a !== K.A(u) + 1 || a > geo().wall - 1) return; var sc = Math.abs(K.C(q) - geo().rune[1]); if (!bd || sc < bd.sc) bd = { sc: sc, x: xy[0], y: xy[1] }; });
      if (bd) { S0.driftRound = B.round; yield* B.moveAlong(u, G.path(rm0, bd.x, bd.y), { spend: true }); yield 10; return; }
    }
    if (K.A(u) < geo().a[1] - 3) { // (a hero found on the flooded steps comes back to the water's edge, the foot of the landing)
      var rm = G.reach(u, u.turn.move), best = null; Object.keys(rm).forEach(function (kx) { var xy = kx.split(',').map(Number); if (!rm[kx].stand) return; var a = K.A({ x: xy[0], y: xy[1] }); if (a >= geo().a[1] - 3 && (!best || a < best.a)) best = { a: a, x: xy[0], y: xy[1] }; });
      if (best) yield* B.moveAlong(u, G.path(rm, best.x, best.y), { spend: true });
    }
    yield 10;
  };
  // the Keeper stands on water, not on ice: a footprint with a frozen square in it is no place for him (Griz 10-03; the move pick says so)
  var canStand0 = G.canStand;
  G.canStand = function (u, x, y, o) {
    if (u && u.kind === 'keeper' && u.side === 'foe') { var B = D.battle, ice = B && B.kp && B.kp.ice; if (ice && Object.keys(ice).length) { var f = G.foot(u, x, y); for (var i = 0; i < f.length; i++) if (ice[f[i][0] + ',' + f[i][1]]) return false; } }
    return canStand0.apply(this, arguments);
  };
  // the lazy sheets (js/sprites.js S.gate, 10-03): a Keeper fight, its gallery and the Pocket DM with the Keeper at the table ask for all three of its sheets (the figure keeper_p2, its water and ice keeper_p3, the old stand-in keeper_p1)
  var sheets0 = D.Battle.prototype.sheets;
  D.Battle.prototype.sheets = function () {
    var r = sheets0.apply(this, arguments);
    if ((this.fight && this.fight.id === 'keeper') || (this.units || []).some(function (u) { return u.kind === 'keeper'; })) ['keeper_p1', 'keeper_p2', 'keeper_p3'].forEach(function (n) { if (r.now.indexOf(n) < 0) r.now.push(n); r.soon = r.soon.filter(function (m) { return m !== n; }); });
    return r;
  };
  // an opportunity attack leaves the Keeper in its standing idle, as the Slam of its own turn does (js/keeper.js above(); 10-03: every pose that is set is cleared)
  var atkK0 = D.Battle.prototype.attack;
  D.Battle.prototype.attack = function* (att, tgt, atk, o) { var r = yield* atkK0.apply(this, arguments); if (att && att.kind === 'keeper' && o && o.oa && !att.flooding && att.anim !== 'idle') { att.anim = 'idle'; att.animT = this.t; } return r; };

  // ---------------------------------------------------------------- the Ice Wall's time, the ice about him, and the stalemate breaker (10-03, the desk: a wall that never went away left one hero on the dry side, the Keeper
  // on the pool side and three held at 0 HP, and the fight could not end)
  // K.CFG.wallRounds: it thaws at the start of the Keeper's turn once that many rounds have passed since the round it rose (3: it rose in round 1, it goes in round 4); 0 never (the old). The ice that holds him
  // (the freeze of his own water) lasts the same, or till he breaks out. A thaw sets right any creature left on a square it cannot stand on; the AI does not re-cast it the round it thaws.
  function say(B, who, action, result) { if (D.keeperLog && D.keeperLog.say) D.keeperLog.say(B, who, action, result); }
  K.thawWall = function* (B, why) {
    var S = st(B), w = S.wall; if (!w) return false;
    S.melting = (S.melting || []).concat([{ t0: B.t, sq: w.sq.slice(), secs: w.sections.map(function (sec) { return sec.sq.slice(); }) }]);
    B.walls = (B.walls || []).filter(function (x) { return x !== w; }); B.wallMap = null; S.wall = null; S.thawRound = B.round; S.wallsThawed = (S.wallsThawed || 0) + 1;
    D.sfx('water'); try { FX.bloom(w.cx, w.cy, w.sq, 'cold'); } catch (e) {}
    B.card(['{c}The Ice Wall thaws: ' + why + '.{/}  {g}(the sections run to water and the way is open; ' + S.uses + ' use' + (S.uses === 1 ? '' : 's') + ' of it left){/}'], 300);
    say(B, 'The Ice Wall', 'the Ice Wall thaws', why);
    K.legalize(B); yield 40; return true;
  };
  // every creature on a square it can stand on (after a wall melts, a section goes): one left on one that is not goes to the nearest that is
  K.legalize = function (B) {
    B.units.forEach(function (u) {
      if (!G.present(u) || u.flooding || u.isWall) return;
      if (G.canStand(u, u.x, u.y, { ghost: true }) && !G.foot(u).some(function (q) { var o = G.occupant(q[0], q[1], u); return o && o !== u; })) return;
      var best = null, bd = 1e9; for (var dy = -6; dy <= 6; dy++) for (var dx = -6; dx <= 6; dx++) { var nx = u.x + dx, ny = u.y + dy; if (!G.canStand(u, nx, ny)) continue; var d = Math.abs(dx) + Math.abs(dy); if (d < bd) { bd = d; best = [nx, ny]; } }
      if (best) { u.x = best[0]; u.y = best[1]; B.card(['{g}' + u.name + ' is set down where it can stand.{/}'], 120); }
    });
  };
  // can any hero that is up reach the Keeper, or the Keeper any of them, by a move, a blow, a shot or a spell? (a hero held in the swirl is within reach of its friends' blows)
  K.canEngage = function (B) {
    var k = keeperOf(B); if (!k || k.flooding) return true;
    var heroes = B.units.filter(function (w) { return w.side === 'party' && !w.familiar && G.standing(w); }); if (!heroes.length) return true;
    if (heroes.some(function (h) { return h.conds.restrained && h.conds.restrained.water; })) return true;
    var rmK = G.reach(k, 300), reachK = G.reachOf(k, k.reach);
    for (var key in rmK) { var e = rmK[key]; if (!e.stand) continue; if (heroes.some(function (h) { return G.dist(k, h, e.x, e.y) <= reachK; })) return true; }
    return heroes.some(function (h) {
      if (h.conds.restrained) return false;
      var rm = G.reach(h, 300), rch = G.reachOf(h, h.reach), ranged = h.weapon && h.weapon.ranged;
      for (var key in rm) { var e = rm[key]; if (!e.stand) continue; if ((ranged ? G.range : G.dist)(h, k, e.x, e.y) <= (ranged ? h.weapon.range[1] : rch) && (!ranged || G.los(h, k).clear)) return true; if (G.dist(h, k, e.x, e.y) <= rch) return true; }
      var sp = D.magic && D.magic.list ? D.magic.list(B, h) : []; return sp.some(function (m) { return m.ok && m.g && /^(attack|single|rays|darts)$/.test(m.g.shape) && G.range(h, k) <= (m.g.range || 0) && G.los(h, k).clear; });
    });
  };
  K.upkeep = function* (B, k) {
    var S = st(B), C = K.CFG;
    if (C.wallRounds > 0 && S.wall && B.round - S.wall.round >= C.wallRounds) yield* K.thawWall(B, 'its ' + C.wallRounds + ' rounds are up');
    var r = k.conds.restrained;
    if (C.wallRounds > 0 && r && r.ice && r.round != null && B.round - r.round >= C.wallRounds) {
      delete k.conds.restrained; G.foot(k).forEach(function (p) { delete S.ice[p[0] + ',' + p[1]]; });
      B.card(['{c}The ice about ' + Nm(B, k) + ' thaws: ' + C.wallRounds + ' rounds are up.{/}'], 220); say(B, k.name, 'the ice about the Keeper thaws', C.wallRounds + ' rounds'); yield 20;
    }
    if (!C.stalemateBreak || S.staleRound === B.round) return;
    S.staleRound = B.round;
    if (K.canEngage(B)) { S.stale = 0; return; }
    S.stale = (S.stale || 0) + 1;
    if (S.stale < 2) return;
    S.stale = 0;
    var why = 'for two rounds no one has been able to reach the other';
    if (S.wall && !S.staleBroke) { S.staleBroke = true; B.card(['{o}STALEMATE: ' + why + '.{/}'], 260); say(B, '', 'stalemate breaker', why + ': the wall melts'); yield* K.thawWall(B, 'the stalemate'); return; }
    S.staleLost = true; B.card(['{o}STALEMATE: ' + why + ', and the wall has been melted: the fight is over.{/}'], 300); say(B, '', 'stalemate', why + ' again after the breaker: the party is lost'); yield 20;
  };
  var over0 = D.Battle.prototype.over;
  D.Battle.prototype.over = function () { var r = over0.apply(this, arguments); if (r) return r; return (this.kp && this.kp.staleLost && K.isFight(this.fight)) ? 'lost' : r; };
  K.fight = function (q) {
    var get = function (k) { var m = new RegExp('[?&]' + k + '=([^&]*)').exec(q); return m ? decodeURIComponent(m[1]) : null; };
    if (get('seed')) D.seed = +get('seed') | 0;
    if (get('old') === '1') { Object.assign(K.CFG, K.PROFILE_OLD); } // (old=1: the Keeper of before 10-03 Griz's notes -- hidden, no glow, the party reacting at once: reproduces the earlier tables)
    if (get('hidden') != null) K.CFG.visible = get('hidden') !== '1'; if (get('opening') != null) K.CFG.partyOpening = get('opening') !== '0'; if (get('glow') != null) K.CFG.glow = get('glow') !== '0'; // (hidden=1 the old hidden Keeper, opening=0 the old passive-then-react party, glow=0 no light of his own)
    if (get('hp')) K.CFG.hp = +get('hp'); if (get('wallrounds') != null) K.CFG.wallRounds = +get('wallrounds'); if (get('stale') != null) K.CFG.stalemateBreak = get('stale') !== '0'; if (get('deep')) K.CFG.deepDepth = +get('deep'); if (get('ai') != null) K.CFG.aiScript = get('ai') === 'current' ? '' : get('ai'); if (get('retreat') != null) K.CFG.partyRetreat = get('retreat') !== '0'; // (wallrounds=N the Ice Wall's rounds, 0 never; stale=0 no stalemate breaker; deep=1 the old: only the last step is the deep; ai=swirl the scripted AI Keeper, K.CFG.aiScript)
    if (get('opendeep') != null) K.CFG.openerDeep = get('opendeep') === '1'; // (opendeep=0: its opener ends where it cast the wall, as before 10-03's walk to the deep)
    if (get('deepac')) K.CFG.deepAC = +get('deepac'); if (get('luresafe') != null) K.CFG.lureSafe = get('luresafe') !== '0'; // (deepac=10 luresafe=0: the Keeper of before 10-28, the deep at AC 10 and its walk deeper taking the opportunity attacks)
    if (get('atk')) K.CFG.slamAtk = +get('atk'); if (get('upfree') != null) K.CFG.sweepUpFree = get('upfree') === '1'; // (atk=6 the Slam's attack bonus; upfree=1 the old backwash that stands the swept up free)
    if (get('drown')) K.CFG.drown = get('drown'); if (get('suff') != null) K.CFG.suffocateDice = get('suff') === '0' ? null : '1d6'; if (get('struggle') != null) K.CFG.heldStruggle = get('struggle') !== '0'; // (drown=1d6 the old dice, suff=0 no immediate Active Suffocation damage, struggle=0 the held hero attacks as before)
    if (get('swirlhit') != null) K.CFG.swirlHit = get('swirlhit') !== '0'; // (swirlhit=0: no 1d6+3 and drowning roll on the swirl itself)
    if (get('slam')) K.CFG.slamDice = get('slam'); if (get('slams')) K.CFG.slams = +get('slams'); if (get('wavedc')) K.CFG.waveDC = +get('wavedc'); if (get('resist') != null) K.CFG.weaponResist = get('resist') === '1'; if (get('swirl')) K.CFG.swirlAny = get('swirl') === 'any'; if (get('drift') != null) K.CFG.openingDrift = get('drift') !== '0'; // (the tuning levers, 10-03: slam=3d6 the Slam's dice, slams=2 the Slam twice, wavedc=15, resist=1 nonmagical weapons resisted, swirl=any the swirl takes any hero in the water or in reach, drift=0 no drift at the rune)
    if (get('init') != null) K.CFG.initBonus = +get('init') | 0; if (get('cast') != null) K.CFG.aiCast = get('cast') !== '0'; if (get('washnowall') != null) K.CFG.washNoWall = get('washnowall') === '1'; // (the bench's settings: init=5 the Keeper's initiative bonus, cast=0 the AI never casts the wall, washnowall=1 the old backwash)
    var B = new D.Battle({ fight: 'keeper', data: D.save.fixture(+(get('lvl') || 3)), bench: !!get('seed') || /[?&]watch\b/.test(q), start: get('start') }); // (start=rune: the party by the rune, as a hand on the mark begins it in the 8-bit; ledge, or none, at the water's edge -- 10-03)
    var enter0 = B.enter;
    B.enter = function () {
      enter0.apply(this, arguments);
      if (get('wall')) B.kp = { uses: K.CFG.wallUses, ready: null, wall: null, ice: {}, waves: 0, rowOverride: +get('wall') };
      if (get('hp')) { var k = keeperOf(B); if (k) k.hp = k.maxhp = +get('hp'); }
      var play = get('play'); B.o.play = play; // ('keeper': you are the Keeper, the class AI the party; 'party': you (or a script: D16.keeperPlay) are the party, the Keeper the AI -- js/keeperplay.js)
      if (play === 'keeper') { B.units.forEach(function (u) { if (u.side === 'party' && !u.familiar) { u.guest = true; u.classAI = true; } }); B.heroTurn = function* (u) { yield* D.ai.turn(this, u); }; }
      if (/[?&]watch\b/.test(q) || get('seed')) { B.units.forEach(function (u) { if (u.side === 'party' && !u.familiar) { u.guest = true; u.classAI = true; } }); B.heroTurn = function* (u) { yield* D.ai.turn(this, u); }; }
      if (/[?&]watch\b/.test(q) || get('seed') || play === 'party') B.fight = Object.assign({}, B.fight, { noCards: true }); // (no entry card to press E on: the fight just goes)
      if (/[?&]lit\b/.test(q)) B.dark = false;
    };
    return B;
  };

  // the swirl's body is the squares about the held one and its own: what an area spell, a reach or a pick asks (G.foot) is that; `x`,`y` given, a footprint stood somewhere else, is as ever
  var foot0 = G.foot;
  G.foot = function (u, x, y) {
    if (u && u.flooding && u.kind === 'keeper' && x == null && y == null && D.battle) {
      var v = D.battle.units.filter(function (w) { return w.id === u.flooding.vic; })[0];
      if (v) { var out = []; for (var j = -1; j <= 1; j++) for (var i = -1; i <= 1; i++) { var q = G.map.at(v.x + i, v.y + j); if (q && q.open) out.push([v.x + i, v.y + j]); } return out; }
    }
    return foot0.apply(this, arguments);
  };
  // the swirl as a thing to strike when the squares about the held one are clicked (js/ui.js occ)
  K.swirlAt = function (B, x, y) {
    var k = keeperOf(B); if (!k || !k.flooding) return null;
    return G.foot(k).some(function (p) { return p[0] === x && p[1] === y; }) ? k : null;
  };
  // (Griz 10-03: "attacking the swirl is attacking the Keeper, so the held hero's friends may strike the water around them": while it swirls someone, whoever is within reach of
  // the held one is within reach of it -- the grid's distance to the Keeper is the least of the two)
  var dist0 = G.dist;
  G.dist = function (a, b, ax, ay, bx, by) {
    var d = dist0.apply(this, arguments);
    if (b && b.flooding && bx == null && D.battle && d > 0) { var v = D.battle.units.filter(function (w) { return w.id === b.flooding.vic; })[0]; if (v) d = v === a ? 0 : Math.min(d, dist0(a, v, ax, ay)); }
    return d;
  };
  // the standing depth (Griz 10-03: it "looks perched on top of the water while heroes look submerged"): UI.wading draws the Keeper into the pool -- from the ankle in the shallows
  // to the waist at the deep end, by how far its square is from the deep; waist-deep and a little more while it swirls someone. A drawing only: the map's heights and the rules are as they were
  K.wade = function (B, u) {
    var def0 = def(), depth = def0.waterLevel != null ? def0.waterLevel - G.map.gz(u.x, u.y) : 20;   // (how deep the water over its square is: the sheet less the floor)
    var f = Math.max(0, Math.min(1, (depth - 4) / 35));
    return { cut: Math.round(8 + f * 40), sink: 0 };
  };
  D.footprintDebug = /[?&]footprint\b/.test(location.search); // (?footprint draws the Keeper's squares and centre: js/ui.js)
  K.iced = function (B, x, y) { return !!(B && B.kp && B.kp.ice[x + ',' + y]); };
  K.pose(); // (the engine's anim names point at the rows from the start)
})();
