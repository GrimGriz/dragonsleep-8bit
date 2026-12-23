/* DEEP16 — MPMon, the Monster Party Monster (10-06): Griz's stream table brought onto the grid. Monster Party is his own
   game, played live with the hivemind (they live\monster-party-prep\monster-party-mechanics.md, battle-info.md): four
   persistent PCs, each with a regular blow and two specials, 2 specials an encounter, every number a per-level formula.
   Griz, 10-06: "MPMon (MonsterPartyMonster) as a separate class to keep our hands clear of the other machinery"; "Make the
   projection a 3rd ability/feature that unlocks at level 5"; "Denny Race Lobstamonkee"; "Come up with a level 5 for him
   that is loosely 'balanced' with what player classes get at level 5"; "Build now". The design and its arithmetic:
   they live\beholda\deep16-translation.md (MP's numbers to the SRD's scale by 0.27, HP and specials alike).

   A class of its own, kept in this file: it registers itself (R.CLASSES.mpmon, its natural weapons and hides, two named
   builds), wraps the hooks it needs and touches no class's code. Two builds so far, each on the Pocket DM's roster and
   fielded by word like any named NPC (?npc=...&vs=denny:5,beholda:5):
     DENNY, a Lobstamonkee: climbs; MONKEY FISTS; TAUNT and DENIM DAMAGE; at 5, Extra Attack and CANNONBALL.
     BEHOLDA, an EyeGregore: hovers, sees 120 ft in the dark, has no hands; DICE SLAM (her dice swung on her will, WIS);
       the VNA BUBBLE and BALEFUL GAZE; at 5, the BIG SCREEN (the projection, a cone).
   THE SPECIALS: a pool a fight, shared, back on a short rest -- 1 at 1st, one more every two levels: 2 at 3rd, 3 at 5th, 4 at 7th, 5 at 9th
   (MP's "2 specials per encounter" grown with the level, RULED 10-06, Griz: "3 at level 5, 4 at 7, 5 at 9 down to 1 move at lvl 1").
     RASCAL, a Lobstamonkee (10-06 late): his blow a FIRE BOLT on CHA (a PINCH when something is on him); SOCIAL SHARING (a Social die to his friends),
       SOCIAL FLAME (a ball of fire); at 5, SOCIAL DISTANCING (a cone: psychic and frightened).
     GOOSE, a Lobstamonkee (10-07, the fourth): the Heals, on WIS; his blow a SLING; HEART TO HEART (a heal, a bonus action) and GROUP HUG (a heal round
       him); at 5, FOUNTAIN. His specials are green energy (Griz, 10-07: "his specials should mainly be green energy").

   THE MASCOT (10-06 night, the race-and-class seat; the MPMon lane §6, every ruling verbatim there): the class is named Mascot ("Good class name!"), its four
   subclasses the roles -- TANK (Denny), BUFFS (Beholda), DPS (Rascal), HEALS (Goose, drafted) ("Tank, DPS, Buffs & Heals"); the kinds are races: the
   Lobstamonkee a humanoid, the EyeGregore fey ("Fey"), and she floats, she does not fly ("is hover-float not fly": a 5-ft ceiling when flight at a height
   lands, the grid's rules lane §2.17). The levels (his "1 - that's good, yes"): 1 the two core specials, the setup one a bonus action ("solid"); 2 a free
   bonus move; 3 a passive; 4 an ability score; 5 the third special; 6 a reaction; 7 the fourth special ("a fourth special at some point (7)"); 8 an ability
   score; 9 THE HIVEMIND. Every special grows a step a level after it comes, its power on the even levels and its reach on the odd (his, for Social
   Distancing: "DamageDie or static + at 6, radius at 7, repeat"). On the Pocket DM's roster they are locked -- easter eggs to come -- and `&mascots` opens
   them for testing ("All locked for now with a flag we can switch"). The specials aim as spells do, no popups ("the abilities weren't using the normal
   targeting - it had the menu popups again"): `aim` on the ring's buttons, js/ui.js aimCommand. */
'use strict';
(function () {
  var D = window.D16, DS = window.DS, R = DS.R, G = D.grid, RU = D.rules, M = D.magic, FX = D.fx, AI = D.ai, TX = D.tactics, F = D.features, NPC = D.npc;
  var MP = D.mpmon = {};
  function mod(s) { return Math.floor(((s || 10) - 10) / 2); }
  function nm(B, w) { return B.theOf ? B.theOf(w) : w.name; } // (the article once: 11-18, battle.js Battle.prototype.theOf)
  function Nm(B, w) { var s = nm(B, w); return s.charAt(0).toUpperCase() + s.slice(1); }
  function standing(w) { return w && G.standing(w) && !w.object; }

  // ------------------------------------------------------------------ the class, its kinds, its two builds
  // (cast 'wis': the spell DC the unit carries is 8 + prof + WIS, Beholda's gaze; Denny's DCs are his STR's, below. hd: the Pocket DM's short
  // rest rolls the class's die -- a d10 for both; Beholda's own hit points are a d8's)
  R.CLASSES.mpmon = { name: 'Mascot', hd: 10, saves: ['con', 'wis'], armor: [], weapons: ['natural'], primary: 'str', cast: 'wis', asi: {} };
  // THE SPECIALS by level (RULED 10-06, Griz: "3 at level 5, 4 at 7, 5 at 9 down to 1 move at lvl 1"): one more every two levels
  MP.specialsAt = function (L) { var p = MP.poolsAt(L); return p.B + p.A; }; // (both pools together: MP.poolsAt below, the two counts -- 10-07)
  // THE RACES: the body only, what every one of the kind has whatever its role (the shape of js/classes.js NPC.RACES, kept out of the Pocket DM's maker -- his
  // "we'll let them unlock the 3 as they are. Open to return after the game 'ships'"). `abil` is the race's increase, for the day one is made in the maker; the
  // named three keep their own scores. The EyeGregore floats (`floats`: the grid's flier today, u.flies; one layer, 5 ft, at most when height lands)
  MP.RACES = {
    lobstamonkee: { name: 'Lobstamonkee', speed: 30, climbs: true, type: 'humanoid', skill: 'Athletics', abil: { dex: 2, con: 1 } }, // (Griz's spelling, 10-06; MP's docs write lobstamonkey. "the monkee part probably makes them qualify as humanoid")
    eyegregore: { name: 'EyeGregore', speed: 25, floats: true, dv: 120, noHands: true, type: 'fey', skill: 'Perception', abil: { wis: 2, int: 1 } } // (his name for her kind, 10-06: the book's beholder is not in the SRD; fey, 10-06 night: "EyeGregores are completely distinct from beholders")
  };
  MP.KINDS = MP.RACES; // (the first pass's name for them)
  // THE SUBCLASSES: the role, its key ability and its saves (MP's four save stats: Survival, Wisdom, Social, Heart). Heals is LOVE, "which we'll say is wise"
  MP.SUBS = {
    tank: { name: 'Tank', key: 'str', saves: ['str', 'con'] },
    buffs: { name: 'Buffs', key: 'wis', saves: ['wis', 'cha'] },
    dps: { name: 'DPS', key: 'cha', saves: ['cha', 'wis'] },
    heals: { name: 'Heals', key: 'wis', saves: ['wis', 'int'] } // (Goose's, 10-07)
  };
  MP.BUILDS = {
    denny: { name: 'Denny', kind: 'lobstamonkee', sub: 'tank', hd: 10, abil: { str: 16, dex: 14, con: 16, int: 8, wis: 10, cha: 12 }, asi: { 4: 'str', 8: 'str' },
      weapon: 'monkeyfists', armor: 'denimjacket', look: 'denny_p3', extraAttack: 5 }, // (his third sheet, 10-07: tools/denny-p3.py)
    beholda: { name: 'Beholda', kind: 'eyegregore', sub: 'buffs', hd: 8, abil: { str: 10, dex: 14, con: 14, int: 12, wis: 16, cha: 13 }, asi: { 4: 'wis', 8: 'wis' },
      weapon: 'diceslam', armor: 'eyehide', look: 'beholda_p3' }, // (her second sheet, 10-07: tools/beholda-p3.py)
    // RASCAL (10-06, the Rascal seat; Griz: "please invent a third special for rascal", "He'll range attack with a cantrip like Aurdin"): MP's Social PC,
    // so CHA is his stat (cast: his DC and Fire Bolt's attack by it; MP.unit lays it on the unit); MP gives him 70 HP against Denny's 120: a d8 and CON 10
    rascal: { name: 'Rascal', kind: 'lobstamonkee', sub: 'dps', hd: 8, abil: { str: 10, dex: 14, con: 10, int: 10, wis: 12, cha: 16 }, asi: { 4: 'cha', 8: 'cha' },
      weapon: 'pinch', armor: 'lobstershell', look: 'rascal_p2', cast: 'cha', cantrip: 'firebolt' },   // (his look p2 since 10-07: his second round of sheets, tools/rascal-sheet-p2.py; Fire Bolt plays its own cast row)
    // GOOSE (10-07; his sheet goose_p1, tools/goose-sheet.py): MP's Heals, LOVE his stat ("the key ability is LOVE... which we'll say is wise. Wisdom it is"), so
    // his DC and his blow are by WIS; MP gives him 65 HP to Rascal's 70: a d8 and CON 10, as Rascal's. His blow the sling ("yes, historically a sling")
    goose: { name: 'Goose', kind: 'lobstamonkee', sub: 'heals', hd: 8, abil: { str: 8, dex: 14, con: 10, int: 10, wis: 16, cha: 12 }, asi: { 4: 'wis', 8: 'wis' },
      weapon: 'goosesling', armor: 'goosefur', look: 'goose_p1', cast: 'wis' }
  };
  Object.keys(MP.BUILDS).forEach(function (k) { var b = MP.BUILDS[k]; b.saves = MP.SUBS[b.sub].saves.slice(); }); // (the role's saves: Denny STR/CON, Beholda WIS/CHA, Rascal CHA/WIS, as they were)
  // the natural weapons and hides: items so every rule that reads a weapon or an armour reads them, kept off the maker's racks (noSell)
  var IT = DS.DATA.items, SRC = 'they live/beholda/deep16-translation.md; invented.json#mpmon';
  IT.monkeyfists = { name: 'Monkey Fists', kind: 'weapon', price: 0, noSell: true, weapon: { dmg: '1d6', versatile: '1d8', type: 'bludgeoning', group: 'natural', kind: 'monkeyfists', props: ['versatile'], icon: 'fist' }, desc: 'Bare fists: 1d6 + STR, 1d8 with both hands free.', src: SRC };
  IT.diceslam = { name: 'Dice Slam', kind: 'weapon', price: 0, noSell: true, weapon: { dmg: '1d8', type: 'bludgeoning', group: 'natural', kind: 'diceslam', props: [], abil: 'wis', icon: 'dice' }, desc: 'Her three dice swung on their chains, on her will: 1d8 + WIS.', src: SRC };
  IT.denimjacket = { name: 'Denim Jacket', kind: 'armor', price: 0, noSell: true, armor: { base: 12, type: 'light' }, desc: 'Studded denim: AC 12 + DEX.', src: SRC };
  IT.eyehide = { name: 'EyeGregore Hide', kind: 'armor', price: 0, noSell: true, armor: { base: 12, type: 'natural' }, desc: 'Her fuzz is tougher than it looks: AC 12 + DEX.', src: SRC };
  IT.pinch = { name: 'Pinch', kind: 'weapon', price: 0, noSell: true, weapon: { dmg: '1d6', type: 'slashing', group: 'natural', kind: 'pinch', props: [], icon: 'claw' }, desc: 'The giant claw, when something is on him: 1d6 + STR.', src: SRC };
  IT.lobstershell = { name: 'Lobster Shell', kind: 'armor', price: 0, noSell: true, armor: { base: 12, type: 'natural' }, desc: 'The claw arm\'s shell and quick feet: AC 12 + DEX.', src: SRC };
  IT.goosesling = { name: 'Sling', kind: 'weapon', price: 0, noSell: true, weapon: { dmg: '1d4', type: 'bludgeoning', group: 'natural', kind: 'goosesling', props: ['ranged'], range: [30, 120], abil: 'wis', icon: 'sling' }, desc: 'His old sling, a stone off the floor, slung on his heart: 1d4 + WIS, 30/120 ft (the SRD\'s sling).', src: SRC };
  IT.goosefur = { name: 'Shaggy Fur', kind: 'armor', price: 0, noSell: true, armor: { base: 12, type: 'natural' }, desc: 'Charcoal fur and a hop that never stops: AC 12 + DEX.', src: SRC };
  // a weapon swung by an ability of its own (Dice Slam's WIS): the one line the shared rules need
  var wa0 = R.weaponAbil; R.weaponAbil = function (h, w) { return (w && w.weapon && w.weapon.abil) || wa0(h, w); };
  // by name, at any level (as Higertha stands): ?npc=denny:5, the Pocket DM's seats
  NPC.NAMED.denny = { name: 'Denny', cls: 'mpmon', build: 'denny', named: true, look: 'denny_p3' };
  NPC.NAMED.beholda = { name: 'Beholda', cls: 'mpmon', build: 'beholda', named: true, look: 'beholda_p3' };
  NPC.NAMED.generalbeholda = { name: 'Beholda', cls: 'mpmon', build: 'beholda', named: true, look: 'beholda_p3', lvl: 7, screenStep: 1, slam: '3d8', gazeHeavy: true }; // (screenStep: each whole pane of the great screen makes her Big Screen's save that much harder, MP.screenDC, 12-23; slam: her Dice Slam's dice, and gazeHeavy: her gaze at the heavy one first, gazeMark, 12-23) (hers out of the General's screen, a foe at 7: data/foes.js generalbeholda, js/generalcut.js, 12-22)
  NPC.NAMED.rascal = { name: 'Rascal', cls: 'mpmon', build: 'rascal', named: true, look: 'rascal_p2' };
  NPC.NAMED.goose = { name: 'Goose', cls: 'mpmon', build: 'goose', named: true, look: 'goose_p1' };

  // the sheet: the build's numbers at the level (the SRD's average hit points; an ASI at 4 and 8), the natural kit, the specials
  MP.MAXTO = 5;
  MP.sheet = function (spec) {
    var b = MP.BUILDS[spec.build] || MP.BUILDS.denny, lvl = Math.max(1, Math.min(9, spec.lvl || 1)), abil = JSON.parse(JSON.stringify(b.abil));
    Object.keys(b.asi).forEach(function (at) { if (lvl >= +at) abil[b.asi[at]] = Math.min(20, abil[b.asi[at]] + 2); });
    // hit points (RULED 10-07, Griz: "we doing max HP per hit die like we did for main party?", the bench, then "return to HD rolls after 5"): a max hit die a level to
    // MP.MAXTO (5th), as the party's, then the SRD's average a level after -- Denny 13 / 65 / 101 at 1 / 5 / 9, Beholda 10 / 50 / 78, Rascal and Goose 8 / 40 / 60
    var con = mod(abil.con), hp = Math.min(lvl, MP.MAXTO) * Math.max(1, b.hd + con) + Math.max(0, lvl - MP.MAXTO) * (b.hd / 2 + 1 + con);
    var h = {
      id: spec.id || spec.build, name: spec.name || b.name, cls: 'mpmon', build: spec.build, lvl: lvl, xp: R.XP_LEVEL[lvl], base: JSON.parse(JSON.stringify(abil)), abil: abil,
      maxhp: hp, hp: hp, equip: { weapon: b.weapon, armor: b.armor, shield: null, ring: null, cloak: null }, known: b.cantrip ? [b.cantrip] : [], feats: {}, conds: {},
      subclass: MP.SUBS[b.sub].name, mpSub: b.sub, saveProf: b.saves.slice(), style: null, skills: {}, expertise: [], race: b.kind, npc: true, named: true, alt: null, slots: [], slotsMax: [],
      attacks: b.extraAttack && lvl >= b.extraAttack ? 2 : 1
    };
    if (spec.screenStep) h.screenStep = spec.screenStep;
    if (spec.slam) h.slam = spec.slam; if (spec.gazeHeavy) h.gazeHeavy = true;
    MP.refill(h); // (the specials, and the fight's uses of the passives and the reactions)
    var rs = MP.RACES[b.kind].skill; if (rs) h.skills[rs] = mod(abil[rs === 'Perception' ? 'wis' : 'str']) + 2; // (the race's: an eye proficient in Perception, a lobstamonkee in Athletics)
    if (spec.loot) NPC.wear(h, spec.loot);
    NPC.carry(h, spec);
    return h;
  };
  var sheet0 = NPC.sheet; NPC.sheet = function (spec) { return spec && spec.cls === 'mpmon' ? MP.sheet(spec) : sheet0.apply(this, arguments); };
  var unit0 = NPC.unit; NPC.unit = function (h, side, o) {
    var u = unit0.apply(this, arguments);
    if (h.cls !== 'mpmon') return u;
    var b = MP.BUILDS[h.build], k = MP.RACES[b.kind];
    u.kind = 'npcmpmon'; u.mpmon = h.build; u.mpSub = b.sub; u.race = b.kind; u.type = k.type; u.speed = k.speed;
    u.sheet = (o && o.sheet) || b.look;
    if (h.screenStep) u.screenStep = h.screenStep;
    if (h.slam && u.weapon) u.weapon = Object.assign({}, u.weapon, { dice: h.slam }); // (all three of her dice land: 12-23, Griz, "Up melee damage" -- the General's Beholda alone)
    if (h.gazeHeavy) { u.gazeHeavy = true; u.standSlam = true; } // (standSlam: she does not walk in to swing -- with the heavier dice she did, and was down sooner for it: dev/grim-probe.py)
    if (k.floats) { u.flies = true; u.floats = true; } // (the grid's flier, js/grid.js stepCost; `floats`: no higher than 5 ft, for flight at a height)
    if (k.climbs) u.climbs = k.climbs === true ? k.speed : k.climbs; // (a climb speed in feet, its walk's -- `true` read as 1 ft made the turn's climb 0, and no face could be climbed at all: the grid's rules, 10-15)
    if (k.noHands) u.noHands = true;
    u.darkvision = Math.max(u.darkvision || 0, k.dv || 0);
    if (MP.has(u, 'tank', 6)) u.bodyguard = true; // (Bodyguard: battle.js's Protection, without the shield)
    if (MP.has(u, 'dps', 2)) u.cunning = true; // (Scuttle: battle.js's cdash and hide take the bonus action)
    if (b.cast) { u.castAb = b.cast; u.spellDC = 8 + u.prof + mod(u.abil[b.cast]); u.spellAtk = u.prof + mod(u.abil[b.cast]); } // (Rascal's CHA: js/magic.js M.mod reads castAb before the class's cast)
    return u;
  };
  // THE TWO POOLS (RULED 10-07 as a trial, Griz: "bonus action specials and action spells get slots, i.e. lvl 3 from 2/1 to 2/2, lvl 4 to 3/2, 5 to 3/3" -- "we'll try
  // it and see what the bench says"): a count of the specials that take the BONUS action (MP.POOL: Taunt, Baleful Gaze, Social Sharing, Heart to Heart) and one of
  // those that take the ACTION (every other), each back on a short rest; one more each level in turn, the bonus first -- 1st 1/1, 2nd 2/1, 3rd 2/2 ... 9th 5/5 (the
  // ends are the seat's reading). The free bonus moves (Monkey Flurry, Eye On It, Honk) spend nothing, as before. MP.left(u, 'B' | 'A'), or both with no pool
  MP.POOL = { taunt: 'B', gaze: 'B', sharing: 'B', heart: 'B' }; // (filled again from the kit register, MP.KIT below -- one record an ability, 10-08)
  MP.poolOf = function (k) { return MP.POOL[k] || 'A'; };
  MP.poolsAt = function (L) { L = L || 1; return { B: Math.ceil((L + 1) / 2), A: Math.max(1, Math.floor((L + 1) / 2)) }; };
  MP.left = function (u, p) { var f = (u && u.feats) || {}; return p === 'B' ? f.specialsB || 0 : p === 'A' ? f.specialsA || 0 : (f.specialsB || 0) + (f.specialsA || 0); };
  MP.curKind = null; // (the special running: set by the wrap of each special below, so spend() knows its pool)
  function spend(u) { var f = u.feats, p = MP.poolOf(MP.curKind); if (p === 'B') f.specialsB = Math.max(0, (f.specialsB || 0) - 1); else f.specialsA = Math.max(0, (f.specialsA || 0) - 1); if (MP.hiveSpend) MP.hiveSpend(u); }
  function leftText(u) { return MP.left(u, 'B') + ' bonus / ' + MP.left(u, 'A') + ' action specials left'; }

  // ------------------------------------------------------------------ THE GROWTH: the numbers by level
  // Every special grows a step a level after it comes -- its power on the even levels, its reach on the odd (RULED 10-06 night, Griz, for Social Distancing:
  // "DamageDie or static + at 6, radius at 7, repeat"; the rest by the seat's plan, "I trust your plan, you can start building"). Sized so 5 and 9 land at or
  // under the first pass's numbers (his: "Specials seem pretty powerful to me, but that may have been lack of other stuff balance by the instance that wrote
  // them") -- the first pass's Gaze was 9d8 and a domination at 9. pw/rc: the power and reach steps a special that came at `from` has taken by level L
  function pw(L, from) { var n = 0; for (var l = (from || 1) + 1; l <= (L || 1); l++) if (l % 2 === 0) n++; return n; }
  function rc(L, from) { var n = 0; for (var l = (from || 1) + 1; l <= (L || 1); l++) if (l % 2 === 1) n++; return n; }
  MP.pw = pw; MP.rc = rc;
  MP.tauntDC = function (u) { return 8 + u.prof + mod(u.abil.str); };
  // Denny, the Tank. TAUNT (1): foes 2, +1 a power step; 10 ft, +5 a reach step (5th: 4 within 20 ft; 9th: 6 within 30). DENIM DAMAGE (1): +1d6 on the first blow
  // that lands, +1d6 a power step (5th 3d6, 9th 5d6: the first pass's 2d8 and 4d8), and its reach is the knock -- the one it lands on is shoved 5 ft back a reach
  // step (3rd 5 ft ... 9th 20). CANNONBALL (5): 2d8, +2 a power step (9th 2d8+4: the first pass's 3d8); the leap 20 ft, +5 a reach step. LOBSTAH HUG (7): the
  // squeeze 1d8 + STR, 2d8 at 8th; Large and smaller, Huge at 9th
  MP.tauntN = function (L) { return 2 + pw(L, 1); };
  MP.tauntR = function (L) { return 10 + 5 * rc(L, 1); };
  // THE BRACE (RULED 10-07, Griz, on the bench's Denny dropping first: "Taunt gives +2 DR at 3, 6 & 9?" then "1 yes"): from 3rd, while his taunt holds (to the
  // end of his next turn), every blow on him is MP.tauntDR less -- 2 at 3rd, 4 at 6th, 6 at 9th (the seat's reading: adding up), whatever its type, never below 0
  MP.tauntDR = function (L) { return 2 * Math.floor((L || 1) / 3); };
  MP.denimDice = function (L) { return (1 + pw(L, 1)) + 'd6'; };
  MP.denimPush = function (L) { return 5 * rc(L, 1); };
  MP.cannonDice = function (L) { var p = pw(L, 5); return '2d8' + (p ? '+' + 2 * p : ''); };
  MP.leap = function (L) { return 20 + 5 * rc(L, 5); };
  MP.hugDice = function (L) { return (1 + pw(L, 7)) + 'd8'; };
  MP.hugSize = function (L) { return rc(L, 7) ? 3 : 2; };
  // Beholda, Buffs. THE VNA BUBBLE (1): +1 AC, +1 a power step (to +5 at 8th: the first pass's); 10 ft, +5 a reach step (5th 20 ft, 9th 30). BALEFUL GAZE (1): 1d8,
  // +1d8 a power step (5th 3d8, 9th 5d8); 30 ft, +15 a reach step (5th 60, 9th 90). THE BIG SCREEN (5): 4d8, +1d8 a power step; the cone 30 ft, +5 a reach step
  // (9th 6d8 in 40 ft: the first pass's 8d8 in 30). SPOTLIGHT (7): one friend Hasted, two at 8th; 30 ft, 60 at 9th
  MP.bubbleAC = function (L) { return Math.min(5, 1 + pw(L, 1)); };
  MP.bubbleR = function (L) { return 10 + 5 * rc(L, 1); };
  MP.gazeDice = function (L) { return (1 + pw(L, 1)) + 'd4'; }; // (d4s since 10-07, his "d4 instead of d8"; the AC it takes is MP.gazeAC, with Baleful Gaze below)
  MP.gazeRange = function (L) { return 30 + 15 * rc(L, 1); };
  MP.screenDice = function (L) { return (4 + pw(L, 5)) + 'd8'; };
  MP.screenLen = function (L) { return 30 + 5 * rc(L, 5); };
  MP.screenGeo = function (L) { return { shape: 'cone', len: MP.screenLen(L) }; };
  MP.spotN = function (L) { return 1 + pw(L, 7); };
  MP.spotR = function (L) { return 30 + 30 * rc(L, 7); };
  // Rascal, the DPS. SOCIAL SHARING (1): a d4, a size up a power step (5th d8, 9th d12); 1 friend, +1 a reach step (5th 3, 9th 5). SOCIAL FLAME (1): 2d6, +1d6 a power
  // step (5th 4d6, 9th 6d6); 5 ft round, +5 a reach step (5th 15, 9th 25). SOCIAL DISTANCING (5): the 8 squares round him ("clears the 8 square donut around him when
  // he first gets it instead of a front-wave"), 2d8, +1d8 a power step; a ring more a reach step (7th 10 ft, 9th 15). GOING VIRAL (7): 3d8, 4d8 at 8th; three foes, four at 9th
  MP.shareDie = function (L) { return ['d4', 'd6', 'd8', 'd10', 'd12'][Math.min(4, pw(L, 1))]; };
  MP.shareN = function (L) { return Math.max(1, L || 1); }; // (one friend a level since 10-07, Griz: "one more recipient per level")
  MP.flameDice = function (L) { return (2 + pw(L, 1)) + 'd6'; };
  MP.flameR = function (L) { return 5 + 5 * rc(L, 1); };
  MP.flameGeo = function (L) { return { shape: 'sphere', range: 60, r: MP.flameR(L) }; };
  MP.distDice = function (L) { return (2 + pw(L, 5)) + 'd8'; };
  MP.distR = function (L) { return 5 + 5 * rc(L, 5); };
  MP.viralDice = function (L) { return (3 + pw(L, 7)) + 'd8'; };
  MP.viralN = function (L) { return 3 + rc(L, 7); };
  // Goose, the Heals (10-07; MP: "Single-target heal: Base +5, +5/level, +10 per action-die success", "Group heal: Base +0, +5/level, +5 per action-die success"). HEART
  // TO HEART (1): 1d6 + WIS, +1d6 a power step (5th 3d6, 9th 5d6: Healing Word's 1d4 + WIS at 1st, by the d6); 30 ft, +15 a reach step (5th 60, 9th 90). GROUP HUG (1):
  // 1d4 + WIS each, +1d4 a power step (5th 3d4, 9th 5d4); 15 ft round him, +5 a reach step (5th 25, 9th 35). BIG HEART (3) adds his level to each heal. FOUNTAIN (5):
  // an ailment ended and 1d8 each, +1d8 a power step (8th 3d8); 30 ft, +10 a reach step (9th 50). LIFELINE (7): tied from 30 ft, 60 at 9th (holding to twice that);
  // at 8th the one tied +1 AC and +1 on its saves too (Warding Bond's other half). Sized by MP's numbers at 0.27 and set beside the SRD's heals (a Life cleric's)
  MP.heartDice = function (L) { return (1 + pw(L, 1)) + 'd6'; };
  MP.heartR = function (L) { return 30 + 15 * rc(L, 1); };
  MP.groupDice = function (L) { return (1 + pw(L, 1)) + 'd4'; };
  MP.groupR = function (L) { return 15 + 5 * rc(L, 1); };
  MP.fountDice = function (L) { return (1 + pw(L, 5)) + 'd8'; };
  MP.fountR = function (L) { return 30 + 10 * rc(L, 5); };
  MP.lifeR = function (L) { return 30 + 30 * rc(L, 7); };
  MP.lifeWard = function (L) { return pw(L, 7); };
  MP.bigHeart = function (u) { return MP.has(u, 'heals', 3) ? (u.lvl || 1) : 0; };

  // who is where: foes in reach, foes it sees within a range
  MP.foes = function (B, u, ft, see) { return B.units.filter(function (w) { return G.hostile(u, w) && standing(w) && G.dist(u, w) <= ft && (!see || M.sees(B, u, w)); }); };
  MP.inReach = function (B, u) { return MP.foes(B, u, G.reachOf(u)); };

  // ------------------------------------------------------------------ the blows: the Attack's swings (two from Denny's 5th), a rider on the first that lands
  // (the one the first landing blow found: Denim Damage's knock goes to it)
  function* blows(B, u, t, name, extra) {
    var T = u.turn, n = u.attacksBase || 1, landed = null;
    T.action = 0; T.attackAction = true;
    for (var i = 0; i < n && !u.dead && u.hp > 0; i++) {
      var tgt = standing(t) && G.dist(u, t) <= G.reachOf(u) ? t : MP.inReach(B, u).sort(function (a, b) { return a.hp - b.hp; })[0];
      if (!tgt) break;
      var atk = landed ? u.weapon : Object.assign({}, u.weapon, { name: name, extra: extra, extraType: 'bludgeoning' });
      var hp0 = tgt.hp, dead0 = !!tgt.dead;
      yield* B.attack(u, tgt, atk);
      if (!landed && (tgt.hp < hp0 || (!!tgt.dead && !dead0))) { landed = tgt; if (extra && name === 'Denim Damage') denimVoice(); } // (the die landed with the blow: his call, spoken -- not on a miss)
      if (u.conds.hidden) delete u.conds.hidden;
    }
    return landed;
  }
  function rowOr(u, row, alt) { return D.spr.anim(u.sheet, row) ? row : D.spr.anim(u.sheet, alt) ? alt : 'attack'; }
  function rowWait(u, n) { return Math.max(n, D.spr.duration(u.sheet, u.anim) || 0); } // (a row of its own plays out before the idle: the hug's eight frames and the spotlight's six, 10-07)
  // a shove, ft straight away from him (js/magic.js M.push: in squares, the eight ways, stopped by the first square it cannot stand in); the readied strikes after
  MP.shove = function* (B, u, w, ft, text) {
    var x0 = w.x, y0 = w.y;
    if (M.push) M.push(B, u, w, Math.max(1, Math.round(ft / 5)));
    var moved = Math.max(Math.abs(w.x - x0), Math.abs(w.y - y0)) * 5;
    if (text && moved) B.card(['{o}' + text + ' ' + moved + ' ft.{/}'], 160);
    yield 10;
    if (B.readyForced) yield* B.readyForced();
  };

  // TAUNT (Denny; a BONUS action, a special -- 10-06 night, Griz: "solid", the setup special to the bonus action): no swing of its own, so his action is
  // still his. The nearest foes that can hear him, MP.tauntN of them within MP.tauntR ft (2 within 10 at 1st; 4 within 20 at 5th; 6 within 30 at 9th), save WIS
  // (8 + prof + STR) or are TAUNTED till the end of their next turn: they may go only at him if they can reach him (the AI's targeting: MP.tauntTarget), and have
  // disadvantage on attacks at anyone else (RU.edges, below). MP: "Taunts target; one additional target taunted per action-die success"
  MP.tauntList = function (B, u) { return MP.foes(B, u, MP.tauntR(u.lvl)).filter(function (w) { return !w.conds.deafened; }).sort(function (a, b) { return G.dist(u, a) - G.dist(u, b); }).slice(0, MP.tauntN(u.lvl)); };
  MP.taunt = function* (B, u) {
    spend(u); u.turn.bonus = 0;
    u.anim = rowOr(u, 'taunt', 'attack'); u.animT = B.t;
    B.card(['{y}' + u.name + '{/}: TAUNT!  {g}(he waggles his fingers by his ears: come on, then){/}'], 200); D.sfx('crit');
    yield 18;
    var dc = MP.tauntDC(u), list = MP.tauntList(B, u);
    var lines = ['{y}' + u.name + '{/}\'s taunt  WIS DC ' + dc + '  {g}(' + MP.tauntR(u.lvl) + ' ft; ' + leftText(u) + '){/}'];
    list.forEach(function (w) {
      if (RU.immuneTo(w, 'taunted', u)) { lines.push('  ' + Nm(B, w) + ': {g}pays him no mind{/}'); return; }
      var sv = RU.save(w, 'wis', dc, false, 'taunted');
      lines.push('  ' + Nm(B, w) + ': ' + RU.saveText(sv) + ' ' + (sv.ok ? '{n}keeps its head{/}' : '{o}TAUNTED{/} {g}(only at ' + u.name + ', till the end of his next turn){/}'));
      // (till the end of HIS next turn -- RULED 10-07, Griz: "lasts until the end of denny's next turn, not foe current turn"; no save to end it early, "agreed": the end of this turn
      // counts one, the end of the next the other)
      if (!sv.ok) { w.conds.taunted = { by: u.id, name: u.name, till: { who: u.id, at: 'end', n: 2 }, endText: '{who} is no longer taunted.' }; FX.ring(w, 'red', 26); }
    });
    if (!list.length) lines.push('  {g}no foe near enough to hear it.{/}');
    var dr = MP.tauntDR(u.lvl);
    if (dr) { u.conds.braced = { n: dr, till: { who: u.id, at: 'end', n: 2 }, endText: '{who} lets his guard down.' }; lines.push('  {y}' + u.name + '{/} braces: {n}every blow on him ' + dr + ' less{/} {g}(till the end of his next turn){/}'); }
    B.card(lines, 360); yield 24;
    u.anim = 'idle';
  };
  // the call, spoken (10-07, Griz: "DENIM DAMAGE - spoken (the way the cloaker easter egg was spoken) on damage popup"): a recorded clip as the darkness's lines and Hallvor's are
  // (deep16/audio/denim_damage.mp3, made on his PC by tools/voice-clip.ps1: Windows' David voice, a touch deeper, a touch of echo), played as the extra damage lands with the blow;
  // the browser's own voice only if the clip will not play (D.say, core.js). Silent on a bench page: no click has unlocked sound
  function denimVoice() { var say = function () { if (D.say) D.say('Denim damage!', { pitch: 0.7, rate: 1.05 }); }; if (D.clip) D.clip('audio/denim_damage.mp3', function (ok) { if (!ok) say(); }); else say(); }
  // DENIM DAMAGE (Denny; an action, a special): his swings, the first to land +MP.denimDice (1d6; 3d6 at 5th, 5d6 at 9th) -- doubled on a critical -- and from 3rd
  // THE KNOCK, its reach: the one that blow lands on is shoved MP.denimPush ft straight back from him (Large or smaller; no save, as Repelling Blast's), off
  // whoever it was on: a taunted foe walks back to him for it
  MP.denim = function* (B, u, t) {
    spend(u);
    B.card(['{y}' + u.name + '{/}: DENIM DAMAGE!  {g}(' + (D.STREAM ? 'extra damage' : MP.denimDice(u.lvl)) + ' on the first blow that lands' + (MP.denimPush(u.lvl) ? ', and it knocks ' + MP.denimPush(u.lvl) + ' ft back' : '') + '; ' + leftText(u) + '){/}'], 200); D.sfx('crit');
    var hit = yield* blows(B, u, t, 'Denim Damage', MP.denimDice(u.lvl)), ft = MP.denimPush(u.lvl);
    if (hit && ft && standing(hit) && (hit.size || 1) <= 2 && !u.dead && u.hp > 0) yield* MP.shove(B, u, hit, ft, 'the denim knocks ' + nm(B, hit) + ' back');
  };
  // CANNONBALL (Denny, 5th; an action, a special) -- his level 5 beside Extra Attack, set against what the classes get there (a fighter's Extra Attack; a
  // monk's Stunning Strike; a wizard's Fireball, 8d6 in a 20-ft sphere twice a day): a leap of up to MP.leap ft (20; 25 at 7th, 30 at 9th; no opportunity attacks:
  // he is in the air) to a square beside a foe; every foe within 5 ft where he lands saves DEX (8 + prof + STR) or takes MP.cannonDice bludgeoning (2d8; 2d8+4 at
  // 9th) and is knocked prone (half, and on its feet, on a success; a Huge one is not knocked down); then one swing at the one he came down by. His sheet's Jump pose
  MP.landings = function (B, u, t) {
    var out = [], lp = MP.leap(u.lvl);
    for (var y = t.y - 1; y <= t.y + (t.size || 1); y++) for (var x = t.x - 1; x <= t.x + (t.size || 1); x++) {
      if ((x === u.x && y === u.y) || !G.canStand(u, x, y) || G.dist(u, t, x, y) > 5) continue;
      if (Math.max(Math.abs(x - u.x), Math.abs(y - u.y)) * 5 > lp || !G.losPoint(u.x, u.y, x, y)) continue;
      out.push([x, y]);
    }
    return out;
  };
  MP.leapTargets = function (B, u) { return MP.foes(B, u, MP.leap(u.lvl) + 5, true).filter(function (w) { return MP.landings(B, u, w).length > 0; }); };
  function beside(B, u, x, y) { return B.units.filter(function (w) { return G.hostile(u, w) && standing(w) && G.dist(u, w, x, y) <= 5; }); }
  MP.cannonball = function* (B, u, t) {
    var lands = MP.landings(B, u, t); if (!lands.length) return false;
    var q = lands.map(function (s) { return { s: s, n: beside(B, u, s[0], s[1]).length, d: Math.hypot(s[0] - u.x, s[1] - u.y) }; }).sort(function (a, b) { return b.n - a.n || a.d - b.d; })[0].s;
    var T = u.turn; spend(u); T.action = 0; T.attackAction = true;
    if (u.conds.hidden) delete u.conds.hidden;
    if (u.conds.prone) delete u.conds.prone; // (he springs up off the floor into it)
    u.tween = { fx: u.x, fy: u.y, fz: 60, t: 0, dur: B.pace(22, true) }; u.x = q[0]; u.y = q[1];
    u.facing = B.faceTo(u, t); u.anim = D.spr.anim(u.sheet, 'cannonball') ? 'cannonball' : 'attack'; u.animT = B.t; D.sfx('crit');
    B.keepInView && B.keepInView(u);
    yield 24;
    var dx = MP.cannonDice(u.lvl), r = D.roll(dx), dc = MP.tauntDC(u), hurt = [];
    var lines = ['{y}' + u.name + '{/}: CANNONBALL!  ' + dx + ' ' + RU.fmtRolls(r.rolls) + ' = {o}' + r.total + '{/} bludgeoning  DEX DC ' + dc + '  {g}(' + leftText(u) + '){/}'];
    beside(B, u, u.x, u.y).forEach(function (w) {
      var sv = RU.save(w, 'dex', dc, false, 'prone', r.total), ev = RU.evasion(w), n = sv.ok ? (ev ? 0 : Math.floor(r.total / 2)) : (ev ? Math.floor(r.total / 2) : r.total);
      var flat = !sv.ok && !w.noProne && !RU.immuneTo(w, 'prone') && (w.size || 1) <= 2;
      lines.push('  ' + Nm(B, w) + ': ' + RU.saveText(sv) + ' ' + (sv.ok ? '{n}keeps footing{/}' : '{o}failed' + (flat ? ': PRONE' : '') + '{/}') + ' -> {r}' + n + '{/}');
      if (n) hurt.push([w, n]);
      if (flat) w.conds.prone = true;
    });
    B.card(lines, 400);
    hurt.forEach(function (h) { FX.slash(h[0], D.PAL.ramps.blue ? D.PAL.ramps.blue[3] : null); if (!h[0].dead && h[0].hp > 0) B.hurt(h[0], h[1], 'bludgeoning', {}); });
    yield 24;
    if (standing(t) && !u.dead && u.hp > 0 && G.dist(u, t) <= G.reachOf(u)) yield* B.attack(u, t, u.weapon);
    u.anim = 'idle';
    if (B.readyHook) yield* B.readyHook(u); // (he came down within their reach: the readied strikes, as the bulette's leap)
    return true;
  };

  // VNA BUBBLE (Beholda; an ACTION, a special, and CONCENTRATION -- RULED 10-07, Griz: "Concentration - and breaking concentration is the only thing that turns it off (action
  // instead of bonus)"): a bubble round her, MP.bubbleR ft (10; 20 at 5th, 30 at 9th); she and every friend inside +MP.bubbleAC AC (+1; a point more every even level, to +5
  // at 8th), for as long as she holds it: a blow's CON save lost (js/magic.js M.concCheck), or her down, stunned or incapacitated, and it is gone. Griz's bubble art draws it
  // (art/vna-bubble.png, looks below)
  MP.bubble = function* (B, u) {
    spend(u); u.turn.action = 0;
    var r = MP.bubbleR(u.lvl), ac = MP.bubbleAC(u.lvl);
    if (M.concentrate) M.concentrate(B, u, 'vnabubble', 'the VNA Bubble', function () { delete u.conds.vnaBubble; }); // (first: a concentration she held ends before this one starts)
    u.conds.vnaBubble = { by: u.id, r: r, ac: ac };
    u.anim = D.spr.anim(u.sheet, 'cast') ? 'cast' : 'attack'; u.animT = B.t; D.sfx('buff');
    var inside = B.units.filter(function (w) { return w.side === u.side && standing(w) && (w === u || G.dist(u, w) <= r); });
    B.card(['{y}' + u.name + '{/}: VNA BUBBLE!  {c}+' + ac + ' AC{/} to ' + inside.map(function (w) { return w === u ? 'herself' : w.name; }).join(', ') + '  {g}(' + r + ' ft, while she holds her concentration; ' + leftText(u) + '){/}'], 320);
    FX.ring(u, 'violet', 40); FX.sparkle(u, 'violet', 18);
    yield 24;
  };
  MP.bubbleUp = function (b) { var c = b.conds && b.conds.vnaBubble; return !!(c && G.standing(b) && b.hp > 0 && !b.conds.stunned && !b.conds.incapacitated && !b.conds.paralyzed && !b.conds.asleep && !b.conds.unconscious); };
  // the AC a creature has from a bubble it stands in (the best of them); a bubble whose maker cannot keep it is gone
  MP.bubbleOn = function (u) {
    var best = 0;
    (G.units || []).forEach(function (b) {
      if (!b.conds || !b.conds.vnaBubble) return;
      if (!MP.bubbleUp(b)) { delete b.conds.vnaBubble; if (b.conc && b.conc.id === 'vnabubble') delete b.conc; return; } // (down, stunned, held: her concentration goes with it)
      if (b.side !== u.side || (b !== u && G.dist(b, u) > b.conds.vnaBubble.r)) return;
      best = Math.max(best, b.conds.vnaBubble.ac);
    });
    return best;
  };
  var ac0 = RU.ac; RU.ac = function (u) { return ac0.apply(this, arguments) + (u && u.conds && G.units ? MP.bubbleOn(u) : 0) - (u && u.conds && u.conds.gazed ? u.conds.gazed.ac : 0); }; // (and a Baleful Gaze's mark takes it off: below)

  // BALEFUL GAZE (Beholda; a BONUS action, a special -- RULED 10-07, Griz: "No domination - d4 instead of d8, -AC (# scales with beholda level) of target until they
  // make their saving throw (end of their turns) - bonus instead of action"): one creature she sees within MP.gazeRange ft (30; 60 at 5th, 90 at 9th) saves WIS (her
  // DC: 8 + prof + WIS) -- failed, MP.gazeDice psychic (1d4; 3d4 at 5th, 5d4 at 9th) and GAZED: its AC MP.gazeAC lower (the seat's ladder: 1, 2 at 3rd, 3 at 6th, 4 at
  // 9th), till it saves again at the end of one of its turns; saved, half and no mark. (The first pass's domination stays on THE BIG SCREEN only)
  // THE BIG SCREEN (Beholda, 5th; an action, a special): the projection -- her eye opens a cone (30 ft; 40 at 9th) at one she sees, and every foe in it saves as
  // above, MP.screenDice psychic (4d8 at 5th, 6d8 at 9th), set against a Fireball's 8d6 twice a day, with the domination on top
  MP.gazeTargets = function (B, u) { return MP.foes(B, u, MP.gazeRange(u.lvl), true); };
  MP.screenTargets = function (B, u) { return MP.foes(B, u, MP.screenLen(u.lvl), true); };
  // EACH SCREEN PULLS HARDER (12-22, Griz, on the General's fight: "try each screen makes her dominate save harder"; 12-23, on the seat's reading it as each one she shows, "I'm seeing
  // one big screens, which unless we break into components is one bonus?", then "Yes to breakable panes"): the General's Beholda alone (NPC.NAMED generalbeholda screenStep) -- the save
  // against her Big Screen is her DC and screenStep more for every pane of the great screen still whole (js/generalcut.js GC.panes); every other Beholda's is her DC
  MP.screenDC = function (u) { return u.spellDC + (u.screenStep ? u.screenStep * (D.generalCut && D.battle ? D.generalCut.panes(D.battle).length : 0) : 0); };
  // HOW SHE AIMS IT (12-22, his "tweak her dominate use"): the same Beholda walks to the square whose cone holds the most minds she can take. A mind in a Devotion paladin's aura is
  // proof, one in his Aura of Protection saves the better, and each is weighed so; one taken is worth its own turn, and its blow too with a friend in its reach. It is minds she
  // counts, not the dice: with the 5d8 weighed in too she opened with it on everyone in place of her bubble, and the four at 7th won 20 of 40 (dev/grim-probe.py)
  // { e: the square, t: the one aimed at, foes, open: the minds not proof, v } or null
  MP.screenWorth = function (B, u, foes) {
    var dc = MP.screenDC(u), v = 0, open = 0;
    foes.forEach(function (w) {
      if (RU.immuneTo(w, 'charmed', u)) return;
      var pf = TX.pFail(w, 'wis', dc - RU.aura(w)), hit = TX.dpr(w);
      open++; v += pf * hit * (B.units.some(function (x) { return x !== w && x.side === w.side && standing(x) && G.dist(w, x) <= (w.speed || 30) + 5; }) ? 2 : 1);
    });
    return { v: v, open: open };
  };
  MP.screenPlan = function (B, u) {
    var rm = u.turn.move > 0 && !u.conds.restrained && !u.conds.grappled ? G.reach(u, u.turn.move) : {}, best = null, len = MP.screenLen(u.lvl), near = MP.foes(B, u, 5).length;
    var here = { x: u.x, y: u.y, cost: 0, stand: true }, all = B.units.filter(function (w) { return G.hostile(u, w) && standing(w); });
    [here].concat(Object.keys(rm).map(function (k) { return rm[k]; })).forEach(function (e) {
      if (!e.stand) return;
      var stay = e.x === u.x && e.y === u.y, at = stay ? u : Object.assign(Object.create(u), { x: e.x, y: e.y });
      all.forEach(function (t) {
        if (G.dist(at, t) > len || !M.sees(B, at, t)) return;
        var sq = M.area(at, MP.screenGeo(u.lvl), t.x, t.y, t.z), foes = all.filter(function (w) { return G.inArea(w, sq); }); if (!foes.length) return;
        var w = MP.screenWorth(B, u, foes), s = w.v - e.cost / 50 - (stay ? 0 : near * 5) - (e.pen || 0); // (a step away from a foe on her gives it a blow)
        if (!best || s > best.s) best = { e: stay ? null : e, t: t, foes: foes, open: w.open, v: w.v, s: s };
      });
    });
    return best;
  };
  MP.screenCatch = function (B, u, t) {
    var sq = M.area(u, MP.screenGeo(u.lvl), t.x, t.y, t.z);
    return { sq: sq, foes: B.units.filter(function (w) { return G.hostile(u, w) && standing(w) && G.inArea(w, sq); }) };
  };
  function gazeRow(u) { return D.spr.anim(u.sheet, 'gaze') ? 'gaze' : D.spr.anim(u.sheet, 'cast') ? 'cast' : 'attack'; }
  MP.gazeAC = function (L) { return 1 + Math.floor((L || 1) / 3); };
  // the stare: the dice once, a WIS save each -- `mark` 'dominate' (the Big Screen) or 'gaze' (Baleful Gaze: the AC down till a save at its turn's end)
  function* stare(B, u, list, dexpr, head, mark, dc0) {
    var r = D.roll(dexpr), dc = dc0 || u.spellDC, hits = [], doms = [], gaze = mark === 'gaze';
    var lines = [head + '  ' + dexpr + ' ' + RU.fmtRolls(r.rolls) + ' = {o}' + r.total + '{/} psychic  WIS DC ' + dc + '  {g}(' + leftText(u) + '){/}'];
    list.forEach(function (w) {
      var proof = !gaze && RU.immuneTo(w, 'charmed', u), sv = RU.save(w, 'wis', dc, false, gaze || proof ? null : 'charmed', r.total), n = sv.ok ? Math.floor(r.total / 2) : r.total;
      lines.push('  ' + Nm(B, w) + ': ' + RU.saveText(sv) + ' ' + (sv.ok ? '{n}saved{/}' : '{o}failed{/}' + (gaze ? ' {p}AC -' + MP.gazeAC(u.lvl) + '{/} {g}(till it saves at its turn\'s end){/}' : proof ? ' {g}(its mind its own){/}' : ' {p}DOMINATED{/}')) + ' -> {r}' + n + '{/}');
      hits.push([w, n]); if (!sv.ok && !proof) doms.push(w);
    });
    if (!list.length) lines.push('  {g}no one in it.{/}');
    B.card(lines.slice(0, 8), 420);
    yield 20;
    hits.forEach(function (h) { if (!h[0].dead && h[0].hp > 0) B.hurt(h[0], h[1], 'psychic', { magic: true }); });
    doms.forEach(function (w) {
      if (w.dead || w.hp <= 0) return;
      if (gaze) { var g0 = w.conds.gazed; if (!g0 || g0.ac <= MP.gazeAC(u.lvl)) w.conds.gazed = { by: u.id, name: u.name, ac: MP.gazeAC(u.lvl), dc: dc }; FX.ring(w, 'violet', 30); return; } // (the bigger of two gazes holds; a new one sets its DC)
      w.conds.dominated = { by: u.id, name: u.name, till: { who: w.id, at: 'end', n: 1 }, endText: '{who} shakes off the gaze.' }; FX.ring(w, 'violet', 30);
    });
    yield 24;
  }
  // GAZED: its AC down while it lasts (RU.ac below, with the bubble's), and a WIS save at the end of each of its turns to shake it (M.endTurn below)
  MP.gazedOff = function (u) { var g = u && u.conds && u.conds.gazed; return g ? g.ac : 0; };
  function* gazeAt(B, u, t) {
    u.facing = B.faceTo(u, t); u.anim = gazeRow(u); u.animT = B.t; D.sfx('charm');
    FX.beam(u, t, 'psychic', { thin: true }); yield 18;
    yield* stare(B, u, [t].filter(standing), MP.gazeDice(u.lvl), '{y}' + u.name + '{/}: BALEFUL GAZE at ' + nm(B, t), 'gaze');
    u.anim = 'idle';
  }
  MP.gaze = function* (B, u, t) { spend(u); u.turn.bonus = 0; u.turn.gazed = true; yield* gazeAt(B, u, t); };
  // with her ACTION too (RULED 10-07, Griz: "let her burn an action to baleful, like a rogues dash or spends instead of bonus (bench with your call)", the bench, then
  // "1 yes"): the same gaze, an action special (MP.poolOf('gazeA') is the action pool, the seat's call); ONE GAZE A TURN either way (RULED: "if used as action,
  // disabled for bonus use"): u.turn.gazed shuts the other, and her bonus action goes to Eye On It
  MP.gazeA = function* (B, u, t) { spend(u); u.turn.action = 0; u.turn.gazed = true; yield* gazeAt(B, u, t); };
  MP.screen = function* (B, u, t) {
    var c = MP.screenCatch(B, u, t), dc = MP.screenDC(u);
    spend(u); u.turn.action = 0;
    u.facing = B.faceTo(u, t); u.anim = gazeRow(u); u.animT = B.t; D.sfx('charm');
    if (FX.stream) FX.stream(u, c.sq, 'psychic'); else FX.beam(u, t, 'psychic');
    yield 24;
    yield* stare(B, u, c.foes, MP.screenDice(u.lvl), '{y}' + u.name + '{/}: THE BIG SCREEN!  {p}(the projection: a ' + MP.screenLen(u.lvl) + '-ft cone){/}' + (dc > u.spellDC ? '  {p}(the great screen behind her: +' + (dc - u.spellDC) + '){/}' : ''), 'dominate', dc);
    u.anim = 'idle';
  };

  // DOMINATED, its turn (js/ai.js and js/battle.js take it where Confusion's is taken): it goes at the nearest creature of its own side it can reach this
  // turn -- moving to it if it must -- with its melee blow; with none in reach of its move it stands, fighting what is in its head. The turn is the gaze's
  MP.meleeOf = function (w) {
    if (w.attacks && typeof w.attacks === 'object') {
      var k = Object.keys(w.attacks).filter(function (k) { var a = w.attacks[k]; return a && !a.ranged && !a.needsHeld && !a.spell; })[0];
      if (k) return { atk: w.attacks[k], reach: G.reachOf(w, w.attacks[k].reach) };
    }
    if (w.weapon && !w.weapon.ranged) return { atk: w.weapon, reach: G.reachOf(w, w.weapon.reach) };
    if (w.alt && !w.alt.ranged) return { atk: w.alt, reach: G.reachOf(w, w.alt.reach) };
    return { atk: { name: 'Fists', atk: (w.prof || 2) + mod((w.abil || {}).str), dice: '0', mod: 1 + mod((w.abil || {}).str), type: 'bludgeoning' }, reach: 5 };
  };
  MP.dominatedTurn = function* (B, w) {
    var c = w.conds.dominated, T = w.turn, me = MP.meleeOf(w), best = null;
    if (!c) return false;
    var rm = !w.conds.restrained && !w.conds.grappled && T.move > 0 ? G.reach(w, T.move) : null;
    B.units.forEach(function (x) {
      if (x === w || x.side !== w.side || !standing(x)) return;
      var d = G.dist(w, x);
      if (d <= me.reach) { if (!best || best.e || d < best.d) best = { x: x, d: d, e: null }; return; }
      if (!rm || (best && !best.e)) return;
      var e = AI.approach(w, x, rm, me.reach); if (e && (!best || e.cost < best.d)) best = { x: x, d: e.cost, e: e };
    });
    // no friend it can reach this turn, walking or not: a ranged attack of its own at the nearest friend it sees within its long range, as every AI turn does with no one in
    // its reach (ai.js brute); a rock only while it has one (a fight's `rocks`), none from a climbing face. (10-08, Griz: "Go ahead and fix it" -- it stood there, though it
    // held a bow or a rock: and a dominated stone giant's rock at its fellow is the one way her Rock Catching comes up in a fight)
    var shot = null;
    if (!best && !(w.hang && G.hanging(w)) && (w.rocks == null || w.rocks > 0)) {
      Object.keys(w.attacks || {}).map(function (k) { return w.attacks[k]; }).concat([w.weapon, w.alt]).forEach(function (a) {
        if (shot || !a || !a.ranged || a.spell || !Array.isArray(a.range)) return;
        var tg = B.units.filter(function (x) { return x !== w && x.side === w.side && standing(x) && G.range(w, x) <= a.range[1] && D.magic.sees(B, w, x); }).sort(function (p, q) { return G.dist(w, p) - G.dist(w, q); })[0];
        if (tg) shot = { x: tg, atk: a };
      });
    }
    B.card(['{p}' + Nm(B, w) + '{/} is DOMINATED by ' + (c.name || 'the gaze') + ': ' + (best ? 'it turns on ' + nm(B, best.x) + '!' : shot ? 'it turns on ' + nm(B, shot.x) + ' from where it stands!' : 'no friend in its reach -- it stands, fighting what is in its head.')], 260);
    yield 18;
    if (best) {
      if (best.e) yield* AI.walkTo(B, w, best.e);
      if (standing(best.x) && !w.dead && w.hp > 0 && G.dist(w, best.x) <= me.reach) { T.action = 0; yield* B.attack(w, best.x, me.atk); }
    } else if (shot) { T.action = 0; if (w.rocks != null) w.rocks--; yield* B.attack(w, shot.x, shot.atk); }
    w.anim = 'idle';
    return true;
  };
  // TAUNTED: the one who taunted it, when it is in the pool the AI picks from (else the pool stands: "if it can reach him")
  MP.tauntTarget = function (B, u, pool) {
    var c = u.conds && u.conds.taunted; if (!c) return null;
    var t = (pool || []).filter(function (w) { return w.id === c.by; })[0];
    return t && G.standing(t) ? t : null;
  };
  var edges0 = RU.edges; RU.edges = function (att, tgt) {
    var e = edges0.apply(this, arguments), c = att && att.conds && att.conds.taunted;
    if (c && tgt && tgt.id !== c.by && (G.units || []).some(function (w) { return w.id === c.by && G.standing(w); })) {
      e.dis.push('taunted by ' + c.name);
      e.net = e.adv.length && !e.dis.length ? 1 : e.dis.length && !e.adv.length ? -1 : 0;
    }
    return e;
  };

  // ------------------------------------------------------------------ RASCAL (10-06): MP's Social PC. His regular blow is a cantrip, Fire Bolt (in his `known`: the class
  // AI flings it as any caster's; Griz: "He'll range attack with a cantrip like Aurdin"), the claw a 1d6 Pinch when something is on him. The specials by his
  // word (10-06): "Social sharing as a hat removing bow", "Social flame as dancing with claw clapping", the third "love it", and all three actions ("they get
  // two specials per fight and that's a usage - action seems right")
  // SOCIAL SHARING (a BONUS action, a special -- 10-06 night, the setup special to the bonus action, Griz: "solid"; MP's Dice-Share was a round-start move,
  // "distributes Rascal's action dice to other lobstamonkees at round start", never an attack): the hat comes off and he bows -- MP.shareN friends within 30 ft
  // (1; 3 at 5th, 5 at 9th), the player's picks or the hardest hitters, each get a Social die (a d4; a d8 at 5th, a d12 at 9th), spent where it turns a miss
  // into a hit or a failed save into a saved one (the bard's inspiration: js/features.js F.inspire, one die a creature)
  // (his dice, as many as he likes on one friend -- 10-07, Griz, after the show: "Rascal cannot put more than one die on a friend. Several attempts in my record, ability
  // dies with 5 dice he can't distribute": a friend with a die takes more, each its own roll that needs it, js/features.js F.inspire; never on himself)
  MP.shareable = function (B, u) { return B.units.filter(function (w) { return w !== u && w.side === u.side && standing(w) && !w.familiar && G.dist(u, w) <= 30; }); };
  // the AI's spread: the hardest hitters without a die first, then round again, till his dice are out
  MP.shareTargets = function (B, u) {
    var fs = MP.shareable(B, u).sort(function (a, b) { return (a.conds.inspired ? 1 : 0) - (b.conds.inspired ? 1 : 0) || TX.dpr(b) - TX.dpr(a); }), out = [];
    for (var i = 0; fs.length && i < MP.shareN(u.lvl); i++) out.push(fs[i % fs.length]);
    return out;
  };
  MP.sharing = function* (B, u, picks) {
    var ok = MP.shareable(B, u), all = picks && picks.length ? picks.filter(function (w) { return ok.indexOf(w) >= 0; }).slice(0, MP.shareN(u.lvl)) : MP.shareTargets(B, u), die = MP.shareDie(u.lvl);
    var list = [], n = {}; all.forEach(function (w) { if (!n[w.id]) list.push(w); n[w.id] = (n[w.id] || 0) + 1; }); // (a friend picked twice holds two)
    spend(u); u.turn.bonus = 0;
    u.anim = rowOr(u, 'socialsharing', 'cast'); u.animT = B.t; D.sfx('buff');
    list.forEach(function (w) { var c = w.conds.inspired, k = n[w.id] + (c ? c.n || 1 : 0), d = c && +c.die.slice(1) > +die.slice(1) ? c.die : die; w.conds.inspired = { die: d, by: u.id, n: k }; FX.sparkle(w, 'gold', 14); });
    B.card(['{y}' + u.name + '{/}: SOCIAL SHARING!  {g}(the hat comes off; a bow){/}  a ' + die + ' to ' + (list.length ? list.map(function (w) { return w.name + (n[w.id] > 1 ? ' x' + n[w.id] : ''); }).join(', ') : 'no one near') + '  {g}(for a roll that needs it; ' + leftText(u) + '){/}'], 340);
    yield 30;
    u.anim = 'idle';
  };
  // SOCIAL FLAME (an action, a special; MP's Range Fireball: 60 ft, 10 ft + 5 ft a level, 10 + 5/level + 10 a success): a ball of fire at a point he sees within
  // 60 ft, MP.flameR ft round (5; 15 at 5th, 25 at 9th); every creature in it saves DEX (his DC) or takes MP.flameDice fire (2d6; 4d6 at 5th, 6d6 at 9th), half on
  // a save; friends in it burn too, as a Fireball's do. The dance with the claw clapping is its row; the fire is drawn here. Aimed as a spell is (a point: js/ui.js)
  MP.flameTargets = function (B, u) { return MP.foes(B, u, 60, true); };
  MP.flameCatch = function (B, u, t) {
    var sq = M.area(u, MP.flameGeo(u.lvl), t.x, t.y, t.z);
    return { sq: sq, all: B.units.filter(function (w) { return w !== u && standing(w) && G.inArea(w, sq); }) };
  };
  MP.flame = function* (B, u, t) {
    var c = MP.flameCatch(B, u, t);
    spend(u); u.turn.action = 0;
    u.facing = B.faceTo(u, t); u.anim = rowOr(u, 'socialflame', 'cast'); u.animT = B.t; D.sfx('crit');
    yield 20;
    FX.beam(u, t, 'fire', { thin: true }); yield 14;
    FX.bloom(t.x, t.y, c.sq, 'fire');
    var dx = MP.flameDice(u.lvl), r = D.roll(dx), dc = u.spellDC, hurt = [];
    var at = t.side ? nm(B, t) : (G.occupant(t.x, t.y) ? nm(B, G.occupant(t.x, t.y)) : 'the spot');
    var lines = ['{y}' + u.name + '{/}: SOCIAL FLAME!  ' + dx + ' ' + RU.fmtRolls(r.rolls) + ' = {o}' + r.total + '{/} fire  DEX DC ' + dc + '  {g}(' + MP.flameR(u.lvl) + ' ft round ' + at + '; ' + leftText(u) + '){/}'];
    c.all.forEach(function (w) {
      var sv = RU.save(w, 'dex', dc, false, null, r.total), ev = RU.evasion(w), n = sv.ok ? (ev ? 0 : Math.floor(r.total / 2)) : (ev ? Math.floor(r.total / 2) : r.total);
      lines.push('  ' + Nm(B, w) + ': ' + RU.saveText(sv) + ' -> {r}' + n + '{/}');
      if (n) hurt.push([w, n]);
    });
    if (!c.all.length) lines.push('  {g}no one in it.{/}');
    B.card(lines.slice(0, 9), 420); yield 20;
    hurt.forEach(function (h) { if (!h[0].dead && h[0].hp > 0) B.hurt(h[0], h[1], 'fire', { magic: true }); });
    yield 24;
    u.anim = 'idle';
  };
  // SOCIAL DISTANCING (5th; an action, a special -- REDONE 10-06 night, Griz: "clears the 8 square donut around him when he first gets it instead of a
  // front-wave"; "DamageDie or static + at 6, radius at 7, repeat"): the ring round him, MP.distR ft (the 8 squares at 5th; 10 ft at 7th, 15 at 9th) -- each foe
  // in it saves WIS (his DC) or takes MP.distDice psychic (2d8; 3d8 at 6th, 4d8 at 8th), is SHOVED out of the ring, straight away from him, and is FRIGHTENED of
  // him till the end of its next turn: it spends that turn getting away and can't willingly come closer, disadvantage on attacks while it sees him (Fear's own
  // machinery, js/grimoire.js E.fear: `frightened` and `feared`, no concentration, one turn on the sweep's clock); half, and it stands its ground, on a save.
  // One that cannot be frightened is shoved and hurt but not frightened; one Huge or bigger is not shoved
  MP.distCatch = function (B, u) {
    var R0 = MP.distR(u.lvl), sq = G.sphere(u.x, u.y, R0).filter(function (q) { return q[0] !== u.x || q[1] !== u.y; });
    return { sq: sq, foes: MP.foes(B, u, R0) };
  };
  MP.distancing = function* (B, u) {
    var c = MP.distCatch(B, u), R0 = MP.distR(u.lvl);
    spend(u); u.turn.action = 0;
    u.anim = rowOr(u, 'socialdistancing', 'cast'); u.animT = B.t; D.sfx('charm');
    FX.bloom(u.x, u.y, c.sq, 'violet'); FX.ring(u, 'violet', 30 + R0);
    yield 24;
    var dx = MP.distDice(u.lvl), r = D.roll(dx), dc = u.spellDC, hurt = [], fled = [], out = [];
    var lines = ['{y}' + u.name + '{/}: SOCIAL DISTANCING!  ' + dx + ' ' + RU.fmtRolls(r.rolls) + ' = {o}' + r.total + '{/} psychic  WIS DC ' + dc + '  {g}(everyone within ' + R0 + ' ft, OUT; ' + leftText(u) + '){/}'];
    c.foes.forEach(function (w) {
      var proof = !!(w.conds.heroism || RU.immuneTo(w, 'frightened', u)), sv = RU.save(w, 'wis', dc, false, proof ? null : 'frightened', r.total), n = sv.ok ? Math.floor(r.total / 2) : r.total;
      lines.push('  ' + Nm(B, w) + ': ' + RU.saveText(sv) + ' ' + (sv.ok ? '{n}stands its ground{/}' : '{o}failed: OUT{/}' + (proof ? ' {g}(fearless){/}' : ' {p}FRIGHTENED{/}')) + ' -> {r}' + n + '{/}');
      hurt.push([w, n]); if (!sv.ok) { out.push(w); if (!proof) fled.push(w); }
    });
    if (!c.foes.length) lines.push('  {g}no one near him.{/}');
    B.card(lines.slice(0, 9), 420); yield 20;
    hurt.forEach(function (h) { if (h[1] && !h[0].dead && h[0].hp > 0) B.hurt(h[0], h[1], 'psychic', { magic: true }); });
    for (var i = 0; i < out.length; i++) { var w = out[i]; if (standing(w) && (w.size || 1) <= 2) yield* MP.shove(B, u, w, R0 + 5 - G.dist(u, w), null); }
    fled.forEach(function (w) {
      if (w.dead || w.hp <= 0) return;
      w.conds.frightened = { by: u.id, till: { who: w.id, at: 'end', n: 1 }, endText: '{who} gets a grip on itself.' };
      w.conds.feared = { dc: dc, by: u.id, till: { who: w.id, at: 'end', n: 1 } };
      FX.ring(w, 'violet', 30);
    });
    yield 24;
    u.anim = 'idle';
  };

  // GOING VIRAL (Rascal, 7th; an action, a special -- the fourth, 10-06 night: "they should get a fourth special at some point (7)"): fire that spreads from foe
  // to foe, Chain Lightning's shape -- a foe he sees within 120 ft, then the nearest foe within 30 ft of the last not yet caught, MP.viralN in all (3; 4 at 9th);
  // each saves DEX (his DC) or takes MP.viralDice fire (3d8; 4d8 at 8th), half on a save. It never jumps to a friend
  MP.viralTargets = function (B, u) { return MP.foes(B, u, 120, true); };
  MP.viralChain = function (B, u, t) {
    var out = [t], n = MP.viralN(u.lvl);
    while (out.length < n) {
      var last = out[out.length - 1], next = B.units.filter(function (w) { return G.hostile(u, w) && standing(w) && out.indexOf(w) < 0 && G.dist(last, w) <= 30 && G.los(last, w).clear; }).sort(function (a, b) { return G.dist(last, a) - G.dist(last, b); })[0];
      if (!next) break; out.push(next);
    }
    return out;
  };
  MP.viral = function* (B, u, t) {
    var chain = MP.viralChain(B, u, t), dx = MP.viralDice(u.lvl), r = D.roll(dx), dc = u.spellDC, hurt = [];
    spend(u); u.turn.action = 0;
    u.facing = B.faceTo(u, t); u.anim = rowOr(u, 'goingviral', 'socialflame'); u.animT = B.t; D.sfx('crit');
    yield 16;
    var lines = ['{y}' + u.name + '{/}: GOING VIRAL!  ' + dx + ' ' + RU.fmtRolls(r.rolls) + ' = {o}' + r.total + '{/} fire  DEX DC ' + dc + '  {g}(it spreads: ' + chain.length + ' caught; ' + leftText(u) + '){/}'];
    for (var i = 0; i < chain.length; i++) { FX.beam(i ? chain[i - 1] : u, chain[i], 'fire', { thin: true }); yield 8; }
    chain.forEach(function (w) {
      var sv = RU.save(w, 'dex', dc, false, null, r.total), ev = RU.evasion(w), n = sv.ok ? (ev ? 0 : Math.floor(r.total / 2)) : (ev ? Math.floor(r.total / 2) : r.total);
      lines.push('  ' + Nm(B, w) + ': ' + RU.saveText(sv) + ' -> {r}' + n + '{/}'); if (n) hurt.push([w, n]);
    });
    B.card(lines.slice(0, 9), 420); yield 20;
    hurt.forEach(function (h) { if (!h[0].dead && h[0].hp > 0) B.hurt(h[0], h[1], 'fire', { magic: true }); });
    yield 24; u.anim = 'idle';
  };

  // ------------------------------------------------------------------ GOOSE (10-07): MP's Heals. His regular blow is the sling on WIS (in the class AI's hands as any ranged
  // weapon); his specials are the heals, each the jump with the glow between his hands (his sheet's cast row), and green: the heal's own look, js/fx.js EL.heal (Griz,
  // 10-07: "his specials should mainly be green energy"). A heal reaches a friend standing or down -- not the dead, nor the slain, nor a familiar (its own side's heals
  // pass one by, as the spells do) -- and him
  function mendable(u, w) { return !!w && w.side === u.side && !w.dead && !w.slain && !w.object && !w.familiar && !w.fled; }
  MP.healable = function (B, u, ft) { return B.units.filter(function (w) { return mendable(u, w) && w.hp < w.maxhp && (w === u || G.dist(u, w) <= ft); }); };
  // one heal: the dice, his WIS (the core two), his level from 3rd (BIG HEART), into B.heal (the down get up); the card's line. The Hivemind's heat is a blow's: a heal
  // keeps it for the next special that hurts (MP.cur.heated)
  function mend(B, u, w, dexpr, wis) {
    if (MP.cur) MP.cur.heated = true;
    var r = D.roll(dexpr), m = wis ? mod(u.abil.wis) : 0, big = MP.bigHeart(u), amt = Math.max(1, r.total + m + big), got = B.heal(w, amt);
    FX.heal(w);
    return '  ' + w.name + ': ' + dexpr + (m ? RU.sign(m) : '') + (big ? ' +' + big + ' {g}(big heart){/}' : '') + ' ' + RU.fmtRolls(r.rolls) + ' = {n}+' + amt + '{/}' + (got < amt ? ' {g}(' + (got <= 0 ? 'whole already' : got + ' to full') + '){/}' : '');
  }
  function healRow(u) { return rowOr(u, 'cast', 'attack'); }
  // HEART TO HEART (a BONUS action, a special -- 10-06 night, the setup special to the bonus action, "solid": "the single heal, the way the SRD's Healing Word is a bonus
  // action"; MP's single-target heal): a friend he sees within MP.heartR ft (30; 60 at 5th, 90 at 9th), or himself -- up again, if it was down -- heals MP.heartDice +
  // WIS (1d6; 3d6 at 5th, 5d6 at 9th), and his level from 3rd. The name is the seat's (Goose's suit is MP's Heart)
  MP.heartTargets = function (B, u) { return MP.healable(B, u, MP.heartR(u.lvl)).filter(function (w) { return w === u || M.sees(B, u, w); }); };
  MP.heart = function* (B, u, t) {
    spend(u); u.turn.bonus = 0;
    if (t !== u) u.facing = B.faceTo(u, t);
    u.anim = healRow(u); u.animT = B.t; D.sfx('buff');
    yield 14;
    if (t !== u) FX.beam(u, t, 'heal', { thin: true });
    yield 8;
    var line = mend(B, u, t, MP.heartDice(u.lvl), true);
    FX.sparkle(t, 'orc', 16);
    B.card(['{y}' + u.name + '{/}: HEART TO HEART!  {g}(a bonus action; ' + leftText(u) + '){/}', line], 300);
    yield 24; u.anim = 'idle';
  };
  // GROUP HUG (an action, a special; MP's group heal, "to all party members"): he springs up and the glow comes down round him -- every friend within MP.groupR ft (15;
  // 25 at 5th, 35 at 9th), himself and the down among them, heals MP.groupDice + WIS (1d4; 3d4 at 5th, 5d4 at 9th), and his level from 3rd. The name is the seat's
  MP.groupCatch = function (B, u) { return MP.healable(B, u, MP.groupR(u.lvl)); };
  MP.group = function* (B, u) {
    var list = MP.groupCatch(B, u), R0 = MP.groupR(u.lvl);
    spend(u); u.turn.action = 0;
    u.anim = rowOr(u, 'grouphug', 'cast'); u.animT = B.t; D.sfx('buff'); // (his own row since 10-07: arms flung wide, the ring of green -- his sheet 5)
    yield 14;
    FX.bloom(u.x, u.y, G.sphere(u.x, u.y, R0), 'heal'); FX.ring(u, 'orc', 30 + R0);
    yield 12;
    var lines = ['{y}' + u.name + '{/}: GROUP HUG!  {g}(everyone within ' + R0 + ' ft of him; ' + leftText(u) + '){/}'];
    list.forEach(function (w) { lines.push(mend(B, u, w, MP.groupDice(u.lvl), true)); });
    if (!list.length) lines.push('  {g}no one near him is hurt.{/}');
    B.card(lines.slice(0, 9), 360);
    yield 28; u.anim = 'idle';
  };
  // FOUNTAIN (5th; an action, a special -- the draft's CLEANSE, on his word: "Cleanse as 'Fountain'"): the glow wells up round him -- every friend within MP.fountR ft (30;
  // 40 at 7th, 50 at 9th), himself too, has its worst ailment ended (Lesser Restoration's, SRD 5.1: paralysis, a disease, blindness, poison, deafness -- js/magic.js
  // M.ailments, worst first) and heals MP.fountDice (1d8; 2d8 at 6th, 3d8 at 8th) and his level
  MP.fountCatch = function (B, u) { var R0 = MP.fountR(u.lvl); return B.units.filter(function (w) { return mendable(u, w) && (w === u || G.dist(u, w) <= R0) && (w.hp < w.maxhp || M.ailments(w).length > 0); }); };
  MP.fountain = function* (B, u) {
    var list = MP.fountCatch(B, u), R0 = MP.fountR(u.lvl);
    spend(u); u.turn.action = 0;
    u.anim = healRow(u); u.animT = B.t; D.sfx('buff');
    yield 14;
    FX.ripples(u, list, R0); // (10-07, Griz: "concentric circles out from him, smaller ripple versions under targets": js/fx.js; it was FX.bloom over the sphere's squares)
    yield 12;
    var lines = ['{y}' + u.name + '{/}: FOUNTAIN!  {g}(everyone within ' + R0 + ' ft: an ailment ended, and healing; ' + leftText(u) + '){/}'];
    list.forEach(function (w) {
      var ail = M.ailments(w)[0], ended = ail ? ail.label : '';
      if (ail) ail.end();
      lines.push(mend(B, u, w, MP.fountDice(u.lvl), false) + (ended ? '  {c}' + ended + ' ended{/}' : ''));
    });
    if (!list.length) lines.push('  {g}no one near him needs it.{/}');
    B.card(lines.slice(0, 9), 380);
    yield 28; u.anim = 'idle';
  };

  // ------------------------------------------------------------------ THE IN-BETWEEN LEVELS (10-06 night, Griz: "I'm thinking of these as stuff that adds on during the inbetween
  // levels, with a passive between these unlocking"; the seat's draft, "Those are good"): a free bonus move at 2nd, a passive at 3rd, a reaction at 6th -- each on a
  // mechanic the grid already has. The passives' and the reactions' uses are a fight's, back on a short rest with the specials (MP.refill): the proficiency bonus of each
  MP.has = function (u, sub, lvl) { return !!(u && u.cls === 'mpmon' && u.mpSub === sub && (u.lvl || 1) >= lvl); };
  MP.refill = function (u) { var f = u.feats = u.feats || {}, p = 2 + Math.floor(((u.lvl || 1) - 1) / 4), pl = MP.poolsAt(u.lvl); f.specialsB = pl.B; f.specialsA = pl.A; delete f.specials; f.lucky = p; f.eyeContact = p; f.hotTake = p; f.notToday = 1; }; // (Not Today: once a fight, by the draft)

  // MONKEY FLURRY (the Tank, 2nd; a bonus action, free): after he takes the Attack action, one more punch of the Monkey Fists (the monk's Martial Arts, SRD 5.1)
  MP.flurryOK = function (u) { var T = u.turn; return MP.has(u, 'tank', 2) && !!T && T.bonus > 0 && !!T.attackAction && !u.conds.incapacitated; };
  MP.flurry = function* (B, u, t) {
    u.turn.bonus = 0;
    B.card(['{y}' + u.name + '{/}: MONKEY FLURRY!  {g}(one more punch, a bonus action){/}'], 160);
    if (standing(t) && G.dist(u, t) <= G.reachOf(u)) yield* B.attack(u, t, u.weapon);
  };
  // STAND FIRM (the Tank, 3rd; a passive): advantage on a save against being knocked prone, on every STR save (a wave's shove, a wind's), and on the check to
  // break a grip (js/magic.js breakFree, by RU.checkEdges)
  // LUCKY DICE (Buffs, 3rd; a passive): a friend she sees within 30 ft -- or herself -- who rolls a 1 on the d20 of an attack or a save rolls it again (the halfling's
  // Lucky, SRD 5.1, given to her friends by her three dice), her proficiency bonus of times a fight
  function luckyFor(B, w) {
    if (!B || !w || !w.side || !B.units) return null;
    return B.units.filter(function (b) { return MP.has(b, 'buffs', 3) && b.side === w.side && standing(b) && RU.canAct(b) && (b.feats.lucky || 0) > 0 && (b === w || (G.dist(b, w) <= 30 && M.sees(B, b, w))); })[0] || null;
  }
  function lucky(B, w, what) {
    var b = luckyFor(B, w); if (!b) return false;
    b.feats.lucky--; FX.sparkle(w, 'gold', 12);
    B.card(['{y}' + b.name + '{/}\'s LUCKY DICE: ' + nm(B, w) + ' rolled a 1 on ' + what + ' -- roll it again!  {g}(' + b.feats.lucky + ' left this fight){/}'], 220);
    return true;
  }
  var swingers = []; // (who is swinging: the attack wrap below keeps it, so the attack roll's one roller, RU.d20, knows whose 1 it is)
  // the one swinging now: a fight that ends inside a swing never closes it (its generator is dropped mid-blow), so one not in this battle is left over -- dropped
  // (10-07: the bench's fights left one, and the next battle's Hivemind heat looked for its own user under it)
  function swinger() { var B = D.battle; while (swingers.length && !(B && B.units && B.units.indexOf(swingers[swingers.length - 1]) >= 0)) swingers.pop(); return swingers[swingers.length - 1] || null; }
  var d20_0 = RU.d20; RU.d20 = function () {
    var r = d20_0.apply(this, arguments), w = swinger();
    if (r && r.pick === 1 && w && lucky(D.battle, w, 'a swing')) r = d20_0.apply(this, arguments);
    return r;
  };
  var save0 = RU.save; RU.save = function (u, ab, dc, adv0, against) {
    var a = Array.prototype.slice.call(arguments), B = D.battle, d0 = D.d, used = false;
    if (MP.has(u, 'tank', 3) && !adv0 && (against === 'prone' || ab === 'str')) a[3] = true; // (Stand Firm)
    if (B && luckyFor(B, u)) D.d = function (n) { var v = d0.apply(this, arguments); if (n === 20 && v === 1 && !used && lucky(B, u, 'a save')) { used = true; v = d0.apply(this, arguments); } return v; };
    try { return save0.apply(this, a); } finally { D.d = d0; }
  };
  var bf0 = M.breakFree; if (bf0) M.breakFree = function* (B, u) { var was = u.mpFirm; if (MP.has(u, 'tank', 3)) u.mpFirm = true; try { return yield* bf0.apply(this, arguments); } finally { u.mpFirm = was; } };
  var ce0 = RU.checkEdges; RU.checkEdges = function (u, abil) { var e = ce0.apply(this, arguments); if (u && u.mpFirm && (abil === 'str' || abil === 'dex') && e && e.adv) e.adv.push('stand firm'); return e; };
  // SPICY (DPS, 3rd; a passive): his Fire Bolt adds his CHA to its damage (the warlock's Agonizing Blast, SRD 5.1, on his own cantrip). The attack wrap
  var attack0 = D.Battle.prototype.attack;
  D.Battle.prototype.attack = function* (att, tgt, atk) {
    var a = Array.prototype.slice.call(arguments);
    if (atk && atk.spell && /^fire bolt$/i.test(atk.name || '') && MP.has(att, 'dps', 3)) a[2] = Object.assign({}, atk, { mod: (atk.mod || 0) + Math.max(0, mod(att.abil.cha)) });
    swingers.push(att);
    try { return yield* attack0.apply(this, a); } finally { swingers.pop(); }
  };
  // EYE ON IT (Buffs, 2nd; a bonus action, free): the Help, from 30 ft -- a foe she sees: the next swing her side makes at it has advantage (battle.js's Help,
  // conds.helped: spent on that swing, lapsed at her next turn)
  MP.eyeTargets = function (B, u) { return MP.foes(B, u, 30, true); };
  MP.eyeOnIt = function* (B, u, t) {
    u.turn.bonus = 0; t.conds.helped = { by: u.id, side: u.side };
    u.facing = B.faceTo(u, t); u.anim = rowOr(u, 'spot', 'gaze'); u.animT = B.t; FX.ring(t, 'violet', 18); D.sfx('buff');
    B.card(['{y}' + u.name + '{/}: EYE ON IT!  {g}(' + nm(B, t) + ': the next swing at it has advantage){/}'], 200); yield 12;
  };
  // HONK (the Heals, 2nd; a bonus action, free -- the draft: "a foe within 30 ft has disadvantage on its next attack, like Vicious Mockery's rider"): a foe within 30 ft
  // that can hear him -- its next attack roll before the end of its next turn has disadvantage (Vicious Mockery's own mark, conds.mocked: js/rules.js reads it, the roll
  // spends it, js/battle.js). His sheet's honk row
  MP.honkTargets = function (B, u) { return MP.foes(B, u, 30).filter(function (w) { return !w.conds.deafened && !w.conds.mocked; }); };
  MP.honk = function* (B, u, t) {
    u.turn.bonus = 0; t.conds.mocked = { by: u.id, honk: true, till: { who: t.id, at: 'end', n: 1 } };
    u.facing = B.faceTo(u, t); u.anim = rowOr(u, 'honk', 'attack'); u.animT = B.t; D.sfx('honk'); FX.ring(t, 'orc', 20);
    B.card(['{y}' + u.name + '{/}: HONK!  {g}(' + nm(B, t) + ': its next swing at disadvantage; a free bonus action){/}'], 200);
    yield 16; u.anim = 'idle';
  };
  // BIG HEART (the Heals, 3rd; a passive): his heals add his level to each one they mend (the Life cleric's Disciple of Life, SRD 5.1) -- MP.bigHeart, in mend() above
  // NOT TODAY (the Heals, 6th; a reaction -- the draft: "a friend within 30 ft who drops to 0 drops to 1 instead, once a fight", Death Ward's shape): a blow that would
  // drop a friend of his within 30 ft (not himself) leaves it at 1 instead -- js/battle.js hurt's own Death Ward stop, lent for the one blow -- once a fight, back on a
  // short rest. It goes on its own, as Eye Contact does (a blow is no prompt). The hurt wrap below lends and settles it
  function notToday(B, w, n) {
    if (!B || !B.units || !w || !w.conds || w.dead || w.hp <= 0 || w.object || w.familiar || w.conds.deathWard || n < w.hp + (w.temp || 0)) return null;
    var g = B.units.filter(function (b) { return MP.has(b, 'heals', 6) && b !== w && b.side === w.side && b.reaction > 0 && standing(b) && RU.canAct(b) && (b.feats.notToday || 0) > 0 && G.dist(b, w) <= 30; })[0];
    if (!g) return null;
    w.conds.deathWard = { notToday: g.id };
    return g;
  }
  function notTodayAfter(B, g, w) {
    if (w.conds.deathWard && w.conds.deathWard.notToday === g.id) { delete w.conds.deathWard; return; } // (the blow did not drop it after all: a resistance, the temporary hit points)
    if (w.dead || w.hp !== 1) return;
    g.reaction = 0; g.feats.notToday--;
    g.facing = B.faceTo(g, w); g.anim = healRow(g); g.animT = B.t; FX.heal(w); FX.ring(w, 'orc', 30); D.sfx('buff');
    B.card(['{y}' + g.name + '{/}: NOT TODAY!  {n}' + w.name + ' stays up, at 1.{/}  {g}(his reaction; once a fight){/}'], 260);
  }
  // SCUTTLE (DPS, 2nd; a bonus action, free): Dash, Disengage or Hide -- the rogue's Cunning Action, SRD 5.1 (battle.js's cdash, cdisengage, hide; `cunning` on him)
  var bd0 = TX.bonusDash; TX.bonusDash = function (u) { return bd0.apply(this, arguments) || (MP.has(u, 'dps', 2) && u.turn && u.turn.bonus > 0 && !u.conds.restrained ? 'Scuttle' : ''); };
  // BODYGUARD (the Tank, 6th; a reaction): a foe he sees swings at a friend within 5 ft of him -- the roll at disadvantage (the Protection fighting style, SRD 5.1,
  // without the shield: battle.js reads `bodyguard` beside it, and asks the player)
  // EYE CONTACT (Buffs, 6th; a reaction): a foe she sees within 60 ft lands a blow on a friend of hers, or on her, by a little -- she meets its eye and takes 1d6
  // off the roll (the bard's Cutting Words, SRD 5.1: js/features.js F.cutting), her proficiency bonus of times a fight. It goes on its own, as the AI's Cutting
  // Words do (the hook is no generator: no prompt), and only where a d6 could turn the blow
  var cut0 = F.cutting; F.cutting = function (B, att, tgt, over) {
    var n = cut0 ? cut0.apply(this, arguments) : 0; if (n || over >= 6) return n;
    var b = (B.units || []).filter(function (w) { return MP.has(w, 'buffs', 6) && w.side === tgt.side && w.reaction > 0 && standing(w) && RU.canAct(w) && (w.feats.eyeContact || 0) > 0 && G.dist(w, att) <= 60 && M.sees(B, w, att); })[0];
    if (!b) return 0;
    b.reaction = 0; b.feats.eyeContact--;
    var r = D.d(6); FX.ring(att, 'violet', 16);
    if (B.faceTo) b.facing = B.faceTo(b, att); b.anim = gazeRow(b); b.animT = B.t; // (the stare on her own row: the art list's table, 10-07)
    B.card(['{y}' + b.name + '{/}: EYE CONTACT!  {g}(' + nm(B, att) + ' meets her eye: -' + r + ' on the roll; ' + b.feats.eyeContact + ' left this fight){/}'], 220);
    return r;
  };
  // HOT TAKE (DPS, 6th; a reaction): a foe he sees within 60 ft hits him -- it saves DEX (his DC) or takes 2d10 fire, half on a save (Hellish Rebuke at its 1st
  // level, SRD 5.1, asked where js/grimoire.js M.rebuke is: after a hit's damage), his proficiency bonus of times a fight. The player is asked; the AI answers yes
  var rebuke0 = M.rebuke; M.rebuke = function* (B, u, att) {
    if (!(MP.has(u, 'dps', 6) && u.reaction > 0 && RU.canAct(u) && (u.feats.hotTake || 0) > 0 && G.hostile(u, att) && standing(att) && G.range(u, att) <= 60 && M.sees(B, u, att))) { if (rebuke0) yield* rebuke0.apply(this, arguments); return; }
    var yes = (u.side !== 'party' || u.guest) ? true : yield { prompt: { who: u, title: u.name + ': HOT TAKE?', lines: [Nm(B, att) + ' hit you. Fire back: DEX DC ' + u.spellDC + ', 2d10 fire, half on a save. (the reaction; ' + u.feats.hotTake + ' left this fight)'], opts: [{ label: 'HOT TAKE', value: true }, { label: 'LET IT GO', value: false }] } };
    if (!yes) return;
    u.reaction = 0; u.feats.hotTake--;
    var r = D.roll('2d10'), sv = RU.save(att, 'dex', u.spellDC, false, null, r.total), ev = RU.evasion(att), n = sv.ok ? (ev ? 0 : Math.floor(r.total / 2)) : (ev ? Math.floor(r.total / 2) : r.total);
    u.facing = B.faceTo(u, att); u.anim = rowOr(u, 'hottake', 'socialflame'); u.animT = B.t; FX.beam(u, att, 'fire', { thin: true }); D.sfx('crit');
    B.card(['{y}' + u.name + '{/}: HOT TAKE!  2d10 ' + RU.fmtRolls(r.rolls) + ' = {o}' + r.total + '{/} fire  ' + Nm(B, att) + ': ' + RU.saveText(sv) + ' -> {r}' + n + '{/}  {g}(' + u.feats.hotTake + ' left){/}'], 300);
    yield 12; if (n && !att.dead && att.hp > 0) B.hurt(att, n, 'fire', { magic: true }); yield 12;
  };

  // ------------------------------------------------------------------ THE FOURTH SPECIALS (7th; Griz: "they should get a fourth special at some point (7)")
  // LOBSTAH HUG (the Tank): he grabs a foe beside him, Large or smaller (Huge at 9th): it saves STR (8 + prof + STR) or is HELD -- grappled and restrained by him
  // (battle.js's grip: conds.restrained { grapple, by }, broken by BREAK FREE against his DC, let go when he is down or incapacitated or out of reach) -- and while he
  // holds it, it is taunted (it may go only at him), and at the start of each of his turns it takes MP.hugDice + STR, the squeeze (2d8 + STR at 8th)
  MP.hugTargets = function (B, u) { return MP.inReach(B, u).filter(function (w) { return (w.size || 1) <= MP.hugSize(u.lvl) && !w.conds.restrained && !RU.immuneTo(w, 'grappled') && !RU.immuneTo(w, 'restrained'); }); };
  function holdTaunt(u, w) { w.conds.taunted = { by: u.id, name: u.name, hug: true, till: { who: w.id, at: 'end', n: 1 }, endText: '{who} is no longer held to him.' }; }
  MP.hug = function* (B, u, t) {
    spend(u); u.turn.action = 0;
    u.facing = B.faceTo(u, t); u.anim = rowOr(u, 'lobstahhug', 'attack'); u.animT = B.t; D.sfx('crit');
    var dc = MP.tauntDC(u), sv = RU.save(t, 'str', dc, false, 'grappled');
    B.card(['{y}' + u.name + '{/}: LOBSTAH HUG!  ' + Nm(B, t) + ': STR ' + RU.saveText(sv) + ' vs DC ' + dc + '  ' + (sv.ok ? '{n}slips out of it{/}' : '{o}HELD{/} {g}(squeezed each of his turns; it may go only at him){/}') + '  {g}(' + leftText(u) + '){/}'], 320);
    yield rowWait(u, 20);
    if (!sv.ok && standing(t)) { t.conds.restrained = { dc: dc, by: u.id, grapple: true, hug: true }; (u.holding = u.holding || []).push(t); holdTaunt(u, t); FX.ring(t, 'red', 24); }
    u.anim = 'idle';
  };
  function squeeze(B, u) {
    (u.holding || []).slice().forEach(function (w) {
      var c = w.conds && w.conds.restrained; if (!c || !c.hug || c.by !== u.id || !standing(w)) return;
      if (G.dist(u, w) > 5 || !RU.canAct(u)) { B.release(u, w); return; }
      var dx = MP.hugDice(u.lvl), r = D.roll(dx), s = Math.max(0, mod(u.abil.str)), n = r.total + s;
      B.card(['{y}' + u.name + '{/} squeezes ' + nm(B, w) + ': ' + dx + '+' + s + ' ' + RU.fmtRolls(r.rolls) + ' = {r}' + n + '{/} bludgeoning'], 220);
      B.hurt(w, n, 'bludgeoning', {});
      if (standing(w)) holdTaunt(u, w);
    });
  }
  // SPOTLIGHT (Buffs): MP.spotN friends she sees within MP.spotR ft (one within 30; two at 8th; within 60 at 9th) are HASTED till the end of their next turn -- +2 AC,
  // advantage on DEX saves, double speed and an action more -- one weapon attack, Dash, Disengage, Hide or an object (js/grimoire.js Haste's own `hasted`; the action its own since
  // 10-13, battle.js Battle.openAttack: Denny under it got nothing after a special, his 10-12 note) -- and no lethargy after: the light goes off
  MP.spotTargets = function (B, u) { return B.units.filter(function (w) { return w !== u && w.side === u.side && standing(w) && !w.familiar && !w.conds.hasted && G.dist(u, w) <= MP.spotR(u.lvl) && M.sees(B, u, w); }); };
  MP.spotlight = function* (B, u, picks) {
    var ok = MP.spotTargets(B, u), list = (picks && picks.length ? picks.filter(function (w) { return ok.indexOf(w) >= 0; }) : ok.sort(function (a, b) { return TX.dpr(b) - TX.dpr(a); })).slice(0, MP.spotN(u.lvl));
    spend(u); u.turn.action = 0;
    u.anim = rowOr(u, 'spotlight', 'cast'); u.animT = B.t; D.sfx('buff');
    list.forEach(function (w) { w.conds.hasted = { by: u.id, spotlight: true, till: { who: w.id, at: 'end', n: 1 }, endText: '{who} steps out of the spotlight.' }; FX.ring(w, 'gold', 30); FX.sparkle(w, 'gold', 18); });
    B.card(['{y}' + u.name + '{/}: SPOTLIGHT!  {c}' + (list.length ? list.map(function (w) { return w.name; }).join(', ') + ': HASTED' : 'no friend in it') + '{/}  {g}(till the end of their next turn, no lethargy after; ' + leftText(u) + '){/}'], 320);
    yield rowWait(u, 24); u.anim = 'idle';
  };
  // LIFELINE (the Heals; the draft: "Goose binds a friend for the fight, and half the damage they take comes to him instead (Warding Bond)", and his: "LifeLine chooses
  // recipient ally (can tie denny instead of self)"): a friend he sees within MP.lifeR ft (30; 60 at 9th) is TIED, the fight long, to a second -- himself, or another
  // friend -- and half of every blow on the one tied is taken by the other instead (the hurt wrap below). It lets go when either drops to 0, when the two are more than
  // twice MP.lifeR apart, or when he ties another; at 8th the one tied also has +1 AC and +1 on its saves (Warding Bond's other half). A green thread on the floor
  MP.lifeTargets = function (B, u) { var R0 = MP.lifeR(u.lvl); return B.units.filter(function (w) { return w.side === u.side && standing(w) && !w.familiar && !w.object && (w === u || (G.dist(u, w) <= R0 && M.sees(B, u, w))); }); };
  function lifeCut(B, w, why) { if (!w.conds.lifeline) return; delete w.conds.lifeline; if (why && B) B.card(['{g}' + w.name + '\'s lifeline lets go: ' + why + '.{/}'], 200); }
  MP.lifeline = function* (B, u, bound, to) {
    to = to && to !== bound ? to : bound === u ? null : u;
    if (!bound || !to) { D.sfx('error'); B.card(['{o}' + u.name + ': LIFELINE ties two -- the one tied, and who takes the half.{/}'], 200); return; }
    spend(u); u.turn.action = 0;
    B.units.forEach(function (w) { if (w.conds.lifeline && w.conds.lifeline.by === u.id) lifeCut(B, w, null); }); // (one tie of his at a time)
    u.anim = rowOr(u, 'lifeline', 'cast'); u.animT = B.t; D.sfx('buff'); // (his own row since 10-07: the green thread drawn from his chest -- his sheet 5)
    yield 14;
    bound.conds.lifeline = { by: u.id, to: to.id, toName: to.name, ward: MP.lifeWard(u.lvl), apart: 2 * MP.lifeR(u.lvl) };
    FX.beam(to, bound, 'heal', { thin: true }); FX.ring(bound, 'orc', 30); FX.ring(to, 'orc', 30);
    B.card(['{y}' + u.name + '{/}: LIFELINE!  {n}' + bound.name + '{/} tied to {n}' + (to === u ? 'him' : to.name) + '{/}: half of every blow on ' + bound.name + ' goes to ' + to.name + (MP.lifeWard(u.lvl) ? '; ' + bound.name + ' +1 AC and saves' : '') + '  {g}(the fight long; ' + leftText(u) + '){/}'], 340);
    yield 24; u.anim = 'idle';
  };
  // the one tied: its +1 AC and saves at 8th
  var acL = RU.ac; RU.ac = function (u) { var c = u && u.conds && u.conds.lifeline; return acL.apply(this, arguments) + (c && c.ward ? c.ward : 0); };
  var saveL = RU.save; RU.save = function (u, ab, dc) { var c = u && u.conds && u.conds.lifeline; if (c && c.ward) { var a = Array.prototype.slice.call(arguments); a[2] = dc - c.ward; return saveL.apply(this, a); } return saveL.apply(this, arguments); };
  // the blow: half of it to the one the tie runs to (Warding Bond: "Each time it takes damage, you take the same amount" -- here the half, moved); then NOT TODAY's 1 HP, lent
  // for the blow (above). A blow passed down the line is not passed again (o.lifeline)
  var hurtG = D.Battle.prototype.hurt;
  D.Battle.prototype.hurt = function (u, n, type, o) {
    var B = this, a = Array.prototype.slice.call(arguments), c = u && u.conds && u.conds.lifeline;
    if (c && n > 0 && !(o && o.lifeline)) {
      var to = (B.units || []).filter(function (w) { return w.id === c.to; })[0];
      if (!to || to.dead || to.hp <= 0) lifeCut(B, u, (to ? to.name : 'the other') + ' is down');
      else if (G.dist(u, to) > c.apart) lifeCut(B, u, 'too far apart');
      else {
        var half = Math.floor(n / 2);
        if (half > 0) { a[1] = n - half; if (FX.float) FX.float('lifeline ' + half, to, D.PAL.ramps.orc[3]); hurtG.call(B, to, half, type, Object.assign({}, o || {}, { lifeline: true })); if (to.dead || to.hp <= 0) lifeCut(B, u, to.name + ' is down'); }
      }
    }
    var g = notToday(B, u, a[1]);
    var r = hurtG.apply(B, a);
    if (g) notTodayAfter(B, g, u);
    if (u && u.conds && u.conds.lifeline && (u.dead || u.hp <= 0)) lifeCut(B, u, u.name + ' is down');
    if (u && u.cls === 'mpmon' && (u.dead || u.hp <= 0)) MP.fell(B, u); // (a Denny down: his taunts let go -- 10-08)
    return r;
  };
  // a Mascot down: the taunts it laid let go (their clock ticks only at the end of ITS turns, and it has none now -- 10-08, Griz, his mirror match: "is my denny still taunted from the other
  // dennys taunt before he died?"), and its brace with them
  MP.fell = function (B, u) {
    (B.units || []).forEach(function (w) {
      var c = w.conds && w.conds.taunted; if (!c || c.by !== u.id) return;
      delete w.conds.taunted;
      if (!w.dead && w.hp > 0) B.card(['{g}' + Nm(B, w) + ' is no longer taunted: ' + u.name + ' is down.{/}'], 200);
    });
    if (u.conds) delete u.conds.braced;
  };

  // ------------------------------------------------------------------ THE HIVEMIND (9th, every Mascot: the capstone)
  // RULED 10-06 night, Griz: "rather than 1d6 to one roll at level 9 for the whole party... Denny's activation damage resist for the whole party 1d6, behold 1d6
  // to hit, rascal 1d6 damage, goose 1d6 temp hp - except goose, all apply to next 'special' each char uses (not other moves)". Each 9th-level Mascot's Hivemind
  // gives every Mascot on its side its role's boon, a token held for that one's next special -- the Monster Party is the party the chat cheers:
  //   the Tank's  WARD: the special used, 1d6 off every blow that lands on its user till the start of its next turn
  //   Buffs'      AIM:  1d6 on the special's attack roll, or 1d6 off each save against it (to land it, either way)
  //   the DPS's   HEAT: 1d6 more on the special's damage (its first damage roll)
  //   Heals'      LOVE: 1d6 temporary hit points, at once
  // The aim and the heat wait for a special that can take them (a Taunt rolls no damage: the heat keeps). WHEN it fires is the seat's lean, MP's own round-start
  // bonus die: at the start of each round, every Mascot of 9th level standing (MP.HIVE_AT; asked of him 10-06 night)
  MP.HIVE = { tank: 'ward', buffs: 'aim', dps: 'heat', heals: 'love' };
  MP.HIVE_WORDS = { ward: 'WARD (1d6 off each blow, the special used, till their next turn)', aim: 'AIM (1d6 to land the next special)', heat: 'HEAT (1d6 on the next special\'s damage)', love: 'LOVE (1d6 temporary hit points)' };
  function mates(B, u) { return B.units.filter(function (w) { return w.cls === 'mpmon' && w.side === u.side && standing(w); }); }
  MP.hiveGive = function (B, giver) {
    var kind = MP.HIVE[giver.mpSub]; if (!kind) return;
    var ms = mates(B, giver), got = [];
    ms.forEach(function (w) {
      if (kind === 'love') { var r = D.d(6); if (r > (w.temp || 0)) { w.temp = r; got.push(w.name + ' ' + r); } return; }
      var h = w.conds.hive = w.conds.hive || {}; if (!h[kind]) { h[kind] = true; got.push(w.name); }
    });
    if (!got.length) return;
    ms.forEach(function (w) { FX.sparkle(w, 'gold', 14); });
    B.card(['{y}THE HIVEMIND{/} cheers ' + giver.name + ': ' + MP.HIVE_WORDS[kind] + '  {g}-> ' + got.join(', ') + '{/}'], 280);
  };
  // WHEN it fires (RULED 10-07, Griz: "fires first party member turn first round of fight, dice roll off, highests fires and any nat20 roll other than highest also
  // fires"): once a fight, at the first turn its side takes in the first round -- every 9th-level Mascot of that side standing rolls a d20, no bonus; the highest
  // gives its boon (all of them on a tie: the seat's reading), and any other that rolled a natural 20 gives its own too. B.mpHive === B.round still holds it back
  // (the galleries' staging marks it)
  function hivemind(B, u) {
    if (!B || !B.units || !u || B.round !== 1 || B.mpHive === B.round) return;
    var done = B.mpHiveDone = B.mpHiveDone || {};
    if (done[u.side]) return;
    var nine = B.units.filter(function (w) { return w.cls === 'mpmon' && w.side === u.side && (w.lvl || 1) >= 9 && standing(w) && RU.canAct(w); });
    if (!nine.length) return;
    done[u.side] = true;
    var rolls = nine.map(function (w) { return { w: w, r: D.d(20) }; }), top = Math.max.apply(null, rolls.map(function (e) { return e.r; }));
    B.card(['{y}THE HIVEMIND{/}: the roll-off  ' + rolls.map(function (e) { return e.w.name + ' ' + (e.r === top ? '{y}' + e.r + '{/}' : e.r === 20 ? '{y}20{/}' : e.r); }).join(' · ')], 280);
    rolls.forEach(function (e) { if (e.r === top || e.r === 20) MP.hiveGive(B, e.w); });
  }
  MP.hivemind = hivemind; // (the galleries fire it on purpose)
  // the special that is running: its user, and the aim and the heat it took (opened by spend(), the special's own first step; closed by the wrap below)
  MP.cur = null;
  MP.hiveSpend = function (u) {
    var h = u.conds && u.conds.hive; MP.cur = { u: u, aim: 0, heat: 0 };
    if (h && h.ward) { delete h.ward; u.conds.hiveWard = { till: { who: u.id, at: 'start', n: 1 }, endText: '{who}\'s ward lets go.' }; FX.ring(u, 'silver', 22); }
  };
  ['taunt', 'denim', 'cannonball', 'hug', 'bubble', 'gaze', 'gazeA', 'screen', 'spotlight', 'sharing', 'flame', 'distancing', 'viral', 'heart', 'group', 'fountain', 'lifeline'].forEach(function (k) {
    var f0 = MP[k]; if (!f0) return;
    MP[k] = function* () { var was = MP.cur, wk = MP.curKind; MP.curKind = k; try { return yield* f0.apply(this, arguments); } finally { MP.cur = was; MP.curKind = wk; } }; // (curKind: which pool its spend() draws on)
  });
  function aimOf(cur) { var h = cur.u.conds.hive; if (!cur.aim && h && h.aim) { delete h.aim; cur.aim = D.d(6); } return cur.aim; }
  function heatOf(cur) { var h = cur.u.conds.hive; if (!cur.heat && h && h.heat) { delete h.heat; cur.heat = D.d(6); return cur.heat; } return 0; }
  // the aim: a save against the special takes it off (its DC up by it); an attack roll in the special takes it on
  var saveH = RU.save; RU.save = function (w, ab, dc) {
    var c = MP.cur;
    if (c && w && w !== c.u && G.hostile(c.u, w) && c.u.conds && (c.aim || (c.u.conds.hive && c.u.conds.hive.aim))) { var a = Array.prototype.slice.call(arguments); a[2] = dc + aimOf(c); return saveH.apply(this, a); }
    return saveH.apply(this, arguments);
  };
  var attackH = D.Battle.prototype.attack;
  D.Battle.prototype.attack = function* (att, tgt, atk) {
    var c = MP.cur;
    if (c && att === c.u && atk && (c.aim || (att.conds.hive && att.conds.hive.aim))) { var a = Array.prototype.slice.call(arguments); a[2] = Object.assign({}, atk, { atk: (atk.atk || 0) + aimOf(c) }); return yield* attackH.apply(this, a); }
    return yield* attackH.apply(this, arguments);
  };
  // the heat: the special's first damage roll -- its own, or its user's blow in it (not a readied foe's, nor a reaction's)
  var roll0 = D.roll; D.roll = function (expr, o) {
    var r = roll0.apply(this, arguments), c = MP.cur;
    var sw = c && !c.heated ? swinger() : null;
    if (c && !c.heated && (!sw || sw === c.u)) { var n = heatOf(c); if (n) { c.heated = true; r = { total: r.total + n, rolls: r.rolls.concat([n]), mod: r.mod }; } }
    return r;
  };
  // the ward: 1d6 off every blow on it till its next turn
  var hurtH = D.Battle.prototype.hurt;
  D.Battle.prototype.hurt = function (u, n) {
    if (u && u.conds && u.conds.hiveWard && n > 0) { var r = D.d(6), a = Array.prototype.slice.call(arguments); a[1] = Math.max(0, n - r); if (FX.float) FX.float('ward -' + r, u, D.PAL.ramps.silver[5]); return hurtH.apply(this, a); }
    return hurtH.apply(this, arguments);
  };
  // the brace (Denny's taunt from 3rd, MP.tauntDR): its number off every blow on him while it holds
  var hurtBr = D.Battle.prototype.hurt;
  D.Battle.prototype.hurt = function (u, n) {
    var b = u && u.conds && u.conds.braced;
    if (b && b.n && n > 0) { var a = Array.prototype.slice.call(arguments), k = Math.min(n, b.n); a[1] = n - k; if (FX.float) FX.float('brace -' + k, u, D.PAL.ramps.silver[5]); return hurtBr.apply(this, a); }
    return hurtBr.apply(this, arguments);
  };
  // both at a turn's start (js/grimoire.js M.onStart, every creature's): the round's Hivemind once, and the hug's squeeze on its own turn
  var onStart0 = M.onStart; M.onStart = function (B, u) {
    if (onStart0) onStart0.apply(this, arguments);
    if (B) hivemind(B, u);
    if (B && u && u.cls === 'mpmon' && (u.holding || []).length) squeeze(B, u);
  };
  // a Baleful Gaze's mark: a WIS save at the end of each of its turns, against the DC it was laid with; made, the AC comes back
  var endTurnG = M.endTurn; M.endTurn = function (B, u) {
    if (endTurnG) endTurnG.apply(this, arguments);
    var g = B && u && u.conds && u.conds.gazed;
    if (!g || u.dead || u.hp <= 0) return;
    var sv = RU.save(u, 'wis', g.dc, false, null);
    B.card([(u.side === 'foe' ? '{r}The ' + B.shortName(u) + '{/}' : '{y}' + u.name + '{/}') + ' blinks off the gaze?  WIS ' + RU.saveText(sv) + ' vs DC ' + g.dc + '  ' + (sv.ok ? '{n}its AC back{/}' : '{p}still AC -' + g.ac + '{/}')], 220);
    if (sv.ok) delete u.conds.gazed;
  };

  // ------------------------------------------------------------------ the AI's hand (js/tactics.js: TX.FIRST before the action, TX.ACTIONS among its plans, TX.AFTER after it)
  function reachFor(B, u, t, ft) { // here, or a walk that brings t within ft: { e } (e null: from where it stands), or null
    if (G.dist(u, t) <= ft) return { e: null };
    if (!u.turn.move || u.conds.restrained || u.conds.grappled) return null;
    var e = AI.approach(u, t, G.reach(u, u.turn.move), ft); return e && G.dist(u, t, e.x, e.y) <= ft ? { e: e } : null; // (a square short of the reach is no reach: the Denim plan walked Denny off alone toward a foe at any distance -- RULED 10-08, Griz: "tank is tank protector type, not march off and die so your friends do too")
  }
  function* go(B, u, r) { if (r && r.e) yield* AI.walkTo(B, u, r.e); }
  function wpAvg(u) { var w = u.weapon || {}; return TX.avg(w.dice || '0') + (w.mod || 0); }
  function swingWorth(u, t) { var p = TX.pHit(u.weapon.atk, RU.ac(t), 0); return { p: p, any: 1 - Math.pow(1 - p, u.attacksBase || 1), dmg: p * wpAvg(u) * (u.attacksBase || 1) }; }
  function nearFriends(B, u, w, ft) { return B.units.some(function (a) { return a.side === u.side && a !== u && standing(a) && G.dist(a, w) <= ft; }); }
  // THE MASCOTS' PLAY, the second stab (MP.AI2; false is the first). 10-07, Griz, after the show, on how the four were played by hand: "shield up, everyone under it"
  // · "taunt any time he fights outside the bubble, taunt to keep people from breaking beholda concentration" · "honk than sling when no one is hurt, bonus then
  // action" · "Denny would position in hallway for AOO of people and wait for beholda to bring the bubble up (unless fighting different sides)" · "drink when you are
  // hurt, have them, and have nothing useful to do with your action" · "think 'eye on you' and action gaze when applicable" · "had to ready for the phase spiders,
  // nothing else to do"; and his run's record (play-records, 10-07): no Dash alone into a fight, READY 12 times, Dodge 9, Rascal hiding after his shots
  MP.AI2 = true;
  function beholdaOf(B, u) { return B.units.filter(function (w) { return w.mpmon === 'beholda' && w.side === u.side && standing(w); })[0] || null; }
  function bubbleOn(B, u) { var b = beholdaOf(B, u); return b && MP.bubbleUp(b) ? b : null; }
  function inBubble(B, u, x, y) { var b = bubbleOn(B, u); return !!b && (b === u || G.dist(u, b, x == null ? u.x : x, y == null ? u.y : y) <= b.conds.vnaBubble.r); }
  // a potion from the pack (B.inv): the greater first when the hurt is deep
  function potionFor(B, u) { var inv = B.inv || [], has = function (id) { return inv.some(function (x) { return x.id === id && x.n > 0; }); }; return u.hp < u.maxhp * 0.3 && has('greaterpotion') ? 'greaterpotion' : has('potion') ? 'potion' : has('greaterpotion') ? 'greaterpotion' : null; }
  function* drink(B, u, frac) {
    var id = u.hp > 0 && u.hp <= u.maxhp * frac && u.turn.action > 0 && potionFor(B, u); if (!id) return false;
    yield* B.useItem(u, id, u); return true;
  }
  // where a Mascot with nothing in reach stands this turn, on its own move (no Dash): in the bubble when it is up; else round Beholda (Denny a stride out in front
  // of her, holding the hall); with no one to gather to, toward the fight
  function holdSquare(B, u, near) {
    var up = bubbleOn(B, u), b = beholdaOf(B, u), den = B.units.filter(function (w) { return w.mpmon === 'denny' && w.side === u.side && standing(w); })[0];
    var anchor = up && up !== u ? up : u.mpmon === 'beholda' ? den : b, R = up && up !== u ? up.conds.vnaBubble.r : u.mpSub === 'tank' ? 15 : 10;
    var rm = G.reach(u, u.turn.move), pick = null, ps = -1e9;
    Object.keys(rm).forEach(function (k) {
      var e = rm[k]; if (!e.stand) return;
      var dn = G.dist(u, near, e.x, e.y), da = anchor && anchor !== u ? G.dist(u, anchor, e.x, e.y) : 0;
      var s = anchor && anchor !== u ? (da <= R ? 100 - dn / 5 : -da) : -dn;
      s -= e.cost / 100;
      if (s > ps) { ps = s; pick = e; }
    });
    return pick;
  }
  // where Beholda raises it, on her own move: the square with the most friends within its reach, then the one farthest from a foe (10-07: on the bench's seed 4 the
  // bubble went up round her alone, "+1 AC to herself", and the four were picked apart on a wave from both ends)
  function bubbleSquare(B, u, r) {
    if (!u.turn.move || u.conds.restrained) return null;
    var rm = G.reach(u, u.turn.move), fr = B.units.filter(function (w) { return w.side === u.side && w !== u && standing(w) && !w.object; }), pick = null, ps = -1e9;
    var fs = B.units.filter(function (w) { return G.hostile(u, w) && standing(w); });
    Object.keys(rm).forEach(function (k) {
      var e = rm[k]; if (!e.stand) return;
      var n = fr.filter(function (w) { return G.dist(u, w, e.x, e.y) <= r; }).length, nf = fs.length ? Math.min.apply(null, fs.map(function (f) { return G.dist(u, f, e.x, e.y); })) : 99;
      var s = n * 100 + Math.min(nf, 40) - e.cost / 50;
      if (s > ps) { ps = s; pick = e; }
    });
    return pick;
  }
  // the formation, before the action (AI2): Rascal and Goose, with no foe on them, step under the bubble when it is up -- or to within 10 ft of Beholda while she
  // has it to raise -- and act from there (his "shield up, everyone under it"; they shoot from inside: Fire Bolt 120 ft, the sling 30). Denny holds the front
  TX.FIRST.push(function* (B, u) {
    if (!MP.AI2 || u.cls !== 'mpmon' || u.mpSub === 'tank' || u.mpSub === 'buffs') return;
    var T = u.turn; if (!T.move || u.conds.restrained || MP.foes(B, u, 5).length) return;
    var b = beholdaOf(B, u); if (!b) return;
    var up = bubbleOn(B, u), R = up ? up.conds.vnaBubble.r : (MP.left(b, 'A') > 0 && MP.foes(B, b, 60).length ? 10 : 0);
    if (!R || G.dist(u, b) <= R) return;
    var fs = B.units.filter(function (w) { return G.hostile(u, w) && standing(w); });
    var rm = G.reach(u, T.move), pick = null, ps = -1e9;
    Object.keys(rm).forEach(function (k) {
      var e = rm[k]; if (!e.stand) return;
      var db = G.dist(u, b, e.x, e.y), nf = fs.length ? Math.min.apply(null, fs.map(function (f) { return G.dist(u, f, e.x, e.y); })) : 99;
      var s = (db <= R ? 1000 : -db * 10) + Math.min(nf, 30) - e.cost / 50;   // (inside, and not stepping up to a foe; else as near her as the walk goes)
      if (s > ps) { ps = s; pick = e; }
    });
    if (pick && (pick.x !== u.x || pick.y !== u.y)) yield* AI.walkTo(B, u, pick);
  });
  // nothing worth doing with the action (js/tactics.js TX.IDLE): a potion if hurt; else hold the formation, then READY (the class turn's: a cantrip, a bow, the swing)
  // or Dodge. Denny closes as the class turn does -- the Dash too -- once the bubble is up, or with no Beholda to wait on
  TX.IDLE.push(function* (B, u, fs) {
    if (!MP.AI2 || u.cls !== 'mpmon') return false; // (either side: a band of Mascots against ours plays the same -- the mirror match, 10-07)
    if (u.side === 'party' && (yield* drink(B, u, 0.5))) return true; // (the potions are the party's pack)
    var near = fs.slice().sort(function (a, b) { return G.dist(u, a) - G.dist(u, b); })[0];
    if (!near) return false;
    var b = beholdaOf(B, u);
    if (u.mpSub === 'tank' && (bubbleOn(B, u) || !b || MP.left(b, 'A') <= 0)) return false;
    var e = u.turn.move > 0 && !u.conds.restrained && !u.standSlam ? holdSquare(B, u, near) : null; // (standSlam: the General's Beholda holds where she is, 12-23)
    if (e && (e.x !== u.x || e.y !== u.y)) yield* AI.walkTo(B, u, e);
    if (u.dead || u.hp <= 0 || B.over() || !u.turn.action) return true;
    var p = TX.plans(B, u)[0]; if (p && p.score > 0.5) { yield* p.go(); return true; } // (the walk may have brought something into reach)
    // (10-08, Griz, his mirror match: "now the AI is readying actions 200 ft away": a blade or the Dodge readied only where the nearest foe could be on it by its next turn -- within its
    // double move and its reach; farther than that a melee Mascot holds where it stands, the action kept. A SHOOTER readies at any distance: the shot springs on the first foe that
    // comes into sight, a free blow -- the waves bench, 10-08: with the shooters held back too the four wiped at tier 3 on seed 1007, where before they ran to the cap)
    var soon = G.dist(u, near) <= 2 * (near.speed || 30) + G.reachOf(near) + 5;
    var shot = !!((u.weapon && u.weapon.ranged) || (u.alt && u.alt.ranged && !u.conds.disarmed) || (TX.caster(u) && !u.turn.bonusSpell && M.list(B, u, { anyTarget: true }).some(function (x) { return x.ok && x.level === 0 && x.g && /^(attack|rays)$/.test(x.g.shape) && x.g.time === 'A'; })));
    if ((shot || soon) && !u.ready) yield* TX.readyUp(B, u);
    if (soon && u.turn.action > 0 && !u.ready) yield* B.exec(u, { do: 'dodge' });
    return true;
  });
  // the potion as a plan among the actions: a quarter of the hit points left, drink before the swing (his "drink when you are hurt")
  TX.ACTIONS.push(function (B, u) {
    if (!MP.AI2 || u.cls !== 'mpmon' || !u.turn.action || u.turn.attacksLeft || u.hp > u.maxhp * 0.25 || u.hp <= 0) return null;
    var id = potionFor(B, u); if (!id) return null;
    return { kind: 'item', why: 'DRINK A ' + (id === 'greaterpotion' ? 'GREATER ' : '') + 'POTION (' + u.hp + '/' + u.maxhp + ')', score: 25, go: function* () { yield* B.useItem(u, id, u); } };
  });
  // the specials that are actions
  TX.ACTIONS.push(function (B, u, fs) {
    var T = u.turn;
    if (u.cls !== 'mpmon' || MP.left(u, 'A') <= 0 || !T.action || T.attacksLeft || u.conds.incapacitated) return null;
    var plans = [], reach = G.reachOf(u);
    if (u.mpSub === 'tank') {
      fs.forEach(function (t) {
        var r = reachFor(B, u, t, reach); if (!r) return;
        var s = swingWorth(u, t), denim = s.any * TX.avg(MP.denimDice(u.lvl));
        plans.push({ kind: 'special', why: 'DENIM DAMAGE at ' + t.name, score: TX.worth(s.dmg + denim, t) + 0.5, go: function* () { yield* go(B, u, r); if (standing(t) && G.dist(u, t) <= reach && u.turn.action) yield* MP.denim(B, u, t); } });
        // the hug: a foe that hits hard held to him and squeezed -- worth its blows turned from his friends, and the squeeze, a round or two
        if (u.lvl >= 7 && (t.size || 1) <= MP.hugSize(u.lvl) && !t.conds.restrained && !RU.immuneTo(t, 'grappled') && !(u.holding || []).length) {
          var pf = TX.pFail(t, 'str', MP.tauntDC(u)), sq = TX.avg(MP.hugDice(u.lvl)) + Math.max(0, mod(u.abil.str));
          plans.push({ kind: 'special', why: 'LOBSTAH HUG on ' + t.name, score: pf * (TX.dpr(t) * 1.5 + TX.worth(sq * 2, t)), go: function* () { yield* go(B, u, r); if (standing(t) && G.dist(u, t) <= reach && u.turn.action) yield* MP.hug(B, u, t); } });
        }
      });
      if (u.lvl >= 5) MP.leapTargets(B, u).forEach(function (t) {
        var q = MP.landings(B, u, t)[0], cat = beside(B, u, q[0], q[1]), d = TX.avg(MP.cannonDice(u.lvl)), dc = MP.tauntDC(u), v = 0;
        cat.forEach(function (w) { var pf = TX.pFail(w, 'dex', dc); v += TX.worth(pf * d + (1 - pf) * d / 2, w) + pf * TX.dpr(w) * 0.3; });
        plans.push({ kind: 'special', why: 'CANNONBALL by ' + t.name + ' (' + cat.length + ')', score: v + TX.worth(TX.pHit(u.weapon.atk, RU.ac(t), 1) * wpAvg(u), t), go: function* () { yield* MP.cannonball(B, u, t); } });
      });
    }
    if (u.mpSub === 'buffs') {
      var dc = u.spellDC;
      // the bubble (an action and concentration since 10-07): worth the blows it turns while she holds it -- a point of AC about one blow in twenty, on every
      // friend inside a foe is on, over two rounds. Baleful Gaze is a bonus action now (TX.FIRST below)
      if (!u.conds.vnaBubble) {
        var rB = MP.bubbleR(u.lvl), acB = MP.bubbleAC(u.lvl), vB = 0;
        var inB = B.units.filter(function (w) { return w.side === u.side && standing(w) && (w === u || G.dist(u, w) <= rB); });
        inB.forEach(function (w) { B.units.forEach(function (f) { if (G.hostile(u, f) && standing(f) && G.dist(w, f) <= 30) vB += TX.dpr(f) * 0.05 * acB * 2 / Math.max(1, inB.length - 1); }); });
        // (AI2: shield up as they come -- a foe within 60 ft and a friend near enough to step in -- his "shield up, everyone under it")
        var soon = MP.AI2 && MP.foes(B, u, 60).length > 0 && B.units.filter(function (w) { return w.side === u.side && standing(w) && (w === u || G.dist(u, w) <= rB + 10); }).length >= 2;
        if ((inB.length >= 2 && vB > 0) || soon) plans.push({ kind: 'special', why: 'VNA BUBBLE (' + inB.length + ' inside)', score: soon ? Math.max(vB, 40) : vB, go: function* () { if (MP.AI2) { var sq = bubbleSquare(B, u, rB); if (sq && (sq.x !== u.x || sq.y !== u.y)) yield* AI.walkTo(B, u, sq); } if (standing(u) && u.turn.action) yield* MP.bubble(B, u); } });
      }
      if (u.lvl >= 5 && u.screenStep) { // (the General's: she moves to aim it)
        var sPl = MP.screenPlan(B, u);
        if (sPl && sPl.open) plans.push({ kind: 'special', why: 'THE BIG SCREEN at ' + sPl.t.name + ' (' + sPl.foes.length + ', ' + sPl.open + ' open, DC ' + MP.screenDC(u) + ')', score: sPl.v, go: function* () { if (sPl.e) yield* AI.walkTo(B, u, sPl.e); if (standing(u) && u.turn.action && standing(sPl.t)) yield* MP.screen(B, u, sPl.t); } });
      } else if (u.lvl >= 5) MP.screenTargets(B, u).forEach(function (t) {
        var c = MP.screenCatch(B, u, t), d = TX.avg(MP.screenDice(u.lvl)), v = 0;
        if (c.foes.length < 2) return;
        c.foes.forEach(function (w) { var pf = TX.pFail(w, 'wis', dc); v += TX.worth(pf * d + (1 - pf) * d / 2, w) + (RU.immuneTo(w, 'charmed', u) ? 0 : pf * TX.dpr(w) * 1.5); });
        plans.push({ kind: 'special', why: 'THE BIG SCREEN at ' + t.name + ' (' + c.foes.length + ')', score: v, go: function* () { yield* MP.screen(B, u, t); } });
      });
      // Baleful Gaze with her action (10-07): not if she gazed this turn (her bonus gaze goes first, so this is the gaze when the bonus ones are spent); a foe not
      // marked already, worth its dice and the mark -- the AC off about one blow in twenty a point, on what her friends within 30 ft of it throw over two rounds
      if (!u.turn.gazed) MP.gazeTargets(B, u).forEach(function (t) {
        if (t.conds.gazed && t.conds.gazed.ac >= MP.gazeAC(u.lvl)) return;
        var pf = TX.pFail(t, 'wis', dc), d = TX.avg(MP.gazeDice(u.lvl)), mk = 0;
        B.units.forEach(function (w) { if (w.side === u.side && w !== u && standing(w) && G.dist(w, t) <= 30) mk += TX.dpr(w) * 0.05 * MP.gazeAC(u.lvl) * 2; });
        plans.push({ kind: 'special', why: 'BALEFUL GAZE (her action) at ' + t.name, score: TX.worth(pf * d + (1 - pf) * d / 2, t) + pf * mk, go: function* () { yield* MP.gazeA(B, u, t); } });
      });
      // the spotlight: the friends who hit hardest, Hasted a turn
      if (u.lvl >= 7 && fs.length) {
        var sp = MP.spotTargets(B, u).sort(function (a, b) { return TX.dpr(b) - TX.dpr(a); }).slice(0, MP.spotN(u.lvl));
        if (sp.length) plans.push({ kind: 'special', why: 'SPOTLIGHT on ' + sp.map(function (w) { return w.name; }).join(', '), score: sp.reduce(function (s, w) { return s + TX.dpr(w) * 0.8 + 1; }, 0), go: function* () { yield* MP.spotlight(B, u, sp); } });
      }
    }
    if (u.mpSub === 'dps') {
      var dcR = u.spellDC, bolt = (TX.avg('1d10') * (u.lvl >= 5 ? 2 : 1) + (u.lvl >= 3 ? Math.max(0, mod(u.abil.cha)) : 0)) * 0.6; // (about what his Fire Bolt does in a turn: a special has to beat it)
      // Social Flame: the ball that catches the most foes and the fewest friends
      MP.flameTargets(B, u).forEach(function (t) {
        var c = MP.flameCatch(B, u, t), d = TX.avg(MP.flameDice(u.lvl)), v = 0, nf = 0;
        c.all.forEach(function (w) { var pf = TX.pFail(w, 'dex', dcR), dmg = pf * d + (1 - pf) * d / 2; if (G.hostile(u, w)) { v += TX.worth(dmg, w); nf++; } else v -= TX.worth(dmg, w) * 1.5; });
        if (nf >= 2 || (nf === 1 && v > bolt * 1.5)) plans.push({ kind: 'special', why: 'SOCIAL FLAME at ' + t.name + ' (' + nf + ')', score: v, go: function* () { yield* MP.flame(B, u, t); } });
      });
      // Social Distancing: the ring round him cleared, dearer the more are on him
      if (u.lvl >= 5) {
        var dcz = MP.distCatch(B, u), dd = TX.avg(MP.distDice(u.lvl)), vz = 0;
        dcz.foes.forEach(function (w) { var pf = TX.pFail(w, 'wis', dcR); vz += TX.worth(pf * dd + (1 - pf) * dd / 2, w) + (RU.immuneTo(w, 'frightened', u) ? pf * TX.dpr(w) * 0.6 : pf * TX.dpr(w) * 1.2); });
        if (dcz.foes.length) plans.push({ kind: 'special', why: 'SOCIAL DISTANCING (' + dcz.foes.length + ' beside him)', score: vz, go: function* () { yield* MP.distancing(B, u); } });
      }
      // Going Viral: the chain that catches the most
      if (u.lvl >= 7) MP.viralTargets(B, u).forEach(function (t) {
        var ch = MP.viralChain(B, u, t), d = TX.avg(MP.viralDice(u.lvl)), v = 0;
        ch.forEach(function (w) { var pf = TX.pFail(w, 'dex', dcR); v += TX.worth(pf * d + (1 - pf) * d / 2, w); });
        if (ch.length >= 2 || v > bolt * 1.5) plans.push({ kind: 'special', why: 'GOING VIRAL at ' + t.name + ' (' + ch.length + ')', score: v, go: function* () { yield* MP.viral(B, u, t); } });
      });
    }
    if (u.mpSub === 'heals') {
      // a heal's worth by the class AI's own measure (js/tactics.js TX.healNeed: the down first, then the worst under half), as Cure Wounds is weighed
      var big = MP.bigHeart(u), wm = mod(u.abil.wis);
      var healWorth = function (w, amt) { var need = TX.healNeed(B, u, w); return need ? Math.min(amt, w.maxhp - Math.max(0, w.hp)) * need + (w.hp <= 0 ? TX.dpr(w) * 2 : 0) : 0; };
      // the group hug: two or more round him wanting it
      var ga = TX.avg(MP.groupDice(u.lvl)) + wm + big, gv = 0, gn = 0;
      MP.groupCatch(B, u).forEach(function (w) { var v = healWorth(w, ga); if (v > 0) { gn++; gv += v; } });
      if (gn >= 2) plans.push({ kind: 'special', why: 'GROUP HUG (' + gn + ')', score: gv, go: function* () { yield* MP.group(B, u); } });
      // the fountain: an ailment ended is worth what it keeps off the one it held (paralysis most), and the healing on top
      if (u.lvl >= 5) {
        var fa = TX.avg(MP.fountDice(u.lvl)) + big, fv = 0, fn = 0;
        MP.fountCatch(B, u).forEach(function (w) {
          var ail = M.ailments(w)[0], v = healWorth(w, fa);
          if (ail) v += (/paralys/.test(ail.label) ? 3 : /blind/.test(ail.label) ? 1.2 : /poison|disease/.test(ail.label) ? 0.8 : 0.3) * Math.max(4, TX.dpr(w));
          if (v > 0) { fn++; fv += v; }
        });
        if (fn && (fn >= 2 || fv > ga * 2)) plans.push({ kind: 'special', why: 'FOUNTAIN (' + fn + ')', score: fv, go: function* () { yield* MP.fountain(B, u); } });
      }
      // the lifeline: the friend the foes are on, low, tied to one who can take it -- the Tank above half, else the friend with the most to spare, else him
      if (u.lvl >= 7 && !B.units.some(function (w) { return w.conds.lifeline && w.conds.lifeline.by === u.id; })) {
        var lts = MP.lifeTargets(B, u), press = function (w) { return B.units.filter(function (f) { return G.hostile(u, f) && standing(f) && G.dist(w, f) <= 10; }).reduce(function (s, f) { return s + TX.dpr(f); }, 0); };
        var lb = lts.filter(function (w) { return w.hp < w.maxhp * 0.6 && press(w) > 0; }).sort(function (a, b) { return a.hp / a.maxhp - b.hp / b.maxhp; })[0];
        if (lb) {
          var lr = lts.filter(function (w) { return w !== lb && w.mpSub === 'tank' && w.hp > w.maxhp / 2; })[0] || lts.filter(function (w) { return w !== lb && w.hp > lb.hp * 2 && w.hp > 10; }).sort(function (a, b) { return b.hp - a.hp; })[0] || (lb !== u && u.hp > lb.hp ? u : null);
          if (lr) plans.push({ kind: 'special', why: 'LIFELINE: ' + lb.name + ' to ' + lr.name, score: press(lb) * 1.2, go: function* () { yield* MP.lifeline(B, u, lb, lr); } });
        }
      }
    }
    return plans;
  });
  // the bonus actions before the action: the bubble, else the eye on a foe her friends are on (Beholda); the taunt (Denny); the sharing (Rascal). The taunt is
  // kept back while it is his last special and there is no foe on a friend
  function tauntWorth(B, u) {
    var tl = MP.tauntList(B, u), onF = tl.filter(function (w) { return nearFriends(B, u, w, 10); });
    if (MP.left(u, 'B') <= 0) return false;
    if (MP.AI2 && tl.length) { // (his: "taunt any time he fights outside the bubble, taunt to keep people from breaking beholda concentration")
      var bh = beholdaOf(B, u);
      if (bh && bh !== u && bh.conds.vnaBubble && tl.some(function (w) { return G.dist(w, bh) <= G.reachOf(w) + 5; })) return true;
      if (!inBubble(B, u) && MP.foes(B, u, 10).length) return true;
    }
    if (onF.length > 0 && (tl.length >= 2 || MP.left(u, 'B') >= 2)) return true;
    return !!(MP.tauntDR(u.lvl) && !u.conds.braced && MP.foes(B, u, 5).length && tl.length); // (from 3rd the brace: worth it for himself when a foe is on him and none holds)
  }
  function eyeMark(B, u) { return MP.eyeTargets(B, u).filter(function (w) { return !w.conds.helped && nearFriends(B, u, w, 5); }).sort(function (a, b) { return b.hp - a.hp; })[0]; }
  // Beholda's gaze (a bonus action since 10-07): the foe her friends are on, not marked already, the one with the most left to hit; with two or more bonus specials
  // in hand, the hardest hitter in sight if none is on a friend yet
  function gazeMark(B, u) {
    if (MP.left(u, 'B') <= 0 || u.turn.gazed) return null; // (one gaze a turn: her action took it)
    var ts = MP.gazeTargets(B, u).filter(function (w) { return !(w.conds.gazed && w.conds.gazed.ac >= MP.gazeAC(u.lvl)); });
    // (the General's, 12-23, Griz: "baleful gaze ly": the Devotion paladin whose aura shuts her screen out -- the gaze is no charm, and it takes his AC -- till it holds; then the
    // hardest to hit, and his grimlocks go for whoever wears it: js/generalcut.js GC.gazePrey)
    if (u.gazeHeavy) return ts.sort(function (a, b) { var p = function (w) { var x = RU.auraOf(w); return x && x.devotion ? 1 : 0; }; return p(b) - p(a) || RU.ac(b) - RU.ac(a); })[0] || null;
    var on = ts.filter(function (w) { return nearFriends(B, u, w, 5); }).sort(function (a, b) { return b.hp - a.hp; })[0];
    return on || (MP.left(u, 'B') >= 2 ? ts.sort(function (a, b) { return TX.dpr(b) - TX.dpr(a); })[0] || null : null);
  }
  // Goose's honk: the foe near a friend of his that hits hardest
  function honkMark(B, u) {
    var ts = MP.honkTargets(B, u), close = ts.filter(function (w) { return nearFriends(B, u, w, 10) || G.dist(u, w) <= 10; });
    return (close.length || !MP.AI2 ? close : ts).sort(function (a, b) { return TX.dpr(b) - TX.dpr(a); })[0]; // (AI2: his "honk than sling when no one is hurt, bonus then action": any in its 30 ft)
  }
  // Goose's heart to heart: the one who needs it most (the down first), unless his last special is better kept for a group hug two or more want
  function heartFor(B, u) {
    if (MP.left(u, 'B') <= 0) return null;
    var t = MP.heartTargets(B, u).map(function (w) { return { w: w, need: TX.healNeed(B, u, w) }; }).filter(function (e) { return e.need >= 1; }).sort(function (a, b) { return b.need - a.need || a.w.hp / a.w.maxhp - b.w.hp / b.w.maxhp; })[0];
    if (!t) return null;
    return t.w; // (no keeping the last for a group hug since 10-07: the hug draws on the action pool, the heart on the bonus)
  }
  TX.FIRST.push(function* (B, u) {
    var T = u.turn;
    if (u.cls !== 'mpmon' || !T.bonus || u.conds.incapacitated) return;
    if (u.mpSub === 'heals') {
      var ht = heartFor(B, u); if (ht) { yield* MP.heart(B, u, ht); return; }
      var hk = u.lvl >= 2 && honkMark(B, u); if (hk) yield* MP.honk(B, u, hk);
      return;
    }
    if (u.mpSub === 'buffs') {
      if (MP.AI2 && u.conds.vnaBubble) { var e2 = u.lvl >= 2 && eyeMark(B, u); if (e2) { yield* MP.eyeOnIt(B, u, e2); return; } } // (AI2, his "think 'eye on you' and action gaze when applicable": the bubble up, the action is free for the gaze)
      var gm = gazeMark(B, u); if (gm) { yield* MP.gaze(B, u, gm); return; } // (the gaze first, a bonus special; else the free eye)
      var em = u.lvl >= 2 && eyeMark(B, u); if (em) yield* MP.eyeOnIt(B, u, em);
      return;
    }
    if (u.mpSub === 'tank') { if (tauntWorth(B, u)) yield* MP.taunt(B, u); return; }
    if (u.mpSub === 'dps' && MP.left(u, 'B') > 0) {
      var sh = MP.shareable(B, u).filter(function (w) { return !w.conds.inspired; }); // (the AI shares when two friends near have no die; its dice spread, MP.shareTargets)
      if (sh.length >= Math.min(2, MP.shareN(u.lvl))) yield* MP.sharing(B, u);
    }
  });
  // the bonus actions after it: the taunt he walked into reach of, else the flurry (Denny); the scuttle off a foe beside him (Rascal); the eye (Beholda)
  TX.AFTER.push(function* (B, u) {
    var T = u.turn;
    if (u.cls !== 'mpmon' || !T.bonus || u.conds.incapacitated || u.dead || u.hp <= 0) return;
    if (u.mpSub === 'tank') {
      if (tauntWorth(B, u)) { yield* MP.taunt(B, u); return; }
      if (MP.flurryOK(u)) { var ft = MP.inReach(B, u).sort(function (a, b) { return a.hp - b.hp; })[0]; if (ft) yield* MP.flurry(B, u, ft); }
      return;
    }
    if (u.mpSub === 'dps' && u.lvl >= 2 && MP.foes(B, u, 5).length && T.move >= 10 && !u.conds.restrained) { T.bonus = 0; T.disengaged = true; B.card(['{y}' + u.name + '{/} SCUTTLES: disengages, sideways like a lobster.'], 160); yield 8; return; }
    if (MP.AI2 && u.mpSub === 'dps' && u.lvl >= 2 && !T.action && !MP.foes(B, u, 5).length && !u.conds.hidden && !T.hid && !u.conds.restrained) { yield* B.hide(u, true); return; } // (AI2: he hides after his shot, as his player did -- Scuttle's Hide, a bonus action)
    if (u.mpSub === 'buffs') { var gm = gazeMark(B, u); if (gm) { yield* MP.gaze(B, u, gm); return; } var em = u.lvl >= 2 && eyeMark(B, u); if (em) yield* MP.eyeOnIt(B, u, em); }
    if (u.mpSub === 'heals') { var ht = heartFor(B, u); if (ht) { yield* MP.heart(B, u, ht); return; } var hk = u.lvl >= 2 && honkMark(B, u); if (hk) yield* MP.honk(B, u, hk); }
  });

  // ------------------------------------------------------------------ THE KIT REGISTER (10-08; Griz, on each ability written in six places -- its numbers, its generator, its targets, its ring button,
  // its exec case, its gallery entry: "go on that", "seems proper"): ONE RECORD AN ABILITY. The ring's buttons (F.commands), the click's exec (F.exec), the pool each special draws on (MP.POOL)
  // and the gallery's name, level, kind and button (js/mpgallery.js) all read from here; the generators (MP.taunt ...), the growth functions and the AI's hand stay where they were.
  //   id: the gallery's and the show's name for it · button: the ring's id ('mp-taunt') · key: the generator, MP[key], bound late (the Hivemind wrap replaces it) · who: the build it belongs to
  //   at: the level it comes · kind: 'bonus' (a bonus special), 'special' (an action special), 'free' (a bonus move that spends nothing), 'passive', 'reaction', 'capstone' · cost 'A' | 'B'
  //   pool: 'A' | 'B' | none -- what spend() draws on · icon: js/icons.js · pick: how the click's target is read -- 'self' (none asked), 'one' (the clicked, or the first that fits),
  //   'point' (a point on the floor, or the clicked one), 'units' (the picks), 'lifeline' (two picks) · targets(B, u): who it may go to -- empty, the button is shut with `nobody(L)`
  //   gate(B, u, T): a reason of its own it is shut, before the pool and the cost · can(u): asked again at the click · note(L, u): the rules line under the icon (the pool's count added)
  //   aim(L, u): the spell geometry js/ui.js aimCommand hands the cursor · aimText(L) · ready: { range(L, u), see } -- a special that may be READIED with no one in range yet (10-08, Griz:
  //   "why can't I ready cannonball"; the trigger's reach is its own: battle.js readyTargets); ready: { self: true } -- one centred on its user, held for the trigger with no one
  //   to aim at, and held on when it springs with no one to go to (10-08, Griz: "Just checked and Goose can't ready Group Hug") · front: true, always on the first ring; 'live', when it can be used (js/ui.js) · nope(L): the
  //   card when the click found no one · label: the button's word where it is not the name in capitals · gallery: false keeps it off the gallery (the Gaze's second button)
  var cmd0 = F.commands, exec0 = F.exec;
  function foeAim(ft, see, kind) { return { shape: 'single', side: 'foe', range: ft, see: !!see, kind: kind || 'save', swing: kind === 'attack' && !see }; } // (swing: a blow in reach, seen or not -- js/magic.js targetOK; the darkmantle on Denny's head, 10-07)
  function reach(L, u) { return G.reachOf(u); }
  function sized(L) { return MP.hugSize(L) > 2 ? 'Huge' : 'Large'; }
  function bigT(L) { return L >= 3 ? ' + ' + L + ' (big heart)' : ''; }
  var SCUTTLE = { id: 'scuttle', label: 'SCUTTLE', icon: 'scuttle', cost: 'B', note: 'Dash, Disengage or Hide as a bonus action, free -- the rogue\'s Cunning Action, sideways like a lobster' };
  MP.KIT = [
    // ---- DENNY, the Tank
    { id: 'taunt', button: 'mp-taunt', key: 'taunt', who: 'denny', sub: 'tank', name: 'Taunt', at: 1, kind: 'bonus', cost: 'B', pool: 'B', icon: 'taunt', pick: 'self',
      targets: function (B, u) { return MP.tauntList(B, u); }, nobody: function (L) { return 'no foe within ' + MP.tauntR(L) + ' ft to hear it'; },
      note: function (L, u) { return 'the ' + MP.tauntN(L) + ' nearest foes within ' + MP.tauntR(L) + ' ft: WIS DC ' + MP.tauntDC(u) + ' or they may go only at you, till the end of your next turn' + (MP.tauntDR(L) ? '; you brace, every blow on you ' + MP.tauntDR(L) + ' less till then' : ''); } },
    { id: 'denim', button: 'mp-denim', key: 'denim', who: 'denny', sub: 'tank', name: 'Denim Damage', at: 1, kind: 'special', cost: 'A', pool: 'A', icon: 'denim', pick: 'one', front: true,
      targets: function (B, u) { return MP.inReach(B, u); }, nobody: function () { return 'no foe in reach'; },
      note: function (L) { return 'your swings, +' + MP.denimDice(L) + ' on the first that lands (doubled on a critical)' + (MP.denimPush(L) ? '; it knocks that one ' + MP.denimPush(L) + ' ft back' : ''); },
      aim: function (L, u) { return foeAim(G.reachOf(u), false, 'attack'); }, aimText: function () { return 'a foe in your reach'; }, ready: { range: reach, see: false },
      nope: function () { return 'Denim Damage: a foe in your reach.'; } },
    { id: 'flurry', button: 'mp-flurry', key: 'flurry', who: 'denny', sub: 'tank', name: 'Monkey Flurry', at: 2, kind: 'free', cost: 'B', icon: 'fist', pick: 'one', front: 'live',
      targets: function (B, u) { return MP.inReach(B, u); }, nobody: function () { return 'no foe in reach'; }, gate: function (B, u, T) { return !T.attackAction ? 'after you take the Attack action' : ''; }, can: function (u) { return MP.flurryOK(u); },
      note: function () { return 'one more punch, free: a bonus action after the Attack action'; },
      aim: function (L, u) { return foeAim(G.reachOf(u), false, 'attack'); }, aimText: function () { return 'a foe in your reach'; },
      nope: function () { return 'Monkey Flurry: a foe in your reach, after the Attack action.'; } },
    { id: 'standfirm', who: 'denny', sub: 'tank', name: 'Stand Firm', at: 3, kind: 'passive' },
    { id: 'cannonball', button: 'mp-cannonball', key: 'cannonball', who: 'denny', sub: 'tank', name: 'Cannonball', at: 5, kind: 'special', cost: 'A', pool: 'A', icon: 'cannonball', pick: 'one',
      targets: function (B, u) { return MP.leapTargets(B, u); }, nobody: function (L) { return 'no foe within a ' + MP.leap(L) + '-ft leap'; },
      note: function (L, u) { return 'leap up to ' + MP.leap(L) + ' ft beside a foe: each foe beside you DEX DC ' + MP.tauntDC(u) + ' or ' + MP.cannonDice(L) + ' and prone (half on a save), then a swing'; },
      aim: function (L) { return foeAim(MP.leap(L) + 5, true); }, aimText: function () { return 'the foe to come down beside'; }, ready: { range: function (L) { return MP.leap(L) + 5; }, see: true },
      nope: function (L) { return 'Cannonball: a foe with room to come down beside it, within ' + MP.leap(L) + ' ft.'; } },
    { id: 'bodyguard', who: 'denny', sub: 'tank', name: 'Bodyguard', at: 6, kind: 'reaction' },
    { id: 'hug', button: 'mp-hug', key: 'hug', who: 'denny', sub: 'tank', name: 'Lobstah Hug', at: 7, kind: 'special', cost: 'A', pool: 'A', icon: 'hug', pick: 'one',
      targets: function (B, u) { return MP.hugTargets(B, u); }, nobody: function () { return 'no foe beside you to hold'; },
      note: function (L, u) { return 'a foe beside you, ' + sized(L) + ' or smaller: STR DC ' + MP.tauntDC(u) + ' or HELD -- squeezed for ' + MP.hugDice(L) + '+STR each of your turns, and it may go only at you'; },
      aim: function (L, u) { return foeAim(G.reachOf(u)); }, aimText: function () { return 'a foe beside you to hold'; }, ready: { range: reach, see: false },
      nope: function (L) { return 'Lobstah Hug: a foe beside you, ' + sized(L) + ' or smaller, not held already.'; } },
    // ---- BEHOLDA, Buffs
    { id: 'bubble', button: 'mp-bubble', key: 'bubble', who: 'beholda', sub: 'buffs', name: 'The VNA Bubble', label: 'VNA BUBBLE', at: 1, kind: 'special', cost: 'A', pool: 'A', icon: 'bubble', pick: 'self',
      gate: function (B, u) { return u.conds.vnaBubble ? 'the bubble is up' : ''; },
      note: function (L) { return '+' + MP.bubbleAC(L) + ' AC to you and friends within ' + MP.bubbleR(L) + ' ft while you hold your concentration'; } },
    { id: 'eye', button: 'mp-eye', key: 'eyeOnIt', who: 'beholda', sub: 'buffs', name: 'Eye On It', at: 2, kind: 'free', cost: 'B', icon: 'eye', pick: 'one',
      targets: function (B, u) { return MP.eyeTargets(B, u); }, nobody: function () { return 'no foe you see within 30 ft'; },
      note: function () { return 'a foe you see within 30 ft: the next swing your side makes at it has advantage (free: a bonus action)'; },
      aim: function () { return foeAim(30, true, 'buff'); }, aimText: function () { return 'a foe you see within 30 ft'; },
      nope: function () { return 'Eye On It: a foe you see within 30 ft.'; } },
    { id: 'gaze', button: 'mp-gaze', key: 'gaze', who: 'beholda', sub: 'buffs', name: 'Baleful Gaze', at: 1, kind: 'bonus', cost: 'B', pool: 'B', icon: 'gaze', pick: 'one',
      targets: function (B, u) { return MP.gazeTargets(B, u); }, nobody: function (L) { return 'no foe you see within ' + MP.gazeRange(L) + ' ft'; }, gate: function (B, u, T) { return T.gazed ? 'one gaze a turn: you gazed already' : ''; },
      note: function (L, u) { return 'one within ' + MP.gazeRange(L) + ' ft: WIS DC ' + u.spellDC + ' or ' + MP.gazeDice(L) + ' psychic and AC -' + MP.gazeAC(L) + ' till it saves at the end of a turn; half on a save'; },
      aim: function (L) { return foeAim(MP.gazeRange(L), true); }, aimText: function (L) { return 'a foe you see within ' + MP.gazeRange(L) + ' ft'; },
      nope: function (L) { return 'Baleful Gaze: a foe you see within ' + MP.gazeRange(L) + ' ft.'; } },
    { id: 'gazea', button: 'mp-gazea', key: 'gazeA', who: 'beholda', sub: 'buffs', name: 'Baleful Gaze, by her action', label: 'BALEFUL GAZE: ACTION', at: 1, kind: 'special', cost: 'A', pool: 'A', icon: 'gaze', pick: 'one', gallery: false,
      targets: function (B, u) { return MP.gazeTargets(B, u); }, nobody: function (L) { return 'no foe you see within ' + MP.gazeRange(L) + ' ft'; }, gate: function (B, u, T) { return T.gazed ? 'one gaze a turn: you gazed already' : ''; },
      note: function (L, u) { return 'the same gaze with your action, an action special (one gaze a turn): WIS DC ' + u.spellDC + ' or ' + MP.gazeDice(L) + ' psychic and AC -' + MP.gazeAC(L); },
      aim: function (L) { return foeAim(MP.gazeRange(L), true); }, aimText: function (L) { return 'a foe you see within ' + MP.gazeRange(L) + ' ft'; }, ready: { range: function (L) { return MP.gazeRange(L); }, see: true },
      nope: function (L) { return 'Baleful Gaze: a foe you see within ' + MP.gazeRange(L) + ' ft.'; } },
    { id: 'lucky', who: 'beholda', sub: 'buffs', name: 'Lucky Dice', at: 3, kind: 'passive' },
    { id: 'screen', button: 'mp-screen', key: 'screen', who: 'beholda', sub: 'buffs', name: 'The Big Screen', at: 5, kind: 'special', cost: 'A', pool: 'A', icon: 'screen', pick: 'point',
      targets: function (B, u) { return MP.screenTargets(B, u); }, nobody: function (L) { return 'no foe you see within ' + MP.screenLen(L) + ' ft'; },
      note: function (L, u) { return 'a ' + MP.screenLen(L) + '-ft cone: each foe in it WIS DC ' + MP.screenDC(u) + ' or ' + MP.screenDice(L) + ' psychic and DOMINATED; half on a save'; },
      aim: function (L) { return { shape: 'cone', len: MP.screenLen(L), kind: 'save', el: 'psychic' }; }, aimText: function (L) { return 'a ' + MP.screenLen(L) + '-ft cone'; }, ready: { range: function (L) { return MP.screenLen(L); }, see: true } },
    { id: 'eyecontact', who: 'beholda', sub: 'buffs', name: 'Eye Contact', at: 6, kind: 'reaction' },
    { id: 'spotlight', button: 'mp-spotlight', key: 'spotlight', who: 'beholda', sub: 'buffs', name: 'Spotlight', at: 7, kind: 'special', cost: 'A', pool: 'A', icon: 'spotlight', pick: 'units',
      targets: function (B, u) { return MP.spotTargets(B, u); }, nobody: function (L) { return 'no friend you see within ' + MP.spotR(L) + ' ft'; },
      note: function (L) { return (MP.spotN(L) > 1 ? MP.spotN(L) + ' friends' : 'a friend') + ' you see within ' + MP.spotR(L) + ' ft: HASTED till the end of their next turn (+2 AC, double speed, an action more: one weapon attack, Dash, Disengage or Hide), no lethargy after'; },
      aim: function (L) { return { shape: 'allies', side: 'ally', range: MP.spotR(L), n: MP.spotN(L), see: true, kind: 'buff' }; }, aimText: function (L) { return (MP.spotN(L) > 1 ? MP.spotN(L) + ' friends' : 'a friend') + ' within ' + MP.spotR(L) + ' ft'; } },
    // ---- RASCAL, the DPS
    { id: 'sharing', button: 'mp-sharing', key: 'sharing', who: 'rascal', sub: 'dps', name: 'Social Sharing', at: 1, kind: 'bonus', cost: 'B', pool: 'B', icon: 'hat', pick: 'units',
      targets: function (B, u) { return MP.shareable(B, u); }, nobody: function () { return 'no friend within 30 ft'; },
      note: function (L) { return 'the hat comes off, a bow: ' + (MP.shareN(L) > 1 ? MP.shareN(L) + ' dice, a ' + MP.shareDie(L) + ' each, among friends within 30 ft (click a friend again for another)' : 'a ' + MP.shareDie(L) + ' to a friend within 30 ft') + ', each for a roll that needs it'; },
      aim: function (L) { return { shape: 'allies', side: 'ally', range: 30, n: MP.shareN(L), kind: 'buff', stack: true, others: true }; }, aimText: function (L) { return MP.shareN(L) > 1 ? MP.shareN(L) + ' dice among friends within 30 ft, again on a friend for another' : 'a friend within 30 ft'; } },
    { id: 'flame', button: 'mp-flame', key: 'flame', who: 'rascal', sub: 'dps', name: 'Social Flame', at: 1, kind: 'special', cost: 'A', pool: 'A', icon: 'flame', pick: 'point',
      targets: function (B, u) { return MP.flameTargets(B, u); }, nobody: function () { return 'no foe you see within 60 ft'; },
      note: function (L, u) { return 'a ball of fire at a point within 60 ft, ' + MP.flameR(L) + ' ft round: everyone in it (friends too) DEX DC ' + u.spellDC + ' or ' + MP.flameDice(L) + ' fire, half on a save'; },
      aim: function (L) { return { shape: 'sphere', range: 60, r: MP.flameR(L), see: true, kind: 'save', el: 'fire' }; }, aimText: function (L) { return 'a point within 60 ft (' + MP.flameR(L) + ' ft round it burns)'; }, ready: { range: function () { return 60; }, see: true } },
    { id: 'scuttle', button: 'cdisengage', who: 'rascal', sub: 'dps', name: 'Scuttle', at: 2, kind: 'free', cost: 'B', icon: 'scuttle',
      // (the three under one icon -- 10-08, Griz: "'scuttle' feels like the icon I should click on and have 3 come up rather than 3 scuttles in skills": `under`, js/ui.js foldUnder)
      commands: function (B, u, T) {
        var sw = !(T.bonus > 0) ? 'the bonus action is spent' : '', held = u.conds.restrained ? 'held fast' : '';
        return [
          { id: 'cdash', label: 'SCUTTLE: DASH', cost: 'B', icon: 'dash', skill: true, ok: !(sw || held), why: sw || held, note: 'a bonus action: your speed again (the rogue\'s Cunning Action)', under: SCUTTLE },
          { id: 'cdisengage', label: 'SCUTTLE: DISENGAGE', cost: 'B', icon: 'disengage', skill: true, ok: !sw, why: sw, note: 'a bonus action: leaving reach provokes nothing this turn', under: SCUTTLE },
          { id: 'hide', label: 'SCUTTLE: HIDE', cost: 'B', icon: 'hide', skill: true, ok: !sw, why: sw, note: 'a bonus action: try to hide', under: SCUTTLE }
        ];
      } },
    { id: 'spicy', who: 'rascal', sub: 'dps', name: 'Spicy', at: 3, kind: 'passive' },
    { id: 'distancing', button: 'mp-distancing', key: 'distancing', who: 'rascal', sub: 'dps', name: 'Social Distancing', at: 5, kind: 'special', cost: 'A', pool: 'A', icon: 'distancing', pick: 'self',
      targets: function (B, u) { return MP.distCatch(B, u).foes; }, nobody: function (L) { return 'no foe within ' + MP.distR(L) + ' ft of you'; },
      note: function (L, u) { return 'everyone within ' + MP.distR(L) + ' ft of you: WIS DC ' + u.spellDC + ' or ' + MP.distDice(L) + ' psychic, SHOVED out of the ring and FRIGHTENED of you till its turn ends; half on a save'; },
      ready: { range: function (L) { return MP.distR(L); }, see: false } },
    { id: 'hottake', who: 'rascal', sub: 'dps', name: 'Hot Take', at: 6, kind: 'reaction' },
    { id: 'viral', button: 'mp-viral', key: 'viral', who: 'rascal', sub: 'dps', name: 'Going Viral', at: 7, kind: 'special', cost: 'A', pool: 'A', icon: 'viral', pick: 'one',
      targets: function (B, u) { return MP.viralTargets(B, u); }, nobody: function () { return 'no foe you see within 120 ft'; },
      note: function (L, u) { return 'fire that spreads foe to foe (' + MP.viralN(L) + ' of them, each within 30 ft of the last): DEX DC ' + u.spellDC + ' or ' + MP.viralDice(L) + ' fire, half on a save'; },
      aim: function () { return foeAim(120, true); }, aimText: function () { return 'the first foe it catches, within 120 ft'; }, ready: { range: function () { return 120; }, see: true },
      nope: function () { return 'Going Viral: a foe you see within 120 ft.'; } },
    // ---- GOOSE, the Heals
    { id: 'heart', button: 'mp-heart', key: 'heart', who: 'goose', sub: 'heals', name: 'Heart to Heart', at: 1, kind: 'bonus', cost: 'B', pool: 'B', icon: 'heart', pick: 'one',
      targets: function (B, u) { return MP.heartTargets(B, u); }, nobody: function (L) { return 'no one hurt within ' + MP.heartR(L) + ' ft'; },
      note: function (L) { return 'a friend you see within ' + MP.heartR(L) + ' ft, or you: ' + MP.heartDice(L) + ' + WIS' + bigT(L) + ' back, up again if down'; },
      aim: function (L) { return { shape: 'single', side: 'ally', range: MP.heartR(L), kind: 'buff' }; }, aimText: function (L) { return 'a friend within ' + MP.heartR(L) + ' ft, or you'; },
      nope: function (L) { return 'Heart to Heart: a friend you see within ' + MP.heartR(L) + ' ft who is hurt, or you.'; } },
    { id: 'honk', button: 'mp-honk', key: 'honk', who: 'goose', sub: 'heals', name: 'Honk', at: 2, kind: 'free', cost: 'B', icon: 'honk', pick: 'one',
      targets: function (B, u) { return MP.honkTargets(B, u); }, nobody: function () { return 'no foe within 30 ft that can hear you'; },
      note: function () { return 'a foe within 30 ft: its next swing at disadvantage (free: a bonus action)'; },
      aim: function () { return foeAim(30, false, 'buff'); }, aimText: function () { return 'a foe within 30 ft'; },
      nope: function () { return 'Honk: a foe within 30 ft that can hear you.'; } },
    { id: 'group', button: 'mp-group', key: 'group', who: 'goose', sub: 'heals', name: 'Group Hug', at: 1, kind: 'special', cost: 'A', pool: 'A', icon: 'group', pick: 'self',
      targets: function (B, u) { return MP.groupCatch(B, u); }, nobody: function (L) { return 'no one hurt within ' + MP.groupR(L) + ' ft of you'; },
      note: function (L) { return 'everyone within ' + MP.groupR(L) + ' ft of you, you too: ' + MP.groupDice(L) + ' + WIS' + bigT(L) + ' each, the down back up'; }, ready: { self: true } },
    { id: 'bigheart', who: 'goose', sub: 'heals', name: 'Big Heart', at: 3, kind: 'passive' },
    { id: 'fountain', button: 'mp-fountain', key: 'fountain', who: 'goose', sub: 'heals', name: 'Fountain', at: 5, kind: 'special', cost: 'A', pool: 'A', icon: 'fountain', pick: 'self',
      targets: function (B, u) { return MP.fountCatch(B, u); }, nobody: function (L) { return 'no one within ' + MP.fountR(L) + ' ft needs it'; },
      note: function (L) { return 'everyone within ' + MP.fountR(L) + ' ft, you too: the worst of paralysis, blindness, poison or deafness ended, and ' + MP.fountDice(L) + bigT(L) + ' back'; }, ready: { self: true } },
    { id: 'nottoday', who: 'goose', sub: 'heals', name: 'Not Today', at: 6, kind: 'reaction' },
    { id: 'lifeline', button: 'mp-lifeline', key: 'lifeline', who: 'goose', sub: 'heals', name: 'Lifeline', at: 7, kind: 'special', cost: 'A', pool: 'A', icon: 'lifeline', pick: 'lifeline',
      targets: function (B, u) { var lf = MP.lifeTargets(B, u); return lf.length >= 2 ? lf : []; }, nobody: function (L) { return 'no friend within ' + MP.lifeR(L) + ' ft to tie'; },
      note: function (L) { return 'tie a friend within ' + MP.lifeR(L) + ' ft to another, or to you: half of every blow on the first goes to the second, the fight long' + (MP.lifeWard(L) ? '; the first +1 AC and saves' : ''); },
      aim: function (L) { return { shape: 'allies', side: 'ally', range: MP.lifeR(L), n: 2, see: true, kind: 'buff' }; }, aimText: function () { return 'the friend to tie, then who takes the half (one pick: you take it)'; } },
    // ---- THE HIVEMIND, 9th, the four
    { id: 'hivemind', who: null, name: 'The Hivemind', at: 9, kind: 'capstone' }
  ];
  MP.KIT_BY_ID = {}; MP.BUTTON = {}; MP.POOL = {};
  MP.KIT.forEach(function (e) { MP.KIT_BY_ID[e.id] = e; if (e.button && e.key) MP.BUTTON[e.button] = e; if (e.key && e.pool === 'B') MP.POOL[e.key] = 'B'; });
  // the ring's buttons, from the register (aimed as spells are -- 10-06 night, Griz: "the abilities weren't using the normal targeting - it had the menu popups again": `aim` is the geometry
  // js/ui.js aimCommand hands the spell aim, and the click comes back to F.exec as { do, target }). Shut, in this order: its own gate, the pool, the cost, nobody to go to
  F.commands = function (B, u) {
    var out = cmd0(B, u);
    if (u.cls !== 'mpmon' || u.side !== 'party' || u.guest) return out;
    var T = u.turn, L = u.lvl, act = T.action > 0 && !T.attacksLeft, bon = T.bonus > 0;
    var noneA = 'no action specials left (a short rest brings them back)', noneB = 'no bonus specials left (a short rest brings them back)'; // (the two pools, 10-07)
    MP.KIT.forEach(function (e) {
      if (e.who !== u.mpmon || L < e.at) return;
      if (e.commands) { e.commands(B, u, T).forEach(function (c) { out.push(c); }); return; }
      if (!e.button || !e.key) return;
      var list = e.targets ? e.targets(B, u) : null, gate = e.gate ? e.gate(B, u, T) : '', dry = !!(e.pool && MP.left(u, e.pool) <= 0);
      var why = gate ? gate : dry ? (e.pool === 'B' ? noneB : noneA) : e.cost === 'A' && !act ? 'the action is spent' : e.cost === 'B' && !bon ? 'the bonus action is spent' : list && !list.length ? e.nobody(L) : '';
      var rdy = e.ready && e.cost === 'A' && !gate && !dry && act ? (e.ready.self ? { self: true } : { range: e.ready.range(L, u), see: !!e.ready.see }) : null; // (open to READY whoever is in range: the wheel reads it)
      out.push({ id: e.button, label: e.label || e.name.toUpperCase(), cost: e.cost, icon: e.icon, skill: true, ok: !why, why: why, note: e.note(L, u) + (e.pool ? '; ' + leftText(u) : ''),
        aim: e.aim ? e.aim(L, u) : null, aimText: e.aimText ? e.aimText(L) : null, ready: rdy, front: e.front || null });
    });
    return out;
  };
  // the click, from the register: the target read by the entry's `pick`
  F.exec = function* (B, u, c) {
    var e = MP.BUTTON[c.do || ''];
    if (!e) { yield* exec0(B, u, c); return; }
    var t = c.target, L = u.lvl, list = e.targets ? e.targets(B, u) : [], fn = MP[e.key];
    function one() { return t ? (list.indexOf(t) >= 0 ? t : null) : list[0] || null; } // (the one the click took, if the special will take it; none clicked -- a bench, a pad, a readied special sprung -- the first)
    function nope() { D.sfx('error'); B.card(['{o}' + (e.nope ? e.nope(L) : e.name + ': no one to go to.') + '{/}'], 160); }
    switch (e.pick) {
      case 'self': yield* fn(B, u); return;
      case 'one': { var w = one(); if (w && (!e.can || e.can(u))) yield* fn(B, u, w); else nope(); return; }
      case 'point': { var p = t && t.x != null && !t.side ? t : one(); if (p) yield* fn(B, u, p); return; } // (a point on the floor, for an area; silent when nothing is there)
      case 'units': yield* fn(B, u, t && t.units); return;
      case 'lifeline': { // (the picks in order: the one tied, then who takes the half; one pick, he takes it)
        var ok = MP.lifeTargets(B, u), lu = (t && t.units ? t.units : t && t.side ? [t] : []).filter(function (w) { return ok.indexOf(w) >= 0; });
        if (!lu.length) lu = ok.filter(function (w) { return w !== u; }).slice(0, 1);
        if (lu.length && (lu[1] || lu[0] !== u)) yield* fn(B, u, lu[0], lu[1] || u); else { D.sfx('error'); B.card(['{o}Lifeline: a friend to tie, then who takes the half (you, if only one).{/}'], 160); }
        return;
      }
    }
  };
  var line0 = F.classLine; F.classLine = function (u) {
    var s = line0.apply(this, arguments);
    if (u.cls !== 'mpmon') return s;
    var b = MP.BUILDS[u.mpmon], k = b ? MP.RACES[b.kind].name + ' ' + MP.SUBS[b.sub].name : '';
    return [k + ' · specials ' + MP.left(u, 'B') + ' bonus / ' + MP.left(u, 'A') + ' action', s].filter(Boolean).join(', ');
  };
  // ------------------------------------------------------------------ no hands (Beholda): a potion held to her, nothing she must hold herself
  var items0 = D.Battle.prototype.itemList;
  D.Battle.prototype.itemList = function (u) {
    var l = items0.apply(this, arguments);
    if (!u || !u.noHands) return l;
    return l.map(function (it) { return !it || /potion|antitoxin/.test(it.id) ? it : Object.assign({}, it, { ok: false, why: 'no hands: she can only drink what is held to her' }); });
  };

  // ------------------------------------------------------------------ the looks (js/looks.js): the bubble as one dome over its whole reach (its footprint on the floor here, its
  // skin as a prop in the figures' sort, below); a violet spiral over the dominated, a red flag over the taunted
  var LK = D.looks, bubImg = null;
  function bubbleArt() { if (!bubImg && typeof Image !== 'undefined') { bubImg = new Image(); bubImg.src = 'art/vna-bubble.png'; } return bubImg && bubImg.complete && bubImg.naturalWidth ? bubImg : null; }
  // THE DOME (10-07, Griz: "VNA BUBBLE - can we make it scale with the radius and end up like a dome?"): the bubble is ONE dome over the whole of its reach. Its footprint is the floor's
  // ellipse (the reach in squares, R = r/5 + 0.5, as the rule counts it; half-axes rx, ry in the iso view), a hemisphere stands on it as high as the Globe's (js/looks.js: H = 0.72 rx,
  // a little flattened), so 10 ft is a small dome and 30 ft a great one. It swells up from the bubble's maker over its first 16 frames (the rule has already taken hold)
  var swells = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  function swell(B, c) { if (!swells) return 1; var t0 = swells.get(c); if (t0 == null || t0 > B.t) { t0 = B.t || 0; swells.set(c, t0); } var k = Math.min(1, ((B.t || 0) - t0) / 16); return 1 - (1 - k) * (1 - k); }
  function domeOf(B, b) {
    var c = b.conds.vnaBubble, q = D.ui.unitPos(B, b), s = swell(B, c), R = (c.r / 5 + 0.5), rx = R * Math.SQRT2 * D.iso.TW / 2 * s, ry = R * Math.SQRT2 * D.iso.TH / 2 * s, H = rx * 0.72;
    // the silhouette of the hemisphere in the iso view is the upper half of an ellipse rx wide and N = sqrt(ry^2 + H^2) tall (an ellipsoid under a parallel projection), over the footprint's front half
    return { x: q.x, y: q.y, rx: rx, ry: ry, H: H, N: Math.sqrt(ry * ry + H * H), R: R, s: s, depth: q.depth - 0.6 + R * Math.SQRT2 + 0.7, gz: q.gz };
  }
  MP.domeArt = 0.5; // (how much of Griz's soap-film art shows through the skin; 0 none)
  function drawDome(ctx, B, b) {
    var g = domeOf(B, b), t = B.t || 0, x = g.x, y = g.y, rx = g.rx, ry = g.ry, N = g.N, H = g.H, i;
    if (rx < 2) return;
    function ring(k) { ctx.moveTo(x - rx * k, y); ctx.ellipse(x, y, rx * k, N * k, 0, Math.PI, 2 * Math.PI); ctx.ellipse(x, y, rx * k, ry * k, 0, 0, Math.PI); ctx.closePath(); } // (the silhouette, shrunk by k about the maker's feet)
    function sil() { ctx.beginPath(); ring(1); }
    function edge(th) { return { x: x + rx * Math.cos(th), y: y + (Math.sin(th) < 0 ? N : ry) * Math.sin(th) }; }
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // the skin: a violet-pink wash, thicker toward the rim -- a glow laid in under the edge (the path clipped, its stroke widening in steps) so the middle stays clear for the friends under it
    sil(); ctx.globalAlpha = 0.045 * g.s; ctx.fillStyle = '#d7a6ff'; ctx.fill();
    var art = MP.domeArt > 0 && bubbleArt();
    if (art) { // his bubble, grown to the dome: its soap-film rim and glints, stretched over the silhouette and let in only round the edge (three bands, each a step nearer the rim, so it thickens
      // toward it and the middle stays clear: the VNA letters in the middle of the picture would be a great blur over the friends on a big dome)
      [0.78, 0.86, 0.93].forEach(function (k) {
        ctx.save(); ctx.beginPath(); ring(1); ring(k); ctx.clip('evenodd');
        ctx.imageSmoothingEnabled = true; ctx.globalAlpha = MP.domeArt * 0.5 * g.s; ctx.drawImage(art, x - rx, y - N, 2 * rx, N + ry); ctx.restore();
      });
    }
    ctx.save(); sil(); ctx.clip();
    [[22, 0.04], [14, 0.05], [8, 0.07], [4, 0.1]].forEach(function (w) { sil(); ctx.globalAlpha = w[1] * g.s; ctx.lineWidth = w[0]; ctx.strokeStyle = '#e6b8ff'; ctx.stroke(); });
    ctx.restore();
    // the rim: round the whole silhouette, the far arc faint and the near (the floor's) brighter, its hue sliding round it, pink to violet, a flash of cool white in it
    var seg = Math.max(24, Math.min(72, Math.round((rx + N) / 6)));
    for (i = 0; i < seg; i++) {
      var th0 = 2 * Math.PI * i / seg, th1 = 2 * Math.PI * (i + 1) / seg, a = edge(th0), c = edge(th1), far = Math.sin(th0 + Math.PI / seg) < 0;
      var hue = 305 + 38 * Math.sin(th0 * 2 + t / 40), lit = 78 + 12 * Math.max(0, Math.sin(th0 * 3 - t / 25));
      ctx.globalAlpha = (far ? 0.4 : 0.55) * g.s; ctx.strokeStyle = 'hsl(' + hue.toFixed(0) + ',90%,' + lit.toFixed(0) + '%)'; ctx.lineWidth = far ? 1.5 : 1;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(c.x, c.y); ctx.stroke();
    }
    // a band of light running up and down the dome: a line of latitude, its near half bright and its far half faint (the Globe's, in pink)
    var k = 0.5 - 0.5 * Math.cos(((t % 300) / 300) * 2 * Math.PI), hb = H * (0.1 + 0.82 * k), w = Math.sqrt(Math.max(0, 1 - (hb / H) * (hb / H)));
    ctx.lineWidth = 1; ctx.strokeStyle = '#ffd4f7'; ctx.globalAlpha = 0.2 * g.s; ctx.beginPath(); ctx.ellipse(x, y - hb, rx * w, ry * w, 0, Math.PI, 2 * Math.PI); ctx.stroke();
    ctx.globalAlpha = 0.42 * g.s; ctx.beginPath(); ctx.ellipse(x, y - hb, rx * w, ry * w, 0, 0, Math.PI); ctx.stroke();
    // the shine: a curve of white up on the left of the crown, and a small bright glint at its end
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1.5, Math.min(4, rx / 45)); ctx.globalAlpha = 0.34 * g.s;
    ctx.beginPath(); ctx.ellipse(x, y, rx * 0.86, N * 0.86, 0, Math.PI * 1.08, Math.PI * 1.36); ctx.stroke();
    ctx.globalAlpha = 0.5 * g.s; ctx.lineWidth = Math.max(1, ctx.lineWidth * 0.6); ctx.beginPath(); ctx.ellipse(x, y, rx * 0.86, N * 0.86, 0, Math.PI * 1.41, Math.PI * 1.46); ctx.stroke();
    // glints on the skin, a few for a small dome and more for a great one
    var n = 3 + Math.round(g.R / 2);
    for (i = 0; i < n; i++) {
      var an = (t / 110 + i * 2.1) % (2 * Math.PI), tw = (t + i * 37) % 80; if (tw > 20) continue;
      ctx.globalAlpha = Math.sin(Math.PI * tw / 20) * g.s; FX.star(ctx, x + Math.cos(an) * rx * (0.55 + 0.3 * ((i * 7) % 3) / 2), y - Math.abs(Math.sin(an + i)) * H * 0.8 - 4, FX.EL.arcane, 3);
    }
    ctx.restore();
  }
  if (LK && LK.props) {
    var props0 = LK.props; LK.props = function (B) {
      var out = props0.apply(this, arguments);
      if (!D.ui || !D.ui.unitPos) return out;
      (B.units || []).forEach(function (b) {
        if (!MP.bubbleUp(b)) return;
        // one translucent pass, AFTER every figure standing in it (depth: the front-most square inside the reach, plus 0.7) and faint enough that they read through it: a friend
        // under the front of the skin is seen through it, one behind the dome through its far side; a figure past the front-most square is drawn after it, in front, as it should be
        var g = domeOf(B, b); out.push({ depth: g.depth, gz: 0, layer: 2, draw: function (ctx) { drawDome(ctx, B, b); } });
      });
      return out;
    };
  }
  if (LK && LK.ground) {
    var ground0 = LK.ground; LK.ground = function (ctx, B) {
      ground0.apply(this, arguments);
      (B.units || []).forEach(function (b) {
        if (!MP.bubbleUp(b) || !D.ui || !D.ui.unitPos) return;
        var q = D.ui.unitPos(B, b), s = swell(B, b.conds.vnaBubble), rr = (b.conds.vnaBubble.r / 5 + 0.5) * Math.SQRT2 * s, t = B.t || 0;
        ctx.save(); ctx.beginPath(); ctx.ellipse(q.x, q.y, rr * D.iso.TW / 2, rr * D.iso.TH / 2, 0, 0, 7);
        ctx.globalAlpha = 0.07; ctx.fillStyle = '#c58bff'; ctx.fill();
        ctx.globalAlpha = 0.45 + 0.15 * Math.sin(t / 15); ctx.strokeStyle = '#ffb3f0'; ctx.lineWidth = 1; ctx.setLineDash([4, 3]); ctx.lineDashOffset = -t / 5; ctx.stroke();
        // a pink ring under the feet of each friend inside it, herself too: who is under the dome (the rule's own count: MP.bubbleOn)
        ctx.setLineDash([]); ctx.fillStyle = '#ffb3f0';
        (B.units || []).forEach(function (w) {
          if (w.side !== b.side || !G.standing(w) || w.hp <= 0 || (w !== b && G.dist(b, w) > b.conds.vnaBubble.r)) return;
          var p = w === b ? q : D.ui.unitPos(B, w), z = w.size || 1;
          ctx.globalAlpha = (0.55 + 0.15 * Math.sin(t / 15 + p.x)) * s; ctx.beginPath(); ctx.ellipse(p.x, p.y, 13 * z, 6.5 * z, 0, 0, 7); ctx.stroke();
          ctx.globalAlpha = 0.12 * s; ctx.fill();
        });
        ctx.restore();
      });
      // Goose's lifeline: a green thread between the one tied and the one it runs to, the heal's green
      (B.units || []).forEach(function (w) {
        var c = w.conds && w.conds.lifeline; if (!c || w.dead || !D.ui || !D.ui.unitPos) return;
        var to = (B.units || []).filter(function (x) { return x.id === c.to; })[0]; if (!to || to.dead) return;
        var p = D.ui.unitPos(B, w), q = D.ui.unitPos(B, to), t = B.t || 0;
        ctx.save(); ctx.globalAlpha = 0.5 + 0.2 * Math.sin(t / 10); ctx.strokeStyle = D.PAL.ramps.orc[3]; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.lineDashOffset = -t / 4;
        ctx.beginPath(); ctx.moveTo(p.x, p.y - 6); ctx.lineTo(q.x, q.y - 6); ctx.stroke(); ctx.restore();
      });
    };
  }
  if (LK && LK.over) {
    var over0 = LK.over; LK.over = function (ctx, B, u, p) {
      over0.apply(this, arguments);
      if (!u || u.hp <= 0 || u.dead) return;
      var c = u.conds || {}, t = B.t || 0, top = D.spr.unitTop(u), hx = p.x, hy = p.y - top - 6;
      // (the bubble's film round its maker is gone: the one dome over the whole reach is its skin now -- drawDome, above)
      if (c.dominated) LK.domSpiral(ctx, hx, hy, t); // a turning spiral over the head, violet and white, the gaze still in it (js/looks.js since 10-15: the spell's dominated wear it too)
      if (c.taunted) { // a red "!" beside the head: it has eyes for him alone
        var tx = Math.round(hx + 8), ty = Math.round(hy - 9) + (Math.floor(t / 12) % 2);
        ctx.save(); ctx.fillStyle = '#1a0507'; ctx.fillRect(tx - 1, ty - 1, 4, 8); ctx.fillRect(tx - 1, ty + 7, 4, 4);
        ctx.fillStyle = '#ff4d4d'; ctx.fillRect(tx, ty, 2, 6); ctx.fillRect(tx, ty + 8, 2, 2); ctx.restore();
      }
    };
  }

  // ------------------------------------------------------------------ the Pocket DM (js/pocket.js): two seats on the roster, the specials back on its short rest
  var PK = D.pocket;
  if (PK && PK.STOCK) {
    var at = PK.STOCK.map(function (s) { return s.w; }).indexOf('pyro');
    PK.STOCK.splice(at < 0 ? PK.STOCK.length : at, 0, { w: 'denny', lo: 1, mascot: true }, { w: 'beholda', lo: 1, mascot: true }, { w: 'rascal', lo: 1, mascot: true }, { w: 'goose', lo: 1, mascot: true });
  }
  // LOCKED (RULED 10-06 night, Griz: "Easter Egg unlocks. i.e. 'make your own character the first time' = unlock denny ... All locked for now with a flag we can
  // switch so I can stream monster party monster fights with them"; the door "good for testing"): a mascot is off the roster till its egg gives it (the save's
  // `mascots`, { denny: true }: the eggs are to come) -- hidden, not greyed, so the egg is a surprise -- or the page's door `&mascots` opens all four
  MP.door = function () { try { return /[?&]mascots\b/.test(window.location.search || ''); } catch (e) { return false; } };
  MP.unlocked = function (st, w) { return MP.door() || !!(st && st.mascots && st.mascots[w]); };
  MP.unlock = function (st, w) { st.mascots = st.mascots || {}; var was = !!st.mascots[w]; st.mascots[w] = true; return !was; };
  if (PK && PK.entries) {
    var entries0 = PK.entries; PK.entries = function (st) {
      return entries0.apply(this, arguments).filter(function (e) { var s = e.kind === 'stock' && PK.STOCK.filter(function (x) { return x.w === e.w; })[0]; return !(s && s.mascot) || MP.unlocked(st, e.w); });
    };
  }
  if (PK && PK.shortRest) {
    var rest0 = PK.shortRest; PK.shortRest = function (c) {
      var r = rest0.apply(this, arguments);
      if (c && c.cls === 'mpmon') { var pl = MP.poolsAt(c.lvl); if (MP.left(c, 'B') < pl.B || MP.left(c, 'A') < pl.A) r.text += '; the specials back'; MP.refill(c); }
      return r;
    };
  }
})();
