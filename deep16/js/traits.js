/* DEEP16 — the bestiary's traits the sheets owed (handoff-2026-09-28-npc-classes-to-six.md §3G; the `todo`s of data/foes.js): each
   SRD 5.1 trait as the grid reads it, keyed off the sheet (D.FOES[kind]). The roper's grip weakens; the black pudding and the gray
   ooze eat weapons and armour (for the fight only: RULED 09-28g, Griz, "Should the ooze's acid wear gear down for good?" -- "No"); the broodmother folds into the rock
   once, bloodied; the gnoll rampages; the giant boar charges and will not drop to a small blow; the goblin slips away; the ettin's
   two heads; the xorn and the earth elemental glide through the stone. The naga's rejuvenation (days after) and the giant frog's
   Swallow (Small or smaller: none of the four) are not a fight's. */
'use strict';
(function () {
  var D = window.D16, G = D.grid, RU = D.rules, FX = D.fx, M = D.magic, AI = D.ai;
  var TR = D.traits = {};
  function sh(u) { return (u && D.FOES[u.kind]) || {}; }
  function Nm(B, u) { return B.theOf ? B.theOf(u, true) : u.name; } // (the article once: 11-18, battle.js Battle.prototype.theOf)

  // the traits a unit carries from its sheet (battle.js makeFoe copies these)
  TR.FIELDS = ['earthGlide', 'rampage', 'charge', 'relentlessBeast', 'nimble', 'twoHeads', 'corrosive', 'jaunt', 'resilient', 'evasion', 'cunning', 'parry', 'rangedMulti', 'rockCatch', 'pounce', 'drinkLight', 'foretell', 'kneel', 'rise', 'gaze', 'legendary', 'legendaryResist', 'breath', 'laugh', 'toy', 'double', 'aloftMulti', 'multiDice', 'poisonAdv', 'standShoot']; // (standShoot: the Crossbow Trooper holds its ground and shoots -- ai.js brute; 11-25, his "Yes to the crossbowmen question") // (poisonAdv: Dwarven Resilience on a block, the garrison's -- rules.js RU.poisonAdv; 11-25, his "43 - yes") // (laugh: the mirror hyenas' at a fall; toy, double: the Harbinger's levers on a party read -- below, 10-08) (legendary, legendaryResist, breath: the rules before the bestiary's eleven -- below, 10-08) (gaze: a petrifying gaze, the basilisk's and the medusa's -- below, 10-08) (pounce, drinkLight, foretell, kneel, rise: the Harbinger's, 10-08 -- below) // (resilient: the duergar's Resilience, SRD 5.1 -- rules.js RU.save; 10-02 runner) (rockCatch: the stone giant's Rock Catching, its DC -- battle.js attack, 10-08)

  // ------------------------------------------------------------------ Duergar Resilience on a spell already running (SRD 5.1: "advantage on saving throws against poison, spells, and illusions")
  // rules.js RU.save reads B.castLevel only while a cast is under way. The saves a spell asks later -- Spirit Guardians at the start of the turn, a zone's, Web's, Moonbeam's, a wall's, the
  // charm's on a hurt -- are resolved in magic.js startTurn/endTurn and the stepInto/onHurt/confusedTurn/danceAsk chains (the spell's own stamp, castId/lv, rides on the zone record the
  // Globe reads): while one runs on a creature that has the trait, B.spellRun names it and RU.save gives it the advantage. (A concentration save is none against a spell: RU.save)
  ['startTurn', 'endTurn', 'stepInto', 'onHurt', 'danceSave'].forEach(function (k) {
    var f0 = M[k]; if (!f0) return;
    M[k] = function (B, u) {
      if (!B || !u || !u.resilient) return f0.apply(this, arguments);
      var was = B.spellRun; B.spellRun = u;
      try { return f0.apply(this, arguments); } finally { B.spellRun = was; }
    };
  });
  ['confusedTurn', 'danceAsk'].forEach(function (k) {
    var f0 = M[k]; if (!f0) return;
    M[k] = function* (B, u) {
      if (!B || !u || !u.resilient) return yield* f0.apply(this, arguments);
      var was = B.spellRun; B.spellRun = u;
      try { return yield* f0.apply(this, arguments); } finally { B.spellRun = was; }
    };
  });

  // ------------------------------------------------------------------ the roper's tendrils: the grappled one has disadvantage on STR checks
  // and saves (rules.js save reads restrained.weak; magic.js breakFree too)
  var saveAdv0 = RU.saveAdv;
  RU.saveAdv = function (u, ab) { return !!(saveAdv0 && saveAdv0(u, ab)); }; // (the ettin's Two Heads is no blanket on WIS and CON saves, SRD 5.1: "advantage on saving throws against being blinded, charmed, deafened, frightened, stunned, and knocked unconscious" -- rules.js RU.save reads it off `against`; Duergar Resilience likewise; 10-02 runner)
  RU.saveDis = function (u, ab) { return (ab === 'str' && !!(u.conds.restrained && u.conds.restrained.weak)) || (ab === 'wis' && !!u.conds.intoxicated); }; // (intoxicated: the lamia's touch, WIS saves -- js/battle.js intoxicate, 10-27)

  // ------------------------------------------------------------------ the weapon's hit: corrosion both ways, the boar's charge
  // (eaten through at the third bite of a fight -- his number, 10-13; the SRD's own is armour at AC 10 and a weapon at -5, on a wear the game does not keep)
  M.EATEN_THROUGH = 3;
  function ordinal(n) { return ['zeroth', 'first', 'second', 'third', 'fourth', 'fifth'][n] || n + 'th'; }
  function wornArmour(u) { var R = window.DS.R, h = u.src; return h && h.equip && h.equip.armor ? { id: h.equip.armor, it: R.item(h.equip.armor) } : null; }
  // magic armour: one with a bonus (+1 and up), or Dwarven Plate (SRD 5.1's own, magic for all its plain number here); a foe's armour is plain unless its block says
  M.magicArmor = function (u) { if (u.armorMagic != null) return !!u.armorMagic; var a = wornArmour(u); return !!(a && a.it && a.it.armor && ((a.it.armor.bonus || 0) > 0 || a.it.magic || a.id === 'dwarfplate')); };
  function armourName(u) { var a = wornArmour(u); return a && a.it ? a.it.name.toLowerCase() : typeof u.metalArmor === 'string' ? u.metalArmor : typeof u.armor === 'string' ? u.armor : 'armour'; } // (a foe's: its sheet's words, data/foes.js metalArmor or armor)
  // the AC without the armour: the sheet's own reckoning with it off (a shield, a ring, the class's Unarmored Defense still count), or 10 + DEX for a foe -- and its shield
  // where the SRD block's AC names one (data/foes.js `shield`, 10-21 night: the hobgoblin's chain mail eaten through leaves 13, not 11)
  function acWithout(u) { var R = window.DS.R; if (u.src && u.src.equip && R.ac) return R.ac(Object.assign({}, u.src, { equip: Object.assign({}, u.src.equip, { armor: null }) })); return 10 + D.mod(u.abil ? u.abil.dex : 10) + (u.shield ? 2 : 0); }
  var owh = M.onWeaponHit;
  M.onWeaponHit = function* (B, att, tgt, atk, crit) {
    if (owh) yield* owh(B, att, tgt, atk, crit);
    var melee = !atk.ranged;
    // struck in melee: the pudding's Corrosive Form burns the striker (1d8 acid), and a nonmagical weapon of metal or wood that hit it is
    // eaten (-1 damage, cumulative); the gray ooze's Corrode Metal eats a nonmagical metal one (`rust`: the same, in rust's words -- the rust
    // monster's Rust Metal, SRD 5.1, 10-22; only `form` is told apart by name below, so `rust` goes every way `metal` does)
    if (tgt.corrosive && melee && att.weapon && att.weapon === atk) {
      if (tgt.corrosive === 'form' && G.dist(att, tgt) <= 5 && !att.dead && att.hp > 0) { var r = D.roll('1d8'); B.card(['{o}' + Nm(B, att) + ' is burned by the pudding\'s touch{/}  1d8 [' + r.rolls.join(',') + '] = ' + r.total + ' acid'], 240); B.hurt(att, r.total, 'acid'); }
      // (a magic weapon is never eaten -- a Magic Weapon cast on it before or after counts while it holds, the spell's copy carrying `magic` (grimoire.js E.magicweapon); and the third
      // bite eats it through: gone, for good -- 10-13, Griz: "we really don't want to implement a wear system", "3 damages in fight destroys? magic armor immune" then "yes, paladin
      // spells cast before or after 1-2 ticks of said damage still render magic weapon immunity (as appropriate)". The -1s are the fight's; what is eaten through is gone)
      if (!atk.magic && (tgt.corrosive === 'form' || M.metalWeapon(att)) && att.weapon.name !== 'Unarmed Strike') {
        att.weapon = Object.assign({}, att.weapon, { mod: (att.weapon.mod || 0) - 1, corroded: (att.weapon.corroded || 0) + 1 });
        if (att.weapon.corroded >= M.EATEN_THROUGH && att.src && att.src.equip) {
          var wn = att.weapon.name; att.src.equip.weapon = null; att.weapon = D.save.weaponOf(Object.assign({}, att.src, { equip: Object.assign({}, att.src.equip, { weapon: null }) })); // (the 8-bit takes it back: embed.js sends src.equip)
          B.card(['{o}' + Nm(B, att) + '\'s ' + wn.toLowerCase() + ' ' + (tgt.corrosive === 'rust' ? 'rusts through and crumbles' : 'is eaten through and comes apart in the acid') + '.{/}  {g}(gone: ' + att.weapon.name.toLowerCase() + ' now){/}'], 300);
        } else B.card(['{o}' + Nm(B, att) + '\'s ' + att.weapon.name.toLowerCase() + ' ' + (tgt.corrosive === 'rust' ? 'rusts at the touch' : 'is eaten by the acid') + ': -' + att.weapon.corroded + ' to its damage.{/}  {g}(for the fight; the ' + ordinal(M.EATEN_THROUGH) + ' bite eats it through){/}'], 260);
      }
    }
    // its pseudopod on a creature in armour: the armour is eaten (-1 AC, cumulative; the ooze only metal) -- magic armour never (10-13, his "magic armor immune"), and the third
    // eats it through: gone, the AC what it is without it. Never below that (SRD 5.1: "the armor is destroyed if the penalty reduces its AC to 10"): leather gives 1, so its
    // first bite spends it -- 10-22, the grid's rules seat, a foe's leather and hide marked: a goblin and a rogue in leather went 15, 14, 13, and back up to 14 at the third
    if (att.corrosive && !tgt.dead && tgt.baseAC && (tgt.armored || tgt.metalArmor) && !M.magicArmor(tgt) && (att.corrosive === 'form' || M.metalArmor(tgt))) {
      var bare = acWithout(tgt), an = armourName(tgt), spent = tgt.baseAC - 1 <= bare;
      tgt.baseAC = Math.max(bare, tgt.baseAC - 1); tgt.corrodedAC = (tgt.corrodedAC || 0) + 1;
      if (tgt.corrodedAC >= M.EATEN_THROUGH) {
        tgt.armored = false; tgt.metalArmor = false; tgt.baseAC = bare;
        if (tgt.src && tgt.src.equip) tgt.src.equip.armor = null;
        B.card(['{o}' + Nm(B, tgt) + '\'s ' + an + ' is eaten through and falls away in pieces: AC ' + RU.ac(tgt) + '.{/}  {g}(gone){/}'], 300);
      } else B.card(['{o}' + Nm(B, tgt) + '\'s ' + an + ' is eaten' + (spent ? ' to nothing it can give' : '') + ': AC ' + RU.ac(tgt) + '.{/}  {g}(for the fight; the ' + ordinal(M.EATEN_THROUGH) + ' bite eats it through){/}'], 260);
    }
    // Fire Shield (js/grimoire.js): a blow from beside it burns back, 2d8 fire (the warm) or cold (the chill)
    if (tgt.conds.fireShield && melee && G.dist(att, tgt) <= 5 && !att.dead && att.hp > 0) { var fs0 = D.roll('2d8'); B.card(['{o}' + Nm(B, att) + ' is burned by the fire shield{/}  2d8 = ' + fs0.total + ' ' + tgt.conds.fireShield.type], 200); B.hurt(att, fs0.total, tgt.conds.fireShield.type); }
    // the giant boar's Charge: 20 ft straight at it and a tusk that lands -- 2d6 more, and STR or prone. A charge of its own sort since 11-10 (the knellback's
    // Ram, ours -- a ChatGPT invention, the art desk's ART-21 draft): `ft` its run-up (20 the boar's), no `dice` no more damage, `maxSize` the biggest it can knock
    // down (2, Large: a Huge one keeps its feet without a save)
    // (`only`: the one blow of its block that carries the charge, by name -- the gorgon's Trampling Charge is "a gore attack", its Hooves never; `bonus`: the blow of its
    // block it may make at one it knocked down, as a bonus action -- TR.after strikes it at the end of its turn. The gorgon's, 12-19, the cutter seat cut2-1219, art-wanted 138)
    if (att.charge && att.turn && !att.turn.charged && (att.turn.moved || 0) >= (att.charge.ft || 20) && !tgt.dead && tgt.hp > 0 && (!att.charge.only || !att.attacks || !att.attacks[att.charge.only] || atk.name === att.attacks[att.charge.only].name)) { // (what it walked this turn, battle.js moveAlong: not its speed less what is left -- a held, slowed or Longstrided boar read that wrong, a runner found 10-01b)
      att.turn.charged = true;
      // (one already down is asked no save, and the card says so: every charge here -- the gorgon's, the giant boar's, the knellback's -- has prone as its save's one outcome (SRD 5.1
      // "or be knocked prone"; the knellback's Ram, ours, the same), and a condition imposed again gets no worse (srd/16-conditions.md). A charge whose save carried more than prone
      // would keep it. 12-20, Griz: "1 - check SRD, my lean is skip"; the bestiary seat bestiary-1219)
      var c = att.charge, cr = c.dice ? D.roll(c.dice, { crit: crit }) : null, big = !!c.maxSize && (tgt.size || 1) > c.maxSize, down0 = !!tgt.conds.prone, sv = big || down0 ? null : RU.save(tgt, 'str', c.dc);
      B.card(['{r}' + Nm(B, att) + ' charges home!{/}  ' + (cr ? c.dice + ' [' + cr.rolls.join(',') + '] = ' + cr.total + '  ' : '') + (big ? '{n}too big to knock down{/}' : down0 ? '{o}' + Nm(B, tgt) + ' is already down{/}' : 'STR ' + RU.saveText(sv) + ' vs DC ' + c.dc + '  ' + (sv.ok ? '{n}keeps their feet{/}' : '{o}KNOCKED DOWN{/}'))], 300);
      if (cr) B.hurt(tgt, cr.total, atk.type, { magic: !!atk.magic });
      if (sv && !sv.ok && tgt.hp > 0 && !tgt.noProne) { tgt.conds.prone = true; if (c.bonus) att.turn.trample = tgt.id; }
      if (c.bonus && tgt.conds.prone && !tgt.dead && tgt.hp > 0) att.turn.trample = tgt.id; // (any prone target of the charge, knocked down by it or down already -- 12-20, Griz, asked whether the gorgon's Hooves hit one already down as the panther's Bite does: "2 yes"; the bestiary seat bestiary-1219)
      yield 16;
    }
    // the Harbinger's Pounce (ours, 10-08, the SRD lion's shape): the blow battle.js played on his `pounce` row -- 20 ft of his turn, the leap, the hit
    // on the row's frame 6 (its `release`; Griz: "Frame 6 is impact -- trigger damage and the target's prone animation there") -- more dice, and STR or
    // prone (ui.js lays the target down as the flag flips); the mirror ripple runs over him as he lands (D.ripple, js/looks.js)
    if (att.pounce && att.anim === 'pounce' && att.turn && !att.turn.pounced && !tgt.dead && tgt.hp > 0) {
      att.turn.pounced = true;
      var pc = att.pounce, pr = D.roll(pc.dice, { crit: crit }), psv = RU.save(tgt, 'str', pc.dc);
      if (att.dmgFrac) pr.total = Math.max(1, Math.floor(pr.total * att.dmgFrac)); // (his mirror double's share: below)
      var pdown = !psv.ok && !tgt.noProne && !(RU.immuneTo && RU.immuneTo(tgt, 'prone'));
      if (D.ripple) D.ripple(att, { region: 'body' });
      B.card(['{r}' + Nm(B, att) + ' pounces!{/}  ' + pc.dice + ' [' + pr.rolls.join(',') + ']' + (att.dmgFrac ? ' {g}x' + TR.fracName(att.dmgFrac) + '{/}' : '') + ' = ' + pr.total + '  STR ' + RU.saveText(psv) + ' vs DC ' + pc.dc + '  ' + (pdown ? '{o}KNOCKED DOWN{/}' : '{n}keeps their feet{/}')], 300);
      B.hurt(tgt, pr.total, atk.type, { magic: !!atk.magic });
      if (pdown && tgt.hp > 0) tgt.conds.prone = true;
      yield 16;
    }
  };

  // ------------------------------------------------------------------ the Harbinger's Drink Light (ours, 10-08; Griz: "The Mirror drains the Castegut girls magic - I think that one
  // where he grows larger should be a counterspell/heal"): his reaction, at a levelled spell a creature he can see casts within 60 ft -- drunk as a Counterspell would take it (3rd
  // level and under at once; higher, his CHA check against 10 + its level), and he heals 'per' a level of it and grows a step (S.regrow, to 1.24 at most); failed, he OVERFILLS --
  // the light goes through him and the spell is cast. 'uses' a fight. Asked ahead of every Counterspell (grimoire.js M.counterAsk)
  // the one who would drink a levelled spell u casts now, or null (his reaction left, a drink left this fight, within 60 ft, u in his sight) -- the drink's own test, asked by the
  // class AI before it casts (js/tactics.js spellPlans: 11-03 night, his Harbinger fight, two Fireballs drunk; his "maybe he can only once per round and casting a fireball after he
  // drank someone elses spell would be good tactic": once his reaction is spent the spells are worth casting again)
  TR.drinker = function (B, u) {
    return (B && B.units || []).filter(function (w) { return w !== u && w.drinkLight && G.hostile(u, w) && G.standing(w) && w.reaction > 0 && RU.canAct(w) && (w.drinkLeft == null ? w.drinkLight.uses : w.drinkLeft) > 0 && G.dist(w, u) <= 60 && M.sees(B, w, u) && !RU.charmedBy(w, u); })[0] || null;
  };
  // the chance he drinks a spell of level lv (3rd and under at once; higher, his CHA check against 10 + its level, the d20 his)
  TR.drinkChance = function (m, lv) { if (!m) return 0; if (lv <= 3) return 1; var need = 10 + lv - M.mod(m); return Math.max(0, Math.min(1, (21 - need) / 20)); };
  var ca0 = M.counterAsk;
  M.counterAsk = function* (B, u, id, slot, g) {
    var sp = M.data(id), lv = (sp && sp.level) || 0;
    if (B && B.units && sp && lv >= 1 && !(g && (g.free || g.again || g.move)) && !(u.turn && u.turn.readied)) {
      var m = TR.drinker(B, u);
      if (m) {
        m.reaction = 0; m.drinkLeft = (m.drinkLeft == null ? m.drinkLight.uses : m.drinkLeft) - 1;
        var ok = lv <= 3 && !m.showOverfill, r = 0, tot = 0;
        if (!ok && !m.showOverfill) { r = D.d(20); tot = r + M.mod(m); ok = tot >= 10 + lv; }
        m.showOverfill = false; // (the show's, js/show.js: this one is too much, to see him overfill)
        var cn = B.theOf(u);
        m.anim = ok ? 'drain' : 'overfill'; m.animT = B.t; D.sfx('magic'); FX.ring(m, 'silver', 30);
        B.card(['{r}' + Nm(B, m) + ' drinks the light{/} of ' + cn + '\'s ' + sp.name + (r ? '  (d20 ' + r + RU.sign(M.mod(m)) + ' = ' + tot + ' vs DC ' + (10 + lv) + ')' : '') + ' -- ' + (ok ? '{c}it goes out{/}' : '{o}too much: it overfills him and goes through{/}')], 280);
        yield Math.max(30, D.spr.duration(m.sheet, m.anim) || 40);
        if (ok) {
          var k0 = D.spr.scaleOf(m); m.drinkGrow = Math.min(1.24, (m.drinkGrow || 1) * 1.07); m.drawScale = m.drinkGrow * (m.risen && m.rise ? m.rise.grow || 1 : 1); D.spr.regrow(m, k0);
          B.heal(m, m.drinkLight.per * lv);
        }
        m.anim = 'idle';
        if (ok) return true;
      }
    }
    return ca0 ? yield* ca0.apply(this, arguments) : false;
  };

  // ------------------------------------------------------------------ the Harbinger's Kneel (ours, 10-08; Griz: "Kneel can be Hold Person with flair of some kind"): the word
  // said, his `cast` row (the sheet's kneel), and on whoever the hold takes the mirror ripple runs head to foot
  // the word, spoken (10-08, Griz: "can we voice his 'kneel' like we did denim damage"): a recorded clip, deep16/audio/kneel.mp3 (tools/voice-clip.ps1: Windows' David, a growl
  // lower, slow, a hall's echo), the browser's own voice when it will not play -- as js/mpmon.js denimVoice
  function kneelVoice() { var say = function () { if (D.say) D.say('Kneel.', { pitch: 0.4, rate: 0.8 }); }; if (D.clip) D.clip('audio/kneel.mp3', function (ok) { if (!ok) say(); }); else say(); }
  var castK = M.cast;
  M.cast = function* (B, u, id, slot, t) {
    if (!B || !u || !u.kneel || id !== 'holdperson') return yield* castK.apply(this, arguments);
    kneelVoice();
    B.card(['{r}' + Nm(B, u) + ': "Kneel."{/}'], 200); yield 8;
    var held0 = {}; B.units.forEach(function (w) { if (w.conds && w.conds.paralyzed) held0[w.id] = 1; });
    var res = yield* castK.apply(this, arguments);
    B.units.forEach(function (w) {
      if (!w.conds || !w.conds.paralyzed || w.conds.paralyzed.by !== u.id || held0[w.id]) return;
      if (D.ripple) D.ripple(w, { region: 'body', dur: 80 });
      B.card(['{o}' + w.name + ' kneels.{/}'], 200);
    });
    return res;
  };
  // ------------------------------------------------------------------ Relentless (the giant boar, once): a blow of 10 or less that would drop it leaves 1
  TR.refuse = function (B, u, n) {
    if (!u.relentlessBeast || u.relentlessUsed || n > u.relentlessBeast) return false;
    u.relentlessUsed = true; u.hp = 1; FX.ring(u, 'red', 26);
    B.card(['{r}' + Nm(B, u) + ' will not go down!{/}  {g}(Relentless: once, at 1 HP){/}'], 260);
    return true;
  };
  // ------------------------------------------------------------------ a creature dropped: the gnoll's Rampage is ready (its turn, a melee blow)
  TR.onDown = function (B, by, u) {
    if (by && by.rampage && by.turn && B.active === by && !by.turn.rampaged) by.turn.rampage = true;
    // the mirror double felled breaks like glass, as it does when he falls (TR.afterTurn) -- it no longer lies on the floor in his shape (12-08, the grid seat, his card
    // eyes-mirror-double-1008c: "dunno, double died first and lay there")
    // (its own figure stands, cracks and comes apart: FX.glass, js/fx.js -- 2026-12-21; an area's hurt lands when its blast has cleared, magic.js area0)
    if (u && u.mirrorDouble && !u.left) { FX.glass(u); u.left = true; FX.sparkle(u, 'violet', 30); B.card(['{p}The Mirror Harbinger breaks like glass and is gone.{/}'], 240); }
  };

  // ------------------------------------------------------------------ before its turn: the broodmother's jaunt (bloodied, once: into the rock
  // for four of her turns, then out beside the weakest, and the bite)
  // the Harbinger's hunt (ours, 10-08, the seat's call): before his routine, the softest he can see -- a spell-caster first, then the fewest hit
  // points -- if 20 ft or more off and reachable this turn, he goes to them, so his first blow is the Pounce (battle.js; the routine's blows then
  // fall on the one in reach with the fewest hit points). Nobody to hunt, or one already in his reach: his routine as it is
  function* hunt(B, u) {
    var T = u.turn, min = u.pounce.min || 20;
    if (!T || !(T.move >= min) || u.conds.prone || u.conds.restrained || u.conds.grappled || u.holding && u.holding.length || !RU.canAct(u)) return;
    var hs = AI.heroes(B, u).filter(function (w) { return G.standing(w) && !w.ethereal && !w.under && M.sees(B, u, w); });
    if (!hs.length) return;
    var soft = function (w) { return ((w.known || []).length ? 0 : 1000) + w.hp; };
    // (a fight's quarry, standing and seen, before anyone soft: GreyFang in his pit -- 10-08, Griz: "The Harbinger hunts him down"; data/fights.js greyfang)
    var qy = B.fight && B.fight.quarry && hs.filter(function (w) { return w.id === B.fight.quarry; })[0];
    var t = qy || hs.slice().sort(function (a, b) { return soft(a) - soft(b); })[0], reach = G.reachOf(u);
    if (G.dist(u, t) <= reach) return;
    var rm = G.reach(u, T.move), best = null;
    Object.keys(rm).forEach(function (k) {
      var e = rm[k];
      if (!e.stand || e.cost < min || G.dist(u, t, e.x, e.y) > reach) return;
      if (!best || e.cost < best.cost) best = e;
    });
    if (!best) return;
    yield* AI.walkTo(B, u, best);
  }
  // the Harbinger's rise (ours, 10-08: Griz handed it over -- "He's yours" -- and "Assuming ascend ties into upright"): the first turn he starts at half his
  // hit points or under, he stands up to his full height -- his `ascend` row, the mirror ripple over him -- and from then on stands upright between blows
  // (ui.js, his `uprightidle` row); standing, his reach is the rise's (15 ft) and his Drink Light is full again
  // his laugh as he rises (10-08, Griz: "Can you string the laugh you made for him in front of the hyena chorus playing? Him on cast, them on effect?"): the deep chorus made for the rise
  // (deep16/audio/hyena_chorus.mp3, four laughing voices pitched down and staggered -- tools/voice-clip.ps1 and ffmpeg) is his now, on the Ascend; the pack's own laughs (the eggs' synth,
  // TR.packLaugh) come in as it spills out, once his has ended (a clip that will not play has ended at once; 3 s at the most)
  function hisLaugh() {
    var L = { done: false, then: null }, end = function () { if (L.done) return; L.done = true; if (L.then) { var f = L.then; L.then = null; f(); } };
    if (D.clip) D.clip('audio/hyena_chorus.mp3', end); else end();
    setTimeout(end, 3000);
    return L;
  }
  function* rise(B, u) {
    var his = hisLaugh();
    u.risen = true; u.upright = true; u.anim = 'ascend'; u.animT = B.t; D.sfx('magic'); // (upright from the start: when the row ends he stands -- a frame of the old crouch had shown between, 10-08: "a quick frame of him crouch between ascend and standing idle")
    if (D.ripple) D.ripple(u, { region: 'body', dur: 90 });
    B.card(['{r}' + Nm(B, u) + ' straightens, and keeps straightening.{/}  {g}Something far bigger than a gnoll stands up in him.{/}'], 320);
    yield Math.max(40, D.spr.duration(u.sheet, 'ascend') || 60);
    u.upright = true; u.anim = 'idle';
    if (u.rise.grow) { var g0 = D.spr.scaleOf(u); u.drawScale = (u.drinkGrow || 1) * u.rise.grow; D.spr.regrow(u, g0); } // (his figure the Enlarge way -- eased, overshooting; his 2 x 2 stays: Griz, 10-08, "can you put the enlarge effect on - or should he become 9 square?")
    if (u.rise.reach) { // (his reach, and his blows' own with it -- the unit's reach alone told the AI a hero 15 ft off was in reach while the Backhand still reached 10: he stood and
      u.reach = u.rise.reach; // spent his action on nothing, round after round -- the bench's long tails, 10-08. His attacks are the sheet's own object, so his copy first)
      u.attacks = JSON.parse(JSON.stringify(u.attacks || {}));
      Object.keys(u.attacks).forEach(function (k) { var a = u.attacks[k]; if (!a.ranged && (a.reach || 5) < u.rise.reach) a.reach = u.rise.reach; });
      if (u.foretell && !u.foretell.ranged) u.foretell.reach = Math.max(u.foretell.reach || 5, u.rise.reach);
      if (u.weapon && !u.weapon.ranged) u.weapon = u.attacks[Object.keys(u.attacks).filter(function (k) { return u.attacks[k].name === u.weapon.name; })[0]] || u.weapon;
    }
    if (u.drinkLight) u.drinkLeft = u.drinkLight.uses;
    B.card(['{g}(Upright: reach ' + G.reachOf(u) + ' ft' + (u.drinkLight ? ', Drink Light full again' : '') + '){/}'], 220);
    yield 16;
    if (u.rise.call) {
      var came = callPack(B, u, u.rise.call);
      // (and they laugh as they come, after his -- Griz, 10-08: "hold onto it and try running 3 or 4 of the hyena laugh we already have from the easter egg (iirc) as a chorus": the eggs'
      // synth laughs, js/audio.js -- cackle, Hideous Laughter's hyena; gnollaugh, Aurdin's joke; cackle2 -- four, staggered; his own, above)
      if (came.length) { if (his.done) TR.packLaugh(); else his.then = TR.packLaugh; }
      if (came.length) { D.sfx('run'); B.card(['{r}' + came.length + ' mirror hyenas spill out from behind ' + Nm(B, u).replace(/^The /, 'the ') + ' and run at you!{/}'], 300); yield 30; }
    }
    if (u.double && (D.DOUBLE_FRAC != null ? D.DOUBLE_FRAC > 0 : TR.reads(B) && TR.strength(B) > (u.double.over || 32))) yield* mirrorDouble(B, u);
  }
  // HIS MIRROR DOUBLE (10-08, Griz: "I like your mirror image for him - but instead of 'which one is him' it's from the mirror realm and has purple in the eyes (by code?) and does some
  // fraction (1/2, 1/4 - not variable by party threat) of HP and attack damage"): on a party read too strong for his pack (strength over `double.over`: the four at 9th, the four and
  // GreyFang -- the pre-bench had him losing those with 8), as he stands one of him steps out of the mirror beside him: his blows, his Pounce and his Foretell at `frac` of their damage
  // (battle.js attack, the Pounce above: dmgFrac), `frac` of his hit points; no Kneel, no Drink Light, no rise and no call of its own, the brute's turn; its eyes the mirror realm's purple
  // (js/sprites.js S.eyed, by code off his sheet). It breaks when he falls (TR.afterTurn)
  TR.fracName = function (f) { return f === 0.5 ? '1/2' : f === 0.25 ? '1/4' : f === 0.75 ? '3/4' : String(f); };
  TR.voidSheet = function (base) {
    var nm = base + '_void';
    if (!D.SHEETS[nm] && D.SHEETS[base]) D.SHEETS[nm] = Object.assign({}, D.SHEETS[base], { eyes: 'violet' });
    return D.SHEETS[nm] ? nm : base;
  };
  function* mirrorDouble(B, u) {
    var fr = D.DOUBLE_FRAC != null ? D.DOUBLE_FRAC : (u.double.frac || 0.5), s = u.size || 1;
    var h = B.makeFoe({ id: 'hd' + (B.hdN = (B.hdN || 0) + 1), kind: u.kind }), best = null, bd = Infinity;
    var hs = AI.heroes(B, u).filter(function (w) { return G.standing(w); }), cx = hs.length ? hs.reduce(function (a, w) { return a + w.x; }, 0) / hs.length : u.x, cy = hs.length ? hs.reduce(function (a, w) { return a + w.y; }, 0) / hs.length : u.y + 2;
    for (var y = 0; y < G.map.h; y++) for (var x = 0; x < G.map.w; x++) {
      if (!G.canStand(h, x, y) || Math.max(Math.abs(x - u.x), Math.abs(y - u.y)) > s + 1) continue;
      var d = Math.hypot(x - u.x, y - u.y) * 3 + Math.hypot(x - cx, y - cy); // (beside him, on the party's side of him)
      if (d < bd) { bd = d; best = [x, y]; }
    }
    if (!best) return;
    h.name = 'Mirror ' + h.name; h.mirrorDouble = true; h.doubleOf = u.id; h.dmgFrac = fr;
    h.hp = h.maxhp = Math.max(1, Math.round(u.maxhp * fr));
    h.double = null; h.toy = null; h.rise = null; h.kneel = false; h.drinkLight = null; h.risen = true; h.upright = true;
    h.known = []; h.slots = [0, 0]; h.slotsMax = [0, 0]; h.classAI = false;
    h.reach = u.reach; h.attacks = JSON.parse(JSON.stringify(u.attacks || {})); h.weapon = h.attacks[Object.keys(h.attacks)[0]]; if (u.foretell) h.foretell = JSON.parse(JSON.stringify(u.foretell));
    h.sheet = TR.voidSheet(u.sheet); h.drawScale = u.drawScale;
    h.x = best[0]; h.y = best[1]; h.facing = u.facing || 0; h.anim = 'idle'; h.animT = B.t; h.flash = 0; h.reaction = 1;
    h.tween = { fx: u.x, fy: u.y, fz: 0, t: 0, dur: B.pace(24, true) };
    B.units.push(h); G.setup(G.map, B.units);
    if (D.ripple) { D.ripple(h, { region: 'body', dur: 90 }); D.ripple(u, { region: 'body', dur: 60 }); }
    FX.sparkle(h, 'violet', 26); D.sfx('magic');
    B.card(['{r}The mirror in him opens, and another of him steps out of it.{/}  {p}Its eyes are purple.{/}', '{g}(the Mirror Harbinger: ' + TR.fracName(fr) + ' of his hit points, ' + h.hp + '; ' + TR.fracName(fr) + ' of his damage){/}'], 360);
    B.dealIn([h]);
    yield 40;
  }
  // his call (Griz, 10-08: "a hyena summons - maybe even mirror hyenas - with him rising and standing tall as they run past him to attack the party"): `n` of the
  // `kind` out of the ground behind him -- the far side from the party -- each sliding out from his square and dealt into the order on its own roll (battle.js
  // dealIn, as the brood's cocoons drop), the mirror ripple over each as it comes; `calledBy` ties the pack to him (his stance, TR.turn)
  // THE PACK READ OFF THE PARTY (10-08, Griz: "Hypothesize dynamic party assessment determine #of mirror hyena"; "we'll hope the dynamic hyenas do the trick. feels like they
  // might need a special ability as an extra lever, let's prebench without"): a fight that says callN: 'read' (none yet -- a non-story Harbinger with GreyFang or others, as an
  // egg) calls as many as the pre-bench says for the party's STRENGTH, the sum of its members' levels (dev/harbinger-pack.py: the class floor, 10 fights a cell, aimed at the
  // rung's ruled 47 of 100; [strength, hyenas], between the points by a line). It only bites from 20 to 32: under 20 he wins with none, over 32 he loses with 8 -- the cap
  // (Griz, 10-08: "do not exceed 8 hyena") -- which is where a special ability would be the lever: his toying under it and his mirror double over it (TR.turn, rise), and the pack's
  // laugh at a fall (TR.afterTurn). The hills rung keeps its own 4 (ruled on the hills, where he is stronger); a party is read only where a fight says so (TR.reads)
  TR.packLaugh = function (ids) {
    (ids || ['cackle', 'gnollaugh', 'cackle2', 'cackle']).forEach(function (id, i) { setTimeout(function () { D.sfx(id); }, i * 190 + (i % 2 ? 40 : 0)); });
  };
  TR.reads = function (B) { return D.CALL_N === 'read' || !!D.READS || !!(B && B.fight && B.fight.callN === 'read'); }; // (D.READS: the pre-bench's -- the levers by strength, the pack held at its size)
  TR.strength = function (B) { var s = 0; B.units.forEach(function (w) { if (w.side === 'party' && !w.familiar && !w.summon && !w.object && !w.look) s += w.lvl || 1; }); return s; };
  // (the table again with the levers in, 10-08 evening -- dev/harbinger-pack.py reads=1, 10 fights a cell: the laugh made the pack bite harder mid-way, 4 at 28 and 32 where it was 6;
  // the double brings 36 and 39 to 6 where 8 had lost; GreyFang and Lymen land at 0 with his toying, 6 of 10 his; GreyFang alone is his at any count, toying or not -- RULED, Griz:
  // "It should stay hopeless."; and once more with the laugh's DC up a hyena past two -- "+1 DC for each additional hyena (more scary)": 39 back to 8, the rest as they were)
  TR.PACK_TABLE = [[11, 0], [18, 0], [20, 0], [24, 2], [28, 4], [32, 4], [36, 6], [39, 8]];
  TR.packFor = function (B, u) {
    var s = TR.strength(B);
    var T = TR.PACK_TABLE, n = T[0][1];
    for (var i = 0; i < T.length; i++) { if (s >= T[i][0]) n = T[i][1]; if (i && s >= T[i - 1][0] && s < T[i][0]) n = T[i - 1][1] + (T[i][1] - T[i - 1][1]) * (s - T[i - 1][0]) / (T[i][0] - T[i - 1][0]); }
    return Math.max(0, Math.min(8, Math.round(n)));
  };
  function callPack(B, u, c) {
    var hs = AI.heroes(B, u).filter(function (w) { return G.standing(w); }), mx = u.x + (u.size - 1) / 2, my = u.y + (u.size - 1) / 2;
    var cx = hs.length ? hs.reduce(function (a, w) { return a + w.x; }, 0) / hs.length : mx, cy = hs.length ? hs.reduce(function (a, w) { return a + w.y; }, 0) / hs.length : my + 1;
    var dx = mx - cx, dy = my - cy, dl = Math.hypot(dx, dy) || 1, came = [], def = D.FOES[c.kind];
    if (!def) return came;
    var cn = D.CALL_N != null ? D.CALL_N : B.fight && B.fight.callN != null ? B.fight.callN : (c.n || 1), nCall = cn === 'read' ? TR.packFor(B, u) : +cn || 0; // (D.CALL_N: the bench's -- a size held for the pre-bench, or 'read'; 'read': off the party, TR.packFor)
    // (callN, a fight's own pack size -- `pack` is flight-ai.js's: GreyFang's pit -- and where a count read off the party will come in)
    for (var k = 0; k < nCall; k++) {
      // out at his flanks, left and right by turns, half a square behind him -- from behind his back on the crown they could not get past him and its trees,
      // and parked there (Griz, 10-08: "they just park behind him most of the fight instead of being a swarm of attackers")
      var side = k % 2 ? 1 : -1, far = 2 + Math.floor(k / 2), bx = mx + (-dy / dl) * side * far + dx / dl * 0.5, by = my + (dx / dl) * side * far + dy / dl * 0.5;
      var h = B.makeFoe({ id: 'mh' + (B.mhN = (B.mhN || 0) + 1), kind: c.kind }), best = null, bd = Infinity;
      if (h.made0 && D.seep && D.seep.setState) { D.seep.setState(B, h, 'charged'); h.temp = D.seep.MADE.temp; } // (RULED 11-14, Griz, on the Harbinger's four: "1 - they spawn in charged" -- 5 temporary hit points, +2 to hit, the die a step up; so they bite, and do not toy)
      for (var y = 0; y < G.map.h; y++) for (var x = 0; x < G.map.w; x++) {
        if (!G.canStand(h, x, y)) continue;
        var d = Math.hypot(x + (h.size - 1) / 2 - bx, y + (h.size - 1) / 2 - by);
        if (d < bd) { bd = d; best = [x, y]; }
      }
      if (!best) break;
      h.x = best[0]; h.y = best[1]; h.facing = u.facing || 0; h.anim = 'idle'; h.animT = B.t; h.flash = 0; h.reaction = 1; h.calledBy = u.id;
      if (def.drawScale) h.drawScale = def.drawScale;
      h.tween = { fx: mx - (h.size - 1) / 2, fy: my - (h.size - 1) / 2, fz: 0, t: 0, dur: B.pace(20, true) };
      B.units.push(h); G.setup(G.map, B.units); came.push(h);
      if (D.ripple) D.ripple(h, { region: 'body' });
    }
    if (came.length) B.dealIn(came);
    return came;
  }
  // his stance once risen (the seat's call, 10-08 -- Griz: "Mode switch is hot, does it tactics change?"): while a hyena of his stands, he holds his ground on
  // the crown -- no hunt, no step; with nobody in his reach he Kneels the nearest he can hold (Hold Person) and Foretells, the pack doing the running; with
  // somebody in reach, his blows as ever. His pack gone, he hunts again
  function* stand(B, u) {
    if (G.foesNear(u, u.x, u.y, G.reachOf(u)).length) return false;
    var T = u.turn, hs = AI.heroes(B, u).filter(function (w) { return G.standing(w) && !w.conds.paralyzed && G.range(u, w) <= 60 && M.sees(B, u, w); });
    hs.sort(function (a, b) { return G.dist(u, a) - G.dist(u, b); });
    var g = M.geo('holdperson'), t = hs.filter(function (w) { return !g || M.targetOK(B, u, g, w); })[0];
    if (t && T && T.action > 0 && u.slots && u.slots[1] > 0 && (u.known || []).indexOf('holdperson') >= 0) yield* B.exec(u, { do: 'cast', id: 'holdperson', slot: 2, target: t });
    yield* foretellUp(B, u);
    return true;
  }
  function* foretellUp(B, u) {
    if (u.foretell && u.reaction > 0 && !u.ready && RU.canAct(u) && !u.dead && u.hp > 0 && !G.foesNear(u, u.x, u.y, G.reachOf(u)).length && AI.heroes(B, u).length) {
      u.ready = { trigger: 'near', what: 'weapon', name: u.foretell.name, wp: u.foretell };
      u.ready.had = B.readyHad(u, u.ready); B.readySnap();
      u.anim = 'foretell'; u.animT = B.t;
      B.card(['{r}' + Nm(B, u) + ' raises a hand and waits.{/}  {g}(Foretell: ' + u.foretell.name + ' at the first to step within ' + G.reachOf(u) + ' ft){/}'], 240);
      yield 24;
    }
  }
  TR.foretellUp = foretellUp; // (js/show.js: the show's Foretell, 10-15)
  // HE TOYS WITH A FEW (10-08, Griz: "I also like the small party adjustment being a script to use the lesser used powers more often"): on a party read too weak for him (strength under
  // `toy.under` -- GreyFang alone, GreyFang and Lymen: the pre-bench had him winning those with no pack at all), till he rises he plays with them -- no hunt, so no Pounce; while he holds
  // none, his turn is a Kneel (Hold Person, while the slots last) on the nearest he can hold, and a Foretell; while he holds one, he circles and Foretells, no blow; the slots spent, his blows
  // at the ones standing free (AI.heroes spares the ones he holds, below). Risen, he is done playing
  function toying(B, u) { return !!(u.toy && !u.risen && u.side === 'foe' && !u.dominated && (D.TOY != null ? !!D.TOY : TR.reads(B) && TR.strength(B) < (u.toy.under || 20))); }
  function* toy(B, u) {
    var T = u.turn;
    if (!B.toyed) { B.toyed = true; B.card(['{r}' + Nm(B, u) + ' looks the party over, and smiles.{/}  {g}(so few: he means to play with them){/}'], 300); yield 30; }
    var holds = B.units.some(function (w) { return w.conds.paralyzed && w.conds.paralyzed.by === u.id && w.hp > 0; });
    if (holds) {
      B.card(['{r}' + Nm(B, u) + ' circles the one who kneels, in no hurry.{/}'], 220); yield 20;
      yield* foretellUp(B, u);
      return true;
    }
    var hs = AI.heroes(B, u).filter(function (w) { return G.standing(w) && !w.conds.paralyzed && G.range(u, w) <= 60 && M.sees(B, u, w); });
    hs.sort(function (a, b) { return G.dist(u, a) - G.dist(u, b); });
    var g = M.geo('holdperson'), t = hs.filter(function (w) { return !g || M.targetOK(B, u, g, w); })[0];
    if (t && T && T.action > 0 && u.slots && u.slots[1] > 0 && (u.known || []).indexOf('holdperson') >= 0) {
      yield* B.exec(u, { do: 'cast', id: 'holdperson', slot: 2, target: t });
      yield* foretellUp(B, u);
      return true;
    }
    return false; // (the slots spent: his routine, with no hunt)
  }
  var heroes0 = AI.heroes;
  AI.heroes = function (B, u) { var hs = heroes0.apply(this, arguments); return u && u.toyNow ? hs.filter(function (w) { return !(w.conds.paralyzed && w.conds.paralyzed.by === u.id); }) : hs; };
  TR.turn = function* (B, u) {
    if (D.RISE_NOW && u.rise && !u.risen && u.hp > 0) u.hp = Math.min(u.hp, Math.floor(u.maxhp * (u.rise.at || 0.5))); // (&rise, a show: js/main.js)
    if (u.rise && !u.risen && u.side === 'foe' && u.hp > 0 && u.hp <= u.maxhp * (u.rise.at || 0.5) && RU.canAct(u)) yield* rise(B, u);
    u.toyNow = toying(B, u);
    if (u.toyNow) { if (u.dead || u.hp <= 0) return true; return yield* toy(B, u); }
    if (u.upright && u.side === 'foe' && RU.canAct(u) && B.units.some(function (w) { return w.calledBy === u.id && !w.dead && w.hp > 0; })) { // (his stance: below)
      if (u.dead || u.hp <= 0) return true;
      if (yield* stand(B, u)) return true;
      return false;
    }
    if (u.pounce && u.side === 'foe' && !u.ethereal) yield* hunt(B, u);
    if (u.dead || u.hp <= 0) return true;
    var j = u.jaunt;
    if (!j) return false;
    if (u.ethereal && u.jauntLeft > 0) {
      if (--u.jauntLeft > 0) { B.card(['{g}Something moves in the rock.{/}'], 160); yield 16; return true; }
      var hs = AI.heroes(B, u), tgt = hs.slice().sort(function (a, b) { return a.hp / a.maxhp - b.hp / b.maxhp; })[0];
      u.ethereal = false; D.sfx('magic');
      if (tgt) { var best = null, bd = Infinity; for (var y = tgt.y - u.size; y <= tgt.y + (tgt.size || 1); y++) for (var x = tgt.x - u.size; x <= tgt.x + (tgt.size || 1); x++) { if (!G.canStand(u, x, y) || G.dist(u, tgt, x, y) > 5) continue; var d = Math.hypot(x - u.x, y - u.y); if (d < bd) { bd = d; best = [x, y]; } } if (best) { u.x = best[0]; u.y = best[1]; } }
      FX.sparkle(u, 'violet', 26); B.focus(u);
      B.card(['{r}' + Nm(B, u) + ' comes out of the rock' + (tgt ? ' beside ' + tgt.name : '') + '!{/}'], 300); yield 24;
      return false; // (and her turn goes on: the bites)
    }
    if (!u.jaunted && u.hp <= u.maxhp / 2) {
      u.jaunted = true; u.ethereal = true; u.jauntLeft = j.rounds || 4;
      if (u.holding && u.holding.length) B.release(u);
      FX.sparkle(u, 'violet', 26); D.sfx('run');
      B.card(['{r}' + Nm(B, u) + ' ' + (j.text || 'folds herself into the rock.') + '{/}  {g}(the Ethereal: ' + u.jauntLeft + ' turns){/}'], 320);
      yield 24; return true;
    }
    return false;
  };
  // ------------------------------------------------------------------ after every creature's turn (battle.js run): the pack's laugh at a fall, the fear scale's turn-end save, the
  // Harbinger's mirror double broken with him
  // THE PACK'S LAUGH (10-08, Griz, the GreyFang window: "For the hyena I was thinking something like reaction to party member falling prone, play one laugh, beat, play the others - when
  // the others go everyone makes an intimidation check or gets one level on the fear scale"): one of the party on the ground -- knocked prone, or dropped (SRD 5.1: the unconscious are
  // prone too) -- and a creature with a `laugh` standing that sees it (the mirror hyena, data/foes.js): after the turn it fell in, the nearest of them laughs, a beat, and the rest take it
  // up; a lone one's laugh is only a laugh. As the rest go, every one of the party standing who hears it (not deafened, not proof against fear: Mindless Rage, Heroism) saves WIS against
  // the laugh's DC -- 13 for the pair it takes, 1 more for each past two (Griz, 10-08: "+1 DC for each additional hyena (more scary)") -- (the "intimidation check": 5.1 resists a fright
  // with a Wisdom save, so Countercharm's advantage counts) or goes a level up the fear scale (js/rules.js RU.FEAR), afraid of
  // the one that laughed first. Once a round (the seat's call: a pack that laughed at every fall would climb the ladder in a turn); a fall is seen again once the fallen one is up
  function laughers(B) { return B.units.filter(function (w) { return w.laugh && w.side === 'foe' && G.standing(w) && RU.canAct(w) && !w.dominated && !w.left; }); }
  TR.packLaughRun = function (B) { return packLaugh(B); }; // (the bench's: the laugh run by hand)
  function* packLaugh(B) {
    var L = laughers(B), seen = B.fellSeen || (B.fellSeen = {}), fell = [];
    B.units.forEach(function (w) {
      if (w.side !== 'party' || w.object || w.look || w.dead || !G.present(w)) return;
      if (!(w.hp <= 0 || w.conds.prone)) { delete seen[w.id]; return; }
      if (!seen[w.id]) { seen[w.id] = true; fell.push(w); }
    });
    if (!fell.length || L.length < 2 || B.laughRound === B.round || (D.LAUGH != null && !D.LAUGH)) return;
    var f = fell[0], by = L.filter(function (h) { return M.sees(B, h, f); }).sort(function (a, b) { return G.dist(a, f) - G.dist(b, f); })[0];
    if (!by) return;
    B.laughRound = B.round;
    var rest = L.filter(function (h) { return h !== by; }), dc = (by.laugh.dc || 13) + Math.max(0, L.length - 2); // (+1 for each past the pair that starts it -- Griz, 10-08: "+1 DC for each additional hyena (more scary)")
    B.focus(by); by.facing = B.faceTo(by, f); if (D.spr.anim(by.sheet, 'rofl')) { by.anim = 'rofl'; by.animT = B.t; }
    D.sfx('cackle'); FX.float('HA', by, D.PAL.ramps.violet[5]);
    B.card(['{r}' + Nm(B, by) + ' laughs at ' + f.name + ' on the ground.{/}'], 200);
    yield 40; // (the beat)
    TR.packLaugh(['gnollaugh', 'cackle2', 'cackle', 'gnollaugh'].slice(0, Math.min(4, rest.length)));
    rest.forEach(function (h, i) { if (i < 6) FX.float('HA', h, D.PAL.ramps.violet[4]); if (D.spr.anim(h.sheet, 'rofl')) { h.anim = 'rofl'; h.animT = B.t; } });
    var fedL = [], lines = ['{r}The pack takes it up' + (rest.length > 1 ? ', ' + (rest.length + 1) + ' of them' : '') + '.{/}  {g}WIS DC ' + dc + ', or a step up the fear scale{/}'];
    B.units.forEach(function (w) {
      if (w.side !== 'party' || w.object || w.look || w.familiar || !G.standing(w) || !G.present(w)) return;
      if (w.conds.deafened) { lines.push('  ' + w.name + ': {n}hears none of it{/} (deafened)'); return; }
      if (w.conds.heroism || RU.immuneTo(w, 'frightened', by)) { lines.push('  ' + w.name + ': {n}fearless{/}'); return; }
      if (RU.fearLvl(w) >= 3) { lines.push('  ' + w.name + ': {o}panicked already{/}'); return; }
      var sv = RU.save(w, 'wis', dc, false, 'frightened');
      if (sv.ok) { lines.push('  ' + w.name + ': WIS ' + RU.saveText(sv) + '  {n}holds{/}'); return; }
      var n = RU.fearUp(w, by.id, dc); (B.laughFresh = B.laughFresh || {})[w.id] = true; // (not saved off at the end of a turn it was laid in: fearKeep)
      if (n >= 2 && D.seep && D.seep.fearFed) fedL = fedL.concat(D.seep.fearFed(B, by, w, n)); // (the made hyenas feed on it: frightened or panicked feeds two -- js/seep.js, 11-14)
      lines.push('  ' + w.name + ': WIS ' + RU.saveText(sv) + '  {o}' + RU.FEAR[n].toUpperCase() + '{/}');
    });
    B.card(lines.slice(0, 9), 360);
    yield 44;
    if (fedL.length) { B.card(fedL.slice(0, 6), 360); yield 40; }
    L.forEach(function (h) { if (h.anim === 'rofl') { h.anim = 'idle'; h.animT = B.t; } });
  }
  // the fear scale kept: one afraid of a laugher that is gone fears the nearest of the rest; none of them left standing, the fear goes (and at the end of its own turn, the WIS save
  // that takes a level away -- rules.js RU.FEAR)
  function fearKeep(B, ended) {
    var L = null;
    B.units.forEach(function (w) {
      var fs = w.conds.fearScale; if (!fs) return;
      var src = B.units.filter(function (h) { return h.id === fs.by; })[0];
      if (!src || !G.standing(src) || src.left) {
        L = L || laughers(B);
        var nx = L.slice().sort(function (a, b) { return G.dist(a, w) - G.dist(b, w); })[0];
        if (!nx) { RU.fearSet(w, 0); if (G.standing(w)) B.card(['{g}' + w.name + ' breathes again: the laughing is done.{/}'], 200); return; }
        RU.fearSet(w, fs.n, nx.id);
      } else RU.fearSet(w, fs.n); // (the frightened and feared it lays, back if a sweep took them)
    });
    var es = ended && ended.conds && ended.conds.fearScale;
    if (es && ended.hp > 0 && !ended.dead && !(B.laughFresh && B.laughFresh[ended.id])) {
      var sv = RU.save(ended, 'wis', es.dc || 13, false, 'frightened'), was = es.n;
      if (sv.ok) RU.fearSet(ended, was - 1);
      B.card([Nm(B, ended) + ', ' + RU.FEAR[was] + ': WIS ' + RU.saveText(sv) + ' vs DC ' + (es.dc || 13) + '  ' + (sv.ok ? '{n}' + (was > 1 ? 'STEADIER: ' + RU.FEAR[was - 1] : 'STEADY AGAIN') + '{/}' : '{g}still ' + RU.FEAR[was] + '{/}')], 240);
    }
    B.laughFresh = null;
  }
  TR.afterTurn = function* (B, ended) {
    // the mirror double breaks with him
    B.units.forEach(function (h) {
      if (!h.mirrorDouble || h.dead) return;
      var m = B.units.filter(function (w) { return w.id === h.doubleOf; })[0];
      if (m && !m.dead && m.hp > 0) return;
      h.hp = 0; h.dead = true; h.left = true; h.deadT = B.t; FX.glass(h); FX.sparkle(h, 'violet', 30);
      B.card(['{p}The Mirror Harbinger breaks like glass and is gone.{/}'], 240);
    });
    if (B.units.some(function (w) { return w.laugh; })) yield* packLaugh(B);
    fearKeep(B, ended);
  };
  // ------------------------------------------------------------------ after its routine: the gnoll's Rampage, the goblin's Nimble Escape
  TR.after = function* (B, u) {
    var T = u.turn;
    if (u.dead || u.hp <= 0 || !T) return;
    // Cunning Action (the Spy, SRD 5.1: "On each of its turns, the spy can use a bonus action to take the Dash, Disengage, or Hide action"): the Dash to close and the Disengage
    // to get clear are ai.js cunning / bolt; the Hide is here, once its turn is done -- nowhere to hide with a foe beside it, or one that sees it clearly (battle.js seenBy, the
    // same question the Hide action asks: it is not even tried where it could not take)
    if (u.cunning && T.bonus > 0 && !u.conds.hidden && !u.conds.restrained && !u.conds.dancing && !G.foesNear(u, u.x, u.y, 5).length) {
      var all = B.units.filter(function (w) { return G.hostile(u, w) && G.standing(w) && RU.canAct(w); });
      if (all.length && all.every(function (w) { return B.seenBy(w, u) < 2; })) yield* B.hide(u);
    }
    // the charge's bonus blow (`charge.bonus`, above: the gorgon's Trampling Charge, SRD 5.1 -- "If the target is prone, the gorgon can make one attack with its hooves
    // against it as a bonus action"): at the one its charge knocked down, still down, still beside it. The same shape for a blow's own knockdown (`proneBonus` on the blow,
    // js/battle.js, which names T.trampleWith): the panther's Pounce, its Bite (SRD 5.1; 12-19, the bestiary seat bestiary-1219, Griz: "yes to both")
    var bk = T.trampleWith || (u.charge && u.charge.bonus);
    if (bk && T.trample && T.bonus && u.attacks && u.attacks[bk]) {
      var tr = B.units.filter(function (w) { return w.id === T.trample; })[0], pw = !!T.trampleWith; T.trample = null; T.trampleWith = null;
      if (tr && !tr.dead && tr.hp > 0 && tr.conds.prone && G.dist(u, tr) <= G.reachOf(u) && RU.canAct(u)) {
        T.bonus = 0;
        B.card(['{r}' + Nm(B, u) + (pw ? ' falls on ' : ' tramples ') + Nm(B, tr) + '!{/}  {g}(its ' + u.attacks[bk].name.toLowerCase() + ' for the bonus action){/}'], 240); yield 12;
        yield* B.attack(u, tr, u.attacks[bk]);
      }
    }
    // Rampage: a bonus action -- half its speed toward the nearest, and a bite
    if (u.rampage && T.rampage && T.bonus) {
      T.bonus = 0; T.rampaged = true;
      var hs = AI.heroes(B, u), t = hs.slice().sort(function (a, b) { return G.dist(u, a) - G.dist(u, b); })[0], bite = u.attacks && (u.attacks.bite || u.attacks[Object.keys(u.attacks)[0]]);
      if (t && bite) {
        B.card(['{r}' + Nm(B, u) + ' rampages!{/}  {g}(a bite for the bonus action){/}'], 240); yield 12;
        if (G.dist(u, t) > 5 && !u.conds.restrained && !u.conds.dancing) { var mv = T.move; T.move = Math.floor(u.speed / 2); yield* AI.walkTo(B, u, AI.approach(u, t, G.reach(u, T.move), 5)); T.move = Math.min(mv, T.move); }
        if (!u.dead && u.hp > 0 && G.dist(u, t) <= 5) yield* B.attack(u, t, bite);
      }
    }
    // Nimble Escape: Disengage as a bonus action, and back off a step from the one beside it
    if (u.nimble && T.bonus && T.move > 0 && G.foesNear(u, u.x, u.y, 5).length) {
      T.bonus = 0; T.disengaged = true;
      var rm = G.reach(u, T.move), pick = null, ps = -1e9;
      Object.keys(rm).forEach(function (k) { var e = rm[k]; if (!e.stand) return; var s = -G.foesNear(u, e.x, e.y, 5).length * 20 - e.cost / 10; if (s > ps) { ps = s; pick = e; } });
      if (pick && G.foesNear(u, pick.x, pick.y, 5).length === 0) {
        B.card(['{r}' + Nm(B, u) + '{/} darts back.  {g}(Nimble Escape){/}'], 160);
        if (D.spr.anim(u.sheet, 'nimble')) { u.anim = 'nimble'; u.animT = B.t; yield D.spr.duration(u.sheet, 'nimble'); } // (its hop, then the steps: the goblin's sheet, 10-07)
        yield* AI.walkTo(B, u, pick);
      }
    }
    // Nimble Escape's other half (SRD 5.1 Goblin: "the Disengage or Hide action as a bonus action on each of its turns"; 10-07, Griz: "4 yes" -- the Disengage above was all the grid read
    // of it): the bonus action still its own, no foe beside it (the Disengage is for that), not hidden already, no Hide yet this turn (battle.js T.hid: the lost-to-every-eye re-hide in
    // ai.js may have taken it), it Hides -- where it stands if no foe's watch would find it, else a step first: the move it has left, the nearest square that does hold, by a way that
    // brushes no foe's reach, and then the Hide. "Holds" is the Hide's own question (battle.js nearOf, a foe's passive Perception and the bonus of its watch against the Stealth roll)
    // read at an average roll, as the class rogue's cover play reads it (tactics.js): it is not tried where it could not take. The BONUS, never the action (B.hide's `bonus`) -- and
    // after the turn's blow, so a goblin that shot is out of sight for the answer, and a hit from hiding gives it away again (battle.js attack: a foe that strikes from hiding is seen)
    if (u.nimble && T.bonus > 0 && !T.hid && !u.conds.hidden && !u.conds.restrained && !u.conds.dancing && !u.conds.faerie && !u.ethereal && !G.foesNear(u, u.x, u.y, 5).length) {
      var seers = B.units.filter(function (w) { return G.hostile(u, w) && G.standing(w) && RU.canAct(w); });
      if (seers.length && !seers.some(function (w) { return w.mirrorEye; })) { // (nothing hides in front of the Mirror's eye: the Hide would only fail)
        var holds = function () { return seers.every(function (w) { var n = B.nearOf(w, u); return (!n || !n.bonus ? B.earPP(w, u) : w.perception + (w.twoHeads ? 5 : 0) + RU.keenPP(B, w, u) + n.bonus) <= u.stealth + 10; }); }, spot = null;
        if (!holds() && T.move > 0) {
          var rmH = G.reach(u, T.move), ox = u.x, oy = u.y;
          var cand = Object.keys(rmH).map(function (k) { return rmH[k]; }).filter(function (e) { return e.stand && (e.x !== ox || e.y !== oy); }).sort(function (a, b) { return a.cost - b.cost; });
          for (var ci = 0; ci < cand.length && !spot; ci++) {
            var ce = cand[ci], way = G.path(rmH, ce.x, ce.y);
            if (!way || way.some(function (p) { return G.foesNear(u, p[0], p[1], 5).length; })) continue; // (never through a foe's reach: that is an opportunity attack the Hide was to avoid)
            u.x = ce.x; u.y = ce.y;
            try { if (!G.foesNear(u, ce.x, ce.y, 5).length && holds()) spot = ce; } finally { u.x = ox; u.y = oy; }
          }
        }
        if (spot || holds()) {
          if (spot) { B.card(['{r}' + Nm(B, u) + '{/} slips out of their watch.  {g}(Nimble Escape){/}'], 160); yield* AI.walkTo(B, u, spot); }
          if (!u.dead && u.hp > 0) yield* B.hide(u, true);
        }
      }
    }
    // the Harbinger's Foretell (ours, 10-08: the Astra draft's pose -- Griz had "nothing for the foretell pose", the seat's call): a turn that ends with
    // no one in his reach, he holds the pose (its row loops) and readies Mirror Strike -- his reaction, at the first that steps within his reach
    // (battle.js readyHook / readySpring, as a hero's READY; it lapses at his next turn's start, rules.js)
    yield* foretellUp(B, u);
  };

  // ------------------------------------------------------------------ the gibbering mouther (SRD 5.1; 10-06, Griz: "SRD what you can" -- it was a stun on a recharge, the 8-bit's
  // reading). Aberrant Ground: 10 ft about it is doughlike difficult ground (M.rough), and one that starts its turn in it makes a DC 10 STR save or has no move that turn.
  // Gibbering, while it can see and isn't incapacitated: one that starts its turn within 20 ft of it and can hear it makes a DC 10 WIS save, or has no reactions till its
  // next turn and rolls a d8 for this one (grimoire.js M.confusedTurn, `gibber`). Each creature, by the SRD's words -- another mouther too. The Spittle: ai.js spit
  function nearM(m, x, y) { return Math.max(Math.abs(x - m.x), Math.abs(y - m.y)) * 5; }
  var rough1 = M.rough;
  M.rough = function (B, x, y, u) {
    if (rough1.apply(this, arguments)) return true;
    return !!B && (B.units || []).some(function (m) { return m.aberrant && m !== u && G.standing(m) && nearM(m, x, y) <= m.aberrant.r; });
  };
  var onStartM = M.onStart;
  M.onStart = function (B, u) {
    onStartM.apply(this, arguments);
    if (!B || !u || u.dead || u.hp <= 0 || u.object || !u.turn) return;
    var ms = B.units.filter(function (m) { return m !== u && (m.gibber || m.aberrant) && G.standing(m) && !m.dead; }); if (!ms.length) return;
    var T = u.turn, lines = [];
    ms.forEach(function (m) {
      if (!m.aberrant || T.move === 0 || nearM(m, u.x, u.y) > m.aberrant.r) return;
      var sv = RU.save(u, 'str', m.aberrant.dc);
      lines.push(Nm(B, u) + ' in the doughlike ground: STR ' + RU.saveText(sv) + ' vs DC ' + m.aberrant.dc + '  ' + (sv.ok ? '{n}pulls free{/}' : '{o}stuck fast: no move this turn{/}'));
      if (!sv.ok) T.move = 0;
    });
    ms.filter(function (m) { return m.gibber && RU.canAct(m) && !m.conds.blinded && !u.conds.deafened && G.range(m, u) <= m.gibber.range; }).forEach(function (m) {
      if (u.conds.confused) return; // (one babble is enough to lose a turn to)
      var sv = RU.save(u, 'wis', m.gibber.dc);
      lines.push('{p}' + Nm(B, m) + ' gibbers{/} at ' + Nm(B, u) + ': WIS ' + RU.saveText(sv) + ' vs DC ' + m.gibber.dc + '  ' + (sv.ok ? '{n}steady{/}' : '{p}the mind slips: no reactions, a d8 for the turn{/}'));
      if (!sv.ok) { u.conds.confused = { gibber: true, by: m.id }; u.reaction = 0; }
    });
    if (lines.length) B.card(lines, 300);
  };

  // ------------------------------------------------------------------ A GAZE (SRD 5.1: the basilisk's and the medusa's Petrifying Gaze; the grid's rules §2.7, 10-08 -- the rule built
  // before the monsters that use it, the lanes window's order): a sheet's `gaze: { range, dc, ab, stone, now5, title }`. A creature that starts its turn within its range, the two
  // seeing each other and the gazer not incapacitated, makes the save -- unless it averts its eyes (not when surprised): then it cannot see the gazer till the start of its next
  // turn (magic.js seeWhy: its blows at the gazer at disadvantage, the gazer's at it with advantage). A failed save begins the stone (M.stoneBegin: restrained, the save again at
  // the end of its next turn); with `now5` (the medusa) a failure by 5 or more is stone at once (M.petrify). The AI looks away when the save is lost one time in three or more; a
  // player's hero is asked (M.gazeAsk, battle.js heroTurn). Not built: looking at it in the meantime forcing the save; the reflection in bright light turning it on itself
  function gazersOf(B, u) {
    return B.units.filter(function (m) { return m !== u && m.gaze && G.standing(m) && RU.canAct(m) && G.hostile(m, u) && G.range(m, u) <= (m.gaze.range || 30) && M.sees(B, m, u) && M.sees(B, u, m); });
  }
  M.gazeSave = function (B, u, m) {
    if (D.spr && D.spr.anim(m.sheet, 'gaze')) { m.facing = B.faceTo(m, u); m.anim = 'gaze'; m.animT = B.t; } // (a sheet's own Gaze row as its gaze falls: the basilisk's, 10-22 -- played once, js/ui.js)
    var g = m.gaze, ab = g.ab || 'con', sv = RU.save(u, ab, g.dc, false, g.stone ? 'petrified' : null), now = !!(g.now5 && !sv.ok && sv.total <= g.dc - 5);
    B.card(['{p}' + Nm(B, m) + '\'s gaze{/} on ' + Nm(B, u) + ': ' + ab.toUpperCase() + ' ' + RU.saveText(sv) + ' vs DC ' + g.dc + '  ' + (sv.ok ? '{n}it holds{/}' : now ? '{o}stone at once{/}' : '{o}it begins to turn to stone{/}')], 260);
    if (!sv.ok && g.stone) { if (now) M.petrify(B, u, { by: m.id }); else M.stoneBegin(B, u, { dc: g.dc, by: m.id }); }
    return sv.ok;
  };
  M.avert = function (B, u, m) {
    var av = u.conds.averted;
    if (!av) av = u.conds.averted = { from: [], till: { who: u.id, at: 'start', n: 1 } };
    if (av.from.indexOf(m.id) < 0) av.from.push(m.id);
    B.card(['{g}' + Nm(B, u) + ' looks away from ' + B.theOf(m) + ' (it cannot be seen till the next turn).{/}'], 220);
  };
  M.gazeAsk = function* (B, u) {
    var ids = (u.turn && u.turn.gazeAsk) || []; if (u.turn) u.turn.gazeAsk = null;
    for (var i = 0; i < ids.length; i++) {
      var m = B.units.filter(function (w) { return w.id === ids[i]; })[0];
      if (!m || !G.standing(m) || u.dead || u.hp <= 0 || u.conds.stoning || u.conds.petrified) continue;
      var nm = B.theOf(m, true), g = m.gaze;
      var look = yield { prompt: { who: u, title: u.name + ': ' + (g.title || 'THE GAZE'), lines: [nm + ' meets your eyes from ' + G.dist(m, u) + ' ft.', 'LOOK AWAY: no save; you cannot see it till your next turn (your blows at it at disadvantage, its blows at you with advantage).', 'MEET IT: ' + (g.ab || 'con').toUpperCase() + ' save, DC ' + g.dc + ', or begin to turn to stone.'], opts: [{ label: 'LOOK AWAY', value: 0 }, { label: 'MEET IT', value: 1 }] } };
      if (look) M.gazeSave(B, u, m); else M.avert(B, u, m);
    }
  };
  // LOOKING IN THE MEANTIME (SRD 5.1: "If it looks at the basilisk in the meantime, it must immediately make the save"; the grid's rules §2.20, 10-15): eyes averted from a gazer,
  // a look at it -- the hand's LOOK AT on the ring, or a blow it chooses to see (battle.js exec 'attack') -- ends the aversion from that one and makes the save at once
  M.lookAt = function (B, u, m) {
    var av = u.conds.averted; if (av) { av.from = av.from.filter(function (id) { return id !== m.id; }); if (!av.from.length) delete u.conds.averted; }
    B.card(['{y}' + Nm(B, u) + '{/} looks at ' + B.theOf(m) + '.'], 180);
    if (m.gaze && G.standing(m) && RU.canAct(m) && G.range(m, u) <= (m.gaze.range || 30) && M.sees(B, m, u)) M.gazeSave(B, u, m);
  };
  // THE REFLECTION (SRD 5.1 the basilisk: "If the basilisk sees its reflection within 30 feet of it in bright light, it mistakes itself for a rival and targets itself with its
  // gaze"; the grid's rules §2.20, 10-15): a sheet's `gaze.mirror` (the basilisk's; the medusa's SRD block has none). The steel mirror (content/items.json `mirror`, SRD 5.1
  // Adventuring Gear, 5 gp; Use an Object, kept) held up within 30 ft of it, where it sees the one holding it, the gazer in bright light (js/light.js L.brightAt): it makes its own
  // gaze's save, and a failure begins its own stone
  M.mirrorWhy = function (B, u, m) {
    if (!m || !m.gaze || !m.gaze.mirror) return 'no gaze that a mirror turns';
    if (!G.standing(m) || !RU.canAct(m)) return 'it cannot look';
    if (G.range(m, u) > (m.gaze.range || 30)) return 'not within ' + (m.gaze.range || 30) + ' ft';
    if (!M.sees(B, m, u)) return 'it cannot see the mirror';
    if (!(D.light && D.light.brightAt && D.light.brightAt(B, m))) return 'not in bright light';
    return '';
  };
  M.mirror = function* (B, u, m) {
    var why = M.mirrorWhy(B, u, m), nm = B.theOf(m);
    if (why) { B.card(['{y}' + Nm(B, u) + '{/} holds up the mirror: ' + why + '.'], 200); yield 16; return; }
    FX.ring(m, 'silver', 24); D.sfx('magic');
    B.card(['{y}' + Nm(B, u) + '{/} holds up the mirror -- ' + nm + ' sees itself in it, takes it for a rival, and turns its gaze on itself!'], 260); yield 24;
    M.gazeSave(B, m, m);
    yield 20;
  };
  var onStartGz = M.onStart;
  M.onStart = function (B, u) {
    onStartGz.apply(this, arguments);
    if (!B || !u || u.dead || u.hp <= 0 || u.object || !u.turn || u.conds.petrified) return;
    var ms = gazersOf(B, u); if (!ms.length) return;
    var hand = u.side === 'party' && !u.guest && !u.ally && RU.canAct(u); // (the player's own -- battle.js run gives it heroTurn -- asked at the turn's top)
    ms.forEach(function (m) {
      if (u.conds.stoning || u.conds.petrified) return;
      if (!u.conds.surprised && hand) { (u.turn.gazeAsk = u.turn.gazeAsk || []).push(m.id); return; }
      if (!u.conds.surprised && RU.canAct(u) && D.tactics.pFail(u, m.gaze.ab || 'con', m.gaze.dc) >= 0.34) M.avert(B, u, m); else M.gazeSave(B, u, m);
    });
  };

  // ------------------------------------------------------------------ LEGENDARY ACTIONS (SRD 5.1: "special actions ... outside its turn. Only one legendary action option can be used
  // at a time and only at the end of another creature's turn. A creature regains its spent legendary actions at the start of its turn ... can't use them while incapacitated";
  // the grid's rules, 10-08, Griz: "yes" -- the rule built before the aboleth comes): a sheet's `legendary: { n, acts: [{ name, cost, atk | detect | drain }] }` -- a blow (`atk`:
  // its attack's key, at a foe in its reach or range that it sees), a Wisdom (Perception) check for the hidden (`detect`: the Search, its action kept), one it has charmed drained
  // (`drain: { dice, type }`, the hit points back: the aboleth's Psychic Drain). After every other creature's turn (battle.js run) the AI takes one that does something, the most
  // for its cost; none before its own first turn, none while it cannot act. LEGENDARY RESISTANCE (`legendaryResist: 3`, "If [it] fails a saving throw, it can choose to succeed
  // instead"): the AI takes it on any failed save but concentration's
  TR.legendary = function* (B, ended) {
    var ls = B.units.filter(function (L) { return L !== ended && L.legendary && (L.side === 'foe' || legHand(L)) && !L.dominated && G.standing(L) && RU.canAct(L) && L.acted && (L.legLeft || 0) > 0 && L.legSkip !== B.round; });
    for (var i = 0; i < ls.length; i++) {
      var L = ls[i], pk = legHand(L) ? yield* legAsk(B, L) : legPick(B, L); if (!pk) continue;
      L.legLeft -= pk.act.cost || 1;
      B.card(['{r}' + Nm(B, L) + '{/}: a legendary action -- {y}' + pk.act.name + '{/}' + ((pk.act.cost || 1) > 1 ? ' (costs ' + pk.act.cost + ')' : '') + '  {g}(' + L.legLeft + ' left this round){/}'], 220);
      var a0 = B.active; B.active = L;
      try { yield* legDo(B, L, pk); } finally { B.active = a0; }
      if (B.over()) return;
    }
  };
  // a legendary creature played by hand (the grid's rules §2.20, 10-15 -- the testing room's &legend&mine on our first hero; a monster played by hand, when one is): asked at the end
  // of each other creature's turn which it takes -- each option it can take now, a blow's at each one in reach -- or NOT NOW, or NONE THIS ROUND (asked again the next)
  function legHand(L) { return L.side === 'party' && !L.guest && !L.ally; }
  function legAtk(L, a) { return a.atk === 'weapon' ? L.weapon : L.attacks && typeof L.attacks === 'object' ? L.attacks[a.atk] : null; } // ('weapon': a hero's own blade)
  function legTargets(B, L, a) {
    if (a.atk) { var at = legAtk(L, a); if (!at) return []; var rng = at.ranged ? at.range[1] : G.reachOf(L, at.reach); return B.units.filter(function (w) { return G.hostile(L, w) && G.standing(w) && !w.object && (!at.needsHeld || (L.holding || []).indexOf(w) >= 0) && (at.ranged ? G.range : G.dist)(L, w) <= rng && M.sees(B, L, w) && (!at.ranged || G.los(L, w).clear) && !RU.charmedBy(L, w); }); }
    if (a.detect) return B.units.some(function (w) { return G.hostile(L, w) && G.standing(w) && w.conds.hidden; }) ? [null] : [];
    if (a.drain) return B.units.filter(function (w) { return G.standing(w) && w.conds.charmed && w.conds.charmed.by === L.id; });
    if (a.cast) return legCastTargets(B, L, a);
    if (a.call) return legCallers(B, L, a).length ? [null] : [];
    if (a.scourge) return legScourge(B, L) ? [null] : [];
    return [];
  }
  // two kinds more (10-16, the Snoot lane on Griz's "approve 3 leans above": the Gray Keeping's Eldest a boss on the grid -- data/foes.js gnollmatriarcheldest):
  // `cast: '<spell id>'` -- a cantrip as a legendary action, at a foe it sees in the spell's range, its action and bonus action kept (the SRD's legendary
  // spellcasters, the lich's and the mummy lord's, "cast a cantrip"-shaped); `call: <ft>` -- RHOLLOR'S CALL (ours, invented.json #gray-keeping-matriarchs):
  // she cackles (her sheet's `cackle` row, ART-68's Laugh), and each of her kind within that many feet who can hear it spends its reaction to move up to
  // half its speed toward the nearest foe and make one melee attack
  function legCastTargets(B, L, a) {
    var sp = D.SPELLS && D.SPELLS[a.cast]; if (!sp || !(L.known || []).length && !a.free) return [];
    return B.units.filter(function (w) { return G.hostile(L, w) && G.standing(w) && !w.object && G.range(L, w) <= (sp.range || 60) && M.sees(B, L, w) && G.los(L, w).clear && !RU.charmedBy(L, w); });
  }
  // `scourge: <slot level>` -- Deathhand's Searing Scourge round it, no slot spent (the General's, 12-23, Griz: "Test legendary action with that Garland"): when one of theirs is beside it
  // and none of its own is; how many it would catch
  function legScourge(B, L) {
    var by = B.units.filter(function (w) { return w !== L && G.standing(w) && !w.object && G.dist(L, w) <= 5; });
    return by.some(function (w) { return !G.hostile(L, w); }) ? 0 : by.length;
  }
  function legMelee(w) { if (w.weapon && !w.weapon.ranged) return w.weapon; var ks = Object.keys(w.attacks || {}).filter(function (k) { var at = w.attacks[k]; return at && !at.ranged && !at.spell; }); return ks.length ? w.attacks[ks[0]] : null; }
  function legCallers(B, L, a) {
    var kin = function (w) { return /^gnoll/.test(w.kind || '') && w.kind !== L.kind; };
    return B.units.filter(function (w) {
      if (w === L || G.hostile(L, w) || w.side !== L.side || !kin(w) || !G.standing(w) || !RU.canAct(w) || w.reaction === 0 || G.dist(L, w) > a.call || !legMelee(w)) return false;
      var half = Math.floor((w.speed || 30) / 2), at = legMelee(w);
      return B.units.some(function (t) { return G.hostile(w, t) && G.standing(t) && !t.object && G.dist(w, t) <= half + G.reachOf(w, at.reach); });
    });
  }
  function* legCall(B, L, a) {
    var cs = legCallers(B, L, a);
    if (D.spr && D.spr.anim(L.sheet, 'cackle')) { L.anim = 'cackle'; L.animT = B.t; }
    D.sfx('gnollaugh'); FX.ring(L, 'moss', 30);
    B.card(['{r}' + Nm(B, L) + '{/} throws back her head and cackles: {y}Rhollor\'s Call{/}. ' + cs.length + ' of the death-watch answer it.'], 260); yield 40;
    for (var i = 0; i < cs.length && !B.over(); i++) {
      var w = cs[i], at = legMelee(w); if (!G.standing(w) || !at) continue;
      var t = B.units.filter(function (x) { return G.hostile(w, x) && G.standing(x) && !x.object; }).sort(function (p, q) { return G.dist(w, p) - G.dist(w, q); })[0]; if (!t) break;
      w.reaction = 0;
      var reach = G.reachOf(w, at.reach), half = Math.floor((w.speed || 30) / 2);
      if (G.dist(w, t) > reach) {
        var t0 = w.turn; w.turn = { move: half, action: 0, bonus: 0, disengaged: false }; // (outside its own turn: a move of its own for the call, its turn's left as it was)
        try { var rm = G.reach(w, half), e = AI.approach(w, t, rm, reach), path = e && G.path(rm, e.x, e.y); if (path && path.length) yield* B.moveAlong(w, path, { spend: true }); } finally { w.turn = t0; }
      }
      if (G.standing(w) && G.standing(t) && G.dist(w, t) <= reach) { yield* B.attack(w, t, at); w.anim = 'idle'; }
    }
    L.anim = 'idle';
  }
  function* legAsk(B, L) {
    var picks = [], opts = [];
    (L.legendary.acts || []).forEach(function (a) { if ((a.cost || 1) > L.legLeft) return; legTargets(B, L, a).forEach(function (t) { picks.push({ act: a, t: t }); opts.push({ label: a.name.toUpperCase() + (t ? ': ' + Nm(B, t).toUpperCase() + ' (' + G.dist(L, t) + ' FT)' : '') + ((a.cost || 1) > 1 ? ' -- ' + a.cost : ''), value: picks.length }); }); });
    if (!picks.length) return null;
    opts.push({ label: 'NOT NOW', value: 0 }); opts.push({ label: 'NONE THIS ROUND', value: -1 });
    var v = yield { prompt: { who: L, title: L.name + ': A LEGENDARY ACTION?', lines: [L.legLeft + ' left this round, at the end of another\'s turn: one now, or keep them.'], opts: opts } };
    if (v === -1) { L.legSkip = B.round; return null; }
    return v > 0 ? picks[v - 1] : null;
  }
  function legPick(B, L) {
    var best = null;
    (L.legendary.acts || []).forEach(function (a) {
      var c = a.cost || 1, t = null, v = 0; if (c > L.legLeft) return;
      if (a.atk && legAtk(L, a)) {
        var at = legAtk(L, a), rng = at.ranged ? at.range[1] : G.reachOf(L, at.reach);
        t = B.units.filter(function (w) { return G.hostile(L, w) && G.standing(w) && !w.object && (!at.needsHeld || (L.holding || []).indexOf(w) >= 0) && (at.ranged ? G.range : G.dist)(L, w) <= rng && M.sees(B, L, w) && (!at.ranged || G.los(L, w).clear) && !RU.charmedBy(L, w); }).sort(function (p, q) { return p.hp - q.hp; })[0]; // (a blow that needs its hold -- the vampire's legendary Bite, SRD 5.1 "one creature that is grappled by the vampire, incapacitated, or restrained", read by battle.js as its grip -- only at one it holds: battle.js refused the rest, "not in its grip: nothing", the legendary action spent. 12-19, the seat ai-1219, found by vampire1209 8)
        if (t) v = 2;
      } else if (a.detect) { if (B.units.some(function (w) { return G.hostile(L, w) && G.standing(w) && w.conds.hidden; })) v = 1; }
      else if (a.drain) { t = B.units.filter(function (w) { return G.standing(w) && w.conds.charmed && w.conds.charmed.by === L.id; })[0]; if (t) v = 3 * c; }
      else if (a.cast) { t = legCastTargets(B, L, a).sort(function (p, q) { return p.hp - q.hp; })[0]; if (t) v = 1.8; } // (a cantrip a shade under a blow in reach: the staff first when it can)
      else if (a.call) { var n = legCallers(B, L, a).length; if (n >= 2) v = 1.5 * n; } // (worth its two when three or more answer it)
      else if (a.scourge) { v = 2 * legScourge(B, L); }
      if (v > 0 && (!best || v / c > best.v / best.c)) best = { act: a, t: t, v: v, c: c };
    });
    return best;
  }
  function* legDo(B, L, p) {
    var a = p.act;
    if (a.atk) { yield* B.attack(L, p.t, legAtk(L, a)); L.anim = 'idle'; return; }
    if (a.detect) { var a0 = L.turn ? L.turn.action : 0; yield* B.search(L); if (L.turn) L.turn.action = a0; return; }
    if (a.cast) { var ca = L.turn ? L.turn.action : 0, cb = L.turn ? L.turn.bonus : 0; yield* M.cast(B, L, a.cast, 0, p.t); if (L.turn) { L.turn.action = ca; L.turn.bonus = cb; } L.anim = 'idle'; return; }
    if (a.scourge) { // (its own turn's action, bonus action and slots as they were)
      var t1 = L.turn, sl = (L.slots || []).slice(); L.turn = Object.assign({}, t1); L.slots = sl.map(function (n, i) { return i === a.scourge - 1 ? n + 1 : n; });
      try { yield* M.cast(B, L, 'deathhandsscourge', a.scourge, L); } finally { L.turn = t1; L.slots = sl; } L.anim = 'idle'; return;
    }
    if (a.call) { yield* legCall(B, L, a); return; }
    if (a.drain) {
      var r = D.roll(a.drain.dice), was = p.t.hp; B.hurt(p.t, r.total, a.drain.type || 'psychic', { magic: true }); var took = Math.max(0, was - p.t.hp), back = took ? B.heal(L, took) : 0;
      B.card(['{r}' + Nm(B, L) + '{/} drains ' + Nm(B, p.t) + ': ' + a.drain.dice + ' = ' + r.total + ' ' + (a.drain.type || 'psychic') + (back ? ', and it heals ' + back : '')], 240);
      FX.ring(p.t, 'violet', 24); yield 30;
    }
  }
  var saveLR = RU.save;
  RU.save = function (u, ab, dc, adv0, against) {
    var r = saveLR.apply(this, arguments);
    if (r && !r.ok && !r.careful && u && u.legendaryResist && (u.legResUsed || 0) < u.legendaryResist && u.side === 'foe' && !u.dominated && against !== 'concentration' && D.battle) {
      u.legResUsed = (u.legResUsed || 0) + 1; r.ok = true; r.legendary = u.legendaryResist - u.legResUsed;
    }
    return r;
  };

  // ------------------------------------------------------------------ A BREATH (SRD 5.1, "Recharge 5-6" -- the winter wolf's Cold Breath, the gorgon's Petrifying Breath, a dragon's; the
  // grid's rules, 10-08, Griz: "yes" -- one rule any sheet's `breath` reads, where each breath had been a creature's own code): `breath: { name, shape: 'cone' | 'line', ft, ab, dc,
  // dice, type, stone, recharge }` -- its action; each creature in the area (magic.js M.area, from its own square) saves: the damage, half on a save (Evasion as ever), or with
  // `stone` the stone begun (M.stoneBegin). Spent, it comes back on a d6 of `recharge` or more at the start of its turns. The AI breathes when it catches two of its foes and none of
  // its friends, or one with nobody in its reach. `notHolding`: none while it has a creature grappled (the ankheg's Acid Spray, SRD 5.1 "if it has no creature grappled";
  // the monster cutter seat's third run, 10-22, the lane's §36: a foe's hold is its `holding`, battle.js attack)
  M.breathHeld = function (u) { return !!(u.breath && u.breath.notHolding) && (u.holding || []).some(function (w) { return w && !w.dead && w.hp > 0 && w.conds && w.conds.restrained && w.conds.restrained.by === u.id; }); };
  M.breathAim = function (B, u) {
    var br = u.breath, best = null;
    B.units.forEach(function (w) {
      if (!G.hostile(u, w) || !G.standing(w) || w.object || G.dist(u, w) > br.ft + 5) return;
      var gB = { shape: br.shape || 'cone', len: br.ft }, zB = M.aimAt(w, gB), sq = M.area(u, gB, w.x, w.y, zB), foes = 0, friends = 0; // (aimed at its body's height -- one in the air too: areas by height, 10-15)
      B.units.forEach(function (x) { if (x === u || !G.standing(x) || x.object || !G.inArea(x, sq)) return; if (G.hostile(u, x)) foes++; else friends++; });
      if (foes && (!best || foes - 2 * friends > best.foes - 2 * best.friends)) best = { x: w.x, y: w.y, z: zB, foes: foes, friends: friends };
    });
    return best;
  };
  M.breathe = function* (B, u, aim) {
    var br = u.breath, sq = M.area(u, { shape: br.shape || 'cone', len: br.ft }, aim.x, aim.y, aim.z), ab = br.ab || 'dex';
    var ramp = br.stone ? 'stone' : br.type === 'cold' || br.type === 'lightning' ? 'glow' : br.type === 'poison' || br.type === 'acid' ? 'moss' : br.type === 'thunder' ? 'silver' : 'fire';
    if (u.turn) u.turn.action = 0; u.breathSpent = true; u.anim = D.spr && D.spr.anim(u.sheet, 'breath') ? 'breath' : 'attack'; u.animT = B.t; // (a sheet's own breath row: the winter wolf's Cold Breath, 10-22)
    var caught = B.units.filter(function (w) { return w !== u && G.present(w) && (w.hp > 0 || w.regenDown) && !w.object && G.inArea(w, sq); });
    FX.bloom(u.x, u.y, sq, ramp); D.sfx('crit'); yield { fx: 1 };
    var dmg = br.dice ? D.roll(br.dice) : null, lines = ['{r}' + Nm(B, u) + '{/}: ' + (br.name || 'its breath').toUpperCase() + '  ' + (br.ft + '-ft ' + (br.shape || 'cone')) + '  ' + ab.toUpperCase() + ' DC ' + br.dc + (dmg ? '  ' + br.dice + ' = ' + dmg.total + ' ' + br.type : '')];
    caught.forEach(function (w) {
      var sv = RU.save(w, ab, br.dc, false, br.stone ? 'petrified' : null, dmg ? dmg.total : undefined), ev = ab === 'dex' && RU.evasion(w);
      if (br.stone) { lines.push('  ' + Nm(B, w) + ': ' + RU.saveText(sv) + '  ' + (sv.ok ? '{n}holds{/}' : '{o}begins to turn to stone{/}')); if (!sv.ok) M.stoneBegin(B, w, { dc: br.dc, by: u.id }); return; }
      var n = sv.ok ? (ev ? 0 : Math.floor(dmg.total / 2)) : (ev ? Math.floor(dmg.total / 2) : dmg.total);
      lines.push('  ' + Nm(B, w) + ': ' + RU.saveText(sv) + '  ' + (sv.ok ? 'half' : 'full') + (ev ? ' (evasion)' : '') + ' -> ' + n);
      if (n > 0) B.hurt(w, n, br.type);
    });
    if (!caught.length) lines.push('  {g}it catches no one{/}');
    B.card(lines.slice(0, 8), 360); yield 30; u.anim = 'idle'; u.animT = B.t;
  };
  var turnBr = TR.turn;
  TR.turn = function* (B, u) {
    if (u.breath && !u.breathSpent && !M.breathHeld(u) && u.side === 'foe' && RU.canAct(u) && u.turn && u.turn.action) {
      var aim = M.breathAim(B, u), inReach = B.units.some(function (w) { return G.hostile(u, w) && G.standing(w) && G.dist(u, w) <= G.reachOf(u); });
      // (from where it stands, or from a square its move reaches where the breath would catch two and none of its own: it walks there first)
      if (!(aim && !aim.friends && aim.foes >= 2) && u.turn.move > 0 && !u.conds.restrained) {
        var rmB = G.reach(u, u.turn.move), x0 = u.x, y0 = u.y, bestB = null;
        Object.keys(rmB).forEach(function (k) {
          var e = rmB[k]; if (!e.stand || (e.x === x0 && e.y === y0)) return;
          u.x = e.x; u.y = e.y; var a2 = M.breathAim(B, u); u.x = x0; u.y = y0;
          if (a2 && !a2.friends && a2.foes >= 2 && (!bestB || a2.foes > bestB.a.foes || (a2.foes === bestB.a.foes && e.cost < bestB.e.cost))) bestB = { e: e, a: a2 };
        });
        if (bestB) { yield* B.moveAlong(u, G.path(rmB, bestB.e.x, bestB.e.y), { spend: true, toBreathe: true }); if (u.dead || u.hp <= 0 || !RU.canAct(u)) return true; aim = M.breathAim(B, u); }
      }
      if (aim && !aim.friends && (aim.foes >= 2 || !inReach)) yield* M.breathe(B, u, aim);
    }
    return yield* turnBr.apply(this, arguments);
  };
  // ------------------------------------------------------------------ THE SHIFT (11-14, the hyena-stirge seat, on the lanes desk's relay of Griz's "Lean: do both
  // together"; his 11-11 ruling 3, "leans are solid": a story fight opens with the priest, who shifts to the hybrid as his first action). One standing as the man
  // (a `shift` on its block, not yet `u.shifted`: data/foes.js werewolfpriest) spends the first action it can take on the SRD's Shapechanger action: its sheet's `shift`
  // row plays, and it is the block `shift.to` names from then on -- its AC, its attacks and their routine, its form. Its hit points, conditions and square stay
  // (the SRD: "Its statistics, other than its AC, are the same in each form"). THE SEAT'S CALLS, standing for his overrule: the shift ends his turn (its action
  // spent, his move unused); one who cannot act that turn shifts on the next he can
  TR.shiftNow = function* (B, u) {
    var d = sh(u), to = d.shift && D.FOES[d.shift.to];
    if (!to || u.shifted) return false;
    var ac0 = RU.ac(u), was = Object.keys(u.attacks || {}).map(function (k) { return u.attacks[k].name; }).join(' and ');
    B.focus(u); u.anim = 'shift'; u.animT = B.t; u.shiftT = B.t; D.sfx('magic');
    B.card(['{r}' + Nm(B, u) + '\'s back bows. The robe splits.{/}  {g}(the Shapechanger action){/}'], 240);
    yield Math.max(40, D.spr.duration(u.sheet, d.shift.row || 'shift') || 60);
    u.baseAC = to.ac; u.attacks = JSON.parse(JSON.stringify(to.attacks || {}));
    u.multi = Array.isArray(to.multi) ? to.multi.slice() : to.multi; u.shifted = true; u.anim = 'idle'; u.animT = B.t;
    if (u.turn) u.turn.action = 0;
    var now = Object.keys(u.attacks).map(function (k) { return u.attacks[k].name; }).join(' and ');
    B.card(['{r}' + Nm(B, u) + ' stands up a head taller, the wolf in him out.{/}', '{g}AC ' + ac0 + ' to ' + RU.ac(u) + '; ' + was + ' put down for ' + now + '.{/}'], 300);
    B.cache = null; yield 30;
    return true;
  };
  var turnSh = TR.turn;
  TR.turn = function* (B, u) {
    if (sh(u).shift && !u.shifted && u.side === 'foe' && u.hp > 0 && RU.canAct(u) && u.turn && u.turn.action) return yield* TR.shiftNow(B, u);
    return yield* turnSh.apply(this, arguments);
  };
  // ------------------------------------------------------------------ ABSORPTION (11-14, the hyena-stirge seat: the shambling mound's Lightning Absorption, SRD 5.1:
  // "Whenever the shambling mound is subjected to lightning damage, it takes no damage and regains a number of hit points equal to the lightning damage dealt").
  // A block's `absorb` names the types; js/battle.js hurt asks here first and takes no damage when this says so. Its sheet's `charged` row plays
  TR.absorbs = function (B, u, n, type) {
    var ab = sh(u).absorb;
    if (!ab || ab.indexOf(type) < 0 || u.dead || u.hp <= 0) return false;
    var was = u.hp; u.hp = Math.min(u.maxhp, u.hp + n);
    if (D.spr && D.spr.anim(u.sheet, 'charged')) { u.anim = 'charged'; u.animT = B.t; }
    FX.float('+' + (u.hp - was), u, D.PAL.ramps.green ? D.PAL.ramps.green[4] : undefined); D.sfx('magic');
    B.card(['{r}' + Nm(B, u) + '{/} drinks the ' + type + ': {n}' + n + ' damage heals it instead{/} (' + was + ' to ' + u.hp + ' of ' + u.maxhp + ').  {g}(' + (u.absorbWord || 'Lightning Absorption') + '){/}'], 220);
    return true;
  };
  // the turn's start: the legendary actions back; a spent breath's recharge rolled
  var startLB = RU.startTurn;
  RU.startTurn = function (u) {
    startLB.apply(this, arguments);
    if (u.legendary) u.legLeft = u.legendary.n || 3;
    if (u.breath && u.breathSpent && !u.dead && u.hp > 0) { var rc = D.d(6), back = rc >= (u.breath.recharge || 5); if (back) u.breathSpent = false; if (D.battle) D.battle.card(['{g}' + Nm(D.battle, u) + ': ' + (u.breath.name || 'its breath') + (back ? ' is back' : ' not yet') + ' (d6 ' + rc + ', ' + (u.breath.recharge || 5) + '-6){/}'], 160); }
  };
  // a breath's DEX saves take the cover between the breather and each one caught (11-20 -- js/rules.js RU.save, SRD 5.1 Cover; his "granted shield-wall cover works like
  // standard cover with regard to dex saves", for all cover on the lanes desk's reading): the breather is the point of origin of its cone or line
  var breathe0 = M.breathe;
  M.breathe = function* (B, u) { var k = B.saveFrom; B.saveFrom = { src: u }; try { return yield* breathe0.apply(this, arguments); } finally { B.saveFrom = k; } };
})();
