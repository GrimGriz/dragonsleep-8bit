/* DEEP16 -- THE POCKET DM'S CONSTRUCTS BY THE SRD (2026-11-26, the cutter seat cutter-1126-constructs, on Griz's word to the lanes desk: "there are 3 in Fresh,
   two for the Pocket DM stores"): what the grid did not carry of the rug of smothering (srd/monsters/a.md, Animated Objects) and the shield guardian (srd/monsters/s.md).
   Both are Pocket DM additions, unmet in the story till it needs them (the 11-15 precedent); data/foes.js rugofsmothering, shieldguardian.

   THE SHIELD GUARDIAN, A BRUTE (RULED 2026-11-26, Griz to the lanes desk: "cutter can leave it a brute, the rest is grid seat stuff if all the animations are wired"):
   its Regeneration here, at its turn's start; its two Fists the engine's Multiattack. With a master, its amulet's parts -- Bound, the Shield reaction, Spell Storing, the
   amulet dropped, idle and taken -- are THE SHIELD GUARDIAN'S AMULET below (2026-12-02, the grid seat grid-1202), on its sheet's rows `shield`, `bound`, `storedcast`.

   THE RUG OF SMOTHERING. Smother (SRD 5.1: "Melee Weapon Attack: +5 to hit, reach 5 ft., one Medium or smaller creature. Hit: The creature is grappled (escape DC 13).
   Until this grapple ends, the target is restrained, blinded, and at risk of suffocating, and the rug can't smother another target. In addition, at the start of each of
   the target's turns, the target takes 10 (2d6 + 3) bludgeoning damage"): the hit deals nothing (its attack is `noDamage` -- no damage roll, no flinch, no critical's
   dice: battle.js attack hands the hit to C.take), and the grip is the grid's own -- conds.restrained { grapple, dc 13, by } with `smother` on it, the rug's `holding`,
   blinded by the hold (released with it: battle.js release) -- so escape (magic.js breakFree), reach lost, the rug incapacitated or down all end it as any grip does.
   The 2d6 + 3 at the start of the HELD ONE's turn (C.turnStart, from battle.js's turn loop); the air: SRD 5.1 Suffocating, "a number of minutes equal to 1 + its
   Constitution modifier (minimum of 30 seconds)", then "a number of rounds equal to its Constitution modifier (minimum of 1 round)", then 0 hit points and dying -- ten
   rounds a minute, counted on the held one's turns. One at a time (`grapple.max` 1), Medium or smaller (`grapple.size` 'M'). Damage Transfer is the cloaker's
   (battle.js hurt, `transfer`: the rug keeps half rounded down, the one it holds takes the rest). False Appearance its `still` row till its first turn (js/ui.js).
   While it holds one it stays (ai.js brute: C.smothering) -- it has no other action.

   THE LOOK (the art desk's WIRING, ART-171): the rug is drawn alone, the one it holds its own figure. Its Smother row lunges the rug's sprite from its 2x2 onto the
   target as the cloth rises -- the sheet's `wrap`, a facing's column foot, eased onto the target's square by the contact frame (4) -- and holds there over the held
   one (drawn after it), its Hold row looped; on a miss it backs out through 3-2-1 and never shows the wrap; let go, its Release row plays once as it slides home.
   C.look keeps that on the rug (one state a tick), C.wrapPos and C.row give js/ui.js the place and the row. */
'use strict';
(function () {
  var D = window.D16, G = D.grid, Battle = D.Battle, RU = D.rules;
  var C = D.constructs = {};
  var FX = function () { return D.fx; };
  var unitOf = function (B, id) { var us = (B && B.units) || []; for (var i = 0; i < us.length; i++) if (us[i].id === id) return us[i]; return null; };

  // ------------------------------------------------------------------ THE RUG OF SMOTHERING: the grip
  // the one u smothers, or null
  C.heldBy = function (u) {
    var hs = (u && u.holding) || [];
    for (var i = 0; i < hs.length; i++) { var r = hs[i].conds && hs[i].conds.restrained; if (r && r.by === u.id && r.smother && !hs[i].dead) return hs[i]; }
    return null;
  };
  C.smothering = function (u) { return !!C.heldBy(u); };
  // why this hit takes no hold, or null
  C.cannotTake = function (att, tgt, atk) {
    if (!tgt || tgt.dead || !(tgt.hp > 0) || tgt.object) return 'nothing there to hold';
    var sz = Battle.gripSize(att, atk);
    if (sz && Battle.sizeCat(tgt) > Battle.SIZE[sz]) return Battle.nm(tgt) + ' is too big (Medium or smaller)';
    if (RU.immuneTo(tgt, 'grappled')) return Battle.nm(tgt) + ' cannot be held';
    if (C.heldBy(att)) return 'it holds one already';
    if (tgt.conds.restrained) return Battle.nm(tgt) + ' is held fast already';
    return null;
  };
  // the air the one held has (SRD 5.1 Suffocating): breath held, in rounds, then the choking rounds
  C.air = function (w) {
    var cm = D.mod((w.abil && w.abil.con) || 10);
    return { breath: Math.max(5, (1 + cm) * 10), choke: Math.max(1, cm) };
  };
  // a Smother that hit (battle.js attack, `noDamage`): the grip, or why not
  C.take = function* (B, att, tgt, atk) {
    var why = C.cannotTake(att, tgt, atk);
    if (why) { B.card(['{g}' + Battle.nm(att, true) + ' cannot take hold: ' + why + '.{/}'], 220); yield 18; return false; }
    var air = C.air(tgt);
    tgt.conds.restrained = { dc: atk.grapple.dc, by: att.id, grapple: true, smother: { dice: atk.dice, mod: atk.mod || 0, type: atk.type || 'bludgeoning', turns: 0, breath: air.breath, choke: air.choke } };
    att.holding = (att.holding || []).concat([tgt]);
    if (!tgt.conds.blinded && !RU.immuneTo(tgt, 'blinded')) tgt.conds.blinded = { by: att.id, held: true }; // (battle.js release takes a held blindness off with the grip)
    D.sfx('poison'); FX().ring(tgt, 'red', 26);
    B.card(['{r}' + Battle.nm(att, true) + '{/} wraps ' + Battle.nm(tgt) + ': {o}GRAPPLED, RESTRAINED and BLINDED{/}, no air to draw.  {g}(escape DC ' + atk.grapple.dc + ', an action; ' +
      atk.dice + RU.sign(atk.mod || 0) + ' ' + (atk.type || 'bludgeoning') + ' at the start of each of ' + Battle.nm(tgt) + '\'s turns; blows at the rug land half on ' + Battle.nm(tgt) + '){/}'], 420);
    yield 30;
    return true;
  };
  // at the start of a turn (battle.js's turn loop): the held one's 2d6 + 3, and its air; the shield guardian's Regeneration
  C.turnStart = function* (B, u) {
    yield* smotherTick(B, u);
    var gc = C.gcfg(u);
    if (gc && gc.regen && !u.dead && u.hp >= 1 && u.hp < u.maxhp) { // (SRD 5.1: "regains 10 hit points at the start of its turn if it has at least 1 hit point")
      var hp0 = u.hp; B.heal(u, gc.regen); var got = u.hp - hp0;
      if (got > 0) {
        if (D.spr.anim(u.sheet, 'regenerate')) { u.anim = 'regenerate'; u.animT = B.t; }
        FX().sparkle(u, 'gold', 12); B.card(['{r}' + Battle.nm(u, true) + '{/} regenerates: {n}+' + got + '{/}  {g}(Regeneration: 10 at the start of its turn, from 1 hit point up){/}'], 240);
        yield Math.max(20, D.spr.duration(u.sheet, 'regenerate') || 0); if (u.anim === 'regenerate') u.anim = 'idle';
      }
    }
  };
  var smotherTick = function* (B, u) {
    var r = u.conds && u.conds.restrained, sm = r && r.smother;
    if (!sm || u.dead || !(u.hp > 0)) return;
    var h = unitOf(B, r.by);
    if (!h || h.dead || !(h.hp > 0) || (h.holding || []).indexOf(u) < 0) return;
    var dr = RU.damage(sm.dice, sm.mod, {});
    B.card(['{r}' + Battle.nm(h, true) + '{/} tightens round ' + Battle.nm(u) + ':  ' + sm.dice + RU.sign(sm.mod) + ' ' + RU.fmtRolls(dr.rolls) + RU.sign(sm.mod) + ' = {r}' + dr.total + '{/} ' + sm.type], 300);
    D.sfx('hit'); B.hurt(u, dr.total, sm.type, {});
    yield 24;
    if (u.dead || !(u.hp > 0) || !u.conds.restrained || u.conds.restrained.smother !== sm) return;
    sm.turns++;
    if (sm.turns === sm.breath + 1) { B.card(['{o}' + Battle.nm(u, true) + ' is out of breath{/} under the rug, choking.  {g}(' + sm.choke + ' round' + (sm.choke > 1 ? 's' : '') + ' left: SRD 5.1 Suffocating){/}'], 360); yield 24; }
    else if (sm.turns > sm.breath + sm.choke) {
      u.temp = 0; B.card(['{r}' + Battle.nm(u, true) + ' suffocates{/} under the rug: 0 hit points, dying.'], 360);
      B.hurt(u, u.hp, 'suffocation', {}); yield 30;
    }
  };

  // ------------------------------------------------------------------ THE SHIELD GUARDIAN, A BRUTE (srd/monsters/s.md; data/foes.js shieldguardian `guardian`)
  C.gcfg = function (u) { var d = u && !u.object && u.kind && D.FOES && D.FOES[u.kind]; return (d && d.guardian) || null; };
  // (its Regeneration: C.turnStart above. With no master it stays this brute; its amulet's parts are below)

  // ------------------------------------------------------------------ THE SHIELD GUARDIAN'S AMULET (2026-12-02, the grid seat grid-1202; the Pocket DM lane's 11-26 ~03:10Z section)
  // RULED 2026-11-26, Griz: "Let's do amulet on the floor where the master fell, and after the spell empties on master's death it's idle (qualifies as win if no other
  // opponents) - where opponent or players can take amulet, which shatters at the end of fight". The SRD 5.1's (srd/monsters/s.md Shield Guardian), each hung on the WEARER:
  //   BOUND -- "If the guardian is within 60 feet of the amulet's wearer, half of any damage the wearer takes (rounded up) is transferred to the guardian" (Battle.hurt, below:
  //     the half split off the blow before the wearer's own resistances, each body's own then -- the seat's reading);
  //   SHIELD -- "When a creature makes an attack against the wearer of the guardian's amulet, the guardian grants a +2 bonus to the wearer's AC if the guardian is within 5 feet of
  //     the wearer" (js/battle.js attack, beside Parry: its reaction, spent when the +2 turns the blow, as Parry is -- C.shieldFor);
  //   SPELL STORING -- "A spellcaster who wears the shield guardian's amulet can cause the guardian to store one spell of 4th level or lower ... When commanded to do so by the
  //     wearer or when a situation arises that was predefined by the spellcaster, the guardian casts the stored spell with any parameters set by the original caster, requiring
  //     no components. When the spell is cast ... any previously stored spell is lost": stored before the fight by the Pocket DM's STORED row (js/runes.js), a spell of level
  //     1 to 4 the master knows, cast at its own level; the situation is the master's fall (his "after the spell empties on master's death"). Its DC and attack the master's.
  // The master falls (0 hit points: a monster dead, one of the party down): the stored spell fires and is spent (C.flush, at the end of the blow or the spell that dropped them,
  // or the next turn's start); the amulet lies on the square where they fell (B.amulets); the guardian is IDLE -- no wearer, out of the fight as a statue is (grid.js G.standing:
  // `idleGuard`), no opponent (battle.js over), its turn standing still. Either side takes it up (C.takeAmulet: an action, Use an Object, on its square or beside it -- the desk's
  // reading): the taker is the wearer, and the guardian is that side's at once (one of the party's: an ally the AI runs, `ally`). At the fight's end it shatters (gatherThrown,
  // below): no loot, no guardian kept. A guardian with no master at all is the brute above.
  C.AMULET_FT = 60; C.SHIELD_FT = 5; C.STORE_MAX = 4;
  C.guardOf = function (B, w) { if (!w || !w.amuletOf) return null; var g = unitOf(B, w.amuletOf); return g && !g.dead && g.amu && g.amu.wearer === w.id ? g : null; };
  C.wearerOf = function (B, g) { return g && g.amu && g.amu.wearer ? unitOf(B, g.amu.wearer) : null; };
  var near = function (a, b) { var sa = a.size || 1, sb = b.size || 1; return Math.max(0, b.x - (a.x + sa - 1), a.x - (b.x + sb - 1), b.y - (a.y + sa - 1), a.y - (b.y + sb - 1)) * 5; };
  // the spells a master could store: 1st to 4th level, from what it knows (a unit's `known`, or a bestiary kind's caster block)
  C.storable = function (known) {
    return (known || []).filter(function (id) { var sp = null; try { sp = D.magic.data(id); } catch (e) { } return !!(sp && sp.level >= 1 && sp.level <= C.STORE_MAX); });
  };
  C.crOf = function (k) { var cr = D.FOES && D.FOES[k] && D.FOES[k].cr; return cr == null ? 0 : String(cr).indexOf('/') > 0 ? +String(cr).split('/')[0] / +String(cr).split('/')[1] : +cr || 0; };
  C.knownOfKind = function (k) { var d = D.FOES && D.FOES[k]; return (d && d.caster && d.caster.known) || []; };
  // the amulet on w: Bound, Shield and (a spellcaster's) the stored spell
  C.bind = function (B, g, w, stored) {
    if (!B || !g || !w || !C.gcfg(g) || g.dead || w === g) return false;
    var was = C.wearerOf(B, g); if (was && was !== w) delete was.amuletOf;
    var st = null;
    if (stored && w.known && w.known.indexOf(stored) >= 0 && C.storable([stored]).length) { var sp = D.magic.data(stored); st = { id: stored, level: sp.level, name: sp.name, dc: w.spellDC || 13, atk: w.spellAtk || 5, by: w.name || w.id }; }
    g.amu = { wearer: w.id, stored: st }; w.amuletOf = g.id; g.idleGuard = false;
    g.side = w.side; g.ally = w.side === 'party'; // (one of the party's: run by the AI, as a fight's lent ones are -- battle.js turn loop)
    if (B.map && G.map === B.map && (B.units || []).indexOf(g) >= 0) G.setup(B.map, B.units); B.cache = null; // (not while the fight is still seating its units)
    return true;
  };
  // THE MASTER FALLS (Battle.hurt, below): the spell to fire, the amulet down, the guardian idle
  C.fell = function (B, w, g) {
    delete w.amuletOf;
    if (g.amu.stored) (B.amuPending = B.amuPending || []).push({ g: g.id, st: g.amu.stored, from: [w.x, w.y] });
    g.amu = { wearer: null, stored: null }; g.idleGuard = true; g.side = 'foe'; g.ally = false; // (idle on no side: out of the fight as G.standing reads it; 'foe' so no count of the party's holds it)
    var sq = [w.x, w.y]; (B.amulets = B.amulets || []).push({ g: g.id, x: sq[0], y: sq[1] });
    if (D.spr.anim(g.sheet, 'bound')) { g.anim = 'bound'; g.animT = B.t; }
    G.setup(B.map, B.units); B.cache = null;
    B.card(['{y}The amulet falls where ' + Battle.nm(w) + ' fell{/}, and the shield guardian stands idle.  {g}(on the floor at ' + sq.join(',') + ': an action on or beside it takes it up, and the guardian with it){/}'], 360);
  };
  // the stored spell, cast by the guardian (no components, the master's DC and attack, no slot: battle.js's item cast, B.itemCast): at the nearest of the master's foes it can
  // reach, a harmful one; a kindly one (a cure, a ward) on the guardian itself
  C.flush = function* (B) {
    var pend = B.amuPending; if (!pend || !pend.length) return;
    B.amuPending = [];
    for (var i = 0; i < pend.length; i++) {
      var p = pend[i], g = unitOf(B, p.g), st = p.st; if (!g || g.dead || !(g.hp > 0)) continue;
      var sp = D.magic.data(st.id), geo = D.magic.geo(st.id) || {}, kind = (sp && sp.kind) || '', kindly = /^(heal|cure|revive|buff|light|detect)$/.test(kind);
      var foes = B.units.filter(function (w) { return w.side === 'party' && G.standing(w) && !w.object; }).sort(function (a, b) { return G.dist(g, a) - G.dist(g, b); });
      var range = geo.range || 60, t = kindly ? g : foes.filter(function (w) { return G.dist(g, w) <= range; })[0] || null;
      if (!t) { B.card(['{g}The stored ' + st.name + ' goes out of the shield guardian with nothing in reach: spent.{/}'], 260); yield 20; continue; }
      var aim = /^(single|touch|self|around)$/.test(geo.shape || 'single') || t === g ? t : { x: t.x, y: t.y };
      var known0 = g.known, dc0 = g.spellDC, atk0 = g.spellAtk, turn0 = g.turn, ic0 = B.itemCast;
      g.known = [st.id]; g.spellDC = st.dc; g.spellAtk = st.atk; g.turn = { move: 0, action: 1, bonus: 1, attacksLeft: 0 };
      B.itemCast = { by: g.id, spell: st.id, name: 'stored by ' + st.by, dc: st.dc };
      if (D.spr.anim(g.sheet, 'storedcast')) { g.anim = 'storedcast'; g.animT = B.t; }
      B.card(['{r}' + Battle.nm(g, true) + '{/} casts the spell stored in it: {y}' + st.name.toUpperCase() + '{/}.  {g}(' + st.by + ' set it to fire if they fell -- Spell Storing, SRD 5.1: spent now){/}'], 320);
      yield 30;
      try { yield* D.magic.cast(B, g, st.id, st.level, aim); }
      finally { g.known = known0; g.spellDC = dc0; g.spellAtk = atk0; g.turn = turn0; B.itemCast = ic0; if (g.anim === 'storedcast') g.anim = 'idle'; }
    }
  };
  // the guardian's Shield for the one attacked, or null (js/battle.js attack)
  C.shieldFor = function (B, tgt) {
    var g = C.guardOf(B, tgt);
    return g && G.standing(g) && g.reaction > 0 && RU.canAct(g) && near(g, tgt) <= C.SHIELD_FT ? g : null;
  };
  C.shieldUp = function (B, g, tgt) { g.reaction = 0; if (D.spr.anim(g.sheet, 'shield')) { g.facing = D.spr.facingFor(tgt.x - g.x, tgt.y - g.y); g.anim = 'shield'; g.animT = B.t; } FX().ring(tgt, 'silver', 24); D.sfx('bump'); };
  // the amulet on the floor that u can take up now (on its square or beside it), or null
  C.amuletBy = function (B, u) { return (B.amulets || []).filter(function (a) { return near(u, { x: a.x, y: a.y, size: 1 }) <= 5; })[0] || null; };
  C.takeAmulet = function* (B, u, a) {
    var i = (B.amulets || []).indexOf(a); if (i < 0) return false;
    B.amulets.splice(i, 1); if (u.turn) u.turn.action = 0;
    var g = unitOf(B, a.g);
    if (!g || g.dead || !(g.hp > 0)) { B.card(['{y}' + Battle.nm(u, true) + '{/} takes up the amulet: cold, its guardian gone.'], 240); yield 20; return true; }
    C.bind(B, g, u, null);
    if (D.spr.anim(g.sheet, 'bound')) { g.anim = 'bound'; g.animT = B.t; }
    g.facing = D.spr.facingFor(u.x - g.x, u.y - g.y); FX().sparkle(u, 'gold', 14); D.sfx('buff');
    B.card(['{y}' + Battle.nm(u, true) + '{/} takes up the amulet: {o}the shield guardian turns{/} -- ' + (u.side === 'party' ? 'the party\'s now' : 'theirs now') + '.  {g}(the action, Use an Object: Bound and the Shield for its wearer){/}'], 360);
    yield 30;
    return true;
  };
  // the AI's turn with an amulet on the floor: the one of a side nearest it, a creature with hands and wits (INT 6 or more), walks to it and takes it up if it can this turn;
  // an idle guardian stands still. True when the turn is done
  C.canTake = function (u) { return !!u && !u.object && !u.familiar && !u.summon && !u.amu && !u.mounted && !u.riding && G.standing(u) && (D.Battle.isHero(u) || ((u.abil && u.abil.int) || 0) >= 6); };
  C.aiTurn = function* (B, u) {
    if (u.idleGuard) {
      RU.startTurn(u); u.anim = 'idle';
      if (B.idleSaid !== B.round) { B.idleSaid = B.round; B.card(['{g}' + Battle.nm(u, true) + ' stands idle: no one wears its amulet.{/}'], 200); yield 20; }
      D.magic.endTurn(B, u); return true;
    }
    var as = B.amulets || []; if (!as.length || !C.canTake(u) || !RU.canAct(u) || u.conds.surprised || u.conds.restrained) return false;
    var a = as[0], cheb = function (w) { return near(w, { x: a.x, y: a.y, size: 1 }); };
    var mine = B.units.filter(function (w) { return w.side === u.side && C.canTake(w) && RU.canAct(w); }).sort(function (p, q) { return cheb(p) - cheb(q); });
    if (mine[0] !== u) return false;
    var rm = G.reach(u, u.speed || 30), goal = cheb(u) <= 5 ? { x: u.x, y: u.y, cost: 0 } : null;
    if (!goal) Object.keys(rm).forEach(function (k) { var e = rm[k]; if (e.stand && near({ x: e.x, y: e.y, size: u.size || 1 }, { x: a.x, y: a.y, size: 1 }) <= 5 && (!goal || e.cost < goal.cost)) goal = e; });
    if (!goal) return false;
    RU.startTurn(u); B.focus(u);
    if (goal.x !== u.x || goal.y !== u.y) { var path = G.path(G.reach(u, u.turn.move), goal.x, goal.y); if (path && path.length) yield* B.moveAlong(u, path, { spend: true }); }
    if (G.standing(u) && u.turn.action > 0 && C.amuletBy(B, u) === a) yield* C.takeAmulet(B, u, a);
    D.magic.endTurn(B, u); return true;
  };
  // the seat for a fight's own (data/fights.js: a foe's `master` -- the id of the one who wears its amulet -- and `stored`) and the Pocket DM's runes (js/battle.js seatRunes)
  C.seatOwn = function (B) {
    (B.units || []).forEach(function (g) { if (!g.master0 || !C.gcfg(g)) return; var w = unitOf(B, g.master0); if (w) C.bind(B, g, w, g.stored0); });
  };
  C.seatRunes = function (B, runes, mems) {
    runes.forEach(function (r, i) {
      var mem = mems[i] || [], gs = mem.filter(function (u) { return C.gcfg(u); }); if (!gs.length) return;
      var am = r.amulet || {}, pool = mem;
      if (am.on) { var j = -1; runes.forEach(function (r2, k) { if (k !== i && r2.at[0] === am.on[0] && r2.at[1] === am.on[1]) j = k; }); pool = j >= 0 ? mems[j] || [] : []; }
      var cand = pool.filter(function (u) { return !C.gcfg(u); }); if (!cand.length) return;
      var w = cand[am.who != null && cand[am.who] ? am.who : 0];
      if (am.who == null && !am.on) w = cand.slice().sort(function (p, q) { return C.crOf(q.kind) - C.crOf(p.kind); })[0] || w; // (the highest-CR of its own unit, the desk's lean 2)
      gs.forEach(function (g) { C.bind(B, g, w, am.stored || null); });
    });
  };
  if (D.ai && D.ai.turn) { var aiTurnC0 = D.ai.turn; D.ai.turn = function* (B, u) { yield* C.flush(B); if (yield* C.aiTurn(B, u)) return; yield* aiTurnC0.apply(this, arguments); }; }
  var BP = Battle.prototype;
  var hurtC0 = BP.hurt;
  BP.hurt = function (u, n, type, src) {
    var g = n > 0 && u && !u.dead && u.amuletOf ? C.guardOf(this, u) : null;
    if (g && G.standing(g) && g !== u && G.dist(u, g) <= C.AMULET_FT) { var pass = Math.ceil(n / 2); n -= pass; FX().float('bound', g, D.PAL.ramps.silver[5]); hurtC0.call(this, g, pass, type, src && src.magic ? { magic: true } : undefined); }
    var up = !!u && u.hp > 0 && !u.dead, r = n > 0 ? hurtC0.call(this, u, n, type, src) : undefined;
    if (up && u.amuletOf && (u.dead || !(u.hp > 0))) { var g2 = unitOf(this, u.amuletOf); if (g2 && g2.amu && g2.amu.wearer === u.id) C.fell(this, u, g2); else delete u.amuletOf; }
    return r;
  };
  var atkC0 = BP.attack; BP.attack = function* () { var r = yield* atkC0.apply(this, arguments); yield* C.flush(this); return r; };
  var heroC0 = BP.heroTurn; BP.heroTurn = function* (u) { yield* C.flush(this); yield* heroC0.apply(this, arguments); };
  if (D.features) {
    var fcmdC0 = D.features.commands, fexC0 = D.features.exec;
    D.features.commands = function (B, u) {
      var out = fcmdC0 ? fcmdC0.apply(this, arguments) : [];
      if (!B || !u || !(B.amulets || []).length || !C.canTake(u)) return out;
      var a = C.amuletBy(B, u); if (!a) return out;
      var T = u.turn || {};
      out = out.concat([{ id: 'takeamulet', label: 'TAKE THE AMULET', cost: 'A', icon: 'free', ok: T.action > 0, why: 'the action is spent', note: 'Use an Object: the shield guardian\'s amulet -- its wearer has the guardian, Bound and the Shield' }]);
      return out;
    };
    D.features.exec = function* (B, u, c) {
      if (!c || c.do !== 'takeamulet') { if (fexC0) yield* fexC0.apply(this, arguments); return; }
      var a = C.amuletBy(B, u); if (!a || !(u.turn && u.turn.action > 0)) { D.sfx('error'); B.card(['{o}The amulet: on its square or beside it, with the action to spend.{/}'], 160); return; }
      yield* C.takeAmulet(B, u, a);
    };
  }
  // THE AMULET SHATTERS AT THE FIGHT'S END: on the floor or worn, it is gone; the guardian is no one's
  var gatherC0 = BP.gatherThrown;
  BP.gatherThrown = function (o) {
    var s = gatherC0.apply(this, arguments), B = this, had = (B.amulets || []).length + (B.units || []).filter(function (g) { return g.amu && g.amu.wearer; }).length;
    B.amulets = []; B.amuPending = []; (B.units || []).forEach(function (w) { delete w.amuletOf; if (w.amu) { w.amu = { wearer: null, stored: null }; } });
    return had ? (s ? s + '  ' : '') + '{g}The shield guardian\'s amulet shatters.{/}' : s;
  };
  // drawn on its square (the thrown weapons' way: Battle.groundObjs), named under the cursor (Battle.groundLine)
  var objsC0 = Battle.groundObjs, lineC0 = Battle.groundLine;
  Battle.groundObjs = function (B) {
    var out = objsC0 ? objsC0.apply(this, arguments) : [], P = D.PAL.ramps;
    (B.amulets || []).forEach(function (a) {
      var gz = G.map.gz(a.x, a.y);
      out.push({ depth: a.x + a.y + 0.2, gz: gz, layer: 1, draw: function (ctx) {
        var c = D.iso.center(a.x, a.y, gz), p = D.iso.toScreen(c.x, c.y), ox = Math.round(p.x), oy = Math.round(p.y), sc = Math.max(1, Math.round((D.iso.zoom || 1) * 0.6)), t = ((B.t || 0) >> 3) % 4;
        var ring = [[-2, -1], [-2, 0], [-2, 1], [-1, -2], [0, -2], [1, -2], [2, -1], [2, 0], [2, 1], [-1, 2], [1, 2]];
        ctx.fillStyle = P.outline[0]; ring.concat([[0, 2], [0, 3]]).forEach(function (q) { ctx.fillRect(ox + q[0] * sc - 1, oy + q[1] * sc - 1, sc + 2, sc + 2); });
        ctx.fillStyle = P.gold[4]; ring.forEach(function (q) { ctx.fillRect(ox + q[0] * sc, oy + q[1] * sc, sc, sc); });
        ctx.fillStyle = t === 0 ? P.bone[1] : P.sky ? P.sky[4] : P.gold[2]; ctx.fillRect(ox, oy + 2 * sc, sc, sc * 2); // (the stone, glinting)
      } });
    });
    return out;
  };
  Battle.groundLine = function (B, u, x, y) {
    var a = (B.amulets || []).filter(function (q) { return q.x === x && q.y === y; })[0];
    if (!a) return lineC0 ? lineC0.apply(this, arguments) : '';
    return '{y}the shield guardian\'s amulet on the floor{/}  {g}an action on or beside it takes it up: its guardian with it{/}';
  };

  // ------------------------------------------------------------------ THE RUG: the look
  var FPS = function (sheet, row) { var a = D.spr.anim(sheet, row); return a ? a.fps || 8 : 8; };
  var frameAt = function (B, sheet, row, t0) { return Math.floor((B.t - t0) * FPS(sheet, row) / 60); };
  // one state a tick: the one it wraps (or lunges at, or slides home from), how far its sprite is set over onto them (0..1), and the row and frame it plays
  C.look = function (B, u) {
    var sh = D.SHEETS && D.SHEETS[u.sheet];
    if (!sh || !sh.wrap || !B) return null;
    if (u._cLook && u._cLook.t === B.t) return u._cLook.v;
    var v = null, w = C.heldBy(u), down = u.dead || !(u.hp > 0);
    if (w) { u.wrapOn = w.id; u.relT = null; }
    if (down) { u.wrapOn = null; u.relT = null; }
    else if (u.anim === 'smother' && u.smotherAt) {
      var at = unitOf(B, u.smotherAt), k = frameAt(B, u.sheet, 'smother', u.animT || 0);
      if (at && w === at) v = { on: at, k: Math.min(1, k / 3) };                                   // (it took hold: on them by the contact frame)
      else if (at && k <= 3) v = { on: at, k: k / 3 };                                              // (lunging)
      else if (at) v = { on: at, k: Math.max(0, 1 - (k - 3) / 3), frame: Math.max(0, 3 - (k - 3)) }; // (a miss: back out through 3-2-1, the wrap never shown)
    } else if (w) v = { on: w, k: 1, row: 'smotherhold' };
    else if (u.wrapOn && u.relT == null) u.relT = B.t;                                             // (let go: its Release once, sliding home)
    if (!w && !down && u.relT != null && !(u.anim === 'smother' && u.smotherAt)) {
      var rf = frameAt(B, u.sheet, 'smotherrelease', u.relT), ra = D.spr.anim(u.sheet, 'smotherrelease');
      if (!ra || rf >= ra.frames) { u.relT = null; u.wrapOn = null; }
      else v = { on: unitOf(B, u.wrapOn), k: Math.max(0, 1 - rf / 2), row: 'smotherrelease', frame: rf };
    }
    u._cLook = { t: B.t, v: v };
    return v;
  };
  // where js/ui.js draws the rug: its own place, or set over onto the one it wraps (its facing's column foot on their foot), drawn after them
  C.wrapPos = function (B, u, p) {
    if (!u || !u.sheet || !p) return null;
    var v = C.look(B, u); if (!v || !v.on || !(v.k > 0)) return null;
    var wr = (D.SHEETS[u.sheet].wrap || [])[u.facing || 0]; if (!wr) return null;
    var q = D.ui.unitPos(B, v.on), dx = (q.x - (p.x + wr[0])) * v.k, dy = (q.y - (p.y + wr[1])) * v.k;
    return Object.assign({}, p, { x: Math.round(p.x + dx), y: Math.round(p.y + dy), depth: v.k >= 0.5 ? Math.max(p.depth, q.depth + 0.05) : p.depth });
  };
  // the row js/ui.js plays: the Hold while it holds (its idle, its walk, a flinch -- the Hold's silhouette kept, the hit's flash on it), the Release as it lets go,
  // the Smother's frames backed out on a miss
  C.row = function (B, u, anim, down) {
    if (down || !u || !u.sheet) return null;
    var v = C.look(B, u); if (!v) return null;
    if (v.row === 'smotherhold' && (anim === 'idle' || anim === 'walk' || anim === 'flinch' || anim === 'still')) return { anim: 'smotherhold' };
    if (v.row === 'smotherrelease' && (anim === 'idle' || anim === 'walk' || anim === 'still')) return { anim: 'smotherrelease', frame: v.frame };
    if (anim === 'smother' && v.frame != null) return { anim: 'smother', frame: v.frame };
    return null;
  };
})();
