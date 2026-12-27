/* DEEP16 -- THE WORD FROM BELOW (2026-12-23, the road seat on the road to Deepholm's door; cloud-notes/road-to-deepholm/PLAN.md 5, 6, 7, QUEUE item 8).
   RULED 10-14, Griz: "First rest after brood, survivors of lamp 3 being taken show up". They take the place of the first game's runner (deep.runner).
     THE REST   the first LONG rest begun after nestCrushed, anywhere: a bed on any floor (js/house.js H.sleepOnFloor) or THE WORLD's camp (H.longRest). The two come after the morning's
                page. A SAVE made on that page comes before them, so it carries wordDue: loaded, they come at the party's first step on a floor, or at its next rest. wordBelow is set
                by the scene and by nothing else: once only.
     THE TWO    Hroar and Sif, of Geir's watch. They say: Third Lamp is dark; drow, a captain and one who weaves; not by the road but out of the wide seal, from behind it.
     AT THIRD LAMP ITSELF, if that is where they slept: the night's rest is theirs, then Geir gets the four and the two out along the cistern wall, and stays. They stand on
                hw_sealroad. Nobody is left in a lamp that is taken.
     AFTER IT   the muster as built (js/solskaft.js SK.muster). The road to Third Lamp turns them back till it has been held. The wide seal is down (js/warway.js HW.wideCut lays the
                opening; dressed here). Third Lamp is dark, and its south hall stops them: the raid (QUEUE item 9) is at the same squares, script hw2:raid. */
'use strict';
(function () {
  var D = window.D16, DS = window.DS, M = D.mines, HW = D.highway, R = D.roam, SK = D.solskaft, N3 = HW && HW.N3, iso = D.iso;
  if (!HW || !HW.NEST || !HW.LAMP3 || !N3) return;
  var WB = HW.WORD = { SAFE: [21, 8, [0, 1]], HALL: [5, 47, 15, 1], SUM: [20, 25, 4, 1], SLAB: [26, 18], CRATES: [[28, 24], [25, 24]] };
  var L = WB.L = { // (the seat's drafts, RULED 09-24 the drafts stand: invented.json hwwb-*-1223)
    camp: 'Somebody is standing at the edge of the fire\'s light with his hands held out to show there is nothing in them. There is another behind him, holding on to the back of his belt.',
    halls: 'A hammering at the outer door, and boots, and then your own door. Two dwarves, with the road on them to the eyes. Someone has put a blanket round one of them and she has not noticed.',
    lamp: 'Two dwarves come up out of the road\'s dark without a light between them. The watch has its axes up before anybody sees what they are wearing.',
    town: 'Somebody below is talking too fast to be stopped. Then boots on the stair, and two dwarves in the doorway, a very long way from any stone they know.',
    hroar1: ['"Third Lamp\'s dark." He says it as if you might argue. "Hroar, of Geir\'s watch. That\'s Sif. We were told to find the four who did the nest."'],
    sif1: ['"Drow. They didn\'t come up the road at us. We were looking at the road." She has to start again. "The wide seal, two hours down. It fell on its face, and they walked out of the hole behind it and came up our own road in step. We thought they were the relief."'],
    hroar2: ['"There\'s a captain. And there\'s one who weaves. She pointed at the tower, and it went out, and it didn\'t smoke."'],
    sif2: ['"Geir told us two to run. He\'d just finished the count. Forty-one." She looks at her hands. "He went and stood in front of them."'],
    hroar3: ['"We were to say it to the king and then to you. He\'ll have everybody at the gate by now. He\'ll want you there."'],
    hroar3far: ['"One of ours has gone on to the king with it. He\'ll have everybody at the gate by the time you get there, and he\'ll want you in it."'],
    after: 'The two are given somewhere to sit, and sit, and neither of them lies down.',
    lampWake: 'A hand on your shoulder, hard. It is one of Geir\'s watch, and it takes you a moment to understand what is wrong with the room. The lamp is out.',
    lampGeir: ['"Drow. In my south hall, in step, as if they\'d been sent for." Geir has a shield on his arm and is speaking quite quietly. "Hroar. Sif. Take these four along the cistern wall and out behind them, and then don\'t stop. Tell the king."', '"I\'ll be a while yet. I\'ve forty-one crates."'],
    lampOut: 'Along the wall, one hand on wet stone, with boots going by on the other side of it. Then the hall, and the road, and two hours of not running. Behind you there is no light at all.',
    lampSif: ['"There. That\'s how." The wide seal is lying on its face in the side passage with a hole behind it. "They knocked it down from the back. Nobody was ever watching the back."'],
    gateFirst: 'North is Third Lamp, and there is nothing burning there. Four of you is what they already beat. The king is at the highway\'s gate with everybody he has, and he is waiting for you.',
    hall: 'The hall ahead is black. Crates have been dragged across the end of it, and over the top of them, once, something pale turns to look at you and turns away.',
    seal: 'The wide seal is on its face in the passage, all three of Rekknar\'s signs under it. The edges are clean on this side and chewed on the other. It was cut from behind, by somebody with time.',
    sealLamp: 'The Ledger-Lamp shows the broken edge white, white, and then at the back of it a red like old meat. Whoever cut it worked from inside, and it took them a good deal longer than one night.',
    sum1: 'Hedda has stopped by the broken seal. She puts her palm on the edge of it, and then looks along the wall, south, the way you would look along a street.',
    sum2: ['"This is months. They had it cut and standing, and they waited." A moment. "There was something living back there that they didn\'t care to walk past. And then there wasn\'t."', '"It wanted killing. I\'d have killed it. I only like to know how a thing got in."']
  };
  Object.assign(HW.WHO, { hroar: { name: 'Hroar, of Third Lamp', sheet: 'pt_dwarf', side: 'right', row: 'survivor' }, sif: { name: 'Sif, of Third Lamp', sheet: 'pt_sif', side: 'right' } }); // (her own face, art-wanted 154: `idle` shaken, `hands`, `laugh`; no `row`, or the scene holds her on it)
  WB.due = function (f) { return !!(f && f.nestCrushed && !f.wordBelow); };
  WB.cut = function (f) { return HW.wideCut ? !!HW.wideCut(f) : !!(f && (f.wordBelow || f.raidWon)); };
  WB.last = null;

  // ---------------------------------------------------------------- the scene, on a floor (B) or at a camp on THE WORLD (B null)
  WB.where = function (key) { return !key ? 'camp' : SK.isFloor(key) ? 'halls' : HW.isFloor(key) ? 'lamp' : 'town'; };
  WB.script = function (w) { return function* (sc) {
    yield sc.narr([L[w]]); yield sc.by(HW.WHO.hroar, L.hroar1, 'survivor'); yield sc.by(HW.WHO.sif, L.sif1); yield sc.by(HW.WHO.hroar, L.hroar2, 'survivor');
    yield sc.by(HW.WHO.sif, L.sif2, 'hands'); yield sc.by(HW.WHO.hroar, w === 'halls' ? L.hroar3 : L.hroar3far, 'survivor'); yield sc.narr([L.after]);
  }; };
  WB.told = function (f, w) { f.wordBelow = 1; delete f.wordDue; WB.last = { at: w }; };
  WB.WHAT = { camp: 'by the fire', halls: 'at the door', lamp: 'out of the road', town: 'in the doorway' };
  WB.stand = function (B) { // (the two of them stood by the party, on the first free squares they could have walked to)
    var t = B.roam.token, rc = R.flood(t, [t.x, t.y], 3), sq = Object.keys(rc).map(function (k) { return k.split(',').map(Number); }).filter(function (q) { return rc[q.join()] >= 1 && !B.units.some(function (u) { return u.x === q[0] && u.y === q[1]; }); }).sort(function (a, b) { return rc[a.join()] - rc[b.join()]; }).slice(0, 2);
    var us = sq.map(function (q, i) { var u = B.makeFoe({ id: 'hwword' + i, kind: 'trooper', at: q, side: 'party', ally: true }); u.name = i ? 'Sif, of Third Lamp' : 'Hroar, of Third Lamp'; u.look = true; u.npc = 'hwword' + i; u.bystander = true; u.noArea = true; u.onCounter = true; u.attacks = {}; u.sheet = i ? 'sif_p1' : 'folkdwarf_survivor_p1'; u.anim = 'idle'; u.animT = B.t; u.facing = D.spr.facingFor(t.x - q[0], t.y - q[1]); return u; });
    us.forEach(function (u) { B.units.push(u); }); D.grid.setup(B.map, B.units); B.cache = null; if (D.spr && D.spr.prefetch) D.spr.prefetch(['folkdwarf_survivor_p1', 'sif_p1']); return us;
  };
  WB.play = function* (B) {
    var f = B.roam.flags, key = R.def.key, w = WB.where(key), t = B.roam.token; if (!WB.due(f)) return;
    B.roam.path = null; t.anim = 'idle'; t.animT = B.t; D.sfx('popup');
    if (key === HW.LAMP3) { yield* WB.fled(B); return; }
    var us = WB.stand(B); yield 20;
    yield* HW.scene(B, { name: 'Hroar and Sif', what: WB.WHAT[w] }, WB.script(w)); WB.told(f, w);
    B.units = B.units.filter(function (u) { return us.indexOf(u) < 0; }); D.grid.setup(B.map, B.units); B.cache = null;
  };
  // slept at Third Lamp: out along the cistern wall, and Geir stays
  WB.fled = function* (B) {
    var f = B.roam.flags; B.lights = (B.lights || []).filter(function (l) { return l.kind !== 'map'; }); B.cache = null; // (the lamp is out, and the hearth with it: said in a dark room)
    yield* HW.scene(B, { name: 'Geir Silversands', what: 'in the dark' }, function* (sc) { yield sc.narr([L.lampWake]); yield sc.by(HW.WHO.geir, L.lampGeir, 'grave'); });
    WB.told(f, 'third'); yield* M.pass(B, N3.MARCH); yield* M.go(B, N3.SEAL, WB.SAFE.slice(0, 2), WB.SAFE[2].slice(), [L.lampOut]);
    HW.onLaid(B, function (nb) { nb.roam.wordSeal = true; }); // (Sif's word at the seal, as they stand there: the new floor's first step)
  };
  WB.camp = function () { // (THE WORLD's camp: no floor under it, the words on the open screen)
    var H = D.house, f = H && H.cur && H.cur.flags, C = D.counter; if (!WB.due(f)) return;
    var run = WB.script('camp');
    if (HW.sceneRun) { var g = HW.sceneRun(null, { name: 'Hroar and Sif' }, run, {}); while (!g.next().done); } // (a bench's)
    else { var sc = new C.Counter(null, { id: 'hwscene', name: 'Hroar and Sif', place: 'The camp', what: WB.WHAT.camp, room: true, open: true, bg: null, script: run }); HW.sceneLast = sc; D.push(sc); }
    WB.told(f, 'camp');
  };

  // ---------------------------------------------------------------- the rests
  var H = D.house;
  if (H && H.sleepOnFloor) {
    var sleep0 = H.sleepOnFloor;
    H.sleepOnFloor = function* (B, o) {
      var long = !(o && o.noLong), f = B && B.roam && B.roam.flags, due = long && WB.due(f); if (due) f.wordDue = 1; // (before the morning's own SAVE)
      yield* sleep0.apply(this, arguments);
      if (due && D.top() === B) yield* WB.play(B);
    };
  }
  if (H && H.longRest) {
    var rest0 = H.longRest;
    H.longRest = function (scene) { // (with a scene: THE WORLD's camp, the morning over it; a floor's sleep passes none)
      var f = H.cur && H.cur.flags; if (!scene || !H.playing || !WB.due(f)) return rest0.apply(this, arguments);
      f.wordDue = 1; var m0 = H.morning, out; // (the morning's page is made inside: its close brings them)
      H.morning = function (o) { var d0 = o && o.done; return m0.call(this, Object.assign({}, o, { done: function () { if (d0) d0(); WB.camp(); } })); };
      try { out = rest0.apply(this, arguments); } finally { H.morning = m0; }
      return out;
    };
  }
  // a save made on that morning's page, loaded: at the party's first step on a floor
  var arrive0 = R.arrive;
  R.arrive = function* (B) {
    var f = B.roam && B.roam.flags;
    if (f && f.wordDue && WB.due(f) && B.roam.mode === 'walk') { B.roam.steps++; yield* WB.play(B); return 'word'; }
    if (B.roam && B.roam.wordSeal) { B.roam.wordSeal = false; B.roam.path = null; yield* HW.scene(B, { name: 'Sif', what: 'by the wide seal', look: [WB.SLAB[0], WB.SLAB[1] + 1] }, function* (sc) { yield sc.by(HW.WHO.sif, L.lampSif); }); return 'word'; }
    return yield* arrive0.apply(this, arguments);
  };

  // ---------------------------------------------------------------- the road below the lamp: the seal down, Hedda's sum, the way shut till the muster
  var seals0 = HW.sealsOf;
  HW.sealsOf = function (key, flags) { var s = seals0.apply(this, arguments); return key === N3.SEAL && WB.cut(flags) ? s.filter(function (q) { return q[2] !== 'wide'; }) : s; };
  HW.FIT[N3.SEAL] = WB.CRATES.map(function (q, i) { return { id: 'drag' + i, k: 'skcart_p1', cells: [i ? 'crate_low' : 'crate_tall'], at: q.slice(), stand: 'a garrison crate' }; });
  var floorx0 = HW.FLOORX[N3.SEAL];
  HW.FLOORX[N3.SEAL] = function (def, flags) { if (floorx0) floorx0.apply(this, arguments); if (WB.cut(flags)) { def.hwDress = N3.SEAL; def.hwSlab = WB.SLAB.slice(); } };
  var mapS = HW.MAPX[N3.SEAL];
  HW.MAPX[N3.SEAL] = function (cx) {
    mapS.apply(this, arguments); var f = cx.flags || {};
    if (WB.cut(f)) cx.trig.push({ id: 'hwSlab', rect: [WB.SLAB[0], WB.SLAB[1], 3, 1], on: 'use', script: 'hw2:wideSeal' }); // (the seal where it lies; js/warway.js takes the wall's own look away)
    if (WB.cut(f) && !f.heddaSum && !f.raidWon) cx.trig.push({ id: 'hwSum', rect: WB.SUM.slice(), on: 'step', script: 'hw2:heddaSum' });
  };
  var wide0 = HW.SCRIPTS2['hw2:wideSeal'];
  HW.SCRIPTS2['hw2:wideSeal'] = function* (B) { if (!WB.cut(B.roam.flags)) { yield* wide0.apply(this, arguments); return; } D.sfx('popup'); B.card(R.wrap([HW.hasLamp(B) ? L.sealLamp : L.seal]), 420); yield 20; };
  HW.SCRIPTS2['hw2:heddaSum'] = function* (B) {
    var f = B.roam.flags; if (f.heddaSum || !M.hasGuest(B, 'hedda')) return; f.heddaSum = 1; B.roam.path = null; D.sfx('popup');
    yield* HW.scene(B, { name: 'Hedda Greyseam', what: 'by the wide seal', look: [WB.SLAB[0], WB.SLAB[1] + 1] }, function* (sc) { yield sc.narr([L.sum1]); yield sc.by(HW.WHO.hedda, [L.sum2[0]], 'watchful'); yield sc.by(HW.WHO.hedda, [L.sum2[1]], 'grim'); });
  };
  HW.USE_NAMES.hwSlab = 'the broken seal';
  if (!HW.WHO.hedda) Object.assign(HW.WHO, { hedda: SK.MUSTER.hedda, brann: SK.MUSTER.brann });
  WB.northShut = function (f) { return !!(f && f.wordBelow && !f.mustered && !f.raidWon); };
  var trigger0 = M.trigger;
  M.trigger = function* (B, trig, at) {
    if (trig.script === 'hw:north' && R.def && R.def.key === N3.SEAL && WB.northShut(B.roam.flags)) { M.stepBack(B); D.sfx('popup'); B.card(R.wrap([L.gateFirst]), 420); yield 20; return; }
    yield* trigger0.apply(this, arguments);
  };
  // the stand-in (art-wanted 149): the seal on its face, three broken slabs of pale stone across the passage's floor, and the scrape the crates left
  if (iso && iso.load) {
    var load0 = iso.load;
    iso.load = function (def) {
      var m = load0.apply(this, arguments); if (!m || !m.props || !def || !def.hwSlab) return m;
      var a = def.hwSlab;
      [[0, 0.1, 0.44], [1, 0, 0.47], [2, 0.12, 0.42]].forEach(function (p, i) {
        var s = m.at(a[0] + p[0], a[1]); if (!s || !s.open) return;
        m.props.push({ kind: 'hwslab', sq: s, depth: s.x + s.y, layer: -0.8, gz: s.gz, draw: function (ctx) {
          var c = iso.center(s.x, s.y, s.gz), P = function (u, v, z) { var q = iso.toScreen(c.x + (u - v) * 32, c.y + (u + v) * 16); return [Math.round(q.x), Math.round(q.y - z)]; };
          var poly = function (pts, z, col) { ctx.fillStyle = col; ctx.beginPath(); pts.forEach(function (e, j) { var q = P(e[0], e[1], z); if (j) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.closePath(); ctx.fill(); };
          var h = p[2], j = p[1], sh = [[-h, -h + j], [h - 0.1 * i, -h], [h, h - 0.14], [-h + 0.16, h]];
          for (var z = 0; z < 6; z++) poly(sh, z, z < 5 ? 'rgb(94,88,84)' : 'rgb(158,150,140)');
          ctx.strokeStyle = 'rgb(74,68,66)'; ctx.lineWidth = 1; ctx.beginPath(); var q0 = P(-h * 0.7, 0.1, 6), q1 = P(0, -0.12 + j, 6), q2 = P(h * 0.8, 0.16, 6); ctx.moveTo(q0[0], q0[1]); ctx.lineTo(q1[0], q1[1]); ctx.lineTo(q2[0], q2[1]); ctx.stroke();
        } });
      });
      m.sorted = null; return m;
    };
  }

  // ---------------------------------------------------------------- Third Lamp, taken: its south hall (QUEUE item 9 puts the raid on hw2:raid)
  var mapL = HW.MAPX[HW.LAMP3];
  HW.MAPX[HW.LAMP3] = function (cx) { mapL.apply(this, arguments); if (!HW.lamp3Held(cx.flags)) cx.trig.push({ id: 'hw3Raid', rect: WB.HALL.slice(), on: 'step', script: 'hw2:raid' }); };
  if (!HW.SCRIPTS2['hw2:raid']) HW.SCRIPTS2['hw2:raid'] = function* (B) { M.stepBack(B); D.sfx('popup'); B.card(R.wrap([L.hall]), 360); yield 20; };

  // ---------------------------------------------------------------- the king at his doors after the muster (his 12-09 line was First Lamp's)
  var T = D.town, fire0 = T.fire;
  T.fire = function* (B, trig) {
    var f = (B.roam && B.roam.flags) || {};
    if (trig && trig.town === 'talk' && trig.npc === 'pyro' && R.def && SK.isFloor(R.def.key) && f.mustered && !f.raidWon && !SK.shutBy(f)) {
      yield* HW.scene(B, { name: 'Pyro', what: 'at the vault doors' }, function* (sc) { yield sc.by(HW.WHO.pyro, ['"Third Lamp. I\'ve the door here, and I\'ll have it shut behind you and open in front of you, and that\'s all the use I am today. Go and light it."'], 'grave'); }); return;
    }
    yield* fire0.apply(this, arguments);
  };

  // the journal
  var Cn = D.counter;
  if (Cn && Cn.OWN_QUESTS && Cn.QUESTS) {
    WB.MISSION = { id: 'solskaft', name: 'Third Lamp', show: 'flag:wordBelow', done: 'flag:raidWon', text: 'The drow have taken Third Lamp. They came out of the wide seal below it, from behind, and Geir Silversands stayed.', doneText: 'Third Lamp is lit.',
      steps: [{ 'if': '!flag:mustered', where: 'The yard inside the highway\'s gate, in Sólskaft. The king is there with everybody he has.' }, { where: 'Third Lamp, past the north cut and the broken seal. Take it back.' }] };
    Cn.OWN_QUESTS = Cn.OWN_QUESTS.filter(function (q) { return q.id !== 'solskaft'; }).concat([WB.MISSION]); if (Cn.QUESTS.indexOf('solskaft') < 0) Cn.QUESTS.push('solskaft');
  }
})();
