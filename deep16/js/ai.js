/* DEEP16 — the foes (and any guest), simple and honest (spec §2): move toward the nearest hero you can reach and hit
   it; ranged foes hold at range and shoot the lowest-AC target in sight; a foe at a quarter of its HP or less breaks
   away from the nearest hero -- without Disengage, so the player's opportunity attacks get tested; a spellcaster
   throws its area at the biggest cluster. The phase spider bites and fades into the Ethereal, then steps back out of
   the rock beside the weakest hero. */
'use strict';
(function () {
  var D = window.D16, G = D.grid, RU = D.rules, FX = D.fx;
  var AI = D.ai = {};

  // "The troll", but "Willem" (a foe with a name of its own is `named`)
  function the(B, u) { return D.Battle && D.Battle.theName ? D.Battle.theName(u) : (u.named ? '' : 'The ') + B.shortName(u); } // (a name that opens with its own article -- the lake's thing -- takes no second: battle.js Battle.theName, 11-10; "The The thing in the lake turns on Barley")
  // the foes a creature knows of: those it can see (magic.js seeWhy: the light, the dark, its darkvision, the fog, the invisible)
  // and any beside it (heard, felt); a hidden one only beside it (torchdark, 09-28)
  // (a holder's turn handed over by its posture -- standing, defending: js/postures.js, 11-10 -- goes at the foes of its pool alone, u.postPool, for that turn)
  // (u.hunts, 11-14: one that goes for a quarry first while any of it is to be had -- the Snoot's glory-seekers at the other side's leaders, js/headless.js)
  function heroes(B, u) { var hs = heroesAll(B, u), pl = u.postPool; if (u.hunts) { var hq = hs.filter(u.hunts); if (hq.length) hs = hq; } return pl ? hs.filter(function (w) { return pl.indexOf(w.id) >= 0; }) : hs; }
  function heroesAll(B, u) {
    var ch = u.conds && u.conds.charmed, charmer = ch && ch.by; // (charmed: never its charmer -- SRD 5.1; Charm Person, Animal Friendship)
    // (a familiar riding its wizard is no one's target; a darkmantle riding the one it is attached to is -- battle.js mount: the class AI's foes too, tactics.js
    // foesOf, or a fight stalls on one nobody will strike, 10-01 bench)
    // (blindsight perceives without sight -- SRD 5.1 -- so a hidden one inside its reach is known to it: the bulette's tremorsense under the road found no hidden Vivian 10 ft
    // off and the Breach never ended, 10-02)
    // (bystander: one the AI never targets and that never acts -- the Halfway Inn's boys and the child on the path, js/secondact.js, 11-04; an area still catches them)
    var seen = B.units.filter(function (w) { return w.side !== u.side && !(D.engulf && D.engulf.sealedFrom(u, w)) && G.standing(w) && (!w.bystander || (w.offering && u.wantsOffering)) && !(w.riding && !w.attached) && w.id !== charmer && (((!w.conds.hidden || D.magic.inMirror(B, u, w) || (u.blindsight && G.dist(u, w) <= u.blindsight && !(u.tremor && G.aloft(w)))) && D.magic.sees(B, u, w)) || G.dist(u, w) <= 5 || (u.ironScent && G.dist(u, w) <= u.ironScent && D.monsterRules && D.monsterRules.carriesFerrous(w))); }); // (the Mirror's eye: no hiding before it) (the rust monster's Iron Scent, SRD 5.1: "can pinpoint, by scent, the location of ferrous metal within 30 feet" -- one hidden or invisible carrying it is known to it, js/monsterrules.js, 10-28)
    if (seen.length) return seen;
    // nothing seen (inside a Darkness, blinded, the dark with no darkvision): it goes by ear -- toward the nearest it knows is there,
    // and swings or shoots at the unseen (the -4, the disadvantage). Nobody stands still all fight (the raid's stall, 09-28)
    return B.units.filter(function (w) { return w.side !== u.side && !(D.engulf && D.engulf.sealedFrom(u, w)) && G.standing(w) && (!w.bystander || (w.offering && u.wantsOffering)) && !(w.riding && !w.attached) && !w.conds.hidden && w.id !== charmer; }).sort(function (a, b) { return G.dist(u, a) - G.dist(u, b); });
  }
  // the creature's own eyes from another square (the AI weighing a move)
  function eyesAt(u, x, y) { return { x: x, y: y, size: u.size || 1, darkvision: u.darkvision, blindsight: u.blindsight, blind: u.blind, truesight: u.truesight, devilSight: u.devilSight, seeInvisible: u.seeInvisible, conds: u.conds }; }
  // ------------------------------------------------------------------ HARMFUL GROUND (2026-11-18; RULED 11-16, Griz on the lanes order's 22, "price a burning square in hit
  // points, so the AI stops walking into fire, Spike Growth or Wall of Fire": "Y - more competent AI is good for benching"; the AI lane's §10, found 10-14 when the troll stood in
  // the campfire, his "he stood on the fire and took damage and stayed killable (as predicted in note to ai)"). While the AI walks a creature (B.aiMover: a foe, a guest, a hero
  // on the bench -- never a hand's own walk), G.reach (js/grid.js) asks this what the way costs it: the hit points it should lose ENTERING ground that hurts (spikes each 5 ft,
  // as the SRD has them; the rest once, on the step in) and ENDING or STARTING a turn there (`stay`), each the spell's or the fire's own dice at their mean, a save at its
  // odds and halved where the spell halves it, its resistances and immunities counted (B.typed), what it holds or fells (the tentacles, the web, the grease) at a small price.
  // Feet's worth: 2 ft a hit point, more for the frail (20/hp: a goblin's 7 makes it near 5); a way that would drop it is priced past any blow (2000) -- the one thing it will
  // not do. Priced, never barred: no way is shut, so nothing freezes, and a blow that is only to be had through the fire is still had (approach: in reach beats out of it).
  // What it can see: a blinded one weighs nothing, and a glyph (hidden) is never weighed. The seat's calls, his to overrule: every creature weighs it
  // (no Intelligence floor); Spike Growth's camouflage is not modelled (all on the field saw it laid); a flier aloft is over the ground's (oil, the campfire, spikes, webs, grease)
  AI.HARM_FT = 2; AI.HARM_FRAIL = 20; AI.HARM_LETHAL = 2000;
  function harmBuild(B, u) {
    var M = D.magic, TX = D.tactics, hz = [], pf = function (ab, dc) { return TX && dc ? TX.pFail(u, ab, dc) : 0.5; };
    // (11-18 later, his "the golem properly weighting healing squares (with a check who else has healing squares hazardous or otherwise)": a block's `absorb` -- SRD 5.1's Fire,
    // Acid and Lightning Absorption, "it takes no damage and instead regains a number of hit points equal to the ... damage dealt": the iron, clay and flesh golems, the shambling
    // mound; js/traits.js TR.absorbs -- makes that ground a GAIN, negative, no more than the hit points it lacks; and a Regeneration stopped by the type (the troll's fire and acid,
    // battle.js hurt's `burned`: no knitting at its next turn, and a drop to 0 is death) costs the knitting, its `regen`, on top)
    var absorbs = (D.FOES && D.FOES[u.kind] && D.FOES[u.kind].absorb) || u.absorb || [];
    var typed = function (n, type) { if (!(n > 0)) return 0; if (absorbs.some(function (k) { return String(type || '').indexOf(k) >= 0; })) return -Math.min(n, Math.max(0, (u.maxhp || u.hp) - u.hp)); var m = B.typed(u, n, type).n; if (u.regen > 0 && !u.burned && /fire|acid/.test(type || '')) m += u.regen; return m; };
    var dmg = function (dice, type, ab, dc, half) { var n = TX ? TX.avg(dice) : 0, p = ab ? pf(ab, dc) : 1; n = ab ? p * n + (1 - p) * (half ? n / 2 : 0) : n; return typed(n, type); };
    var held = function (ab, dc) { return u.webWalker || RU.immuneTo(u, 'restrained') ? 0 : pf(ab, dc) * ((TX ? TX.dpr(u) : 4) * 0.6 + 4); };
    var keys = function (sq) { var s = {}; sq.forEach(function (q) { s[q[0] + ',' + q[1]] = 1; }); return s; };
    var add = function (sq, enter, stay, perSq) { if (sq && (enter || stay)) hz.push({ s: keys(sq), enter: enter, stay: stay, per: !!perSq }); };
    var ground = !G.aloft(u);
    var lit = ground ? (B.oils || []).filter(function (o) { return o.lit != null; }).map(function (o) { return [o.x, o.y]; }) : []; // (the burning oil: once a turn, whatever square of it -- js/oil.js burn)
    if (lit.length) { var nO = typed((D.oil && D.oil.BURN) || 5, 'fire'); add(lit, nO, nO); }
    if (ground && (G.map.campfires || []).length) { var nC = typed(3.5, 'fire'); add(G.map.campfires, nC, nC); }
    (B.grounds || []).forEach(function (g) {
      if (g.kind === 'spikes' && ground && (!M.spikesKnown || M.spikesKnown(B, g, u))) add(g.sq, typed(5, 'piercing'), 0, true); // (camouflaged: only one that knows them -- js/grimoire.js M.spikesKnown, 11-18 later)
      else if (g.kind === 'insects') { var nI = dmg(g.dice || '4d10', 'piercing', 'con', g.dc, true); add(g.sq, nI, nI); }
      else if (g.kind === 'tentacles') { var nT = dmg('3d6', 'bludgeoning', 'dex', g.dc, false) + held('dex', g.dc); add(g.sq, nT, nT); }
      else if (g.kind === 'grease' && ground && !u.noProne && !RU.immuneTo(u, 'prone')) add(g.sq, pf('dex', g.dc) * 3, 0);
    });
    (B.darks || []).forEach(function (d) { if (d.kind === 'kill') { var nK = dmg(d.dice || '5d8', 'poison', 'con', d.dc, true); add(d.sq, nK, nK); } });
    (B.zones || []).forEach(function (z) {
      if (z.id === 'moonbeam' && M.zoneSq) { var nM = dmg(z.dice, z.type || 'radiant', 'con', z.dc, true); add(M.zoneSq(z), nM, nM); }
      else if (z.id === 'flamingsphere') { var nF = dmg(z.dice, 'fire', 'dex', z.dc, true); add(G.sphere(z.x, z.y, 5), 0, nF); } // (a turn's end within 5 ft: its whole 3x3)
    });
    (B.walls || []).forEach(function (w) {
      if (w.kind === 'fire') { var nW = typed(TX ? TX.avg(w.burn) : 0, 'fire'), band = Object.keys(w.band || {}).map(function (k) { return k.split(',').map(Number); }); add(w.sq, nW, nW); add(band, 0, nW); }
      else if (w.kind === 'thorns') { var nH = dmg(w.rake, 'slashing', 'dex', w.dc, true); add(w.sq, nH, nH); }
    });
    if (ground) (B.webs || []).forEach(function (wb) { if (wb.dc && !(u.turn && u.turn.webSaved)) add(wb.sq, held('dex', wb.dc), held('dex', wb.dc)); });
    var aur = (B.auras || []).map(function (a) { var c = B.units.filter(function (w) { return w.id === a.by; })[0]; return c && G.hostile(c, u) && !c.dead ? { c: c, r: a.r, n: dmg(a.dice, a.type || 'radiant', 'wis', a.dc, true) } : null; }).filter(Boolean);
    if (!hz.length && !aur.length) return null;
    var within = function (h, x, y) { var f = G.foot(u, x, y); for (var i = 0; i < f.length; i++) if (h.s[f[i][0] + ',' + f[i][1]]) return true; return false; };
    var inAura = function (a, x, y) { return G.dist(u, a.c, x, y) <= a.r; };
    var hpU = Math.max(1, u.hp), k = AI.HARM_FT * Math.max(1, AI.HARM_FRAIL / hpU);
    return {
      enter: function (x0, y0, x1, y1) { var n = 0; hz.forEach(function (h) { if (h.enter > 0 && within(h, x1, y1) && (h.per || !within(h, x0, y0))) n += h.enter; }); aur.forEach(function (a) { if (a.n > 0 && inAura(a, x1, y1) && !inAura(a, x0, y0)) n += a.n; }); return n; }, // (a healing step is not priced as a gain on the way: the way's price never falls; ending there is -- `stay`)
      stayHp: function (x, y) { var n = 0; hz.forEach(function (h) { if (h.stay && within(h, x, y)) n += h.stay; }); aur.forEach(function (a) { if (inAura(a, x, y)) n += a.n; }); return n; },
      stay: function (x, y, hp0) { var n = this.stayHp(x, y); return n < 0 ? n * k : n ? this.price(hp0 + n) - this.price(hp0) : 0; }, // (n < 0: ground that heals it -- a gain, at the feet's rate)
      price: function (hp) { return hp > 0 ? hp * k + (hp >= hpU ? AI.HARM_LETHAL : 0) : 0; }
    };
  }
  // THE MINDLESS (11-18 later, his "I was thinking undead and constructs as potential mindless that wouldn't weigh the terrain", then "go"; the seat's line, his to overrule:
  // undead and constructs of Intelligence 3 or less -- the zombie, the animated objects, the clay golem -- and not the skeleton (6), the vampire, the lich, the shield guardian):
  // they walk where they are walking. Beasts weigh it (Intelligence 2 shies from fire)
  AI.mindless = function (u) { var t = u.type || (D.FOES && D.FOES[u.kind] && D.FOES[u.kind].type) || ''; return /^(undead|construct)/.test(t) && ((u.abil && u.abil.int) || 10) <= 3; };
  G.harmFor = function (u) { var B = D.battle; if (!B || B.aiMover !== u || !u.conds || u.conds.blinded || u.ethereal || AI.mindless(u)) return null; return harmBuild(B, u); };
  AI.harmFor = harmBuild; // (dev/bench16.js mode=harm1118)
  // the square to walk to: in reach of the target for least movement, else as close as the move allows
  // (and for the least harm: what the way in costs it, `pen`, and what ending there would, `stay` -- G.reach, harmful ground above; 0 with none about. In feet, as `cost` is,
  // where the blow is to be had: the blow is the cause. Out of reach the score runs 10 a foot of distance still to go, and the harm is weighed at 10 a foot there too -- and
  // while a way with no harm in it still brings it nearer, a harmed one is never taken only to be nearer (500 on it); walled in by the fire, it comes on through, priced)
  function approach(u, tgt, rm, reach) {
    var best = null, bs = Infinity, rr = reach || G.reachOf(u), d0 = G.dist(u, tgt), dry = false;
    Object.keys(rm).forEach(function (k) { var e = rm[k]; if (e.pen != null && e.stand && !e.pen && !(e.stay > 0) && G.dist(u, tgt, e.x, e.y) < d0) dry = true; });
    Object.keys(rm).forEach(function (k) {
      var e = rm[k];
      if (!e.stand) return;
      var d = G.dist(u, tgt, e.x, e.y), inR = d <= rr, hp = (e.pen || 0) + (e.stay || 0), s = (inR ? 0 : 1000 + d * 10) + e.cost + (inR ? hp : hp * 10 + (dry && hp > 0 ? 500 : 0));
      if (s < bs) { bs = s; best = e; }
    });
    // nothing this turn's move reaches is in reach of the target, on a map with a high face (10-04, the Edifice: the AI stood at the foot of a 45 ft face, nearest the one it hunts, and
    // the stair round the east end was never "closer"): the way is the cheapest whole route to any square in reach of it, walked as far as the move allows
    // (a single step the move cannot pay but a Dash would -- a climber's 45 ft face -- is on the route while the action is free: the brute dashes toward the foot and up it next turn, or this one)
    if (bs >= 1000 && G.tall && G.tall() && !u.flies) {
      var far = G.reach(u, 600, { noRope: true, maxStep: (u.speed || 30) * (u.turn && u.turn.action > 0 && !u.conds.restrained ? 2 : 1) }), goal = null, gc = Infinity, rch = reach || G.reachOf(u);
      Object.keys(far).forEach(function (k) { var f = far[k]; if (f.stand && f.cost < gc && G.dist(u, tgt, f.x, f.y) <= rch) { gc = f.cost; goal = f; } });
      var route = goal && G.path(far, goal.x, goal.y);
      if (route) for (var ri = route.length - 1; ri >= 0; ri--) { var re = rm[route[ri][0] + ',' + route[ri][1]]; if (re && re.stand) return re; }
    }
    return best;
  }
  function* walkTo(B, u, e, o) {
    if (!e || (e.x === u.x && e.y === u.y)) return;
    var rm = G.reach(u, u.turn.move, o), path = G.path(rm, e.x, e.y);
    if (path && path.length) yield* B.moveAlong(u, path, { spend: true, noOA: o && o.ghost });
  }

  // the end of a turn comes however the turn went (11-03): one lost -- surprised, held, stunned, banished, a Command obeyed, a light-hater recoiling -- ends as surely as one played,
  // and what lasts "until the end of its next turn" is swept then. Till now a turn that returned early never reached the sweep: Lymen stayed frightened of the deep gallery's
  // cloaker two rounds past its Moan (his 11-01 play record)
  AI.TURN_OVER = { turnOver: true }; // (thrown by battle.js Battle.overStop: the fight over in the middle of this one's move -- its turn ends there, 11-07)
  AI.turn = function* (B, u) {
    var mover0 = B.aiMover; B.aiMover = u;
    try { yield* turnOf(B, u); }
    catch (eT) { if (eT !== AI.TURN_OVER) throw eT; }
    finally {
      B.aiMover = mover0;
      delete u.postPool; // (a posture's pool is for its own turn: js/postures.js)
      // a Slam's stun and a Moan's fright last till the end of the foe's next turn
      // (a stun laid with no `fresh` is not this sweep's: a spell's -- Power Word Stun, Divine Word, Symbol -- holds by its own rule, the save at the
      // end of the stunned one's turns, and a monk's Stunning Strike by its own clock, js/features.js; 09-30)
      // (not the fright of the turned -- a prayer's, a minute by the turned one's own clock, js/features.js F.setTurned. NOTE, 09-30, not touched: Fear's and
      // the Killer's fright is swept here too when an AI caster ends its turn, so `feared` stays and `frightened` does not, and M.mustFlee is false)
      B.units.forEach(function (w) { ['stunned', 'frightened'].forEach(function (c) { var s = w.conds[c]; if (s && s.by === u.id && !(c === 'stunned' && s.fresh === undefined) && !(c === 'frightened' && (w.conds.turned || (w.conds.feared && w.conds.feared.by === u.id) || (w.conds.killer && w.conds.killer.by === u.id) || s.gobble))) { if (s.fresh) s.fresh = false; else delete w.conds[c]; } }); }); // (s.gobble: the Gallows Gobbler's fright holds its minute, a save at each of the frightened one's turn ends -- js/feast.js, 11-26) // (a spell's fright -- Fear, Phantasmal Killer, Weird -- holds as long as the spell: RULED 09-30, Griz: "yes", it bites)
      // the cloaker's duplicates, gone if it or a light moved it into bright light this turn (SRD 5.1 Phantasms, 11-03: magic.js M.dupesLit)
      if (D.magic.dupesLit) B.units.forEach(function (w) { D.magic.dupesLit(B, w); });
    }
  };
  var turnOf = function* (B, u) {
    var wasStill = !u.acted && !u.woken; // (the roper's False Appearance: a stalagmite till its first turn or a wound -- js/ui.js)
    RU.startTurn(u);
    if (B.reloadAtStart) B.reloadAtStart(u); // (the off hand drawn again by this turn's free draw: battle.js, the throw 11-11)
    // the cloaker's Moan has no recharge (SRD 5.1, 11-03): its action at will, `ready` again as each of its turns begins -- the mark the darkness's cutscene reads, so the round
    // it moaned on its own turn the darts bring no second Moan (magic.js)
    if (u.moan && u.moan.recharge == null) u.moan.ready = true;
    if (u.dead) return;
    delete u.caughtR1; if (u.conds.surprised) u.caughtR1 = true; // (caught unaware at the fight's start: Surprise Attack reads it the rest of round 1 -- battle.js Battle.caught, 11-10)
    if (u.conds.surprised && D.features && D.features.feral && (yield* D.features.feral(B, u))) delete u.conds.surprised; // (Feral Instinct, js/features.js: he rages, and acts)
    if (u.conds.surprised) { delete u.conds.surprised; B.card(['{g}' + (u.side === 'foe' ? the(B, u) : u.name) + ' is caught unaware: no turn this round.{/}']); yield 30; return; }
    if (u.conds.recoiling) { delete u.conds.recoiling; B.card(['{g}' + the(B, u) + ' recoils from the light, shrinking up away from it: no turn.{/}']); yield 30; return; }
    // a troll down at 0 (battle.js hurt, u.regenDown): its turn starts it knitting -- up at its regeneration, still prone (it stands for half its move) -- or, if it burned since
    // its last turn, it does not, and it dies there (SRD 5.1 Regeneration; 10-05, Griz: "i think the regen is there it's just turning off when they die")
    if (u.regenDown && !u.dead) {
      delete u.regenDown;
      if (u.burned) { u.burned = false; u.dead = true; u.deadT = B.t; D.sfx('die'); B.card(['{y}' + the(B, u, true) + ' does not knit: it burned. It is dead.{/}'], 300); yield 30; return; }
      B.heal(u, u.regen);
      if (!(u.hp > 0)) { u.dead = true; u.deadT = B.t; D.sfx('die'); B.card(['{y}' + the(B, u) + ' cannot knit: it is dead.{/}'], 300); yield 30; return; } // (no healing on it -- Chill Touch: it did not regenerate)
      u.anim = 'idle'; u.animT = B.t; u.knit = { t0: B.t }; FX.sparkle(u, 'moss', 14); // (u.knit: it lies as it fell while its wounds close, and gets up through its death row played back -- js/looks.js LK.knit, 10-08)
      B.card(['{r}' + the(B, u, true) + '{/} knits back together and stirs.  +' + u.regen + '  {g}(fire or acid keeps a troll down){/}'], 300); yield Math.max(30, D.looks && D.looks.KNIT || 0);
    }
    // a troll standing and hurt: its 10 back at the start of its turn too (SRD 5.1 Regeneration: "at the start of its turn"), unless fire or acid found it since the start of
    // its last. It knit in the middle of its turn, after its walk, till 10-06 (Griz: "2 - yes"): one that walked through burning oil missed that turn's knit and had the next
    else if (u.regen > 0 && u.hp > 0 && u.hp < u.maxhp) {
      if (u.burned) { B.card(['{g}' + u.name + ' does not knit: it burned.{/}']); yield 16; }
      else { B.heal(u, u.regen); B.card(['{r}' + u.name + '{/} knits back together.  +' + u.regen]); yield 20; }
    }
    u.burned = false; // (read here, at the start: fire or acid from now on -- its own turn too -- stops the next one)
    if (u.hp <= 0) { B.card(['{g}' + u.name + ' is down.{/}']); yield 30; return; }
    // flat and able: up first, half the speed (SRD 5.1), whether or not it walks after -- the walk stood it for the same cost, but a foe with its target already in reach never walked,
    // so it never stood, and fought prone all fight at disadvantage (10-05, Griz: "why trolls like fighting prone so much instead of standing when they aren't moving anywhere?" -- on the
    // fix, "seems like correct strategy in most cases"). A knitted troll stands here too; one hanging, held or restrained cannot (rules.js RU.canRise)
    if (u.conds.prone && RU.canRise(u) && u.turn && u.turn.move >= RU.riseCost(u) && !(u.hang && G.hanging(u))) {
      RU.rise(B, u);
      if (u.knit && D.looks) { yield D.looks.knitRise(u); delete u.knit; } // (a knitted troll up off the ground before it walks: its death row played back -- js/looks.js, 10-08)
    }
    // charmed by a harpy's Luring Song (js/monsterrules.js, 10-28): incapacitated, the turn is the walk to her and the save at its end
    if (D.monsterRules && D.monsterRules.lured(B, u) && (yield* D.monsterRules.luredTurn(B, u))) { D.magic.endTurn(B, u); u.anim = 'idle'; return; }
    if (!RU.canAct(u) && !u.ethereal) { B.card(['{g}' + (u.side === 'foe' ? the(B, u) : u.name) + (u.conds.asleep ? ' sleeps.' : u.conds.paralyzed ? ' is held fast.' : u.conds.stunned ? ' is stunned.' : ' cannot act.') + '{/}']); yield 30; D.magic.endTurn(B, u); return; }
    if (!u.ethereal || u.under) B.focus(u); // (a burrower under the ground: the camera on its mound)
    if (u.grimRuns && D.generalCut) { yield* D.generalCut.run(B, u); D.magic.endTurn(B, u); u.anim = 'idle'; return; } // (the General down, his grimlocks run: js/generalcut.js, 12-22)
    // (a sheet's REAR BACK -- the pegasus's, the art desk's 11-16 redraw: Griz, asked where it plays, "first sees the party". The first of its turns that it sees one
    // of the other side, it rears once, on the ground, before anything else -- a look, no action spent; first sighted while aloft it does not, the rear being a
    // standing pose. u.reared marks the first sight either way, so it never rears again in that fight)
    if (!u.reared && D.spr.anim(u.sheet, 'rearback') && B.units.some(function (w) { return w !== u && G.hostile(u, w) && G.standing(w) && !w.object && !w.conds.hidden && D.magic.sees(B, u, w); })) {
      u.reared = true;
      if (!G.aloft(u) && !u.conds.prone) { u.anim = 'rearback'; u.animT = B.t; yield D.spr.duration(u.sheet, 'rearback'); u.anim = 'idle'; u.animT = B.t; }
    }
    // clinging to a face part way up (a slow climb speed: battle.js moveAlong, 10-04 night): the climb goes on before anything else; still on the face after, the turn is spent
    // ... unless it hunts climbers and one of ours still hangs within a column of it (the Skylights' spiders; 10-05 night, Griz: "get the spiders wall-crawling climbers (particularly
    // webbed ones)"): it holds the face and moves along it to their height instead (alongFace), and the turn goes on from there -- the bite
    var preyH = u.hang && u.hang.face && G.hanging(u) && u.huntsClimbers && u.climbs ? prey(B, u, true) : null;
    var wallS = !preyH ? wallBiteSq(B, u) : null; // (a spider on a face with no one in its reach: along the face to bite, before it climbs on -- 12-09, his "yes to the 1-3 spider leans")
    if (preyH) { yield* alongFace(B, u, preyH); if (u.dead || u.hp <= 0) return; }
    else if (wallS) { if (!wallS.stay) yield* B.faceWalk(u, wallS.fr, wallS.x, wallS.y); if (u.dead || u.hp <= 0) return; }
    // (the climb on only where its body may stand: its face square, else one beside it at the lip it can stand on -- else it hangs where it is, the turn spent. 10-05 night, his play: Barley on
    // the lip square over Steinarr's climb, and Steinarr stepped onto it anyway, his body over Barley's -- moveAlong takes the square it is handed. Griz: "i think the people on the ledge
    // successfully block Steinerrs climb"; SRD 5.1: you may move through a hostile creature's space two sizes from yours, but not end your move in it)
    // (blocked, the SRD's Shove at the one in its way, an attack of its Attack action each -- 10-05 night, Griz: "yeah, give him shove then. little men not block giants way!": shoveOff;
    // the square cleared, the climb on, and what is left of the Attack action after it -- afterShove, from the brute)
    // (and a clinger keeps its action -- 10-05 night, Griz: "we let people attack from climbing but not the boss?": the climb is its move, and the turn goes on from the face, as a hero's on
    // a rope does -- its blows at whoever is in its reach; no throw from the face. Before, the turn ended on the face)
    // (PERCHED, 12-10, the seat wallmap-1210 -- a map's `perches`, battle.js: one that started the fight on a face holds it, the turn spent watching, while no one of the other
    // side has come within 15 ft of it; with one that near it gives them two of its turns to come under the wall (the walk along the face and the bite from it are wallBiteSq's,
    // above), then goes for them as any clinger does. A blow that hurts it ends the wait at once. Before, a clinger with no one in its reach climbed on over the lip at its first
    // turn -- the card seat of 12-09 watched all four of the held card leave the Climbing Floor's faces so)
    // (12-21, the seat ai-1221: only an UNSEEN one holds; one a hero sees acts that turn, and one with a web to throw throws it from the wall -- perchTurn)
    else if (u.perched && u.hang && u.hang.face && G.hanging(u) && !u.hang.down && (yield* perchTurn(B, u))) return;
    else if (u.hang && u.hang.face && G.hanging(u)) {
      // (DOWN THE FACE IT HANGS ON, 12-21, the seat ai-1221 -- his ear file of 12-20 on the card eyes-crawl-hold-1219: "they climb up to the top and then climb down, it's weird".
      // It climbed on over the lip wherever its prey was, and then down the other side of the same wall; now it goes the way its road to the prey goes -- clingWay, below)
      if (u.hang.down || clingWay(B, u) === 'down') yield* climbRest(B, u);
      else {
        var onSq = climbOnSq(u), nAtk = routineOf(u).length;
        while (!onSq && u.turn.action && (u.turn.shoves || 0) < nAtk) { var blk = blockerOf(B, u); if (!blk) break; yield* shoveOff(B, u, blk); if (u.dead || u.hp <= 0) return; onSq = climbOnSq(u); }
        if (onSq) yield* B.moveAlong(u, [onSq], { spend: true });
        else if (!u.turn.shoves) { B.card(['{r}' + the(B, u) + '{/} clings below the lip: someone stands where it would climb on.'], 200); yield 12; }
      }
      if (u.dead || u.hp <= 0) return;
    } // (down: the rest of the way down, ai.js climbRest -- 10-05 night)
    // the clacker strikes its hooks together as its turn begins, the clacking that is their speech (10-01, Griz's sheet's CLACK row;
    // data/foes.js clacker): the row plays once (js/ui.js), a clack on each strike, then the turn
    if (u.kind && D.FOES[u.kind] && D.FOES[u.kind].clacks && !u.conds.banished) {
      u.anim = 'clack'; u.animT = B.t; yield 12; D.sfx('clack'); yield 12; D.sfx('clack'); yield 12; u.anim = 'idle';
    }
    // the roper stood as a stalagmite (its Still row) till now: its Reveal plays first -- the eye opens, the tendrils come out of it --
    // then it acts (10-01e, the Blender roper; SRD 5.1 False Appearance: indistinguishable from a cave formation while motionless)
    if (wasStill && D.spr.anim(u.sheet, 'still') && D.spr.anim(u.sheet, 'reveal') && !u.conds.banished) {
      u.anim = 'reveal'; u.animT = B.t; yield D.spr.duration(u.sheet, 'reveal') + 4; u.anim = 'idle';
    }
    // banished, or sealed in a sphere (js/grimoire.js): no turn here
    if (u.conds.banished) { B.card(['{g}' + (u.side === 'foe' ? the(B, u) : u.name) + ' is not here.{/}'], 160); yield 16; D.magic.endTurn(B, u); u.anim = 'idle'; return; }
    // confused (Confusion): the d10 may take the turn
    if (u.conds.confused && D.magic.confusedTurn && (yield* D.magic.confusedTurn(B, u))) { D.magic.endTurn(B, u); u.anim = 'idle'; return; }
    // dominated (an MPMon's Baleful Gaze, js/mpmon.js): the turn is the gaze's -- at the nearest of its own side it can reach
    if (u.conds.dominated && D.mpmon && (yield* D.mpmon.dominatedTurn(B, u))) { D.magic.endTurn(B, u); u.anim = 'idle'; return; }
    // a word of Command it must obey (js/grimoire.js): halted, grovelling, or away from the one who spoke, and nothing more
    if (u.turn.lost) { if (u.turn.fleeFrom) yield* D.magic.flee(B, u); yield 20; D.magic.endTurn(B, u); u.anim = 'idle'; return; }
    // the party leaving (10-13, his: the guests go "When the first party member escapes"): one of ours run by the AI, not one of the four, follows the first out -- js/tactics.js TX.retreatTurn
    if (B.retreat && !(B.fight && B.fight.oneLeavesAll) && u.side === 'party' && !D.Battle.isHero(u) && !u.summon && !u.familiar && !u.object && D.tactics.retreatTurn) { yield* D.tactics.retreatTurn(B, u); if (!u.left) D.magic.endTurn(B, u); u.anim = 'idle'; return; }
    // Fear's run (js/grimoire.js): any creature under it Dashes away from the one it fears
    if (D.magic.mustFlee && D.magic.mustFlee(u) && !u.classAI && (yield* D.tactics.fleeFear(B, u))) { D.magic.endTurn(B, u); u.anim = 'idle'; return; } // (cornered: it fights after all, js/tactics.js TX.cornered)
    if (u.conds.restrained && !u.conds.restrained.pin && u.conds.restrained.kind !== 'stone' && !(u.conds.restrained.ice && D.keeper)) { // (not the Keeper's ice: it breaks out in js/keeper.js, a bonus action and then its action) a web: tear at it first. A grip -- the class AI weighs the escape, cutting the roper's tendril, or fighting from where it is (js/tactics.js freeHow, 10-02)
      var how = u.classAI && D.tactics && D.tactics.freeHow ? D.tactics.freeHow(B, u) : 'escape';
      if (how === 'escape') yield* D.magic.breakFree(B, u); else if (how === 'strike') yield* D.tactics.strikeHeld(B, u);
    }
    // held by a hero's grapple (10-15, SRD 5.1: "A grappled creature can use its action to escape"): it fights from where it is while a foe stands in its reach besides the one
    // holding it, or while there is no one else it could reach once free; with another of the party in reach of its walk and not of its arm, it spends its action on the escape
    // pinned (Grappler: restrained with the grapple): it always tries the escape -- the grapple's contest ends the pin with it
    if (u.conds.grappled && u.turn.action && u.conds.restrained && u.conds.restrained.pin) yield* escapeGrip(B, u);
    else if (u.conds.grappled && u.turn.action && !u.conds.restrained) {
      var gH = u.conds.grappled.by, hsH = heroes(B, u).filter(function (w) { return G.standing(w) && w.id !== gH; }), armH = G.reachOf(u), walkH = (u.speed || 30) + armH;
      if (!hsH.some(function (w) { return G.dist(u, w) <= armH; }) && hsH.some(function (w) { return G.dist(u, w) <= walkH; })) yield* escapeGrip(B, u);
    }
    // a darkmantle over its head (attached and blinding: battle.js mount): it pulls it off first -- an action, a DC 13 STR check (SRD 5.1; PULL IT OFF)
    var onMe = D.Battle.riderOn(u, u, B.units);
    if (onMe && u.turn.action && !u.conds.restrained && u.conds.blinded && u.conds.blinded.by === onMe.id) yield* B.exec(u, { do: 'detach', target: onMe });
    // the wagon yard: once Willem has been hit at the traces, in the 8-bit game's yard (runWhenHurt) each of the pair runs from its
    // own next move (battle.js startRun); on the ladder, where nobody runs, he lets the traces go and turns to fight
    // THE ONE AT THE BUCKLES RUNS WHEN THE OTHER FALLS (RULED 11-24, his "willem should probably start running if amara falls while he's playing with the buckle, discuss 50/50
    // roll of which villain fiddles with the buckle", then "go ahead with the 50/50" -- js/inn.js In.buckleBy): still at the traces with the other of the pair down (not away),
    // it breaks for the road from this turn, on foot (battle.js startRun)
    var mateT = u.traces && u.side === 'foe' && B.fight && B.fight.runWhenHurt && !u.flees && u.mate;
    if (mateT && (mateT.hp <= 0 || mateT.dead) && !mateT.fled && D.FOES[u.kind] && D.FOES[u.kind].flees) {
      B.card(['{r}' + B.shortName(u) + ' sees ' + B.shortName(mateT) + ' go down.{/}'], 300); yield 30; B.startRun(u); yield 30;
    }
    if (B.hitAtTraces && u.side === 'foe') {
      if (B.fight.runWhenHurt && !u.flees && D.FOES[u.kind] && D.FOES[u.kind].flees) { B.startRun(u); yield 30; }
      else if (u.traces) { u.traces = false; B.card(['{r}' + u.name + ' lets go of the traces{/} and turns on you.'], 360); yield 30; }
    }
    // THE POSTURES (the Pocket DM's runes, js/postures.js, 11-10): one the DM laid standing, in ambush, on patrol or defending takes its turn by its posture first -- ahead of the
    // brute and the class turn alike, so neither's hunt on hearing nor its Search pulls it off its post. Handed over (a foe in its reach, its shot or near its ward; the ambush
    // sprung, the patrol broken), the turn below goes on as ever -- a holder's at its pool alone (heroes, above), its moves held to its ground (the leash on G.reach)
    if (u.post && D.postures && (yield* D.postures.turn(B, u))) { D.magic.endTurn(B, u); if (!u.conds.hidden) u.anim = 'idle'; return; }
    // the bestiary's own turn-taking (js/traits.js): the broodmother in the rock
    var handled = u.side === 'foe' && D.traits && D.traits.turn ? yield* D.traits.turn(B, u) : false;
    if (handled) { D.magic.endTurn(B, u); u.anim = 'idle'; return; }
    if (D.features && D.features.aiWagonDrill && !u.classAI && (yield* D.features.aiWagonDrill(B, u))) { D.magic.endTurn(B, u); u.anim = 'idle'; return; } // (WAGON DRILL, the Dominion's draggers: the hook on a net, the net at one prone, the knock-down -- js/features.js THE HOOK'S HOLD, 11-26; the downed first from 11-25 to then)
    if (D.features && D.features.aiWall && !u.classAI) yield* D.features.aiWall(B, u); // (a trained shield-bearer's wall: set, push, leave -- Soldiering, js/features.js, 11-20; a class NPC's runs in TX.FIRST)
    if (D.aidark) yield* D.aidark.first(B, u); // (the AI's own light, 11-13: put out when it wants the dark, struck -- the action -- when the dark is one-sided against it; js/aidark.js)
    if (u.traces) yield* traces(B, u);
    else if (u.familiar && D.familiar) yield* D.familiar.turn(B, u); // a wizard's familiar: Help, and the owl flies back out (js/familiar.js)
    else if (u.script && D.scripts && D.scripts[u.script]) yield* D.scripts[u.script](B, u); // a named NPC's own turn (js/pyro.js: Pyro's measure, 09-30)
    else if ((u.summon || u.dominated || u.loose || u.ally || u.sideBlock) && !u.classAI) yield* brute(B, u); /* (sideBlock: a bestiary block seated on the party's squares by the class floor's &side= -- js/battle.js, 12-02: the brute, as a foe of its kind; till then the guest's turn walked it up and it never swung) */ // (an ally a fight lent -- the Hex's men, the garrison in the Skylights, 10-05: the brute, as a summon) // a summoned creature, or a beast dominated for its caster (js/grimoire.js) (js/grimoire.js summonSpell): it fights for its caster's side, as if commanded (RULED 09-30)
    else if (u.classAI && D.tactics) yield* D.tactics.turn(B, u); // a class NPC (js/classes.js), or a hero on the bench: the class's own tactics (js/tactics.js)
    else if (u.kind === 'phasespider') yield* spider(B, u);
    else if (u.kind === 'keeper' && u.side === 'foe' && D.keeper) yield* D.keeper.turn(B, u); // (the Keeper of the Flooded Stair: the Slam, the Wave, the deep, the Ice Wall -- js/keeper.js, 10-03)
    else if (u.burrow && u.side === 'foe' && D.FOES[u.kind] && D.FOES[u.kind].shark) yield* shark(B, u); // (the bulette since 12-08: under, up, the leap on the clump, the bite, under again -- shark below)
    else if (u.burrow && u.side === 'foe') yield* burrower(B, u); // (the bulette: under the ground and up beside you, 10-01d; the ankheg, the xorn, the earth elemental since)
    else if (u.kind === 'drow') yield* drow(B, u);
    else if (u.kind === 'drider') yield* drider(B, u);
    else if (u.weave) yield* weaver(B, u);
    else if (D.seep && D.seep.toys && D.seep.toys(B, u)) yield* D.seep.toyTurn(B, u); // (a pack of mirror hyenas not all fed: they shove, and bite nobody -- js/seep.js THE MIRROR HYENA FEEDS ON FEAR, 11-14)
    else if (D.seep && D.seep.wispy(u)) yield* D.seep.turn(B, u); // (the will-o'-wisp and its mirror: Consume Life or Consume Magic, the Shock, the fade, its light -- js/seep.js, 11-13)
    else if (u.side === 'foe' && u.flies && D.flightAI && D.flightAI.on(B.fight)) yield* D.flightAI.foeTurn(B, u); // (wings in a fight whose fliers fly: it keeps to the air -- js/flight-ai.js, 10-08)
    else if (u.side === 'foe') yield* brute(B, u);
    else yield* guest(B, u);
    if (u.post && D.postures && !u.dead && u.hp > 0) yield* D.postures.after(B, u); // (a holder's handed-over turn with the action unspent: the Ready -- js/postures.js)
    if (D.aidark && !u.dead && u.hp > 0) yield* D.aidark.after(B, u); // (a light burning on the floor beside one that wants the dark: stamped out -- js/aidark.js, 11-13)
    if (u.side === 'foe' && D.traits && D.traits.after) yield* D.traits.after(B, u); // (the gnoll's Rampage, the goblin's Nimble Escape)
    if (u.incorporeal && D.seep && D.seep.endTurn(B, u)) yield 24; // (Incorporeal Movement: 1d10 force for a turn ended inside an object -- js/seep.js, 11-13)
    if (u.side === 'foe' && B.fight && B.fight.whistler === u.id && !u.whistled) yield* whistle(B, u); // (the Skylights: Hallvör's call, the turn she first stands on the roof)
    // (the sweep of what it laid till the end of its next turn: AI.turn's `finally`, above -- however the turn ended)
    D.magic.endTurn(B, u);
    u.anim = 'idle';
    yield 16;
  };

  // ------------------------------------------------------------------ Willem at the team's heads (the 8-bit wagon yard, a foe placed with
  // `traces`; Griz 09-27): each turn his action goes on the harness -- no step, no blow -- until a blow lands on him
  // (battle.js hurt: fight.runWhenHurt; the pair run from their next moves). He gets nowhere: nothing comes loose, the horses
  // stay hitched and the wagon stays put (Griz: they are out of the script's escape), so no line says otherwise
  var FUMBLE = ['fumbles at the traces with shaking hands.', 'drops a buckle in the dark and gropes for it.',
    'cannot find the strap end in the dark.', 'yanks at a buckle. It will not give.', 'curses the harness. Nothing comes loose.'];
  // THE TRACES COME LOOSE (RULED 11-04, the Halfway Inn lane's 11-04 §1, Griz: "Go with your leans on the pursuit, horses or not the 'catch' is on the Gulch roam, with
  // horses losing them there is losing them"): a fight's `loosen` -- three turns at the harness with no blow on him, and the team is loose: the greys go with them, the pair
  // mounted (SRD 5.1 Draft Horse, speed 40) break for the road, and the battle's `teamLoose` (and a floor's own copy of the fight, `loose`) says so to what comes after
  // (deep16/js/inn.js: the catch on the Gulch roam)
  var HORSE = 40;
  function* traces(B, u) {
    u.turn.action = 0; u.turn.move = 0; u.turn.bonus = 0;
    var n = u.fumbles = (u.fumbles || 0) + 1;
    var team = B.riders.filter(function (r) { return r.team; }).sort(function (a, b) { return Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y); })[0];
    if (team) u.facing = B.faceTo(u, { x: team.x, y: team.y, size: 1 }); // (turned to the horses, his back to the fight)
    if (B.fight && B.fight.loosen && n >= B.fight.loosen && !B.hitAtTraces) {
      u.traces = false; B.teamLoose = true; if (B.o && B.o.fightDef) B.o.fightDef.loose = true; // (on the battle, and on a floor's own copy of the fight -- never the shared def in data/fights.js)
      D.Battle.teamAway(B); // (the team off the picture and its squares given back: the pair on the greys are 2x2 -- js/battle.js, 11-05)
      B.units.forEach(function (v) { if (v.side === 'foe' && v.hp > 0 && D.FOES[v.kind] && D.FOES[v.kind].flees && !v.flees) { v.flees = true; D.Battle.mountUp(B, v, HORSE); /* (on the greys: its mounted sheet and the horse's Large space -- js/battle.js Battle.mountUp, 11-05) */ } });
      D.sfx('run');
      B.card(['{r}' + u.name + ' gets the team loose.{/}  "Up! Up!"  The pair are on the greys and going for the road.'], 400);
      yield 40; return;
    }
    // (11-21, the reader of his 11-20 record: "Willem Glass drops a buckle in the dark" with no darkness up -- the two lines that say "in the dark" only where his square is dark)
    var darkF = !!(D.light && D.light.levelAt && D.light.levelAt(B, u.x, u.y) === 0), fl = FUMBLE[(n - 1) % FUMBLE.length];
    if (!darkF) fl = fl.replace(' in the dark and gropes for it', ' and gropes for it').replace(' in the dark', '');
    B.card(['{o}' + u.name + '{/} ' + fl + '  {g}(his action: the harness){/}']);
    yield 40;
  }

  // ------------------------------------------------------------------ the phase spider
  function* spider(B, u) {
    var T = u.turn, bite = u.attacks.bite, hs = heroes(B, u);
    if (!hs.length) return;
    if (u.ethereal) {
      // unseen, it walks the Ethereal to the weakest, and steps out of the rock at their side (a bonus action)
      var byWeak = hs.slice().sort(function (a, b) { return a.hp / a.maxhp - b.hp / b.maxhp; }), tgt = byWeak[0];
      var rm = G.reach(u, T.move, { ghost: true }), best = null, bs = Infinity;
      var sqFor = function (w) { var b0 = null, s0 = Infinity; Object.keys(rm).forEach(function (k) {
        var e = rm[k];
        if (!G.canStand(u, e.x, e.y)) return; // must come out where there's room
        var d = G.dist(u, w, e.x, e.y), s = (d <= 5 ? 0 : 1000 + d * 10) + e.cost;
        if (s < s0) { s0 = s; b0 = e; }
      }); return { e: b0, s: s0 }; };
      // the weakest it can come out beside this turn (11-14); none -- the weakest's way, unseen
      for (var wi = 0; wi < byWeak.length; wi++) { var o = sqFor(byWeak[wi]); if (o.e && o.s < 1000) { tgt = byWeak[wi]; best = o.e; bs = o.s; break; } }
      if (!best) best = sqFor(tgt).e;
      if (best) { u.x = best.x; u.y = best.y; T.move -= best.cost; }
      // not beside the one it hunts by the end of the walk: it stays in the Ethereal and comes on next turn (11-14, the Game Show lane's head 3; Griz, 10-15, on the east
      // cavern: "They phase in near no-one and say that they're near a character" -- it stepped out wherever its walk ended, 40 ft off, "near" her. SRD 5.1's Ethereal Jaunt
      // is the spider's to take or not, a bonus action either way)
      if (G.dist(u, tgt) > 5) { B.card(['{g}Something moves in the rock, unseen.{/}'], 120); yield 12; return; }
      T.bonus = 0; u.ethereal = false; D.sfx('magic');
      B.focus(u);
      FX.sparkle(u, 'violet', 22); FX.ring(u, 'violet', 36);
      B.card(['{r}The phase spider{/} steps out of the rock beside ' + tgt.name + '!', '{g}(Ethereal Jaunt, a bonus action: back on the Material Plane){/}']);
      yield 30;
      if (B.readyHook) { yield* B.readyHook(u); if (u.dead || u.hp <= 0) return; } // (out of the Ethereal into a readier's reach or sight: the readied strikes, 10-02)
      if (G.dist(u, tgt) <= G.reachOf(u) && T.action) { T.action = 0; yield* B.attack(u, tgt, bite); }
      return;
    }
    // on this plane: bite the weakest in reach, else close and bite; then fade (a bonus action)
    var near = hs.filter(function (w) { return G.dist(u, w) <= G.reachOf(u); }).sort(function (a, b) { return a.hp - b.hp; });
    var t2 = near[0];
    if (!t2) {
      t2 = hs.slice().sort(function (a, b) { return G.dist(u, a) - G.dist(u, b); })[0];
      yield* walkTo(B, u, approach(u, t2, G.reach(u, T.move)));
      if (u.dead || u.hp <= 0) return;
    }
    if (G.dist(u, t2) <= G.reachOf(u) && !t2.dead && T.action) { T.action = 0; yield* B.attack(u, t2, bite); }
    if (u.dead || u.hp <= 0) return;
    if (T.bonus) {
      T.bonus = 0; u.ethereal = true; D.sfx('run');
      FX.sparkle(u, 'violet', 22);
      B.card(['{r}The phase spider{/} fades out of the world.', '{g}(Ethereal Jaunt: it cannot be seen, struck or blocked till it steps back){/}']);
      yield 30;
    }
  }

  // ------------------------------------------------------------------ the drow captains
  function bestCube(B, u, n, range) {
    var best = null;
    for (var y0 = 0; y0 < G.map.h - 1; y0++) for (var x0 = 0; x0 < G.map.w - 1; x0++) {
      var sq = G.cube(x0, y0, n), cx = x0 + n / 2 - 0.5, cy = y0 + n / 2 - 0.5;
      if (!sq.length) continue;
      if (Math.max(Math.abs(cx - u.x), Math.abs(cy - u.y)) * 5 > range) continue;
      if (!G.losPoint(u.x, u.y, Math.round(cx), Math.round(cy))) continue;
      var got = B.units.filter(function (w) { return G.standing(w) && G.inArea(w, sq); });
      var hs = got.filter(function (w) { return w.side !== u.side; }).length, fs = got.length - hs;
      if (fs) continue;
      if (!best || hs > best.count) best = { x0: x0, y0: y0, sq: sq, count: hs };
    }
    return best;
  }
  function* faerieFire(B, u, cube) {
    var T = u.turn, ff = u.faerie;
    T.action = 0; ff.used = true;
    D.sfx('magic');
    u.anim = 'attack'; u.animT = B.t;
    FX.bloom(cube.x0 + 1.5, cube.y0 + 1.5, cube.sq, 'violet');
    var lines = ['{r}' + u.name + '{/}: FAERIE FIRE -- a 20-ft cube of violet light.  DEX DC ' + ff.dc];
    var got = B.units.filter(function (w) { return G.standing(w) && G.inArea(w, cube.sq); });
    yield 10;
    got.forEach(function (w) {
      var sv = RU.saveAt({ x: cube.x0 + 1, y: cube.y0 + 1 }, w, 'dex', ff.dc); // (cover from the cube's middle, 11-20)
      lines.push('  ' + w.name + ': ' + RU.saveText(sv) + ' ' + (sv.ok ? '{n}saved{/}' : '{p}outlined: attacks on them have advantage{/}'));
      if (!sv.ok) w.conds.faerie = { by: u.id };
    });
    // concentration (SRD 5.1): the violet light goes out when the drow falls, is incapacitated or loses it to a blow (it lasted
    // the whole fight before, whatever became of her)
    if (got.some(function (w) { return w.conds.faerie && w.conds.faerie.by === u.id; }))
      D.magic.concentrate(B, u, 'faeriefire', 'Faerie Fire', function () { B.units.forEach(function (w) { if (w.conds.faerie && w.conds.faerie.by === u.id) delete w.conds.faerie; }); });
    B.card(lines, 420);
    yield { fx: 1 };
    yield 30;
  }
  function visibleFrom(u, x, y, hs) { return hs.filter(function (w) { var l = G.los(u, w, x, y); return l.clear && D.magic.sees(D.battle, eyesAt(u, x, y), w); }); }
  // a bright light near the drow: they throw their Darkness at once, to swallow it (the Light cantrip, a torch); else on the 8-bit's chance
  function wantsDark(B, u) { return D.light.brightNear(B, u, 60) || D.d(100) <= u.darkness.chance * 100; }
  function* drow(B, u) {
    var T = u.turn, hs = heroes(B, u), bow = u.attacks.crossbow, blade = u.attacks.shortsword, self = this;
    if (!hs.length) { B.card(['{g}The captain looks for someone to shoot and finds no one.{/}']); yield 30; return; }
    // innate Darkness, once (the 8-bit's chance, or at once to swallow a Light): review 09-28 #6
    if (u.darkness && u.darkness.chance != null && !u.darkness.used && T.action && wantsDark(B, u)) {
      if (yield* D.magic.castDarkness(B, u)) return;
    }
    // Faerie Fire, once: on the biggest cluster (two or more, or anyone on the first round)
    if (u.faerie && !u.faerie.used && T.action) {
      var cube = bestCube(B, u, u.faerie.cube, u.faerie.range);
      if (cube && (cube.count >= 2 || (B.round === 1 && cube.count >= 1))) { yield* faerieFire(B, u, cube); return; }
    }
    var adj = hs.filter(function (w) { return G.dist(u, w) <= 5; });
    // a quarter of its HP or less: break away (no Disengage), then shoot
    if (u.hp <= u.maxhp / 4) {
      var rm = G.reach(u, T.move), best = null, bs = -1;
      Object.keys(rm).forEach(function (k) {
        var e = rm[k]; if (!e.stand) return;
        var near = Math.min.apply(null, hs.map(function (w) { return G.dist(u, w, e.x, e.y); }));
        var s = near + G.gzAt(u, e.x, e.y) / G.map.def.step * 5 - e.cost / 20; // (height in steps: the ledge is worth 10, as when a step was 20 px)
        if (s > bs) { bs = s; best = e; }
      });
      B.card(['{r}' + u.name + '{/} breaks away, bleeding.']);
      yield 20;
      yield* walkTo(B, u, best);
      if (u.dead || u.hp <= 0) return;
      hs = heroes(B, u);
    } else if (adj.length) {
      // pressed: two shortsword cuts at the weakest in reach
      if (!T.action) return;
      T.action = 0;
      for (var a = 0; a < u.multi; a++) {
        var tg = heroes(B, u).filter(function (w) { return G.dist(u, w) <= 5; }).sort(function (p, q) { return p.hp - q.hp; })[0];
        if (!tg) break;
        yield* B.attack(u, tg, blade);
        if (u.dead || u.hp <= 0) return;
      }
      return;
    } else {
      // hold at range: a square in reach from which the lowest-AC hero is in plain range, not beside anyone; the ledge preferred
      var rm2 = G.reach(u, T.move), pick = null, ps = -1e9;
      Object.keys(rm2).forEach(function (k) {
        var e = rm2[k]; if (!e.stand) return;
        var vis = visibleFrom(u, e.x, e.y, hs).filter(function (w) { return G.range(u, w, e.x, e.y) <= bow.range[1]; });
        if (!vis.length) return;
        var tgt = vis.sort(function (p, q) { return RU.ac(p) - RU.ac(q) || p.hp - q.hp; })[0];
        var d = G.dist(u, tgt, e.x, e.y), besides = G.foesNear(u, e.x, e.y, 5).length;
        var s = (d <= bow.range[0] ? 6 : 0) - besides * 12 + (G.gzAt(u, e.x, e.y) ? 3 : 0) - e.cost / 10 + (e.cost === 0 ? 1 : 0) - RU.ac(tgt) / 4;
        if (s > ps) { ps = s; pick = e; }
      });
      if (pick) yield* walkTo(B, u, pick);
      else yield* walkTo(B, u, approach(u, hs[0], G.reach(u, T.move), bow.range[0]));
      if (u.dead || u.hp <= 0) return;
    }
    // shoot: twice, the lowest AC in sight each time
    if (!T.action) return;
    T.action = 0;
    for (var s2 = 0; s2 < u.multi; s2++) {
      var inSight = visibleFrom(u, u.x, u.y, heroes(B, u)).filter(function (w) { return G.range(u, w) <= bow.range[1]; });
      if (!inSight.length) { B.card(['{g}The captain has no clear shot.{/}']); yield 20; break; }
      var t3 = inSight.sort(function (p, q) { return RU.ac(p) - RU.ac(q) || p.hp - q.hp; })[0];
      yield* B.attack(u, t3, bow);
      if (u.dead || u.hp <= 0) return;
    }
  }

  // ------------------------------------------------------------------ the drider (the second wave): three attacks, the bite first
  // It closes on the nearest hero it can reach this turn and fights there -- the bite at the weakest beside it, then
  // two longsword cuts; with no one in reach it stands and looses three arrows at the lowest AC in sight. Faerie Fire
  // once, only on three or more (its three attacks are worth more than the light).
  function* drider(B, u) {
    var T = u.turn, hs = heroes(B, u), sw = u.attacks.longsword, bite = u.attacks.bite, bow = u.attacks.longbow;
    if (!hs.length) return;
    if (u.faerie && !u.faerie.used && T.action) {
      var cube = bestCube(B, u, u.faerie.cube, u.faerie.range);
      if (cube && cube.count >= 3) { yield* faerieFire(B, u, cube); return; }
    }
    var inReach = function () { return heroes(B, u).filter(function (w) { return G.dist(u, w) <= G.reachOf(u); }); };
    if (!inReach().length) {
      var tgt = hs.slice().sort(function (a, b) { return G.dist(u, a) - G.dist(u, b); })[0], e = approach(u, tgt, G.reach(u, T.move));
      if (e && G.dist(u, tgt, e.x, e.y) <= G.reachOf(u)) { yield* walkTo(B, u, e); if (u.dead || u.hp <= 0) return; }
    }
    if (!T.action) return;
    T.action = 0;
    if (inReach().length) {
      for (var a = 0; a < u.multi; a++) {
        var tg = inReach().sort(function (p, q) { return p.hp - q.hp; })[0];
        if (!tg) break;
        yield* B.attack(u, tg, a === 0 ? bite : sw);
        if (u.dead || u.hp <= 0) return;
      }
      return;
    }
    for (var s = 0; s < u.multi; s++) {
      var seen = visibleFrom(u, u.x, u.y, heroes(B, u)).filter(function (w) { return G.range(u, w) <= bow.range[1]; });
      if (!seen.length) { B.card(['{g}The drider has no clear shot.{/}']); yield 20; break; }
      yield* B.attack(u, seen.sort(function (p, q) { return RU.ac(p) - RU.ac(q) || p.hp - q.hp; })[0], bow);
      if (u.dead || u.hp <= 0) return;
    }
  }

  // ------------------------------------------------------------------ the spell-weaver (Third Lamp, 09-27): she keeps her distance; Hold once,
  // early, on the one who hits hardest; a line of lightning when it would catch two or more (recharge 5-6); else Fire Bolt
  // at the lowest AC in sight. Pressed, she steps away first (no Disengage: the player's opportunity attack is the test).
  function bestLine(B, u, len) {
    var best = null;
    heroes(B, u).forEach(function (t) {
      var sq = D.magic.area(u, { shape: 'line', len: len }, t.x, t.y);
      var got = B.units.filter(function (w) { return G.standing(w) && G.inArea(w, sq); }), hs = got.filter(function (w) { return w.side !== u.side; }).length;
      if (got.length > hs) return; // not through her own
      if (!best || hs > best.count) best = { sq: sq, count: hs, t: t };
    });
    return best;
  }
  function* weaver(B, u) {
    var T = u.turn, W = u.weave, hs = heroes(B, u), bolt = u.attacks.firebolt;
    if (!hs.length) return;
    // innate Darkness, once (the weaver's, the 8-bit's `darkness` special; at once to swallow a Light): review 09-28 #6
    if (u.darkness && u.darkness.chance != null && !u.darkness.used && T.action && wantsDark(B, u)) {
      if (yield* D.magic.castDarkness(B, u)) return;
    }
    if (W.bolt.spent) { var rc = D.d(6); if (rc >= W.bolt.recharge) { W.bolt.spent = false; B.card(['{g}' + the(B, u) + ' ' + (W.bolt.again || 'draws the dark in again') + ' (d6 ' + rc + ').{/}'], 200); yield 12; } }
    // pressed: a step back to somewhere she can still see someone from, and no one beside her (not the naga: it bites)
    if (bolt && G.foesNear(u, u.x, u.y, 5).length) {
      var rm = G.reach(u, T.move), pick = null, ps = -1e9;
      Object.keys(rm).forEach(function (k) {
        var e = rm[k]; if (!e.stand) return;
        var vis = visibleFrom(u, e.x, e.y, hs).length; if (!vis) return;
        var s = -G.foesNear(u, e.x, e.y, 5).length * 20 + Math.min.apply(null, hs.map(function (w) { return G.dist(u, w, e.x, e.y); })) / 5 + (G.gzAt(u, e.x, e.y) ? 3 : 0) - e.cost / 10;
        if (s > ps) { ps = s; pick = e; }
      });
      if (pick && (pick.x !== u.x || pick.y !== u.y)) { B.card(['{r}The weaver{/} slips back.']); yield 12; yield* walkTo(B, u, pick); if (u.dead || u.hp <= 0) return; hs = heroes(B, u); }
    }
    if (!T.action || !hs.length) return;
    // Hold, once, in the first rounds: the hardest hitter she can see within range
    if (!W.hold.used && B.round <= 3) {
      var ht = visibleFrom(u, u.x, u.y, hs).filter(function (w) { return !w.conds.paralyzed && G.range(u, w) <= W.hold.range && !w.fey; })
        .sort(function (a, b) { return (b.attacks || 1) * (b.lvl || 1) + b.maxhp / 20 - ((a.attacks || 1) * (a.lvl || 1) + a.maxhp / 20); })[0];
      if (ht) {
        T.action = 0; W.hold.used = true; u.anim = D.spr.anim(u.sheet, 'cast') ? 'cast' : 'attack'; u.animT = B.t; D.sfx('charm'); FX.ring(ht, 'violet', 40); FX.reach(u, ht, 'charm');
        var sv = RU.save(ht, 'wis', W.hold.dc, false, 'paralyzed');
        B.card(['{r}' + the(B, u) + '{/} ' + (W.hold.text || 'closes a hand') + ': HOLD {y}' + ht.name + '{/}.  WIS ' + RU.saveText(sv) + ' vs DC ' + W.hold.dc + '  ' + (sv.ok ? '{n}SHRUGS IT OFF{/}' : '{p}PARALYZED{/} {g}(a WIS save at the end of each turn){/}')], 400);
        if (!sv.ok) { ht.conds.paralyzed = { save: 'wis', dc: W.hold.dc, by: u.id }; D.magic.concentrate(B, u, 'holdperson', 'Hold Person', function () { if (ht.conds.paralyzed && ht.conds.paralyzed.by === u.id) delete ht.conds.paralyzed; }); }
        yield 40; u.anim = 'idle'; return;
      }
    }
    // the line of lightning, on two or more
    if (!W.bolt.spent) {
      var ln = bestLine(B, u, W.bolt.len);
      if (ln && ln.count >= 2) {
        T.action = 0; W.bolt.spent = true; u.anim = D.spr.anim(u.sheet, 'cast') ? 'cast' : 'attack'; u.animT = B.t; D.sfx('zap2');
        u.facing = B.faceTo(u, ln.t);
        FX.bloom(u.x, u.y, ln.sq, 'glow');
        var roll = D.roll(W.bolt.dice), lines = ['{r}' + the(B, u) + '{/} ' + (W.bolt.text || 'draws the dark into a line of lightning!') + '  ' + W.bolt.dice + ' ' + RU.fmtRolls(roll.rolls) + ' = ' + roll.total + '  DEX DC ' + W.bolt.dc], hits = [];
        yield 12;
        B.units.filter(function (w) { return G.standing(w) && w.side !== u.side && G.inArea(w, ln.sq); }).forEach(function (w) {
          var s2 = RU.saveAt({ src: u }, w, 'dex', W.bolt.dc, false, null, roll.total), ev = RU.evasion(w);
          var n = s2.ok ? (ev ? 0 : Math.floor(roll.total / 2)) : (ev ? Math.floor(roll.total / 2) : roll.total);
          lines.push('  ' + w.name + ': ' + RU.saveText(s2) + ' ' + (s2.ok ? '{n}saved{/}' : '{o}failed{/}') + (ev ? ' {c}evasion{/}' : '') + '  {r}' + n + '{/}');
          hits.push([w, n]);
        });
        B.card(lines.slice(0, 7), 420);
        yield { fx: 1 };
        hits.forEach(function (h) { B.hurt(h[0], h[1], W.bolt.type); });
        yield 34; u.anim = 'idle'; return;
      }
    }
    // no bolt of her own (the naga): the bite, as any brute
    if (!bolt) { yield* brute(B, u); return; }
    // Fire Bolt at the lowest AC in sight
    var seen = visibleFrom(u, u.x, u.y, hs).filter(function (w) { return G.range(u, w) <= bolt.range[1]; });
    if (!seen.length) { B.card(['{g}The weaver has no one in sight.{/}']); yield 20; return; }
    T.action = 0;
    yield* B.attack(u, seen.sort(function (p, q) { return RU.ac(p) - RU.ac(q) || p.hp - q.hp; })[0], bolt);
  }

  // ------------------------------------------------------------------ a guest (Brann, Hedda, Ingrith, Pyro): the nearest foe, Extra Attack
  // ------------------------------------------------------------------ brute: any foe with no routine of its own (the bestiary, 09-27):
  // regenerate if it can; close on the nearest hero (the weakest already in reach first); then run `multi` --
  // a list of attack names in order, or a count of the first attack -- on the weakest in reach each time
  // the bestiary's traits (09-27, the ladder): a Web shot on a recharge (the giant spider, the ettercap), a grip held
  // and a Tentacle Slam (the otyugh), a creature bound to its ground (bound: the chars of the squares it keeps to)
  // the reach it acts at: the longest of the attacks it can still use -- a seizing attack (the roper's tendril) with no tendril to spare (all holding, or cut and not regrown:
  // battle.js tendrilGone) counts for nothing, and it walks in for the bite (10-02, Griz: "have the party keep their distance and kill all the tendrils, then see if it walks
  // to bite"). gripReach: the longest of all of them, for what it holds already
  function noSpare(u, a) { return !!(a && a.holdOnly && a.grapple && (u.holding || []).length + (u.tendrilsLost || 0) >= (a.grapple.max || 1)); }
  // a seizing attack is of no use on one it holds already, or one it cannot hold (Freedom of Movement: RU.immuneTo 'grappled'; 10-02, Griz: "when feared? (or immune or
  // something)" -- a party nothing can hold is bitten, not lashed at forever): with `hs`, the heroes it knows of, the tendril's reach counts only while someone in it can be held
  function usableOn(u, a, w) { return !(a && a.holdOnly && a.grapple && (noSpare(u, a) || (u.holding || []).indexOf(w) >= 0 || RU.immuneTo(w, 'grappled') || RU.immuneTo(w, 'restrained') || (D.Battle.gripSize(u, a) && D.Battle.sizeCat(w) > D.Battle.SIZE[D.Battle.gripSize(u, a)]))); } // (too big for the grip its sheet names: battle.js, the grid's rules §2.3)
  function reachOf(u, hs) { var r = u.reach; Object.keys(u.attacks || {}).forEach(function (k) { var a = u.attacks[k]; if (noSpare(u, a)) return; if (hs && a.holdOnly && a.grapple && !hs.some(function (w) { return usableOn(u, a, w) && G.dist(u, w) <= G.reachOf(u, a.reach); })) return; r = Math.max(r, a.reach || 0); }); return G.reachOf(u, r); }
  function gripReach(u) { var r = u.reach; Object.keys(u.attacks || {}).forEach(function (k) { r = Math.max(r, u.attacks[k].reach || 0); }); return G.reachOf(u, r); }
  function* webShot(B, u, tgt) {
    var W = u.web, T = u.turn;
    T.action = 0; W.ready = false;
    var shot = { name: 'Web', atk: W.atk, dice: '0', mod: 0, type: 'web', range: W.range, ranged: true, fx: 'bolt' };
    u.facing = B.faceTo(u, tgt); u.anim = D.spr.anim(u.sheet, 'cast') ? 'cast' : 'attack'; u.animT = B.t; // (a sheet's throw row, if it has one: the ettercap's Web Shot)
    FX.projectile(u, tgt, 'bolt'); yield { fx: 1 };
    var e = RU.edges(u, tgt, shot), r = RU.d20(e.net), tot = r.pick + W.atk + (e.pen || 0), cvW = G.los(u, tgt).cover || 0, ac = RU.ac(tgt, u) + cvW; // (u: a shield wall's +2 is its front's -- rules.js RU.ac, 12-02)
    // (the cover said, as the blow's card says it -- battle.js attack's "+2 cover": his Web Gulch of 11-29 22:08:43 R1 and 22:28:27 R2 read "vs AC 20" at Lymen's 18 with nothing
    // to say why; the play records lane's 12-02 evening list, item 9, the fixes seat fixes-1202b)
    var acW = (ac - cvW) + (cvW ? ' {c}+' + cvW + ' cover{/}' : '');
    var hit = r.pick === 20 || (r.pick !== 1 && tot >= ac);
    var why = (e.adv.length ? '  {n}adv: ' + e.adv.join(', ') + '{/}' : '') + (e.dis.length ? '  {o}dis: ' + e.dis.join(', ') + '{/}' : '') + (e.pen ? '  {o}' + e.penWhy + ' ' + e.pen + '{/}' : '');
    B.card(['{r}' + u.name + '{/} > {y}' + tgt.name + '{/}  WEB (recharge ' + W.recharge + '-6)', 'd20 ' + (r.rolls.length > 1 ? RU.fmtRolls(r.rolls) + '>' : '') + r.pick + ' ' + RU.sign(W.atk) + ' = ' + tot + '  vs AC ' + acW + '  ' + (hit ? '{n}HIT{/}: {o}RESTRAINED{/} {g}(escape DC ' + W.dc + ', an action){/}' : '{g}MISS{/}') + why], 360);
    D.sfx(hit ? 'hit' : 'miss');
    // THE WEBBING, THE SRD'S (11-16, the bug seat; the grid's rules lane 11-03, "READY by the SRD"): "The effect also ends if the webbing is destroyed. The webbing has AC 10,
    // 5 hit points, vulnerability to fire damage, and immunity to bludgeoning, poison, and psychic damage" -- struck at through the webbed one's square as the roper's tendril is
    // (battle.js Battle.tendrilOn, strikeTendril), by the webbed one or a friend beside; the escape still the DC's STR check, the webbed one's alone
    if (hit) { tgt.conds.restrained = { dc: W.dc, by: u.id, webbing: { ac: 10, hp: 5, max: 5, immune: ['bludgeoning', 'poison', 'psychic'], vuln: ['fire'] } }; FX.ring(tgt, 'bone', 26); FX.sparkle(tgt, 'bone', 12); }
    else FX.float('MISS', tgt, D.PAL.ramps.silver[5]);
    yield 34;
    u.anim = 'idle';
  }
  function* slam(B, u) {
    var S = u.slam, held = u.holding.slice();
    u.turn.action = 0; u.anim = 'attack'; u.animT = B.t;
    B.card(['{r}' + u.name + '{/}: TENTACLE SLAM -- it beats what it holds against the stone.  CON DC ' + S.dc]);
    yield 24;
    for (var i = 0; i < held.length; i++) {
      var w = held[i]; if (w.dead || w.hp <= 0) continue;
      var sv = RU.save(w, 'con', S.dc), roll = D.roll(S.dice), n = sv.ok ? Math.floor(roll.total / 2) : roll.total;
      B.card(['  ' + w.name + ': CON ' + RU.saveText(sv) + ' vs DC ' + S.dc + '  ' + (sv.ok ? '{n}SAVED{/} (half)' : '{o}STUNNED{/}') + '  ' + S.dice + ' ' + RU.fmtRolls(roll.rolls) + ' = {r}' + n + '{/} bludgeoning'], 360);
      D.sfx('crit'); FX.slash(w, D.PAL.ramps.red[4]);
      B.hurt(w, n, 'bludgeoning');
      if (!sv.ok && w.hp > 0) w.conds.stunned = { by: u.id, fresh: true };
      yield 34;
    }
    u.anim = 'idle';
  }
  // the water elemental's Whelm (SRD 5.1, Recharge 4-6): "Each creature in the elemental's space must make a DC 15 Strength saving throw. On a failure, a target takes
  // 13 (2d8 + 4) bludgeoning damage. If it is Large or smaller, it is also grappled (escape DC 14). Until this grapple ends, the target is restrained and unable to
  // breathe ... If the saving throw is successful, the target is pushed out of the elemental's space." Its space read as beside it, the cube's Engulf's way (Water
  // Form, stopping in a hostile creature's space, is not on the grid; so a saved one is already out of it). It holds one Large or two Medium or smaller. 10-14
  function whelmRoom(u) { return 2 - (u.holding || []).reduce(function (s, w) { return s + (D.Battle.sizeCat(w) >= D.Battle.SIZE.L ? 2 : 1); }, 0); }
  function* whelm(B, u, hs) {
    var W = u.whelm, T = u.turn, room = whelmRoom(u);
    var fits = function (w) { var sc = D.Battle.sizeCat(w); return sc <= D.Battle.SIZE.L && !RU.immuneTo(w, 'grappled') && (sc >= D.Battle.SIZE.L ? 2 : 1) <= room; };
    var beside = function () { return hs.filter(function (w) { return G.standing(w) && !w.object && G.dist(u, w) <= 5 && (u.holding || []).indexOf(w) < 0; }); };
    var ts = beside();
    if (!ts.some(fits) && T.move > 0 && room > 0) { // (in on the nearest it could take, then over it)
      var t0 = hs.filter(function (w) { return G.standing(w) && !w.object && fits(w) && (u.holding || []).indexOf(w) < 0; }).sort(function (a, b) { return G.dist(u, a) - G.dist(u, b); })[0];
      if (t0 && G.dist(u, t0) <= 5 + T.move) { var e = approach(u, t0, G.reach(u, T.move), 5); if (e && (e.x !== u.x || e.y !== u.y)) yield* walkTo(B, u, e); }
      ts = beside();
    }
    if (!ts.some(fits) || !T.action) return false;
    T.action = 0; W.ready = false; D.sfx('crit');
    var rw = D.spr.anim(u.sheet, 'whelm'); B.turnTo(u, B.faceTo(u, ts.filter(fits)[0])); u.anim = rw ? 'whelm' : 'attack'; u.animT = B.t;
    B.card(['{r}' + the(B, u) + '{/} rises and comes down over ' + ts.map(function (w) { return w.name; }).join(' and ') + ': WHELM  STR DC ' + W.dc], 360);
    yield 30;
    ts.sort(function (a, b) { return D.Battle.sizeCat(a) - D.Battle.sizeCat(b); });
    for (var i = 0; i < ts.length; i++) {
      var w = ts[i]; if (!G.standing(w)) continue;
      var sv = RU.save(w, 'str', W.dc);
      if (sv.ok) { B.card(['  ' + w.name + ': STR ' + RU.saveText(sv) + ' vs DC ' + W.dc + '  {n}SAVED{/} -- thrown clear of it'], 300); yield 20; continue; }
      var roll = D.roll(W.dice), n = roll.total + (W.mod || 0), take = fits(w);
      B.card(['  ' + w.name + ': STR ' + RU.saveText(sv) + ' vs DC ' + W.dc + '  ' + W.dice + '+' + W.mod + ' ' + RU.fmtRolls(roll.rolls) + ' = {r}' + n + '{/} bludgeoning' + (take ? ' -- {o}GRAPPLED and RESTRAINED{/}, and no air  {g}(escape DC ' + W.escape + '; a friend beside it can pull them out){/}' : '')], 420);
      FX.sparkle(w, 'blue', 18); D.sfx('hit');
      B.hurt(w, n, 'bludgeoning');
      if (take && G.standing(w) && !w.conds.restrained) { w.conds.restrained = { dc: W.escape, by: u.id, grapple: true, whelm: true }; u.holding = (u.holding || []).concat([w]); room = whelmRoom(u); }
      yield 30;
    }
    return true;
  }
  // the held ones drown (SRD 5.1 Whelm: "At the start of each of the elemental's turns, each target grappled by it takes 13 (2d8 + 4) bludgeoning damage")
  function* drown(B, u) {
    var W = u.whelm, held = (u.holding || []).filter(function (w) { var r = w.conds.restrained; return r && r.by === u.id && r.whelm && G.standing(w); });
    for (var i = 0; i < held.length; i++) {
      var w = held[i], roll = D.roll(W.dice), n = roll.total + (W.mod || 0);
      B.card(['{r}' + the(B, u) + '{/} crushes ' + w.name + ' inside it, and there is no air: ' + W.dice + '+' + W.mod + ' ' + RU.fmtRolls(roll.rolls) + ' = {r}' + n + '{/} bludgeoning'], 300);
      FX.sparkle(w, 'blue', 12); D.sfx('hit'); B.hurt(w, n, 'bludgeoning'); yield 24;
    }
  }
  // its ranged routine (the multiattack's ranged names, else its first ranged attack once), each at the lowest AC in sight
  function* volley(B, u) {
    // (the roof guard throws no rock at the glass either -- noGlass, as her blows: 10-05 night, the bench with her own lane had her on the lip at round 4 throwing at the skylight)
    var aimable = function () { return heroes(B, u).filter(function (w) { return !(u.noGlass && w.object); }); };
    var keys = Array.isArray(u.multi) ? u.multi.filter(function (k) { return u.attacks[k] && u.attacks[k].ranged; }) : [];
    // a ranged Multiattack of its own (`rangedMulti`: the Bandit Captain's "two ranged attacks with its daggers", SRD 5.1 -- the melee `multi` stays the melee routine)
    if (!keys.length && Array.isArray(u.rangedMulti)) keys = u.rangedMulti.filter(function (k) { return u.attacks[k] && u.attacks[k].ranged; });
    // else its best one weapon: with two to choose from (the gnoll's longbow and its thrown spear) the likelier, bigger blow at the lowest AC it can see -- a thrown weapon past its
    // normal range at disadvantage (RU.edges), so the spear is for 20 ft and the bow for the rest (10-02)
    if (!keys.length) {
      var rks = Object.keys(u.attacks).filter(function (k) { return u.attacks[k].ranged; }), see0 = visibleFrom(u, u.x, u.y, aimable()), bestS = -1;
      rks.forEach(function (k) {
        var a = u.attacks[k], inR = see0.filter(function (w) { return G.range(u, w) <= a.range[1]; }), tg = (u.conds.taunted && D.mpmon && D.mpmon.tauntTarget(B, u, inR)) || inR.sort(function (p, q) { return RU.ac(p) - RU.ac(q); })[0]; if (!tg) return; // (taunted: the weapon weighed at him -- the volley below)
        var p1 = Math.max(0.05, Math.min(0.95, (21 - (RU.ac(tg) - a.atk)) / 20)), pp = G.range(u, tg) > a.range[0] ? p1 * p1 : p1, sc = pp * D.tactics.avg(a.dice) + pp * (a.mod || 0);
        if (sc > bestS + 1e-9) { bestS = sc; keys = [k]; }
      });
      if (!keys.length) keys = rks.slice(0, 1);
    }
    if (!keys.length || !u.turn.action) return false;
    var first = u.attacks[keys[0]];
    if (!visibleFrom(u, u.x, u.y, aimable()).some(function (w) { return G.range(u, w) <= first.range[1]; })) return false;
    u.turn.action = 0;
    for (var i = 0; i < keys.length; i++) {
      var atk = u.attacks[keys[i]]; if (!atk) break; // (its last dagger thrown the throw before: battle.js spendThrow takes it off the sheet)
      var seen = visibleFrom(u, u.x, u.y, aimable()).filter(function (w) { return G.range(u, w) <= atk.range[1]; });
      if (!seen.length) break;
      var tauntAt = u.conds.taunted && D.mpmon && D.mpmon.tauntTarget(B, u, seen); // (taunted: at him when he is in its sight and range, else the pool stands -- js/mpmon.js; his record 11-26, THE FEAST: three cans taunted by Denny shot Rascal)
      var longOf = function (w) { return u.closes && atk.range && G.range(u, w) > atk.range[0] ? 1 : 0; }; // (one that closes shoots one in its normal range first: `closes`, the shooter below)
      yield* B.attack(u, tauntAt || seen.sort(function (p, q) { return longOf(p) - longOf(q) || RU.ac(p) - RU.ac(q) || p.hp - q.hp; })[0], atk);
      if (u.dead || u.hp <= 0) break;
    }
    return true;
  }
  function* shooter(B, u) {
    var T = u.turn, hs = heroes(B, u), far = u.attacks[Object.keys(u.attacks)[0]].range[0], exits = B.fight.exit || B.map.def.exit || [];
    // one who fights only to get away (the wagon pair): each turn a move toward the way out, then the blasts. On the ladder
    // they give ground a step at a time; in the 8-bit yard (fight.runWhenHurt), once they run, it is a full stride (on foot)
    if (u.flees && exits.length) {
      // her Darkness the turn she breaks (the 8-bit game's: "Amara throws darkness over the yard!"), then the run
      if (u.darkness && !u.darkness.used && T.action) yield* D.magic.castDarkness(B, u);
      var rx = G.reach(u, B.fight.runWhenHurt || B.fight.fledEnds ? T.move : Math.min(T.move, 15)), go = null, gd = Infinity; // (the 8-bit's story fights: fledEnds too)
      Object.keys(rx).forEach(function (k) { var e = rx[k]; if (!e.stand) return; var d = Math.min.apply(null, exits.map(function (x) { return Math.max(Math.abs(x[0] - e.x), Math.abs(x[1] - e.y)); })) * 10 + e.cost / 10; if (d < gd) { gd = d; go = e; } });
      if (go && (go.x !== u.x || go.y !== u.y)) { yield* walkTo(B, u, go); if (u.dead || u.hp <= 0) return; }
      if (exits.some(function (x) { return G.foot(u).some(function (q) { return x[0] === q[0] && x[1] === q[1]; }); })) { // (any square of its space on the way off: a rider on a grey stands 2x2 -- js/battle.js Battle.mountUp, 11-05)
        if (!(yield* leaving(B, u))) return; // (the blows of those beside it first: 11-21)
        u.dead = true; u.fled = true; u.deadT = B.t; D.sfx('run');
        B.card(['{o}' + u.name + ' is gone' + (B.map.def.exitName ? ' ' + B.map.def.exitName : '') + '.{/}']); yield 30; return;
      }
      if (!(yield* volley(B, u))) { B.card(['{g}' + u.name + ' makes for the way out.{/}']); yield 16; }
      return;
    }
    // (a shooter with eyes for the dark that a mark can see looks for a square where none of them sees it -- the SRD's unseen attacker: js/aidark.js AD.perch, 11-13)
    // (`closes` on its block: none it sees within its weapon's normal range, it steps in toward it before it shoots -- the Cranberry Can, 30/90: his Feast record of 11-26 had all
    // 45 of its shots from 35 to 90 ft at disadvantage; Griz 11-27, "cans only")
    if (G.foesNear(u, u.x, u.y, 5).length || !visibleFrom(u, u.x, u.y, hs).length || (D.aidark && D.aidark.wantsPerch(B, u, hs)) || (u.closes && !visibleFrom(u, u.x, u.y, hs).some(function (w) { return G.range(u, w) <= far; }))) {
      var rm = G.reach(u, T.move), pick = null, ps = -1e9;
      Object.keys(rm).forEach(function (k) {
        var e = rm[k]; if (!e.stand) return;
        var vis = visibleFrom(u, e.x, e.y, hs); if (!vis.length) return;
        var near = Math.min.apply(null, hs.map(function (w) { return G.dist(u, w, e.x, e.y); }));
        var s = -G.foesNear(u, e.x, e.y, 5).length * 20 - Math.abs(near - Math.min(far, 30)) / 5 - e.cost / 10 + (D.aidark ? D.aidark.perch(B, u, e.x, e.y, vis) : 0);
        if (s > ps) { ps = s; pick = e; }
      });
      if (pick && (pick.x !== u.x || pick.y !== u.y)) { yield* walkTo(B, u, pick); if (u.dead || u.hp <= 0) return; }
    }
    if (!(yield* volley(B, u)) && T.action) { B.card(['{g}' + the(B, u) + ' has no clear shot.{/}']); yield 20; } // (its action spent before the routine -- the can's Sauce Spill, js/feast.js -- is no missed shot: his record 11-26 said "no clear shot" after each spill)
  }
  // Blinding Spittle (SRD 5.1 Gibbering Mouther, recharge 5-6): "spits a chemical glob at a point it can see within 15 feet of it ... Each creature within 5 feet of the
  // flash must succeed on a DC 13 Dexterity saving throw or be blinded until the end of the mouther's next turn" -- at the one of them with the most of theirs about it (10-06)
  function* spit(B, u, hs) {
    var S = u.spittle, best = null;
    hs.forEach(function (t) {
      if (G.range(u, t) > S.range || t.conds.blinded) return;
      var n = hs.filter(function (w) { return !w.conds.blinded && G.dist(t, w) <= S.r; }).length;
      if (!best || n > best.n) best = { t: t, n: n };
    });
    if (!best) return;
    S.ready = false;
    // (its Spittle row where the sheet has one: turned to the point, the glob leaves on the row's release frame -- mouther_p2, 10-14)
    var sr = D.spr.anim(u.sheet, 'spittle');
    if (sr) { B.turnTo(u, B.faceTo(u, best.t)); u.anim = 'spittle'; u.animT = B.t; yield sr.release != null ? Math.ceil(sr.release * 60 / (sr.fps || 8)) : 12; }
    D.sfx('poison'); FX.sparkle(best.t, 'bone', 24);
    var ml = ['{r}' + the(B, u) + '{/} spits a glob at ' + best.t.name + ': a blinding flash  DEX DC ' + S.dc];
    B.units.filter(function (w) { return w !== u && G.standing(w) && !w.object && G.dist(best.t, w) <= S.r; }).forEach(function (w) {
      var wn = w.side === 'foe' ? the(B, w) : w.name;
      if (RU.immuneTo(w, 'blinded')) { ml.push('  ' + wn + ': {n}not blinded{/}'); return; }
      var sv = RU.saveAt({ x: best.t.x, y: best.t.y }, w, 'dex', S.dc, false, 'blinded'); // (the flash's cover from where the glob burst, 11-20)
      ml.push('  ' + wn + ': ' + RU.saveText(sv) + ' ' + (sv.ok ? '{n}looks away{/}' : '{o}BLINDED{/} (till the end of its next turn)'));
      if (!sv.ok) w.conds.blinded = { by: u.id, till: { who: u.id, at: 'end', n: 2 } };
    });
    B.card(ml, 360); yield 30;
  }
  function* leap(B, u, hs) {
    var L = u.leap, best = null;
    hs.forEach(function (t) {
      if (G.range(u, t) > L.range || !G.los(u, t).clear) return;
      var pair = hs.filter(function (w) { return w !== t && G.dist(w, t) <= 5; }).length;
      // a landing: free for its body, beside the target
      var land = null, ld = Infinity;
      for (var y = t.y - u.size; y <= t.y + (t.size || 1); y++) for (var x = t.x - u.size; x <= t.x + (t.size || 1); x++) {
        if (!G.canStand(u, x, y) || G.dist(u, t, x, y) > 5) continue;
        var d = Math.hypot(x - u.x, y - u.y); if (d < ld) { ld = d; land = [x, y]; }
      }
      if (land && (!best || pair > best.pair)) best = { t: t, pair: pair, land: land };
    });
    if (!best) return false;
    var T = u.turn; T.action = 0; L.ready = false;
    u.tween = { fx: u.x, fy: u.y, fz: 60, t: 0, dur: B.pace(22, true) }; u.x = best.land[0]; u.y = best.land[1]; // (the leap's flight is paced with its waits below, as a step is: Battle.prototype.pace)
    u.facing = B.faceTo(u, best.t); u.anim = 'attack'; u.animT = B.t; D.sfx('crit');
    // the readied strikes as it comes down within reach, before the landing hits (SRD 5.1: the jump is "part of its movement", the landing is "this action", and a readied
    // action goes "right after the trigger finishes" -- the trigger, a foe come within reach, is the jump's end). 10-06, Griz: "SRD the leap"; they went after the landing's
    // blow before (the seat's call of 10-02). Struck down in the air, it lands on no one
    if (B.readyHook && B.readyArmed && B.readyArmed()) { yield* B.readyHook(u); if (u.dead || u.hp <= 0) { u.anim = 'idle'; return true; } }
    var hit = [best.t].concat(hs.filter(function (w) { return w !== best.t && G.dist(w, best.t) <= 5 && G.dist(u, w) <= 5; }).slice(0, (L.targets || 2) - 1));
    if (u.turn) u.turn.attacked = (u.turn.attacked || 0) + 1; // (the Leap is its attack this turn: it may dive after -- diveAfter, 10-02)
    // the Deadly Leap by the SRD 5.1 (10-02 runner): "DC 16 Strength or Dexterity saving throw (target's choice) or be knocked prone and take 14 (3d6 + 4) bludgeoning damage plus 14 (3d6 + 4) slashing damage. On a
    // successful save, the creature takes only half the damage, isn't knocked prone, and is pushed 5 feet out of the bulette's space" -- one roll of each, shared by those it comes down on; each type is hurt on its own, so
    // a resistance reads per type (B.hurt). It lands beside its mark, never in a hero's square, so no one is in its space to be pushed out of
    var abs = L.abs || ['dex'], parts = (L.dmg || [[L.dice, 'bludgeoning']]).map(function (p) { var r = D.roll(p[0]); return { type: p[1], r: r, txt: p[0] + ' ' + RU.fmtRolls(r.rolls) + ' = ' + r.total + ' ' + p[1] }; });
    var tot = parts.reduce(function (a, p) { return a + p.r.total; }, 0), lines = ['{r}' + the(B, u) + '{/} leaps, and comes down on them like a falling wall!', D.STREAM ? '' : '  ' + parts.map(function (p) { return p.txt; }).join('  +  ') + '  ' + abs.map(function (a) { return a.toUpperCase(); }).join(' or ') + ' DC ' + L.dc + (abs.length > 1 ? ' (their choice)' : '')], hurt = []; // (the stream's log keeps no dice line: js/rules.js RU.streamLines)
    yield 24;
    hit.forEach(function (w) {
      var ab = RU.bestSave(w, abs), sv = RU.save(w, ab, L.dc, false, null, tot), ev = ab === 'dex' && RU.evasion(w); // (the better of the two: RU.bestSave)
      var share = parts.map(function (p) { return sv.ok ? (ev ? 0 : Math.floor(p.r.total / 2)) : (ev ? Math.floor(p.r.total / 2) : p.r.total); }), n = share.reduce(function (a, x) { return a + x; }, 0);
      lines.push('  ' + w.name + ': ' + ab.toUpperCase() + ' ' + RU.saveText(sv) + ' ' + (sv.ok ? '{n}saved{/}' : '{o}failed: prone{/}') + '  {r}' + n + '{/}' + (parts.length > 1 ? ' (' + share.join(' + ') + ')' : '')); hurt.push([w, share]);
      if (!sv.ok && !w.noProne && !RU.immuneTo(w, 'prone') && !(D.features && D.features.holdGround && D.features.holdGround(B, w, 'prone'))) w.conds.prone = true; // the Leap flattens those who fail (HOLD GROUND, the Drillyard's: 10-30)
    });
    B.card(lines, 400);
    hurt.forEach(function (h) { FX.slash(h[0], D.PAL.ramps.red[4]); parts.forEach(function (p, i) { if (h[1][i] > 0 && !h[0].dead && h[0].hp > 0) B.hurt(h[0], h[1][i], p.type); }); }); // (a second type on one the first dropped is no second fall: no "goes down" twice)
    yield 34; u.anim = 'idle';
    return true;
  }
  // OFF THE FIELD, THE BLOWS FIRST (11-21, Griz on Lymen's missing opportunity attack as Willem left the gulch fight: "6 was that the exit square was the square he moved to so the
  // exit ran before the opportunity attack fired (almost certain)" -- so it was: in his record of 11-20, 01:30:52Z, Willem ended R2 on an exit square beside Lymen, and in R3 he
  // was "gone" with no step, so no walk ever asked for the blow): one leaving by an exit square is leaving the reach of everyone beside it, and they get their opportunity
  // attacks first (js/battle.js provoke, its own rules of who can take one); false if that drops it, and it stays where it fell
  function* leaving(B, u) { yield* B.provoke(u, 'leaving the field'); return !(u.dead || u.hp <= 0); }
  AI.bolt = bolt; // (the grimlocks left when the General drops: js/generalcut.js, 12-22)
  function* bolt(B, u) {
    var T = u.turn, exits = B.fight.exit || B.map.def.exit || [];
    if (!exits.length || !T.action || u.conds.restrained || u.conds.dancing) return false; // (held fast, or a dancer "must use all its movement to dance": no Dash to make for the door)
    T.action = 0; T.move = u.speed * 2; // Dash
    // Cunning Action (the Spy): the bonus action Dashes again, or -- with a hero beside it, whose blow the run would draw -- Disengages first
    if (u.cunning && T.bonus > 0) {
      if (G.foesNear(u, u.x, u.y, 5).some(function (w) { return w.reaction > 0 && RU.canAct(w); })) yield* B.exec(u, { do: 'cdisengage' });
      else { T.bonus = 0; T.move = u.speed * 3; B.card(['{y}' + the(B, u) + '{/} (Cunning Action) dashes again.'], 160); }
    }
    var rm = G.reach(u, T.move), best = null, bc = Infinity;
    exits.forEach(function (x) { var e = rm[x[0] + ',' + x[1]]; if (e && e.stand && e.cost < bc) { bc = e.cost; best = e; } });
    if (!best) { // not this turn: as close as the dash goes
      Object.keys(rm).forEach(function (k) { var e = rm[k]; if (!e.stand) return; var d = Math.min.apply(null, exits.map(function (x) { return Math.max(Math.abs(x[0] - e.x), Math.abs(x[1] - e.y)); })); if (d * 100 + e.cost / 5 < bc) { bc = d * 100 + e.cost / 5; best = e; } });
    }
    B.card(['{r}' + the(B, u) + '{/} breaks and runs!  {g}(Dash){/}']); yield 16;
    if (best) yield* walkTo(B, u, best);
    if (u.dead || u.hp <= 0) return true;
    if (exits.some(function (x) { return G.foot(u).some(function (q) { return x[0] === q[0] && x[1] === q[1]; }); })) { // (any square of its space on the way off: a rider on a grey stands 2x2 -- js/battle.js Battle.mountUp, 11-05)
      if (!(yield* leaving(B, u))) return true; // (the blows of those beside it first: 11-21)
      u.dead = true; u.fled = true; u.deadT = B.t; D.sfx('run');
      if (u.holding && u.holding.length) B.release(u);
      B.card(['{o}' + the(B, u) + ' is gone' + (B.map.def.exitName ? ' ' + B.map.def.exitName : '') + '.{/}']); yield 30;
    }
    return true;
  }
  // the Spy's Cunning Action (SRD 5.1 Spy: "a bonus action to take the Dash, Disengage, or Hide action"; the class NPC rogue's choices, js/features.js and js/tactics.js, for a stat
  // block): pressed -- hurt with a foe beside it, or two -- it Disengages (bonus), steps to a square with no foe beside it and a clear shot, and looses its crossbow (the action);
  // with no one in reach by the walk and one in reach by the walk and the Dash it Dashes (bonus) to close; the Hide is traits.js after. Returns true when the turn is spent
  function* cunning(B, u, hs) {
    var T = u.turn;
    if (!T.bonus || !T.action || u.conds.restrained || u.conds.dancing || !hs.length) return false;
    var beside = G.foesNear(u, u.x, u.y, 5), rk = Object.keys(u.attacks || {}).filter(function (k) { return u.attacks[k].ranged; })[0], ra = rk && u.attacks[rk];
    var pressed = beside.length && (u.hp < u.maxhp * 0.5 || (beside.length >= 2 && u.hp < u.maxhp * 0.75));
    if (pressed && ra && !u.conds.disarmed) {
      var rm = G.reach(u, T.move), pick = null, ps = -1e9;
      Object.keys(rm).forEach(function (k) {
        var e = rm[k]; if (!e.stand || G.foesNear(u, e.x, e.y, 5).length) return;
        var vis = visibleFrom(u, e.x, e.y, hs).filter(function (w) { return G.range(u, w, e.x, e.y) <= ra.range[1]; }); if (!vis.length) return;
        var near = Math.min.apply(null, hs.map(function (w) { return G.dist(u, w, e.x, e.y); }));
        var s = Math.min(near, 40) - e.cost / 20; if (s > ps) { ps = s; pick = e; }
      });
      if (pick) {
        yield* B.exec(u, { do: 'cdisengage' });
        yield* walkTo(B, u, pick); if (u.dead || u.hp <= 0) return true;
        if (!(yield* volley(B, u))) { B.card(['{g}' + the(B, u) + ' has no clear shot.{/}']); yield 12; }
        return true;
      }
    }
    // cover first (the rogue's cover play, tactics.js rogueCoverTurn, for a stat block): with no one in reach and a crossbow, a square within the walk where no foe sees it clearly,
    // none beside it and a hero in range with a line -- walk there, shoot from it, and traits.js after Hides (the bonus action)
    if (ra && !u.conds.disarmed && !u.conds.hidden && !beside.length && !hs.some(function (w) { return G.dist(u, w) <= reachOf(u, hs); })) {
      var foesAll = B.units.filter(function (w) { return G.hostile(u, w) && G.standing(w) && RU.canAct(w); }), rm2 = G.reach(u, T.move), cov = null, cc = Infinity, ox = u.x, oy = u.y;
      Object.keys(rm2).forEach(function (k) {
        var e = rm2[k]; if (!e.stand || e.cost >= cc || (e.x === ox && e.y === oy)) return;
        u.x = e.x; u.y = e.y;
        try {
          if (foesAll.every(function (f) { return B.seenBy(f, u) < 2; }) && !G.foesNear(u, e.x, e.y, 5).length && visibleFrom(u, e.x, e.y, hs).some(function (w) { return G.range(u, w, e.x, e.y) <= ra.range[1]; })) { cov = e; cc = e.cost; }
        } finally { u.x = ox; u.y = oy; }
      });
      if (cov) { yield* walkTo(B, u, cov); if (u.dead || u.hp <= 0) return true; if (!(yield* volley(B, u))) { B.card(['{g}' + the(B, u) + ' has no clear shot.{/}']); yield 12; } return true; }
    }
    // the Dash to close: out of reach by the walk, in reach by the walk and the Dash
    var rc = reachOf(u, hs), can = function (mv) { var m = G.reach(u, mv); return hs.some(function (t) { return Object.keys(m).some(function (k) { var e = m[k]; return e.stand && G.dist(u, t, e.x, e.y) <= rc; }); }); };
    if (hs.some(function (w) { return G.dist(u, w) <= rc; }) || can(T.move) || !can(T.move + u.speed)) return false;
    yield* B.exec(u, { do: 'cdash' });
    return false;
  }
  // ------------------------------------------------------------------ a burrower (the bulette, SRD 5.1 "burrow 40 ft."; Griz 10-01d: "go ahead and
  // wire in the bulette"). Under the ground it is out of every reach -- u.under for the look (its mound: js/ui.js), u.ethereal for the rules, so no
  // blow, spell or opportunity attack finds it and it passes under feet -- and it hunts by its tremorsense (blindsight on the sheet). Up, with
  // someone in its reach, it fights where it stands (brute), unless it is bloodied with two at it; with no one in reach, or so pressed, it dives
  // (its Burrow row), goes under to the one it wants and comes up beside them (its Emerge row) -- or 15 to 30 ft off when its Leap is ready, the
  // jump the Deadly Leap asks for -- and fights. It comes up only where its body has room, and stays up through the party's turns (the seat's
  // call, 10-01d: never up, bite and down again in one turn). Its ground is any open floor, never the rock (SRD 5.1: "A monster can't burrow
  // through solid rock"), and not a map whose floor is worked stone (a map's `noBurrow`). Moving under, it has its burrow speed
  function canDig(B, u) { return u.burrow > 0 && G.foot(u).every(function (q) { return !G.solidFloor(q[0], q[1]); }) && !u.conds.restrained && !u.conds.prone && !(u.holding && u.holding.length); } // (not off worked stone: a map's noBurrow, data/maps.js)
  function* sink(B, u) {
    // (under from the first frame of the row: js/ui.js plays the row and then holds its last frame, whatever the pace -- a row played
    // "once" that ran out before the wait did fell back to idle, and he stood whole on the floor before he went: Griz's fight, 10-01d)
    u.under = true; u.ethereal = true;
    u.anim = 'burrow'; u.animT = B.t; D.sfx('earth'); if (!u.earthGlide) FX.ring(u, 'stone', 30);
    // (Earth Glide, the xorn's: "the xorn doesn't disturb the material it moves through" -- no dust, no mound, and nothing to follow)
    B.card(u.earthGlide ? ['{r}' + the(B, u) + '{/} sinks into the floor like a stone into water.  {g}(Earth Glide: it cannot be seen, struck or followed till it comes up){/}']
      : ['{r}' + the(B, u) + '{/} dives into the ground!  {g}(burrowing: it cannot be seen, struck or blocked till it comes up){/}'], 300);
    yield Math.max(24, D.spr.duration(u.sheet, 'burrow') || 0);
    u.anim = 'idle';
  }
  function* rise(B, u, tgt) {
    u.under = false; u.ethereal = false; B.focus(u);
    if (tgt) u.facing = B.faceTo(u, tgt);
    u.anim = 'reveal'; u.animT = B.t; D.sfx('earth'); FX.ring(u, 'stone', 40);
    B.card(['{r}' + the(B, u) + '{/} ' + (u.earthGlide ? 'rises out of the floor' : 'bursts up out of the ground') + (tgt ? (G.dist(u, tgt) <= reachOf(u) ? ' beside ' : ' near ') + tgt.name : '') + '!'], 300);
    yield Math.max(24, D.spr.duration(u.sheet, 'reveal') || 0);
    u.anim = 'idle';
    // up, it sees: one hidden that it now sees clearly is found, as on a step (battle.js moveAlong; SRD 5.1, "You can't hide from a creature that can see you clearly" -- 10-02)
    B.findsHidden(u);
    if (B.readyHook) yield* B.readyHook(u); // (up into a readier's reach or sight: the readied strikes -- battle.js exec 'ready', 10-02)
  }
  function* burrower(B, u) {
    var T = u.turn, hs = heroes(B, u), L = u.leap, pressed = false;
    if (!u.under) {
      var inReach = hs.filter(function (w) { return G.dist(u, w) <= reachOf(u); });
      pressed = u.hp <= u.maxhp / 2 && inReach.length >= 2;
      // (a burrower with `walkWithin` walks to one that close, on its feet -- the xorn, 15 ft: Griz, 10-01d, "have them walk within 15")
      var walks = !inReach.length && u.walkWithin && hs.some(function (w) { return G.dist(u, w) <= u.walkWithin; });
      if (inReach.length) u.walkOn = false; // (up and walking since the ground got it no nearer, below: on its feet till one is in reach)
      if (!hs.length || !canDig(B, u) || (inReach.length && !pressed) || walks || u.walkOn) { yield* brute(B, u); yield* diveAfter(B, u); return; }
      yield* sink(B, u);
    }
    var all = hs;
    if (pressed) { var away = hs.filter(function (w) { return inReach.indexOf(w) < 0; }); if (away.length) hs = away; } // (somewhere else: not the two at it)
    // the Leap's recharge, before it picks where to come up (brute does not roll it again this turn)
    if (L && !L.ready && D.d(6) >= L.recharge) L.ready = true;
    T.recharged = true;
    if (!hs.length) { B.card([u.earthGlide ? '{g}Nothing shows where it went.{/}' : '{g}The ground heaves: something moves under it.{/}'], 160); yield 16; return; }
    var m0 = T.move, cap = Math.min(m0, u.burrow), rm = G.reach(u, cap, { ghost: true }), leapNow = !!(L && L.ready && T.action);
    // where to come up: beside the weakest it can reach this turn (or, Leap ready, 15-30 ft off with a clear jump), the shortest dig first
    // (11-14, the AI lane's §2.8, the Leap's pick: it came up 15-30 ft off for a leap that then found no landing -- its targets in a corridor among the fallen -- and stood there
    // where the party could reach it, no attack, no dive. A target for the leap band now needs a free landing beside it, as leap() looks for one)
    var lands = {};
    function landsBeside(t) {
      if (lands[t.id] != null) return lands[t.id];
      var ok = false;
      for (var y = t.y - u.size; y <= t.y + (t.size || 1) && !ok; y++) for (var x = t.x - u.size; x <= t.x + (t.size || 1) && !ok; x++) if (G.canStand(u, x, y) && G.dist(u, t, x, y) <= 5) ok = true;
      return (lands[t.id] = ok);
    }
    function pick(leapBand) {
      var best = null, bs = Infinity;
      hs.forEach(function (t) {
        if (leapBand && !landsBeside(t)) return;
        Object.keys(rm).forEach(function (k) {
          var e = rm[k], d = G.dist(u, t, e.x, e.y);
          if (leapBand ? d < 15 || d > Math.min(30, L.range) : d > reachOf(u)) return;
          if (!G.canStand(u, e.x, e.y)) return; // (room for its body: it comes up where no one stands)
          if (leapBand && !G.los(u, t, e.x, e.y).clear) return;
          var s = (t.hp / t.maxhp) * 100 + e.cost / 5;
          if (pressed) s += 60 * all.filter(function (w) { return w !== t && G.dist(u, w, e.x, e.y) <= reachOf(u); }).length; // (it dove to get clear: not up among them again)
          if (s < bs) { bs = s; best = { e: e, t: t }; }
        });
      });
      return best;
    }
    var up = (leapNow && pick(true)) || pick(false);
    if (!up) {
      // no one it can come up beside this turn
      var near = hs.slice().sort(function (a, b) { return G.dist(u, a) - G.dist(u, b); })[0], e0 = approach(u, near, rm);
      var e1 = Object.keys(rm).map(function (k) { return rm[k]; }).filter(function (e) { return e.stand && G.canStand(u, e.x, e.y); }).sort(function (a, b) { return G.dist(u, near, a.x, a.y) - G.dist(u, near, b.x, b.y) || a.cost - b.cost; })[0];
      // ... up where it can still walk to one and strike this turn (10-29, Griz: "tell notes to re-evaluate bullette et. all AI to see if it accounts for targets being on a solid
      // road" -- a xorn under the ground beside the Seam's road dug to the road's edge with all its move, came up into the readied blows and "paces: it cannot get at anyone"):
      // the dig and the walk are one move (SRD 5.1, more than one speed: what is moved comes off the next), so the square to come up on is one whose dig and walk to striking
      // range together fit the move -- a target on the made road it cannot come up beside (worked stone, data/maps.js noBurrow), or one boxed in by the walls and the fallen
      // (the Breach's road with three down round Vivian, 10-02, where it stayed under for good before)
      var stA = null, sA = Infinity;
      hs.forEach(function (t) {
        if (!landsBeside(t)) return; // (no room for its body beside that one: up and walking it only stands there -- 11-14, the Leap's pick)
        Object.keys(rm).forEach(function (k) {
          var e = rm[k]; if (!e.stand || !G.canStand(u, e.x, e.y)) return;
          var need = Math.max(0, G.dist(u, t, e.x, e.y) - reachOf(u)); if (need > m0 - e.cost) return;
          var s = (t.hp / t.maxhp) * 100 + e.cost / 5 + need / 5; if (s < sA) { sA = s; stA = { e: e, t: t }; }
        });
      });
      if (stA) {
        T.move = cap; yield* walkTo(B, u, stA.e, { ghost: true }); T.move = Math.max(0, m0 - (cap - T.move));
        if (u.dead || u.hp <= 0) return;
        yield* rise(B, u, stA.t);
        if (u.dead || u.hp <= 0) return;
        yield* brute(B, u);
        yield* diveAfter(B, u);
        return;
      }
      // ... none: nearer under the ground while that gets it nearer, and stays under (out of every reach) till it can come up and strike
      if (e0 && G.dist(u, near, e0.x, e0.y) < G.dist(u, near)) {
        T.move = cap; yield* walkTo(B, u, e0, { ghost: true }); T.move = Math.max(0, m0 - (cap - T.move));
        B.card([u.earthGlide ? '{g}Nothing shows where it went.{/}' : '{g}The ground heaves: something moves under it' + (near ? ', toward ' + near.name : '') + '.{/}'], 200); yield 16;
        return;
      }
      // ... and when going under gets it no nearer at all (worked stone between it and them: a made road it cannot pass under, data/maps.js noBurrow -- 10-29, the Seam's xorns
      // waited under for good across the road from the four), up at the nearest it can stand in, and on its feet till one is in reach (u.walkOn): over the road, not under it
      if (e1 && (!e0 || G.dist(u, near, e0.x, e0.y) >= G.dist(u, near))) {
        T.move = cap; yield* walkTo(B, u, e1, { ghost: true }); T.move = Math.max(0, m0 - (cap - T.move));
        if (u.dead || u.hp <= 0) return;
        yield* rise(B, u, near); if (u.dead || u.hp <= 0) return;
        u.walkOn = true; yield* brute(B, u); yield* diveAfter(B, u); return;
      }
      if (e0 && (e0.x !== u.x || e0.y !== u.y)) { T.move = cap; yield* walkTo(B, u, e0, { ghost: true }); T.move = Math.max(0, m0 - (cap - T.move)); }
      B.card([u.earthGlide ? '{g}Nothing shows where it went.{/}' : '{g}The ground heaves: something moves under it' + (near ? ', toward ' + near.name : '') + '.{/}'], 200); yield 16;
      return;
    }
    T.move = cap; yield* walkTo(B, u, up.e, { ghost: true }); T.move = Math.max(0, m0 - (cap - T.move));
    if (u.dead || u.hp <= 0) return;
    yield* rise(B, u, up.t);
    if (u.dead || u.hp <= 0) return; // (the readied strikes may have ended it as it came up)
    yield* brute(B, u); // (the Leap if it is ready, else the bite)
    yield* diveAfter(B, u);
  }
  // ------------------------------------------------------------------ THE SHARK (the bulette since 12-08, data/foes.js `shark`; Griz: "have the bullette combat AI reworked as
  // you describe", after "he seems to just sit on the road and fight" -- the lanes desk's six points). It never stands and trades blows. (1) Under, it follows footfalls: its
  // tremorsense, the ones on the ground (nothing aloft: magic.js seeWhy). (2) It picks the tightest clump -- the landing over the most of them -- since the Deadly Leap pays by
  // how many it comes down on (SRD 5.1: "land on its feet in a space that contains one or more other creatures. Each of those creatures..."). (3) It comes up 15 to 30 ft off
  // and jumps (Standing Leap, a long jump of 30 ft; the Deadly Leap asks a jump of 15 ft or more "as part of its movement", and each foot of a jump is a foot of the move --
  // SRD 5.1 Jumping), comes down on them, and stays up; its next turn it bites one flat beside it. (4) Bitten, it goes under where it stands -- the blows of those beside it
  // first, Intelligence 2 and no Disengage -- and circles off for another run. (5) Worked stone (a map's noBurrow) it never digs under nor stays on: it comes up on the verge
  // and leaps onto the road, and walks back off it to the dirt -- or, the way off stood in, leaps off it (sharkHop, 12-09; dev/bench16.js mode=bulette1209). (6) It fights to the death (RULED 12-08, Griz: "the feared stuff just huddles at the corners of the map until you come kill it - a bullette retreat would just keep it under ground, let's call it too stupid to run and make it fight to the death"): no hit points at which it leaves.
  // Under, it is out of every reach as any burrower is (sink, rise above: no blow, spell or opportunity attack finds it); a READY meets it as it comes up (rise)
  // and as its jump comes down within reach (sharkLeap), as the 10-06 Leap by the SRD has it. dev/bench16.js mode=bulette1208
  function sqFt(ax, ay, bx, by) { return 5 * Math.max(Math.abs(ax - bx), Math.abs(ay - by)); }
  function upAt(u, x, y, o) { var un = u.under, et = u.ethereal; u.under = false; u.ethereal = false; try { return G.canStand(u, x, y, o); } finally { u.under = un; u.ethereal = et; } } // (room for its body up there, whether it is under now or not)
  function stoneAt(u, x, y) { return G.foot(u, x, y).some(function (q) { return G.solidFloor(q[0], q[1]); }); }
  function felt(B, u) { return heroes(B, u).filter(function (w) { return !w.object && !G.aloft(w); }); } // (tremorsense: what stands on the ground)
  // every landing over one or more of them: its body's squares free of walls and of anyone but the ones it comes down on -- no ally, no one down and dying (it feels the walking,
  // not the fallen), no one bigger than Medium -- and a square beside each of them to be put out on, outside its body (SRD 5.1: "pushed 5 feet out of the bulette's space into
  // an unoccupied space of the creature's choice"; the farthest from it, the one a creature would choose)
  AI.sharkLandings = function (B, u, hs) {
    var s = u.size || 1, seen = {}, out = [];
    hs.forEach(function (h) {
      for (var y = h.y - s + 1; y <= h.y + (h.size || 1) - 1; y++) for (var x = h.x - s + 1; x <= h.x + (h.size || 1) - 1; x++) {
        var key = x + ',' + y; if (seen[key]) continue; seen[key] = 1;
        if (!upAt(u, x, y, { ghost: true })) continue;
        var fp = G.foot(u, x, y), inFp = function (q) { return fp.some(function (p) { return p[0] === q[0] && p[1] === q[1]; }); };
        var occ = B.units.filter(function (w) { return w !== u && G.present(w) && !w.left && !G.aloft(w) && G.foot(w).some(inFp); }); // (one in the air over it is not in its space: a giant bat 20 ft up, aileads1114 s10)
        if (!occ.length || occ.some(function (w) { return hs.indexOf(w) < 0 || (w.size || 1) > 1 || !(w.hp > 0); })) continue;
        var taken = {}, outs = [], ok = true, cx = x + (s - 1) / 2, cy = y + (s - 1) / 2;
        fp.forEach(function (p) { taken[p[0] + ',' + p[1]] = 1; });
        occ.forEach(function (w) {
          if (!ok) return; var best = null, bd = -1;
          for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
            var qx = w.x + dx, qy = w.y + dy; if (taken[qx + ',' + qy] || !G.canStand(w, qx, qy)) continue;
            var d = Math.hypot(qx - cx, qy - cy); if (d > bd) { bd = d; best = [qx, qy]; }
          }
          if (!best) { ok = false; return; }
          taken[best[0] + ',' + best[1]] = 1; outs.push([w, best]);
        });
        if (ok) out.push({ x: x, y: y, occ: occ, outs: outs, stone: stoneAt(u, x, y) });
      }
    });
    return out;
  };
  // the best run this turn: from a square it can come up on (under: any its dig reaches; up: where it stands), a jump of 15 to 30 ft, clear, onto the landing over the most
  // of them; the dig and the jump one move (SRD 5.1, more than one speed). A landing on the made road is a little worse than one on dirt (it must walk off it), never refused
  AI.sharkPlan = function (B, u, hs) {
    var T = u.turn, L = u.leap; if (!L || !T || !T.action) return null;
    var ls = AI.sharkLandings(B, u, hs); if (!ls.length) return null;
    var tos = [];
    if (u.under) { var rm = G.reach(u, Math.min(T.move, u.burrow), { ghost: true }); Object.keys(rm).forEach(function (k) { var e = rm[k]; if (e.stand && upAt(u, e.x, e.y) && !stoneAt(u, e.x, e.y)) tos.push(e); }); }
    else tos.push({ x: u.x, y: u.y, cost: 0, here: true });
    var best = null, bs = -Infinity;
    ls.forEach(function (l) {
      tos.forEach(function (e) {
        var j = sqFt(e.x, e.y, l.x, l.y); if (j < 15 || j > 30 || e.cost + j > T.move) return;
        var sc = l.occ.length * 1000 - (l.stone ? 40 : 0) - e.cost - j; if (sc <= bs) return;
        if (!G.los(u, l.occ[0], e.x, e.y).clear) return;
        bs = sc; best = { e: e, l: l, j: j };
      });
    });
    return best;
  };
  // the jump and the landing (the Deadly Leap, SRD 5.1): the jump comes off the move; the readied strikes as it comes down within reach, before the landing (10-06, "SRD the
  // leap"); then each in its space saves, STR or DEX, their choice -- failed, prone and the full damage; saved, half -- and every one of them is put out beside its body (the
  // SRD puts out the ones who saved; the failed, knocked flat, the seat's lean: out beside it too, flat, since two bodies never share a square on this grid)
  function* sharkLeap(B, u, p) {
    var T = u.turn, L = u.leap, l = p.l, abs = L.abs || ['dex'];
    T.action = 0; T.move = Math.max(0, T.move - p.j); L.ready = false;
    B.card(['{r}' + the(B, u) + '{/} leaps ' + p.j + ' ft  {g}(Standing Leap: the jump is its move){/}'], 200);
    u.tween = { fx: u.x, fy: u.y, fz: 60, t: 0, dur: B.pace(22, true) }; u.x = l.x; u.y = l.y;
    u.facing = B.faceTo(u, l.occ[0]); u.anim = 'attack'; u.animT = B.t; D.sfx('crit');
    if (B.readyHook && B.readyArmed && B.readyArmed()) { yield* B.readyHook(u); if (u.dead || u.hp <= 0) { u.anim = 'idle'; return; } }
    var hit = l.occ.filter(function (w) { return !w.dead && w.hp > 0; });
    T.attacked = (T.attacked || 0) + 1;
    var parts = (L.dmg || [[L.dice, 'bludgeoning']]).map(function (q) { var r = D.roll(q[0]); return { type: q[1], r: r, txt: q[0] + ' ' + RU.fmtRolls(r.rolls) + ' = ' + r.total + ' ' + q[1] }; });
    var tot = parts.reduce(function (a, q) { return a + q.r.total; }, 0), lines = ['{r}' + the(B, u) + '{/} comes down on ' + hit.map(function (w) { return w.name; }).join(', ') + ' like a falling wall!  {g}(Deadly Leap){/}', D.STREAM ? '' : '  ' + parts.map(function (q) { return q.txt; }).join('  +  ') + '  ' + abs.map(function (a) { return a.toUpperCase(); }).join(' or ') + ' DC ' + L.dc + (abs.length > 1 ? ' (their choice)' : '')], hurt = [];
    yield 24;
    hit.forEach(function (w) {
      var ab = RU.bestSave(w, abs), sv = RU.save(w, ab, L.dc, false, null, tot), ev = ab === 'dex' && RU.evasion(w);
      var share = parts.map(function (q) { return sv.ok ? (ev ? 0 : Math.floor(q.r.total / 2)) : (ev ? Math.floor(q.r.total / 2) : q.r.total); }), n = share.reduce(function (a, x) { return a + x; }, 0);
      var flat = !sv.ok && !w.noProne && !RU.immuneTo(w, 'prone') && !(D.features && D.features.holdGround && D.features.holdGround(B, w, 'prone'));
      lines.push('  ' + w.name + ': ' + ab.toUpperCase() + ' ' + RU.saveText(sv) + ' ' + (sv.ok ? '{n}saved: pushed out{/}' : flat ? '{o}failed: knocked flat beside it{/}' : '{o}failed{/}') + '  {r}' + n + '{/}' + (parts.length > 1 ? ' (' + share.join(' + ') + ')' : ''));
      hurt.push([w, share]); if (flat) w.conds.prone = true;
    });
    l.outs.forEach(function (o) { var w = o[0]; if (w.dead) return; w.tween = { fx: w.x, fy: w.y, t: 0, dur: B.pace(10, true) }; w.x = o[1][0]; w.y = o[1][1]; if (B.forced) B.forced(w); });
    B.card(lines, 400);
    hurt.forEach(function (h) { FX.slash(h[0], D.PAL.ramps.red[4]); parts.forEach(function (q, i) { if (h[1][i] > 0 && !h[0].dead && h[0].hp > 0) B.hurt(h[0], h[1][i], q.type); }); });
    if (B.readyForced) yield* B.readyForced(); // (put out into a readier's reach: battle.js forced)
    yield 34; u.anim = 'idle';
  }
  // corked on the stone (no dirt its walk reaches: they stand across the way off -- the Breach's south chute, seed 22 at level 3, 12-09): off it by its Standing Leap, a jump
  // of 15 to 30 ft over them to the nearest dirt it can come down on with 5 ft left to dive -- the blows of those beside it as it leaves their reach (B.provoke), no Deadly Leap
  // (no one in the space it lands in). With no such jump it stays and bites, as before
  function* sharkHop(B, u, hs) {
    var T = u.turn, top = Math.min(30, T.move - 5), best = null, bs = Infinity;
    if (top < 15 || !(u.leap)) return;
    for (var y = u.y - 6; y <= u.y + 6; y++) for (var x = u.x - 6; x <= u.x + 6; x++) {
      var j = sqFt(u.x, u.y, x, y); if (j < 15 || j > top) continue;
      if (stoneAt(u, x, y) || !G.canStand(u, x, y) || !G.losPoint(u.x, u.y, x, y)) continue;
      var near = hs.length ? Math.min.apply(null, hs.map(function (w) { return G.dist(u, w, x, y); })) : 0, sc = j - 0.01 * Math.min(near, 60); // (the shortest jump; of those, farther from them)
      if (sc < bs) { bs = sc; best = { x: x, y: y, j: j }; }
    }
    if (!best) return;
    B.card(['{r}' + the(B, u) + '{/} leaps off the stone, ' + best.j + ' ft over them.  {g}(Standing Leap: it cannot dig through worked stone, and they stand in its way){/}'], 200);
    yield* B.provoke(u, 'leaping off the stone');
    if (u.dead || u.hp <= 0) return;
    T.move = Math.max(0, T.move - best.j);
    u.tween = { fx: u.x, fy: u.y, fz: 60, t: 0, dur: B.pace(22, true) }; u.x = best.x; u.y = best.y; D.sfx('crit');
    yield 24;
  }
  // under again: the blows of those beside it as it goes (it does not Disengage), then off under the ground -- out to circle at the leap's distance from the nearest.
  // Off worked stone first, walking: the nearest dirt it can reach, and down there if 5 ft of the move is left. True when it went under
  function* sharkUnder(B, u) {
    var T = u.turn;
    if (u.under || u.dead || u.hp <= 0) return !!u.under;
    if (u.conds.prone && !RU.rise(B, u)) return false;
    if (!canDig(B, u) && stoneAt(u, u.x, u.y) && T.move > 0) {
      var rm = G.reach(u, T.move), dirt = null, dc = Infinity, hs0 = felt(B, u);
      Object.keys(rm).forEach(function (k) { var e = rm[k]; if (!e.stand || stoneAt(u, e.x, e.y) || !G.canStand(u, e.x, e.y)) return; var sc = e.cost + (e.cost + 5 <= T.move ? 0 : 1000) - 0.01 * Math.min.apply(null, hs0.map(function (w) { return G.dist(u, w, e.x, e.y); }).concat([60])); if (sc < dc) { dc = sc; dirt = e; } });
      if (dirt) { B.card(['{r}' + the(B, u) + '{/} lumbers off the stone.  {g}(it cannot dig through worked stone){/}'], 200); yield* walkTo(B, u, dirt); }
      else yield* sharkHop(B, u, hs0);
      if (u.dead || u.hp <= 0) return false;
    }
    if (!canDig(B, u) || T.move < 5) return false;
    yield* B.provoke(u, 'diving under');
    if (u.dead || u.hp <= 0 || !canDig(B, u)) return false;
    yield* sink(B, u); T.move -= 5;
    var hs = felt(B, u), cap = Math.min(T.move, Math.max(0, u.burrow - 5)), rm2 = G.reach(u, cap, { ghost: true }), far = null, fd = -Infinity;
    Object.keys(rm2).forEach(function (k) {
      var e = rm2[k], dmin = hs.length ? Math.min.apply(null, hs.map(function (w) { return G.dist(u, w, e.x, e.y); })) : 0;
      var sc = -Math.abs(dmin - 20) - e.cost / 50; if (sc > fd) { fd = sc; far = e; } // (circling: 20 ft off the nearest, inside the next turn's jump)
    });
    if (far && (far.x !== u.x || far.y !== u.y)) { var m0 = T.move; T.move = cap; yield* walkTo(B, u, far, { ghost: true }); T.move = Math.max(0, m0 - (cap - T.move)); }
    return true;
  }
  function* shark(B, u) {
    var T = u.turn, hs = felt(B, u), reach = reachOf(u), wasUnder = !!u.under;
    if (u.conds.restrained || u.conds.grappled || (u.holding && u.holding.length)) { yield* brute(B, u); return; } // (held: it bites what it can)
    if (!hs.length) { if (!u.under) yield* sharkUnder(B, u); B.card(['{g}The ground heaves: something moves under it.{/}'], 160); yield 16; return; }
    if (!u.under) {
      // up: (3) the bite on one flat beside it -- else whoever is beside it -- then (4) under again
      var bs = hs.filter(function (w) { return G.dist(u, w) <= reach; }).sort(function (a, b) { return (b.conds.prone ? 1 : 0) - (a.conds.prone ? 1 : 0) || a.hp / a.maxhp - b.hp / b.maxhp; });
      if (u.conds.prone && !RU.rise(B, u)) { yield* brute(B, u); return; }
      if (bs.length && T.action) {
        u.facing = B.faceTo(u, bs[0]); T.action = 0; T.attacked = (T.attacked || 0) + 1; u.surfacedWait = false;
        yield* B.attack(u, bs[0], u.attacks.bite); if (u.dead || u.hp <= 0) return;
        yield* sharkUnder(B, u); return;
      }
      // no one beside it: a run from where it stands if there is one, else under and on
      var p0 = AI.sharkPlan(B, u, hs);
      if (p0) { u.surfacedWait = false; yield* sharkLeap(B, u, p0); return; }
      if (u.surfacedWait && !stoneAt(u, u.x, u.y)) { B.card(['{g}' + the(B, u) + ' waits at the edge of the stone, feeling for footfalls.{/}'], 200); yield 16; return; } // (they stand where it cannot come at them: it stays up, on the dirt, where they can come at it)
      if (!(yield* sharkUnder(B, u))) return;
      if (u.dead || u.hp <= 0) return;
      hs = felt(B, u);
    }
    // under: (2) the clump, (3) up and the leap
    var p = AI.sharkPlan(B, u, hs);
    if (p) {
      u.surfacedWait = false;
      var m0 = T.move, cap = Math.min(m0, u.burrow);
      if (p.e.x !== u.x || p.e.y !== u.y) { T.move = cap; yield* walkTo(B, u, p.e, { ghost: true }); T.move = Math.max(0, m0 - (cap - T.move)); }
      if (u.x !== p.e.x || u.y !== p.e.y) { B.card(['{g}The ground heaves: something moves under it.{/}'], 160); yield 16; return; } // (the dig fell short: it waits under)
      yield* rise(B, u, p.l.occ[0]); if (u.dead || u.hp <= 0) return;
      if (T.move >= p.j && T.action) { yield* sharkLeap(B, u, p); return; }
      return;
    }
    // no run this turn (no landing over them, no takeoff in reach): up beside one it can bite -- one flat first -- and under again with what is left, the old way;
    // else nearer under the ground, following the footfalls; and when the ground takes it no nearer (they stand deep on the made road), up on the verge nearest them
    var m1 = T.move, cap1 = Math.min(m1, u.burrow), rm = G.reach(u, cap1, { ghost: true }), up = null, us = Infinity;
    if (T.action) hs.forEach(function (t) {
      Object.keys(rm).forEach(function (k) {
        var e = rm[k]; if (!e.stand || !upAt(u, e.x, e.y) || G.dist(u, t, e.x, e.y) > reach) return;
        var s = (t.conds.prone ? 0 : 100) + (t.hp / t.maxhp) * 50 + e.cost / 5; if (s < us) { us = s; up = { e: e, t: t }; }
      });
    });
    if (up) {
      T.move = cap1; yield* walkTo(B, u, up.e, { ghost: true }); T.move = Math.max(0, m1 - (cap1 - T.move));
      if (u.dead || u.hp <= 0) return;
      yield* rise(B, u, up.t); if (u.dead || u.hp <= 0) return;
      if (G.standing(up.t) && G.dist(u, up.t) <= reach && T.action) { u.facing = B.faceTo(u, up.t); T.action = 0; T.attacked = (T.attacked || 0) + 1; yield* B.attack(u, up.t, u.attacks.bite); if (u.dead || u.hp <= 0) return; yield* sharkUnder(B, u); }
      return;
    }
    var near = hs.slice().sort(function (a, b) { return G.dist(u, a) - G.dist(u, b); })[0], cl = near, cn = -1;
    hs.forEach(function (t) { var n = hs.filter(function (w) { return G.dist(w, t) <= 10; }).length; if (n > cn || (n === cn && G.dist(u, t) < G.dist(u, cl))) { cn = n; cl = t; } }); // (the tightest knot of footfalls)
    var e0 = null, d0 = G.dist(u, cl);
    Object.keys(rm).forEach(function (k) { var e = rm[k]; if (!e.stand) return; var d = Math.abs(G.dist(u, cl, e.x, e.y) - 20) + e.cost / 50; if (G.dist(u, cl, e.x, e.y) < d0 && (!e0 || d < e0.s)) e0 = { e: e, s: d }; });
    if (e0) {
      T.move = cap1; yield* walkTo(B, u, e0.e, { ghost: true }); T.move = Math.max(0, m1 - (cap1 - T.move));
      B.card(['{g}The ground heaves: something moves under it, toward ' + cl.name + '.{/}'], 200); yield 16; return;
    }
    // the ground takes it no nearer: up on the verge nearest them, on its feet where they can see it -- never out on the stone. Only from a turn it began under: one that dove
    // this turn has spent its move getting there, and waits under for the next (roads1029: up beside no one at the end of a dive, into the readied blows for nothing)
    var v = null, vs = Infinity;
    if (!wasUnder) { B.card(['{g}The ground heaves: something moves under it.{/}'], 160); yield 16; return; }
    Object.keys(rm).forEach(function (k) { var e = rm[k]; if (!e.stand || !upAt(u, e.x, e.y)) return; var d = G.dist(u, cl, e.x, e.y) + e.cost / 50; if (d < vs) { vs = d; v = e; } });
    if (v) {
      T.move = cap1; yield* walkTo(B, u, v, { ghost: true }); T.move = Math.max(0, m1 - (cap1 - T.move));
      if (u.dead || u.hp <= 0) return;
      yield* rise(B, u, cl); u.surfacedWait = true; return;
    }
    B.card(['{g}The ground heaves: something moves under it.{/}'], 160); yield 16;
  }
  // ... and under again, the bite given (10-02, handoff-2026-10-01-the-tendrils-and-ready §4.2; Griz's rule, 10-01d: "If the mechanics allow it and a smart player or AI would
  // do it, we'll allow it" -- the seat's call of 10-01d that kept it up through the party's turns is lifted now that READY answers it): a foe with `diveAfter` (data/foes.js:
  // the bulette) that has 5 ft of its move left after the bite goes under where it stands -- out of everyone's reach at once, so those beside it that see it get their
  // opportunity attacks first (battle.js provoke) -- and digs on with what is left, as far from them as that goes; next turn it comes up again beside the weakest. The
  // xorn the same since 10-06 (data/foes.js xorn: RULED, "8/10 is improvement"; it had stayed up and fought on the seat's call)
  function* diveAfter(B, u) {
    var T = u.turn;
    // (bite AND dive: a turn it came up and struck at no one -- the Leap recharged, it surfaced 15-30 ft off and found no landing -- it stays up, as before, where they can
    // get at it; diving after nothing made the Breach a fight nobody could end, the bench's 600 s, 10-02)
    if (u.dead || u.hp <= 0 || u.under || !(D.FOES[u.kind] && D.FOES[u.kind].diveAfter) || !canDig(B, u) || T.move < 5 || !(T.attacked > 0)) return;
    yield* B.provoke(u, 'diving under');
    if (u.dead || u.hp <= 0 || !canDig(B, u)) return;
    yield* sink(B, u); T.move -= 5;
    var hs = heroes(B, u), cap = Math.min(T.move, Math.max(0, u.burrow - 5)), rm = G.reach(u, cap, { ghost: true }), far = null, fd = -Infinity;
    Object.keys(rm).forEach(function (k) { var e = rm[k], dmin = hs.length ? Math.min.apply(null, hs.map(function (w) { return G.dist(u, w, e.x, e.y); })) : 0, sc = dmin - e.cost / 50; if (sc > fd) { fd = sc; far = e; } });
    if (far && (far.x !== u.x || far.y !== u.y)) { var m0 = T.move; T.move = cap; yield* walkTo(B, u, far, { ghost: true }); T.move = Math.max(0, m0 - (cap - T.move)); }
    B.card([u.earthGlide ? '{g}Nothing shows where it went.{/}' : '{g}The ground heaves: it is off under the floor.{/}'], 160); yield 16;
  }
  // up a rope to a fight above (10-05, Griz: "dwarves climbing ropes (much less getting from barrel and tossing)" -- the garrison out of the vault doors paced on the street, "it cannot get at
  // anyone", while the giants broke the glass above it, two ropes hanging there): one of size 1 with no climb of its own, its target a level above. A rope already hanging from up there --
  // the one it hangs on, or the nearest whose foot it reaches -- climbed as far as the move pays (exec 'ropeclimb' with its rung: no question), the Dash first when nothing else wants the
  // action; none it can reach this turn, walk for the nearest's foot. No rope up: its own Rope & Grapple (a lent ally's, never the party's pack -- Griz: "each trooper get one grappling hook
  // ... had to send barley back coz the troopers kept throwing them"; the party's pack for one of the party's own) thrown from the FOOT of the face under the lip nearest its target ("especially
  // if that means throw from the bottom": walked there first, thrown when it stands there with the action); none, a Rope & Grapple out of the bucket first (free, one a turn). True when it did any
  // of it. Every brute that wants it -- not this fight's alone: it only fires where a rope hangs, or the map has a face and a rope to throw (10-05, Griz: "is the rope code something we should
  // leave in for NPCs")
  function hasRope(B, u) { if (u.ownRope != null) return u.ownRope > 0; return u.side === 'party' && (B.inv || []).some(function (x) { return x.id === 'rope' && x.n > 0; }); }
  // the lips of the face at level z near (cx, cy) a rope can be set on, each with the square under it the rope hangs to (Battle.ropeSq read as if one stood on the lip)
  function doorway(B, q) { var ds = ((B.fight && B.fight.arrive && B.fight.arrive.doors) || []).slice(); (B.passages || []).forEach(function (p) { ds.push(p.at, p.to); }); return ds.some(function (d) { return d && d[0] === q[0] && d[1] === q[1]; }); }
  function lipsNear(B, z, cx, cy, r) {
    var out = [], st = G.map.def.step;
    for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) {
      var x = cx + dx, y = cy + dy, s = G.map.at(x, y); if (!s || !s.walk || Math.abs(G.map.gz(x, y) - z) > st) continue;
      var q = D.Battle.ropeSq(B, { x: x, y: y, size: 1, id: 'probe' }, x, y); if (q && q.top && !doorway(B, q.foot)) out.push({ at: [x, y], foot: q.foot }); // (not down onto a doorway: the vault's doors are the party's way in and out)
    }
    return out;
  }
  function* ropeUp(B, u, tgt) {
    var T = u.turn, st = G.map.def.step, Bt = D.Battle;
    if (!tgt || (u.size || 1) > 1 || u.climbs || u.flies || !(T.move > 0) || u.conds.restrained || u.conds.grappled || u.under) return false;
    if (u.ownRope == null && (u.ally || u.guest)) u.ownRope = 0; // (a lent ally or a story guest -- Pyro -- throws its own, never the party's pack: 10-05)
    var zU = G.gzAt(u, u.x, u.y), zT = G.gzAt(tgt, tgt.x, tgt.y), hangR = u.hang && G.hanging(u) && u.hang.rope;
    if (!hangR && zT <= zU + 2 * st) return false; // (not above it: the walk is the way)
    var ropes = (B.ropes || []).filter(function (r) {
      if (r.cut) return false; if (hangR) return r === hangR;
      var zTop = G.map.gz(r.at[0], r.at[1]), h = Bt.ropeHanger(B, r);
      return zTop > zU + st && zTop >= zT - 2 * st && (!h || h === u);
    });
    var rm = G.reach(u, T.move), best = null;
    ropes.forEach(function (r) {
      var here = hangR === r || (u.x === r.foot[0] && u.y === r.foot[1]), e = here ? { cost: 0, stand: true } : rm[r.foot[0] + ',' + r.foot[1]];
      if (!e || !e.stand) return;
      var sc = (e.cost || 0) + G.dist({ x: r.at[0], y: r.at[1], size: 1 }, tgt);
      if (!best || sc < best.sc) best = { r: r, cost: e.cost || 0, sc: sc };
    });
    if (best) {
      var r = best.r, zFrom = hangR === r ? u.hang.z : G.map.gz(r.foot[0], r.foot[1]), need = Math.round((G.map.gz(r.at[0], r.at[1]) - zFrom) / st);
      if (T.action && !T.attacksLeft && Bt.ropeSteps(r, zFrom, true, T.move - best.cost) < need) yield* B.exec(u, { do: 'dash' }); // (nothing to strike from the rope: the Dash for more of it -- the climb costs double)
      var n = Bt.ropeSteps(r, zFrom, true, T.move - best.cost);
      if (n > 0) { yield* B.exec(u, { do: 'ropeclimb', x: r.at[0], y: r.at[1], z: zFrom + n * st }); return true; }
      if (best.cost > 0) { yield* walkTo(B, u, rm[r.foot[0] + ',' + r.foot[1]]); return true; } // (to its foot: the climb next turn)
      return false;
    }
    if (hangR) return false;
    if (ropes.length) { // (a rope up there, its foot past this turn's move: make for it)
      var rn = ropes.slice().sort(function (a, b) { return G.dist(u, { x: a.foot[0], y: a.foot[1], size: 1 }) - G.dist(u, { x: b.foot[0], y: b.foot[1], size: 1 }); })[0], eF = approach(u, { x: rn.foot[0], y: rn.foot[1], size: 1 }, rm, 0);
      if (eF && (eF.x !== u.x || eF.y !== u.y)) { yield* walkTo(B, u, eF); return true; }
      return false;
    }
    if (u.side !== 'party') return false;
    // none hanging from up there: its own rope thrown from the foot of the face under the lip nearest its target
    if (hasRope(B, u)) {
      var lips = lipsNear(B, zT, tgt.x, tgt.y, 8).filter(function (l) { return !(G.occupant(l.foot[0], l.foot[1]) && G.occupant(l.foot[0], l.foot[1]) !== u); });
      lips.sort(function (a, b) { var ea = rm[a.foot[0] + ',' + a.foot[1]], eb = rm[b.foot[0] + ',' + b.foot[1]]; return ((ea && ea.stand ? ea.cost : 500 + G.dist(u, { x: a.foot[0], y: a.foot[1], size: 1 }) * 2) + G.dist({ x: a.at[0], y: a.at[1], size: 1 }, tgt)) - ((eb && eb.stand ? eb.cost : 500 + G.dist(u, { x: b.foot[0], y: b.foot[1], size: 1 }) * 2) + G.dist({ x: b.at[0], y: b.at[1], size: 1 }, tgt)); });
      var lp = lips[0]; if (!lp) return false;
      var atFoot = u.x === lp.foot[0] && u.y === lp.foot[1], eL = rm[lp.foot[0] + ',' + lp.foot[1]];
      if (!atFoot) { if (eL && eL.stand) { yield* walkTo(B, u, eL); atFoot = u.x === lp.foot[0] && u.y === lp.foot[1]; } else { var eA = approach(u, { x: lp.foot[0], y: lp.foot[1], size: 1 }, rm, 0); if (eA && (eA.x !== u.x || eA.y !== u.y)) yield* walkTo(B, u, eA); return true; } }
      if (atFoot && T.action && !T.attacksLeft && Bt.ropeSq(B, u, lp.at[0], lp.at[1], lp.foot)) yield* B.exec(u, { do: 'rope', x: lp.at[0], y: lp.at[1], foot: lp.foot });
      return true;
    }
    // no rope of its own: the bucket (Fountain Street's), walked to and a rope taken out -- free -- to be thrown from the foot next
    if (B.ropeBucket && !T.tookRope) {
      if (!Bt.besideBucket(B, u)) { var eB = approach(u, { x: B.ropeBucket[0], y: B.ropeBucket[1], size: 1 }, rm, 5); if (eB && (eB.x !== u.x || eB.y !== u.y)) yield* walkTo(B, u, eB); }
      if (Bt.besideBucket(B, u)) { var g0 = u.guest; u.guest = false; yield* B.exec(u, { do: 'bucketrope' }); if (g0 !== undefined) u.guest = g0; else delete u.guest; }
      return true;
    }
    return false;
  }
  AI.ropeUp = ropeUp; // (Pyro's own turn reads it too: js/pyro.js)
  // one that holds its level (`keepLevel`: the Skylights' garrison on the roof) with what it fights below it (10-05, Griz, his play: "if the dwarves go to the ledge they have crossbows -
  // don't seem to be firing"): G.dist counts the 45 ft drop as the distance, so every square near the lip was as near as any other and approach never moved them -- the crossbows stood
  // at the back of the roof with no clear line down, the spears and the sergeant paced. To the square on its own level nearest the one below, across -- the lip above it -- and with a
  // crossbow first a square this move reaches from which one below is in sight and range (the volley follows in brute). Null when where it stands is already the best
  function ledgeSq(B, u, tgt, hs, rk) {
    var st = G.map.def.step, zU = G.gzAt(u, u.x, u.y), rm = G.reach(u, u.turn.move), best = null, here = null;
    var across = function (x, y) { var d = 1e9; G.foot(tgt).forEach(function (p) { d = Math.min(d, Math.max(Math.abs(p[0] - x), Math.abs(p[1] - y))); }); return d; };
    [{ x: u.x, y: u.y, cost: 0, stand: true }].concat(Object.keys(rm).map(function (k) { return rm[k]; })).forEach(function (e) {
      if (!e.stand || Math.abs(G.gzAt(u, e.x, e.y) - zU) > st) return;
      var shot = rk && rk.range ? visibleFrom(u, e.x, e.y, hs).filter(function (w) { return !w.object && G.range(u, w, e.x, e.y) <= rk.range[1]; }).length : 0;
      var s = (shot ? 1000 + shot * 10 : 0) - across(e.x, e.y) * 5 - e.cost / 10 - G.foesNear(u, e.x, e.y, 5).length * 50;
      if (e.x === u.x && e.y === u.y) here = s;
      if (!best || s > best.s) best = { s: s, e: e };
    });
    return best && (best.e.x !== u.x || best.e.y !== u.y) && !(here != null && best.s <= here) ? best.e : null;
  }
  // the nearest of hs with a square beside it -- within r of it -- that u could stand on, not its own (12-19, the AI lane's 12-11 item 3: "no room beside anyone" only where so)
  function roomBeside(u, hs, r) {
    var n = Math.ceil(r / 5) + (u.size || 1) + 1;
    return hs.filter(function (w) { return G.standing(w); }).sort(function (a, b) { return G.dist(u, a) - G.dist(u, b); }).filter(function (w) {
      for (var y = w.y - n; y <= w.y + n; y++) for (var x = w.x - n; x <= w.x + n; x++) if ((x !== u.x || y !== u.y) && G.dist(u, w, x, y) <= r && G.canStand(u, x, y)) return true;
      return false;
    })[0] || null;
  }
  function belowIt(u, w) { return !!u.keepLevel && G.gzAt(w, w.x, w.y) < G.gzAt(u, u.x, u.y) - 2 * G.map.def.step; }
  // the way down the face to a climber (the Skylights' spiders; 10-05 night, Griz: "get the spiders wall-crawling climbers (particularly webbed ones) - spider spiderclimb faster on web
  // per SRD"): a hunter with a climb speed on the lip over one of ours hanging on a rope or a face goes over and down the face beside them -- the column next to theirs, its foot the
  // ground there, its face a lip square beside that column it can climb back onto (u.hang: face, foot, z -- read as the trolls' cling is: G.hanging, G.gzAt, the drawing, the hover) -- as far as the turn's climb
  // pays (2.5 ft a step in 5s; u.turn.climbLeft, rules.js startTurn), to their height on a 5 ft mark; beside them it bites (the brute's blows), and through their turns it holds the
  // face and moves along it after them (alongFace, from AI.turn). The webbed first (climbersOf: restrained, then the nearest). The SRD's Spider Climb is the no-check climb and (ours)
  // the hold no blow shakes (battle.js hurt); Web Walker is grid.js stepCost; the SRD gives it no faster climb on a web -- his "faster on web per SRD" read as those two, the seat's
  // read. Not through moveAlong: the descent provokes no opportunity attack from the lip, and the three-apart rule for foes' climb spots is not asked of it (the prey is its spot)
  // THE SPIDER'S WALK ALONG THE FACE TO BITE (12-09, the seat wallwalk-1209's lean, Griz: "yes to the 1-3 spider leans"): a foe with Spider Climb clinging to a face, its action still
  // to come and no one of the other side in its reach where it hangs, walks along the face at its height (G.faceReach, battle.js faceWalk) to the nearest square of it from which one
  // is in reach -- and bites from the wall (the turn goes on from there, as a cling's does); one in its reach already, it stays and bites ({ stay }). None such: as before (on up,
  // or down). { fr, x, y }, { stay } or null
  // one perched on a face (battle.js, a map's `perches`), no one in its reach along the face this turn (wallBiteSq found none): does it hold the wall? Hurt since its last turn,
  // it does not, and is perched no more; no one of the other side within 15 ft, it holds; one that near, it holds for two of its turns and then comes off the wall for them
  // what u has to go on that w can shoot it (12-19 later, his "evidence"): a ranged weapon in w's hand that reaches it, or a shot or throw u has seen w make this fight
  function shotSeen(B, u, w) {
    var wp = w.weapon; if (wp && wp.ranged && wp.range && !(w.conds && w.conds.disarmed) && G.range(w, u) <= (wp.range[1] || wp.range[0] || 0)) return true;
    return !!(AI.shotsSeenBy && AI.shotsSeenBy(B, u, w));
  }
  // the ones of the other side that see u where it is (its Stealth held against them: none do)
  function seersOf(B, u) { return u.conds.hidden ? [] : B.units.filter(function (w) { return G.hostile(u, w) && G.standing(w) && !w.object && !w.bystander && RU.canAct(w) && D.magic.sees(B, w, u) && G.los(w, u).clear; }); }
  // the perched one's turn on the wall; true when the turn is spent there
  // SEEN, IT ACTS (12-21, the seat ai-1221 -- his ear file of 12-20 2336Z on the card eyes-crawl-hold-1219, verbatim: "Sitting there not doing anything when they aren't hidden is weird
  // too". The spawn and the vampire held the wall 10 ft up five rounds running, the fighter 20 to 30 ft off in plain sight. The lanes desk's reading, built so): one that any of the
  // other side sees does not wait -- it comes off the wall for them this turn, down the face (clingWay). One no one sees may wait, as before
  // ITS OWN WEB (the AI lane's 12-20 item 3: an ettercap held the wall six rounds with a druid 30 ft off and its Web never thrown): ready, and one of them in its normal range and in the
  // clear, it throws it from the wall, seen or not. It keeps the wall that turn, unless it has evidence that one of them can shoot it (shotSeen -- his 12-19 word: "evidence the
  // someone it is seeing has a ranged attack (it doesn't know unrevealed game mechanics)"): then it comes off as well, its move still to spend
  function* perchTurn(B, u) {
    var T = u.turn, hp0 = u.perchHp == null ? u.hp : u.perchHp; u.perchHp = u.hp;
    if (u.hp < hp0) { u.perched = false; return false; }
    var seers = seersOf(B, u);
    if (u.web && T.action) {
      yield* webBack(B, u);
      var aim = u.web.ready ? webAim(B, u, heroes(B, u), true) : null;
      if (aim) {
        yield* webShot(B, u, aim.w); if (u.dead || u.hp <= 0) return true;
        if (!seers.some(function (w) { return shotSeen(B, u, w); })) return true;
        u.perched = false; return false;
      }
    }
    if (seers.length) { u.perched = false; return false; }
    if (!perchHolds(B, u)) return false;
    B.card(['{r}' + the(B, u) + '{/} holds the wall, ' + Math.round((u.hang.z - G.map.gz(u.x, u.y)) / G.map.def.step * 2.5) + ' ft up, unseen.'], 200); yield 16; return true;
  }
  function perchHolds(B, u) {
    // SEEN ON THE WALL, A MARK (12-19, the seat ai-1219 -- his ear file of 12-11 on the card eyes-crawl-hold-1210, verbatim: "Does holding the wall till someone comes under play
    // well? No: no, they use ranged on you if they see you on the wall"; the card's fighter carried handaxes to throw, "AI would: shoots Vampire Spawn", while the spawn and the vampire held the
    // wall 10 ft up round on round): one of the other side that sees it and that it has evidence can shoot it (below) -- and the wait
    // is over: it comes off the perch for them as any clinger does. Read so by the seat: "they" the heroes, "you" the one on the wall
    // (EVIDENCE, NOT THE SHEET -- 12-19 later, Griz, relayed by the lanes desk: "I'd make it have evidence the someone it is seeing has a ranged attack (it doesn't know unrevealed game
    // mechanics)": the one it sees, and that sees it, has a bow, a crossbow or a sling in hand, or it has seen that one make a shot or a throw this fight (js/aidark.js B.shotsSeen) --
    // not the handaxes at a belt, a spell list or a pack it cannot see)
    // (since 12-21 being seen is enough to end the wait, shot or no shot: perchTurn, above -- the evidence is read there, by the one that has thrown its web)
    var near = B.units.some(function (w) { return G.hostile(u, w) && G.standing(w) && !w.object && !w.bystander && G.dist(u, w) <= 15; });
    if (!near) { u.perchWait = 0; return true; }
    u.perchWait = (u.perchWait || 0) + 1; if (u.perchWait > 2) { u.perched = false; return false; }
    return true;
  }
  // a clinger's way off the face it hangs on: 'up', over the lip, or 'down' -- the first step of the cheapest road from where it hangs to a square it could strike its prey from (the
  // nearest it knows of, as the brute picks it), both ways priced by the walk itself (G.reach), so it never climbs a wall to come down it again, nor turns back half way. No road:
  // the ground if the prey is nearer the ground's height than the lip's. No prey it knows of: up, as before. The ones a fight sends up a face (the Skylights') keep their own way
  function clingWay(B, u) {
    if (u.mission || u.missionOnly || u.roofGuard || u.streetFirst || u.huntsClimbers || u.keepLevel) return 'up';
    var hs = heroes(B, u).filter(function (w) { return !w.object && G.standing(w); }); if (!hs.length) return 'up';
    var t = hs.slice().sort(function (a, b) { return G.dist(u, a) - G.dist(u, b); })[0], rr = reachOf(u, hs), far = G.reach(u, 600, { noRope: true }), goal = null;
    Object.keys(far).forEach(function (k) { var f = far[k], c = f.cost + (f.pen || 0) + (f.stay || 0); if (f.stand && !(f.x === u.x && f.y === u.y) && G.dist(u, t, f.x, f.y) <= rr && (!goal || c < goal.c)) goal = { c: c, e: f }; });
    var path = goal && G.path(far, goal.e.x, goal.e.y);
    if (path && path.length) return G.climbOn(u, path[0][0], path[0][1]) ? 'up' : 'down';
    var zT = G.gzAt(t, t.x, t.y);
    return Math.abs(zT - groundUnder(u, u.x, u.y)) <= Math.abs(zT - G.map.gz(u.hang.face[0], u.hang.face[1])) ? 'down' : 'up';
  }
  // a spent web's recharge, once a turn (a 5 or 6 at the start of its turn: SRD 5.1)
  function* webBack(B, u) {
    if (!u.web || u.turn.webRolled) return;
    u.turn.webRolled = true; if (u.web.ready) return; // (one spent this turn waits for the next)
    var rc = D.d(6);
    if (rc >= u.web.recharge) { u.web.ready = true; B.card(['{g}' + the(B, u) + ' has web again (d6 ' + rc + ').{/}'], 200); yield 12; }
  }
  // who a web goes at, and from where: { w } from where it is, one in its normal range with a clear line, the nearest; else { w, e } the least walk to a square that has one so; else
  // { w, long } the nearest at long range, at disadvantage (`near`: the first alone). (12-21, the seat ai-1221 -- the AI lane's 12-20 item 2: his Braiding Ettercap of 12-10, the
  // giant spider's web at Barley "dis: long range", a miss, and THEN its 30 ft walk to 10 ft off him. SRD 5.1: beyond normal range, disadvantage; a turn's move may come before its action)
  function webAim(B, u, hs, near) {
    var R = u.web.range, T = u.turn, free = hs.filter(function (w) { return !w.object && !w.conds.restrained && D.Battle.sizeCat(w) <= D.Battle.SIZE.L; }).sort(function (a, b) { return G.dist(u, a) - G.dist(u, b); }); // (SRD 5.1: "one Large or smaller creature", 11-16)
    var here = free.filter(function (w) { return G.range(u, w) <= R[0] && G.los(u, w).clear; })[0]; if (here) return { w: here };
    if (near || !free.length) return null;
    if (T.move > 0 && !(u.hang && G.hanging(u)) && !held(u)) {
      var rm = G.reach(u, T.move), best = null;
      Object.keys(rm).forEach(function (k) {
        var e = rm[k]; if (!e.stand || (e.x === u.x && e.y === u.y)) return;
        var s = e.cost + (e.pen || 0) + (e.stay || 0) + (G.foesNear(u, e.x, e.y, 5).length ? 30 : 0); if (best && best.s <= s) return; // (beside one of them, the shot is at disadvantage again)
        var w = free.filter(function (q) { return G.range(u, q, e.x, e.y) <= R[0] && G.los(u, q, e.x, e.y).clear; })[0]; if (w) best = { s: s, e: e, w: w };
      });
      if (best) return { w: best.w, e: best.e };
    }
    var lng = free.filter(function (w) { return G.range(u, w) <= R[1] && G.los(u, w).clear; })[0];
    return lng ? { w: lng, long: true } : null;
  }
  // no feet to walk on (js/tactics.js TX.stuck)
  function held(u) { return !!(u.conds.restrained || u.conds.grappled || u.conds.dancing); }
  // could it strike one of hs this turn, its action still to spend: a melee blow after a walk, or its web in normal range (12-21, the AI lane's 12-20 item 1)
  function strikesNow(B, u, hs) {
    if (!hs.length || u.conds.disarmed) return false;
    if (u.web && u.web.ready) { var a = webAim(B, u, hs); if (a && !a.long) return true; }
    if (!Object.keys(u.attacks || {}).some(function (k) { var a = u.attacks[k]; return a && !a.ranged && a.dice && !a.needsHeld; })) return false;
    var r = reachOf(u, hs); if (hs.some(function (w) { return G.dist(u, w) <= r; })) return true;
    if (!(u.turn.move > 0) || held(u)) return false;
    var rm = G.reach(u, u.turn.move);
    return Object.keys(rm).some(function (k) { var e = rm[k]; return e.stand && hs.some(function (w) { return G.dist(u, w, e.x, e.y) <= r; }); });
  }
  function wallBiteSq(B, u) {
    var T = u.turn; if (!(u.hang && u.hang.face && G.hanging(u) && u.spiderClimb && T && T.action && T.move >= 5 && G.faceReach && B.faceWalk)) return null;
    var foes = B.units.filter(function (w) { return G.hostile(u, w) && G.standing(w) && !w.object && !w.bystander; }), arm = G.reachOf(u);
    if (!foes.length) return null;
    if (foes.some(function (w) { return G.dist(u, w) <= arm; })) return { stay: true }; // (one in its reach already: it holds the face and bites from where it hangs)
    var fr = G.faceReach(u, T.move), best = null, x0 = u.x, y0 = u.y, h0 = u.hang;
    try {
      Object.keys(fr).forEach(function (k) {
        var e = fr[k]; if (best && best.cost <= e.cost) return;
        u.x = e.x; u.y = e.y; u.hang = { face: e.face, foot: [e.x, e.y], z: h0.z };
        if (foes.some(function (w) { return G.dist(u, w) <= arm; })) best = e;
      });
    } finally { u.x = x0; u.y = y0; u.hang = h0; }
    return best ? { fr: fr, x: best.x, y: best.y } : null;
  }
  function climbersOf(B, u) {
    return B.units.filter(function (w) { return G.hostile(u, w) && G.standing(w) && !w.object && w.hang && G.hanging(w); })
      .sort(function (a, b) { return (b.conds.restrained ? 1 : 0) - (a.conds.restrained ? 1 : 0) || G.dist(u, a) - G.dist(u, b); });
  }
  function acrossFt(a, b) { var as = a.size || 1, bs = b.size || 1; return Math.max(0, b.x - (a.x + as - 1), a.x - (b.x + bs - 1), b.y - (a.y + as - 1), a.y - (b.y + bs - 1)) * 5; } // (the flat distance alone)
  function prey(B, u, near) { var c = climbersOf(B, u); if (near) c = c.filter(function (w) { return acrossFt(u, w) <= 5; }); return c[0] || null; }
  function climbBudget(u) { var T = u.turn; return Math.floor(Math.min(T.move, T.climbLeft != null ? T.climbLeft : u.climbs) / 5) * 5; }
  function spendClimb(u, ft) { var T = u.turn; T.move -= ft; T.moved = (T.moved || 0) + ft; if (T.climbLeft != null) T.climbLeft = Math.max(0, T.climbLeft - ft); }
  // the blows of its Attack action, in order (the brute's routine)
  function routineOf(u) { var names = Object.keys(u.attacks || {}), r = Array.isArray(u.multi) ? u.multi.slice() : []; if (!r.length) for (var i = 0; i < (u.multi || 1); i++) r.push(names[0]); return r; }
  // the one standing where a clinger would climb on: one of the other side on the lip whose body is inside the clinger's body at its face square (not one under it on the street)
  function blockerOf(B, u) {
    var f = u.hang.face, zF = G.map.gz(f[0], f[1]), body = G.foot(u, f[0], f[1]);
    return B.units.filter(function (w) { return w !== u && G.standing(w) && !w.object && G.hostile(u, w) && !(w.hang && G.hanging(w)) && Math.abs(G.gzAt(w, w.x, w.y) - zF) <= 2 * G.map.def.step && G.foot(w).some(function (q) { return body.some(function (p) { return p[0] === q[0] && p[1] === q[1]; }); }); })
      .sort(function (a, b) { return G.dist(u, a) - G.dist(u, b); })[0] || null;
  }
  // the SRD's Shove (SRD 5.1, Shoving a Creature: one attack of the Attack action; the target no more than one size larger; the shover's Strength (Athletics) against the target's Strength
  // (Athletics) or Dexterity (Acrobatics), the target's choice -- the better here; won, it is pushed 5 ft away -- or knocked prone where it cannot be pushed; a tie leaves it as it was)
  function acrobatics(w) { return w.acrobatics != null ? w.acrobatics : D.mod(w.abil ? w.abil.dex : 10) + ({ rogue: 1, monk: 1 }[w.cls] ? w.prof || 0 : 0); } // (the classes that have the skill to pick, as G.athletics reads its own)
  function d20e(e) { return e.dis.length && !e.adv.length ? Math.min(D.d(20), D.d(20)) : e.adv.length && !e.dis.length ? Math.max(D.d(20), D.d(20)) : D.d(20); }
  function* shoveOff(B, u, w, o) {
    o = o || {}; // (o.paid: a hero's SHOVE has paid its attack already -- battle.js exec 'shove'; o.how 'prone': knocked down, not pushed)
    var T = u.turn; if ((!T.action && !o.paid) || (w.size || 1) > (u.size || 1) + 1) return false;
    T.shoves = (T.shoves || 0) + 1; u.facing = B.faceTo(u, w); u.anim = o.anim && D.spr && D.spr.anim(u.sheet, o.anim) ? o.anim : D.spr && D.spr.anim(u.sheet, 'shove') ? 'shove' : 'attack'; u.animT = B.t; /* (o.anim: a row of the shover's own for it -- the dragger's `hook`, art-wanted 106, nets-1125) */ // (a sheet's own `shove` where it has one: guard_p2's shaft shove, ART-WANTED-86 -- 11-19, Griz: "What it call's keep-back is going to be 'shove' from the action")
    var rA = d20e(RU.checkEdges(u, 'str')), bA = G.athletics(u) - RU.shaken(u) + (o.bonus || 0), /* (o.bonus: a charged mirror hyena's +2 -- js/seep.js S.toyTurn, 11-14) */ tA = rA + bA, bS = G.athletics(w) - RU.shaken(w), bD = acrobatics(w) - RU.shaken(w), dex = bD > bS, rW = d20e(RU.checkEdges(w, dex ? 'dex' : 'str')), tW = rW + (dex ? bD : bS), won = tA > tW, x0 = w.x, y0 = w.y;
    B.card([(u.side === 'foe' ? '{r}' + the(B, u) : '{y}' + u.name) + '{/} > ' + (w.side === 'foe' ? '{r}' + the(B, w) : '{y}' + w.name) + '{/}  SHOVE', 'Athletics d20 ' + rA + ' ' + RU.sign(bA) + ' = ' + tA + '  vs ' + (dex ? 'Acrobatics' : 'Athletics') + ' d20 ' + rW + ' ' + RU.sign(dex ? bD : bS) + ' = ' + tW + '  ' + (won ? '{n}SHOVED{/}' : '{g}HOLDS{/}')], 300);
    D.sfx(won ? 'hit' : 'miss'); if (D.features && D.features.dueGain) D.features.dueGain(won ? w : u); yield 20; // (Fortune's Due: the contest's loser failed its check -- 10-30)
    // (pushed 5 ft away over an edge of 10 ft or more, it goes over and falls: the SRD's shove and the SRD's fall, 1d6 a 10 ft and prone, no save past the contest -- 10-13, Griz:
    // "any shove off a ledge sounds closest to SRD"; "be sure acrobatics is added to the dex save and yes" -- Battle.knockSq and knockOff, as the male giant's rocks have it)
    var offS = won && o.how !== 'prone' ? D.Battle.knockSq(u, w) : null;
    if (won && o.how === 'prone') { if (!w.noProne && !RU.immuneTo(w, 'prone') && !(D.features && D.features.holdGround && D.features.holdGround(B, w, 'prone'))) { w.conds.prone = true; B.card(['{o}' + w.name + ' is knocked flat.{/}'], 200); } yield 16; u.anim = 'idle'; return false; }
    if (offS) { yield* B.knockOff(w, offS, u); if (!w.dead && w.hp > 0 && !w.noProne && !RU.immuneTo(w, 'prone')) w.conds.prone = true; if (B.readyForced) yield* B.readyForced(); yield 16; }
    else if (won) {
      var s = u.size || 1; D.magic.push(B, { x: u.x + (s - 1) / 2, y: u.y + (s - 1) / 2 }, w, 1);
      if (B.readyForced) yield* B.readyForced(); // (shoved into a readier's reach: the readied strikes, the grid's rules §2.5)
      if (w.x === x0 && w.y === y0 && !(w.hang && G.hanging(w)) && !w.noProne && !RU.immuneTo(w, 'prone') && !w.conds.heldGround) { w.conds.prone = true; B.card(['{o}' + w.name + ' has nowhere to go: knocked flat instead.{/}'], 200); }
      yield 16;
    }
    u.anim = 'idle';
    return won && (w.x !== x0 || w.y !== y0);
  }
  // what is left of the Attack action after a shove: the rest of its blows -- nothing but the window takes the glass alone -- after a walk with what move is left
  function edgeShove(B, u, hs) {
    if (u.object || u.swarm || !routineOf(u).some(function (k) { var a = u.attacks && u.attacks[k]; return a && !a.ranged; })) return null;
    var mine = G.athletics(u), Bt = D.Battle;
    return hs.filter(function (w) { return !w.object && G.standing(w) && G.dist(u, w) <= G.reachOf(u) && Bt.sizeCat(w) <= Bt.sizeCat(u) + 1 && Bt.knockSq(u, w) && mine >= Math.max(G.athletics(w), acrobatics(w)); })
      .sort(function (a, b) { return Bt.knockSq(u, b).ft - Bt.knockSq(u, a).ft; })[0] || null;
  }
  function* afterShove(B, u) {
    var T = u.turn, rest = routineOf(u).slice(T.shoves || 0); T.action = 0;
    var pool = function (atk) { return u.missionOnly ? B.units.filter(function (w) { return w.object && w.id === u.mission && G.standing(w); }) : heroes(B, u).filter(function (w) { return usableOn(u, atk, w) && !(u.noGlass && w.object); }); };
    var a0 = rest.length && u.attacks[rest[0]], tg = a0 ? pool(a0) : [];
    if (tg.length && T.move > 0 && !(u.hang && G.hanging(u)) && !tg.some(function (w) { return G.dist(u, w) <= G.reachOf(u, a0.reach); })) { var eA = approach(u, tg.sort(function (a, b) { return G.dist(u, a) - G.dist(u, b); })[0], G.reach(u, T.move), G.reachOf(u, a0.reach)); if (eA) { yield* walkTo(B, u, eA); if (u.dead || u.hp <= 0) return; } }
    for (var k = 0; k < rest.length; k++) {
      var atk = u.attacks[rest[k]]; if (!atk || atk.ranged || atk.needsHeld || atk.afterHit) continue;
      var t = pool(atk).filter(function (w) { return G.dist(u, w) <= G.reachOf(u, atk.reach); }).sort(function (a, b) { return a.hp - b.hp; })[0];
      if (!t) continue;
      yield* B.attack(u, t, atk); if (u.dead || u.hp <= 0) return;
    }
  }
  // where a clinger may climb on (AI.turn): its face square if its body may stand there, else the nearest square beside it at the lip (G.climbOn) that it may stand on, else null
  function climbOnSq(u) {
    var f = u.hang.face; if (G.canStand(u, f[0], f[1])) return f;
    var best = null, bd = 1e9;
    for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var x = f[0] + dx, y = f[1] + dy; if ((!dx && !dy) || !G.climbOn(u, x, y) || !G.canStand(u, x, y)) continue; var d = Math.abs(dx) + Math.abs(dy); if (d < bd) { bd = d; best = [x, y]; } }
    return best;
  }
  function groundUnder(u, x, y) { var z = 0; G.foot(u, x, y).forEach(function (p) { z = Math.max(z, G.map.gz(p[0], p[1])); }); return z; }
  // the rest of the way down a face it clung to part way (battle.js moveAlong, `down`): the turn's climb, to the ground if it pays -- it stands at its foot square, no fall -- else to a
  // lower 5 ft mark; the ground taken by another, it waits at 5 ft
  function* climbRest(B, u) {
    var st = G.map.def.step, zB = groundUnder(u, u.x, u.y), steps = Math.floor(climbBudget(u) / 2.5), h = Math.round((u.hang.z - zB) / st), z0 = u.hang.z;
    if (steps < 1 || h < 1) return false;
    if (steps >= h) {
      var h0 = u.hang; delete u.hang;
      if (!G.canStand(u, u.x, u.y)) { u.hang = h0; if (h > 2) { spendClimb(u, Math.ceil((h - 2) * 2.5 / 5) * 5); u.hang.z = zB + 2 * st; B.card(['{r}' + the(B, u) + '{/} climbs down to 5 ft above the ground and waits there: the ground below it is taken.'], 240); yield 16; } return false; }
      spendClimb(u, Math.ceil(h * 2.5 / 5) * 5); u.tween = { fx: u.x, fy: u.y, fz: z0, t: 0, dur: B.pace(12 + 2 * h, true), mode: 'climb' };
      B.card(['{r}' + the(B, u) + '{/} climbs ' + (h0.down ? 'the last ' : '') + h * 2.5 + ' ft down the face to the ground.'], 240); B.keepInView(u);
      // (still on the face while it climbs, so a sheet with a cling row is drawn in it, UI.clingAt: let go before the climb was drawn, it came down the wall standing -- 12-21, the seat ai-1221)
      u.hang = h0; u.hang.z = zB; yield 12 + 2 * h; if (u.hang === h0) delete u.hang; u.anim = 'idle';
      if (B.readyArmed && B.readyArmed()) yield* B.readyHook(u, 'move');
      return true;
    }
    var hN = h - steps; if (hN % 2) hN += 1; if (hN >= h) return false;
    var hangers = B.units.filter(function (w) { return w !== u && w.hang && G.hanging(w) && w.x === u.x && w.y === u.y; });
    while (hN < h && hangers.some(function (w) { return G.sharesZ(w, { z: zB + hN * st, h: G.bodyH(u) }); })) hN += 2;
    if (hN >= h) return false;
    spendClimb(u, Math.ceil((h - hN) * 2.5 / 5) * 5); u.tween = { fx: u.x, fy: u.y, fz: z0, t: 0, dur: B.pace(12 + 2 * (h - hN), true), mode: 'climb' }; u.hang.z = zB + hN * st;
    B.card(['{r}' + the(B, u) + '{/} climbs ' + (h - hN) * 2.5 + ' ft ' + (u.hang.down ? 'further ' : '') + 'down the face and clings there, ' + hN * 2.5 + ' ft above the ground.'], 240); B.keepInView(u); yield 12 + 2 * (h - hN); u.anim = 'idle';
    if (B.readyArmed && B.readyArmed()) yield* B.readyHook(u, 'move');
    return true;
  }
  // along the face it clings to, up or down to the prey's height: a change of height alone, the turn's climb, a 5 ft mark short of the prey rather than past
  function* alongFace(B, u, w) {
    var st = G.map.def.step, zB = groundUnder(u, u.x, u.y), zT = G.gzAt(w, w.x, w.y), z0 = u.hang.z, steps = Math.floor(climbBudget(u) / 2.5), need = Math.round((zT - z0) / st);
    if (!need || steps < 1) return false;
    var dir = need > 0 ? 1 : -1, hN = Math.round((z0 - zB) / st) + dir * Math.min(Math.abs(need), steps);
    if (hN % 2) hN -= dir; hN = Math.max(2, hN);
    var zN = zB + hN * st, moved = Math.abs(Math.round((zN - z0) / st));
    if (!moved || zN >= G.map.gz(u.hang.face[0], u.hang.face[1])) return false; // (the lip itself is the climb on, not a cling)
    spendClimb(u, Math.ceil(moved * 2.5 / 5) * 5);
    u.tween = { fx: u.x, fy: u.y, fz: z0, t: 0, dur: B.pace(12 + 2 * moved, true), mode: 'climb' }; u.hang.z = zN; u.facing = B.faceTo(u, w);
    B.card(['{r}' + the(B, u) + '{/} scuttles ' + moved * 2.5 + ' ft ' + (dir > 0 ? 'up' : 'down') + ' the face' + (G.dist(u, w) <= reachOf(u) ? ', beside ' + w.name + '.' : ' after ' + w.name + '.')], 240);
    B.keepInView(u); yield 12 + 2 * moved; u.anim = 'idle';
    if (B.readyArmed && B.readyArmed()) yield* B.readyHook(u, 'move');
    return true;
  }
  // over the lip and down the face beside the prey: the column next to theirs, the face square the lip square against that column on the prey's own face (its rope's top, or its
  // face); walks along the lip to it first when it must and has the move. False when there is no such column, no climb left, or another body already in that band of the column
  function* downFace(B, u, w) {
    var st = G.map.def.step, us = u.size || 1, ws = w.size || 1, T = u.turn, zL = G.gzAt(u, u.x, u.y), zT = G.gzAt(w, w.x, w.y), zF = groundUnder(w, w.x, w.y);
    if (zL - zT < 2 * st) return false; // (not below it: the lip's own reach)
    var rm = G.reach(u, T.move), spots = [];
    [w.x - us, w.x + ws].forEach(function (fx) {
      var fy = w.y, zS = groundUnder(u, fx, fy);
      // level enough ground under it, the prey's own within a step (the street beside the dwarves' rope carries the fountain's 2.5 ft rim)
      if (Math.abs(zS - zF) > st || !G.foot(u, fx, fy).every(function (p) { var s = G.map.at(p[0], p[1]); return s && s.walk && !s.deep && Math.abs(G.map.gz(p[0], p[1]) - zS) <= st; })) return;
      // its face: a lip square it can climb back onto, beside that column -- the nearest to where it stands (the rim square over the rope itself may be no square to stand on)
      var face = null, fd = 1e9;
      for (var dy = -1; dy <= us; dy++) for (var dx = -1; dx <= us; dx++) { var ax = fx + dx, ay = fy + dy, sq = G.map.at(ax, ay); if (!(sq && sq.walk) || G.map.gz(ax, ay) - zS < 2 * st || Math.abs(G.map.gz(ax, ay) - zL) > st) continue; var d = Math.max(Math.abs(u.x - ax), Math.abs(u.y - ay)); if (d < fd) { fd = d; face = [ax, ay]; } }
      if (!face) return;
      var here = fd <= 1, best = null;
      if (!here) for (var dy2 = -1; dy2 <= 1; dy2++) for (var dx2 = -1; dx2 <= 1; dx2++) { var bx = face[0] + dx2, by = face[1] + dy2, e = rm[bx + ',' + by]; if (e && e.stand && Math.abs(G.gzAt(u, bx, by) - zL) <= st && (!best || e.cost < best.cost)) best = e; }
      if (here || best) spots.push({ fx: fx, fy: fy, zS: zS, face: face, walk: here ? null : best, cost: here ? 0 : best.cost });
    });
    if (!spots.length) return false;
    spots.sort(function (a, b) { return a.cost - b.cost; }); var sp = spots[0];
    if (sp.walk) { yield* walkTo(B, u, sp.walk); if (u.dead || u.hp <= 0 || Math.max(Math.abs(u.x - sp.face[0]), Math.abs(u.y - sp.face[1])) > 1) return false; }
    var bud = climbBudget(u); if (bud < 5) return false;
    // down to the prey's height, on a 5 ft mark above its own ground (the step above the prey rather than the one below), no further than the turn's climb pays
    var zLip = G.map.gz(sp.face[0], sp.face[1]), hN = Math.ceil((zT - sp.zS) / st); if (hN % 2) hN += 1; hN = Math.max(2, hN);
    var hLip = Math.round((zLip - sp.zS) / st), down = hLip - hN, canD = Math.floor(bud / 2.5);
    if (down > canD) { down = canD; hN = hLip - down; if (hN % 2) { hN += 1; down -= 1; } }
    if (down < 1 || hN >= hLip) return false;
    var zN = sp.zS + hN * st, h = G.bodyH(u);
    if (B.units.some(function (o) { return o !== u && o.hang && G.hanging(o) && o.x === sp.fx && o.y === sp.fy && G.sharesZ(o, { z: zN, h: h }); })) return false; // (no two bodies in one band of a face)
    var x0 = u.x, y0 = u.y, h0 = u.hang; u.x = sp.fx; u.y = sp.fy; u.hang = { face: sp.face, foot: [sp.fx, sp.fy], z: zN };
    if (!G.canStand(u, sp.fx, sp.fy)) { u.x = x0; u.y = y0; u.hang = h0; return false; }
    spendClimb(u, Math.ceil(down * 2.5 / 5) * 5);
    u.tween = { fx: x0, fy: y0, fz: zL, t: 0, dur: B.pace(12 + 2 * down, true), mode: 'climb' }; u.facing = B.faceTo(u, w);
    B.card(['{r}' + the(B, u) + '{/} goes over the lip and ' + down * 2.5 + ' ft down the face' + (G.dist(u, w) <= reachOf(u) ? ', beside ' + w.name + (w.conds.restrained ? ' in the web.' : '.') : ' after ' + w.name + '.')], 260);
    B.keepInView(u); yield 12 + 2 * down; u.anim = 'idle';
    if (B.readyArmed && B.readyArmed()) yield* B.readyHook(u, 'move');
    return true;
  }
  // her whistle (the Skylights, 10-05 evening -- Griz: "I'm considering when/if Hallvor makes the roof, 'whistles and says 'come on down'' as a free action, then 2 spiders come down
  // each side of the waterfall and target her foe-climbers" -- "Two spiders, one comes down centered between the falls and the edge *each edge of edifice" -- "can she whistle and call
  // them?"): at the end of the fight's `whistler`'s first turn standing on the glass's roof, a free action -- the chip synth's whistle, her call (said by the browser's own voice, low and flat, D.say in core.js -- Griz: "we'll stephen hawking it"; the
  // card carries it too, and a bench says nothing aloud) -- and the wave the fight holds for it (`whistle`, Battle.arrive) comes down at once, dealt into the order. invented.json skylights-spiders
  function* whistle(B, u) {
    if (u.dead || u.hp <= 0 || (u.hang && G.hanging(u)) || !RU.canAct(u)) return;
    var sky = B.units.filter(function (w) { return w.id === 'skylight'; })[0]; if (!sky) return;
    if (G.gzAt(u, u.x, u.y) < G.gzAt(sky, sky.x, sky.y) - G.map.def.step) return;
    var held = (B.late || []).filter(function (l) { return l.whistle && l.round === Infinity; }); if (!held.length) return;
    u.whistled = true; B.focus(u); D.sfx('whistle');
    B.card(['{r}' + u.name + '{/} puts two fingers to her mouth and whistles.  "Come on down!"'], 320);
    // her call as a recorded clip, as the darkness's lines are (10-05 night, Griz: "I turned on the music and still only heard the whistle (I play in brave and voices try to use
    // edge?) Might have to do one similar to the voices we made for the Cloaker easter egg"): deep16/audio/come_on_down.mp3, rendered on his PC from Windows' Zira voice, pitched
    // low and slowed, a touch of echo; a beat after the whistle. The browser's own voice only if the clip will not play
    setTimeout(function () { if (D.clip) D.clip('audio/come_on_down.mp3', function (ok) { if (!ok && D.say) D.say('Come on down!', { pitch: 0.55, rate: 0.85 }); }); else if (D.say) D.say('Come on down!', { pitch: 0.55, rate: 0.85 }); }, 650);
    yield 40;
    held.forEach(function (l) { l.round = B.round; });
    yield* B.lateOut();
  }
  AI.lipsNear = lipsNear; AI.prey = prey; AI.climbersOf = climbersOf; AI.downFace = downFace; AI.alongFace = alongFace; AI.climbRest = climbRest; // (the bench)
  // a rope set down from the lip (10-05, Griz: "if no ropes down and two on roof, maybe have a dwarf run to the ledge and set a hook/rope down?"): a lent ally with its own rope, up on a level
  // with a face below it where two or more of ours stand, no rope hanging from there, and none of the foes in its reach -- one of them (the first to take it up: B.ropeTier) goes to the lip
  // nearest ours below and ties it off (exec 'rope' from beside the lip: no roll), so the street can climb to it
  function* tieDown(B, u) {
    var T = u.turn, st = G.map.def.step; if (!(u.ownRope > 0) || (u.size || 1) > 1 || !T.action || T.attacksLeft || u.hang) return false;
    if (B.ropeTier && B.ropeTier !== u.id && B.units.some(function (w) { return w.id === B.ropeTier && G.standing(w); })) return false;
    var zU = G.gzAt(u, u.x, u.y);
    if ((B.ropes || []).some(function (r) { return !r.cut && Math.abs(G.map.gz(r.at[0], r.at[1]) - zU) <= st; })) return false; // (one hangs from up here already)
    var mates = B.units.filter(function (w) { return w.side === u.side && !w.object && !w.look && G.standing(w) && Math.abs(G.gzAt(w, w.x, w.y) - zU) <= st; });
    if (mates.length < 2) return false;
    if (B.units.some(function (w) { return G.hostile(u, w) && G.standing(w) && !w.regenDown && G.dist(u, w) <= reachOf(u, [w]) + 5; })) return false; // (a foe at hand: the fight first)
    var below = B.units.filter(function (w) { return w.side === u.side && !w.object && !w.look && G.standing(w) && G.gzAt(w, w.x, w.y) < zU - 2 * st; }); if (!below.length) return false;
    var cx = Math.round(below.reduce(function (s, w) { return s + w.x; }, 0) / below.length), cy = Math.round(below.reduce(function (s, w) { return s + w.y; }, 0) / below.length);
    var rm = G.reach(u, T.move), all = lipsNear(B, zU, cx, cy, 14); // (the lips nearest ours below)
    if (!all.length) return false;
    var lips = all.map(function (l) {
      var stand = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].map(function (d) { var k = (l.at[0] + d[0]) + ',' + (l.at[1] + d[1]); return (l.at[0] + d[0] === u.x && l.at[1] + d[1] === u.y) ? { x: u.x, y: u.y, cost: 0, stand: true } : rm[k]; }).filter(function (e) { return e && e.stand && Math.abs(G.map.gz(e.x, e.y) - zU) <= st; }).sort(function (a, b) { return a.cost - b.cost; })[0];
      return stand ? { at: l.at, foot: l.foot, e: stand, sc: Math.hypot(l.foot[0] - cx, l.foot[1] - cy) + stand.cost / 25 } : null; // (the straight line to ours: the grid's distance tied every lip along the facade)
    }).filter(Boolean).sort(function (a, b) { return a.sc - b.sc; });
    B.ropeTier = u.id;
    if (!lips.length) { // (the lip past this turn's move: make for the one nearest ours below, and tie it off when there)
      var far = all.slice().sort(function (a, b) { return Math.hypot(a.foot[0] - cx, a.foot[1] - cy) - Math.hypot(b.foot[0] - cx, b.foot[1] - cy); })[0];
      if (T.action && !T.attacksLeft) yield* B.exec(u, { do: 'dash' });
      var eW = approach(u, { x: far.at[0], y: far.at[1], size: 1 }, G.reach(u, T.move), 5); if (eW && (eW.x !== u.x || eW.y !== u.y)) yield* walkTo(B, u, eW);
      return true;
    }
    var L = lips[0];
    if (L.e.x !== u.x || L.e.y !== u.y) yield* walkTo(B, u, L.e);
    if (u.dead || u.hp <= 0 || !T.action) return true;
    if (D.Battle.ropeSq(B, u, L.at[0], L.at[1], L.foot)) yield* B.exec(u, { do: 'rope', x: L.at[0], y: L.at[1], foot: L.foot });
    return true;
  }
  // the walk to a drop (the brute's, 11-26 -- THE DROP WORTH A SWING, in it): of the heroes out of its reach that its move brings into it, the one whose drop is worth most
  // over staying. Its routine's melee blows (the multiattack as it stands), each landing or not: the chance they take w's hit points (every way the blows can fall, at most
  // sixteen), and what they should deal. A drop under one chance in three is no reason to walk; nor is one when it would likely drop the one beside it anyway
  function dropWalk(B, u, hs, near) {
    var TX = D.tactics, T = u.turn, at = u.attacks || {}, names = Object.keys(at), routine = Array.isArray(u.multi) ? u.multi.slice() : [];
    if (!routine.length) for (var i = 0; i < (u.multi || 1); i++) routine.push(names[0]);
    var blows = routine.map(function (k) { return at[k] && at[k].instead && at[at[k].instead] || at[k]; }).filter(function (a) { return a && !a.ranged && a.dice && !a.needsHeld && !a.holdOnly; }).slice(0, 4);
    if (!blows.length) return null;
    var hitOf = function (a, w) { return TX.pHit(a.atk || 0, RU.ac(w), 0); }, dmgOf = function (a) { return TX.avg(a.dice) + (a.mod || 0); };
    var exp = function (w) { return blows.reduce(function (s, a) { return s + hitOf(a, w) * dmgOf(a); }, 0); };
    var pDrop = function (w) {
      var p = 0, n = blows.length;
      for (var m = 1; m < (1 << n); m++) { var pr = 1, d = 0; for (var j = 0; j < n; j++) { var h = hitOf(blows[j], w); if (m & (1 << j)) { pr *= h; d += dmgOf(blows[j]); } else pr *= 1 - h; } if (d >= w.hp) p += pr; }
      return p;
    };
    var val = function (w) { var pd = pDrop(w); return { pd: pd, v: pd * TX.worth(w.hp, w) + (1 - pd) * TX.worth(Math.min(exp(w), Math.max(0, w.hp - 1)), w) }; };
    var stay = val(near[0]); if (stay.pd >= 0.5) return null;
    var rm = G.reach(u, T.move), rch = reachOf(u, hs), best = null;
    hs.forEach(function (w) {
      if (near.indexOf(w) >= 0 || !G.standing(w) || w.object) return;
      var go = val(w); if (go.pd < 0.34) return;
      var e = approach(u, w, rm, rch); if (!e || (e.x === u.x && e.y === u.y) || G.dist(u, w, e.x, e.y) > rch) return;
      var toll = TX.walkToll(B, u, rm, e); if (toll * 2 >= u.hp) return;
      var gain = go.v - toll * (1 + toll / Math.max(1, u.hp)) - (e.cost || 0) / 30;
      if (gain > stay.v + 1 && (!best || gain > best.gain)) best = { e: e, w: w, gain: gain, toll: toll, pd: go.pd, stay: stay.v };
    });
    return best;
  }
  AI.dropWalk = dropWalk;
  function* brute(B, u) {
    var T = u.turn, hs = heroes(B, u), grudge = false, grudgeU = null;
    // one of ours at an edge with a drop of 10 ft or more straight behind it, in reach: the SRD's Shove first, one attack of the routine, and over it goes; the rest of the routine
    // after it (afterShove). Only where its Athletics is a match for the other's best (10-13, Griz: "2 yes", the AI's shove at an edge)
    if (T.action && !T.shoves && !u.noShove) { var edgeW = edgeShove(B, u, hs); if (edgeW) { yield* shoveOff(B, u, edgeW); if (u.dead || u.hp <= 0) return; } }
    if (T.shoves) { yield* afterShove(B, u); return; } // (a shove from the face took part of its Attack action: the rest of it, and nothing else -- 10-05 night)
    // a scripted run (a fight's foe `chase`: the Skylights' first trolls after the street's people in round 1 -- 10-05, Griz: "have the first trolls chase the civilians more"): no one of ours
    // in its reach, it runs -- the Dash -- for its square, and that is its turn
    if (u.chase && B.round <= u.chase.till && !hs.some(function (w) { return !w.object && G.dist(u, w) <= reachOf(u, hs); })) {
      if (T.action && !T.attacksLeft) yield* B.exec(u, { do: 'dash' });
      var rmC = G.reach(u, T.move), kC = u.chase.to[0] + ',' + u.chase.to[1], eC = rmC[kC] && rmC[kC].stand ? rmC[kC] : approach(u, { x: u.chase.to[0], y: u.chase.to[1], size: u.size || 1 }, rmC, 0);
      if (eC && (eC.x !== u.x || eC.y !== u.y)) yield* walkTo(B, u, eC);
      return;
    }
    if (u.ally && (yield* tieDown(B, u))) return; // (two of ours up top and no rope down: one sets one at the lip -- 10-05)
    // the darkness attacks back (the gimmick, magic.js): the one the darts found comes for the caster this turn, nothing else
    if (u.grudge) { var gr = B.units.filter(function (w) { return w.id === u.grudge && G.standing(w); })[0]; delete u.grudge; if (gr) { hs = [gr]; grudge = true; grudgeU = gr; B.card(['{r}' + the(B, u) + '{/} turns on {y}' + gr.name + '{/}.'], 240); yield 16; } }
    // the cloaker and the one the party swore to bring back (RULED 10-01c, Griz: "cloaker focuses on kid if they bring him to that fight"): it hunts him while he stands
    if (!grudge && u.kind === 'cloaker') { var vt = hs.filter(function (w) { return w.vital; })[0]; if (vt) hs = [vt]; }
    // THE RANKS FINISH WHAT THE HOOK HOLDS (11-26, the study of the drag's lean 2 -- RULED, Griz: "Turn off dragging 0 hp folk but otherwise these lean"; his 11-25 "the footmen
    // and sergeants to focus dragged heroes"): a footman with one of the other side on a fellow dragger's hook where it can strike this turn strikes that one (js/features.js
    // F.hookPrey: in its reach where it stands, or within its walk if it holds no line and no one else stands in its reach). A sergeant, built by its class, weighs the same in
    // js/tactics.js weaponPlans
    if (!grudge && D.features && D.features.hookPrey) { var hkP = D.features.hookPrey(B, u, hs); if (hkP) hs = [hkP]; }
    if (!grudge && B.grimFight && !u.conds.taunted) { var gzP = D.generalCut.gazePrey(B, u, hs); if (gzP) hs = [gzP]; } // (the General's grimlocks at the gazed: js/generalcut.js, 12-23)
    // her man down (10-05, Griz: "and lady giant (rages?) and goes for window if her man goes down"): the roof guard takes up his work -- the glass hers now, whoever stands in her reach
    // on the way struck first (the mission's own rule, below), and the trolls that guarded him guard no one. Said once. And she rages (Griz, the same evening: "yeah, regular rage she
    // shouldn't have - storyline can cite unknown deific intervention or lady giant hormones"): the barbarian's Rage the grid already runs (features.js F.rageCond's shape) -- +2 on her
    // STR blows, blades and blows halved (battle.js hurt's ward), STR saves with advantage -- for a minute. Ours, not the SRD's: invented.json hallvor-rages
    if (u.roofGuard && u.guard && !B.units.some(function (w) { return w.id === u.guard && !w.dead && w.hp > 0; })) {
      var lost = B.units.filter(function (w) { return w.id === u.guard; })[0];
      u.roofGuard = false; u.noGlass = false; u.guard = null; D.sfx('encounter');
      u.conds.raging = { dmg: 2, till: { who: u.id, at: 'start', n: 10 }, endText: '{who}\'s rage burns out.' }; FX.ring(u, 'red', 40);
      B.card(['{r}' + u.name + '{/} sees ' + (lost ? lost.name : 'him') + ' fall, roars, and rages -- and turns on the glass herself.  {g}(+2 to her blows, blades and blows halved, for a minute){/}'], 360); yield 30;
    }
    // the mission (a defend fight, 10-04 night): the skylight is what it came for -- it goes for the glass unless one of theirs stands within its reach, in the way
    if (!grudge && u.mission) {
      var msn = hs.filter(function (w) { return w.object && w.id === u.mission; })[0], rchM = reachOf(u, hs), stM = G.map.def.step, zU = G.gzAt(u, u.x, u.y);
      // the street first (a fight's foe `streetFirst`: the Skylights' trolls -- 10-05, Griz: "trolls don't climb unless only hidden targets are in the street"): while one of ours it can see
      // stands on its own level, that is its fight; the glass only when the street holds nobody but the hidden
      var onLevel = u.streetFirst ? hs.filter(function (w) { return !w.object && Math.abs(G.gzAt(w, w.x, w.y) - zU) <= stM && !(w.conds && w.conds.hidden) && D.magic.sees(B, u, w); }) : [];
      // the roof first (a fight's foe `roofGuard`: Hallvör -- 10-05, Griz: "send her to the roof as primary goal, ignore glass protect male?"): she climbs for the glass's roof and never
      // strikes the glass (noGlass, below); up there whoever stands on the roof is hers, and with nobody up there she holds it; below it the glass is only her road, anyone in reach hers on the way
      // (below it, since 10-05 night, the glass alone is her road: she climbs, and only after the move does anyone in her reach take her blows -- the brute's own pool; her guard of him
      // waits till she is up (roofClimb, below). Griz, his play: "lady giant didn't really climb" -- "she threw a rock down at the village men": the guard had made one of Bloodsnout's four,
      // within 30 ft of Steinarr on the face, her target, and anyone beside her kept her on the street)
      if (u.roofGuard && msn) { var zR = G.gzAt(msn, msn.x, msn.y), upR = zU >= zR - stM, roofClimb = !upR; hs = upR ? hs.filter(function (w) { return !w.object && Math.abs(G.gzAt(w, w.x, w.y) - zR) <= stM; }) : [msn]; }
      else if (onLevel.length) hs = onLevel;
      else if (msn && !hs.some(function (w) { return !w.object && G.dist(u, w) <= rchM; })) hs = [msn]; else if (msn) hs = hs.filter(function (w) { return !w.object; }).concat([msn]);
    }
    // nothing but the window (a fight's foe `only`; the Skylights' male giant, 10-05, Griz: "Male stone giant nothing but window, female leads trolls against anyone that tries to stop
    // him"): the glass whoever stands in its reach -- no rock thrown, no blow or opportunity attack at anyone (below; battle.js moveAlong) -- and those set to guard it (`guard`, its id)
    // go for whoever comes within 30 ft of it, the nearest to it first, while it stands; with no one near it, or one of ours in their own reach, the mission as above
    if (!grudge && u.missionOnly && u.mission) { var msO = B.units.filter(function (w) { return w.object && w.id === u.mission && G.standing(w); })[0]; hs = msO ? [msO] : []; }
    if (!grudge && u.guard && !roofClimb) { // (not while the roof guard is still below the roof: the climb first -- 10-05 night)
      var ward = B.units.filter(function (w) { return w.id === u.guard && G.standing(w); })[0];
      var thr = ward ? heroes(B, u).filter(function (w) { return !w.object && G.dist(ward, w) <= 30; }).sort(function (a, b) { return G.dist(ward, a) - G.dist(ward, b); }) : [];
      if (thr.length && !hs.some(function (w) { return !w.object && G.dist(u, w) <= reachOf(u, hs); })) hs = [thr[0]];
    }
    // the spiders she whistled down (the Skylights, 10-05 evening; Griz: "target her foe-climbers"): any of ours on a rope or a face is theirs -- known by her call, seen or not -- the
    // nearest first: to the square on their level nearest it across (ledgeSq -- the lip over it, not by the drop's height), one with a clear line for the web while the web is ready;
    // then the brute's own way at them: the rope's grapple cut from its top (below), the web at a climber it sees, the bite at one in reach. With no one climbing, the brute's way
    // ... and since 10-05 night, the way down (Griz: "get the spiders wall-crawling climbers (particularly webbed ones)"): one with a climb speed goes over the lip and down the face
    // beside them (downFace) -- the webbed one first (climbersOf) -- and bites there; the lip walk for the shot only while its web is ready and the prey is not yet webbed
    if (!grudge && u.huntsClimbers) {
      var clm = climbersOf(B, u);
      if (clm.length) {
        var c0 = clm[0], nearC = function () { return clm.some(function (w) { return G.dist(u, w) <= reachOf(u); }); }, webFirst = !!(u.climbs && u.web && u.web.ready && !c0.conds.restrained);
        if (T.move > 0 && !(u.hang && G.hanging(u)) && !nearC() && (!u.climbs || webFirst)) { var eC0 = ledgeSq(B, u, c0, clm, u.web && u.web.ready ? { range: u.web.range } : null); if (eC0) { yield* walkTo(B, u, eC0); if (u.dead || u.hp <= 0) return; } }
        if (T.move > 0 && u.climbs && !webFirst && !(u.hang && G.hanging(u)) && !nearC()) { yield* downFace(B, u, c0); if (u.dead || u.hp <= 0) return; }
        hs = clm;
      } else hs = hs.filter(function (w) { return !w.object; }); // (never the glass: free of the mission -- the first bench had them web and bite the skylight, the nearest of ours on the roof)
    }
    // lost to every eye (magical darkness, fog, a pillar between): the natural lurker -- one the fight began with hidden: the darkmantle, the grick, the roper -- slips back into hiding
    // for nothing, a Stealth roll held as a hero's is; any other foe with a Stealth score pays the Hide action, and only with nothing within its reach to strike (Griz, 10-04: "if
    // a monster is natural stealth and gets found there should be conditions in which it would be lost and found again ... magical darkness"; "only the natural get a free re-hide")
    // (not one about to bolt: the Spy's bonus action is the second Dash to the door -- bolt below; the re-hide had it, 10-06, srdleft-probe)
    var bolting = !!(u.bolts && B.units.some(function (w) { return w.kind === u.bolts && w.dead; }));
    if (!grudge && !bolting && !u.conds.hidden && !u.ethereal && !u.riding && T.action > 0 && ((u.stealth || 0) > 0 || u.hidden0) && B.units.filter(function (w) { return G.hostile(u, w) && G.standing(w) && RU.canAct(w); }).every(function (w) { return B.seenBy(w, u, true) === 0; })) {
      if (u.hidden0) { u.conds.hidden = true; u.hidTotal = B.stealthRoll(u).total; B.card(['{r}' + the(B, u) + '{/} is lost to every eye: hidden again.  {g}(a natural lurker: Stealth ' + u.hidTotal + '){/}'], 200); yield 16; }
      // (nor with one it could walk to and strike this turn: 12-21, the seat ai-1221 -- the AI lane's 12-20 item 1, his Braiding Ettercap of 12-10 22:55:42Z R1: a wolf spider, 40 ft of
      // move and Barley 35 ft off, walked up beside him, paid its action to hide, was found at once, and never bit)
      else if (!strikesNow(B, u, hs)) { yield* B.hide(u); hs = heroes(B, u); }
    }
    // no one it can see: it goes for where the last blow or spell against its side came from (SRD 5.1, Hiding: "you give away your location when the attack
    // hits or misses" -- battle.js noteHeard); there, one beside it is found by touch (heroes: within 5 ft) -- 10-01c, the rogue runner's find
    if (!hs.length && !grudge && B.heardOf && T.move > 0) {
      var hd = B.heardOf(u), seenH = !hd && B.lastSeenOf ? B.lastSeenOf(u) : null; hd = hd || seenH; // (nothing heard: where it last saw one of them -- battle.js lastSeenOf, 10-21)
      if (hd) {
        var rkH = Object.keys(u.attacks || {}).map(function (k) { return u.attacks[k]; }).filter(function (a) { return a && a.ranged; })[0];
        var eh = belowIt(u, hd) ? ledgeSq(B, u, hd, B.units.filter(function (w) { return G.hostile(u, w) && G.standing(w) && !w.object; }), rkH) : approach(u, hd, G.reach(u, T.move), reachOf(u)); // (held to the roof: to the lip over the sound -- 10-05)
        if (eh && (eh.x !== u.x || eh.y !== u.y)) { B.card(['{r}' + the(B, u) + '{/} ' + (seenH ? 'goes to look where ' + seenH.who.name + ' was last seen.' : 'goes for where the last blow came from.')], 200); yield* walkTo(B, u, eh); if (u.dead || u.hp <= 0) return; }
        if (seenH && G.dist(u, seenH) <= 5) B.lookedAt(u, seenH);
        hs = heroes(B, u);
      }
    }
    // and sees no one still, with a hidden enemy about: it searches (SRD 5.1: an action; a Perception check against a hider's Stealth -- battle.js search, 10-04); at once with a
    // place to look (a blow heard), and from round 2 without -- Griz: "they should know they're in a fight and searching is a better option than idle"
    if (!hs.length && !grudge && T.action > 0 && !u.conds.disarmed && (B.round >= 2 || (B.heardOf && B.heardOf(u))) && B.units.some(function (w) { return w.conds.hidden && G.hostile(u, w) && G.standing(w); })) { yield* B.search(u); hs = heroes(B, u); }
    // a rope one of its enemies hangs on (10-04, Griz: "so long as they only bother to consider it as a target when someone is climbing it"): it goes for the rope from
    // beside its top -- a melee blow at an object, battle.js cutRope -- walking there first if it can; a rope nobody hangs on is no target
    if (!grudge && T.action > 0 && !u.conds.disarmed && B.ropes && B.ropes.length && !u.missionOnly && !(u.huntsClimbers && u.climbs)) { // (nothing but the window cuts no rope: 10-05, the fight log -- the male parted Barley's) (nor a hunter with a climb speed -- the spiders go down to the climber, not for the rope: 10-05 night, the seat's call)
      // (only a rope whose top is on its own level: a troll on the street walked off its fight toward the top of a rope 45 ft over it, took the blade beside it, dropped and knitted,
      // sixty rounds of it while Aurdin hung there -- the 10-05 bench; Griz: "we supposedly scripted the trolls to clear the street". From below, the one on the rope is a target as any is)
      // (and only one it can get to this turn, the nearest: the first in the list sent the Skylights' troll on the roof 30 ft a turn toward Barley's rope 150 ft off, away from Lymen beside
      // it, and "paces: it cannot get at anyone" with its move spent -- two rounds of it in his 10-09 play: "a troll walking around on the skylights giving attacks of opportunity and
      // saying he couldn't find anyone to attack". The bug-fix seat, 10-14; dev/bench16.js fix1014)
      var zR0 = G.gzAt(u, u.x, u.y), stR = G.map.def.step, rchR = reachOf(u), rmR = null;
      var canGet = function (r) { var sp = { x: r.at[0], y: r.at[1], size: 1 }; if (G.dist(u, sp) <= rchR) return true; rmR = rmR || G.reach(u, T.move); return Object.keys(rmR).some(function (k) { var e = rmR[k]; return e.stand && G.dist(u, sp, e.x, e.y) <= rchR; }); };
      var ropeT = B.ropes.filter(function (r) { return !r.cut && Math.abs(G.map.gz(r.at[0], r.at[1]) - zR0) <= stR && B.units.some(function (h) { return h.hang && h.hang.rope === r && G.hanging(h) && G.hostile(u, h) && G.standing(h); }) && canGet(r); })
        .sort(function (a, b) { return G.dist(u, { x: a.at[0], y: a.at[1], size: 1 }) - G.dist(u, { x: b.at[0], y: b.at[1], size: 1 }); })[0];
      var meleeA = ropeT && Object.keys(u.attacks || {}).map(function (k) { return u.attacks[k]; }).filter(function (a) { return a && !a.ranged && a.dice; })[0];
      if (ropeT && meleeA) {
        var rSpot = { x: ropeT.at[0], y: ropeT.at[1], size: 1 }, rRch = reachOf(u);
        if (G.dist(u, rSpot) > rRch && T.move > 0) { var rEp = approach(u, rSpot, G.reach(u, T.move), rRch); if (rEp && (rEp.x !== u.x || rEp.y !== u.y)) { yield* walkTo(B, u, rEp); if (u.dead || u.hp <= 0) return; } }
        if (G.dist(u, rSpot) <= rRch && T.action > 0) { yield* B.cutRope(u, ropeT, meleeA); return; }
      }
    }
    // Second Wind (the Dominion line soldier: 1d10+2 as a bonus action, once, under half)
    if (u.secondWind && !u.secondWindUsed && u.hp > 0 && u.hp < u.maxhp / 2) {
      u.secondWindUsed = true; var sw = D.roll(u.secondWind); B.heal(u, sw.total);
      B.card(['{r}' + the(B, u) + '{/} catches a second wind.  +' + sw.total]); yield 20;
    }
    // innate Darkness (the drow, the captain, the weaver: once, on the 8-bit's chance, or at once to swallow a Light): magic.js castDarkness
    if (u.darkness && u.darkness.chance != null && !u.darkness.used && T.action && hs.length && wantsDark(B, u)) {
      if (yield* D.magic.castDarkness(B, u)) return;
    }
    // the darkmantle's Darkness Aura (SRD, 1/day; torchdark 09-28): the dark pulled in round it the turn it first has someone to
    // hunt -- it hunts by blindsight, they do not (magic.js castAura; the sphere goes where it goes)
    if (u.aura && !u.aura.used && T.action && hs.length && !u.conds.hidden) { if (yield* D.magic.castAura(B, u)) return; }
    // the duergar's Invisibility (SRD, an action; torchdark 09-28): with no one in reach yet it fades from sight and closes unseen;
    // the first blow, a spell or its Enlarge ends it (battle.js attack)
    // (not while Faerie Fire outlines it or a Branding Smite has found it -- both beat the invisible, magic.js seeWhy, and Branding Smite's "can't become invisible until the spell ends": the action was wasted, 11-03)
    if (u.invis && !u.invis.used && !u.conds.invisible && !u.conds.faerie && !u.conds.pinned && !u.conds.branded && T.action && hs.length && !hs.some(function (w) { return G.dist(u, w) <= reachOf(u); })) {
      T.action = 0; u.invis.used = !u.invis.atWill; u.conds.invisible = { ends: true }; delete u.conds.hidden; D.sfx('magic'); FX.sparkle(u, 'silver', 18);
      B.card(['{r}' + the(B, u) + '{/} fades out of sight.  {g}(Invisibility: till it attacks, casts or grows){/}'], 360);
      if (D.spr.anim(u.sheet, 'vanish')) { u.anim = 'vanish'; u.animT = B.t; yield D.spr.duration(u.sheet, 'vanish') + 4; u.anim = 'idle'; } // (a sheet's own fading: the green hag's Invisible Passage, 11-15)
      yield 30;
      var closeOn = hs.slice().sort(function (a, b) { return G.dist(u, a) - G.dist(u, b); })[0], e0 = approach(u, closeOn, G.reach(u, T.move), reachOf(u));
      if (e0 && (e0.x !== u.x || e0.y !== u.y)) yield* walkTo(B, u, e0);
      return;
    }
    // it bolts (the wheelwright, when Hask is down): Dash for the map's exit and gone -- the player's opportunity attacks are
    // the only stop. (Amara and Willem, who fight only to get away, give ground a step at a time instead: shooter())
    if (bolting) { if (yield* bolt(B, u)) return; }
    // recharges (5-6 at the start of its turn): the Leap (once a turn: a burrower rolls before it picks where to come up -- burrower), the Spittle, the Whelm; a Moan only if its sheet
    // gives it a recharge -- the cloaker's has none (SRD 5.1, 11-03): ready again at the start of each of its turns (AI.turn, above)
    if (!T.recharged) [u.moan, u.leap, u.spittle, u.whelm].forEach(function (s) { if (s && !s.ready && s.recharge != null && D.d(6) >= s.recharge) s.ready = true; });
    // the mouther's Blinding Spittle (SRD 5.1: its Multiattack is "one bite attack and, if it can, uses its Blinding Spittle" -- no action of its own; 10-06)
    if (!grudge && u.spittle && u.spittle.ready && T.action && hs.length) yield* spit(B, u, hs);
    // Phantasms (the cloaker when bloodied; Willem at once): three false images, its action. The cloaker's are the SRD's (11-03, Griz: "SRD except for script and easter egg"): cast
    // only "if it isn't in bright light", once a fight (it recharges after a rest), and its duplicates (`phantasms.dupes`) are gone the moment it stands in bright light, have its
    // AC, and fool only eyes (magic.js M.dupesLit, M.imagesFool; battle.js attack). When it casts them -- bloodied -- is the AI's choice, the 8-bit's, not the SRD's; and only
    // while one of its foes sees it to be fooled (the seat's call, 11-03: in the dark, its foes unsighted, the action is better spent)
    var clk = u.kind === 'cloaker', fooled = clk && D.magic.imagesFool ? B.units.some(function (w) { return G.hostile(u, w) && G.standing(w) && !w.object && D.magic.imagesFool(B, w, u); }) : true;
    if (!grudge && u.phantasms && !u.phantasms.used && T.action && (u.phantasms.when === 'start' || u.hp <= u.maxhp / 2) && fooled && !(clk && D.magic.inBright && D.magic.inBright(B, u))) {
      T.action = 0; u.phantasms.used = true; u.images = 3; if (clk) u.phantasms.dupes = true; D.sfx('magic'); FX.sparkle(u, 'violet', 30);
      B.card(['{r}' + the(B, u) + '{/} splits into shadows: three ' + (clk ? 'duplicates of it wheel about it, and which is it?  {g}(a blow at it may go at a duplicate; bright light ends them){/}' : 'false shapes wheel about it!  {g}(each blow may go at an image){/}')], 360);
      yield 34;
      if (!hs.length) return;
    }
    // the Moan (the cloaker, SRD 5.1 -- magic.js M.moan): every creature within 60 ft that can hear it and is no aberration, WIS or frightened till the end of its next turn, and
    // one who saves is proof against it. Its action, at will; it moans while two or more of the foes it goes for could still be shaken (MO.min) -- none while it hunts the vital
    // one alone (RULED 10-01c, "cloaker focuses on kid": its turn is his) -- and then shakes all in earshot -- moan: { dc, min, range, text }
    // (the mouther's Gibbering read this way till 10-06, stunned within 20 ft; it is the SRD's own now, js/traits.js)
    var MO = u.moan;
    if (!grudge && MO && MO.ready && T.action && D.magic.moan && hs.filter(function (w) { return D.magic.moanShakes(u, w); }).length >= (MO.min || 2)) {
      T.action = 0; MO.ready = false; D.sfx('encounter');
      B.card(D.magic.moan(B, u, the(B, u), true), 420); yield 40; return;
    }
    // the Leap (the bulette): into the air and down on up to two of them standing together (DEX, half on a save)
    if (u.leap && u.leap.ready && T.action && hs.length) { if (yield* leap(B, u, hs)) return; }
    // a spent Web comes back on a 5 or 6 (at the start of its turn)
    yield* webBack(B, u);
    // a grip it can no longer reach goes slack
    (u.holding || []).slice().forEach(function (w) { if (w.dead || w.hp <= 0 || !w.conds.restrained || w.conds.restrained.by !== u.id || G.dist(u, w) > gripReach(u)) B.release(u, w); });
    // the water elemental's held drown at the start of its turn, and it stays where it is, around them (Whelm, 10-14)
    if (u.whelm && (u.holding || []).length) { yield* drown(B, u); if ((u.holding || []).some(function (w) { return G.standing(w); })) T.move = 0; } // (gripReach: a grip it has keeps its own reach, whatever it has left to throw -- 10-02)
    // the rug of smothering wrapped round one (SRD 5.1 Smother: "the rug can't smother another target" -- and it has no other action): it stays, holding (js/constructs.js, 11-26)
    if (D.constructs && D.constructs.smothering(u)) { T.move = 0; return; }
    // riding the one it holds (the darkmantle attached, battle.js mount; SRD 5.1: "can attack no other creature except the target", its speed 0, it moves with
    // the target): no step of its own -- it squeezes the one it rides
    if (u.riding && u.attached) {
      var host = u.master, ra = Object.keys(u.attacks).map(function (k) { return u.attacks[k]; }).filter(function (a) { return a.rides; })[0];
      // a stirge (SRD 5.1 Blood Drain: the target takes 1d4+3 piercing at the start of each of the stirge's turns, and it lets go after 10 HP drunk or the target's fall)
      if (ra && ra.stinger) {
        if (!host || !G.standing(host)) { B.dismount(u); return; }
        // (the mirror stirge, `slots`: it drinks magic -- the lowest spell slot its host has left, 5 a level toward its 10, and no blood; a host with no slot left it
        // drinks as any stirge does -- js/seep.js S.drinkSlot, 11-13, Griz: "Let's mirror version of the stirge similar (drains spell slots)")
        if (ra.slots && D.seep && D.seep.drinkSlot(B, u, host)) { yield 20; if (u.drained >= 10) { B.card(['{g}' + the(B, u) + ' lets go, glutted on it.{/}'], 160); B.dismount(u); } return; }
        var dn = ra.dice ? D.roll(ra.dice).total + (ra.mod || 0) : 5;
        u.drained = (u.drained || 0) + dn; // (counted with this drink: the line read "7 piercing ... (5 of 10 so far)" before it, then "lets go" -- his fight of 11-03, read that night)
        B.card(['{r}' + the(B, u) + '{/} drinks: ' + dn + ' piercing from ' + host.name + '.  {g}(' + Math.min(10, u.drained) + ' of 10' + (u.drained >= 10 ? ': full' : ' so far') + '){/}'], 120); FX.sparkle(host, 'red', 8); D.sfx('poison');
        // (full, it lets go with its own line, once: a drink that drops its host runs the battle's rideSync inside B.hurt, which took every rider off with "drops off" -- and then
        // this said "lets go, swollen" and dismounted it again, a square further: his fight of 2026-11-16T22:24:59Z, Vivian down under two stirges. Now the full one is left to
        // its line here (u.lettingGo, battle.js rideSync); one only off because she fell has had its "drops off" there, and is not dismounted twice)
        var full = u.drained >= 10; if (full) u.lettingGo = true;
        try { B.hurt(host, dn, ra.type || 'piercing', {}); } finally { delete u.lettingGo; }
        if (u.riding && u.master === host && (full || !G.standing(host))) { B.card(['{g}' + the(B, u) + ' lets go, swollen.{/}'], 160); B.dismount(u); }
        yield 20;
        return;
      }
      if (host && G.standing(host) && T.action && ra) { T.action = 0; yield* B.attack(u, host, ra); }
      return;
    }
    if (!hs.length) return;
    // the Ring of Binding (the chuul, rounds 1/4/7/10): it must turn on whoever wears the ring
    if (B.taunt && B.taunt.rounds.indexOf(B.round) >= 0 && G.standing(B.taunt.u) && hs.indexOf(B.taunt.u) >= 0) {
      hs = [B.taunt.u]; B.card(['{r}' + the(B, u) + '{/} turns on {y}' + B.taunt.u.name + '{/}: ' + (B.taunt.why || 'the ring binds it') + '  {g}(round ' + B.round + '){/}']); yield 20; // (why: the story's ring, the Ring of Water Walking since 11-16 -- js/secondact.js A.RING_WHY)
    } else if (u.conds.taunted && D.mpmon && D.mpmon.tauntTarget(B, u, hs)) { // (taunted by an MPMon, js/mpmon.js: only at him, when it can)
      hs = [D.mpmon.tauntTarget(B, u, hs)];
    } else if (u.wantsOffering && hs.some(function (w) { return w.offering; })) { // (the nearest offering -- the thing in the lake, cheated of the stone, and the inn lady on the path: js/secondact.js A.offerGennet, 11-05 RULED, Griz's "yes the lean")
      hs = hs.filter(function (w) { return w.offering; });
      if (!u.offeringSaid) { u.offeringSaid = true; B.card(['{r}' + (u.name || the(B, u)) + '{/} turns toward {y}' + hs[0].name + '{/}: the nearest offering.']); yield 20; }
    }
    // Whelm (the water elemental: its action, when it has it back -- recharge 4-6 -- on those beside it, or it closes on one first)
    if (!grudge && u.whelm && u.whelm.ready && T.action) { if (yield* whelm(B, u, hs)) return; }
    // the gelatinous cube's Engulf (SRD 5.1: its action, a move into their squares -- js/engulf.js, 11-25): when someone it can take in is in that move, else its Pseudopod
    if (!grudge && T.action && D.engulf && (D.engulf.cfg(u) || {}).move) { if (yield* D.engulf.cubeEngulf(B, u, hs)) return; }
    // Tentacle Slam, instead of the bites and lashes, on what it already holds (the 8-bit game: half the time)
    if (u.slam && u.holding.length && T.action && D.d(100) <= (u.slam.chance || 0.5) * 100) { yield* slam(B, u); return; }
    var near = hs.filter(function (w) { return G.dist(u, w) <= reachOf(u, hs); }).sort(function (a, b) { return a.hp - b.hp; }); // (reachOf with hs: a tendril no one in its reach can be held by counts for nothing, and it walks in to bite -- 10-02)
    // Web: at the start, or whenever no one is in reach -- the nearest free hero it can see, in range
    if (u.web && u.web.ready && T.action && (!near.length || B.round === 1)) {
      var aimW = webAim(B, u, hs);
      if (aimW && aimW.e) { yield* walkTo(B, u, aimW.e); if (u.dead || u.hp <= 0) return; hs = heroes(B, u); aimW = T.action ? webAim(B, u, hs, true) || webAim(B, u, hs) : null; if (aimW && aimW.e) aimW = null; } // (into its normal range first, then the shot)
      if (aimW) {
        yield* webShot(B, u, aimW.w);
        if (u.dead || u.hp <= 0) return;
        // then close on whoever is caught, for next turn's bite
        var caught = hs.filter(function (w) { return w.conds.restrained; })[0] || aimW.w;
        if (G.dist(u, caught) > G.reachOf(u)) yield* walkTo(B, u, approach(u, caught, G.reach(u, T.move)));
        return;
      }
    }
    if (u.cunning && !grudge && (yield* cunning(B, u, hs))) return; // (the Spy's Cunning Action: the kite, the Dash to close)
    var tgt = near[0], ranged = Object.keys(u.attacks || {}).filter(function (k) { return u.attacks[k].ranged; }).map(function (k) { return u.attacks[k]; });
    // (a pike holding the rank throws only once it is SET with no foe in its pike's reach -- js/features.js F.rankThrow, 12-02, his "1 - yes"; on its way to the rank, or with one in reach, nothing, as his 11-20 "4 - good for test AI" had it: with two handaxes in the Pike Trooper's kit the pikes stood 45 ft off in round one and threw)
    // (FROM THE RANK ONLY, 12-02 -- Griz: "go on 1-3, and 6", the seat's 6, "keep the axes, throw only from the rank": loose, the Pike Troopers stood off and threw where they had closed with the pike, and the dwarves won about ten fights fewer in 414; a block that bears a pike throws nothing unless it is set in the rank with no foe in the pike's reach)
    if ((T.rankHeld || Object.keys(u.attacks || {}).some(function (k) { return u.attacks[k] && u.attacks[k].kind === 'pike'; })) && D.features && D.features.rankThrow && !D.features.rankThrow(u, B)) ranged = [];
    // all its attacks at range (Amara, Willem): keep off, step away when pressed, and shoot
    if (ranged.length && ranged.length === Object.keys(u.attacks).length) { yield* shooter(B, u); return; }
    // THE CROSSBOWMEN HOLD THEIR GROUND AND SHOOT (RULED 11-22, Griz: "Yes to the crossbowmen question", on the Code tab's "hold their ground and shoot when no one is in reach at the
    // start of the turn?"): a block that says so (`standShoot`, data/foes.js: the Crossbow Trooper), no one in its reach as its turn starts, looses from where it stands -- the
    // battleaxe is for one who comes to it. No shot from here (none in range and sight): the old way below, it closes in. In his BUGBEAR AMBUSH fight 2 (11-22) the four loosed no
    // bolt in nine rounds: a foe with a blade beside its bow walked in and swung, and volleyed only when no one was in reach after the walk
    if (!tgt && u.standShoot && ranged.length && !grudge && T.action && !T.attacksLeft && !(u.hang && G.hanging(u)) && (yield* volley(B, u))) return;
    // THE DROP WORTH A SWING (2026-11-26, the seat ai-1126 -- Griz, on his Fare Home record: "noted a foe taking like 5 turns vs ingriths AC over moving 10ft (taking an AOO) and
    // striking aurdin down - not sure that's a bad call, but as a spectator ...", then, on the lean that a foe that can drop someone this turn accepts one opportunity attack
    // to do it, "5 - yes, weighed"). With one in its reach it has only ever struck the weakest there. Now, before its blows: one of theirs out of its reach but within its
    // walk that its routine would likely drop (dropWalk, below) is weighed against the blows where it stands -- what the drop is worth by its odds, less the swings the walk
    // draws (js/tactics.js TX.walkToll: each reach it leaves, each blow readied for it) counted the heavier the more of its own hit points they are, and never when they
    // could be half of what it has left. Not one set in a wall or holding the rank, bound, holding someone, taunted, hunting a quarry or a grudge -- nor one that swallows
    // (js/engulf.js: the mound with Barley folded in it "breaks from Barley for Aurdin" on the bench; its play is its own)
    if (tgt && !grudge && T.action && T.move > 0 && D.tactics && D.tactics.walkToll && !u.bound && !u.conds.taunted && !u.conds.restrained && !u.conds.grappled && !(u.holding || []).length && !(D.engulf && D.engulf.cfg && D.engulf.cfg(u)) && !u.whelm && !u.slam && !(B.fight && B.fight.quarry) && !T.rankHeld && !(D.features && D.features.wallSet && D.features.wallSet(u)) && !(u.hang && G.hanging(u))) {
      var dw = dropWalk(B, u, hs, near);
      if (dw) {
        B.card(['{g}' + the(B, u) + ' breaks from ' + (near[0].side === 'party' ? near[0].name : the(B, near[0])) + ' for ' + (dw.w.side === 'party' ? dw.w.name : the(B, dw.w)) + ', who a blow could drop.{/}'], 200); yield 8;
        yield* walkTo(B, u, dw.e); if (u.dead || u.hp <= 0) return;
      }
    }
    if (!tgt) {
      tgt = hs.slice().sort(function (a, b) { return G.dist(u, a) - G.dist(u, b); })[0];
      // the roof guard's own lane up the face (a fight's foe `climbAt`, [x0, x1]: the columns she goes up by -- 10-05 night, Griz: "how often Hallvor goes over and stands by the door
      // and throws a rock ... 5 folks come out the door at her foot, then she starts climbing and gets aoo'd"; the bench at 6 had her at (27,16), beside the vault doors, in 32 fights
      // of 32 -- the shortest way to the glass): up the lane as high as the move goes if it reaches it (the cling part way, battle.js moveAlong), else along her level toward it
      // (only on her way to a wall: one already at the foot of a face it can climb straight up from climbs there -- walked along the street to the lane, she gave every blade
      // beside her its opportunity attack: dev/bench16.js fixes1005, Barley beside her at the doors)
      var rmA = roofClimb && u.climbAt && T.move > 0 && !(u.hang && G.hanging(u)) ? G.reach(u, T.move) : null, zA = G.gzAt(u, u.x, u.y);
      var upHere = rmA && [-1, 0, 1].some(function (dx) { var e = rmA[(u.x + dx) + ',' + (u.y - 1)]; return e && e.stand && G.gzAt(u, e.x, e.y) > zA + stM; });
      if (rmA && !upHere) {
        var lnA = u.climbAt, upA = null, byA = null;
        Object.keys(rmA).forEach(function (k) {
          var e = rmA[k]; if (!e.stand) return;
          var z = G.gzAt(u, e.x, e.y), dx = e.x < lnA[0] ? lnA[0] - e.x : e.x > lnA[1] ? e.x - lnA[1] : 0;
          if (!dx && z > zA + stM && (!upA || z > upA.z || (z === upA.z && e.cost < upA.e.cost))) upA = { e: e, z: z };
          if (Math.abs(z - zA) <= stM && (!byA || dx * 1000 + e.cost < byA.s)) byA = { e: e, s: dx * 1000 + e.cost };
        });
        var goA = upA ? upA.e : byA && byA.e;
        if (goA && (goA.x !== u.x || goA.y !== u.y)) { yield* walkTo(B, u, goA); if (u.dead || u.hp <= 0) return; }
      }
      if (yield* ropeUp(B, u, tgt)) return; // (the fight above it: up a rope, or a rope thrown, or one out of the bucket first -- 10-05)
      var e = belowIt(u, tgt) ? ledgeSq(B, u, tgt, hs, ranged[0]) : approach(u, tgt, G.reach(u, T.move), reachOf(u, hs)); // (held to the roof with the fight below: to the lip over it, a crossbow to a clear shot -- 10-05)
      // no free square in reach of the nearest (11-14, the AI lane's giant bat: the last bat in found every square beside the heroes held by the other bats' 2 x 2 bodies and
      // "paces: it cannot get at anyone" with heroes 10 ft off -- Griz, "Giant bat pacing is what they think it is, don't burn usage confirming"): a square to strike another
      // from, the nearest such; else, standing where it is, the free square nearest any of them to wait at
      // (THE COPE, 11-25 -- RULED ~17:20Z, Griz: "yeah, just give the AI a cope - any problems that it causes are likely to be before a reload anyway", on the lanes desk's lean: the
      // fallback runs with one hero standing too -- till then it was `hs.length > 1`, and round a lone hero whose squares were held by bodies every foe without one "paced": his
      // Pocket DM RUNG 4 of 10-09, GreyFang alone in a corner, eleven pacing turns; his BUGBEAR AMBUSH fight 2, Ingrith alone at 10,13 with two of ours down beside her. A body
      // keeps its square (SRD 5.1, a hostile creature's space) and no one strikes the down, as built; the waiting itself is below, where it would have paced)
      if (!belowIt(u, tgt) && T.move > 0 && hs.length > 0 && (!e || G.dist(u, tgt, e.x, e.y) > reachOf(u, hs))) {
        var rmP = G.reach(u, T.move), rP = reachOf(u, hs), strikeP = null, waitP = null, wd = e ? G.dist(u, tgt, e.x, e.y) : Infinity;
        hs.slice().sort(function (a, b) { return G.dist(u, a) - G.dist(u, b); }).forEach(function (w) {
          if (w === tgt && hs.length > 1) return;
          var eP = approach(u, w, rmP, rP); if (!eP) return;
          var dP = G.dist(u, w, eP.x, eP.y);
          if (dP <= rP) { if (!strikeP || eP.cost < strikeP.e.cost) strikeP = { e: eP, w: w }; }
          else if (dP < wd) { wd = dP; waitP = eP; }
        });
        if (strikeP) { e = strikeP.e; tgt = strikeP.w; }
        else if (waitP && (!e || (e.x === u.x && e.y === u.y))) e = waitP;
      }
      if (e && (e.x !== u.x || e.y !== u.y)) yield* walkTo(B, u, e);
      else if (u.bound) { // (the camera on it, churning, long enough to read: out of reach it looked frozen -- 09-30g)
        // a bound caster whose class turn picked "its attacks" on someone its pool never reaches (tactics.js weighs the bite by move + reach, not by where the water is) still has its
        // spells: the best of them, before it churns. The Pocket DM's level 3 naga stalled on a sleeping Lymen to the 200-round cap -- its Ray of Frost scored 3.7 and the bite 14 (10-02 runner)
        var alt = u.classAI && T.action && D.tactics && D.tactics.plans ? D.tactics.plans(B, u).filter(function (p) { return p.kind === 'spell' && p.score > 0.5; })[0] : null;
        if (alt) { yield* alt.go(); return; }
        if (B.focus) B.focus(u); var churn = D.spr && D.spr.anim && D.spr.anim(u.sheet, 'flinch'); if (churn) { u.anim = 'flinch'; u.animT = B.t; }
        B.card(['{g}' + the(B, u) + ' churns in its pool; no one is in its reach.{/}'], 260); yield 60; if (churn) { u.anim = 'idle'; u.animT = B.t; }
      }
      else if (!ranged.length && !belowIt(u, tgt) && !G.winged(u) && T.action && !T.attacksLeft && !u.ready && !u.conds.disarmed && G.dist(u, tgt) <= (u.speed || 30) + reachOf(u, hs) + 10 && D.postures && D.postures.readyAtk && D.postures.readyAtk(u)) {
        // (THE COPE's wait, 11-25: a walker with one it could reach in a stride but no room beside it -- bodies, or its own side, on every square -- waits at the nearest free
        // square with its blow readied for the first that comes into its reach (SRD 5.1, the Ready action), where it paced. A flier circles as before (11-14); a throw went first)
        var kW = D.postures.readyAtk(u);
        // (not said of a pike holding the rank: it has not looked for room beside anyone -- its card is "takes the rank behind the shields", js/features.js F.aiWall. In his Fare
        // Home record of 11-26 a Pike Trooper "waits for an opening: no room beside Bruin" with Bruin 35 ft off)
        if (!T.rankHeld) { B.card(['{g}' + the(B, u) + ' waits for an opening: no room beside ' + (tgt.side === 'party' ? tgt.name : the(B, tgt)) + '.{/}'], 200); yield 10; }
        yield* B.exec(u, { do: 'ready', pick: 'attack', atk: kW }); return;
      }
      // (ROOM IT HAD NO FEET LEFT FOR, 12-19, the seat ai-1219 -- the AI lane's 12-11 item 3: his Guano dens of 12-09 19:48:01Z R1, a darkmantle flew its 30 ft to 10 ft off Lymen,
      // alone, with the squares round him empty, and "circles, waiting for an opening: no room beside anyone" -- the line was said whenever it stood within its move and a stride
      // of one, its move spent or not. Now "no room" only where there is none: with a free square beside one of them it could take, it says how far off the nearest such one stands)
      else if (!ranged.length) { var roomR = !belowIt(u, tgt) && roomBeside(u, hs, reachOf(u, hs)); B.card(['{g}' + the(B, u) + (belowIt(u, tgt) ? ' holds the edge: no one below in reach.' : roomR ? ' can get no nearer this turn: ' + (roomR.side === 'party' ? roomR.name : the(B, roomR)) + ' is ' + G.dist(u, roomR) + ' ft off.' : G.winged(u) && G.dist(u, tgt) <= T.move + reachOf(u, hs) + 10 ? ' circles, waiting for an opening: no room beside anyone.' : ' paces: it cannot get at anyone.') + '{/}']); yield 20; } // (at the lip over the fight, held to the roof: said as what it is doing -- 10-05)
      if (u.dead || u.hp <= 0) return;
    }
    if (!T.action) return;
    var hsNow = heroes(B, u), inReachNow = hsNow.filter(function (w) { return G.dist(u, w) <= reachOf(u, hsNow); });
    if (u.kind === 'cloaker' && inReachNow.some(function (w) { return w.vital; })) inReachNow = inReachNow.filter(function (w) { return w.vital; }); // (the one it hunts, if it got to him: 10-01c)
    // (the roper's tendrils cut or broken come back free at its turn -- rules.js startTurn; RULED 10-02, Griz: "go with SRD for combat". The seat had read the extruding as
    // its action, so a party that cut them all would see it walk in; by the SRD it never has to, and walks only when nothing it has can hold anyone: reachOf, usableOn)
    // Enlarge (the duergar), once, when there is no one to hit yet: its pick hits for the bigger dice from now on (and its Invisibility ends) -- before any throw
    // (10-02: its javelin came in, SRD 5.1; thrown first, it would never grow -- the data runner's find)
    if (!inReachNow.length && u.enlarge && !u.enlarge.used) {
      T.action = 0; u.enlarge.used = true;
      if (u.conds.invisible && u.conds.invisible.ends) { delete u.conds.invisible; B.card(['{g}' + the(B, u) + ' comes back into sight, swelling.{/}'], 200); }
      var big = {}; Object.keys(u.attacks).forEach(function (k) { big[k] = Object.assign({}, u.attacks[k]); if (!big[k].ranged) big[k].dice = u.enlarge.dice; else if (big[k].enlarged) big[k].dice = big[k].enlarged; }); u.attacks = big; // (the javelin's 2d6 enlarged: SRD 5.1)
      var k0 = D.spr.scaleOf(u); u.grown = true; D.spr.regrow(u, k0); // (the look alone: drawn 1.5x, no conds.enlarged -- its dice are already the grown ones)
      D.sfx('buff'); FX.ring(u, 'stone', 30); B.card(['{r}' + the(B, u) + '{/} swells to twice its size!  {g}(Enlarge: its blows hit for ' + u.enlarge.dice + '){/}']);
      yield 30; return;
    }
    // no one in reach after moving: a ranged attack if it has one (the giant's rock, the drow's hand crossbow)
    // nothing but the window, at the window: its rocks -- only what it carried (a fight's foe `rocks`) -- at whoever stands on the edge where a blow knocks them off, the save against
    // going over (battle.js attack, atk.knockOff), the nearest first; else its blows at the glass (10-05, Griz: "be problematic if the male has infinite rocks - two max"; "can we make
    // it so the male throws his two rocks at people on the edge (once he's made it to the window) with a save vs knockback off the edge?")
    var rk = ranged[0], rocksLeft = function () { return u.rocks == null || u.rocks > 0; }; // (no throw from the face: a climber's hands are on the wall -- 10-05, Griz: "he seems to be throwing during wall climb in pane")
    if (u.missionOnly && rk && rk.range && rocksLeft() && !(u.hang && G.hanging(u))) {
      var skyR = B.units.filter(function (w) { return w.object && w.id === u.mission && G.standing(w); })[0];
      var edgeT = skyR && G.dist(u, skyR) <= reachOf(u) ? heroes(B, u).filter(function (w) { return !w.object && G.standing(w) && D.Battle.knockSq(u, w) && G.range(u, w) <= rk.range[1] && G.los(u, w).clear; }).sort(function (a, b) { return G.dist(u, a) - G.dist(u, b); })[0] : null;
      if (edgeT) { T.action = 0; yield* rockAt(edgeT, Object.assign({}, rk, { knockOff: true })); return; }
    }
    function* rockAt(t, a) { if (u.rocks != null) u.rocks--; yield* B.attack(u, t, a); if (u.rocks != null && !u.dead && u.hp > 0) { B.card(['{g}(' + (u.rocks ? u.rocks + ' rock' + (u.rocks > 1 ? 's' : '') + ' left' : 'its last rock') + '){/}'], 160); yield 10; } }
    // (a fight's `rocks` on the others too -- the female, 10-05, Griz: "1 - yes": the throw while it has one, then none)
    if (!inReachNow.length && ranged.length && !u.missionOnly && rocksLeft() && !(u.hang && G.hanging(u))) { var rk0 = u.rocks; if (yield* volley(B, u)) { if (rk0 != null) { u.rocks = Math.max(0, rk0 - 1); B.card(['{g}(' + (u.rocks ? u.rocks + ' rock' + (u.rocks > 1 ? 's' : '') + ' left' : 'its last rock') + '){/}'], 160); } return; } } // (nothing but the window throws at no one but those on the edge: 10-05)
    T.action = 0;
    var names = Object.keys(u.attacks || {}), routine = Array.isArray(u.multi) ? u.multi : [];
    if (!routine.length) for (var i = 0; i < (u.multi || 1); i++) routine.push(names[0]);
    // (a count of blows the dice give -- the violet fungus, SRD 5.1: "makes 1d4 Rotting Touch attacks": data/foes.js `multiDice`, rolled each turn -- 11-15, the cutter-fresh-1115 seat)
    if (u.multiDice && !Array.isArray(u.multi)) { var nMD = Math.max(1, D.roll(u.multiDice).total); routine = []; for (var iMD = 0; iMD < nMD; iMD++) routine.push(names[0]); }
    // (aloft, a routine of its own -- the wyvern, SRD 5.1: "While flying, it can use its claws in place of one other attack": data/foes.js `aloftMulti`, taken while
    // it is aloft and one it would strike is in that routine's first blow's reach; else its ground routine, the Bite's reach 10 -- 11-15, the cutter-fresh-1115 seat)
    if (Array.isArray(u.aloftMulti) && G.aloft(u) && u.attacks[u.aloftMulti[0]] && heroes(B, u).some(function (w) { return G.standing(w) && G.dist(u, w) <= G.reachOf(u, u.attacks[u.aloftMulti[0]].reach); })) routine = u.aloftMulti;
    // Action Surge (the Dominion line soldier), once, with two or more in its reach: the routine over again
    if (u.actionSurge && !u.surged && heroes(B, u).filter(function (w) { return G.dist(u, w) <= reachOf(u); }).length >= 2) {
      u.surged = true; routine = routine.concat(routine); D.sfx('buff'); B.card(['{r}' + the(B, u) + '{/} surges!  {g}(Action Surge){/}']); yield 16;
    }
    // Reel (the roper: SRD 5.1, "makes four attacks with its tendrils, uses Reel, and makes one attack with its bite"): after its
    // grappling attacks and before the first that is not one, everyone it holds comes in (reel, below); data/foes.js `reel` in feet
    var reelFt = u.kind && D.FOES[u.kind] && D.FOES[u.kind].reel, reeled = !reelFt;
    // a blow that only follows another's hit (the grick, SRD 5.1: "makes one attack with its tentacles. If that attack hits, the grick
    // can make one beak attack against the same target" -- data/foes.js `afterHit`, 10-02): who each of its blows landed on this turn
    var landed = {};
    var heldQ = (u.holding || []).filter(function (w) { return !w.offering; }).sort(function (a, b) { return (a.conds.paralyzed ? 0 : 1) - (b.conds.paralyzed ? 0 : 1) || a.hp - b.hp; }); // (the ones the chuul carries as its turn starts: a pincer each, below)
    for (var k = 0; k < routine.length; k++) {
      var atk = u.attacks[routine[k]];
      if (!atk) break;
      // a blow with no one to take it, and the one its sheet makes in its place (data/foes.js `instead`: the vampire's and the spawn's Multiattack, SRD 5.1 "two attacks, only one of
      // which can be a bite attack" -- a Grapple with its hold full or no one it can seize, a Bite with no one held, is a blow for damage; till 12-21 that attack was lost)
      if (atk.instead && u.attacks[atk.instead] && !(atk.needsHeld ? (u.holding || []) : heroes(B, u).filter(function (w) { return usableOn(u, atk, w); })).some(function (w) { return G.standing(w) && !w.offering && G.dist(u, w) <= G.reachOf(u, atk.reach); })) atk = u.attacks[atk.instead];
      if (atk.afterHit) {
        var on = landed[atk.afterHit];
        if (!on || !G.standing(on) || G.dist(u, on) > G.reachOf(u, atk.reach)) continue;
        yield* B.attack(u, on, atk);
        if (u.dead || u.hp <= 0) return;
        continue;
      }
      if (!reeled && !atk.grapple) { reeled = true; yield* reel(B, u, reelFt); if (u.dead || u.hp <= 0) return; }
      // the weakest in this attack's reach; a grappling attack reaches first for someone it does not already hold; an
      // attack only for the held (the Keeper's Drag Under, the chuul's tentacles) goes at one it holds, or not at all
      var pool = atk.needsHeld ? (u.holding || []).filter(function (w) { return G.standing(w) && !w.offering; }) : heroes(B, u).filter(function (w) { return usableOn(u, atk, w); }); // (a tendril is not thrown at one it cannot hold -- 10-02)
      if (B.taunt && B.taunt.rounds.indexOf(B.round) >= 0 && G.standing(B.taunt.u) && !atk.needsHeld) pool = pool.filter(function (w) { return w === B.taunt.u; });
      else if (u.wantsOffering && !atk.needsHeld && pool.some(function (w) { return w.offering; })) pool = pool.filter(function (w) { return w.offering; }); // (the offering first, in reach: js/secondact.js, 11-05)
      var tauntAt = !atk.needsHeld && u.conds.taunted && D.mpmon && D.mpmon.tauntTarget(B, u, pool); if (tauntAt) pool = [tauntAt]; // (taunted: js/mpmon.js)
      var grudgeP = grudgeU && !atk.needsHeld ? pool.filter(function (w) { return w === grudgeU && G.dist(u, w) <= G.reachOf(u, atk.reach); }) : []; // (the one it turned on, in reach: him, over the vital one and the quarry -- 11-08, his record: "The Cloaker turns on Aurdin.", then bit Vivian with Aurdin in its tail's reach)
      if (u.kind === 'cloaker' && !atk.needsHeld) { var vp = pool.filter(function (w) { return w.vital && G.dist(u, w) <= G.reachOf(u, atk.reach); }); if (vp.length) pool = vp; } // (the one it hunts, in reach: him first -- 10-01c)
      if (B.fight && B.fight.quarry && !atk.needsHeld) { var qp = pool.filter(function (w) { return w.id === B.fight.quarry && G.dist(u, w) <= G.reachOf(u, atk.reach); }); if (qp.length) pool = qp; } // (a fight's quarry, in reach: him first -- GreyFang in his pit, 10-08: "The Harbinger hunts him down")
      // (THE RANKS FINISH WHAT THE HOOK HOLDS, 11-26: a footman's blow goes to the one on a fellow dragger's hook in this attack's reach, over the weakest -- js/features.js
      // F.hookHeldFor; the turn's own walk to that one is above, F.hookPrey)
      if (!atk.needsHeld && D.features && D.features.hookHeldFor) { var hkQ = pool.filter(function (w) { return D.features.hookHeldFor(B, u, w) && G.dist(u, w) <= G.reachOf(u, atk.reach); }); if (hkQ.length) pool = hkQ; }
      if (!atk.needsHeld && B.grimFight && !u.conds.taunted) { var gzQ = D.generalCut.gazePrey(B, u, pool); if (gzQ && G.dist(u, gzQ) <= G.reachOf(u, atk.reach)) pool = [gzQ]; }
      if (grudgeP.length) pool = grudgeP;
      // (attached and riding -- the SRD's cloaker once its bite takes hold, the darkmantle: "can attack no other creature except the target", SRD 5.1 -- the rest of the
      // routine at the one it rides, nobody else: the bench of 11-08 had its tail at a wizard 10 ft off the turn its bite fastened on the rogue)
      if (u.riding && u.attached && u.master) pool = pool.filter(function (w) { return w === u.master; });
      // Called to Account (ours, 10-30; js/grimoire.js, ruled 10-31, Griz: the foes' AI reacts to it, not to a Hunter's Mark): a brute so called takes the caller's radiant for a hit on anyone
      // else, so the caller goes first in its pool when in reach -- unless a hunt of the story (the cloaker's vital one, a fight's quarry) is in reach too: that stays first
      var cqA = u.conds.accounted && !atk.needsHeld ? pool.filter(function (w) { return w.id === u.conds.accounted.by && G.dist(u, w) <= G.reachOf(u, atk.reach); }) : [];
      if (cqA.length && !pool.some(function (w) { return w !== cqA[0] && G.dist(u, w) <= G.reachOf(u, atk.reach) && ((u.kind === 'cloaker' && w.vital) || (B.fight && B.fight.quarry && w.id === B.fight.quarry)); })) pool = cqA;
      if (u.missionOnly && !atk.needsHeld) pool = B.units.filter(function (w) { return w.object && w.id === u.mission && G.standing(w); }); // (nothing but the window: 10-05)
      if (u.noGlass) pool = pool.filter(function (w) { return !w.object; }); // (the roof guard strikes no glass -- 10-05)
      // its tentacles only at one it holds that the poison does not have yet -- the one a pincer took this turn -- and not at all when every one held is paralyzed already
      // (the same ruling: he watched it "re-tentacling" a paralyzed Aurdin, which does nothing)
      if (atk.needsHeld && atk.paralyze) pool = pool.filter(function (w) { return !w.conds.paralyzed; });
      var t = pool.filter(function (w) { return G.dist(u, w) <= G.reachOf(u, atk.reach); }).sort(function (a, b) {
        if (atk.grapple) { var ha = u.holding.indexOf(a) >= 0, hb = u.holding.indexOf(b) >= 0; if (ha !== hb) return ha ? 1 : -1; }
        return a.hp - b.hp;
      })[0];
      // IN ITS CLAW AND PARALYZED (RULED 2026-11-12, Griz, on the chuul that held Aurdin and kept its pincers for everyone else: "paralyze normally gives free crit, doesn't it?
      // (particularly held in claws makes sense). I'm thinking 'if target held and paralyzed, pincer held, pincer new - hopefully tentacles new on successful new target pincer)"):
      // one pincer a turn goes at the one it carries once the poison has that one (a hit from within 5 ft is a critical hit, SRD 5.1: battle.js), the other reaches for someone
      // new as before; data/foes.js `grapple.claws`, the chuul's row alone
      // A PINCER THAT HOLDS STRIKES ONLY WHAT IT HOLDS (the same day, later, on the desk's call that an unpoisoned one held left both pincers free: "my issue is that if it's
      // holding someone in it's pincers letting it attack someone else with those pincers is fishy"): paralyzed or not, each one it carried as its turn began takes one
      // pincer, and only a pincer left over reaches for someone new
      if (atk.grapple && atk.grapple.claws) {
        var hp0 = null;
        while (heldQ.length && !hp0) { var hq = heldQ.shift(); if (pool.indexOf(hq) >= 0 && (u.holding || []).indexOf(hq) >= 0 && G.standing(hq) && G.dist(u, hq) <= G.reachOf(u, atk.reach)) hp0 = hq; }
        if (hp0) t = hp0;
        else if (u.turnedOn) { var tOn = pool.filter(function (w) { return w.id === u.turnedOn && G.standing(w) && (u.holding || []).indexOf(w) < 0 && G.dist(u, w) <= G.reachOf(u, atk.reach); })[0]; if (tOn) t = tOn; } // (the pincer left free goes at the one it turned on, in reach -- the lake's thing, js/secondact.js A.turned: "It turns on Lymen.", 12-05)
      }
      if (!t) continue;
      // a hit that only seizes (the roper's tendril, which does no harm) is not thrown at one it holds already, nor with every
      // tendril taken (SRD 5.1: "the roper can't use the same tendril on another target"; grapple.max, its six)
      if (atk.holdOnly && ((u.holding || []).indexOf(t) >= 0 || (u.holding || []).length + (u.tendrilsLost || 0) >= (atk.grapple.max || 1))) continue; // (tendrilsLost: the ones cut or broken this round, battle.js tendrilGone -- 10-02)
      // a blow it may make in another's place (the lamia's "one with its dagger or Intoxicating Touch", SRD 5.1 -- data/foes.js `or`, 10-27): the touch at the weakest
      // in its reach its curse is not on yet, else the dagger
      var orA = atk.or && u.attacks[atk.or], orT = orA && orA.intoxicate ? pool.filter(function (w) { return !w.conds.intoxicated && !w.object && G.dist(u, w) <= G.reachOf(u, orA.reach); }).sort(function (a, b) { return a.hp - b.hp; })[0] : null;
      if (orT) { atk = orA; t = orT; }
      yield* B.attack(u, t, atk, { onHit: (function (key) { return function (w) { landed[key] = w; }; })(routine[k]) });
      if (u.dead || u.hp <= 0) return;
    }
    if (!reeled) yield* reel(B, u, reelFt);
  }

  // Reel (the roper, SRD 5.1: "pulls each creature grappled by it up to 25 feet straight toward it"): a square at a time along the
  // line to the nearest of its squares (the straight step, else the side step that still closes), through its friends' squares
  // but not its foes' (G.canPass: a friend down on the floor is no wall -- the bench's fights stalled on one, 10-01e), landing on
  // the last square on the way it can stand in; beside it, it stops. Dragged, so no opportunity attacks. (Before 10-01e each
  // tendril's hit dragged its one all the way in -- Griz: "we've often been too lenient, 4 please")
  // THE REEL OF ONE HUNG FROM THE ROOF (12-21, the road seat; Griz: "I thought it would pull things to it, up in the air, and they'd take fall damage and it'd be a giant pain in the
  // arse"; 12-20, "in my head the roper pulls them to itself, but they fall if broken free, etc."). SRD 5.1: "pulls each creature grappled by it up to 25 feet straight toward it" --
  // straight is through the air: a square across and 5 ft up or down at a time along the line to it, off the bridge's edge and up off the cavern's floor, level with its tip. Where no
  // floor is under them at that height the tendril holds them up, `w.tendrilUp` { by, x, y } at `w.fz` (js/battle.js flyWhy), till the grip ends: then they fall (release). One already
  // beside it is not moved. What the pull did, in words; null where it could not move them
  function reelUp(B, u, w, ft) {
    var S = u.size || 1, L = G.LAYER(), x0 = w.x, y0 = w.y, z0 = G.gzAt(w, w.x, w.y), f0 = w.fz, x = x0, y = y0, z = z0, land = null;
    var at = function (xx, yy, zz, f) { var k = w.fz; w.fz = zz; try { return f(); } finally { w.fz = k; } }, dist = function (xx, yy, zz) { return at(xx, yy, zz, function () { return G.dist(u, w, null, null, xx, yy); }); };
    var clear = function (xx, yy, zz, stand) { return !!G.map.at(xx, yy) && G.groundAt(w, xx, yy) <= zz && at(xx, yy, zz, function () { return stand ? G.canStand(w, xx, yy) : G.canPass(w, xx, yy); }); };
    for (var n = Math.floor(ft / 5); n > 0 && dist(x, y, z) > 5; n--) {
      var tx = Math.max(u.x, Math.min(u.x + S - 1, x)), ty = Math.max(u.y, Math.min(u.y + S - 1, y)), sx = Math.sign(tx - x), sy = Math.sign(ty - y), dz = Math.max(-L, Math.min(L, u.fz - z));
      var step = [[sx, sy, dz], [sx, 0, dz], [0, sy, dz], [0, 0, dz]].filter(function (s) { return (s[0] || s[1] || s[2]) && clear(x + s[0], y + s[1], z + s[2]); })[0];
      if (!step) break;
      x += step[0]; y += step[1]; z += step[2];
      if (clear(x, y, z, true)) land = [x, y, z];
    }
    if (!land || dist(land[0], land[1], land[2]) > 5) { // (the line's end taken: the open square beside it nearest, the air's as well as the deck's, if the pull reaches it)
      var bd = Infinity;
      for (var yy = u.y - 1; yy <= u.y + S; yy++) for (var xx = u.x - 1; xx <= u.x + S; xx++) {
        var dd = Math.max(Math.abs(xx - x0), Math.abs(yy - y0), Math.ceil(Math.abs(u.fz - z0) / L));
        if (dd * 5 <= ft && dd < bd && clear(xx, yy, u.fz, true) && dist(xx, yy, u.fz) <= 5) { bd = dd; land = [xx, yy, u.fz]; }
      }
    }
    if (!land) return null;
    var by = 5 * Math.max(Math.abs(land[0] - x0), Math.abs(land[1] - y0), Math.round(Math.abs(land[2] - z0) / L)); if (!by) return null;
    w.x = land[0]; w.y = land[1]; var gr = G.groundAt(w, w.x, w.y), air = land[2] > gr;
    w.fz = air ? land[2] : null; if (air) w.tendrilUp = { by: u.id, x: w.x, y: w.y }; else delete w.tendrilUp;
    w.tween = { fx: x0, fy: y0, fz: z0, t: 0, dur: B.pace(18, true) }; B.cache = null;
    return by + ' ft' + (air ? ', ' + G.feetUp(land[2] - gr) + ' ft up in the air' : '') + (G.dist(u, w) <= 5 ? '' : ' (still out of its reach)');
  }
  AI.reelUp = reelUp; AI.reel = reel;
  function* reel(B, u, ft) {
    var held = (u.holding || []).filter(function (w) { var r = w.conds.restrained; return r && r.by === u.id && !w.dead && G.dist(u, w) > 5; });
    if (!held.length) return;
    if (D.spr.anim(u.sheet, 'reel')) { u.anim = 'reel'; u.animT = B.t; }
    var S = u.size || 1, said = [];
    held.forEach(function (w) {
      if (u.roofHang && u.fz != null) { var up = reelUp(B, u, w, ft); if (up) said.push([w.name, up]); return; }
      var x0 = w.x, y0 = w.y, x = x0, y = y0, land = null;
      for (var n = Math.floor(ft / 5); n > 0 && G.dist(u, w, null, null, x, y) > 5; n--) {
        var tx = Math.max(u.x, Math.min(u.x + S - 1, x)), ty = Math.max(u.y, Math.min(u.y + S - 1, y)), sx = Math.sign(tx - x), sy = Math.sign(ty - y);
        var step = [[sx, sy], [sx, 0], [0, sy]].filter(function (s) { return (s[0] || s[1]) && G.canPass(w, x + s[0], y + s[1]) && G.dist(u, w, null, null, x + s[0], y + s[1]) < G.dist(u, w, null, null, x, y); })[0];
        if (!step) break;
        x += step[0]; y += step[1];
        if (G.canStand(w, x, y)) land = [x, y];
      }
      // (the line in ends on a square taken -- a friend down beside it: the bench's long fights, 10-01e -- then the open square
      // beside it nearest, if the pull reaches it)
      if (!land || G.dist(u, w, null, null, land[0], land[1]) > 5) {
        var bd = Infinity;
        for (var yy = u.y - 1; yy <= u.y + S; yy++) for (var xx = u.x - 1; xx <= u.x + S; xx++) {
          var dd = Math.max(Math.abs(xx - x0), Math.abs(yy - y0));
          if (dd * 5 > ft || !G.canStand(w, xx, yy) || G.dist(u, w, null, null, xx, yy) > 5) continue;
          if (dd < bd) { bd = dd; land = [xx, yy]; }
        }
      }
      if (land) { w.x = land[0]; w.y = land[1]; }
      var by = 5 * Math.max(Math.abs(w.x - x0), Math.abs(w.y - y0));
      if (by) { w.tween = { fx: x0, fy: y0, fz: 0, t: 0, dur: B.pace(18, true) }; said.push([w.name, by + ' ft' + (G.dist(u, w) <= 5 ? '' : ' (still out of its reach)')]); }
    });
    if (said.length && u.roofHang && B.focus) { var fw = held.filter(function (w) { return w.tendrilUp && w.tween && !w.tween.t; })[0]; if (fw) B.focus(fw); } // (the camera on the ones going up, not on the roof they go to: 12-21)
    if (said.length) { B.card(['{r}' + the(B, u) + '{/} reels ' + (said.length > 1 ? 'them in: ' + said.map(function (s) { return s.join(' '); }).join(', ') : said[0][0] + ' in ' + said[0][1]) + '.']); D.sfx('run'); yield 24; }
    // (back to idle once it has reeled: left at 'reel', a roper that ended its turn reeling -- no one in reach for the bite -- never flinched
    // under a blow till its next turn, battle.js hurt reading only an idle one. The test ground's show found it, 10-02)
    if (u.anim === 'reel') u.anim = 'idle';
  }

  // the helpers the class tactics share (js/tactics.js)
  AI.brute = brute; AI.wantsDark = function (B, u) { return wantsDark(B, u); };
  AI.brute = brute; // (the flier's blows once it is in the air: js/flight-ai.js, 10-08)
  // A hero's grapple (SRD 5.1, srd/08-combat.md Grappling; RULED 10-15, Griz: "Grapple should go on the action menu with dodge and help and such, appearing conditionally (empty hand, adjacent enemy)"): the grapple check -- Athletics against the one seized's Athletics or Acrobatics, the better ("the target chooses") -- as the Shove's contest;
  // and the escape, its action: its Athletics or Acrobatics against the grappler's Athletics
  AI.grappleCheck = function* (B, u, w, label) {
    u.facing = B.faceTo(u, w); u.anim = 'attack'; u.animT = B.t;
    var rA = d20e(RU.checkEdges(u, 'str')), bA = G.athletics(u) - RU.shaken(u), tA = rA + bA, bS = G.athletics(w) - RU.shaken(w), bD = acrobatics(w) - RU.shaken(w), dex = bD > bS, rW = d20e(RU.checkEdges(w, dex ? 'dex' : 'str')), tW = rW + (dex ? bD : bS), won = tA > tW;
    B.card([(u.side === 'foe' ? '{r}' + the(B, u) : '{y}' + u.name) + '{/} > ' + (w.side === 'foe' ? '{r}' + the(B, w) : '{y}' + w.name) + '{/}  ' + (label || 'GRAPPLE'), 'Athletics d20 ' + rA + ' ' + RU.sign(bA) + ' = ' + tA + '  vs ' + (dex ? 'Acrobatics' : 'Athletics') + ' d20 ' + rW + ' ' + RU.sign(dex ? bD : bS) + ' = ' + tW + '  ' + (won ? '{y}held{/}' : '{o}it twists free{/}')], 260);
    D.sfx(won ? 'hit' : 'miss'); if (D.features && D.features.dueGain) D.features.dueGain(won ? w : u); yield 20; u.anim = 'idle'; // (Fortune's Due: the contest's loser failed its check -- 10-30; the anim's reset sat swallowed after this comment till 12-02, dev/swallow-probe.py)
    return won;
  };
  function* escapeGrip(B, w) {
    var g = B.units.filter(function (x) { return x.id === w.conds.grappled.by; })[0]; if (!g) { delete w.conds.grappled; return; }
    w.turn.action = 0; w.anim = 'attack'; w.animT = B.t;
    var bS = G.athletics(w) - RU.shaken(w), bD = acrobatics(w) - RU.shaken(w), dex = bD > bS, rW = d20e(RU.checkEdges(w, dex ? 'dex' : 'str')), tW = rW + (dex ? bD : bS), rG = d20e(RU.checkEdges(g, 'str')), bG = G.athletics(g) - RU.shaken(g), tG = rG + bG, out = tW > tG;
    B.card([(w.side === 'foe' ? '{r}' + the(B, w) : '{y}' + w.name) + '{/} struggles against ' + (g.side === 'foe' ? (B.theOf ? B.theOf(g) : the(B, g)) : g.name) + '\'s hold', /* (a hero by name, a foe mid-line "the" -- a hero held awake by a dragger escapes here since nets-1125: "The Barley struggles against The Dragger's hold") */ (dex ? 'Acrobatics' : 'Athletics') + ' d20 ' + rW + ' ' + RU.sign(dex ? bD : bS) + ' = ' + tW + '  vs Athletics d20 ' + rG + ' ' + RU.sign(bG) + ' = ' + tG + '  ' + (out ? '{o}free{/}' : '{y}still held{/}')], 260);
    D.sfx(out ? 'confirm' : 'miss'); if (D.features && D.features.dueGain) D.features.dueGain(out ? g : w); yield 20; w.anim = 'idle'; // (Fortune's Due, 10-30)
    if (out) { B.letGo(g, w, 'escape'); w.turn.move = RU.speedNow(w); }
  }
  AI.escapeGrip = escapeGrip;
  AI.shoveOff = shoveOff; // (the SRD's Shove, for the bench: mode=rules1013, a shove over an edge)
  AI.heroes = heroes; AI.approach = approach; AI.walkTo = walkTo; AI.visibleFrom = visibleFrom; AI.eyesAt = eyesAt;
  // a foe's turn that leaves nothing on the page -- no blow, no step, no word -- says so in the log, and whom it saw (10-29, RULED "probe it": the rat swarm in his workings' fight
  // of 17:43 took two turns and his play record said nothing of them; a probe of forty fights on that floor, the party unlit, passing or fighting, never did it again -- so the next
  // record shows why). Not for the asleep, the held, the hidden or a rider; twice a foe a fight at most
  var turnQuiet = AI.turnBody = AI.turn; // (the turn itself, for a bench that reads its rules: mode=rulings0930)
  AI.turn = function* (B, u) {
    // the road day's pair break on the greys (js/wagon.js `mountOnBreak`, 11-05, RULED "Yes, as leaned"): on its first turn one of them is up on a grey -- its mounted sheet and the
    // horse's Large space (js/battle.js Battle.mountUp) -- and the team comes away from the wagon under them, as in the yard (traces, above)
    if (u.mountOnBreak && u.flees && !u.mounted && u.hp > 0 && !u.dead) { delete u.mountOnBreak; D.Battle.teamAway(B); G.setup(B.map, B.units); D.Battle.mountUp(B, u, 40); B.cache = null; }
    var n0 = (B.logEntries || []).length, x0 = u.x, y0 = u.y;
    yield* turnQuiet.apply(this, arguments);
    var c = u.conds || {};
    if (u.side !== 'foe' || u.dead || u.hp <= 0 || u.left || u.fled || u.object || u.riding || B.result || !B.logEntries || B.logEntries.length !== n0 || u.x !== x0 || u.y !== y0) return;
    if (c.asleep || c.paralyzed || c.stunned || c.incapacitated || c.restrained || c.hidden || c.petrified || c.banished || u.still || (u.quietLogged || 0) >= 2) return;
    u.quietLogged = (u.quietLogged || 0) + 1;
    var hs = heroes(B, u), why = !hs.length ? 'sees no one' : 'sees ' + hs.map(function (w) { return (w.name || w.id) + ' at ' + G.dist(u, w) + ' ft'; }).join(', ') + ', and goes for none';
    B.logEntries.push({ id: null, text: 'R' + B.round + ' ' + (u.name || u.id) + ' holds: ' + why }); B.log = B.logEntries.map(function (e) { return e.text; });
  }; AI.reachOf = reachOf; AI.the = the;
  function* guest(B, u) {
    var T = u.turn, fs = heroes(B, u), h = u.src || {}, f = u.feats || {};
    if (!fs.length) { // no one it knows of: a foe under the ground or out of the world gets its weapon readied (SRD 5.1 Ready; battle.js exec 'ready', 10-02), else it waits
      if (T.action && !u.ready && u.weapon && u.weapon.name && B.units.some(function (w) { return G.hostile(u, w) && !w.dead && w.hp > 0 && (w.ethereal || w.under); })) yield* B.exec(u, { do: 'ready', pick: 'weapon' });
      return;
    }
    // a guest who heals (Ingrith: the 8-bit's `healer`, feats.heals): a hand on whoever of her side is worst off under half
    var hurt = B.units.filter(function (w) { return w.side === u.side && G.standing(w) && w.hp < w.maxhp / 2; }).sort(function (a, b) { return a.hp / a.maxhp - b.hp / b.maxhp; })[0];
    if (h.healer && (f.heals || 0) > 0 && hurt && T.action) {
      if (G.dist(u, hurt) > 5) yield* walkTo(B, u, approach(u, hurt, G.reach(u, T.move), 5));
      if (G.dist(u, hurt) <= 5) {
        T.action = 0; f.heals--; var hv = D.roll('2d8+3'); var got = B.heal(hurt, hv.total); D.sfx('heal'); FX.sparkle(hurt, 'glow', 14);
        B.card(['{y}' + u.name + '{/} lays a hand on ' + hurt.name + ': {n}+' + got + '{/}  {g}(Rekknar balances the account: ' + f.heals + ' left){/}']); yield 24;
        return;
      }
    }
    // a fighter's second wind when hurt -- not a wounded one (Halldor at a third of himself neither winds nor surges, the 8-bit's `wounded`)
    if (u.hp < u.maxhp / 2 && f.secondWind && !h.wounded) {
      T.bonus = 0; f.secondWind = 0;
      var swR = D.spr.anim(u.sheet, 'secondwind'); if (swR) { u.anim = 'secondwind'; u.animT = B.t; } // (a sheet's Second Wind row -- Barley's ART-75, 10-20; battle.js the same for a hand on the ring)
      var r = D.roll('1d10+' + u.lvl); B.heal(u, r.total);
      B.card(['{y}' + u.name + '{/}: SECOND WIND  +' + r.total]); yield swR ? Math.max(20, D.spr.duration(u.sheet, 'secondwind')) : 20;
    }
    var tgt = fs.slice().sort(function (a, b) { return G.dist(u, a) - G.dist(u, b); })[0];
    if (G.dist(u, tgt) > G.reachOf(u)) yield* walkTo(B, u, approach(u, tgt, G.reach(u, T.move)));
    if (u.hp <= 0 || !T.action) return;
    T.action = 0;
    // Action Surge (Pyro: the 8-bit's `surgeAI`), once, when two or more stand against him: the attacks over again
    var rounds = h.surgeAI && f.actionSurge && !h.wounded && heroes(B, u).filter(function (w) { return G.dist(u, w) <= G.reachOf(u); }).length >= 2 ? 2 : 1;
    if (rounds > 1) { f.actionSurge = 0; D.sfx('buff'); var asR = D.spr.anim(u.sheet, 'actionsurge'); if (asR) { u.anim = 'actionsurge'; u.animT = B.t; } /* (a sheet's Action Surge row -- Barley's ART-75, 10-20) */ B.card(['{y}' + u.name + '{/} surges!  {g}(Action Surge: the attacks again){/}']); yield asR ? Math.max(16, D.spr.duration(u.sheet, 'actionsurge')) : 16; }
    for (var rr = 0; rr < rounds; rr++) for (var k = 0; k < (u.attacks || 1); k++) {
      var t = heroes(B, u).filter(function (w) { return G.dist(u, w) <= G.reachOf(u); })[0];
      if (!t) break;
      yield* B.attack(u, t, u.weapon);
      if (u.hp <= 0) return;
    }
  }
})();
