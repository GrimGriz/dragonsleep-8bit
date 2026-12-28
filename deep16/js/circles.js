/* DEEP16 — the dwarves' circles and the lamp towers (10-07). Griz: "The dwarves have put teleportation circles at the lamps, and we'll
   use this for the one at the third lamp they use to get to the battle at the edifice" -- and the big one is the entrance at the
   lobstamonkee lighthouse, "the room under the light ... with the big portal they jump into".

   A map's `circle: { at: [gx, gy], sheet, sign, state }` lays his zodiac wheel (tools/wheel-sheet.py: zodiacwheel_p1 five squares
   across, zodiacwheel3_p1 three) in the floor with its middle on `at`'s square: `flush` (the default) lies in the floor, dormant, its
   colours pulled to the floor's ("one without the edge that blends in with the surroundings"); `risen` stands on its ledge with the
   highlight lit. `sign` is the one under the highlight (the sheet's `signs`; Pisces unless named). The door `&circle=risen` shows a
   map's circle risen. It is drawn on the ground (under the walls, the props and everyone standing on it) and its squares are floor.

   A map's `tower: [gx, gy]` stands a lamp tower on that square (the 8-bit game's lampTower: Third Lamp's, "a tower burning"): dwarf-
   cut stone, its lamp lit at the top, half cover like a stalagmite. Its light is the map's own `lights` entry. Since 10-14 it is the art
   desk's drawing, lamptower_p1 (tools/roadprops-sheet.py; the code-drawn tower only while the sheet loads); `tower: [gx, gy, 'dark']`
   stands it gone out (the 8-bit's lampTowerDark).

   The road's props (10-14, the art desk's ART-59 and ART-60, deep16-art-wanted.md §8; the party-token map lane §7): a map's `tents`,
   `heaps`, `rubble`, `fire` and `bones` (below, "the road's props"). */
'use strict';
(function () {
  var D = window.D16, iso = D.iso;
  var C = D.circles = {};

  function P(r, i) { return D.PAL.ramps[r][i]; }
  function sheet(c) { return D.SHEETS && D.SHEETS[c.sheet]; }

  // the rise rows that match the floor it lies in: dressed stone (the dwarves' cut floors, drawn in silver) or the cave's brown
  C.riseOf = function (c, sh) {
    var q = iso.map && iso.map.at(c.at[0], c.at[1]), dressed = c.floor ? c.floor === 'dressed' : !!(q && (q.ch === '=' || q.ch === 'd'));
    return dressed && sh.anims.riseDressed ? 'riseDressed' : 'rise';
  };

  // ------------------------------------------------------------------ the circle in a fight: its state, and set going
  // B.circle (made on first sight of a map's `circle`): state 'flush' | 'rising' | 'risen' | 'spinning' | 'sinking'; `a` the angle it
  // stands at (degrees clockwise, 30 a sign: rest[k] under the highlight at 30k); `i` the rise row. The time is the wall clock's, so a
  // beat plays at its own pace whatever the fight's frame rate (the storyboard's motion, tools/wheel-play.html).
  var RISE_FPS = 12;
  function now() { return performance.now() / 1000; }
  C.run = function (B) {
    var c = B && B.map && B.map.def && B.map.def.circle; if (!c) return null;
    if (!B.circle) {
      var sh = sheet(c), q = new URLSearchParams(location.search).get('circle'), k = sh ? Math.max(0, sh.rest.indexOf(c.sign || 'pisces')) : 0;
      B.circle = { c: c, state: q === 'risen' ? 'risen' : c.state || 'flush', a: 30 * k, i: 0, v: 0 };
    }
    return B.circle;
  };
  C.sign = function (B) { var r = C.run(B), sh = r && sheet(r.c); return sh ? sh.rest[((Math.round(r.a / 30) % 12) + 12) % 12] : null; };
  C.rise = function (B, done) { var r = C.run(B); if (!r) return done && done(); r.state = 'rising'; r.t0 = now(); r.done = done; };
  C.sink = function (B, done) { var r = C.run(B); if (!r) return done && done(); r.state = 'sinking'; r.t0 = now(); r.done = done; };
  // a spin to `sign` (null: the one it is on): a kick to speed in a quarter second, then slowing to a stop; o.dir -1 counter-clockwise
  // (the same frames played the other way), o.turns whole turns first, o.T its seconds
  C.spin = function (B, sign, o, done) {
    var r = C.run(B); if (!r) return done && done();
    o = o || {}; var sh = sheet(r.c), dir = o.dir || 1, t1 = 0.25, T = o.T || 3.6, turns = o.turns == null ? 3 : o.turns;
    var want = 30 * Math.max(0, sh.rest.indexOf(sign || C.sign(B))), d = ((dir * (want - r.a)) % 360 + 360) % 360 + 360 * turns;
    r.sp = { t0: now(), from: r.a, d: d, dir: dir, T: T, t1: t1, vmax: d / (t1 / 2 + (T - t1) / 3) }; r.state = 'spinning'; r.done = done;
  };
  // set going from flush: rise, then spin
  C.wake = function (B, sign, o, done) { var r = C.run(B); if (!r) return done && done(); if (r.state === 'flush') C.rise(B, function () { C.spin(B, sign, o, done); }); else C.spin(B, sign, o, done); };
  C.busy = function (B) { var r = B && B.circle; return !!(r && (r.state === 'rising' || r.state === 'sinking' || r.state === 'spinning')); };
  function step(r) {
    var sh = sheet(r.c), R = sh ? sh.anims.rise.frames : 8, t = now() - r.t0, fin = null;
    r.v = 0;
    if (r.state === 'rising') { r.i = Math.min(R - 1, Math.floor(t * RISE_FPS)); if (t * RISE_FPS >= R) { r.state = 'risen'; fin = r.done; } }
    else if (r.state === 'sinking') { r.i = Math.max(0, R - 1 - Math.floor(t * RISE_FPS)); if (t * RISE_FPS >= R) { r.state = 'flush'; r.i = 0; fin = r.done; } }
    else if (r.state === 'spinning') {
      var s = r.sp, tt = now() - s.t0, u;
      if (tt >= s.T) { r.a = ((s.from + s.dir * s.d) % 360 + 360) % 360; r.state = 'risen'; fin = r.done; }
      else if (tt < s.t1) { r.a = s.from + s.dir * s.vmax * tt * tt / (2 * s.t1); r.v = s.vmax * tt / s.t1; }
      else { u = (s.T - tt) / (s.T - s.t1); r.a = s.from + s.dir * s.vmax * (s.t1 / 2 + (s.T - s.t1) / 3 * (1 - u * u * u)); r.v = s.vmax * u * u; }
    }
    if (fin) { r.done = null; fin(); }
  }
  // the sheet cell to draw now: flush, rising and sinking are the rise rows for the floor; risen and spinning a spin frame (the blur
  // row above 400 degrees a second -- sharp frames stepped faster than half a cell a tick read as the wheel going backwards)
  C.cell = function (r) {
    var sh = sheet(r.c); if (!sh) return null;
    var k = ((Math.round(r.a / 30) % 12) + 12) % 12;
    if (r.state === 'flush' || r.state === 'rising' || r.state === 'sinking') return { sh: sh, sx: k * sh.fw, sy: (sh.anims[C.riseOf(r.c, sh)].row + (r.state === 'flush' ? 0 : r.i)) * sh.fh };
    var n = sh.anims.spin.frames, f = ((Math.round(r.a / sh.degPerFrame) % n) + n) % n, row = r.v > 400 ? sh.anims.blur.row : sh.anims.spin.row;
    return { sh: sh, sx: (f % sh.cols) * sh.fw, sy: (row + Math.floor(f / sh.cols)) * sh.fh };
  };
  C.draw = function (ctx, B) {
    var r = C.run(B); if (!r) return;
    step(r);
    var cell = C.cell(r); if (!cell) return;
    var im = D.images && D.images[cell.sh.image]; if (!im || !im.naturalWidth) { if (D.spr && !im) D.spr.load(cell.sh.image); return; }   // (a sheet no figure asked for: fetched now, drawn when it lands)
    var c = r.c, p = iso.center(c.at[0], c.at[1], iso.map ? iso.map.gz(c.at[0], c.at[1]) : 0), s = iso.toScreen(p.x, p.y);
    ctx.drawImage(im, cell.sx, cell.sy, cell.sh.fw, cell.sh.fh, Math.round(s.x - cell.sh.ax), Math.round(s.y - cell.sh.ay), cell.sh.fw, cell.sh.fh);
  };
  // the hub, the hole they go in and out by: its middle on the risen face (screen px) and its half-axes
  C.hub = function (B) {
    var r = C.run(B); if (!r) return null;
    var sh = sheet(r.c), c = r.c, p = iso.center(c.at[0], c.at[1], iso.map ? iso.map.gz(c.at[0], c.at[1]) : 0), s = iso.toScreen(p.x, p.y), A = 142 / 316 * sh.squares * 32 * Math.SQRT2 / 2 * (iso.inWorld ? 1 : iso.zoom);
    return { x: s.x, y: s.y - (r.state === 'flush' ? 0 : sh.lift), A: A, B: A / 2 };
  };

  // ------------------------------------------------------------------ the lamp tower
  var TOWER = null;
  function towerCanvas() {           // the stone, drawn once: a plinth, a banded shaft, a capital, the lamp's cage (its glass and flame per frame)
    if (TOWER) return TOWER;
    var w = 40, h = 92, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    var x = cv.getContext('2d'), cx = w / 2, by = h - 6;
    function r(col, x0, y0, ww, hh) { x.fillStyle = col; x.fillRect(x0, y0, ww, hh); }
    // the plinth: a low block on the square, its top lit from the upper left
    for (var i = 0; i < 6; i++) { r(P('silver', 2), cx - 16 + i, by - 2 + Math.floor(i / 2), 1, 6); }
    r(P('silver', 3), cx - 14, by - 4, 14, 6); r(P('silver', 2), cx, by - 4, 14, 6); r(P('silver', 4), cx - 14, by - 5, 28, 1);
    // the shaft: dwarf-cut blocks, a lit face and a shadowed one, a mortar line every seven
    var top = 22;
    r(P('silver', 4), cx - 8, top, 8, by - 5 - top); r(P('silver', 3), cx, top, 8, by - 5 - top);
    for (var y = by - 12; y > top; y -= 7) { r(P('silver', 2), cx - 8, y, 16, 1); r(P('silver', 2), cx + ((y / 7) % 2 ? -3 : 2), y - 6, 1, 6); }
    r(P('silver', 5), cx - 8, top, 1, by - 5 - top);                                           // the lit edge
    // the capital: a wider ledge the lamp sits on
    r(P('silver', 5), cx - 11, top - 3, 22, 1); r(P('silver', 4), cx - 11, top - 2, 11, 3); r(P('silver', 2), cx, top - 2, 11, 3);
    // the cage: four posts and a roof, the glass left for the flame
    r(P('outline', 0), cx - 7, top - 17, 14, 1); r(P('outline', 0), cx - 5, top - 19, 10, 2); r(P('gold', 1), cx - 1, top - 21, 2, 2);
    r(P('outline', 0), cx - 7, top - 16, 1, 13); r(P('outline', 0), cx + 6, top - 16, 1, 13); r(P('outline', 0), cx - 1, top - 16, 1, 13);
    r(P('outline', 0), cx - 7, top - 4, 14, 1);
    TOWER = { canvas: cv, ax: cx, ay: by, top: top };
    return TOWER;
  }
  var TOWER_SHEET = 'lamptower_p1';
  function towerProp(m, at, B) {
    var sq = m.at(at[0], at[1]);
    return { kind: 'tower', sq: sq, depth: at[0] + at[1] + 0.5, gz: sq.gz, draw: function (ctx) {
      var out = at[2] === 'dark' || !!(D.battle && D.battle.lampOut), sh = D.SHEETS && D.SHEETS[TOWER_SHEET];   // (out: the game show's end, js/gameshow.js)
      if (out && at[3] && sheetAt(ctx, at[3], 'dark', 0, at[0], at[1], sq.gz)) return; // (put out on purpose: a sheet of its own, Third Lamp's silk -- js/raid.js)
      if (sh && sheetAt(ctx, TOWER_SHEET, out ? 'dark' : 'lit', out ? 0 : Math.floor(now() * sh.anims.lit.fps + at[0] * 1.7) % sh.anims.lit.frames, at[0], at[1], sq.gz)) return;
      var T = towerCanvas(), p = iso.center(at[0], at[1], sq.gz), s = iso.toScreen(p.x, p.y), x0 = Math.round(s.x - T.ax), y0 = Math.round(s.y - T.ay);
      ctx.drawImage(T.canvas, x0, y0);
      var t = Date.now() / 16, fl = Math.sin(t / 5 + at[0]) + Math.sin(t / 3.1);
      var gx = x0 + T.ax, gy = y0 + T.top - 16;                                                  // the glass: gold, the flame in it
      if (out) { ctx.fillStyle = P('silver', 1); ctx.fillRect(gx - 6, gy, 12, 12); return; }
      ctx.fillStyle = P('gold', 3); ctx.fillRect(gx - 6, gy, 5, 12); ctx.fillRect(gx, gy, 6, 12);
      ctx.fillStyle = P('gold', 4); ctx.fillRect(gx - 6, gy, 1, 12);
      ctx.fillStyle = P('fire', 1); ctx.fillRect(gx - 3, gy + 4 - (fl > 0.8 ? 1 : 0), 6, 7);
      ctx.fillStyle = P('fire', 2); ctx.fillRect(gx - 2, gy + 6 - (fl > 0.3 ? 1 : 0), 4, 4);
      ctx.fillStyle = P('bone', 2); ctx.fillRect(gx - 1, gy + 8, 2, 2);
      ctx.globalAlpha = 0.18 + 0.06 * fl; ctx.fillStyle = P('fire', 2);                       // its glow round the cage
      ctx.beginPath(); ctx.ellipse(gx, gy + 6, 16, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    } };
  }

  // ------------------------------------------------------------------ the Game Show's props: the supply chest and the camp cots (10-07)
  // Griz's generated sheets, cut by tools/gsprops-sheet.py: gschest_p1 (shut, thump, open, opened) and gsbed_p1 (a, b: the two diagonals).
  // A map's `chest: [gx, gy]` stands the chest on that square (not walked through, half cover, as a crate). A map's `cots: { sheet, b }`
  // draws its cots -- the `y` squares, iso.js's timber crib everywhere else -- from the sheet, each lying along the grid's x (row a), or
  // along its y for the squares `b` names. The chest plays by D.circles.chest(B, what): 'thump', something lands in it from above (then
  // shut again); 'open', the lid up on its glow (opened flickers until it is closed); 'close', the lid down. Its glow is the
  // sheet's own, no light on the field: a light is the fight's (sight, js/light.js), and a second one over the tower's drew the floor blue.
  function sheetCell(ctx, name, row, f, sq) { sheetAt(ctx, name, row, f, sq.x, sq.y, sq.gz); }
  // a prop sheet's frame with its anchor on the point (gx, gy) of the grid (a square's middle, or between two: Tent A's); false while the
  // sheet or its picture is not in yet. A frame off the canvas being drawn is skipped (the road's big floors, iso.draw's own bound).
  function sheetAt(ctx, name, row, f, gx, gy, gz) {
    var sh = D.SHEETS && D.SHEETS[name]; if (!sh) return false;
    var im = D.images && D.images[sh.image]; if (!im || !im.naturalWidth) { if (D.spr && !im) D.spr.load(sh.image); return false; }
    var p = iso.center(gx, gy, gz), s = iso.toScreen(p.x, p.y), x0 = Math.round(s.x - sh.ax), y0 = Math.round(s.y - sh.ay);
    var vw = iso.inWorld ? D.W / iso.zoom : D.W, vh = iso.inWorld ? D.H / iso.zoom : D.H;
    if (x0 >= vw || y0 >= vh || x0 + sh.fw <= 0 || y0 + sh.fh <= 0) return true;
    ctx.drawImage(im, f * sh.fw, sh.anims[row].row * sh.fh, sh.fw, sh.fh, x0, y0, sh.fw, sh.fh);
    return true;
  }
  var CHEST = 'gschest_p1';
  function chestFrame(st, sh) {      // the row and frame to draw now; a row played out goes on to the next it names
    var a = sh.anims[st.row], f = Math.floor((now() - st.t0) * a.fps);
    if (st.row === 'opened') return { row: st.row, f: f % a.frames };
    if (f >= a.frames && st.then) { st.row = st.then; st.then = null; st.back = false; st.t0 = now(); return chestFrame(st, sh); }
    f = Math.min(f, a.frames - 1);
    return { row: st.row, f: st.back ? a.frames - 1 - f : f };
  }
  function chestProp(m, sq) {
    var st = { row: 'shut', t0: 0, back: false, then: null };
    return { kind: 'chest', sq: sq, st: st, depth: sq.x + sq.y + 0.5, gz: sq.gz, draw: function (ctx) {
      var sh = D.SHEETS && D.SHEETS[CHEST]; if (!sh) return;
      var c = chestFrame(st, sh); sheetCell(ctx, CHEST, c.row, c.f, sq);
    } };
  }
  C.chest = function (B, what) {
    var p = B && B.map && B.map.chest; if (!p) return false;
    var st = p.st, open = st.row === 'opened' || (st.row === 'open' && !st.back);
    if (what === 'thump') {
      if (open) { D.sfx('chest'); return true; }                     // (an open chest: it lands, and the jingle says so)
      st.row = 'thump'; st.then = 'shut'; st.back = false; st.t0 = now(); D.sfx('bump');
    } else if (what === 'open') {
      if (open) return true;
      st.row = 'open'; st.then = 'opened'; st.back = false; st.t0 = now(); D.sfx('chest');
    } else if (what === 'close') {
      if (!open) return true;
      st.row = 'open'; st.then = 'shut'; st.back = true; st.t0 = now(); D.sfx('bump');
    } else return false;
    return true;
  };
  C.chestOpen = function (B) { var p = B && B.map && B.map.chest; return !!(p && (p.st.row === 'opened' || (p.st.row === 'open' && !p.st.back))); };
  function cotProp(sq, row, sheet) {
    return { kind: 'cot', sq: sq, depth: sq.x + sq.y + 0.5, gz: sq.gz, draw: function (ctx) { sheetCell(ctx, sheet, row, 0, sq); } };
  }

  // ------------------------------------------------------------------ the road's props (10-14): the art desk's ART-59 and ART-60
  // tools/roadprops-sheet.py cuts rubble_p1 (scatterA, scatterB: flat, ankle high; heapA-C: waist high) and goblincamp_p1 (tentA on two
  // squares, tentB on one, bones, the fire's six frames). A map names them:
  //   `tents: [[gx, gy, 'a'|'b']]`     a hide tent: 'a' on (gx, gy) and the square in front of it, (gx, gy + 1) -- its ridge along the
  //                                     grid's y, its open end to the lower left; 'b' on its one square, its flap to the lower right
  //   `heaps: [[gx, gy, 'a'|'b'|'c']]` a waist-high heap of fallen stone on its square
  //                                     Both stand in the way (half cover, as a stalagmite); the map's rows give their squares `P` and the
  //                                     prop is drawn for its stalagmite.
  //   `rubble: true | [[gx, gy]]`      broken stone (Scatter A or B by the square) on the map's `r` -- every one, or those named -- where a
  //                                     wall or the road was broken through (Griz, 10-14: "they're for when walls get broken through mainly"),
  //                                     drawn for iso.js's loose stones; the rough ground's rules unchanged
  //   `fire: [gx, gy]`                 a campfire in its ring of stones: difficult ground that burns (js/oil.js, the campfire); its light is the
  //                                     map's `lights` entry
  //                                     (`fireOwn: true`: the floor draws its own fire on that square, the duergar's pot: js/warway.js)
  //   `bones: [[gx, gy]]`              gnawed bones on the floor, a look
  var RUBBLE = 'rubble_p1', CAMP = 'goblincamp_p1', WAGON = 'dmwagon_p1';
  function standProp(sq, sheet, row, gx, gy, front) {     // front: the square nearest the camera, for the sort
    return { kind: 'roadprop', sq: sq, depth: front.x + front.y + 0.5, gz: sq.gz, draw: function (ctx) {
      var sh = D.SHEETS && D.SHEETS[sheet], a = sh && sh.anims[row];
      sheetAt(ctx, sheet, row, a && a.frames > 1 ? Math.floor(now() * a.fps + gx * 1.3 + gy * 0.7) % a.frames : 0, gx, gy, sq.gz);
    } };
  }
  function flatProp(sq, sheet, row) {                      // on the ground: drawn before anyone standing on the square or beside it
    return { kind: 'roadprop', row: row, sq: sq, depth: sq.x + sq.y, layer: -1, gz: sq.gz, draw: function (ctx) { sheetAt(ctx, sheet, row, 0, sq.x, sq.y, sq.gz); } };
  }
  function roadProps(m, def) {
    if (!(def.tents || def.heaps || def.rubble || def.fire || def.bones || def.wagon)) return;
    var taken = {}, drop = {}, cover = {}, key = function (x, y) { return x + ',' + y; };
    function stand(sq, what) { sq.walk = false; sq.pillar = true; sq.stands = what; taken[key(sq.x, sq.y)] = 1; }
    (def.tents || []).forEach(function (t) {
      var sq = m.at(t[0], t[1]); if (!sq) return;
      if (t[2] === 'b') { stand(sq, 'a hide tent'); m.props.push(standProp(sq, CAMP, 'tentB', t[0], t[1], sq)); return; }
      var fq = m.at(t[0], t[1] + 1) || sq;
      stand(sq, 'a hide tent'); stand(fq, 'a hide tent');
      m.props.push(standProp(sq, CAMP, 'tentA', t[0], t[1] + 0.5, fq));
    });
    (def.heaps || []).forEach(function (h) {
      var sq = m.at(h[0], h[1]); if (!sq) return;
      stand(sq, 'a heap of fallen stone'); m.props.push(standProp(sq, RUBBLE, 'heap' + String(h[2] || 'a').toUpperCase(), h[0], h[1], sq));
    });
    if (def.rubble) { // (`rubble: 'chips'`: Scatter A alone, the chips and cobbles -- a field's own rough ground, no wall broken through: THE WORLD's road fields, js/world.js W.fieldArt, 12-04)
      var named = Array.isArray(def.rubble) ? def.rubble.map(function (q) { return key(q[0], q[1]); }) : null, chips = def.rubble === 'chips';
      m.sq.forEach(function (s) {
        if (s.ch !== 'r' || (named && named.indexOf(key(s.x, s.y)) < 0)) return;
        drop[key(s.x, s.y)] = 1;
        m.props.push(flatProp(s, RUBBLE, !chips && D.hash('scatter' + s.x + ',' + s.y) % 2 ? 'scatterB' : 'scatterA'));
      });
    }
    if (def.fire) { var fs = m.at(def.fire[0], def.fire[1]); if (fs) { fs.difficult = true; fs.campfire = true; m.campfires = [[fs.x, fs.y]]; if (!def.fireOwn) m.props.push(standProp(fs, CAMP, 'fire', def.fire[0], def.fire[1], fs)); } }   // (its rules: js/oil.js, the campfire)
    (def.bones || []).forEach(function (b) { var bs = m.at(b[0], b[1]); if (bs) m.props.push(flatProp(bs, CAMP, 'bones')); });
    // THE DOMINION'S PRISON WAGON (2026-11-25, the cutter seat cutter-1125b; art-wanted 107, the art desk's ART-169, tools/dmwagon-sheet.py): `wagon: [x0, y0,
    // piece]` lays dmwagon_p1's piece over the map's two-by-two W at x0..x0+1, y0..y0+1 -- its anchor the footprint's centre, iso.center(x0 + 0.5, y0 + 0.5),
    // sorted by its front square -- and the W squares' own drawn wagon (js/iso.js BLOCK.W) goes; the squares' rules stay (they stand: "the wagon")
    if (def.wagon) {
      var wg = def.wagon, w0 = m.at(wg[0], wg[1]), wf = m.at(wg[0] + 1, wg[1] + 1);
      if (w0 && wf) {
        [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(function (d) { cover[key(wg[0] + d[0], wg[1] + d[1])] = 1; });
        m.props.push(standProp(w0, WAGON, wg[2] || 'dmwagon_ne', wg[0] + 0.5, wg[1] + 0.5, wf));
      }
    }
    m.props = m.props.filter(function (p) {                // (the stalagmite a tent or heap stands for, the loose stones the scatter is drawn for, the wagon's block)
      return !((p.kind === 'pillar' && taken[key(p.sq.x, p.sq.y)]) || (p.kind === 'stone' && drop[key(p.sq.x, p.sq.y)]) || (p.kind === 'block' && cover[key(p.sq.x, p.sq.y)]));
    });
    m.sorted = null;
  }
  // the lazy sheets (js/sprites.js S.gate, 10-03): a fight on a map that stands the tower or the road's props asks for their sheets with
  // its figures, so its first frame waits for them and its first draw fetches nothing (dev/bench16.js mode=lazy1003 fights on the breach)
  C.propSheets = function (def) {
    var out = [];
    if (def.tower) { out.push(TOWER_SHEET); if (def.tower[3]) out.push(def.tower[3]); }
    if (def.tents || (def.fire && !def.fireOwn) || def.bones) out.push(CAMP);
    if (def.rubble || def.heaps) out.push(RUBBLE);
    if (def.wagon) out.push(WAGON);
    return out;
  };
  var sheets0 = D.Battle.prototype.sheets;
  D.Battle.prototype.sheets = function () {
    var r = sheets0.apply(this, arguments), def = this.map && this.map.def;
    if (def) C.propSheets(def).forEach(function (n) { if (r.now.indexOf(n) < 0) r.now.push(n); r.soon = r.soon.filter(function (s) { return s !== n; }); });
    return r;
  };

  // a map's tower: on its square at load, standing (not walked through; half cover, as a stalagmite); its chest and its cots the same way
  var load0 = iso.load;
  iso.load = function (def) {
    var m = load0.apply(this, arguments);
    if (def.tower) { var sq = m.at(def.tower[0], def.tower[1]); if (sq) { sq.walk = false; sq.pillar = true; sq.stands = 'the lamp tower'; m.props.push(towerProp(m, def.tower)); m.sorted = null; } }
    if (def.chest) { var cq = m.at(def.chest[0], def.chest[1]); if (cq) { cq.walk = false; cq.pillar = true; cq.stands = 'the supply chest'; m.chest = chestProp(m, cq); m.props.push(m.chest); m.sorted = null; } }
    if (def.cots) {
      var isB = function (s) { return (def.cots.b || []).some(function (q) { return q[0] === s.x && q[1] === s.y; }); };
      m.props = m.props.filter(function (p) { return !(p.kind === 'block' && p.sq.ch === 'y'); });   // (the crib's drawing; the square's rules stay)
      m.sq.forEach(function (s) { if (s.ch === 'y') { s.stands = 'a cot'; if ((def.cots.off || []).some(function (q) { return q[0] === s.x && q[1] === s.y; })) return; m.props.push(cotProp(s, isB(s) ? 'b' : 'a', def.cots.sheet || 'gsbed_p1')); } });
      m.sorted = null;
    }
    roadProps(m, def);
    return m;
  };

  // the circle on the ground, under the spell grounds and the rings (js/looks.js LK.ground, drawn after the floor and before anyone standing)
  if (D.looks && D.looks.ground) {
    var ground0 = D.looks.ground;
    D.looks.ground = function (ctx, B, onSq) { C.draw(ctx, B); return ground0.apply(this, arguments); };
  }
})();
