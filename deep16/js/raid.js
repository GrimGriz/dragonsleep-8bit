/* DEEP16 -- THE RAID ON THIRD LAMP (2026-12-23, the road seat on the road to Deepholm's door; cloud-notes/road-to-deepholm/PLAN.md 7, QUEUE item 9).
   The first game's scene (first/js/deep.js S.raid, S.captain, S.leavings), its words by R.say8, on the station's own squares (js/highway3n.js HW.LAMP3); the rest is the seat's, RD.L.
     THE WAY IN   the south hall (js/wordbelow.js WB.HALL): GO IN; CREEP UP FIRST, a Stealth check for the party at the pace of the middle of it, DC 13 (invented.json raid-creep):
                  made, every one of them is caught unaware and loses the first round; NOT YET backs them down the hall
     THE FIGHT    the drow captain, the spell-weaver, and the first RD.WITH of the rest with Brann and Hedda beside the party (six drow and five giant spiders: 5,400 XP x 2.5 = 13,500, the top
                  of HARD for six with the four's lines at 1.4, QUEUE item 19), RD.ALONE without (four and two: 11,750, the same for four). Neither of the two can die in it (`fated`).
                  Left by the south hall, the drow keep the lamp and it is fought again whole
     AFTER IT     raidWon: Brann lights the tower, seen; he and Hedda stay (figures of the station: she keeps the wheel in Geir's place). Alone: the four light it, and Hroar and Sif
                  come up behind them to keep it. The bed, the save and the wheel are HW.lamp3Held's. Geir lies in the barrack end with the knife. The axe is under the drow's leavings
   The runner from the surface and the Skylights are on their own clock (his 12-23 word; QUEUE item 25, js/skycall.js), not this fight's. */
'use strict';
(function () {
  var D = window.D16, DS = window.DS, M = D.mines, HW = D.highway, R = D.roam, T = D.town, WB = HW && HW.WORD, PN = HW && HW.PIN;
  if (!WB || !PN) return;
  var KEY = HW.LAMP3, S3 = HW.STATION3, RD = HW.RAID = { WITH: 11, ALONE: 6, DC: 13, TWO: ['brann', 'hedda'],
    FOES: [['drow', 12, 38], ['spellweaver', 12, 33], ['drowling', 10, 40], ['drowling', 14, 37], ['giantspider', 6, 38], ['drowling', 8, 38], ['giantspider', 17, 36], ['drowling', 6, 34], ['drowling', 18, 38], ['giantspider', 9, 34], ['drowling', 14, 32], ['giantspider', 6, 30], ['giantspider', 17, 30]], // (the grid's `drow` is the first game's drowcaptain, its `drowling` the first game's drow: D.kind8)
    SEATS: { brann: [11, 44], hedda: [12, 44] }, BARS: [[9, 41], [10, 41], [13, 41], [14, 41]], GEIR: [7, 30], LEAVINGS: [10, 32], TOWER: [S3.tower[0], S3.tower[1] + 1] };
  var L = RD.L = { // (the seat's drafts, RULED 09-24 the drafts stand: invented.json hwrd-*-1223)
    again: 'The crates are back across the hall\'s end, and there is a gap in them that was not there before. They know what you sound like now.',
    arriveDark: 'The paving draws in from four carts\' width to two. Past it the rock has been cut square, and in the middle of it, where a tower ought to be burning, there is nothing.',
    notYet: 'You go back down the hall without a light, one hand each on the wall.',
    keepBack: 'Nobody comes after you. They have what they came up for, and they are standing in it.',
    lit3: 'The tower takes. The light goes up it, and out over the cavern, and south down the hall as far as anybody can see, and for a moment nobody in the station says anything at all.',
    late: 'It took him three tries to stand, and he crossed the station with most of his weight on her shoulder. Neither of them is going to mention it.',
    waits: { hroar: ['"They\'ve given us a bunk. I keep getting up to see who\'s on watch."'], sif: ['"Has anybody gone? Is anybody going?"'] },
    told: ['You tell them where he was, and what he was standing in front of, and about the chalk.', '"A tick," says Sif. She laughs, and it goes wrong halfway. "He\'d ticked it."', '"There\'ll want to be somebody up there who knew what he sounded like," says Hroar. "We\'ll go up with the relief."'],
    after: ['"With the relief," says Hroar. "Five days. We\'ve packed."'],
    count: ['Hedda has been along the crates with one finger. She goes along them again.', '"Thirty-six." She looks at the gaps. "He\'d have known which five."'],
    hroar: ['Boots in the south hall, two pair, and a voice calling out a word nobody has told you. Hroar comes into the light first. Sif has a lamp in each hand.', '"We said we\'d be no use," he says. "Then we thought, somebody has to sit in it."'],
    hroarWarden: ['"Thirty-six crates. I count them morning and night. I don\'t know what else to do with it."'], hroarBack: ['"Forty-one crates. I count them morning and night. It comes out the same every time now, and I still do it."'], sif: ['"I walk round the back now. Every hour. There\'s nothing round the back. I go anyway."'],
    geir: 'Geir Silversands is in the barrack end, on his back, in front of the last of the crates. His shield is in two pieces. There is a line of chalk on the stone by his hand: forty-one, and a tick.',
    hedda: ['"Station\'s ours. I sleep when he does, and he doesn\'t." She means Brann, who is reading the wall.'], heddaBack: ['"Forty-one," says Hedda, before you can ask.'],
    brann: ['"The last three are ours." He has his palm flat on the names. "I never knew whose hand it was. It\'s Geir\'s. It\'s the same as the slate. He never said."'],
    empties: 'The season\'s stores, corded and sealed, and pulled about to make a wall of. There are five square marks in the dust with nothing standing on them.',
    slate: 'The seal-ledger. Geir\'s ticks stop in the middle of a line. Under them, in another hand, in letters a good deal bigger than they need to be: OURS.'
  };
  var who = function (f) { return f.raidAlone ? 'alone' : 'two'; }, won = function (f) { return !!(f && f.raidWon); };

  // ---------------------------------------------------------------- the two who walked down with them cannot be lost on the way, nor in it
  RD.set = function (B) { RD.TWO.forEach(function (k) { var u = M.guestUnit(B, k); if (u) { u.fated = true; u.raidUp = true; } }); };
  var setup0 = R.setup;
  R.setup = function (B) { var out = setup0.apply(this, arguments), f = B.roam && B.roam.flags; if (f && f.mustered && !f.raidWon) {
    if (R.def && R.def.key === HW.MOUTH && !f.escortsOut && !f.noEscort && D.solskaft) { f.escortsOut = 1; D.solskaft.escortsIn(B); } // (the muster's screen shut before its end: they come after all, at the road's mouth)
    RD.set(B);
  } return out; };
  var into0 = R.into;
  R.into = function (B) { (B.roam ? B.roam.members : []).forEach(function (u) { if (u.raidUp && u.hp <= 0) { u.raidFell = true; u.hp = 1; u.ko = false; u.dead = false; if (u.src) u.src.ko = false; u.anim = 'idle'; u.animT = B.t; } }); return into0.apply(this, arguments); };

  // ---------------------------------------------------------------- the station by its three states: Geir's, theirs, ours
  var base = HW.FIT[KEY].slice(), alias = function (k, fit) { HW.FIT[k] = fit; ['FACES', 'DRESSED', 'DRESS_MORE'].forEach(function (t) { if (HW[t] && HW[t][KEY]) HW[t][k] = HW[t][KEY]; }); };
  // (theirs, drawn: art-wanted 152, lamp3taken_p1 -- the hall's mouth barred with the stores, a pair of them pulled round to face the wheel, the hearth smothered where it burned, a cot over,
  // the pool pegged under silk, their crossbows racked, a garrison shield in two; three violet beads, the only light they keep; the tower in its silk, def.tower's own sheet)
  var TK = 'lamp3taken_p1'; RD.SILKTOWER = 'lamptower_silk_p1'; RD.COT = [7, 31]; RD.BEADS = [[12, 33], [8, 38], [16, 35]]; RD.TURNED = { store1: 'bar_y', store2: 'bar_y', store5: 'bow_rack' };
  alias('hw_lamp3_taken', base.filter(function (f) { return !f.light && f.id !== 'hearth'; }).map(function (f) { return RD.TURNED[f.id] ? Object.assign({}, f, { k: TK, cells: [RD.TURNED[f.id]] }) : f; })
    .concat(RD.BARS.map(function (q, i) { return { id: 'bar' + i, k: TK, cells: [i === 3 ? 'bar_end' : 'bar_x'], at: q.slice(), stand: 'the barricade' }; }), [{ id: 'hearth', k: TK, cells: ['hearth_out'], at: [5, 28], fps: 3, stand: 'the hearth' },
      { id: 'cotOver', k: TK, cells: ['cot_over'], at: RD.COT.slice() }, { id: 'cover0', k: TK, cells: ['cistern_cover'], at: [17, 28] }, { id: 'cover1', k: TK, cells: ['cistern_cover'], at: [17, 29] }, { id: 'shield', k: TK, cells: ['shield_split'], at: [11, 39], flat: true }],
      RD.BEADS.map(function (q, i) { return { id: 'bead' + i, k: TK, cells: ['bead'], at: q.slice(), fps: 2 }; })));
  // (Geir where he fell, art-wanted 150, hwgeir_p1, and his shield by him till he is carried home)
  RD.geirGone = function () { var B = D.battle; return !B || !(B.units || []).some(function (u) { return u.npc === 'geirDead'; }); };
  alias('hw_lamp3_ours', base.concat([{ id: 'geirShield', k: 'hwline_p1', cells: ['geir_shield'], at: [RD.GEIR[0] + 1, RD.GEIR[1]], off: [-6, 2], flat: true, away: RD.geirGone }, { id: 'leavings', k: 'skcart_p1', cells: ['crate_low'], at: RD.LEAVINGS.slice(), stand: 'the drow\'s leavings' }]));
  RD.arrive0 = HW.ARRIVE[KEY];
  var floorx = HW.FLOORX[KEY];
  HW.FLOORX[KEY] = function (def, flags) {
    floorx.apply(this, arguments); var held = HW.lamp3Held(flags), W3 = HW.LAMPS[3];
    HW.ARRIVE[KEY] = held || won(flags) ? RD.arrive0 : L.arriveDark; // (read just after this, for the hello: no tower burns while they have it)
    if (!held) { def.hwDress = 'hw_lamp3_taken'; def.tower = S3.tower.concat(['dark', RD.SILKTOWER]); def.cots = Object.assign({}, def.cots, { off: [RD.COT.slice()] }); } else if (won(flags)) def.hwDress = 'hw_lamp3_ours';
    W3.warden = !won(flags) ? 'Geir' : flags.raidAlone ? 'Hroar' : 'Hedda'; W3.npc = !won(flags) ? 'geir' : flags.raidAlone ? 'hroarLamp' : 'heddaLamp';
  };
  HW.FOLK3.forEach(function (p) { if (/^(geir|hw3trooper)/.test(p.id)) { var w0 = p.when; p.when = function (f) { return !won(f) && (!w0 || w0(f)); }; } });
  var two = function (f) { return won(f) && !f.raidAlone; }, alone = function (f) { return won(f) && !!f.raidAlone; };
  HW.FOLK3.push({ id: 'heddaLamp', at: [16, 36], dir: 'left', kind: 'trooper', sheet: 'hedda_p1', job: 'Hedda Greyseam', when: two }, { id: 'brannLamp', at: [15, 29], dir: 'up', kind: 'trooper', sheet: 'brann_p1', job: 'Brann Silversands', when: two },
    { id: 'hroarLamp', at: [16, 36], dir: 'left', kind: 'trooper', sheet: 'folkdwarf_survivor_p1', job: 'Hroar, of Third Lamp', when: alone }, { id: 'sifLamp', at: [9, 33], dir: 'up', kind: 'trooper', sheet: 'sif_p1', job: 'Sif, of Third Lamp', when: alone },
    { id: 'geirDead', at: RD.GEIR.slice(), dir: 'left', kind: 'trooper', sheet: 'hwgeir_p1', job: 'Geir Silversands', when: won });
  var mapL = HW.MAPX[KEY];
  HW.MAPX[KEY] = function (cx) {
    mapL.apply(this, arguments); var f = cx.flags || {};
    if (!HW.lamp3Held(f)) { cx.lights.push({ id: 'weaverglow', kind: 'map', x: 12, y: 33, bright: 0, dim: 20, color: 'violet' }); return; }
    if (!won(f)) return;
    for (var i = cx.trig.length - 1; i >= 0; i--) if (cx.trig[i].id === 'hw3Arrive') cx.trig.splice(i, 1);
    cx.trig.forEach(function (t) { if (t.id === 'hw3Slate') t.text = L.slate; if (/^hw3Stores/.test(t.id) && !f.storesBack) t.text = L.empties; });
    cx.trig.push({ id: 'hw3Leavings', rect: RD.LEAVINGS.concat([1, 1]), on: 'use', script: 'hw2:leavings' });
  };
  HW.USE_NAMES.hw3Leavings = 'the drow\'s leavings';
  var arrive0 = HW.arrive3; HW.arrive3 = function* (B) { if (won(B.roam.flags)) return; yield* arrive0.apply(this, arguments); };
  Object.assign(HW.WHO, { heddaLamp: HW.WHO.hedda, brannLamp: HW.WHO.brann, hroarLamp: HW.WHO.hroar, sifLamp: HW.WHO.sif });

  // ---------------------------------------------------------------- THE FIGHT
  RD.last = null; RD.D20 = []; // (a bench pins the dice)
  RD.creep = function (B) { // (the pace of the middle of the party: of the four's rolls, the second lowest)
    var rs = (B.roam.members || []).filter(function (u) { return u.src && !u.src.guest && u.hp > 0; }).map(function (u) { var d = RD.D20.length ? RD.D20.shift() : D.roll('1d20').total; return { n: u.name, d: d, v: d + DS.R.skill(u.src, 'Stealth', 'dex') }; }).sort(function (a, b) { return a.v - b.v; });
    var mid = rs[Math.floor((rs.length - 1) / 2)] || { v: 0 }; if (D.house && D.house.trail) D.house.trail('check', 'THIRD LAMP, CREEPING UP: ' + rs.map(function (r) { return r.n + ' ' + r.v; }).join(', ') + '; the middle ' + mid.v + ' vs ' + RD.DC);
    return { ok: mid.v >= RD.DC, mid: mid, all: rs };
  };
  HW.raid = function* (B) {
    var R0 = B.roam, f = R0.flags, Gu = D.gulch; if (HW.lamp3Held(f)) return;
    if (f.raidFought) { yield* HW.raidAfter(B); return; }
    R0.path = null; R0.token.anim = 'idle'; R0.token.animT = B.t; D.sfx('popup');
    var first = !f.raidSeen, br = M.hasGuest(B, 'brann'), he = M.hasGuest(B, 'hedda'), crept = null; f.raidSeen = 1;
    var r = yield* HW.scene(B, { name: 'Third Lamp', what: 'in the south hall', look: [12, 40], cast: RD.FOES.slice(0, 2 + (br || he ? RD.WITH : RD.ALONE)) }, function* (sc, res) {
      if (first) { yield sc.narr([].concat(R.say8('deep.raidSee'))); if (br) yield sc.by(HW.WHO.brann, [R.say8('deep.raidBrann')], 'fierce'); if (he) yield sc.by(HW.WHO.hedda, [R.say8('deep.raidHedda')], 'command'); }
      else yield sc.narr([L.again]);
      var ask = [R.say8('deep.raidAsk')], opts = f.raidHeard ? ['GO IN', 'NOT YET'] : ['GO IN', 'CREEP UP FIRST', 'NOT YET']; res.a = he ? yield sc.askBy(HW.WHO.hedda, ask, opts, 'watchful') : yield sc.ask(ask, opts); if (f.raidHeard && res.a === 1) res.a = 2; // (creeping is one try: heard once, or fought once, they listen)
      if (res.a === 1) { crept = RD.creep(B); yield sc.narr([R.say8(crept.ok ? 'deep.raidCrept' : 'deep.raidSpotted')]); }
      if (res.a === 2) yield sc.narr([L.notYet]);
    });
    if (r.a !== 0 && r.a !== 1) { yield* M.go(B, KEY, [11, 51], [0, 1], [], null, { quiet: true }); return; }
    f.raidHeard = 1; RD.set(B); var spec = RD.FOES.slice(0, 2 + (br || he ? RD.WITH : RD.ALONE));
    var set = RD.last = { list: spec.map(function (q) { return q[0]; }), at: RD.FOES[0].slice(1), how: 'in the station', flag: 'raidFought', trig: ['hw3Raid'], music: 'thirdlamp', line: R.say8('deep.raidIntro'), crept: crept, with: br || he,
      place: function (B2, placed) { if (Gu && Gu.placeOn) Gu.placeOn(B2, placed, spec, 3); if (crept && crept.ok) placed.forEach(function (u) { u.conds = u.conds || {}; u.conds.surprised = true; }); set.placed = placed.map(function (u) { return u.kind + '@' + u.x + ',' + u.y; }); },
      onSpill: function (B2) { B2.edgeFoes = true; RD.TWO.forEach(function (k) { var u = M.guestUnit(B2, k), q = RD.SEATS[k]; if (!u || !D.grid.canStand(u, q[0], q[1])) return; u.x = q[0]; u.y = q[1]; u.tween = null; u.facing = D.spr.facingFor(0, -1); }); D.grid.setup(B2.map, B2.units); B2.cache = null; } };
    yield* M.inPlace(B, 'hwraid', set);
    if (R0.mode === 'over') return;
    if (!f.raidFought) { R.dropGroups(B); B.card(R.wrap([L.keepBack]), 360); yield 60; yield* M.go(B, KEY, [11, 51], [0, 1], [], null, { quiet: true }); return; }
    yield* HW.raidAfter(B);
  };
  HW.SCRIPTS2['hw2:raid'] = function* (B) { yield* HW.raid(B); };
  // the lamp lit, seen: whoever lights it walks to the tower's foot; the floor laid again with the light up
  HW.raidAfter = function* (B) {
    var f = B.roam.flags, t = B.roam.token, br = M.guestUnit(B, 'brann'), he = M.guestUnit(B, 'hedda'), both = !!(br || he), sq = R.flood(t, [t.x, t.y], 400);
    yield* HW.scene(B, { name: 'Third Lamp', what: 'in the dark' }, function* (sc) { yield sc.narr([R.say8('deep.raidWon')]); });
    RD.late = !!(br && he && br.raidFell && he.raidFell);
    if (br && sq[RD.TOWER.join()] != null) { br.hwFig = true; HW.figOut(B, br, HW.leadSq ? HW.leadSq(B, br, 0) : [t.x, t.y]); RD.walked = yield* HW.figWalk(B, br, RD.TOWER); br.facing = D.spr.facingFor(0, -1); yield 30; }
    else if (!both && sq[RD.TOWER.join()] != null) { var p = R.walkRoute(t, RD.TOWER) || []; for (var i = 0; i < p.length; i++) yield* R.step(B, t, p[i]); t.anim = 'idle'; RD.walked = p.length; }
    f.raidWon = 1; f.lamp3 = 1; f.lamp3Met = 1; delete f.escortsOut; if (!both) f.raidAlone = 1; D.sfx('magic');
    if (br) HW.figIn(B, br); RD.TWO.forEach(function (k) { M.guestOut(B, k); });
    if (B.roam.hour == null) B.roam.hour = M.hourNow(R.q, B);
    B.roam.raidLit = both ? 'two' : 'alone'; var tk = B.roam.token, gen = M.go(B, KEY, [tk.x, tk.y], [0, -1], [], null, { quiet: true }); yield* gen;
    HW.onLaid(B, function (nb) { nb.roam.raidLit = both ? 'two' : 'alone'; });
  };
  // (what is said under the light: the new floor's own first words, asked for by its first step or by a word with any of them)
  RD.said = function* (B) {
    var how = B.roam.raidLit; if (!how) return false; B.roam.raidLit = null; B.roam.path = null; B.roam.flags.raidSaid = 1;
    yield* HW.scene(B, { name: 'Third Lamp', what: 'lit', look: RD.TOWER }, function* (sc) {
      yield sc.narr([R.say8(how === 'two' ? 'deep.lamp3Lit' : 'deep.lamp3LitAlone'), L.lit3]);
      if (how === 'two') { if (RD.late) yield sc.narr([L.late]); yield sc.narr([L.count[0]]); yield sc.by(HW.WHO.hedda, [L.count[1]], 'grim'); yield sc.by(HW.WHO.hedda, [].concat(R.say8('deep.escortsStay')), 'command'); }
      else { yield sc.narr([L.hroar[0]]); yield sc.by(HW.WHO.hroar, [L.hroar[1]], 'survivor'); }
    });
    return true;
  };
  var arr0 = R.arrive;
  R.arrive = function* (B) { if (B.roam && B.roam.raidLit && R.def && R.def.key === KEY) { yield* RD.said(B); return 'word'; } return yield* arr0.apply(this, arguments); };

  // Hroar and Sif in the east barracks behind the falls, from the word they brought; told how Geir was found, once he has been
  var PT = HW.PETITION, SK = D.solskaft, bunk = function (f) { return !!(f && f.wordBelow && !f.raidAlone); };
  PT.PALLETS.hroarBunk = [26, 14]; PT.PALLETS.sifBunk = [26, 16];
  ['hroar', 'sif'].forEach(function (k) { PT.FOLK[k + 'Bunk'] = { key: SK.GARRISON, dir: 'left', sheet: k === 'sif' ? 'sif_p1' : 'folkdwarf_survivor_p1', job: HW.WHO[k].name, when: bunk }; });
  RD.tell = function* (B, k) {
    var f = B.roam.flags, news = won(f) && f.knifeTaken && !f.geirTold;
    yield* HW.scene(B, { name: HW.WHO[k].name, what: 'in the east barracks' }, function* (sc) {
      if (news) { yield sc.narr([L.told[0]]); yield sc.by(HW.WHO.sif, [L.told[1]], 'laugh'); yield sc.by(HW.WHO.hroar, [L.told[2]], 'survivor'); f.geirTold = 1; return; }
      if (f.geirTold) yield sc.by(HW.WHO.hroar, L.after, 'survivor'); else yield sc.by(HW.WHO[k], L.waits[k], HW.WHO[k].row);
    });
  };
  // ---------------------------------------------------------------- the people of it after
  var people0 = T.people;
  T.people = function (B) { people0.apply(this, arguments); if (!R.def || R.def.key !== KEY) return; B.units.forEach(function (u) { if (u.npc === 'geirDead') { u.anim = 'prone'; u.holdFacing = true; u.bystander = true; u.noArea = true; u.onCounter = true; } }); };
  RD.body = function* (B) {
    var f = B.roam.flags, first = !f.knifeTaken;
    yield* HW.scene(B, { name: 'Geir Silversands', what: 'in the barrack end' }, function* (sc) {
      if (!first) { yield sc.narr([R.say8('deep.captainRest')]); return; }
      yield sc.narr([L.geir]); yield sc.narr([].concat(R.say8('deep.captainSee'))); if (!f.raidAlone) yield sc.by(HW.WHO.hedda, [R.say8('deep.heddaKnife')], 'guarded');
      f.knifeTaken = 1; R.give(B, 'greyseamknife', 1, 'Geir\'s belt'); D.sfx('chest'); yield sc.narr(['{y}' + DS.DATA.items.greyseamknife.name + '{/} to the pack.']);
    });
  };
  HW.SCRIPTS2['hw2:leavings'] = function* (B) {
    var f = B.roam.flags; D.sfx('popup'); if (f.axeGiven || f.axeKept) { B.card(R.wrap([R.say8('deep.leavingsDone')]), 260); yield 20; return; }
    var there = !f.raidAlone, r = yield* HW.scene(B, { name: 'Third Lamp', what: 'the drow\'s leavings' }, function* (sc, res) {
      yield sc.narr([R.say8('deep.leavings')]); if (!there) { res.a = 1; } else res.a = yield sc.ask([R.say8('deep.axeAsk')], ['GIVE IT TO BRANN', 'KEEP IT']);
      if (res.a === 0) yield sc.by(HW.WHO.brann, [].concat(R.say8('deep.axeGiven')), 'moved'); else if (there) yield sc.narr([R.say8('deep.axeKept')]);
    });
    if (r.a === 0) { f.axeGiven = 1; D.sfx('confirm'); return; }
    f.axeKept = 1; R.give(B, 'fatheraxe', 1, 'the drow\'s leavings'); D.sfx('chest'); B.card(R.wrap(['{y}' + DS.DATA.items.fatheraxe.name + '{/} to the pack.']), 260); yield 20;
  };
  var fire0 = T.fire;
  T.fire = function* (B, trig) {
    var id = R.def && R.def.key === KEY && trig && trig.town === 'talk' ? trig.npc : null, f = B.roam && B.roam.flags;
    if (trig && trig.town === 'talk' && /^(hroar|sif)Bunk$/.test(trig.npc || '')) { yield* RD.tell(B, trig.npc.replace('Bunk', '')); return; }
    if (id && B.roam.raidLit) { yield* RD.said(B); return; }
    if (id === 'geirDead') { yield* RD.body(B); return; }
    if (!/^(hedda|brann|hroar|sif)Lamp$/.test(id || '')) { yield* fire0.apply(this, arguments); return; }
    var u = B.units.filter(function (x) { return x.npc === id; })[0], t = B.roam.token; if (u) u.facing = D.spr.facingFor(t.x - u.x, t.y - u.y);
    if ((id === 'heddaLamp' || id === 'hroarLamp') && HW.WAR && HW.WAR.storesDue && HW.WAR.storesDue(f)) { yield* HW.WAR.tellHedda(B, id); return; } // (the five crates found: js/warway.js)
    var warden = id === 'heddaLamp' || id === 'hroarLamp', spin = warden && HW.wardenSpinDue(f, 3), nod = warden && HW.wardenNodDue(f, 3), W = HW.WHO[id];
    var ws = id === 'heddaLamp' ? (f.storesBack ? L.heddaBack : L.hedda) : id === 'brannLamp' ? (f.axeGiven ? [].concat(R.say8('deep.brannAfter')) : L.brann) : id === 'hroarLamp' ? (f.storesBack ? L.hroarBack : L.hroarWarden) : L.sif;
    var r = yield* HW.scene(B, { name: W.name, what: 'at Third Lamp' }, function* (sc, res) { yield sc.by(W, ws, W.row || (id === 'brannLamp' ? 'attentive' : 'guarded')); if (spin) res.to = yield* HW.wardenAsk(sc, W, B, 3); else if (nod) yield sc.by(W, [HW.WARDEN_SPIN.nod], W.row || 'attentive'); });
    if (r && r.to) yield* HW.wardenSpin(B, 3, r.to);
  };
})();
