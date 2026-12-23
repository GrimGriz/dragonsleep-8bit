/* DEEP16 -- THE HIGHWAY, LEG THREE, NORTH: the road past the General's opening, to the last stretch below Third Lamp (2026-12-23, a builder seat on the road to Deepholm's door;
   cloud-notes/road-to-deepholm/PLAN.md 1 and 6). Griz, 12-23: "build us all the way to the door of deepholm, with art asks assumed and code drawn stand-ins".
     hw_ncut      the made road by the NORTH CUT (RULED 10-14, "the north cut past Second Lamp"): a rough side cut in the east wall, a hand cart tipped at its mouth, a garrison's
                  boot-marks going in and none coming out. Walked into as far as its turn; Halldor and his six are QUEUE item 5's (hw_pinned opens at N3.TURN)
     hw_lamp3     Third Lamp, held (its own head, below)
     hw_sealroad  the last stretch below Third Lamp: the leg's seals, whole, and one of them three paces wide across the neck of a side passage. The drow come through it later
                  (QUEUE item 8, flag wordBelow; the Cocoon Gallery behind it, item 10, opens at N3.WIDE)
   The grid's eye looks from the south-east: the road-side face of an EAST wall is never seen (js/highway2.js, the fresh breach's hole). So the neck leaves the road east and bends
   north, and the wide seal stands across its NORTH end, facing the eye, with the rock behind it left whole for the gallery.
   Two hours a march from the opening on: three from Second Lamp, then two and two and two to Third Lamp, nine for the leg as leg two is (the briefing seat, 12-23). No saves here. */
'use strict';
(function () {
  var D = window.D16, DS = window.DS, M = D.mines, HW = D.highway, R = D.roam, iso = D.iso;
  if (!HW || !M || !R || !HW.LEG3) return;
  var N3 = HW.N3 = { NCUT: 'hw_ncut', SEAL: 'hw_sealroad', MARCH: 2,
    TURN: [27, 13, 2, 1],                     // (the north cut's turn: as far in as the party goes till item 5)
    CART: [25, 22],                           // (the tipped cart: two squares along y, at the south side of the cut's mouth)
    BOOTS: [[21, 30], [22, 28], [22, 26], [23, 24], [24, 22], [25, 20], [26, 19], [27, 17], [27, 15]], // (the boot-marks' line, off the paving and in)
    WIDE: [26, 17, 3, 1] };                   // (the wide seal: the three squares before it, the wall north of them)
  var L = HW.LINES3N = { // (the seat's drafts, RULED 09-24 the drafts stand: invented.json hw3n-ncut-1223, hw3n-sealroad-1223)
    marchN: 'Two hours on, north, and the wall closes up again on the west side: no more openings, only stone.',
    marchS: 'Two hours back down the made road, south, to where the west wall stands open.',
    arrive: 'The paving is sound here and somebody has kept it so. Ahead, on the east side, a hand cart lies on its side against the wall.',
    hello: 'The road runs on north. In the east wall, a little way up, a rough cut goes in.',
    boots: 'Boot-marks in the dust, nailed, short in the stride: dwarves, half a dozen, walking close and not in step. They turn off the paving to the east. None of them comes back.',
    mouth: 'The north cut. No seal was ever set here; it was picked out in a hurry by people looking for something, and left rough. Cold air comes down it, and no sound.',
    cart: 'A garrison hand cart, tipped on its side to clear the cut\'s mouth. Rope, a split cask of lamp-tallow, a crate of bandage-linen, unopened. They meant to come back for it.',
    turn: 'Past the turn the cut goes on, lower and rougher, and nothing answers when you stand and listen. That climb wants a whole day in hand and rested legs under it. Not now.',
    pyro: '"Halldor\'s boots. He walks on the outsides of them, always has." Pyro looks up the cut for as long as the light holds on it. "He\'ll have found himself a wall to stand behind."',
    marchN2: 'Two hours on the made road, north. The seals start again, one and then another, pale in the wall as you go by.',
    marchS2: 'Two hours back down the made road, south, to the cart on its side and the cut in the wall.',
    arrive2: 'The last stretch below Third Lamp. The seals stand close together here. Whoever had this road sealed was more careful of this mile than of any other.',
    hello2: 'The road runs on north. In the east wall a side passage goes in and bends.',
    neck: 'A side passage, dwarf-dressed at the edges, three paces wide. It bends north, and a few steps past the bend it stops.',
    wide: 'A seal of Rekknar\'s, and the widest on the road: one plug across the whole passage, his sign cut three times over where once does for the rest. Whole, all of it. Nobody has written up what it holds shut.',
    wideLamp: 'The Ledger-Lamp finds it before you do: white, all three signs, edge to edge. Whole. But the light goes a finger deep into the cracks round it, and there is rough stone behind, never dressed, and in the cracks a grey thread or two. Old silk.'
  };
  function noise(x, y) { var s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); }
  // a stretch of the made road, 30 x 44, the four squares x 20-23 and its shoulders, seeded so it is the same every load; `side(x, y)` what is off it ('' nothing said, a letter)
  function road(seed, side) {
    var rows = [];
    for (var y = 0; y < 44; y++) {
      var r = '', end = y < 3 || y > 40, w = end ? 1 : 2 + (noise(seed, y) > 0.6 ? 1 : 0), e = end ? 1 : 2 + (noise(seed + 1, y) > 0.6 ? 1 : 0);
      for (var x = 0; x < 30; x++) {
        var s = side(x, y);
        r += s || (x >= 20 && x <= 23 ? '=' : (x >= 20 - w && x < 20) || (x > 23 && x <= 23 + e) ? (Math.abs(x - 21.5) > 4 && noise(x + seed, y) > 0.72 ? 'P' : '.') : '#');
      }
      rows.push(r);
    }
    return rows;
  }
  // the north cut: a ragged mouth y 17-23 off the east shoulder, bending north to x 27-28 and stopping at its turn
  HW.ROWS[N3.NCUT] = road(11, function (x, y) {
    if (x < 24 || y < 12 || y > 24) return '';
    if (x >= 27 && x <= 28 && y >= 13 && y <= 17) return x === 28 && y === 15 ? 'r' : '.';
    if (y >= 17 && y <= 23 && x <= 28 - (y > 21 ? 1 : 0) && !(x > 26 && y > 22)) return (x === 28 && y === 20) || (x === 27 && y === 22) ? 'r' : '.';
    return x === 24 ? '.' : '#';
  });
  // the sealed stretch: two seals' notches in the west wall, and the neck: east off the road y 22-24, north at x 26-28 to the wide seal over y 17
  N3.NOTCH = [34, 9];
  HW.ROWS[N3.SEAL] = road(23, function (x, y) {
    if (x < 20) { for (var i = 0; i < 2; i++) { var d = Math.abs(y - N3.NOTCH[i]); if (d === 0) return x >= 16 ? '.' : '#'; if (d <= 2) return x >= 18 ? '.' : '#'; } return ''; }
    if (x < 24 || y < 12 || y > 28) return '';
    if (y >= 22 && y <= 24) return x <= 28 ? '.' : '#';
    if (x >= 26 && x <= 28 && y >= 17 && y < 22) return '.';
    return x === 24 ? '.' : '#';
  });
  HW.SEALS[N3.SEAL] = N3.NOTCH.map(function (y) { return [16, y, 'whole']; }).concat([0, 1, 2].map(function (i) { return [N3.WIDE[0] + i, N3.WIDE[1], 'wide']; }));
  HW.ROOMS[N3.SEAL] = N3.NOTCH.map(function (y) { return [16, y, 18, y, 'a seal\'s notch', 3]; }).concat([[26, 17, 28, 24, 'the side passage']]); // (seen into, as the fresh breach's are)
  HW.ROOMS[N3.NCUT] = [[26, 13, 28, 23, 'the north cut']];
  // a 'wide' seal is on the wall NORTH of its square: hwseal_p1's own _x face, hung there and gone when that wall is cut
  var cell0 = HW.sealCell, hung0 = HW.sealHung;
  HW.sealCell = function (s) { return s[2] === 'wide' ? 'seal_whole_x' : cell0.apply(this, arguments); };
  HW.sealHung = function (m, s) {
    var d = m && m.def, on = d && d.key === N3.SEAL && (d.hwSeals || []).some(function (q) { return q[2] === 'wide' && q[0] === s.x && q[1] === s.y; });
    if (on) { var w = m.at(s.x, s.y - 1); return !(w && w.occCut); } return hung0.apply(this, arguments);
  };

  // ---------------------------------------------------------------- the tables (as js/highway3.js does it)
  HW.ROADS.push(N3.NCUT, N3.SEAL);
  HW.ZONE[N3.NCUT] = HW.ZONE[N3.SEAL] = 'hw3'; // (leg three's own table; its drow wait for flag wordBelow, content/encounters.json: none on this leg till Third Lamp has fallen)
  HW.HELLOS[N3.NCUT] = L.hello; HW.ARRIVE[N3.NCUT] = L.arrive; HW.HELLOS[N3.SEAL] = L.hello2; HW.ARRIVE[N3.SEAL] = L.arrive2; 
  HW.MAPX[N3.NCUT] = function (cx) {
    cx.trig.push({ id: 'hw3nBoots', rect: [20, 28, 4, 1], on: 'step', script: 'hw:sign', text: L.boots, once: true });
    cx.trig.push({ id: 'hw3nMouth', rect: [24, 17, 1, 7], on: 'step', script: 'hw2:ncutMouth', once: true });
    cx.trig.push({ id: 'hw3nCart', rect: [N3.CART[0], N3.CART[1], 1, 2], on: 'use', script: 'hw:sign', text: L.cart });
    cx.trig.push({ id: 'hw3nTurn', rect: N3.TURN.slice(), on: 'step', script: 'hw2:ncutTurn' });
  };
  HW.MAPX[N3.SEAL] = function (cx) {
    cx.trig.push({ id: 'hw3nNeck', rect: [25, 22, 1, 3], on: 'step', script: 'hw:sign', text: L.neck, once: true });
    cx.trig.push({ id: 'hw3nWide', rect: N3.WIDE.slice(), on: 'use', script: 'hw2:wideSeal' });
  };
  HW.USE_NAMES.hw3nCart = 'the tipped cart'; HW.USE_NAMES.hw3nWide = 'the wide seal';
  HW.FLOORX[N3.NCUT] = function (def) { def.rubble = true; };
  HW.FLOORX[N3.SEAL] = function (def) { def.rubble = true; };
  HW.WHEREX[N3.NCUT] = function (t) { return t.x >= 25 ? 'the north cut' : t.y <= 14 ? 'the made road, north' : t.y >= 27 ? 'the made road, south' : 'the made road by the north cut'; };
  HW.WHEREX[N3.SEAL] = function (t) { return t.x >= 25 ? 'the side passage, by the wide seal' : t.x <= 17 ? 'a seal\'s notch' : 'the last stretch below Third Lamp'; };
  var floorOf = function (key, sub) { return { src: key, own: true, map: HW.map(key), door: key, place: 'The Highway', sub: sub, save: false, clock: true, iso: true,
    rate: { squaresPerHour: 500, fightHours: 0.25 }, phase: function () { return 'dark'; }, phaseLine: function () { return ''; }, gates: { south: [21, 42, [0, -1]], north: [21, 1, [0, 1]] } }; };
  M.FLOORS[N3.NCUT] = floorOf(N3.NCUT, 'the third leg, by the north cut');
  M.FLOORS[N3.SEAL] = floorOf(N3.SEAL, 'the third leg, below Third Lamp');
  var UP = [21, 42, [0, -1]], DOWN = [21, 1, [0, 1]];
  HW.NEXT[HW.LEG3].north = { key: N3.NCUT, at: UP, hours: N3.MARCH, lines: [L.marchN] };
  HW.NEXT[N3.NCUT] = { south: { key: HW.LEG3, at: DOWN, hours: N3.MARCH, lines: [L.marchS] }, north: { key: N3.SEAL, at: UP, hours: N3.MARCH, lines: [L.marchN2] } };
  HW.NEXT[N3.SEAL] = { south: { key: N3.NCUT, at: DOWN, hours: N3.MARCH, lines: [L.marchS2] }, north: null }; // (north: Third Lamp, below)

  HW.SCRIPTS2['hw2:ncutMouth'] = function* (B) {
    D.sfx('popup'); B.card(R.wrap([L.mouth]), 360); yield 20;
    // (the king does not go by his own captain without a word; his refusal to go by at all is item 5's, when there is a way in)
    if (HW.kingWalks(B) && !B.roam.flags.captainFound && !B.roam.flags.pyroNorthCut) { B.roam.flags.pyroNorthCut = 1; yield* HW.scene(B, { name: 'Pyro', what: 'at the north cut' }, function* (sc) { yield sc.by(HW.WHO.pyro, [L.pyro], 'grave'); }); }
  };
  HW.SCRIPTS2['hw2:ncutTurn'] = function* (B) { M.stepBack(B); D.sfx('popup'); B.card(R.wrap([L.turn]), 360); yield 20; };
  HW.SCRIPTS2['hw2:wideSeal'] = function* (B) { D.sfx('popup'); B.card(R.wrap([HW.hasLamp(B) ? L.wideLamp : L.wide]), 420); yield 20; };

  // ---------------------------------------------------------------- the stand-ins (art-wanted 142): the boot-marks, and the cart tipped over (Sólskaft's own cart, turned)
  var cartAsked = false;
  var cartPic = function () {
    var sh = D.SHEETS && D.SHEETS.skcart_p1, im = sh && D.images && D.images[sh.image];
    if (!im || !im.naturalWidth) { if (sh && !cartAsked && D.spr && D.spr.load && !D.spr.offline) { cartAsked = true; D.spr.load(sh.image); } return null; }
    return { im: im, b: sh.tiles.hand_cart_y_empty.split(' ')[0].split(',').map(Number) };
  };
  N3.steps = function () { // (six dwarves' boots along N3.BOOTS: [x, y, dx, dy, left or right], in squares; seeded)
    var out = [], P = N3.BOOTS;
    for (var d = 0; d < 6; d++) for (var i = 0; i + 1 < P.length; i++) for (var k = 0; k < 3; k++) {
      var a = P[i], b = P[i + 1], f = (k + noise(d, i * 3 + k) * 0.7) / 3, dx = b[0] - a[0], dy = b[1] - a[1], n = Math.sqrt(dx * dx + dy * dy), off = (d % 3 - 1) * 0.32 + (k % 2 ? 0.09 : -0.09) + (noise(i, d + k) - 0.5) * 0.12;
      out.push([a[0] + dx * f - dy / n * off, a[1] + dy * f + dx / n * off, dx / n, dy / n]);
    }
    return out;
  };
  if (iso && iso.load) {
    var load0 = iso.load;
    iso.load = function (def) {
      var m = load0.apply(this, arguments); if (!def || def.key !== N3.NCUT || !m || !m.props) return m;
      var by = {}; N3.steps().forEach(function (q) { var k = Math.round(q[0]) + ',' + Math.round(q[1]); (by[k] = by[k] || []).push(q); });
      Object.keys(by).forEach(function (k) {
        var xy = k.split(',').map(Number), s = m.at(xy[0], xy[1]); if (!s || !s.open) return;
        m.props.push({ kind: 'hwboots', sq: s, depth: s.x + s.y, layer: -0.9, gz: s.gz, draw: function (ctx) {
          var c = iso.center(s.x, s.y, s.gz);
          by[k].forEach(function (q) {
            var ux = q[0] - s.x, uy = q[1] - s.y, a = iso.toScreen(c.x + (ux - uy) * 32, c.y + (ux + uy) * 16), vx = (q[2] - q[3]) * 32, vy = (q[2] + q[3]) * 16, n = Math.sqrt(vx * vx + vy * vy); vx /= n; vy /= n;
            ctx.fillStyle = 'rgba(14,11,9,0.62)'; // (a sole and a heel, along the way they walked)
            ctx.fillRect(Math.round(a.x + vx * 2 - 1), Math.round(a.y + vy * 2 - 1), 3, 2); ctx.fillRect(Math.round(a.x - 1), Math.round(a.y - 1), 3, 2); ctx.fillRect(Math.round(a.x - vx * 3 - 1), Math.round(a.y - vy * 3), 2, 1);
          });
        } });
      });
      [0, 1].forEach(function (i) { var s = m.at(N3.CART[0], N3.CART[1] + i); if (!s || !s.open) return; s.walk = false; s.pillar = true; s.stands = 'a tipped cart'; });
      var s1 = m.at(N3.CART[0], N3.CART[1] + 1);
      if (s1) m.props.push({ kind: 'hwtipped', sq: s1, depth: s1.x + s1.y + 0.3, gz: s1.gz, draw: function (ctx) {
        var S = cartPic(); if (!S) return; var c = iso.center(N3.CART[0], N3.CART[1] + 0.5, s1.gz), a = iso.toScreen(c.x, c.y), b = S.b;
        ctx.save(); ctx.imageSmoothingEnabled = false; ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(Math.round(a.x), Math.round(a.y + 5), 34, 13, -0.46, 0, 7); ctx.fill();
        ctx.translate(Math.round(a.x), Math.round(a.y - 8)); ctx.transform(1, -0.5, 0, 1, 0, 0); ctx.scale(1, -1); ctx.transform(1, -0.5, 0, 1, 0, 0); // (turned over about the line it lies along: the bed's boards to the wall, the wheels up)
        ctx.drawImage(S.im, b[0], b[1], b[2], b[3], -Math.round(b[2] / 2), -Math.round(b[3] / 2), b[2], b[3]); ctx.restore();
      } });
      m.sorted = null; return m;
    };
  }

  // ================================================================ THIRD LAMP (PLAN 7, QUEUE item 2): the station held, before the word from below
  // His own map of it: `lampcircle` (data/maps.js, 10-07 -- "a tile-by-tile version of the 8-bit 3rd lamp", "go ahead and use the big circle", "the one in the lamp centered between
  // north and south rooms"), turned onto the road by the plan's rule (grid x = the last row less the row, grid y = the last column less the column), three squares of rock either side.
  // Kept: the station whole; eleven squares of the hall south of it; the cavern north of it, stopping short of the black water (QUEUE item 3's own floor). His road is two squares
  // wide here and leg three's four: the paving narrows over the first squares of the south hall.
  // HELD OR NOT IS ASKED IN ONE PLACE, HW.lamp3Held(flags): the bed, the save, the wheel, the lamps, the fire and the people all ask it (QUEUE items 8 and 9 switch it)
  HW.LAMP3 = 'hw_lamp3';
  HW.lamp3Held = function (flags) { return !(flags || {}).wordBelow || !!flags.raidWon; };
  var S3 = HW.STATION3 = { col: 66, w: 24, box: [5, 28, 19, 41], tower: [18, 34], slate: [5, 34], circle: { at: [12, 35], sheet: 'zodiacwheel_p1', state: 'flush' }, hearth: [5, 29], names: [15, 28], litters: [14, 28], king: [14, 31] };
  HW.ROWS[HW.LAMP3] = (function () {
    var src = D.MAPS.lampcircle.rows, n = src.length, rows = [];
    for (var y = 0; y <= S3.col - 13; y++) {
      var r = '';
      for (var x = 0; x < S3.w; x++) {
        var row = n - 1 - (x - 3), ch = row >= 0 && row < n ? src[row].charAt(S3.col - y) : '#';
        if (ch === 'b' || ch === 'D') ch = '#';
        if (y < 3 && Math.abs(x - 11.5) > 2 + y * 1.5) ch = '#';             // (the cavern drawn in to the road at the floor's north edge)
        if (ch === '.' && ((y > 50 && (x === 10 || x === 13)) || (y > 48 && x === 13))) ch = '='; // (leg three's four squares of paving, narrowing to his two)
        if (x === 6 && y >= 12 && y <= 16) ch = '#';                         // (a pocket of his cavern that touches the rest only at a corner: nobody can step into it)
        r += ch;
      }
      rows.push(r);
    }
    return rows;
  })();
  Object.assign(L, { // (the seat's drafts: invented.json hw3n-lamp3-1223; deep.lamp3Arrive, geir1, geirKing and deepRoadPyro are the first game's own)
    marchN3: 'Two hours on the made road, north, with a light ahead the whole way. It does not flicker and it does not seem to get closer, and then it is overhead.',
    marchS3: 'Two hours back down the made road, south, with Third Lamp\'s light behind you.',
    arrive3: 'The paving draws in from four carts\' width to two. Past it the rock has been cut square, and a tower burns in the middle of it.',
    north3: 'North of the lamp the cavern opens out and the road goes on across it, into a dark with a draught in it. Water, somewhere. That is another day\'s road.',
    slate3: 'The seal-ledger: a slate with the leg\'s seals chalked on it, each one with a tick beside it and this week\'s date. One of them has two ticks.',
    tower3: 'The lamp tower. The biggest on the road and the last: it throws its light a bowshot out over the cavern, north, where there is nobody to use it.',
    names3: 'A line of names cut in the station\'s wall, and it is the longest on the road. The last nine are in one hand. The cuts are still pale.',
    litters3: 'Litters, racked, and the poles oiled. Somebody here expects to need them and would rather not be asked.',
    cistern3: 'The cistern, two pools of it cut square, black and quite still. The cold comes up off it.',
    stores3: 'The season\'s stores, crated and corded, each cord sealed with the weigh-house\'s lead. The tally chalked on the nearest has been counted twice today.',
    tallow3: 'Tallow in lamp-lots, each one chalked THREE.',
    hearth3: 'The station\'s hearth, burning low, and three cots by it. One of the watch turns over and does not wake.',
    night3: 'You sleep with the lamp burning over you. Twice in the night somebody walks the whole length of the station, slowly, and walks back.',
    wheel3: 'Set flush in the paving, right across the road, a wheel of signs five paces wide. Every cart that ever came up from Deepholm has gone over it. It is not worn at all.',
    wheel3Lit: 'The great wheel stands a hand above the paving, its signs lit, and the road runs up over it and down again.',
    kingStops: 'Pyro has stopped. He is standing at the edge of the lamp\'s light with his toes just inside it.',
    kingHere: '"I\'ll keep Geir company. He hates that." Pyro looks north, past you. "Go and look at it, if you must. I\'ll be here when you turn round."',
    kingBack3: 'Pyro picks up both maces, says something to Geir that you don\'t catch, and falls in behind you.'
  });
  var who3 = { hw3trooper1: 'A trooper of the watch', hw3trooper2: 'A trooper of the watch' };
  HW.FOLK3 = [
    { id: 'geir', at: [16, 36], dir: 'left', kind: 'trooper', sheet: 'geir_p1', job: 'Geir Silversands, the warden' },
    { id: 'hw3trooper1', at: [14, 41], dir: 'down', kind: 'trooper', sheet: 'trooper_p1', job: who3.hw3trooper1 },
    { id: 'hw3trooper2', at: [9, 28], dir: 'up', kind: 'trooper', sheet: 'trooper_p1', job: who3.hw3trooper2 },
    { id: 'king3', at: S3.king, dir: 'up', kind: 'trooper', sheet: ((DS.DATA.heroes || {}).pyro || {}).sheet || 'pyro_p1', job: 'Pyro', when: function (f) { return !!f.pyroAtThird; } }
  ];
  HW.WORDS3 = {
    geir: ['Forty-one crates. I count them morning and night, and so far it is always forty-one. That is the kind of post I like.'],
    hw3trooper1: ['South\'s the easy watch. Everything that comes from the south is somebody we know.'],
    hw3trooper2: ['You stop hearing the water after a week. Then one night you hear it again, and you\'re up on your feet with your axe and you couldn\'t say why.']
  };
  Object.assign(HW.WHO, { geir: { name: 'Geir Silversands', sheet: 'pt_geir', side: 'right' },
    hw3trooper1: { name: who3.hw3trooper1, sheet: 'pt_dwarf', side: 'right', row: 'trooper' }, hw3trooper2: { name: who3.hw3trooper2, sheet: 'pt_dwarf', side: 'right', row: 'trooper' } });
  HW.folk3Of = function (id) { return HW.FOLK3.filter(function (p) { return p.id === id; })[0] || null; };

  // the station dressed from stock, as Second Lamp is (js/highway2.js): the worked stone round it, the stores where his map stacks them, the fire by the cots
  var WS = 'workedstone_p1', CT = 'skcart_p1', FN = 'skfun_p1', LG = 'sklodge_p1', ST = 'skstreet_p1', LM = 'hwlamp_p1';
  HW.STATIONS[HW.LAMP3] = 1;
  HW.SEALS[HW.LAMP3] = [[10, 50, 'whole'], [S3.slate[0], S3.slate[1], 'slate']];
  HW.ROOMS[HW.LAMP3] = [S3.box.concat(['the station'])];
  HW.DRESSED[HW.LAMP3] = [4, 27, 20, 42];
  HW.FACES[HW.LAMP3] = { 'L:15,27': [LM, 'wall_names_x_1'], 'L:16,27': [LM, 'wall_names_x_2'], 'L:7,27': [ST, 'spear_rack_x'] };
  HW.FIT[HW.LAMP3] = [
    { id: 'store1', k: CT, cells: ['crate_tall'], at: [15, 39] }, { id: 'store2', k: CT, cells: ['crate_tall'], at: [15, 38] }, { id: 'store3', k: CT, cells: ['crate_low'], at: [9, 30] }, { id: 'store4', k: CT, cells: ['crate_tall'], at: [9, 29] }, { id: 'store5', k: CT, cells: ['crate_tall'], at: [8, 36] },
    { id: 'store6', k: CT, cells: ['crate_low'], at: [16, 39], stand: 'the season\'s stores' }, { id: 'store7', k: CT, cells: ['barrel'], at: [16, 40], stand: 'the season\'s stores' }, { id: 'store8', k: CT, cells: ['crate_tall'], at: [17, 40], stand: 'the season\'s stores' }, { id: 'store9', k: CT, cells: ['barrel'], at: [7, 36], stand: 'the season\'s stores' },
    { id: 'tallowA', k: LM, cells: ['tallow_store_shut'], at: [18, 32], stand: 'the tallow store' }, { id: 'tallowB', k: LM, cells: ['tallow_store_open'], at: [19, 32], stand: 'the tallow store' },
    { id: 'hearth', k: LG, cells: ['hearth_x_lit_01', 'hearth_x_lit_02', 'hearth_x_lit_03', 'hearth_x_lit_04'], fps: 6, at: [5, 28], wall: true, stand: 'the hearth' },
    { id: 'table', k: LG, cells: ['table'], at: [7, 33], stand: 'the table' }, { id: 'stool1', k: LG, cells: ['stool_square'], at: [8, 33], stand: 'a stool' },
    { id: 'litters', k: LM, cells: ['litters_racked_x'], at: S3.litters, stand: 'the litters' },
    { id: 'bracketW', k: WS, cells: ['lamp_bracket_x_lit'], fps: 6, at: [9, 28], wall: true, light: 15 }, { id: 'bracketS', k: WS, cells: ['lamp_bracket_y_lit'], fps: 6, at: [5, 38], wall: true, light: 15 }
  ];
  HW.FLOORX[HW.LAMP3] = function (def, flags) {
    var held = HW.lamp3Held(flags);
    def.rubble = true; def.hud = 'Third Lamp'; def.hwDress = HW.LAMP3; def.cots = {}; def.save = held;
    def.tower = S3.tower.concat(held ? [] : ['dark']); def.circle = { at: S3.circle.at.slice(), sheet: S3.circle.sheet, state: flags.lamp3circle ? 'risen' : S3.circle.state };
    flags.lamp3 = 1; // (the first game's flag for Third Lamp reached)
    (def.people || []).forEach(function (p) { var f = HW.folk3Of(p.id); if (f) p.kind = f.kind; });
  };
  HW.MAPX[HW.LAMP3] = function (cx) {
    var t = cx.trig, held = HW.lamp3Held(cx.flags), use = function (id, rect, text) { t.push({ id: id, rect: rect, on: 'use', script: 'hw:sign', text: text }); };
    use('hw3Slate', S3.slate.concat([1, 1]), L.slate3); use('hw3Tower', [S3.tower[0], S3.tower[1] + 1, 1, 1], L.tower3); use('hw3Names', S3.names.concat([2, 1]), L.names3); use('hw3Litters', S3.litters.concat([1, 1]), L.litters3);
    use('hw3Cistern', [17, 28, 2, 2], L.cistern3); use('hw3Stores', [15, 38, 3, 3], L.stores3); use('hw3StoresN', [9, 29, 1, 2], L.stores3); use('hw3StoresW', [7, 36, 2, 1], L.stores3); use('hw3Tallow', [18, 32, 2, 1], L.tallow3);
    if (!held) { cx.npcs = []; return; }
    t.push({ id: 'hw3Hearth', rect: [5, 28, 1, 2], on: 'use', script: 'hw2:hearth3' });
    t.push({ id: 'hw3Wheel', rect: [S3.circle.at[0] - 2, S3.circle.at[1] - 2, 5, 5], on: 'use', script: 'hw2:wheel', n: 3 });
    if (!cx.flags.lamp3Met) t.push({ id: 'hw3Arrive', rect: [5, 40, 15, 1], on: 'step', script: 'hw2:arrive3' });
    (HW.FIT[HW.LAMP3] || []).forEach(function (f) { if (f.light) cx.lights.push({ id: 'hwfit3_' + f.id, kind: 'map', x: f.at[0], y: f.at[1], bright: f.light, dim: f.wall ? f.light * 3 : f.light, color: 'fire', flame: true }); });
    cx.lights.push({ id: 'lamptower3', kind: 'map', x: S3.tower[0], y: S3.tower[1], bright: 30, dim: 30, color: 'fire', flame: true }, { id: 'hearth3', kind: 'map', x: 5, y: 28, bright: 10, dim: 10, color: 'fire', flame: true });
    cx.npcs = HW.FOLK3.filter(function (p) { return !p.when || p.when(cx.flags); }).map(function (p) { return { id: p.id, x: p.at[0], y: p.at[1], look: p.id, dir: p.dir }; });
  };
  Object.assign(HW.USE_NAMES, { hw3Slate: 'the seal-ledger', hw3Tower: 'the lamp tower', hw3Names: 'the names', hw3Litters: 'the litters', hw3Cistern: 'the cistern', hw3Stores: 'the season\'s stores', hw3StoresN: 'the season\'s stores', hw3StoresW: 'the season\'s stores',
    hw3Tallow: 'the tallow store', hw3Hearth: 'the hearth', hw3Wheel: 'the great wheel' });
  HW.WHEREX[HW.LAMP3] = function (t) { return t.y > S3.box[3] ? 'the made road, below the lamp' : t.y >= S3.box[1] ? 'the station' : 'the cavern north of the lamp'; };
  HW.HELLOS[HW.LAMP3] = ''; HW.ARRIVE[HW.LAMP3] = L.arrive3; HW.NORTH[HW.LAMP3] = L.north3;
  HW.ROADS.push(HW.LAMP3);
  M.FLOORS[HW.LAMP3] = { src: HW.LAMP3, own: true, map: HW.map(HW.LAMP3), door: HW.LAMP3, place: 'Third Lamp', sub: 'the last lamp on the king\'s road', save: true, clock: true, iso: true,
    rate: { squaresPerHour: 500, fightHours: 0.25 }, phase: function () { return 'dark'; }, phaseLine: function () { return ''; }, gates: { south: [11, 52, [0, -1]], north: [11, 1, [0, 1]], bay: [11, 39, [0, -1]] } };
  var W3 = D.world;
  if (W3 && W3.DOORS) { W3.DOORS[HW.LAMP3] = { roam: HW.LAMP3, gates: { bay: [0, 1] } }; if (W3.APPROACH) W3.APPROACH[HW.LAMP3] = { mi: 4, z: Infinity }; } // (a door with no site of its own, as the other two lamps')
  HW.NEXT[N3.SEAL].north = { key: HW.LAMP3, at: [11, 52, [0, -1]], hours: N3.MARCH, lines: [L.marchN3] };
  HW.NEXT[HW.LAMP3] = { south: { key: N3.SEAL, at: DOWN, hours: N3.MARCH, lines: [L.marchS3] }, north: null }; // (leg four: QUEUE item 3)
  HW.LAMPS[3] = { key: HW.LAMP3, at: S3.circle.at, face: [0, 1], name: 'THIRD LAMP', reached: 'lamp3', lit: 'lamp3circle', needsLit: false, warden: 'Geir', npc: 'geir', open: HW.lamp3Held, text: L.wheel3, textLit: L.wheel3Lit };

  // the arrival, once; the hearth; the people and their words
  HW.arrive3 = function* (B) {
    var f = B.roam.flags; if (f.lamp3Met || !HW.lamp3Held(f)) return; f.lamp3Met = 1; D.sfx('popup');
    yield* HW.scene(B, { name: 'Geir Silversands', what: 'at Third Lamp' }, function* (sc) {
      yield sc.narr([R.say8('deep.lamp3Arrive')]); if (HW.kingWalks(B)) yield sc.by(HW.WHO.geir, [R.say8('deep.geirKing')], 'dry'); yield sc.by(HW.WHO.geir, [R.say8('deep.geir1')], 'uneasy');
    });
  };
  HW.SCRIPTS2['hw2:arrive3'] = function* (B) { yield* HW.arrive3(B); };
  HW.SCRIPTS2['hw2:hearth3'] = function* (B) {
    var a = yield { prompt: { who: B.roam.token, title: 'THE HEARTH', lines: R.wrap([L.hearth3]), opts: [{ label: 'SLEEP HERE', value: 0 }, { label: 'NOT YET', value: 1 }] } }; if (a !== 0) return;
    B.card(R.wrap([L.night3]), 300); yield 40; yield* M.sleep(B); // (Third Lamp's night talked through: QUEUE item 16)
  };
  var T = D.town, people3 = T.people, fire3 = T.fire;
  T.people = function (B) {
    people3.apply(this, arguments); if (!R.def || R.def.key !== HW.LAMP3) return; var want = [];
    B.units.forEach(function (u) { var f = typeof u.npc === 'string' && HW.folk3Of(u.npc); if (!f) return; u.sheet = f.sheet; u.name = f.job; want.push(f.sheet); });
    if (want.length && D.spr && D.spr.prefetch) D.spr.prefetch(want);
  };
  T.fire = function* (B, trig) {
    var def = R.def, f = def && def.key === HW.LAMP3 && trig.town === 'talk' ? HW.folk3Of(trig.npc) : null; if (!f) { yield* fire3.apply(this, arguments); return; }
    var u = B.units.filter(function (x) { return x.npc === trig.npc; })[0], t = B.roam.token, flags = B.roam.flags; if (u && !u.holdFacing) u.facing = D.spr.facingFor(t.x - u.x, t.y - u.y);
    if (trig.npc === 'geir' && !flags.lamp3Met) { yield* HW.arrive3(B); return; }
    if (trig.npc === 'king3') { yield* HW.scene(B, { name: 'Pyro', what: HW.where(def.key) }, function* (sc) { yield sc.by(HW.WHO.pyro, [L.kingHere], 'attentive'); }); return; }
    var who = HW.WHO[trig.npc], g = trig.npc === 'geir', spin = g && HW.wardenSpinDue(flags, 3), nod = g && HW.wardenNodDue(flags, 3);
    var r = yield* HW.scene(B, { name: who.name, what: HW.where(def.key) }, function* (sc, res) { yield sc.by(who, HW.WORDS3[trig.npc], who.row || 'attentive'); if (spin) res.to = yield* HW.wardenAsk(sc, who, B, 3); else if (nod) yield sc.by(who, [HW.WARDEN_SPIN.nod], 'attentive'); });
    if (r && r.to) yield* HW.wardenSpin(B, 3, r.to);
  };

  // THE KING STOPS AT THIRD LAMP ("That's Deepholm's road. I don't walk it"): the first walk to the north end with him along he says so and stays, a figure in the station
  // (flags.pyroAtThird, his own -- the Cut's pyroWaits is cleared on the General's floor); he falls in again when the party leaves south, or by the wheel
  HW.kingRejoins = function (B) { var f = B.roam.flags; if (!f.pyroAtThird) return false; delete f.pyroAtThird; B.units = B.units.filter(function (u) { return u.npc !== 'king3'; }); D.grid.setup(B.map, B.units); M.guestIn(B, 'pyro'); B.card(R.wrap([L.kingBack3]), 300); return true; };
  var trigger3n = M.trigger;
  M.trigger = function* (B, trig, at) {
    if (R.def && R.def.key === HW.LAMP3) {
      if (trig.script === 'hw:north' && HW.kingWalks(B)) {
        M.stepBack(B); B.roam.flags.pyroAtThird = 1;
        yield* HW.scene(B, { name: 'Pyro', what: 'at the edge of the light' }, function* (sc) { yield sc.narr([L.kingStops]); yield sc.by(HW.WHO.pyro, [R.say8('deep.deepRoadPyro')], 'grave'); });
        M.guestOut(B, 'pyro'); var t = B.roam.token; if (B.roam.hour == null) B.roam.hour = M.hourNow(R.q, B); /* (a test door's hour kept over the relaying: M.go carries it once the floor has one) */ yield* M.go(B, HW.LAMP3, [t.x, t.y], [0, -1], [], null, { quiet: true }); return; // (the floor laid again, and he stands on it)
      }
      if (trig.script === 'hw:back' && HW.kingRejoins(B)) yield 30;
    }
    yield* trigger3n.apply(this, arguments);
  };
  var cross3 = HW.crossShow, free3 = HW.spinsFree;
  HW.crossShow = function* (B, n) { if (n === 3 && HW.kingRejoins(B)) yield 30; return yield* cross3.apply(this, arguments); };
  HW.spinsFree = function (B) { return free3.apply(this, arguments) || !!(R.def && R.def.key === HW.LAMP3 && B.roam.flags.pyroAtThird); }; // (the king standing there: "Not a coin, in that company")
})();
