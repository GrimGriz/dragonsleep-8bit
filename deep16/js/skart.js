/* DEEP16 -- SÓLSKAFT DRAWN FROM ITS ART (11-12, the Sólskaft cutter, started by the lanes desk on Griz's word: "Think there's stuff for an opus cutter in Fresh"). The art desk's
   ART-134 to ART-138 (art-wanted sections 47-51; the ask: deep16/_src/art-desk/sent/ASK-2026-11-11-solskaft-tiles-and-props/, his "we're going to need a boatload of sprite
   tiling"), cut by tools/solskaft-sheet.py into deep16/art/skstone_p1 (the stone), skstreet_p1 (the rest of the street), skcart_p1 (the cart level), skfun_p1 (the funerary),
   sklodge_p1 (Ásdís Scalebeam's room). THE LOOK ONLY: no square, door or way of js/solskaft.js changes -- the floors' rows, heights, doors and words are as built.
     THE FLOORS: each square's tile painted into the floor as it is baked (js/iso.js `groundArt`, on the raised squares too: `groundArtZ`) -- the dressed flags in four
       variants, worn down main street's walk, the grit strip where a floor meets a wall's foot, the cart road's ruts.
     THE WALLS: a rock square's faces the camera sees laid with the wall modules over the code's own (js/iso.js `rockArt`): a far wall's module from its foot, 120 px of a
       storey, fading into the dark above as the code's face does; a near wall cut to the stub carries the module's foot courses. The wall-mounted things are modules on the
       face they hang on: the tariff board, the mangers, the spear rack and the watch's slate, the Dormant's cut, the lamps by the lit squares.
     THE STORES: the two shut stores stand their two storeys (30 ft, 240 px -- the art's; the code's were 9 ft) with the art's fronts (js/iso.js `roofArt`): shut store bays,
       the lodging's windows, the one lit window over the west one (Ásdís's).
     THE PROPS: the code's stand-ins (SK.pic) give way to the cells -- the oathstone, the throne on the dais's tiles, the braziers burning, Rekknar's ledger-stone, the covered
       scales, the counters, the trough and the fodder, the needles' table and the weights' case, the bench, the outside stair.
   Until a sheet has come (the sheets load as the floor is first laid) the code draws as before, and the floor is painted again when they land. `&props=code` keeps the code's. */
'use strict';
(function () {
  var D = window.D16, iso = D.iso, SK = D.solskaft, M = D.mines; if (!iso || !SK || !M) return;
  var A = SK.art = {}, HW = 32, HH = 16;
  A.on = !/[?&]props=code\b/.test(typeof location !== 'undefined' ? location.search || '' : '');
  A.SHEETS = ['skstone_p1', 'skstreet_p1', 'skcart_p1', 'skfun_p1', 'sklodge_p1', 'skassay_p1', 'skwheels_p1', 'skweir_p1', 'skrace_p1', 'skworks_p1', 'skgarrison_p1', 'skorchard_p1', 'skfalls_p1']; // (skfalls_p1: the falls-works to the installed grid, 12-27 -- tools/sk1227-sheet.py) // (skworks_p1, skgarrison_p1, skorchard_p1: art-wanted 139, 12-11 -- tools/sk139-sheet.py) // (skassay_p1: ART-140, the assay house's props, 11-12; skwheels/skweir/skrace: the waterworks, art-wanted 117, 12-08 -- tools/skwater-sheet.py)
  A.USED = {}; // (every tile a floor names, by floor -- the bench's check that each has a cell on a sheet: dev/bench16.js mode=solskaft1111)
  var use = function (key, names) { A.USED[key] = (A.USED[key] || []).concat(names); return names; };
  function where(name) { for (var i = 0; i < A.SHEETS.length; i++) { var sh = D.SHEETS && D.SHEETS[A.SHEETS[i]]; if (sh && sh.tiles[name]) return A.SHEETS[i]; } return null; }
  A.has = function (name) { return !!where(name); };
  function img(k) { var sh = D.SHEETS && D.SHEETS[k], i = sh && D.images && D.images[sh.image]; return i && i.naturalWidth ? i : null; }
  A.ready = function () { return A.on && A.SHEETS.every(function (k) { return !(D.SHEETS && D.SHEETS[k]) || img(k); }); };
  var BOX = {};
  A.box = function (name) {
    if (BOX[name]) return BOX[name]; var k = where(name); if (!k) return null;
    var b = D.SHEETS[k].tiles[name].split(' ')[0].split(',').map(Number), c = (D.SHEETS[k].cells || {})[name] || {};
    return (BOX[name] = { k: k, x: b[0], y: b[1], w: b[2], h: b[3], ax: b[4], ay: b[5], foot: c.foot || [1, 1] });
  };
  // a cell on its own canvas, anchored for a piece set at a square's middle: the middle of its footprint (opt.first: of its first square only), lifted opt.lift px
  var CV = {};
  A.cell = function (name, opt) {
    opt = opt || {}; var key = name + '|' + (opt.first ? 'f' : '') + (opt.lift || 0) + (opt.flip ? '|m' : ''); if (CV[key]) return CV[key];
    var b = A.box(name), I = b && img(b.k); if (!I) return null;
    var cv = document.createElement('canvas'); cv.width = b.w; cv.height = b.h; var cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false;
    if (opt.flip) { cx.translate(b.w, 0); cx.scale(-1, 1); } // (mirrored on the diamond: an x-run becomes a y-run, its top vertex kept -- PASS TWO, 11-12: the hallway's benches, no y bench drawn)
    cx.drawImage(I, b.x, b.y, b.w, b.h, 0, 0, b.w, b.h);
    var fa = opt.first ? 1 : b.foot[0], fb = opt.first ? 1 : b.foot[1], ax0 = opt.flip ? b.w - b.ax : b.ax;
    return (CV[key] = { canvas: cv, ax: ax0 + (fa - fb) * HW / 2, ay: b.ay + (fa + fb) * HH / 2 + (opt.lift || 0) });
  };
  var BLANK = null; A.blank = function () { if (!BLANK) { var cv = document.createElement('canvas'); cv.width = cv.height = 1; BLANK = { canvas: cv, ax: 0, ay: 0 }; } return BLANK; };
  // a floor tile's pixels, the 64 x 32 diamond (rot: turned half round -- a grit strip on the square's front edge)
  var PX = {};
  A.px = function (name, rot) {
    var key = name + (rot ? '|r' : ''); if (PX[key] !== undefined) return PX[key];
    var b = A.box(name), I = b && img(b.k); if (!I) return null;
    var cv = document.createElement('canvas'); cv.width = 64; cv.height = 32; var cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false;
    if (rot) { cx.translate(64, 32); cx.rotate(Math.PI); }
    cx.drawImage(I, b.x, b.y, b.w, b.h, 32 - b.ax, -b.ay, b.w, b.h);
    try { return (PX[key] = { data: cx.getImageData(0, 0, 64, 32).data, w: 64, h: 32 }); } catch (e) { return (PX[key] = null); }
  };
  // a wall module laid on a rock square's face: 'L' its +gy face (a wall along x, the module's _x), 'R' its +gx face (along y, _y); its foot `base` px up (the floor in front);
  // `fade` (a far wall): darkened up the face as the code's face goes into the dark (js/iso.js rockCanvas: pow(up, 1.6) * 0.62 of the ramp); `clip` px: only this much of the
  // face's top -- a near wall's stub, the module's foot courses set at the top of the cut
  var FADED = {};
  function faded(name, span) {
    var key = name + '|' + span; if (FADED[key]) return FADED[key];
    var b = A.box(name), I = b && img(b.k); if (!I) return null;
    var cv = document.createElement('canvas'); cv.width = b.w; cv.height = b.h; var cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false;
    cx.drawImage(I, b.x, b.y, b.w, b.h, 0, 0, b.w, b.h);
    cx.globalCompositeOperation = 'source-atop';
    for (var y = 0; y < b.h; y++) { var j = Math.max(0, b.ay - y), a = Math.min(0.92, Math.pow(j / span, 1.6) * 0.62 / 0.46); if (a <= 0.01) continue; cx.fillStyle = 'rgba(0,0,0,' + a.toFixed(3) + ')'; cx.fillRect(0, y, b.w, 1); }
    return (FADED[key] = { cv: cv, b: b });
  }
  A.face = function (cx, name, side, ox, oy, base, o) {
    o = o || {}; var b = A.box(name), I = b && img(b.k); if (!I) return false;
    var fx = side === 'L' ? ox - HW : ox + HW, fy = oy - base, src = I, sx = b.x, sy = b.y;
    if (o.fade) { var F = faded(name, o.fade); if (F) { src = F.cv; sx = 0; sy = 0; } }
    cx.save();
    if (o.clip != null) { // (the stub's face: from its foot up to its cut top, the module's foot set at the top)
      var oyb = oy - base; // (the face's foot: `base` px up)
      cx.beginPath(); if (side === 'L') { cx.moveTo(ox - HW, oyb); cx.lineTo(ox, oyb + HH); cx.lineTo(ox, oyb + HH - o.clip); cx.lineTo(ox - HW, oyb - o.clip); }
      else { cx.moveTo(ox, oyb + HH); cx.lineTo(ox + HW, oyb); cx.lineTo(ox + HW, oyb - o.clip); cx.lineTo(ox, oyb + HH - o.clip); } cx.closePath(); cx.clip();
      fy = o.clip >= 20 ? oyb : oyb - o.clip + 12; // (a tall stub -- a niche's tier over the walk below it -- shows the module from its own foot; a knee stub, its foot courses at the cut)
    }
    cx.imageSmoothingEnabled = false;
    cx.drawImage(src, sx, sy, b.w, b.h, Math.round(fx - b.ax), Math.round(fy - b.ay), b.w, b.h);
    cx.restore(); return true;
  };
  var R = function (y) { return SK.H - 1 - y; }; // (a grid row -> r, counted north from the front wall)
  var lampsOf = function (lights) { var o = {}; (lights || []).forEach(function (l) { if (l.flame) o[l.x + ',' + l.y] = 1; }); return o; };

  // ================================================================ THE STREET LEVEL
  var ST = {};
  ST.LAMPS = null;
  ST.ground = function (x, y, m) {
    var row = SK.ROWS[y] || '', c = row.charAt(x), r = R(y); if (c === '#' || c === 'S' || c === 'p') return null;
    if (c === 'v') return x === 36 ? ['floor_y_' + (1 + (y % 4))] : ['floor_x_' + (1 + (x % 4))];            // (the ramps: the cart road's ruts down them)
    var rk = function (dx, dy) { var s = m.at(x + dx, y + dy); return !s || !s.open; };
    var v = 1 + ((x * 7 + y * 13) % 4);
    if (rk(0, -1)) return ['edge_x_' + v]; if (rk(-1, 0)) return ['edge_y_' + v]; if (rk(0, 1) && c !== 'D') return ['edge_x_' + v, 1]; if (rk(1, 0)) return ['edge_y_' + v, 1];
    if ((x === 18 || x === 19) && r >= 1 && r <= 26) return ['worn_y_' + v];                                  // (the walk, doors to throne, worn down the middle)
    return ['flags_' + v];
  };
  use('solskaft', ['floor_x_1', 'floor_x_2', 'floor_x_3', 'floor_x_4', 'floor_y_1', 'floor_y_2', 'floor_y_3', 'floor_y_4', 'edge_x_1', 'edge_x_2', 'edge_x_3', 'edge_x_4',
    'edge_y_1', 'edge_y_2', 'edge_y_3', 'edge_y_4', 'worn_y_1', 'worn_y_2', 'worn_y_3', 'worn_y_4', 'flags_1', 'flags_2', 'flags_3', 'flags_4']);
  // the module on a rock square's face: what hangs there, a lamp by a lamp-lit square, plain stone
  ST.HANG = { L: { '7,7': 'tariff_board_x', '29,7': 'manger_x', '30,7': 'manger_x', '31,7': 'manger_x', '32,7': 'manger_x', '23,22': 'spear_rack_x', '24,22': 'spear_rack_x',
    '25,22': 'spear_rack_x', '27,22': 'watch_slate_x' }, R: {} }; // (the guardroom's rack and slate on its north wall, r22 -- PASS TWO, 11-12)
  ST.HANG.L[SK.CUT[0] + ',' + (SK.CUT[1] + 1)] = 'dormant_cut_x'; // (the Dormant's cut in its hall's north wall, over SK.CUT)
  // THE GARRISON'S STAIR UP, DRAWN (12-09, the tandem seat solskaft-end-1209, his note from the pane: "lack of stair props (i.e. garrison up/down staircase)"): the guardroom's stair
  // (x 28, r 20-21) rises into the rock north of its head, the arch and its first treads on that rock's south face -- the funerary's stair up, the same cell (stair_up_x); it had been
  // walked with nothing drawn but the floor
  ST.HANG.L['28,22'] = 'stair_up_x';
  use('solskaft', ['stair_up_x']);
  // (the assay house's walls, from its block's square -- js/solskaft.js SK.ASSAYWALL, ART-140: the assayers' mark and the crucible shelves)
  SK.ASSAYWALL.L.forEach(function (w) { var a = SK.assayAt(w[1], 3); ST.HANG.L[a[0] + ',' + a[1]] = w[0]; });
  SK.ASSAYWALL.R.forEach(function (w) { var a = SK.assayAt(-1, w[1]); ST.HANG.R[a[0] + ',' + a[1]] = w[0]; });
  use('solskaft', ['guilds_mark_x', 'crucibles_and_cupels_x', 'crucibles_and_cupels_y']);
  use('solskaft', ['tariff_board_x', 'manger_x', 'spear_rack_x', 'watch_slate_x', 'dormant_cut_x', 'plain_x', 'plain_y', 'wall_lamp_lit_x', 'wall_lamp_lit_y']);
  ST.wall = function (s, side) {
    var r = R(s.y), h = ST.HANG[side][s.x + ',' + r]; if (h) return h;
    var L0 = ST.LAMPS || (ST.LAMPS = lampsOf(SK.lights(22))), nx = side === 'L' ? s.x : s.x + 1, ny = side === 'L' ? s.y + 1 : s.y;
    if (L0[nx + ',' + ny]) return side === 'L' ? 'wall_lamp_lit_x' : 'wall_lamp_lit_y';
    return side === 'L' ? 'plain_x' : 'plain_y';
  };
  // the stores' faces: the west store's front on main street (its east face, x 14), its south face over the ramp; the east store's south face on the apron and its east face
  ST.STORE = function (s, side) {
    var r = R(s.y), x = s.x;
    if (side === 'R' && x === 14) return { 3: 'lodging_door_with_window_lit_y', 4: 'store_shut_y', 5: 'store_shut_y', 6: 'store_shut_with_window_dark_y', 7: 'window_dark_y' }[r] || 'plain_tall_y'; // (her lit window over the lodging door, the way up: 11-12)
    if (side === 'L' && x >= 23) return x % 2 ? 'window_dark_x' : 'plain_tall_x'; // (the east store's back onto the apron: no shop bays -- 11-12, his "southern doors (decorative) dont' make sense")
    if (side === 'L') return x % 2 ? 'window_dark_x' : 'plain_tall_x';
    return r % 2 ? 'window_dark_y' : 'plain_tall_y';
  };
  use('solskaft', ['lodging_door_with_window_lit_y', 'store_shut_y', 'store_shut_with_window_dark_y', 'window_dark_y', 'plain_tall_y', 'window_dark_x', 'plain_tall_x', 'temple_lamp_lit', 'temple_lamp_unlit', 'stair_down_y']);
  // the pieces the code drew that the cells take over (the code's own when no sheet has come)
  ST.PIC = { oathstone: ['oathstone'], throne: ['throne', { lift: 8 }], stele: ['rekknar_ledger_stone'], scales: ['covered_assay_scales'], pillar: ['temple_pillar'] }; // (the pillar: ART-134 page 06, 11-12 -- the temples' four a side)
  use('solskaft', ['oathstone', 'throne', 'rekknar_ledger_stone', 'covered_assay_scales', 'temple_pillar', 'temple_pillar_stub']); // (the stub laid 11-18: A.pillarCut)
  // the things laid fresh where the code stood blocks: [name, x, r, opt] -- the counters, the desk, the stable's trough and fodder, the assay house's and the guardroom's
  ST.THINGS = [['trade_counter_x', 5, 3], ['quartermaster_counter_x', 6, 5], ['ledger_desk', 12, 24], ['water_trough_x', 33, 6], ['old_fodder', 30, 5], ['old_fodder', 29, 4],
    ['stall_partition_x', 29, 3], ['stall_partition_x', 30, 3], ['stall_partition_x', 33, 3], ['stall_partition_x', 34, 3], // (the stable's half-wall on the apron, the art desk's stall partition: 11-12, his "stable area with half-wall (hallway side, top open for ventilation) and a 2-square wide opening, small amount of hay somewhere")
    ['guardroom_bench_x', 25, 19], ['stone_bench_x', 24, 24]].concat(SK.HALLBENCH.map(function (b) { return ['stone_bench_x', b[0], b[1] + 1, { flip: true, alongY: 2 }]; })).concat(SK.ASSAYLAY.map(function (p) { var a = SK.assayAt(p[1], p[2]); return [p[0], a[0], a[1]]; })); // (the assay house's: SK.ASSAYLAY, 11-12; PASS TWO: Ingrith's desk off the hallway, the guardroom's bench, the petitioners', the hallway's four along its walls)
  A.FOOT = { trade_counter_x: [3, 1], quartermaster_counter_x: [2, 1], guardroom_bench_x: [2, 1], stone_bench_x: [2, 1] }; // (known before the sheets come: the blocks given way at the floor's laying)
  ST.OFF = [[29, 6], [30, 6], [31, 6], [32, 6], [23, 21], [24, 21], [25, 21], [15, 28], [22, 28]]; // (the mangers' and the rack's code blocks: their modules are on the wall behind; the braziers'; the counter's third square)
  ST.BRAZIERS = [[15, 28], [22, 28]];
  ST.STAIRS = SK.DOORS.filter(function (d) { return /^temple/.test(d.id); }).reduce(function (o, d) { return o.concat(d.at); }, []); // (the temples' stairs down, marked: his "might need a 'stairs down' 'stairs up' tile")
  use('solskaft', SK.ASSAYLAY.map(function (p) { return p[0]; }));
  use('solskaft', ['trade_counter_x', 'quartermaster_counter_x', 'ledger_desk', 'water_trough_x', 'old_fodder', 'stall_partition_x', 'touch_needle_table', 'locked_weights_case', 'guardroom_bench_x',
    'brazier_lit_1', 'brazier_lit_2', 'brazier_lit_3', 'brazier_lit_4', 'dais_centre', 'dais_n', 'dais_e', 'dais_s', 'dais_w', 'dais_ne', 'dais_se', 'dais_sw', 'dais_nw']);
  ST.dais = function (x, r) { var D0 = SK.DAIS, n = r === D0[3], s = r === D0[1], w = x === D0[0], e = x === D0[2]; return 'dais_' + ((n ? 'n' : s ? 's' : '') + (w ? 'w' : e ? 'e' : '') || 'centre'); };

  // a floor's dressed flags with their edges where it meets a wall (the funerary's, her room's): rows as the floor's own
  var flagsAt = function (x, y, m, worn) {
    var rk = function (dx, dy) { var s = m.at(x + dx, y + dy); return !s || !s.open || s.perch; }, v = 1 + ((x * 7 + y * 13) % 4);
    if (rk(0, -1)) return ['edge_x_' + v]; if (rk(-1, 0)) return ['edge_y_' + v]; if (rk(0, 1)) return ['edge_x_' + v, 1]; if (rk(1, 0)) return ['edge_y_' + v, 1];
    return [(worn || 'flags_') + v];
  };
  // an animated piece on a square (a fire, a flame): its frames by name, `fps`, anchored at its first square (o.d: its depth over the square's; o.lift)
  var animAt = function (m, s, frames, fps, o) {
    if (!s) return; o = o || {};
    m.props.push({ skArt: true, kind: 'sk', sq: s, depth: s.x + s.y + (o.d == null ? 0.5 : o.d), gz: s.gz, draw: function (ctx) {
      if (!A.ready()) return; var t = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000, c = A.cell(frames[Math.floor(t * fps + s.x * 0.7) % frames.length], { first: true, lift: o.lift });
      if (!c) return; var p = iso.center(s.x, s.y, s.gz), q = iso.toScreen(p.x, p.y); ctx.drawImage(c.canvas, Math.round(q.x - c.ax), Math.round(q.y - c.ay)); } });
  };
  var noFire = function (m, list) { if (m.isoFire) m.isoFire = m.isoFire.filter(function (q) { return !list.some(function (b) { return q[0] === b[0] && q[1] === b[1]; }); }); };

  // ================================================================ THE CART LEVEL (ART-136)
  var CA = {};
  // the cart road's ruts on the loop the carts take: down the ramp, north up the west lane, east behind the drum, south down the east lane to the road out to the narrow ramp; the
  // highway's lane north from the road. Elsewhere the floor is the raw cut rock
  CA.PATH = (function () {
    var o = {}, set = function (x0, r0, x1, r1, n) { for (var x = x0; x <= x1; x++) for (var r = r0; r <= r1; r++) o[x + ',' + r] = n; };
    set(5, 1, 14, 2, 'x'); set(11, 3, 11, 15, 'y'); o['11,16'] = 'turn_xp_yp'; set(12, 16, 31, 16, 'x'); o['32,16'] = 'turn_xn_yn'; set(32, 17, 32, 30, 'y');
    set(26, 9, 26, 15, 'y'); o['26,8'] = 'turn_xp_yn'; set(27, 8, 35, 8, 'x'); o['36,8'] = 'turn_xn_yp'; set(36, 3, 36, 7, 'y');
    return o;
  })();
  CA.ground = function (x, y, m) {
    var c = (SK.CROWS[y] || '').charAt(x); if (c === '#' || c === 'Q') return null;
    var p = CA.PATH[x + ',' + R(y)], v = 1 + ((x * 5 + y * 11) % 4);
    return p ? ['floor_' + p + '_' + v] : ['floor_raw_' + v];
  };
  ['x', 'y', 'turn_xp_yp', 'turn_xn_yn', 'turn_xp_yn', 'turn_xn_yp', 'raw'].forEach(function (k) { use('solskaft_cart', [1, 2, 3, 4].map(function (v) { return 'floor_' + k + '_' + v; })); });
  CA.HANG = { R: { '12,20': 'armory_rack_y', '12,21': 'armory_rack_y', '12,22': 'armory_rack_y', '12,23': 'armory_rack_y', '12,24': 'armory_rack_y', '30,22': 'trade_hall_boarded_y', '30,25': 'ledger_lamp_rack_y' },
    L: { '11,18': 'mint_sealed_x' } }; // (the treasury's open door, treasury_open_x, hung at 12,18 till 12-03: the treasury a strongroom off the throne room now, js/solskaft.js SK.TREASURY)
  use('solskaft_cart', ['armory_rack_y', 'trade_hall_boarded_y', 'ledger_lamp_rack_y', 'mint_sealed_x', 'treasury_open_x', 'drum_straight_x', 'drum_straight_y', 'cut_rock_plain_x', 'cut_rock_plain_y']);
  CA.wall = function (s, side) {
    var r = R(s.y), h = CA.HANG[side][s.x + ',' + r]; if (h) return h;
    if ((SK.CROWS[s.y] || '').charAt(s.x) === 'Q') return side === 'L' ? 'drum_straight_x' : 'drum_straight_y';   // (the drum, carved its whole length: the lamp-bearers and the litter in relief)
    return side === 'L' ? 'cut_rock_plain_x' : 'cut_rock_plain_y';
  };
  CA.PIC = { anvil: ['anvil'], furnace: ['cold_furnace'], cupel: ['cupel_hearth'], trap: ['hoist_trap_overhead', { first: true }] };
  use('solskaft_cart', ['anvil', 'cold_furnace', 'cupel_hearth', 'hoist_trap_overhead', 'dead_lift_well', 'dead_lift_rear', 'dead_lift_near', 'forge_fire_01', 'forge_fire_02', 'forge_fire_03',
    'forge_fire_04', 'forge_fire_05', 'forge_fire_06', 'hand_cart_x_loaded', 'crate_tall', 'crate_low', 'barrel', 'highway_gate_x_raised', 'highway_gate_x_down', 'shroom_bed_1', 'shroom_bed_2', 'shroom_bed_3']);
  var LIFT = null;
  CA.pic = function (nm, args) {
    if (nm === 'rack' || nm === 'carve' || nm === 'chevron' || nm === 'face') return A.blank();      // (the lamp rack, the drum's carving and the mint's and treasury's doors are modules on the walls; the floor's ruts)
    if (nm === 'lift') { // (the dead lift: the well, the rear frame, the near frame, one anchor -- the 2 x 2's top vertex; composed, set at its middle as the code's was)
      if (LIFT) return LIFT; var L0 = ['dead_lift_well', 'dead_lift_rear', 'dead_lift_near'].map(function (n) { return A.box(n); }); if (L0.some(function (b) { return !b || !img(b.k); })) return null;
      var x0 = Math.min.apply(null, L0.map(function (b) { return -b.ax; })), y0 = Math.min.apply(null, L0.map(function (b) { return -b.ay; })), x1 = Math.max.apply(null, L0.map(function (b) { return b.w - b.ax; })), y1 = Math.max.apply(null, L0.map(function (b) { return b.h - b.ay; }));
      var cv = document.createElement('canvas'); cv.width = x1 - x0; cv.height = y1 - y0; var cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false;
      L0.forEach(function (b) { cx.drawImage(img(b.k), b.x, b.y, b.w, b.h, -b.ax - x0, -b.ay - y0, b.w, b.h); });
      return (LIFT = { canvas: cv, ax: -x0, ay: -y0 + 2 * HH });
    }
    return null;
  };
  CA.dress = function (m, sq, lay) {
    [[17, 25], [18, 25], [2, 5], [3, 5], [4, 5], [7, 7], [8, 7], [31, 26], [32, 26], [33, 26], [34, 26], [13, 20], [13, 21], [13, 22], [13, 23], [13, 24]].forEach(function (q) { off(m, sq(q[0], q[1])); });
    noFire(m, [[17, SK.Y(25)], [18, SK.Y(25)]]);
    animAt(m, sq(17, 25), ['forge_fire_01', 'forge_fire_02', 'forge_fire_03', 'forge_fire_04', 'forge_fire_05', 'forge_fire_06'], 8, { d: 1.5 });  // (the forge, its fire in its mouth)
    lay(sq(2, 5), 'hand_cart_x_loaded', { first: true }, 1.5); lay(sq(4, 5), 'crate_tall', { first: true }); lay(sq(7, 7), 'crate_low', { first: true }); lay(sq(8, 7), 'barrel', { first: true });
    lay(sq(31, 26), SK.GATEOPEN ? 'highway_gate_x_raised' : 'highway_gate_x_down', { first: true }, -0.4);                                      // (the gate across the lane: down and barred, or raised since 12-03, SK.GATEOPEN -- since 12-09 as the floor was laid, by the flags: js/solskaft.js SK.gateLay; both cells fetched)
    for (var y = 0; y < SK.H; y++) for (var x = 0; x < SK.W; x++) if ((SK.CROWS[y] || '').charAt(x) === 'n') (function (s, k) { if (s) m.props.push({ skArt: true, kind: 'decal', sq: s, depth: s.x + s.y, gz: s.gz, layer: -1, make: function () { return A.cell('shroom_bed_' + k, { first: true }) || A.blank(); } }); })(m.at(x, y), 1 + ((x + y) % 3));
  };

  // ================================================================ THE FUNERARY (ART-137)
  var BE = {};
  BE.ground = function (x, y, m) { var c = (SK.BROWS[y] || '').charAt(x); if (c === '#' || c === 'N' || c === 'K' || c === '$') return null; return flagsAt(x, y, m); };
  BE.KIND = { row: 'niche_sealed', patron: 'niche_patron', pried: 'niche_pried', waits: 'niche_awaits' };
  BE.wall = function (s, side) {
    var r = R(s.y), k = s.x + ',' + r, n = SK.NICHE[k];
    if (side === 'L' && SK.BSTAIRUP.some(function (q) { return q[0] === s.x && q[1] === r; })) return 'stair_up_x'; // (the stair up to each temple, an arch on the south face of the rock its flight rises into: 11-18, his "facing a different direction" -- it had been stair_up_y on the west wall, rising west; 11-12, his "'stairs down' 'stairs up' tile")
    if (n) { // (a niche's face toward the bier: the west tiers' east faces; the east tiers' faces turn away, their backs blank stone)
      if (side === 'R' && s.x < 18) { var nm = n.kind === 'gear' ? (n.wi === 1 ? 'niche_gear_shield' : 'niche_gear_hammer') : BE.KIND[n.kind] || 'niche_sealed'; return nm + '_y'; }
      return side === 'L' ? 'niche_blank_x' : 'niche_blank_y';
    }
    if (side === 'L' && r === 21 && s.x >= 5 && s.x <= 32) return s.x === 24 ? 'name_wall_x_short_row' : 'name_wall_x_repeat';     // (the wall of the dead's names, one row stopping short)
    if (side === 'L' && s.x === SK.BCUT[0] && r === SK.BCUT[1] + 1) return 'dormants_cut_x';
    if (side === 'R' && s.x === 4 && SK.ACCESS.indexOf(r) >= 0) return 'warranted_seal_whole_y';                                   // (the four warranted doors into the closed homes)
    if (side === 'R' && s.x === 30 && r === 1) return 'flooded_stair_cut_seal_y';                                                    // (the Warrens' stair through its cut seal)
    return side === 'L' ? 'plain_x' : 'plain_y';
  };
  use('solskaft_below', ['stair_up_x', 'niche_sealed_y', 'niche_patron_y', 'niche_pried_y', 'niche_awaits_y', 'niche_gear_shield_y', 'niche_gear_hammer_y', 'niche_blank_x', 'niche_blank_y',
    'name_wall_x_repeat', 'name_wall_x_short_row', 'dormants_cut_x', 'warranted_seal_whole_y', 'flooded_stair_cut_seal_y', 'plain_x', 'plain_y', 'bier_x', 'grave_anvil', 'chapel_ledger_stone',
    'kneeling_stone', 'barred_door_y', 'grille_y', 'kept_lamp_01', 'kept_lamp_02', 'kept_lamp_03', 'kept_lamp_04', 'flags_1', 'flags_2', 'flags_3', 'flags_4', 'edge_x_1', 'edge_y_1']);
  BE.PIC = { bier: ['bier_x'], anvil: ['grave_anvil'], stele: ['chapel_ledger_stone'], kneel: ['kneeling_stone', { first: true }], closedDoor: ['barred_door_y', { first: true }] };
  BE.pic = function (nm, args) { if (nm === 'niches' || nm === 'face' || nm === 'cut' || nm === 'tombLamp') return A.blank(); return null; };
  BE.dress = function (m, sq, lay) {
    [[20, 11], [34, 8]].forEach(function (q) { animAt(m, sq(q[0], q[1]), ['kept_lamp_01', 'kept_lamp_02', 'kept_lamp_03', 'kept_lamp_04'], 5); });   // (the two kept lamps, burning)
    [9, 10].forEach(function (r) { off(m, sq(4, r)); lay(sq(5, r), 'grille_y', { first: true }, -0.4); });                                 // (the grille, the closed street through its bars)
  };

  // ================================================================ ÁSDÍS SCALEBEAM'S ROOM (ART-138): her hearth in the north wall, the crockery shelf, the lit window, the narrow door by the stair
  var LO = {};
  LO.ground = function (x, y, m) { var c = (SK.LODGE.solskaft_asdis.rows[y] || '').charAt(x); if (c === '#') return null; return flagsAt(x, y, m); };
  LO.HANG = { L: { '2,0': 'hearth_x_cold', '4,0': 'crockery_shelf_x', '5,0': 'window_x_lit' }, R: { '0,3': 'narrow_door_y' } };
  LO.wall = function (s, side) { return LO.HANG[side][s.x + ',' + s.y] || (side === 'L' ? 'plain_x' : 'plain_y'); };
  use('solskaft_asdis', ['hearth_x_cold', 'crockery_shelf_x', 'window_x_lit', 'narrow_door_y', 'plain_x', 'plain_y', 'table', 'cot_x', 'stair_head_y',
    'hearth_x_lit_01', 'hearth_x_lit_02', 'hearth_x_lit_03', 'hearth_x_lit_04', 'flags_1', 'edge_x_1']);
  LO.dress = function (m, sq, lay) {
    [[2, 1], [4, 1], [6, 1]].forEach(function (q) { off(m, m.at(q[0], q[1])); });
    noFire(m, [[2, 1]]);
    animAt(m, m.at(2, 1), ['hearth_x_lit_01', 'hearth_x_lit_02', 'hearth_x_lit_03', 'hearth_x_lit_04'], 6, { d: -0.4 });   // (her hearth, the fire kept low, in the north wall over its square)
    lay(m.at(4, 1), 'table', { first: true }); lay(m.at(6, 1), 'cot_x', { first: true }, 0.5);
    var st = m.at(1, 3); if (st) m.props.push({ skArt: true, kind: 'decal', sq: st, depth: st.x + st.y, gz: st.gz, layer: -1, make: function () { return A.cell('stair_head_y', { first: true }) || A.blank(); } });
  };

  // ================================================================ THE WATERWORKS (art-wanted 117, 12-08, the cutter quickened-1208 on the lanes desk's brief, Griz's "we got some in Fresh in
  // the interim, if the solskaft needing the props isn't up yet we can put the props in"): the art desk's three pages, cut by tools/skwater-sheet.py into skwheels_p1, skweir_p1 and
  // skrace_p1, laid where js/solskaft.js's grey-box stood its stand-ins (SK.FROWS, SK.OROWS, SK.CIROWS) -- DRESS ONLY: every square, door and sign as the Sólskaft seat built them,
  // the stand-ins' code blocks let go under the pieces that take their place, the floors' ground the grid's own. Raw squares (y down the rows), as the floors are.
  // A piece: [name or frames, x, y, opt] -- frames turn at opt.fps (a wheel's buckets, the water) from the first square, `foot` its footprint along x and y (its depth the far
  // end's, as ST.THINGS lays a run), `flip` mirrored on the diamond (an x-run made a y-run), `floor` a flat piece under all that stands (the races, the pools, the runnels, the wet stone)
  var WA = {};
  var frames = function (base, n) { var o = []; for (var i = 1; i <= n; i++) o.push(base + '_0' + i); return o; };
  WA.FPS = { wheel: 8, water: 6, slow: 4 };
  // the works' loops, frame by frame in the order each plays (skfalls_p1.json `loops`): the west wheel's frame 1 stands on its 2 and its 8 runs past both, so 2 to 7; the hoist's
  // and Ragna's were drawn turning against their water, so they play backward
  WA.PLAY = { on4: [1, 2, 3, 4], back4: [4, 3, 2, 1], back8: [8, 7, 6, 5, 4, 3, 2, 1], west: [2, 3, 4, 5, 6, 7] };
  WA.loop = function (base, order) { return order.map(function (n) { return 'w1227_' + base + '_0' + n; }); };
  // a module drawn square to the eye (the show fall: "the curtain source is nearly frontal, so check its X alignment and the seam in a multi-cell test") sheared down the x-run's
  // slope, each column 1 px lower for each 2 across from its anchor, so a run of them joins as one sheet; laid one a square they had stood as eight pillars stepped down the screen
  var SHEAR = {};
  WA.sheared = function (name) {
    if (SHEAR[name]) return SHEAR[name]; var c = A.cell(name, { first: true }); if (!c) return null;
    var w = c.canvas.width, h = c.canvas.height, lo = Math.floor((0 - c.ax) / 2), hi = Math.floor((w - 1 - c.ax) / 2);
    var cv = document.createElement('canvas'); cv.width = w; cv.height = h + hi - lo; var cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false;
    for (var x = 0; x < w; x++) cx.drawImage(c.canvas, x, 0, 1, h, x, Math.floor((x - c.ax) / 2) - lo, 1, h);
    return (SHEAR[name] = { canvas: cv, ax: c.ax, ay: c.ay - lo });
  };
  WA.lay = function (m, list) {
    list.forEach(function (p) {
      var s = m.at(p[1], p[2]), o = p[3] || {}; if (!s) return; var f = o.foot || [1, 1], d = o.floor ? 0 : (f[0] - 1) + (f[1] - 1) + (o.d == null ? 0.5 : o.d);
      for (var i = 0; i < f[0]; i++) for (var j = 0; j < f[1]; j++) off(m, m.at(p[1] + i, p[2] + j)); // (the stand-ins' code blocks under the piece)
      var opt = { first: true, flip: !!o.flip }, base = { skArt: true, kind: o.floor ? 'decal' : 'sk', skName: typeof p[0] === 'string' ? p[0] : p[0][0], skFlip: !!o.flip, skWater: !o.dry, /* (dry: a piece off the street's sheet laid with the water's, the garrison's stair -- not the waterworks', mode=skwater1208) */ sq: s, depth: s.x + s.y + d, gz: s.gz, layer: o.floor ? -1 : 0 };
      if (typeof p[0] === 'string') { base.make = function () { return A.cell(p[0], opt) || A.blank(); }; m.props.push(base); return; }
      var fr = p[0], fps = o.fps || WA.FPS.water, ph = o.phase == null ? s.x * 0.7 + s.y * 0.3 : o.phase;
      base.draw = function (ctx) {
        if (!A.ready()) return; var t = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000, nm = fr[Math.floor(t * fps + ph) % fr.length], c = o.shear ? WA.sheared(nm) : A.cell(nm, opt);
        if (!c) return; if (o.cover) base.img = c; // (cover: the frame it stands in, for the x-ray -- js/ui.js xray counts only a prop with a picture, so a party behind a turning wheel showed no outline: 12-21)
        var q = iso.center(s.x + (o.ox || 0), s.y + (o.oy || 0), s.gz), sc = iso.toScreen(q.x, q.y);
        if (o.tall) { ctx.save(); ctx.beginPath(); ctx.rect(Math.round(sc.x - c.ax) - 2, Math.round(sc.y - o.tall), c.canvas.width + 4, c.canvas.height + o.tall); ctx.clip(); } // (tall: only so many px of it above its foot -- the orchard's falls under the glass, one storey: 12-11)
        ctx.drawImage(c.canvas, Math.round(sc.x - c.ax), Math.round(sc.y - c.ay)); if (o.tall) ctx.restore(); }; // (oy: set back toward the square's far edge -- the orchard's falls coming in, 12-11)
      m.props.push(base);
    });
  };
  WA.floor = function (list) { return { dress: function (m) { WA.lay(m, typeof list === 'function' ? list(m) : list); } }; };
  // THE FLOOR BEHIND THE FALLS: the garrison's show fall and its way behind the water (SK.GROWS through SK.GJ, turned since 12-09), the falls-works deeper under the mountain
  // (SK.WROWS, x + SK.FX) -- STACKED 12-09 on the street's grid (js/solskaft.js, the stacking): every piece on its new square, the old works' look kept piece for piece
  WA.FALLSLIST = function () {
    var X = SK.FX, L = [], k, y, pool = function (v) { return frames('intake_pool_v' + v, 4); }, G = function (ox, oy) { return SK.GJ(ox, oy); };
    for (k = 8; k <= 15; k++) [0, 0.5].forEach(function (h) { if (k + h <= 15) { var q = G(k, 1); L.push([frames('show_fall_behind_x', 4), q[0], q[1], { fps: WA.FPS.water, phase: [0, 2, 1, 3][(k * 2 + h * 2) % 4], shear: true, ox: h, d: 0.5 + h }]); } }); // (the show fall, a curtain of fifteen modules a half-square apart, sheared to the run so their rims overlap and it reads as one sheet, their phases staggered: the map's "four phase orders")
    for (k = 8; k <= 15; k++) { var p2 = G(k, 2); L.push([pool(1 + (k % 4)), p2[0], p2[1], { floor: true }]); }               // (the fall's pool at the hall's south end)
    for (k = 16; k <= 23; k++) { var w2 = G(k, 1); L.push(['wet_stone_v' + (1 + ((k * 3) % 4)), w2[0], w2[1], { floor: true }]); } // (the way behind the falls, wet with the spray, to the ladder)
    [19, 20].forEach(function (yy) { L.push(['stair_down_y', 28, yy, { floor: true, dry: true }]); });                           // (the garrison's stair down to the guardroom, in the smokehouse -- 12-09, his "lack of stair props (i.e. garrison up/down staircase)")
    // THE GARRISON DRESSED FROM SÓLSKAFT'S OWN STOCK (12-11, the Sólskaft map seat solskaft-map-1211, his card note "do we need prop requests - there's a bunch of square bales and a
    // bookcase where it says armory", then "lean + 4" -- the lean: dress it from the stock first, and one art ask after for what the stock lacks): the bunks a cot each out from their
    // wall, the east barracks' two made-up ones made beds (SK.GBUNKS); the stores' barrels and crates; the way behind the falls wet west of the hall too; the armory's racks on its
    // walls, WA.GHANG. Still the code's: the smokehouse's fires and the brewhouse vat (the art ask)
    // THE GARRISON'S OWN PIECES (art-wanted 139 page 2, 12-11, cut to skgarrison_p1 by tools/sk139-sheet.py): the bunk tiers three high in place of the stock's cots and beds,
    // made up where SK.GBUNKS has the watch sleeping, stripped where it has none; the mail on its stands in the armory (SK.GMAIL); the brewhouse vat; the smokehouse's two
    // fires with their racks of meat (the first along x on the south wall, the second turned along y by the stair); the stores still the stock's barrels and crates
    Object.keys(SK.GBUNKS).forEach(function (k) { var q = k.split(',').map(Number), j = G(q[0], q[1]), w = j[0] < 19; L.push([SK.GBUNKS[k] ? 'bunk_x_made_up' : 'bunk_x_stripped', w ? j[0] : j[0] - 1, j[1], { foot: [2, 1], dry: true, d: 0.3 }]); });
    SK.GMAIL.forEach(function (q) { L.push([q[2], q[0], q[1], { dry: true }]); });
    var vat = G(20, 3), sm1 = G(18, 3), sm2 = G(22, 6); L.push(['brewhouse_vat', vat[0], vat[1], { dry: true }]);
    L.push([frames('smokehouse_fire', 4), sm1[0], sm1[1], { foot: [2, 1], fps: 1000 / 150, dry: true }], [frames('smokehouse_fire', 4), sm2[0], sm2[1], { foot: [1, 2], fps: 1000 / 150, dry: true, flip: true, phase: 2 }]);
    [['crate_tall', 17, 3], ['barrel', 22, 3], ['crate_low', 22, 4]].forEach(function (p) { var j = G(p[1], p[2]); L.push([p[0], j[0], j[1], { dry: true }]); });
    for (k = 7; k <= 14; k++) L.push(['wet_stone_v' + (1 + ((k * 3) % 4)), k, 25, { floor: true }]); L.push(['wet_stone_v2', 14, 24, { floor: true }]); // (the way behind the falls, west: 12-11, his "they'd do it symmetrical")
    // THE WORKS TO THE GRID (12-27, the lanes desk, cut to skfalls_p1 by tools/sk1227-sheet.py -- his third drawing of them, on his "why aren't we doing the fall works"; the 12-21
    // redraw retired): the head trough, its catch and both sluices at 140 px over row 1, each lip pouring on its wheel's crown (d 3.6: the pour in front of the buckets it fills); both
    // lift wheels 2 x 3, each standing in its own kerbed pit that fills its squares to the edge (his "isn't aligning to tiles properly"), one grating before it to the tail race
    L.push([WA.loop('sluice_west_open', WA.PLAY.on4), X + 3, 1, { foot: [2, 1], phase: 0, d: 3.6 }], [WA.loop('sluice_east_open', WA.PLAY.on4), X + 15, 1, { foot: [2, 1], phase: 0, d: 3.6 }]); // (the two sluice gates, open: both wheels turn)
    [5, 6, 7, 8, 11, 12, 13, 14].forEach(function (x) { L.push([WA.loop('head_trough_straight_x', x < 9 ? WA.PLAY.back4 : WA.PLAY.on4), X + x, 1, { phase: 0 }]); }); // (the head trough, gate to gate, its water running away from the catch both ways)
    L.push([WA.loop('head_trough_catch_x', WA.PLAY.on4), X + 9, 1, { foot: [2, 1], d: 0.7, phase: 0 }]);                                     // (the catch: the launder's fall in from its stone lintel, the spill out of it to the tail race)
    L.push([WA.loop('overshot_wheel', WA.PLAY.west), X + 3, 2, { foot: [2, 3], fps: WA.FPS.wheel, cover: true }]);                              // (the west wheel, overshot)
    L.push([WA.loop('hoist_wheel', WA.PLAY.back8), X + 15, 2, { foot: [2, 3], fps: WA.FPS.wheel, cover: true }]);                            // (the east wheel, the two-way hoist: hoisting)
    [4, 15].forEach(function (x) { L.push([frames('tail_pit', 4), X + x, 5, { floor: true }]); }); // (a grating before each wheel's pit, where its spent water goes down to the tail race)
    L.push([frames('winding_drum', 4), X + 2, 6, { fps: WA.FPS.slow }], [frames('winding_drum', 4), X + 17, 6, { fps: WA.FPS.slow }]); // (the winding drums)
    L.push(['counterweight_stone', X + 1, 7, { foot: [2, 1], flip: true }], ['counterweight_iron', X + 17, 7, { foot: [2, 1], flip: true }]); // (the counterweights in their guides, the art's y-run laid along x)
    L.push(['lift_platform', X + 3, 8, { foot: [2, 2], d: 0.2 }], ['lift_platform', X + 15, 8, { foot: [2, 2], d: 0.2 }]);      // (the lifts in the rock behind the throne room, their platforms here)
    for (y = 1; y <= 10; y++) [9, 10].forEach(function (x) { L.push([frames('race_y_v1', 4), X + x, y, { floor: true }]); });  // (the tail race down the middle, to its culvert; from row 1 since 12-27, the spill's foot)
    [2, 3, 4, 5, 6, 7, 8, 9, 10].forEach(function (yy) { L.push([frames('race_y_v2', 4), X + 12, yy, { floor: true }]); });              // (the covenant's channel, the old stamp-mill race, from the north wall since 12-11 -- and on under Ragna's wheel, y 6-8, since 12-21)
    [9, 10, 12].forEach(function (x) { L.push(['footbridge_x', X + x, 5, { d: 0.3, flip: true }]); });                          // (the footbridge across both, flipped across the races: "Fit the bridge across the race along X")
    L.push([frames('conduit_mouth_x', 4), X + 12, 1]);                                                                         // (the covenant's conduit, out of the north wall under the raised trough, pouring south into the channel -- 12-11, his "where's the water north of ragna's wheel coming from?")
    L.push([WA.loop('ragna_wheel', WA.PLAY.back8), X + 12, 6, { foot: [2, 3], fps: WA.FPS.slow, cover: true }]);                            // (Ragna's wheel over the old race on 2 x 3, its paddles in the water and going down with it, its stamps beside it on the dry square -- his "something more than 5 ft wide crammed into a 5x10 footprint")
    L.push([frames('covenant_gate_lifted', 4), X + 12, 9, { fps: WA.FPS.slow }]);                                               // (the covenant's gate below it, the cam lifting it its measure)
    return L;
  };
  WA.FALLS = { dress: function (m) { WA.lay(m, WA.FALLSLIST()); var G = SK.GJ; noFire(m, [G(18, 3), G(19, 3), G(22, 6), G(22, 5)]); } }; // (the code's campfire on the smokehouse's squares gives way to its drawn fires: art-wanted 139, 12-11)
  // the armory's racks on its walls (12-11, his "a bookcase where it says armory"): its north wall (y 18) and its west wall (x 7), the cart level's armory racks and the street's
  // spear racks, raw squares; every other face of the floor the code's own (WA.FALLS.wall answers nothing for it)
  WA.GHANG = { L: { '9,18': 'armory_rack_x', '10,18': 'spear_rack_x', '11,18': 'armory_rack_x', '12,18': 'spear_rack_x', '13,18': 'armory_rack_x' },
    R: { '7,19': 'armory_rack_y', '7,20': 'spear_rack_y', '7,21': 'armory_rack_y', '7,22': 'spear_rack_y', '7,23': 'armory_rack_y' } };
  WA.FALLS.wall = function (s, side) { return WA.GHANG[side][s.x + ',' + s.y] || null; };
  use('solskaft_garrison', ['armory_rack_x', 'armory_rack_y', 'spear_rack_x', 'spear_rack_y']);
  // THE ORCHARD (SK.OROWS, stacked 12-09: its x the street's less 6, its y r39 down): the intake pool along the back wall over the show fall and its lip, the stream in, the weir, the
  // covenant's notch, the launder north up the gallery to its drop over the works, the offtakes and their runnels, the crop lift's head behind the throne room
  WA.ORCHARDLIST = function () {
    var L = [], x, y;
    for (x = 9; x <= 16; x++) L.push([frames('intake_pool_v' + (1 + (x % 4)), 4), x, 23, { floor: true }]);                    // (the intake pool)
    // (its lip, the overflow going over it SOUTH into its railed slot and down to the garrison's hall -- art-wanted 139 page 3's overflow, lip, slot and rail one piece a square, a
    // closed end each side, on one frame counter at 120 ms; in place of 117's pool_lip_x, which as cut poured east -- his "all seemed to be pouring east ... I would expect to pour south")
    var ovf = function (k) { return ['overflow_' + k + '_1', 'overflow_' + k + '_2', 'overflow_' + k + '_3', 'overflow_' + k + '_4']; };
    for (x = 9; x <= 16; x++) L.push([ovf(x === 9 ? 'west' : x === 16 ? 'east' : 'straight'), x, 24, { fps: 1000 / 120, phase: 0, d: 0 }]);
    for (x = 9; x <= 16; x++) [0, 0.5].forEach(function (h) { if (x + h <= 16) L.push([frames('show_fall_behind_x', 4), x, 23, { fps: WA.FPS.water, phase: [0, 2, 1, 3][(x * 2 + h * 2) % 4], shear: true, ox: h, oy: -0.45, d: 0.1 + h, tall: 120 }]); }); // (the mountain's water falling into the pool over the back of the glass, one storey under it: 12-11, his "there should be the falls water coming in")
    [22, 23].forEach(function (yy) { L.push([frames('race_y_v1', 4), 17, yy, { floor: true }]); });                             // (the stream in off the mountain's face)
    L.push([frames('weir_y', 4), 8, 23]);                                                                                         // (the weir, its notches)
    L.push(['covenant_notch_head', 8, 24]);                                                                                       // (the covenant's notch and its conduit down)
    for (y = 1; y <= 22; y++) L.push(['launder_straight_x', 8, y, { flip: true }]);                                               // (the covered launder north up the gallery, the art's x-run laid along y)
    [8, 9, 10].forEach(function (xx) { L.push(['launder_straight_x', xx, 0]); });                                                // (its turn east at the gallery's head)
    L.push([frames('launder_drop_x', 4), 11, 0]);                                                                               // (its drop, down to the works' head trough)
    L.push([frames('launder_offtake', 4), 6, 23], [frames('launder_offtake', 4), 18, 23]);                                     // (the two offtakes)
    for (x = 2; x <= 5; x++) L.push([frames('runnel_x', 4), x, 23, { floor: true }]);                                           // (the runnels: west along the back row, south between the pears and the cherries -- from 2 since 12-11, the west ladder's shaft in the corner)
    for (y = 24; y <= 35; y++) L.push([frames('runnel_y', 4), 18, y, { floor: true }]);
    L.push(['lift_shaft_mouth', 5, 7, { foot: [2, 2], d: 0.2, floor: true }]);                                                   // (the crop lift's head, behind the throne room: its shaft's mouth, the platform down at the works -- 12-11, his "lift looks like it goes up instead of down")
    L.push(['crop_lift_head', 5, 7, { foot: [2, 2], d: 0.3, dry: true }]);                                                        // (its oak head-frame and sheave over the mouth, the ropes down the shaft: art-wanted 139 page 3)
    // the gallery's two working rooms (12-11, his "no reason for a 5-ft hallway - orchard related rooms?"): the gardener's store and the packing room -- since 139 page 3 the art
    // desk's own baskets, ladder, crates of apples in straw, packing table and tool racks (the racks on the floor squares against the store's north and west walls)
    [['basket_stack', 2, 14], ['orchard_ladder', 2, 15], ['straw_apple_crate', 2, 19], ['basket_stack', 2, 20], ['straw_apple_crate', 2, 4], ['straw_apple_crate', 3, 4], ['basket_stack', 2, 5], ['straw_apple_crate', 2, 11]].forEach(function (p) { L.push([p[0], p[1], p[2], { dry: true }]); });
    L.push(['packing_table_x', 2, 10, { foot: [2, 1], dry: true }], ['tool_rack_x', 4, 14, { dry: true, d: -0.4 }], ['tool_rack_y', 2, 17, { dry: true, d: -0.4 }]);
    // THE SUNSHAFT'S RIM (139 page 3): the shaft's two far faces over the view down it (WA.shaftView), the kerb and rail round it -- the corners on the hole's own corner
    // squares, the straights on its edges' middles, the near two on the squares beyond (the art lies along an edge: its anchor that edge's rim vertex)
    var H0 = WA.HOLE0; L.push(['sunshaft_interior', H0[0], H0[1], { foot: [3, 3], floor: true, dry: true }]);
    [['kerb_rear', 0, 0], ['kerb_right', 2, 0], ['kerb_front', 2, 2], ['kerb_left', 0, 2], ['kerb_x', 1, 0], ['kerb_x', 1, 3], ['kerb_y', 0, 1], ['kerb_y', 3, 1]].forEach(function (p) { L.push([p[0], H0[0] + p[1], H0[1] + p[2], { dry: true, d: -0.4 }]); });
    // THE COVENANT'S PIPE (139 page 3; his lean 7): low on the gallery's west wall from its foot by the weir to its head, the doorways and the lift passed under, then a corner along
    // the head's back and down through the floor toward the works' conduit
    for (y = 1; y <= 22; y++) { if (y === 7 || y === 8 || y === 10 || y === 17) continue; L.push(['pipe_y', 7, y, { dry: true, d: -0.45 }]); }
    L.push(['pipe_corner', 7, 0, { dry: true, d: -0.45 }], ['pipe_x', 8, 0, { dry: true, d: -0.45 }], ['pipe_floor_end', 9, 0, { dry: true, d: -0.45 }]);
    return L;
  };
  WA.HOLE0 = [11, 28]; // (the Sunshaft's hole's rear square on the orchard's grid: the street's 17, r11 -- SK.OROWS 'f')
  // THE ORCHARD'S HOLE, ITS SLOT AND ITS TREES (12-11, the Sólskaft map seat solskaft-map-1211, his card notes "there is no hole, it's 9 tiles of floor with a code-drawn railing" and
  // "didn't we get tree props", then "orchard leans 1-7"): the Sunshaft's nine squares and the slot before the pool's lip drawn open -- dark, the light falling through the hole --
  // inside their code rails, till the art desk's kerb and lip come (art-wanted 139); the fruit trees the plants' young oaks (planttree_p1) till the art desk's apple, pear and cherry
  // THE FRUIT TREES (139 page 3, in place of the plants' young oaks that stood in from 12-11): the apples, pears and cherries the art desk drew, each square's tree by its glyph,
  // four frames of sway at 240 ms, the phase by the square; the trunk then the crown at the same frame, the crown faint while the party stands behind the tree under it (the
  // plants' rule, js/plants.js PL.behind, on the roam's token); the code's tree and its block given way
  // (STILLER UNDER THE GLASS, 12-19, his NOTE at 11,26: "being under glass, the trees probably shouldn't wiggle so much" -- the sheet's frames 2 and 3 are its leans; the
  // orchard turns only between 1 and 4, its two nearly upright, and slowly: WA.FRUITSTILL, 1600 ms a frame; the solskaft-inn seat)
  WA.FRUIT = { a: 'apple', p: 'pear', c: 'cherry' }; WA.FRUITMS = 1600; WA.FRUITSTILL = [1, 4]; WA.CROWN_FADE = 0.28;
  WA.orchardMore = function (m) {
    var rows = SK.OROWS;
    var fruit = function (s, kind, was) { var ph = (s.x * 7 + s.y * 13) % 4; return function (ctx) {
      var t = typeof performance !== 'undefined' ? performance.now() : Date.now(), FS = WA.FRUITSTILL, n = FS[(Math.floor(t / WA.FRUITMS) + ph) % FS.length];
      var tr = A.ready() && A.cell(kind + '_trunk_' + n, { first: true }), cr = A.ready() && A.cell(kind + '_crown_' + n, { first: true });
      var c = iso.center(s.x, s.y, s.gz), o = iso.toScreen(c.x, c.y);
      if (!tr || !cr) { var im = was && (was.img || (was.make && (was.img = was.make()))); if (im) ctx.drawImage(im.canvas, o.x - im.ax, o.y - im.ay); return; }
      ctx.drawImage(tr.canvas, Math.round(o.x - tr.ax), Math.round(o.y - tr.ay));
      var Bt = D.top && D.top(), tk = Bt && Bt.roam && Bt.roam.token, behind = tk && tk.x + tk.y < s.x + s.y && tk.x + tk.y >= s.x + s.y - 3 && Math.abs((tk.x - tk.y) - (s.x - s.y)) <= 2;
      if (behind) ctx.globalAlpha = WA.CROWN_FADE; ctx.drawImage(cr.canvas, Math.round(o.x - cr.ax), Math.round(o.y - cr.ay)); if (behind) ctx.globalAlpha = 1;
    }; };
    var holeSq = [];
    rows.forEach(function (row, y) { for (var x = 0; x < row.length; x++) {
      var ch = row.charAt(x), s = m.at(x, y); if (!s) continue;
      if (ch === 'f') holeSq.push(s);
      else if (WA.FRUIT[ch]) {
        var was = m.props.filter(function (p) { return p.sq === s && p.kind === 'tree'; })[0];
        m.props = m.props.filter(function (p) { return p.sq !== s || (p.kind !== 'tree' && p.kind !== 'block'); });
        m.props.push({ skArt: true, kind: 'sk', skName: WA.FRUIT[ch] + '_whole_1', sq: s, depth: s.x + s.y + 0.5, gz: s.gz, draw: fruit(s, WA.FRUIT[ch], was) });
      }
    } });
    if (holeSq.length) { var xs = holeSq.map(function (q) { return q.x; }), ys = holeSq.map(function (q) { return q.y; }), X0 = Math.min.apply(null, xs), X1 = Math.max.apply(null, xs), Y0 = Math.min.apply(null, ys), Y1 = Math.max.apply(null, ys), mid = m.at((X0 + X1) / 2, (Y0 + Y1) / 2);
      m.props = m.props.filter(function (p) { return p.kind !== 'block' || holeSq.indexOf(p.sq) < 0; }); // (the code's rail on the hole's squares gives way to the kerb: 139 page 3)
      if (mid) m.props.push({ skArt: true, kind: 'decal', skName: 'sunshaft_view', sq: mid, depth: X0 + Y0 - 0.5, gz: mid.gz, layer: -1, draw: WA.shaftView([X0, Y0, X1, Y1], mid) }); } // (its depth before the shaft's faces, 139's sunshaft_interior, drawn over it)
  };
  // THE STREET SEEN DOWN THE SUNSHAFT'S HOLE (12-11, his "screenshot the oathstone from the street layer, put it under the whole and move it around based on where the player
  // goes?"): the hole one window, cut to its 3 x 3; in it, two storeys down, the oathstone on the street's flags in the noon light -- drawn from the street's own cells
  // (skstone_p1 oathstone and flags), smaller for the drop, darker away from the beam -- and shifted away from where the party stands, so the near rim hides the near side of
  // the floor below and walking round the hole shows the stone from round about. Till the cells come, the hole is dark
  WA.SHAFT = { scale: 0.62, k: 0.18, max: 22, drop: 10, dark: 0.45 };
  WA.shaftView = function (box, ctr) { return function (ctx) {
    var W = WA.SHAFT, gz = ctr.gz, P = function (x, y) { var c = iso.center(x, y, gz); return iso.toScreen(c.x, c.y); };
    var a = P(box[0] - 0.5, box[1] - 0.5), b = P(box[2] + 0.5, box[1] - 0.5), c = P(box[2] + 0.5, box[3] + 0.5), d = P(box[0] - 0.5, box[3] + 0.5), mid = P(ctr.x, ctr.y);
    ctx.save(); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.closePath(); ctx.fillStyle = 'rgb(7,8,13)'; ctx.fill(); ctx.clip();
    var Bt = D.top && D.top(), tk = Bt && Bt.roam && Bt.roam.token, ox = 0, oy = 0, cl = function (v) { return Math.max(-W.max, Math.min(W.max, v)); };
    if (tk) { var tp = P(tk.x, tk.y); ox = cl((mid.x - tp.x) * W.k); oy = cl((mid.y - tp.y) * W.k); } // (the floor below slides away from the one looking down)
    var stone = A.ready() && A.cell('oathstone', { first: true });
    if (stone) {
      ctx.save(); ctx.translate(Math.round(mid.x + ox), Math.round(mid.y + oy + W.drop)); ctx.scale(W.scale, W.scale);
      for (var i = -3; i <= 3; i++) for (var j = -3; j <= 3; j++) { var f = A.cell('flags_' + (1 + (((i + 9) * 7 + (j + 9) * 13) % 4)), { first: true }); if (f) ctx.drawImage(f.canvas, Math.round((i - j) * HW - f.ax), Math.round((i + j) * HH - f.ay)); }
      ctx.drawImage(stone.canvas, -stone.ax, -stone.ay);
      ctx.restore();
      var g = ctx.createRadialGradient(mid.x + ox, mid.y + oy + W.drop, 8, mid.x + ox, mid.y + oy + W.drop, 3 * HW); g.addColorStop(0, 'rgba(255,236,180,0.16)'); g.addColorStop(0.35, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(4,5,9,' + (W.dark + 0.45) + ')');
      ctx.fillStyle = g; ctx.fillRect(d.x - 4, a.y - 4, b.x - d.x + 8, c.y - a.y + 8);
      ctx.fillStyle = 'rgba(4,5,9,' + W.dark * 0.5 + ')'; ctx.fillRect(d.x - 4, a.y - 4, b.x - d.x + 8, c.y - a.y + 8); // (two storeys down: the street darker than the orchard)
    } else { ctx.fillStyle = 'rgba(232,220,170,0.10)'; ctx.beginPath(); ctx.ellipse(mid.x, mid.y, HW * 0.55, HH * 0.55, 0, 0, 7); ctx.fill(); }
    ctx.restore();
  }; };
  WA.ORCHARD = { dress: function (m) { WA.lay(m, WA.ORCHARDLIST()); WA.orchardMore(m); } };
  // THE CATWALK BEHIND THE FALLS (12-09): the show fall's curtain along the ledge's south side, as the garrison's hall has it below
  WA.CATWALKLIST = function () { var L = [], k; for (k = 8; k <= 15; k++) [0, 0.5].forEach(function (h) { if (k + h <= 15) L.push([frames('show_fall_behind_x', 4), k, 2, { /* (x 8-15 since 12-11: the ledge lengthened west, js/solskaft.js SK.CX) */ fps: WA.FPS.water, phase: [0, 2, 1, 3][(k * 2 + h * 2) % 4], shear: true, ox: h, d: 0.5 + h }]); }); return L; };
  WA.CATWALK = WA.floor(WA.CATWALKLIST);
  // THE CISTERN ROOM (SK.CIROWS): the header tank, the conduit's mouth in the west wall, the lead pipes down, the bricked cut in the north wall, the stair's head
  // RE-CUT 12-21 (the seat solskaft-1221), his word on the stills: "that thing on the left has open black above it and it looks like it should be above the water and pouring into it";
  // on the card, "brick cut and the other thing are low appearing and the cut is half a sprite". Both pieces were drawn on a low length of wall of their own. Now the room's wall stands
  // whole on every face, and what is cut in it is taken out of its low piece and set into the wall: the conduit's mouth over the tank, its water falling in (no runnel in the floor);
  // the bricked arch entire on the two squares left of the tank, 1 and 2, where nothing hides its foot
  WA.CISTERNLIST = [[frames('header_cistern', 4), 3, 1, { foot: [3, 2], fps: WA.FPS.slow }], ['lead_pipe_down', 1, 3], ['lead_pipe_down', 3, 3], ['lead_pipe_down', 5, 3], ['cistern_stair_head_x', 8, 1, { floor: true }]];
  // a piece of a cell drawn on the x wall, as a canvas: `keep(x)` the rows [top, foot] of each column, and `lean` the column's drop to the wall's own slope (the art's runs 0.45, the wall 0.5)
  WA.inWall = function (name, x0, x1, keep, lean) {
    var k = name + '|in'; if (WA.INWALL[k]) return WA.INWALL[k]; var c = A.cell(name, { first: true }); if (!c) return null;
    var cv = document.createElement('canvas'); cv.width = x1 - x0; cv.height = c.canvas.height + 8; var cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false;
    for (var x = x0; x < x1; x++) { var r = keep(x), a = Math.round(r[0]), b = Math.min(c.canvas.height, Math.round(r[1])); if (b > a) cx.drawImage(c.canvas, x, a, 1, b - a, x - x0, a + Math.round((x - x0) * lean), 1, b - a); }
    return (WA.INWALL[k] = cv);
  };
  WA.INWALL = {};
  WA.CUT = { at: [1, 0], x: [2, 50], dx: -29, foot: 81 };                                    // (the arch: its cell's columns, its left edge from the square's middle, the row its foot stands on)
  WA.MOUTH = { at: [4, 0], x: [10, 50], dx: -38, up: 92, fall: [25, 29, 33, 44], lip: 32, drop: 56 }; // (the mouth under its stone hood: its columns, its place on the wall, `up` px over the floor; the thread's box in the cell, its lip, and how far it falls to the water)
  WA.cisternWall = function (m) {
    var cut = m.at(WA.CUT.at[0], WA.CUT.at[1]), mo = m.at(WA.MOUTH.at[0], WA.MOUTH.at[1]), fr = frames('conduit_mouth_x', 4); if (!cut || !mo) return;
    var P = function (s) { var q = iso.center(s.x, s.y, 0); return iso.toScreen(q.x, q.y); };
    m.props.push({ skArt: true, kind: 'sk', skName: 'bricked_cut_x', skWater: true, sq: cut, depth: cut.x + cut.y + 1.1, gz: 0, layer: 0, draw: function (ctx) {
      if (!A.ready()) return; var C = WA.CUT, c = WA.inWall('bricked_cut_x', C.x[0], C.x[1], function (x) { return [14 + 0.47 * x, 200]; }, 0.05), p = P(cut); if (c) ctx.drawImage(c, Math.round(p.x + C.dx), Math.round(p.y + 4 - C.foot)); } });
    m.props.push({ skArt: true, kind: 'sk', skName: 'conduit_mouth_x_01', skWater: true, sq: mo, depth: mo.x + mo.y + 3.6, gz: 0, layer: 0, draw: function (ctx) { // (over the tank, whose depth is 7.5)
      if (!A.ready()) return; var M = WA.MOUTH, t = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000, n = Math.floor(t * WA.FPS.water) % fr.length, p = P(mo), F = M.fall;
      var c = WA.inWall(fr[0], M.x[0], M.x[1], function (x) { return [Math.max(0, 0.46 * x - 5), x >= 24 && x < 37 ? 25 + 0.46 * x : 22 + 0.46 * x]; }, 0.04), f = A.cell(fr[n], { first: true }); if (!c || !f) return;
      var X = Math.round(p.x + M.dx), Yt = Math.round(p.y - M.up); ctx.drawImage(c, X, Yt);
      var lx = X + F[0] - M.x[0], ly = Yt + M.lip, h = F[3] - F[2]; // (the thread of water, its own pixels run on down to the tank)
      for (var y = 0; y < M.drop; y += h) { var k = Math.min(h, M.drop - y); ctx.drawImage(f.canvas, F[0], F[2], F[1] - F[0], k, lx, ly + y, F[1] - F[0], k); }
      for (y = 0; y < M.drop; y++) { var w = (y * 3 - n * 7 + 84) % 12; ctx.fillStyle = w < 5 ? 'rgba(222,236,250,0.85)' : 'rgba(112,158,214,0.7)'; ctx.fillRect(lx + 1 + (w < 3 ? 1 : 0), ly + y, 2, 1); } // (the fall lit, running)
      var bx = lx + 2, by = ly + M.drop; // (where it lands: foam, and two rings going out over the water)
      for (var i = 0; i < 2; i++) { var g = ((t * 0.9 + i * 0.5) % 1); ctx.strokeStyle = 'rgba(150,190,232,' + (0.55 * (1 - g)).toFixed(2) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(bx, by, 4 + g * 12, 2 + g * 6, 0, 0, 7); ctx.stroke(); }
      ctx.fillStyle = '#c8dcf0'; [[-3, 0], [-1, 1], [2, 1], [3, -1], [0, -1]].forEach(function (q, i) { if ((i + n) % 3) ctx.fillRect(bx + q[0], by + q[1], 2, 1); });
    } });
  };
  WA.CISTERN = { dress: function (m) { WA.lay(m, WA.CISTERNLIST); WA.cisternWall(m); } };
  // (its walls, 12-19, the solskaft-inn seat, his card note "there's something broken and half drawn above the tank": the room's rock had no faces drawn -- the street's plain dressed
  // stone on every face, the two squares of the cut and the conduit with the rest since 12-21)
  WA.CISTERN.wall = function (s, side) { return side === 'L' ? 'plain_x' : 'plain_y'; };
  use('solskaft_cistern', ['plain_x', 'plain_y', 'bricked_cut_x'].concat(frames('conduit_mouth_x', 4)));
  // (the street's end of the cistern stair: the stair's front cut into the rock behind the stable's trough, 34, r7 -- js/solskaft.js's door 'cistern')
  ST.THINGS.push(['cistern_stair_wall_x', 34, 7]);
  WA.NAMES = function () { var o = {}, add = function (L) { L.forEach(function (p) { (typeof p[0] === 'string' ? [p[0]] : p[0]).forEach(function (n) { o[n] = 1; }); }); }; add(WA.FALLSLIST()); add(WA.ORCHARDLIST()); add(WA.CISTERNLIST); add([['bricked_cut_x'], [frames('conduit_mouth_x', 4)]]); return Object.keys(o); };
  use('solskaft_garrison', (function () { var o = {}; WA.FALLSLIST().forEach(function (p) { (typeof p[0] === 'string' ? [p[0]] : p[0]).forEach(function (n) { o[n] = 1; }); }); return Object.keys(o); })());
  use('solskaft_orchard', (function () { var o = {}; WA.ORCHARDLIST().forEach(function (p) { (typeof p[0] === 'string' ? [p[0]] : p[0]).forEach(function (n) { o[n] = 1; }); }); return Object.keys(o); })());
  use('solskaft_cistern', (function () { var o = {}; WA.CISTERNLIST.forEach(function (p) { (typeof p[0] === 'string' ? [p[0]] : p[0]).forEach(function (n) { o[n] = 1; }); }); return Object.keys(o); })());
  use('solskaft_catwalk', (function () { var o = {}; WA.CATWALKLIST().forEach(function (p) { p[0].forEach(function (n) { o[n] = 1; }); }); return Object.keys(o); })()); // (12-09: the catwalk's curtain)
  use('solskaft', ['cistern_stair_wall_x']);
  A.WA = WA;

  // ---------------------------------------------------------------- THE STREET'S WALLS AND THE SEE-THROUGH (11-12, his walk: "The way we're doing transparency (i.e. around 24, 22)
  // is weird - wall stub method instead? when standing at 8, 20 transparency should but off for everything but what makes the temple interior visible"; "looks like external wall got
  // moved and put on the floor ... near stables"; "looks like i'm walking through walls 16, 14 to 18, 14"): the grid cut every wall with open floor behind it to a knee stub, and on
  // the raised street a stub reads as a slab on the floor -- between rooms (the crown's both walls, the stable's front) the walls were not there. Now every wall of the street stands
  // whole, a storey with its dressed top (WALLFT), and is cut to its stub only by the party's presence: standing in a room, that room's walls toward the eye (its south and east
  // walls, the camera's side) and nothing else; out on the street, as before, the faces between the eye and the party. The front wall (the facade) stays a stub, the doors in it
  A.WALLFT = 15;
  // MOST OF THE EAST WALLS USUALLY SEE-THROUGH (12-03, the Sólskaft seat solskaft-1203, his "lean" on its survey's 2 -- his note of 11-20 from the court at noon: "I think we'd
  // do better with most of the east walls usually transparent, save maybe the back wall of the stables"): a wall with open floor straight west of it -- the east wall of the room,
  // hall or street it stands beside, its face the one the eye sees -- stands as its stub by default (the occluder's cut, never taken back), so the rooms read from outside them:
  // the tollhouse, the stable from the apron, the court's east side, both halls off the hallway and the rooms behind them, the throne room. Every other wall stands whole as
  // before (11-12, his "wall stub method instead?"), the south walls toward the eye cut only by the party's presence. The stable's back wall is the one its mangers stand
  // against (r7, a back wall the eye looks at): it is never cut. A.EASTSEE false: the walls as they were
  A.EASTSEE = true;
  A.eastWall = function (m, q) { return A.EASTSEE && !q.open && R(q.y) > 0 && !(m.def.roofs && m.def.roofs[q.ch]) && m.isOpen(q.x - 1, q.y); }; // (a wall, not a building: the stores stand by their own rule, A.MAINCUT)
  A.whole = function (m) { if (!SK.WHOLE) return; m.sq.forEach(function (q) { if (q.open) return; if (A.eastWall(m, q)) { q.rock = 'near'; delete q.skWhole; q.skEast = true; } else if (q.rock === 'near' && R(q.y) > 0) q.rock = 'far'; }); m.rockImgs = {}; };
  A.ROOMS = [ // (x0 r0 x1 r1: each walled room's floor, its name -- PASS TWO, 11-12: the hallway and the rooms off it, js/solskaft.js SK.ROOMSAT)
    SK.ROOMSAT.templeW.concat('Rekknar\'s temple'), SK.ROOMSAT.templeE.concat('the Dormant\'s temple'), [1, 4, 8, 6, 'the tollhouse'], [29, 4, 34, 6, 'the stable'], SK.ROOMSAT.assay.concat('the assay house'),
    SK.ROOMSAT.guard.concat('the guardroom'), SK.ROOMSAT.ledger.concat('Ingrith\'s ledger-room'), SK.ROOMSAT.petition.concat('the petitioners\' room'), SK.ROOMSAT.hall.concat('the hallway'), SK.ROOMSAT.throne.concat('the throne room'), SK.ROOMSAT.treasury.concat('the treasury')]; // (the treasury off the throne room, 12-03)
  A.roomAt = function (x, y) { var r = R(y); for (var i = 0; i < A.ROOMS.length; i++) { var b = A.ROOMS[i]; if (x >= b[0] && x <= b[2] && r >= b[1] && r <= b[3]) return b; } return null; };
  // a room's walls toward the eye: the row under its south edge and the column past its east edge, corners and all
  A.roomFront = function (m, b) { var out = [], add = function (x, r) { var q = m.at(x, SK.Y(r)); if (q && !q.open) out.push(q); };
    for (var x = b[0] - 1; x <= b[2] + 1; x++) add(x, b[1] - 1); for (var r = b[1]; r <= b[3] + 1; r++) add(b[2] + 1, r); return out; };
  // (installed when the street is first laid, wrapping whatever see-through the house has then -- the inn's, js/innprops.js IP.tick -- so a page that never
  // comes to Sólskaft keeps its own chain as it was)
  // WHAT MAKES THE ROOM VISIBLE (11-18, the Sólskaft notes seat of 11-18, his notes from Sylvia's table of 11-17/18: in the assay house, "rekknar's pillars and 15,14 should be
  // transparent when you're in there"; on the street, "the rekknar is good, but that wall from the room south of it should go too (wall 3 south of entrance to rekknar temple)"; and
  // his 11-12 "when standing at 8, 20 transparency should but off for everything but what makes the temple interior visible"): in a room, its walls toward the eye and every whole
  // wall, store or pillar standing between the eye and any square of its floor (a square s diagonal rows in front hides it when it stands taller than s - 1 rows: A.hides); a
  // temple's stair down counted with its floor (SK.ROOMSEE: "insufficient transparency upstairs"), and a room's own pillars left standing ("the rekknar is good"). Nothing else.
  A.hides = function (m, q, s) { var RF = m.def.roofs, hpx = RF && RF[q.ch] ? D.iso.roofPx(m, q.ch) : m.def.wallFt ? Math.round(m.def.wallFt / 2.5 * m.def.step) : (D.iso.WALL || 84); return (s - 1) * (D.iso.TH / 2) < hpx; };
  A.inFront = function (m, sqs, k, each) { // (every square up to k diagonal rows in front of any of sqs, within a square of its line on the screen: each(q, s))
    var seen = {};
    sqs.forEach(function (f) { for (var dx = -1; dx <= k + 1; dx++) for (var dy = -1; dy <= k + 1; dy++) {
      var s = dx + dy; if (s < 1 || s > k || Math.abs(dx - dy) > 1) continue;
      var q = m.at(f[0] + dx, f[1] + dy); if (!q) continue; var key = q.x + ',' + q.y; if (seen[key] != null && seen[key] <= s) continue; seen[key] = s; each(q, s);
    } });
  };
  A.ROOMSEE = {}; // (a temple's stair down and the door to it, x r: seen with the hall -- his funerary note, "there's insufficient transparency upstairs")
  [['templeW', 'Rekknar\'s temple'], ['templeE', 'the Dormant\'s temple']].forEach(function (p) { var d = SK.doorById(p[0]); if (!d) return; var top = Math.max.apply(null, d.at.map(function (q) { return q[1]; })); A.ROOMSEE[p[1]] = d.at.concat([[d.at[0][0], top + 1]]); });
  A.roomSquares = function (m, b) { var out = [], x, r; for (x = b[0]; x <= b[2]; x++) for (r = b[1]; r <= b[3]; r++) out.push([x, SK.Y(r)]); (A.ROOMSEE[b[4]] || []).forEach(function (q) { out.push([q[0], SK.Y(q[1])]); }); return out; };
  // the pillars as props, cut to the art desk's stub (ART-134 page 06's, cut 11-12 and never laid) while they stand between the eye and the room the party is in
  A.PILLARSTUB = 'temple_pillar_stub';
  A.pillarCut = function (m, roomSq, b) {
    var cut = {}, hall = {}; if (roomSq) A.inFront(m, roomSq, 10, function (q, s) { if (q.skPillarAt && s * (D.iso.TH / 2) < 150 && !(b && A.roomAt(q.x, q.y) === b)) { cut[q.x + ',' + q.y] = 1; var h = A.roomAt(q.x, q.y); if (h) hall[h[4]] = 1; } });
    (m.props || []).forEach(function (p) { if (!p.skPillar) return; var h = A.roomAt(p.sq.x, p.sq.y), on = !!cut[p.sq.x + ',' + p.sq.y] || !!(h && hall[h[4]]); if (!!p.skCut !== on) { p.skCut = on; p.img = null; } }); // (a hall's pillars go together: his "rekknar's pillars")
    return Object.keys(cut).length;
  };
  // out on main street and the court: the whole east store cut to its stub (his "that whole building in the bottom right can go transparent when you walk the main street (stub
  // walls maybe)" -- 30 ft of it, the occluder's band had cut a stair of steps into it)
  A.MAIN = [13, 1, 24, 13];          // (x0 r0 x1 r1: main street's south stretch and the court)
  A.MAINCUT = [[23, 3, 27, 7]];      // (the east store, its block: x0 r0 x1 r1)
  A.onMain = function (t) { var r = R(t.y); return t.x >= A.MAIN[0] && t.x <= A.MAIN[2] && r >= A.MAIN[1] && r <= A.MAIN[3]; };
  A.hookSee = function () {
  if (A.hooked || !D.roam || !D.roam.occlude) return; A.hooked = true;
  var occ1 = D.roam.occlude;
  D.roam.occlude = function (B) {
    var m = B && B.map, R0 = B && B.roam, def = D.roam.def; if (!m || !m.sq || !R0 || !R0.token || !def || def.key !== SK.KEY) return occ1.apply(this, arguments);
    var t = R0.token, b = A.roomAt(t.x, t.y), main = !b && A.onMain(t), res; A.inRoom = b ? b[4] : null;
    if (b) m.occKey = null; else res = occ1.apply(this, arguments); // (in a room its rule stands alone: the occluder's own band not cut and taken back each step -- each a wall's picture made again; asked afresh when the party comes out)
    var key = t.x + ',' + t.y + '|' + (b ? b[4] : main ? 'main' : '') + '|' + SK.WHOLE; if (m.skSeeKey === key && m.occCut && m.occCut === m.skSeeCut) return res; m.skSeeKey = key; // (made again when the party moves, or the occluder has made its own cut again: its list is new)
    var want = {}, dirty = {}, rs = b ? A.roomSquares(m, b) : null;
    if (b) {
      A.roomFront(m, b).forEach(function (q) { want[q.x + ',' + q.y] = q; });
      var RF = m.def.roofs, k = Math.ceil((Math.max(m.roofTop || 0, m.def.wallFt ? Math.round(m.def.wallFt / 2.5 * m.def.step) : 0) + D.iso.TH) / (D.iso.TH / 2));
      A.inFront(m, rs, k, function (q, s) { if (!q.open && (q.rock === 'far' || q.occCut || (RF && RF[q.ch])) && A.hides(m, q, s)) want[q.x + ',' + q.y] = q; });
    } else {
      (m.occCut || []).forEach(function (q) { want[q.x + ',' + q.y] = q; }); // (on the street: the occluder's own band, as before)
      if (main) A.MAINCUT.forEach(function (c) { for (var x = c[0]; x <= c[2]; x++) for (var r = c[1]; r <= c[3]; r++) { var q = m.at(x, SK.Y(r)); if (q && !q.open) want[q.x + ',' + q.y] = q; } });
    }
    A.pillarCut(m, rs, b);
    var mark = function (q) { for (var yy = -1; yy <= 1; yy++) for (var xx = -1; xx <= 1; xx++) dirty[(q.x + xx) + ',' + (q.y + yy)] = 1; };
    (m.occCut || []).forEach(function (q) { if (!want[q.x + ',' + q.y]) { q.rock = q.occWas; delete q.occCut; delete q.occWas; mark(q); } }); // (nothing else cut)
    Object.keys(want).forEach(function (kk) { var q = want[kk]; if (!q.occCut) { q.occWas = q.rock; q.rock = 'near'; q.occCut = true; mark(q); } });
    m.occCut = m.skSeeCut = Object.keys(want).map(function (kk) { return want[kk]; });
    Object.keys(dirty).forEach(function (kk) { if (m.rockImgs) delete m.rockImgs[kk]; }); // (a store's square: its picture keyed by its cut already, js/iso.js roofCanvas)
    return res;
  };
  };

  // THE WORKS SEEN FROM INSIDE (12-11, the Sólskaft map seat solskaft-map-1211, his NOTE at 22,9 on the falls-works' card: "transparent the walls at x, 11 and x, 12 when player in
  // the back area"): while the party is in the works (rows 0-10), the whole width of the works' south side -- the rock between the works and the hall, rows 10-12, and the barracks'
  // walls behind it -- is kept in sight as the party is, so the faces standing in front of it are cut to their stubs (js/roam.js R.occlude, seeAlso, as the mine floors' ladders);
  // out in the hall, as before
  A.WORKSEE = { y: 10, row: 9, x0: 5, x1: 28 };
  A.worksSee = function (m) {
    var W = A.WORKSEE, band = []; for (var x = W.x0; x <= W.x1; x++) { var q = m.at(x, W.row); if (q) band.push(q); }
    m.seeAlso = function (R0) { var t = R0 && R0.token; return t && t.y <= W.y ? band : []; };
  };
  A.FLOOR = { solskaft: ST, solskaft_cart: CA, solskaft_below: BE, solskaft_asdis: LO, solskaft_garrison: WA.FALLS, solskaft_orchard: WA.ORCHARD, solskaft_cistern: WA.CISTERN, solskaft_catwalk: WA.CATWALK };

  // ---------------------------------------------------------------- the code's pieces give way: SK.pic's makers return the cell when it has come (made again when it does)
  var cur = function () { return iso.map && iso.map.def && iso.map.def.key; };
  var F = function () { var k = cur(); return A.ready() && A.FLOOR[k] ? A.FLOOR[k] : null; };
  Object.keys(SK.pic).forEach(function (nm) {
    var f0 = SK.pic[nm];
    SK.pic[nm] = function () {
      var fl = F(); if (!fl) return f0.apply(this, arguments);
      var p = fl.PIC && fl.PIC[nm]; if (p) { var c = A.cell(p[0], p[1]); if (c) return c; }
      if (fl.pic) { var r = fl.pic(nm, arguments); if (r) return r; }
      return f0.apply(this, arguments);
    };
  });
  ST.pic = function (nm, args) {
    if (nm === 'dais' || nm === 'chevron' || nm === 'cut') return A.blank();                       // (the dais's tiles, the floor's ruts and the Dormant's module stand for these)
    if (nm === 'face' && /^(shutter|dark|lit|door)$/.test(args[0])) return A.blank();               // (the store's front is its two storeys' modules now)
    if (nm === 'lamp') return A.cell(args[0] ? 'temple_lamp_lit' : 'temple_lamp_unlit', { first: true }); // (the lamp standards on the lamps' squares: 11-12, his "not seeing the light sources")
    return null;
  };

  // ---------------------------------------------------------------- laid as a floor loads
  var load0 = iso.load;
  iso.load = function (def) {
    var fl = def && A.on && A.FLOOR[def.key];
    if (def && def.key === SK.KEY) def.wallFt = SK.art.WALLFT; // (the street's walls a storey with a dressed top, not up into the dark: 11-12, his "wall stub method instead?")
    if (def && SK.isFloor(def.key)) def.nearFoot = true; // (a stub's face from the floor in front of it, not the ground -- js/iso.js rockCanvas; 11-12, his "walls running up and down most of 6 that i just walk through", the code's look and the art's alike)
    if (fl) {
      if (fl.roofs) Object.keys(fl.roofs).forEach(function (k) { if (def.roofs && def.roofs[k]) def.roofs[k] = Object.assign({}, def.roofs[k], fl.roofs[k]); });
      if (fl.ground) { def.groundArtZ = true; def.groundArt = function (x, y, m) { if (!A.ready()) return null; var g = fl.ground(x, y, m); return g ? A.px(g[0], g[1]) : null; }; } // (the waterworks' floors dress their pieces only: their ground the grid's own, WA)
      def.rockArt = function (cx, m, s, o) {
        if (!A.ready() || !fl.wall) return;
        ['L', 'R'].forEach(function (side) {
          var foot = side === 'L' ? o.fL : o.fR; if (o.far && foot == null) return;
          var nm = fl.wall(s, side, m); if (!nm) return;
          if (o.far) A.face(cx, nm, side, o.ox, o.oy, foot, m.def.wallFt ? {} : { fade: o.top - foot }); // (a built room's wall stands lit to its top: iso.js wallFt)
          else { var b0 = (o.base && o.base[side]) || 0; if (o.top - b0 > 0) A.face(cx, nm, side, o.ox, o.oy, b0, { clip: o.top - b0 }); } // (a stub: from its foot -- the floor in front, iso.js nearFoot -- up to its cut)
        });
      };
      if (fl.store) def.roofArt = function (cx, m, s, o) {
        if (!A.ready() || o.cut) return;
        if (o.fL) A.face(cx, fl.store(s, 'L', m), 'L', o.ox, o.oy, 0);
        if (o.fR) A.face(cx, fl.store(s, 'R', m), 'R', o.ox, o.oy, 0);
      };
    }
    var m = load0.apply(this, arguments);
    if (def && def.key === SK.KEY) { A.whole(m); A.hookSee(); }
    if (def && def.key === SK.GARRISON) A.worksSee(m);
    if (fl) { A.dress(m, fl); A.fetch(m); }
    return m;
  };
  ST.roofs = { U: { h: 30 } }; ST.store = ST.STORE; // (the stores' two storeys: 30 ft, the art's 240 px)
  var off = function (m, s) { if (!s) return; m.props = m.props.filter(function (p) { return p.sq !== s || p.kind !== 'block'; }); };
  A.dress = function (m, fl) {
    m.props = m.props.filter(function (p) { return !p.skArt; });
    var Y = SK.Y, sq = function (x, r) { return m.at(x, Y(r)); };
    var lay = function (s, name, opt, d) { if (!s) return; m.props.push({ skArt: true, kind: 'sk', skName: name, sq: s, depth: s.x + s.y + (d == null ? 0.5 : d), gz: s.gz, make: function () { return A.cell(name, opt) || A.blank(); } }); };
    if (fl === ST) {
      ST.OFF.forEach(function (q) { off(m, sq(q[0], q[1])); });
      // (the temples' pillars, cut to their stub while they stand between the eye and the room the party is in: A.pillarCut, 11-18)
      SK.PILLARS.forEach(function (q) { var s = sq(q[0], q[1]); if (s) s.skPillarAt = true; });
      m.props.forEach(function (p) { if (p.kind !== 'sk' || p.skArt || p.skPillar || !p.sq || !p.sq.skPillarAt) return; p.skPillar = true;
        var mk0 = p.make || (function (im) { return function () { return im; }; })(p.img); p.make = function () { return p.skCut ? (A.cell(A.PILLARSTUB, { first: true }) || mk0()) : mk0(); }; });
      ST.STAIRS.forEach(function (q) { var s = sq(q[0], q[1]); if (s) m.props.push({ skArt: true, kind: 'decal', sq: s, depth: s.x + s.y, gz: s.gz, layer: -1, make: function () { return A.cell('stair_down_y', { first: true }) || A.blank(); } }); }); // (the temple stairs, along y since PASS TWO) // (the stairs down marked: 11-12, his "might need a 'stairs down' 'stairs up' tile, hard to tell they're there")
      ST.THINGS.forEach(function (t) { // (each laid on its first square, anchored there; its depth the far end's, so what stands beside it sorts right; every square's code block let go)
        var s = sq(t[1], t[2]), ny = (t[3] && t[3].alongY) || 0, n = ny ? 1 : (SK.art.FOOT[t[0]] || [1, 1])[0]; for (var i = 0; i < n; i++) off(m, sq(t[1] + i, t[2]));
        for (var j = 1; j < ny; j++) off(m, sq(t[1], t[2] - j)); // (a y-run: its first square the far one, r the higher; the rest down the wall toward the eye)
        lay(s, t[0], Object.assign({ first: true }, t[3]), ny > 1 ? ny - 0.5 : n > 1 ? n - 0.5 : 0.5); });
      for (var x = SK.DAIS[0]; x <= SK.DAIS[2]; x++) for (var r = SK.DAIS[1]; r <= SK.DAIS[3]; r++) (function (s, nm) { if (s && s.open) m.props.push({ skArt: true, kind: 'decal', sq: s, depth: s.x + s.y, gz: s.gz, layer: -1, make: function () { return A.cell(nm) || A.blank(); } }); })(sq(x, r), ST.dais(x, r));
      if (m.isoFire) m.isoFire = m.isoFire.filter(function (q) { return !ST.BRAZIERS.some(function (b) { return q[0] === b[0] && q[1] === SK.Y(b[1]); }); }); // (the code's campfire in the brazier's square gives way: the brazier burns its own)
      ST.BRAZIERS.forEach(function (q) { var s = sq(q[0], q[1]); if (!s) return; s.stands = 'a brazier';
        m.props.push({ skArt: true, kind: 'sk', sq: s, depth: s.x + s.y + 0.5, gz: s.gz, draw: function (ctx) {
          var c = A.ready() && A.cell('brazier_lit_' + (1 + Math.floor(((typeof performance !== 'undefined' ? performance.now() : Date.now()) / 150 + s.x) % 4)), { lift: 8 }); if (!c) return;
          var p = iso.center(s.x, s.y, s.gz), o = iso.toScreen(p.x, p.y); ctx.drawImage(c.canvas, Math.round(o.x - c.ax), Math.round(o.y - c.ay)); } }); });
    }
    if (fl.dress) fl.dress(m, sq, lay);
    m.sorted = null;
  };
  // the sheets asked for as the floor is first laid; when they come, the floor painted again and every picture made again
  A.fetch = function (m) {
    if (!A.on || A.ready() || !D.spr || !D.spr.load || D.spr.offline) return;
    Promise.all(A.SHEETS.map(function (k) { var sh = D.SHEETS && D.SHEETS[k]; return sh ? D.spr.load(sh.image) : null; })).then(function () {
      if (iso.map !== m || !A.ready()) return;
      m.rockImgs = {}; m.roofImgs = {}; m.props.forEach(function (p) { if (p.make) p.img = null; });
      iso.rebake(m); m.sorted = null;
    });
  };
})();
