/* DRAGONSLEEP — 5E-flavoured, FF-simple rules. Mechanics from the SRD 5.1 (CC BY 4.0):
   ability modifiers, proficiency, class tables, spell slots, XP by CR. */
'use strict';
(function () {
  var DS = window.DS;
  var R = DS.R = {};
  R.ABIL = ['str', 'dex', 'con', 'int', 'wis', 'cha'];
  R.XP_LEVEL = [0, 0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000, 85000, 100000]; // xp needed to BE level n (5E 2014; 10-12 for DEEP16's NPCs past the cap, 09-30)
  R.CAP = 9; // the dwarven expansion raises the cap 5 -> 9 (spec §9) ...
  R.cap = function () { return DS.G && DS.G.flags && DS.G.flags.lakeDone ? R.CAP : 5; }; // ... once the chuul is dead: the base game stays capped at 5
  R.CR_XP = { '0': 10, '1/8': 25, '1/4': 50, '1/2': 100, '1': 200, '2': 450, '3': 700, '4': 1100, '5': 1800, '6': 2300, '7': 2900, '8': 3900, '9': 5000 };
  R.prof = function (lvl) { return lvl >= 9 ? 4 : lvl >= 5 ? 3 : 2; };
  // (10-12: the SRD 5.1's rows, for DEEP16's class NPCs past the heroes' cap -- the druid to twelve, Griz 09-29: "game probably gonna get to
  // the big boys at some point"; 09-30: "the above 9's we're just prepping in case we have combat involving special NPCs")
  var SLOTS_FULL = { 1: [2], 2: [3], 3: [4, 2], 4: [4, 3], 5: [4, 3, 2], 6: [4, 3, 3], 7: [4, 3, 3, 1], 8: [4, 3, 3, 2], 9: [4, 3, 3, 3, 1], 10: [4, 3, 3, 3, 2], 11: [4, 3, 3, 3, 2, 1], 12: [4, 3, 3, 3, 2, 1] };
  var SLOTS_HALF = { 1: [], 2: [2], 3: [3], 4: [3], 5: [4, 2], 6: [4, 2], 7: [4, 3], 8: [4, 3], 9: [4, 3, 2], 10: [4, 3, 2], 11: [4, 3, 3], 12: [4, 3, 3] };

  R.CLASSES = {
    fighter: {
      name: 'Fighter', hd: 10, saves: ['str', 'con'], armor: ['light', 'medium', 'heavy', 'shield'], weapons: ['simple', 'martial'],
      primary: 'str', asi: { str: 2 }
    },
    wizard: {
      name: 'Wizard', hd: 6, saves: ['int', 'wis'], armor: ['robe'], weapons: ['dagger', 'dart', 'sling', 'quarterstaff', 'lightcrossbow'],
      caster: 'full', cast: 'int', primary: 'int', asi: { int: 1, con: 1 }
    },
    rogue: {
      name: 'Rogue', hd: 8, saves: ['dex', 'int'], armor: ['light'], weapons: ['simple', 'handcrossbow', 'longsword', 'rapier', 'shortsword'],
      primary: 'dex', asi: { dex: 2 }
    },
    paladin: {
      name: 'Paladin', hd: 10, saves: ['wis', 'cha'], armor: ['light', 'medium', 'heavy', 'shield'], weapons: ['simple', 'martial'],
      caster: 'half', cast: 'cha', primary: 'str', asi: { str: 1, cha: 1 }
    },
    // the other eight SRD 5.1 classes (09-28, the class NPCs: handoff-2026-09-28-npc-classes-to-six.md). No hero of the four
    // is one of these; DEEP16's class NPCs (deep16/js/classes.js) are built on the same numbers, and the 8-bit guests may be
    barbarian: {
      name: 'Barbarian', hd: 12, saves: ['str', 'con'], armor: ['light', 'medium', 'shield'], weapons: ['simple', 'martial'],
      primary: 'str', asi: { str: 2 }, unarmored: 'con'
    },
    bard: {
      name: 'Bard', hd: 8, saves: ['dex', 'cha'], armor: ['light'], weapons: ['simple', 'handcrossbow', 'longsword', 'rapier', 'shortsword'],
      caster: 'full', cast: 'cha', primary: 'cha', asi: { cha: 2 }
    },
    cleric: {
      name: 'Cleric', hd: 8, saves: ['wis', 'cha'], armor: ['light', 'medium', 'shield'], weapons: ['simple'], // (heavy: the Life domain's alone -- R.armorTypes, 11-25)
      caster: 'full', cast: 'wis', primary: 'wis', asi: { wis: 2 }
    },
    druid: {
      name: 'Druid', hd: 8, saves: ['int', 'wis'], armor: ['light', 'medium', 'shield'], weapons: ['club', 'dagger', 'dart', 'javelin', 'mace', 'quarterstaff', 'scimitar', 'sickle', 'sling', 'spear'],
      caster: 'full', cast: 'wis', primary: 'wis', asi: { wis: 2 }
    },
    monk: {
      name: 'Monk', hd: 8, saves: ['str', 'dex'], armor: [], weapons: ['simple', 'shortsword'],
      primary: 'dex', asi: { dex: 2 }, unarmored: 'wis'
    },
    ranger: {
      name: 'Ranger', hd: 10, saves: ['str', 'dex'], armor: ['light', 'medium', 'shield'], weapons: ['simple', 'martial'],
      caster: 'half', cast: 'wis', primary: 'dex', asi: { dex: 2 }
    },
    sorcerer: {
      name: 'Sorcerer', hd: 6, saves: ['con', 'cha'], armor: [], weapons: ['dagger', 'dart', 'sling', 'quarterstaff', 'lightcrossbow'],
      caster: 'full', cast: 'cha', primary: 'cha', asi: { cha: 2 }
    },
    warlock: {
      name: 'Warlock', hd: 8, saves: ['wis', 'cha'], armor: ['light'], weapons: ['simple'],
      caster: 'pact', cast: 'cha', primary: 'cha', asi: { cha: 2 }
    }
  };
  // the warlock's Pact Magic (SRD 5.1): few slots, all of one level, back on a short rest
  var SLOTS_PACT = { 1: [1], 2: [2], 3: [0, 2], 4: [0, 2], 5: [0, 0, 2], 6: [0, 0, 2], 7: [0, 0, 0, 2], 8: [0, 0, 0, 2], 9: [0, 0, 0, 0, 2], 10: [0, 0, 0, 0, 2], 11: [0, 0, 0, 0, 3], 12: [0, 0, 0, 0, 3], 13: [0, 0, 0, 0, 3], 14: [0, 0, 0, 0, 3] }; // (13 and 14, SRD 5.1: 11-25, the Pact of the Fae King's 14th on a warlock stood past 9 by name)
  R.slotsFor = function (h) {
    var c = R.CLASSES[h.cls];
    if (c.caster === 'full') return (SLOTS_FULL[h.lvl] || []).slice();
    if (c.caster === 'half') return (SLOTS_HALF[h.lvl] || []).slice();
    if (c.caster === 'pact') return (SLOTS_PACT[h.lvl] || []).slice();
    return [];
  };
  R.sneakDice = function (lvl) { return Math.ceil(lvl / 2) + 'd6'; };

  // ---------------------------------------------------------------- hero construction
  R.makeHero = function (id, level) {
    var d = DS.DATA.heroes[id];
    var h = {
      id: id, name: d.name, cls: d.cls, lvl: d.level, xp: R.XP_LEVEL[d.level], base: JSON.parse(JSON.stringify(d.abil)),
      abil: JSON.parse(JSON.stringify(d.abil)), maxhp: d.hp, hp: d.hp, equip: JSON.parse(JSON.stringify(d.equip)),
      known: (d.spells || []).slice(), feats: {}, conds: {}, ko: false, subclass: null, look: d.look, weapon: d.weaponArt,
      skills: d.skills || {}, saveProf: d.saveProf || R.CLASSES[d.cls].saves, attuned: [] // (the kit bonds at the refresh below)
    };
    h.subclass = d.subclassStart || null;
    if (d.featIds) h.featIds = d.featIds.slice(); // (a register's own feats: Pyro's Symmetric Fighting, 11-12)
    R.refresh(h, true);
    while (level && h.lvl < level) { h.xp = R.XP_LEVEL[h.lvl + 1]; R.levelUp(h); }
    R.settlePicks(h); // (a hero made at a level stands with the build's picks; an archetype still waits, as it always has)
    h.hp = h.maxhp;
    if (R.prepCount(h)) h.prepared = R.prepDefault(h); // a caster walks in with the build's day prepared
    return h;
  };
  // restore per-rest resources; long = long rest
  R.refresh = function (h, long) {
    var f = h.feats;
    if (f) delete f.dues; // (Fortune's Due, the second game's feat: its Dues all gone at a rest -- deep16/js/features.js, 10-30)
    if (f && long) delete f.drafted; // (Second Draft, the second game's feat: its swap again after a long rest -- deep16/js/house.js H.secondDraft, 10-31)
    if (f && !long && h.cls === 'paladin' && R.hasFeat(h, 'untempled')) f.lay = Math.min(5 * h.lvl, (f.lay || 0) + Math.floor(5 * h.lvl / 2)); // (Untempled, the second game's feat: the pool back by half at a short rest -- 10-30)
    if (h.cls === 'fighter') { f.secondWind = 1; f.actionSurge = 1; if (long) f.indomitable = h.lvl >= 9 ? 1 : 0; }
    // our fighters' uses on a story sheet (11-03, the leveling lane item 13: Barley asked his archetype at 3): the Drillyard's openings back at any rest, the Threshing Floor's Up
    // Off the Floor at a long one -- as deep16/js/classes.js NPC.sheet lays them on a class card
    if (h.cls === 'fighter' && h.lvl >= 3 && h.subclass === 'the Drillyard') f.openings = h.lvl >= 7 ? 3 : 2;
    if (h.cls === 'fighter' && h.lvl >= 3 && h.subclass === 'the Threshing Floor' && long) f.upOff = 1;
    if (h.cls === 'paladin') { f.channel = h.lvl >= 3 ? 1 : 0; if (long) { f.lay = 5 * h.lvl; f.relentless = 1; } }
    if (h.cls === 'wizard' && long) f.arcaneRecovery = 1;
    // the other eight classes' per-rest resources (SRD 5.1; 09-28, the class NPCs)
    if (h.cls === 'barbarian' && long) f.rage = h.lvl >= 17 ? 6 : h.lvl >= 12 ? 5 : h.lvl >= 6 ? 4 : h.lvl >= 3 ? 3 : 2;
    if (h.cls === 'bard' && (long || h.lvl >= 5)) f.inspiration = Math.max(1, DS.mod(h.abil.cha)); // (Font of Inspiration at 5: a short rest too)
    if (h.cls === 'cleric') f.channel = h.lvl >= 18 ? 3 : h.lvl >= 6 ? 2 : h.lvl >= 2 ? 1 : 0;
    if (h.cls === 'druid') f.wildShape = h.lvl >= 2 ? 2 : 0;
    if (h.cls === 'monk') { f.ki = h.lvl >= 2 ? h.lvl : 0; if (long) f.wholeness = h.lvl >= 6 ? 1 : 0; }
    if (h.cls === 'sorcerer' && long) f.sorcery = h.lvl >= 2 ? h.lvl : 0;
    if (h.cls === 'warlock') { h.slotsMax = R.slotsFor(h); h.slots = h.slotsMax.slice(); } // (Pact Magic comes back on a short rest)
    if (long) {
      h.slotsMax = R.slotsFor(h);
      h.slots = h.slotsMax.slice();
      var flame = h.conds && h.conds.continualFlame; // (a Continual Flame never goes out: it outlasts the night)
      h.hp = h.maxhp; h.ko = false; h.conds = {};
      if (flame) h.conds.continualFlame = flame;
      if (h.id === 'lymen') f.relentless = 1;
    }
    if (!h.slots) { h.slotsMax = R.slotsFor(h); h.slots = h.slotsMax.slice(); }
    if (long && h.equip && h.feats) R.wandDawn(h); // (a wand's charges at dawn: 1d6 + 1 back -- the Wand of Web, 11-15)
    if (h.attuned) R.attune(h); // (any rest: what is worn bonds, what was taken off lets go -- 10-06, the menus' attunement)
    if (h.equip) R.ward(h); // (and a condition a worn thing bars ends on him -- the Periapt against a poison he carried to it, 10-07; after the bonds, which decide what works)
  };
  R.levelUp = function (h) {
    var msgs = [], c = R.CLASSES[h.cls];
    h.lvl++;
    var gain = c.hd + DS.mod(h.abil.con); // RULED 09-25 (Griz): a max hit die at every level
    gain = Math.max(1, gain);
    h.maxhp += gain; h.hp += gain;
    msgs.push(h.name + ' is now level ' + h.lvl + '! Max HP +' + gain + '.');
    var oldMax = h.slotsMax || [];
    h.slotsMax = R.slotsFor(h);
    h.slots = h.slots || [];
    for (var i = 0; i < h.slotsMax.length; i++) h.slots[i] = (h.slots[i] || 0) + (h.slotsMax[i] - (oldMax[i] || 0));
    var d = DS.DATA.heroes[h.id];
    var lu = (d.levels && d.levels[h.lvl]) || {};
    var asks = [], said = []; // (what this level gives that the player chooses, the build's default already taken: R.ask below, the level-up pick -- 10-14; `said`, its lines)
    if (lu.expertise) { // (the sheet's pair, less any the 1st level's choice took -- R.expert1, 11-03 -- topped up from her other skills)
      var e1L = R.expert1(h), exL = lu.expertise.filter(function (x) { return e1L.indexOf(x) < 0; });
      Object.keys(h.skills || {}).forEach(function (k) { if (exL.length < lu.expertise.length && e1L.indexOf(k) < 0 && exL.indexOf(k) < 0 && (h.expertise || []).indexOf(k) < 0) exL.push(k); });
      lu = Object.assign({}, lu, { expertise: exL });
    }
    if (lu.expertise) { h.expertise = (h.expertise || []).concat(lu.expertise); said.push('Expertise: ' + lu.expertise.join(', ') + '.'); msgs.push(said[said.length - 1]); asks.push({ kind: 'expertise', need: lu.expertise.length, took: lu.expertise.slice() }); }
    if (lu.asi || R.asiLevels(h.cls).indexOf(h.lvl) >= 0) { // (the class's levels for a sheet that does not name one: Brann at 6, 10-14 -- "I just clicked brann from L5 to L6 and expected choices")
      var asi = lu.asi || c.asi, parts = [], got = {};
      Object.keys(asi).forEach(function (k) { var to = Math.min(20, h.abil[k] + asi[k]); got[k] = to - h.abil[k]; h.abil[k] = to; parts.push(k.toUpperCase() + ' +' + asi[k]); });
      asks.push({ kind: 'asi', need: 2, took: got });
      said.push('Ability scores: ' + parts.join(', ') + '.'); msgs.push(said[said.length - 1]);
      var want = h.lvl * Math.max(1, c.hd + DS.mod(h.abil.con)), base = h.maxhp - ((h.conds && h.conds.aid) || 0); // CON counts back to level 1
      if (base < want) { h.hp += want - base; h.maxhp += want - base; }
    }
    var nlearn = msgs.length, wholeList = h.cls === 'paladin'; // (one who prepares from the whole class list, R.prepPool: nothing is "learned" -- what opens is a spell level)
    var tookN = [], tookC = [], book = h.cls === 'wizard'; // (a wizard's two for the book and his cantrip at 4 are his to choose: the sheet's are the default)
    if (lu.learn) lu.learn.forEach(function (s) { if (h.known.indexOf(s) < 0) { h.known.push(s); (DS.DATA.spells[s].level ? tookN : tookC).push(s); if (!wholeList) { msgs.push(h.name + ' learns ' + DS.DATA.spells[s].name + '.'); if (book) said.push(msgs[msgs.length - 1]); } } });
    if (book && lu.learn) {
      var nN = lu.learn.filter(function (s) { return DS.DATA.spells[s] && DS.DATA.spells[s].level; }).length, nC = lu.learn.length - nN;
      if (nN) asks.push({ kind: 'spells', need: nN, took: tookN });
      if (nC) asks.push({ kind: 'cantrip', need: nC, took: tookC });
    }
    // a new spell level for a whole-list preparer: the spells it opens (10-13, the level-up pick §6 -- "Lymen learns Heroism" after a rung, when he had prepared it since 2nd;
    // Griz: "Pretty sure I did the ladder and it said Lymen learned heroism after, even though he had it to prep before the fight")
    if (wholeList && h.slotsMax.length > oldMax.length) {
      var nL = h.slotsMax.length, oathL = R.oathSpells(h), opens = R.PALADIN_SPELLS.filter(function (id) { var sp = DS.DATA.spells[id]; return sp && sp.level === nL && !sp.ritual && oathL.indexOf(id) < 0; });
      if (opens.length) msgs.push(h.name + ' can prepare level ' + nL + ' spells now: ' + opens.map(function (id) { return DS.DATA.spells[id].name; }).join(', ') + '.');
    }
    if (h.prepared && msgs.length > nlearn) msgs.push('New spells are prepared after a long rest.'); // (SRD: the day is chosen on waking)
    if (lu.subclass) { h.subclass = lu.subclass; msgs.push(h.name + ': ' + lu.subclass + '.'); }
    // (no default: RULED 09-24, the player's choice. A sheet with no list of its own -- Barley's, Lymen's -- is asked the class's, R.SUBCLASSES, by the class's word: the
    // leveling lane item 13, 11-03 -- RULED 10-31, Griz, "Agreed, when main story character classes are built out", the four asked their subclass in the second game)
    if (lu.choose === 'archetype') { var scA = !d.archetypes && R.SUBCLASSES[h.cls], askA = { kind: 'archetype', need: 1, took: null }; if (scA) askA.word = scA.word; asks.push(askA); said.push(h.name + ' has a choice to make.'); msgs.push(said[said.length - 1]); }
    if (h.subclass && R.subAsks) R.subAsks(h, h.lvl).forEach(function (a) { asks.push(a); }); // (an archetype's own options as their count grows: the Drillyard's plays, three at 3 and five at 7 -- deep16/js/classes.js)
    if (h.cls === 'fighter' && h.subclass === 'the Drillyard' && h.lvl === 7 && h.feats.openings != null) h.feats.openings++; // (its third opening at 7)
    if (asks.length) R.ask(h, h.lvl, asks);
    // (the lines that told the build's picks, and one that says what is to choose: R.gainXP shows that one in their place, the pick page next -- 10-14, Griz: "all the old
    // level up text played before picker opened"; the climb's and the ladder's cards read the lines as they were)
    msgs.asked = said; msgs.chooses = asks.length ? R.choosesLine(h, asks) : '';
    (lu.feats || []).forEach(function (t) { if (typeof t === 'string') msgs.push(t); else if (t && (!t.sub || t.sub === h.subclass)) msgs.push(t.t); }); // (a subclass's own line: { sub, t } -- 11-03)
    if (h.cls === 'paladin') { h.feats.lay = (h.feats.lay || 0) + 5; if (h.lvl === 3) h.feats.channel = 1; }
    if (h.cls === 'rogue' && h.lvl % 2 === 1) msgs.push('Sneak Attack is now ' + R.sneakDice(h.lvl) + '.');
    if (h.lvl === 5 && (h.cls === 'fighter' || h.cls === 'paladin')) msgs.push('Extra Attack: two attacks with FIGHT.');
    if (h.lvl === 3 && h.cls === 'fighter' && h.subclass === 'Champion') msgs.push('Champion: critical hits on 19 or 20.'); // (a sheet that names the Champion; one asked says its choice)
    if (h.lvl === 5 && h.cls === 'rogue') msgs.push('Uncanny Dodge: the first hit each round is halved.');
    if (h.cls === 'fighter' && h.lvl === 9) h.feats.indomitable = 1;
    return msgs;
  };
  R.gainXP = function (h, xp) {
    var msgs = [];
    var cap = R.cap();
    if (h.lvl >= cap) { h.xp = R.XP_LEVEL[cap]; return msgs; } // at the cap nothing banks (so the chuul isn't a jump to 9)
    h.xp += xp;
    while (h.lvl < cap && h.xp >= R.XP_LEVEL[h.lvl + 1]) {
      var m = R.levelUp(h), asked = m.asked || [], put = false;
      // (a level that asks keeps its lines for its own pick page, said just before it -- 10-16, Griz: "Superfluous "Barley chooses next" box - i.e. why not level
      // barley right then, followed by Aurdin levels up, then leveling him up"; js/menu.js MN.openPicks says rec.lines. No one to ask (DS.autoPicks): said here, as before)
      var rec = m.chooses && !DS.autoPicks ? (h.picks || []).filter(function (p) { return p.lvl === h.lvl; }).pop() : null;
      if (rec) { rec.lines = m.filter(function (x) { return asked.indexOf(x) < 0; }); continue; }
      m.forEach(function (x) { if (asked.indexOf(x) < 0) msgs.push(x); else if (!put) { put = true; msgs.push(m.chooses); } }); // (the pick page follows: what is to choose, not the build's picks)
      if (m.chooses && !put) msgs.push(m.chooses);
    }
    if (h.lvl >= cap) h.xp = R.XP_LEVEL[cap];
    return msgs;
  };
  R.nextXP = function (h) { return h.lvl >= R.cap() ? null : R.XP_LEVEL[h.lvl + 1]; };

  // ------------------------------------------------------------------ what a fight pays, one copy for both games (lifted 10-14 out of js/battle.js finish, so the grid's
  // roam pays by the same rules -- the party-token map lane §6d, RULED 10-14, Griz: "perfect for the roam seat"). Each piece reads the 8-bit's monster records; the
  // dice come in from the game calling it (the 8-bit's DS.roll and DS.rng; DEEP16's D.roll and D.rand)
  // the kill tally (DS.G.kills): one more of each 8-bit id that fell, and of it in its zone -- the quota clock's fork reads the crawlers (fiveUp, below)
  R.tally = function (K, ids, zone) { ids.forEach(function (id) { K[id] = (K[id] || 0) + 1; if (zone) K[zone + ':' + id] = (K[zone + ':' + id] || 0) + 1; }); };
  // the XP: the pool divided by those standing and each guest fielded and standing (RULED 10-05, Griz: "count guests as 'standing' for xp."), banked by the heroes
  // standing only. Returns { each, ups (the level-up lines), line }
  R.shareXP = function (xp, living, guestsUp) {
    var each = living.length ? Math.floor(xp / (living.length + (guestsUp || 0))) : 0, ups = [];
    living.forEach(function (h) { ups = ups.concat(R.gainXP(h, each)); });
    return { each: each, ups: ups, line: each ? 'Each fighter standing gains ' + each + ' XP.' : '' };
  };
  // a won fight's spoils: coin and salvage, the drops (each foe's in turn, as the dice fall), and the parts someone standing has the skill to harvest. foes: [{ m: its 8-bit
  // monster, fled, surrendered }] -- one that fled leaves nothing, one that yielded keeps its parts; hands: the heroes standing; dice: { roll(expr) -> a number, rng() -> [0, 1) };
  // give(id, n) puts a thing in the pack. The coin is the caller's to add. Returns { silver, lines }
  R.spoils = function (foes, hands, dice, give) {
    var silver = 0, drops = [], got = {}, order = [], lines = [];
    foes.forEach(function (f) {
      if (f.fled) return;
      if (f.m.silver) silver += dice.roll(f.m.silver);
      (f.m.drops || []).forEach(function (d) { if (dice.rng() < d.chance) drops.push(d.item); });
    });
    if (silver) lines.push('Found ' + silver + ' sp in coin and salvage.');
    drops.forEach(function (id) { give(id, 1); lines.push('Found ' + DS.DATA.items[id].name + '!'); });
    foes.forEach(function (f) {
      if (f.surrendered || f.fled) return;
      (f.m.parts || []).forEach(function (pt) {
        var h = hands.filter(function (x) { return pt.skill.some(function (s) { return x.skills && x.skills[s] != null; }); })[0];
        if (!h) return;
        if (!got[pt.item]) { got[pt.item] = { n: 0, who: h.name }; order.push(pt.item); }
        got[pt.item].n++;
      });
    });
    order.forEach(function (id) { give(id, got[id].n); lines.push(got[id].who + ' harvests ' + DS.DATA.items[id].name + (got[id].n > 1 ? ' x' + got[id].n : '') + '.'); });
    return { silver: silver, lines: lines };
  };
  // the landlord fed from the bucket: a quarter again what killing it pays (RULED 09-30e, Griz: "let's make it 125% the xp they get if they kill it"), once (js/events.js EV.fedXp)
  R.fedPool = function () { var m = DS.DATA.monsters.otyugh; return Math.round(1.25 * ((m && m.xp) || 0)); };
  // the five brought up -- the rope, the Keeper beaten, the stair drained (js/events.js fiveUp, js/deep.js S.dryStair, the roam's floor): the flag, the tokens for Edric's book,
  // and the quota clock's fork, the stock (Griz 09-17e) -- one copy (10-14, the roam lane §6c: the roam set the flag alone, so Edric had nothing to take). The lines are the scene's
  R.fiveUp = function (flags, give, kills) {
    flags.fiveRecovered = 1; give('fivetokens', 1);
    if (((kills || {}).crawler || 0) >= 6) flags.stockDead = 1;
  };
  // bring an older save's heroes up to the current rules (spells cut, choices added since)
  R.migrate = function (h) {
    if (h.lvl <= 5 && h.xp >= R.XP_LEVEL[6]) h.xp = R.XP_LEVEL[6] - 1; // XP banked under the old cap of 5: one step short of 6, no more
    h.known = (h.known || []).filter(function (id) { return !!DS.DATA.spells[id]; });
    // the day's spells (AMENDED 09-27): an older save's casters wake with the build's picks, as a new hero does
    if (h.prepared) h.prepared = h.prepared.filter(function (id) { return !!DS.DATA.spells[id]; });
    else if (R.prepCount(h)) h.prepared = R.prepDefault(h);
    // RULED 09-25: every level is a max hit die. An older save's heroes catch up (Aid's +5 set aside first).
    var c = R.CLASSES[h.cls], want = h.lvl * Math.max(1, c.hd + DS.mod(h.abil.con)), base = h.maxhp - ((h.conds && h.conds.aid) || 0);
    if (base < want) { h.maxhp += want - base; h.hp += want - base; }
    // (09-25 put Wizard's Robes on an Aurdin with an empty armour slot; RULED 10-20, Griz: "Start him with no armour and leave the Wizard's Robes for later" --
    // he starts in his Red Mantle and wears the robes when he gets them, so an empty slot stays empty: one taken off is not put back on)
    if (h.id === 'aurdin' && DS.DATA.spells.findfamiliar && h.known.indexOf('findfamiliar') < 0) h.known.push('findfamiliar'); // 09-29: the ritual in his book
    // what his sheet says is due by his level, learned now (10-01c: Aurdin's book filled to the SRD's count -- "match SRD expectations when possible" --
    // an older save's Aurdin had fewer; nothing is taken away, a sheet's spell included)
    var dd = DS.DATA.heroes[h.id];
    if (dd && dd.levels && h.known && !h.guest) {
      // (a level whose spells the player chose keeps his choice: the sheet's pair for it is not due -- 10-14, the level-up pick)
      var due = (dd.spells || []).slice(); for (var lv = 2; lv <= h.lvl; lv++) if (!R.chosen(h, lv, 'spells')) due = due.concat((dd.levels[lv] && dd.levels[lv].learn) || []);
      due.forEach(function (s) { if (DS.DATA.spells[s] && h.known.indexOf(s) < 0) h.known.push(s); });
    }
    var d = DS.DATA.heroes[h.id], arch = (d && d.archetypes) || [];
    if (arch.length && h.lvl >= 3 && !arch.some(function (a) { return a.name === h.subclass; })) { h.subclass = null; if (!R.asking(h, 'archetype')) R.ask(h, 3, [{ kind: 'archetype', need: 1, took: null }]); }
    R.pendSync(h);
    if (!h.attuned) { h.attuned = []; R.attune(h); } // (10-06: an older save's heroes keep what works on them now -- bonded on load)
  };
  R.isArch = function (h, name) { return h.subclass === name; };

  // ---------------------------------------------------------------- the level-up pick (10-14, the level-up pick lane; Griz: "this will be taking over that function and
  // including all class level choices (at least the 4 for the game for now)"; the screen's shape his 10-06 "4 - lean", the build's picks his 10-14 "1-3 lean").
  // What a level gives that the player chooses -- the ability scores at 4 and 8 (the fighter's at 6), a wizard's two spells a level and his cantrip at 4, the
  // rogue's Expertise at 6 and her archetype at 3 (the climb's rule since 09-27, deep16/js/climb.js, now read from the sheet's levels) -- R.levelUp takes the
  // build's default at once, so the AI, the benches, the ladder's card and any path that never asks keep today's numbers, and leaves an ask on the sheet:
  // `h.picks`, one record a level { lvl, asks: [{ kind, need, took }] }. The one pick page (js/menu.js MN.openPicks) shows each with the default marked, and
  // R.applyPick swaps the default for the player's. An archetype has no default (RULED 09-24, the player's choice in this game): it waits, as it always did.
  // `h.chose[lvl]` keeps what was chosen (R.migrate reads it); `h.pendingChoice` is the flag the 8-bit's field opens the page on ('archetype' while one waits,
  // so the benches' own archetype line still finds it).
  // The wizard's list (the climb's, lifted here 10-14: the 8-bit game's spells, Misty Step, the class NPCs' built 09-28, ours of 10-14) and his cantrips
  R.WIZARD_SPELLS = ['burninghands', 'magicmissile', 'shield', 'sleep', 'detectmagic', 'mageArmor', 'thunderwave', 'scorchingray', 'shatter', 'web',
    'holdperson', 'mistystep', 'fireball', 'lightningbolt', 'icestorm', 'greaterinvisibility', 'stoneskin', 'coneofcold', 'holdmonster', 'ropetrick', 'tinyhut',
    'colorspray', 'grease', 'hideouslaughter', 'falselife', 'expeditiousretreat', 'longstrider', 'protectionfromevilandgood', 'fogcloud',
    'acidarrow', 'blur', 'mirrorimage', 'rayofenfeeblement', 'gustofwind', 'enlargereduce', 'magicweapon', 'invisibility', 'darkvision', 'seeinvisibility', 'continualflame', 'darkness',
    'haste', 'slow', 'hypnoticpattern', 'fear', 'vampirictouch', 'blink', 'protectionfromenergy', 'dispelmagic', 'stinkingcloud', 'sleetstorm', 'counterspell',
    'searingscourge', 'deathhandsscourge',
    // (11-03, the leveling lane -- Griz: "We should at least have their choices to 6 if not 9 before we divert usage to the inn": the SRD 5.1's wizard spells built on the grid that
    // the pick never offered -- at 7 he had three 4th-level spells to choose two from, at 9 two 5th-level)
    'charmperson', 'blindnessdeafness', 'flamingsphere', 'bestowcurse', 'fly',
    'banishment', 'blacktentacles', 'blight', 'confusion', 'dimensiondoor', 'fireshield', 'phantasmalkiller', 'polymorph', 'resilientsphere', 'walloffire',
    'cloudkill', 'conjureelemental', 'dominateperson', 'mislead', 'wallofstone'];
  R.WIZARD_CANTRIPS = ['firebolt', 'acidsplash', 'light', 'rayoffrost', 'shockinggrasp', 'chilltouch', 'poisonspray', 'truestrike', 'dancinglights'];
  // the subclass a class chooses, the SRD's and ours (10-14, the level-up pick §5, routed 10-08 from the GreyFang window; Griz, 10-14: "better build it for the
  // pocket DM as well, there are actual choices to work with"): `at` the class level it comes, `word` the SRD's name for it, the options with their `id` (the
  // Pocket DM's code word keeps it) and a line of what each does on the grid (deep16/js/features.js, grimoire.js, battle.js). A class not here has the SRD's
  // one alone (deep16/js/classes.js NPC.CLASSES[c].sub). The 8-bit's four read their own sheet's (content/heroes.json archetypes: Vivian's)
  R.SUBCLASSES = {
    barbarian: { at: 3, word: 'PRIMAL PATH', opts: [
      { id: 'berserker', name: 'Path of the Berserker', srd: true, desc: 'Frenzy: raging, a bonus-action attack each turn. At 6, Mindless Rage: no charm or fear while raging.' },
      { id: 'sand', name: 'Path of the Sand', desc: "Talmok's, the pit's own. First Blood: hurt and not raging, the reaction starts a rage. Down in the Sand: raging, once a turn a melee hit puts one Large or smaller down on a failed STR save. At 6, Answer Back: one who misses in melee gets a blow back, once a rage." }] }, // (once a rage: TRIMMED 11-25, his "Answer Back seems a little strong" -- deep16/js/features.js F.answerBack)
    // the fighter's (10-30, the leveling lane: leveling-srd-by-class.md §2.1 -- Griz: "I want the players to be making the same decisions at level up as they would be playing in a
    // version using the PHB and DMG", and of the choice at 3, "SRD compliance failures in this area have been a large oversight and are of increased priority re: usage"): the
    // Champion is the SRD's (R.champion: its Improved Critical and Remarkable Athlete), the Threshing Floor ours -- deep16/js/rules.js RU.hardGround, RU.startTurn, battle.js
    fighter: { at: 3, word: 'MARTIAL ARCHETYPE', opts: [
      { id: 'champion', name: 'Champion', srd: true, desc: 'Improved Critical: a critical on a 19 or 20. At 7, Remarkable Athlete: half proficiency to STR, DEX and CON checks and to initiative.' },
      { id: 'drillyard', name: 'the Drillyard', desc: "Ours, the drill yard's set plays. Two openings a short rest (three at 7), one play a turn, three plays known (five at 7) of eight: BIND (no reactions), BREAK STRIDE (10 ft less speed), PIN THE SHIELD (its shield off its AC), CALL THE MARK (friends' first hits +2), HOLD GROUND (not pushed, not knocked flat), TAKE THE LEGS (a STR save or prone), SPOOK (a WIS save or frightened), STRIKE BACK (a miss at you answered)." }, // (the Ledger's three, 11-25: deep16/js/classes.js NPC.OPTIONS.fighter)
      { id: 'threshing', name: 'the Threshing Floor', desc: "Barley's road, ours. Hard Ground: prone is no trouble -- no disadvantage on its own blows from the ground, no advantage for one beside it, up for 5 ft. Up Off the Floor: once a long rest, dropped to 0, it rises at its next turn with its fighter level + CON in HP, its first blow at advantage. At 7, Threshing: once a turn, one more weapon die on a prone foe." }] },
    // the paladin's (10-30, the leveling lane §8 D; leveling-srd-by-class.md §2.2; Griz: "i'd say yes", the oath after the Threshing Floor): Devotion is the SRD's (Sacred
    // Weapon, Turn the Unholy, its spells, the Aura of Devotion -- R.devotion, RU.devoted), the Green Return ours -- deep16/js/features.js F.greenAgain, M.onKill, F.holdGround
    paladin: { at: 3, word: 'SACRED OATH', opts: [
      { id: 'devotion', name: 'Oath of Devotion', srd: true, desc: 'Sacred Weapon: CHA to hit for a minute. Turn the Unholy. Protection from Evil and Good and Sanctuary always prepared (Lesser Restoration at 5). At 7, the Aura of Devotion: no charm within 10 ft.' },
      { id: 'greenreturn', name: 'the Oath of the Green Return', desc: "Lymen's road, ours: what falls, feeds. Longstrider always prepared (Barkskin and Spike Growth at 5, Daylight at 9). Channel Divinity -- GREEN AGAIN: an action, one at 0 HP within 30 ft stands with your paladin level in HP, and you lose as many; WHAT FALLS, FEEDS: your reaction as one you see drops within 30 ft, each friend within 10 ft of it 1d6 + CHA. At 7, the Aura of Deep Roots: you and friends within 10 ft cannot be pushed or knocked prone." },
      // (the Oath of the Ledger, ours: 2027-01-01 -- Griz, "build your lean - Ly is male tho ;)"; leveling-srd-by-class.md 7.1; deep16/js/features.js F.ledger, F.markDebt, F.callIn)
      { id: 'ledger', name: 'the Oath of the Ledger', desc: "Ours, Rekknar's: every hurt is a debt in his ledger. MARK THE DEBT (Channel Divinity), a bonus action: one that hurt a friend owes you for a minute; each time you hit it, that friend regains your CHA modifier. CALL IT IN after, an action: those that owe save WIS or are pulled 15 ft to you. At 7, the Aura of Arrears: one that owes you burns within 10 ft. Heroism and Hellish Rebuke always prepared (Warding Bond, Spiritual Weapon at 5; Bestow Curse, Slow at 9)." }] },
    cleric: { at: 1, word: 'DIVINE DOMAIN', opts: [
      { id: 'life', name: 'Life Domain', srd: true, desc: 'Disciple of Life: a healing spell heals 2 + its level more. At 2, Preserve Life (Channel Divinity); at 6, healing others heals the cleric too; at 8, Divine Strike.' },
      { id: 'window', name: 'the Window', desc: "Kat's: the menders of Tronupholen. The Hand on the Neck: a bonus-action touch, and the first blow to land on that one is rolled again. At 2, The Doubling; at 6, The Showing (Channel Divinity). Illusions always prepared." },
      { id: 'vigil', name: 'the Vigil', desc: "Torvald's: the Ward of the Dormant. Keeper's Ward: a bonus action, the next damage to one within 30 ft cut by 1d8 + level. At 2, Hold the Door (Channel Divinity); at 6, Wakeful: no magic sleep nearby. Wards always prepared." }] },
    ranger: { at: 3, word: 'RANGER ARCHETYPE', opts: [
      { id: 'hunter', name: 'Hunter', srd: true, desc: "Colossus Slayer: once a turn, 1d8 more to a foe that is already hurt." },
      { id: 'greyroad', name: 'the Grey Road', desc: "GreyFang's, the pit-master's way. Turn It Aside: the reaction adds WIS to the AC of one within 5 ft. Pit-Wise: rising and climbing cost less. At 7, Give Ground: the reaction steps back from a foe, and the next bow shot at it has advantage." }] },
    rogue: { at: 3, word: 'ROGUISH ARCHETYPE', opts: [
      { id: 'thief', name: 'Thief', srd: true, desc: 'Fast Hands: using an item is a bonus action. At 9, Supreme Sneak.' },
      { id: 'cutthroat', name: 'Cutthroat', desc: "The game's own (Vivian's other road). Stab Debut: any weapon attack (a bow's shot too) at a foe that hasn't had its first turn, then one more at it, the weapon's dice alone (no bonuses). At 9, Opening Night: advantage on initiative, and one that hasn't had its first turn makes no opportunity attack on her." }, // (RULED 10-31, Griz: "weapon attack")
      // (the Lampwright, ours: 11-03, the leveling lane -- Griz, "1 yes", built before the inn; leveling-srd-by-class.md 7.2; deep16/js/features.js F.lamp, light.js L.levelSeen)
      { id: 'lampwright', name: 'the Lampwright', desc: "Ours: the light she carries and the light she takes away. Wick-Lore: Light and Dancing Lights, by INT. Hooded Lamp: her own light never shows her. Pin the Light: her Cunning Action sets a mote on one within 30 ft (DEX save) -- no hiding, no help from being invisible, till her next turn. At 9, By Her Own Light: in light she made, her Sneak Attack needs no edge or friend." }] },
    warlock: { at: 1, word: 'OTHERWORLDLY PATRON', opts: [
      // (each with its list, 11-25 -- the beefiness check: the Fiend's line named two features and skipped its spells, so his eye could not set ours beside it; Griz: "9 - yes")
      { id: 'fiend', name: 'The Fiend', srd: true, desc: "Dark One's Blessing: a foe it drops gives temporary HP. Its list: Burning Hands and Command; Blindness/Deafness and Scorching Ray at 3; Fireball and Stinking Cloud at 5; Fire Shield and Wall of Fire at 7; Flame Strike (Hallow) at 9. At 6, Dark One's Own Luck: a d10 on a check or save, a short rest." },
      { id: 'mirror', name: 'The Mirror', desc: "Amara's. The Mirror's eye: nothing hides or goes invisible before the warlock, in light. Its own list: Glass Whisper and Command; Mirror Image (Detect Thoughts) at 3; Hypnotic Pattern (Clairvoyance) at 5; Greater Invisibility and Confusion at 7; Mislead and Dominate Person at 9." },
      // (the Pact of the Fae King, ours in the PHB Archfey's place -- 11-25, the leveling lane, Griz: "Build the pact"; his name, "lane 'Pact of the Fae King' that most recent draft";
      // cut to the SRD Fiend's weight. Tronupholen's, the Trickster in the glass: deep16/js/classes.js NPC.SUBS, deep16/js/features.js F.goneFromSight, F.pastime)
      { id: 'faeking', name: 'the Pact of the Fae King', desc: "Tronupholen's, the Trickster in the glass: he shows, never speaks. GLAMOUR: Disguise Self on herself at will. Its list: Sleep (Silent Image); Mirror Image (Suggestion) at 3; Hypnotic Pattern (Major Image) at 5; Greater Invisibility and Phantasmal Killer at 7; Mislead (Seeming) at 9. At 6, GONE FROM SIGHT: hit, the reaction makes her invisible till her next turn, a short rest. At 10 she can't be charmed; at 14, THE PASTIME." }] },
    // the druid's (10-30, the leveling lane: leveling-srd-by-class.md 6.2; RULED, Griz: "take leveling's leans and it can start building"): the Land, the SRD's, and the Pelt,
    // ours (deep16/js/features.js F.pelt; a druid of the Pelt has no land: deep16/js/classes.js)
    druid: { at: 2, word: 'DRUID CIRCLE', opts: [
      { id: 'land', name: 'Circle of the Land', srd: true, desc: "A land's circle spells always prepared, and its cantrip. At 6, Land's Stride: plain rough ground costs nothing." },
      { id: 'pelt', name: 'the Circle of the Pelt', desc: "Ours: the druid fights in its own body with a beast's parts on it. WEAR THE BEAST, a bonus action and a use of Wild Shape: CLAWS (1d8, WIS), HIDE (AC at least 13 + WIS) or HAUNCHES (10 ft more speed, up for 5 ft), and temporary HP twice the druid level; spells and concentration kept. At 6, two parts at once, the claws magical." }] },
    wizard: { at: 2, word: 'ARCANE TRADITION', opts: [
      { id: 'evocation', name: 'School of Evocation', srd: true, desc: 'Sculpt Spells: an evocation spares the friends caught in it. At 6, Potent Cantrip: a cantrip saved against still does half.' },
      { id: 'rimeglass', name: 'the Rimeglass', desc: "Willem's: illusion with the cold in it. Rime Doubles: a blow that breaks a Mirror Image slows the one who struck by 10 ft. At 6, Rime Step: an illusion cast, and the wizard is 10 ft off, away from the foes." },
      // (the Open Question, ours: 2027-01-02, Griz, "go on the aurdin seat/seats"; leveling-srd-by-class.md 8; deep16/js/traditions.js)
      { id: 'openquestion', name: 'the Open Question', desc: "Ours. The Wrong Answer: a foe that saves against your spell (1st level or higher) saves worse the next time, at disadvantage; once a foe between long rests. At 6, Tell the Others: the first friend to attack that foe has advantage." },
      { id: 'drystone', name: 'the Drystone', desc: "Ours. Lay a Course: an abjuration cast in a fight, Shield too, stands a ring of stones till your next turn ends: half cover for you and friends within 5 ft. At 6, Topple It: it falls on the foes beside it, STR save or prone." }] }
  };
  // an option by its id or its name, for a class
  R.subOpt = function (cls, key) { var s = R.SUBCLASSES[cls]; return s ? s.opts.filter(function (o) { return o.id === key || o.name === key; })[0] || null : null; };
  // a spell the story game gives only as a page (Griz, 10-06: "storygame some come by collecting pages only (find familiar, etc)"): the lane's list until the road
  // lane's walk decides -- every spell sheet in the world (content/items.json, `use.effect` 'learn'), Counterspell (his quest sheet) and Find Familiar (Ned's page).
  // The ladder and the climb offer them all ("ladder for sure")
  R.pageOnly = function (id) {
    if (id === 'counterspell' || id === 'findfamiliar') return true;
    var its = DS.DATA.items || {};
    return Object.keys(its).some(function (k) { var u = its[k] && its[k].use; return u && u.effect === 'learn' && u.spell === id; });
  };
  // the class's ability score improvement levels (SRD 5.1: 4, 8, 12, 16, 19; the fighter's 6 and 14 too, the rogue's 10). A hero's own sheet names its
  // own at its levels (content/heroes.json `asi`); one whose sheet names none at a level takes the class's increase there (R.CLASSES[c].asi), the default
  R.ASI_AT = { fighter: [4, 6, 8, 12, 14, 16, 19], rogue: [4, 8, 10, 12, 16, 19], _: [4, 8, 12, 16, 19] };
  // FEATS, taken in place of an ability score increase (SRD 5.1, Feats: "Using the optional feats rule, you can forgo taking that feature to take a feat of your choice instead.
  // You can take each feat only once ... If you ever lose a feat's prerequisite, you can't use that feat until you regain the prerequisite"; RULED 10-15 on the desk's lean (a), his
  // own feat on the level-up pick, both games -- the 10-14 "ASI as the SRD has it with no feat row" lifted for these). The pick's SCORES tab offers them, each worth the
  // whole increase; taken, the sheet's `featIds` holds it (R.hasFeat). The class NPCs' builds and the Pocket DM's keep their increases (lean (d))
  // (a feat's classes, 10-29, the leveling lane §2.1 -- Griz, 10-28: "we still have fighter feats showing greyed out on rogue leveling": `cls`, the classes whose pick
  // shows it greyed till its prerequisite is met; `any`, a feat any class may take, offered on another class's pick only when it can be taken (R.featOn). Every feat is
  // `any` since 10-30, as the PHB's are -- gated by a score, never a class (the leveling lane §2.2, Griz: "approaching SRD compliance silences this issue"))
  R.FEATS = {
    symmetric: { name: 'Symmetric Fighting', str: 17, style: 'twf', cls: ['fighter'], any: true, desc: 'Prerequisite: the Two-Weapon Fighting style. Weapon in the OFFHAND can be used with TWO WEAPON FIGHTING if it is the same weapon type as the main hand and char STR is 17 or higher. (A pair by the base weapon, magic or not; never a two-handed one.) TWIN STRIKE: both weapons in one attack at +2 -- one roll, and a hit lands each weapon\'s own damage, STR on both; it takes the Attack\'s swing and the bonus action, once a turn. With three attacks (the fighter\'s 11th), two swings of one Attack action may pay for it instead, once an Attack action -- so a turn is two Twin Strikes, and Action Surge brings another. ATTACK swings one weapon, and OFF HAND follows it.' }, // (his words, 10-15; TWIN STRIKE his design of 11-03 night)
    // Grappler (SRD 5.1, srd/05-feats.md; RULED 10-15, Griz: "1 - lets add grappler."): advantage against the one it grapples, and PIN -- deep16/js/battle.js; the grid's fights, where a hero grapples
    // Follow-Through (ours, 10-30 -- the leveling lane, leveling-srd-by-class.md 6.3; RULED, Griz: "take leveling's leans and it can start building"): the role of the PHB's
    // Great Weapon Master, ours -- the heavy blow's carry and the WIDE SWING (deep16/js/battle.js, features.js). `second`: the second game's alone, never on the first game's pick
    followthrough: { name: 'Follow-Through', str: 13, cls: [], any: true, second: true, desc: 'With a heavy melee weapon: a blow that drops a creature carries the damage past its last hit point to another foe within reach. Once a turn, before a swing, WIDE SWING: a hit deals twice your proficiency bonus more; a miss puts your next attack this turn at disadvantage. (STR 13, and a heavy melee weapon to use it -- a greataxe, a greatsword, a maul, a glaive, a halberd, a pike.)', heavy: true },
    // Held Breath (ours, 10-30 -- leveling-srd-by-class.md 6.3; the role of the PHB's Sharpshooter): not having moved yet this turn, ranged weapon attacks ignore half cover
    // and long range, and the first to hit deals one more weapon die (deep16/js/battle.js, rules.js RU.edges). DEX 13: a prerequisite past STR (R.featWant)
    heldbreath: { name: 'Held Breath', dex: 13, cls: [], any: true, second: true, desc: 'Not having moved yet this turn: your ranged weapon attacks this turn ignore half cover and take no disadvantage at long range, and the first that hits deals one more weapon die. (DEX 13.)' },
    // Long Guard (ours, 10-30 -- the leveling lane §8 B, leveling-srd-by-class.md 6.3; RULED, Griz: "go with the leans"): the role of the PHB's Polearm Master, ours -- KEEP BACK
    // and SET AGAINST THE CHARGE with a reach weapon (deep16/js/features.js F.keepBack, F.chargeStep; battle.js). `second`: the second game's alone
    longguard: { name: 'Long Guard', str: 13, cls: [], any: true, second: true, reachW: true, desc: 'With a reach weapon or a spear in hand: KEEP BACK -- your reaction when a creature you can see moves into your reach: a STR save (DC 8 + your proficiency bonus + your STR modifier) or it is pushed 5 ft back, out of your reach, and its move ends. SET AGAINST THE CHARGE -- one that came 20 ft or more straight at you this turn and stands within your reach: your next hit on it before the end of your next turn deals one more weapon die. (STR 13, and a reach weapon or a spear to use it -- a glaive, a halberd, a pike, a whip; a spear keeps them out of the squares beside you.)' }, // (the spear: RULED 2026-11-19, Griz, "we'll include spears in the feat")
    // Fortune's Due (ours, 10-30 -- the leveling lane §8 C, leveling-srd-by-class.md 6.3; RULED, Griz: "go with the leans"): the role of the PHB's Lucky, ours -- Dues from the
    // hero's own misses and failures, spent after the d20 (deep16/js/features.js F.fortuneAtk, F.fortuneSave; battle.js; deep16/js/rules.js RU.save). No prerequisite; `second`
    fortunesdue: { name: 'Fortune\'s Due', cls: [], any: true, second: true, desc: 'Each attack you miss, save you fail or check you fail gives you a Due (three at most; all gone at a short or long rest). After a d20 you rolled, spend every Due to add 1d4 apiece: on your attack rolls you are asked when they could turn a miss; on a save they are spent when their average would make it.' },
    // the first batch's four (10-30 -- the leveling lane §8 E, his "approve all in the side by side"; leveling-srd-by-class.md 2.3), each `second`: Hold the Thread (War
    // Caster's role: a lost concentration kept for a slot, deep16/js/magic.js M.concCheck), Untempled (Healer's: the Lay on Hands pool back by half at a short rest -- R.refresh,
    // deep16/js/pocket.js PK.shortRest), Sudden Dark (Skulker's: a flame put out, deep16/js/features.js), Stand In (Sentinel's and the Protection style's: a blow meant for a
    // friend beside taken on the hero's own AC, deep16/js/battle.js attack). `oneOf`: any one of those scores; `casts`, `lay`: spellcasting, Lay on Hands (R.featWant)
    holdthethread: { name: 'Hold the Thread', oneOf: ['int', 'wis', 'cha'], min: 13, casts: true, cls: [], any: true, second: true, desc: 'When you fail a CON save to keep your concentration, spend a spell slot of 1st level or higher and it succeeds instead (the lowest slot no higher than the spell\'s own, taken at once). (INT, WIS or CHA 13, and spellcasting.)' },
    untempled: { name: 'Untempled', cha: 13, lay: true, cls: [], any: true, second: true, desc: 'Your Lay on Hands pool comes back by half at a short rest. (CHA 13, and Lay on Hands.)' },
    suddendark: { name: 'Sudden Dark', dex: 13, cls: [], any: true, second: true, desc: 'A bonus action: one flame you can see within 30 ft that no magic made goes out -- a torch, a lantern, a candle, a brazier. (DEX 13.)' },
    standin: { name: 'Stand In', str: 13, cls: [], any: true, second: true, desc: 'Your reaction when an attack hits a friend within 5 ft of you: you lean in and take it -- the attack hits you instead if it beats your AC; else it misses. Neither of you moves. (STR 13.)' },
    // Soldiering (ours -- the name RULED 2026-11-20, Griz: "'Soldiering' is the feat name. Give it to the dwarves for now and see if it impacts combat art asks";
    // the leveling lane's 2026-11-20 sections, the formation training; RULED, Griz: "1 one feat", "2 - trained only, they'll have to use a
    // feat slot if they want to do it with the party, but should work with NPCs that have it", "1 wheel leaves" -- WHEEL off the Drillyard and onto this; the shield wall, its
    // cover and the pike rank with it; "properly balanced compared to the feats offered in the 2014 PHB/DMG"). Nothing alone: each part wants another trained one. A monster
    // or an NPC is trained by a trait on its block (deep16/js/features.js F.soldiering). `second`: the grid's alone
    soldiering: { name: 'Soldiering', str: 13, cls: [], any: true, second: true, desc: 'Formation training: each part works only beside others who are trained. WHEEL -- on your weapon hit on your turn, trade places with a trained friend within 5 ft who spends its reaction; no opportunity attacks. THE SHIELD WALL -- with a shield, a bonus action and your reaction set or leave it; joined to a trained mate beside, +2 AC, cover for those behind, and THE PUSH (a bonus action: each mate spends its reaction and shoves the foe ahead, STR save or 1d6 and 5 ft back, the wall stepping in). THE PIKE RANK -- a pike strikes through the wall at no penalty. THE PIKE WALL -- with a reach weapon and no shield, behind a set shield, a bonus action sets or leaves it: KEEP BACK on the square ahead of that shield and SET AGAINST THE CHARGE (as Long Guard), and your reaction braces the wall\'s push (+1 on its DC, at most +2) with a thrust after; you step with its march and push. With Long Guard, +2 on both. (STR 13.)' },
    // Second Draft (ours, 10-31 -- the leveling lane §8 item 4, RULED 10-30 "Second Draft next leveling session"; leveling-srd-by-class.md 2.3, near Ritual Caster's role): once a
    // long rest, at the end of a short rest, one prepared spell let go and another the hero could prepare taken up -- the second game's house (deep16/js/house.js H.secondDraft,
    // after THE WORLD's hour); the use spent is h.feats.drafted, gone at a long rest (R.refresh). `prep`: one who prepares spells (R.featWant)
    seconddraft: { name: 'Second Draft', int: 13, prep: true, cls: [], any: true, second: true, desc: 'Once a long rest, at the end of a short rest: let one prepared spell go and prepare another you could prepare in its place. (INT 13, and spells prepared.)' },
    grappler: { name: 'Grappler', str: 13, cls: ['fighter'], any: true, desc: 'Advantage on attack rolls against a creature you are grappling. PIN: your action, another grapple check -- won, you and it are both restrained till the grapple ends. (STR 13.)', grid: 'It acts in the grid\'s fights, where a hero grapples.' }
  };
  // the Drillyard's plays, WHEEL gone to the feat Soldiering (11-20, his "1 wheel leaves"): a sheet, a save or a card's word that still names it takes the first play it lacks in
  // its place (the formation seat's call, his to overrule) -- deep16/js/classes.js NPC.sheet and the unit, R.picksParse's card
  R.PLAYS = ['bind', 'breakstride', 'pinshield', 'callmark', 'holdground'];
  R.playsFix = function (ps) {
    if (!ps || ps.indexOf('wheel') < 0) return ps;
    var out = ps.filter(function (p) { return p !== 'wheel'; });
    ps.forEach(function (p) { if (p === 'wheel') { var g = R.PLAYS.filter(function (q) { return out.indexOf(q) < 0; })[0]; if (g) out.push(g); } });
    return out;
  };
  R.featIds = function () { return Object.keys(R.FEATS); };
  // a feat on a hero's pick: its own class's, or one any class may take whose prerequisite the hero meets on the scores before this increase (`took`)
  R.featOn = function (h, id, took) {
    var f = R.FEATS[id]; if (!f) return false;
    if (f.second && !window.D16) return false; // (a feat of the second game: the first game's pages load no grid, and its pick never shows one -- 10-30)
    if (!f.cls || f.cls.indexOf(h.cls) >= 0) return true;
    return !!f.any && !R.featWant(h, f, took);
  };
  // a feat's prerequisites, read on the scores before this increase (`took`): '' when met, else what it wants -- 'wants DEX 13'. Any score a feat names (10-30: past STR,
  // for the feats of ours -- the leveling lane's shared step)
  R.featWant = function (h, f, took) {
    var miss = R.ABIL.filter(function (k) { return f[k] && h.abil[k] - ((took && took[k]) || 0) < f[k]; })[0];
    if (miss) return 'wants ' + miss.toUpperCase() + ' ' + f[miss];
    // (one of several scores, spellcasting, Lay on Hands: the first batch's, 10-30)
    if (f.oneOf && !f.oneOf.some(function (k) { return h.abil[k] - ((took && took[k]) || 0) >= f.min; })) return 'wants ' + f.oneOf.map(function (k) { return k.toUpperCase(); }).join(', ').replace(/, (\w+)$/, ' or $1') + ' ' + f.min;
    if (f.casts && !(R.slotsFor(h).length > 0)) return 'wants spellcasting';
    if (f.lay && h.cls !== 'paladin') return 'wants Lay on Hands';
    if (f.prep && ['cleric', 'druid', 'paladin', 'wizard'].indexOf(h.cls) < 0) return 'wants prepared spells'; // (Second Draft: the SRD's four that prepare, 10-31)
    if (f.style && R.style(h) !== f.style) return 'wants the ' + ((R.STYLES && R.STYLES[f.style] && R.STYLES[f.style].name) || f.style) + ' style'; // (a fighting style first: Symmetric Fighting wants Two-Weapon Fighting -- 11-03 night, his "make two-weapon fighting an explicit pre-req for Symmetric")
    return '';
  };
  R.asiLevels = function (cls) { return R.ASI_AT[cls] || R.ASI_AT._; };
  // the picks in a word (the Pocket DM's cards carry a hero's picks into the fight's URL, 10-14): '+^' + level + a letter for the kind + ':' + the values --
  // '^6a:con2', '^4s:shatter-blur', '^4c:light', '^6e:Insight-Sleight_of_Hand', '^3r:Cutthroat' (a space as _)
  // (10-17, the Pocket DM's EDIT for a named card -- Griz: "full edit of torvald and aurdin and such": the spells it let go '^5d:bless', the class options
  // '^5i:agonizing-repelling' '^3m:twinned-careful' '^3p:blade' '^2l:mountain', the style '^1y:defense'; one value for the archetype, the pact, the land, the style)
  // (11-03: the Drillyard's plays '^3q:wheel-bind-holdground', a story fighter's chosen with his archetype -- R.subAsks)
  var PICK_L = { asi: 'a', spells: 's', cantrip: 'c', expertise: 'e', archetype: 'r', drop: 'd', invocations: 'i', metamagic: 'm', pact: 'p', land: 'l', style: 'y', plays: 'q', prey: 'h', hunterDef: 't' }; // (prey: the Hunter's Prey '^3h:giantkiller'; hunterDef: its Defensive Tactics '^7t:steelwill' -- 11-20)
  var PICK_ONE = { archetype: 1, pact: 1, land: 1, style: 1, prey: 1, hunterDef: 1 };
  R.PICK_OPTS = ['invocations', 'metamagic', 'pact', 'land', 'style', 'prey', 'hunterDef'];
  R.picksWord = function (picks) {
    var out = [];
    Object.keys(picks || {}).map(Number).sort(function (a, b) { return a - b; }).forEach(function (L) {
      var ch = picks[L] || {};
      Object.keys(PICK_L).forEach(function (k) {
        var v = ch[k]; if (v == null) return;
        var s = k === 'asi' ? Object.keys(v).filter(function (x) { return x === 'feat' ? !!v.feat : v[x] > 0; }).map(function (x) { return x === 'feat' ? 'f' + v.feat : x + v[x]; }).join('-') : // (a feat: 'f<id>', 10-15)
           PICK_ONE[k] ? String(v).replace(/ /g, '_') : v.map(function (x) { return String(x).replace(/ /g, '_'); }).join('-');
        out.push('^' + L + PICK_L[k] + ':' + s);
      });
    });
    return out;
  };
  R.picksParse = function (parts) {
    var picks = null, K = {}; Object.keys(PICK_L).forEach(function (k) { K[PICK_L[k]] = k; });
    (parts || []).forEach(function (p) {
      var m = /^\^(\d+)([a-z]):(.*)$/.exec(p); if (!m || !K[m[2]]) return;
      var L = +m[1], k = K[m[2]], s = m[3], v;
      if (k === 'asi') { v = {}; s.split('-').forEach(function (x) { var mm = /^(str|dex|con|int|wis|cha)([12])$/.exec(x), mf = /^f([a-z]+)$/.exec(x); if (mm) v[mm[1]] = +mm[2]; else if (mf && R.FEATS[mf[1]]) v.feat = mf[1]; }); }
      else if (PICK_ONE[k]) v = s.replace(/_/g, ' ');
      else v = s ? s.split('-').map(function (x) { return x.replace(/_/g, ' '); }) : [];
      picks = picks || {}; (picks[L] = picks[L] || {})[k] = v;
    });
    return picks;
  };
  // a hero made at a level (R.makeHero: the build's picks taken) given the player's instead, level by level -- each swap against what that level took
  // (h.chose); an archetype still waiting is chosen
  R.repick = function (h, picks) {
    Object.keys(picks || {}).map(Number).sort(function (a, b) { return a - b; }).forEach(function (L) {
      if (L > h.lvl) return;
      var ch = picks[L] || {}, made = (h.chose && h.chose[L]) || {}, asks = [], c = {};
      if (ch.archetype != null) {
        var recA = (h.picks || []).filter(function (r) { return r.asks.some(function (a) { return a.kind === 'archetype'; }); })[0];
        if (recA) R.applyPick(h, recA, { archetype: ch.archetype }); else h.subclass = ch.archetype;
      }
      ['asi', 'spells', 'cantrip', 'expertise'].forEach(function (k) { if (ch[k] != null && made[k] != null) { asks.push({ kind: k, need: 0, took: made[k] }); c[k] = ch[k]; } });
      if (asks.length) R.applyPick(h, { lvl: L, asks: asks }, c);
      if (ch.plays != null) h.plays = R.playsFix([].concat(ch.plays)); // (the sheet's own options a card's word names: the Drillyard's plays, 11-03)
      if (ch.style != null && L === R.STYLE_AT[h.cls]) h.style = ch.style;
    });
    R.subFeats(h); // (an archetype the word gave: its uses and its plays -- the Drillyard's openings, the Threshing Floor's rise)
    R.pendSync(h);
  };
  // the uses and the options a chosen archetype brings to a story sheet at once (11-03, the leveling lane item 13): the Drillyard's openings and, where none were chosen, its
  // plays (deep16/js/classes.js R.subFill: the class card's own first ones); the Threshing Floor's Up Off the Floor. R.refresh keeps them at the rests after
  R.subFeats = function (h) {
    var f = h.feats = h.feats || {};
    if (h.cls === 'rogue' && h.lvl >= 3 && h.subclass === 'the Lampwright') { h.known = h.known || []; ['light', 'dancinglights'].forEach(function (id) { if (h.known.indexOf(id) < 0) h.known.push(id); }); } // (Wick-Lore, the Lampwright's: 11-03)
    if (h.cls !== 'fighter' || h.lvl < 3) return;
    if (h.subclass === 'the Drillyard' && f.openings == null) f.openings = h.lvl >= 7 ? 3 : 2;
    if (h.subclass === 'the Threshing Floor' && f.upOff == null) f.upOff = 1;
    if (R.subFill) R.subFill(h);
  };
  // a story hero's choices of the first two levels, asked when the hero joins the party or begins the game as its lead (RULED 10-31, Griz: "If the leveling choices are
  // naturally made at 1-2 they can be made at 'start with that character' or 'character joins party' since we're starting everyone at 2"; the leveling lane item 13, 11-03):
  // the subclass a class takes at 1 or 2 (a wizard's tradition -- Aurdin's) with nothing marked (RULED 09-24, the player's choice), and the fighting style a class takes
  // at 1 or 2 (Barley's at 1, Lymen's at 2) with the sheet's marked. One record, `start` its page's word; false when there is nothing to ask, or it was chosen or is waiting
  R.askStart = function (h, word) {
    if (!h || !R.CLASSES[h.cls]) return false;
    var asks = [], at = [], sc = R.SUBCLASSES[h.cls], sa = R.STYLE_AT[h.cls], sf = R.STYLE_FOR[h.cls] || [];
    var waiting = function (k) { return (h.picks || []).some(function (p) { return p.start && p.asks.some(function (a) { return R.askKey(a) === k; }); }); };
    if (sc && sc.at <= 2 && sc.at <= h.lvl && !R.chosen(h, sc.at, 'archetype') && !waiting('archetype')) { asks.push({ kind: 'archetype', word: sc.word, need: 1, took: null }); at.push(sc.at); }
    if (sa && sa <= 2 && sa <= h.lvl && sf.length && !R.chosen(h, sa, 'style') && !waiting('style')) {
      var cur = R.style(h);
      asks.push({ kind: 'option', key: 'style', word: 'FIGHTING STYLE', need: 1, one: true, sheet: true, took: sf.indexOf(cur) >= 0 ? cur : null,
        rows: sf.map(function (k) { return { id: k, name: R.STYLES[k].name, desc: R.STYLES[k].words || '', max: 1 }; }) });
      at.push(sa);
    }
    // the rogue's Expertise at 1 (SRD 5.1: two of her skill proficiencies; his "4 yes" to the leaning seat, 11-03): her sheet's pair marked, the skills she has offered -- not one
    // a later level already made expert (one hired at 6)
    var dh = DS.DATA.heroes[h.id] || {};
    if (h.cls === 'rogue' && (dh.expertise || []).length && !R.chosen(h, 1, 'expertise1') && !waiting('expertise1')) {
      var e1 = R.expert1(h), later = (h.expertise || []).filter(function (x) { return e1.indexOf(x) < 0; }), sks = Object.keys(h.skills || {}).filter(function (k) { return later.indexOf(k) < 0; });
      asks.push({ kind: 'option', key: 'expertise1', word: 'EXPERTISE', need: Math.min(e1.length, sks.length), sheet: true, took: e1.filter(function (k) { return sks.indexOf(k) >= 0; }),
        rows: sks.map(function (k) { return { id: k, name: k, max: 1, desc: h.name + '\'s proficiency counts twice for ' + k + '.' + (k === 'Stealth' ? ' (HIDE reads Stealth.)' : '') }; }) });
      at.push(1);
    }
    if (!asks.length) return false;
    (h.picks = h.picks || []).push({ lvl: Math.min.apply(null, at), asks: asks, start: word || 'JOINS THE PARTY' });
    R.pendSync(h);
    return true;
  };
  R.ask = function (h, lvl, asks) { (h.picks = h.picks || []).push({ lvl: lvl, asks: asks }); R.pendSync(h); };
  R.asking = function (h, kind) { return (h.picks || []).some(function (p) { return p.asks.some(function (a) { return a.kind === kind; }); }); };
  R.pendSync = function (h) {
    if (h.picks && !h.picks.length) delete h.picks;
    if (h.picks) h.pendingChoice = R.asking(h, 'archetype') ? 'archetype' : 'pick';
    else delete h.pendingChoice;
  };
  // "Aurdin chooses ability scores, two spells and a cantrip next." (a hero's name, no pronoun)
  R.choosesLine = function (h, asks) {
    var an = function (s) { return (/^[aeiou]/.test(s) ? 'an ' : 'a ') + s; }; // ("a martial archetype", "a sacred oath", "plays": an ask by its own word -- 11-03)
    var w = asks.map(function (a) { return a.kind === 'asi' ? 'ability scores' : a.kind === 'spells' ? (a.need === 1 ? 'a spell' : a.need === 2 ? 'two spells' : a.need + ' spells') : a.kind === 'cantrip' ? (a.need === 1 ? 'a cantrip' : a.need + ' cantrips') : a.kind === 'expertise' ? 'Expertise' :
      a.kind === 'option' ? (a.one ? an((a.word || a.key).toLowerCase()) : (a.word || a.key).toLowerCase()) : a.word ? an(a.word.toLowerCase()) : 'an archetype'; });
    return h.name + ' chooses ' + (w.length > 1 ? w.slice(0, -1).join(', ') + ' and ' + w[w.length - 1] : w[0]) + ' next.';
  };
  R.picksDue = function (h) { return !!(h && h.pendingChoice && h.picks && h.picks.length); };
  R.chosen = function (h, lvl, kind) { return !!(h.chose && h.chose[lvl] && h.chose[lvl][kind] != null); };
  // the rows a pick offers: { id, name, desc, lv (a spell's level: the page's tab), max (marks it can take), off (why not), tag } and the default marks
  // o: { pages: true -- the story game: page-only spells left out; built(id) -> '' or why not (the grid's: not on the grid yet) }
  R.pickRows = function (h, rec, ask, o) {
    o = o || {};
    if (ask.rows) return ask.rows.map(function (r) { return Object.assign({}, r); }); // (rows the asker made: a class sheet's level, DEEP16's NPC.levelAsks -- 10-17)
    var d = DS.DATA.heroes[h.id] || {}, SP = DS.DATA.spells, took = ask.took;
    if (ask.kind === 'spells' || ask.kind === 'cantrip') {
      var top = R.slotsFor({ cls: h.cls, lvl: rec.lvl, subclass: h.subclass }).length, mine = took || [];
      return (ask.kind === 'cantrip' ? R.WIZARD_CANTRIPS : R.WIZARD_SPELLS).filter(function (id) {
        var sp = SP[id]; if (!sp) return false;
        if (ask.kind === 'cantrip' ? sp.level : !sp.level || sp.level > top) return false;
        if ((h.known || []).indexOf(id) >= 0 && mine.indexOf(id) < 0) return false;
        return !(o.pages && R.pageOnly(id) && mine.indexOf(id) < 0);
      }).map(function (id) {
        var sp = SP[id], why = o.built ? o.built(id) : '';
        return { id: id, name: sp.name, desc: sp.desc || '', lv: sp.level || 0, max: 1, off: why || '', tag: !o.built && sp.grid && !sp.battle && !sp.field ? 'grid' : '' };
      });
    }
    if (ask.kind === 'asi') return R.ABIL.map(function (k) {
      var base = h.abil[k] - ((took && took[k]) || 0);
      return { id: k, name: k.toUpperCase(), score: base, max: Math.max(0, Math.min(2, 20 - base)), off: base >= 20 ? 'already 20' : '' };
    }).concat(R.featIds().filter(function (id) { return R.featOn(h, id, took); }).map(function (id) { // (a feat in place of the increase: worth both marks; its prerequisite read on the scores before this increase -- 10-15; its class's own only, 10-29)
      var f = R.FEATS[id], had = (h.featIds || []).indexOf(id) >= 0 && !(took && took.feat === id);
      // (a feat used with a heavy weapon -- Follow-Through -- says so when the hero's own is not one: Barley's Threshing Flail is two-handed, not heavy. 10-30, the leveling lane §9 0b)
      var hw = (f.heavy || f.reachW) && h.equip && h.equip.weapon ? R.item(h.equip.weapon) : null, hp = (hw && hw.weapon && hw.weapon.props) || [];
      var light = hw && hw.weapon ? (f.heavy && hp.indexOf('heavy') < 0 ? ' Your ' + hw.name + ' is not heavy.' : f.reachW && hp.indexOf('reach') < 0 && hw.weapon.kind !== 'spear' ? ' Your ' + hw.name + ' has no reach.' : '') : ''; // (Long Guard's: a reach weapon, 10-30)
      return { id: 'feat:' + id, feat: id, name: f.name.toUpperCase() + ' (FEAT)', desc: f.desc + light + (f.grid && o.pages ? ' ' + f.grid : ''), max: 1, worth: 2, off: had ? 'taken already' : R.featWant(h, f, took) }; // (o.pages: the 8-bit's pick says where Grappler acts)
    }));
    if (ask.kind === 'expertise') {
      var have = R.expert1(h).concat((h.expertise || []).filter(function (x) { return (took || []).indexOf(x) < 0; }));
      return Object.keys(h.skills || {}).filter(function (k) { return have.indexOf(k) < 0; }).map(function (k) {
        return { id: k, name: k, max: 1, desc: h.name + "'s proficiency counts twice for " + k + '.' + (k === 'Stealth' ? ' (HIDE reads Stealth.)' : '') };
      });
    }
    if (ask.kind === 'archetype') return (d.archetypes || ((R.SUBCLASSES[h.cls] || {}).opts) || []).map(function (a) { return { id: a.name, name: a.name, desc: a.desc || '', max: 1 }; }); // (a sheet's own, else the class's: R.SUBCLASSES)
    return [];
  };
  // the default marks: { id: n }
  R.pickMarks = function (ask) {
    var m = {};
    if (ask.kind === 'asi') Object.keys(ask.took || {}).forEach(function (k) { if (k === 'feat') { if (ask.took.feat) m['feat:' + ask.took.feat] = 1; } else if (ask.took[k] > 0) m[k] = ask.took[k]; });
    else if (ask.kind === 'archetype' || typeof ask.took === 'string') { if (ask.took) m[ask.took] = 1; } // (one value: the archetype, a pact, a land, a style)
    else (ask.took || []).forEach(function (id) { m[id] = 1; });
    return m;
  };
  // the swap: `ch` by kind -- { asi: { str: 2 }, spells: [ids], cantrip: [ids], expertise: [names], archetype: name }; a kind not in `ch` stays asked.
  // Returns the lines that say what was taken
  // (a class option asks by its key: { kind: 'option', key: 'invocations' } is ch.invocations -- 10-17)
  R.askKey = function (a) { return a.kind === 'option' ? a.key : a.kind; };
  R.applyPick = function (h, rec, ch) {
    var lines = [], done = {}, more = [];
    rec.asks = rec.asks.filter(function (a) {
      var v = ch[R.askKey(a)]; if (v == null) return true;
      if (a.kind === 'option') { // (the asker writes it where it belongs: the maker's sheet, a card's word -- or, `sheet`, the story sheet itself: a style, the plays, 11-03)
        var nm = function (id) { var r = (a.rows || []).filter(function (x) { return x.id === id; })[0]; return r ? r.name : id; };
        lines.push(h.name + ': ' + (a.word || a.key).toLowerCase() + ' ' + [].concat(v).map(nm).join(', ') + '.');
        if (a.sheet) h[a.key] = Array.isArray(v) ? v.slice() : v;
        done[a.key] = v; return false;
      }
      if (a.kind === 'asi') {
        var con0 = DS.mod(h.abil.con), got = {}, parts = [];
        Object.keys(a.took || {}).forEach(function (k) { if (k === 'feat') { if (h.featIds) h.featIds = h.featIds.filter(function (x) { return x !== a.took.feat; }); } else h.abil[k] -= a.took[k]; }); // (a feat taken back: off the sheet)
        Object.keys(v).forEach(function (k) { if (k === 'feat') return; var to = Math.min(20, h.abil[k] + v[k]); got[k] = to - h.abil[k]; h.abil[k] = to; if (got[k]) parts.push(k.toUpperCase() + ' +' + got[k]); });
        if (v.feat && R.FEATS[v.feat]) { h.featIds = (h.featIds || []).filter(function (x) { return x !== v.feat; }).concat([v.feat]); got.feat = v.feat; parts.push('the feat ' + R.FEATS[v.feat].name); } // (a feat in place of the increase: 10-15)
        var dHP = h.lvl * (DS.mod(h.abil.con) - con0); // (a max hit die a level, CON back to level 1: RULED 09-25)
        if (dHP) { h.maxhp += dHP; h.hp = Math.min(h.maxhp, Math.max(h.ko ? 0 : 1, h.hp + dHP)); }
        v = got; lines.push(h.name + ': ' + parts.join(', ') + '.');
      } else if (a.kind === 'spells' || a.kind === 'cantrip') {
        var out = (a.took || []).filter(function (id) { return v.indexOf(id) < 0; });
        h.known = (h.known || []).filter(function (id) { return out.indexOf(id) < 0; });
        if (h.prepared) h.prepared = h.prepared.filter(function (id) { return out.indexOf(id) < 0; });
        v.forEach(function (id) { if (h.known.indexOf(id) < 0) h.known.push(id); });
        if (v.length) lines.push(h.name + ' learns ' + v.map(function (id) { return DS.DATA.spells[id] ? DS.DATA.spells[id].name : id; }).join(', ') + '.');
      } else if (a.kind === 'expertise') {
        h.expertise = (h.expertise || []).filter(function (x) { return (a.took || []).indexOf(x) < 0; }).concat(v);
        lines.push(h.name + ': Expertise in ' + v.join(', ') + '.');
      } else if (a.kind === 'archetype') {
        h.subclass = v;
        // (the class's word where the sheet has no list of its own -- "Barley's martial archetype: the Drillyard." -- and Vivian's as it always was, 11-03)
        var dA = DS.DATA.heroes[h.id] || {}, scW = !dA.archetypes && a.word;
        lines.push(scW ? h.name + '\'s ' + scW.toLowerCase() + ': ' + v + '.' : /^the /.test(v) ? h.name + ': ' + v + '.' : h.name + ' is a ' + v + '.'); // ("Vivian: the Lampwright.")
        R.subFeats(h);
        // (its own options at this level asked next, on the page again -- the Drillyard's three plays: js/menu.js MN.openPicks opens a record that gained asks once more.
        // A story sheet's alone: an ask the maker made (`rows`) brings its options itself, deep16/js/classes.js NPC.levelAsks)
        if (!a.rows && R.subAsks) more = R.subAsks(h, h.lvl); // (by the level it stands at: chosen late -- hired at 7 -- five plays at once)
      }
      done[a.kind] = v;
      return false;
    });
    more = more.filter(function (m) { var k = R.askKey(m); return done[k] == null && !rec.asks.some(function (x) { return R.askKey(x) === k; }); });
    if (more.length) rec.asks = rec.asks.concat(more);
    if (Object.keys(done).length) { h.chose = h.chose || {}; h.chose[rec.lvl] = Object.assign(h.chose[rec.lvl] || {}, done); }
    if (h.picks && !rec.asks.length) h.picks = h.picks.filter(function (p) { return p !== rec; });
    R.pendSync(h);
    return lines;
  };
  // every ask with a default kept as it stands (the ones taken at the level-up); `ch` names any the caller chooses (an archetype: a situation's &rogue=, the
  // benches' first). Nothing without a default and not in `ch` is touched
  // (a class option asks by its key, as R.applyPick reads it -- the style, the plays: 11-03; and again for the asks a choice brought, the Drillyard's plays after it)
  R.settlePicks = function (h, ch) {
    var val = function (a) { var k = R.askKey(a); return ch && ch[k] != null ? ch[k] : a.took; };
    for (var pass = 0; pass < 4 && (h.picks || []).some(function (r) { return r.asks.some(function (a) { return val(a) != null; }); }); pass++) {
      (h.picks || []).slice().forEach(function (rec) {
        var c = {};
        rec.asks.forEach(function (a) { var v = val(a); if (v != null) c[R.askKey(a)] = v; });
        R.applyPick(h, rec, c);
      });
    }
    R.pendSync(h);
  };
  // no one to ask (the benches, an AI-run party, a headless page): the defaults, and the first archetype -- what the benches have always given her; a sheet with no list of
  // its own takes its class's first, the SRD's (Barley the Champion, Lymen Devotion, Aurdin Evocation -- what they always were: 11-03)
  R.autoPicks = function (h) {
    var d = DS.DATA.heroes[h.id] || {}, a = (d.archetypes || (R.SUBCLASSES[h.cls] || {}).opts || [])[0];
    R.settlePicks(h, a ? { archetype: a.name } : null);
  };

  // ---------------------------------------------------------------- derived numbers
  R.item = function (id) { return id ? DS.DATA.items[id] : null; };
  // ---------------------------------------------------------------- worn things and attunement (SRD 5.1, srd/13-magic-items.md; RULED 10-06,
  // Griz, on the menu revision's attunement: "SRD compliance ftw, agree with your story calls" -- handoff-2026-10-06-the-menus.md §4). The
  // body's places beside the hands: two rings (`ring`, `ring2`), a cloak, the feet and the neck (an item of kind `worn` names its `place`).
  // An item marked `attune` works only for one bonded with it: three bonds at most, one to an item however many copies. A bond is made at a
  // rest while the item is worn (the SRD's short rest spent on it), and a bond to a thing no longer worn lets go at the next rest (the SRD's
  // 24 hours apart, or another taking it up). Unbonded it is only what it looks like: a sword still cuts, a cloak is a cloak. A sheet with no
  // `attuned` list (a class NPC's, the Pocket DM's made ones) wears its kit bonded, as the SRD's built characters come
  // (11-15, the magic-items seat: and a wand, held in a place of its own -- the Wand of Web, SRD 5.1 "while holding it"; an item of kind `worn`, place `wand`. Last, so
  // every list made of these before it reads as it did)
  // (and the eyes, 11-15 later: the Goggles of Night's dark lenses, an item of kind `worn`, place `eyes`)
  R.PLACES = ['ring', 'ring2', 'cloak', 'feet', 'neck', 'wand', 'eyes'];
  R.PLACE_NAME = { ring: 'RING', ring2: 'RING', cloak: 'CLOAK', feet: 'FEET', neck: 'NECK', wand: 'WAND', eyes: 'EYES' };
  R.ATTUNE_MAX = 3;
  // the slot an item goes in (a ring: the first free hand, else the first)
  R.slotFor = function (h, it) {
    if (!it) return null;
    if (it.kind === 'worn') return it.place || null;
    if (it.kind === 'ring') return h && h.equip && h.equip.ring && !h.equip.ring2 ? 'ring2' : 'ring';
    return /^(weapon|armor|shield|cloak)$/.test(it.kind) ? it.kind : null;
  };
  R.bonded = function (h, id) { var it = R.item(id); return !!it && (!it.attune || !h || ((!h.attuned || h.attuned.indexOf(id) >= 0) && !(it.attune === 'caster' && !R.casts(h)))); };
  // "requires attunement by a spellcaster" (SRD 5.1, the Wand of Web; an item's `attune: 'caster'`, 11-15): one who casts spells -- slots of the class's, as a feat that wants
  // spellcasting reads it (R.featWant). Anyone else never bonds with it, and it never works for them, a sheet with no list of bonds included
  // GOGGLES OF NIGHT (SRD 5.1: "you have darkvision out to a range of 60 feet. If you already have darkvision, wearing the goggles increases its range by 60 feet"; an item's
  // `darkvision`, 11-15): the sight in the dark a sheet has with what it wears, over `base` -- its blood's or a spell's (Lymen the half-orc's 60 to 120; a human's none to 60)
  R.darkvisionWith = function (h, base) { var add = 0; R.gear(h).forEach(function (g) { if (g.darkvision) add = Math.max(add, g.darkvision); }); base = base || 0; return !add ? base : base > 0 ? base + add : add; };
  R.casts = function (h) { return !!(h && h.cls && R.CLASSES[h.cls] && R.slotsFor(h).length > 0); };
  // A WAND'S CHARGES (SRD 5.1, the Wand of Web: "This wand has 7 charges ... regains 1d6 + 1 expended charges daily at dawn. If you expend the wand's last charge, roll a d20.
  // On a 1, the wand crumbles into ashes and is destroyed"; 11-15): kept on the sheet of the one holding it, among its uses (`feats`, so every fight's write-back and the Pocket
  // DM's carry take them with the rest), by the item's id; none written is a wand full. The dawn is the long rest (R.refresh); the spend and the crumble are the grid's
  // (deep16/js/magicitems.js). A wand handed to another comes to that hand full: the count is the holder's, not the wand's (the seat's smallest reading, said in its report)
  R.chargeKey = function (id) { return 'charges_' + id; };
  R.charges = function (h, id) { var it = R.item(id), w = it && it.wand; if (!w) return 0; var v = h && h.feats ? h.feats[R.chargeKey(id)] : null; return typeof v === 'number' ? Math.max(0, Math.min(w.charges, v)) : w.charges; };
  R.wandDawn = function (h, roll) {
    var out = [], e = (h && h.equip) || {};
    Object.keys(e).forEach(function (s) {
      var id = e[s], it = s !== 'torch' && typeof id === 'string' ? R.item(id) : null, w = it && it.wand; if (!w || !h.feats) return;
      var k = R.chargeKey(id), had = R.charges(h, id); if (had >= w.charges) { delete h.feats[k]; return; }
      var d = (w.dawn && w.dawn[0]) || 6, add = (roll ? roll(d) : window.D16 && window.D16.d ? window.D16.d(d) : 1 + Math.floor(Math.random() * d)) + ((w.dawn && w.dawn[1]) || 0); // (1d6 + 1)
      var now = Math.min(w.charges, had + add); if (now >= w.charges) delete h.feats[k]; else h.feats[k] = now;
      out.push({ id: id, was: had, got: now - had, now: now });
    });
    return out;
  };
  // everything worn or held that works (a light in the hand aside), each item once
  R.gear = function (h) {
    var seen = {}, out = [];
    Object.keys((h && h.equip) || {}).forEach(function (s) { var id = h.equip[s]; if (s === 'torch' || typeof id !== 'string' || seen[id] || !R.bonded(h, id)) return; seen[id] = 1; var it = R.item(id); if (it) out.push(it); });
    return out;
  };
  R.wears = function (h, id) { return Object.keys((h && h.equip) || {}).some(function (s) { return s !== 'torch' && h.equip[s] === id; }); };
  // what the worn things give, read off the items (`resist`, `immune`, `condImmune`: damage types and conditions; `adv`: skills rolled with advantage)
  R.wornList = function (h, key) { var out = []; R.gear(h).forEach(function (g) { (g[key] || []).forEach(function (x) { if (out.indexOf(x) < 0) out.push(x); }); }); return out; };
  R.wornAdv = function (h, skill) { return R.wornList(h, 'adv').indexOf(skill) >= 0; };
  // a condition the worn things make him immune to ends on him (SRD 5.1, the Periapt of Proof against Poison: "you are immune to the poisoned condition" -- one already poisoned who puts it on
  // is not poisoned any more, and the paralysis that rides on the poison goes with it: the 8-bit's `linked`, the grid's `poison`). Returns what it ended. The one place that does it, called where
  // the sheet is read again: R.refresh (any rest) and the grid's SV.unitOf (a sheet becoming a unit, whichever way the thing went on -- the field menu, the camp; no fight puts on a worn thing:
  // the 8-bit's EQUIP in a fight is the weapon and the shield, the grid's is those and the ladder's armour). The 8-bit's battle unit starts with no conditions: nothing carries over to clear there (10-07)
  R.ward = function (h) {
    var c = h && h.conds, out = [];
    if (!c) return out;
    R.wornList(h, 'condImmune').forEach(function (k) {
      if (!c[k]) return;
      delete c[k]; out.push(k);
      Object.keys(c).forEach(function (ck) { var v = c[ck]; if (v && typeof v === 'object' && (v.linked === k || (k === 'poisoned' && v.poison))) delete c[ck]; });
    });
    return out;
  };
  // a rest: keep the bonds to what is still worn, then bond what is worn and not yet bonded, three at most. Returns the lines to say
  R.attune = function (h) {
    var msgs = [], worn = [];
    Object.keys(h.equip || {}).forEach(function (s) { var it = R.item(h.equip[s]); if (s !== 'torch' && it && it.attune && worn.indexOf(h.equip[s]) < 0) worn.push(h.equip[s]); });
    var a = (h.attuned || []).filter(function (id) { return worn.indexOf(id) >= 0; });
    // (h.noBond: what the player let go on the morning's sheet, js/events.js EV.bonds -- it stays unbonded while worn; taken off, the choice is forgotten)
    if (h.noBond) { h.noBond = h.noBond.filter(function (id) { return worn.indexOf(id) >= 0; }); if (!h.noBond.length) delete h.noBond; }
    worn.forEach(function (id) {
      if (a.indexOf(id) >= 0 || (h.noBond && h.noBond.indexOf(id) >= 0)) return;
      var nm = R.item(id).name.replace(/\.$/, ''); // ("Ring of Prot." ends in its own stop)
      if (R.item(id).attune === 'caster' && !R.casts(h)) { msgs.push(h.name + ' cannot bond with the ' + nm + ': it wants a spellcaster.'); return; } // (the Wand of Web's, 11-15)
      if (a.length >= R.ATTUNE_MAX) { msgs.push(h.name + ' cannot bond with the ' + nm + ': three bonds already.'); return; }
      a.push(id); msgs.push(h.name + ' bonds with the ' + nm + '.');
    });
    h.attuned = a;
    return msgs;
  };
  // the bond's state of one worn item, for the menus: '' (needs none), 'bonded', 'unbonded'
  R.bondState = function (h, id) { var it = R.item(id); return !it || !it.attune ? '' : (!h.attuned || h.attuned.indexOf(id) >= 0) ? 'bonded' : 'unbonded'; };
  R.weaponOf = function (h) {
    var w = R.item(h.equip.weapon);
    return w || DS.DATA.items.unarmed;
  };
  R.ac = function (h) {
    var dex = DS.mod(h.abil.dex), ac = 10 + dex;
    var a = R.item(h.equip.armor);
    if (a && a.armor) {
      var dm = a.armor.dexMax;
      ac = a.armor.base + (dm == null ? dex : Math.min(dex, dm)) + (a.armor.bonus || 0);
      if (h.conds.mageArmor && a.armor.type === 'robe') ac = Math.max(ac, 13 + dex + (a.armor.bonus || 0)); // robes aren't armor to the spell
    } else if (h.conds.mageArmor) ac = 13 + dex;
    else {
      // Unarmored Defense (the barbarian 10 + DEX + CON, the monk 10 + DEX + WIS, no shield for the monk); Draconic Resilience 13 + DEX
      var uc = R.CLASSES[h.cls] && R.CLASSES[h.cls].unarmored;
      if (uc && !(h.cls === 'monk' && h.equip.shield)) ac = Math.max(ac, 10 + dex + DS.mod(h.abil[uc]));
      if (h.subclass === 'Draconic Bloodline') ac = Math.max(ac, 13 + dex);
    }
    var s = R.item(h.equip.shield);
    if (s && s.shield) ac += s.shield.ac;
    R.gear(h).forEach(function (g) { if (g.ring && g.ring.ac) ac += g.ring.ac; }); // (either ring, bonded where it must be)
    // a cloak's own (SRD 5.1, the Cloak of Protection: +1 AC), and a plus laid over the armour worn (the Game Show's tier 3 and 4 armour -- his "Yes" to "add their plus
    // to whatever armour the winner wears", 10-07: an item of place `over`, deep16/js/supplies.js)
    R.gear(h).forEach(function (g) { if (g.cloak && g.cloak.ac) ac += g.cloak.ac; if (g.over && g.over.ac && a && a.armor) ac += g.over.ac; });
    if (R.style(h) === 'defense' && a && a.armor && a.armor.type !== 'robe') ac += 1; // Fighting Style: Defense (Lymen's sheet; a class NPC's `style`; from the paladin's 2nd, SRD 5.1 -- 10-06, it was every paladin's from the 1st)
    return ac;
  };
  // wearing real armor (robes aren't armor to Mage Armor): the spell has no one to take it (playtest 09-25 round four)
  R.armored = function (h) { var a = R.item(h.equip.armor); return !!(a && a.armor && a.armor.type !== 'robe'); };
  R.isProfWeapon = function (h, w) {
    var ok = R.CLASSES[h.cls].weapons;
    return w.id === 'unarmed' || ok.indexOf(w.weapon.group) >= 0 || ok.indexOf(w.weapon.kind) >= 0;
  };
  // the armour a hero is trained in: its class's, and a cleric's heavy armour by the Life Domain alone (SRD 5.1, Life's Bonus Proficiency: "you gain proficiency with heavy
  // armor") -- RULED 2026-11-25, Griz: "9 - yes", on the lanes desk's beefiness check (the-lab\beefiness-check-2026-11-25.md: every cleric had heavy armour, so ours, the Window,
  // the Vigil, the Keeping, carried Life's). A cleric with no domain written (an 8-bit sheet: Ingrith's) is the SRD's own, the Life Domain
  R.armorTypes = function (h) {
    var c = h && R.CLASSES[h.cls]; if (!c) return [];
    var a = c.armor.slice();
    if (h.cls === 'cleric' && (!h.subclass || h.subclass === 'Life Domain') && a.indexOf('heavy') < 0) a.splice(2, 0, 'heavy');
    return a;
  };
  R.canEquip = function (h, it) {
    if (!it) return true;
    var c = R.CLASSES[h.cls];
    if (it.kind === 'weapon') return R.isProfWeapon(h, it);
    if (it.kind === 'armor') return R.armorTypes(h).indexOf(it.armor.type) >= 0 && !(h.cls === 'druid' && it.armor.metal); // (SRD 5.1: druids "will not wear armor or use shields made of metal" -- RULED 10-21, Griz: "yes to all 3"; the game's shield is wood or metal, so a druid keeps it)
    if (it.kind === 'shield') {
      var w = R.item(h.equip.weapon);
      return c.armor.indexOf('shield') >= 0;
    }
    if (it.kind === 'ring' || it.kind === 'cloak' || it.kind === 'worn') return true; // (anyone can wear a ring, a cloak, boots, an amulet)
    return false;
  };
  // a monk weapon (SRD 5.1): the shortsword, or a simple melee weapon that is neither two-handed nor heavy; fists too
  R.monkWeapon = function (w) {
    var wd = w.weapon || {}, p = wd.props || [];
    return w.id === 'unarmed' || wd.kind === 'shortsword' || (wd.group === 'simple' && p.indexOf('ranged') < 0 && p.indexOf('two-handed') < 0 && p.indexOf('heavy') < 0);
  };
  R.martialDie = function (lvl) { return lvl >= 17 ? '1d10' : lvl >= 11 ? '1d8' : lvl >= 5 ? '1d6' : '1d4'; };
  R.weaponAbil = function (h, w) {
    var p = w.weapon.props || [];
    if (p.indexOf('ranged') >= 0) return 'dex';
    if (h.cls === 'monk' && R.monkWeapon(w)) return DS.mod(h.abil.dex) > DS.mod(h.abil.str) ? 'dex' : 'str'; // Martial Arts
    if (p.indexOf('finesse') >= 0) return DS.mod(h.abil.dex) > DS.mod(h.abil.str) ? 'dex' : 'str';
    return 'str';
  };
  // a hand holding a creature (SRD 5.1 Grappling: the grapple takes a free hand; 11-03 night, his "1 - longsword yes" -- a grappler swung his versatile longsword for the two-handed
  // d10): the grid marks the sheet while its hero holds one (deep16/js/battle.js Battle.gripFor), in memory only, never in a save
  R.GRIPPING = typeof WeakSet === 'function' ? new WeakSet() : null;
  R.twoHanded = function (h, w) {
    var p = w.weapon.props || [];
    if (p.indexOf('two-handed') >= 0) return true;
    return p.indexOf('versatile') >= 0 && !h.equip.shield && !h.equip.torch && !h.equip.offhand && !(R.GRIPPING && R.GRIPPING.has(h)); // (a torch, a weapon or a grip in the other hand: one-handed)
  };
  // ---------------------------------------------------------------- the fighting styles (SRD 5.1: the fighter chooses at 1, the paladin
  // and the ranger at 2). One rule, both games (10-06, Griz: Great Weapon Fighting in the 8-bit "yeah", as the grid's; "yeses. Pocket DM is
  // meant exactly for that type of character building"): a story hero's style is on its sheet (content/heroes.json `style`: Barley's and
  // Brann's Great Weapon Fighting, Lymen's Defense), a class NPC's on its own (deep16/js/classes.js; the Pocket DM's maker picks it).
  // Two-Weapon Fighting since 10-15, with the off-hand attack (R.twoWeapon; his "5 - we're gonna have to do a dual-wield"): the fighter's and the ranger's, as SRD 5.1 has them
  R.STYLES = {
    archery: { name: 'Archery', short: 'archery', words: '+2 to hit with ranged weapons' },
    defense: { name: 'Defense', short: 'defense', words: '+1 AC while wearing armour' },
    dueling: { name: 'Dueling', short: 'dueling', words: '+2 damage: a melee weapon in one hand, no other' },
    gwf: { name: 'Great Weapon Fighting', short: 'great weapon', words: 'a 1 or 2 on the die of a two-handed blow: again' },
    protection: { name: 'Protection', short: 'protection', words: 'shield up: the reaction, disadvantage on a blow beside' },
    twf: { name: 'Two-Weapon Fighting', short: 'two-weapon', words: 'the off-hand swing adds the ability modifier to its damage' }
  };
  R.STYLE_AT = { fighter: 1, paladin: 2, ranger: 2 };
  R.STYLE_FOR = { fighter: ['archery', 'defense', 'dueling', 'gwf', 'protection', 'twf'], paladin: ['defense', 'dueling', 'gwf', 'protection'], ranger: ['archery', 'defense', 'dueling', 'twf'] }; // (the paladin has no Two-Weapon Fighting: SRD 5.1)
  // the style a hero fights with now: none before its class's level; its own (a class NPC's, even none), else its sheet's (an 8-bit save never stored one)
  R.style = function (h) {
    var at = R.STYLE_AT[h.cls];
    if (!at || h.lvl < at) return null;
    if ('style' in h) return h.style || null;
    var d = h.id && DS.DATA.heroes[h.id];
    return (d && d.style) || null;
  };
  // Great Weapon Fighting: the style, a melee weapon, both hands on it
  R.gwf = function (h, w) { w = w || R.weaponOf(h); return R.style(h) === 'gwf' && (w.weapon.props || []).indexOf('ranged') < 0 && R.twoHanded(h, w); };
  // Savage Attacks (the half-orc, SRD 5.1): by blood -- a class NPC's race key, or a story sheet's race (10-06: the grid never gave Lymen his, Griz: "inconceivable!")
  R.savage = function (h) { var d = h.id && DS.DATA.heroes[h.id]; return /^half-?orc$/i.test(h.race || (d && d.race) || ''); };
  // ---------------------------------------------------------------- torchdark (09-28; Griz: "Aurdin would pretty much have to carry it lest lyman
  // drop shield"). Hands: a two-handed weapon takes both, a shield one, a torch one, fists none. One law for both games
  // (DEEP16 reads these too: deep16/js/light.js). Darkvision by blood (SRD 5.1) off the sheet's race, or the day's Darkvision
  // spell (conds.darkvision, till the long rest). A light carried in: the Sunshaft staff (always lit), a Continual Flame
  R.freeHands = function (h) {
    var w = R.weaponOf(h), p = w.weapon.props || [];
    var used = (w.id === 'unarmed' ? 0 : p.indexOf('two-handed') >= 0 ? 2 : 1) + (h.equip.shield ? 1 : 0) + (h.equip.torch ? 1 : 0) + (h.equip.offhand ? 1 : 0);
    return Math.max(0, 2 - used);
  };
  R.handsWhy = function (h) {
    var w = R.weaponOf(h), p = w.weapon.props || [], bits = [];
    if (w.id !== 'unarmed') bits.push((p.indexOf('two-handed') >= 0 ? 'both hands on the ' : 'the ') + w.name.toLowerCase());
    if (h.equip.shield) bits.push('the shield');
    if (h.equip.offhand) bits.push('the ' + ((R.item(h.equip.offhand) || {}).name || 'weapon').toLowerCase() + ' in the off hand');
    if (h.equip.torch) bits.push('a light in that hand already');
    return bits.join(' and ') || 'both hands full';
  };
  // ---------------------------------------------------------------- OFFHAND (RULED 10-15, Griz: "OFFHAND is shield hand, just change text and function for where that slot
  // is among slots"; "6 - yeah, in the offhand instead of its own slot"): the other hand holds one thing -- a shield (equip.shield), a weapon (equip.offhand) or the light
  // (equip.torch) -- never two. The keys are the ones a save always had, so an old save is the same save and the AC still reads equip.shield. A two-handed weapon empties it
  // (a light it carries in one hand till it swings, on the grid as ever: deep16/js/light.js). The light goes only there: a shield or a weapon in the off hand comes away first
  R.offhandOf = function (h) { var e = (h && h.equip) || {}; return e.shield ? { kind: 'shield', id: e.shield } : e.offhand ? { kind: 'weapon', id: e.offhand } : e.torch ? { kind: 'light', id: null } : null; };
  // a weapon the off hand may hold: melee, in one hand (a light one swings as the off-hand attack -- R.twoWeapon; another is held, as Pyro's Mace of Disruption for its light)
  R.offhandWeapon = function (it) { var p = (it && it.weapon && it.weapon.props) || []; return !!(it && it.kind === 'weapon' && it.id !== 'unarmed' && p.indexOf('ranged') < 0 && p.indexOf('two-handed') < 0); };
  // a hand for a light: the off hand empty, and the main weapon not on both hands (the 8-bit's; the grid lets a two-hander carry it -- light.js handForLight)
  // ---------------------------------------------------------------- two-weapon fighting (SRD 5.1, srd/08-combat.md: "When you take the Attack action and attack with a light melee
  // weapon that you're holding in one hand, you can use a bonus action to attack with a different light melee weapon that you're holding in the other hand. You don't add your
  // ability modifier to the damage of the bonus attack, unless that modifier is negative. If either weapon has the thrown property, you can throw the weapon"; RULED 10-15, his
  // "5 - we're gonna have to do a dual-wield"). Both games: the 8-bit's FIGHT swings it after the Attack while the bonus action is there, the grid's ring has OFF HAND. Symmetric
  // Fighting (his feat, 10-15: "Weapon in the OFFHAND can be used with TWO WEAPON FIGHTING if it is the same weapon type as the main hand and char STR is 17 or higher") pairs
  // the same base weapon, magic or not ("two magical maces not otherwise considered a pair as well"), never a two-handed one. Pyro's two maces stay his script's: a mace is not
  // light, so this never offers him the swing, and his own swings (js/pyro.js, deep16/js/pyro.js) never pass through here
  R.baseWeapon = function (it, id) { return it ? ((it.weapon && it.weapon.kind) || it.id || id || null) : null; };
  R.hasFeat = function (h, id) { return !!(h && (h.featIds || []).indexOf(id) >= 0); };
  R.twoWeapon = function (h) {
    var e = (h && h.equip) || {}, main = R.item(e.weapon), off = R.item(e.offhand), mp = (main && main.weapon && main.weapon.props) || [], op = (off && off.weapon && off.weapon.props) || [];
    if (!off || !off.weapon) return { ok: false, why: 'nothing in the off hand to swing' };
    if (!main || !main.weapon) return { ok: false, why: 'a weapon in the main hand first' };
    if (mp.indexOf('ranged') >= 0 || op.indexOf('ranged') >= 0) return { ok: false, why: 'two melee weapons' };
    if (mp.indexOf('two-handed') >= 0 || op.indexOf('two-handed') >= 0) return { ok: false, why: 'never a two-handed weapon' };
    if (mp.indexOf('light') >= 0 && op.indexOf('light') >= 0) return { ok: true, by: 'light' };
    var same = R.baseWeapon(main, e.weapon) === R.baseWeapon(off, e.offhand);
    if (R.hasFeat(h, 'symmetric') && same && h.abil.str >= 17 && R.style(h) === 'twf') return { ok: true, by: 'symmetric' };
    if (R.hasFeat(h, 'symmetric') && same) return { ok: false, why: h.abil.str < 17 ? 'Symmetric Fighting wants STR 17' : 'Symmetric Fighting wants the Two-Weapon Fighting style' }; // (SRD 5.1, Feats: a prerequisite lost, the feat waits -- the style since 11-03 night, his word)
    return { ok: false, why: (mp.indexOf('light') < 0 ? 'the ' + main.name.toLowerCase() : 'the ' + off.name.toLowerCase()) + ' is not light' + (R.hasFeat(h, 'symmetric') ? ', and not a pair' : '') };
  };
  // TWIN STRIKE's pair (11-03 night, his design of Symmetric Fighting: "a +2 to attack and have it as a single attack that uses both weapons (as the default)"): the feat, STR 17,
  // and the same weapon in both hands, melee and one-handed -- light or not (deep16/js/battle.js Battle.twinOK, exec 'twinstrike')
  R.twinPair = function (h) {
    var e = (h && h.equip) || {}, main = R.item(e.weapon), off = R.item(e.offhand);
    if (!R.hasFeat(h, 'symmetric') || !(h.abil && h.abil.str >= 17) || R.style(h) !== 'twf' || !main || !main.weapon || !off || !off.weapon) return false; // (the style a prerequisite: 11-03 night)
    var mp = main.weapon.props || [], op = off.weapon.props || [];
    if (mp.indexOf('ranged') >= 0 || op.indexOf('ranged') >= 0 || mp.indexOf('two-handed') >= 0 || op.indexOf('two-handed') >= 0) return false;
    return R.baseWeapon(main, e.weapon) === R.baseWeapon(off, e.offhand);
  };
  // the off-hand swing's damage: the ability modifier left off unless it is negative, or the Two-Weapon Fighting style; a magic weapon's own bonus stays (it is the weapon's)
  R.offhandDamage = function (h, it) {
    var dx = R.damageExpr(h, it), a = DS.mod(h.abil[R.weaponAbil(h, it)]), keep = a < 0 || R.style(h) === 'twf';
    return { dice: dx.dice, mod: dx.mod - (keep ? 0 : a), type: dx.type };
  };
  // EQUIP's word for a weapon in the off hand: its swing, or why it is only held
  // (what it costs, not a refusal -- 10-17, his note on the OFFHAND: "messages on dagger and shortsword (the longsword+2 is not light) but let me equip just fine")
  R.offhandWord = function (h, id) { var t = R.twoWeapon(h); return t.ok ? 'off-hand swing' + (t.by === 'symmetric' ? ' (pair)' : '') : 'no off-hand swing: ' + t.why; };
  R.lightHand = function (h) { var e = h.equip || {}; return !e.shield && !e.offhand && !e.torch && R.freeHands(h) > 0; };
  R.lightWhy = function (h) { var e = h.equip || {}; return e.shield ? 'the shield is on the off hand' : e.offhand ? 'the ' + ((R.item(e.offhand) || {}).name || 'weapon').toLowerCase() + ' is in the off hand' : e.torch ? 'a light in that hand already' : R.handsWhy(h); };
  // shooting blind (an attack at a creature the attacker cannot see for want of light): 'disadvantage' is the SRD 5.1's rule
  // (AMENDED 09-28 on Griz's question: the -4 was AD&D's number, "shouldn't be what the game does"); -4 keeps his first notion
  // as a flat penalty instead. One switch, both games (deep16/js/light.js L.BLIND reads it)
  R.BLIND = 'disadvantage';
  R.RACE_DV = { 'Half-orc': 60, 'Dwarf': 60, 'Elf': 60, 'Gnome': 60, 'Tiefling': 60, 'Drow': 120 };
  R.darkvision = function (h) { var d = DS.DATA.heroes[h.id]; return Math.max(R.RACE_DV[d && d.race] || 0, h.conds && h.conds.darkvision ? 60 : 0); };
  // a hooded light (RULED 09-29 the hooded lantern; 09-30 the Ledger-Lamp, "like a lantern but better"): 'lantern', or a pack item whose `light`
  // has a `hood` (the Ledger-Lamp). `k` is a pack id, or the field's g.flags.torchKind ('torch' | 'lantern' | 'ledgerlamp'). One law, both games
  R.hooded = function (k) { var it = k && k !== 'torch' ? R.item(k) : null; return k === 'lantern' || !!(it && it.light && it.light.hood); };
  R.carriesLight = function (h) {
    // a Continual Flame rides the thing it was set on (the 8-bit keeps its id): it lights only while that is in a hand or worn -- left with Ottilie at the roost's mouth
    // (js/events.js S.roostDoor) or in the pack, it lights nothing; the grid's deep16/js/light.js the same (the first game lane §6, 10-20)
    var cf = h.conds && h.conds.continualFlame;
    if (cf && (typeof cf !== 'string' || Object.keys(h.equip || {}).some(function (s) { return h.equip[s] === cf; }))) return true;
    return Object.keys(h.equip || {}).some(function (s) { var it = R.item(h.equip[s]); return !!(it && it.light && it.light.when === 'always' && R.bonded(h, h.equip[s])); }); // (a Mace of Disruption's light is its magic: bonded -- 10-06)
  };
  R.attackBonus = function (h, w) {
    w = w || R.weaponOf(h);
    var b = DS.mod(h.abil[R.weaponAbil(h, w)]) + (R.isProfWeapon(h, w) ? R.prof(h.lvl) : 0) + (w.weapon.bonus || 0);
    if (R.style(h) === 'archery' && (w.weapon.props || []).indexOf('ranged') >= 0) b += 2; // Fighting Style: Archery (a class NPC's; from the ranger's 2nd)
    return b;
  };
  R.damageExpr = function (h, w) {
    w = w || R.weaponOf(h);
    var dice = w.weapon.dmg;
    if (R.twoHanded(h, w) && w.weapon.versatile) dice = w.weapon.versatile;
    var mod = DS.mod(h.abil[R.weaponAbil(h, w)]) + (w.weapon.bonus || 0);
    // Martial Arts (the monk): a fist or a monk weapon hits for the martial-arts die when that is bigger
    if (h.cls === 'monk' && R.monkWeapon(w)) { var md = R.martialDie(h.lvl); if (w.id === 'unarmed' || +md.split('d')[1] > +String(dice).split('d')[1]) dice = md; return { dice: dice, mod: mod, type: w.weapon.type }; }
    // PIT FISTS (the Path of the Sand, 3rd; 09-28h, Griz on Talmok's fists: "Almost certainly"): 1d4 + STR, 1d6 from the 6th
    if (w.id === 'unarmed' && h.subclass === 'Path of the Sand' && h.lvl >= 3) return { dice: h.lvl >= 6 ? '1d6' : '1d4', mod: DS.mod(h.abil.str), type: 'bludgeoning' };
    if (w.id === 'unarmed') return { dice: '0', mod: 1 + DS.mod(h.abil.str), type: 'bludgeoning' };
    // Dueling (10-06): a melee weapon in one hand and no other weapon -- +2 damage
    if (R.style(h) === 'dueling' && (w.weapon.props || []).indexOf('ranged') < 0 && !R.twoHanded(h, w) && !h.equip.offhand) mod += 2;
    return { dice: dice, mod: mod, type: w.weapon.type };
  };
  // a cloak against spells (the King's Mantle, Pyro's: +5 to saving throws against spells, RULED 09-30b): both games add it when the
  // save is against a spell (the 8-bit battle's spellNow; the grid's B.spellNow, deep16/js/pyro.js)
  R.spellSave = function (h) { var c = h && h.equip && h.equip.cloak && R.bonded(h, h.equip.cloak) ? R.item(h.equip.cloak) : null; return (c && c.cloak && c.cloak.spellSave) || 0; };
  // a Cloak of Displacement worn and bonded (SRD 5.1; the 8-bit battle's advantage reads it, as the grid's rules.js edges do -- 10-08, Dace's thanks had done nothing in the 8-bit)
  R.displaced = function (h) { var c = h && h.equip && h.equip.cloak && R.bonded(h, h.equip.cloak) ? R.item(h.equip.cloak) : null; return !!(c && c.cloak && c.cloak.displacement); };
  // THE BAT-WING PIE (Marta's) (11-08, his: "can we do the pie like a light spell (lasts an hour) and edible outside of combat (with no added benefit for allowed consumed multiples)", then "not to stack with aid, whichever is greater (unless SRD disagrees)" -- the pie is ours, not the SRD's; its nearest rule, temporary hit points, never stacks either): +5 HP -- the most and the hurt both -- and +2 CON (+1 to CON saves) for an hour on THE WORLD's
  // clock, as a Light; with Aid on, the greater of the two and never both; a second while one holds is eaten for nothing. conds.fortified { hp: what it lent, until }
  R.PIE = { hp: 5, hours: 1 };
  R.pieHp = function (x) { return Math.max(0, R.PIE.hp - (+(x.conds && x.conds.aid) || 0)); };
  R.eatPie = function (x, now) { // (false: one holds already; else the HP it lent)
    x.conds = x.conds || {}; if (x.conds.fortified) return false;
    var n = R.pieHp(x); x.conds.fortified = { hp: n }; if (now != null) x.conds.fortified.until = now + R.PIE.hours;
    x.maxhp += n; x.hp = Math.max(0, x.hp) + n; if (x.saves) x.saves.con += 1; return n;
  };
  R.pieOff = function (x) { // (its hour up, or a long rest: what it lent off the most, the hurt kept)
    var f = x && x.conds && x.conds.fortified; if (!f) return false; delete x.conds.fortified;
    x.maxhp = Math.max(1, x.maxhp - (+f.hp || 0)); if (x.hp > x.maxhp) x.hp = x.maxhp; if (x.saves) x.saves.con -= 1; return true;
  };
  R.pieAid = function (x) { // (Aid laid on one with a pie in him: the pie's share shrinks as Aid's grows -- the greater, never both)
    var f = x && x.conds && x.conds.fortified; if (!f) return; var n = R.pieHp(x), d = n - (+f.hp || 0); if (!d) return;
    f.hp = n; x.maxhp += d; if (x.hp > 0) x.hp = Math.max(1, x.hp + d);
  };
  R.saveBonus = function (h, ab) {
    var b = DS.mod(h.abil[ab]);
    if (h.saveProf && h.saveProf.indexOf(ab) >= 0) b += R.prof(h.lvl);
    if (ab === 'con' && h.conds && h.conds.fortified) b += 1; // (the bat-wing pie's +2 CON: a sheet with one in him carries it into a fight -- R.eatPie, 11-08)
    if (h.saveAll) b += h.saveAll; // (a named hero's own bonus to every save: the elder mage's +10, 11-07 -- deep16/js/classes.js NPC.NAMED.eldermage; not the SRD's)
    R.gear(h).forEach(function (g) {
      if (g.ring && g.ring.saveBonus && g.ring.saveBonus[ab]) b += g.ring.saveBonus[ab];
      if (g.ring && g.ring.saveAll) b += g.ring.saveAll;
      if (g.cloak && g.cloak.saveAll) b += g.cloak.saveAll; // (the Cloak of Protection's +1 to saves, SRD 5.1: the Game Show's Mod Cape, 10-07)
    });
    return b;
  };
  // skills are written at proficiency +2; they grow with it, twice over where there's expertise, and a skill that gains
  // expertise later (the rogue at 6) adds proficiency once more
  // (the 1st level's Expertise as chosen -- h.expertise1, asked as she begins or joins: R.askStart, 11-03, his "4 yes" -- the written numbers carry the sheet's own pair, so a
  // skill the choice takes off is one proficiency less at 2, and one it puts on one more)
  R.skill = function (h, name, ab) {
    var s = h.skills && h.skills[name], d = h.id && DS.DATA.heroes[h.id], p = R.prof(h.lvl);
    if (s == null) return DS.mod(h.abil[ab]) + (R.champion(h) && h.lvl >= 7 && /^(str|dex|con)$/.test(ab) ? Math.ceil(R.prof(h.lvl) / 2) : 0); // (Remarkable Athlete, SRD 5.1, the Champion's 7: half its proficiency, rounded up, to a STR, DEX or CON check it is not proficient in -- R.initBonus has the initiative; the grid's rules §2d, 10-08)
    var d0 = (d && d.expertise) || [], base = R.expert1(h), later = (h.expertise || []).filter(function (x) { return base.indexOf(x) < 0; });
    var shift = (base.indexOf(name) >= 0 ? 2 : 0) - (d0.indexOf(name) >= 0 ? 2 : 0);
    var grown = d && d.abil && d.abil[ab] != null ? DS.mod(h.abil[ab]) - DS.mod(d.abil[ab]) : 0; // an ability raised since level 2 raises its skills
    return s + shift + (p - 2) * (base.indexOf(name) >= 0 ? 2 : 1) + (later.indexOf(name) >= 0 ? p : 0) + grown;
  };
  R.expert1 = function (h) { var d = h && h.id && DS.DATA.heroes[h.id]; return ((h && h.expertise1) || (d && d.expertise) || []).slice(); };
  R.spellDC = function (h) { var c = R.CLASSES[h.cls], w = R.item(h.equip.weapon); return 8 + R.prof(h.lvl) + DS.mod(h.abil[c.cast || 'int']) + ((w && w.weapon && w.weapon.dcBonus) || 0); };
  R.spellAtk = function (h) { var c = R.CLASSES[h.cls]; return R.prof(h.lvl) + DS.mod(h.abil[c.cast || 'int']); };
  R.initBonus = function (h) { return DS.mod(h.abil.dex) + (R.champion(h) && h.lvl >= 7 ? Math.ceil(R.prof(h.lvl) / 2) : 0); }; // Remarkable Athlete
  R.critRange = function (h) { return (R.champion(h) && h.lvl >= 3) ? 19 : 20; };
  // a fighter of the Champion: every fighter but one of ours (10-30, R.SUBCLASSES.fighter) -- a sheet that names no archetype is the SRD's, as ever
  R.champion = function (h) { return h.cls === 'fighter' && ['the Threshing Floor', 'the Drillyard'].indexOf(h.subclass) < 0; };
  R.attacksPerTurn = function (h) { if (h.attacks) return h.attacks; if (h.cls === 'fighter' && h.lvl >= 11) return 3; return (/^(fighter|paladin|barbarian|ranger|monk)$/.test(h.cls) && h.lvl >= 5) ? 2 : 1; }; // Extra Attack at 5; the fighter's second at 11 (SRD 5.1; the named past 9, 09-30)
  R.maxSlotLevel = function (h) { var m = 0; (h.slotsMax || []).forEach(function (n, i) { if (n > 0) m = i + 1; }); return m; };
  // what a rest spell is worked with (2026-12-23, Griz: "Having a rope work for rope trick (it runs on spider web) might need built"; SRD 5.1, Rope Trick: "You touch a length of rope"):
  // a tool of the spell's in the pack, used and kept, else its component, spent; null with neither. has(id): is it in the pack. The cast (deep16/js/house.js FD.cast) and the menu's
  // box (js/menu.js) both read it
  R.restPart = function (sp, has) { var t = ((sp && sp.tools) || []).filter(has)[0]; if (t) return { id: t, kept: true }; return !sp || !sp.component ? { id: null, kept: true } : has(sp.component) ? { id: sp.component, kept: false } : null; };
  R.lowestSlot = function (h, min) { for (var i = (min || 1) - 1; i < (h.slots || []).length; i++) if (h.slots[i] > 0) return i + 1; return 0; };
  R.cantripDice = function (sp, h) {
    var d = sp.dmg; if (!sp.scale) return d;
    Object.keys(sp.scale).forEach(function (lv) { if (h.lvl >= +lv) d = sp.scale[lv]; });
    return d;
  };
  // a levelled spell's dice cast `up` slots above its own level: the SRD's At Higher Levels, `upDice` more of its die a slot. Ours (10-14, Griz, Deathhand's
  // Searing Scourge: "deathhand's goes from 1d4 to 1d6 then 1d6 per slot"): `upDie` -- the first slot above turns the dice to that die, and each slot past
  // it adds `upDice` -- and `up2`, the second die (`dmg2`) grows the same way. Both games read it: js/battle.js (the 8-bit), deep16/js/magic.js M.dice / M.dice2
  R.slotDice = function (expr, sp, up) {
    if (!expr || !(up > 0) || !sp.upDice) return expr;
    return expr.replace(/^(\d+)d(\d+)/, function (m, n, d) { return sp.upDie ? (+n + sp.upDice * (up - 1)) + 'd' + sp.upDie : (+n + sp.upDice * up) + 'd' + d; });
  };
  R.slotDice2 = function (sp, up) { return sp.dmg2 && sp.up2 ? R.slotDice(sp.dmg2, sp, up) : sp.dmg2; };
  // ---------------------------------------------------------------- the day's spells (SRD 5.1; AMENDED 09-27, Griz: the casters
  // choose, "spell section to pre-save-post-sleep"). A wizard prepares INT modifier + his level from his spellbook (h.known); a
  // paladin CHA modifier + half his level from the whole paladin list, and nothing at level 1; both only of levels they have
  // slots for. Cantrips are always ready, and so, uncounted, are the Oath of Devotion's spells and a wizard's rituals (cast
  // from the book as rituals, in the field). DEEP16 reads these same functions (deep16/js/save.js): one law for both games.
  // `spellOf` is the lookup (DEEP16 passes its own, which also knows the grid's spells)
  // Command, Branding Smite and Magic Weapon joined 09-28 (built on the grid for the class NPCs; RULED 09-28g, Griz: "they have to be
  // able to transfer back and forth from 16bit fights" -- so the 8-bit battle casts them too, js/battle.js)
  R.PALADIN_SPELLS = ['bless', 'command', 'curewounds', 'shieldoffaith', 'divinefavor', 'heroism', 'lesserrestoration', 'aid', 'brandingsmite', 'magicweapon', 'revivify', 'daylight',
    // (11-03, his "their choices to 6 if not 9": the SRD 5.1's paladin spells built on the grid that Lymen's day never offered -- the list was the first game's till the freeze -- and
    // Called to Account, ours, a paladin's since 10-30)
    'protectionfromevilandgood', 'calledtoaccount', 'protectionfrompoison', 'dispelmagic'];
  function spellData(id) { return DS.DATA.spells[id]; }
  // a spell's school (SRD 5.1's, in its record since 10-31 -- tools/spell-schools.py, the leveling lane §8 item 11; ours only by his word): null when it has none
  R.school = function (id) { var sp = spellData(id); return (sp && sp.school) || null; };
  // the Oath of Devotion's spells (SRD 5.1): Protection from Evil and Good and Sanctuary from 3, Lesser Restoration from 5 (Zone of
  // Truth, its pair, isn't built; nor the 9th's -- Beacon of Hope and Dispel Magic are grid-only spells, HELD in the 8-bit since 10-03; the grid's class paladin has them, js/classes.js). Both games (the 3rd's pair was the grid's alone till 09-28g)
  // (a paladin sworn to the Oath of the Green Return, ours, keeps its own oath's: Longstrider at 3, Barkskin and Spike Growth at 5, Daylight at 9 -- Goodberry and Meld
  // into Stone not built; deep16/js/classes.js NPC.SUBS. Every other paladin is Devotion's, as R.champion reads the fighter -- the leveling lane §8 item 18, 10-30)
  // (the Oath of the Ledger, ours, its own as well -- 2027-01-01: R.OWN_OATHS, each oath of ours by the paladin level its spells come at)
  R.OWN_OATHS = {
    'the Oath of the Green Return': { 3: ['goodberry', 'longstrider'], 5: ['barkskin', 'spikegrowth'], 9: ['daylight'] },
    'the Oath of the Ledger': { 3: ['heroism', 'hellishrebuke'], 5: ['wardingbond', 'spiritualweapon'], 9: ['bestowcurse', 'slow'] }
  };
  R.devotion = function (h) { return h.cls === 'paladin' && !R.OWN_OATHS[h.subclass]; };
  R.oathSpells = function (h) {
    if (h.cls !== 'paladin' || h.lvl < 3) return [];
    var own = R.OWN_OATHS[h.subclass];
    if (own) return own[3].concat(h.lvl >= 5 ? own[5] : [], h.lvl >= 9 ? own[9] : []);
    return ['protectionfromevilandgood', 'sanctuary'].concat(h.lvl >= 5 ? ['lesserrestoration'] : [], h.lvl >= 9 ? ['beaconofhope', 'dispelmagic'] : []); // (the 9th's two, the SRD's, built on the grid -- held out while the first game shared this list; 11-03. Zone of Truth, the 5th's other, is not built)
  };
  R.prepCount = function (h) {
    if (h.cls === 'wizard') return Math.max(1, DS.mod(h.abil.int) + h.lvl);
    if (h.cls === 'paladin') return h.lvl >= 2 ? Math.max(1, DS.mod(h.abil.cha) + Math.floor(h.lvl / 2)) : 0;
    return 0;
  };
  R.prepPool = function (h, spellOf) {
    spellOf = spellOf || spellData;
    var top = (h.slotsMax || R.slotsFor(h)).length, oath = R.oathSpells(h), src = h.cls === 'wizard' ? (h.known || []) : h.cls === 'paladin' ? R.PALADIN_SPELLS : [];
    return src.filter(function (id) { var sp = spellOf(id); return sp && sp.level > 0 && sp.level <= top && !sp.ritual && oath.indexOf(id) < 0; })
      .map(function (id, i) { return { id: id, i: i, lv: spellOf(id).level }; }).sort(function (a, b) { return a.lv - b.lv || a.i - b.i; })
      .map(function (x) { return x.id; }); // (by level, then the book's order)
  };
  R.ritualsOf = function (h, spellOf) {
    spellOf = spellOf || spellData;
    return h.cls === 'wizard' ? (h.known || []).filter(function (id) { var sp = spellOf(id); return sp && sp.ritual; }) : [];
  };
  // the day the build would pick, what you get if you never touch the choice: what the levelling gave him first, the highest
  // levels first, Mage Armor always (it's cast in the morning)
  function prepRanked(h, spellOf) {
    var build = h.known || [];
    var rank = function (id) { var sp = spellOf(id); return (id === 'mageArmor' ? 100 : id === 'shield' ? 90 : id === 'counterspell' ? 85 : id === 'magicmissile' ? 80 : 0) + (build.indexOf(id) >= 0 ? 50 : 0) + sp.level * 5 + (sp.battle || id === 'mageArmor' ? 0 : -60); }; // (Shield next after Mage Armor: a wizard's default day always holds it, since it is the reaction and never on the MAGIC list -- RULED 10-03, Griz: "yes"; Counterspell, the other reaction, and Magic Missile after it, and a spell with no use in a fight -- Rope Trick, field only -- below every one that has: 10-05, Griz: "What lvl 1 spells is aurdin coming in with, no MM" -- "2 yes")
    return R.prepPool(h, spellOf).sort(function (a, b) { return rank(b) - rank(a); });
  }
  R.prepDefault = function (h, spellOf) { return prepRanked(h, spellOf || spellData).slice(0, R.prepCount(h)); };
  // the morning: what he chose stays; places the day has grown by (a level since) take the build's next picks, so one who
  // never touches the choice still gets what the levelling gave him
  R.prepFill = function (h, spellOf) {
    spellOf = spellOf || spellData;
    var n = R.prepCount(h), pool = R.prepPool(h, spellOf);
    var cur = (h.prepared || []).filter(function (id) { return pool.indexOf(id) >= 0; }).slice(0, n);
    prepRanked(h, spellOf).forEach(function (id) { if (cur.length < n && cur.indexOf(id) < 0) cur.push(id); });
    return cur;
  };
  // what a hero can cast today: one who prepares nothing (a fighter, a guest) everything he knows; one who prepares, his
  // cantrips, the day's spells, the oath's, and away from a fight the book's rituals
  R.castable = function (h, where, spellOf) {
    spellOf = spellOf || spellData;
    var k = h.known || [];
    if (!h.prepared) return k.slice();
    var cantrips = k.filter(function (id) { var sp = spellOf(id); return sp && !sp.level; });
    return cantrips.concat(h.prepared, R.oathSpells(h), where === 'battle' ? [] : R.ritualsOf(h, spellOf)).filter(function (id, i, a) { return a.indexOf(id) === i; });
  };
  // spells a hero may cast now (battle or field)
  R.spellList = function (h, where) {
    return R.castable(h, where).map(function (id) { return DS.DATA.spells[id]; }).filter(function (sp) {
      if (!sp) return false;
      if (where === 'battle' && !sp.battle) return false;
      if (where === 'field' && !sp.field) return false;
      if (sp.level > R.maxSlotLevel(h) && sp.level > 0) return false;
      return true;
    });
  };
  R.alive = function (h) { return !h.ko && h.hp > 0; };
  R.canAct = function (u) { return !u.ko && u.hp > 0 && !u.conds.paralyzed && !u.conds.asleep && !u.conds.stunned; };
  R.CONDS = {
    poisoned: 'PSN', frightened: 'FRT', restrained: 'RST', prone: 'PRN', asleep: 'SLP', paralyzed: 'PAR', grappled: 'GRP',
    blinded: 'BLD', hidden: 'HID', stunned: 'STN', engulfed: 'ENG', invisible: 'INV', stoneskin: 'STN', seeInvisible: 'SEE',
    blessed: 'BLS', shieldOfFaith: 'SOF', heroism: 'HRO', divineFavor: 'DVF', sacred: 'SWD', shielded: 'SHD' // (the 8-bit's buffs as conditions, 10-03: the one-buff slot retired)
  };

  // ---------------------------------------------------------------- Find Familiar (SRD 5.1; REINSTATED 09-29, Griz: "familiars are pretty sweet -
  // let's reinstate"; cast from the field menu, the shape picked by where you stand: "select by biome"). The forms' numbers are the SRD's
  // (a spirit in the shape, fey by default); `sheet` is DEEP16's figure for it (a form with no sheet yet is left off the pick). The
  // snowy owl is the owl in the snowfield's feathers. Both games read this: js/familiar.js (the ritual, the 8-bit shoulder) and
  // deep16/js/familiar.js (the grid's familiar)
  // `perk` is what each lends its caster (RULED 09-30, Griz: "rat grants nightvision, spider buffs web spell and gives 'webwalk' ...
  // snake sense hidden within 15 feet (counts as vision)" · "Agreed with vision range." · "EXCELLENT call on the frog. will need
  // audible." · "Snake still charm related spells, diplomacy and persuasion checks by caster"): darkvision (ft), sonar (ft through any
  // dark: blindsight), senseHidden (ft: the hidden and the invisible are seen), webWalker, webDC (+ to his Web's save DC), charmDC (+ to
  // the save DC of his spells that charm), persuasion ('adv': a familiar may take the Help action on a check, SRD), alarm (he is never
  // caught off guard: it croaks). A perk is its CASTER's, whoever that is -- the NPC casters and the Pocket DM's have them too (his word).
  // `help`: 'auto' the owls (Flyby), else on the caster's order (the grid; the bat too -- RULED 09-30, Griz: "i think the bat not helping is out
  // of balance and should be orderable in the 16 and let it keep doing it in the 8"). `perch`: 'head' the bat ("have it flutter around his head")
  R.FAMILIARS = {
    owl: { name: 'owl', ac: 11, hp: 1, speed: 5, fly: 60, darkvision: 120, flyby: true, help: 'auto', perk: {}, sheet: 'owl_p2', scale: 0.75, gift: 'flies 60 ft; sees 120 ft in the dark; swoops in to help and out of reach unharmed' },
    snowyowl: { name: 'snowy owl', ac: 11, hp: 1, speed: 5, fly: 60, darkvision: 120, flyby: true, help: 'auto', perk: {}, sheet: 'snowyowl_p2', scale: 0.75, gift: 'an owl in the snowfield\'s feathers: flies 60 ft, swoops in to help and out of reach unharmed' },
    bat: { name: 'bat', ac: 12, hp: 1, speed: 5, fly: 30, blindsight: 60, perch: 'head', perk: { sonar: 15 }, sheet: 'giantbat_p1', scale: 0.225, /* (half what it was: 10-01b, Griz: "make the familiar bat 50% smaller") */ gift: 'flutters about his head; lends him its ears: he knows what is within 15 ft in any dark; carries a touch spell' },
    rat: { name: 'rat', ac: 10, hp: 1, speed: 20, darkvision: 30, perk: { darkvision: 30 }, sheet: 'giantrat_p1', scale: 0.5, gift: 'lends him its eyes: darkvision 30 ft; quick and small; carries a touch spell' },
    spider: { name: 'spider', ac: 12, hp: 1, speed: 20, darkvision: 30, webWalker: true, perk: { webWalker: true, webDC: 1 }, sheet: 'wolfspider_p1', scale: 0.4, gift: 'webs do not hold him or it; his Web holds the tighter (+1); carries a touch spell' },
    frog: { name: 'frog', ac: 11, hp: 1, speed: 20, swim: 20, darkvision: 30, perk: { alarm: true }, sheet: 'giantfrog_p1', scale: 0.45, gift: 'croaks when danger comes: he is never caught off guard; swims; carries a touch spell' },
    snake: { name: 'snake', ac: 13, /* (the SRD's form is the poisonous snake, but "a familiar can't attack" (SRD 5.1 Find Familiar): it never poisons, so its name drops it -- 10-01b, Griz: "remove poisonous from the snake familiars title unless it can be used (according to the SRD) to poison targets") */ hp: 2, speed: 30, swim: 30, blindsight: 10, sense: 'tongue', perk: { senseHidden: 15, charmDC: 1, persuasion: 'adv' }, sheet: 'snake_p1', scale: 0.55, gift: 'he senses the hidden and unseen within 15 ft; his charms bite deeper (+1), his Persuasion has advantage' }
  };
  // Lisbet's charm (content/items.json `charm`, a ring; Charms & Chalk, Silverton): whoever wears it cannot be frightened. HIDDEN BY RULING --
  // Griz, 09-30: "let's make that charm grant immune to fear in the mechanics, but not say so anywhere the player sees". Its words stay "No
  // promises made."; no card or line ever names it: a fright that would take simply does not (js/battle.js the moan; deep16/js/rules.js RU.save)
  R.fearWard = function (h) { return R.wears(h, 'charm'); };
  // the spells that charm (the snake's charmDC; the SRD's enchantments that lay the charmed condition or take the will): both games
  R.CHARM_SPELLS = ['charmperson', 'animalfriendship', 'hypnoticpattern', 'irresistibledance', 'suggestion', 'masssuggestion', 'dominatebeast', 'dominateperson', 'dominatemonster', 'geas'];
  // the world map's ground (content/maps/world.json legend) -> the shapes a spirit takes there; off the world map: the caves' or the town's
  R.FAM_GROUND = {
    snow: { tiles: 'o*', forms: ['snowyowl'] },
    fields: { tiles: '.,nfyp=bv134567g', forms: ['owl', 'rat'] },
    forest: { tiles: 'tz', forms: ['owl', 'spider'] },
    water: { tiles: '~w%r', forms: ['frog', 'snake'] },
    stone: { tiles: '^xcuse', forms: ['bat', 'spider', 'snake'] },
    cave: { tiles: '28', forms: ['bat', 'rat', 'spider'] }
  };
  R.famForms = function (tile, mapKind) {
    if (mapKind && mapKind !== 'world') return mapKind === 'town' ? ['rat', 'owl'] : ['bat', 'rat', 'spider'];
    for (var k in R.FAM_GROUND) if (R.FAM_GROUND[k].tiles.indexOf(tile) >= 0) return R.FAM_GROUND[k].forms;
    return ['owl'];
  };
})();
