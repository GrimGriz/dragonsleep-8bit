/* DEEP16 -- THE NORTH CUT: Halldor Silversands, pinned (2026-12-23, a builder seat on the road to Deepholm's door; cloud-notes/road-to-deepholm/PLAN.md 2, QUEUE item 5).
     hw_pinned    up the north cut off hw_ncut (js/highway3n.js N3.TURN): a climb, the cavern of the grid's own `cut` map (data/maps.js), and at its back a neck of rock with a
                  wall of crates across it. Halldor stands in the wall's one gap; two of his behind him on their feet, one more by the two who are lying down
   His rulings: the north cut is PAST Second Lamp (10-14); "You arrive with king, they tell you about pinned - rescue, lantern out wounded - wounded tell about Brood mother, pyro has
   'just the thing' in Solskaft" (10-14, 15:22); no free ride by the wheels (10-14). The first game's scene (first/js/deep.js S.pinned, its words by R.say8), and what is this file's:
     THE FIGHT, on the floor: seven phase spiders when the king is with them, five when the four came without him; Halldor at a third of his hit points and two troopers beside the
     party either way (guests in the token for the fight). SIZED by the DMG for all who stand in it: seven are 4,900 XP x 2 = 9,800, HARD for the four and the king held back at 7, Halldor at 6 and
     two at 4 (7,400 to 10,900); five are 3,500 x 2 = 7,000, HARD without him (6,300 to 9,200). The first game's five and three were MEDIUM here, and dev/pinned-probe.py had them won 40 of 40 with
     nine tenths of the party's hit points left. None of the garrison can die in it (`fated`: down at 0, up or carried after). Left by the cut's south end, the spiders keep to the
     cavern and the garrison is where it was: it is fought again from the start.
     THE WAY HOME: the relief column goes in past them at the cut's mouth; the march is one card, five hours, to Second Lamp's north end; in its bay the wheel is spun for the wounded and
     Halldor and the king go up with them. THE KING'S WALK WITH THE PARTY ENDS THERE. The party may go up in that one crossing, or stay; a crossing after it costs what it costs.
     He will not walk north past the cut while his captain is in it.
   For QUEUE item 6: captainHome is set at Second Lamp's wheel; pyroTrusts, what he has for the brood, and deep.homeCome / halldorHome wait in Solskaft, unsaid. captainTended says how.
   For item 7: the neck goes on from PN.NECK, two squares wide; till then it turns the party back (deep.neckNow, neckLater). */
'use strict';
(function () {
  var D = window.D16, DS = window.DS, M = D.mines, HW = D.highway, R = D.roam, T = D.town;
  if (!HW || !M || !R || !T || !HW.N3 || !HW.LAMP3) return;
  var N3 = HW.N3, PN = HW.PIN = { KEY: 'hw_pinned', HOURS: 0.5, HOME: 5,
    GAP: [10, 12], NECK: [10, 5, 2, 1],         // (the one gap in the crates; where the neck turns them back)
    LINE: [1, 19, 13, 1],                       // (across the cavern: a step on it and they are seen)
    SEATS: { halldor: [10, 13], hwpinA: [9, 13], hwpinB: [12, 13] }, // (the three who come out over the crates)
    FOES: [['phasespider', 6, 14], ['phasespider', 12, 15], ['phasespider', 2, 17], ['phasespider', 11, 20], ['phasespider', 3, 20], ['phasespider', 9, 15], ['phasespider', 5, 18]], ALONE: 7, // (with the king all seven, without him the first five)
    minGap: 3,
    LAMP: [13, 11], COLUMN: 7 };
  var L = HW.LINESP = { // (the seat's drafts, RULED 09-24 the drafts stand: invented.json hwp-*-1223)
    up: 'You leave the paving. The cut climbs and narrows, and nobody has smoothed any of it.',
    down: 'Half an hour back down the cut, to where the paving is.',
    arrive: 'Half an hour up, the walls start to draw back from your light. There is another light ahead, low down, behind something.',
    hello: 'The cut climbs on north. The light up there isn\'t yours.',
    helloAfter: 'The cavern at the top of the north cut, and the neck of rock at its back.',
    refuse: ['Pyro has stopped where the cut goes in. He has not raised his voice.', '"That\'s my captain up there. You can have the rest of my road when he\'s off it."'],
    litters: '"North, with two on their backs? No. Home first."',
    alone1: '"Halldor Silversands. You\'re not relief. You\'re not even dwarves. I\'ll take you."',
    again: ['The crates are where they were. So are the dwarves behind them, and Halldor is still on his feet.', '"They went back in when you did. They\'re patient. Stand closer this time."'],
    keepBack: 'The dark behind you stays dark. They don\'t come after you: it is the neck they want, and Halldor is still standing in it.',
    down1: 'Halldor went down against the crates. Two of his have him up again before anybody thinks to ask.',
    bound: 'He has it strapped tight already, with a harness off a pack, and he is not asking.',
    homeAlone: '"Down to Second Lamp, then. The two who can\'t walk ride on the others\' backs. I\'ll walk behind you, where nobody has to watch me do it."',
    sgtAlone: '"Thyra gave you a day. Then she gave us the road. We go down."',
    column: 'They go in past you two by two, each one touching the captain\'s shoulder on the way, and the cut takes their lamps one after another.',
    march: 'Five hours, south, at the pace of the slowest. Nobody hurries them. Somebody at the back starts a count of the seals out loud, and the two being carried put it right when it is wrong.',
    bayThyra: '"Six went up." Thyra Silversands counts them in under the lamp, touching each one on the arm, and gets to six. "Six. Put them on the wheel."',
    wheelKing: 'The wheel in the floor wakes before anybody has touched it. Pyro steps up off it with a mace in each hand, looks at the litters, and puts the maces away.',
    wheelKing2: '"I was at the wrong lamp." He says it to Halldor. "I\'ll not be again."',
    mother: ['One of the two on the litters has hold of Lymen\'s sleeve. Lymen lets him.', '"There\'s a big one. We never saw it. We heard it turn over, back in there, and all the little ones went quiet."'],
    just: ['"A mother to them." The king is a moment about it. "I know what that is, then, and I\'ve just the thing for it. In a chest in Sólskaft that I\'ve told Ingrith is empty."', '"This is as far as I walk with you. You did it well enough. Come up to Sólskaft when you\'re ready, and I\'ll put it in your hands."'],
    askGo: '"Thyra\'s spinning it for these. It comes up in my treasury, which will be the most that room has held in seventy years. There\'s space on it for four more, this once. Coming up?"',
    go: 'A strongroom, swept and bare, and the door of it standing open on a throne. Two of the garrison come in at a run and take the wounded between them. Halldor walks out on his own and is told to lie down. "Vault doors," the king says to you, over his shoulder. "When you\'ve got your stomachs back."', // (Sólskaft's treasury, RULED 12-23: js/skwheel.js; it was First Lamp and a cart)
    stay: 'The bay is quiet after the wheel. Thyra takes a cloth and wipes the chalk off it, slowly, all the way round.',
    cartAfter: 'The garrison\'s cart is back on its wheels and drawn in against the wall, its load roped. A chalk mark on the tailboard: HELD.',
    bootsAfter: 'Boot-marks, nailed, a great many now: in, and out, and in again. These ones are in step.',
    cartDown: 'A hand cart loaded for the down-haul and roped, its shafts toward Third Lamp. The crew that would draw it is home in bed on the king\'s orders.',
    sgt: ['"We hold the neck. We don\'t chase anything into a wall."', '"There\'s more of them in there. There\'s something in there. It knows we\'re here, and it hasn\'t come, and I don\'t care for that."'],
    rel1: ['"I put my hand on the rock every hour. If it\'s warm I\'m to shout."'],
    rel2: ['"Captain Halldor stood in that gap two days. I\'ve stood in it since breakfast, and I\'d like to sit down."']
  };
  // the floor, 24 x 36: the neck (2 wide, y 2-7), the place behind the crates (y 8-11), the crate wall y 12, the cavern y 13-22: the `cut` map's, its east side drawn in under the neck so that no wall of it stands between the eye and the crates; the climb y 23-35
  HW.ROWS[PN.KEY] = [
    '########################', '########################', '##########..############', '##########..############', '##########..############', '##########..############', '##########..############', '#########...############',
    '#########....###########', '########......##########', '########......##########', '########......##########', '#########k.kk.##########',
    '########......##########', '#####.........##########', '###.....P.....##########', '##............##########', '#......rr.....##########', '#......rr.....##########', '##............##########', '###..P........##########', '####..........##########', '######........##########',
    '#########....###########', '#########....###########', '#########.....##########', '##########....##########', '##########....##########', '##########r...##########', '###########...##########', '###########....#########', '###########....#########', '##########....##########', '##########...###########', '##########...###########', '##########...###########'
  ];
  var here = function () { return !!(R.def && R.def.key === PN.KEY); };
  var due = HW.escortDue = function (f) { return !!(f && f.captainFound && !f.captainHome); }; // (Halldor out of the cut and not home yet)

  // ---------------------------------------------------------------- the tables (as js/highway3n.js does it)
  HW.ROADS.push(PN.KEY); HW.LEADS.push('halldor'); // (walking with them, he is seen behind the party as the king is: js/highway.js HW.leadProp)
  HW.HELLOS[PN.KEY] = L.hello; HW.ARRIVE[PN.KEY] = L.arrive;
  // (art-wanted 144, drawn: hwncut_p1, tools/hwncut-sheet.py; the last crate stands on open floor, stood on by nothing: a rock beside a crate square is drawn as a far wall, whole, and hid the wounded)
  HW.FIT[PN.KEY] = [[9, 12, 'wall_middle'], [11, 12, 'wall_left'], [12, 12, 'wall_middle'], [13, 12, 'wall_right']].map(function (q, i) { return { id: 'wall' + i, k: 'hwncut_p1', cells: [q[2]], at: [q[0], q[1]], stand: i === 3 ? 'the crate wall' : undefined }; })
    .concat([{ id: 'lamp', k: 'hwncut_p1', cells: ['lamp_01', 'lamp_02', 'lamp_03', 'lamp_04'], fps: 5, at: PN.LAMP, stand: 'a garrison lamp' }]);
  HW.DRESS_MORE[PN.KEY] = HW.DRESS_MORE.hw_pinned_wall = ['hwncut_p1'];
  var WHO = HW.WHO;
  WHO.halldor = { name: 'Halldor Silversands', sheet: 'pt_halldor', side: 'right' };
  WHO.hwsgt = { name: 'The drill-sergeant', sheet: 'pt_dwarf', side: 'right', row: 'sergeant' };
  WHO.hwhurt = { name: 'A trooper on a litter', sheet: 'pt_dwarf', side: 'right', row: 'trooper' };
  WHO.hwrel1 = WHO.hwrel2 = { name: 'A trooper of the relief', sheet: 'pt_dwarf', side: 'right', row: 'trooper' };
  var pinned = function (f) { return !f.captainFound; }, held = function (f) { return !!f.captainHome; };
  PN.FOLK = [ // (`down`: lying, and the row of the sheet: hwhurt_p1's `idle` awake on his back, `resting` on his side)
    { id: 'halldorPin', at: PN.GAP, dir: 'down', sheet: 'halldor_p2', job: 'Halldor Silversands', when: pinned },
    { id: 'pinA', at: [8, 11], dir: 'down', sheet: 'trooper_p2', job: 'A trooper of the garrison', when: pinned }, { id: 'pinB', at: [12, 11], dir: 'down', sheet: 'trooper_p2', job: 'A trooper of the garrison', when: pinned },
    { id: 'pinC', at: [10, 10], dir: 'up', sheet: 'trooper_p2', job: 'A trooper of the garrison', when: pinned },
    { id: 'pinD', at: [9, 9], dir: 'down', sheet: 'hwhurt_p1', job: 'A trooper, hurt', down: 'idle', when: pinned }, { id: 'pinE', at: [11, 9], dir: 'down', sheet: 'hwhurt_p1', job: 'A trooper, hurt', down: 'resting', when: pinned },
    { id: 'hwsgt', at: [12, 14], dir: 'down', sheet: 'drillsergeant_p1', job: 'The drill-sergeant', words: L.sgt, when: held },
    { id: 'hwrel1', at: [8, 14], dir: 'left', sheet: 'trooper_p1', job: 'A trooper of the relief', words: L.rel1, when: held }, { id: 'hwrel2', at: [11, 11], dir: 'up', sheet: 'trooper_p1', job: 'A trooper of the relief', words: L.rel2, when: held }
  ];
  var folkOf = function (id) { return PN.FOLK.filter(function (p) { return p.id === id; })[0] || null; };
  HW.FLOORX[PN.KEY] = function (def, flags) {
    def.rubble = true; def.hwDress = PN.KEY; HW.HELLOS[PN.KEY] = flags.captainFound ? L.helloAfter : L.hello; // (the hello is read just after this: js/highway.js M.floor)
    (def.people || []).forEach(function (p) { if (folkOf(p.id)) p.kind = 'trooper'; });
  };
  HW.MAPX[PN.KEY] = function (cx) {
    cx.trig.push({ id: 'hwPinned', rect: PN.LINE.slice(), on: 'step', script: 'hw2:pinned', cond: '!flag:captainFound' });
    cx.trig.push({ id: 'hwNeck', rect: PN.NECK.slice(), on: 'step', script: 'hw2:neck' });
    [[9, 12, 1, 1], [11, 12, 3, 1]].forEach(function (r, i) { cx.trig.push({ id: 'hwCrates' + i, rect: r, on: 'use', script: 'hw:sign', text: ((((DS.DATA.maps || {}).pinned || {}).signs || [])[0] || {}).text || '' }); });
    cx.lights.push({ id: 'pinlamp', kind: 'map', x: PN.LAMP[0], y: PN.LAMP[1], bright: 20, dim: 20, color: 'fire', flame: true });
    cx.npcs = PN.FOLK.filter(function (p) { return p.when(cx.flags); }).map(function (p) { return { id: p.id, x: p.at[0], y: p.at[1], look: p.id, dir: p.dir }; });
  };
  HW.USE_NAMES.hwCrates0 = HW.USE_NAMES.hwCrates1 = 'the crate wall';
  HW.WHEREX[PN.KEY] = function (t) { return t.y <= 7 ? 'the neck' : t.y <= 12 ? 'behind the crates' : t.y <= 22 ? 'the cavern at the top of the cut' : 'the north cut'; };
  M.FLOORS[PN.KEY] = { src: PN.KEY, own: true, map: HW.map(PN.KEY), door: PN.KEY, place: 'The North Cut', sub: 'off the king\'s road', save: false, clock: true, iso: true,
    rate: { squaresPerHour: 500, fightHours: 0.25 }, phase: function () { return 'dark'; }, phaseLine: function () { return ''; }, gates: { south: [11, 34, [0, -1]] } };
  HW.NEXT[PN.KEY] = { south: { key: N3.NCUT, at: [27, 14, [0, 1]], hours: PN.HOURS, lines: [L.down] }, north: null };
  // the cut's turn on hw_ncut goes on up now
  HW.SCRIPTS2['hw2:ncutTurn'] = function* (B) { yield* M.pass(B, PN.HOURS); yield* M.go(B, PN.KEY, [11, 34], [0, -1], [L.up]); };

  // ---------------------------------------------------------------- the people: their figures, the two lying down; the relief's words
  var peopleP = T.people, fireP = T.fire;
  T.people = function (B) {
    peopleP.apply(this, arguments); if (!here()) return; var want = [];
    B.units.forEach(function (u) { var f = typeof u.npc === 'string' && folkOf(u.npc); if (!f) return; u.sheet = f.sheet; u.name = f.job; u.bystander = true; u.noArea = true; u.onCounter = true; /* (no bar over someone nobody can strike) */ if (f.down) { u.anim = f.down; u.holdFacing = true; } want.push(f.sheet); });
    if (want.length && D.spr && D.spr.prefetch) D.spr.prefetch(want.concat(['phasespider_p1']));
  };
  T.fire = function* (B, trig) {
    if (trig.town === 'talk' && trig.npc === 'thyra' && R.def && R.def.key === HW.LAMP2 && due(B.roam.flags)) { yield* HW.bringHome(B); return; }
    var f = here() && trig.town === 'talk' ? folkOf(trig.npc) : null; if (!f) { yield* fireP.apply(this, arguments); return; }
    if (!f.words) { yield* HW.pinned(B); return; } // (a word to any of the six is the same as walking in to them)
    var u = B.units.filter(function (x) { return x.npc === trig.npc; })[0], t = B.roam.token, who = WHO[trig.npc]; if (u) u.facing = D.spr.facingFor(t.x - u.x, t.y - u.y);
    yield* HW.scene(B, { name: who.name, what: 'holding the neck' }, function* (sc) { yield sc.by(who, f.words, who.row); });
  };

  // ---------------------------------------------------------------- THE FIGHT
  PN.last = null; // (what the last one was: the bench reads it)
  var clearNpc = function (B, ids) { B.units = B.units.filter(function (u) { return ids.indexOf(u.npc) < 0; }); D.grid.setup(B.map, B.units); B.cache = null; };
  PN.guestsIn = function (B) { // (Halldor at a third of himself, who will not sit out, and the two of his on their feet: SV.guest, the first game's EV.guestSheet)
    var SV = D.save, h = SV.guest('halldor'); h.wounded = true; h.hp = Math.max(1, Math.round(h.maxhp / 3));
    var us = [M.guestIn(B, 'halldor', h)].concat(['hwpinA', 'hwpinB'].map(function (k) { var s = SV.guest('trooper'); s.key = k; return M.guestIn(B, k, s); }));
    us.forEach(function (u, i) { if (!u) return; u.fated = true; if (i) u.sheet = 'trooper_p2'; });
    return us;
  };
  PN.guestsOut = function (B, all) { ['hwpinA', 'hwpinB'].concat(all ? ['halldor'] : []).forEach(function (k) { M.guestOut(B, k); }); };
  var relay = function* (B, at) { // (the floor laid again as the flags now have it, the party where it stands)
    var t = B.roam.token, q = at || [t.x, t.y]; if (B.roam.hour == null) B.roam.hour = M.hourNow(R.q, B); yield* M.go(B, PN.KEY, q, B.roam.fw ? B.roam.fw.slice() : [0, -1], [], null, { quiet: true });
  };
  HW.pinned = function* (B) {
    var R0 = B.roam, f = R0.flags, Gu = D.gulch, king = HW.kingWalks(B); if (f.captainFound) return;
    if (f.pinnedWon) { yield* HW.pinnedAfter(B); return; }
    R0.path = null; R0.token.anim = 'idle'; R0.token.animT = B.t; D.sfx('popup');
    var first = !f.pinnedSeen; f.pinnedSeen = 1; f.heardPinned = 1;
    yield* HW.scene(B, { name: 'Halldor Silversands', what: 'at the neck', look: PN.GAP, fight: true }, function* (sc) {
      if (first) {
        yield sc.narr([].concat(R.say8('deep.pinnedSee'))); var h1 = [].concat(R.say8('deep.halldor1'));
        yield sc.by(WHO.halldor, [king ? h1[0] : L.alone1], 'wounded'); yield sc.by(WHO.halldor, h1.slice(1), 'hushed');
        if (king) yield sc.by(WHO.pyro, [R.say8('deep.pyroHalldor')], 'grave');
      } else { yield sc.narr([L.again[0]]); yield sc.by(WHO.halldor, [L.again[1]], 'grim'); }
      yield sc.narr([R.say8('deep.spidersCome')]);
    });
    clearNpc(B, ['halldorPin', 'pinA', 'pinB']); PN.guestsIn(B);
    var spec = PN.FOES.slice(0, king ? PN.FOES.length : PN.ALONE);
    var set = PN.last = { king: king, list: spec.map(function (q) { return q[0]; }), at: PN.FOES[0].slice(1), how: 'out of the walls', flag: 'pinnedWon', trig: ['hwPinned'], music: 'thinwalls', line: R.say8('deep.spidersIntro'),
      place: function (B2, placed) { if (Gu && Gu.placeOn) Gu.placeOn(B2, placed, spec, PN.minGap); placed.forEach(function (u) { u.ethereal = true; }); set.placed = placed.map(function (u) { return u.kind + '@' + u.x + ',' + u.y; }); }, // (in the rock till they step out of it: js/ai.js spider)
      onSpill: function (B2) { // (the garrison's three on their own side of the cavern, not round the party)
        Object.keys(PN.SEATS).forEach(function (k) { var u = M.guestUnit(B2, k), q = PN.SEATS[k]; if (!u) return; u.x = q[0]; u.y = q[1]; u.tween = null; u.facing = D.spr.facingFor(0, 1); }); D.grid.setup(B2.map, B2.units); B2.cache = null;
      } };
    yield* M.inPlace(B, 'hwpinned', set);
    if (D.top && B.roam.mode === 'over') return; // (lost: the floor's own end)
    if (!f.pinnedWon) { // (got away: the spiders keep to the cavern)
      PN.guestsOut(B, true); R.dropGroups(B); B.card(R.wrap([L.keepBack]), 360); yield 60; yield* relay(B, [11, 33]); return;
    }
    yield* HW.pinnedAfter(B);
  };
  // his leg: a healer's kit, ten of Lymen's pool, or he walks on it
  PN.tendOpts = function (B) {
    var kit = (B.inv || []).filter(function (s) { return s.id === 'kit' && s.n > 0; })[0], ly = (B.roam.members || []).filter(function (u) { return u.src && u.src.id === 'lymen' && u.hp > 0 && u.feats && (u.feats.lay || 0) >= 10; })[0];
    return { kit: kit, ly: ly, opts: (kit ? [['TEND HIM (HEALER\'S KIT)', 'kit']] : []).concat(ly ? [['LAY ON HANDS (LYMEN, 10)', 'lay']] : []) };
  };
  HW.pinnedAfter = function* (B) {
    var R0 = B.roam, f = R0.flags, king = HW.kingWalks(B), h = M.guestUnit(B, 'halldor'), fell = !!h && h.hp <= 0, td = PN.tendOpts(B);
    PN.guestsOut(B);
    if (h && fell) { h.hp = 1; h.ko = false; h.dead = false; h.anim = 'idle'; h.animT = B.t; }
    if (h) { delete h.fated; if (h.src) h.src.ko = false; }
    f.captainFound = 1;
    yield* HW.scene(B, { name: 'Halldor Silversands', what: 'at the neck' }, function* (sc) {
      if (fell) yield sc.narr([L.down1]);
      yield sc.narr([R.say8('deep.spidersGone')]); yield sc.by(WHO.halldor, [].concat(R.say8('deep.halldor2')), 'wounded');
      yield sc.narr([R.say8('deep.halldorTend')]);
      var c = 'walk';
      if (td.opts.length) { var o = td.opts.concat([['LET HIM WALK', 'walk']]), a = yield sc.askBy(WHO.halldor, ['"It\'ll carry me."'], o.map(function (q) { return q[0]; }), 'grim'); c = (o[a] || o[o.length - 1])[1]; }
      else yield sc.narr([L.bound]);
      if (c === 'kit') { td.kit.n--; if (td.kit.n <= 0) B.inv.splice(B.inv.indexOf(td.kit), 1); }
      if (c === 'lay') { td.ly.feats.lay -= 10; if (td.ly.src.feats) td.ly.src.feats.lay = td.ly.feats.lay; }
      if (c === 'walk') yield sc.by(WHO.halldor, [R.say8('deep.halldorWalks')], 'grim');
      else {
        f.captainTended = c; D.sfx('heal'); if (h) { h.src.wounded = false; h.hp = Math.max(h.hp, Math.round(h.maxhp * 2 / 3)); }
        yield sc.narr([R.say8(c === 'kit' ? 'deep.halldorKit' : 'deep.halldorLay')]);
      }
      if (king) yield sc.by(WHO.pyro, [R.say8('deep.escortBegins')], 'attentive'); else yield sc.by(WHO.halldor, [L.homeAlone], 'grim');
    });
    yield* relay(B);
  };
  HW.SCRIPTS2['hw2:pinned'] = function* (B) { yield* HW.pinned(B); };
  HW.SCRIPTS2['hw2:neck'] = function* (B) { M.stepBack(B); D.sfx('popup'); B.card(R.wrap([R.say8(B.roam.flags.captainHome ? 'deep.neckLater' : 'deep.neckNow')]), 360); yield 20; };

  // ---------------------------------------------------------------- THE WAY HOME: the relief at the cut's mouth, the march, Second Lamp's wheel
  var figure = function (B, id, sheet, name, at) {
    var u = B.makeFoe({ id: id, kind: 'trooper', at: at.slice(), side: 'party', ally: true }); u.name = name; u.look = true; u.npc = id; u.bystander = true; u.noArea = true; u.attacks = {}; u.hp = u.maxhp = 4; u.sheet = sheet; u.anim = 'idle'; u.animT = B.t; B.units.push(u); return u;
  };
  // a file of figures walked at once, each on its own route, each `gap` steps after the one before; gone at the end if `off`
  PN.file = function* (B, us, tos, gap, off) {
    var ps = us.map(function (u, i) { return { u: u, p: (R.walkRoute(u, tos[i % tos.length]) || []).slice(), w: i * gap }; }), n = 0;
    while (ps.some(function (q) { return q.p.length; }) && n++ < 80) {
      ps.forEach(function (q) {
        if (q.w > 0) { q.w--; return; } var to = q.p.shift(), u = q.u; if (!to) return;
        u.tween = { fx: u.x, fy: u.y, fz: D.grid.gzAt(u, u.x, u.y), t: 0, dur: 8, mode: null }; u.facing = D.spr.facingFor(to[0] - u.x, to[1] - u.y); if (u.anim !== 'walk') { u.anim = 'walk'; u.animT = B.t; } u.x = to[0]; u.y = to[1];
        if (!q.p.length) { q.done = true; }
      });
      yield 8;
      ps.forEach(function (q) { if (!q.done || q.end) return; q.end = true; q.u.anim = 'idle'; q.u.animT = B.t; if (off) { B.units = B.units.filter(function (w) { return w !== q.u; }); } });
    }
    if (off) B.units = B.units.filter(function (w) { return us.indexOf(w) < 0; });
    D.grid.setup(B.map, B.units); B.cache = null; return n;
  };
  HW.relief = function* (B) {
    var f = B.roam.flags, t = B.roam.token, king = HW.kingWalks(B); if (!due(f)) return;
    B.roam.path = null; t.anim = 'idle'; t.animT = B.t; D.sfx('popup'); B.card(R.wrap([R.say8('deep.reliefCome')]), 300);
    var us = [], tos = []; for (var i = 0; i < PN.COLUMN; i++) { us.push(figure(B, 'hwcol' + i, i ? 'trooper_p1' : 'drillsergeant_p1', i ? 'A trooper of the relief' : 'The drill-sergeant', [21 + (i % 2), 33 + Math.ceil(i / 2)])); tos.push([21 + (i % 2), 23 + Math.ceil(i / 2)]); }
    D.grid.setup(B.map, B.units); if (D.spr && D.spr.prefetch) D.spr.prefetch(['trooper_p1', 'drillsergeant_p1']);
    PN.walked = yield* PN.file(B, us, tos, 0, false); us[0].facing = D.spr.facingFor(t.x - us[0].x, t.y - us[0].y);
    yield* HW.scene(B, { name: 'The relief', what: 'on the made road', look: [us[0].x, us[0].y] }, function* (sc) {
      yield sc.by(WHO.hwsgt, [king ? R.say8('deep.reliefSgt') : L.sgtAlone], 'sergeant');
      if (king) yield sc.by(WHO.pyro, [R.say8('deep.reliefPyro')], 'stern'); else yield sc.by(WHO.halldor, [R.say8('deep.reliefPyro')], 'grim');
      yield sc.narr([L.column]);
    });
    yield* PN.file(B, us, [[27, 14], [28, 14]], 1, true);
    f.reliefSeen = 1;
    yield* M.pass(B, PN.HOME); yield* M.go(B, HW.LAMP2, [25, 1], [0, 1], [L.march]);
  };
  HW.SCRIPTS2['hw2:relief'] = function* (B) { yield* HW.relief(B); };
  // Second Lamp's bay: counted in, the wheel spun, the ones who go up by it gone, the party with them or not
  HW.bringHome = function* (B) {
    var R0 = B.roam, f = R0.flags, t = R0.token, W2 = HW.LAMPS[2], hub = W2.at, res; if (!due(f)) return;
    R0.path = null; t.anim = 'idle'; t.animT = B.t; D.sfx('popup');
    var kingCame = !HW.kingWalks(B); // (he had stopped at Third Lamp: he comes by the wheel)
    f.lamp2Met = 1; f.pyroArrived = 1; f.pyroLeads = 1; f.lamp2circle = 1; delete f.pyroAtThird;
    yield* HW.scene(B, { name: 'Thyra Silversands', what: 'in the bay', look: [Math.round((t.x + 21) / 2), 12] }, function* (sc) { yield sc.by(WHO.thyra, [L.bayThyra], 'proud'); });
    var py = null;
    if (kingCame) { py = M.guestIn(B, 'pyro'); if (py) { py.hwHold = true; yield* HW.wheelWake(B); HW.figOut(B, py, D.grid.canStand(py, hub[0], hub[1]) ? hub : [hub[0] - 1, hub[1]]); yield* HW.figWalk(B, py, [t.x, t.y], true); } }
    res = yield* HW.scene(B, { name: 'Halldor Silversands', what: 'in the bay' }, function* (sc, r) {
      if (kingCame) { yield sc.narr([L.wheelKing]); yield sc.by(WHO.pyro, [L.wheelKing2], 'grieved'); }
      yield sc.narr([L.mother[0]]); yield sc.by(WHO.hwhurt, [L.mother[1]], 'trooper');
      yield sc.by(WHO.pyro, [L.just[0]], 'grave'); yield sc.by(WHO.pyro, [L.just[1]], 'welcoming');
      r.go = (yield sc.askBy(WHO.pyro, [L.askGo], ['GO UP WITH THEM', 'STAY AT SECOND LAMP'], 'attentive')) === 0;
    });
    f.captainHome = 1; PN.homeLast = { king: !kingCame, went: !!(res && res.go) };
    if (py) { HW.figIn(B, py); py.hwHold = false; }
    if (res && res.go) {
      var up = HW.LAMPS[4] && !(D.solskaft && D.solskaft.shutBy(f)) ? 4 : 1; f[HW.LAMPS[up].lit] = 1; // (Sólskaft's own wheel, RULED 12-23, js/skwheel.js; First Lamp's if Sólskaft is shut to them)
      yield* HW.crossShow(B, 2, up, true); M.guestOut(B, 'halldor'); M.guestOut(B, 'pyro');
      yield* M.go(B, HW.LAMPS[up].key, HW.LAMPS[up].at.slice(), HW.LAMPS[up].face.slice(), up === 4 ? [L.go] : []); return;
    }
    // (shown: the captain onto the hub and gone, then the king)
    var ids = ['halldor', 'pyro']; for (var i = 0; i < ids.length; i++) {
      var u = M.guestUnit(B, ids[i]); if (!u) continue; var s = HW.leadSq(B, u, 0); u.hwFig = true; HW.figOut(B, u, s); yield* HW.figWalk(B, u, hub); yield* HW.wheelTake(B, u); M.guestOut(B, ids[i]);
    }
    if (R0.hour == null) R0.hour = M.hourNow(R.q, B); yield* M.go(B, HW.LAMP2, [t.x, t.y], R0.fw ? R0.fw.slice() : [0, -1], [L.stay], null, { quiet: true });
  };
  HW.SCRIPTS2['hw2:bringHome'] = function* (B) { yield* HW.bringHome(B); };

  // hw_ncut and Second Lamp as this leaves them
  var mapN = HW.MAPX[N3.NCUT], mapL = HW.MAPX[HW.LAMP2], drop = function (trig, re) { for (var i = trig.length - 1; i >= 0; i--) if (re.test(trig[i].id)) trig.splice(i, 1); }; // (in place: js/highway.js HW.map keeps the array itself)
  HW.MAPX[N3.NCUT] = function (cx) {
    mapN.apply(this, arguments); var f = cx.flags;
    if (due(f)) cx.trig.unshift({ id: 'hw3nRelief', rect: [24, 15, 1, 10], on: 'step', script: 'hw2:relief' }); // (every way out of the cut's mouth crosses it)
    if (f.captainFound) drop(cx.trig, /^hw3nMouth$/);
    if (f.captainHome) cx.trig.forEach(function (t) { if (t.id === 'hw3nCart') t.text = L.cartAfter; if (t.id === 'hw3nBoots') t.text = L.bootsAfter; });
  };
  HW.MAPX[HW.LAMP2] = function (cx) {
    mapL.apply(this, arguments); var f = cx.flags;
    if (due(f)) { drop(cx.trig, /^hw2Arrive/); cx.trig.unshift({ id: 'hw2BringHome', rect: [16, 8, 20, 18], on: 'step', script: 'hw2:bringHome' }); }
    if (f.captainFound) cx.trig.forEach(function (t) { if (t.id === 'hw2CartDown') t.text = L.cartDown; });
  };
  // THE KING WILL NOT WALK NORTH PAST HIS OWN CAPTAIN; and nobody walks north with the wounded
  var triggerP = M.trigger;
  M.trigger = function* (B, trig, at) {
    var f = B.roam && B.roam.flags, key = R.def && R.def.key;
    if (trig.script === 'hw:north' && f && HW.isFloor(key)) {
      if (due(f)) { M.stepBack(B); yield* HW.scene(B, { name: 'Halldor Silversands', what: 'on the road' }, function* (sc) { yield sc.by(WHO.halldor, [L.litters], 'grim'); }); return; }
      if (key === N3.NCUT && HW.kingWalks(B) && !f.captainFound) { M.stepBack(B); yield* HW.scene(B, { name: 'Pyro', what: 'at the north cut' }, function* (sc) { yield sc.narr([L.refuse[0]]); yield sc.by(WHO.pyro, [L.refuse[1]], 'stern'); }); return; }
    }
    yield* triggerP.apply(this, arguments);
  };

  // the journal: the six, and the way home
  var Cn = D.counter;
  if (Cn && Cn.OWN_QUESTS && Cn.QUESTS) {
    HW.MISSIONSP = [
      { id: 'hwunpin', name: 'The Captain in the North Cut', show: 'flag:heardPinned', done: 'flag:captainFound', text: 'Halldor Silversands took six up the north cut, past Second Lamp, after something that came through the wall. One ran back with half a word: pinned.', doneText: 'Halldor and all five of his are out from behind their crates.',
        steps: [{ where: 'North from Second Lamp on the made road, five hours: past the opening in the west wall, to a rough cut in the east one. Up it, where the boot-marks go in.' }] },
      { id: 'hwbringhome', name: 'Bring Them Home', show: 'flag:captainFound', done: 'flag:captainHome', text: 'Two of the six can\'t walk and the captain shouldn\'t. Second Lamp has a wheel.', doneText: 'The wounded went up by the wheel, and the king with them. He has something for you in Sólskaft.',
        steps: [{ where: 'Down the north cut, and back up the road to Second Lamp with the wounded.' }] }
    ];
    Cn.OWN_QUESTS = Cn.OWN_QUESTS.filter(function (q) { return q.id !== 'hwunpin' && q.id !== 'hwbringhome'; }).concat(HW.MISSIONSP);
    HW.MISSIONSP.forEach(function (q) { if (Cn.QUESTS.indexOf(q.id) < 0) Cn.QUESTS.push(q.id); });
  }
})();
