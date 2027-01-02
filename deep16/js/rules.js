/* DEEP16 — the rules slice (SRD 5.1): the action economy's bookkeeping, advantage and disadvantage and why, cover,
   saves (with Lymen's Aura of Protection), damage (crits double the dice; Great Weapon Fighting rerolls 1s and 2s).
   The heroes' numbers come from the 8-bit game's own rules.js (js/save.js); this layer is the grid's. */
'use strict';
(function () {
  var D = window.D16, G = D.grid;
  var RU = D.rules = {};

  RU.canAct = function (u) { return !u.dead && u.hp > 0 && !u.ethereal && !u.conds.paralyzed && !u.conds.asleep && !u.conds.stunned && !u.conds.surprised && !u.conds.incapacitated && !u.conds.petrified; };
  // AC: armour, Shield, Shield of Faith; and the class NPCs' spells (09-28, js/grimoire.js): Barkskin's floor of 16, Haste's +2,
  // Slow's -2, Warding Bond's +1
  RU.ac = function (u, by) { // (by: the attacker, where the caller has one -- a wall's +2 is its front's, js/features.js F.wallFronts, 11-26)
    var c = u.conds, ac = (u.baseAC || u.ac) - (c.shieldPinned ? 2 : 0); // (the Drillyard's PIN THE SHIELD: a shield's +2 off, js/features.js -- 10-30)
    if (c.barkskin) ac = Math.max(ac, 16);
    if (c.pelt && c.pelt.parts.indexOf('hide') >= 0 && u.hp > 0) ac = Math.max(ac, 13 + D.mod(u.abil.wis) + (D.features && D.features.bearsShield && D.features.bearsShield(u) ? 2 : 0)); // (the Pelt's HIDE, ours: 13 + WIS at the least -- js/features.js, 10-30)
    var ward = D.battle && D.battle.doorWardOn && u.side === 'party' && u.hp > 0 ? 3 : 0; // the Door-Shield protects the party (battle.js doorWard)
    var wallAC = c.wall && D.features && D.features.joined && D.features.joined(u) && (!by || !D.features.wallFronts || D.features.wallFronts(u, by)) ? 2 : 0; // (Soldiering's shield wall, joined: +2 -- js/features.js, 11-20; against one ahead of the line only, 11-26)
    return ac + (c.shield ? 5 : 0) + (c.shieldOfFaith ? 2 : 0) + (c.hasted ? 2 : 0) - (c.slowed ? 2 : 0) + (c.wardingBond ? 1 : 0) + ward + wallAC;
  };
  // a condition it cannot be given (the 8-bit sheet's condImmune, carried by battle.js makeFoe; review 09-28 #9)
  // (by: the one laying it, where the caller knows -- Nature's Ward, the druid's 10: no elemental or fey charms or frightens it)
  // (Protection from Evil and Good, SRD 5.1: "The target also can't be charmed, frightened, or possessed by them" -- the six types; 10-03, it gave the disadvantage only)
  var OTHERWORLD = /^(aberration|celestial|elemental|fey|fiend|undead)$/, FEAR_CHARM = /^(charmed|hypnotized|frightened|feared|possessed)$/;
  RU.immuneTo = function (u, cond, by) { return !!(u && ((u.condImmune && (u.condImmune.all || (u.condImmune.indexOf && u.condImmune.indexOf(cond) >= 0))) || /* (condImmune { all: true }: a thing, the Edifice's skylight -- a giant's rock that knocks prone threw on it, 10-05 bench) */ (u.natureWard && by && /^(elemental|fey)$/.test(by.type) && /^(charmed|hypnotized|frightened|feared)$/.test(cond)) || (u.conds && u.conds.freeMove && /restrained|paralyzed|grappled/.test(cond))
    || (u.conds && u.conds.pfeg && by && OTHERWORLD.test(by.type || '') && FEAR_CHARM.test(cond))
    || (u.conds && u.conds.heroism && /^(frightened|feared)$/.test(cond)) // (Heroism, SRD 5.1: "immune to being frightened" -- every fear's source asks it; js/magic.js ends the one already on)
    || (u.conds && u.conds.raging && u.subclass === 'Path of the Berserker' && u.lvl >= 6 && /^(charmed|hypnotized|frightened|feared)$/.test(cond)) // (Mindless Rage, the Berserker's 6: js/features.js F.mindless suspends what it had)
    || (/^(charmed|hypnotized)$/.test(cond) && G.units && RU.inAura(u, 'devotion'))
    || (u.conds && u.conds.petrified && /^(poisoned|diseased)$/.test(cond))
    || (cond === 'diseased' && u.cls === 'paladin' && u.lvl >= 3))); }; // (Divine Health, SRD 5.1, the paladin's 3: "immune to disease" -- Contagion, js/grimoire.js; the grid's rules §2d, 10-08) // (petrified, SRD 5.1: "immune to poison and disease" -- js/grimoire.js M.petrify) // (Freedom of Movement: js/grimoire.js; Aura of Devotion: RU.auraOf below)

  // Evasion (SRD 5.1: the rogue's 7, the monk's 7): a DEX save for half -- none on a success, half on a failure; not while incapacitated
  // (the one test for the spells' saves, the breath weapons', the bolts': js/magic.js, js/grimoire.js, js/battle.js, js/ai.js)
  // charmed (SRD 5.1): it cannot attack its charmer or target it with harmful abilities or magical effects -- the AI's lists (ai.js heroes)
  // and the player's hands alike (RULED 09-30, Griz: "yes": battle.js canHit and the attack, magic.js targetOK, the opportunity attack)
  RU.charmedBy = function (u, w) { var c = u && w && u.conds && u.conds.charmed; return !!(c && c.by === w.id); };
  RU.evasion = function (u) {
    if (!u || !(u.evasion || ((u.cls === 'rogue' || u.cls === 'monk') && u.lvl >= 7)) || u.hp <= 0 || u.dead) return false; // (u.evasion: a stat block's -- the assassin's, SRD 5.1; 10-02)
    var c = u.conds || {};
    return !(c.paralyzed || c.asleep || c.stunned || c.incapacitated || c.petrified);
  };
  // Countercharm (the bard's 6): until the end of his next turn, he and the friends within 30 ft who can hear him have advantage on saves
  // against being frightened or charmed -- js/features.js F.countercharm lays it on the bard; he must be able to act
  RU.countercharmed = function (u) {
    return !!(u && G.units && G.units.some(function (b) { return b.cls === 'bard' && b.side === u.side && b.conds && b.conds.countercharm && G.standing(b) && RU.canAct(b) && (b === u || G.dist(b, u) <= 30); }));
  };
  var FRIGHT_CHARM = /^(frightened|feared|charmed|hypnotized)$/;

  // EXHAUSTION (SRD 5.1, the condition's six levels; the grid's rules §2.7, 10-08, the lanes window's order -- the rules before what lays them): 1 disadvantage on ability
  // checks (RU.checkEdges), 2 speed halved (RU.speedNow), 3 disadvantage on attack rolls and saving throws (RU.edges, RU.save), 4 hit point maximum halved, 5 speed 0, 6 death;
  // each level with every one below it. Laid by the Berserker's Frenzy as the rage ends (js/features.js F.rageCond); a long rest takes one level away -- the grid carries no
  // condition from one fight to the next (the climb's camp starts every hero clean: climb.js CL.rested), so here it lasts the fight
  RU.EXHAUSTION = ['', 'disadvantage on ability checks', 'and its speed halved', 'and disadvantage on attacks and saves', 'and its hit point maximum halved', 'and its speed 0', 'dead'];
  RU.exhaustion = function (u) { return (u && u.conds && u.conds.exhaustion && u.conds.exhaustion.n) || 0; };
  RU.speedNow = function (u) { var x = RU.exhaustion(u), s = u.walkSpeed != null && !(G.winged && G.winged(u)) ? u.walkSpeed : u.speed; if (u.conds && u.conds.stride) s = Math.max(0, s - 10); if (u.conds && u.conds.pelt && u.conds.pelt.parts.indexOf('haunches') >= 0) s += 10; /* (the Pelt's HAUNCHES, 10-30) */ /* (the Drillyard's BREAK STRIDE, 10-30) */ if (u.conds && u.conds.grappled) return 0; if ((u.grappling || u.clawing) && D.Battle && D.Battle.dragHalves(u)) s = Math.floor(s / 2); return x >= 5 ? 0 : x >= 2 ? Math.floor(s / 2) : s; }; // (a hero's grapple, 10-15: the held one's speed 0, SRD 5.1's grappled; the one dragging it at half, unless it is two sizes smaller -- battle.js grapple) // (`walkSpeed`: one whose speed is its flying speed walks slower when it cannot fly -- prone, held: the Fly spell's, the giant bat's; Griz, 10-08, "1 yes")
  RU.exhaust = function (B, u, n, why) {
    if (!u || u.dead || RU.immuneTo(u, 'exhaustion')) return 0;
    var was = RU.exhaustion(u), now = Math.min(6, was + (n || 1)), nm = B && B.theOf ? B.theOf(u, true) : u.name;
    if (now === was) return 0;
    u.conds.exhaustion = { n: now };
    if (now >= 4 && was < 4) { u.exhaustCut = Math.floor(u.maxhp / 2); u.maxhp -= u.exhaustCut; if (u.hp > u.maxhp) u.hp = u.maxhp; }
    if (B) B.card(['{o}' + nm + ' is exhausted, level ' + now + (why ? ' (' + why + ')' : '') + '.{/}  {g}(' + RU.EXHAUSTION.slice(1, now + 1).join(', ') + '){/}'], 260);
    // (the sixth level: dead for good, and in a game being played the game is over on its own line -- battle.js lostForGood, 11-13; before, dead for the fight and the fight went on)
    if (now >= 6 && B && B.lostForGood && u.side === 'party' && !u.summon && !u.familiar && !u.ally && !u.object) B.lostForGood(u, u.name + ' died of exhaustion.');
    else if (now >= 6) { u.hp = 0; u.dead = true; u.ko = true; u.deadT = B ? B.t : 0; u.anim = 'hurt'; u.animT = B ? B.t : 0; if (u.conc && D.magic) D.magic.endConc(B, u, 'dead'); }
    return now - was;
  };
  // THE FEAR SCALE (10-08, Griz, the GreyFang window: "No fear scale currently exists in the game, check SRD, there's frightened and then more severe versions / panicked might
  // be the top"): the d20 SRD's ladder -- fear effects are cumulative, a shaken one shaken again is frightened, a frightened one made afraid again is panicked -- read through SRD
  // 5.1's own words where it has them. 1 SHAKEN (the d20 SRD's: -2 on attack rolls, saving throws and ability checks; 5.1 has no such step), 2 FRIGHTENED (5.1's condition,
  // conds.frightened: disadvantage on attacks and checks, never a step nearer the one it fears), 3 PANICKED (5.1's own word, Eyebite's: frightened, and the Dash away on each of its
  // turns -- conds.feared, M.mustFlee). Each level with every one below it, as exhaustion's: the -2 rides all three. conds.fearScale { n, by, dc }: laid a level at a time
  // (RU.fearUp: the mirror hyenas' laugh, js/traits.js); the frightened and feared it lays are marked `scale` and are its own to take back; a WIS save at the end of each of its
  // turns takes a level away (js/traits.js afterTurn -- the seat's call: 5.1's way out of a fear is a Wisdom save)
  RU.FEAR = ['', 'shaken', 'frightened', 'panicked'];
  RU.fearLvl = function (u) { return (u && u.conds && u.conds.fearScale && u.conds.fearScale.n) || 0; };
  RU.shaken = function (u) { return RU.fearLvl(u) >= 1 && !RU.immuneTo(u, 'frightened') ? 2 : 0; }; // (proof against fear for now -- Mindless Rage -- the scale lies still under it)
  RU.fearSet = function (u, n, by, dc) {
    var c = u.conds, fs = c.fearScale;
    n = Math.max(0, Math.min(3, n));
    if (!n) { delete c.fearScale; } else c.fearScale = { n: n, by: by != null ? by : fs && fs.by, dc: dc != null ? dc : fs && fs.dc };
    var src = c.fearScale && c.fearScale.by;
    if (RU.immuneTo(u, 'frightened')) n = Math.min(n, 1); // (raging: nothing laid, the level kept for after)
    if (n >= 2 && (!c.frightened || c.frightened.scale)) c.frightened = { by: src, scale: true }; else if (n < 2 && c.frightened && c.frightened.scale) delete c.frightened;
    if (n >= 3 && (!c.feared || c.feared.scale)) c.feared = { by: src, scale: true }; else if (n < 3 && c.feared && c.feared.scale) delete c.feared;
    return n;
  };
  RU.fearUp = function (u, by, dc) { return RU.fearSet(u, RU.fearLvl(u) + 1, by, dc); };
  // can it get up off the floor (SRD 5.1: not with a speed of 0 -- paralyzed, stunned, asleep, restrained (a grapple is one here), incapacitated; not while
  // it laughs or dances): the turn's start asks (below), and so does a walk begun prone (grid.js G.reach)
  RU.canRise = function (u) { var c = u.conds || {}; return !(c.laughing || c.dancing || c.paralyzed || c.stunned || c.asleep || c.restrained || c.incapacitated || c.petrified || RU.speedNow(u) === 0); };
  // up off the floor in the middle of a turn -- knocked flat on the way by an opportunity attack, or flat when it sets off (10-03, the stream: Vivian ran
  // on 20 ft lying down): standing "costs an amount of movement equal to half your speed" (SRD 5.1), paid from the walk if the walk has it; else it crawls (grid.js)
  // what standing costs it: half its speed (SRD 5.1), or 5 ft for a ranger of the Grey Road (PIT-WISE, 3; ours, 10-08 -- js/features.js, the
  // Grey Road). grid.js G.reach, ai.js and battle.js ask it too
  RU.riseCost = function (u) { return (u.subclass === 'the Grey Road' && u.lvl >= 3) || RU.hardGround(u) || (u.conds && u.conds.pelt && u.conds.pelt.parts.indexOf('haunches') >= 0) ? Math.min(5, Math.floor(RU.speedNow(u) / 2)) : Math.floor(RU.speedNow(u) / 2); };
  // the Threshing Floor's Hard Ground (a fighter of ours at 3, 10-30 -- js/rules.js R.SUBCLASSES.fighter; Barley's road, "He went down once against Cutter on fight night and got
  // back up"): prone is no trouble -- its own melee blows from the ground at no disadvantage, no advantage for one beside it, and up for 5 ft (RU.riseCost)
  RU.hardGround = function (u) { return !!u && u.subclass === 'the Threshing Floor' && u.cls === 'fighter' && u.lvl >= 3; };
  // the word for the 5-ft rise, by what gives it (11-10, his record of 11-09, his list RULED "fix": "pit-wise", the Grey Road's, was printed for the Pelt's HAUNCHES)
  RU.riseWhy = function (u) { return u.subclass === 'the Grey Road' && u.lvl >= 3 ? 'pit-wise' : RU.hardGround(u) ? 'hard ground' : u.conds && u.conds.pelt && u.conds.pelt.parts.indexOf('haunches') >= 0 ? 'the haunches' : 'quick'; };
  RU.rise = function (B, u) {
    var half = RU.riseCost(u);
    if (!u.conds.prone || u.hp <= 0 || !RU.canRise(u) || !u.turn || u.turn.move < half) return false;
    delete u.conds.prone; u.turn.move -= half;
    if (B) B.card(['{g}' + u.name + ' gets up (' + (half < Math.floor(RU.speedNow(u) / 2) ? half + ' ft of the move: ' + RU.riseWhy(u) : 'half the move') + ').{/}'], 200);
    return true;
  };
  // the turn's economy: MOVE (ft left), ACTION, BONUS, REACTION (the reaction comes back at the start of your own turn)
  RU.startTurn = function (u) {
    if (u.conds.stride) { if (u.conds.stride.seen) delete u.conds.stride; else u.conds.stride.seen = true; } // (BREAK STRIDE: through its next turn, gone before the one after -- before the move is reckoned below)
    u.turn = { move: RU.speedNow(u), action: 1, bonus: 1, attacksLeft: 0, attackAction: false, sneakUsed: false, disengaged: false, spellAction: null, bonusSpell: false, moved: 0, freeObj: false, climbLeft: u.climbs || 0 }; // (climbLeft: the feet of face a climb speed may take this turn -- grid.js G.stepCost, battle.js moveAlong, 10-04 night) // (freeObj: the turn's one free hand on an object -- a torch dropped, put out or taken up)
    u.reaction = 1;
    // the roper's tendrils cut or broken (battle.js tendrilGone, u.tendrilsLost): back at its turn, free, every one -- SRD 5.1, "can extrude a replacement tendril on its next turn"
    // (RULED 10-02, Griz: "go with SRD for combat"; the seat had read the extruding as its action, so a party that cut them all saw it walk in -- by the SRD it never has to)
    if (u.tendrilsLost) { u.tendrilsLost = 0; if (D.battle) D.battle.card(['{g}The ' + u.name + ' extrudes new tendrils.{/}'], 200); }
    // Ready (SRD 5.1: "lets you act using your reaction before the start of your next turn"): a readied strike not sprung by now is let go; a readied spell's held magic
    // dissipates with it -- the concentration it took, and the slot (battle.js exec 'ready', readyHook; 10-02)
    if (u.ready) { var rd0 = u.ready; delete u.ready; if (rd0.what === 'spell') { if (u.conc && u.conc.id === 'ready') delete u.conc; if (D.battle) D.battle.card(['{g}' + u.name + '\'s readied ' + rd0.name + ' dissipates: the moment passed.{/}'], 200); } } // (a weapon lowered says nothing: the ring offers READY again, and a hero waiting on a burrower readies every turn)
    delete u.conds.dodge;
    if (D.battle && D.battle.doorWardOn === u) D.battle.doorWardOn = null; // (the Door-Shield's +3 lasts till its bearer's turn)
    u.acted = true; // it has had a turn (the Cutthroat's Stab Debut reads it: battle.js stabDebut)
    // the Threshing Floor's Up Off the Floor (ours, 10-30): once a long rest (feats.upOff, classes.js NPC.sheet), one dropped to 0 and not killed rises at the start of its
    // turn -- its fighter level + CON in HP, on its feet at no cost, its first attack this turn at advantage (conds.upAdv: battle.js spends it on the attack, the next turn ends it)
    delete u.conds.upAdv; delete u.conds.heldGround; delete u.conds.wideSwing; delete u.conds.wideMiss; // (Follow-Through's WIDE SWING: this turn's only -- js/features.js) // (the Drillyard's HOLD GROUND: held till its own turn -- js/features.js)
    if (u.hp <= 0 && !u.dead && !u.slain && RU.hardGround(u) && u.feats && u.feats.upOff > 0 && !u.conds.petrified) {
      u.feats.upOff--; u.hp = Math.min(u.maxhp, Math.max(1, u.lvl + D.mod(u.abil.con))); u.ko = false; u.anim = 'idle'; delete u.conds.prone; u.conds.upAdv = true;
      if (D.battle) D.battle.card(['{y}' + u.name + '{/} gets up off the floor: {n}' + u.hp + ' HP{/}  {g}(the Threshing Floor: once a long rest; the first blow at advantage){/}'], 260);
    }
    delete u.conds.displaceOff; // a Cloak of Displacement works again from the wearer's own turn
    // up off the floor: half its speed (09-27, prone) -- not while it laughs (SRD 5.1 Hideous Laughter: "unable to stand up for the duration"),
    // nor with no speed to pay it with (SRD 5.1: you can't stand up if your speed is 0; Griz, 09-30: "getting up from prone is supposed to
    // cost movement"): paralyzed, stunned, asleep, restrained (a grapple is one here), or incapacitated (magic.js startTurn: no move)
    var noMove = !RU.canRise(u); /* (dancing: "must use all its movement to dance" -- none to stand with; a runner found it standing free, 10-01b) */
    if (u.conds.prone && u.hp > 0 && !noMove) { var rcU = RU.riseCost(u), hfU = Math.floor(RU.speedNow(u) / 2); delete u.conds.prone; u.turn.move = rcU < hfU ? RU.speedNow(u) - rcU : hfU; if (D.battle) D.battle.card(['{g}' + u.name + ' gets up (' + (rcU < hfU ? rcU + ' ft of the move' : 'half the move') + ').{/}'], 200); } // (RU.riseCost: 5 ft for the Grey Road and the Threshing Floor, here as on a walk -- 10-30)
    delete u.conds.shield;
    // (the Drillyard's plays, 10-30 -- js/features.js: CALL THE MARK and PIN THE SHIELD last till the fighter's next turn; BREAK STRIDE through the one struck's next turn)
    D.grid.units.forEach(function (w) { if (w.conds.calledMark && w.conds.calledMark.by === u.id) delete w.conds.calledMark; if (w.conds.shieldPinned && w.conds.shieldPinned.by === u.id) delete w.conds.shieldPinned; });
    D.grid.units.forEach(function (w) { if (w.conds.helped && w.conds.helped.by === u.id) delete w.conds.helped; if (w.conds.helpedCheck && w.conds.helpedCheck.by === u.id) delete w.conds.helpedCheck; }); // (a Help on a friend's check, unspent, lapses at the helper's turn: SRD 5.1)
    // Sacred Weapon lasts a minute: ten of his turns (and goes out if he fell)
    if (u.conds.sacred && (u.hp <= 0 || --u.conds.sacred.rounds <= 0)) { delete u.conds.sacred; if (D.battle) D.battle.card(['{g}' + u.name + '\'s blade goes back to steel: Sacred Weapon ends.{/}']); }
    if (D.magic) D.magic.startTurn(D.battle, u);
    // Reckless on a sheet (Talmok, the berserker -- SRD 5.1 Berserker: "At the start of its turn, the berserker can gain advantage on all melee weapon attack rolls during that turn, but attack
    // rolls against it have advantage until the start of its next turn"): taken here, at its own turn's start and AFTER the clocks above have struck the last turn's, as a condition -- the
    // class barbarian's conds.reckless, which rules.js edges reads on both sides, and the next turn's start takes off (M.tick). Till 11-03 the sheet's flag itself was the edge, so
    // Barley swung at the Talmok with advantage in round 1, before he had acted. A creature that takes no turn (caught unaware, held, down) does not take it
    if (u.reckless && RU.canAct(u) && !u.conds.recoiling) {
      u.conds.reckless = { till: { who: u.id, at: 'start', n: 1 } };
      if (D.battle) D.battle.card(['{r}' + u.name + ' swings recklessly.{/}  {g}(advantage on its blows; blows at it have it too, till its next turn){/}'], 160);
    }
  };

  // A paladin's auras (SRD 5.1), up while he stands and can act (conscious): Aura of Protection from 6 (he and allies within
  // 10 ft add his CHA to saves), Aura of Devotion from 7 for the Oath of Devotion (they can't be charmed). null when none is up.
  // One test for the rules and the looks (js/looks.js draws the ring from it).
  RU.auraOf = function (p) {
    if (!p || p.cls !== 'paladin' || p.lvl < 6 || !G.standing(p) || p.conds.asleep) return null; // (either side: a class NPC paladin's too) (SRD 5.1: "You must be conscious" -- asleep is unconscious; held or stunned he is awake and it holds. 10-06: it read able-to-act)
    return { r: 10, protect: Math.max(1, D.mod(p.abil.cha)), devotion: p.lvl >= 7 && RU.devoted(p) };
  };
  // (Lymen's oath was Devotion by his sheet, so his id stood for it; since 11-03 he is asked his oath at 3 -- the leveling lane item 13 -- and a paladin with none named is
  // Devotion's, as js/rules.js R.devotion reads one: a Lymen of the Green Return has no Sacred Weapon, no Turn the Unholy, no Aura of Devotion)
  RU.devoted = function (p) { return /devotion/i.test(p.subclass || '') || (p.cls === 'paladin' && !p.subclass); };
  RU.inAura = function (u, key) {
    var best = 0;
    G.units.forEach(function (p) {
      if (p.side !== u.side) return;
      var a = RU.auraOf(p); if (!a || !a[key] || (p !== u && G.dist(p, u) > a.r)) return;
      best = Math.max(best, a[key] === true ? 1 : a[key]);
    });
    return best;
  };
  // Aura of Protection: while the paladin stands, allies within 10 ft (and he) add his CHA to saves
  RU.aura = function (u) { return RU.inAura(u, 'protect'); };
  // (adv0: an advantage the caller knows of -- Land's Stride against Entangle. against: the condition the save is against -- 'frightened',
  // 'charmed', or any other a spell lays -- for the bard's Countercharm, the Hunter's Steel Will, and the Fiend's Dark One's Own Luck (it
  // matters). dmg: the damage that rides on it, for that luck too)
  // a save from a named point of origin, for the cover it gives a DEX save (11-20, his "leans 1-4 approved": the rest of the DEX saves): `from` a unit ({ src: u }, its square)
  // or a square ({ x, y }); null for none. The rest as RU.save
  RU.saveAt = function (from, u, ab, dc, adv0, against, dmg, dis0) {
    var B = D.battle; if (!B) return RU.save(u, ab, dc, adv0, against, dmg, dis0);
    var k = B.saveFrom; B.saveFrom = from && from.src ? { src: from.src } : from ? { x: from.x, y: from.y, size: 1, conds: {} } : null;
    try { return RU.save(u, ab, dc, adv0, against, dmg, dis0); } finally { B.saveFrom = k; }
  };
  // a save a spell already running asks (the Web's, a Hold's at the turn's end, the tentacles'): `rec` is what the spell left -- who cast it (`by`) and its level (`lv`, stamped as
  // the cast ends: js/grimoire.js M.cast) -- so the save is known for one against that caster's spell (js/traditions.js, the Open Question; 2027-01-02). The rest as RU.save
  RU.saveBy = function (rec, u, ab, dc, adv0, against, dmg, dis0) {
    var B = D.battle, lv = rec && rec.lv != null ? rec.lv : rec && rec.spell && D.magic.data(rec.spell) ? D.magic.data(rec.spell).level : null;
    if (!B || lv == null || rec.by == null) return RU.save(u, ab, dc, adv0, against, dmg, dis0);
    var k = B.saveBy; B.saveBy = { by: rec.by, lv: lv };
    try { return RU.save(u, ab, dc, adv0, against, dmg, dis0); } finally { B.saveBy = k; }
  };
  RU.save = function (u, ab, dc, adv0, against, dmg, dis0) { // (dis0: a disadvantage the caller knows of -- Shatter on a creature of stone, js/magic.js area, 10-06)
    var c = u.conds, bonus = (u.saves ? u.saves[ab] : D.mod(u.abil[ab])) + RU.aura(u) + (c.wardingBond ? 1 : 0) - (ab === 'dex' && c.slowed ? 2 : 0);
    // the sorcerer's metamagic, for the spell being cast now (js/features.js M.cast: B.meta): Careful Spell -- a chosen friend of his simply
    // succeeds; Heightened Spell -- the chosen target has disadvantage on its first save against it
    var mt = D.battle && D.battle.meta, heightened = false;
    if (mt && mt.ab === ab) {
      if (mt.careful && mt.careful.left > 0 && u.side === mt.by.side && !mt.careful.done[u.id]) { mt.careful.left--; mt.careful.done[u.id] = 1; return { rolls: [0], d20: 0, bonus: bonus, total: 99, dc: dc, ok: true, aura: 0, careful: true }; }
      if (mt.heightened && !mt.heightened.used && G.hostile(mt.by, u) && (!mt.heightened.target || mt.heightened.target === u)) { mt.heightened.used = true; heightened = true; }
    }
    // advantage: Dodge and Haste on DEX; Beacon of Hope on WIS; a creature's own (Danger Sense, Magic Resistance: o.adv). Disadvantage: restrained on DEX
    var ccm = !!(against && FRIGHT_CHARM.test(against) && RU.countercharmed(u)), stw = !!(against && u.hunterDef === 'steelwill' && /^(frightened|feared)$/.test(against)), counter = ccm ? 1 : stw ? 2 : 0; // (Countercharm; Steel Will, the Hunter's 7)
    var pfp = !!((c.poisonWard || c.antitoxin) && (/^poison(ed)?$/.test(against || '') || adv0 === 'poison')), atx = !!(pfp && !c.poisonWard); // (Protection from Poison: advantage on saves against being poisoned, and against poison -- js/grimoire.js lays the ward)
    // Protection from Evil and Good, a charm or fright already on it from one of the six types (SRD 5.1: "advantage on any new saving throw against the relevant effect" -- 10-03)
    var held = c.pfeg && against && FEAR_CHARM.test(against) ? c[/^(frightened|feared)$/.test(against) ? 'frightened' : against] || (/^(frightened|feared)$/.test(against) && c.feared) : null;
    var pfg = !!(held && held.by && D.battle && (D.battle.units || []).some(function (w) { return w.id === held.by && OTHERWORLD.test(w.type || ''); }));
    // Duergar Resilience (SRD 5.1: "advantage on saving throws against poison, spells, and illusions, as well as to resist being charmed or paralyzed" -- sheet flag `resilient`, 10-02 runner). A save
    // against a spell is one made while a cast is under way (js/grimoire.js M.cast sets B.castLevel -- 0 for a cantrip -- for the whole of it), or while the effects of a spell already running are
    // resolved on this creature (js/traits.js: B.spellRun = u, round its turn's start and end, its steps, its hurts -- Spirit Guardians' turn-start save, a zone's, a web's; 10-02); a poison that harms rides in as `adv0` (RU.vsPoison), a condition as `against`
    var resil = !!(u.resilient && ((D.battle && (D.battle.castLevel != null || D.battle.spellRun === u) && against !== 'concentration') || (against && /^(poison(ed)?|charmed|hypnotized|paralyzed)$/.test(against))));
    // Two Heads (SRD 5.1: the ettin has "advantage on saving throws against being blinded, charmed, deafened, frightened, stunned, and knocked unconscious" -- not on WIS and CON saves at large: 10-02 runner)
    var heads = !!(u.twoHeads && against && /^(blinded|charmed|hypnotized|deafened|frightened|feared|stunned|asleep|unconscious)$/.test(against));
    var brave = !!(u.brave && against && /^(frightened|feared)$/.test(against)); // (Brave, the halfling's, SRD 5.1: "advantage on saving throws against being frightened" -- 11-14)
    var cunning = !!(u.gnomeCunning && /^(int|wis|cha)$/.test(ab) && against !== 'concentration' && D.battle && (D.battle.castLevel != null || D.battle.spellRun === u)); // (Gnome Cunning, SRD 5.1: "advantage on all Intelligence, Wisdom, and Charisma saving throws against magic" -- a spell being cast, or one already running on it: as the duergar's Resilience reads it, above)
    var dwf = !!(RU.poisonAdv(u) && (adv0 === 'poison' || (against && /^poison(ed)?$/.test(against)))); // (Dwarven Resilience, RU.poisonAdv: a damage save from poison rides in as adv0 'poison', a condition's as `against`)
    var adv = !!adv0 || counter || pfp || pfg || resil || heads || dwf || brave || cunning || (ab === 'dex' && (c.dodge || c.hasted || (c.dangerSense && !c.blinded))) || (ab === 'wis' && c.beacon) || !!(c.holyAura || c.foresight) || !!(RU.saveAdv && RU.saveAdv(u, ab)) || (ab === 'str' && !!c.enlarged && !c.enlarged.down), dis = !!dis0 || heightened || RU.exhaustion(u) >= 3 || (ab === 'dex' && c.restrained) || !!(RU.saveDis && RU.saveDis(u, ab)) || (ab === 'str' && !!c.enlarged && !!c.enlarged.down); // (Enlarge: advantage on STR saves and checks, Reduce: disadvantage) // (the roper's grip on STR: js/traits.js)
    if ((ab === 'str' || ab === 'dex') && (c.paralyzed || c.asleep || c.stunned || c.petrified || (u.hp <= 0 && !u.dead && !u.object))) return { rolls: [0], d20: 0, bonus: bonus, total: 0, dc: dc, ok: false, aura: 0, auto: true }; // (SRD 5.1: the paralyzed, the stunned, the unconscious -- not Hideous Laughter's incapacitated and prone, 10-02, Griz: "yes". At 0 and not dead is unconscious: a troll lying there knitting dodges no flask -- 10-05, Griz: "dead trolls can't dodge! :)")
    var both = adv !== dis, r1 = D.d(20), r2 = both ? D.d(20) : null, lk = 0;
    if (u.lucky) { if (r1 === 1) { r1 = D.d(20); lk++; } if (r2 === 1) { r2 = D.d(20); lk++; } } // (Lucky, the halfling's: a 1 on the d20 rolled again, the new roll kept -- 11-14)
    var d = both ? (adv ? Math.max(r1, r2) : Math.min(r1, r2)) : r1;
    // COVER ON A DEX SAVE (SRD 5.1, Cover: half cover "+2 bonus to AC and Dexterity saving throws", three-quarters +5; RULED 11-20, Griz: "granted shield-wall cover works like
    // standard cover with regard to dex saves", the lanes desk's reading for all cover): an effect whose point of origin the caster's code names (D.battle.saveFrom -- js/magic.js
    // area: the caster for a cone, a line or a wave, the centre square for a sphere or a cube; js/grimoire.js saveAll: the caster, or o.from) gives the cover G.los finds from there
    var cvS = 0, sfr = ab === 'dex' && D.battle && D.battle.saveFrom;
    if (sfr && !u.object && sfr.src !== u && G.los) { var lsS = G.los(sfr.src || sfr, u); cvS = lsS.clear && lsS.cover < 9 ? lsS.cover : 0; bonus += cvS; }
    var bl = c.blessed ? D.d(4) : 0; bonus += bl;
    // Bane (-1d4), Resistance (+1d4, once)
    var bn = c.baned ? D.d(4) : 0; bonus -= bn;
    var shk = RU.shaken(u); bonus -= shk; // (the fear scale's -2, above)
    var rs = c.resistance ? D.d(4) : 0; if (rs) { bonus += rs; delete c.resistance; }
    var res = { rolls: both ? [r1, r2] : [r1], d20: d, bonus: bonus, total: d + bonus, dc: dc, ok: d + bonus >= dc, aura: RU.aura(u), bless: bl, bane: bn, resist: rs, counter: counter && adv && !dis ? counter : 0, heightened: heightened ? 1 : 0, pfp: pfp && adv && !dis ? 1 : 0, atx: atx, resil: resil && adv && !dis ? 1 : 0, heads: heads && adv && !dis ? 1 : 0 };
    if (shk) res.shaken = shk;
    if (cvS) res.cover = cvS; // (cover on a DEX save, above: named on the card)
    if (dwf && !pfp && adv && !dis) res.dwarf = 1;
    if (lk) res.lucky = lk; if (brave && adv && !dis) res.brave = 1; if (cunning && adv && !dis) res.cunning = 1; // (named on the card, RU.saveText) // (named on the card, RU.saveText -- unless the ward or the antitoxin already is)
    // Bardic Inspiration (js/features.js): the die on a save it would turn
    if (!res.ok && c.inspired && D.features) { var ins = D.features.inspire(u, dc - res.total); if (ins) { res.bonus += ins; res.total += ins; res.ok = res.total >= dc; res.bless = (res.bless || 0) + ins; } }
    // Fortune's Due (a feat of ours, 10-30 -- js/features.js F.fortuneSave): spent on a failed save by the rule, when the Dues' average (2.5 each) reaches the DC
    if (!res.ok && D.features && D.features.fortuneSave) { var fdS = D.features.fortuneSave(u, dc - res.total); if (fdS) { res.due = fdS; res.bonus += fdS; res.total += fdS; res.ok = res.total >= dc; } }
    // Indomitable (fighter 9): a failed save is rolled again, once a day -- taken at once, and said so
    if (!res.ok && u.cls === 'fighter' && u.feats && u.feats.indomitable) {
      u.feats.indomitable = 0;
      var again = D.d(20);
      res.first = res.d20; res.indomitable = again; res.d20 = again; res.total = again + bonus; res.ok = res.total >= dc; // (first: the die it had kept, for the line -- RU.saveText)
    }
    // Dark One's Own Luck (the Fiend warlock's 6; SRD 5.1): once a short rest, a d10 on the roll, after it is seen and before it is felt.
    // Taken at once, without asking, when the save fails by 10 or less and the failure matters -- a save against a condition (`against`),
    // or against a heavy blow (`dmg`: as much as 40% of what the creature has left, and 12 at least)
    if (!res.ok && (against || (dmg && dmg >= Math.max(12, u.hp * 0.4)))) {
      var lk = RU.darkLuck(u, dc - res.total);
      if (lk) { res.luck = lk; res.bonus += lk; res.total += lk; res.ok = res.total >= dc; }
    }
    if (!res.ok && against && /^(frightened|feared)$/.test(against) && window.DS.R.fearWard(u.src)) res.ok = true; // (js/rules.js R.fearWard: hidden by ruling -- nothing says why)
    if (!res.ok && D.features && D.features.dueGain) D.features.dueGain(u); // (Fortune's Due: a failed save, a Due -- 10-30)
    return res;
  };
  // The save a creature takes among `abs` when the effect lets it choose ("a Strength or Dexterity saving throw (target's choice)" -- the bulette's Deadly Leap, SRD 5.1; 10-02 runner):
  // the better bonus (RU.save's own), nudged by what the roll would carry -- advantage or disadvantage (about 3 on the d20), Evasion on a DEX one; a tie goes to the first listed
  RU.bestSave = function (u, abs) {
    var c = u.conds || {}, best = abs[0], bs = -1e9;
    abs.forEach(function (ab) {
      var s = (u.saves ? u.saves[ab] : D.mod(u.abil[ab])) + RU.aura(u) + (c.wardingBond ? 1 : 0) - (ab === 'dex' && c.slowed ? 2 : 0);
      var adv = (ab === 'dex' && (c.dodge || c.hasted || (c.dangerSense && !c.blinded))) || !!(RU.saveAdv && RU.saveAdv(u, ab)) || (ab === 'str' && !!c.enlarged && !c.enlarged.down);
      var dis = (ab === 'dex' && c.restrained) || !!(RU.saveDis && RU.saveDis(u, ab)) || (ab === 'str' && !!c.enlarged && !!c.enlarged.down);
      s += (adv && !dis ? 3 : dis && !adv ? -3 : 0) + (ab === 'dex' && RU.evasion(u) ? 3 : 0);
      if (s > bs) { bs = s; best = ab; }
    });
    return best;
  };
  // Dark One's Own Luck's die for a roll that falls short by `deficit`: 0 when it does not apply (not the Fiend's 6th, spent, or the roll is
  // too far short for a d10 to matter); else the d10, and the use is spent (a short rest brings it back). Saves above; the breaking of a web
  RU.darkLuck = function (u, deficit) {
    if (!(deficit > 0 && deficit <= 10) || !u || u.subclass !== 'The Fiend' || u.lvl < 6 || !u.feats || !(u.feats.darkLuck > 0)) return 0;
    u.feats.darkLuck = 0;
    return D.d(10);
  };

  // advantage and disadvantage for an attack, each with its reason (the card shows them)
  // AN ALLY AT THE TARGET, for Pack Tactics, Sneak Attack and Martial Advantage (his "yes to martial advantage", the same day): within 5 ft of it on the grid -- and in a SIMPLE fight any ally standing (RULED 2026-12-21, Griz: "1 - sure", on the lanes
  // desk's "in simple fights, should any ally still standing count"; the first game's own rule, 10-06): each stands on its own line there, so no one was ever within 5 ft
  RU.allyNear = function (w, tgt) { return !!(D.battle && D.battle.simple) || G.dist(w, tgt) <= 5; };
  RU.edges = function (att, tgt, atk, ax, ay) {
    var adv = [], dis = [], melee = !atk.ranged && (!atk.spell || atk.touch); // (a touch spell is a melee attack)
    if (att.conds.poisoned) dis.push('poisoned');
    if (att.conds.frightened) dis.push('frightened');
    if (D.Battle && D.Battle.grapplerOn && D.Battle.grapplerOn(att, tgt)) adv.push('grappler'); // (Grappler (SRD 5.1, srd/05-feats.md; RULED 10-15, Griz: "1 - lets add grappler."): advantage against the one it grapples)
    // bright light where it stands (js/light.js: a torch's reach, the Light cantrip, Daylight) on one that hates it (the 8-bit's
    // lightSensitive: drow, duergar, the cloaker) -- in the dark, or once a light has been lit in a lit place (the old fight-wide
    // dazzle) -- and a wounded guest swinging anyway (Halldor at a third of himself, the 8-bit js/battle.js) -- review 09-28 #7, #4
    if (att.lightSensitive && D.battle && D.light && (D.battle.dark ? D.light.litByParty(D.battle, att) : D.battle.brightLit)) dis.push('dazzled');
    if (att.guest && att.src && att.src.wounded) dis.push('wounded');
    // prone (09-27: the wolves' and worgs' knockdown, Talmok's, the bulette's Leap, the giant's rock): a prone attacker is at
    // disadvantage; a prone target is easy to hit from beside it and hard from afar -- SRD 5.1: "advantage if the attacker is within 5 feet of the
    // creature. Otherwise, the attack roll has disadvantage", a reach weapon's blow from 10 ft as much as a bow's (10-03, Griz: "If SRD disadvantages
    // for prone at reach, all the normal fights definitely should. It's a tough fight, giving him some disadvantage would do well, SRD please." --
    // the Keeper's Slam from 10 ft on the ones its Wave put down had rolled straight)
    if (att.conds.prone && !(melee && RU.hardGround(att))) dis.push('prone'); // (the Threshing Floor's Hard Ground: its own melee blows from the ground, 10-30)
    if (tgt.conds.prone) { if (G.dist(att, tgt, ax, ay) <= 5) { if (!RU.hardGround(tgt)) adv.push('prone target'); } else dis.push('prone target'); }
    if (att.conds.upAdv && !atk.spell) adv.push('up off the floor'); // (the Threshing Floor's rise: the first blow of that turn -- RU.startTurn)
    // Reckless (Talmok, the berserker): it swings with advantage, and everyone swings at it with advantage. The swinger's edge is its OWN turn's only (11-03, the desk's read of his record:
    // Talmok had advantage on an opportunity attack on another's turn -- SRD 5.1 Berserker: "At the start of its turn, the berserker can gain advantage on all melee weapon attack rolls
    // during that turn, but attack rolls against it have advantage until the start of its next turn"; the barbarian's Reckless Attack, "during this turn", the same); the target's edge
    // below holds till its next turn. B.active is whose turn it is (battle.js, the turn loop); no battle up (a bare call): the edge stands as it did
    // (11-03, the desk's read of Barley's record, "adv: reckless target" in round 1 before the Talmok had acted: the sheet's `reckless` is only that the creature CAN be -- it is the
    // CONDITION, conds.reckless, that is the edge, on both sides: RU.startTurn lays it on a sheet that has the trait at its own turn's start, a class barbarian's Reckless Attack lays it
    // on the first swing (js/tactics.js, js/features.js), and the clock -- till its own next turn's start, M.tick -- takes it off. And on the swinging side the SRD's Barbarian is
    // "melee weapon attack rolls using Strength": not a spell's touch, and not a finesse weapon swung with DEX)
    var dexSwing = !!atk.finesse && !!att.abil && D.mod(att.abil.dex) > D.mod(att.abil.str); // (R.weaponAbil: a finesse weapon goes by DEX only when DEX is the higher modifier)
    if (att.conds.reckless && melee && !atk.spell && !dexSwing && (!D.battle || D.battle.active === att)) adv.push('reckless');
    if (tgt.conds.reckless) adv.push('reckless target'); // (a class barbarian's Reckless Attack: js/tactics.js; the SRD's "attack rolls against you have advantage" -- any attack roll, a shot or a spell's too, 11-03)
    var DB = D.battle, pen = 0, penWhy = '', mirror = function (eye, seen) { return !!(D.magic && DB && eye.mirrorEye && D.magic.inMirror(DB, eye, seen)); };
    var senses = function (a, b) { return !!(a.senseHidden && G.dist(a, b) <= a.senseHidden); }; // (the snake familiar's caster: the hidden within 15 ft, RULED 09-30)
    // (a hider is known to what perceives without sight -- SRD 5.1 blindsight, "without relying on sight", to its range: the bats' and the darkmantle's 60 ft; not what a tremorsense one
    // cannot feel aloft -- 11-01; and to a foe the simple fight's Hide roll did not beat, js/simple.js: conds.hidden.seenBy. `d`: the feet between the eye and the hider)
    var knows = function (eye, h, d) { var c = h.conds.hidden; return !!((eye.blindsight && d <= eye.blindsight && !(eye.tremor && G.aloft(h))) || (c && c.seenBy && c.seenBy.indexOf(eye.id) >= 0)); };
    if (att.conds.hidden && !mirror(tgt, att) && !senses(tgt, att) && !knows(tgt, att, G.dist(tgt, att, null, null, ax, ay))) adv.push('unseen'); // (the Mirror's eye on her: no hiding in front of it)
    // who cannot see whom (magic.js seeWhy: blinded, magical darkness, fog, the invisible, the dark). An unseen target is attacked
    // at disadvantage (SRD 5.1; AMENDED 09-28 from his -4, which was AD&D's -- R.BLIND keeps the flat penalty as a switch); an
    // unseen attacker attacks with advantage; a blinded creature is both
    if (DB && D.magic) {
      var v1 = D.magic.seeWhy(DB, att, tgt);
      if (!v1.ok) { if (v1.why === 'dark' && D.light && typeof D.light.BLIND === 'number') { pen = D.light.BLIND; penWhy = 'blind'; } else dis.push(v1.why === 'blinded' ? 'blinded' : 'unseen target: ' + v1.why); }
      var v2 = D.magic.seeWhy(DB, tgt, att);
      if (!v2.ok) adv.push(v2.why === 'blinded' ? 'blinded target' : 'unseen attacker: ' + v2.why);
    }
    if (att.conds.restrained && !att.conds.restrained.only) dis.push('restrained'); // (only: a grip that grapples and does not restrain -- the chuul's, 10-06)
    if (tgt.conds.restrained && !tgt.conds.restrained.only) adv.push('restrained target');
    if (att.attached && att.riding && att.master === tgt) adv.push('attached'); // (the darkmantle on the one it rides: SRD 5.1, "has advantage on its attack rolls")
    if (tgt.conds.paralyzed || tgt.conds.asleep) adv.push(tgt.conds.asleep ? 'asleep' : 'paralyzed');
    if (tgt.conds.petrified) adv.push('stone'); // (SRD 5.1 petrified: "attack rolls against the creature have advantage" -- js/grimoire.js M.petrify)
    if (RU.exhaustion(att) >= 3) dis.push('exhaustion'); // (exhaustion's third level: RU.exhaust)
    if (tgt.conds.stunned) adv.push('stunned');
    if (tgt.conds.surprised && att.assassinate) adv.push('assassinate');
    // Pack Tactics (the rats, the wolves): advantage while an ally of the attacker who can act stands within 5 ft of the target
    if (att.packTactics && G.units.some(function (w) { return w !== att && w.side === att.side && !w.bystander && G.standing(w) && RU.canAct(w) && RU.allyNear(w, tgt); })) adv.push('pack tactics'); // (never a bystander -- 11-05, as G.flank)
    // (a hidden target is unseen at any distance -- 10-04 night, Griz: "one line", RULED; it was outside 5 ft only, 09-28's torchdark 'heard and felt' beside you. The foe still knows
    // where she is beside it (ai.js heroes) and swings at disadvantage; a hit finds her -- battle.js attack: "it can tell where you are from the force of the blow")
    if (tgt.conds.hidden && !mirror(att, tgt) && !(att.senseHidden && G.dist(att, tgt, ax, ay) <= att.senseHidden) && !knows(att, tgt, G.dist(att, tgt, ax, ay))) dis.push('unseen target'); // (11-01: nor from blindsight in range, nor from one that already has her -- `knows`, above)
    if (tgt.conds.faerie) adv.push('faerie fire');
    // the class NPCs' spells (09-28, js/grimoire.js): Guiding Bolt's glow (the next attack at it), Vicious Mockery (its own next attack),
    // True Strike (the caster's first at it), Blur (at the blurred: not for blindsight or truesight), Reckless Attack's price
    if (tgt.conds.guided) adv.push('guiding bolt');
    if (att.conds.sickened) dis.push('sickened'); // (Eyebite)
    if (tgt.conds.holyAura) dis.push('holy aura');
    if (tgt.conds.foresight) dis.push('foresight'); if (att.conds.foresight) adv.push('foresight');
    if (tgt.conds.metalEdge && atk.spell) adv.push('metal armour');
    if (att.conds.mocked) dis.push('mocked');
    if (att.conds.trueStrike && att.conds.trueStrike.ready && att.conds.trueStrike.at === tgt.id) adv.push('true strike'); // (`ready`: the caster's next turn has begun, magic.js startTurn)
    if (tgt.conds.blur && !(att.blindsight && G.dist(att, tgt, ax, ay) <= att.blindsight) && !att.truesight) dis.push('blur');
    // (disAt: Bestow Curse, Chill Touch on the dead -- at one target `id`; Heat Metal on armour it cannot shed -- id '*', every attack roll, and every ability check: RU.checkEdges)
    if (att.conds.disAt && (att.conds.disAt.id === tgt.id || att.conds.disAt.id === '*')) dis.push(att.conds.disAt.why || 'cursed');
    if (tgt.conds.pfeg && /aberration|celestial|elemental|fey|fiend|undead/.test(att.type || '')) dis.push('protection from evil');
    if (tgt.conds.dodge && !att.conds.hidden) dis.push('dodging');
    // (the Cutthroat's Opening Cut -- advantage in the first round on one that hadn't acted -- gave way 10-29 to Stab Debut, which gives no advantage: battle.js stabDebut)
    // a Cloak of Displacement (SRD 5.1): at disadvantage, until a blow lands on the wearer (back at their turn); nothing while
    // they can't act or can't move (held, stunned, asleep, restrained, down)
    if (tgt.displacement && !tgt.conds.displaceOff && tgt.hp > 0 && !tgt.conds.paralyzed && !tgt.conds.stunned && !tgt.conds.asleep && !tgt.conds.restrained) dis.push('displacement');
    if (tgt.conds.helped && tgt.conds.helped.side === att.side) adv.push('help');
    if (tgt.hp <= 0 && !tgt.dead) adv.push('down'); // (SRD 5.1 unconscious: "Attack rolls against the creature have advantage" -- at any range; within 5 ft a hit is a critical, battle.js attack. Till 10-05 only within 5 ft, so a flask or a torch thrown at a troll lying at 0 met the prone's disadvantage alone)
    if (melee && G.flank(att, tgt, ax, ay)) adv.push('flanking');
    if (!melee) {
      if (G.foesNear(att, ax == null ? att.x : ax, ay == null ? att.y : ay, 5).filter(function (w) { return w.hp > 0 && !w.conds.paralyzed && !w.conds.asleep && !w.conds.stunned && !w.conds.incapacitated && !w.conds.petrified; }).length) dis.push('in melee'); // (SRD 5.1: a hostile within 5 ft "who can see you and who isn't incapacitated" -- a troll lying at 0 is not: 10-05, his Scorching Ray beside one)
      if (atk.range && G.range(att, tgt, ax, ay) > atk.range[0] && !(!atk.spell && D.features && D.features.breathOn && D.features.breathOn(att))) dis.push('long range'); // (Held Breath, a feat of ours: none at long range -- 10-30)
    }
    if (RU.shaken(att)) { pen -= RU.shaken(att); penWhy = (penWhy ? penWhy + ', ' : '') + RU.FEAR[RU.fearLvl(att)]; } // (the fear scale's -2: RU.FEAR)
    return { adv: adv, dis: dis, net: adv.length && !dis.length ? 1 : dis.length && !adv.length ? -1 : 0, pen: pen, penWhy: penWhy };
  };
  // Protection from Poison (SRD 5.1): "advantage on saving throws against being poisoned". Asked of a save by what it is against: 'poisoned'
  // (the condition) or 'poison' (the stinking cloud's, a poison that does harm) -- RU.save reads it; a caller with no `against` to give
  // (a damage save, where `against` would also wake Dark One's Own Luck) passes RU.vsPoison(w) as the save's `adv0` when the harm is poison
  // (the duergar's Resilience too -- "advantage on saving throws against poison": its sheet's `resilient`, 10-02 runner; RU.save reads the rest of it)
  // Dwarven Resilience (SRD 5.1, srd/01-races.md: "advantage on saving throws against poison, and ... resistance against poison damage" -- 11-03, the desk's read of his record: Ingrith rolled one
  // d20 against a spider's poison; only the resistance had been given). A class NPC dwarf carries `poisonAdv` (js/classes.js, NPC.RACES.dwarf); the 8-bit game's dwarves -- Ingrith, Pyro, Halldor, Brann,
  // Hedda, the troopers -- are known by their sheet's race. RU.save asks it for a damage save that rides in as `adv0` (RU.vsPoison) and for a save against being poisoned
  RU.poisonAdv = function (u) {
    if (!u) return false;
    if (u.poisonAdv) return true;
    var s = u.src && typeof u.src === 'object' ? u.src : null, d = s && s.id && window.DS && window.DS.DATA && window.DS.DATA.heroes ? window.DS.DATA.heroes[s.id] : null;
    return !!(d && d.race === 'Dwarf');
  };
  RU.vsPoison = function (u) { return u && u.conds && (u.conds.poisonWard || u.conds.antitoxin) ? 'poison' : RU.poisonAdv(u) ? 'poison' : !!(u && u.resilient); }; // ('poison': the ward's or the antitoxin's, which RU.save then names on the card -- 10-21 night, his "antitoxin not tested": the spider's bite rolled two dice and the line never said why) // (the antitoxin too, by the SRD: advantage on saves against poison -- 10-14)
  // advantage and disadvantage on an ability check of `abil` (SRD 5.1), each with its reason: Enhance Ability (conds.enhanced.abil is the aspect's
  // ability, the one the caster chose among the six -- con, str, dex, cha, int, wis; a record with none is Bear's Endurance, so CON) and Heat Metal's burning armour (disAt '*': every attack roll
  // and ability check). The grid's checks: a web's or a grip's break-free (js/magic.js breakFree) and Hide (js/battle.js)
  RU.checkEdges = function (u, abil) {
    var c = (u && u.conds) || {}, adv = [], dis = [];
    if (c.enhanced && (c.enhanced.abil || 'con') === abil) adv.push('enhance ability');
    if (c.disAt && c.disAt.id === '*') dis.push(c.disAt.why || 'burning metal');
    if (RU.exhaustion(u) >= 1) dis.push('exhaustion'); // (SRD 5.1, exhaustion's first level: RU.exhaust)
    if (c.intoxicated) dis.push('intoxicated'); // (the lamia's Intoxicating Touch, SRD 5.1: "disadvantage on ... all ability checks" -- js/battle.js intoxicate, 10-27)
    if (c.helpedCheck) adv.push('help'); // (a friend's Help, SRD 5.1: "advantage on the next ability check it makes ... before the start of your next turn" -- 10-01c; spent by RU.spendHelp)
    return { adv: adv, dis: dis };
  };
  // the check made: a friend's Help is spent on it (the callers of RU.checkEdges that roll -- breakFree, Hide -- call this after the roll)
  RU.spendHelp = function (u) { if (u && u.conds && u.conds.helpedCheck) delete u.conds.helpedCheck; };
  // a save's numbers for a card: the d20, the bonus, and what's in it (the aura, Bless)
  RU.saveText = function (sv) {
    if (sv.auto) return '{o}auto-fail{/} (held, asleep or down)';
    if (sv.careful) return '{c}spared{/} (Careful Spell)';
    var bits = []; if (sv.cover) bits.push((sv.cover >= 5 ? 'three-quarters' : 'half') + ' cover +' + sv.cover); if (sv.aura) bits.push('aura +' + sv.aura); if (sv.bless) bits.push('bless +' + sv.bless); if (sv.bane) bits.push('bane -' + sv.bane); if (sv.shaken) bits.push('fear -' + sv.shaken); if (sv.resist) bits.push('resistance +' + sv.resist); if (sv.due) bits.push('fortune\'s due +' + sv.due);
    if (sv.legendary != null) bits.push('LEGENDARY RESISTANCE: it succeeds instead, ' + sv.legendary + ' left'); // (js/traits.js, 10-08)
    if (sv.counter) bits.push(sv.counter === 2 ? 'advantage: steel will' : 'advantage: countercharm'); if (sv.heightened) bits.push('disadvantage: heightened'); if (sv.pfp) bits.push(sv.atx ? 'advantage: antitoxin' : 'advantage: protection from poison'); if (sv.resil) bits.push('advantage: duergar resilience'); if (sv.heads) bits.push('advantage: two heads'); if (sv.luck) bits.push('dark one\'s own luck +' + sv.luck);
    if (sv.dwarf) bits.push('advantage: dwarven resilience');
    if (sv.brave) bits.push('advantage: brave'); if (sv.cunning) bits.push('advantage: gnome cunning'); if (sv.lucky) bits.push('lucky: a 1 rolled again');
    // (both dice when it rolled two, as an attack's line shows them: the cast's own advantage -- Dominate's "it is being fought" -- had read as one die in the gallery; the grid's rules §2c, 10-08)
    var kept = sv.indomitable ? sv.first : sv.d20, die = sv.rolls && sv.rolls.length === 2 ? '[' + sv.rolls.join(',') + ']>' + kept : kept; // (and Indomitable's reroll after the die it had kept, not after the first rolled)
    return 'd20 ' + die + (sv.indomitable ? ', again ' + sv.indomitable : '') + ' ' + RU.sign(sv.bonus) + (bits.length ? ' {y}(' + bits.join(', ') + '){/}' : '') + ' = ' + sv.total;
  };
  RU.d20 = function (net, who) {
    var a = D.d(20), lk = 0;
    if (who && who.lucky && a === 1) { a = D.d(20); lk++; } // (Lucky, the halfling's, SRD 5.1: "When you roll a 1 on the d20 for an attack roll ... you can reroll the die and must use the new roll" -- 11-14)
    if (!net) return { rolls: [a], pick: a, lucky: lk };
    var b = D.d(20);
    if (who && who.lucky && b === 1) { b = D.d(20); lk++; }
    return { rolls: [a, b], pick: net > 0 ? Math.max(a, b) : Math.min(a, b), lucky: lk };
  };
  RU.damage = function (dice, mod, o) {
    var r = D.roll(dice + (mod ? (mod > 0 ? '+' : '') + mod : ''), o);
    return r;
  };
  RU.sneakDice = function (u) { return Math.ceil(u.lvl / 2) + 'd6'; };
  RU.fmtRolls = function (rolls) { return '[' + rolls.join(',') + ']'; };
  RU.sign = function (n) { return (n >= 0 ? '+' : '') + n; };
  // KEEN SENSES (RULED 11-07, Griz, on the wolves' "Seen by: Wolf x2 (13)" in his road fight of 11-06: "they bothered to put it in text, should be reflected in their perception
  // stat or something - compare theirs to other monsters"; the gridfix-1107 seat): SRD 5.1's Keen Hearing, Keen Smell, Keen Sight and their pairs -- "advantage on Wisdom
  // (Perception) checks that rely on" the sense -- count in the Perception that finds a hider: hearing and smell always (a hider is unseen, not unheard or unscented), sight
  // only where the eye can see the hider (magic.js sees). The sheet's `keen` (data/foes.js KEEN, the bestiary's table) or `keenSenses` (hearing and smell: a Lupine, GreyFang's
  // people). RU.keen: the words for the card ('keen hearing and smell'), '' for none; RU.keenPP: the passive score's +5 (RU.KEEN_PP, the SRD's passive check with advantage) --
  // none on top of the ettin's Two Heads, an advantage already (advantage never stacks); a Search rolls with the advantage (battle.js search)
  RU.KEEN_PP = 5;
  RU.keen = function (B, w, u) {
    var k = w && (w.keen || (w.keenSenses ? 'hearing and smell' : '')); if (!k) return '';
    var s = k.split(/,? and |, /).filter(function (x) { return x !== 'sight' || !B || !u || !D.magic || D.magic.sees(B, w, u); });
    return s.length ? 'keen ' + s.join(' and ') : '';
  };
  RU.keenPP = function (B, w, u) { return w && !w.twoHeads && RU.keen(B, w, u) ? RU.KEEN_PP : 0; };
  // BY EAR AND NOSE (RULED 11-07, Griz, on the gridfix-1107 seat's call -- a keen hearing-or-smell foe that cannot see the hider: "yeah - for all the monsters with non-vision
  // senses notes"): a keen hearing or smell finds a hider without sight -- the dark it cannot see through, blinded, out of its watch -- by its passive Perception +5 against her
  // Stealth (battle.js Battle.earPP, spots; simple.js S.judge), and a Search still listens (battle.js search); keen sight only where it sees (RU.keen). The bestiary's other
  // senses that are not sight already have rules of their own: blindsight and the bulette's tremorsense (spots, S.perceives), the rust monster's Iron Scent (ai.js). Deafened,
  // no hearing. RU.earNose: the words ('keen smell'), '' for none. The reach (the seat's lean, kept simple): all round, along a line no wall or shut door cuts -- the dark, fog,
  // invisibility and cover do not stop a sound or a scent -- to 15 ft for the passive (his own hide neighbourhood of 10-04: "hides outside of 15 feet of each opponent"),
  // 30 ft for a Search, the ear turned to it
  RU.EARSHOT = 15; RU.EARSHOT_SEARCH = 30;
  RU.earNose = function (B, w, u) {
    var k = w && (w.keen || (w.keenSenses ? 'hearing and smell' : '')); if (!k) return '';
    var s = k.split(/,? and |, /).filter(function (x) { return x === 'smell' || (x === 'hearing' && !(w.conds && w.conds.deafened)); });
    return s.length ? 'keen ' + s.join(' and ') : '';
  };
  RU.earNoseReach = function (w, u, ft) { return G.dist(w, u) <= ft && G.los(w, u, undefined, undefined, true).clear; };

  // ------------------------------------------------------------------ the stream's log (10-07, Griz, the Game Show lane's note: "no dice roll lines ... under the heart line, just
  // Rascal and the HP, and under the group hug line, all 3 names and green HP numbers on one line")
  // D.STREAM (js/core.js: `&stream` in the address, or ?gameshow): Battle.prototype.card runs every card's lines through RU.streamLines before the card is kept or drawn -- the one
  // choke point, so no caller has a stream branch. What it makes of a card: the creatures one move touches become ONE line joined with " · ", each a name and a number (a heal
  // "Rascal {n}+36{/}" in the green, a blow's damage "Goblin {r}-12{/}", a rider that matters beside it: PRONE, DOMINATED, "poisoned ended"); an attack's d20 line and its damage
  // line become one line, the outcome and what it did ("HIT  Goblin -12"; "MISS"); any other roll line (a check, a save, a total) loses its dice expression, its rolls and the
  // reasons riding on them. Prose that only has a dice word in it (the show's captions, "4d6 + WIS + 7") is left alone: a roll line is a dice expression followed by its rolls,
  // or a d20 followed by its "=". Off, nothing here is read, so a fight's cards are what they were
  var RE_D20 = /\bd20\s+(?:\[\d+(?:,\d+)*\]>)?\d+(?:\s*[+-]\s*\d+|\s+\{[a-z]\}[^{}]*\{\/\}|\s+\([^()]*\))*\s*=\s*/g;                          // d20 [5,3]>3 +7 (front) =
  var ROLL = '\\b\\d*d\\d+(?:\\s*[+-]\\s*\\d+(?![\\dd]))*(?:\\s+\\{[a-z]\\}[^{}]*\\{\\/\\})*\\s*\\[(?:\\d+(?:,\\d+)*)?\\](?:\\s*[+-]\\s*\\d+(?![\\dd]))?(?:\\s+\\{[a-z]\\}[^{}]*\\{\\/\\})*';   // 5d6+5 +9 {g}(big heart){/} [6,4,5,6,1] {y}+4 affinity{/}
  var RE_ROLLS = new RegExp(ROLL + '(?:\\s*\\+\\s*' + ROLL + ')*(?:\\s*=\\s*)?', 'g');                                                       // (and a second kind beside it: Ice Storm's "2d8 [2,7] + 4d6 [3,5,1,5] =")
  var RE_DC = /\s+(?:STR|DEX|CON|INT|WIS|CHA) DC \d+/g, RE_VSDC = /\s*(?:(?:STR|DEX|CON|INT|WIS|CHA)(?: save)?)?\s+\d+ vs DC \d+/g, RE_TARGET = /^ {2}([^:{}]+): (.*)$/;   // (a save left as its total against its DC: "CON 9 vs DC 10")
  var RE_INLINE = /(\b[A-Z][^:{}]*?): (?:\d+ )?-> \{r\}(\d+)\{\/\}/, RE_TOTAL = /\s+\{o\}\d+\{\/\} [a-z]+(?: \+ \{o\}\d+\{\/\} [a-z]+)*(?=\s|$)/;                       // (a creature and its damage inside a head line: Hot Take)
  function streamPlain(l) {
    if (typeof l !== 'string') return l;
    var s = l.replace(RE_D20, '').replace(RE_ROLLS, '').replace(RE_DC, '').replace(RE_VSDC, '');
    if (s === l) return l;
    s = s.replace(/^( {2}[^:{}]+:) \d+ (?=\S)/, '$1 ').replace(/: {2,}/g, ': ');                                                            // (a save's bare total: "  The Ogre: 17 keeps its head")
    var inl = s.replace(RE_INLINE, function (m, n, d) { return n + ' {r}' + (+d ? '-' : '') + d + '{/}'; });
    if (inl !== s) s = inl.replace(RE_TOTAL, '');                                                                                            // (it said what it rolled in total; the creature says what it took)
    return s.replace(/: \{n\}(\d+)\{\/\}/g, ' {n}+$1{/}').replace(/: \{r\}(\d+)\{\/\}(?: [a-z]+)?/g, ' {r}-$1{/}').replace(/ {3,}/g, '  ').replace(/\s+$/, ''); // (a heal or a blow in a head line: "on Fighter 7 +13", "squeezes the Ogre -27")
  }
  // what rides on a creature's line besides the number: a condition in capitals (PRONE, DOMINATED, FRIGHTENED) or a cure ("poisoned ended"), in the colour it had
  function streamRiders(rest) {
    var out = [], rx = /\{([a-z])\}([^{}]*)\{\/\}/g, m;
    while ((m = rx.exec(rest))) {
      var caps = m[2].match(/[A-Z]{3,}(?: [A-Z]{3,})*/g), fl = /^failed: ([a-z]+)$/.exec(m[2]);
      if (caps) caps.forEach(function (c) { out.push(' {' + m[1] + '}' + c + '{/}'); });
      else if (fl) out.push(' {' + m[1] + '}' + fl[1].toUpperCase() + '{/}');
      else if (/ ended$/.test(m[2])) out.push(' {' + m[1] + '}' + m[2] + '{/}');
    }
    return out.join('');
  }
  // one creature's result line ("  Denny: 4d4+4 +7 (big heart) [1,2,1,4] = +19", "  The Wolf: d20 9 +2 = 11 failed: PRONE -> 11") as name + number
  function streamTarget(l) {
    var m = typeof l === 'string' ? RE_TARGET.exec(l) : null; if (!m) return null;
    var d = /->\s*\{r\}(\d+)\{\/\}/.exec(m[2]) || (/\bd20\b/.test(m[2]) && /\{r\}(\d+)\{\/\}(?: \([^()]*\))?\s*$/.exec(m[2])), h = d ? null : /=\s*\{n\}\+(\d+)\{\/\}/.exec(m[2]); // (the arrow, or -- on a save's line -- the number last on it: the Leap's "  {r}13{/} (8 + 5)")
    if (!d && !h) return null;
    return { heal: !!h, text: m[1] + ' ' + (h ? '{n}+' + h[1] + '{/}' : '{r}' + (+d[1] ? '-' : '') + d[1] + '{/}') + streamRiders(m[2]) };
  }
  // a damage line under a blow ("1d8+4 [4]+4 = 8 bludgeoning  4d6 [2,1,5,6] bludgeoning  = 22"): what is left of it is the total at its end, or null if it is not one
  function streamBlow(l) { var s = String(l), m = /\s=\s\{r\}(\d+)\{\/\}\s*$/.exec(s); return m && /^(?:\{[a-z]\})?\d/.test(s) ? +m[1] : null; }
  RU.streamLines = function (ls) {
    var out = [], run = [], isRun = [], dmg = false, who = /\{r\}([^{}]+)\{\/\}/.exec(String(ls[0])), at = who ? who[1] + ' ' : ''; // (the one a card's head names as struck: "{y}Denny{/} > {r}Ogre{/}  Greatclub", "{r}Denny{/}: CON save")
    function flush() { if (run.length) { out.push('  ' + run.join(' · ')); isRun[out.length - 1] = true; run = []; } }
    // an attack's card, [the head, its d20 line, its damage line]: the head, then ONE line -- the outcome words (HIT, CRITICAL, MISS, SHIELD +5), and the blow's total on the one it struck
    var s1 = ls.length >= 2 ? String(ls[1]) : '';
    if (/^d20 /.test(s1)) {
      var outcome = [], rx = /\{[a-z]\}([^{}]*)\{\/\}/g, t, rest = [], total = null;
      while ((t = rx.exec(s1))) if (/^(?:[A-Z]{3,}|the image bursts|a false image)/.test(t[1])) outcome.push(t[0]);
      for (var j = 2; j < ls.length; j++) { var bj = total === null ? streamBlow(ls[j]) : null; if (bj !== null) total = bj; else rest.push(ls[j]); }
      if (outcome.length) return [streamPlain(ls[0]), outcome.join('  ') + (total === null ? '' : '  ' + at + '{r}' + (total ? '-' : '') + total + '{/}')].concat(rest.map(streamPlain));
    }
    ls.forEach(function (l, i) {
      var t = streamTarget(l), b = !t && i > 0 ? streamBlow(l) : null;
      if (t) { run.push(t.text); if (!t.heal) dmg = true; return; }
      flush();
      out.push(b === null ? streamPlain(l) : at + '{r}' + (b ? '-' : '') + b + '{/}'); // (a save-or-bite card: "{r}Denny{/}: CON save ... SAVED", then the poison's dice line and its total)
    });
    flush();
    // (a move's head said what it rolled in total; the lines under it say what each creature took)
    if (dmg) out = out.map(function (l, i) { return isRun[i] || typeof l !== 'string' ? l : l.replace(RE_TOTAL, ''); });
    return out;
  };
})();
