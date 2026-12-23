/* DEEP16 -- THE HIGHWAY, LEG THREE, NORTH: the road past the General's opening, to the last stretch below Third Lamp (2026-12-23, a builder seat on the road to Deepholm's door;
   cloud-notes/road-to-deepholm/PLAN.md 1 and 6). Griz, 12-23: "build us all the way to the door of deepholm, with art asks assumed and code drawn stand-ins".
     hw_ncut      the made road by the NORTH CUT (RULED 10-14, "the north cut past Second Lamp"): a rough side cut in the east wall, a hand cart tipped at its mouth, a garrison's
                  boot-marks going in and none coming out. Walked into as far as its turn; Halldor and his six are QUEUE item 5's (hw_pinned opens at N3.TURN)
     hw_sealroad  the last stretch below Third Lamp: the leg's seals, whole, and one of them three paces wide across the neck of a side passage. The drow come through it later
                  (QUEUE item 8, flag wordBelow; the Cocoon Gallery behind it, item 10, opens at N3.WIDE)
   The grid's eye looks from the south-east: the road-side face of an EAST wall is never seen (js/highway2.js, the fresh breach's hole). So the neck leaves the road east and bends
   north, and the wide seal stands across its NORTH end, facing the eye, with the rock behind it left whole for the gallery.
   Two hours a march from the opening on: three from Second Lamp, then two and two and two to Third Lamp, nine for the leg as leg two is (the briefing seat, 12-23). No saves here. */
'use strict';
(function () {
  var D = window.D16, M = D.mines, HW = D.highway, R = D.roam, iso = D.iso;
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
    wideLamp: 'The Ledger-Lamp finds it before you do: white, all three signs, edge to edge. Whole. But the light goes a finger deep into the cracks round it, and there is rough stone behind, never dressed, and in the cracks a grey thread or two. Old silk.',
    north: 'Far up the road there is Third Lamp\'s light, small as a pinhead. That is the last march of this leg, and it is not this one.'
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
  HW.HELLOS[N3.NCUT] = L.hello; HW.ARRIVE[N3.NCUT] = L.arrive; HW.HELLOS[N3.SEAL] = L.hello2; HW.ARRIVE[N3.SEAL] = L.arrive2; HW.NORTH[N3.SEAL] = L.north;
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
  HW.NEXT[N3.SEAL] = { south: { key: N3.NCUT, at: DOWN, hours: N3.MARCH, lines: [L.marchS2] }, north: null }; // (Third Lamp: QUEUE item 2)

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
})();
